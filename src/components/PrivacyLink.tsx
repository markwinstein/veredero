import Link from "next/link";

export function PrivacyLink({ className }: { className?: string }) {
  return (
    <Link
      href="/privacy"
      className={
        className ??
        "text-accent underline decoration-[color-mix(in_srgb,var(--accent)_55%,transparent)] underline-offset-2 hover:text-ink"
      }
    >
      Privacy
    </Link>
  );
}
