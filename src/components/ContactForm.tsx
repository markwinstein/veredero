"use client";

import { FormEvent, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CustomSelect } from "@/components/CustomSelect";
import {
  TurnstileWidget,
  type TurnstileWidgetHandle,
} from "@/components/TurnstileWidget";
import {
  CONTACT_LIMITS,
  CONTACT_TOPICS,
  isValidContactEmail,
  parseContactTopic,
  type ContactTopic,
} from "@/lib/contact";

type Status = "idle" | "loading" | "error" | "sent";

export function ContactForm() {
  const searchParams = useSearchParams();
  const topicParam = searchParams.get("topic") ?? "";

  return (
    <ContactFormFields
      key={topicParam}
      initialTopic={parseContactTopic(topicParam)}
    />
  );
}

function ContactFormFields({ initialTopic }: { initialTopic: ContactTopic }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<ContactTopic>(initialTopic);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setStatus("error");
      setError("Enter your name.");
      return;
    }
    if (!isValidContactEmail(trimmedEmail)) {
      setStatus("error");
      setError("Enter a valid email address.");
      return;
    }
    if (!trimmedMessage) {
      setStatus("error");
      setError("Enter a message.");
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
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          topic,
          message: trimmedMessage,
          website: website.trim(),
          turnstileToken,
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!response.ok || !data?.ok) {
        setStatus("error");
        setError(data?.error || "Unable to send your message. Please try again.");
        return;
      }

      setStatus("sent");
    } catch {
      setStatus("error");
      setError("Unable to send your message. Please try again.");
    } finally {
      turnstileRef.current?.reset();
      setTurnstileToken("");
    }
  }

  if (status === "sent") {
    return (
      <div className="hairline bg-paper-raised px-4 py-5" role="status">
        <p className="mono text-[0.78rem] tracking-[0.14em] text-secondary">
          MESSAGE SENT
        </p>
        <p className="mt-3 max-w-xl text-[0.98rem] leading-relaxed text-ink">
          Thank you. Your note is on its way, and we will reply to the email
          address you provided.
        </p>
      </div>
    );
  }

  return (
    <form className="hairline bg-paper-raised p-4 sm:p-5" onSubmit={onSubmit} noValidate>
      <div className="grid gap-4">
        <label className="block">
          <span className="mono text-[0.68rem] tracking-[0.14em] text-ink-muted">
            NAME
          </span>
          <input
            className="field mt-2"
            type="text"
            name="name"
            autoComplete="name"
            maxLength={CONTACT_LIMITS.name}
            value={name}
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
            EMAIL
          </span>
          <input
            className="field mt-2"
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            maxLength={CONTACT_LIMITS.email}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (status === "error") setStatus("idle");
            }}
            aria-invalid={status === "error"}
            required
          />
        </label>

        <div className="block">
          <span
            id="contact-topic-label"
            className="mono text-[0.68rem] tracking-[0.14em] text-ink-muted"
          >
            TOPIC
          </span>
          <CustomSelect
            id="contact-topic"
            className="mt-2"
            name="topic"
            labelledBy="contact-topic-label"
            value={topic}
            options={CONTACT_TOPICS}
            onChange={(next) => {
              setTopic(parseContactTopic(next));
              if (status === "error") setStatus("idle");
            }}
          />
        </div>

        <label className="block">
          <span className="mono text-[0.68rem] tracking-[0.14em] text-ink-muted">
            MESSAGE
          </span>
          <textarea
            className="field mt-2 min-h-40 resize-y"
            name="message"
            maxLength={CONTACT_LIMITS.message}
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              if (status === "error") setStatus("idle");
            }}
            aria-invalid={status === "error"}
            required
          />
        </label>

        <div className="sr-only" aria-hidden="true">
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </div>
      </div>

      {status === "error" ? (
        <p className="mono mt-4 text-[0.72rem] text-secondary" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-5">
        <TurnstileWidget ref={turnstileRef} onTokenChange={setTurnstileToken} />
      </div>

      <div className="mt-5">
        <button
          type="submit"
          className="btn-accent"
          disabled={status === "loading" || !turnstileToken}
        >
          {status === "loading" ? "Sending…" : "Send message"}
        </button>
      </div>
    </form>
  );
}
