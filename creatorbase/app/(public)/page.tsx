"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { getPublishedProfiles } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { PlatformBadge, DeltaChip } from "@/components/ui/Badge";
import { CreatorCardSkeleton } from "@/components/ui/Skeleton";
import { formatFollowers, formatPercent } from "@/lib/utils";

const CATEGORY_TILES = [
  { label: "Beauty", sparkline: [3, 5, 4, 7, 9, 8, 11] },
  { label: "Tech Reviews", sparkline: [6, 6, 7, 6, 8, 9, 9] },
  { label: "Gaming", sparkline: [4, 6, 5, 8, 7, 10, 12] },
  { label: "Fitness", sparkline: [5, 5, 6, 7, 6, 8, 10] },
  { label: "Lifestyle", sparkline: [7, 8, 7, 9, 11, 10, 13] },
  { label: "Finance", sparkline: [2, 3, 3, 4, 5, 5, 7] },
];

function Sparkline({ points }: { points: number[] }) {
  const max = Math.max(...points);
  const w = 72;
  const h = 24;
  const step = w / (points.length - 1);
  const d = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${i * step} ${h - (p / max) * h}`)
    .join(" ");
  return (
    <svg width={w} height={h} className="overflow-visible">
      <path d={d} fill="none" stroke="var(--color-signal-teal)" strokeWidth={1.5} />
    </svg>
  );
}

export default function LandingPage() {
  const [profiles, setProfiles] = useState<Profile[] | null>(null);

  useEffect(() => {
    getPublishedProfiles().then(setProfiles);
  }, []);

  const totalCreators = profiles?.length ?? 0;
  const avgEngagement = profiles
    ? (
        profiles.flatMap((p) => p.platforms.map((pl) => pl.engagementRate)).reduce((a, b) => a + b, 0) /
        profiles.flatMap((p) => p.platforms).length
      ).toFixed(1)
    : "—";
  const featured = profiles ? profiles.slice(0, 6) : [];

  return (
    <div>
      <section className="dot-grid-bg border-b border-border-subtle bg-bg-dark-panel">
        <div className="mx-auto max-w-[1400px] px-6 py-20">
          <p className="eyebrow mb-4 text-signal-teal">Creator sourcing, built for media buyers</p>
          <h1 className="font-display max-w-2xl text-4xl font-bold leading-tight text-white sm:text-5xl">
            Find creators brands can actually measure.
          </h1>
          <p className="mt-4 max-w-lg text-white/60">
            Vet creators by the numbers — real follower counts, engagement rates and audience data, not vibes.
          </p>
          <div className="mt-8 flex gap-3">
            <Link href="/directory" className="rounded-lg bg-signal-violet px-5 py-3 text-sm font-medium text-white hover:bg-signal-violet/90">
              Browse Creators
            </Link>
          </div>

          <div className="font-mono-num mt-14 grid grid-cols-3 gap-6 border-t border-white/10 pt-8 text-white sm:max-w-xl">
            <div>
              <p className="text-2xl font-semibold">{totalCreators || "—"}</p>
              <p className="eyebrow mt-1 text-white/50">Creators</p>
            </div>
            <div>
              <p className="text-2xl font-semibold">{avgEngagement}%</p>
              <p className="eyebrow mt-1 text-white/50">Avg. Engagement</p>
            </div>
            <div>
              <p className="text-2xl font-semibold">312</p>
              <p className="eyebrow mt-1 text-white/50">Campaigns Matched</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 py-14">
        <h2 className="font-display mb-6 text-xl font-semibold">Browse by category</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORY_TILES.map((c) => (
            <Link
              key={c.label}
              href={`/directory?niche=${encodeURIComponent(c.label)}`}
              className="metric-card-hover rounded-[10px] border border-border-subtle bg-bg-surface p-4"
            >
              <p className="mb-2 text-sm font-semibold">{c.label}</p>
              <Sparkline points={c.sparkline} />
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 pb-20">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Featured creators</h2>
          <Link href="/directory" className="text-sm font-medium text-signal-violet">
            View all →
          </Link>
        </div>

        {profiles === null && (
          <div className="flex gap-4 overflow-x-auto pb-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-72 flex-shrink-0">
                <CreatorCardSkeleton />
              </div>
            ))}
          </div>
        )}

        {profiles !== null && (
          <div className="snap-x flex gap-4 overflow-x-auto pb-2">
            {featured.map((p) => {
              const primary = p.platforms[0];
              return (
                <Link
                  key={p.id}
                  href={`/profile/${p.slug}`}
                  className="metric-card-hover w-72 flex-shrink-0 snap-start rounded-[10px] border border-border-subtle bg-bg-surface p-4"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <div className="relative h-10 w-10 overflow-hidden rounded-full">
                      <Image src={p.avatarUrl} alt={p.name} fill className="object-cover" sizes="40px" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{p.name}</p>
                      <p className="truncate text-xs text-ink-secondary">{p.niche.join(", ")}</p>
                    </div>
                    <PlatformBadge platform={primary.platform} />
                  </div>
                  <div className="font-mono-num grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-sm font-semibold">{formatFollowers(primary.followers)}</p>
                      <p className="eyebrow mt-0.5">Followers</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{formatPercent(primary.engagementRate)}</p>
                      <p className="eyebrow mt-0.5">Engage</p>
                    </div>
                    <div className="flex flex-col items-center">
                      <DeltaChip value={Math.round(primary.engagementRate)} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
