import Link from "next/link";
import { NewsletterForm } from "@/components/NewsletterForm";
import { ThemeToggle } from "@/components/ThemeToggle";

const NAV = [
  { href: "/", label: "Directory" },
  { href: "/makers", label: "Makers" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export function Header() {
  return (
    <header className="hairline-b">
      <div className="site-shell header-bar">
        <div className="header-left flex items-center justify-start">
          <NewsletterForm />
        </div>

        <Link href="/" className="flex flex-col items-center gap-1 no-underline">
          <span className="mono text-[1.35rem] font-medium tracking-[0.22em] text-ink">
            VEREDERO
          </span>
          <span className="stamp-dot" aria-hidden="true" />
          <span className="mono text-[0.58rem] tracking-[0.18em] text-ink-muted">
            INDEPENDENT BIKE & GEAR DIRECTORY
          </span>
        </Link>

        <div className="header-right flex flex-wrap items-center justify-end gap-4">
          <nav aria-label="Primary" className="flex items-center gap-4">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="mono text-[0.82rem] text-ink no-underline hover:text-accent"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
