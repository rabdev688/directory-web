"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/directory", label: "Discover" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/admin", label: "Review Queue" },
];

export function Navbar() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-6">
        <Link href="/" className="font-display flex items-center gap-2 text-lg font-bold">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-bg-dark-panel text-signal-violet">
            C
          </span>
          CreatorBase
        </Link>
        <nav className="hidden items-center gap-6 sm:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium text-ink-secondary transition-colors hover:text-ink-primary",
                pathname === link.href && "text-signal-violet"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/directory"
          className="rounded-lg bg-signal-violet px-4 py-2 text-sm font-medium text-white hover:bg-signal-violet/90"
        >
          Find Creators
        </Link>
      </div>
    </header>
  );
}
