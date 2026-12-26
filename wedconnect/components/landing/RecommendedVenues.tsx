"use client";

import { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, ChevronLeft, ChevronRight } from "lucide-react";
import type { Profile } from "@/lib/types";
import { useDragCarousel } from "./useDragCarousel";

export function RecommendedVenues({ profiles }: { profiles: Profile[] | null }) {
  const venues = useMemo(() => {
    if (!profiles) return null;
    return profiles
      .filter((p) => p.category === "Venue")
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 8);
  }, [profiles]);

  const { trackRef, atStart, atEnd, progress, visibleShare, scrollByCard, onKeyDown, onPointerDown, onClickCapture } =
    useDragCarousel("[data-venue-card]", 24);

  if (venues === null) {
    return (
      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-[1400px]">
          <div className="h-8 w-40 animate-pulse rounded-full bg-champagne-tint" />
          <div className="mt-4 h-10 w-80 animate-pulse rounded-full bg-champagne-tint" />
          <div className="mt-10 flex gap-6 overflow-hidden">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-[324px] w-[320px] shrink-0 animate-pulse rounded-2xl bg-champagne-tint" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (venues.length === 0) return null;

  return (
    <section className="px-6 py-16 sm:py-20">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-champagne-accent">Handpicked</p>
            <h2 className="mt-3 font-display text-4xl font-medium leading-tight text-ink-primary sm:text-[2.75rem]">
              Recommended venues
            </h2>
          </div>
          <p className="hidden pb-1 text-sm text-ink-secondary sm:block">Drag or swipe to explore</p>
        </div>

        <div className="relative isolate mt-10 min-w-0">
          <div
            ref={trackRef}
            tabIndex={0}
            role="group"
            aria-label="Recommended venues carousel"
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            onClickCapture={onClickCapture}
            className="flex cursor-grab select-none gap-6 overflow-x-auto scroll-smooth px-1 py-2 active:cursor-grabbing [scrollbar-width:none] [-ms-overflow-style:none] focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne-accent [&::-webkit-scrollbar]:hidden"
            style={{ scrollSnapType: "x mandatory", touchAction: "pan-x" }}
          >
            {venues.map((venue) => (
              <Link
                key={venue.id}
                href={`/profile/${venue.slug}`}
                data-venue-card
                draggable={false}
                className="group flex w-[320px] shrink-0 flex-col"
                style={{ scrollSnapAlign: "start" }}
              >
                <div className="relative h-[240px] w-[320px] overflow-hidden rounded-[14px]">
                  <Image
                    src={venue.heroImageUrl}
                    alt={venue.name}
                    fill
                    draggable={false}
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>
                <p className="mt-4 font-display text-2xl font-medium text-ink-primary">{venue.name}</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-secondary">
                  <MapPin className="h-3.5 w-3.5 text-champagne-accent" />
                  {venue.region}
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center gap-6">
          <div className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-[#e7ded3]">
            <div
              className="absolute inset-y-0 rounded-full bg-champagne-accent"
              style={{
                left: `${progress * (1 - visibleShare) * 100}%`,
                width: `${visibleShare * 100}%`,
              }}
            />
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              disabled={atStart}
              aria-label="Previous venues"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border-card bg-white shadow-sm transition-opacity disabled:pointer-events-none disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5 text-ink-primary" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              disabled={atEnd}
              aria-label="Next venues"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border-card bg-white shadow-sm transition-opacity disabled:pointer-events-none disabled:opacity-40"
            >
              <ChevronRight className="h-5 w-5 text-ink-primary" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
