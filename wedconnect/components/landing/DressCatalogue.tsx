"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { DRESS_CATEGORIES, DRESS_ITEMS } from "@/lib/dress-data";
import { useDragCarousel } from "./useDragCarousel";

export function DressCatalogue() {
  const { trackRef, atStart, atEnd, scrollByCard, onKeyDown } = useDragCarousel("[data-dress-card]", 24);

  const halves: [typeof DRESS_CATEGORIES[number][], typeof DRESS_CATEGORIES[number][]] = [
    DRESS_CATEGORIES.slice(0, Math.ceil(DRESS_CATEGORIES.length / 2)),
    DRESS_CATEGORIES.slice(Math.ceil(DRESS_CATEGORIES.length / 2)),
  ];

  return (
    <section className="px-6 py-16 sm:py-20">
      <div className="mx-auto grid max-w-[1400px] items-center gap-10 lg:grid-cols-[0.75fr_1fr] lg:gap-14">
        <div>
          <p className="eyebrow text-champagne-accent">Find a look that&apos;s uniquely you</p>
          <h2 className="mt-3 font-display text-4xl font-medium leading-tight text-ink-primary sm:text-[2.75rem]">
            Dress catalogue
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-secondary">
            Browse looks by style, from bridal gowns to the finishing touches, and find vendors who bring them to life.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-[18px]">
            {halves.map((col, i) => (
              <ul key={i} className="space-y-[18px]">
                {col.map((cat) => (
                  <li key={cat}>
                    <Link
                      href={`/dresses?category=${encodeURIComponent(cat)}`}
                      className="text-sm text-ink-primary transition-colors hover:text-champagne-accent"
                    >
                      {cat}
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>

          <Link
            href="/dresses"
            className="mt-9 inline-flex items-center gap-2 rounded-full border border-border-input bg-bg-surface px-5 py-2.5 text-sm text-ink-primary transition-colors hover:border-champagne-accent hover:text-champagne-accent"
          >
            Explore the catalogue
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="relative isolate min-w-0">
          <div
            aria-hidden
            className="absolute inset-y-0 left-6 right-[-6vw] -z-10 rounded-l-[120px] bg-blush-tint sm:left-10"
          />

          <div
            ref={trackRef}
            tabIndex={0}
            role="group"
            aria-label="Dress style carousel"
            onKeyDown={onKeyDown}
            className="flex gap-6 overflow-x-auto scroll-smooth px-1 py-6 [scrollbar-width:none] [-ms-overflow-style:none] focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne-accent [&::-webkit-scrollbar]:hidden"
            style={{ scrollSnapType: "x mandatory" }}
          >
            {DRESS_ITEMS.map((item) => (
              <div
                key={item.id}
                data-dress-card
                className="flex w-[160px] shrink-0 flex-col overflow-hidden rounded-2xl border border-border-card bg-white shadow-[0_10px_30px_-12px_rgba(31,26,23,0.18)]"
                style={{ scrollSnapAlign: "start" }}
              >
                <div className="h-[220px] w-full" style={{ background: item.gradient }} aria-hidden />
                <p className="px-3 py-3 text-center text-sm font-medium text-ink-primary">{item.style}</p>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            disabled={atStart}
            aria-label="Previous dress styles"
            className="absolute left-[-22px] top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border-card bg-white shadow-md transition-opacity disabled:pointer-events-none disabled:opacity-0"
          >
            <ChevronLeft className="h-5 w-5 text-ink-primary" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            disabled={atEnd}
            aria-label="Next dress styles"
            className="absolute right-[-22px] top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border-card bg-white shadow-md transition-opacity disabled:pointer-events-none disabled:opacity-0"
          >
            <ChevronRight className="h-5 w-5 text-ink-primary" />
          </button>
        </div>
      </div>
    </section>
  );
}
