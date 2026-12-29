import { Resend } from "resend";
import { matchMakerNameByEmail } from "@/lib/maker-email-match";
import { wantsJsonResponse } from "@/lib/newsletter-status";
import { captureNewsletterConfirmed } from "@/lib/posthog-server";
import {
  countActiveSegmentSubscribers,
  ensureActiveContact,
} from "@/lib/resend-newsletter";
import { verifySubscribeConfirmToken } from "@/lib/subscribe-confirm";
import { readSubscriberGeo } from "@/lib/subscriber-geo";
import { notifySubscriberWebhook } from "@/lib/subscriber-webhook";
import {
  getUnsubscribeSecret,
  publicOriginFromRequest,
} from "@/lib/unsubscribe";

export const dynamic = "force-dynamic";

type ConfirmStatus = "confirmed" | "already" | "invalid" | "error";

const CONFIRM_ERRORS: Record<"invalid" | "error", string> = {
  invalid: "This confirmation link has expired or is incomplete.",
  error: "We were unable to confirm your subscription.",
};

function redirectToLanding(request: Request) {
  const token = new URL(request.url).searchParams.get("token")?.trim() ?? "";
  const url = new URL("/subscribe/confirm", publicOriginFromRequest(request));
  if (token) url.searchParams.set("token", token);
  return Response.redirect(url, 302);
}

function confirmJson(status: ConfirmStatus) {
  if (status === "confirmed" || status === "already") {
    return Response.json({ ok: true, status });
  }

  return Response.json(
    { ok: false, status, error: CONFIRM_ERRORS[status] },
    { status: status === "invalid" ? 400 : 500 },
  );
}

function redirectToStatus(request: Request, status: ConfirmStatus) {
  const url = new URL("/subscribed", publicOriginFromRequest(request));
  url.searchParams.set("status", status);
  return Response.redirect(url, 303);
}

async function readConfirmToken(request: Request): Promise<string> {
  const fromQuery = new URL(request.url).searchParams.get("token")?.trim() ?? "";
  if (fromQuery) return fromQuery;

  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("application/json")) {
      const body = (await request.json()) as Record<string, unknown>;
      return typeof body.token === "string" ? body.token.trim() : "";
    }

    const form = await request.formData();
    const token = form.get("token");
    return typeof token === "string" ? token.trim() : "";
  } catch {
    return "";
  }
}

async function confirmFromToken(
  request: Request,
  token: string,
): Promise<ConfirmStatus> {
  const secret = getUnsubscribeSecret();

  if (!token || !secret) {
    return token ? "error" : "invalid";
  }

  const payload = verifySubscribeConfirmToken(token, secret);
  if (!payload) return "invalid";

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const segmentId = process.env.RESEND_NEWSLETTER_SEGMENT_ID?.trim();
  if (!apiKey || !segmentId) {
    console.error("Newsletter confirm is missing Resend configuration.");
    return "error";
  }

  const resend = new Resend(apiKey);

  try {
    const { alreadySubscribed } = await ensureActiveContact(
      resend,
      payload.email,
      segmentId,
    );

    if (alreadySubscribed) {
      return "already";
    }

    const totalSubscribers = await countActiveSegmentSubscribers(
      resend,
      segmentId,
    );
    const geo = readSubscriberGeo(request);
    const makerName = matchMakerNameByEmail(payload.email);

    try {
      await notifySubscriberWebhook({
        email: payload.email,
        totalSubscribers,
        city: geo.city,
        region: geo.region,
        country: geo.country,
        signupPath: payload.signupPath,
        makerName,
      });
    } catch (error) {
      console.error(
        "Subscriber webhook failed:",
        error instanceof Error ? error.message : "unknown error",
      );
    }

    try {
      await captureNewsletterConfirmed(payload.email, {
        signup_path: payload.signupPath,
        country: geo.country,
        region: geo.region,
        city: geo.city,
        matched_maker: makerName,
      });
    } catch (error) {
      console.error(
        "Newsletter confirmed analytics failed:",
        error instanceof Error ? error.message : "unknown error",
      );
    }

    return "confirmed";
  } catch (error) {
    console.error(
      "Newsletter confirm failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return "error";
  }
}

export async function GET(request: Request) {
  return redirectToLanding(request);
}

export async function POST(request: Request) {
  const token = await readConfirmToken(request);
  const status = await confirmFromToken(request, token);

  if (wantsJsonResponse(request)) {
    return confirmJson(status);
  }

  return redirectToStatus(request, status);
}
