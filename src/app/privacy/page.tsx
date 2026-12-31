import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy",
  description:
    "What Veredero collects, why, and how to unsubscribe or ask for a deletion.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="site-shell py-10">
      <p className="eyebrow">Privacy</p>
      <h1 className="mono mt-3 max-w-3xl text-[1.9rem] leading-tight font-medium text-ink">
        Privacy
      </h1>
      <p className="mt-4 max-w-2xl text-[1rem] leading-relaxed text-ink-muted">
        This site collects very little. If you subscribe, we keep your email
        address so we can send you the weekly Tuesday email. We don&apos;t sell
        or share it, and there are no advertising trackers here.
      </p>

      <section className="mt-10 max-w-2xl">
        <h2 className="mono text-[0.78rem] tracking-[0.16em] text-ink-muted">
          WHAT WE COLLECT, AND WHY
        </h2>
        <div className="mt-4 space-y-4 text-[1rem] leading-relaxed text-ink-muted">
          <p>
            Your email address, if you subscribe. Signup uses double opt-in: we
            send a confirmation email, and the address is added to the weekly
            list only after you confirm. We use it to send the Tuesday email and
            for nothing else. Every email includes an unsubscribe link. When you
            confirm, we also note the general city, region, and country reported
            by the host, and the page you signed up from.
          </p>
          <p>
            Maker submissions and contact messages. The details you enter are
            delivered to our inbox so we can review a suggested maker or reply
            to you. Newsletter signup, maker submissions, and contact messages
            are protected against spam by Cloudflare Turnstile. You can also{" "}
            <Link
              href="/contact"
              className="text-accent no-underline hover:underline"
            >
              use our contact form
            </Link>
            .
          </p>
          <p>
            Visitor statistics. PostHog records aggregate page views, outbound
            clicks to makers, and confirmed signups. Confirmed-signup events are
            logged without your email address: the address is hashed, and the
            event keeps the signup page plus the general city, region, and
            country reported by the host. PostHog also records ordinary page
            interactions and performance timings. It stores a visitor identifier
            in this browser so those visits can be counted. There are no
            advertising trackers.
          </p>
        </div>
      </section>

      <section className="mt-10 max-w-2xl">
        <h2 className="mono text-[0.78rem] tracking-[0.16em] text-ink-muted">
          WHAT STAYS IN YOUR BROWSER
        </h2>
        <div className="mt-4 space-y-4 text-[1rem] leading-relaxed text-ink-muted">
          <p>
            Your color theme preference (Light / Dark) is stored locally in your
            browser. The site also remembers whether you already asked to
            subscribe, whether you dismissed the newsletter invitation, and how
            many maker listings you opened in this visit. PostHog keeps its
            visitor identifier in local storage and a cookie. Clearing your
            browser&apos;s site data removes them. There are no user accounts
            and no advertising trackers.
          </p>
        </div>
      </section>

      <section className="mt-10 max-w-2xl">
        <h2 className="mono text-[0.78rem] tracking-[0.16em] text-ink-muted">
          WHO HANDLES THE DATA
        </h2>
        <div className="mt-4 space-y-4 text-[1rem] leading-relaxed text-ink-muted">
          <p>
            Vercel hosts the site. Resend sends emails and holds the subscriber
            list. PostHog provides visitor and click analytics. Cloudflare
            handles DNS and Turnstile spam protection. After a confirmed signup,
            a subscriber alert that includes the email address, signup page, and
            general location is sent to an internal notification webhook. We
            don&apos;t sell personal data.
          </p>
        </div>
      </section>

      <section className="mt-10 max-w-2xl">
        <h2 className="mono text-[0.78rem] tracking-[0.16em] text-ink-muted">
          YOUR CHOICES
        </h2>
        <div className="mt-4 space-y-4 text-[1rem] leading-relaxed text-ink-muted">
          <p>
            Unsubscribe at any time using the link in any email. To have your
            email address or a submission deleted, or to ask what we hold about
            you,{" "}
            <Link
              href="/contact"
              className="text-accent no-underline hover:underline"
            >
              use our contact form
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="mt-10 max-w-2xl">
        <h2 className="mono text-[0.78rem] tracking-[0.16em] text-ink-muted">
          THE DIRECTORY LISTINGS THEMSELVES
        </h2>
        <div className="mt-4 space-y-4 text-[1rem] leading-relaxed text-ink-muted">
          <p>
            Entries summarize independent makers and their products based on
            publicly available information, in our own words, with direct links
            to each maker&apos;s site. If you are a maker and want your listing
            updated, corrected, or removed,{" "}
            <Link
              href="/contact"
              className="text-accent no-underline hover:underline"
            >
              use our contact form
            </Link>{" "}
            and we will sort it out.
          </p>
        </div>
      </section>

      <p className="mt-10 max-w-2xl text-[0.95rem] leading-relaxed text-ink-muted">
        Veredero is run by Mark Winstein. Postal address: 500 Westover Dr #7506,
        Sanford, NC 27330, USA. If what we collect changes, this page will
        change with it. Last updated December 28, 2026.
      </p>

      <p className="mt-8">
        <Link href="/" className="mono text-[0.78rem] text-accent no-underline">
          ← Browse the directory
        </Link>
      </p>
    </div>
  );
}
