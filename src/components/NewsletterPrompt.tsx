"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { captureNewsletterSubscribed } from "@/lib/analytics";
import {
  isMakerListingPath,
  isNewsletterPromptDismissed,
  isNewsletterSubscribed,
  isValidNewsletterEmail,
  markNewsletterPromptDismissed,
  markNewsletterSubscribed,
  NEWSLETTER_COPY,
  NEWSLETTER_SUBSCRIBED_EVENT,
  readListingClickCount,
  writeListingClickCount,
} from "@/lib/newsletter";
import { submitNewsletterSubscription } from "@/lib/subscribe-client";

type Status = "idle" | "loading" | "error" | "success" | "already";

function listingClickFromEvent(event: MouseEvent): boolean {
  const target = event.target;
  if (!(target instanceof Element)) return false;

  const anchor = target.closest("a");
  if (!anchor) return false;
  if (anchor.dataset.listingOutbound === "true") return true;

  try {
    const url = new URL(anchor.href, window.location.origin);
    if (url.origin !== window.location.origin) return false;
    return isMakerListingPath(url.pathname);
  } catch {
    return false;
  }
}

export function NewsletterPrompt() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const submittedHere = useRef(false);
  const titleId = useId();
  const descriptionId = useId();

  const closeAndDismiss = useCallback(() => {
    markNewsletterPromptDismissed();
    setOpen(false);
  }, []);

  useEffect(() => {
    function onListingClick(event: MouseEvent) {
      if (!listingClickFromEvent(event)) return;

      const nextCount = readListingClickCount() + 1;
      writeListingClickCount(nextCount);

      if (nextCount < 2) return;
      if (isNewsletterSubscribed() || isNewsletterPromptDismissed()) return;

      previouslyFocused.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      submittedHere.current = false;
      setOpen(true);
    }

    function onSubscribed() {
      if (submittedHere.current) return;
      setOpen(false);
    }

    document.addEventListener("click", onListingClick, true);
    window.addEventListener(NEWSLETTER_SUBSCRIBED_EVENT, onSubscribed);
    return () => {
      document.removeEventListener("click", onListingClick, true);
      window.removeEventListener(NEWSLETTER_SUBSCRIBED_EVENT, onSubscribed);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    emailRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeAndDismiss();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), [href], [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused.current?.focus();
    };
  }, [open, closeAndDismiss]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;

    const value = email.trim();
    if (!isValidNewsletterEmail(value)) {
      setStatus("error");
      setError(NEWSLETTER_COPY.invalidEmail);
      return;
    }

    setStatus("loading");
    setError("");

    const result = await submitNewsletterSubscription({
      email: value,
      source: "second_click_modal",
      website,
      signupPath: window.location.pathname,
    });

    if (!result.ok) {
      setStatus("error");
      setError(result.error);
      return;
    }

    submittedHere.current = true;
    markNewsletterSubscribed();
    captureNewsletterSubscribed("second_click_modal");
    setStatus(result.alreadySubscribed ? "already" : "success");
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-[color-mix(in_srgb,var(--ink)_42%,transparent)]"
        aria-label="Dismiss newsletter invitation"
        onClick={closeAndDismiss}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="relative z-10 w-full max-w-md border border-[var(--hairline-strong)] bg-paper-raised p-5 shadow-none"
      >
        <div className="flex items-start justify-between gap-4">
          <p className="eyebrow">Weekly issue</p>
          <button
            type="button"
            className="mono text-[0.72rem] tracking-wide text-ink-muted hover:text-ink"
            onClick={closeAndDismiss}
          >
            Close
          </button>
        </div>
        <h2
          id={titleId}
          className="mono mt-3 text-[1.2rem] leading-snug font-medium text-ink"
        >
          Five makers, every Tuesday.
        </h2>
        <p
          id={descriptionId}
          className="mt-3 text-[0.95rem] leading-relaxed text-ink-muted"
        >
          One weekly issue on Tuesday morning with independent gear and bicycles
          for gravel, touring, and in-town errands.
        </p>

        {status === "success" || status === "already" ? (
          <p className="mono mt-5 text-[0.78rem] tracking-wide text-accent" role="status">
            {status === "already"
              ? NEWSLETTER_COPY.alreadySubscribed
              : NEWSLETTER_COPY.subscribed}
          </p>
        ) : (
          <form className="mt-5" onSubmit={onSubmit} noValidate>
            <label className="sr-only" htmlFor="newsletter-modal-email">
              Email address
            </label>
            <input
              ref={emailRef}
              id="newsletter-modal-email"
              className="field"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              placeholder="Your email"
              value={email}
              disabled={status === "loading"}
              onChange={(event) => {
                setEmail(event.target.value);
                if (status === "error") setStatus("idle");
              }}
              aria-invalid={status === "error"}
              aria-describedby={
                status === "error" ? "newsletter-modal-error" : undefined
              }
            />
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="newsletter-modal-website">Website</label>
              <input
                id="newsletter-modal-website"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
            </div>
            {status === "error" ? (
              <p
                id="newsletter-modal-error"
                className="mono mt-2 text-[0.72rem] text-secondary"
                role="alert"
              >
                {error}
              </p>
            ) : null}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="btn-accent"
                disabled={status === "loading"}
              >
                {status === "loading" ? "Saving…" : "Subscribe"}
              </button>
              <button
                type="button"
                className="mono text-[0.75rem] text-ink-muted hover:text-ink"
                onClick={closeAndDismiss}
              >
                Not now
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
