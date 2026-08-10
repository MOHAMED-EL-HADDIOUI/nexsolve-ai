import { prisma } from "@/lib/prisma";
import { decrypt, encrypt } from "@/lib/encryption";
import { validateSafeOutboundUrl } from "@/lib/url-security";
import type { UserAIConfig } from "@/lib/claude";

const USER_PROVIDERS = new Set(["anthropic", "openai", "google", "openai-compatible"]);

export function encryptUserSecret(secret: string): string {
  return encrypt(secret);
}

export function decryptUserSecret(secret: string | null | undefined): string | null {
  if (!secret) return null;

  // Backward compatibility for values saved before encryption was enforced.
  // New writes always use the iv:tag:ciphertext format from lib/encrypt.
  if (!secret.includes(":")) return secret;

  return decrypt(secret);
}

export async function getUserAIConfig(userId: string): Promise<UserAIConfig | undefined> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      customAiProvider: true,
      customApiKey: true,
      customApiUrl: true,
      customApiModel: true,
    },
  });

  if (!user?.customAiProvider || !USER_PROVIDERS.has(user.customAiProvider)) {
    return undefined;
  }

  const allowLocalhost = process.env.NODE_ENV !== "production";
  return {
    customAiProvider: user.customAiProvider,
    customApiKey: decryptUserSecret(user.customApiKey),
    customApiUrl: user.customApiUrl
      ? validateSafeOutboundUrl(user.customApiUrl, { allowLocalhost })
      : null,
    customApiModel: user.customApiModel,
  };
}

// ---------------------------------------------------------------------------
// Centralized default model names — single source of truth.
// Override via environment variables: ANTHROPIC_MODEL, OPENAI_MODEL, GOOGLE_MODEL.
// ---------------------------------------------------------------------------

export const DEFAULT_MODELS = {
  anthropic: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514",
  openai: process.env.OPENAI_MODEL || "gpt-4o",
  google: process.env.GOOGLE_MODEL || "gemini-2.5-flash",
} as const;

export type DefaultModelProvider = keyof typeof DEFAULT_MODELS;

export function getDefaultModel(provider: string): string {
  return (DEFAULT_MODELS as Record<string, string>)[provider] || "claude-sonnet-4-20250514";
}

export function hasConfiguredApiKey(secret: string | null | undefined): boolean {
  return Boolean(secret);
}

