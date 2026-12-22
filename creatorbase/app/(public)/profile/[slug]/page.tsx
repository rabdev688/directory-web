"use client";

import { useEffect, useState } from "react";
import { useParams, notFound } from "next/navigation";
import Image from "next/image";
import { FileText } from "lucide-react";
import { getProfileBySlug } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { PlatformBadge, NicheChip } from "@/components/ui/Badge";
import { ErrorState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs } from "@/components/ui/Tabs";
import { EnquiryForm } from "@/components/features/EnquiryForm";
import { formatFollowers, formatPercent } from "@/lib/utils";

function DemographicBar({ label, percent, color }: { label: string; percent: number; color: string }) {
  return (
    <div className="mb-3">
      <div className="mb-1 flex justify-between text-xs">
        <span className="text-ink-secondary">{label}</span>
        <span className="font-mono-num font-semibold">{percent}%</span>
      </div>
      <div className="h-2 w-full rounded-full bg-border-subtle">
        <div className="h-2 rounded-full" style={{ width: `${percent}%`, background: color }} />
      </div>
    </div>
  );
}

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
      <div className="mx-auto max-w-4xl px-6 py-20">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-14">
        <Skeleton className="mb-6 h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (profile === null || profile.status !== "published") {
    notFound();
  }

  const p = profile as Profile;
  const totalFollowers = p.platforms.reduce((sum, pl) => sum + pl.followers, 0);
  const avgEngagement = p.platforms.reduce((sum, pl) => sum + pl.engagementRate, 0) / p.platforms.length;
  const avgViews = Math.round(p.platforms.reduce((sum, pl) => sum + pl.avgViews, 0) / p.platforms.length);

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 flex flex-col gap-6 rounded-[10px] border border-border-subtle bg-bg-surface p-6 sm:flex-row sm:items-center">
        <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-full">
          <Image src={p.avatarUrl} alt={p.name} fill className="object-cover" sizes="80px" />
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold">{p.name}</h1>
            {p.platforms.map((pl) => (
              <PlatformBadge key={pl.platform} platform={pl.platform} />
            ))}
          </div>
          <p className="mt-1 text-sm text-ink-secondary">{p.tagline}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {p.niche.map((n) => (
              <NicheChip key={n} label={n} />
            ))}
          </div>
        </div>
        <div className="font-mono-num grid grid-cols-3 gap-6 border-t border-border-subtle pt-4 sm:border-t-0 sm:border-l sm:pl-6 sm:pt-0">
          <div>
            <p className="text-xl font-bold">{formatFollowers(totalFollowers)}</p>
            <p className="eyebrow mt-0.5">Followers</p>
          </div>
          <div>
            <p className="text-xl font-bold">{formatPercent(avgEngagement)}</p>
            <p className="eyebrow mt-0.5">Avg. Engage</p>
          </div>
          <div>
            <p className="text-xl font-bold">{formatFollowers(avgViews)}</p>
            <p className="eyebrow mt-0.5">Avg. Views</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <Tabs
            tabs={[
              { id: "overview", label: "Overview" },
              { id: "audience", label: "Audience Demographics" },
              { id: "mediakit", label: "Media Kit" },
              { id: "rates", label: "Rate Card" },
            ]}
          >
            {(active) => (
              <>
                {active === "overview" && (
                  <div className="space-y-6">
                    <p className="leading-relaxed text-ink-secondary">{p.bio}</p>
                    <div>
                      <p className="eyebrow mb-3">Per-platform stats</p>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {p.platforms.map((pl) => (
                          <div key={pl.platform} className="rounded-[10px] border border-border-subtle p-4">
                            <div className="mb-2 flex items-center justify-between">
                              <PlatformBadge platform={pl.platform} />
                              <span className="text-xs text-ink-secondary">{pl.handle}</span>
                            </div>
                            <div className="font-mono-num grid grid-cols-3 gap-2 text-center">
                              <div>
                                <p className="text-sm font-semibold">{formatFollowers(pl.followers)}</p>
                                <p className="eyebrow mt-0.5">Followers</p>
                              </div>
                              <div>
                                <p className="text-sm font-semibold">{formatPercent(pl.engagementRate)}</p>
                                <p className="eyebrow mt-0.5">Engage</p>
                              </div>
                              <div>
                                <p className="text-sm font-semibold">{formatFollowers(pl.avgViews)}</p>
                                <p className="eyebrow mt-0.5">Views</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {active === "audience" && (
                  <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
                    <div>
                      <p className="eyebrow mb-3">Age Range</p>
                      {p.audienceDemographics.ageRanges.map((a) => (
                        <DemographicBar key={a.range} label={a.range} percent={a.percent} color="var(--color-signal-violet)" />
                      ))}
                    </div>
                    <div>
                      <p className="eyebrow mb-3">Gender</p>
                      {p.audienceDemographics.genderSplit.map((g) => (
                        <DemographicBar key={g.label} label={g.label} percent={g.percent} color="var(--color-signal-teal)" />
                      ))}
                    </div>
                    <div>
                      <p className="eyebrow mb-3">Top Locations</p>
                      {p.audienceDemographics.topLocations.map((l) => (
                        <DemographicBar key={l.location} label={l.location} percent={l.percent} color="var(--color-signal-amber)" />
                      ))}
                    </div>
                  </div>
                )}

                {active === "mediakit" && (
                  <div className="flex items-center gap-4 rounded-[10px] border border-border-subtle bg-bg-dark-panel p-6 text-white">
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-white/10">
                      <FileText className="h-6 w-6 text-signal-teal" />
                    </div>
                    <div>
                      <p className="font-display font-semibold">{p.name} — Media Kit 2025</p>
                      <p className="font-mono-num text-xs text-white/50">{p.mediaKitUrl}</p>
                    </div>
                  </div>
                )}

                {active === "rates" && (
                  <div className="space-y-6">
                    <div>
                      <p className="eyebrow mb-3">Collaboration Types</p>
                      <div className="flex flex-wrap gap-2">
                        {p.collaborationTypes.map((c) => (
                          <NicheChip key={c} label={c} />
                        ))}
                      </div>
                    </div>
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-border-subtle text-ink-secondary">
                          <th className="pb-2 font-normal">Deliverable</th>
                          <th className="pb-2 font-normal text-right">Rate</th>
                        </tr>
                      </thead>
                      <tbody className="font-mono-num">
                        {p.rateCard.map((r) => (
                          <tr key={r.type} className="border-b border-border-subtle">
                            <td className="py-2">{r.type}</td>
                            <td className="py-2 text-right font-semibold">{r.priceRange}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </Tabs>
        </div>

        <div className="lg:sticky lg:top-24 lg:h-fit">
          <EnquiryForm profileId={p.id} creatorName={p.name} />
        </div>
      </div>
    </div>
  );
}
