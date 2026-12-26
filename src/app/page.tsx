import type { Metadata } from "next";
import { DirectoryExplorer } from "@/components/DirectoryExplorer";
import { makers, parseDirectoryFilters, SITE } from "@/lib/makers";

export const metadata: Metadata = {
  description: SITE.description,
  alternates: {
    canonical: "/",
  },
};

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
    <div className="site-shell py-10">
      <DirectoryExplorer makers={makers} initialFilters={initialFilters} />
    </div>
  );
}
