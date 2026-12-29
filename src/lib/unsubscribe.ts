import { createHmac, timingSafeEqual } from "node:crypto";
import { isValidNewsletterEmail, normalizeNewsletterEmail } from "@/lib/newsletter";

const TOKEN_PREFIX = "unsubscribe:v1:";
const PRODUCTION_ORIGIN = "https://veredero.com";

export function getUnsubscribeSecret(): string | null {
  const secret =
    process.env.UNSUBSCRIBE_SECRET?.trim() || process.env.RESEND_API_KEY?.trim();
  return secret || null;
}

export function createUnsubscribeToken(
  email: string,
  secret: string,
): string {
  return createHmac("sha256", secret)
    .update(`${TOKEN_PREFIX}${email}`)
    .digest("hex");
}

export function verifyUnsubscribeToken(
  email: string,
  token: string,
  secret: string,
): boolean {
  if (!token || !/^[0-9a-f]+$/i.test(token)) return false;

  const expected = createUnsubscribeToken(email, secret);
  const actualBuffer = Buffer.from(token, "hex");
  const expectedBuffer = Buffer.from(expected, "hex");

  if (actualBuffer.length !== expectedBuffer.length) return false;
  return timingSafeEqual(actualBuffer, expectedBuffer);
}

export function parseUnsubscribeCredentials(input: {
  email?: unknown;
  token?: unknown;
}): { email: string; token: string } | null {
  const email = normalizeNewsletterEmail(input.email);
  const token = typeof input.token === "string" ? input.token.trim() : "";

  if (!isValidNewsletterEmail(email) || !token) return null;
  return { email, token };
}

export function buildUnsubscribeUrl(origin: string, email: string, secret: string): string {
  const url = new URL("/unsubscribe", origin);
  url.searchParams.set("email", email);
  url.searchParams.set("token", createUnsubscribeToken(email, secret));
  return url.toString();
}

export function buildUnsubscribeApiUrl(
  origin: string,
  email: string,
  secret: string,
): string {
  const url = new URL("/api/unsubscribe", origin);
  url.searchParams.set("email", email);
  url.searchParams.set("token", createUnsubscribeToken(email, secret));
  return url.toString();
}

export function publicOriginFromRequest(request: Request): string {
  const forwardedHost =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  const host = forwardedHost.split(",")[0]?.trim().toLowerCase() ?? "";
  const hostname = host.split(":")[0] ?? "";

  if (hostname === "veredero.com" || hostname === "www.veredero.com") {
    return PRODUCTION_ORIGIN;
  }

  if (!host) return PRODUCTION_ORIGIN;

  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  const proto =
    forwardedProto ||
    (hostname === "localhost" || hostname === "127.0.0.1" ? "http" : "https");

  return `${proto}://${host}`;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
