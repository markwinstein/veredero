"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { NewsletterSignupModal } from "@/components/NewsletterSignupModal";
import {
  isMakerListingPath,
  isNewsletterPromptDismissed,
  isNewsletterSubscribed,
  markNewsletterPromptDismissed,
  NEWSLETTER_SUBSCRIBED_EVENT,
  readListingClickCount,
  writeListingClickCount,
} from "@/lib/newsletter";

type ListingClick = {
  navigatesAway: boolean;
};

function listingClickFromEvent(event: MouseEvent): ListingClick | null {
  const target = event.target;
  if (!(target instanceof Element)) return null;

  const anchor = target.closest("a");
  if (!anchor) return null;

  const modifiedClick =
    event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;

  if (anchor.dataset.listingOutbound === "true") {
    return { navigatesAway: false };
  }

  try {
    const url = new URL(anchor.href, window.location.origin);
    if (url.origin !== window.location.origin) return null;
    if (!isMakerListingPath(url.pathname)) return null;
    return {
      navigatesAway:
        !modifiedClick && url.pathname !== window.location.pathname,
    };
  } catch {
    return null;
  }
}

export function NewsletterPrompt() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [awaitingPathname, setAwaitingPathname] = useState<string | null>(null);
  const submittedHere = useRef(false);

  const closeAndDismiss = useCallback(() => {
    markNewsletterPromptDismissed();
    setAwaitingPathname(null);
    setOpen(false);
  }, []);

  const openPrompt = useCallback(() => {
    if (isNewsletterSubscribed() || isNewsletterPromptDismissed()) return;
    submittedHere.current = false;
    setAwaitingPathname(null);
    setOpen(true);
  }, []);

  const handleSubscribed = useCallback(() => {
    submittedHere.current = true;
  }, []);

  if (awaitingPathname !== null && pathname !== awaitingPathname) {
    setAwaitingPathname(null);
    if (!isNewsletterSubscribed() && !isNewsletterPromptDismissed()) {
      setOpen(true);
    }
  }

  useEffect(() => {
    function onListingClick(event: MouseEvent) {
      const listingClick = listingClickFromEvent(event);
      if (!listingClick) return;

      const nextCount = readListingClickCount() + 1;
      writeListingClickCount(nextCount);

      if (nextCount < 2) return;
      if (isNewsletterSubscribed() || isNewsletterPromptDismissed()) return;

      if (listingClick.navigatesAway) {
        setAwaitingPathname(window.location.pathname);
        return;
      }

      openPrompt();
    }

    function onSubscribed() {
      if (submittedHere.current) return;
      setAwaitingPathname(null);
      setOpen(false);
    }

    document.addEventListener("click", onListingClick, true);
    window.addEventListener(NEWSLETTER_SUBSCRIBED_EVENT, onSubscribed);
    return () => {
      document.removeEventListener("click", onListingClick, true);
      window.removeEventListener(NEWSLETTER_SUBSCRIBED_EVENT, onSubscribed);
    };
  }, [openPrompt]);

  return (
    <NewsletterSignupModal
      open={open}
      onClose={closeAndDismiss}
      source="second_click_modal"
      onSubscribed={handleSubscribed}
    />
  );
}
