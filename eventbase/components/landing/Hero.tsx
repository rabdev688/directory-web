"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Menu, Pause, Play } from "lucide-react";
import { LogoMark, Wordmark } from "@/components/brand/Logo";
import { HeroSearch } from "./HeroSearch";
import { getPublishedProfiles } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { cn } from "@/lib/utils";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/* Hydration-safe: the server snapshot is always "false" so SSR markup matches the first client render. */
function useReducedMotionPreference() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false
  );
}

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];
const SLIDE_EASE = [0.4, 0, 0.2, 1] as [number, number, number, number];
const ZOOM_EASE = [0.25, 0.1, 0.25, 1] as [number, number, number, number];
const SLIDE_INTERVAL = 7000;
const SLIDE_FADE = 2.2;
const SLIDE_ZOOM = 9.2;
const SLIDE_SCALE_FROM = 1.03;
const SLIDE_SCALE_TO = 1.17;

const HERO_SLIDES = [
  {
    src: "/images/hero-main.jpg",
    label: "Candlelit gala dinner",
    position: "object-center",
  },
  {
    src: "/images/wren-estate-hero.jpg",
    label: "Vineyard table at dusk",
    position: "object-[center_60%]",
  },
  {
    src: "/images/craft-cask-bar-hero.jpg",
    label: "Champagne toast at a candlelit table",
    position: "object-center",
  },
];

const FALLBACK_FEATURE = {
  name: "The Wren Estate",
  tagline: "Private 20-acre estate with a weather-contingency ballroom.",
  category: "Venue",
  region: "Sonoma, CA",
  slug: "the-wren-estate-p03",
  image: "/images/wren-estate-hero.jpg",
};

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function Hero() {
  const reduce = useReducedMotionPreference();
  const { user, loading } = useCurrentUser();
  const [featured, setFeatured] = useState(FALLBACK_FEATURE);
  const [slideIndex, setSlideIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const [visits, setVisits] = useState<number[]>(() => HERO_SLIDES.map(() => 0));
  const [paused, setPaused] = useState(false);

  function advanceTo(next: number) {
    if (next === slideIndex) return;
    setPreviousIndex(slideIndex);
    setSlideIndex(next);
    setVisits((current) => current.map((count, i) => (i === next ? count + 1 : count)));
  }

  useEffect(() => {
    if (reduce || paused) return;
    const timer = window.setTimeout(() => {
      const next = (slideIndex + 1) % HERO_SLIDES.length;
      setPreviousIndex(slideIndex);
      setSlideIndex(next);
      setVisits((current) => current.map((count, i) => (i === next ? count + 1 : count)));
    }, SLIDE_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [slideIndex, paused, reduce]);

  useEffect(() => {
    let cancelled = false;
    getPublishedProfiles()
      .then((profiles: Profile[]) => {
        if (cancelled) return;
        const pick =
          profiles.find((p) => p.id === "p03") ??
          profiles
            .filter((p) => p.category === "Venue")
            .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)[0];
        if (pick) {
          setFeatured({
            name: pick.name,
            tagline: pick.tagline,
            category: pick.category,
            region: pick.region,
            slug: pick.slug,
            image: pick.heroImageUrl,
          });
        }
      })
      .catch(() => {
        /* keep the curated fallback */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function openMenu() {
    window.dispatchEvent(new CustomEvent("eb:open-menu"));
  }

  const workspace =
    user?.role === "provider"
      ? { href: "/dashboard", label: "Dashboard" }
      : user?.role === "admin"
        ? { href: "/admin", label: "Review queue" }
        : user
          ? { href: "/directory?saved=1", label: "Saved suppliers" }
          : null;

  const fadeUp = (delay: number, y = 14) => ({
    initial: reduce ? false : { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 0.95, delay: reduce ? 0 : delay, ease: EASE },
  });

  const lineIn = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 44 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 1.15, delay: reduce ? 0 : delay, ease: EASE },
  });

  return (
    <section className="px-2.5 pt-2.5 sm:px-4 sm:pt-4">
      <div className="hero-frame relative isolate flex min-h-[calc(100svh-1.25rem)] flex-col rounded-[28px] border border-line/70 bg-[#140d08] shadow-[0_44px_96px_-58px_rgba(44,32,18,0.6)] sm:rounded-[38px] lg:h-[calc(100svh-2rem)] lg:min-h-0">
        {/* Full-bleed photograph slideshow with layered atmosphere */}
        <div className="absolute inset-0 overflow-hidden rounded-[inherit] bg-[#140d08]" aria-hidden="true">
          {HERO_SLIDES.map((slide, i) => {
            const active = i === slideIndex;
            const outgoing = i === previousIndex;
            return (
              <div key={slide.src} className="absolute inset-0">
                <motion.div
                  key={`${slide.src}-${visits[i]}`}
                  className="absolute inset-0 will-change-transform"
                  style={{ zIndex: active ? 3 : outgoing ? 2 : 1 }}
                  initial={reduce ? false : { opacity: visits[i] === 0 ? 1 : 0, scale: SLIDE_SCALE_FROM }}
                  animate={{ opacity: 1, scale: reduce ? 1 : SLIDE_SCALE_TO }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : {
                          opacity: { duration: visits[i] === 0 ? 0 : SLIDE_FADE, ease: SLIDE_EASE },
                          scale: { duration: SLIDE_ZOOM, ease: ZOOM_EASE },
                        }
                  }
                >
                  <Image
                    src={slide.src}
                    alt=""
                    fill
                    priority={i === 0}
                    loading={i === 0 ? undefined : "eager"}
                    sizes="100vw"
                    className={cn("object-cover", slide.position)}
                  />
                </motion.div>
              </div>
            );
          })}
          <div className="absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(13,8,5,0.66)_0%,rgba(13,8,5,0.3)_26%,rgba(13,8,5,0.32)_58%,rgba(13,8,5,0.88)_100%)]" />
          <div className="absolute inset-0 z-10 bg-[radial-gradient(58%_52%_at_50%_46%,rgba(10,6,3,0.56)_0%,rgba(10,6,3,0.14)_58%,transparent_100%)]" />
          <div
            className={cn(
              "absolute -inset-[8%] z-10 bg-[radial-gradient(50%_36%_at_50%_0%,rgba(255,214,158,0.2),transparent_72%)]",
              !reduce && "hero-light-drift"
            )}
          />
          <div className="absolute inset-0 z-10 shadow-[inset_0_0_180px_36px_rgba(9,6,3,0.62)]" />
          <div className="hero-grain absolute inset-0 z-10" />
        </div>

        {/* Invitation-style hairline frame */}
        <div
          className="pointer-events-none absolute inset-2.5 z-20 rounded-[22px] border border-white/14 sm:inset-3 sm:rounded-[30px] lg:inset-3.5 lg:rounded-[32px]"
          aria-hidden="true"
        />

        {/* Top bar */}
        <header className="relative z-30 flex items-center justify-between gap-3 px-5 py-5 sm:px-8 sm:py-6 lg:px-12 lg:py-7">
          <motion.div {...fadeUp(0.06, -6)}>
            <Link href="/" aria-label="EventBase — home" className="inline-flex w-fit">
              <Wordmark
                variant="bare"
                markClassName="h-[22px] sm:h-[26px]"
                textClassName="text-[21px] text-[#f8f3ea] sm:text-[24px]"
              />
            </Link>
          </motion.div>

          <motion.div {...fadeUp(0.18, -8)} className="flex items-center gap-1 sm:gap-2.5">
            {loading ? (
              <span className="h-10 w-[108px] rounded-full bg-white/[0.06]" aria-hidden="true" />
            ) : user && workspace ? (
              <Link
                href={workspace.href}
                className="group inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-[#150e08]/35 pl-1 pr-3 text-[12.5px] font-medium text-[#f8f3ea] backdrop-blur-md transition-colors duration-300 hover:border-white/45 hover:bg-[#150e08]/55"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f8f3ea] text-[9.5px] font-semibold tracking-[0.04em] text-ink">
                  {initialsOf(user.name)}
                </span>
                <span className="max-w-[92px] truncate sm:max-w-[112px]">{workspace.label}</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center rounded-full px-2 text-[12.5px] font-medium text-[#f8f3ea]/85 transition-colors hover:text-white sm:px-3.5"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="group inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#f8f3ea] px-3.5 text-[12.5px] font-semibold text-ink shadow-[0_14px_30px_-16px_rgba(0,0,0,0.75)] transition-[background-color,transform] duration-300 ease-stage hover:bg-white active:scale-[0.97] sm:px-4"
                >
                  Sign up
                  <ArrowUpRight
                    className="hidden h-3.5 w-3.5 transition-transform duration-300 ease-stage group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:block"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={openMenu}
              aria-label="Open menu"
              aria-controls="site-menu"
              className="ml-0.5 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#150e08]/35 text-[#f8f3ea] backdrop-blur-md transition-[background-color,color,border-color,transform] duration-300 ease-stage hover:border-[#f8f3ea] hover:bg-[#f8f3ea] hover:text-ink active:scale-95"
            >
              <Menu className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            </button>
          </motion.div>
        </header>

        {/* Centered editorial content */}
        <div className="relative z-30 flex flex-1 flex-col items-center justify-center px-5 pb-5 pt-1 text-center sm:px-8 sm:pb-6 lg:px-12 lg:pb-8">
          <motion.p
            {...fadeUp(0.14, 10)}
            className="flex items-center gap-2.5 text-[9.5px] font-semibold uppercase tracking-[0.24em] text-[#ecd6b4] sm:text-[10px]"
          >
            <LogoMark className="h-3.5" />
            Event suppliers, considered
          </motion.p>

          <h1 className="mt-5 font-display font-medium text-[#f8f3ea] sm:mt-6">
            <span className="-mb-[0.08em] block overflow-hidden pb-[0.08em]">
              <motion.span
                {...lineIn(0.22)}
                className="block text-[clamp(3.5rem,min(10vw,13.6vh),9.25rem)] leading-[0.86] tracking-[-0.02em]"
              >
                The art of
              </motion.span>
            </span>
            <span className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
              <motion.span
                {...lineIn(0.36)}
                className="block text-[clamp(3.5rem,min(10vw,13.6vh),9.25rem)] italic leading-[0.86] tracking-[-0.015em] text-[#f1dfc4]"
              >
                the occasion.
              </motion.span>
            </span>
          </h1>

          <motion.p
            {...fadeUp(0.52, 12)}
            className="mt-5 max-w-[48ch] text-balance text-[13.5px] leading-[1.75] text-[#f8f3ea]/78 sm:mt-6 sm:text-[14.5px]"
          >
            Exceptional venues, caterers, crews and performers — reviewed before they join.
          </motion.p>

          <motion.div {...fadeUp(0.62, 14)} className="w-full">
            <HeroSearch />
          </motion.div>
        </div>

        {/* Bottom rail: one live feature, one quiet count */}
        <footer className="relative z-30 flex items-center justify-between gap-4 px-5 pb-5 sm:px-8 sm:pb-6 lg:px-12 lg:pb-8">
          <motion.div {...fadeUp(0.8, 8)} className="min-w-0">
            <Link href={`/profile/${featured.slug}`} className="group inline-flex min-w-0 items-center gap-3 text-left">
              <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/35 sm:h-10 sm:w-10">
                <Image
                  src={featured.image}
                  alt=""
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </span>
              <span className="min-w-0">
                <span className="block font-mono text-[8.5px] font-medium uppercase tracking-[0.18em] text-[#ecd6b4]/80">
                  Featured · {featured.category}
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 font-display text-[19px] font-medium leading-none tracking-[-0.01em] text-[#f8f3ea] sm:text-[21px]">
                  <span className="truncate">{featured.name}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 text-[#f8f3ea]/55 transition-[transform,color] duration-300 ease-stage group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#f8f3ea]"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                </span>
              </span>
            </Link>
          </motion.div>

          <motion.p
            {...fadeUp(0.86, 8)}
            className="hidden shrink-0 text-right font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#f8f3ea]/55 sm:block"
          >
            24 reviewed suppliers <span className="mx-1.5 text-bronze-soft/70">·</span> 6 disciplines
          </motion.p>
        </footer>

        {/* Slide controls: compact glass capsule above the mobile rail, inline on desktop */}
        <motion.div
          {...fadeUp(0.92, 8)}
          className="absolute bottom-[78px] left-1/2 z-40 -translate-x-1/2 sm:bottom-7 lg:bottom-10"
        >
          <div className="flex items-center gap-1 rounded-full border border-white/15 bg-[#150e08]/40 px-2 py-1.5 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.85)] backdrop-blur-md">
            <div role="group" aria-label="Hero photographs" className="flex items-center gap-0.5">
              {HERO_SLIDES.map((slide, i) => (
                <button
                  key={slide.src}
                  type="button"
                  onClick={() => advanceTo(i)}
                  aria-label={`Show ${slide.label}`}
                  aria-current={i === slideIndex ? "true" : undefined}
                  className="group flex h-6 w-5 cursor-pointer items-center justify-center"
                >
                  <span
                    className={cn(
                      "block h-[2px] rounded-full transition-[width,background-color] duration-500 ease-stage",
                      i === slideIndex
                        ? "w-5 bg-[#f8f3ea]"
                        : "w-2 bg-[#f8f3ea]/40 group-hover:bg-[#f8f3ea]/80"
                    )}
                  />
                </button>
              ))}
            </div>
            {!reduce && (
              <>
                <span className="mx-0.5 h-3.5 w-px bg-white/15" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Play photo slideshow" : "Pause photo slideshow"}
                  className="flex h-6 w-5 cursor-pointer items-center justify-center text-[#f8f3ea]/65 transition-colors hover:text-[#f8f3ea]"
                >
                  {paused ? (
                    <Play className="h-2.5 w-2.5 fill-current" strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <Pause className="h-2.5 w-2.5 fill-current" strokeWidth={1.5} aria-hidden="true" />
                  )}
                </button>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
