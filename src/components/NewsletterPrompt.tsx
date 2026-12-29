"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { Modal } from "@/components/Modal";
import { PrivacyLink } from "@/components/PrivacyLink";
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

type ListingClick = {
  navigatesAway: boolean;
};

function listingClickFromEvent(event: MouseEvent): ListingClick | null {
  const target = event.target;
  if (!(target instanceof Element)) return null;

  const anchor = target.closest("a");
  if (!anchor) return null;

  const modifiedClick =
    event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;

  if (anchor.dataset.listingOutbound === "true") {
    return { navigatesAway: false };
  }

  try {
    const url = new URL(anchor.href, window.location.origin);
    if (url.origin !== window.location.origin) return null;
    if (!isMakerListingPath(url.pathname)) return null;
    return {
      navigatesAway:
        !modifiedClick && url.pathname !== window.location.pathname,
    };
  } catch {
    return null;
  }
}

export function NewsletterPrompt() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [awaitingPathname, setAwaitingPathname] = useState<string | null>(null);
  const submittedHere = useRef(false);
  const titleId = useId();
  const descriptionId = useId();

  const closeAndDismiss = useCallback(() => {
    markNewsletterPromptDismissed();
    setAwaitingPathname(null);
    setOpen(false);
  }, []);

  const openPrompt = useCallback(() => {
    if (isNewsletterSubscribed() || isNewsletterPromptDismissed()) return;
    submittedHere.current = false;
    setAwaitingPathname(null);
    setOpen(true);
  }, []);

  if (awaitingPathname !== null && pathname !== awaitingPathname) {
    setAwaitingPathname(null);
    if (!isNewsletterSubscribed() && !isNewsletterPromptDismissed()) {
      setOpen(true);
    }
  }

  useEffect(() => {
    function onListingClick(event: MouseEvent) {
      const listingClick = listingClickFromEvent(event);
      if (!listingClick) return;

      const nextCount = readListingClickCount() + 1;
      writeListingClickCount(nextCount);

      if (nextCount < 2) return;
      if (isNewsletterSubscribed() || isNewsletterPromptDismissed()) return;

      if (listingClick.navigatesAway) {
        setAwaitingPathname(window.location.pathname);
        return;
      }

      openPrompt();
    }

    function onSubscribed() {
      if (submittedHere.current) return;
      setAwaitingPathname(null);
      setOpen(false);
    }

    document.addEventListener("click", onListingClick, true);
    window.addEventListener(NEWSLETTER_SUBSCRIBED_EVENT, onSubscribed);
    return () => {
      document.removeEventListener("click", onListingClick, true);
      window.removeEventListener(NEWSLETTER_SUBSCRIBED_EVENT, onSubscribed);
    };
  }, [openPrompt]);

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

  return (
    <Modal
      open={open}
      onClose={closeAndDismiss}
      labelledBy={titleId}
      describedBy={descriptionId}
    >
      <p className="eyebrow">Weekly issue</p>
      <h2
        id={titleId}
        className="mt-3 pr-10 text-[1.45rem] leading-snug font-semibold tracking-tight text-ink"
      >
        Five makers, every Tuesday.
      </h2>
      <p
        id={descriptionId}
        className="mt-3 text-[0.98rem] leading-relaxed text-ink-muted"
      >
        One weekly issue on Tuesday morning with independent gear and bicycles
        for gravel, touring, and in-town errands.
      </p>

      {status === "success" || status === "already" ? (
        <p
          className="mono mt-6 text-[0.82rem] tracking-wide text-accent"
          role="status"
        >
          {status === "already"
            ? NEWSLETTER_COPY.alreadySubscribed
            : NEWSLETTER_COPY.subscribed}
        </p>
      ) : (
        <form className="mt-6" onSubmit={onSubmit} noValidate>
          <label className="sr-only" htmlFor="second-click-newsletter-email">
            Email address
          </label>
          <input
            id="second-click-newsletter-email"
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
              status === "error" ? "second-click-newsletter-error" : undefined
            }
          />
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="second-click-newsletter-website">Website</label>
            <input
              id="second-click-newsletter-website"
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
              id="second-click-newsletter-error"
              className="mono mt-2 text-[0.72rem] text-secondary"
              role="alert"
            >
              {error}
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              className="btn-accent"
              disabled={status === "loading"}
            >
              {status === "loading" ? "Saving…" : "Subscribe"}
            </button>
            <button
              type="button"
              className="text-[0.92rem] text-ink-muted hover:text-ink"
              onClick={closeAndDismiss}
            >
              Not now
            </button>
          </div>
        </form>
      )}

      <p className="mt-5 text-[0.82rem] text-ink-muted">
        Unsubscribe any time. <PrivacyLink onClick={closeAndDismiss} />
      </p>
    </Modal>
  );
}
