"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getPublishedProfiles } from "@/lib/storage";
import { CATEGORY_OPTIONS } from "@/lib/types";
import type { Profile } from "@/lib/types";
import { CategoryTag } from "@/components/ui/Badge";
import { OrnamentDivider } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

const CATEGORY_IMAGES: Record<string, string> = {
  Venue: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=600&q=70",
  Photography: "https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=70",
  Planning: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&q=70",
  "Beauty & Makeup": "https://images.unsplash.com/photo-1545232979-8bf68ee9b1af?w=600&q=70",
  Florals: "https://images.unsplash.com/photo-1550005809-91ad75fb315f?w=600&q=70",
  Entertainment: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=600&q=70",
};

export default function LandingPage() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [search, setSearch] = useState("");
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  useEffect(() => {
    getPublishedProfiles().then(setProfiles);
  }, []);

  useEffect(() => {
    if (!profiles || profiles.length < 2) return;
    const interval = setInterval(() => setSpotlightIdx((i) => (i + 1) % Math.min(profiles.length, 3)), 7000);
    return () => clearInterval(interval);
  }, [profiles]);

  const featured = profiles ? [...profiles].sort((a, b) => b.rating - a.rating).slice(0, 3) : [];
  const spotlight = featured[spotlightIdx];

  return (
    <div>
      <section className="relative flex min-h-[80vh] items-center justify-center overflow-hidden">
        <div className="absolute inset-0 gradient-dawn" />
        <Image
          src="https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=1600&q=70"
          alt=""
          fill
          priority
          className="object-cover opacity-70 mix-blend-multiply"
        />
        <div className="relative z-10 mx-auto max-w-2xl px-6 text-center">
          <p className="eyebrow mb-4">The Wedding Vendor Directory</p>
          <h1 className="font-display text-5xl font-medium leading-tight text-ink-primary sm:text-6xl">
            Your day, <span className="italic">beautifully</span> planned.
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-base text-ink-primary/80">
            Discover venues, photographers, planners, and artisans who will help you say yes to every detail.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              router.push(`/directory?q=${encodeURIComponent(search)}`);
            }}
            className="mx-auto mt-8 flex max-w-md items-center gap-2 rounded-full border border-champagne-accent/40 bg-white/80 p-1.5 backdrop-blur"
          >
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search venues, photographers, florals…"
              className="flex-1 bg-transparent px-4 py-2 text-sm outline-none placeholder:text-ink-secondary"
            />
            <Button type="submit" size="sm">
              Search
            </Button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 py-20">
        <OrnamentDivider className="mb-10" />
        <h2 className="mb-8 text-center font-display text-3xl font-medium">Explore by Category</h2>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORY_OPTIONS.map((c) => (
            <Link key={c} href={`/directory?category=${encodeURIComponent(c)}`} className="group relative overflow-hidden rounded-2xl">
              <div className="relative h-40 w-full">
                <Image
                  src={CATEGORY_IMAGES[c]}
                  alt={c}
                  fill
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
                />
                <div className="absolute inset-0 bg-ink-primary/25" />
              </div>
              <span className="absolute bottom-3 left-3 text-xs font-medium uppercase tracking-wide text-white">{c}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 pb-24">
        <OrnamentDivider className="mb-10" />
        <h2 className="mb-8 text-center font-display text-3xl font-medium">Featured This Season</h2>
        {!spotlight ? (
          <Skeleton className="h-[420px] w-full" />
        ) : (
          <Link href={`/profile/${spotlight.slug}`} className="group grid grid-cols-1 gap-8 overflow-hidden rounded-3xl bg-bg-surface shadow-lg lg:grid-cols-2">
            <div className="relative h-72 lg:h-[420px]">
              <Image src={spotlight.heroImageUrl} alt={spotlight.name} fill className="object-cover transition-transform duration-500 ease-out group-hover:scale-105" />
            </div>
            <div className="flex flex-col justify-center p-8 lg:p-12">
              <CategoryTag category={spotlight.category} className="mb-4 w-fit" />
              <h3 className="font-display text-3xl font-medium">{spotlight.name}</h3>
              <p className="mt-3 italic text-ink-secondary">&ldquo;{spotlight.tagline}&rdquo;</p>
              <p className="mt-4 text-sm leading-relaxed text-ink-secondary">{spotlight.bio.slice(0, 160)}…</p>
              <p className="mt-6 text-sm text-champagne-accent">{spotlight.region} · View profile →</p>
            </div>
          </Link>
        )}
      </section>
    </div>
  );
}
