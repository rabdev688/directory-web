"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { getSavedVendorIds, logout } from "@/lib/storage";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Suppliers", href: "/directory" },
  { label: "Venues", href: "/directory?category=Venue" },
  { label: "Near you", href: "/directory#regions" },
  { label: "Offers", href: "/directory" },
  { label: "Planner", href: "/planner" },
  { label: "Ideas", href: "/#ideas" },
];

function isNavActive(pathname: string, href: string, category: string | null) {
  if (href.includes("#")) return false;
  if (href === "/directory?category=Venue") {
    return pathname === "/directory" && category === "Venue";
  }
  if (href === "/directory") {
    return pathname === "/directory" && category !== "Venue";
  }
  const base = href.replace(/[?#].*$/, "");
  if (base === "/") return pathname === "/";
  return pathname === base;
}

function ActiveCategoryWatcher({ onChange }: { onChange: (category: string | null) => void }) {
  const searchParams = useSearchParams();
  const category = searchParams.get("category");
  useEffect(() => {
    onChange(category);
  }, [category, onChange]);
  return null;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useCurrentUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const [savedCount, setSavedCount] = useState(0);
  const [category, setCategory] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => setSavedCount(getSavedVendorIds().length);
    refresh();
    window.addEventListener("wedconnect:saved-vendors-changed", refresh);
    return () => window.removeEventListener("wedconnect:saved-vendors-changed", refresh);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const isLoggedIn = Boolean(user && (user.role === "provider" || user.role === "admin"));
  const accountHref = user?.role === "admin" ? "/admin" : "/dashboard";

  function handleLogout() {
    logout();
    router.push("/");
  }

  const heartLabel = savedCount > 0 ? `Saved vendors (${savedCount})` : "Saved vendors";

  return (
    <>
      <Suspense fallback={null}>
        <ActiveCategoryWatcher onChange={setCategory} />
      </Suspense>

      <header className="sticky top-8 z-40 h-20 border-b border-divider bg-bg-base">
        <div className="mx-auto flex h-full max-w-[1232px] items-center justify-between px-6">
          <Link href="/" className="flex items-center">
            <Image
              src="/logo.png"
              alt="WedConnect"
              width={1715}
              height={362}
              priority
              className="h-auto max-h-[45px] w-[186px]"
            />
          </Link>

          <nav className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className={cn(
                  "text-[15px] font-medium text-ink-primary transition-colors hover:text-champagne-accent",
                  isNavActive(pathname, link.href, category) && "text-champagne-accent",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-6 lg:flex">
            <Link href="/planner" aria-label={heartLabel} className="relative text-ink-primary hover:text-champagne-accent">
              <Heart className="h-[22px] w-[22px]" />
              {savedCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-champagne-accent text-[9px] font-semibold text-white">
                  {savedCount}
                </span>
              )}
            </Link>
            {isLoggedIn ? (
              <div className="flex items-center gap-3">
                <Link
                  href={accountHref}
                  className={cn(
                    "text-[15px] font-medium text-ink-primary hover:text-champagne-accent",
                    pathname === accountHref && "text-champagne-accent",
                  )}
                >
                  {user?.name}
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-[15px] font-medium text-ink-secondary hover:text-champagne-accent"
                >
                  Log out
                </button>
              </div>
            ) : (
              <Link href="/login" className="text-[15px] font-medium text-ink-primary hover:text-champagne-accent">
                Log in
              </Link>
            )}
            <Link href="/onboarding/1">
              <Button variant="dark" className="h-[38px] rounded-full px-[17px] text-sm font-semibold">
                List your business
              </Button>
            </Link>
          </div>

          <div className="flex items-center gap-4 lg:hidden">
            <Link href="/planner" aria-label={heartLabel} className="relative text-ink-primary">
              <Heart className="h-[22px] w-[22px]" />
              {savedCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-champagne-accent text-[9px] font-semibold text-white">
                  {savedCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center text-ink-primary"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] flex h-dvh w-dvw flex-col bg-bg-base px-6 py-6 lg:hidden"
          >
            <div className="flex items-center justify-between">
              <Image src="/logo.png" alt="WedConnect" width={1715} height={362} className="h-auto max-h-[38px] w-[160px]" />
              <button
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center text-ink-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-10 flex flex-col gap-1">
              {[
                ...NAV_LINKS,
                ...(isLoggedIn
                  ? [{ label: user?.name ?? "Account", href: accountHref }]
                  : [{ label: "Log in", href: "/login" }]),
              ].map((link, i) => (
                <motion.div
                  key={link.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: "easeOut", delay: 0.05 + i * 0.07 }}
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
              {isLoggedIn && (
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    handleLogout();
                  }}
                  className="font-display block py-3 text-left text-3xl font-medium text-ink-secondary"
                >
                  Log out
                </button>
              )}
            </nav>
            <Link href="/onboarding/1" onClick={() => setMenuOpen(false)} className="mt-6">
              <Button variant="dark" className="w-full">
                List your business
              </Button>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
