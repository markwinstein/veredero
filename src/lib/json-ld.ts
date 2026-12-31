import { categorySlug, SITE } from "@/lib/makers";
import { absoluteUrl } from "@/lib/seo";
import type { Maker } from "@/lib/types";

type JsonLd = Record<string, unknown>;

function postalAddress(location: string): JsonLd | undefined {
  const value = location.trim();
  if (!value) return undefined;

  return {
    "@type": "PostalAddress",
    name: value,
  };
}

export function websiteJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      url: SITE.url,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE.url}/?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function collectionPageJsonLd(makers: Maker[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: SITE.name,
    description: SITE.description,
    url: SITE.url,
    isPartOf: {
      "@type": "WebSite",
      name: SITE.name,
      url: SITE.url,
    },
    mainEntity: {
      "@type": "ItemList",
      name: SITE.name,
      numberOfItems: makers.length,
      itemListElement: makers.map((maker, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(`/makers/${maker.id}`),
        name: maker.name,
      })),
    },
  };
}

export function makerJsonLd(maker: Maker): JsonLd {
  const address = postalAddress(maker.location);
  const profileUrl = absoluteUrl(`/makers/${maker.id}`);
  const data: JsonLd = {
    "@context": "https://schema.org",
    "@type": address ? "LocalBusiness" : "Organization",
    name: maker.name,
    url: maker.website,
    description: maker.summary,
    sameAs: [maker.website],
    mainEntityOfPage: profileUrl,
  };

  if (address) {
    data.address = address;
    const mapUrl = maker.locationMapUrl?.trim();
    if (mapUrl) {
      data.hasMap = mapUrl;
    }
  }

  return data;
}

export function makerBreadcrumbJsonLd(maker: Maker): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Directory",
        item: absoluteUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: maker.category,
        item: absoluteUrl(`/?category=${categorySlug(maker.category)}`),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: maker.name,
        item: absoluteUrl(`/makers/${maker.id}`),
      },
    ],
  };
}
