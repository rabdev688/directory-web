"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dumbbell, LayoutDashboard, ShieldCheck } from "lucide-react";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const { user } = useCurrentUser();

  const links = [
    { href: "/directory", label: "Find a Trainer" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-bg-base/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold">
          <span className="rounded-[6px] bg-neon-lime p-1.5 text-bg-base">
            <Dumbbell className="h-4 w-4" />
          </span>
          FitConnect
        </Link>

        <nav className="hidden items-center gap-6 sm:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-semibold uppercase tracking-wide transition-colors",
                pathname === link.href ? "text-neon-lime" : "text-text-muted hover:text-text-primary"
              )}
            >
              {link.label}
            </Link>
          ))}
          {user?.role === "provider" && (
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-text-muted hover:text-text-primary"
            >
              <LayoutDashboard className="h-4 w-4" /> Dashboard
            </Link>
          )}
          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-text-muted hover:text-text-primary"
            >
              <ShieldCheck className="h-4 w-4" /> Admin
            </Link>
          )}
        </nav>

        <Link
          href="/directory"
          className="rounded-[4px] bg-neon-lime px-4 py-2 text-xs font-display font-bold uppercase tracking-wide text-bg-base hover:brightness-110"
        >
          Find Yours
        </Link>
      </div>
    </header>
  );
}
