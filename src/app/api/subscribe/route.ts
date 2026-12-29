import { createHash } from "node:crypto";
import { Resend } from "resend";
import {
  buildConfirmHtml,
  buildConfirmText,
  CONFIRM_SUBJECT,
} from "@/lib/confirm-email";
import {
  isValidNewsletterEmail,
  NEWSLETTER_COPY,
  NEWSLETTER_TURNSTILE_ACTION,
  normalizeNewsletterEmail,
} from "@/lib/newsletter";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { isActiveNewsletterSubscriber } from "@/lib/resend-newsletter";
import {
  buildSubscribeConfirmUrl,
  createSubscribeConfirmToken,
  sanitizeSignupPath,
} from "@/lib/subscribe-confirm";
import {
  getUnsubscribeSecret,
  publicOriginFromRequest,
} from "@/lib/unsubscribe";

const GENERIC_ERROR = NEWSLETTER_COPY.genericError;
const INVALID_EMAIL = NEWSLETTER_COPY.invalidEmail;
const CONFIRM_IDEMPOTENCY_WINDOW_MS = 5 * 60 * 1000;

function jsonError(message: string, status: number) {
  return Response.json({ ok: false, error: message }, { status });
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function confirmIdempotencyKey(email: string, signupPath: string): string {
  const bucket = Math.floor(Date.now() / CONFIRM_IDEMPOTENCY_WINDOW_MS);
  const digest = createHash("sha256")
    .update(`${email}\n${signupPath}`)
    .digest("hex")
    .slice(0, 32);
  return `subscribe-confirm/${digest}/${bucket}`;
}

async function sendConfirmEmail(
  resend: Resend,
  email: string,
  signupPath: string,
  origin: string,
): Promise<void> {
  const from =
    process.env.CONTACT_FROM_EMAIL?.trim() || "Veredero <noreply@veredero.com>";
  const replyTo = process.env.CONTACT_TO_EMAIL?.trim() || "hello@veredero.com";
  const secret = getUnsubscribeSecret();
  if (!secret) {
    throw new Error("Unable to sign the subscription confirmation link.");
  }

  const token = createSubscribeConfirmToken({ email, signupPath }, secret);
  const confirmUrl = buildSubscribeConfirmUrl(origin, token);

  const { error } = await resend.emails.send(
    {
      from,
      to: email,
      replyTo,
      subject: CONFIRM_SUBJECT,
      html: buildConfirmHtml(confirmUrl),
      text: buildConfirmText(confirmUrl),
    },
    { idempotencyKey: confirmIdempotencyKey(email, signupPath) },
  );

  if (error) {
    throw new Error(error.message || "Unable to send confirmation email.");
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(INVALID_EMAIL, 400);
  }

  if (body && typeof body === "object") {
    const website = asString((body as Record<string, unknown>).website);
    if (website.length > 0) {
      return Response.json({ ok: true });
    }
  }

  const email = normalizeNewsletterEmail(
    body && typeof body === "object"
      ? (body as Record<string, unknown>).email
      : "",
  );

  if (!isValidNewsletterEmail(email)) {
    return jsonError(INVALID_EMAIL, 400);
  }

  const turnstileToken =
    body && typeof body === "object"
      ? (body as Record<string, unknown>).turnstileToken
      : undefined;
  const verificationError = await verifyTurnstileToken(
    request,
    turnstileToken,
    NEWSLETTER_TURNSTILE_ACTION,
  );
  if (verificationError) {
    return verificationError;
  }

  const signupPath = sanitizeSignupPath(
    body && typeof body === "object"
      ? (body as Record<string, unknown>).signupPath
      : "",
  );

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const segmentId = process.env.RESEND_NEWSLETTER_SEGMENT_ID?.trim();
  if (!apiKey || !segmentId) {
    console.error("Newsletter subscribe is missing Resend configuration.");
    return jsonError(GENERIC_ERROR, 500);
  }

  const secret = getUnsubscribeSecret();
  if (!secret) {
    console.error("Newsletter subscribe is missing a signing secret.");
    return jsonError(GENERIC_ERROR, 500);
  }

  const resend = new Resend(apiKey);

  try {
    const alreadySubscribed = await isActiveNewsletterSubscriber(
      resend,
      email,
      segmentId,
    );

    if (alreadySubscribed) {
      return Response.json({ ok: true, alreadySubscribed: true });
    }

    try {
      await sendConfirmEmail(
        resend,
        email,
        signupPath,
        publicOriginFromRequest(request),
      );
    } catch (error) {
      console.error(
        "Newsletter confirmation email failed:",
        error instanceof Error ? error.message : "unknown error",
      );
      return jsonError(GENERIC_ERROR, 500);
    }

    return Response.json({ ok: true, alreadySubscribed: false });
  } catch (error) {
    console.error(
      "Newsletter subscribe failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return jsonError(GENERIC_ERROR, 500);
  }
}
