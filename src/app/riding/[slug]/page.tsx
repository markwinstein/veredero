import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  landingCollectionJsonLd,
  TaxonomyLandingPage,
} from "@/components/TaxonomyLandingPage";
import { ridingBreadcrumbJsonLd } from "@/lib/json-ld";
import { makersInStyle, styleSlug } from "@/lib/makers";
import { pageMetadata } from "@/lib/seo";
import { ridingLandingFromSlug } from "@/lib/taxonomy";
import { RIDING_STYLES } from "@/lib/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return RIDING_STYLES.map((style) => ({ slug: styleSlug(style) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const landing = ridingLandingFromSlug(slug);
  if (!landing) {
    return { title: "Unknown riding style" };
  }

  return pageMetadata({
    title: landing.title,
    description: landing.description,
    path: landing.path,
  });
}

export default async function RidingLandingRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const landing = ridingLandingFromSlug(slug);
  if (!landing) notFound();

  const makers = makersInStyle(landing.style);

  return (
    <TaxonomyLandingPage
      landing={landing}
      makers={makers}
      eyebrow="Riding style"
      jsonLd={[
        landingCollectionJsonLd(landing, makers),
        ridingBreadcrumbJsonLd(landing.style),
      ]}
    />
  );
}
