"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Heart } from "lucide-react";
import { getPublishedProfiles } from "@/lib/storage";
import { CATEGORY_OPTIONS, type Category, type Profile } from "@/lib/types";
import { AvailabilityBadge } from "@/components/ui/Badge";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { SidePanel } from "@/components/ui/SidePanel";
import { FilterBar, EMPTY_DIRECTORY_FILTERS, type DirectoryFilters } from "@/components/directory/FilterBar";
import { SupplierCard } from "@/components/directory/SupplierCard";
import { SupplierRow } from "@/components/directory/SupplierRow";
import { useFavorites } from "@/lib/useFavorites";
import { useToast } from "@/components/ui/Toast";
import { cn, quoteContext } from "@/lib/utils";

const SPANS = [
  "sm:col-span-2 lg:col-span-7",
  "sm:col-span-2 lg:col-span-5",
  "sm:col-span-1 lg:col-span-4",
  "sm:col-span-1 lg:col-span-4",
  "sm:col-span-1 lg:col-span-4",
];

function DirectoryContent() {
  const searchParams = useSearchParams();
  const reduce = useReducedMotion();
  const { favorites, isFavorite, toggle } = useFavorites();
  const { show } = useToast();

  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const initialisedUrl = useRef(false);
  const [preview, setPreview] = useState<Profile | null>(null);

  const [filters, setFilters] = useState<DirectoryFilters>(() => {
    const category = searchParams.get("category");
    return {
      ...EMPTY_DIRECTORY_FILTERS,
      query: searchParams.get("q") ?? "",
      category: (CATEGORY_OPTIONS as readonly string[]).includes(category ?? "") ? (category as Category) : "",
      region: searchParams.get("region") ?? "",
      occasion: (searchParams.get("occasion") as DirectoryFilters["occasion"]) ?? "",
      savedOnly: searchParams.get("saved") === "1",
    };
  });

  useEffect(() => {
    getPublishedProfiles()
      .then((p) => {
        setProfiles(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  // Keep the URL shareable without triggering a navigation on every keystroke.
  useEffect(() => {
    if (!initialisedUrl.current) {
      initialisedUrl.current = true;
      return;
    }
    const params = new URLSearchParams();
    if (filters.query) params.set("q", filters.query);
    if (filters.category) params.set("category", filters.category);
    if (filters.region) params.set("region", filters.region);
    if (filters.occasion) params.set("occasion", filters.occasion);
    if (filters.savedOnly) params.set("saved", "1");
    const query = params.toString();
    window.history.replaceState(null, "", query ? `/directory?${query}` : "/directory");
  }, [filters]);

  function updateFilters(patch: Partial<DirectoryFilters>) {
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  function clearFilters() {
    setFilters({ ...EMPTY_DIRECTORY_FILTERS, sort: filters.sort, view: filters.view });
  }

  function togglePreviewFavorite(p: Profile) {
    toggle(p.id);
    show(isFavorite(p.id) ? `${p.name} removed from your shortlist.` : `${p.name} saved to your shortlist.`);
  }

  const regions = useMemo(() => {
    if (!profiles) return [];
    return Array.from(new Set(profiles.map((p) => p.region))).sort((a, b) => a.localeCompare(b));
  }, [profiles]);

  const categoryCounts = useMemo(() => {
    const counts = Object.fromEntries(CATEGORY_OPTIONS.map((c) => [c, 0])) as Record<Category, number>;
    for (const p of profiles ?? []) counts[p.category] += 1;
    return counts;
  }, [profiles]);

  const filtered = useMemo(() => {
    if (!profiles) return [];
    const q = filters.query.trim().toLowerCase();
    const list = profiles.filter((p) => {
      if (filters.category && p.category !== filters.category) return false;
      if (filters.region && p.region !== filters.region) return false;
      if (filters.occasion && !p.occasions.includes(filters.occasion)) return false;
      if (filters.availability && p.availabilityStatus !== filters.availability) return false;
      if (filters.quoteBasis && p.quoteBasis !== filters.quoteBasis) return false;
      if (filters.savedOnly && !favorites.includes(p.id)) return false;
      if (q) {
        const haystack = [
          p.name,
          p.tagline,
          p.capabilitySummary,
          p.region,
          p.category,
          ...p.highlights,
          ...p.equipmentInventory.map((item) => item.item),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const priceOf = (p: Profile) => (p.startingPrice > 0 ? p.startingPrice : Number.POSITIVE_INFINITY);
    return [...list].sort((a, b) => {
      switch (filters.sort) {
        case "name":
          return a.name.localeCompare(b.name);
        case "price-low":
          return priceOf(a) - priceOf(b) || b.rating - a.rating;
        case "price-high":
          return priceOf(b) - priceOf(a) || b.rating - a.rating;
        default:
          return b.rating - a.rating || b.reviewCount - a.reviewCount;
      }
    });
  }, [profiles, filters, favorites]);

  return (
    <div className="wrap pb-20 pt-32 sm:pb-24 sm:pt-36">
      <div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
        <div>
          <p className="eyebrow">
            Directory / {profiles ? String(profiles.length).padStart(2, "0") : "—"} suppliers / 6 disciplines
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.7rem,5.8vw,4.9rem)] leading-[0.92] tracking-[-0.045em] text-ink">
            The directory.
          </h1>
        </div>
        <p className="max-w-[30ch] text-[13.5px] leading-relaxed text-ink-dim sm:pb-1.5 sm:text-right">
          Reviewed venues, caterers, crews and performers — compared on the facts that carry a room.
        </p>
      </div>

      <FilterBar
        filters={filters}
        onChange={updateFilters}
        onClear={clearFilters}
        regions={regions}
        categoryCounts={categoryCounts}
        savedCount={favorites.length}
        shown={filtered.length}
        total={profiles?.length ?? 0}
        loading={profiles === null && !error}
      />

      <div className="mt-9">
        {error && <ErrorState onRetry={() => setReloadKey((k) => k + 1)} />}

        {!error && profiles === null && (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-12" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <CardSkeleton
                key={i}
                aspect={i < 2 ? "aspect-[16/10]" : "aspect-[4/3]"}
                className={SPANS[Math.min(i, SPANS.length - 1)]}
              />
            ))}
          </div>
        )}

        {!error && profiles !== null && filtered.length === 0 && (
          <EmptyState
            title="No suppliers match this combination."
            description={
              filters.savedOnly && favorites.length === 0
                ? "Your shortlist is empty. Browse the directory and tap the heart on any supplier to save it here."
                : "Adjust the filters or clear them to see all suppliers in the directory."
            }
            actionLabel={filters.savedOnly && favorites.length === 0 ? "Show all suppliers" : "Clear filters"}
            onAction={clearFilters}
          />
        )}

        {!error && profiles !== null && filtered.length > 0 && filters.view === "grid" && (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-x-7 lg:gap-y-12">
            {filtered.map((p, i) => {
              const isFeature = i < 2;
              const slot = isFeature ? i : 2 + (i % 3);
              return (
                <motion.div
                  key={p.id}
                  layout={reduce ? false : true}
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(SPANS[slot], isFeature && "lg:h-[486px]")}
                >
                  <SupplierCard
                    profile={p}
                    featured={isFeature}
                    aspect="aspect-[4/3]"
                    index={String(i + 1).padStart(2, "0")}
                    sizes={
                      isFeature
                        ? "(min-width: 1024px) 56vw, 100vw"
                        : "(min-width: 1024px) 32vw, (min-width: 640px) 50vw, 100vw"
                    }
                    priority={isFeature}
                    className="h-full"
                    onOpen={setPreview}
                  />
                </motion.div>
              );
            })}
          </div>
        )}

        {!error && profiles !== null && filtered.length > 0 && filters.view === "list" && (
          <div className="border-t border-ink/12">
            {filtered.map((p) => (
              <SupplierRow key={p.id} profile={p} onOpen={setPreview} />
            ))}
          </div>
        )}
      </div>

      <SidePanel
        open={!!preview}
        onClose={() => setPreview(null)}
        title={preview?.name ?? ""}
        eyebrow={preview ? `${preview.category} / ${preview.region}` : undefined}
        footer={
          preview ? (
            <div className="flex items-center gap-2">
              <Link
                href={`/profile/${preview.slug}`}
                className="pill-primary h-11 flex-1 px-4 text-[13px] font-semibold"
              >
                Open full profile
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => togglePreviewFavorite(preview)}
                aria-pressed={isFavorite(preview.id)}
                className="pill-outline h-11 cursor-pointer px-4 text-[13px] font-medium"
              >
                <Heart
                  className={`h-3.5 w-3.5 ${isFavorite(preview.id) ? "fill-bronze text-bronze" : ""}`}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                {isFavorite(preview.id) ? "Saved" : "Save"}
              </button>
            </div>
          ) : null
        }
      >
        {preview && (
          <div>
            <div className="media-frame relative aspect-[16/10] overflow-hidden rounded-[22px] bg-surface-2">
              <Image
                src={preview.heroImageUrl}
                alt={`${preview.name} — ${preview.tagline}`}
                fill
                sizes="(min-width: 640px) 576px, 100vw"
                className="object-cover"
              />
            </div>

            <p className="mt-5 text-[14px] leading-relaxed text-ink-dim">{preview.tagline}</p>

            <dl className="mt-6 grid grid-cols-3 gap-5 border-y border-ink/10 py-5">
              <div>
                <dt className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-mute">Quote</dt>
                <dd className="mt-1.5 text-[12.5px] font-medium leading-snug text-ink">{quoteContext(preview)}</dd>
              </div>
              <div>
                <dt className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-mute">Rating</dt>
                <dd className="tabular mt-1.5 text-[12.5px] font-medium leading-snug text-ink">
                  {preview.rating > 0 ? `${preview.rating.toFixed(1)} (${preview.reviewCount})` : "New listing"}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-mute">Status</dt>
                <dd className="mt-1.5">
                  <AvailabilityBadge status={preview.availabilityStatus} />
                </dd>
              </div>
            </dl>

            {preview.highlights.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Highlights">
                {preview.highlights.slice(0, 4).map((h) => (
                  <li
                    key={h}
                    className="inline-flex items-center rounded-full border border-ink/12 bg-ink/[0.025] px-3 py-1.5 font-mono text-[10.5px] leading-none text-ink-dim"
                  >
                    {h}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </SidePanel>
    </div>
  );
}

export default DirectoryContent;
