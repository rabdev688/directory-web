"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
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

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const sectionReveal = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE_OUT, delay: i * 0.08 },
  }),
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
  const stack = featured.length
    ? [0, 1, 2].map((offset) => featured[(spotlightIdx + offset) % featured.length]).filter(Boolean)
    : [];

  return (
    <div>
      <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden pb-24 pt-20">
        <div className="absolute inset-0 gradient-dawn" />
        <Image
          src="https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=1600&q=70"
          alt=""
          fill
          priority
          className="object-cover opacity-70 mix-blend-multiply"
        />
        <div className="relative z-10 mx-auto max-w-2xl px-6 text-center">
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="eyebrow mb-4"
          >
            The Wedding Vendor Directory
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
            className="font-display text-5xl font-medium leading-tight text-ink-primary sm:text-6xl"
          >
            Your day, <span className="italic">beautifully</span> planned.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.2 }}
            className="mx-auto mt-5 max-w-lg text-base text-ink-primary/80"
          >
            Discover venues, photographers, planners, and artisans who will help you say yes to every detail.
          </motion.p>

          <motion.form
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.35 }}
            onSubmit={(e) => {
              e.preventDefault();
              router.push(`/directory?q=${encodeURIComponent(search)}`);
            }}
            className="mx-auto mt-8 flex max-w-md items-center gap-2 rounded-full border border-champagne-accent/30 bg-white/95 p-1.5 shadow-[0_20px_50px_rgba(46,37,33,0.18)] backdrop-blur"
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
          </motion.form>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.5 }}
            className="mt-6 flex items-center justify-center gap-1.5 text-sm text-ink-primary/75"
          >
            <span className="flex text-champagne-accent">★★★★★</span>
            <span>Trusted by 2,400+ couples planning their day</span>
          </motion.div>
        </div>
      </section>

      <motion.section
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        className="mx-auto max-w-[1400px] px-6 py-20"
      >
        <OrnamentDivider className="mb-10" />
        <motion.h2 variants={sectionReveal} className="mb-8 text-center font-display text-3xl font-medium">
          Explore by Category
        </motion.h2>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORY_OPTIONS.map((c, i) => (
            <motion.div key={c} custom={i} variants={sectionReveal}>
              <Link href={`/directory?category=${encodeURIComponent(c)}`} className="group relative block overflow-hidden rounded-2xl transition-transform duration-500 ease-out hover:-translate-y-1.5">
                <div className="relative h-40 w-full">
                  <Image
                    src={CATEGORY_IMAGES[c]}
                    alt={c}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-ink-primary/25 transition-colors duration-500 group-hover:bg-ink-primary/15" />
                </div>
                <span className="absolute bottom-3 left-3 text-xs font-medium uppercase tracking-wide text-white">{c}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.section>

      <section className="mx-auto max-w-[1400px] px-6 pb-28">
        <OrnamentDivider className="mb-10" />
        <h2 className="mb-14 text-center font-display text-3xl font-medium">Featured This Season</h2>
        {!spotlight ? (
          <Skeleton className="h-[420px] w-full" />
        ) : (
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2">
            <div className="relative mx-auto h-[380px] w-full max-w-md lg:h-[440px]">
              {stack.map((p, i) => {
                const rotations = [-4, 3, -8];
                const offsets = [0, 18, 36];
                const isFront = i === 0;
                return (
                  <motion.div
                    key={p.id}
                    animate={{
                      rotate: rotations[i],
                      x: offsets[i],
                      y: -offsets[i] * 0.6,
                      zIndex: 10 - i,
                      scale: isFront ? 1 : 0.94,
                    }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    initial={false}
                    className="absolute inset-0"
                    style={{ zIndex: 10 - i }}
                  >
                    <Link
                      href={isFront ? `/profile/${p.slug}` : "#"}
                      onClick={(e) => {
                        if (!isFront) {
                          e.preventDefault();
                          setSpotlightIdx((idx) => (idx + i) % featured.length);
                        }
                      }}
                      className={`block h-full w-full overflow-hidden rounded-3xl bg-bg-surface shadow-[0_25px_60px_rgba(46,37,33,0.22)] ${isFront ? "cursor-pointer" : "cursor-pointer"}`}
                    >
                      <div className="relative h-full w-full">
                        <Image src={p.heroImageUrl} alt={p.name} fill className="object-cover" />
                        {isFront && <div className="absolute inset-0 bg-gradient-to-t from-ink-primary/50 via-transparent to-transparent" />}
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
            <motion.div
              key={spotlight.id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <CategoryTag category={spotlight.category} className="mb-4 w-fit" />
              <h3 className="font-display text-3xl font-medium">{spotlight.name}</h3>
              <p className="mt-3 italic text-ink-secondary">&ldquo;{spotlight.tagline}&rdquo;</p>
              <p className="mt-4 text-sm leading-relaxed text-ink-secondary">{spotlight.bio.slice(0, 160)}…</p>
              <Link href={`/profile/${spotlight.slug}`}>
                <Button className="mt-6">View profile</Button>
              </Link>
            </motion.div>
          </div>
        )}
      </section>
    </div>
  );
}
