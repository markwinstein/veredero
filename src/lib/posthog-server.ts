import { createHash } from "node:crypto";

const CAPTURE_TIMEOUT_MS = 3000;
const DEFAULT_POSTHOG_HOST = "https://us.i.posthog.com";

export type NewsletterConfirmedProperties = {
  signup_path: string;
  country: string | null;
  region: string | null;
  city: string | null;
  matched_maker: string | null;
};

function posthogApiKey(): string | null {
  return (
    process.env.POSTHOG_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim() ||
    null
  );
}

function posthogHost(): string {
  const host =
    process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || DEFAULT_POSTHOG_HOST;
  return host.replace(/\/+$/, "");
}

export function hashNewsletterDistinctId(email: string): string {
  return createHash("sha256").update(email).digest("hex");
}

export async function captureNewsletterConfirmed(
  email: string,
  properties: NewsletterConfirmedProperties,
): Promise<void> {
  const apiKey = posthogApiKey();
  if (!apiKey) return;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CAPTURE_TIMEOUT_MS);

  try {
    await fetch(`${posthogHost()}/capture/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        event: "newsletter_confirmed",
        distinct_id: hashNewsletterDistinctId(email),
        properties,
      }),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}
