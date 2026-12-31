import Link from "next/link";
import { PrivacyLink } from "@/components/PrivacyLink";
import { CATEGORY_LANDING_LIST, RIDING_LANDING_LIST } from "@/lib/taxonomy";

export function SiteFooter() {
  return (
    <footer className="site-shell hairline-t mt-2 mb-8 py-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="mono text-[0.72rem] tracking-[0.08em] text-ink-muted">
            VEREDERO · INDEPENDENT BIKE & GEAR DIRECTORY
          </p>
          <nav aria-label="Footer" className="flex items-center gap-4">
            <Link
              href="/makers"
              className="mono text-[0.72rem] text-ink-muted no-underline hover:text-ink"
            >
              Makers
            </Link>
            <Link
              href="/contact"
              className="mono text-[0.72rem] text-ink-muted no-underline hover:text-ink"
            >
              Contact
            </Link>
            <PrivacyLink className="mono text-[0.72rem] text-ink-muted no-underline hover:text-ink" />
          </nav>
        </div>
        <nav aria-label="Browse categories" className="flex flex-wrap gap-x-3 gap-y-2">
          {CATEGORY_LANDING_LIST.map((landing) => (
            <Link
              key={landing.path}
              href={landing.path}
              className="mono text-[0.68rem] text-ink-muted no-underline hover:text-ink"
            >
              {landing.navLabel}
            </Link>
          ))}
        </nav>
        <nav aria-label="Browse riding styles" className="flex flex-wrap gap-x-3 gap-y-2">
          {RIDING_LANDING_LIST.map((landing) => (
            <Link
              key={landing.path}
              href={landing.path}
              className="mono text-[0.68rem] text-ink-muted no-underline hover:text-ink"
            >
              {landing.navLabel}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
