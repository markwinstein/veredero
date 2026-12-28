import { Resend } from "resend";
import { matchMakerNameByEmail } from "@/lib/maker-email-match";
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

function redirectToStatus(request: Request, status: ConfirmStatus) {
  const url = new URL("/subscribed", publicOriginFromRequest(request));
  url.searchParams.set("status", status);
  return Response.redirect(url, 303);
}

async function confirmFromRequest(request: Request): Promise<ConfirmStatus> {
  const token = new URL(request.url).searchParams.get("token")?.trim() ?? "";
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
  const status = await confirmFromRequest(request);
  return redirectToStatus(request, status);
}
