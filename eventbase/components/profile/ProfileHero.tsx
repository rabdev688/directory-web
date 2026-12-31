"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Heart, MapPin, Star } from "lucide-react";
import type { Profile } from "@/lib/types";
import { AvailabilityBadge, VerifiedBadge } from "@/components/ui/Badge";
import { useFavorites } from "@/lib/useFavorites";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

/** Split-screen profile hero in the Nocturne manner: cream panel + full-bleed photograph. */
export function ProfileHero({ profile }: { profile: Profile }) {
  const { isFavorite, toggle } = useFavorites();
  const { show } = useToast();
  const saved = isFavorite(profile.id);

  function handleFavorite() {
    toggle(profile.id);
    show(saved ? `${profile.name} removed from your shortlist.` : `${profile.name} saved to your shortlist.`);
  }

  return (
    <section className="px-2.5 pt-24 sm:px-4 sm:pt-28">
      <div className="grid overflow-hidden rounded-[28px] border border-line/70 bg-surface shadow-[0_34px_80px_-52px_rgba(48,36,22,0.5)] lg:grid-cols-[1.04fr_0.96fr] lg:rounded-[34px]">
        {/* Cream panel */}
        <div className="hero-panel relative z-10 flex flex-col p-6 sm:p-10 lg:min-h-[560px] lg:p-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/directory"
              className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim transition-colors duration-200 hover:text-ink"
            >
              <ArrowLeft
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              All suppliers
            </Link>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-mute">
              Profile / {profile.category}
            </span>
          </div>

          <div className="mt-10 lg:my-auto lg:pt-8">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-mute">
              <span className="font-medium text-signal-deep">{profile.category}</span>
              <span className="h-1 w-1 rounded-full bg-ink/20" aria-hidden="true" />
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                {profile.region}
              </span>
            </p>

            <h1 className="mt-4 max-w-[14ch] font-display text-[clamp(2.6rem,4.9vw,4.4rem)] leading-[0.92] tracking-[-0.045em] text-ink">
              {profile.name}
            </h1>
            <p className="mt-4 max-w-[38ch] text-[14.5px] leading-relaxed text-ink-dim">{profile.tagline}</p>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-ink/12 pt-4 text-[12.5px] text-ink-dim">
              {profile.rating > 0 ? (
                <span className="tabular inline-flex items-center gap-1.5">
                  <Star className="h-3.5 w-3.5 fill-bronze text-bronze" strokeWidth={1.4} aria-hidden="true" />
                  <span className="font-medium text-ink">{profile.rating.toFixed(1)}</span>
                  <span className="text-ink-mute">from {profile.reviewCount} planner reviews</span>
                </span>
              ) : (
                <span className="text-ink-mute">New listing, no planner reviews yet</span>
              )}
              <span className="hidden h-3 w-px bg-ink/12 sm:block" aria-hidden="true" />
              <span className="tabular">
                {profile.capacity
                  ? `Capacity ${profile.capacity.min}–${profile.capacity.max} guests`
                  : `Crew of ${profile.crewSize}`}
              </span>
              <span className="hidden h-3 w-px bg-ink/12 sm:block" aria-hidden="true" />
              <span>Replies {profile.responseTime.toLowerCase()}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-2.5">
            <a href="#request-quote" className="pill-primary group h-11 px-5 text-[13px] font-semibold">
              Request a quote
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                strokeWidth={1.9}
                aria-hidden="true"
              />
            </a>
            <button
              type="button"
              onClick={handleFavorite}
              aria-pressed={saved}
              className={cn(
                "pill-outline h-11 cursor-pointer px-5 text-[13px] font-medium",
                saved && "border-ink/40 bg-surface"
              )}
            >
              <Heart
                className={cn("h-3.5 w-3.5", saved && "fill-bronze text-bronze")}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {saved ? "Saved to shortlist" : "Save to shortlist"}
            </button>
          </div>
        </div>

        {/* Photograph */}
        <div className="relative min-h-[320px] overflow-hidden bg-ink sm:min-h-[420px] lg:min-h-[560px]">
          <Image
            src={profile.heroImageUrl}
            alt={`${profile.name} — ${profile.tagline}`}
            fill
            priority
            sizes="(min-width: 1024px) 48vw, 100vw"
            className="object-cover object-center"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-ink/15"
            aria-hidden="true"
          />
          <div className="absolute left-5 top-5 flex flex-wrap items-center gap-2 sm:left-6 sm:top-6">
            {profile.verified && <VerifiedBadge />}
            <AvailabilityBadge status={profile.availabilityStatus} />
          </div>
          <p className="absolute bottom-5 left-6 hidden font-mono text-[10px] uppercase tracking-[0.14em] text-signal-ink/75 sm:block">
            EventBase / Reviewed supplier
          </p>
        </div>
      </div>
    </section>
  );
}
