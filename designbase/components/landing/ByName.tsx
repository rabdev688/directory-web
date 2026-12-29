"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Profile } from "@/lib/types";
import { WheelCarousel, type WheelItem } from "@/components/effects/WheelCarousel";

function cityOf(profile: Profile) {
  return profile.location ? `${profile.location.city}, ${profile.location.region}` : "Remote";
}

/** Section under the hero: every studio as one spinning index of names beside a synced photo. */
export function ByName({ profiles }: { profiles: Profile[] | null }) {
  if (profiles !== null && profiles.length === 0) return null;

  if (profiles === null) {
    return (
      <section aria-label="Studios by name" aria-busy="true" className="wrap mt-8 sm:mt-12">
        <ByNameSkeleton />
      </section>
    );
  }

  const wheel: WheelItem[] = profiles.map((p) => ({
    key: p.id,
    label: p.name,
    image: p.heroImageUrl,
    eyebrow: p.discipline,
    meta: cityOf(p),
    description: p.tagline,
    href: `/profile/${p.slug}`,
  }));

  return (
    <section aria-label="Studios by name" className="wrap mt-8 sm:mt-12">
      <div className="on-dark relative overflow-hidden rounded-panel border border-white/10 bg-[#14151b]/95 text-white shadow-glass-dark backdrop-blur-xl">
        {/* Ambient glows behind the glass */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-accent/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/3 h-80 w-80 rounded-full bg-[#ffbe82]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 h-80 w-80 rounded-full bg-accent/25 blur-3xl"
        />

        <div className="relative px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.07] px-3.5 py-1.5 text-xs font-medium text-white/80 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-accent-lift" aria-hidden="true" />
                Studio index · {profiles.length} studios
              </p>
              <h2 className="mt-5 font-display text-[clamp(2.4rem,5.8vw,4.8rem)] leading-[0.9] tracking-[-0.055em]">
                By name.
              </h2>
            </div>
            <div className="flex max-w-[36ch] flex-col items-start gap-4 pb-1">
              <p className="text-sm leading-relaxed text-white/60">
                Every studio in the directory, on one wheel. Drag, swipe, or tap a name and its studio
                comes forward.
              </p>
              <Link
                href="/directory"
                className="group inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.07] px-4 py-2.5 text-[13px] font-medium text-white transition-[transform,background-color] duration-300 ease-out-soft hover:-translate-y-0.5 hover:bg-white/15"
              >
                Open the directory
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  strokeWidth={1.75}
                />
              </Link>
            </div>
          </header>

          <WheelCarousel className="mt-7 sm:mt-9" items={wheel} label="Studio index" />
        </div>
      </div>
    </section>
  );
}

function ByNameSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-panel border border-white/10 bg-[#14151b]/95 px-5 py-8 shadow-glass-dark sm:px-8 sm:py-10 lg:px-12 lg:py-12"
    >
      <div className="h-7 w-48 animate-pulse rounded-full bg-white/10" />
      <div className="mt-5 h-14 w-[min(280px,60%)] animate-pulse rounded-2xl bg-white/10" />
      <div className="mt-9 grid gap-6 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:items-center lg:gap-10">
        <div className="aspect-[4/5] w-full animate-pulse rounded-[30px] bg-white/10 lg:max-w-[330px]" />
        <div className="space-y-5">
          <div className="h-8 w-1/2 animate-pulse rounded-full bg-white/10" />
          <div className="h-8 w-1/3 animate-pulse rounded-full bg-white/10" />
          <div className="h-8 w-2/5 animate-pulse rounded-full bg-white/10" />
        </div>
      </div>
    </div>
  );
}
