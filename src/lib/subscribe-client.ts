import { NEWSLETTER_COPY } from "@/lib/newsletter";

export type SubscribeResult =
  | { ok: true; alreadySubscribed: boolean }
  | { ok: false; error: string };

export async function submitNewsletterSubscription(input: {
  email: string;
  source: string;
  website: string;
  signupPath: string;
  turnstileToken: string;
}): Promise<SubscribeResult> {
  try {
    const response = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: input.email,
        source: input.source,
        website: input.website,
        signupPath: input.signupPath,
        turnstileToken: input.turnstileToken,
      }),
    });

    const data = (await response.json().catch(() => null)) as
      | { ok?: boolean; alreadySubscribed?: boolean; error?: string }
      | null;

    if (!response.ok || !data?.ok) {
      return {
        ok: false,
        error: data?.error || NEWSLETTER_COPY.genericError,
      };
    }

    return {
      ok: true,
      alreadySubscribed: data.alreadySubscribed === true,
    };
  } catch {
    return { ok: false, error: NEWSLETTER_COPY.genericError };
  }
}
