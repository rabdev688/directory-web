"use client";

import {
  Armchair,
  Building2,
  MonitorSmartphone,
  PenTool,
  type LucideIcon,
} from "lucide-react";
import type { Discipline, Profile } from "@/lib/types";
import { DISCIPLINE_OPTIONS } from "@/lib/types";
import { FeatureCarousel, type FeatureItem } from "@/components/effects/FeatureCarousel";

const DISCIPLINE_ICON: Record<Discipline, LucideIcon> = {
  "Interior Design": Armchair,
  Architecture: Building2,
  "UI/UX Design": MonitorSmartphone,
  Illustration: PenTool,
};

/** Two top-rated studios per discipline, interleaved so the rail rotates through every room. */
function pickFeatured(profiles: Profile[], perDiscipline = 2): Profile[] {
  const ranked = DISCIPLINE_OPTIONS.map((d) =>
    profiles
      .filter((p) => p.discipline === d)
      .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
  );
  const picked: Profile[] = [];
  for (let round = 0; round < perDiscipline; round++) {
    for (const list of ranked) {
      const p = list[round];
      if (p) picked.push(p);
    }
  }
  if (picked.length < perDiscipline * DISCIPLINE_OPTIONS.length) {
    const seen = new Set(picked.map((p) => p.id));
    const rest = profiles
      .filter((p) => !seen.has(p.id))
      .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    for (const p of rest) {
      if (picked.length >= perDiscipline * DISCIPLINE_OPTIONS.length) break;
      picked.push(p);
    }
  }
  return picked;
}

/** A standalone landing band: curated studios in a blue chip rail beside a stacked photo. */
export function Spotlight({ profiles }: { profiles: Profile[] | null }) {
  if (profiles !== null && profiles.length === 0) return null;

  if (profiles === null) {
    return (
      <section aria-label="In the spotlight" aria-busy="true" className="wrap mt-10 sm:mt-14">
        <SpotlightSkeleton />
      </section>
    );
  }

  const featured = pickFeatured(profiles);
  const items: FeatureItem[] = featured.map((p) => {
    const Icon = DISCIPLINE_ICON[p.discipline];
    return {
      key: p.id,
      label: p.name,
      icon: <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
      image: p.heroImageUrl,
      eyebrow: p.discipline,
      title: p.name,
      description: p.tagline,
      href: `/profile/${p.slug}`,
      cta: "Open studio",
    };
  });

  return (
    <section aria-label="In the spotlight" className="wrap mt-10 sm:mt-14">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <p className="glass-chip meta inline-flex items-center gap-2 px-3.5 py-1.5 text-ink">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            Featured studios · {items.length}
          </p>
          <h2 className="mt-4 font-display text-[clamp(2.4rem,5.6vw,4.6rem)] leading-[0.9] tracking-[-0.055em]">
            In the spotlight.
          </h2>
        </div>
        <p className="max-w-[38ch] pb-1.5 text-sm leading-relaxed text-ink-soft">
          Two studios from each discipline we&apos;re watching right now. It cycles on its own — hover
          or focus to pause.
        </p>
      </div>

      <FeatureCarousel className="mt-6 sm:mt-7" items={items} label="Featured studios" />
    </section>
  );
}

function SpotlightSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="h-7 w-44 animate-pulse rounded-full bg-ink/10" />
      <div className="mt-4 h-14 w-[min(420px,80%)] animate-pulse rounded-2xl bg-ink/10" />
      <div className="mt-7 flex min-h-[540px] flex-col overflow-hidden rounded-[32px] border border-ink/10 bg-white/45 backdrop-blur-xl md:flex-row">
        <div className="h-[236px] w-full shrink-0 animate-pulse bg-accent/20 md:h-auto md:w-[40%]" />
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="aspect-[4/5] w-full max-w-[280px] animate-pulse rounded-[32px] bg-ink/10" />
        </div>
      </div>
    </div>
  );
}
