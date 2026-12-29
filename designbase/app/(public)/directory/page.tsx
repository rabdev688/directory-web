"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, MapPin, Search, X } from "lucide-react";
import { getPublishedProfiles } from "@/lib/storage";
import type { Discipline, Profile } from "@/lib/types";
import { DISCIPLINE_OPTIONS } from "@/lib/types";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Select } from "@/components/ui/Select";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { StudioCard } from "@/components/directory/StudioCard";
import { MorphDialog } from "@/components/effects/MorphDialog";
import { OverlappingSlider, type OverlappingSliderItem } from "@/components/effects/OverlappingSlider";
import { SplitText, ShimmerText } from "@/components/effects/TextEffect";
import { cn } from "@/lib/utils";

interface Filters {
  discipline: Discipline | "";
  region: string;
  query: string;
}

function filtersFromSearch(params: { get(name: string): string | null }): Filters {
  const d = params.get("discipline");
  return {
    discipline: DISCIPLINE_OPTIONS.includes(d as Discipline) ? (d as Discipline) : "",
    region: params.get("region") ?? "",
    query: params.get("q") ?? "",
  };
}

/** Varying heights so the grid reads as honest masonry, not a wall of clones. */
const ASPECTS = ["4 / 5", "1 / 1", "5 / 6", "3 / 4", "4 / 3", "3 / 5"];

function aspectFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return ASPECTS[hash % ASPECTS.length];
}

function cityOf(profile: Profile) {
  return profile.location ? `${profile.location.city}, ${profile.location.region}` : "Remote";
}

function WallSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="columns-2 gap-3 sm:gap-4 md:columns-3 xl:columns-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass mb-3 break-inside-avoid rounded-card p-2.5 sm:mb-4">
          <div
            className="w-full animate-pulse rounded-tile bg-white/50"
            style={{ aspectRatio: ASPECTS[i % ASPECTS.length] }}
          />
          <div className="space-y-2 px-1.5 pb-1 pt-3.5">
            <div className="h-3 w-2/3 animate-pulse rounded-full bg-white/55" />
            <div className="h-4 w-1/2 animate-pulse rounded-full bg-white/55" />
          </div>
        </div>
      ))}
    </div>
  );
}

function DisciplineTab({
  active,
  onClick,
  label,
  count,
  reduce,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count?: number;
  reduce: boolean | null;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "relative shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors duration-300",
        active ? "text-white" : "text-ink-soft hover:text-ink"
      )}
    >
      {active &&
        (reduce ? (
          <span className="absolute inset-0 rounded-full bg-ink" aria-hidden="true" />
        ) : (
          <motion.span
            layoutId="directory-pill"
            className="absolute inset-0 rounded-full bg-ink"
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            aria-hidden="true"
          />
        ))}
      <span className="relative z-10">{label}</span>
      {count !== undefined && (
        <span className={cn("tabular relative z-10 ml-1.5 text-[11px]", active ? "text-white/60" : "text-ink-soft/60")}>
          {count}
        </span>
      )}
    </button>
  );
}

function DirectoryContent() {
  const searchParams = useSearchParams();
  const reduce = useReducedMotion();

  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [quickLook, setQuickLook] = useState<Profile | null>(null);
  const [filters, setFilters] = useState<Filters>(() => filtersFromSearch(searchParams));

  const load = () => setReloadKey((k) => k + 1);

  // In-app links to /directory (navbar, footer, …) soft-navigate; adopt their query
  // so switching rooms from the menu updates the wall while the page stays mounted.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = e.target instanceof Element ? e.target : null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href^="/directory"]');
      if (!anchor) return;
      const href = anchor.getAttribute("href") ?? "";
      const q = href.indexOf("?");
      setFilters(filtersFromSearch(new URLSearchParams(q >= 0 ? href.slice(q + 1) : "")));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    getPublishedProfiles()
      .then((p) => {
        setProfiles(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  function applyFilters(next: Filters) {
    setFilters(next);
    const params = new URLSearchParams();
    if (next.discipline) params.set("discipline", next.discipline);
    if (next.region) params.set("region", next.region);
    if (next.query.trim()) params.set("q", next.query.trim());
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `/directory?${qs}` : "/directory");
  }

  const regions = useMemo(() => {
    if (!profiles) return [];
    return Array.from(new Set(profiles.filter((p) => p.location).map((p) => p.location!.region))).sort();
  }, [profiles]);

  const disciplineCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const d of DISCIPLINE_OPTIONS) counts[d] = profiles?.filter((p) => p.discipline === d).length ?? 0;
    return counts;
  }, [profiles]);

  const filtered = useMemo(() => {
    if (!profiles) return [];
    const tokens = filters.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return profiles.filter((p) => {
      if (filters.discipline && p.discipline !== filters.discipline) return false;
      if (filters.region && p.location?.region !== filters.region) return false;
      if (tokens.length === 0) return true;
      const haystack = [
        p.name,
        p.tagline,
        p.discipline,
        p.location?.city ?? "",
        p.location?.region ?? "",
        ...p.projectGalleries.map((g) => g.title),
      ]
        .join(" ")
        .toLowerCase();
      return tokens.every((t) => haystack.includes(t));
    });
  }, [profiles, filters]);

  const allRow: OverlappingSliderItem[] = useMemo(
    () =>
      (profiles ?? []).map((p) => ({
        key: p.id,
        image: p.heroImageUrl,
        label: p.name,
        eyebrow: p.discipline,
        meta: cityOf(p),
        href: `/profile/${p.slug}`,
      })),
    [profiles]
  );

  const hasFilters = Boolean(filters.discipline || filters.region || filters.query.trim());

  function clearFilters() {
    applyFilters({ discipline: "", region: "", query: "" });
  }

  return (
    <div className="pb-20 sm:pb-28">
      {/* Masthead */}
      <div className="wrap pt-7 sm:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <p className="glass-chip meta inline-flex items-center gap-2 px-3.5 py-1.5 text-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Directory
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.7rem,7.6vw,6.6rem)] leading-[0.9] tracking-[-0.055em]">
              <SplitText text="Every" /> <ShimmerText>studio.</ShimmerText>
            </h1>
          </div>
          <p className="tabular pb-1.5 text-sm font-medium text-ink-soft" aria-live="polite">
            {profiles === null
              ? "Loading studios…"
              : error
                ? "Directory unavailable"
                : `${String(filtered.length).padStart(2, "0")} of ${String(profiles.length).padStart(2, "0")} studios`}
          </p>
        </div>
      </div>

      {/* All studios, side by side — a draggable shelf above the wall */}
      {!error && allRow.length > 0 && (
        <section aria-label="All studios side by side" className="mt-7 sm:mt-9">
          <div className="wrap flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h2 className="font-display text-[clamp(1.6rem,2.8vw,2.2rem)] leading-none tracking-[-0.045em]">
              Side by side.
            </h2>
            <p className="meta">All {allRow.length} studios in a row — drag, or use the arrows</p>
          </div>
          <div className="wrap mt-1 sm:mt-2">
            <OverlappingSlider compact items={allRow} label="All studios side by side" />
          </div>
        </section>
      )}

      {/* Floating filter bar */}
      <div className="wrap mt-6 sm:mt-8">
        <div className="glass-strong sticky top-[68px] z-30 rounded-panel p-2.5 sm:top-[74px] sm:p-3">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-3">
            <div className="relative w-full lg:w-60 lg:shrink-0">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <label htmlFor="directory-search" className="sr-only">
                Search studios
              </label>
              <input
                id="directory-search"
                type="search"
                value={filters.query}
                onChange={(e) => applyFilters({ ...filters, query: e.target.value })}
                placeholder="Search studios or cities"
                className="glass-inset h-11 w-full rounded-full pl-10 pr-9 text-sm text-ink outline-none transition-[box-shadow,background-color] duration-300 placeholder:text-ink-soft/60 focus:bg-white/80 focus:shadow-[0_0_0_3px_rgba(37,55,216,0.22)]"
              />
              {filters.query && (
                <button
                  type="button"
                  onClick={() => applyFilters({ ...filters, query: "" })}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-white/70 hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              )}
            </div>

            <div
              className="no-scrollbar -mx-1 flex flex-1 items-center gap-0.5 overflow-x-auto rounded-full bg-white/35 p-1"
              role="group"
              aria-label="Filter by discipline"
            >
              <DisciplineTab
                active={filters.discipline === ""}
                onClick={() => applyFilters({ ...filters, discipline: "" })}
                label="All"
                count={profiles?.length}
                reduce={reduce}
              />
              {DISCIPLINE_OPTIONS.map((d) => (
                <DisciplineTab
                  key={d}
                  active={filters.discipline === d}
                  onClick={() => applyFilters({ ...filters, discipline: filters.discipline === d ? "" : d })}
                  label={d}
                  count={profiles ? disciplineCounts[d] : undefined}
                  reduce={reduce}
                />
              ))}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div className="w-40">
                <Select
                  value={filters.region}
                  onChange={(e) => applyFilters({ ...filters, region: e.target.value })}
                  aria-label="Filter by region"
                  className="h-11 rounded-full text-[13px]"
                >
                  <option value="">All regions</option>
                  {regions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </Select>
              </div>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="shrink-0 cursor-pointer rounded-full px-3 py-2 text-[13px] font-medium text-accent transition-colors hover:bg-white/55"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="wrap mt-5 sm:mt-7">
        {error && <ErrorState onRetry={load} />}

        {!error && profiles === null && <WallSkeleton count={8} />}

        {!error && profiles !== null && filtered.length === 0 && (
          <EmptyState
            title="No studios match that yet."
            description="Try a wider discipline, another region, or a shorter search."
            actionLabel="Clear filters"
            onAction={clearFilters}
          />
        )}

        {!error && filtered.length > 0 && (
          <div className="columns-2 gap-3 sm:gap-4 md:columns-3 xl:columns-4">
            {filtered.map((p, i) => (
              <motion.div
                key={p.id}
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  reduce
                    ? { duration: 0.01 }
                    : { type: "spring", stiffness: 210, damping: 26, mass: 0.9, delay: Math.min(i * 0.02, 0.18) }
                }
                className="mb-3 break-inside-avoid sm:mb-4"
              >
                <StudioCard
                  profile={p}
                  number={i + 1}
                  aspect={aspectFor(p.id)}
                  layoutId={`studio-morph-${p.id}`}
                  morphOpen={quickLook?.id === p.id}
                  onQuickLook={() => setQuickLook(p)}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <MorphDialog
        open={!!quickLook}
        layoutId={quickLook ? `studio-morph-${quickLook.id}` : "studio-morph"}
        title={quickLook ? `Quick look — ${quickLook.name}` : "Quick look"}
        onClose={() => setQuickLook(null)}
      >
        {quickLook && (
          <div>
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-tile bg-stage-deep">
              <Image
                src={quickLook.heroImageUrl}
                alt={`${quickLook.name} — ${quickLook.discipline}`}
                fill
                sizes="(min-width: 640px) 576px, 92vw"
                className="object-cover"
              />
              <span className="glass-chip meta absolute left-3 top-3 px-3 py-1.5 text-ink">
                {quickLook.discipline}
              </span>
            </div>

            <div className="px-2 pb-2 pt-5 sm:px-3 sm:pb-3">
              <p className="meta flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                {cityOf(quickLook)}
              </p>
              <h2 className="mt-1.5 font-display text-[clamp(1.7rem,3vw,2.4rem)] leading-[1.02] tracking-[-0.045em]">
                {quickLook.name}
              </h2>
              <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-ink-soft">{quickLook.tagline}</p>

              <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="rounded-tile bg-white/50 px-3.5 py-3">
                  <dt className="meta">Pricing</dt>
                  <dd className="mt-0.5 text-sm font-semibold capitalize">{quickLook.pricingBasis.replace("-", " ")}</dd>
                </div>
                <div className="rounded-tile bg-white/50 px-3.5 py-3">
                  <dt className="meta">Replies</dt>
                  <dd className="tabular mt-0.5 text-sm font-semibold">{quickLook.responseTimeHours}h</dd>
                </div>
                <div className="rounded-tile bg-white/50 px-3.5 py-3">
                  <dt className="meta">Founded</dt>
                  <dd className="tabular mt-0.5 text-sm font-semibold">{quickLook.foundedYear}</dd>
                </div>
                <div className="rounded-tile bg-white/50 px-3.5 py-3">
                  <dt className="meta">Client notes</dt>
                  <dd className="tabular mt-0.5 text-sm font-semibold">
                    {quickLook.reviewCount > 0 ? `${quickLook.rating.toFixed(1)} · ${quickLook.reviewCount}` : "New"}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <Link
                  href={`/profile/${quickLook.slug}`}
                  className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition-[transform,background-color] duration-300 ease-out-soft hover:-translate-y-0.5 hover:bg-accent"
                >
                  Open full profile
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={1.75}
                  />
                </Link>
                <ArrowLink href={`/profile/${quickLook.slug}#enquire`} tone="ink">
                  Send a brief
                </ArrowLink>
              </div>
            </div>
          </div>
        )}
      </MorphDialog>
    </div>
  );
}

export default function DirectoryPage() {
  return (
    <Suspense
      fallback={
        <div className="wrap pb-24 pt-14">
          <WallSkeleton count={8} />
        </div>
      }
    >
      <DirectoryContent />
    </Suspense>
  );
}
