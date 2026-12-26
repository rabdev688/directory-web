"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { getPublishedProfiles } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { CATEGORY_OPTIONS } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { ActivityCard } from "@/components/landing/ActivityCard";
import { RealWeddingsAlbum } from "@/components/landing/RealWeddingsAlbum";
import { FeaturedWedding } from "@/components/landing/FeaturedWedding";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { RecommendedVenues } from "@/components/landing/RecommendedVenues";
import { HowItWorksRows } from "@/components/landing/HowItWorksRows";
import { WhatsIncluded } from "@/components/landing/WhatsIncluded";
import { Testimonials } from "@/components/landing/Testimonials";
import { FAQAccordion } from "@/components/landing/FAQAccordion";
import { IdeasAdvice } from "@/components/landing/IdeasAdvice";
import { DressCatalogue } from "@/components/landing/DressCatalogue";
import { DestinationWeddings } from "@/components/landing/DestinationWeddings";
import { OrnamentDivider } from "@/components/ui/Card";
import { SparklesText } from "@/components/magicui/sparkles-text";
import { ShufflingImage, type ShufflingPhoto } from "@/components/landing/ShufflingImage";

const BASE_TRUST_POINTS = ["Free for couples", "No sign-up needed to enquire"];
const POPULAR_CATEGORIES = ["Venue", "Photography", "Entertainment", "Florals", "Beauty & Makeup"];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const HEADLINE_LINES = ["Your day,", "beautifully planned."];

const HERO_ARCH_PHOTOS: ShufflingPhoto[] = [
  {
    src: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&q=80&w=1400",
    alt: "A couple embracing on the shore after their wedding",
  },
  {
    src: "https://images.pexels.com/photos/6679832/pexels-photo-6679832.jpeg?auto=compress&cs=tinysrgb&w=1400",
    alt: "A bride and groom embracing on their wedding day indoors",
  },
  {
    src: "https://images.pexels.com/photos/37380420/pexels-photo-37380420.jpeg?auto=compress&cs=tinysrgb&w=1400",
    alt: "A smiling bride and groom posing for an outdoor wedding portrait",
  },
];

const HERO_TOP_RIGHT_PHOTOS: ShufflingPhoto[] = [
  {
    src: "https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&q=80&w=900",
    alt: "A couple getting ready on their wedding morning",
  },
  {
    src: "https://images.pexels.com/photos/19681533/pexels-photo-19681533.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "A smiling bride and groom embracing in elegant wedding attire",
  },
  {
    src: "https://images.pexels.com/photos/11450703/pexels-photo-11450703.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "A bride smiling joyfully while embracing her groom indoors",
  },
];

const HERO_BOTTOM_RIGHT_PHOTOS: ShufflingPhoto[] = [
  {
    src: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=75&w=900",
    alt: "Confetti thrown over newlyweds",
  },
  {
    src: "https://images.pexels.com/photos/33066869/pexels-photo-33066869.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "A joyful bride and groom in a picturesque outdoor wedding portrait",
  },
  {
    src: "https://images.pexels.com/photos/28144651/pexels-photo-28144651.png?auto=compress&cs=tinysrgb&w=900",
    alt: "A happy bride and groom embracing outdoors in front of a fountain",
  },
];

export default function LandingPage() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [lookingFor, setLookingFor] = useState("");
  const [where, setWhere] = useState("");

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

  const trustPoints = useMemo(() => {
    const vendorPoint = profiles ? `${profiles.length} vendors to discover` : "Every category covered";
    return [...BASE_TRUST_POINTS, vendorPoint];
  }, [profiles]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden pb-16 pt-16 sm:pt-20">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-start gap-12 px-6 lg:grid-cols-[1fr_0.95fr] lg:gap-16">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="eyebrow text-champagne-accent"
            >
              The Wedding Directory
            </motion.p>

            <h1 className="mt-4 font-display text-5xl font-normal leading-[1.05] text-ink-primary sm:text-6xl lg:text-[4.2rem]">
              {HEADLINE_LINES.map((line, i) => (
                <span key={line} className="block overflow-hidden pb-1">
                  <motion.span
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.15 + i * 0.12 }}
                    className={i === 1 ? "inline-block italic text-champagne-accent" : "inline-block"}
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
              Venues, photographers, florists, bands and more — trusted wedding vendors across every region.
            </motion.p>

            <motion.form
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.6 }}
              onSubmit={(e) => {
                e.preventDefault();
                const params = new URLSearchParams();
                if (lookingFor) params.set("category", lookingFor);
                if (where) params.set("region", where);
                router.push(`/directory?${params.toString()}`);
              }}
              className="mt-8 flex max-w-lg flex-col gap-1 rounded-[20px] border border-border-input bg-white p-2 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="flex-1 px-4 py-1.5">
                <label htmlFor="hero-looking-for" className="block text-[10px] font-medium uppercase tracking-wide text-ink-secondary/70">
                  Looking for
                </label>
                <input
                  id="hero-looking-for"
                  list="hero-categories"
                  value={lookingFor}
                  onChange={(e) => setLookingFor(e.target.value)}
                  placeholder="e.g. Photographer"
                  className="w-full bg-transparent text-sm text-ink-primary outline-none placeholder:text-ink-secondary/60"
                />
                <datalist id="hero-categories">
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
              <div className="h-px w-full bg-divider sm:h-8 sm:w-px" />
              <div className="flex-1 px-4 py-1.5">
                <label htmlFor="hero-where" className="block text-[10px] font-medium uppercase tracking-wide text-ink-secondary/70">
                  Where
                </label>
                <input
                  id="hero-where"
                  value={where}
                  onChange={(e) => setWhere(e.target.value)}
                  placeholder="Town, county or postcode"
                  className="w-full bg-transparent text-sm text-ink-primary outline-none placeholder:text-ink-secondary/60"
                />
              </div>
              <MagneticButton>
                <Button
                  type="submit"
                  size="md"
                  className="w-full rounded-xl border-champagne-accent bg-champagne-accent text-white hover:bg-champagne-accent-hover sm:w-auto"
                >
                  Search
                </Button>
              </MagneticButton>
            </motion.form>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.75 }}
              className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2"
            >
              {trustPoints.map((point) => (
                <span key={point} className="flex items-center gap-1.5 text-xs text-ink-secondary">
                  <Check className="h-3.5 w-3.5 text-champagne-accent" />
                  {point}
                </span>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.85 }}
              className="mt-7"
            >
              <p className="mb-3 text-xs text-ink-secondary">Popular:</p>
              <div className="flex flex-wrap gap-2">
                {POPULAR_CATEGORIES.map((c) => (
                  <Link
                    key={c}
                    href={`/directory?category=${encodeURIComponent(c)}`}
                    className="rounded-full border border-champagne-accent/25 bg-champagne-tint/60 px-4 py-1.5 text-xs text-ink-primary transition-colors hover:border-champagne-accent hover:bg-champagne-tint"
                  >
                    {c}
                  </Link>
                ))}
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.2 }}
            className="grid grid-cols-[1.3fr_1fr] gap-4"
          >
            <div className="relative aspect-[263/430] overflow-hidden rounded-t-[999px] rounded-b-[28px] shadow-2xl">
              <ShufflingImage photos={HERO_ARCH_PHOTOS} priority className="object-cover" intervalMs={5000}>
                <div className="absolute inset-0 bg-gradient-to-t from-ink-primary/35 via-transparent to-transparent" />
              </ShufflingImage>
            </div>

            <div className="flex flex-col gap-4">
              <div className="relative aspect-[263/272] overflow-hidden rounded-[24px] shadow-xl">
                <ShufflingImage photos={HERO_TOP_RIGHT_PHOTOS} className="object-cover" intervalMs={6000} />
              </div>
              <div className="relative aspect-[263/272] overflow-hidden rounded-[24px] shadow-xl">
                <ShufflingImage photos={HERO_BOTTOM_RIGHT_PHOTOS} className="object-cover" intervalMs={7000}>
                  <div className="absolute inset-0 bg-ink-primary/35" />
                  <p className="absolute bottom-3 left-3 right-3 font-display text-sm leading-snug text-white">
                    Every vendor you need, all in one place.
                  </p>
                </ShufflingImage>
              </div>
            </div>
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

      {/* Recommended venues */}
      <RecommendedVenues profiles={profiles} />

      {/* How it works — three row-style steps */}
      <HowItWorksRows />

      {/* Real weddings — paper photo-album scroll */}
      <RealWeddingsAlbum />

      {/* A real wedding, hour by hour */}
      <FeaturedWedding />

      <div className="mx-auto max-w-[1400px] px-6">
        <OrnamentDivider />
      </div>

      {/* Dress catalogue */}
      <DressCatalogue />

      {/* Testimonials */}
      {profiles && <Testimonials profiles={profiles} />}

      {/* What's included */}
      <WhatsIncluded />

      {/* Destination weddings */}
      <DestinationWeddings />

      {/* Ideas & advice */}
      <IdeasAdvice />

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
                  <Button size="lg" variant="secondary" className="text-black border-white/70  hover:border-white hover:bg-white/15 hover:text-white">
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
