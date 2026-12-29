import { createHash } from "node:crypto";
import { Resend } from "resend";
import {
  CONTACT_LIMITS,
  contactTopicLabel,
  isContactTopic,
  isValidContactEmail,
  type ContactTopic,
} from "@/lib/contact";
import { verifyTurnstileToken } from "@/lib/turnstile";

const GENERIC_ERROR = "Unable to send your message. Please try again later.";
const VALIDATION_ERROR = "Please check the form and try again.";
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
  const verificationError = await verifyTurnstileToken(
    request,
    turnstileToken,
    EXPECTED_TURNSTILE_ACTION,
  );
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
