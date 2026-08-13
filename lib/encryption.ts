import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;

function getEncryptionKey(): Buffer {
  const key = process.env.ENCRYPTION_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "[FATAL] ENCRYPTION_KEY must be set in production. " + "Run: openssl rand -hex 32"
      );
    }
    console.warn(
      "[encryption] ENCRYPTION_KEY not set — using dev-only fallback. " +
        "DO NOT deploy to production without ENCRYPTION_KEY."
    );
    const hash = crypto.createHash("sha256").update("dev-only-insecure-fallback").digest();
    return hash;
  }

  const hash = crypto.createHash("sha256").update(key).digest();
  return hash;
}

export function encrypt(text: string): string {
  if (!text) return text;

  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv, { authTagLength: 16 });

  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  const authTag = cipher.getAuthTag();

  // Format: iv:authTag:encrypted
  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted}`;
}

function tryDecrypt(key: Buffer, encryptedText: string): string | null {
  const [part1, part2, part3] = encryptedText.split(":");
  const isHex = /^[0-9a-fA-F]+$/.test(part1) && /^[0-9a-fA-F]+$/.test(part2);

  if (!isHex) {
    // Legacy Base64 format
    try {
      const iv = Buffer.from(part1, "base64");
      const tag = Buffer.from(part2, "base64");
      const data = Buffer.from(part3, "base64");
      const decipher = crypto.createDecipheriv(ALGORITHM, key, iv, { authTagLength: 16 });
      decipher.setAuthTag(tag);
      return decipher.update(data) + decipher.final("utf8");
    } catch {
      return null;
    }
  }

  try {
    const iv = Buffer.from(part1, "hex");
    const authTag = Buffer.from(part2, "hex");
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv, { authTagLength: 16 });
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(part3, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch {
    return null;
  }
}

export function decrypt(encryptedText: string): string {
  if (!encryptedText) return encryptedText;

  const parts = encryptedText.split(":");
  if (parts.length !== 3) {
    return encryptedText; // Assume plaintext (backward compat)
  }

  const key = getEncryptionKey();

  const result = tryDecrypt(key, encryptedText);
  if (result === null) {
    console.warn("[encryption] decrypt failed — may be corrupted or key changed");
    return encryptedText;
  }
  return result;
}

export function maskApiKey(key: string | null | undefined): string {
  if (!key) return "";

  // Show only first 4 and last 4 characters
  if (key.length <= 8) {
    return "••••••••";
  }

  return `${key.substring(0, 4)}${"•".repeat(Math.min(20, key.length - 8))}${key.substring(key.length - 4)}`;
}
