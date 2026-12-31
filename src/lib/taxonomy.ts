import { categoryPath, categorySlug, ridingPath, styleSlug } from "@/lib/makers";
import {
  CATEGORIES,
  RIDING_STYLES,
  type Category,
  type RidingStyle,
} from "@/lib/types";

export type TaxonomyLanding = {
  slug: string;
  path: string;
  navLabel: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
};

export const CATEGORY_LANDINGS: Record<Category, TaxonomyLanding> = {
  "Bicycles & Framebuilders": {
    slug: categorySlug("Bicycles & Framebuilders"),
    path: categoryPath("Bicycles & Framebuilders"),
    navLabel: "Bicycles & Framebuilders",
    title: "Independent Bicycles and Framebuilders",
    description:
      "Independent framebuilders and bicycle makers building gravel, touring, and city bikes, with workshop locations and featured machines.",
    h1: "Independent bicycles and framebuilders",
    intro:
      "These workshops weld, braze, and finish complete bicycles and frames for mixed-surface rides, loaded tours, and everyday city miles. Each profile names the builder, the place they work, and the machines they put forward, with a direct path to the maker's own site.",
  },
  Components: {
    slug: categorySlug("Components"),
    path: categoryPath("Components"),
    navLabel: "Components",
    title: "Independent Bicycle Components",
    description:
      "Independent makers of bicycle components for gravel, touring, and urban riding, from finishing kits to drivetrain and cockpit parts.",
    h1: "Independent bicycle components",
    intro:
      "Small shops and specialist brands here make the parts that finish a bike: bars, stems, racks hardware, lighting mounts, and other cockpit or drivetrain pieces. Use these profiles to find the workshop, the riding styles they serve, and the components they highlight.",
  },
  "Bags & Racks": {
    slug: categorySlug("Bags & Racks"),
    path: categoryPath("Bags & Racks"),
    navLabel: "Bags & Racks",
    title: "Independent Bike Bags and Racks",
    description:
      "Independent makers of bikepacking bags, panniers, baskets, and racks for gravel, touring, and urban errands.",
    h1: "Independent bike bags and racks",
    intro:
      "This group covers soft goods and cargo hardware for carrying kit on gravel roads, long tours, and errands around town. Browse makers of frame bags, panniers, baskets, and racks, then open a profile for location, featured pieces, and the maker's website.",
  },
  "Apparel & Footwear": {
    slug: categorySlug("Apparel & Footwear"),
    path: categoryPath("Apparel & Footwear"),
    navLabel: "Apparel & Footwear",
    title: "Independent Cycling Apparel and Footwear",
    description:
      "Independent makers of cycling apparel and footwear for gravel, touring, and everyday riding.",
    h1: "Independent cycling apparel and footwear",
    intro:
      "These makers sew and build clothing and shoes meant for real miles: mixed weather, loaded days, and rides that start at the front door. Each listing records the workshop, riding styles, and featured garments or footwear.",
  },
  "Accessories & Tools": {
    slug: categorySlug("Accessories & Tools"),
    path: categoryPath("Accessories & Tools"),
    navLabel: "Accessories & Tools",
    title: "Independent Bike Accessories and Tools",
    description:
      "Independent makers of bicycle accessories and tools for gravel, touring, and urban errand riding.",
    h1: "Independent bike accessories and tools",
    intro:
      "Workshops in this category make the small kit that keeps a bike useful: lights, bells, pumps, multi-tools, and other accessories. Open a profile for the maker's location, featured tools, and a direct link to their site.",
  },
};

export const RIDING_LANDINGS: Record<RidingStyle, TaxonomyLanding> = {
  Gravel: {
    slug: styleSlug("Gravel"),
    path: ridingPath("Gravel"),
    navLabel: "Gravel",
    title: "Gravel Riding Makers",
    description:
      "Independent makers of gravel bikes, bags, components, and kit for mixed-surface riding.",
    h1: "Makers for gravel riding",
    intro:
      "Gravel riding asks for bikes and kit that stay composed on pavement, dirt, and broken roads. This page gathers independent makers whose work is tagged for gravel, from framebuilders to bag makers and component shops.",
  },
  Touring: {
    slug: styleSlug("Touring"),
    path: ridingPath("Touring"),
    navLabel: "Touring",
    title: "Touring and Bikepacking Makers",
    description:
      "Independent makers of touring bicycles, racks, bags, and gear for loaded travel.",
    h1: "Makers for touring and loaded travel",
    intro:
      "Touring and bikepacking reward durable bikes, stable racks, and bags that stay put for days at a time. These independent makers build for loaded miles, with profiles that point to location, featured gear, and the maker's own website.",
  },
  "Urban Errands": {
    slug: styleSlug("Urban Errands"),
    path: ridingPath("Urban Errands"),
    navLabel: "Urban Errands",
    title: "Urban Errand Riding Makers",
    description:
      "Independent makers of city bikes, bags, racks, and kit for everyday urban errands.",
    h1: "Makers for urban errands",
    intro:
      "City errands need bikes and cargo kit that work in traffic, at the shop, and on the ride home. This page lists independent makers tagged for urban riding, including utility bikes, baskets, racks, and everyday accessories.",
  },
};

export function categoryLandingFromSlug(
  slug: string | undefined,
): (TaxonomyLanding & { category: Category }) | undefined {
  if (!slug) return undefined;
  const category = CATEGORIES.find((entry) => categorySlug(entry) === slug);
  if (!category) return undefined;
  return { category, ...CATEGORY_LANDINGS[category] };
}

export function ridingLandingFromSlug(
  slug: string | undefined,
): (TaxonomyLanding & { style: RidingStyle }) | undefined {
  if (!slug) return undefined;
  const style = RIDING_STYLES.find((entry) => styleSlug(entry) === slug);
  if (!style) return undefined;
  return { style, ...RIDING_LANDINGS[style] };
}

export const CATEGORY_LANDING_LIST = CATEGORIES.map(
  (category) => CATEGORY_LANDINGS[category],
);

export const RIDING_LANDING_LIST = RIDING_STYLES.map(
  (style) => RIDING_LANDINGS[style],
);
