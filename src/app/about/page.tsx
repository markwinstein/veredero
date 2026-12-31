import type { Metadata } from "next";
import Link from "next/link";
import { TaxonomyNav } from "@/components/TaxonomyNav";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About the Directory",
  description:
    "Veredero is an independent directory of small bicycle and gear makers for gravel, touring, and urban errand riding.",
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
          Veredero collects small workshops and independent brands that make
          bicycles, bags, components, apparel, and tools for gravel roads,
          loaded touring, and everyday urban errands.
        </p>
        <p>
          Each profile is a text-only record of location, category, riding
          styles, featured gear, source references, and a direct link to the
          maker&apos;s own website. Listings stay text-only so each profile is
          easy to scan.
        </p>
        <p>
          The directory is meant to be useful in the workshop sense of the
          word. Filter by riding style or category, search by maker, gear, or
          place, then go straight to the people who build the kit.
        </p>
      </div>

      <TaxonomyNav />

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
          Browse the directory
        </Link>
      </p>
    </div>
  );
}
