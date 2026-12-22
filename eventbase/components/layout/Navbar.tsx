"use client";

import Link from "next/link";
import { CalendarCheck2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border-default bg-bg-surface">
      <div className="mx-auto flex h-16 max-w-[1480px] items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2 text-base font-semibold text-ink-primary">
          <span className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-ink-primary text-white">
            <CalendarCheck2 className="h-4 w-4 text-accent-blue" strokeWidth={1.75} />
          </span>
          EventBase
        </Link>
        <nav className="hidden items-center gap-6 sm:flex">
          <Link href="/directory" className="text-sm font-medium text-ink-secondary hover:text-ink-primary">
            Source Suppliers
          </Link>
          <Link href="/dashboard" className="text-sm font-medium text-ink-secondary hover:text-ink-primary">
            My Dashboard
          </Link>
          <Link href="/admin" className="text-sm font-medium text-ink-secondary hover:text-ink-primary">
            Review Team
          </Link>
        </nav>
        <Link href="/directory">
          <Button size="sm">Source Suppliers</Button>
        </Link>
      </div>
    </header>
  );
}
