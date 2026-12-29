"use client";

import Script from "next/script";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { Theme } from "@/lib/theme";

const TURNSTILE_SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileWidgetId = string;

type TurnstileRenderOptions = {
  sitekey: string;
  action: string;
  theme: Theme;
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
};

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: TurnstileRenderOptions,
  ) => TurnstileWidgetId;
  reset: (widgetId?: TurnstileWidgetId) => void;
  remove: (widgetId?: TurnstileWidgetId) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export type TurnstileWidgetHandle = {
  reset: () => void;
};

type TurnstileWidgetProps = {
  onTokenChange: (token: string) => void;
  action?: string;
};

function subscribeTheme(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function getThemeSnapshot(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

function getServerThemeSnapshot(): Theme {
  return "light";
}

export const TurnstileWidget = forwardRef<
  TurnstileWidgetHandle,
  TurnstileWidgetProps
>(function TurnstileWidget({ onTokenChange, action = "contact" }, ref) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<TurnstileWidgetId | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);
  const [scriptReady, setScriptReady] = useState(false);
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );
  const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

  onTokenChangeRef.current = onTokenChange;

  const clearToken = useCallback(() => {
    onTokenChangeRef.current("");
  }, []);

  const removeWidget = useCallback(() => {
    if (widgetIdRef.current === null) return;
    try {
      window.turnstile?.remove(widgetIdRef.current);
    } catch {
      // Widget may already be gone after a script reload.
    }
    widgetIdRef.current = null;
    if (containerRef.current) {
      containerRef.current.replaceChildren();
    }
  }, []);

  const renderWidget = useCallback(() => {
    const container = containerRef.current;
    if (!container || !sitekey || !window.turnstile) return;

    removeWidget();
    clearToken();

    widgetIdRef.current = window.turnstile.render(container, {
      sitekey,
      action,
      theme,
      callback: (token) => {
        onTokenChangeRef.current(token);
      },
      "expired-callback": () => {
        clearToken();
      },
      "error-callback": () => {
        clearToken();
      },
    });
  }, [action, clearToken, removeWidget, sitekey, theme]);

  useImperativeHandle(
    ref,
    () => ({
      reset: () => {
        clearToken();
        if (widgetIdRef.current === null) return;
        try {
          window.turnstile?.reset(widgetIdRef.current);
        } catch {
          renderWidget();
        }
      },
    }),
    [clearToken, renderWidget],
  );

  useEffect(() => {
    if (!scriptReady) return;
    renderWidget();
    return () => {
      removeWidget();
    };
  }, [removeWidget, renderWidget, scriptReady]);

  return (
    <>
      <Script
        src={TURNSTILE_SCRIPT_SRC}
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
      />
      <div ref={containerRef} className="flex justify-start" />
    </>
  );
});
