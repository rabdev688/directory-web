"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, LayoutDashboard, LogOut, Menu, ShieldCheck, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { signOut } from "@/lib/storage";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Logo } from "@/components/layout/Logo";
import { SignInModal } from "@/components/features/SignInModal";

interface DropdownItem {
  href: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_LINKS = [
  { href: "/directory", label: "Discover" },
  { href: "/#stories", label: "Stories" },
];

const PLATFORM_MENU: DropdownItem[] = [
  { href: "/#features", label: "Vet with data", description: "Audience, engagement and rate intelligence", icon: Sparkles },
  { href: "/#how-it-works", label: "How it works", description: "From shortlist to signed partnership", icon: LayoutDashboard },
  { href: "/#featured", label: "Featured creators", description: "Hand-picked profiles across every niche", icon: ShieldCheck },
];

const CREATORS_MENU: DropdownItem[] = [
  { href: "/onboarding/1", label: "Build your media kit", description: "Publish a profile brands can find", icon: Sparkles },
  { href: "/dashboard", label: "Creator dashboard", description: "Track views and partnership requests", icon: LayoutDashboard },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<"platform" | "creators" | "account" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const { user, loading } = useCurrentUser();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function onSignIn() {
      setSignInOpen(true);
    }
    window.addEventListener("creatorbase:signin", onSignIn);
    return () => window.removeEventListener("creatorbase:signin", onSignIn);
  }, []);

  // Close menus when the route changes (adjust state during render, not in an effect).
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpenMenu(null);
    setMobileOpen(false);
  }

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const signedIn = !!user && user.role !== "visitor";

  function handleSignOut() {
    signOut();
    setOpenMenu(null);
  }

  const dropdown = (key: "platform" | "creators", items: DropdownItem[]) => (
    <div className="relative">
      <button
        onClick={() => setOpenMenu(openMenu === key ? null : key)}
        aria-expanded={openMenu === key}
        className={cn(
          "flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          openMenu === key ? "text-ink-primary" : "text-ink-secondary hover:text-ink-primary"
        )}
      >
        {key === "platform" ? "Platform" : "For creators"}
        <ChevronDown
          className={cn("h-3.5 w-3.5 transition-transform duration-200", openMenu === key && "rotate-180")}
        />
      </button>
      <AnimatePresence>
        {openMenu === key && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-0 top-full z-50 mt-2 w-[320px] rounded-2xl border border-border-subtle bg-bg-surface p-2 shadow-[0_28px_60px_-30px_rgba(0,0,0,0.45)]"
          >
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpenMenu(null)}
                className="group flex items-start gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-bg-base"
              >
                <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-bg-surface text-ink-secondary transition-colors group-hover:border-ink-primary/20 group-hover:text-ink-primary">
                  <item.icon className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink-primary">{item.label}</span>
                  <span className="block text-xs leading-snug text-ink-secondary">{item.description}</span>
                </span>
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <>
      <header
        ref={navRef}
        className={cn(
          "sticky top-0 z-50 transition-all duration-300",
          scrolled
            ? "border-b border-border-subtle bg-bg-surface/85 shadow-[0_1px_20px_-14px_rgba(0,0,0,0.5)] backdrop-blur-xl"
            : "border-b border-transparent bg-bg-surface/0"
        )}
      >
        <div className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between gap-6 px-6">
          <div className="flex items-center gap-1">
            <Logo />
            <nav className="ml-6 hidden items-center lg:flex">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    pathname === link.href ? "text-ink-primary" : "text-ink-secondary hover:text-ink-primary"
                  )}
                >
                  {link.label}
                </Link>
              ))}
              {dropdown("platform", PLATFORM_MENU)}
              {dropdown("creators", CREATORS_MENU)}
            </nav>
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            {!loading && !signedIn && (
              <Button variant="ghost" size="sm" onClick={() => setSignInOpen(true)}>
                Log in
              </Button>
            )}
            {!loading && signedIn && user && (
              <div className="relative">
                <button
                  onClick={() => setOpenMenu(openMenu === "account" ? null : "account")}
                  className="flex items-center gap-2 rounded-full border border-border-subtle bg-bg-surface py-1 pl-1 pr-3 transition-all hover:border-ink-primary/25 hover:shadow-sm"
                >
                  <Avatar name={user.name} size="xs" />
                  <span className="max-w-[140px] truncate text-sm font-medium">{user.name}</span>
                  <ChevronDown
                    className={cn("h-3.5 w-3.5 text-ink-secondary transition-transform", openMenu === "account" && "rotate-180")}
                  />
                </button>
                <AnimatePresence>
                  {openMenu === "account" && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-border-subtle bg-bg-surface p-2 shadow-[0_28px_60px_-30px_rgba(0,0,0,0.45)]"
                    >
                      <div className="border-b border-border-subtle px-3 pb-3 pt-2">
                        <p className="truncate text-sm font-semibold">{user.name}</p>
                        <p className="truncate text-xs text-ink-secondary">{user.email}</p>
                      </div>
                      {user.role === "provider" && (
                        <Link
                          href="/dashboard"
                          className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-bg-base"
                        >
                          <LayoutDashboard className="h-4 w-4 text-ink-secondary" /> Creator dashboard
                        </Link>
                      )}
                      {user.role === "admin" && (
                        <Link
                          href="/admin"
                          className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-bg-base"
                        >
                          <ShieldCheck className="h-4 w-4 text-ink-secondary" /> Review queue
                        </Link>
                      )}
                      {user.role === "provider" && (
                        <Link
                          href="/onboarding/1"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-bg-base"
                        >
                          <Sparkles className="h-4 w-4 text-ink-secondary" /> Edit media kit
                        </Link>
                      )}
                      <Link
                        href="/directory"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-bg-base"
                      >
                        <Sparkles className="h-4 w-4 text-ink-secondary" /> Discover creators
                      </Link>
                      <button
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-danger transition-colors hover:bg-[#fde8e8]"
                      >
                        <LogOut className="h-4 w-4" /> Sign out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
            <ButtonLink href="/directory" size="sm">
              Browse creators
            </ButtonLink>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <ButtonLink href="/directory" size="sm" className="sm:hidden">
              Browse
            </ButtonLink>
            <button
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-bg-surface transition-colors hover:bg-bg-base"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-border-subtle bg-bg-surface lg:hidden"
            >
              <div className="space-y-1 px-6 py-4">
                {[...NAV_LINKS, ...PLATFORM_MENU, ...CREATORS_MENU].map((link) => (
                  <Link
                    key={`${link.href}-${link.label}`}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-xl px-3 py-3 text-[15px] font-medium text-ink-primary transition-colors hover:bg-bg-base"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="flex flex-col gap-2 pt-3">
                  {!signedIn && (
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setMobileOpen(false);
                        setSignInOpen(true);
                      }}
                    >
                      Log in
                    </Button>
                  )}
                  {signedIn && user && (
                    <div className="flex items-center justify-between rounded-xl border border-border-subtle px-3 py-2.5">
                      <span className="flex items-center gap-2.5">
                        <Avatar name={user.name} size="sm" />
                        <span className="text-sm font-medium">{user.name}</span>
                      </span>
                      <button onClick={handleSignOut} className="text-xs font-semibold text-danger">
                        Sign out
                      </button>
                    </div>
                  )}
                  <ButtonLink href="/directory" className="w-full" onClick={() => setMobileOpen(false)}>
                    Browse creators
                  </ButtonLink>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} />
    </>
  );
}
