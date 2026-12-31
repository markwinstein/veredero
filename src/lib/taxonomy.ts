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
      "Independent framebuilders and bicycle makers building steel, titanium, and custom bikes.",
    h1: "Independent bicycles and framebuilders",
    intro:
      "Independent framebuilders and bicycle makers building steel, titanium, and custom bikes.",
  },
  Components: {
    slug: categorySlug("Components"),
    path: categoryPath("Components"),
    navLabel: "Components",
    title: "Independent Bicycle Components",
    description:
      "Independent shops building cranks, hubs, handlebars, brakes, and drivetrain parts.",
    h1: "Independent bicycle components",
    intro:
      "Independent shops building cranks, hubs, handlebars, brakes, and drivetrain parts.",
  },
  "Bags & Racks": {
    slug: categorySlug("Bags & Racks"),
    path: categoryPath("Bags & Racks"),
    navLabel: "Bags & Racks",
    title: "Independent Bike Bags and Racks",
    description:
      "Independent makers sewing bikepacking bags and panniers, and building front and rear racks.",
    h1: "Independent bike bags and racks",
    intro:
      "Independent makers sewing bikepacking bags and panniers, and building front and rear racks.",
  },
  "Apparel & Footwear": {
    slug: categorySlug("Apparel & Footwear"),
    path: categoryPath("Apparel & Footwear"),
    navLabel: "Apparel & Footwear",
    title: "Independent Cycling Apparel and Footwear",
    description:
      "Independent makers designing riding clothes, merino layers, and cycling shoes.",
    h1: "Independent cycling apparel and footwear",
    intro:
      "Independent makers designing riding clothes, merino layers, and cycling shoes.",
  },
  "Accessories & Tools": {
    slug: categorySlug("Accessories & Tools"),
    path: categoryPath("Accessories & Tools"),
    navLabel: "Accessories & Tools",
    title: "Independent Bike Accessories and Tools",
    description:
      "Independent makers building lights, cages, repair tools, and everyday riding accessories.",
    h1: "Independent bike accessories and tools",
    intro:
      "Independent makers building lights, cages, repair tools, and everyday riding accessories.",
  },
};

export const RIDING_LANDINGS: Record<RidingStyle, TaxonomyLanding> = {
  Gravel: {
    slug: styleSlug("Gravel"),
    path: ridingPath("Gravel"),
    navLabel: "Gravel",
    title: "Gravel Riding Makers",
    description:
      "Independent framebuilders, bag makers, and component shops building for gravel roads and dirt.",
    h1: "Makers for gravel riding",
    intro:
      "Independent framebuilders, bag makers, and component shops building for gravel roads and dirt.",
  },
  Touring: {
    slug: styleSlug("Touring"),
    path: ridingPath("Touring"),
    navLabel: "Touring",
    title: "Touring and Bikepacking Makers",
    description:
      "Independent makers building bikes, racks, bags, and gear for long-distance bicycle touring.",
    h1: "Makers for touring and loaded travel",
    intro:
      "Independent makers building bikes, racks, bags, and gear for long-distance bicycle touring.",
  },
  "Urban Errands": {
    slug: styleSlug("Urban Errands"),
    path: ridingPath("Urban Errands"),
    navLabel: "Urban Errands",
    title: "Urban Errand Riding Makers",
    description:
      "Independent makers building practical bikes, baskets, racks, and gear for errands around town.",
    h1: "Makers for urban errands",
    intro:
      "Independent makers building practical bikes, baskets, racks, and gear for errands around town.",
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
