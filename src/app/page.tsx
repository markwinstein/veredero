import type { Metadata } from "next";
import { DirectoryExplorer } from "@/components/DirectoryExplorer";
import { JsonLd } from "@/components/JsonLd";
import { collectionPageJsonLd, websiteJsonLd } from "@/lib/json-ld";
import { makers, parseDirectoryFilters, SITE } from "@/lib/makers";
import { pageMetadata, SITE_TITLE } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: SITE_TITLE,
  description: SITE.description,
  path: "/",
  absoluteTitle: true,
});

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[];
    style?: string | string[];
    category?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const initialFilters = parseDirectoryFilters(params);

  return (
    <>
      <JsonLd data={[websiteJsonLd(), collectionPageJsonLd(makers)]} />
      <div className="site-shell py-10">
        <DirectoryExplorer makers={makers} initialFilters={initialFilters} />
      </div>
    </>
  );
}
