import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  FeaturedGearCards,
  FeaturedGearList,
} from "@/components/FeaturedGearList";
import { TrackedExternalLink } from "@/components/TrackedExternalLink";
import {
  categorySlug,
  getMaker,
  locationLabel,
  locationMapHref,
  makers,
  relatedMakers,
  websiteLabel,
} from "@/lib/makers";

export const dynamicParams = false;

export function generateStaticParams() {
  return makers.map((maker) => ({ id: maker.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const maker = getMaker(id);
  if (!maker) {
    return { title: "Maker not found" };
  }

  return {
    title: maker.name,
    description: maker.summary,
    alternates: {
      canonical: `/makers/${maker.id}`,
    },
    openGraph: {
      title: `${maker.name} · Veredero`,
      description: maker.summary,
      url: `/makers/${maker.id}`,
      images: [
        {
          url: "/opengraph-image.png",
          width: 1200,
          height: 630,
          alt: "Veredero — Independent Bike & Gear Makers",
          type: "image/png",
        },
      ],
    },
  };
}

export default async function MakerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const maker = getMaker(id);
  if (!maker) notFound();

  const related = relatedMakers(maker, 6);
  const domain = websiteLabel(maker.website);
  const mapHref = locationMapHref(maker);
  const locationText = locationLabel(maker.location);
  const gearProps = {
    items: maker.featured_items,
    makerId: maker.id,
    makerName: maker.name,
    makerCategory: maker.category,
    makerRidingStyles: maker.riding_styles,
  };

  return (
    <div className="site-shell py-8">
      <nav aria-label="Breadcrumb" className="mono text-[0.75rem] text-ink-muted">
        <Link href="/" className="text-accent no-underline">
          ← Directory
        </Link>
        <span className="px-2">/</span>
        <Link
          href={`/?category=${categorySlug(maker.category)}`}
          className="text-ink no-underline hover:text-accent"
        >
          {maker.category}
        </Link>
        <span className="px-2">/</span>
        <span className="text-ink">{maker.name}</span>
      </nav>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <aside className="hairline flex min-h-[280px] flex-col justify-between bg-paper-raised p-6">
          <span className="tag w-fit text-accent">{maker.category}</span>
          <div>
            <p className="mono text-[3.4rem] leading-none tracking-[0.12em] text-ink">
              {maker.name
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0])
                .join("")
                .toUpperCase()}
            </p>
            <p className="mono mt-4 text-sm tracking-[0.14em] text-ink">
              {maker.name.toUpperCase()}
            </p>
            <p className="mono mt-2 text-[0.72rem] text-ink-muted">
              {locationLabel(maker.location)}
            </p>
          </div>
          <p className="mono text-[0.68rem] tracking-[0.16em] text-secondary">
            FIELD STAMP
          </p>
        </aside>

        <section>
          <p className="eyebrow">Maker profile</p>
          <h1 className="mono mt-3 text-[2rem] leading-tight font-medium text-ink">
            {maker.name}
          </h1>
          <p className="mt-4 max-w-2xl text-[1rem] leading-relaxed text-ink-muted">
            {maker.summary}
          </p>

          <dl className="spec-grid mt-6">
            <div className="spec-cell">
              <dt className="mono text-[0.68rem] tracking-[0.14em] text-ink-muted">
                LOCATION
              </dt>
              <dd className="mono mt-1 text-[0.92rem] text-ink">
                {mapHref ? (
                  <a
                    href={mapHref}
                    target="_blank"
                    rel="noopener"
                    className="location-map-link"
                  >
                    {locationText}
                    <span aria-hidden="true"> ↗</span>
                  </a>
                ) : (
                  locationText
                )}
              </dd>
            </div>
            <div className="spec-cell">
              <dt className="mono text-[0.68rem] tracking-[0.14em] text-ink-muted">
                CATEGORY
              </dt>
              <dd className="mono mt-1 text-[0.92rem] text-ink">
                {maker.category}
              </dd>
            </div>
            <div className="spec-cell">
              <dt className="mono text-[0.68rem] tracking-[0.14em] text-ink-muted">
                RIDING STYLES
              </dt>
              <dd className="mono mt-1 text-[0.92rem] text-ink">
                {maker.riding_styles.join(", ")}
              </dd>
            </div>
            <div className="spec-cell">
              <dt className="mono text-[0.68rem] tracking-[0.14em] text-ink-muted">
                DIRECT WEBSITE
              </dt>
              <dd className="mt-1">
                <TrackedExternalLink
                  href={maker.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-maker-id={maker.id}
                  makerId={maker.id}
                  makerName={maker.name}
                  makerCategory={maker.category}
                  makerRidingStyles={maker.riding_styles}
                  linkType="maker_website"
                  className="mono text-[0.92rem] text-accent no-underline hover:underline"
                >
                  {domain} ↗
                </TrackedExternalLink>
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="mt-10">
        <h2 className="mono text-[0.78rem] tracking-[0.16em] text-ink-muted">
          FEATURED GEAR
        </h2>
        <Suspense fallback={<FeaturedGearCards {...gearProps} />}>
          <FeaturedGearList {...gearProps} />
        </Suspense>
      </section>

      <section className="mt-10">
        <h2 className="mono text-[0.78rem] tracking-[0.16em] text-ink-muted">
          SOURCE REFERENCES
        </h2>
        <ul className="mt-4 space-y-2">
          {maker.source_videos.map((video) => (
            <li key={video.url} className="hairline bg-paper-raised px-4 py-3">
              <TrackedExternalLink
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                makerId={maker.id}
                makerName={maker.name}
                makerCategory={maker.category}
                makerRidingStyles={maker.riding_styles}
                linkType="source_reference"
                className="flex flex-col gap-1 no-underline sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="mono text-[0.88rem] text-ink">{video.title}</span>
                <span className="mono text-[0.72rem] text-accent">
                  Watch on YouTube ↗
                </span>
              </TrackedExternalLink>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="mono text-[0.78rem] tracking-[0.16em] text-ink-muted">
          RELATED MAKERS
        </h2>
        <ul className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {related.map((candidate) => (
            <li key={candidate.id}>
              <Link
                href={`/makers/${candidate.id}`}
                className="hairline flex items-center justify-between gap-3 bg-paper-raised px-4 py-4 no-underline hover:border-accent"
              >
                <span>
                  <span className="mono block text-[0.92rem] text-ink">
                    {candidate.name}
                  </span>
                  <span className="mono mt-1 block text-[0.68rem] text-ink-muted">
                    {locationLabel(candidate.location)} · {candidate.category}
                  </span>
                </span>
                <span className="mono text-accent" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <p className="mono mt-10 text-[0.72rem] leading-relaxed text-ink-muted">
        Are you this maker? Request an update, claim this listing, or ask for
        removal with the{" "}
        <Link
          href="/contact?topic=maker"
          className="text-accent no-underline hover:underline"
        >
          maker contact form
        </Link>
        .
      </p>
    </div>
  );
}
