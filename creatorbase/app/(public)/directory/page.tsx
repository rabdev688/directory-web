"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { SlidersHorizontal, X } from "lucide-react";
import { getPublishedProfiles } from "@/lib/storage";
import type { Platform, Profile } from "@/lib/types";
import { NICHE_OPTIONS, PLATFORM_OPTIONS } from "@/lib/types";
import { PlatformBadge } from "@/components/ui/Badge";
import { CreatorGridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { cn, formatFollowers, formatPercent } from "@/lib/utils";

const FOLLOWER_MAX = 600000;
const RATE_TABS = ["Platform", "Audience", "Rate"] as const;

function DirectoryContent() {
  const searchParams = useSearchParams();
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<(typeof RATE_TABS)[number]>("Platform");

  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [niches, setNiches] = useState<string[]>(() => {
    const n = searchParams.get("niche");
    return n ? [n] : [];
  });
  const [minFollowers, setMinFollowers] = useState(0);
  const [minEngagement, setMinEngagement] = useState(0);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getPublishedProfiles()
      .then((p) => {
        setProfiles(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  function togglePlatform(p: Platform) {
    setPlatforms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  }

  function toggleNiche(n: string) {
    setNiches((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]));
  }

  function clearFilters() {
    setPlatforms([]);
    setNiches([]);
    setMinFollowers(0);
    setMinEngagement(0);
  }

  const filtered = useMemo(() => {
    if (!profiles) return [];
    return profiles.filter((p) => {
      if (platforms.length && !p.platforms.some((pl) => platforms.includes(pl.platform))) return false;
      if (niches.length && !p.niche.some((n) => niches.includes(n))) return false;
      const maxFollowers = Math.max(...p.platforms.map((pl) => pl.followers));
      if (maxFollowers < minFollowers) return false;
      const maxEngagement = Math.max(...p.platforms.map((pl) => pl.engagementRate));
      if (maxEngagement < minEngagement) return false;
      return true;
    });
  }, [profiles, platforms, niches, minFollowers, minEngagement]);

  const filterRail = (
    <div className="space-y-8">
      <div>
        <p className="eyebrow mb-3">Platform</p>
        <div className="space-y-2">
          {PLATFORM_OPTIONS.map((p) => (
            <label key={p} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={platforms.includes(p)} onChange={() => togglePlatform(p)} className="accent-[var(--color-signal-violet)]" />
              {p}
            </label>
          ))}
        </div>
      </div>
      <div>
        <p className="eyebrow mb-3">Niche</p>
        <div className="flex flex-wrap gap-2">
          {NICHE_OPTIONS.map((n) => (
            <button
              key={n}
              onClick={() => toggleNiche(n)}
              className={cn(
                "rounded-[6px] border px-2.5 py-1 text-xs",
                niches.includes(n) ? "border-signal-violet bg-signal-violet-tint text-signal-violet" : "border-border-subtle text-ink-secondary"
              )}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="eyebrow mb-3">Min. followers: {formatFollowers(minFollowers)}</p>
        <input
          type="range"
          min={0}
          max={FOLLOWER_MAX}
          step={5000}
          value={minFollowers}
          onChange={(e) => setMinFollowers(Number(e.target.value))}
          className="w-full accent-[var(--color-signal-violet)]"
        />
      </div>
      <div>
        <p className="eyebrow mb-3">Min. engagement rate: {minEngagement}%</p>
        <input
          type="range"
          min={0}
          max={10}
          step={0.5}
          value={minEngagement}
          onChange={(e) => setMinEngagement(Number(e.target.value))}
          className="w-full accent-[var(--color-signal-violet)]"
        />
      </div>
      <Button variant="ghost" size="sm" onClick={clearFilters}>
        Clear all filters
      </Button>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Discover Creators</h1>
          <p className="font-mono-num mt-1 text-sm text-ink-secondary">
            {profiles === null ? "Loading…" : `${filtered.length} results`}
          </p>
        </div>
        <button
          onClick={() => setMobileFiltersOpen(true)}
          className="flex items-center gap-2 rounded-lg border border-border-subtle px-3 py-2 text-sm sm:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-[220px_1fr]">
        <aside className="hidden sm:block">{filterRail}</aside>

        <div>
          {error && <ErrorState onRetry={load} />}
          {!error && profiles === null && <CreatorGridSkeleton />}
          {!error && profiles !== null && filtered.length === 0 && (
            <EmptyState
              title="No creators match this query — widen your filters."
              description="Try loosening the follower or engagement thresholds."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          )}
          {!error && filtered.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map((p) => {
                const primary = p.platforms[0];
                return (
                  <Link
                    key={p.id}
                    href={`/profile/${p.slug}`}
                    className="metric-card-hover flex flex-col rounded-[10px] border border-border-subtle bg-bg-surface p-4"
                  >
                    <div className="mb-3 flex items-center gap-3">
                      <div className="relative h-10 w-10 overflow-hidden rounded-full">
                        <Image src={p.avatarUrl} alt={p.name} fill className="object-cover" sizes="40px" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{p.name}</p>
                        <p className="truncate text-xs text-ink-secondary">{p.location}</p>
                      </div>
                    </div>
                    <div className="mb-3 flex flex-wrap gap-1">
                      {p.platforms.map((pl) => (
                        <PlatformBadge key={pl.platform} platform={pl.platform} />
                      ))}
                    </div>
                    <div className="font-mono-num mt-auto grid grid-cols-3 gap-2 border-t border-border-subtle pt-3 text-center">
                      <div>
                        <p className="text-sm font-semibold">{formatFollowers(primary.followers)}</p>
                        <p className="eyebrow mt-0.5">Followers</p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{formatPercent(primary.engagementRate)}</p>
                        <p className="eyebrow mt-0.5">Engage</p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{formatFollowers(primary.avgViews)}</p>
                        <p className="eyebrow mt-0.5">Views</p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter sheet */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-bg-base sm:hidden">
          <div className="flex items-center justify-between border-b border-border-subtle p-4">
            <p className="font-display font-semibold">Filters</p>
            <button onClick={() => setMobileFiltersOpen(false)}>
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex border-b border-border-subtle">
            {RATE_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setMobileTab(tab)}
                className={cn(
                  "flex-1 py-3 text-sm font-medium",
                  mobileTab === tab ? "border-b-2 border-signal-violet text-signal-violet" : "text-ink-secondary"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {mobileTab === "Platform" && (
              <div className="space-y-2">
                {PLATFORM_OPTIONS.map((p) => (
                  <label key={p} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={platforms.includes(p)} onChange={() => togglePlatform(p)} />
                    {p}
                  </label>
                ))}
              </div>
            )}
            {mobileTab === "Audience" && (
              <div className="flex flex-wrap gap-2">
                {NICHE_OPTIONS.map((n) => (
                  <button
                    key={n}
                    onClick={() => toggleNiche(n)}
                    className={cn(
                      "rounded-[6px] border px-2.5 py-1 text-xs",
                      niches.includes(n) ? "border-signal-violet bg-signal-violet-tint text-signal-violet" : "border-border-subtle"
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            )}
            {mobileTab === "Rate" && (
              <div className="space-y-6">
                <div>
                  <p className="eyebrow mb-3">Min. followers: {formatFollowers(minFollowers)}</p>
                  <input
                    type="range"
                    min={0}
                    max={FOLLOWER_MAX}
                    step={5000}
                    value={minFollowers}
                    onChange={(e) => setMinFollowers(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <p className="eyebrow mb-3">Min. engagement: {minEngagement}%</p>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={0.5}
                    value={minEngagement}
                    onChange={(e) => setMinEngagement(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>
            )}
          </div>
          <div className="sticky bottom-0 border-t border-border-subtle bg-bg-surface p-4">
            <Button className="w-full" onClick={() => setMobileFiltersOpen(false)}>
              Show {filtered.length} results
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DirectoryPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1400px] px-6 py-10"><CreatorGridSkeleton /></div>}>
      <DirectoryContent />
    </Suspense>
  );
}
