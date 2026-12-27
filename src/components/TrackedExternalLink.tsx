"use client";

import { usePathname } from "next/navigation";
import posthog from "posthog-js";
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import type { Category, RidingStyle } from "@/lib/types";

export type MakerOutboundLinkType =
  | "maker_website"
  | "source_reference"
  | "featured_gear";

export type MakerOutboundClickProperties = {
  maker_id: string;
  maker_name: string;
  maker_category: Category;
  maker_riding_styles: RidingStyle[];
  destination_url: string;
  source_page: string;
  link_type: MakerOutboundLinkType;
  gear_name?: string;
  gear_url?: string;
  gear_slug?: string;
};

export function captureMakerOutboundClick(
  properties: MakerOutboundClickProperties,
) {
  if (typeof window === "undefined") {
    return;
  }
  if (!process.env.NEXT_PUBLIC_POSTHOG_KEY || !posthog.__loaded) {
    return;
  }

  posthog.capture("maker_outbound_click", properties, {
    transport: "sendBeacon",
    send_instantly: true,
  });
}

type TrackedExternalLinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href"
> & {
  href: string;
  makerId: string;
  makerName: string;
  makerCategory: Category;
  makerRidingStyles: RidingStyle[];
  linkType: MakerOutboundLinkType;
  gearName?: string;
  gearUrl?: string;
  gearSlug?: string;
  children: ReactNode;
};

export function TrackedExternalLink({
  href,
  makerId,
  makerName,
  makerCategory,
  makerRidingStyles,
  linkType,
  gearName,
  gearUrl,
  gearSlug,
  onClick,
  children,
  ...rest
}: TrackedExternalLinkProps) {
  const pathname = usePathname();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    captureMakerOutboundClick({
      maker_id: makerId,
      maker_name: makerName,
      maker_category: makerCategory,
      maker_riding_styles: makerRidingStyles,
      destination_url: href,
      source_page: pathname,
      link_type: linkType,
      ...(gearName ? { gear_name: gearName } : {}),
      ...(gearUrl ? { gear_url: gearUrl } : {}),
      ...(gearSlug ? { gear_slug: gearSlug } : {}),
    });
    onClick?.(event);
  }

  return (
    <a href={href} onClick={handleClick} {...rest} data-listing-outbound="true">
      {children}
    </a>
  );
}
