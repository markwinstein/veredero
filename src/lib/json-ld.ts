import {
  categoryPath,
  featuredGearName,
  featuredGearSummary,
  isFeaturedGearItem,
  ridingPath,
  SITE,
} from "@/lib/makers";
import { absoluteUrl } from "@/lib/seo";
import type { Category, Maker, RidingStyle } from "@/lib/types";

type JsonLd = Record<string, unknown>;

const US_STATES = new Set([
  "AL",
  "AK",
  "AZ",
  "AR",
  "CA",
  "CO",
  "CT",
  "DE",
  "FL",
  "GA",
  "HI",
  "IA",
  "ID",
  "IL",
  "IN",
  "KS",
  "KY",
  "LA",
  "MA",
  "MD",
  "ME",
  "MI",
  "MN",
  "MO",
  "MS",
  "MT",
  "NC",
  "ND",
  "NE",
  "NH",
  "NJ",
  "NM",
  "NV",
  "NY",
  "OH",
  "OK",
  "OR",
  "PA",
  "RI",
  "SC",
  "SD",
  "TN",
  "TX",
  "UT",
  "VA",
  "VT",
  "WA",
  "WI",
  "WV",
  "WY",
  "DC",
]);

export function postalAddress(location: string): JsonLd | undefined {
  const parts = location
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 0) return undefined;

  if (parts.length === 1) {
    const only = parts[0];
    if (US_STATES.has(only.toUpperCase())) {
      return {
        "@type": "PostalAddress",
        addressRegion: only.toUpperCase(),
        addressCountry: "USA",
      };
    }
    return {
      "@type": "PostalAddress",
      addressCountry: only,
    };
  }

  const last = parts[parts.length - 1];
  if (US_STATES.has(last.toUpperCase())) {
    return {
      "@type": "PostalAddress",
      addressLocality: parts[0],
      addressRegion: last.toUpperCase(),
      addressCountry: "USA",
    };
  }

  if (parts.length === 2) {
    return {
      "@type": "PostalAddress",
      addressRegion: parts[0],
      addressCountry: last,
    };
  }

  return {
    "@type": "PostalAddress",
    addressLocality: parts[0],
    addressRegion: parts.slice(1, -1).join(", "),
    addressCountry: last,
  };
}

function makerOfferCatalog(maker: Maker): JsonLd | undefined {
  if (maker.featured_items.length === 0) return undefined;

  return {
    "@type": "OfferCatalog",
    name: `Featured gear from ${maker.name}`,
    itemListElement: maker.featured_items.map((item, index) => {
      const name = featuredGearName(item);
      const product: JsonLd = {
        "@type": "Product",
        name,
        description: featuredGearSummary(item, maker.name),
        brand: {
          "@type": "Brand",
          name: maker.name,
        },
      };
      if (isFeaturedGearItem(item)) {
        product.url = item.url;
      }
      return {
        "@type": "Offer",
        position: index + 1,
        itemOffered: product,
      };
    }),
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

export function collectionPageJsonLd({
  name,
  description,
  path,
  makers,
}: {
  name: string;
  description: string;
  path: string;
  makers: Maker[];
}): JsonLd {
  const url = absoluteUrl(path);

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url,
    isPartOf: {
      "@type": "WebSite",
      name: SITE.name,
      url: SITE.url,
    },
    mainEntity: {
      "@type": "ItemList",
      name,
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

export function breadcrumbJsonLd(
  crumbs: { name: string; path: string }[],
): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function makerJsonLd(maker: Maker): JsonLd {
  const address = postalAddress(maker.location);
  const profileUrl = absoluteUrl(`/makers/${maker.id}`);
  const catalog = makerOfferCatalog(maker);

  const data: JsonLd = {
    "@context": "https://schema.org",
    "@type": address ? ["Organization", "LocalBusiness"] : "Organization",
    name: maker.name,
    url: maker.website,
    description: maker.summary,
    sameAs: [maker.website],
    mainEntityOfPage: profileUrl,
    knowsAbout: [maker.category, ...maker.riding_styles],
  };

  if (address) {
    data.address = address;
    data.areaServed = maker.location;
  }

  if (catalog) {
    data.hasOfferCatalog = catalog;
  }

  return data;
}

export function makerBreadcrumbJsonLd(maker: Maker): JsonLd {
  return breadcrumbJsonLd([
    { name: "Directory", path: "/" },
    { name: maker.category, path: categoryPath(maker.category) },
    { name: maker.name, path: `/makers/${maker.id}` },
  ]);
}

export function categoryBreadcrumbJsonLd(category: Category): JsonLd {
  return breadcrumbJsonLd([
    { name: "Directory", path: "/" },
    { name: category, path: categoryPath(category) },
  ]);
}

export function ridingBreadcrumbJsonLd(style: RidingStyle): JsonLd {
  return breadcrumbJsonLd([
    { name: "Directory", path: "/" },
    { name: style, path: ridingPath(style) },
  ]);
}
