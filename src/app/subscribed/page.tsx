import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Subscribed",
  description: "Your Veredero weekly issue subscription is confirmed.",
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "/subscribed",
  },
};

type SubscribedPageProps = {
  searchParams: Promise<{ status?: string | string[] }>;
};

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function SubscribedPage({
  searchParams,
}: SubscribedPageProps) {
  const params = await searchParams;
  const status = firstValue(params.status);

  const copy =
    status === "invalid"
      ? {
          eyebrow: "Confirm subscription",
          title: "This confirmation link is not valid.",
          body: "The link may be incomplete or expired. Submit the signup form again and we will send a fresh confirmation email.",
        }
      : status === "error"
        ? {
            eyebrow: "Confirm subscription",
            title: "We could not confirm your subscription.",
            body: "Please try the confirmation link again in a moment, or write to hello@veredero.com and we will add you to the list.",
          }
        : status === "already"
          ? {
              eyebrow: "Already subscribed",
              title: "You are already on the list.",
              body: "This email is already confirmed for the Veredero weekly issue. Tuesday morning issues will keep arriving as usual.",
            }
          : {
              eyebrow: "Subscribed",
              title: "Your subscription is confirmed.",
              body: "You will receive one weekly issue every Tuesday morning, featuring independent makers of gear and bicycles for gravel, touring, and in-town errands.",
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
