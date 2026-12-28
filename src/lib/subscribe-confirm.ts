import { createHmac, timingSafeEqual } from "node:crypto";
import {
  isValidNewsletterEmail,
  normalizeNewsletterEmail,
} from "@/lib/newsletter";

const CONFIRM_DOMAIN = "subscribe-confirm:v1";
export const SUBSCRIBE_CONFIRM_TTL_MS = 48 * 60 * 60 * 1000;
const MAX_SIGNUP_PATH_LENGTH = 512;

export type SubscribeConfirmPayload = {
  email: string;
  signupPath: string;
  exp: number;
};

export function sanitizeSignupPath(value: unknown): string {
  if (typeof value !== "string") return "/";

  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return "/";
  if (trimmed.includes("\\") || trimmed.includes("://")) return "/";

  const pathOnly = trimmed.split(/[?#]/, 1)[0] ?? "/";
  if (
    !pathOnly.startsWith("/") ||
    pathOnly.startsWith("//") ||
    pathOnly.length === 0 ||
    pathOnly.length > MAX_SIGNUP_PATH_LENGTH
  ) {
    return "/";
  }

  return pathOnly;
}

function encodePayload(payload: SubscribeConfirmPayload): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

function signPayload(encoded: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(`${CONFIRM_DOMAIN}:${encoded}`)
    .digest("base64url");
}

function signaturesMatch(actual: string, expected: string): boolean {
  const actualBuffer = Buffer.from(actual);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length) return false;
  return timingSafeEqual(actualBuffer, expectedBuffer);
}

export function createSubscribeConfirmToken(
  input: { email: string; signupPath: unknown },
  secret: string,
  now = Date.now(),
): string {
  const payload: SubscribeConfirmPayload = {
    email: normalizeNewsletterEmail(input.email),
    signupPath: sanitizeSignupPath(input.signupPath),
    exp: now + SUBSCRIBE_CONFIRM_TTL_MS,
  };
  const encoded = encodePayload(payload);
  return `${encoded}.${signPayload(encoded, secret)}`;
}

export function verifySubscribeConfirmToken(
  token: string,
  secret: string,
  now = Date.now(),
): SubscribeConfirmPayload | null {
  const trimmed = token.trim();
  const separator = trimmed.lastIndexOf(".");
  if (separator <= 0 || separator === trimmed.length - 1) return null;

  const encoded = trimmed.slice(0, separator);
  const signature = trimmed.slice(separator + 1);
  if (!encoded || !signature) return null;

  const expected = signPayload(encoded, secret);
  if (!signaturesMatch(signature, expected)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as Partial<SubscribeConfirmPayload>;

    const email = normalizeNewsletterEmail(parsed.email);
    const exp = typeof parsed.exp === "number" ? parsed.exp : NaN;
    if (!isValidNewsletterEmail(email) || !Number.isFinite(exp) || exp <= now) {
      return null;
    }

    return {
      email,
      signupPath: sanitizeSignupPath(parsed.signupPath),
      exp,
    };
  } catch {
    return null;
  }
}

export function buildSubscribeConfirmUrl(origin: string, token: string): string {
  const url = new URL("/api/subscribe/confirm", origin);
  url.searchParams.set("token", token);
  return url.toString();
}
