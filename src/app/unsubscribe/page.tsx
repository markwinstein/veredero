import type { Metadata } from "next";
import Link from "next/link";
import { UnsubscribeForm } from "@/components/UnsubscribeForm";
import { firstSearchParam } from "@/lib/newsletter-status";
import {
  getUnsubscribeSecret,
  parseUnsubscribeCredentials,
  verifyUnsubscribeToken,
} from "@/lib/unsubscribe";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Unsubscribe",
  description: "Leave the Veredero weekly issue.",
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "/unsubscribe",
  },
};

type UnsubscribePageProps = {
  searchParams: Promise<{
    email?: string | string[];
    token?: string | string[];
  }>;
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
      <p className="eyebrow">Unsubscribe</p>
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

export default async function UnsubscribePage({
  searchParams,
}: UnsubscribePageProps) {
  const params = await searchParams;
  const credentials = parseUnsubscribeCredentials({
    email: firstSearchParam(params.email),
    token: firstSearchParam(params.token),
  });
  const secret = getUnsubscribeSecret();

  let content = credentials ? (
    <UnsubscribeForm email={credentials.email} token={credentials.token} />
  ) : (
    <StatusMessage
      title="This unsubscribe link has expired or is incomplete."
      body="If you still receive the weekly issue, we will remove you from the list."
      contact
    />
  );

  if (credentials && !secret) {
    content = (
      <StatusMessage
        title="We were unable to check this unsubscribe link."
        body="Please try again in a moment and we will take you off the list."
        contact
      />
    );
  } else if (
    credentials &&
    secret &&
    !verifyUnsubscribeToken(credentials.email, credentials.token, secret)
  ) {
    content = (
      <StatusMessage
        title="This unsubscribe link has expired or is incomplete."
        body="If you still receive the weekly issue, we will remove you from the list."
        contact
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
