"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { getPublishedProfiles } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { CATEGORY_OPTIONS } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { ActivityCard } from "@/components/landing/ActivityCard";
import { CategoryTrack } from "@/components/landing/CategoryTrack";
import { RealWeddingsAlbum } from "@/components/landing/RealWeddingsAlbum";
import { FeaturedWedding } from "@/components/landing/FeaturedWedding";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { HowItWorksRows } from "@/components/landing/HowItWorksRows";
import { WhatsIncluded } from "@/components/landing/WhatsIncluded";
import { FAQAccordion } from "@/components/landing/FAQAccordion";
import { OrnamentDivider } from "@/components/ui/Card";
import { SparklesText } from "@/components/magicui/sparkles-text";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const HEADLINE_LINES = ["Your day,", "beautifully planned."];

export default function LandingPage() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getPublishedProfiles().then(setProfiles);
  }, []);

  const stats = useMemo(() => {
    if (!profiles || profiles.length === 0) return null;
    const rated = profiles.filter((p) => p.rating > 0);
    const avgRating = rated.length ? rated.reduce((s, p) => s + p.rating, 0) / rated.length : 0;
    const totalReviews = profiles.reduce((s, p) => s + p.reviewCount, 0);
    return {
      vendors: profiles.length,
      avgRating,
      totalReviews,
      categories: CATEGORY_OPTIONS.length,
    };
  }, [profiles]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden pb-16 pt-16 sm:pt-20">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-12 px-6 lg:grid-cols-2 lg:gap-16">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="eyebrow mb-6 inline-flex w-fit items-center gap-2 rounded-full bg-champagne-tint px-4 py-2"
            >
              Now featuring {stats ? `${stats.vendors}+` : "120+"} wedding vendors
            </motion.div>

            <h1 className="font-display text-5xl font-medium leading-[1.05] text-ink-primary sm:text-6xl lg:text-[4.2rem]">
              {HEADLINE_LINES.map((line, i) => (
                <span key={line} className="block overflow-hidden pb-1">
                  <motion.span
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.15 + i * 0.12 }}
                    className={i === 1 ? "inline-block italic" : "inline-block"}
                  >
                    {i === 1 ? <SparklesText sparklesCount={6}>{line}</SparklesText> : line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.45 }}
              className="mt-6 max-w-md text-base leading-relaxed text-ink-secondary"
            >
              Discover venues, photographers, planners, and artisans who will help you say yes to every detail — all in one elegant directory.
            </motion.p>

            <motion.form
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.6 }}
              onSubmit={(e) => {
                e.preventDefault();
                router.push(`/directory?q=${encodeURIComponent(search)}`);
              }}
              className="mt-8 flex max-w-md items-center gap-2 rounded-full border border-champagne-accent/30 bg-white p-1.5 shadow-sm"
            >
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search venues, photographers, florals…"
                className="flex-1 bg-transparent px-4 py-2 text-sm outline-none placeholder:text-ink-secondary"
              />
              <MagneticButton>
                <Button type="submit" size="sm">
                  Search
                </Button>
              </MagneticButton>
            </motion.form>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.75 }}
              className="mt-7 flex items-center gap-3"
            >
              <Link href="/directory">
                <MagneticButton>
                  <Button size="lg">Browse Vendors</Button>
                </MagneticButton>
              </Link>
              <Link href="/onboarding/1">
                <MagneticButton>
                  <Button variant="ghost" size="lg">
                    List Your Business →
                  </Button>
                </MagneticButton>
              </Link>
            </motion.div>

            {stats && (
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
                {[
                  { value: stats.vendors, suffix: "+", label: "Vetted vendors" },
                  { value: stats.totalReviews, suffix: "+", label: "Enquiries sent" },
                  { value: stats.avgRating, decimalPlaces: 1, suffix: "★", label: "Average rating" },
                ].map((fact, i) => (
                  <motion.div
                    key={fact.label}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut", delay: 0.9 + i * 0.1 }}
                  >
                    <p className="font-display text-xl font-medium text-ink-primary">
                      <NumberTicker
                        value={fact.value}
                        decimalPlaces={fact.decimalPlaces ?? 0}
                        suffix={fact.suffix}
                        delay={0.9 + i * 0.1}
                      />
                    </p>
                    <p className="text-xs text-ink-secondary">{fact.label}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.2 }}
            className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] shadow-2xl sm:aspect-[5/6]"
          >
            <Image
              src="https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&q=80&w=1400"
              alt="A couple embracing on the shore after their wedding"
              fill
              priority
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-primary/35 via-transparent to-transparent" />
            <ActivityCard className="absolute bottom-5 left-5 right-5 sm:bottom-6 sm:left-6 sm:right-auto sm:w-72" />
          </motion.div>
        </div>
      </section>

      {/* Trust strip */}
      {stats && (
        <section className="border-y border-champagne-accent/15 bg-champagne-tint/30">
          <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-6 px-6 py-8 text-center sm:grid-cols-4">
            {[
              { label: "Vendors on WedConnect", value: stats.vendors, suffix: "+" },
              { label: "Average rating", value: stats.avgRating, decimals: 1, suffix: "★" },
              { label: "Couple reviews", value: stats.totalReviews, suffix: "+" },
              { label: "Vendor categories", value: stats.categories },
            ].map((s) => (
              <div key={s.label}>
                <p className="font-display text-3xl font-medium text-ink-primary sm:text-4xl">
                  <NumberTicker value={s.value} decimalPlaces={s.decimals ?? 0} suffix={s.suffix ?? ""} />
                </p>
                <p className="mt-1 text-xs text-ink-secondary">{s.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* How it works — three row-style steps */}
      <HowItWorksRows />

      {/* Real weddings — paper photo-album scroll */}
      <RealWeddingsAlbum />

      {/* Browse by category — pinned horizontal track */}
      <CategoryTrack />

      {/* A real wedding, hour by hour */}
      <FeaturedWedding />

      <div className="mx-auto max-w-[1400px] px-6">
        <OrnamentDivider />
      </div>

      {/* What's included */}
      <WhatsIncluded />

      {/* FAQ */}
      <FAQAccordion />

      {/* CTA */}
      <section className="px-6 pb-24 pt-4">
        <div className="relative mx-auto h-[520px] max-w-[1400px] overflow-hidden rounded-[28px]">
          <Image
            src="https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=75&w=1600"
            alt="Confetti thrown over newlyweds"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-ink-primary/55" />
          <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center text-white">
            <p className="eyebrow mb-4 text-white/85">Start planning</p>
            <h2 className="font-display text-4xl font-medium sm:text-5xl">
              Every detail, <span className="italic">beautifully</span> arranged.
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm text-white/85">
              Most couples find their first vendor within a week. Start browsing, or share your story with couples today.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/directory">
                <MagneticButton>
                  <Button size="lg" className="border-white text-white hover:bg-white hover:text-ink-primary">
                    Browse Vendors
                  </Button>
                </MagneticButton>
              </Link>
              <Link href="/onboarding/1">
                <MagneticButton>
                  <Button size="lg" variant="secondary" className="border-white/70 text-white hover:border-white hover:bg-white/15 hover:text-white">
                    List Your Business
                  </Button>
                </MagneticButton>
              </Link>
            </div>
            <ActivityCard className="mt-10 w-72" />
          </div>
        </div>
      </section>
    </div>
  );
}
