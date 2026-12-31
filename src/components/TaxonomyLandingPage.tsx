import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { MakerCard } from "@/components/MakerCard";
import { TaxonomyNav } from "@/components/TaxonomyNav";
import { collectionPageJsonLd } from "@/lib/json-ld";
import type { Maker } from "@/lib/types";
import type { TaxonomyLanding } from "@/lib/taxonomy";

type TaxonomyLandingPageProps = {
  landing: TaxonomyLanding;
  makers: Maker[];
  jsonLd: Record<string, unknown>[];
  eyebrow: string;
};

export function TaxonomyLandingPage({
  landing,
  makers,
  jsonLd,
  eyebrow,
}: TaxonomyLandingPageProps) {
  return (
    <div className="site-shell py-10">
      <JsonLd data={jsonLd} />
      <nav aria-label="Breadcrumb" className="mono text-[0.75rem] text-ink-muted">
        <Link href="/" className="text-accent no-underline">
          Directory
        </Link>
        <span className="px-2">/</span>
        <span className="text-ink">{landing.title}</span>
      </nav>

      <p className="eyebrow mt-6">{eyebrow}</p>
      <h1 className="mono mt-3 max-w-3xl text-[1.8rem] leading-tight font-medium text-ink sm:text-[2.05rem]">
        {landing.h1}
      </h1>
      <p className="mt-4 max-w-2xl text-[1rem] leading-relaxed text-ink-muted">
        {landing.intro}
      </p>

      <TaxonomyNav currentPath={landing.path} />

      {makers.length > 0 ? (
        <div className="maker-grid mt-8">
          {makers.map((maker) => (
            <MakerCard key={maker.id} maker={maker} />
          ))}
        </div>
      ) : (
        <div className="hairline mt-8 bg-paper-raised px-5 py-10 text-center">
          <p className="mono text-sm text-ink">
            This list is waiting for its first verified maker.
          </p>
        </div>
      )}

      <p className="mt-8">
        <Link href="/" className="mono text-[0.78rem] text-accent no-underline">
          Browse the full directory
        </Link>
      </p>
    </div>
  );
}

export function landingCollectionJsonLd(
  landing: TaxonomyLanding,
  makers: Maker[],
) {
  return collectionPageJsonLd({
    name: landing.title,
    description: landing.description,
    path: landing.path,
    makers,
  });
}
