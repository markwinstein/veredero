import type { Metadata } from "next";
import Link from "next/link";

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

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function UnsubscribedPage({
  searchParams,
}: UnsubscribedPageProps) {
  const params = await searchParams;
  const status = firstValue(params.status);

  const copy =
    status === "invalid"
      ? {
          eyebrow: "Unsubscribe",
          title: "This unsubscribe link is not valid.",
          body: "The link may be incomplete or expired. If you still receive the weekly issue, reply to hello@veredero.com and we will remove you from the list.",
        }
      : status === "error"
        ? {
            eyebrow: "Unsubscribe",
            title: "We could not update your subscription.",
            body: "Please try the unsubscribe link again in a moment, or write to hello@veredero.com and we will take you off the list.",
          }
        : {
            eyebrow: "Unsubscribed",
            title: "You are off the list.",
            body: "You will no longer receive the Veredero weekly issue. The directory remains open whenever you want to browse independent makers.",
          };

  return (
    <div className="site-shell py-16">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h1 className="mono mt-3 max-w-3xl text-[1.8rem] leading-tight font-medium text-ink">
        {copy.title}
      </h1>
      <p className="mt-4 max-w-xl text-[1rem] leading-relaxed text-ink-muted">
        {copy.body}
      </p>
      <p className="mt-8">
        <Link href="/" className="mono text-[0.78rem] text-accent no-underline">
          ← Browse the directory
        </Link>
      </p>
    </div>
  );
}
