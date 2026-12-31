"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Wordmark } from "@/components/brand/Logo";
import { MenuOverlay } from "@/components/layout/MenuOverlay";
import { signOut } from "@/lib/storage";
import { ROLE_LABELS } from "@/lib/types";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { cn } from "@/lib/utils";

const BASE_LINKS = [
  { href: "/directory", label: "Directory" },
  { href: "/#occasions", label: "Occasions" },
  { href: "/#process", label: "How it works" },
];

const SPRING = { type: "spring" as const, stiffness: 420, damping: 32 };

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const reduce = useReducedMotion();
  const { user, loading } = useCurrentUser();
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  const isHome = pathname === "/";

  const openSearch = useCallback(() => {
    if (pathname === "/" || pathname === "/directory") {
      window.dispatchEvent(new CustomEvent("eb:focus-search"));
    } else {
      router.push("/directory?focus=search");
    }
  }, [pathname, router]);

  // The home hero owns its own hamburger; it opens this overlay through an event.
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("eb:open-menu", onOpen);
    return () => window.removeEventListener("eb:open-menu", onOpen);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(false);
        if (pathname === "/" || pathname === "/directory") {
          window.dispatchEvent(new CustomEvent("eb:focus-search"));
        } else {
          router.push("/directory?focus=search");
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pathname, router]);

  useEffect(() => {
    if (!accountOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setAccountOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [accountOpen]);

  const links = [
    ...BASE_LINKS,
    ...(user?.role === "provider" ? [{ href: "/dashboard", label: "Dashboard" }] : []),
    ...(user?.role === "admin" ? [{ href: "/admin", label: "Review queue" }] : []),
  ];

  const workspaceLink =
    user?.role === "provider"
      ? { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }
      : user?.role === "admin"
        ? { href: "/admin", label: "Review queue", icon: ShieldCheck }
        : null;

  const isActive = (href: string) => {
    if (href.startsWith("/#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  function handleMenuSearch() {
    setOpen(false);
    window.setTimeout(openSearch, 120);
  }

  function handleSignOut() {
    setAccountOpen(false);
    signOut();
    router.push("/");
  }

  return (
    <>
      {/* On the landing page the hero carries its own wordmark, auth links and hamburger. */}
      {!isHome && (
        <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-4">
          <div className="veil pointer-events-auto relative flex h-12 max-w-[calc(100vw-1.5rem)] items-center gap-1 rounded-full p-1.5 pl-3.5 sm:gap-1.5">
            <Link href="/" aria-label="EventBase — home" className="flex shrink-0 items-center gap-2 px-0.5 py-1">
              <Wordmark className="gap-2" textClassName="text-[20px]" />
            </Link>

            <span className="mx-0.5 hidden h-4 w-px bg-ink/12 lg:block" aria-hidden="true" />

            <nav aria-label="Primary" className="relative hidden items-center gap-0.5 lg:flex">
              {links.map((l) => {
                const active = isActive(l.href);
                const lit = active || hovered === l.href;
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    onMouseEnter={() => setHovered(l.href)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(l.href)}
                    onBlur={() => setHovered(null)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex h-8 items-center rounded-full px-3 text-[13px] font-medium transition-colors duration-150",
                      active ? "text-ink" : "text-ink-dim hover:text-ink"
                    )}
                  >
                    {lit && (
                      <motion.span
                        layoutId="dock-pill"
                        className="absolute inset-0 rounded-full bg-ink/[0.06]"
                        transition={reduce ? { duration: 0 } : SPRING}
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-[1] flex items-center gap-1.5">
                      {active && <span className="h-1 w-1 rounded-full bg-bronze" aria-hidden="true" />}
                      {l.label}
                    </span>
                  </Link>
                );
              })}
            </nav>

            <span className="mx-0.5 h-4 w-px bg-ink/12" aria-hidden="true" />

            <button
              type="button"
              onClick={openSearch}
              aria-label="Search suppliers"
              className="flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-ink/10 bg-surface/70 px-2.5 text-ink-dim transition-[color,border-color,background-color,transform] duration-150 hover:border-ink/25 hover:text-ink active:scale-[0.97]"
            >
              <Search className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <kbd className="hidden font-mono text-[10.5px] tracking-[0.02em] sm:inline">⌘K</kbd>
            </button>

            {loading ? (
              <span className="h-8 w-[104px] rounded-full bg-ink/[0.04]" aria-hidden="true" />
            ) : user ? (
              <div ref={accountRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAccountOpen((o) => !o)}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                  aria-label={`Account menu — ${user.name}`}
                  className={cn(
                    "flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-ink/10 bg-surface/75 pl-1 pr-1.5 text-ink transition-[border-color,background-color] duration-150 hover:border-ink/25 sm:pr-2.5",
                    accountOpen && "border-ink/25 bg-surface"
                  )}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-[9px] font-semibold tracking-[0.04em] text-signal-ink">
                    {initialsOf(user.name)}
                  </span>
                  <span className="hidden max-w-[96px] truncate text-[12.5px] font-medium sm:inline">
                    {user.name.split(" ")[0]}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 text-ink-mute transition-transform duration-200",
                      accountOpen && "rotate-180"
                    )}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {accountOpen && (
                    <motion.div
                      role="menu"
                      aria-label="Account"
                      initial={reduce ? false : { opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: reduce ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="veil-strong absolute right-0 top-[calc(100%+12px)] w-[268px] origin-top-right rounded-[20px] p-2"
                    >
                      <div className="flex items-center gap-3 px-2.5 pb-3 pt-2">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-surface-2 text-[11px] font-semibold tracking-[0.04em] text-ink">
                          {initialsOf(user.name)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium text-ink">{user.name}</span>
                          <span className="block truncate font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-mute">
                            {ROLE_LABELS[user.role]}
                          </span>
                        </span>
                      </div>

                      <div className="border-t border-ink/10 pt-1.5">
                        {workspaceLink && (
                          <Link
                            href={workspaceLink.href}
                            role="menuitem"
                            onClick={() => setAccountOpen(false)}
                            className="flex items-center gap-2.5 rounded-[12px] px-2.5 py-2 text-[13px] text-ink-dim transition-colors hover:bg-ink/[0.045] hover:text-ink"
                          >
                            <workspaceLink.icon className="h-3.5 w-3.5 text-ink-mute" strokeWidth={1.75} aria-hidden="true" />
                            {workspaceLink.label}
                          </Link>
                        )}
                        {user.role === "provider" && (
                          <Link
                            href="/onboarding/1"
                            role="menuitem"
                            onClick={() => setAccountOpen(false)}
                            className="flex items-center gap-2.5 rounded-[12px] px-2.5 py-2 text-[13px] text-ink-dim transition-colors hover:bg-ink/[0.045] hover:text-ink"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5 text-ink-mute" strokeWidth={1.75} aria-hidden="true" />
                            Edit listing
                          </Link>
                        )}
                        <Link
                          href="/directory?saved=1"
                          role="menuitem"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 rounded-[12px] px-2.5 py-2 text-[13px] text-ink-dim transition-colors hover:bg-ink/[0.045] hover:text-ink"
                        >
                          <Heart className="h-3.5 w-3.5 text-ink-mute" strokeWidth={1.75} aria-hidden="true" />
                          Saved suppliers
                        </Link>
                      </div>

                      <div className="mt-1.5 border-t border-ink/10 pt-1.5">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleSignOut}
                          className="flex w-full cursor-pointer items-center gap-2.5 rounded-[12px] px-2.5 py-2 text-left text-[13px] text-ink-dim transition-colors hover:bg-ink/[0.045] hover:text-ink"
                        >
                          <LogOut className="h-3.5 w-3.5 text-ink-mute" strokeWidth={1.75} aria-hidden="true" />
                          Sign out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-8 items-center rounded-full px-2.5 text-[12.5px] font-medium text-ink-dim transition-colors hover:bg-ink/[0.05] hover:text-ink"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="pill-primary group h-8 px-3.5 text-[12.5px] font-semibold"
                >
                  Sign up
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-px group-hover:translate-x-px"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="site-menu"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/10 bg-surface/70 text-ink transition-[border-color,transform] duration-150 hover:border-ink/25 active:scale-[0.95] lg:hidden"
            >
              <Menu className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </header>
      )}

      <AnimatePresence>
        {open && (
          <MenuOverlay
            open={open}
            onClose={() => setOpen(false)}
            onSearch={handleMenuSearch}
            user={user}
            loading={loading}
          />
        )}
      </AnimatePresence>
    </>
  );
}
