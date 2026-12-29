import Link from "next/link";
import { PrivacyLink } from "@/components/PrivacyLink";

export function SiteFooter() {
  return (
    <footer className="site-shell hairline-t mt-2 mb-8 py-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="mono text-[0.72rem] tracking-[0.08em] text-ink-muted">
          VEREDERO · INDEPENDENT BIKE & GEAR DIRECTORY
        </p>
        <nav aria-label="Footer" className="flex items-center gap-4">
          <Link
            href="/contact"
            className="mono text-[0.72rem] text-ink-muted no-underline hover:text-ink"
          >
            Contact
          </Link>
          <PrivacyLink className="mono text-[0.72rem] text-ink-muted no-underline hover:text-ink" />
        </nav>
      </div>
    </footer>
  );
}
