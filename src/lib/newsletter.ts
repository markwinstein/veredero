import { isValidContactEmail } from "@/lib/contact";

export const NEWSLETTER_SUBSCRIBED_KEY = "veredero_newsletter_subscribed";
export const NEWSLETTER_PROMPT_DISMISSED_KEY =
  "veredero_newsletter_prompt_dismissed";
export const NEWSLETTER_LISTING_CLICKS_KEY = "veredero_listing_clicks";
export const NEWSLETTER_SUBSCRIBED_EVENT = "veredero-newsletter-subscribed";
export const NEWSLETTER_TURNSTILE_ACTION = "newsletter";

export const NEWSLETTER_SOURCES = [
  "header",
  "second_click_modal",
  "tuesday_picks_modal",
] as const;
export type NewsletterSource = (typeof NEWSLETTER_SOURCES)[number];

export const NEWSLETTER_COPY = {
  invalidEmail: "Enter a valid email address.",
  genericError: "Unable to subscribe right now. Please try again later.",
  subscribed: "Check your inbox to confirm your subscription.",
  alreadySubscribed: "You're already on the list.",
} as const;

export function normalizeNewsletterEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidNewsletterEmail(value: string): boolean {
  return isValidContactEmail(value);
}

export function isNewsletterSource(value: unknown): value is NewsletterSource {
  return NEWSLETTER_SOURCES.some((source) => source === value);
}

export function markNewsletterSubscribed() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(NEWSLETTER_SUBSCRIBED_KEY, "1");
  } catch {
    // Ignore quota / private-mode storage failures.
  }
  window.dispatchEvent(new Event(NEWSLETTER_SUBSCRIBED_EVENT));
}

export function isNewsletterSubscribed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(NEWSLETTER_SUBSCRIBED_KEY) === "1";
  } catch {
    return false;
  }
}

export function isNewsletterPromptDismissed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(NEWSLETTER_PROMPT_DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

export function markNewsletterPromptDismissed() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(NEWSLETTER_PROMPT_DISMISSED_KEY, "1");
  } catch {
    // Ignore quota / private-mode storage failures.
  }
}

export function readListingClickCount(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = sessionStorage.getItem(NEWSLETTER_LISTING_CLICKS_KEY);
    const count = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(count) && count > 0 ? count : 0;
  } catch {
    return 0;
  }
}

export function writeListingClickCount(count: number) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(NEWSLETTER_LISTING_CLICKS_KEY, String(count));
  } catch {
    // Ignore quota / private-mode storage failures.
  }
}

export function isMakerListingPath(pathname: string): boolean {
  return /^\/makers\/[^/]+\/?$/.test(pathname);
}
