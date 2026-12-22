"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X, Menu } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import Image from "next/image";

const NAV_LINKS = [
  { label: "Find Vendors", href: "/directory" },
  { label: "My Dashboard", href: "/dashboard" },
  { label: "Review Team", href: "/admin" },
];

export function Navbar() {
  const pathname = usePathname();
  const isLanding = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [indicator, setIndicator] = useState({ x: 0, width: 0, opacity: 0 });
  const lastY = useRef(0);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isLanding) return;
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 48);
      if (y > 640 && y > lastY.current) setHidden(true);
      else if (y < lastY.current) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isLanding]);

  const transparent = isLanding && !scrolled;

  function handleEnter(e: React.MouseEvent<HTMLAnchorElement>) {
    const el = e.currentTarget;
    const nav = navRef.current;
    if (!nav) return;
    const navRect = nav.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    setIndicator({
      x: rect.left - navRect.left,
      width: rect.width,
      opacity: 1,
    });
  }

  function handleLeave() {
    setIndicator((s) => ({ ...s, opacity: 0 }));
  }

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 transition-all duration-500 ease-out",
          hidden ? "-translate-y-full" : "translate-y-0",
          transparent
            ? "border-b border-transparent bg-transparent"
            : "border-b border-champagne-accent/10 bg-bg-base/60 shadow-[0_1px_24px_rgba(46,37,33,0.06)] backdrop-blur-xl backdrop-saturate-150",
        )}
      >
        <div className="mx-auto flex h-20 max-w-[1400px] items-center justify-between px-6">
          <Link
            href="/"
            className={cn(
              "flex items-center rounded-full transition-all duration-500",
              transparent && "bg-white/90 px-3 py-1.5 shadow-sm backdrop-blur-sm",
            )}
          >
            <Image
              src="/logo.png"
              alt="WedConnect"
              width={152}
              height={76}
              priority
              className="h-9 w-auto sm:h-10"
            />
          </Link>
          <nav
            ref={navRef}
            className="relative hidden items-center gap-1 sm:flex"
            onMouseLeave={handleLeave}
          >
            <motion.div
              className={cn(
                "absolute top-1/2 h-9 -translate-y-1/2 rounded-full",
                transparent ? "bg-white/15" : "bg-champagne-tint",
              )}
              animate={{
                x: indicator.x,
                width: indicator.width,
                opacity: indicator.opacity,
              }}
              transition={{ type: "spring", stiffness: 350, damping: 30 }}
              style={{ left: 0 }}
            />
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onMouseEnter={handleEnter}
                className={cn(
                  "relative z-10 rounded-full px-4 py-2 text-sm transition-colors",
                  transparent
                    ? "text-white/85 hover:text-white"
                    : "text-ink-secondary hover:text-champagne-accent",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="hidden sm:block">
            <Link href="/directory">
              <Button
                size="sm"
                variant={transparent ? "secondary" : "primary"}
                className={
                  transparent
                    ? "border-white/70 text-white hover:border-white hover:bg-white/15 hover:text-white"
                    : ""
                }
              >
                Start Planning
              </Button>
            </Link>
          </div>
          <button
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full sm:hidden",
              transparent ? "text-white" : "text-ink-primary",
            )}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex h-dvh w-dvw flex-col bg-bg-base px-6 py-6 sm:hidden"
          >
            <div className="flex items-center justify-between">
              <Image src="/logo.png" alt="WedConnect" width={152} height={76} className="h-9 w-auto" />
              <button
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center text-ink-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-12 flex flex-col gap-2">
              {[
                ...NAV_LINKS,
                { label: "Start Planning", href: "/directory" },
              ].map((link, i) => (
                <motion.div
                  key={link.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    ease: "easeOut",
                    delay: 0.05 + i * 0.07,
                  }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="font-display block py-3 text-3xl font-medium text-ink-primary"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
