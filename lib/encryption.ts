import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;

function getEncryptionKey(): Buffer {
  const key = process.env.ENCRYPTION_KEY;
  if (!key) {
    throw new Error("ENCRYPTION_KEY environment variable is not set");
  }

  // Ensure key is exactly 32 bytes
  const hash = crypto.createHash("sha256").update(key).digest();
  return hash;
}

export function encrypt(text: string): string {
  if (!text) return text;

  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  const authTag = cipher.getAuthTag();

  // Format: iv:authTag:encrypted
  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted}`;
}

export function decrypt(encryptedText: string): string {
  if (!encryptedText) return encryptedText;

  // Check if it's already in encrypted format
  const parts = encryptedText.split(":");
  if (parts.length !== 3) {
    // Assume it's plaintext (for migration purposes)
    return encryptedText;
  }

  const [part1, part2, part3] = parts;
  const isHex = /^[0-9a-fA-F]+$/.test(part1) && /^[0-9a-fA-F]+$/.test(part2);

  if (!isHex) {
    // Legacy Base64 format decryption fallback (from old lib/encrypt.ts)
    try {
      const iv = Buffer.from(part1, "base64");
      const tag = Buffer.from(part2, "base64");
      const data = Buffer.from(part3, "base64");

      const keyHex = process.env.ENCRYPTION_KEY;
      let keyBuffer: Buffer;
      if (keyHex && keyHex.length === 64) {
        keyBuffer = Buffer.from(keyHex, "hex");
      } else {
        keyBuffer = getEncryptionKey();
      }

      const decipher = crypto.createDecipheriv(ALGORITHM, keyBuffer, iv);
      decipher.setAuthTag(tag);
      return decipher.update(data) + decipher.final("utf8");
    } catch (e) {
      console.error("Failed to decrypt legacy Base64 ciphertext:", e);
      throw e;
    }
  }

  const key = getEncryptionKey();
  const iv = Buffer.from(part1, "hex");
  const authTag = Buffer.from(part2, "hex");

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(part3, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}

export function maskApiKey(key: string | null | undefined): string {
  if (!key) return "";

  // Show only first 4 and last 4 characters
  if (key.length <= 8) {
    return "••••••••";
  }

  return `${key.substring(0, 4)}${"•".repeat(Math.min(20, key.length - 8))}${key.substring(key.length - 4)}`;
}
