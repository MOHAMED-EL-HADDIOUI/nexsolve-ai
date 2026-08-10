import { prisma } from "@/lib/prisma";
import { randomBytes, timingSafeEqual } from "crypto";

const STATE_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

export async function createOAuthState(userId: string, provider: string): Promise<string> {
  const nonce = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + STATE_EXPIRY_MS);

  // Store state in database (we'll use a simple JSON field in user metadata for now)
  // In production, you'd want a dedicated OAuthState table
  await prisma.$executeRaw`
    INSERT INTO oauth_states (user_id, provider, nonce, expires_at, created_at)
    VALUES (${userId}, ${provider}, ${nonce}, ${expiresAt}, NOW())
    ON CONFLICT (user_id, provider)
    DO UPDATE SET nonce = ${nonce}, expires_at = ${expiresAt}, created_at = NOW()
  `;

  return `${userId}:${nonce}`;
}

export async function verifyOAuthState(
  state: string,
  provider: string
): Promise<{ valid: boolean; userId?: string }> {
  const [userId, nonce] = state.split(":");

  if (!userId || !nonce) {
    return { valid: false };
  }

  try {
    const result = await prisma.$queryRaw<Array<{ nonce: string; expires_at: Date }>>`
      SELECT nonce, expires_at
      FROM oauth_states
      WHERE user_id = ${userId}
        AND provider = ${provider}
        AND expires_at > NOW()
      LIMIT 1
    `;

    if (result.length === 0) {
      return { valid: false };
    }

    const storedNonce = result[0].nonce;

    // Constant-time comparison to prevent timing attacks
    const storedBuf = Buffer.from(storedNonce, "hex");
    const nonceBuf = Buffer.from(nonce, "hex");
    if (storedBuf.length !== nonceBuf.length || !timingSafeEqual(storedBuf, nonceBuf)) {
      return { valid: false };
    }

    // Delete the used state to prevent replay
    await prisma.$executeRaw`
      DELETE FROM oauth_states
      WHERE user_id = ${userId} AND provider = ${provider}
    `;

    return { valid: true, userId };
  } catch (error) {
    console.error("OAuth state verification error:", error);
    return { valid: false };
  }
}

// Cleanup expired states (call from a cron job)
export async function cleanupExpiredOAuthStates(): Promise<void> {
  await prisma.$executeRaw`
    DELETE FROM oauth_states WHERE expires_at < NOW()
  `;
}
