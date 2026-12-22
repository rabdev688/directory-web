"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const isLanding = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!isLanding) return;
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isLanding]);

  const transparent = isLanding && !scrolled;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-all duration-500 ease-out",
        transparent ? "border-b border-transparent bg-transparent" : "border-b border-champagne-accent/15 bg-bg-base/90 backdrop-blur"
      )}
    >
      <div className="mx-auto flex h-20 max-w-[1400px] items-center justify-between px-6">
        <Link
          href="/"
          className={cn(
            "font-display text-2xl font-medium tracking-wide transition-colors duration-500",
            transparent ? "text-white" : "text-ink-primary"
          )}
        >
          WedConnect
        </Link>
        <nav className="hidden items-center gap-8 sm:flex">
          <Link
            href="/directory"
            className={cn(
              "relative text-sm transition-colors after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-champagne-accent after:transition-all after:duration-300 hover:after:w-full",
              transparent ? "text-white/85 hover:text-white" : "text-ink-secondary hover:text-champagne-accent"
            )}
          >
            Find Vendors
          </Link>
          <Link
            href="/dashboard"
            className={cn(
              "relative text-sm transition-colors after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-champagne-accent after:transition-all after:duration-300 hover:after:w-full",
              transparent ? "text-white/85 hover:text-white" : "text-ink-secondary hover:text-champagne-accent"
            )}
          >
            My Dashboard
          </Link>
          <Link
            href="/admin"
            className={cn(
              "relative text-sm transition-colors after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-champagne-accent after:transition-all after:duration-300 hover:after:w-full",
              transparent ? "text-white/85 hover:text-white" : "text-ink-secondary hover:text-champagne-accent"
            )}
          >
            Review Team
          </Link>
        </nav>
        <Link href="/directory">
          <Button size="sm" variant={transparent ? "secondary" : "primary"} className={transparent ? "border-white/70 text-white hover:border-white hover:bg-white/15 hover:text-white" : ""}>
            Start Planning
          </Button>
        </Link>
      </div>
    </header>
  );
}
