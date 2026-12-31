import type { Metadata } from "next";
import { SITE } from "@/lib/makers";

export const SITE_TITLE = "Veredero: Independent Bike and Gear Directory";
export const OG_IMAGE_ALT = "Veredero: Independent Bike and Gear Makers";

const OG_IMAGE = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: OG_IMAGE_ALT,
  type: "image/png" as const,
};

const TWITTER_IMAGE = {
  url: "/twitter-image.png",
  width: 1200,
  height: 630,
  alt: OG_IMAGE_ALT,
};

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  index?: boolean;
};

export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  index = true,
}: PageMetadataInput): Metadata {
  const socialTitle = absoluteTitle ? title : `${title} · ${SITE.name}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: path,
    },
    robots: index
      ? undefined
      : {
          index: false,
          follow: false,
        },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: path,
      siteName: SITE.name,
      title: socialTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [TWITTER_IMAGE],
    },
  };
}

export function absoluteUrl(path: string): string {
  if (path === "/") return SITE.url;
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}
