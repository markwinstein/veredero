"use client";

import { FormEvent, useRef, useState } from "react";
import { Modal } from "@/components/Modal";
import { PrivacyLink } from "@/components/PrivacyLink";
import { captureNewsletterSubscribed } from "@/lib/analytics";
import {
  isValidNewsletterEmail,
  markNewsletterSubscribed,
  NEWSLETTER_COPY,
} from "@/lib/newsletter";
import { submitNewsletterSubscription } from "@/lib/subscribe-client";

type Status = "idle" | "loading" | "error" | "success" | "already";

type NewsletterSignupModalProps = {
  open: boolean;
  onClose: () => void;
};

export function NewsletterSignupModal({
  open,
  onClose,
}: NewsletterSignupModalProps) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);

  function handleClose() {
    onClose();
    if (status !== "success" && status !== "already") {
      setStatus("idle");
      setError("");
    }
  }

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
      source: "tuesday_picks_modal",
      website,
      signupPath: window.location.pathname,
    });

    if (!result.ok) {
      setStatus("error");
      setError(result.error);
      return;
    }

    markNewsletterSubscribed();
    captureNewsletterSubscribed("tuesday_picks_modal");
    setStatus(result.alreadySubscribed ? "already" : "success");
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      labelledBy="newsletter-modal-title"
      describedBy="newsletter-modal-description"
      initialFocusRef={emailRef}
    >
      <p className="eyebrow">Every Tuesday morning</p>
      <h2
        id="newsletter-modal-title"
        className="mt-3 pr-10 text-[1.45rem] leading-snug font-semibold tracking-tight text-ink"
      >
        Independent bikes and gear worth knowing, in your inbox every Tuesday.
      </h2>
      <p
        id="newsletter-modal-description"
        className="mt-3 text-[0.98rem] leading-relaxed text-ink-muted"
      >
        Small-batch makers for gravel, touring, and in-town errands—one short
        email a week, no filler.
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
          <label className="sr-only" htmlFor="tuesday-picks-email">
            Email address
          </label>
          <input
            ref={emailRef}
            id="tuesday-picks-email"
            className="field"
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={email}
            disabled={status === "loading"}
            onChange={(event) => {
              setEmail(event.target.value);
              if (status === "error") setStatus("idle");
            }}
            aria-invalid={status === "error"}
            aria-describedby={
              status === "error" ? "tuesday-picks-error" : undefined
            }
          />
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="tuesday-picks-website">Website</label>
            <input
              id="tuesday-picks-website"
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
              id="tuesday-picks-error"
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
              {status === "loading" ? "Sending…" : "Send me Tuesday's picks"}
            </button>
            <button
              type="button"
              className="text-[0.92rem] text-ink-muted hover:text-ink"
              onClick={handleClose}
            >
              Not now
            </button>
          </div>
        </form>
      )}

      <p className="mt-5 text-[0.82rem] text-ink-muted">
        Unsubscribe any time. <PrivacyLink />
      </p>
    </Modal>
  );
}
