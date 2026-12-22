"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Dumbbell,
  HeartPulse,
  Apple,
  Users,
  Laptop,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { getPublishedProfiles } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { ErrorState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";

const CATEGORIES = [
  { label: "Strength", icon: Dumbbell, specialty: "Strength Training" },
  { label: "Yoga", icon: Sparkles, specialty: "Yoga" },
  { label: "Nutrition", icon: Apple, specialty: "Nutrition Coaching" },
  { label: "Group Classes", icon: Users, specialty: "HIIT" },
  { label: "Online Coaching", icon: Laptop, specialty: "" },
  { label: "Recovery", icon: HeartPulse, specialty: "Mobility & Recovery" },
];

export default function LandingPage() {
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getPublishedProfiles()
      .then((p) => {
        setProfiles(p.sort((a, b) => b.rating - a.rating).slice(0, 8));
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border-subtle px-5 py-20 sm:px-8 sm:py-28">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,rgba(198,255,58,0.08),transparent_50%)]" />
        <div className="mx-auto max-w-[1440px]">
          <Badge color="lime" className="mb-6">
            1,240+ Certified Pros
          </Badge>
          <h1 className="font-display max-w-3xl text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl">
            Your next <span className="gradient-lime-cyan bg-clip-text text-transparent">PR</span> starts
            here.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-text-muted">
            Find certified personal trainers, coaches, and studios by specialty, delivery mode, and
            price. No excuses, just results.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/directory"
              className="inline-flex items-center gap-2 rounded-[4px] bg-neon-lime px-6 py-3.5 font-display text-sm font-bold uppercase tracking-wide text-bg-base hover:brightness-110"
            >
              Find Your Trainer <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              ["1,240+", "Certified Pros"],
              ["98%", "Response Rate"],
              ["24", "Directory Listings Live"],
              ["4.8★", "Avg. Rating"],
            ].map(([value, label]) => (
              <div key={label}>
                <p className="font-stat text-3xl font-bold text-neon-lime sm:text-4xl">{value}</p>
                <p className="mt-1 text-xs uppercase tracking-wide text-text-muted">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-[1440px]">
          <h2 className="font-display mb-6 text-2xl font-bold">Browse by specialty</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.label}
                href={cat.specialty ? `/directory?specialty=${encodeURIComponent(cat.specialty)}` : "/directory?mode=online"}
                className="group flex flex-col items-center gap-3 rounded-[12px] border border-border-subtle bg-bg-surface p-5 text-center transition-all hover:-translate-y-1 hover:border-neon-cyan/60 hover:shadow-[0_0_24px_rgba(58,240,255,0.2)]"
              >
                <cat.icon className="h-7 w-7 text-neon-cyan transition-colors group-hover:text-neon-lime" />
                <span className="font-display text-sm font-bold">{cat.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-display text-2xl font-bold">Top-rated this month</h2>
            <Link href="/directory" className="text-sm font-semibold text-neon-lime hover:underline">
              View all
            </Link>
          </div>

          {error && <ErrorState onRetry={load} />}

          {!error && profiles === null && (
            <div className="flex gap-5 overflow-x-auto pb-2 snap-scroll">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="w-72 shrink-0">
                  <div className="h-80 animate-pulse rounded-[12px] bg-bg-surface-raised" />
                </div>
              ))}
            </div>
          )}

          {!error && profiles && profiles.length > 0 && (
            <div className="flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory snap-scroll">
              {profiles.map((p) => (
                <Link
                  key={p.id}
                  href={`/profile/${p.slug}`}
                  className="group w-72 shrink-0 snap-start rounded-[12px] border border-border-subtle bg-bg-surface p-4 transition-all hover:-translate-y-1 hover:border-neon-lime/60 hover:shadow-[0_0_24px_rgba(198,255,58,0.25)]"
                >
                  <div className="relative mb-4 h-40 w-full overflow-hidden rounded-[8px]">
                    <Image src={p.heroImageUrl} alt={p.name} fill className="object-cover" sizes="288px" />
                  </div>
                  <h3 className="font-display font-bold group-hover:text-neon-lime">{p.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-text-muted">{p.tagline}</p>
                  <div className="mt-3 flex items-center justify-between font-stat text-xs">
                    <span className="text-neon-lime">★ {p.rating.toFixed(1)}</span>
                    <span className="text-text-muted">{p.location ? p.location.city : "Online"}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
