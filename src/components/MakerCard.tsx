import Link from "next/link";
import { locationLabel } from "@/lib/makers";
import type { Maker } from "@/lib/types";

export function MakerCard({ maker }: { maker: Maker }) {
  return (
    <Link href={`/makers/${maker.id}`} className="maker-card">
      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <span className="tag text-accent">{maker.category}</span>
        <span className="mono text-[0.68rem] text-ink-muted">
          {locationLabel(maker.location)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 px-4 py-4">
        <h2 className="mono text-[1.05rem] font-medium leading-snug text-ink">
          {maker.name}
        </h2>
        <p className="text-[0.92rem] leading-relaxed text-ink-muted">
          {maker.summary}
        </p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
          {maker.riding_styles.map((style) => (
            <span key={style} className="tag">
              {style}
            </span>
          ))}
        </div>
      </div>
      <div className="hairline-t px-4 py-3">
        <span className="mono text-[0.72rem] tracking-wide text-accent">
          View maker →
        </span>
      </div>
    </Link>
  );
}
