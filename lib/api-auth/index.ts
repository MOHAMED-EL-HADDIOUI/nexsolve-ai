import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";

export interface ApiKeyContext {
  userId: string;
  scopes: string[];
  keyId: string;
}

export async function authenticateApiKey(req: NextRequest): Promise<ApiKeyContext | null> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const rawKey = authHeader.slice(7);
  if (!rawKey) return null;

  // Look up by prefix for efficiency, then verify hash
  const prefix = rawKey.slice(0, 8);
  const candidates = await prisma.apiKey.findMany({
    where: {
      keyPrefix: prefix,
      revokedAt: null,
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
  });

  for (const candidate of candidates) {
    const valid = await bcrypt.compare(rawKey, candidate.keyHash);
    if (valid) {
      // Update lastUsedAt without awaiting to avoid latency hit
      prisma.apiKey
        .update({
          where: { id: candidate.id },
          data: { lastUsedAt: new Date() },
        })
        .catch(() => {});

      return { userId: candidate.userId, scopes: candidate.scopes, keyId: candidate.id };
    }
  }

  return null;
}

export function requireScope(context: ApiKeyContext, scope: string): boolean {
  return context.scopes.includes(scope) || context.scopes.includes("*");
}
