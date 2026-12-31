"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, LogOut, Search, X } from "lucide-react";
import { Wordmark } from "@/components/brand/Logo";
import { signOut } from "@/lib/storage";
import type { User } from "@/lib/types";

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  onSearch: () => void;
  user: User | null;
  loading: boolean;
}

export function MenuOverlay({ open, onClose, onSearch, user, loading }: MenuOverlayProps) {
  const reduce = useReducedMotion();
  const router = useRouter();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  const links = [
    { href: "/directory", label: "Directory", note: "24 reviewed suppliers" },
    { href: "/#occasions", label: "Occasions", note: "Six ways to gather" },
    { href: "/#process", label: "How it works", note: "Brief to booked" },
    { href: "/#story", label: "Story", note: "Anatomy of an event" },
    ...(user?.role === "provider" ? [{ href: "/dashboard", label: "Dashboard", note: "Your listing" }] : []),
    ...(user?.role === "admin" ? [{ href: "/admin", label: "Review queue", note: "Pending profiles" }] : []),
  ];

  const workspace =
    user?.role === "provider"
      ? { href: "/dashboard", label: "Open dashboard" }
      : user?.role === "admin"
        ? { href: "/admin", label: "Open review queue" }
        : null;

  function handleSignOut() {
    onClose();
    signOut();
    router.push("/");
  }

  return (
    <motion.div
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="menu-surface fixed inset-0 z-[80] flex flex-col overflow-y-auto"
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0.01 : 0.32, ease: EASE }}
    >
      <div className="wrap flex h-20 shrink-0 items-center justify-between sm:h-24">
        <Link href="/" onClick={onClose} aria-label="EventBase — home" className="inline-flex">
          <Wordmark />
        </Link>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ink/15 bg-surface/60 text-ink transition-[background-color,color,transform] duration-200 hover:bg-ink hover:text-signal-ink active:scale-95"
        >
          <X className="h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>

      <div className="wrap grid flex-1 gap-10 pb-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:pb-14">
        <nav aria-label="Site" className="flex flex-col justify-center">
          <p className="eyebrow mb-6">Menu</p>
          <ul className="flex flex-col">
            {links.map((l, i) => (
              <motion.li
                key={l.href}
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06 + i * 0.05, ease: EASE }}
                className="border-b border-ink/10 first:border-t"
              >
                <Link
                  href={l.href}
                  onClick={onClose}
                  className="group flex items-baseline justify-between gap-4 py-3.5 sm:py-4"
                >
                  <span className="flex items-baseline gap-4 sm:gap-6">
                    <span className="tabular w-6 shrink-0 font-mono text-[10.5px] text-ink-mute">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-[clamp(2.1rem,4.6vw,4rem)] font-medium leading-[0.95] tracking-[-0.015em] text-ink transition-[transform,color] duration-300 ease-stage group-hover:translate-x-2 group-hover:text-signal-deep">
                      {l.label}
                    </span>
                  </span>
                  <span className="hidden items-center gap-3 sm:flex">
                    <span className="text-[12px] text-ink-mute opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      {l.note}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-ink-mute transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </motion.li>
            ))}
          </ul>

          <motion.div
            className="mt-8 flex flex-wrap items-center gap-2.5"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3, ease: EASE }}
          >
            {loading ? (
              <span className="h-11 w-44 rounded-full bg-ink/[0.05]" aria-hidden="true" />
            ) : user ? (
              <>
                {workspace && (
                  <Link href={workspace.href} onClick={onClose} className="pill-primary h-11 px-5 text-[13px] font-semibold">
                    {workspace.label}
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="pill-outline h-11 cursor-pointer px-5 text-[13px] font-medium"
                >
                  <LogOut className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/signup" onClick={onClose} className="pill-primary h-11 px-5 text-[13px] font-semibold">
                  Sign up
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
                </Link>
                <Link href="/login" onClick={onClose} className="pill-outline h-11 px-5 text-[13px] font-medium">
                  Log in
                </Link>
              </>
            )}
            <button
              type="button"
              onClick={onSearch}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium text-ink-dim transition-colors hover:bg-ink/[0.05] hover:text-ink"
            >
              <Search className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
              Search
              <kbd className="ml-0.5 font-mono text-[10px] text-ink-mute">⌘K</kbd>
            </button>
          </motion.div>

          {!loading && (
            <motion.p
              className="mt-4 text-[12.5px] text-ink-mute"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.38 }}
            >
              {user ? (
                <>Signed in as {user.name}</>
              ) : (
                <>
                  Run an event business?{" "}
                  <Link
                    href="/signup?role=supplier"
                    onClick={onClose}
                    className="link-underline font-medium text-ink transition-colors hover:text-signal-deep"
                  >
                    List your business
                  </Link>
                </>
              )}
            </motion.p>
          )}
        </nav>

        <motion.div
          className="relative hidden min-h-[420px] overflow-hidden rounded-[28px] lg:block"
          initial={reduce ? false : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
        >
          <Image
            src="/images/hero-main.jpg"
            alt="A candlelit gala dinner beneath festoon lights"
            fill
            sizes="40vw"
            className="object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute inset-x-0 bottom-0 p-7">
            <p className="eyebrow text-bronze-soft">The EventBase standard</p>
            <p className="mt-3 max-w-[20ch] font-display text-[clamp(1.8rem,2.7vw,2.4rem)] font-medium leading-[1.02] tracking-[-0.015em] text-signal-ink">
              Considered suppliers for unforgettable rooms.
            </p>
            <p className="mt-3 text-[12.5px] leading-relaxed text-signal-ink/70">
              Every listing is read by our review team before it joins the directory.
            </p>
          </div>
        </motion.div>
      </div>

      <div className="wrap flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-ink/10 py-5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
        <p>Reviewed by the EventBase team</p>
        <p>24 suppliers / 6 disciplines / 20 regions</p>
      </div>
    </motion.div>
  );
}
