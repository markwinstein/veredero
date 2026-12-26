export const CONTACT_TOPICS = [
  { value: "general", label: "General inquiry" },
  { value: "maker", label: "Claim, edit, or remove a maker listing" },
  { value: "suggest", label: "Suggest an independent maker" },
  { value: "sponsor", label: "Sponsorship" },
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number]["value"];

export const CONTACT_LIMITS = {
  name: 120,
  email: 254,
  message: 5000,
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isContactTopic(value: unknown): value is ContactTopic {
  return CONTACT_TOPICS.some((topic) => topic.value === value);
}

export function contactTopicLabel(topic: ContactTopic): string {
  return (
    CONTACT_TOPICS.find((item) => item.value === topic)?.label ?? topic
  );
}

export function parseContactTopic(
  value: string | null | undefined,
): ContactTopic {
  return isContactTopic(value) ? value : "general";
}

export function isValidContactEmail(value: string): boolean {
  return (
    value.length > 0 &&
    value.length <= CONTACT_LIMITS.email &&
    !/[\r\n]/.test(value) &&
    EMAIL_PATTERN.test(value)
  );
}
