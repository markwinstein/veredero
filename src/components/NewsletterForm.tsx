"use client";

import { FormEvent, useState } from "react";
import { captureNewsletterSubscribed } from "@/lib/analytics";
import {
  isValidNewsletterEmail,
  markNewsletterSubscribed,
  NEWSLETTER_COPY,
} from "@/lib/newsletter";
import { submitNewsletterSubscription } from "@/lib/subscribe-client";

type Status = "idle" | "loading" | "error" | "success" | "already";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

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
      source: "header",
      website,
      signupPath: window.location.pathname,
    });

    if (!result.ok) {
      setStatus("error");
      setError(result.error);
      return;
    }

    markNewsletterSubscribed();
    captureNewsletterSubscribed("header");
    setStatus(result.alreadySubscribed ? "already" : "success");
  }

  if (status === "success" || status === "already") {
    return (
      <p className="mono text-[0.72rem] tracking-wide text-accent" role="status">
        {status === "already"
          ? NEWSLETTER_COPY.alreadySubscribed
          : NEWSLETTER_COPY.subscribed}
      </p>
    );
  }

  return (
    <div className="w-full max-w-sm">
      <form
        className="flex w-full items-stretch gap-2"
        onSubmit={onSubmit}
        noValidate
      >
        <label className="sr-only" htmlFor="newsletter-email">
          Email address
        </label>
        <input
          id="newsletter-email"
          className="field min-w-0 flex-1"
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
          aria-describedby={status === "error" ? "newsletter-error" : undefined}
        />
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="newsletter-website">Website</label>
          <input
            id="newsletter-website"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </div>
        <button
          type="submit"
          className="btn-accent shrink-0"
          disabled={status === "loading"}
        >
          {status === "loading" ? "Saving…" : "Subscribe"}
        </button>
      </form>
      {status === "error" ? (
        <p
          id="newsletter-error"
          className="mono mt-1 text-[0.68rem] text-secondary"
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
