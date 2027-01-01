"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import type { Platform, Profile } from "@/lib/types";
import { PLATFORM_OPTIONS } from "@/lib/types";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatFollowers, formatPercent } from "@/lib/utils";
import { Reveal } from "./Reveal";

const W = 860;
const H = 400;
const PAD = { l: 44, r: 20, t: 16, b: 36 };
const X_TICKS = [10_000, 30_000, 100_000, 300_000];

export function EngagementMap({ profiles }: { profiles: Profile[] | null }) {
  const router = useRouter();
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const data = useMemo(() => {
    if (!profiles?.length) return null;
    const points = profiles.flatMap((p) =>
      p.platforms.map((s) => ({ ...s, profile: p, key: `${p.id}-${s.platform}` })),
    );
    const logs = points.map((d) => Math.log10(d.followers));
    const [min, max] = [Math.min(...logs) - 0.08, Math.max(...logs) + 0.08];
    const yMax = Math.ceil(Math.max(...points.map((d) => d.engagementRate)) / 2) * 2;
    return {
      points,
      yMax,
      x: (followers: number) => PAD.l + ((Math.log10(followers) - min) / (max - min)) * (W - PAD.l - PAD.r),
      y: (rate: number) => H - PAD.b - (rate / yMax) * (H - PAD.t - PAD.b),
      reach: points.reduce((sum, d) => sum + d.followers, 0),
      engagement: points.reduce((sum, d) => sum + d.engagementRate, 0) / points.length,
      countries: new Set(profiles.flatMap((p) => p.audienceDemographics.topLocations.map((l) => l.location))).size,
    };
  }, [profiles]);

  const active = data?.points.find((d) => d.key === hovered);

  return (
    <section id="stats" className="scroll-mt-[72px] bg-bg-dark-panel text-white">
      <div className="mx-auto max-w-[1400px] px-6 py-24 sm:py-32">
        <Reveal className="mb-14 max-w-3xl">
          <h2 className="font-display text-4xl leading-[1.08] font-bold tracking-[-0.03em] text-balance sm:text-5xl">
            Every account, by reach and response.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70">
            Follower counts run left to right, engagement rate bottom to top. Select a point to open the media kit.
          </p>
        </Reveal>

        {!data ? (
          <Skeleton className="h-[460px] w-full bg-white/10" />
        ) : (
          <div className="grid gap-12 lg:grid-cols-[1fr_260px]">
            <div className="min-w-0">
              <div className="mb-5 flex flex-wrap gap-2">
                {[null, ...PLATFORM_OPTIONS].map((o) => (
                  <button
                    key={o ?? "all"}
                    onClick={() => setPlatform(o)}
                    aria-pressed={platform === o}
                    className={cn(
                      "rounded-full px-3 py-2 text-xs font-semibold transition-colors",
                      platform === o ? "bg-white text-ink-primary" : "bg-white/10 text-white/80 hover:bg-white/20",
                    )}
                  >
                    {o ?? "All platforms"}
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto">
                <div className="relative min-w-[600px]">
                  <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible">
                    <title>Followers against engagement rate for every creator account</title>
                    {Array.from({ length: data.yMax / 2 + 1 }, (_, i) => i * 2).map((t) => (
                      <g key={t}>
                        <line
                          x1={PAD.l}
                          x2={W - PAD.r}
                          y1={data.y(t)}
                          y2={data.y(t)}
                          stroke="white"
                          strokeOpacity="0.08"
                        />
                        <text
                          x={PAD.l - 10}
                          y={data.y(t) + 4}
                          textAnchor="end"
                          className="font-tabular fill-white/60 text-[11px]"
                        >
                          {t}%
                        </text>
                      </g>
                    ))}
                    {X_TICKS.map((t) => (
                      <text
                        key={t}
                        x={data.x(t)}
                        y={H - 10}
                        textAnchor="middle"
                        className="font-tabular fill-white/60 text-[11px]"
                      >
                        {formatFollowers(t)}
                      </text>
                    ))}
                    {data.points.map((d, i) => {
                      const on = !platform || d.platform === platform;
                      return (
                        <g
                          key={d.key}
                          role="link"
                          tabIndex={on ? 0 : -1}
                          aria-label={`${d.profile.name} on ${d.platform}: ${formatFollowers(d.followers)} followers, ${formatPercent(d.engagementRate)} engagement`}
                          onPointerEnter={() => setHovered(d.key)}
                          onPointerLeave={() => setHovered(null)}
                          onFocus={() => setHovered(d.key)}
                          onBlur={() => setHovered(null)}
                          onClick={() => router.push(`/profile/${d.profile.slug}`)}
                          onKeyDown={(e) => e.key === "Enter" && router.push(`/profile/${d.profile.slug}`)}
                          className={cn(
                            "cursor-pointer transition-opacity duration-300",
                            !on && "pointer-events-none opacity-10",
                          )}
                        >
                          <circle cx={data.x(d.followers)} cy={data.y(d.engagementRate)} r="16" fill="transparent" />
                          <motion.circle
                            cx={data.x(d.followers)}
                            cy={data.y(d.engagementRate)}
                            fill={
                              d.engagementRate >= data.engagement
                                ? "var(--color-signal-teal)"
                                : "var(--color-signal-violet)"
                            }
                            initial={{ r: 0 }}
                            whileInView={{ r: 7 }}
                            whileHover={{ r: 11 }}
                            viewport={{ once: true }}
                            transition={{ type: "spring", stiffness: 300, damping: 20, delay: i * 0.012 }}
                          />
                        </g>
                      );
                    })}
                  </svg>
                  {active && (
                    <div
                      className={cn(
                        "pointer-events-none absolute z-10 rounded-lg bg-white px-3 py-2 text-ink-primary shadow-xl",
                        data.x(active.followers) > W * 0.7 ? "-translate-x-[calc(100%+16px)]" : "translate-x-4",
                        "-translate-y-1/2",
                      )}
                      style={{
                        left: `${(data.x(active.followers) / W) * 100}%`,
                        top: `${(data.y(active.engagementRate) / H) * 100}%`,
                      }}
                    >
                      <p className="text-sm font-semibold whitespace-nowrap">{active.profile.name}</p>
                      <p className="font-tabular text-xs whitespace-nowrap text-ink-secondary">
                        {active.platform} · {formatFollowers(active.followers)} · {formatPercent(active.engagementRate)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-5 text-xs text-white/70">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-signal-teal" /> At or above average engagement
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-signal-violet" /> Below average
                </span>
              </div>
            </div>

            <dl className="grid grid-cols-2 content-start gap-x-6 gap-y-10 lg:grid-cols-1">
              {[
                { label: "vetted creators", value: profiles!.length, decimals: 0, suffix: "" },
                { label: "combined followers", value: data.reach / 1_000_000, decimals: 1, suffix: "M" },
                { label: "average engagement", value: data.engagement, decimals: 1, suffix: "%" },
                { label: "audience countries", value: data.countries, decimals: 0, suffix: "" },
              ].map((s) => (
                <div key={s.label} className="flex flex-col-reverse">
                  <dt className="mt-1 text-sm text-white/70">{s.label}</dt>
                  <dd className="font-tabular text-4xl font-semibold sm:text-5xl">
                    <NumberTicker value={s.value} decimalPlaces={s.decimals} className="tracking-tight" />
                    {s.suffix}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </section>
  );
}
