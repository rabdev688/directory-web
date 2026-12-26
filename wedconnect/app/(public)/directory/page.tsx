"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Star, SlidersHorizontal, Heart, ArrowRight } from "lucide-react";
import { getPublishedProfiles, isVendorSaved, toggleSavedVendor } from "@/lib/storage";
import { CATEGORY_OPTIONS } from "@/lib/types";
import type { Profile } from "@/lib/types";
import { PriceChip, FilterChip } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatPrice } from "@/lib/utils";

const CATEGORY_SYNONYMS: Record<string, string> = {
  photographer: "Photography",
  photographers: "Photography",
  photo: "Photography",
  photography: "Photography",
  venue: "Venue",
  venues: "Venue",
  florist: "Florals",
  florists: "Florals",
  florals: "Florals",
  flowers: "Florals",
  planner: "Planning",
  planners: "Planning",
  planning: "Planning",
  makeup: "Beauty & Makeup",
  beauty: "Beauty & Makeup",
  "beauty & makeup": "Beauty & Makeup",
  entertainment: "Entertainment",
  band: "Entertainment",
  bands: "Entertainment",
  dj: "Entertainment",
  music: "Entertainment",
};

function normalize(s: string) {
  return s.trim().toLowerCase();
}

function matchesCategory(profile: Profile, query: string) {
  if (!query) return true;
  const q = normalize(query);
  const mapped = CATEGORY_SYNONYMS[q];
  if (mapped) return profile.category === mapped;
  return normalize(profile.category).includes(q);
}

function matchesRegion(profile: Profile, query: string) {
  if (!query) return true;
  return normalize(profile.region).includes(normalize(query));
}

function ListingCardSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-[22px] border border-border-card bg-bg-surface p-4 sm:flex-row">
      <Skeleton className="h-[180px] w-full flex-none rounded-[14px] sm:w-[240px]" />
      <div className="flex-1 space-y-2 py-1">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}

function DirectoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [savedTick, setSavedTick] = useState(0);

  const [categoryQuery, setCategoryQuery] = useState(searchParams.get("category") ?? "");
  const [regionQuery, setRegionQuery] = useState(searchParams.get("region") ?? "");
  const [minGuests, setMinGuests] = useState(searchParams.get("minGuests") ?? "");

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getPublishedProfiles()
      .then((p) => {
        setProfiles(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  useEffect(() => {
    const refresh = () => setSavedTick((t) => t + 1);
    window.addEventListener("wedconnect:saved-vendors-changed", refresh);
    return () => window.removeEventListener("wedconnect:saved-vendors-changed", refresh);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (categoryQuery) params.set("category", categoryQuery);
    if (regionQuery) params.set("region", regionQuery);
    if (minGuests) params.set("minGuests", minGuests);
    const query = params.toString();
    router.replace(`/directory${query ? `?${query}` : ""}`, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- syncs URL from filter state; router is stable
  }, [categoryQuery, regionQuery, minGuests]);

  const regionOptions = useMemo(
    () => (profiles ? Array.from(new Set(profiles.map((p) => p.region))).sort() : []),
    [profiles],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    (profiles ?? []).forEach((p) => {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    });
    return counts;
  }, [profiles]);

  const regionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    (profiles ?? []).forEach((p) => {
      counts[p.region] = (counts[p.region] ?? 0) + 1;
    });
    return counts;
  }, [profiles]);

  const filtered = useMemo(() => {
    if (!profiles) return [];
    return profiles.filter((p) => {
      if (!matchesCategory(p, categoryQuery)) return false;
      if (!matchesRegion(p, regionQuery)) return false;
      if (minGuests && (!p.capacity || p.capacity.max < Number(minGuests))) return false;
      return true;
    });
  }, [profiles, categoryQuery, regionQuery, minGuests]);

  function clearFilters() {
    setCategoryQuery("");
    setRegionQuery("");
    setMinGuests("");
  }

  const matchedCategory = CATEGORY_OPTIONS.find((c) => normalize(c) === normalize(categoryQuery));
  const pageTitle = matchedCategory ?? (categoryQuery ? `"${categoryQuery}"` : "All Vendors");

  const matchedRegion = regionOptions.find((r) => normalize(r) === normalize(regionQuery));
  const regionPhrase = matchedRegion ? `in ${matchedRegion}` : regionQuery ? `matching "${regionQuery}"` : "across every region";

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-14">
      <p className="mb-4 text-xs text-ink-secondary">
        <Link href="/" className="hover:text-champagne-accent">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink-primary">{pageTitle}</span>
      </p>

      <h1 className="font-display text-[2.6rem] font-normal leading-tight sm:text-[3.75rem]">{pageTitle}</h1>
      <p className="mt-3 max-w-[780px] text-sm leading-relaxed text-ink-secondary sm:text-base">
        {profiles === null
          ? "Loading vendors…"
          : `${filtered.length} ${filtered.length === 1 ? "vendor" : "vendors"} to discover ${regionPhrase}.`}
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        <FilterChip label="All" active={!categoryQuery} onClick={() => setCategoryQuery("")} />
        {CATEGORY_OPTIONS.map((c) => (
          <FilterChip
            key={c}
            label={c}
            count={categoryCounts[c] ?? 0}
            active={normalize(categoryQuery) === normalize(c)}
            onClick={() => setCategoryQuery(c)}
          />
        ))}
      </div>

      <div id="regions" className="mt-4 flex scroll-mt-28 flex-wrap items-center gap-2">
        <FilterChip label="Any region" variant="outline" active={!regionQuery} onClick={() => setRegionQuery("")} />
        {regionOptions.map((r) => (
          <FilterChip
            key={r}
            label={r}
            count={regionCounts[r] ?? 0}
            variant="outline"
            active={normalize(regionQuery) === normalize(r)}
            onClick={() => setRegionQuery(r)}
          />
        ))}
        <button
          onClick={() => setFiltersOpen((o) => !o)}
          className="flex items-center gap-1.5 rounded-full border border-border-input px-4 py-2 text-sm text-ink-secondary hover:border-champagne-accent"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" /> More filters
        </button>
      </div>

      {filtersOpen && (
        <div className="mt-4 flex max-w-xl flex-wrap items-end gap-4 rounded-2xl border border-border-card bg-bg-surface p-5">
          <div className="min-w-[160px]">
            <label className="mb-1 block text-xs font-medium text-ink-secondary">Region (exact)</label>
            <Select value={regionQuery} onChange={(e) => setRegionQuery(e.target.value)}>
              <option value="">Any region</option>
              {regionOptions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Select>
          </div>
          <div className="w-32">
            <label className="mb-1 block text-xs font-medium text-ink-secondary">Guest count</label>
            <input
              type="number"
              value={minGuests}
              onChange={(e) => setMinGuests(e.target.value)}
              placeholder="e.g. 120"
              className="h-[46px] w-full rounded-xl border border-border-input bg-bg-surface px-4 text-sm outline-none focus:border-champagne-accent"
            />
          </div>
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear
          </Button>
        </div>
      )}

      {profiles !== null && filtered.length > 0 && (
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-callout-border bg-callout-bg px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-medium text-ink-primary">Not sure where to start?</p>
            <p className="text-sm text-ink-secondary">Share your wedding date and we&apos;ll help you track down who&apos;s free.</p>
          </div>
          <Link href="/planner">
            <Button size="sm">Start Your Planner</Button>
          </Link>
        </div>
      )}

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          {!error && profiles !== null && (
            <p className="mb-4 text-xs text-ink-secondary">
              Showing 1–{filtered.length} of {filtered.length}
            </p>
          )}

          {error && <ErrorState onRetry={load} />}
          {!error && profiles === null && (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <ListingCardSkeleton key={i} />
              ))}
            </div>
          )}
          {!error && profiles !== null && filtered.length === 0 && (
            <EmptyState title="No vendors match yet — try adjusting your search." actionLabel="Clear filters" onAction={clearFilters} />
          )}
          {!error && profiles !== null && filtered.length > 0 && (
            <div className="space-y-5">
              {filtered.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, ease: "easeOut", delay: (i % 6) * 0.06 }}
                >
                  <Link
                    href={`/profile/${p.slug}`}
                    className="card-elegant card-elegant-hover group flex flex-col gap-4 p-4 sm:flex-row"
                  >
                    <div className="relative h-[180px] w-full flex-none overflow-hidden rounded-[14px] sm:w-[240px]">
                      <Image
                        src={p.heroImageUrl}
                        alt={p.name}
                        fill
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                        sizes="(min-width: 640px) 240px, 100vw"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleSavedVendor(p.id);
                          setSavedTick((t) => t + 1);
                        }}
                        aria-label={isVendorSaved(p.id) ? "Remove from saved vendors" : "Save vendor"}
                        aria-pressed={isVendorSaved(p.id)}
                        className="absolute left-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink-primary shadow-sm backdrop-blur-sm transition-colors hover:text-champagne-accent"
                      >
                        <Heart
                          key={savedTick}
                          className={cn("h-4 w-4", isVendorSaved(p.id) && "fill-champagne-accent text-champagne-accent")}
                        />
                      </button>
                    </div>
                    <div className="flex flex-1 flex-col justify-center py-1">
                      <p className="eyebrow mb-1 text-champagne-accent">
                        {p.category} · Based in {p.region}
                      </p>
                      <h3 className="font-display text-[1.75rem] font-medium leading-tight">{p.name}</h3>
                      <p className="mt-1 line-clamp-1 text-sm text-ink-secondary">{p.tagline}</p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          {p.packages[0] && <PriceChip label={`From ${formatPrice(p.packages[0].priceFrom)}`} />}
                          {p.rating > 0 && (
                            <span className="flex items-center gap-1 text-xs text-ink-secondary">
                              <Star className="h-3 w-3 fill-champagne-accent text-champagne-accent" />
                              {p.rating.toFixed(1)}
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center justify-center rounded-full bg-champagne-accent px-5 py-2 text-xs font-semibold text-white transition-colors group-hover:bg-champagne-accent-hover sm:self-end">
                          Enquire
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28 lg:h-fit">
          <div className="space-y-2">
            {[
              { label: "Create a free planner", href: "/planner" },
              { label: "List your business", href: "/onboarding/1" },
              { label: "Browse your dashboard", href: "/dashboard" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center justify-between rounded-2xl border border-border-card bg-bg-surface px-4 py-3.5 text-sm font-medium text-ink-primary transition-colors hover:border-champagne-accent hover:text-champagne-accent"
              >
                {link.label}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ))}
          </div>

          {regionOptions.length > 0 && (
            <div className="rounded-2xl border border-border-card bg-bg-surface p-4">
              <p className="mb-3 text-xs font-medium uppercase tracking-wide text-ink-secondary">Popular regions</p>
              <div className="flex flex-wrap gap-2">
                {regionOptions.slice(0, 8).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRegionQuery(r)}
                    className="rounded-full bg-champagne-tint px-3 py-1.5 text-xs text-ink-primary transition-colors hover:text-champagne-accent"
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function DirectoryPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1400px] px-6 py-14">Loading…</div>}>
      <DirectoryContent />
    </Suspense>
  );
}
