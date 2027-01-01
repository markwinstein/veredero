export const RIDING_STYLES = [
  "Gravel",
  "Touring",
  "Bikepacking",
  "Urban Errands",
] as const;

export const CATEGORIES = [
  "Bicycles & Framebuilders",
  "Components",
  "Bags & Racks",
  "Apparel & Footwear",
  "Accessories & Tools",
] as const;

export type RidingStyle = (typeof RIDING_STYLES)[number];
export type Category = (typeof CATEGORIES)[number];

export type SourceVideo = {
  title: string;
  url: string;
};

export type FeaturedGearItem = {
  slug: string;
  name: string;
  url: string;
  summary: string;
};

export type FeaturedGear = string | FeaturedGearItem;

export type Maker = {
  id: string;
  name: string;
  website: string;
  category: Category;
  riding_styles: RidingStyle[];
  location: string;
  locationMapUrl?: string;
  summary: string;
  featured_items: FeaturedGear[];
  source_videos: SourceVideo[];
};

export type DirectoryFilters = {
  query: string;
  style: RidingStyle | "All";
  category: Category | "All";
};
