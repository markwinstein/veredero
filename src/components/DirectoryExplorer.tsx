"use client";

import { useMemo, useState } from "react";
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

type Props = {
  makers: Maker[];
  initialFilters: DirectoryFilters;
};

function writeFiltersToUrl(filters: DirectoryFilters) {
  const params = new URLSearchParams();
  if (filters.query) params.set("q", filters.query);
  if (filters.style !== "All") params.set("style", styleSlug(filters.style));
  if (filters.category !== "All") {
    params.set("category", categorySlug(filters.category));
  }
  const query = params.toString();
  const next = query ? `/?${query}` : "/";
  window.history.replaceState(null, "", next);
}

export function DirectoryExplorer({ makers, initialFilters }: Props) {
  const [filters, setFilters] = useState<DirectoryFilters>(initialFilters);

  const results = useMemo(
    () => filterMakers(makers, filters),
    [makers, filters],
  );

  const filtersActive =
    Boolean(filters.query) ||
    filters.style !== "All" ||
    filters.category !== "All";

  function update(next: DirectoryFilters) {
    setFilters(next);
    writeFiltersToUrl(next);
  }

  function clearFilters() {
    update({ query: "", style: "All", category: "All" });
  }

  return (
    <div>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow">A field guide to independent makers</p>
          <h1 className="mono mt-3 text-[1.7rem] leading-tight font-medium text-ink sm:text-[2.05rem]">
            Gear and bicycles from small makers, for gravel, touring, and
            errands.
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
        <FilterRow
          label="Riding style"
          options={["All", ...RIDING_STYLES]}
          value={filters.style}
          onChange={(style) =>
            update({ ...filters, style: style as RidingStyle | "All" })
          }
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

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="mono text-[0.75rem] text-ink-muted" aria-live="polite">
          Showing {results.length} {results.length === 1 ? "maker" : "makers"}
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
        <div className="maker-grid mt-5">
          {results.map((maker) => (
            <MakerCard key={maker.id} maker={maker} />
          ))}
        </div>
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
