"use client";

import { FormEvent, useRef, useState } from "react";
import { Modal } from "@/components/Modal";
import { PrivacyLink } from "@/components/PrivacyLink";
import {
  TurnstileWidget,
  type TurnstileWidgetHandle,
} from "@/components/TurnstileWidget";
import {
  isValidMakerName,
  isValidMakerNote,
  normalizeMakerWebsite,
  SUBMIT_MAKER_LIMITS,
  SUBMIT_MAKER_TURNSTILE_ACTION,
} from "@/lib/submit-maker";

type Status = "idle" | "loading" | "error" | "sent";

type SubmitMakerModalProps = {
  open: boolean;
  onClose: () => void;
};

export function SubmitMakerModal({ open, onClose }: SubmitMakerModalProps) {
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [note, setNote] = useState("");
  const [company, setCompany] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);

  function handleClose() {
    onClose();
    if (status !== "sent") {
      setStatus("idle");
      setError("");
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;

    const trimmedName = name.trim();
    const normalizedWebsite = normalizeMakerWebsite(website);
    const trimmedNote = note.trim();

    if (!isValidMakerName(trimmedName)) {
      setStatus("error");
      setError("Enter the maker name.");
      return;
    }
    if (!normalizedWebsite) {
      setStatus("error");
      setError("Enter a valid website URL.");
      return;
    }
    if (!isValidMakerNote(trimmedNote)) {
      setStatus("error");
      setError("Keep the note a little shorter.");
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
      const response = await fetch("/api/submit-maker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          makerWebsite: normalizedWebsite,
          note: trimmedNote,
          company: company.trim(),
          turnstileToken,
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!response.ok || !data?.ok) {
        setStatus("error");
        setError(
          data?.error || "Unable to send this suggestion. Please try again.",
        );
        return;
      }

      setStatus("sent");
    } catch {
      setStatus("error");
      setError("Unable to send this suggestion. Please try again.");
    } finally {
      turnstileRef.current?.reset();
      setTurnstileToken("");
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      labelledBy="submit-maker-title"
      describedBy="submit-maker-description"
      initialFocusRef={nameRef}
    >
      <p className="eyebrow">Suggest a maker</p>
      <h2
        id="submit-maker-title"
        className="mt-3 pr-10 text-[1.45rem] leading-snug font-semibold tracking-tight text-ink"
      >
        Help riders discover an independent maker.
      </h2>
      <p
        id="submit-maker-description"
        className="mt-3 text-[0.98rem] leading-relaxed text-ink-muted"
      >
        Listing is free and reviewed by hand. Share a framebuilder, bagmaker,
        component maker, or gear workshop so gravel, touring, and errand riders
        can find them in the directory and Tuesday picks.
      </p>

      {status === "sent" ? (
        <p
          className="mono mt-6 text-[0.82rem] tracking-wide text-accent"
          role="status"
        >
          Thank you. Your suggestion is in, and we will review it by hand.
        </p>
      ) : (
        <form className="mt-6" onSubmit={onSubmit} noValidate>
          <div className="grid gap-4">
            <label className="block">
              <span className="mono text-[0.68rem] tracking-[0.14em] text-ink-muted">
                MAKER NAME
              </span>
              <input
                ref={nameRef}
                className="field mt-2"
                type="text"
                name="name"
                autoComplete="organization"
                maxLength={SUBMIT_MAKER_LIMITS.name}
                value={name}
                disabled={status === "loading"}
                onChange={(event) => {
                  setName(event.target.value);
                  if (status === "error") setStatus("idle");
                }}
                aria-invalid={status === "error"}
                required
              />
            </label>

            <label className="block">
              <span className="mono text-[0.68rem] tracking-[0.14em] text-ink-muted">
                WEBSITE URL
              </span>
              <input
                className="field mt-2"
                type="url"
                name="makerWebsite"
                autoComplete="url"
                inputMode="url"
                placeholder="https://"
                maxLength={SUBMIT_MAKER_LIMITS.website}
                value={website}
                disabled={status === "loading"}
                onChange={(event) => {
                  setWebsite(event.target.value);
                  if (status === "error") setStatus("idle");
                }}
                aria-invalid={status === "error"}
                required
              />
            </label>

            <label className="block">
              <span className="mono text-[0.68rem] tracking-[0.14em] text-ink-muted">
                OPTIONAL NOTE
              </span>
              <textarea
                className="field mt-2 min-h-24 resize-y"
                name="note"
                maxLength={SUBMIT_MAKER_LIMITS.note}
                value={note}
                disabled={status === "loading"}
                onChange={(event) => {
                  setNote(event.target.value);
                  if (status === "error") setStatus("idle");
                }}
              />
            </label>

            <div className="sr-only" aria-hidden="true">
              <label htmlFor="submit-maker-company">Company</label>
              <input
                id="submit-maker-company"
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                value={company}
                onChange={(event) => setCompany(event.target.value)}
              />
            </div>
          </div>

          {status === "error" ? (
            <p className="mono mt-3 text-[0.72rem] text-secondary" role="alert">
              {error}
            </p>
          ) : null}

          {open ? (
            <div className="mt-4">
              <TurnstileWidget
                ref={turnstileRef}
                action={SUBMIT_MAKER_TURNSTILE_ACTION}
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
              {status === "loading" ? "Sending…" : "Submit maker"}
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
        Reviewed by hand. <PrivacyLink />
      </p>
    </Modal>
  );
}
