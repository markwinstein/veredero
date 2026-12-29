import type { Metadata } from "next";
import Link from "next/link";
import { ConfirmSubscriptionForm } from "@/components/ConfirmSubscriptionForm";
import { firstSearchParam } from "@/lib/newsletter-status";
import { verifySubscribeConfirmToken } from "@/lib/subscribe-confirm";
import { getUnsubscribeSecret } from "@/lib/unsubscribe";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confirm subscription",
  description: "Confirm your Veredero weekly issue subscription.",
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "/subscribe/confirm",
  },
};

type ConfirmPageProps = {
  searchParams: Promise<{ token?: string | string[] }>;
};

function StatusMessage({
  title,
  body,
  contact,
}: {
  title: string;
  body: string;
  contact?: boolean;
}) {
  return (
    <>
      <p className="eyebrow">Confirm subscription</p>
      <h1 className="mono mt-3 max-w-3xl text-[1.8rem] leading-tight font-medium text-ink">
        {title}
      </h1>
      <p className="mt-4 max-w-xl text-[1rem] leading-relaxed text-ink-muted">
        {body}
        {contact ? (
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

export default async function SubscribeConfirmPage({
  searchParams,
}: ConfirmPageProps) {
  const params = await searchParams;
  const token = firstSearchParam(params.token).trim();
  const secret = getUnsubscribeSecret();

  let content = <ConfirmSubscriptionForm token={token} />;

  if (!token) {
    content = (
      <StatusMessage
        title="This confirmation link has expired or is incomplete."
        body="Submit the signup form again and we will send a fresh confirmation email."
      />
    );
  } else if (!secret) {
    content = (
      <StatusMessage
        title="We were unable to check this confirmation link."
        body="Please try again in a moment and we will add you to the list."
        contact
      />
    );
  } else if (!verifySubscribeConfirmToken(token, secret)) {
    content = (
      <StatusMessage
        title="This confirmation link has expired or is incomplete."
        body="Submit the signup form again and we will send a fresh confirmation email."
      />
    );
  }

  return (
    <div className="site-shell py-16">
      {content}
      <p className="mt-8">
        <Link href="/" className="mono text-[0.78rem] text-accent no-underline">
          ← Browse the directory
        </Link>
      </p>
    </div>
  );
}
