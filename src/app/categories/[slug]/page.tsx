import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  landingCollectionJsonLd,
  TaxonomyLandingPage,
} from "@/components/TaxonomyLandingPage";
import { categoryBreadcrumbJsonLd } from "@/lib/json-ld";
import { categorySlug, makersInCategory } from "@/lib/makers";
import { pageMetadata } from "@/lib/seo";
import { categoryLandingFromSlug } from "@/lib/taxonomy";
import { CATEGORIES } from "@/lib/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ slug: categorySlug(category) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const landing = categoryLandingFromSlug(slug);
  if (!landing) {
    return { title: "Unknown category" };
  }

  return pageMetadata({
    title: landing.title,
    description: landing.description,
    path: landing.path,
  });
}

export default async function CategoryLandingRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const landing = categoryLandingFromSlug(slug);
  if (!landing) notFound();

  const makers = makersInCategory(landing.category);

  return (
    <TaxonomyLandingPage
      landing={landing}
      makers={makers}
      eyebrow="Category"
      jsonLd={[
        landingCollectionJsonLd(landing, makers),
        categoryBreadcrumbJsonLd(landing.category),
      ]}
    />
  );
}
