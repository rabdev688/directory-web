"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { ChevronUp, ChevronDown, LayoutGrid, List, Star } from "lucide-react";
import { getPublishedProfiles } from "@/lib/storage";
import { CATEGORY_OPTIONS } from "@/lib/types";
import type { Category, Profile } from "@/lib/types";
import { AvailabilityBadge, Tag } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { formatQuoteBasis, cn } from "@/lib/utils";

type SortKey = "name" | "rating" | "crewSize" | "region";
type SortState = { key: SortKey; dir: "asc" | "desc" };

function SortHeader({ label, sortKey, sort, onToggle }: { label: string; sortKey: SortKey; sort: SortState; onToggle: (key: SortKey) => void }) {
  const active = sort.key === sortKey;
  return (
    <th className="cursor-pointer select-none px-4 py-2.5 hover:text-ink-primary" onClick={() => onToggle(sortKey)}>
      <span className="inline-flex items-center gap-1">
        {label}
        {active && (sort.dir === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />)}
      </span>
    </th>
  );
}

function DirectoryContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [view, setView] = useState<"table" | "card">("table");

  const [category, setCategory] = useState<Category | "">((searchParams.get("category") as Category) ?? "");
  const [region, setRegion] = useState(searchParams.get("region") ?? "");
  const [minCrew, setMinCrew] = useState("");
  const [maxCrew, setMaxCrew] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({ category, region, minCrew, maxCrew });
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "rating", dir: "desc" });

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

  function applyFilters() {
    setAppliedFilters({ category, region, minCrew, maxCrew });
  }

  function clearFilters() {
    setCategory("");
    setRegion("");
    setMinCrew("");
    setMaxCrew("");
    setAppliedFilters({ category: "", region: "", minCrew: "", maxCrew: "" });
  }

  const filtered = useMemo(() => {
    if (!profiles) return [];
    let result = profiles.filter((p) => {
      if (appliedFilters.category && p.category !== appliedFilters.category) return false;
      if (appliedFilters.region && p.region !== appliedFilters.region) return false;
      if (appliedFilters.minCrew && p.crewSize < Number(appliedFilters.minCrew)) return false;
      if (appliedFilters.maxCrew && p.crewSize > Number(appliedFilters.maxCrew)) return false;
      return true;
    });
    result = [...result].sort((a, b) => {
      const dir = sort.dir === "asc" ? 1 : -1;
      if (sort.key === "name") return a.name.localeCompare(b.name) * dir;
      if (sort.key === "rating") return (a.rating - b.rating) * dir;
      if (sort.key === "crewSize") return (a.crewSize - b.crewSize) * dir;
      return a.region.localeCompare(b.region) * dir;
    });
    return result;
  }, [profiles, appliedFilters, sort]);

  function toggleSort(key: SortKey) {
    setSort((prev) => (prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));
  }

  return (
    <div className="mx-auto max-w-[1480px] px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Source Suppliers</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {profiles === null ? "Loading…" : `${filtered.length} suppliers match this capacity/region combination.`}
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-[4px] border border-border-default p-0.5">
          <button
            onClick={() => setView("table")}
            className={cn("flex items-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-xs font-medium", view === "table" ? "bg-accent-blue text-white" : "text-ink-secondary")}
          >
            <List className="h-3.5 w-3.5" /> Table
          </button>
          <button
            onClick={() => setView("card")}
            className={cn("flex items-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-xs font-medium", view === "card" ? "bg-accent-blue text-white" : "text-ink-secondary")}
          >
            <LayoutGrid className="h-3.5 w-3.5" /> Cards
          </button>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-end gap-4 rounded-[6px] border border-border-default bg-bg-surface p-4">
        <div className="min-w-[160px]">
          <label className="mb-1 block text-xs font-semibold text-ink-secondary">Category</label>
          <Select value={category} onChange={(e) => setCategory(e.target.value as Category | "")}>
            <option value="">All categories</option>
            {CATEGORY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
        <div className="min-w-[160px]">
          <label className="mb-1 block text-xs font-semibold text-ink-secondary">Region</label>
          <Select value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">All regions</option>
            {regionOptions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
        </div>
        <div className="w-24">
          <label className="mb-1 block text-xs font-semibold text-ink-secondary">Min crew</label>
          <input
            type="number"
            value={minCrew}
            onChange={(e) => setMinCrew(e.target.value)}
            className="w-full rounded-[4px] border border-border-default bg-bg-surface px-3 py-2 text-sm outline-none focus:border-accent-blue"
          />
        </div>
        <div className="w-24">
          <label className="mb-1 block text-xs font-semibold text-ink-secondary">Max crew</label>
          <input
            type="number"
            value={maxCrew}
            onChange={(e) => setMaxCrew(e.target.value)}
            className="w-full rounded-[4px] border border-border-default bg-bg-surface px-3 py-2 text-sm outline-none focus:border-accent-blue"
          />
        </div>
        <Button onClick={applyFilters}>Apply</Button>
        <Button variant="ghost" onClick={clearFilters}>
          Clear
        </Button>
      </div>

      {error && <ErrorState onRetry={load} />}

      {!error && view === "table" && (
        <div className="overflow-x-auto rounded-[6px] border border-border-default">
          <table className="w-full table-zebra text-sm">
            <thead className="sticky top-16 bg-bg-base text-left text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              <tr>
                <SortHeader label="Supplier Name" sortKey="name" sort={sort} onToggle={toggleSort} />
                <th className="px-4 py-2.5">Category</th>
                <SortHeader label="Crew Size" sortKey="crewSize" sort={sort} onToggle={toggleSort} />
                <SortHeader label="Region" sortKey="region" sort={sort} onToggle={toggleSort} />
                <th className="px-4 py-2.5">Quote Basis</th>
                <th className="px-4 py-2.5">Availability</th>
                <SortHeader label="Rating" sortKey="rating" sort={sort} onToggle={toggleSort} />
              </tr>
            </thead>
            {profiles === null ? (
              <TableSkeleton rows={8} columns={7} />
            ) : (
              <tbody>
                {filtered.map((p) => (
                  <tr
                    key={p.id}
                    className="cursor-pointer border-t border-border-default"
                    onClick={() => router.push(`/profile/${p.slug}`)}
                  >
                    <td className="px-4 py-3 font-medium">{p.name}</td>
                    <td className="px-4 py-3 text-ink-secondary">{p.category}</td>
                    <td className="px-4 py-3 font-mono-num">{p.crewSize}</td>
                    <td className="px-4 py-3 text-ink-secondary">{p.region}</td>
                    <td className="px-4 py-3 text-ink-secondary">{formatQuoteBasis(p.quoteBasis)}</td>
                    <td className="px-4 py-3">
                      <AvailabilityBadge status={p.availabilityStatus} />
                    </td>
                    <td className="px-4 py-3 font-mono-num">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                        {p.rating.toFixed(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
          {profiles !== null && filtered.length === 0 && (
            <div className="p-6">
              <EmptyState
                title="No suppliers match this capacity/region combination — adjust your filters."
                actionLabel="Clear filters"
                onAction={clearFilters}
              />
            </div>
          )}
        </div>
      )}

      {!error && view === "card" && profiles !== null && (
        <>
          {filtered.length === 0 ? (
            <EmptyState
              title="No suppliers match this capacity/region combination — adjust your filters."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <div
                  key={p.id}
                  className="cursor-pointer overflow-hidden rounded-[6px] border border-border-default bg-bg-surface"
                  onClick={() => router.push(`/profile/${p.slug}`)}
                >
                  <div className="relative h-36 w-full">
                    <Image src={p.heroImageUrl} alt={p.name} fill className="object-cover" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                  </div>
                  <div className="p-4">
                    <div className="mb-1 flex items-center justify-between">
                      <p className="font-semibold">{p.name}</p>
                      <span className="flex items-center gap-1 text-xs font-mono-num text-ink-secondary">
                        <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                        {p.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mb-3 text-xs text-ink-secondary">{p.region}</p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Tag label={p.category} />
                      <AvailabilityBadge status={p.availabilityStatus} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function DirectoryPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1480px] px-6 py-10">Loading…</div>}>
      <DirectoryContent />
    </Suspense>
  );
}
