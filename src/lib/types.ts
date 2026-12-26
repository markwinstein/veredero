export const RIDING_STYLES = ["Gravel", "Touring", "Urban Errands"] as const;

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

export type Maker = {
  id: string;
  name: string;
  website: string;
  category: Category;
  riding_styles: RidingStyle[];
  location: string;
  summary: string;
  featured_items: string[];
  source_videos: SourceVideo[];
};

export type DirectoryFilters = {
  query: string;
  style: RidingStyle | "All";
  category: Category | "All";
};
