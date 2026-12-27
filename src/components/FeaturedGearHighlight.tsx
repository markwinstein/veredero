"use client";

import { useLayoutEffect } from "react";

function applyFeaturedGearHighlight() {
  const slug = new URLSearchParams(window.location.search)
    .get("highlight")
    ?.trim()
    .toLowerCase();

  const cards = document.querySelectorAll<HTMLElement>("[data-gear-slug]");
  for (const card of cards) {
    const matches =
      Boolean(slug) &&
      (card.getAttribute("data-gear-slug") ?? "").toLowerCase() === slug;
    if (matches) {
      card.setAttribute("data-highlighted", "true");
    } else {
      card.removeAttribute("data-highlighted");
    }
  }
}

export function FeaturedGearHighlight() {
  useLayoutEffect(() => {
    applyFeaturedGearHighlight();
  }, []);

  return null;
}
