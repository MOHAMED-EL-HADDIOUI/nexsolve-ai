import { isIP } from "net";

const BLOCKED_HOSTS = new Set(["localhost", "metadata.google.internal", "169.254.169.254"]);

function isPrivateIPv4(hostname: string): boolean {
  const parts = hostname.split(".").map((part) => Number(part));
  if (
    parts.length !== 4 ||
    parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)
  ) {
    return false;
  }

  const [a, b] = parts;
  return (
    a === 10 ||
    a === 127 ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 169 && b === 254) ||
    a === 0
  );
}

function isPrivateIPv6(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  return (
    normalized === "::1" ||
    normalized.startsWith("fc") ||
    normalized.startsWith("fd") ||
    normalized.startsWith("fe80")
  );
}

export function validateSafeOutboundUrl(
  rawUrl: string,
  options: { allowLocalhost?: boolean } = {}
): string {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error("Invalid URL");
  }

  if (!["https:", "http:"].includes(url.protocol)) {
    throw new Error("URL must use HTTP or HTTPS");
  }

  if (url.username || url.password) {
    throw new Error("URL must not include credentials");
  }

  if (url.protocol !== "https:" && !options.allowLocalhost) {
    throw new Error("URL must use HTTPS");
  }

  const hostname = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  const ipVersion = isIP(hostname);
  const blocked =
    BLOCKED_HOSTS.has(hostname) ||
    (ipVersion === 4 && isPrivateIPv4(hostname)) ||
    (ipVersion === 6 && isPrivateIPv6(hostname));

  if (blocked && !options.allowLocalhost) {
    throw new Error("URL host is not allowed");
  }

  return url.toString();
}
