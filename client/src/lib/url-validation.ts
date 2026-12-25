/**
 * Client-side pre-flight URL validator aligned with the Express API
 * (`server/utils/validateUrl.js`). Note: DNS resolution and SSRF blocking
 * are still enforced authoritatively by the backend and Squid egress proxy.
 */

export interface UrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  error?: string;
}

function isPrivateIPv4(hostname: string): boolean {
  const parts = hostname.split(".");
  if (parts.length !== 4) return false;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;

  const [a, b] = nums;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateIPv6Literal(hostname: string): boolean {
  if (!hostname.startsWith("[") || !hostname.endsWith("]")) return false;
  const inner = hostname.slice(1, -1).toLowerCase();
  if (inner === "::" || inner === "::1") return true;
  if (inner.startsWith("fc") || inner.startsWith("fd")) return true;
  if (inner.startsWith("fe80:")) return true;
  if (inner.startsWith("::ffff:")) {
    const mapped = inner.slice(7);
    if (isPrivateIPv4(mapped)) return true;
  }
  return false;
}

export function validateScanUrl(rawInput: string): UrlValidationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, error: "Website URL is required." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: "Please enter a full URL including https:// or http://",
    };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { valid: false, error: "Only HTTP and HTTPS URLs are allowed." };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      error: "URLs containing credentials are not allowed.",
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname ||
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  ) {
    return {
      valid: false,
      error: "Private or internal URLs are not allowed.",
    };
  }

  if (isPrivateIPv4(hostname) || isPrivateIPv6Literal(hostname)) {
    return {
      valid: false,
      error: "Private or internal IP addresses are not allowed.",
    };
  }

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
  };
}
