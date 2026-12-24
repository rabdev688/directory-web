"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ExternalLink, RotateCcw, Search, Star } from "lucide-react";
import { setProfileFeatured, setProfileStatus } from "@/lib/storage";
import type { Profile, ProfileStatus } from "@/lib/types";
import { Pill, StatusBadge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

const ACTOR = { name: "PetConnect Care Team", role: "admin" as const };

export function ProvidersManager({ profiles, onChanged }: { profiles: Profile[]; onChanged: () => void }) {
  const { show } = useToast();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ProfileStatus>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return profiles.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!q) return true;
      return [p.name, p.location.city, p.location.region, ...p.serviceTypes].join(" ").toLowerCase().includes(q);
    });
  }, [profiles, query, statusFilter]);

  async function run(id: string, action: () => Promise<void>, success: string) {
    setBusyId(id);
    try {
      await action();
      show(success);
      onChanged();
    } catch {
      show("That action didn't go through — try again.", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl">Providers ({profiles.length})</h2>
          <p className="text-xs text-ink-secondary">Feature, suspend or restore any listing. Every action is logged.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-full bg-bg-surface px-4 py-2 shadow-[0_4px_16px_rgba(59,46,42,0.06)]">
            <Search className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
            <label htmlFor="prov-search" className="sr-only">
              Search providers
            </label>
            <input
              id="prov-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, category or city"
              className="w-48 bg-transparent text-sm outline-none placeholder:text-ink-secondary"
            />
          </div>
          <label htmlFor="prov-status" className="sr-only">
            Filter by status
          </label>
          <Select id="prov-status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} className="w-40">
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="pending">Pending</option>
            <option value="changes_requested">Changes requested</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
            <option value="draft">Draft</option>
          </Select>
        </div>
      </div>

      {filtered.length === 0 && (
        <p className="card-soft bg-bg-surface p-6 text-center text-sm text-ink-secondary">No providers match this filter.</p>
      )}

      <div className="space-y-3">
        {filtered.map((p) => (
          <article key={p.id} className="card-soft flex flex-col gap-4 bg-bg-surface p-5 lg:flex-row lg:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-full">
                <Image src={p.avatarUrl} alt={p.contactPerson} fill className="object-cover" sizes="48px" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display font-semibold">{p.name}</p>
                  <StatusBadge status={p.status} />
                  {p.featured && <Pill label="Featured" tone="coral" />}
                </div>
                <p className="truncate text-xs text-ink-secondary">
                  {p.location.city}, {p.location.region} · {p.serviceTypes.join(", ")}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                aria-label={p.featured ? `Remove ${p.name} from featured` : `Feature ${p.name}`}
                aria-pressed={p.featured}
                disabled={busyId === p.id}
                onClick={() =>
                  run(p.id, () => setProfileFeatured(p.id, !p.featured, ACTOR), p.featured ? `${p.name} removed from featured.` : `${p.name} is now featured.`)
                }
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full transition-colors",
                  p.featured ? "bg-coral-tint text-coral-ink" : "bg-sand-surface text-ink-secondary hover:text-ink-primary"
                )}
              >
                <Star className={cn("h-4 w-4", p.featured && "fill-current")} />
              </button>

              {p.status === "published" && (
                <>
                  <Link href={`/profile/${p.slug}`} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-sand-surface px-3 text-xs font-semibold text-ink-primary hover:bg-coral-tint">
                    <ExternalLink className="h-3.5 w-3.5" /> View
                  </Link>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={busyId === p.id}
                    onClick={() =>
                      run(
                        p.id,
                        () => setProfileStatus(p.id, "suspended", { internalNote: "Paused by the care team pending a check.", actor: ACTOR }),
                        `${p.name} is paused and hidden from search.`
                      )
                    }
                  >
                    Suspend
                  </Button>
                </>
              )}

              {p.status === "suspended" && (
                <Button
                  size="sm"
                  disabled={busyId === p.id}
                  onClick={() => run(p.id, () => setProfileStatus(p.id, "published", { internalNote: "Restored after care team check.", actor: ACTOR }), `${p.name} is live again.`)}
                >
                  <RotateCcw className="h-4 w-4" /> Restore
                </Button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
