import { createHash } from "node:crypto";
import { Resend } from "resend";
import {
  isValidMakerName,
  isValidMakerNote,
  normalizeMakerWebsite,
  SUBMIT_MAKER_TURNSTILE_ACTION,
} from "@/lib/submit-maker";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { escapeHtml } from "@/lib/unsubscribe";

const GENERIC_ERROR = "Unable to send this suggestion. Please try again later.";
const VALIDATION_ERROR = "Please check the form and try again.";

type SubmitMakerPayload = {
  name: string;
  makerWebsite: string;
  note: string;
  company: string;
};

function jsonError(message: string, status: number) {
  return Response.json({ ok: false, error: message }, { status });
}

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function parsePayload(body: unknown): SubmitMakerPayload | null {
  if (!body || typeof body !== "object") return null;
  const record = body as Record<string, unknown>;
  const makerWebsite = normalizeMakerWebsite(asTrimmedString(record.makerWebsite));
  if (!makerWebsite) return null;

  return {
    name: asTrimmedString(record.name),
    makerWebsite,
    note: asTrimmedString(record.note),
    company: asTrimmedString(record.company),
  };
}

function isValidPayload(payload: SubmitMakerPayload): boolean {
  return (
    isValidMakerName(payload.name) &&
    Boolean(payload.makerWebsite) &&
    isValidMakerNote(payload.note)
  );
}

function buildTextBody(payload: SubmitMakerPayload): string {
  return [
    `Maker: ${payload.name}`,
    `Website: ${payload.makerWebsite}`,
    "",
    "Note:",
    payload.note || "(none)",
  ].join("\n");
}

function buildHtmlBody(payload: SubmitMakerPayload): string {
  return [
    "<p><strong>Maker:</strong> " + escapeHtml(payload.name) + "</p>",
    "<p><strong>Website:</strong> " +
      escapeHtml(payload.makerWebsite) +
      "</p>",
    "<p><strong>Note:</strong></p>",
    "<p>" +
      escapeHtml(payload.note || "(none)").replace(/\n/g, "<br />") +
      "</p>",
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
    const company = asTrimmedString((body as Record<string, unknown>).company);
    if (company) {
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
    SUBMIT_MAKER_TURNSTILE_ACTION,
  );
  if (verificationError) {
    return verificationError;
  }

  const to = process.env.CONTACT_TO_EMAIL?.trim() || "hello@veredero.com";
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return jsonError(GENERIC_ERROR, 500);
  }

  const from =
    process.env.CONTACT_FROM_EMAIL?.trim() || "Veredero <noreply@veredero.com>";
  const resend = new Resend(apiKey);
  const idempotencyKey = `submit-maker/${createHash("sha256")
    .update(`${payload.name}\n${payload.makerWebsite}\n${payload.note}`)
    .digest("hex")
    .slice(0, 32)}/${Math.floor(Date.now() / 60_000)}`;

  try {
    const { error } = await resend.emails.send(
      {
        from,
        to,
        subject: `[Veredero · Maker submission] ${payload.name}`,
        text: buildTextBody(payload),
        html: buildHtmlBody(payload),
      },
      { idempotencyKey },
    );

    if (error) {
      console.error("Maker submission email failed:", error.message);
      return jsonError(GENERIC_ERROR, 500);
    }
  } catch (error) {
    console.error(
      "Maker submission email failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return jsonError(GENERIC_ERROR, 500);
  }

  return Response.json({ ok: true });
}
