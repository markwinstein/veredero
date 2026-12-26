import { createHash } from "node:crypto";
import { Resend } from "resend";
import {
  CONTACT_LIMITS,
  contactTopicLabel,
  isContactTopic,
  isValidContactEmail,
  type ContactTopic,
} from "@/lib/contact";

const GENERIC_ERROR = "Unable to send your message. Please try again later.";
const VALIDATION_ERROR = "Please check the form and try again.";
const VERIFICATION_ERROR = "Verification failed. Please try again.";
const TURNSTILE_VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TURNSTILE_TOKEN_MAX_LENGTH = 2048;
const EXPECTED_TURNSTILE_ACTION = "contact";

type ContactPayload = {
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
  website: string;
};

function jsonError(message: string, status: number) {
  return Response.json({ ok: false, error: message }, { status });
}

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parsePayload(body: unknown): ContactPayload | null {
  if (!body || typeof body !== "object") return null;
  const record = body as Record<string, unknown>;
  const topic = record.topic;
  if (!isContactTopic(topic)) return null;

  return {
    name: asTrimmedString(record.name),
    email: asTrimmedString(record.email).toLowerCase(),
    topic,
    message: asTrimmedString(record.message),
    website: asTrimmedString(record.website),
  };
}

function normalizeHostname(value: string | null | undefined): string {
  if (!value) return "";
  let hostname = value.trim().toLowerCase();
  hostname = hostname.replace(/^https?:\/\//, "");
  hostname = hostname.split("/")[0] ?? "";
  hostname = hostname.split(":")[0] ?? "";
  return hostname;
}

function isBlockedProductionHostname(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "vercel.app" ||
    hostname.endsWith(".vercel.app")
  );
}

function allowedTurnstileHostnames(request: Request): Set<string> {
  const hostnames = new Set(
    (process.env.TURNSTILE_HOSTNAMES ?? "")
      .split(",")
      .map((hostname) => normalizeHostname(hostname))
      .filter(Boolean),
  );

  if (process.env.VERCEL_ENV === "preview") {
    for (const candidate of [
      process.env.VERCEL_URL,
      process.env.VERCEL_BRANCH_URL,
    ]) {
      const hostname = normalizeHostname(candidate);
      if (hostname) hostnames.add(hostname);
    }

    const requestHost = normalizeHostname(request.headers.get("host"));
    if (requestHost.endsWith(".vercel.app")) {
      hostnames.add(requestHost);
    }
  }

  if (process.env.VERCEL_ENV === "production") {
    for (const hostname of [...hostnames]) {
      if (isBlockedProductionHostname(hostname)) {
        hostnames.delete(hostname);
      }
    }
  }

  return hostnames;
}

function clientIp(request: Request): string | undefined {
  const forwarded = request.headers.get("x-forwarded-for");
  if (!forwarded) return undefined;
  const first = forwarded.split(",")[0]?.trim();
  return first || undefined;
}

async function verifyTurnstileToken(
  request: Request,
  token: unknown,
): Promise<Response | null> {
  if (
    typeof token !== "string" ||
    token.length === 0 ||
    token.length > TURNSTILE_TOKEN_MAX_LENGTH
  ) {
    return jsonError(VERIFICATION_ERROR, 400);
  }

  const secret = process.env.TURNSTILE_SECRET?.trim();
  if (!secret) {
    return jsonError(GENERIC_ERROR, 500);
  }

  const expectedHostnames = allowedTurnstileHostnames(request);
  if (expectedHostnames.size === 0) {
    return jsonError(VERIFICATION_ERROR, 403);
  }

  let result: {
    success?: unknown;
    action?: unknown;
    hostname?: unknown;
  };

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
    });
    const remoteip = clientIp(request);
    if (remoteip) {
      body.set("remoteip", remoteip);
    }

    const response = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      signal: AbortSignal.timeout(10_000),
      body,
    });

    if (!response.ok) {
      return jsonError(VERIFICATION_ERROR, 403);
    }

    result = (await response.json()) as typeof result;
  } catch {
    return jsonError(VERIFICATION_ERROR, 403);
  }

  if (
    result.success !== true ||
    result.action !== EXPECTED_TURNSTILE_ACTION ||
    typeof result.hostname !== "string" ||
    !expectedHostnames.has(normalizeHostname(result.hostname))
  ) {
    return jsonError(VERIFICATION_ERROR, 403);
  }

  return null;
}

function isValidPayload(payload: ContactPayload): boolean {
  return (
    payload.name.length > 0 &&
    payload.name.length <= CONTACT_LIMITS.name &&
    isValidContactEmail(payload.email) &&
    payload.message.length > 0 &&
    payload.message.length <= CONTACT_LIMITS.message
  );
}

function buildTextBody(payload: ContactPayload, topicLabel: string): string {
  return [
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Topic: ${topicLabel}`,
    "",
    "Message:",
    payload.message,
  ].join("\n");
}

function buildHtmlBody(payload: ContactPayload, topicLabel: string): string {
  return [
    "<p><strong>Name:</strong> " + escapeHtml(payload.name) + "</p>",
    "<p><strong>Email:</strong> " + escapeHtml(payload.email) + "</p>",
    "<p><strong>Topic:</strong> " + escapeHtml(topicLabel) + "</p>",
    "<p><strong>Message:</strong></p>",
    "<p>" + escapeHtml(payload.message).replace(/\n/g, "<br />") + "</p>",
  ].join("");
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(VALIDATION_ERROR, 400);
  }

  if (body && typeof body === "object") {
    const website = asTrimmedString((body as Record<string, unknown>).website);
    if (website) {
      return Response.json({ ok: true });
    }
  }

  const payload = parsePayload(body);
  if (!payload || !isValidPayload(payload)) {
    return jsonError(VALIDATION_ERROR, 400);
  }

  const turnstileToken =
    body && typeof body === "object"
      ? (body as Record<string, unknown>).turnstileToken
      : undefined;
  const verificationError = await verifyTurnstileToken(request, turnstileToken);
  if (verificationError) {
    return verificationError;
  }

  const to = process.env.CONTACT_TO_EMAIL?.trim();
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!to || !apiKey) {
    return jsonError(GENERIC_ERROR, 500);
  }

  const topicLabel = contactTopicLabel(payload.topic);
  const from =
    process.env.CONTACT_FROM_EMAIL?.trim() || "Veredero <noreply@veredero.com>";
  const resend = new Resend(apiKey);
  const idempotencyKey = `contact/${createHash("sha256")
    .update(
      `${payload.email}\n${payload.topic}\n${payload.name}\n${payload.message}`,
    )
    .digest("hex")
    .slice(0, 32)}/${Math.floor(Date.now() / 60_000)}`;

  try {
    const { error } = await resend.emails.send(
      {
        from,
        to,
        replyTo: payload.email,
        subject: `[Veredero · ${topicLabel}] ${payload.name}`,
        text: buildTextBody(payload, topicLabel),
        html: buildHtmlBody(payload, topicLabel),
      },
      { idempotencyKey },
    );

    if (error) {
      console.error("Contact email failed:", error.message);
      return jsonError(GENERIC_ERROR, 500);
    }
  } catch (error) {
    console.error(
      "Contact email failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return jsonError(GENERIC_ERROR, 500);
  }

  return Response.json({ ok: true });
}
