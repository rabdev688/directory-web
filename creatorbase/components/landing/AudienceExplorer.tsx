"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import type { COBEOptions } from "cobe";
import { ArrowRight } from "lucide-react";
import type { Profile } from "@/lib/types";
import { COUNTRY_COORDINATES } from "@/lib/country-coordinates";
import { PlatformBadge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatFollowers, formatPercent } from "@/lib/utils";
import { Reveal } from "./Reveal";

const Globe = dynamic(() => import("@/components/magicui/globe").then((m) => m.Globe), { ssr: false });

const PICKS = 6;
const PANEL = "rounded-2xl border border-border-subtle bg-bg-surface p-6";

function globeConfig(profile: Profile): COBEOptions {
  return {
    width: 800,
    height: 800,
    onRender: () => {},
    devicePixelRatio: 2,
    phi: 0,
    theta: 0.3,
    dark: 0,
    diffuse: 0.6,
    mapSamples: 16000,
    mapBrightness: 1.6,
    mapBaseBrightness: 0,
    baseColor: [0.97, 0.97, 1],
    markerColor: [109 / 255, 94 / 255, 248 / 255],
    glowColor: [0.93, 0.92, 1],
    markers: profile.audienceDemographics.topLocations
      .filter((l) => COUNTRY_COORDINATES[l.location])
      .map((l) => ({ location: COUNTRY_COORDINATES[l.location], size: 0.05 + l.percent / 400 })),
  };
}

function AgeChart({ profile }: { profile: Profile }) {
  const ages = profile.audienceDemographics.ageRanges;
  const max = Math.max(...ages.map((a) => a.percent));
  return (
    <div className="flex h-56 items-end gap-3 sm:gap-5">
      {ages.map((a) => (
        <div key={a.range} className="flex h-full flex-1 flex-col justify-end gap-2 text-center">
          <span className="font-tabular text-sm font-semibold">{a.percent}%</span>
          <motion.div
            className={cn("rounded-t-lg", a.percent === max ? "bg-signal-violet" : "bg-signal-violet/25")}
            initial={{ height: 0 }}
            whileInView={{ height: `${(a.percent / max) * 72}%` }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 140, damping: 20 }}
          />
          <span className="font-tabular text-xs text-ink-secondary">{a.range}</span>
        </div>
      ))}
    </div>
  );
}

export function AudienceExplorer({ profiles }: { profiles: Profile[] | null }) {
  const picks = useMemo(() => profiles?.slice(0, PICKS) ?? null, [profiles]);
  const [index, setIndex] = useState(0);
  const p = picks?.[index];
  const config = useMemo(() => (p ? globeConfig(p) : undefined), [p]);

  return (
    <section id="features" className="scroll-mt-[72px] mx-auto max-w-[1400px] px-6 py-24 sm:py-32">
      <Reveal className="mb-12 grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <h2 className="font-display text-4xl leading-[1.08] font-bold tracking-[-0.03em] text-balance sm:text-5xl">
          See the audience behind the following.
        </h2>
        <div>
          <p className="max-w-md text-base leading-relaxed text-ink-secondary">
            Age, location and rates sit on every media kit. Pick a creator to read theirs.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {picks
              ? picks.map((c, i) => (
                  <button
                    key={c.id}
                    onClick={() => setIndex(i)}
                    aria-label={`Show ${c.name}'s audience`}
                    aria-pressed={i === index}
                    className="relative rounded-xl p-1"
                  >
                    {i === index && (
                      <motion.span
                        layoutId="audience-pick"
                        className="absolute inset-0 rounded-xl border-2 border-signal-violet"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      />
                    )}
                    <Image
                      src={c.avatarUrl}
                      alt=""
                      width={44}
                      height={44}
                      className={cn(
                        "h-11 w-11 rounded-lg object-cover transition-opacity",
                        i !== index && "opacity-60 hover:opacity-100",
                      )}
                    />
                  </button>
                ))
              : Array.from({ length: PICKS }).map((_, i) => (
                  <Skeleton key={i} className="h-[52px] w-[52px] rounded-xl" />
                ))}
          </div>
        </div>
      </Reveal>

      {!p ? (
        <Skeleton className="h-[620px] w-full rounded-2xl" />
      ) : (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className={cn(PANEL, "lg:col-span-7")}>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold">{p.name}</h3>
                <p className="text-sm text-ink-secondary">Audience by age</p>
              </div>
              <Link
                href={`/profile/${p.slug}`}
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-signal-violet"
              >
                Open media kit
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            <AgeChart key={p.id} profile={p} />
          </div>

          <div className={cn(PANEL, "relative min-h-[440px] overflow-hidden lg:col-span-5 lg:row-span-2")}>
            <h3 className="font-display text-lg font-semibold">Where they live</h3>
            <dl className="mt-4 space-y-2">
              {p.audienceDemographics.topLocations.map((l) => (
                <div key={l.location} className="flex justify-between text-sm">
                  <dt className="text-ink-secondary">{l.location}</dt>
                  <dd className="font-tabular font-semibold">{l.percent}%</dd>
                </div>
              ))}
            </dl>
            <Globe config={config} className="top-44 max-w-[520px]" />
          </div>

          <div className={cn(PANEL, "lg:col-span-4")}>
            <h3 className="font-display mb-4 text-lg font-semibold">What they charge</h3>
            <dl>
              {p.rateCard.map((r) => (
                <div key={r.type} className="flex justify-between gap-4 border-t border-border-subtle py-3 text-sm">
                  <dt className="text-ink-secondary">{r.type}</dt>
                  <dd className="font-tabular text-right font-semibold">{r.priceRange}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-2xl bg-bg-dark-panel p-6 text-white lg:col-span-3">
            <h3 className="font-display mb-4 text-lg font-semibold">Where they post</h3>
            <ul className="space-y-4">
              {p.platforms.map((s) => (
                <li key={s.platform}>
                  <PlatformBadge platform={s.platform} />
                  <p className="font-tabular mt-2 text-sm">
                    {formatFollowers(s.followers)}
                    <span className="ml-3 text-signal-teal">{formatPercent(s.engagementRate)}</span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
