"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-champagne-accent/15 bg-bg-base/90 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-[1400px] items-center justify-between px-6">
        <Link href="/" className="font-display text-2xl font-medium tracking-wide text-ink-primary">
          WedConnect
        </Link>
        <nav className="hidden items-center gap-8 sm:flex">
          <Link href="/directory" className="text-sm text-ink-secondary hover:text-champagne-accent">
            Find Vendors
          </Link>
          <Link href="/dashboard" className="text-sm text-ink-secondary hover:text-champagne-accent">
            My Dashboard
          </Link>
          <Link href="/admin" className="text-sm text-ink-secondary hover:text-champagne-accent">
            Review Team
          </Link>
        </nav>
        <Link href="/directory">
          <Button size="sm">Start Planning</Button>
        </Link>
      </div>
    </header>
  );
}
