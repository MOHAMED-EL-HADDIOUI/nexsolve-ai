import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isValidProvider, OAUTH_CONFIGS, ProviderSlug } from "@/lib/integrations/providers";
import { createOAuthState } from "@/lib/integrations/oauth-state";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { provider: providerParam } = await params;
  const provider = providerParam as ProviderSlug;
  if (!isValidProvider(provider) || provider === "zapier") {
    return NextResponse.json({ error: "Invalid provider" }, { status: 400 });
  }

  const config = OAUTH_CONFIGS[provider];
  const clientId = process.env[config.clientIdEnv];
  if (!clientId) {
    return NextResponse.json({ error: `${provider} integration not configured` }, { status: 503 });
  }

  // Create and persist state for CSRF protection
  const state = await createOAuthState(session.user.id, provider);
  const redirectUri = `${process.env.NEXTAUTH_URL}/api/integrations/callback/${provider}`;

  const url = new URL(config.authUrl);
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("response_type", "code");
  if (config.scopes.length > 0) {
    url.searchParams.set("scope", config.scopes.join(" "));
  }

  // Notion uses bot_id instead of scope
  if (provider === "notion") {
    url.searchParams.set("owner", "user");
  }

  return NextResponse.redirect(url.toString());
}
