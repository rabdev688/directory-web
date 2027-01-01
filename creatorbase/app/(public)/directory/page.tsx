"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Search, SlidersHorizontal, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getPublishedProfiles } from "@/lib/storage";
import type { Platform, Profile } from "@/lib/types";
import { NICHE_OPTIONS, PLATFORM_OPTIONS } from "@/lib/types";
import { CreatorCard } from "@/components/features/CreatorCard";
import { CreatorGridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { cn, formatFollowers } from "@/lib/utils";

const FOLLOWER_MAX = 600000;

type SortKey = "relevant" | "followers" | "engagement" | "newest";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "relevant", label: "Most relevant" },
  { key: "followers", label: "Followers: high to low" },
  { key: "engagement", label: "Engagement: high to low" },
  { key: "newest", label: "Newest profiles" },
];

function FilterCheck({
  checked,
  onChange,
  label,
  count,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  count?: number;
}) {
  return (
    <button
      onClick={onChange}
      className="group flex w-full items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-left transition-colors hover:bg-bg-base"
    >
      <span
        className={cn(
          "flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border transition-all",
          checked ? "border-ink-primary bg-ink-primary text-white" : "border-[#c9c9cd] bg-bg-surface group-hover:border-ink-primary/40"
        )}
      >
        {checked && <Check className="h-3 w-3" strokeWidth={3} />}
      </span>
      <span className="flex-1 text-sm text-ink-secondary group-hover:text-ink-primary">{label}</span>
      {count !== undefined && <span className="font-tabular text-[11px] text-ink-tertiary">{count}</span>}
    </button>
  );
}

function DirectoryContent() {
  const searchParams = useSearchParams();
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("relevant");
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
    setQuery("");
  }

  const activeFilterCount =
    platforms.length + niches.length + (minFollowers > 0 ? 1 : 0) + (minEngagement > 0 ? 1 : 0) + (query ? 1 : 0);

  const filtered = useMemo(() => {
    if (!profiles) return [];
    const q = query.trim().toLowerCase();
    const list = profiles.filter((p) => {
      if (q) {
        const haystack = [p.name, p.tagline, p.location, ...p.niche].join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (platforms.length && !p.platforms.some((pl) => platforms.includes(pl.platform))) return false;
      if (niches.length && !p.niche.some((n) => niches.includes(n))) return false;
      const maxFollowers = Math.max(...p.platforms.map((pl) => pl.followers));
      if (maxFollowers < minFollowers) return false;
      const maxEngagement = Math.max(...p.platforms.map((pl) => pl.engagementRate));
      if (maxEngagement < minEngagement) return false;
      return true;
    });

    if (sort === "followers") {
      return [...list].sort(
        (a, b) => Math.max(...b.platforms.map((pl) => pl.followers)) - Math.max(...a.platforms.map((pl) => pl.followers))
      );
    }
    if (sort === "engagement") {
      return [...list].sort(
        (a, b) =>
          Math.max(...b.platforms.map((pl) => pl.engagementRate)) -
          Math.max(...a.platforms.map((pl) => pl.engagementRate))
      );
    }
    if (sort === "newest") {
      return [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return list;
  }, [profiles, query, platforms, niches, minFollowers, minEngagement, sort]);

  const filterRail = (
    <div className="space-y-7">
      <div>
        <p className="eyebrow mb-2.5">Platform</p>
        <div>
          {PLATFORM_OPTIONS.map((p) => (
            <FilterCheck
              key={p}
              label={p}
              checked={platforms.includes(p)}
              onChange={() => togglePlatform(p)}
              count={profiles?.filter((pr) => pr.platforms.some((pl) => pl.platform === p)).length}
            />
          ))}
        </div>
      </div>

      <div className="border-t border-border-subtle pt-5">
        <p className="eyebrow mb-3">Niche</p>
        <div className="flex flex-wrap gap-2">
          {NICHE_OPTIONS.map((n) => (
            <button
              key={n}
              onClick={() => toggleNiche(n)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
                niches.includes(n)
                  ? "border-ink-primary bg-ink-primary text-white"
                  : "border-border-subtle bg-bg-surface text-ink-secondary hover:border-ink-primary/30 hover:text-ink-primary"
              )}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-border-subtle pt-5">
        <div className="mb-3 flex items-baseline justify-between">
          <p className="eyebrow">Min. followers</p>
          <p className="font-tabular text-xs font-semibold">{formatFollowers(minFollowers)}</p>
        </div>
        <input
          type="range"
          min={0}
          max={FOLLOWER_MAX}
          step={5000}
          value={minFollowers}
          onChange={(e) => setMinFollowers(Number(e.target.value))}
          className="w-full accent-[var(--color-signal-violet)]"
        />
        <div className="mt-1 flex justify-between text-[10px] text-ink-tertiary">
          <span>Any</span>
          <span>600K+</span>
        </div>
      </div>

      <div className="border-t border-border-subtle pt-5">
        <div className="mb-3 flex items-baseline justify-between">
          <p className="eyebrow">Min. engagement</p>
          <p className="font-tabular text-xs font-semibold">{minEngagement}%</p>
        </div>
        <input
          type="range"
          min={0}
          max={10}
          step={0.5}
          value={minEngagement}
          onChange={(e) => setMinEngagement(Number(e.target.value))}
          className="w-full accent-[var(--color-signal-violet)]"
        />
        <div className="mt-1 flex justify-between text-[10px] text-ink-tertiary">
          <span>Any</span>
          <span>10%</span>
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          onClick={clearFilters}
          className="w-full rounded-lg border border-border-subtle bg-bg-surface py-2.5 text-xs font-semibold text-ink-secondary transition-all hover:border-ink-primary/25 hover:text-ink-primary"
        >
          Clear {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""}
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1400px] px-6 pb-24 pt-12">
      <div className="mb-9 max-w-2xl">
        <p className="eyebrow mb-3">Directory</p>
        <h1 className="font-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.05]">
          Discover creators
        </h1>
        <p className="mt-3 text-[16px] leading-relaxed text-ink-secondary">
          Every profile carries verified audience data, engagement numbers and a published rate card — so your
          shortlist starts with facts.
        </p>
      </div>

      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-tertiary" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, niche or location…"
            aria-label="Search creators"
            className="w-full rounded-xl border border-border-subtle bg-bg-surface py-3 pl-10 pr-10 text-sm outline-none transition-all placeholder:text-ink-tertiary focus:border-signal-violet focus:ring-4 focus:ring-signal-violet/10"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-tertiary hover:bg-black/5 hover:text-ink-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Sort creators"
            className="flex-1 appearance-none rounded-xl border border-border-subtle bg-bg-surface bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%236b6b6b%22 stroke-width=%222.5%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22><polyline points=%226 9 12 15 18 9%22/></svg>')] bg-[length:12px] bg-[right_0.9rem_center] bg-no-repeat px-4 py-3 pr-10 text-sm font-medium outline-none transition-all focus:border-signal-violet focus:ring-4 focus:ring-signal-violet/10 sm:w-auto"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </select>

          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="relative flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-surface px-4 py-3 text-sm font-medium transition-all hover:border-ink-primary/25 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
            {activeFilterCount > 0 && (
              <span className="font-tabular flex h-5 min-w-5 items-center justify-center rounded-full bg-ink-primary px-1 text-[11px] font-semibold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <p className="font-tabular mb-5 text-sm text-ink-secondary">
        {profiles === null ? "Loading creators…" : `${filtered.length} creator${filtered.length === 1 ? "" : "s"} found`}
        {profiles !== null && filtered.length > 0 && (
          <span className="text-ink-tertiary"> · sorted by {SORT_OPTIONS.find((o) => o.key === sort)?.label.toLowerCase()}</span>
        )}
      </p>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[264px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-border-subtle bg-bg-surface p-5">{filterRail}</div>
        </aside>

        <div>
          {error && <ErrorState onRetry={load} />}
          {!error && profiles === null && <CreatorGridSkeleton />}
          {!error && profiles !== null && filtered.length === 0 && (
            <EmptyState
              title="No creators match this search."
              description="Try loosening the follower or engagement thresholds, or clear the filters to start over."
              actionLabel="Clear all filters"
              onAction={clearFilters}
            />
          )}
          {!error && filtered.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <CreatorCard key={p.id} profile={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter sheet */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col bg-bg-base lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-border-subtle bg-bg-surface px-5 py-4">
              <div className="flex items-center gap-2">
                <p className="font-display font-semibold">Filters</p>
                {activeFilterCount > 0 && (
                  <span className="font-tabular rounded-full bg-ink-primary px-2 py-0.5 text-[11px] font-semibold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </div>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded-full p-1.5 text-ink-secondary hover:bg-black/5 hover:text-ink-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">{filterRail}</div>

            <div className="sticky bottom-0 border-t border-border-subtle bg-bg-surface p-4">
              <Button className="w-full" size="lg" onClick={() => setMobileFiltersOpen(false)}>
                Show {filtered.length} result{filtered.length === 1 ? "" : "s"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function DirectoryPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1400px] px-6 py-12">
          <CreatorGridSkeleton />
        </div>
      }
    >
      <DirectoryContent />
    </Suspense>
  );
}
