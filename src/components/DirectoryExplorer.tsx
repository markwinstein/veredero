"use client";

import { useMemo, useRef, useState } from "react";
import { MakerCard } from "@/components/MakerCard";
import {
  categorySlug,
  filterMakers,
  styleSlug,
} from "@/lib/makers";
import {
  CATEGORIES,
  RIDING_STYLES,
  type Category,
  type DirectoryFilters,
  type Maker,
  type RidingStyle,
} from "@/lib/types";

const PAGE_SIZE = 24;

type Props = {
  makers: Maker[];
  initialFilters: DirectoryFilters;
};

function writeFiltersToUrl(filters: DirectoryFilters) {
  const params = new URLSearchParams();
  if (filters.query) params.set("q", filters.query);
  if (filters.styles.length > 0) {
    params.set("style", filters.styles.map(styleSlug).join(","));
  }
  if (filters.category !== "All") {
    params.set("category", categorySlug(filters.category));
  }
  const query = params.toString().replace(/%2C/gi, ",");
  const next = query ? `/?${query}` : "/";
  window.history.replaceState(null, "", next);
}

function pageItems(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const items: Array<number | "ellipsis"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) items.push("ellipsis");
  for (let page = start; page <= end; page += 1) items.push(page);
  if (end < total - 1) items.push("ellipsis");
  items.push(total);
  return items;
}

export function DirectoryExplorer({ makers, initialFilters }: Props) {
  const [filters, setFilters] = useState<DirectoryFilters>(initialFilters);
  const [page, setPage] = useState(1);
  const catalogRef = useRef<HTMLDivElement>(null);

  const results = useMemo(
    () => filterMakers(makers, filters),
    [makers, filters],
  );

  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageResults = results.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const filtersActive =
    Boolean(filters.query) ||
    filters.styles.length > 0 ||
    filters.category !== "All";

  function update(next: DirectoryFilters) {
    setFilters(next);
    setPage(1);
    writeFiltersToUrl(next);
  }

  function clearFilters() {
    update({ query: "", styles: [], category: "All" });
  }

  function goToPage(nextPage: number) {
    const clamped = Math.min(pageCount, Math.max(1, nextPage));
    if (clamped === currentPage) return;
    setPage(clamped);
    catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow">A field guide to independent makers</p>
          <h1 className="mono mt-3 text-[1.7rem] leading-tight font-medium text-ink sm:text-[2.05rem]">
            Gear and bicycles from independent makers, for gravel, touring,
            bikepacking, and in-town errands.
          </h1>
        </div>
        <label className="block w-full lg:max-w-xs">
          <span className="sr-only">Search makers, gear, or location</span>
          <input
            className="field"
            type="search"
            value={filters.query}
            placeholder="Search makers, gear, or location..."
            onChange={(event) =>
              update({ ...filters, query: event.target.value })
            }
          />
        </label>
      </div>

      <div className="mt-8 flex flex-col gap-4">
        <StyleFilterRow
          selected={filters.styles}
          onChange={(styles) => update({ ...filters, styles })}
        />
        <FilterRow
          label="Category"
          options={["All", ...CATEGORIES]}
          value={filters.category}
          onChange={(category) =>
            update({ ...filters, category: category as Category | "All" })
          }
        />
      </div>

      <div
        ref={catalogRef}
        className="catalog-anchor mt-6 flex flex-wrap items-center justify-between gap-3"
      >
        <p className="mono text-[0.75rem] text-ink-muted" aria-live="polite">
          {filtersActive ? "Matching makers" : "Makers"}
        </p>
        {filtersActive ? (
          <button
            type="button"
            className="mono text-[0.75rem] text-accent"
            onClick={clearFilters}
          >
            Clear filters
          </button>
        ) : null}
      </div>

      {results.length > 0 ? (
        <>
          <div className="maker-grid mt-5">
            {pageResults.map((maker) => (
              <MakerCard key={maker.id} maker={maker} />
            ))}
          </div>
          {pageCount > 1 ? (
            <DirectoryPagination
              page={currentPage}
              pageCount={pageCount}
              onPageChange={goToPage}
            />
          ) : null}
        </>
      ) : (
        <div className="hairline mt-5 bg-paper-raised px-5 py-10 text-center">
          <p className="mono text-sm text-ink">No makers match these filters.</p>
          <button
            type="button"
            className="btn-accent mt-4"
            onClick={clearFilters}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

function DirectoryPagination({
  page,
  pageCount,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}) {
  const items = pageItems(page, pageCount);

  return (
    <nav className="directory-pagination" aria-label="Directory pages">
      <p className="directory-pagination-status">
        Page {page} of {pageCount}
      </p>
      <div className="directory-pagination-controls">
        <button
          type="button"
          className="directory-pagination-btn"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          ←
        </button>
        {items.map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              className="directory-pagination-ellipsis"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className="directory-pagination-btn"
              aria-label={`Page ${item}`}
              aria-current={item === page ? "page" : undefined}
              onClick={() => onPageChange(item)}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          className="directory-pagination-btn"
          aria-label="Next page"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          →
        </button>
      </div>
    </nav>
  );
}

function toggleRidingStyle(
  selected: RidingStyle[],
  style: RidingStyle,
): RidingStyle[] {
  const next = selected.includes(style)
    ? selected.filter((item) => item !== style)
    : [...selected, style];
  return RIDING_STYLES.filter((item) => next.includes(item));
}

function StyleFilterRow({
  selected,
  onChange,
}: {
  selected: RidingStyle[];
  onChange: (styles: RidingStyle[]) => void;
}) {
  const allSelected = selected.length === 0;

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <p className="mono w-28 shrink-0 text-[0.68rem] tracking-[0.14em] text-ink-muted uppercase">
        Riding style
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="pill"
          aria-pressed={allSelected}
          onClick={() => onChange([])}
        >
          All
        </button>
        {RIDING_STYLES.map((style) => {
          const isSelected = selected.includes(style);
          return (
            <button
              key={style}
              type="button"
              className={isSelected ? "pill pill-checked" : "pill"}
              aria-pressed={isSelected}
              onClick={() => onChange(toggleRidingStyle(selected, style))}
            >
              {style}
              {isSelected ? (
                <svg
                  className="pill-check"
                  width="13"
                  height="13"
                  viewBox="0 0 13 13"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2.15 6.7 5.05 9.55 10.85 3.35"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function FilterRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <p className="mono w-28 shrink-0 text-[0.68rem] tracking-[0.14em] text-ink-muted uppercase">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            className="pill"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
