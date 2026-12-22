"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const { user } = useCurrentUser();

  return (
    <header className="border-b border-line-hairline bg-bg-base">
      <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-6 sm:px-10">
        <Link href="/" className="font-display text-2xl tracking-tight">
          DesignBase
        </Link>

        <nav className="hidden items-center gap-8 sm:flex">
          <Link
            href="/directory"
            className={cn(
              "text-sm underline-grow",
              pathname === "/directory" ? "text-ink-primary" : "text-ink-secondary"
            )}
          >
            Browse the Work
          </Link>
          {user?.role === "provider" && (
            <Link href="/dashboard" className="text-sm underline-grow text-ink-secondary">
              Dashboard
            </Link>
          )}
          {user?.role === "admin" && (
            <Link href="/admin" className="text-sm underline-grow text-ink-secondary">
              Review Queue
            </Link>
          )}
        </nav>

        <Link href="/directory" className="eyebrow underline-grow">
          Browse
        </Link>
      </div>
    </header>
  );
}
