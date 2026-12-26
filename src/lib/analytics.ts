import posthog from "posthog-js";
import type { NewsletterSource } from "@/lib/newsletter";

function canCapture(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY) &&
    posthog.__loaded
  );
}

export function captureNewsletterSubscribed(source: NewsletterSource) {
  if (!canCapture()) return;

  posthog.capture(
    "newsletter_subscribed",
    { source },
    {
      transport: "sendBeacon",
      send_instantly: true,
    },
  );
}
