"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getPublishedProfiles } from "@/lib/storage";
import type { Discipline, Profile } from "@/lib/types";
import { DISCIPLINE_OPTIONS } from "@/lib/types";
import { ProfileGridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Select } from "@/components/ui/Select";

function DirectoryContent() {
  const searchParams = useSearchParams();
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [discipline, setDiscipline] = useState<Discipline | "">(() => {
    const d = searchParams.get("discipline");
    return (d as Discipline) ?? "";
  });
  const [region, setRegion] = useState("");

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getPublishedProfiles()
      .then((p) => {
        setProfiles(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  const regions = useMemo(() => {
    if (!profiles) return [];
    return Array.from(new Set(profiles.filter((p) => p.location).map((p) => p.location!.region))).sort();
  }, [profiles]);

  const filtered = useMemo(() => {
    if (!profiles) return [];
    return profiles.filter((p) => {
      if (discipline && p.discipline !== discipline) return false;
      if (region && p.location?.region !== region) return false;
      return true;
    });
  }, [profiles, discipline, region]);

  function clearFilters() {
    setDiscipline("");
    setRegion("");
  }

  return (
    <div className="mx-auto max-w-[1600px] px-6 py-14 sm:px-10">
      <h1 className="font-display mb-10 text-4xl sm:text-5xl">Browse the Work</h1>

      {/* Slim top filter bar */}
      <div className="mb-14 flex flex-wrap items-end gap-8 border-b border-line-hairline pb-6">
        <div className="w-44">
          <Select
            value={discipline}
            onChange={(e) => setDiscipline(e.target.value as Discipline | "")}
            aria-label="Discipline"
          >
            <option value="">All Disciplines</option>
            {DISCIPLINE_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
        </div>
        <div className="w-36">
          <Select value={region} onChange={(e) => setRegion(e.target.value)} aria-label="Region">
            <option value="">All Regions</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
        </div>
        <p className="ml-auto text-xs text-ink-secondary">
          {profiles === null ? "Loading…" : `${filtered.length} of ${profiles.length} studios`}
        </p>
      </div>

      {error && <ErrorState onRetry={load} />}
      {!error && profiles === null && <ProfileGridSkeleton count={6} />}

      {!error && profiles !== null && filtered.length === 0 && (
        <EmptyState
          title="No studios match yet — try widening your search."
          description="Nobody fits this combination of filters right now."
          actionLabel="Clear filters"
          onAction={clearFilters}
        />
      )}

      {!error && filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <Link key={p.id} href={`/profile/${p.slug}`} className="group block">
              <div className="relative mb-5 aspect-[4/5] w-full overflow-hidden">
                <Image
                  src={p.heroImageUrl}
                  alt={p.name}
                  fill
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                />
              </div>
              <p className="eyebrow mb-1">
                {p.discipline} — {p.location ? p.location.city : "Remote"}
              </p>
              <h3 className="font-display text-xl underline-grow">{p.name}</h3>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DirectoryPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1600px] px-6 py-14 sm:px-10">
          <ProfileGridSkeleton />
        </div>
      }
    >
      <DirectoryContent />
    </Suspense>
  );
}
