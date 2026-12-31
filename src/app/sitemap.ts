import type { MetadataRoute } from "next";
import { makers, SITE } from "@/lib/makers";
import { CATEGORY_LANDING_LIST, RIDING_LANDING_LIST } from "@/lib/taxonomy";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: SITE.url,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE.url}/makers`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...CATEGORY_LANDING_LIST.map((landing) => ({
      url: `${SITE.url}${landing.path}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...RIDING_LANDING_LIST.map((landing) => ({
      url: `${SITE.url}${landing.path}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    {
      url: `${SITE.url}/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE.url}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE.url}/privacy`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    ...makers.map((maker) => ({
      url: `${SITE.url}/makers/${maker.id}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
