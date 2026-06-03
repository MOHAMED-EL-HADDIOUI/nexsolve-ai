import { describe, it, expect } from "vitest";
import { validateSafeOutboundUrl } from "@/lib/url-security";

describe("validateSafeOutboundUrl", () => {
  describe("valid URLs", () => {
    it("allows valid HTTPS URLs and returns the URL string", () => {
      const result = validateSafeOutboundUrl("https://example.com/webhook");
      expect(result).toBe("https://example.com/webhook");
    });

    it("allows HTTPS URLs with paths and query params", () => {
      const result = validateSafeOutboundUrl("https://api.example.com/v1/hook?token=abc");
      expect(result).toBe("https://api.example.com/v1/hook?token=abc");
    });
  });

  describe("localhost handling", () => {
    it("blocks http://localhost by default", () => {
      expect(() => validateSafeOutboundUrl("http://localhost:3000/hook")).toThrow();
    });

    it("allows http://localhost when allowLocalhost is true", () => {
      const result = validateSafeOutboundUrl("http://localhost:3000/hook", {
        allowLocalhost: true,
      });
      expect(result).toBe("http://localhost:3000/hook");
    });
  });

  describe("private IP blocking", () => {
    it.each([
      ["http://10.0.0.1/hook", "10.x"],
      ["http://192.168.1.1/hook", "192.168.x"],
      ["http://172.16.0.1/hook", "172.16.x"],
      ["http://127.0.0.1/hook", "127.x"],
    ])("blocks %s (%s range)", (url) => {
      expect(() => validateSafeOutboundUrl(url)).toThrow();
    });
  });

  describe("cloud metadata blocking", () => {
    it("blocks cloud metadata endpoint 169.254.169.254", () => {
      expect(() =>
        validateSafeOutboundUrl("http://169.254.169.254/latest/meta-data/"),
      ).toThrow();
    });

    it("blocks metadata.google.internal", () => {
      expect(() =>
        validateSafeOutboundUrl("http://metadata.google.internal/computeMetadata/v1/"),
      ).toThrow();
    });
  });

  describe("invalid URLs", () => {
    it("throws on malformed URLs", () => {
      expect(() => validateSafeOutboundUrl("not-a-url")).toThrow("Invalid URL");
    });

    it("throws on empty string", () => {
      expect(() => validateSafeOutboundUrl("")).toThrow("Invalid URL");
    });
  });

  describe("credentials in URL", () => {
    it("throws when URL contains username", () => {
      expect(() =>
        validateSafeOutboundUrl("https://user@example.com/hook"),
      ).toThrow("credentials");
    });

    it("throws when URL contains username and password", () => {
      expect(() =>
        validateSafeOutboundUrl("https://user:pass@example.com/hook"),
      ).toThrow("credentials");
    });
  });

  describe("protocol enforcement", () => {
    it("throws for ftp:// protocol", () => {
      expect(() => validateSafeOutboundUrl("ftp://example.com/file")).toThrow();
    });

    it("throws for file:// protocol", () => {
      expect(() => validateSafeOutboundUrl("file:///etc/passwd")).toThrow();
    });
  });

  describe("IPv6", () => {
    it("blocks IPv6 loopback ::1", () => {
      expect(() => validateSafeOutboundUrl("http://[::1]:3000/hook")).toThrow();
    });
  });
});
