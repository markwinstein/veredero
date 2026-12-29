"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

type UnsubscribeView = "ready" | "loading" | "ok" | "invalid" | "error";

const RESULT_COPY: Record<
  Exclude<UnsubscribeView, "ready" | "loading">,
  { eyebrow: string; title: string; body: string }
> = {
  ok: {
    eyebrow: "Unsubscribed",
    title: "You are off the list.",
    body: "You will stop receiving the Veredero weekly issue. The directory remains open whenever you want to browse independent makers.",
  },
  invalid: {
    eyebrow: "Unsubscribe",
    title: "This unsubscribe link has expired or is incomplete.",
    body: "If you still receive the weekly issue, we will remove you from the list.",
  },
  error: {
    eyebrow: "Unsubscribe",
    title: "We were unable to update your subscription.",
    body: "Please try again in a moment and we will take you off the list.",
  },
};

export function UnsubscribeForm({
  email,
  token,
}: {
  email: string;
  token: string;
}) {
  const [view, setView] = useState<UnsubscribeView>("ready");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (view === "loading") return;

    setView("loading");

    try {
      const response = await fetch("/api/unsubscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email, token }),
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (data?.ok) {
        setView("ok");
        return;
      }
      if (response.status === 400) {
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
          {view === "invalid" || view === "error" ? (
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
      <p className="eyebrow">Unsubscribe</p>
      <h1 className="mono mt-3 max-w-3xl text-[1.8rem] leading-tight font-medium text-ink">
        Leave the weekly issue.
      </h1>
      <p className="mt-4 max-w-xl text-[1rem] leading-relaxed text-ink-muted">
        Click Unsubscribe to stop receiving the Veredero weekly issue.
      </p>
      <p className="mt-4 max-w-xl text-[1rem] leading-relaxed text-ink-muted">
        Email security scanners sometimes open links automatically. This extra
        click keeps those scanners from removing you from the list.
      </p>
      <form className="mt-8" onSubmit={onSubmit}>
        <button
          type="submit"
          className="btn-accent"
          disabled={view === "loading"}
        >
          {view === "loading" ? "Updating…" : "Unsubscribe"}
        </button>
      </form>
    </>
  );
}
