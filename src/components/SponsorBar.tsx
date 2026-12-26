import { SITE } from "@/lib/makers";

export function SponsorBar() {
  return (
    <aside className="site-shell mb-8 mt-10">
      <div className="hairline flex flex-col gap-3 bg-paper-raised px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <span className="mono text-[0.68rem] tracking-[0.16em] text-secondary">
            SPONSOR
          </span>
          <span className="hidden h-4 w-px bg-hairline sm:block" aria-hidden="true" />
          <p className="mono text-[0.75rem] text-ink">
            Example Sponsor — handmade racks and baskets for touring and errands
            <span className="text-ink-muted"> · slot available</span>
          </p>
        </div>
        <a
          href={`mailto:${SITE.email}?subject=Sponsor%20Veredero`}
          className="mono text-[0.75rem] text-accent no-underline hover:underline"
        >
          Sponsor this directory →
        </a>
      </div>
    </aside>
  );
}
