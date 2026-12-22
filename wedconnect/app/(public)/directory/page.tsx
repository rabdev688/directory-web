"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Star, SlidersHorizontal } from "lucide-react";
import { getPublishedProfiles } from "@/lib/storage";
import { CATEGORY_OPTIONS } from "@/lib/types";
import type { Category, Profile } from "@/lib/types";
import { PriceChip } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { ProfileGridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { cn, formatPrice } from "@/lib/utils";

function DirectoryContent() {
  const searchParams = useSearchParams();

  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [category, setCategory] = useState<Category | "">((searchParams.get("category") as Category) ?? "");
  const [region, setRegion] = useState(searchParams.get("region") ?? "");
  const [minGuests, setMinGuests] = useState("");

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getPublishedProfiles()
      .then((p) => {
        setProfiles(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  const regionOptions = useMemo(() => (profiles ? Array.from(new Set(profiles.map((p) => p.region))).sort() : []), [profiles]);

  const filtered = useMemo(() => {
    if (!profiles) return [];
    return profiles.filter((p) => {
      if (category && p.category !== category) return false;
      if (region && p.region !== region) return false;
      if (minGuests && (!p.capacity || p.capacity.max < Number(minGuests))) return false;
      return true;
    });
  }, [profiles, category, region, minGuests]);

  function clearFilters() {
    setCategory("");
    setRegion("");
    setMinGuests("");
  }

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-14">
      <div className="mb-10 text-center">
        <p className="eyebrow mb-3">Find Your Vendors</p>
        <h1 className="font-display text-4xl font-medium">A directory built for your love story.</h1>
        <p className="mt-2 text-sm text-ink-secondary">{profiles === null ? "Loading…" : `${filtered.length} vendors to discover.`}</p>
      </div>

      <div className="mb-10 flex flex-wrap items-center justify-center gap-2">
        <button
          onClick={() => setCategory("")}
          className={cn("rounded-full border px-4 py-2 text-sm transition-colors", !category ? "border-champagne-accent bg-champagne-tint text-champagne-accent" : "border-ink-secondary/20 text-ink-secondary hover:border-champagne-accent")}
        >
          All
        </button>
        {CATEGORY_OPTIONS.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={cn("rounded-full border px-4 py-2 text-sm transition-colors", category === c ? "border-champagne-accent bg-champagne-tint text-champagne-accent" : "border-ink-secondary/20 text-ink-secondary hover:border-champagne-accent")}
          >
            {c}
          </button>
        ))}
        <button onClick={() => setFiltersOpen((o) => !o)} className="flex items-center gap-1.5 rounded-full border border-ink-secondary/20 px-4 py-2 text-sm text-ink-secondary hover:border-champagne-accent">
          <SlidersHorizontal className="h-3.5 w-3.5" /> More filters
        </button>
      </div>

      {filtersOpen && (
        <div className="mx-auto mb-10 flex max-w-xl flex-wrap items-end justify-center gap-4 rounded-2xl border border-champagne-accent/20 bg-bg-surface p-5">
          <div className="min-w-[160px]">
            <label className="mb-1 block text-xs font-medium text-ink-secondary">Region</label>
            <Select value={region} onChange={(e) => setRegion(e.target.value)}>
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
              className="w-full rounded-2xl border border-ink-secondary/20 bg-bg-surface px-4 py-2.5 text-sm outline-none focus:border-champagne-accent"
            />
          </div>
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear
          </Button>
        </div>
      )}

      {error && <ErrorState onRetry={load} />}
      {!error && profiles === null && <ProfileGridSkeleton />}
      {!error && profiles !== null && filtered.length === 0 && (
        <EmptyState title="No vendors match yet — try adjusting your search." actionLabel="Clear filters" onAction={clearFilters} />
      )}
      {!error && profiles !== null && filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: "easeOut", delay: (i % 6) * 0.07 }}
            >
              <Link href={`/profile/${p.slug}`} className="card-elegant card-elegant-hover group block overflow-hidden">
                <div className="relative h-56 w-full overflow-hidden">
                  <Image
                    src={p.heroImageUrl}
                    alt={p.name}
                    fill
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  />
                </div>
                <div className="p-5">
                  <p className="eyebrow mb-1">{p.category}</p>
                  <h3 className="font-display text-xl font-medium">{p.name}</h3>
                  <p className="mt-1 text-xs text-ink-secondary">{p.region}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {p.packages[0] && <PriceChip label={`From ${formatPrice(p.packages[0].priceFrom)}`} />}
                    {p.rating > 0 && (
                      <span className="flex items-center gap-1 text-xs text-ink-secondary">
                        <Star className="h-3 w-3 fill-champagne-accent text-champagne-accent" />
                        {p.rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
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
