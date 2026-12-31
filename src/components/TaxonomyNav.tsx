import Link from "next/link";
import { CATEGORY_LANDING_LIST, RIDING_LANDING_LIST } from "@/lib/taxonomy";

export function TaxonomyNav({
  currentPath,
}: {
  currentPath?: string;
}) {
  return (
    <nav aria-label="Browse by category and riding style" className="mt-8">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <p className="mono w-28 shrink-0 text-[0.68rem] tracking-[0.14em] text-ink-muted uppercase">
            Categories
          </p>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_LANDING_LIST.map((landing) => (
              <Link
                key={landing.path}
                href={landing.path}
                className={`pill no-underline ${
                  currentPath === landing.path ? "is-active" : ""
                }`}
              >
                {landing.navLabel}
              </Link>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <p className="mono w-28 shrink-0 text-[0.68rem] tracking-[0.14em] text-ink-muted uppercase">
            Riding styles
          </p>
          <div className="flex flex-wrap gap-2">
            {RIDING_LANDING_LIST.map((landing) => (
              <Link
                key={landing.path}
                href={landing.path}
                className={`pill no-underline ${
                  currentPath === landing.path ? "is-active" : ""
                }`}
              >
                {landing.navLabel}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
