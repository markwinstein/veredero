import { FeaturedGearHighlight } from "@/components/FeaturedGearHighlight";
import { InlineScript } from "@/components/InlineScript";
import { TrackedExternalLink } from "@/components/TrackedExternalLink";
import { featuredGearHighlightScript } from "@/lib/featured-gear-highlight";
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
};

export function FeaturedGearList({
  items,
  makerId,
  makerName,
  makerCategory,
  makerRidingStyles,
}: FeaturedGearListProps) {
  return (
    <>
      <ul className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const structured = isFeaturedGearItem(item);
          const name = featuredGearName(item);
          const summary = featuredGearSummary(item, makerName);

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
              className="gear-card"
              data-gear-slug={structured ? item.slug : undefined}
              suppressHydrationWarning={structured ? true : undefined}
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
      <InlineScript html={featuredGearHighlightScript} />
      <FeaturedGearHighlight />
    </>
  );
}
