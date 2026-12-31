import type { Metadata } from "next";
import Link from "next/link";
import { firstSearchParam } from "@/lib/newsletter-status";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Subscription confirmed",
  description: "Your Veredero weekly issue subscription is confirmed.",
  path: "/subscribed",
  index: false,
});

type SubscribedPageProps = {
  searchParams: Promise<{ status?: string | string[] }>;
};

export default async function SubscribedPage({
  searchParams,
}: SubscribedPageProps) {
  const params = await searchParams;
  const status = firstSearchParam(params.status);

  const copy =
    status === "invalid"
      ? {
          eyebrow: "Confirm subscription",
          title: "This confirmation link has expired or is incomplete.",
          body: "Submit the signup form again and we will send a fresh confirmation email.",
        }
      : status === "error"
        ? {
            eyebrow: "Confirm subscription",
            title: "We were unable to confirm your subscription.",
            body: "Please try again in a moment and we will add you to the list.",
          }
        : status === "already"
          ? {
              eyebrow: "Already subscribed",
              title: "You are already on the list.",
              body: "This email is already confirmed for the Veredero weekly issue. Tuesday morning issues will keep arriving as usual.",
            }
          : status === "confirmed"
            ? {
                eyebrow: "Subscribed",
                title: "Your subscription is confirmed.",
                body: "You will receive one weekly issue every Tuesday morning, featuring independent makers of gear and bicycles for gravel, touring, and errands around town.",
              }
            : {
                eyebrow: "Confirm subscription",
                title: "Confirm from the email we sent.",
                body: "Open the confirmation email and click Confirm my spot to join the weekly issue.",
              };

  return (
    <div className="site-shell py-16">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h1 className="mono mt-3 max-w-3xl text-[1.8rem] leading-tight font-medium text-ink">
        {copy.title}
      </h1>
      <p className="mt-4 max-w-xl text-[1rem] leading-relaxed text-ink-muted">
        {copy.body}
        {status === "error" ? (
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
