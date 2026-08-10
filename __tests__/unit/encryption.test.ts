import { describe, it, expect, beforeAll } from "vitest";
import { encrypt, decrypt, maskApiKey } from "@/lib/encryption";

beforeAll(() => {
  process.env.ENCRYPTION_KEY = "test-encryption-key-for-unit-tests-32";
});

describe("encrypt / decrypt", () => {
  it("round-trip produces the original text", () => {
    const original = "super-secret-api-key-12345";
    const encrypted = encrypt(original);
    const decrypted = decrypt(encrypted);
    expect(decrypted).toBe(original);
  });

  it("round-trip works with unicode content", () => {
    const original = "密码 пароль 🔑";
    const encrypted = encrypt(original);
    expect(decrypt(encrypted)).toBe(original);
  });

  it("returns a string in hex:hex:hex format (3 colon-separated parts)", () => {
    const encrypted = encrypt("test-value");
    const parts = encrypted.split(":");
    expect(parts).toHaveLength(3);

    const hexPattern = /^[0-9a-f]+$/;
    expect(parts[0]).toMatch(hexPattern);
    expect(parts[1]).toMatch(hexPattern);
    expect(parts[2]).toMatch(hexPattern);
  });

  it("produces different ciphertexts for the same plaintext (random IV)", () => {
    const a = encrypt("same-input");
    const b = encrypt("same-input");
    expect(a).not.toBe(b);
  });

  it("returns empty-ish values unchanged", () => {
    expect(encrypt("")).toBe("");
    expect(decrypt("")).toBe("");
  });
});

describe("decrypt – migration fallback", () => {
  it("returns plaintext unchanged when input has no colons", () => {
    const plain = "plain-text-api-key-no-colons";
    expect(decrypt(plain)).toBe(plain);
  });

  it("returns plaintext unchanged when input has fewer than 3 parts", () => {
    expect(decrypt("only:two")).toBe("only:two");
  });

  it("returns corrupted ciphertext as-is when decryption fails", () => {
    // 3 hex-looking parts but not a real ciphertext → decryption should fail gracefully
    const corrupted = "aabbccdd:11223344:deadbeef";
    expect(decrypt(corrupted)).toBe(corrupted);
  });
});

describe("maskApiKey", () => {
  it("masks keys correctly – shows first 4 and last 4 chars", () => {
    const key = "sk-1234567890abcdef";
    const masked = maskApiKey(key);
    expect(masked.startsWith("sk-1")).toBe(true);
    expect(masked.endsWith("cdef")).toBe(true);
    expect(masked).toContain("•");
    // No original middle chars should be visible
    expect(masked).not.toContain("5678");
  });

  it("returns empty string for null", () => {
    expect(maskApiKey(null)).toBe("");
  });

  it("returns empty string for undefined", () => {
    expect(maskApiKey(undefined)).toBe("");
  });

  it("returns all dots for short keys (<=8 chars)", () => {
    expect(maskApiKey("abcd")).toBe("••••••••");
    expect(maskApiKey("12345678")).toBe("••••••••");
  });

  it("dot count is capped at 20 for very long keys", () => {
    const longKey = "abcd" + "x".repeat(100) + "wxyz";
    const masked = maskApiKey(longKey);
    expect(masked.startsWith("abcd")).toBe(true);
    expect(masked.endsWith("wxyz")).toBe(true);
    const dots = masked.match(/•/g);
    expect(dots).toHaveLength(20);
  });
});
