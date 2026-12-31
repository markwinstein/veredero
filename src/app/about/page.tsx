import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Veredero is an independent directory of independent bicycle and gear makers for gravel, touring, and urban errand riding.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="site-shell py-10">
      <p className="eyebrow">About the directory</p>
      <h1 className="mono mt-3 max-w-3xl text-[1.9rem] leading-tight font-medium text-ink">
        A field guide to independent makers, written for people who ride.
      </h1>
      <div className="mt-6 max-w-2xl space-y-4 text-[1rem] leading-relaxed text-ink-muted">
        <p>
          Veredero is a directory of independent makers building bicycles, bags,
          components, apparel, and tools for gravel, touring, and errands around
          town.
        </p>
        <p>
          Each profile links directly to the maker&apos;s own website and
          highlights specific gear along with reviews, interviews, and videos
          where you can see the work up close. Listing is free.
        </p>
        <p>
          Filter by riding style or category, search by city or gear type, or
          subscribe to our email list to receive a short weekly look at featured
          makers.
        </p>
      </div>

      <dl className="spec-grid mt-10 max-w-3xl">
        <div className="spec-cell">
          <dt className="mono text-[0.68rem] tracking-[0.14em] text-ink-muted">
            FOCUS
          </dt>
          <dd className="mono mt-1 text-[0.92rem] text-ink">
            Gravel, touring, urban errands
          </dd>
        </div>
        <div className="spec-cell">
          <dt className="mono text-[0.68rem] tracking-[0.14em] text-ink-muted">
            CATALOG
          </dt>
          <dd className="mono mt-1 text-[0.92rem] text-ink">
            Independent makers
          </dd>
        </div>
        <div className="spec-cell">
          <dt className="mono text-[0.68rem] tracking-[0.14em] text-ink-muted">
            LISTINGS
          </dt>
          <dd className="mono mt-1 text-[0.92rem] text-ink">
            Text-only maker profiles
          </dd>
        </div>
        <div className="spec-cell">
          <dt className="mono text-[0.68rem] tracking-[0.14em] text-ink-muted">
            CONTACT
          </dt>
          <dd className="mt-1">
            <Link
              href="/contact"
              className="mono text-[0.92rem] text-accent no-underline hover:underline"
            >
              Contact the directory
            </Link>
          </dd>
        </div>
      </dl>

      <section className="mt-10 max-w-2xl">
        <h2 className="mono text-[0.78rem] tracking-[0.16em] text-ink-muted">
          MAKERS
        </h2>
        <p className="mt-3 text-[0.98rem] leading-relaxed text-ink-muted">
          If you build bikes or gear and want a listing updated, claimed, or
          removed, use the{" "}
          <Link
            href="/contact?topic=maker"
            className="text-accent no-underline hover:underline"
          >
            maker contact form
          </Link>
          . Sponsorship inquiries can use the{" "}
          <Link
            href="/contact?topic=sponsor"
            className="text-accent no-underline hover:underline"
          >
            sponsorship form
          </Link>
          .
        </p>
      </section>

      <p className="mt-8">
        <Link href="/" className="mono text-[0.78rem] text-accent no-underline">
          ← Browse the directory
        </Link>
      </p>
    </div>
  );
}
