import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/ContactForm";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact Veredero",
  description:
    "Write to Veredero about the directory, maker listings, suggestions, or sponsorship.",
  path: "/contact",
});

function ContactFormFallback() {
  return (
    <div className="hairline bg-paper-raised px-4 py-5">
      <p className="mono text-[0.78rem] text-ink-muted">Loading the form…</p>
    </div>
  );
}

export default function ContactPage() {
  return (
    <div className="site-shell py-10">
      <p className="eyebrow">Contact</p>
      <h1 className="mono mt-3 max-w-3xl text-[1.9rem] leading-tight font-medium text-ink">
        Write to the directory.
      </h1>
      <p className="mt-4 max-w-2xl text-[1rem] leading-relaxed text-ink-muted">
        Use this form for general questions, maker listing updates, suggestions
        of independent makers, or sponsorship. We reply by email.
      </p>
      <div className="mt-8 max-w-2xl">
        <Suspense fallback={<ContactFormFallback />}>
          <ContactForm />
        </Suspense>
      </div>
    </div>
  );
}
