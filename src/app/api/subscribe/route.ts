import { createHash } from "node:crypto";
import { Resend } from "resend";
import {
  isValidNewsletterEmail,
  NEWSLETTER_COPY,
  normalizeNewsletterEmail,
} from "@/lib/newsletter";
import {
  buildUnsubscribeUrl,
  getUnsubscribeSecret,
  publicOriginFromRequest,
} from "@/lib/unsubscribe";
import {
  buildWelcomeHtml,
  buildWelcomeText,
  WELCOME_SUBJECT,
} from "@/lib/welcome-email";

const GENERIC_ERROR = NEWSLETTER_COPY.genericError;
const INVALID_EMAIL = NEWSLETTER_COPY.invalidEmail;

type ResendErrorLike = {
  message?: string;
  name?: string;
  statusCode?: number | null;
};

function jsonError(message: string, status: number) {
  return Response.json({ ok: false, error: message }, { status });
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function errorMessage(error: ResendErrorLike | null | undefined): string {
  return (error?.message ?? "").toLowerCase();
}

function isNotFoundError(error: ResendErrorLike | null | undefined): boolean {
  if (!error) return false;
  const message = errorMessage(error);
  return (
    error.statusCode === 404 ||
    error.name === "not_found" ||
    message.includes("not found")
  );
}

function isAlreadyExistsError(error: ResendErrorLike | null | undefined): boolean {
  if (!error) return false;
  const message = errorMessage(error);
  return (
    error.statusCode === 409 ||
    message.includes("already exists") ||
    message.includes("already been added") ||
    message.includes("duplicate")
  );
}

async function contactIsInSegment(
  resend: Resend,
  email: string,
  segmentId: string,
): Promise<boolean> {
  const { data, error } = await resend.contacts.segments.list({
    email,
    limit: 100,
  });

  if (error) {
    if (isNotFoundError(error)) return false;
    throw new Error(error.message || "Unable to list contact segments.");
  }

  return Boolean(data?.data?.some((segment) => segment.id === segmentId));
}

async function addContactToSegment(
  resend: Resend,
  email: string,
  segmentId: string,
): Promise<void> {
  const { error } = await resend.contacts.segments.add({ email, segmentId });
  if (!error || isAlreadyExistsError(error)) return;
  throw new Error(error.message || "Unable to add contact to segment.");
}

async function ensureActiveContact(
  resend: Resend,
  email: string,
  segmentId: string,
): Promise<{ alreadySubscribed: boolean }> {
  const existing = await resend.contacts.get(email);

  if (existing.error && !isNotFoundError(existing.error)) {
    throw new Error(existing.error.message || "Unable to look up contact.");
  }

  if (!existing.data) {
    const created = await resend.contacts.create({
      email,
      unsubscribed: false,
      segments: [{ id: segmentId }],
    });

    if (!created.error) {
      return { alreadySubscribed: false };
    }

    if (!isAlreadyExistsError(created.error)) {
      throw new Error(created.error.message || "Unable to create contact.");
    }
  }

  const contact =
    existing.data ??
    (await resend.contacts.get(email)).data;

  if (!contact) {
    throw new Error("Unable to load contact after create.");
  }

  const inSegment = await contactIsInSegment(resend, email, segmentId);
  const alreadySubscribed = inSegment && contact.unsubscribed !== true;

  if (contact.unsubscribed) {
    const updated = await resend.contacts.update({
      email,
      unsubscribed: false,
    });
    if (updated.error) {
      throw new Error(updated.error.message || "Unable to update contact.");
    }
  }

  if (!inSegment) {
    await addContactToSegment(resend, email, segmentId);
  }

  return { alreadySubscribed };
}

async function sendWelcomeEmail(
  resend: Resend,
  email: string,
  origin: string,
): Promise<void> {
  const from =
    process.env.CONTACT_FROM_EMAIL?.trim() || "Veredero <noreply@veredero.com>";
  const replyTo = process.env.CONTACT_TO_EMAIL?.trim() || "hello@veredero.com";
  const secret = getUnsubscribeSecret();
  if (!secret) {
    throw new Error("Unable to sign the welcome email unsubscribe link.");
  }

  const unsubscribeUrl = buildUnsubscribeUrl(origin, email, secret);
  const idempotencyKey = `welcome-email/${createHash("sha256")
    .update(email)
    .digest("hex")
    .slice(0, 32)}`;

  const { error } = await resend.emails.send(
    {
      from,
      to: email,
      replyTo,
      subject: WELCOME_SUBJECT,
      html: buildWelcomeHtml(unsubscribeUrl),
      text: buildWelcomeText(unsubscribeUrl),
      headers: {
        "List-Unsubscribe": `<${unsubscribeUrl}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    },
    { idempotencyKey },
  );

  if (error) {
    throw new Error(error.message || "Unable to send welcome email.");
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

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const segmentId = process.env.RESEND_NEWSLETTER_SEGMENT_ID?.trim();
  if (!apiKey || !segmentId) {
    console.error("Newsletter subscribe is missing Resend configuration.");
    return jsonError(GENERIC_ERROR, 500);
  }

  const resend = new Resend(apiKey);

  try {
    const { alreadySubscribed } = await ensureActiveContact(
      resend,
      email,
      segmentId,
    );

    if (!alreadySubscribed) {
      try {
        await sendWelcomeEmail(
          resend,
          email,
          publicOriginFromRequest(request),
        );
      } catch (error) {
        console.error(
          "Newsletter welcome email failed:",
          error instanceof Error ? error.message : "unknown error",
        );
        return jsonError(GENERIC_ERROR, 500);
      }
    }

    return Response.json({ ok: true, alreadySubscribed });
  } catch (error) {
    console.error(
      "Newsletter subscribe failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return jsonError(GENERIC_ERROR, 500);
  }
}
