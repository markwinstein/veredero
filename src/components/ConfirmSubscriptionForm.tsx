"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

type ConfirmView = "ready" | "loading" | "confirmed" | "already" | "invalid" | "error";

const RESULT_COPY: Record<
  Exclude<ConfirmView, "ready" | "loading">,
  { eyebrow: string; title: string; body: string }
> = {
  confirmed: {
    eyebrow: "Subscribed",
    title: "Your subscription is confirmed.",
    body: "You will receive one weekly issue every Tuesday morning, featuring independent makers of gear and bicycles for gravel, touring, and errands around town.",
  },
  already: {
    eyebrow: "Already subscribed",
    title: "You are already on the list.",
    body: "This email is already confirmed for the Veredero weekly issue. Tuesday morning issues will keep arriving as usual.",
  },
  invalid: {
    eyebrow: "Confirm subscription",
    title: "This confirmation link has expired or is incomplete.",
    body: "Submit the signup form again and we will send a fresh confirmation email.",
  },
  error: {
    eyebrow: "Confirm subscription",
    title: "We were unable to confirm your subscription.",
    body: "Please try again in a moment and we will add you to the list.",
  },
};

export function ConfirmSubscriptionForm({ token }: { token: string }) {
  const [view, setView] = useState<ConfirmView>("ready");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (view === "loading") return;

    setView("loading");

    try {
      const response = await fetch("/api/subscribe/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ token }),
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; status?: string }
        | null;

      if (data?.status === "already") {
        setView("already");
        return;
      }
      if (data?.ok && data.status === "confirmed") {
        setView("confirmed");
        return;
      }
      if (data?.status === "invalid" || response.status === 400) {
        setView("invalid");
        return;
      }
      setView("error");
    } catch {
      setView("error");
    }
  }

  if (view !== "ready" && view !== "loading") {
    const copy = RESULT_COPY[view];
    return (
      <>
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1 className="mono mt-3 max-w-3xl text-[1.8rem] leading-tight font-medium text-ink">
          {copy.title}
        </h1>
        <p className="mt-4 max-w-xl text-[1rem] leading-relaxed text-ink-muted">
          {copy.body}
          {view === "error" ? (
            <>
              {" "}
              <Link
                href="/contact"
                className="text-accent no-underline hover:underline"
              >
                Contact
              </Link>
            </>
          ) : null}
        </p>
      </>
    );
  }

  return (
    <>
      <p className="eyebrow">Confirm subscription</p>
      <h1 className="mono mt-3 max-w-3xl text-[1.8rem] leading-tight font-medium text-ink">
        Confirm your spot on the list.
      </h1>
      <p className="mt-4 max-w-xl text-[1rem] leading-relaxed text-ink-muted">
        Click Confirm my spot to finish signing up for the Veredero weekly
        issue.
      </p>
      <p className="mt-4 max-w-xl text-[1rem] leading-relaxed text-ink-muted">
        Email security scanners sometimes open links automatically. This extra
        click keeps those scanners from confirming the subscription on your
        behalf.
      </p>
      <form className="mt-8" onSubmit={onSubmit}>
        <button
          type="submit"
          className="btn-accent"
          disabled={view === "loading"}
        >
          {view === "loading" ? "Confirming…" : "Confirm my spot"}
        </button>
      </form>
    </>
  );
}
