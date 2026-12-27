"use client";

import { useSearchParams } from "next/navigation";
import { TrackedExternalLink } from "@/components/TrackedExternalLink";
import {
  featuredGearKey,
  featuredGearName,
  featuredGearSummary,
  isFeaturedGearItem,
} from "@/lib/makers";
import type { Category, FeaturedGear, RidingStyle } from "@/lib/types";

type FeaturedGearListProps = {
  items: FeaturedGear[];
  makerId: string;
  makerName: string;
  makerCategory: Category;
  makerRidingStyles: RidingStyle[];
  highlightSlug?: string;
};

function normalizeHighlight(value: string | null | undefined): string {
  return (value ?? "").trim().toLowerCase();
}

export function FeaturedGearCards({
  items,
  makerId,
  makerName,
  makerCategory,
  makerRidingStyles,
  highlightSlug = "",
}: FeaturedGearListProps) {
  const highlight = normalizeHighlight(highlightSlug);

  return (
    <ul className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const structured = isFeaturedGearItem(item);
        const highlighted =
          structured && highlight.length > 0
            ? item.slug.toLowerCase() === highlight
            : false;
        const name = featuredGearName(item);
        const summary = featuredGearSummary(item, makerName);
        const cardClass = highlighted
          ? "gear-card is-highlighted"
          : "gear-card";

        const body = (
          <>
            <p className="mono text-[0.95rem] text-ink">
              {name}
              {structured ? (
                <span className="text-accent" aria-hidden="true">
                  {" "}
                  ↗
                </span>
              ) : null}
            </p>
            <p className="mt-1 text-[0.82rem] leading-relaxed text-ink-muted">
              {summary}
            </p>
          </>
        );

        return (
          <li
            key={featuredGearKey(item)}
            className={cardClass}
            data-highlighted={highlighted ? "true" : undefined}
          >
            {structured ? (
              <TrackedExternalLink
                href={item.url}
                target="_blank"
                rel="noopener"
                makerId={makerId}
                makerName={makerName}
                makerCategory={makerCategory}
                makerRidingStyles={makerRidingStyles}
                linkType="featured_gear"
                gearName={item.name}
                gearUrl={item.url}
                gearSlug={item.slug}
                className="block no-underline"
              >
                {body}
              </TrackedExternalLink>
            ) : (
              body
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function FeaturedGearList(
  props: Omit<FeaturedGearListProps, "highlightSlug">,
) {
  const searchParams = useSearchParams();
  const highlightSlug = searchParams.get("highlight") ?? "";

  return <FeaturedGearCards {...props} highlightSlug={highlightSlug} />;
}
