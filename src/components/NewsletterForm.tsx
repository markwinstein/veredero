"use client";

import { FormEvent, useState } from "react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL_PATTERN.test(value)) {
      setStatus("error");
      return;
    }
    setStatus("success");
  }

  if (status === "success") {
    return (
      <p className="mono text-[0.72rem] tracking-wide text-accent" role="status">
        You are on the list. We will write when the directory updates.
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
          onChange={(event) => {
            setEmail(event.target.value);
            if (status === "error") setStatus("idle");
          }}
          aria-invalid={status === "error"}
          aria-describedby={status === "error" ? "newsletter-error" : undefined}
        />
        <button type="submit" className="btn-accent shrink-0">
          Subscribe
        </button>
      </form>
      {status === "error" ? (
        <p
          id="newsletter-error"
          className="mono mt-1 text-[0.68rem] text-secondary"
          role="alert"
        >
          Enter a valid email address.
        </p>
      ) : null}
    </div>
  );
}
