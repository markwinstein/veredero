import { Resend } from "resend";
import { isValidNewsletterEmail, normalizeNewsletterEmail } from "@/lib/newsletter";
import { wantsJsonResponse } from "@/lib/newsletter-status";
import { removeContactFromSegment } from "@/lib/resend-newsletter";
import {
  getUnsubscribeSecret,
  parseUnsubscribeCredentials,
  publicOriginFromRequest,
  verifyUnsubscribeToken,
} from "@/lib/unsubscribe";

export const dynamic = "force-dynamic";

type UnsubscribeStatus = "ok" | "invalid" | "error";

const UNSUBSCRIBE_ERRORS: Record<"invalid" | "error", string> = {
  invalid: "This unsubscribe link has expired or is incomplete.",
  error: "We were unable to update your subscription.",
};

function redirectToLanding(request: Request) {
  const incoming = new URL(request.url);
  const url = new URL("/unsubscribe", publicOriginFromRequest(request));
  const email = incoming.searchParams.get("email")?.trim() ?? "";
  const token = incoming.searchParams.get("token")?.trim() ?? "";
  if (email) url.searchParams.set("email", email);
  if (token) url.searchParams.set("token", token);
  return Response.redirect(url, 302);
}

function oneClickResponse(status: number) {
  return new Response(null, { status });
}

function unsubscribeJson(status: UnsubscribeStatus) {
  if (status === "ok") {
    return Response.json({ ok: true });
  }

  return Response.json(
    { ok: false, error: UNSUBSCRIBE_ERRORS[status] },
    { status: status === "invalid" ? 400 : 500 },
  );
}

async function readCredentials(request: Request): Promise<{
  email: string;
  token: string;
} | null> {
  const url = new URL(request.url);
  const fromQuery = parseUnsubscribeCredentials({
    email: url.searchParams.get("email"),
    token: url.searchParams.get("token"),
  });
  if (fromQuery) return fromQuery;

  if (request.method !== "POST") return null;

  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("application/json")) {
      const body = (await request.json()) as Record<string, unknown>;
      return parseUnsubscribeCredentials({
        email: body.email,
        token: body.token,
      });
    }

    const form = await request.formData();
    return parseUnsubscribeCredentials({
      email: form.get("email"),
      token: form.get("token"),
    });
  } catch {
    return null;
  }
}

async function removeContactFromNewsletterSegment(
  email: string,
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const segmentId = process.env.RESEND_NEWSLETTER_SEGMENT_ID?.trim();
  if (!apiKey || !segmentId) {
    console.error("Newsletter unsubscribe is missing Resend configuration.");
    return false;
  }

  const resend = new Resend(apiKey);

  try {
    await removeContactFromSegment(resend, email, segmentId);
    return true;
  } catch (error) {
    console.error(
      "Newsletter unsubscribe failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return false;
  }
}

async function unsubscribeFromRequest(
  request: Request,
): Promise<UnsubscribeStatus> {
  const credentials = await readCredentials(request);
  const secret = getUnsubscribeSecret();

  if (!credentials || !secret) {
    return credentials ? "error" : "invalid";
  }

  const email = normalizeNewsletterEmail(credentials.email);
  if (
    !isValidNewsletterEmail(email) ||
    !verifyUnsubscribeToken(email, credentials.token, secret)
  ) {
    return "invalid";
  }

  const removed = await removeContactFromNewsletterSegment(email);
  return removed ? "ok" : "error";
}

export async function GET(request: Request) {
  return redirectToLanding(request);
}

export async function POST(request: Request) {
  const status = await unsubscribeFromRequest(request);

  if (wantsJsonResponse(request)) {
    return unsubscribeJson(status);
  }

  if (status === "ok") {
    return oneClickResponse(200);
  }

  if (status === "invalid") {
    return oneClickResponse(400);
  }

  return oneClickResponse(500);
}
