"use client";

import { useEffect, useState } from "react";
import { useParams, notFound } from "next/navigation";
import Image from "next/image";
import { Star } from "lucide-react";
import { getProfileBySlug } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { AvailabilityBadge, Tag } from "@/components/ui/Badge";
import { SectionPanel } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { QuoteRequestForm } from "@/components/features/QuoteRequestForm";
import { formatQuoteBasis } from "@/lib/utils";

export default function ProfileDetailPage() {
  const params = useParams<{ slug: string }>();
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getProfileBySlug(params.slug)
      .then((p) => {
        setProfile(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, [params.slug, reloadKey]);

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-14">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-10">
        <Skeleton className="mb-6 h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (profile === null || profile.status !== "published") {
    notFound();
  }

  const p = profile as Profile;

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-6 rounded-[6px] border border-border-default bg-bg-surface p-5">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">{p.name}</h1>
            <p className="mt-1 text-sm text-ink-secondary">{p.tagline}</p>
          </div>
          <AvailabilityBadge status={p.availabilityStatus} />
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Tag label={p.category} />
          <span className="text-ink-secondary">{p.region}</span>
          {p.rating > 0 && (
            <span className="flex items-center gap-1 font-mono-num text-ink-secondary">
              <Star className="h-3.5 w-3.5 fill-warning text-warning" />
              {p.rating.toFixed(1)} ({p.reviewCount} reviews)
            </span>
          )}
        </div>
      </div>

      <div className="relative mb-6 h-64 w-full overflow-hidden rounded-[6px] border border-border-default">
        <Image src={p.heroImageUrl} alt={p.name} fill className="object-cover" priority />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <SectionPanel title="Capability Summary">
            <p className="text-sm leading-relaxed">{p.capabilitySummary}</p>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{p.bio}</p>
          </SectionPanel>

          <SectionPanel title="Equipment Inventory">
            {p.equipmentInventory.length === 0 ? (
              <p className="text-sm text-ink-secondary">No equipment inventory listed.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-left text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                  <tr>
                    <th className="w-1/2 pb-2">Item</th>
                    <th className="w-20 pb-2 pr-4 text-right">Quantity</th>
                    <th className="pb-2">Spec Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {p.equipmentInventory.map((item, i) => (
                    <tr key={i} className="border-t border-border-default">
                      <td className="py-2">{item.item}</td>
                      <td className="py-2 pr-4 text-right font-mono-num">{item.quantity}</td>
                      <td className="py-2 text-ink-secondary">{item.specNotes ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </SectionPanel>

          <SectionPanel title="Crew Size & Roles">
            <p className="text-sm">
              <span className="font-mono-num font-semibold">{p.crewSize}</span> team members assigned per standard booking.
            </p>
          </SectionPanel>

          <SectionPanel title="Quote Basis">
            <p className="text-sm">{formatQuoteBasis(p.quoteBasis)}</p>
            {p.capacity && (
              <p className="mt-1 text-sm text-ink-secondary">
                Capacity: {p.capacity.min}-{p.capacity.max} guests
              </p>
            )}
          </SectionPanel>

          <SectionPanel title="Past Events / Case Studies">
            {p.pastEvents.length === 0 ? (
              <p className="text-sm text-ink-secondary">No case studies on file yet.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {p.pastEvents.map((ev, i) => (
                  <li key={i} className="border-t border-border-default pt-2 first:border-t-0 first:pt-0">
                    <span className="font-medium">{ev.title}</span>
                    <span className="text-ink-secondary">
                      {" "}
                      — {ev.location}, {ev.year}
                      {ev.headcount ? `, ${ev.headcount} guests` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SectionPanel>

          <SectionPanel title="Reviews">
            {p.reviewCount > 0 ? (
              <p className="text-sm text-ink-secondary">
                {p.reviewCount} planners have rated {p.name} an average of {p.rating.toFixed(1)} out of 5.
              </p>
            ) : (
              <p className="text-sm text-ink-secondary">No reviews on file yet.</p>
            )}
          </SectionPanel>
        </div>

        <div className="lg:sticky lg:top-24 lg:h-fit">
          <QuoteRequestForm profileId={p.id} />
        </div>
      </div>
    </div>
  );
}
