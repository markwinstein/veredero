import makersJson from "@/data/makers.json";
import {
  CATEGORIES,
  RIDING_STYLES,
  type Category,
  type DirectoryFilters,
  type FeaturedGear,
  type FeaturedGearItem,
  type Maker,
  type RidingStyle,
} from "@/lib/types";

function assertCatalog(data: unknown): Maker[] {
  if (!Array.isArray(data)) {
    throw new Error("Maker catalog must be an array.");
  }
  return data as Maker[];
}

export const makers = assertCatalog(makersJson)
  .slice()
  .sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));

export const MAKER_COUNT = makers.length;

const makersById = new Map(makers.map((maker) => [maker.id, maker]));

export function getMaker(id: string): Maker | undefined {
  return makersById.get(id);
}

export function locationLabel(location: string): string {
  return location.trim() ? location : "Location unlisted";
}

export function isFeaturedGearItem(
  item: FeaturedGear,
): item is FeaturedGearItem {
  return typeof item !== "string";
}

export function featuredGearName(item: FeaturedGear): string {
  return isFeaturedGearItem(item) ? item.name : item;
}

export function featuredGearSummary(
  item: FeaturedGear,
  makerName: string,
): string {
  return isFeaturedGearItem(item)
    ? item.summary
    : `Featured gear from ${makerName}`;
}

export function featuredGearKey(item: FeaturedGear): string {
  return isFeaturedGearItem(item) ? item.slug : item;
}

export function locationMapHref(maker: Maker): string | null {
  const explicit = maker.locationMapUrl?.trim();
  return explicit ? explicit : null;
}

export function featuredGearSearchText(item: FeaturedGear): string[] {
  if (!isFeaturedGearItem(item)) return [item];
  return [item.name, item.summary, item.slug];
}

export function websiteLabel(website: string): string {
  try {
    const url = new URL(website);
    const host = url.hostname.replace(/^www\./, "");
    const path = url.pathname.replace(/\/$/, "");
    return path && path !== "" ? `${host}${path}` : host;
  } catch {
    return website.replace(/^https?:\/\//, "").replace(/\/$/, "");
  }
}

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
]);

const SOURCE_PUBLICATION_NAMES: Record<string, string> = {
  "theradavist.com": "The Radavist",
  "bikepacking.com": "BIKEPACKING.com",
  "cyclingabout.com": "CYCLINGABOUT",
  "made.bike": "MADE Bike Show",
  "bespoked.cc": "BESPOKED",
  "brooksengland.com": "Brooks England",
  "cyclingmagazine.ca": "Canadian Cycling Magazine",
};

export function sourceActionLabel(url: string): string {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (YOUTUBE_HOSTS.has(host)) {
      return "Watch on YouTube";
    }
    const bareHost = host.replace(/^www\./, "");
    const publication = SOURCE_PUBLICATION_NAMES[bareHost];
    return publication ? `Read on ${publication}` : `Read on ${bareHost}`;
  } catch {
    return "View source";
  }
}

export function categorySlug(category: Category): string {
  return category
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function styleSlug(style: RidingStyle): string {
  return style.toLowerCase().replace(/\s+/g, "-");
}

export function categoryFromSlug(slug: string | undefined): Category | "All" {
  if (!slug) return "All";
  return CATEGORIES.find((category) => categorySlug(category) === slug) ?? "All";
}

export function styleFromSlug(slug: string | undefined): RidingStyle | "All" {
  if (!slug) return "All";
  return RIDING_STYLES.find((style) => styleSlug(style) === slug) ?? "All";
}

export function stylesFromParam(
  value: string | string[] | undefined,
): RidingStyle[] {
  const raw = Array.isArray(value) ? value.join(",") : (value ?? "");
  const selected = new Set<RidingStyle>();

  for (const part of raw.split(",")) {
    const style = styleFromSlug(part.trim());
    if (style !== "All") selected.add(style);
  }

  return RIDING_STYLES.filter((style) => selected.has(style));
}

export function parseDirectoryFilters(input: {
  q?: string | string[];
  style?: string | string[];
  category?: string | string[];
}): DirectoryFilters {
  const query = Array.isArray(input.q) ? input.q[0] ?? "" : (input.q ?? "");
  const categoryValue = Array.isArray(input.category)
    ? input.category[0]
    : input.category;

  return {
    query: query.trim(),
    styles: stylesFromParam(input.style),
    category: categoryFromSlug(categoryValue),
  };
}

export function makerMatchesQuery(maker: Maker, query: string): boolean {
  if (!query) return true;
  const haystack = [
    maker.name,
    maker.summary,
    maker.location,
    maker.category,
    maker.website,
    ...maker.riding_styles,
    ...maker.featured_items.flatMap(featuredGearSearchText),
  ]
    .join(" ")
    .toLowerCase();

  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

export function filterMakers(
  catalog: Maker[],
  filters: DirectoryFilters,
): Maker[] {
  return catalog.filter((maker) => {
    if (
      filters.styles.length > 0 &&
      !filters.styles.some((style) => maker.riding_styles.includes(style))
    ) {
      return false;
    }
    if (filters.category !== "All" && maker.category !== filters.category) {
      return false;
    }
    return makerMatchesQuery(maker, filters.query);
  });
}

export function relatedMakers(maker: Maker, limit = 6): Maker[] {
  return makers
    .filter((candidate) => candidate.id !== maker.id)
    .map((candidate) => {
      const sharedStyles = candidate.riding_styles.filter((style) =>
        maker.riding_styles.includes(style),
      ).length;
      const sameCategory = candidate.category === maker.category ? 3 : 0;
      return { candidate, score: sameCategory + sharedStyles };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.candidate.name.localeCompare(b.candidate.name, "en", {
        sensitivity: "base",
      });
    })
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

export function makersByLetter(): { letter: string; makers: Maker[] }[] {
  const groups = new Map<string, Maker[]>();

  for (const maker of makers) {
    const letter = maker.name[0]?.toUpperCase() ?? "#";
    const key = /[A-Z]/.test(letter) ? letter : "#";
    const list = groups.get(key) ?? [];
    list.push(maker);
    groups.set(key, list);
  }

  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([letter, grouped]) => ({ letter, makers: grouped }));
}

export const SITE = {
  name: "Veredero",
  url: "https://veredero.com",
  tagline: "Independent Bike & Gear Directory",
  description:
    "A field guide to independent makers of gear and bicycles for gravel, touring, and errands.",
} as const;
