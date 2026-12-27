import { Resend } from "resend";
import { isValidNewsletterEmail, normalizeNewsletterEmail } from "@/lib/newsletter";
import {
  getUnsubscribeSecret,
  parseUnsubscribeCredentials,
  publicOriginFromRequest,
  verifyUnsubscribeToken,
} from "@/lib/unsubscribe";

export const dynamic = "force-dynamic";

type ResendErrorLike = {
  message?: string;
  name?: string;
  statusCode?: number | null;
};

type UnsubscribeStatus = "ok" | "invalid" | "error";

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

function redirectToStatus(request: Request, status: UnsubscribeStatus) {
  const url = new URL("/unsubscribed", publicOriginFromRequest(request));
  if (status !== "ok") {
    url.searchParams.set("status", status);
  }
  return Response.redirect(url, 303);
}

function oneClickResponse(status: number) {
  return new Response(null, { status });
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

async function markContactUnsubscribed(email: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error("Newsletter unsubscribe is missing Resend configuration.");
    return false;
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.contacts.update({
    email,
    unsubscribed: true,
  });

  if (!error || isNotFoundError(error)) return true;

  console.error("Newsletter unsubscribe failed:", error.message);
  return false;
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

  const updated = await markContactUnsubscribed(email);
  return updated ? "ok" : "error";
}

export async function GET(request: Request) {
  const status = await unsubscribeFromRequest(request);
  return redirectToStatus(request, status);
}

export async function POST(request: Request) {
  const status = await unsubscribeFromRequest(request);

  if (status === "ok") {
    return oneClickResponse(200);
  }

  if (status === "invalid") {
    return oneClickResponse(400);
  }

  return oneClickResponse(500);
}
