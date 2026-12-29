import Link from "next/link";

export function PrivacyLink({ className }: { className?: string }) {
  return (
    <Link
      href="/privacy"
      className={
        className ??
        "text-ink-muted underline decoration-[var(--hairline-strong)] underline-offset-2 hover:text-ink"
      }
    >
      Privacy
    </Link>
  );
}
