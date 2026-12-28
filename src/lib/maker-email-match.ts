import { makers } from "@/lib/makers";

const CONSUMER_MAIL_DOMAINS = new Set([
  "gmail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "icloud.com",
  "me.com",
  "proton.me",
  "protonmail.com",
  "fastmail.com",
  "aol.com",
  "live.com",
  "msn.com",
]);

function hostnameFromWebsite(website: string): string | null {
  try {
    return new URL(website).hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return null;
  }
}

const makersByHostname = new Map<string, string>();

for (const maker of makers) {
  const hostname = hostnameFromWebsite(maker.website);
  if (hostname && !makersByHostname.has(hostname)) {
    makersByHostname.set(hostname, maker.name);
  }
}

export function matchMakerNameByEmail(email: string): string | null {
  const domain = email.split("@")[1]?.trim().toLowerCase() ?? "";
  if (!domain || CONSUMER_MAIL_DOMAINS.has(domain)) return null;
  return makersByHostname.get(domain) ?? null;
}
