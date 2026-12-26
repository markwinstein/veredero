"use client";

import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY, type Theme } from "@/lib/theme";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("veredero-theme-change", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("veredero-theme-change", onStoreChange);
  };
}

function getThemeSnapshot(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

function getServerSnapshot(): Theme {
  return "light";
}

function applyTheme(next: Theme) {
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem(THEME_STORAGE_KEY, next);
  window.dispatchEvent(new Event("veredero-theme-change"));
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribe,
    getThemeSnapshot,
    getServerSnapshot,
  );

  return (
    <div className="inline-flex hairline" role="group" aria-label="Color theme">
      <button
        type="button"
        className={`mono px-2.5 py-1.5 text-[0.72rem] tracking-wide ${
          theme === "light"
            ? "bg-accent text-accent-ink"
            : "bg-paper-raised text-ink"
        }`}
        aria-pressed={theme === "light"}
        onClick={() => applyTheme("light")}
      >
        Light
      </button>
      <button
        type="button"
        className={`mono px-2.5 py-1.5 text-[0.72rem] tracking-wide ${
          theme === "dark"
            ? "bg-accent text-accent-ink"
            : "bg-paper-raised text-ink"
        }`}
        aria-pressed={theme === "dark"}
        onClick={() => applyTheme("dark")}
      >
        Dark
      </button>
    </div>
  );
}
