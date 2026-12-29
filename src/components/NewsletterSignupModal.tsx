"use client";

import { FormEvent, useId, useRef, useState } from "react";
import { Modal } from "@/components/Modal";
import { PrivacyLink } from "@/components/PrivacyLink";
import {
  TurnstileWidget,
  type TurnstileWidgetHandle,
} from "@/components/TurnstileWidget";
import { captureNewsletterSubscribed } from "@/lib/analytics";
import {
  isValidNewsletterEmail,
  markNewsletterSubscribed,
  NEWSLETTER_COPY,
  NEWSLETTER_TURNSTILE_ACTION,
  type NewsletterSource,
} from "@/lib/newsletter";
import { submitNewsletterSubscription } from "@/lib/subscribe-client";

type Status = "idle" | "loading" | "error" | "success" | "already";

type NewsletterSignupModalProps = {
  open: boolean;
  onClose: () => void;
  source: NewsletterSource;
  onSubscribed?: () => void;
};

export function NewsletterSignupModal({
  open,
  onClose,
  source,
  onSubscribed,
}: NewsletterSignupModalProps) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);
  const titleId = useId();
  const descriptionId = useId();
  const emailId = useId();
  const websiteId = useId();
  const errorId = useId();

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
    if (!turnstileToken) {
      setStatus("error");
      setError("Please complete the verification and try again.");
      return;
    }

    setStatus("loading");
    setError("");

    try {
      const result = await submitNewsletterSubscription({
        email: value,
        source,
        website,
        signupPath: window.location.pathname,
        turnstileToken,
      });

      if (!result.ok) {
        setStatus("error");
        setError(result.error);
        return;
      }

      onSubscribed?.();
      markNewsletterSubscribed();
      captureNewsletterSubscribed(source);
      setStatus(result.alreadySubscribed ? "already" : "success");
    } finally {
      turnstileRef.current?.reset();
      setTurnstileToken("");
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      labelledBy={titleId}
      describedBy={descriptionId}
    >
      <p className="eyebrow">Every Tuesday morning</p>
      <h2
        id={titleId}
        className="mt-3 pr-10 text-[1.45rem] leading-snug font-semibold tracking-tight text-ink"
      >
        Independent bikes and gear worth knowing, in your inbox every Tuesday.
      </h2>
      <p
        id={descriptionId}
        className="mt-3 text-[0.98rem] leading-relaxed text-ink-muted"
      >
        Independent makers for gravel, touring, and errands around town. One
        short email per week.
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
          <label className="sr-only" htmlFor={emailId}>
            Email address
          </label>
          <input
            id={emailId}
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
            aria-describedby={status === "error" ? errorId : undefined}
          />
          <div className="sr-only" aria-hidden="true">
            <label htmlFor={websiteId}>Website</label>
            <input
              id={websiteId}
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
              id={errorId}
              className="mono mt-2 text-[0.72rem] text-secondary"
              role="alert"
            >
              {error}
            </p>
          ) : null}
          {open ? (
            <div className="mt-4">
              <TurnstileWidget
                ref={turnstileRef}
                action={NEWSLETTER_TURNSTILE_ACTION}
                onTokenChange={setTurnstileToken}
              />
            </div>
          ) : null}
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              className="btn-accent"
              disabled={status === "loading" || !turnstileToken}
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
        Unsubscribe any time. <PrivacyLink onClick={handleClose} />
      </p>
    </Modal>
  );
}
