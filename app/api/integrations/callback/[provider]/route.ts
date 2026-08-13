import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { encrypt } from "@/lib/encryption";
import { isValidProvider, OAUTH_CONFIGS, ProviderSlug } from "@/lib/integrations/providers";
import { verifyOAuthState } from "@/lib/integrations/oauth-state";

export async function GET(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider: providerParam } = await params;
  const provider = providerParam as ProviderSlug;
  if (!isValidProvider(provider) || provider === "zapier") {
    return NextResponse.redirect(
      `${process.env.NEXTAUTH_URL}/settings/integrations?error=invalid_provider`
    );
  }

  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  const redirectBase = `${process.env.NEXTAUTH_URL}/settings/integrations`;

  if (error || !code || !state) {
    return NextResponse.redirect(`${redirectBase}?error=${error ?? "missing_params"}`);
  }

  // Verify state to prevent CSRF
  const stateVerification = await verifyOAuthState(state, provider);
  if (!stateVerification.valid || !stateVerification.userId) {
    return NextResponse.redirect(`${redirectBase}?error=invalid_state`);
  }

  const userId = stateVerification.userId;

  const config = OAUTH_CONFIGS[provider];
  const clientId = process.env[config.clientIdEnv];
  const clientSecret = process.env[config.clientSecretEnv];
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${redirectBase}?error=not_configured`);
  }

  const redirectUri = `${process.env.NEXTAUTH_URL}/api/integrations/callback/${provider}`;

  try {
    // Exchange code for tokens
    const tokenRes = await fetch(config.tokenUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
        // Notion uses Basic auth
        ...(provider === "notion"
          ? {
              Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
            }
          : {}),
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        client_id: clientId,
        client_secret: clientSecret,
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${redirectBase}?error=token_exchange_failed`);
    }

    const tokenData = await tokenRes.json();
    const accessToken: string = tokenData.access_token ?? tokenData.authed_user?.access_token;
    const refreshToken: string | undefined = tokenData.refresh_token;

    if (!accessToken) {
      return NextResponse.redirect(`${redirectBase}?error=no_access_token`);
    }

    // Build metadata from token response
    const metadata: Record<string, unknown> = {};
    if (provider === "slack") {
      metadata.teamId = tokenData.team?.id;
      metadata.teamName = tokenData.team?.name;
      metadata.botUserId = tokenData.bot_user_id;
    } else if (provider === "jira") {
      metadata.cloudId = tokenData.access_token; // will be resolved on first use
    } else if (provider === "linear") {
      metadata.scope = tokenData.scope;
    } else if (provider === "notion") {
      metadata.workspaceId = tokenData.workspace_id;
      metadata.workspaceName = tokenData.workspace_name;
      metadata.workspaceIcon = tokenData.workspace_icon;
      metadata.botId = tokenData.bot_id;
    }

    const providerEnum = provider.toUpperCase() as
      | "SLACK"
      | "JIRA"
      | "LINEAR"
      | "NOTION"
      | "ZAPIER";

    await prisma.integration.upsert({
      where: { userId_provider: { userId, provider: providerEnum } },
      update: {
        accessToken: encrypt(accessToken),
        refreshToken: refreshToken ? encrypt(refreshToken) : null,
        metadata: metadata as Record<string, string>,
        active: true,
        updatedAt: new Date(),
      },
      create: {
        userId,
        provider: providerEnum,
        accessToken: encrypt(accessToken),
        refreshToken: refreshToken ? encrypt(refreshToken) : null,
        metadata: metadata as Record<string, string>,
        active: true,
      },
    });

    return NextResponse.redirect(`${redirectBase}?success=${provider}`);
  } catch (err) {
    console.error("Integration callback error: provider=%s", provider, err);
    return NextResponse.redirect(`${redirectBase}?error=internal`);
  }
}
