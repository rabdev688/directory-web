"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Stethoscope, Scissors, Home, GraduationCap, Heart, Sun, Search } from "lucide-react";
import { getPublishedProfiles } from "@/lib/storage";
import type { Profile, ServiceType } from "@/lib/types";
import { SpeciesPill } from "@/components/ui/Badge";
import { ProfileCardSkeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

const CATEGORIES: {
  type: ServiceType;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  tint: string;
}[] = [
  { type: "Veterinary", label: "Veterinary", icon: Stethoscope, tint: "bg-sky-tint text-[#3C7489]" },
  { type: "Grooming", label: "Grooming", icon: Scissors, tint: "bg-coral-tint text-coral-primary" },
  { type: "Boarding", label: "Boarding", icon: Home, tint: "bg-sage-tint text-sage-secondary" },
  { type: "Training", label: "Training", icon: GraduationCap, tint: "bg-sand-surface text-ink-primary" },
  { type: "Pet Sitting", label: "Pet Sitting", icon: Heart, tint: "bg-coral-tint text-coral-primary" },
  { type: "Daycare", label: "Daycare", icon: Sun, tint: "bg-sky-tint text-[#3C7489]" },
];

export default function LandingPage() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [slide, setSlide] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getPublishedProfiles().then(setProfiles);
  }, []);

  const featured = profiles ? profiles.slice(0, 5) : [];

  return (
    <div>
      <section className="mx-auto max-w-[1320px] px-6 pb-10 pt-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <h1 className="font-display text-4xl leading-tight text-ink-primary sm:text-5xl">
              Let&apos;s find someone great for your pet.
            </h1>
            <p className="mt-4 max-w-md text-lg text-ink-secondary">
              Trusted vets, groomers, boarders, trainers and sitters — all in one warm, friendly place.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                router.push(`/directory?q=${encodeURIComponent(search)}`);
              }}
              className="mt-8 flex items-center gap-2 rounded-full bg-bg-surface p-2 shadow-[0_8px_24px_rgba(59,46,42,0.1)]"
            >
              <Search className="ml-3 h-5 w-5 text-ink-secondary" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="What does your pet need today?"
                className="flex-1 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-ink-secondary"
              />
              <button type="submit" className="pill-btn bg-coral-primary px-6 py-3 text-sm font-semibold text-white">
                Search
              </button>
            </form>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[32px]">
            <Image
              src="https://images.unsplash.com/photo-1601979031925-424e53b6caaa?w=1200&q=80"
              alt="A happy dog with its owner"
              fill
              priority
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-6 py-10">
        <h2 className="font-display mb-6 text-2xl">What does your pet need?</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c) => (
            <Link
              key={c.type}
              href={`/directory?service=${encodeURIComponent(c.type)}`}
              className="card-soft flex flex-col items-center gap-3 bg-bg-surface px-4 py-6 text-center"
            >
              <span className={cn("flex h-14 w-14 items-center justify-center rounded-full", c.tint)}>
                <c.icon className="h-6 w-6" strokeWidth={2} />
              </span>
              <span className="text-sm font-semibold">{c.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-6 py-10">
        <h2 className="font-display mb-6 text-2xl">Loved by pet owners nearby</h2>

        {profiles === null && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <ProfileCardSkeleton key={i} />
            ))}
          </div>
        )}

        {profiles !== null && featured.length > 0 && (
          <div>
            <div className="relative overflow-hidden rounded-[28px]">
              <Link href={`/profile/${featured[slide].slug}`} className="block">
                <div className="relative h-72 w-full">
                  <Image src={featured[slide].heroImageUrl} alt={featured[slide].name} fill className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute bottom-6 left-6 text-white">
                    <p className="font-display text-xl font-semibold">{featured[slide].name}</p>
                    <p className="text-sm text-white/80">{featured[slide].tagline}</p>
                  </div>
                </div>
              </Link>
            </div>
            <div className="mt-5 flex justify-center gap-2">
              {featured.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSlide(i)}
                  aria-label={`Show featured provider ${i + 1}`}
                  className={cn(
                    "h-2.5 rounded-full transition-all",
                    i === slide ? "w-7 bg-coral-primary" : "w-2.5 bg-sand-surface"
                  )}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-[1320px] px-6 pb-20 pt-4">
        <div className="flex flex-wrap gap-2">
          {["Dogs", "Cats", "Birds", "Exotics", "Reptiles"].map((s) => (
            <SpeciesPill key={s} label={s} />
          ))}
        </div>
      </section>
    </div>
  );
}
