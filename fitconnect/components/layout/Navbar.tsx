"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { AccountMenu } from "@/components/AccountMenu";

export function Navbar() {
  const pathname = usePathname();

  const links = [{ href: "/directory", label: "Find a Trainer" }];

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-bg-base/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold">
          <Image src="/logo.png" alt="FitConnect" width={32} height={32} className="rounded-[8px]" priority />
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
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/directory"
            className="hidden rounded-[10px] bg-neon-lime px-4 py-2 text-xs font-display font-semibold text-bg-base hover:brightness-110 sm:inline-flex"
          >
            Find Yours
          </Link>
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}
