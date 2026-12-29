import type { Metadata } from "next";
import Link from "next/link";
import { firstSearchParam } from "@/lib/newsletter-status";

export const metadata: Metadata = {
  title: "Unsubscribed",
  description: "You have been removed from the Veredero weekly issue.",
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "/unsubscribed",
  },
};

type UnsubscribedPageProps = {
  searchParams: Promise<{ status?: string | string[] }>;
};

export default async function UnsubscribedPage({
  searchParams,
}: UnsubscribedPageProps) {
  const params = await searchParams;
  const status = firstSearchParam(params.status);

  const copy =
    status === "invalid"
      ? {
          eyebrow: "Unsubscribe",
          title: "This unsubscribe link has expired or is incomplete.",
          body: "If you still receive the weekly issue, we will remove you from the list.",
        }
      : status === "error"
        ? {
            eyebrow: "Unsubscribe",
            title: "We were unable to update your subscription.",
            body: "Please try again in a moment and we will take you off the list.",
          }
        : status === "ok"
          ? {
              eyebrow: "Unsubscribed",
              title: "You are off the list.",
              body: "You will stop receiving the Veredero weekly issue. The directory remains open whenever you want to browse independent makers.",
            }
          : {
              eyebrow: "Unsubscribe",
              title: "Use the unsubscribe link in any weekly issue.",
              body: "Open that link, then click Unsubscribe to leave the list.",
            };

  return (
    <div className="site-shell py-16">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h1 className="mono mt-3 max-w-3xl text-[1.8rem] leading-tight font-medium text-ink">
        {copy.title}
      </h1>
      <p className="mt-4 max-w-xl text-[1rem] leading-relaxed text-ink-muted">
        {copy.body}
        {status === "invalid" || status === "error" ? (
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
      <p className="mt-8">
        <Link href="/" className="mono text-[0.78rem] text-accent no-underline">
          ← Browse the directory
        </Link>
      </p>
    </div>
  );
}
