import type { Metadata } from "next";
import Link from "next/link";
import { TaxonomyNav } from "@/components/TaxonomyNav";
import { locationLabel, makersByLetter } from "@/lib/makers";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Makers A to Z",
  description:
    "Alphabetical index of independent bicycle and gear makers listed in the Veredero directory.",
  path: "/makers",
});

export default function MakersIndexPage() {
  const groups = makersByLetter();

  return (
    <div className="site-shell py-10">
      <p className="eyebrow">Maker index</p>
      <h1 className="mono mt-3 text-[1.8rem] font-medium text-ink">
        All makers, A to Z
      </h1>
      <p className="mt-3 max-w-2xl text-[0.98rem] leading-relaxed text-ink-muted">
        Independent workshops and small brands making bicycles, bags,
        components, apparel, and tools for gravel, touring, and urban errands.
      </p>

      <TaxonomyNav />

      <nav aria-label="Alphabetical" className="mt-6 flex flex-wrap gap-2">
        {groups.map((group) => (
          <a key={group.letter} href={`#letter-${group.letter}`} className="pill">
            {group.letter}
          </a>
        ))}
      </nav>

      <div className="mt-8 space-y-8">
        {groups.map((group) => (
          <section key={group.letter} id={`letter-${group.letter}`}>
            <h2 className="mono hairline-b pb-2 text-lg text-ink">
              {group.letter}
            </h2>
            <ul className="mt-3 divide-y divide-[var(--hairline)]">
              {group.makers.map((maker) => (
                <li key={maker.id}>
                  <Link
                    href={`/makers/${maker.id}`}
                    className="flex flex-col gap-1 py-3 no-underline sm:flex-row sm:items-baseline sm:justify-between"
                  >
                    <span className="mono text-[0.95rem] text-ink">
                      {maker.name}
                    </span>
                    <span className="mono text-[0.72rem] text-ink-muted">
                      {locationLabel(maker.location)} · {maker.category}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="mt-8">
        <Link href="/" className="mono text-[0.78rem] text-accent no-underline">
          Back to the directory
        </Link>
      </p>
    </div>
  );
}
