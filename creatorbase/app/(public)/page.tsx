"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeDollarSign,
  BarChart3,
  Check,
  Inbox,
  Search,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import { getPublishedProfiles } from "@/lib/storage";
import { NICHE_OPTIONS, type Profile } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { ButtonLink } from "@/components/ui/Button";
import { PlatformBadge, DeltaChip } from "@/components/ui/Badge";
import { CreatorCard } from "@/components/features/CreatorCard";
import { CountUp } from "@/components/features/CountUp";
import { CreatorCardSkeleton } from "@/components/ui/Skeleton";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn, formatPercent } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

const BRAND_LOGOS = [
  "Fernglow",
  "Brightfield",
  "Vantage",
  "Loop Thrift",
  "Groundwork",
  "Harvest Row",
  "ClearSkin Labs",
  "Northwind",
  "Lumen Fitness",
  "Palette Cosmetics",
];

const FEATURES = [
  {
    icon: BarChart3,
    title: "Real audience data",
    description:
      "Follower counts, engagement rates and audience geography on every profile — pulled from the creator, verified by our review team.",
  },
  {
    icon: BadgeDollarSign,
    title: "Published rate cards",
    description:
      "See what creators actually charge per deliverable before a single email goes out. No awkward budget conversations.",
  },
  {
    icon: Search,
    title: "Niche-precise search",
    description:
      "Filter by platform, niche, audience size and engagement until your shortlist is exactly the ten people you needed.",
  },
  {
    icon: Inbox,
    title: "One place for outreach",
    description:
      "Partnership requests, briefs and replies stay attached to the profile — so your team always has the full context.",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Search the directory",
    description: "Filter by niche, platform, audience size and engagement until the shortlist is exactly right.",
  },
  {
    number: "02",
    title: "Vet the numbers",
    description: "Open any profile for audience demographics, per-platform stats and published rate cards.",
  },
  {
    number: "03",
    title: "Start the conversation",
    description: "Send a partnership request with your brief attached — it lands in the creator's inbox right away.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "CreatorBase replaced three spreadsheets and a very long email thread. We shortlist creators in an afternoon now, and the rate cards mean budget talks start from reality.",
    name: "Priyanka Desai",
    role: "Partnerships Lead, Brightfield Agency",
    avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=160&h=160&q=80",
  },
  {
    quote:
      "We used to find out an audience was wrong after the spend. Now the demographic breakdown is on the profile, before we ever reach out. It has quietly saved us a quarter of our budget.",
    name: "Marcus Hale",
    role: "Growth Director, Vantage Laptops",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=160&h=160&q=80",
  },
  {
    quote:
      "Four beauty creators who actually match our audience, all vetted by the numbers. Our last campaign had the best cost-per-acquisition we've ever recorded.",
    name: "Elena Ruiz",
    role: "Brand Manager, Fernglow Skincare",
    avatar: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=160&h=160&q=80",
  },
];

const TRUST_AVATARS = [
  "https://images.unsplash.com/photo-1517070208541-6ddc4d3efbcb?auto=format&fit=crop&w=96&h=96&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=96&h=96&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=96&h=96&q=80",
];

/* ------------------------------------------------------------------ */
/* Hero product mock                                                    */
/* ------------------------------------------------------------------ */

function HeroPanel({ profiles }: { profiles: Profile[] | null }) {
  const rows = profiles?.slice(0, 3) ?? [];

  return (
    <div className="relative">
      <motion.div
        initial={{ opacity: 0, y: 34 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.15, ease: EASE }}
        className="relative z-10 rounded-[22px] border border-border-subtle bg-bg-surface p-4 shadow-[0_60px_100px_-64px_rgba(0,0,0,0.65)] sm:p-5"
      >
        <div className="flex items-center gap-3 rounded-xl border border-border-subtle bg-bg-base px-3.5 py-3">
          <Search className="h-4 w-4 flex-shrink-0 text-ink-tertiary" />
          <span className="flex-1 truncate text-sm text-ink-tertiary">Search by niche, audience size or rate…</span>
          <span className="flex items-center gap-1.5 rounded-lg bg-ink-primary px-2.5 py-1.5 text-[11px] font-semibold text-white">
            <SlidersHorizontal className="h-3 w-3" /> Filters
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {["TikTok", "Engagement ≥ 5%", "100K–500K followers"].map((chip) => (
            <span
              key={chip}
              className="rounded-full border border-signal-violet/30 bg-signal-violet-tint px-2.5 py-1 text-[11px] font-semibold text-signal-violet"
            >
              {chip}
            </span>
          ))}
        </div>

        <div className="mt-4 space-y-2.5">
          {profiles === null &&
            [0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3 rounded-xl border border-border-subtle p-3">
                <div className="h-9 w-9 animate-pulse rounded-full bg-[#ececec]" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-[#ececec]" />
                  <div className="h-2.5 w-1/4 animate-pulse rounded bg-[#f2f2f3]" />
                </div>
              </div>
            ))}
          {rows.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.45 + i * 0.12, ease: EASE }}
              className="flex items-center gap-3 rounded-xl border border-border-subtle bg-bg-surface p-3 transition-all hover:border-ink-primary/15 hover:shadow-[0_12px_28px_-22px_rgba(0,0,0,0.6)]"
            >
              <Avatar src={p.avatarUrl} name={p.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold leading-tight">{p.name}</p>
                <p className="truncate text-[11px] text-ink-secondary">
                  {p.niche.join(" · ")} — {p.location}
                </p>
              </div>
              <PlatformBadge platform={p.platforms[0].platform} className="hidden sm:inline-flex" />
              <div className="font-tabular text-right">
                <p className="text-[13px] font-semibold leading-tight">{formatPercent(p.platforms[0].engagementRate)}</p>
                <p className="text-[10px] uppercase tracking-wider text-ink-tertiary">engage</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3.5 text-xs">
          <span className="font-tabular text-ink-secondary">1,284 creators match</span>
          <Link href="/directory" className="flex items-center gap-1 font-semibold text-signal-violet hover:underline">
            Open in directory <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.9, ease: EASE }}
        className="absolute -right-3 -top-7 z-20 hidden animate-float rounded-xl border border-border-subtle bg-bg-surface px-4 py-3 shadow-[0_24px_50px_-30px_rgba(0,0,0,0.55)] sm:block"
      >
        <p className="eyebrow mb-1.5 text-[10px]">Audience quality</p>
        <div className="flex items-center gap-2.5">
          <span className="font-tabular text-xl font-semibold">92</span>
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-border-subtle">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "92%" }}
              transition={{ duration: 1.1, delay: 1.1, ease: EASE }}
              className="h-full rounded-full bg-gradient-to-r from-signal-violet to-signal-pink"
            />
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.05, ease: EASE }}
        className="absolute -bottom-7 -left-4 z-20 hidden animate-float rounded-xl border border-border-subtle bg-bg-surface px-4 py-3 shadow-[0_24px_50px_-30px_rgba(0,0,0,0.55)] sm:block"
        style={{ animationDelay: "1.4s" }}
      >
        <p className="text-[13px] font-semibold leading-tight">Engagement vs. category</p>
        <div className="mt-1.5 flex items-center gap-2">
          <DeltaChip value={18} />
          <span className="text-[11px] text-ink-secondary">last 90 days</span>
        </div>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                 */
/* ------------------------------------------------------------------ */

export default function LandingPage() {
  const [profiles, setProfiles] = useState<Profile[] | null>(null);

  useEffect(() => {
    getPublishedProfiles().then(setProfiles);
  }, []);

  const totalCreators = profiles?.length ?? 0;
  const avgEngagement = profiles
    ? (
        profiles.flatMap((p) => p.platforms.map((pl) => pl.engagementRate)).reduce((a, b) => a + b, 0) /
        profiles.flatMap((p) => p.platforms).length
      ).toFixed(1)
    : "—";

  const nicheStats = useMemo(
    () =>
      NICHE_OPTIONS.map((name) => {
        const list = profiles?.filter((p) => p.niche.includes(name)) ?? [];
        const rates = list.flatMap((p) => p.platforms.map((pl) => pl.engagementRate));
        return {
          name,
          count: list.length,
          avg: rates.length ? rates.reduce((a, b) => a + b, 0) / rates.length : 0,
        };
      }),
    [profiles]
  );

  const featured = profiles ? profiles.slice(0, 6) : [];

  return (
    <div className="overflow-x-hidden">
      {/* ---------------------------------------------------------------- Hero */}
      <section className="relative overflow-hidden">
        <div
          className="dot-grid-bg absolute inset-0"
          style={{
            maskImage: "radial-gradient(ellipse 90% 70% at 50% 0%, black 35%, transparent 78%)",
            WebkitMaskImage: "radial-gradient(ellipse 90% 70% at 50% 0%, black 35%, transparent 78%)",
          }}
        />
        <div className="mesh-blob -left-32 -top-40 h-[440px] w-[440px] bg-signal-lavender" />
        <div className="mesh-blob -right-24 top-0 h-[400px] w-[400px] bg-signal-pink opacity-45" />
        <div className="mesh-blob bottom-0 left-1/3 h-[300px] w-[300px] bg-[#bcd4ff] opacity-40" />

        <div className="relative mx-auto grid max-w-[1400px] items-center gap-14 px-6 pb-24 pt-16 lg:grid-cols-[1.02fr_1fr] lg:pb-32 lg:pt-24">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-surface px-3.5 py-1.5 text-[12px] font-semibold shadow-sm"
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-signal-violet to-signal-pink">
                <Star className="h-2.5 w-2.5 text-white" fill="currentColor" />
              </span>
              The creator directory for measurable partnerships
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EASE }}
              className="font-display mt-6 text-[clamp(2.5rem,5.6vw,4.4rem)] font-semibold leading-[1.02] tracking-[-0.03em]"
            >
              Find creators brands can{" "}
              <span className="text-gradient">actually measure</span>.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16, ease: EASE }}
              className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-secondary"
            >
              Vet creators by the numbers — real follower counts, engagement rates and audience data, not vibes. Then
              start the conversation without leaving CreatorBase.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease: EASE }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <ButtonLink href="/directory" size="lg">
                Browse creators <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/#how-it-works" variant="secondary" size="lg">
                See how it works
              </ButtonLink>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.4, ease: EASE }}
              className="mt-9 flex items-center gap-3.5"
            >
              <div className="flex -space-x-2.5">
                {TRUST_AVATARS.map((src, i) => (
                  <span
                    key={src}
                    className="relative h-8 w-8 overflow-hidden rounded-full border-2 border-bg-base bg-border-subtle"
                  >
                    <Image src={src} alt="" fill sizes="32px" className="object-cover" priority={i === 0} />
                  </span>
                ))}
              </div>
              <p className="text-[13px] leading-snug text-ink-secondary">
                <span className="font-semibold text-ink-primary">1,200+ brand and agency teams</span>
                vet creators here every week
              </p>
            </motion.div>
          </div>

          <HeroPanel profiles={profiles} />
        </div>
      </section>

      {/* ------------------------------------------------------------ Marquee */}
      <section className="border-y border-border-subtle bg-bg-surface py-7">
        <p className="eyebrow mb-5 text-center">Trusted by partnership teams at</p>
        <div
          className="relative overflow-hidden"
          style={{
            maskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
            WebkitMaskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
          }}
        >
          <div className="flex w-max animate-marquee items-center gap-14 pr-14">
            {[...BRAND_LOGOS, ...BRAND_LOGOS].map((logo, i) => (
              <span
                key={`${logo}-${i}`}
                className="font-display whitespace-nowrap text-lg font-semibold tracking-tight text-ink-tertiary transition-colors hover:text-ink-primary"
              >
                {logo}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- Features */}
      <section id="features" className="mx-auto max-w-[1400px] scroll-mt-24 px-6 py-20 lg:py-28">
        <SectionHeading
          eyebrow="Why CreatorBase"
          title={
            <>
              Everything you need to vet a partnership{" "}
              <span className="text-ink-secondary">before it starts</span>
            </>
          }
          description="One directory, one set of numbers, one place to start the conversation — built for the way brand teams actually shortlist creators."
          action={
            <ButtonLink href="/directory" variant="secondary">
              Explore the directory <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          }
        />

        <RevealGroup className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <RevealItem key={f.title}>
              <div className="metric-card-hover group h-full rounded-2xl border border-border-subtle bg-bg-surface p-6">
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-signal-violet-tint text-signal-violet transition-all duration-300 group-hover:rotate-[-6deg] group-hover:scale-110 group-hover:bg-ink-primary group-hover:text-white">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{f.description}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      {/* --------------------------------------------------------- Categories */}
      <section className="border-y border-border-subtle bg-bg-surface py-20 lg:py-24">
        <div className="mx-auto max-w-[1400px] px-6">
          <SectionHeading
            eyebrow="Browse"
            title="Start with the niche you need"
            description="Eight categories, thousands of vetted profiles — every one with audience data and a published rate card."
            action={
              <ButtonLink href="/directory" variant="secondary">
                View all creators <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            }
          />

          <RevealGroup className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {nicheStats.map((n) => (
              <RevealItem key={n.name}>
                <Link
                  href={`/directory?niche=${encodeURIComponent(n.name)}`}
                  className="metric-card-hover group flex h-full flex-col rounded-2xl border border-border-subtle bg-bg-base p-5 transition-colors hover:bg-bg-surface"
                >
                  <div className="flex items-start justify-between">
                    <span className="font-display text-[15px] font-semibold">{n.name}</span>
                    <ArrowUpRight className="h-4 w-4 text-ink-tertiary transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink-primary" />
                  </div>
                  <div className="font-tabular mt-8 flex items-end gap-4">
                    <div>
                      <p className="text-2xl font-semibold leading-none">{profiles ? n.count : "—"}</p>
                      <p className="eyebrow mt-1.5 text-[10px]">Creators</p>
                    </div>
                    <div className="border-l border-border-subtle pl-4">
                      <p className="text-2xl font-semibold leading-none text-signal-violet">
                        {profiles && n.avg ? n.avg.toFixed(1) : "—"}%
                      </p>
                      <p className="eyebrow mt-1.5 text-[10px]">Avg. engage</p>
                    </div>
                  </div>
                </Link>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* -------------------------------------------- Alternating block: data */}
      <section className="mx-auto max-w-[1400px] px-6 py-20 lg:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow mb-3">Audience intelligence</p>
            <h2 className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-semibold leading-[1.08]">
              Vet the audience, not just the follower count
            </h2>
            <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-ink-secondary">
              Every profile carries the breakdown brands actually ask for — age, gender and top locations — so you know
              who will see the content before the budget leaves the account.
            </p>
            <ul className="mt-7 space-y-3.5">
              {[
                "Age, gender and geo breakdowns on every profile",
                "Per-platform stats, not blended averages",
                "Engagement measured against the niche benchmark",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px]">
                  <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-signal-teal-tint">
                    <Check className="h-3 w-3 text-[#0b8f80]" />
                  </span>
                  <span className="text-ink-secondary">{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <ButtonLink href="/directory" variant="secondary">
                See it on a real profile <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative rounded-[24px] border border-border-subtle bg-gradient-to-br from-[#f6f4ff] via-bg-surface to-[#fff3f9] p-6 shadow-[0_50px_90px_-70px_rgba(0,0,0,0.7)] sm:p-8">
              <div className="rounded-2xl border border-border-subtle bg-bg-surface p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=120&h=120&q=80"
                      name="Zuri Adebayo"
                      size="sm"
                    />
                    <div>
                      <p className="text-[13px] font-semibold leading-tight">Zuri Adebayo</p>
                      <p className="text-[11px] text-ink-secondary">Beauty ·526K on TikTok</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-signal-teal-tint px-2.5 py-1 text-[11px] font-semibold text-[#0b8f80]">
                    Verified
                  </span>
                </div>

                <p className="eyebrow mb-3 text-[10px]">Audience breakdown</p>
                {[
                  { label: "Women", value: 68, color: "linear-gradient(90deg,#5b4bf5,#9b7bff)" },
                  { label: "Men", value: 29, color: "linear-gradient(90deg,#c9b8ff,#ffa3d1)" },
                  { label: "Other", value: 3, color: "#e6e6e8" },
                ].map((row, i) => (
                  <div key={row.label} className="mb-2.5">
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-ink-secondary">{row.label}</span>
                      <span className="font-tabular font-semibold">{row.value}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-border-subtle">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${row.value}%` }}
                        viewport={{ once: true, margin: "-60px" }}
                        transition={{ duration: 1, delay: 0.2 + i * 0.14, ease: EASE }}
                        className="h-full rounded-full"
                        style={{ background: row.color }}
                      />
                    </div>
                  </div>
                ))}

                <div className="mt-5 grid grid-cols-3 gap-3 border-t border-border-subtle pt-4 text-center">
                  {[
                    { label: "18–24", value: "41%" },
                    { label: "25–34", value: "33%" },
                    { label: "35+", value: "18%" },
                  ].map((cell) => (
                    <div key={cell.label}>
                      <p className="font-tabular text-lg font-semibold leading-none">{cell.value}</p>
                      <p className="eyebrow mt-1 text-[10px]">{cell.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="absolute -bottom-5 -right-3 hidden rounded-xl border border-border-subtle bg-bg-surface px-4 py-3 shadow-[0_24px_50px_-30px_rgba(0,0,0,0.55)] sm:block">
                <p className="text-[12px] font-semibold leading-tight">Top locations</p>
                <p className="mt-1 text-[11px] text-ink-secondary">US 44% · NG 21% · UK 12%</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* --------------------------------------- Alternating block: rate cards */}
      <section className="border-y border-border-subtle bg-bg-surface py-20 lg:py-28">
        <div className="mx-auto max-w-[1400px] px-6">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <Reveal className="order-2 lg:order-1">
              <div className="relative rounded-[24px] border border-border-subtle bg-gradient-to-br from-bg-base to-[#f0eeff] p-6 shadow-[0_50px_90px_-70px_rgba(0,0,0,0.7)] sm:p-8">
                <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface shadow-sm">
                  <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
                    <div>
                      <p className="text-[13px] font-semibold leading-tight">Mara Jettinger</p>
                      <p className="text-[11px] text-ink-secondary">Rate card · updated 2 weeks ago</p>
                    </div>
                    <PlatformBadge platform="Instagram" />
                  </div>
                  <div className="px-5 py-2">
                    {[
                      { type: "Instagram Reel", price: "$1,800 – $2,400" },
                      { type: "TikTok Video", price: "$2,200 – $3,000" },
                      { type: "UGC Package (3 assets)", price: "$1,200" },
                    ].map((row, i) => (
                      <motion.div
                        key={row.type}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-60px" }}
                        transition={{ duration: 0.5, delay: 0.15 + i * 0.12, ease: EASE }}
                        className="flex items-center justify-between border-b border-border-subtle py-3.5 last:border-b-0"
                      >
                        <span className="text-sm text-ink-secondary">{row.type}</span>
                        <span className="font-tabular text-sm font-semibold">{row.price}</span>
                      </motion.div>
                    ))}
                  </div>
                  <div className="border-t border-border-subtle bg-bg-base px-5 py-3.5">
                    <p className="text-[12px] text-ink-secondary">
                      Rates published by the creator — <span className="font-semibold text-ink-primary">negotiable</span>{" "}
                      on multi-post partnerships.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="order-1 lg:order-2">
              <p className="eyebrow mb-3">Transparent pricing</p>
              <h2 className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-semibold leading-[1.08]">
                Every rate card, up front
              </h2>
              <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-ink-secondary">
                Creators publish what they charge per deliverable, and you see it before you reach out. Budget the
                campaign from the first conversation instead of the third call.
              </p>
              <ul className="mt-7 space-y-3.5">
                {[
                  "Pricing by deliverable, not vague packages",
                  "Collaboration types the creator actually accepts",
                  "Media kit available in one click",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[15px]">
                    <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-signal-teal-tint">
                      <Check className="h-3 w-3 text-[#0b8f80]" />
                    </span>
                    <span className="text-ink-secondary">{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <ButtonLink href="/directory" variant="secondary">
                  Browse rate cards <ArrowRight className="h-4 w-4" />
                </ButtonLink>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------ Alternating block: photo */}
      <section className="mx-auto max-w-[1400px] px-6 py-20 lg:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow mb-3">Outreach</p>
            <h2 className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-semibold leading-[1.08]">
              Start the conversation from the profile
            </h2>
            <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-ink-secondary">
              Send a partnership request with your brief, campaign type and budget attached. It lands in the
              creator&apos;s inbox with the full context — and your team can see exactly where every request stands.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-border-subtle pt-6">
              {[
                { value: "18h", label: "Avg. first reply" },
                { value: "91%", label: "Response rate" },
                { value: "3×", label: "Faster shortlisting" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-tabular font-display text-2xl font-semibold">{stat.value}</p>
                  <p className="eyebrow mt-1 text-[10px]">{stat.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <ButtonLink href="/directory">
                Find your next creator <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative overflow-hidden rounded-[24px] border border-border-subtle shadow-[0_50px_90px_-70px_rgba(0,0,0,0.7)]">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="https://images.unsplash.com/photo-1611926653458-09294b3142bf?auto=format&fit=crop&w=1100&q=80"
                  alt="Creator filming content in a home studio"
                  fill
                  sizes="(max-width: 1024px) 90vw, 640px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
              </div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
                className="absolute left-4 right-4 bottom-4 rounded-2xl border border-white/15 bg-black/70 p-4 backdrop-blur-md sm:left-6 sm:right-auto sm:w-[300px]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-signal-lavender to-signal-pink">
                    <Inbox className="h-4 w-4 text-white" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-white">Partnership request sent</p>
                    <p className="truncate text-[11px] text-white/60">Fernglow Skincare · Vitamin C launch</p>
                  </div>
                  <span className="ml-auto rounded-full bg-signal-teal px-2 py-0.5 text-[10px] font-bold text-white">
                    NEW
                  </span>
                </div>
              </motion.div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ Stats */}
      <section id="stats" className="relative scroll-mt-24 overflow-hidden bg-bg-dark-panel py-20 lg:py-24">
        <div className="dot-grid-dark absolute inset-0 opacity-60" />
        <div className="mesh-blob -left-20 top-0 h-[320px] w-[320px] bg-signal-violet opacity-30" />
        <div className="mesh-blob -right-16 bottom-0 h-[300px] w-[300px] bg-signal-pink opacity-25" />

        <div className="relative mx-auto max-w-[1400px] px-6">
          <Reveal className="mb-12 max-w-2xl">
            <p className="eyebrow mb-3 text-white/50">Platform numbers</p>
            <h2 className="font-display text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold leading-tight text-white">
              The numbers behind the directory
            </h2>
          </Reveal>

          <RevealGroup className="grid grid-cols-2 gap-x-8 gap-y-10 border-t border-white/10 pt-10 lg:grid-cols-4" stagger={0.1}>
            {[
              { value: 12.4, decimals: 1, suffix: "K", label: "Creators vetted" },
              { value: 4.6, decimals: 1, suffix: "%", label: "Median engagement" },
              { value: 18, decimals: 0, suffix: "h", label: "Avg. first reply" },
              { value: 1284, decimals: 0, suffix: "", label: "Campaigns matched" },
            ].map((stat) => (
              <RevealItem key={stat.label} y={16}>
                <div>
                  <CountUp
                    value={stat.value}
                    decimals={stat.decimals}
                    suffix={stat.suffix}
                    className="font-display block text-[clamp(2.25rem,4.5vw,3.5rem)] font-semibold leading-none text-white"
                  />
                  <p className="eyebrow mt-3 text-white/45">{stat.label}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* ------------------------------------------------------- How it works */}
      <section id="how-it-works" className="mx-auto max-w-[1400px] scroll-mt-24 px-6 py-20 lg:py-28">
        <SectionHeading
          eyebrow="How it works"
          title="From search to signed, in three steps"
          description="No onboarding call, no gatekeeping — the directory is open the moment you land."
          align="center"
        />

        <RevealGroup className="relative grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="absolute left-0 right-0 top-[76px] hidden border-t border-dashed border-border-subtle md:block" />
          {STEPS.map((step, i) => (
            <RevealItem key={step.number}>
              <div className="relative h-full rounded-2xl border border-border-subtle bg-bg-surface p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-34px_rgba(0,0,0,0.5)]">
                <span className="font-display inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-signal-violet via-[#8b7bff] to-signal-pink text-lg font-semibold text-white shadow-[0_12px_28px_-16px_rgba(91,75,245,0.9)]">
                  {step.number}
                </span>
                <h3 className="font-display mt-6 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">{step.description}</p>
                {i === 2 && (
                  <div className="mt-6">
                    <Link
                      href="/directory"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-signal-violet hover:underline"
                    >
                      Start now <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      {/* ---------------------------------------------------- Featured grid */}
      <section id="featured" className="border-y border-border-subtle bg-bg-surface py-20 scroll-mt-24 lg:py-28">
        <div className="mx-auto max-w-[1400px] px-6">
          <SectionHeading
            eyebrow="Featured creators"
            title="Profiles worth a second look"
            description="Updated weekly by our review team — every profile carries live audience data and a published rate card."
            action={
              <ButtonLink href="/directory" variant="secondary">
                View all {totalCreators || ""} creators <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            }
          />

          {profiles === null && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <CreatorCardSkeleton key={i} />
              ))}
            </div>
          )}

          {profiles !== null && (
            <RevealGroup className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((p) => (
                <RevealItem key={p.id} className="h-full">
                  <CreatorCard profile={p} className="h-full" />
                </RevealItem>
              ))}
            </RevealGroup>
          )}

          <Reveal className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-bg-base px-6 py-5">
            <p className="text-sm text-ink-secondary">
              <span className="font-tabular font-semibold text-ink-primary">{totalCreators || "—"}</span> vetted creators
              live · average engagement{" "}
              <span className="font-tabular font-semibold text-ink-primary">{avgEngagement}%</span>
            </p>
            <Link
              href="/directory"
              className="flex items-center gap-1.5 text-sm font-semibold text-signal-violet hover:underline"
            >
              Open the full directory <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------ Testimonials */}
      <section id="stories" className="mx-auto max-w-[1400px] scroll-mt-24 px-6 py-20 lg:py-28">
        <SectionHeading
          eyebrow="Customer stories"
          title="Teams that stopped guessing"
          description="How brand and agency teams run their creator programs on CreatorBase."
          align="center"
        />

        <RevealGroup className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <RevealItem key={t.name} className="h-full">
              <figure
                className={cn(
                  "flex h-full flex-col rounded-2xl border p-7 transition-all duration-300 hover:-translate-y-1",
                  i === 1
                    ? "border-transparent bg-bg-dark-panel text-white shadow-[0_30px_60px_-40px_rgba(0,0,0,0.8)]"
                    : "border-border-subtle bg-bg-surface"
                )}
              >
                <div className="mb-5 flex gap-1">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star
                      key={s}
                      className={cn("h-4 w-4", i === 1 ? "text-signal-pink" : "text-signal-amber")}
                      fill="currentColor"
                    />
                  ))}
                </div>
                <blockquote
                  className={cn(
                    "flex-1 text-[15px] leading-relaxed",
                    i === 1 ? "text-white/85" : "text-ink-secondary"
                  )}
                >
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t pt-5" style={{ borderColor: i === 1 ? "rgba(255,255,255,0.12)" : undefined }}>
                  <Avatar src={t.avatar} name={t.name} size="sm" />
                  <div className="min-w-0">
                    <p className={cn("truncate text-sm font-semibold", i === 1 && "text-white")}>{t.name}</p>
                    <p className={cn("truncate text-xs", i === 1 ? "text-white/55" : "text-ink-secondary")}>{t.role}</p>
                  </div>
                </figcaption>
              </figure>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      {/* ---------------------------------------------------------- CTA band */}
      <section className="relative overflow-hidden bg-bg-dark-panel">
        <div className="dot-grid-dark absolute inset-0 opacity-50" />
        <div className="mesh-blob -left-24 bottom-0 h-[380px] w-[380px] bg-signal-violet opacity-40" />
        <div className="mesh-blob -right-20 -top-20 h-[360px] w-[360px] bg-signal-pink opacity-35" />

        <div className="relative mx-auto max-w-[1400px] px-6 py-24 text-center lg:py-28">
          <Reveal>
            <h2 className="font-display mx-auto max-w-3xl text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[1.05] text-white">
              Start vetting creators with <span className="text-gradient-dark">real data</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-[16px] leading-relaxed text-white/60">
              Browse the directory, shortlist in an afternoon and send your first partnership request today.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <ButtonLink href="/directory" variant="light" size="lg">
                Browse creators <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink
                href="/onboarding/1"
                size="lg"
                className="border border-white/20 bg-transparent text-white shadow-none hover:bg-white/10"
              >
                Build your media kit
              </ButtonLink>
            </div>
            <p className="eyebrow mt-7 text-white/40">Free to browse · New profiles added every week</p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
