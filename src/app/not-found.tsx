import Link from "next/link";

export default function NotFound() {
  return (
    <div className="site-shell py-16">
      <p className="eyebrow">Not in the catalog</p>
      <h1 className="mono mt-3 text-[1.8rem] font-medium text-ink">
        This page is not listed.
      </h1>
      <p className="mt-3 max-w-xl text-ink-muted">
        The maker or route you asked for is not in the Veredero directory.
      </p>
      <p className="mt-6">
        <Link href="/" className="mono text-[0.78rem] text-accent no-underline">
          ← Return to the directory
        </Link>
      </p>
    </div>
  );
}
