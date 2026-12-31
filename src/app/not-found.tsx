import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Page missing",
  description: "That maker or route sits outside the Veredero directory.",
  path: "/",
  index: false,
});

export default function NotFound() {
  return (
    <div className="site-shell py-16">
      <p className="eyebrow">Outside the catalog</p>
      <h1 className="mono mt-3 text-[1.8rem] font-medium text-ink">
        This page is missing from the directory.
      </h1>
      <p className="mt-3 max-w-xl text-ink-muted">
        That maker or route sits outside the Veredero directory.
      </p>
      <p className="mt-6">
        <Link href="/" className="mono text-[0.78rem] text-accent no-underline">
          Return to the directory
        </Link>
      </p>
    </div>
  );
}
