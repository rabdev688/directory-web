"use client";

import { useEffect, useState } from "react";
import { useParams, notFound } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, FileText, MapPin, ShieldCheck } from "lucide-react";
import { getProfileBySlug, getPublishedProfiles } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { PlatformBadge, NicheChip, StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { ErrorState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs } from "@/components/ui/Tabs";
import { EnquiryForm } from "@/components/features/EnquiryForm";
import { CreatorCard } from "@/components/features/CreatorCard";
import { Reveal } from "@/components/motion/Reveal";
import { formatFollowers, formatHours, formatPercent, timeAgo } from "@/lib/utils";

const BAR_COLORS = {
  violet: "linear-gradient(90deg,#5b4bf5,#9b7bff)",
  teal: "linear-gradient(90deg,#14c9b5,#7ee6db)",
  amber: "linear-gradient(90deg,#f5a623,#ffd28a)",
  pink: "linear-gradient(90deg,#c9b8ff,#ffa3d1)",
};

function DemographicBar({
  label,
  percent,
  color,
  delay = 0,
}: {
  label: string;
  percent: number;
  color: string;
  delay?: number;
}) {
  return (
    <div className="mb-3.5">
      <div className="mb-1.5 flex justify-between text-xs">
        <span className="text-ink-secondary">{label}</span>
        <span className="font-tabular font-semibold">{percent}%</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-border-subtle">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
    </div>
  );
}

export default function ProfileDetailPage() {
  const params = useParams<{ slug: string }>();
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [similar, setSimilar] = useState<Profile[]>([]);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getProfileBySlug(params.slug)
      .then(async (p) => {
        setProfile(p);
        setError(false);
        if (p) {
          const all = await getPublishedProfiles();
          setSimilar(all.filter((x) => x.id !== p.id && x.niche.some((n) => p.niche.includes(n))).slice(0, 3));
        }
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
      <div className="mx-auto max-w-[1400px] px-6 py-12">
        <Skeleton className="mb-6 h-8 w-40" />
        <Skeleton className="mb-8 h-56 w-full rounded-3xl" />
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <Skeleton className="h-80 w-full rounded-2xl" />
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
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
    <div className="mx-auto max-w-[1400px] px-6 pb-24 pt-8">
      <Link
        href="/directory"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary transition-colors hover:text-ink-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Back to directory
      </Link>

      {/* ------------------------------------------------------------ Header */}
      <Reveal className="mt-5 overflow-hidden rounded-3xl border border-border-subtle bg-bg-surface">
        <div className="relative h-24 overflow-hidden bg-gradient-to-r from-signal-violet via-[#8b7bff] to-signal-pink sm:h-28">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.25) 1px, transparent 1px)",
              backgroundSize: "16px 16px",
            }}
          />
        </div>

        <div className="px-6 pb-6 sm:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <Avatar
                src={p.avatarUrl}
                name={p.name}
                size="xl"
                priority
                className="relative -mt-11 shrink-0 border-4 border-bg-surface shadow-[0_18px_40px_-24px_rgba(0,0,0,0.6)]"
              />
              <div className="sm:pt-4 sm:pb-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-[clamp(1.6rem,3vw,2.25rem)] font-semibold leading-tight">{p.name}</h1>
                  {p.platforms.map((pl) => (
                    <PlatformBadge key={pl.platform} platform={pl.platform} />
                  ))}
                </div>
                <p className="mt-1.5 max-w-xl text-[15px] text-ink-secondary">{p.tagline}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-secondary">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" /> {p.location}
                  </span>
                  <span className="flex items-center gap-1.5 text-[#0b8f80]">
                    <ShieldCheck className="h-3.5 w-3.5" /> Verified profile
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {p.niche.map((n) => (
                      <NicheChip key={n} label={n} />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="font-tabular grid grid-cols-3 gap-6 border-t border-border-subtle pt-5 sm:border-t-0 sm:pt-0">
              <div>
                <p className="font-display text-2xl font-semibold leading-none">{formatFollowers(totalFollowers)}</p>
                <p className="eyebrow mt-2 text-[10px]">Followers</p>
              </div>
              <div className="border-x border-border-subtle px-6">
                <p className="font-display text-2xl font-semibold leading-none">{formatPercent(avgEngagement)}</p>
                <p className="eyebrow mt-2 text-[10px]">Avg. engage</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold leading-none">{formatFollowers(avgViews)}</p>
                <p className="eyebrow mt-2 text-[10px]">Avg. views</p>
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      {/* ------------------------------------------------------------- Body */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <Tabs
            tabs={[
              { id: "overview", label: "Overview" },
              { id: "audience", label: "Audience" },
              { id: "mediakit", label: "Media kit" },
              { id: "rates", label: "Rate card" },
            ]}
          >
            {(active) => (
              <>
                {active === "overview" && (
                  <div className="space-y-7">
                    <div className="rounded-2xl border border-border-subtle bg-bg-surface p-6">
                      <p className="eyebrow mb-3">About</p>
                      <p className="text-[15px] leading-relaxed text-ink-secondary">{p.bio}</p>
                    </div>

                    <div>
                      <p className="eyebrow mb-3">Per-platform stats</p>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {p.platforms.map((pl) => (
                          <div
                            key={pl.platform}
                            className="metric-card-hover rounded-2xl border border-border-subtle bg-bg-surface p-5"
                          >
                            <div className="mb-4 flex items-center justify-between">
                              <PlatformBadge platform={pl.platform} />
                              <span className="text-xs text-ink-secondary">{pl.handle}</span>
                            </div>
                            <div className="font-tabular grid grid-cols-3 gap-2 text-center">
                              <div>
                                <p className="text-lg font-semibold leading-none">{formatFollowers(pl.followers)}</p>
                                <p className="eyebrow mt-1.5 text-[10px]">Followers</p>
                              </div>
                              <div className="border-x border-border-subtle">
                                <p className="text-lg font-semibold leading-none">{formatPercent(pl.engagementRate)}</p>
                                <p className="eyebrow mt-1.5 text-[10px]">Engage</p>
                              </div>
                              <div>
                                <p className="text-lg font-semibold leading-none">{formatFollowers(pl.avgViews)}</p>
                                <p className="eyebrow mt-1.5 text-[10px]">Views</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border-subtle bg-bg-surface p-6">
                      <p className="eyebrow mb-4">Open to</p>
                      <div className="flex flex-wrap gap-2">
                        {p.collaborationTypes.map((c) => (
                          <span
                            key={c}
                            className="rounded-full bg-signal-violet-tint px-3 py-1.5 text-xs font-semibold text-signal-violet"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {active === "audience" && (
                  <div className="rounded-2xl border border-border-subtle bg-bg-surface p-6">
                    <div className="mb-6 flex items-center justify-between">
                      <p className="eyebrow">Audience demographics</p>
                      <span className="rounded-full bg-signal-teal-tint px-2.5 py-1 text-[11px] font-semibold text-[#0b8f80]">
                        Synced from platforms
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
                      <div>
                        <p className="mb-4 text-sm font-semibold">Age range</p>
                        {p.audienceDemographics.ageRanges.map((a, i) => (
                          <DemographicBar
                            key={a.range}
                            label={a.range}
                            percent={a.percent}
                            color={BAR_COLORS.violet}
                            delay={i * 0.08}
                          />
                        ))}
                      </div>
                      <div>
                        <p className="mb-4 text-sm font-semibold">Gender</p>
                        {p.audienceDemographics.genderSplit.map((g, i) => (
                          <DemographicBar
                            key={g.label}
                            label={g.label}
                            percent={g.percent}
                            color={BAR_COLORS.pink}
                            delay={i * 0.08}
                          />
                        ))}
                      </div>
                      <div>
                        <p className="mb-4 text-sm font-semibold">Top locations</p>
                        {p.audienceDemographics.topLocations.map((l, i) => (
                          <DemographicBar
                            key={l.location}
                            label={l.location}
                            percent={l.percent}
                            color={BAR_COLORS.teal}
                            delay={i * 0.08}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-6 border-t border-border-subtle pt-4 text-xs text-ink-tertiary">
                      Demographics are reported by the creator&apos;s connected accounts and reviewed before publication.
                    </p>
                  </div>
                )}

                {active === "mediakit" && (
                  <div className="space-y-5">
                    <div className="relative overflow-hidden rounded-2xl bg-bg-dark-panel p-7 text-white">
                      <div className="dot-grid-dark absolute inset-0 opacity-50" />
                      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                          <span className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-white/10">
                            <FileText className="h-6 w-6 text-signal-lavender" />
                          </span>
                          <div>
                            <p className="font-display text-lg font-semibold">{p.name} — Media Kit</p>
                            <p className="font-tabular mt-0.5 text-xs text-white/50">{p.mediaKitUrl}</p>
                          </div>
                        </div>
                        <a
                          href="#request"
                          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-ink-primary transition-all hover:-translate-y-px hover:bg-white/90"
                        >
                          Request access
                        </a>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border-subtle bg-bg-surface p-6">
                      <p className="text-sm leading-relaxed text-ink-secondary">
                        The full media kit — audience snapshots, past partnerships and exact pricing — is shared with
                        brands once {p.name.split(" ")[0]} accepts your request.
                      </p>
                    </div>
                  </div>
                )}

                {active === "rates" && (
                  <div className="space-y-6">
                    <div className="rounded-2xl border border-border-subtle bg-bg-surface p-6">
                      <p className="eyebrow mb-4">Collaboration types</p>
                      <div className="flex flex-wrap gap-2">
                        {p.collaborationTypes.map((c) => (
                          <NicheChip key={c} label={c} />
                        ))}
                      </div>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface">
                      <div className="border-b border-border-subtle px-6 py-4">
                        <p className="text-sm font-semibold">Rate card</p>
                        <p className="text-xs text-ink-secondary">Published by the creator · updated {timeAgo(p.updatedAt)}</p>
                      </div>
                      <table className="w-full text-left text-sm">
                        <tbody className="font-tabular">
                          {p.rateCard.map((r, i) => (
                            <tr
                              key={r.type}
                              className={i < p.rateCard.length - 1 ? "border-b border-border-subtle" : ""}
                            >
                              <td className="px-6 py-4 text-ink-secondary">{r.type}</td>
                              <td className="px-6 py-4 text-right font-semibold">{r.priceRange}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className="border-t border-border-subtle bg-bg-base px-6 py-3.5 text-xs text-ink-secondary">
                        Multi-post and ambassador partnerships are usually priced on request.
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </Tabs>
        </div>

        {/* -------------------------------------------------------- Side rail */}
        <div id="request" className="space-y-5 lg:sticky lg:top-24 lg:h-fit">
          <EnquiryForm profileId={p.id} creatorName={p.name} replyHours={p.replyHours} />

          <div className="rounded-2xl border border-border-subtle bg-bg-surface p-5">
            <p className="eyebrow mb-4">Quick facts</p>
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-ink-secondary">
                  <MapPin className="h-3.5 w-3.5" /> Based in
                </dt>
                <dd className="font-medium">{p.location}</dd>
              </div>
              {p.replyHours && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 text-ink-secondary">
                    <Clock className="h-3.5 w-3.5" /> Avg. reply
                  </dt>
                  <dd className="font-tabular font-medium">{formatHours(p.replyHours)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-ink-secondary">
                  <ShieldCheck className="h-3.5 w-3.5" /> Status
                </dt>
                <dd>
                  <StatusBadge status={p.status} />
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* ----------------------------------------------------------- Similar */}
      {similar.length > 0 && (
        <section className="mt-20 border-t border-border-subtle pt-14">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-2.5">More like this</p>
              <h2 className="font-display text-2xl font-semibold">
                More in {p.niche[0]}
              </h2>
            </div>
            <Link
              href={`/directory?niche=${encodeURIComponent(p.niche[0])}`}
              className="text-sm font-semibold text-signal-violet hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => (
              <CreatorCard key={s.id} profile={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
