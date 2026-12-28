import { createHmac } from "node:crypto";

const WEBHOOK_TIMEOUT_MS = 5000;

export type SubscriberWebhookPayload = {
  email: string;
  totalSubscribers: number | null;
  city: string | null;
  region: string | null;
  country: string | null;
  signupPath: string;
  makerName: string | null;
};

export async function notifySubscriberWebhook(
  payload: SubscriberWebhookPayload,
): Promise<void> {
  const url = process.env.VEREDERO_SUBSCRIBER_WEBHOOK_URL?.trim();
  const secret = process.env.VEREDERO_SUBSCRIBER_WEBHOOK_SECRET?.trim();
  if (!url || !secret) return;

  const rawBody = JSON.stringify(payload);
  const timestamp = Math.floor(Date.now() / 1000);
  const hmacHex = createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS);

  try {
    await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Veredero-Signature": `t=${timestamp},v1=${hmacHex}`,
      },
      body: rawBody,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}
