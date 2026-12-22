"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { SlidersHorizontal, X, Star } from "lucide-react";
import { getPublishedProfiles } from "@/lib/storage";
import type { Profile, ServiceType } from "@/lib/types";
import { SERVICE_TYPE_OPTIONS, SPECIES_OPTIONS } from "@/lib/types";
import { SpeciesPill } from "@/components/ui/Badge";
import { ProfileGridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

function DirectoryContent() {
  const searchParams = useSearchParams();
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>(() => {
    const s = searchParams.get("service");
    return s ? [s as ServiceType] : [];
  });
  const [species, setSpecies] = useState<string[]>([]);
  const [minRating, setMinRating] = useState(0);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getPublishedProfiles()
      .then((p) => {
        setProfiles(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  function toggleServiceType(s: ServiceType) {
    setServiceTypes((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  function toggleSpecies(s: string) {
    setSpecies((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  function clearFilters() {
    setServiceTypes([]);
    setSpecies([]);
    setMinRating(0);
  }

  const filtered = useMemo(() => {
    if (!profiles) return [];
    return profiles.filter((p) => {
      if (serviceTypes.length && !p.serviceTypes.some((s) => serviceTypes.includes(s))) return false;
      if (species.length && !p.speciesCovered.some((s) => species.includes(s))) return false;
      if (p.rating < minRating) return false;
      return true;
    });
  }, [profiles, serviceTypes, species, minRating]);

  const filterPanel = (
    <div className="space-y-7">
      <div>
        <p className="mb-3 text-sm font-semibold">Service type</p>
        <div className="flex flex-wrap gap-2">
          {SERVICE_TYPE_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => toggleServiceType(s)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                serviceTypes.includes(s) ? "bg-coral-primary text-white" : "bg-sand-surface text-ink-secondary"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-3 text-sm font-semibold">Species</p>
        <div className="flex flex-wrap gap-2">
          {SPECIES_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => toggleSpecies(s)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                species.includes(s) ? "bg-sky-tertiary text-[#1f4b58]" : "bg-sand-surface text-ink-secondary"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-3 text-sm font-semibold">Min. rating: {minRating.toFixed(1)}★</p>
        <input
          type="range"
          min={0}
          max={5}
          step={0.5}
          value={minRating}
          onChange={(e) => setMinRating(Number(e.target.value))}
          className="w-full accent-[var(--color-coral-primary)]"
        />
      </div>
      <Button variant="ghost" size="sm" onClick={clearFilters}>
        Clear all filters
      </Button>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl">Find Care Nearby</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {profiles === null ? "Loading…" : `${filtered.length} great matches`}
          </p>
        </div>
        <button
          onClick={() => setMobileFiltersOpen(true)}
          className="flex items-center gap-2 rounded-full bg-bg-surface px-4 py-2.5 text-sm font-semibold shadow-[0_4px_16px_rgba(59,46,42,0.08)] sm:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-[240px_1fr]">
        <aside className="card-soft hidden h-fit bg-bg-surface p-6 sm:block">{filterPanel}</aside>

        <div>
          {error && <ErrorState onRetry={load} />}
          {!error && profiles === null && <ProfileGridSkeleton />}
          {!error && profiles !== null && filtered.length === 0 && (
            <EmptyState
              title="No matches yet — try widening your search."
              description="Loosen a filter or two and we'll find someone great."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          )}
          {!error && filtered.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <Link key={p.id} href={`/profile/${p.slug}`} className="card-soft block overflow-hidden bg-bg-surface">
                  <div className="relative h-40 w-full">
                    <Image src={p.heroImageUrl} alt={p.name} fill className="object-cover" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                  </div>
                  <div className="p-5">
                    <div className="mb-1 flex items-center justify-between">
                      <p className="font-display font-semibold">{p.name}</p>
                      {p.rating > 0 && (
                        <span className="flex items-center gap-1 text-xs font-semibold text-ink-secondary">
                          <Star className="h-3.5 w-3.5 fill-coral-primary text-coral-primary" />
                          {p.rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <p className="mb-3 text-xs text-ink-secondary">
                      {p.location.city}, {p.location.region}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {p.speciesCovered.slice(0, 3).map((s) => (
                        <SpeciesPill key={s} label={s} />
                      ))}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile bottom sheet */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:hidden">
          <div className="absolute inset-0 bg-ink-primary/30" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative max-h-[85vh] w-full overflow-y-auto rounded-t-[32px] bg-bg-base p-6 pb-28">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-display text-lg font-semibold">Filters</p>
              <button onClick={() => setMobileFiltersOpen(false)} className="rounded-full p-1.5 hover:bg-sand-surface">
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterPanel}
            <div className="fixed inset-x-0 bottom-0 bg-bg-surface p-4 shadow-[0_-4px_16px_rgba(59,46,42,0.1)]">
              <Button className="w-full" onClick={() => setMobileFiltersOpen(false)}>
                Show {filtered.length} results
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DirectoryPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1320px] px-6 py-12"><ProfileGridSkeleton /></div>}>
      <DirectoryContent />
    </Suspense>
  );
}
