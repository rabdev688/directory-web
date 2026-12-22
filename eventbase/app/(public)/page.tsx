"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Star } from "lucide-react";
import { getPublishedProfiles } from "@/lib/storage";
import { CATEGORY_OPTIONS } from "@/lib/types";
import type { Profile } from "@/lib/types";
import { AvailabilityBadge } from "@/components/ui/Badge";
import { TableSkeleton } from "@/components/ui/Skeleton";

export default function LandingPage() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getPublishedProfiles().then(setProfiles);
  }, []);

  const topRated = profiles ? [...profiles].sort((a, b) => b.rating - a.rating).slice(0, 5) : [];
  const regions = profiles ? Array.from(new Set(profiles.map((p) => p.region))).slice(0, 6) : [];

  return (
    <div>
      <section className="border-b border-border-default bg-bg-surface">
        <div className="mx-auto max-w-[1480px] px-6 py-14">
          <h1 className="max-w-2xl text-3xl font-semibold leading-tight text-ink-primary">
            Source event suppliers with confidence.
          </h1>
          <p className="mt-3 max-w-xl text-ink-secondary">
            Compare venues, catering, AV, entertainment, rentals, and staffing by capability and logistics — built for corporate event
            planners and procurement teams.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              router.push(`/directory?q=${encodeURIComponent(search)}`);
            }}
            className="mt-6 flex max-w-xl items-center gap-2 rounded-[4px] border border-border-default bg-bg-surface p-1.5"
          >
            <Search className="ml-2 h-4 w-4 text-ink-secondary" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by supplier name or capability"
              className="flex-1 bg-transparent px-1 py-1.5 text-sm outline-none placeholder:text-ink-secondary"
            />
            <button type="submit" className="rounded-[4px] bg-accent-blue px-4 py-2 text-sm font-medium text-white">
              Search
            </button>
          </form>
          <div className="mt-8 flex flex-wrap gap-2">
            {CATEGORY_OPTIONS.map((c) => (
              <Link
                key={c}
                href={`/directory?category=${encodeURIComponent(c)}`}
                className="rounded-[4px] border border-border-default bg-bg-base px-3.5 py-2 text-sm font-medium text-ink-primary hover:border-accent-blue hover:text-accent-blue"
              >
                {c}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1480px] px-6 py-10">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-ink-secondary">Browse by region</h2>
        <div className="flex flex-wrap gap-2">
          {regions.length === 0
            ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-8 w-28 animate-pulse rounded-[4px] bg-border-default/60" />)
            : regions.map((r) => (
                <Link
                  key={r}
                  href={`/directory?region=${encodeURIComponent(r)}`}
                  className="rounded-[4px] bg-bg-surface border border-border-default px-3 py-1.5 text-sm text-ink-secondary hover:text-accent-blue"
                >
                  {r}
                </Link>
              ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1480px] px-6 pb-16">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-secondary">Top-rated suppliers</h2>
          <Link href="/directory" className="text-sm font-medium text-accent-blue">
            View all suppliers →
          </Link>
        </div>
        <div className="overflow-hidden rounded-[6px] border border-border-default">
          <table className="w-full table-zebra text-sm">
            <thead className="bg-bg-base text-left text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              <tr>
                <th className="px-4 py-2.5">Supplier</th>
                <th className="px-4 py-2.5">Category</th>
                <th className="px-4 py-2.5">Region</th>
                <th className="px-4 py-2.5 text-right">Rating</th>
                <th className="px-4 py-2.5">Availability</th>
              </tr>
            </thead>
            {profiles === null ? (
              <TableSkeleton rows={5} columns={5} />
            ) : (
              <tbody>
                {topRated.map((p) => (
                  <tr key={p.id} className="cursor-pointer border-t border-border-default" onClick={() => router.push(`/profile/${p.slug}`)}>
                    <td className="px-4 py-3 font-medium">{p.name}</td>
                    <td className="px-4 py-3 text-ink-secondary">{p.category}</td>
                    <td className="px-4 py-3 text-ink-secondary">{p.region}</td>
                    <td className="px-4 py-3 text-right font-mono-num">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                        {p.rating.toFixed(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <AvailabilityBadge status={p.availabilityStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
      </section>
    </div>
  );
}
