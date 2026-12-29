export const SUBMIT_MAKER_LIMITS = {
  name: 120,
  website: 500,
  note: 1000,
} as const;

export const SUBMIT_MAKER_TURNSTILE_ACTION = "submit-maker";

export function normalizeMakerWebsite(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > SUBMIT_MAKER_LIMITS.website) return null;

  const withProtocol = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const url = new URL(withProtocol);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname || !url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function isValidMakerName(value: string): boolean {
  return value.length > 0 && value.length <= SUBMIT_MAKER_LIMITS.name;
}

export function isValidMakerNote(value: string): boolean {
  return value.length <= SUBMIT_MAKER_LIMITS.note;
}
