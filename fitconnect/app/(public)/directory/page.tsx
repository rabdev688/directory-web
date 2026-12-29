"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { getPublishedProfiles } from "@/lib/storage";
import type { DeliveryMode, Profile } from "@/lib/types";
import { SPECIALTY_OPTIONS } from "@/lib/types";
import { ProfileGridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { TiltCard } from "@/components/ui/TiltCard";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

const MODE_OPTIONS: { value: DeliveryMode; label: string }[] = [
  { value: "in-person", label: "In-Person" },
  { value: "online", label: "Online" },
  { value: "hybrid", label: "Hybrid" },
];

function DirectoryContent() {
  const searchParams = useSearchParams();
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [specialties, setSpecialties] = useState<string[]>(() => {
    const s = searchParams.get("specialty");
    return s ? [s] : [];
  });
  const [modes, setModes] = useState<DeliveryMode[]>(() => {
    const m = searchParams.get("mode");
    return m === "online" ? ["online"] : [];
  });
  const [maxPrice, setMaxPrice] = useState(650);

  const [reloadKey, setReloadKey] = useState(0);
  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getPublishedProfiles()
      .then((p) => {
        setProfiles(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  function toggleSpecialty(s: string) {
    setSpecialties((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  function toggleMode(m: DeliveryMode) {
    setModes((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
  }

  function clearFilters() {
    setSpecialties([]);
    setModes([]);
    setMaxPrice(650);
  }

  const filtered = useMemo(() => {
    if (!profiles) return [];
    return profiles.filter((p) => {
      if (specialties.length && !specialties.some((s) => p.specialties.includes(s))) return false;
      if (modes.length && !modes.includes(p.deliveryMode)) return false;
      const minPrice = Math.min(...p.pricing.map((pr) => pr.price), Infinity);
      if (minPrice !== Infinity && minPrice > maxPrice) return false;
      return true;
    });
  }, [profiles, specialties, modes, maxPrice]);

  const hasActiveFilters = specialties.length > 0 || modes.length > 0 || maxPrice < 650;

  const FilterPanel = (
    <div className="space-y-7">
      <div>
        <h3 className="mb-3 font-stat text-xs uppercase tracking-wider text-text-muted">
          Max Price ${maxPrice}
        </h3>
        <input
          type="range"
          min={25}
          max={650}
          step={25}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[var(--color-neon-lime)]"
        />
      </div>

      <div>
        <h3 className="mb-3 font-stat text-xs uppercase tracking-wider text-text-muted">Delivery Mode</h3>
        <div className="flex flex-wrap gap-2">
          {MODE_OPTIONS.map((m) => (
            <button
              key={m.value}
              onClick={() => toggleMode(m.value)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors",
                modes.includes(m.value)
                  ? "border-neon-magenta bg-neon-magenta/10 text-neon-magenta"
                  : "border-border-subtle text-text-muted hover:text-text-primary"
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-stat text-xs uppercase tracking-wider text-text-muted">Specialties</h3>
        <div className="flex flex-wrap gap-2">
          {SPECIALTY_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => toggleSpecialty(s)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                specialties.includes(s)
                  ? "border-neon-cyan bg-neon-cyan/10 text-neon-cyan"
                  : "border-border-subtle text-text-muted hover:text-text-primary"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={clearFilters} className="w-full">
          Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Find Your Trainer</h1>
          <p className="mt-2 text-sm text-text-muted">
            {profiles === null ? "Loading…" : `${filtered.length} of ${profiles.length} pros match your filters`}
          </p>
        </div>
        <Button variant="secondary" size="sm" className="sm:hidden" onClick={() => setMobileFiltersOpen(true)}>
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-[260px_1fr]">
        <aside className="hidden sm:block">
          <div className="sticky top-24 rounded-[12px] border border-border-subtle bg-bg-surface p-5">
            {FilterPanel}
          </div>
        </aside>

        <div>
          {error && <ErrorState onRetry={load} />}

          {!error && profiles === null && <ProfileGridSkeleton count={6} />}

          {!error && profiles !== null && filtered.length === 0 && (
            <EmptyState
              title="No matches yet — try widening your search."
              description="Nobody fits every one of these filters right now. Loosen the price cap or drop a specialty tag."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          )}

          {!error && filtered.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filtered.map((p, i) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 36, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, delay: Math.min(i, 8) * 0.05 } }}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
                    transition={{ layout: { type: "spring", stiffness: 260, damping: 28 } }}
                  >
                    <TiltCard>
                      <Link
                        href={`/profile/${p.slug}`}
                        className="group block p-4 outline-none"
                      >
                        <div className="relative mb-4 h-40 w-full overflow-hidden rounded-[8px]">
                          <Image
                            src={p.heroImageUrl}
                            alt={p.name}
                            fill
                            loading={i < 3 ? "eager" : "lazy"}
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                            sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                          />
                        </div>
                        <div className="mb-2 flex items-start justify-between gap-2">
                          <h3 className="font-display font-bold group-hover:text-neon-lime">{p.name}</h3>
                          <span className="font-stat shrink-0 text-xs text-neon-lime">★ {p.rating.toFixed(1)}</span>
                        </div>
                        <p className="mb-3 line-clamp-2 text-xs text-text-muted">{p.tagline}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {p.specialties.slice(0, 2).map((s) => (
                            <Badge key={s} color="magenta">
                              {s}
                            </Badge>
                          ))}
                          <Badge color="cyan">{p.location ? p.location.city : "Online"}</Badge>
                        </div>
                      </Link>
                    </TiltCard>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileFiltersOpen(false)}
            className="fixed inset-0 z-[85] flex items-end bg-black/70 sm:hidden"
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] w-full overflow-y-auto rounded-t-[16px] border-t border-border-subtle bg-bg-surface-raised px-5 pt-5"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Filters</h2>
                <button onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters">
                  <X className="h-5 w-5 text-text-muted" />
                </button>
              </div>
              {FilterPanel}
              <div className="sticky bottom-0 -mx-5 mt-6 border-t border-border-subtle bg-bg-surface-raised p-4">
                <Button className="w-full" onClick={() => setMobileFiltersOpen(false)}>
                  Apply Filters
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function DirectoryPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8"><ProfileGridSkeleton /></div>}>
      <DirectoryContent />
    </Suspense>
  );
}
