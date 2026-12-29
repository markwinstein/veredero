import Link from "next/link";

export function PrivacyLink({
  className,
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href="/privacy"
      onClick={onClick}
      className={
        className ??
        "text-accent underline decoration-[color-mix(in_srgb,var(--accent)_55%,transparent)] underline-offset-2 hover:text-ink"
      }
    >
      Privacy
    </Link>
  );
}
