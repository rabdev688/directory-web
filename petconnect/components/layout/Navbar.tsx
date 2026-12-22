"use client";

import Link from "next/link";
import { PawPrint } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-bg-base/90 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-[1320px] items-center justify-between px-6">
        <Link href="/" className="font-display flex items-center gap-2 text-xl font-semibold text-ink-primary">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-coral-primary text-white">
            <PawPrint className="h-4.5 w-4.5" />
          </span>
          PetConnect
        </Link>
        <nav className="hidden items-center gap-6 sm:flex">
          <Link href="/directory" className="text-sm font-semibold text-ink-secondary hover:text-ink-primary">
            Find Care
          </Link>
          <Link href="/dashboard" className="text-sm font-semibold text-ink-secondary hover:text-ink-primary">
            My Dashboard
          </Link>
          <Link href="/admin" className="text-sm font-semibold text-ink-secondary hover:text-ink-primary">
            Care Team
          </Link>
        </nav>
        <Link href="/directory">
          <Button size="sm">Find Care</Button>
        </Link>
      </div>
    </header>
  );
}
