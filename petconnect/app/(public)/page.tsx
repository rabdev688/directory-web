"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  Car,
  Coffee,
  Dog,
  Footprints,
  GraduationCap,
  HeartHandshake,
  Home,
  MessageCircleHeart,
  PawPrint,
  Salad,
  Scissors,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import { getInactiveCategories, getPublishedProfiles } from "@/lib/storage";
import { CATEGORY_META, type Profile, type ServiceType } from "@/lib/types";
import { Pill, SpeciesPill } from "@/components/ui/Badge";
import { ProfileCardSkeleton } from "@/components/ui/Skeleton";
import { DogDoodle } from "@/components/ui/Illustration";
import { Button } from "@/components/ui/Button";
import { BlurFade, BorderBeam, NumberTicker, SpotlightCard } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS: Record<ServiceType, LucideIcon> = {
  Veterinary: Stethoscope,
  "Grooming & Spa": Scissors,
  "Boarding & Daycare": Home,
  "Training & Behaviour": GraduationCap,
  "Walking & Sitting": Footprints,
  Photography: Camera,
  Transport: Car,
  "Supplies & Stores": ShoppingBag,
  "Adoption & Rescue": HeartHandshake,
  Nutrition: Salad,
  Breeding: Dog,
  "Pet-Friendly Venues": Coffee,
};

const TONE_STYLES = {
  sky: "bg-sky-tint text-sky-ink",
  coral: "bg-coral-tint text-coral-ink",
  sage: "bg-sage-tint text-sage-ink",
  sand: "bg-sand-surface text-ink-primary",
} as const;

const STEPS: { icon: LucideIcon; tint: string; title: string; body: string }[] = [
  {
    icon: Search,
    tint: "bg-coral-tint text-coral-ink",
    title: "Tell us what your pet needs",
    body: "Filter by species, care type and budget.",
  },
  {
    icon: BadgeCheck,
    tint: "bg-sage-tint text-sage-ink",
    title: "Choose a reviewed provider",
    body: "Our care team checks every listing first.",
  },
  {
    icon: MessageCircleHeart,
    tint: "bg-sky-tint text-sky-ink",
    title: "Send one friendly message",
    body: "Most providers reply within a day.",
  },
];

type Stat = { value: number | null; decimals?: number; suffix?: string; text?: string; label: string };

export default function LandingPage() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [inactive, setInactive] = useState<ServiceType[]>([]);
  const [slide, setSlide] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getPublishedProfiles().then(setProfiles).catch(() => setProfiles([]));
    getInactiveCategories().then(setInactive).catch(() => setInactive([]));
  }, []);

  const featured = useMemo(() => {
    if (!profiles) return [];
    const flagged = profiles.filter((p) => p.featured);
    const rest = [...profiles].sort((a, b) => b.rating - a.rating).filter((p) => !p.featured);
    return [...flagged, ...rest].slice(0, 5);
  }, [profiles]);

  const activeCategories = useMemo(
    () => CATEGORY_META.filter((c) => !inactive.includes(c.name)),
    [inactive]
  );

  const counts = useMemo(() => {
    const map = new Map<ServiceType, number>();
    (profiles ?? []).forEach((p) => p.serviceTypes.forEach((s) => map.set(s, (map.get(s) ?? 0) + 1)));
    return map;
  }, [profiles]);

  const totalReviews = useMemo(() => (profiles ?? []).reduce((sum, p) => sum + p.reviewCount, 0), [profiles]);

  useEffect(() => {
    if (featured.length < 2 || reduceMotion) return;
    const timer = setInterval(() => setSlide((s) => (s + 1) % featured.length), 7000);
    return () => clearInterval(timer);
  }, [featured.length, reduceMotion]);

  const current = featured.length ? featured[slide % featured.length] : null;

  const stats: Stat[] = [
    { value: profiles ? profiles.length : null, label: "Reviewed providers", decimals: 0, suffix: "" },
    { value: activeCategories.length, label: "Care categories", decimals: 0, suffix: "" },
    { value: totalReviews ? totalReviews / 1000 : null, label: "Owner reviews", decimals: 1, suffix: "k" },
    { value: null, text: "Under 1 day", label: "Typical reply time" },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#fff6ed]">
        <div className="pointer-events-none absolute inset-0 -z-10 hidden lg:block" aria-hidden="true">
          <Image
            src="/hero-pets.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-right"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#fff6ed_0%,#fff6ed_36%,rgba(255,246,237,0.6)_46%,rgba(255,246,237,0)_58%)]" />
        </div>
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-10 px-6 pb-10 pt-12 sm:pt-16 lg:min-h-[620px] lg:grid-cols-[1.02fr_0.98fr] lg:pb-16 lg:pt-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="relative z-10"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-bg-surface px-4 py-1.5 text-xs font-semibold shadow-[0_4px_16px_rgba(59,46,42,0.08)]">
              <PawPrint className="h-3.5 w-3.5 text-coral-ink" />
              <span className="shine-text">Reviewed by our care team</span>
            </span>
            <h1 className="font-display mt-5 text-5xl leading-[1.05] text-ink-primary sm:text-6xl">
              Let&apos;s find someone great for your pet.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-ink-secondary">
              Trusted vets, groomers, boarders, trainers, sitters and more — all in one warm, friendly place.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                router.push(`/directory?q=${encodeURIComponent(search)}`);
              }}
              className="mt-8 flex items-center gap-2 rounded-full bg-bg-surface p-2 shadow-[0_12px_32px_rgba(59,46,42,0.12)]"
              role="search"
            >
              <Search className="ml-3 h-5 w-5 flex-shrink-0 text-ink-secondary" aria-hidden="true" />
              <label htmlFor="hero-search" className="sr-only">
                Search pet care services
              </label>
              <input
                id="hero-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="What does your pet need?"
                className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-ink-secondary"
              />
              <button type="submit" className="pill-btn bg-coral-deep px-6 py-3 text-sm font-semibold text-white hover:bg-coral-ink">
                Search
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
              <span className="font-semibold">Popular:</span>
              {(["Dogs", "Cats", "Exotics", "Birds"] as const).map((s) => (
                <Link key={s} href={`/directory?species=${encodeURIComponent(s)}`}>
                  <SpeciesPill label={s} />
                </Link>
              ))}
            </div>

            <div className="mt-7 inline-flex items-center gap-3 rounded-full bg-bg-surface/90 px-4 py-2.5 shadow-[0_4px_16px_rgba(59,46,42,0.08)]">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage-tint text-sage-ink">
                <Star className="h-4 w-4 fill-current" />
              </span>
              <p className="text-sm">
                <span className="font-display font-semibold">4.8 average</span>{" "}
                <span className="text-xs text-ink-secondary">
                  from {totalReviews.toLocaleString("en-US")} pet owners
                </span>
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut", delay: 0.1 }}
            className="relative lg:hidden"
          >
            <div className="relative aspect-[16/10] overflow-hidden rounded-[32px] shadow-[0_18px_44px_rgba(59,46,42,0.12)]">
              <Image
                src="/hero-pets.webp"
                alt="A golden retriever and a tabby cat resting together"
                fill
                priority
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover object-[72%_center]"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stat ribbon */}
      <section className="mx-auto max-w-[1320px] px-6 pt-8">
        <div className="relative overflow-hidden rounded-[28px] border border-ink-primary/[0.06] bg-bg-surface px-6 py-8 shadow-[0_10px_40px_rgba(59,46,42,0.07)] sm:px-10 sm:py-9">
          <BorderBeam size={130} duration={8} borderWidth={1.5} colorFrom="#ff8a65" colorVia="#a8d4e0" colorTo="#8fae8b" />
          <div className="grid grid-cols-2 gap-y-8 sm:grid-cols-4">
            {stats.map((stat, i) => (
              <div
                key={stat.label}
                className={cn("px-2 text-center sm:px-4", i > 0 && "sm:border-l sm:border-ink-primary/10")}
              >
                <p className="font-display text-3xl font-medium text-coral-deep sm:text-4xl">
                  {stat.text ? (
                    stat.text
                  ) : stat.value === null ? (
                    "—"
                  ) : (
                    <NumberTicker value={stat.value} decimals={stat.decimals} suffix={stat.suffix} />
                  )}
                </p>
                <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-secondary">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-[1320px] px-6 py-20 sm:py-24">
        <BlurFade className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl">What does your pet need?</h2>
            <p className="mt-2 text-ink-secondary">Pick a category to meet reviewed providers nearby.</p>
          </div>
          <Link href="/directory" className="inline-flex items-center gap-1.5 text-sm font-semibold text-coral-ink hover:underline">
            Browse everything <ArrowRight className="h-4 w-4" />
          </Link>
        </BlurFade>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6">
          {activeCategories.map((c, i) => {
            const Icon = CATEGORY_ICONS[c.name];
            return (
              <BlurFade key={c.slug} delay={(i % 4) * 0.05} className="h-full">
                <SpotlightCard className="petconnect-category-transition card-soft h-full border border-ink-primary/[0.05] bg-bg-surface">
                  <Link
                    href={`/directory?service=${encodeURIComponent(c.name)}`}
                    className="group relative z-10 flex h-full flex-col gap-5 p-5"
                  >
                    <span
                      className={cn(
                        "petconnect-category-transition__icon flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105",
                        TONE_STYLES[c.tone]
                      )}
                    >
                      <Icon className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <div className="mt-auto">
                      <p className="petconnect-category-transition__heading font-display text-base font-medium leading-snug">{c.name}</p>
                      <p className="petconnect-category-transition__description mt-1 flex items-center gap-1 text-xs text-ink-secondary">
                        {profiles === null ? "…" : `${counts.get(c.name) ?? 0} providers`}
                        <ArrowRight
                          className="petconnect-category-transition__arrow h-3.5 w-3.5 text-coral-deep opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100"
                          aria-hidden="true"
                        />
                      </p>
                    </div>
                  </Link>
                </SpotlightCard>
              </BlurFade>
            );
          })}
        </div>
      </section>

      {/* Featured showcase */}
      <section className="bg-sand-surface/60 py-20 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-6">
          <BlurFade className="mb-10">
            <h2 className="font-display text-3xl sm:text-4xl">Loved by pet owners nearby</h2>
            <p className="mt-2 text-ink-secondary">A few favourites with a full dance card of happy clients.</p>
          </BlurFade>

          {profiles === null && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <ProfileCardSkeleton key={i} />
              ))}
            </div>
          )}

          {current && (
            <div>
              <div className="group relative h-[420px] overflow-hidden rounded-[36px] shadow-[0_24px_60px_rgba(59,46,42,0.18)] sm:h-[480px]">
                <Image
                  src={current.heroImageUrl}
                  alt={`${current.name} in action`}
                  fill
                  sizes="(min-width: 1320px) 1320px, 100vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2a1f1c]/90 via-[#2a1f1c]/35 to-transparent" />
                <BorderBeam size={180} duration={10} borderWidth={2} colorFrom="#fff1e6" colorVia="#ffd7c2" colorTo="#ff8a65" />

                <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-6 sm:p-10">
                  <div className="flex flex-wrap gap-2">
                    <Pill label={current.serviceTypes[0]} tone="coral" />
                    {current.emergencyAvailable && <Pill label="Emergency care confirmed" tone="danger" />}
                  </div>
                  <div className="flex flex-wrap items-end justify-between gap-6">
                    <div className="max-w-xl">
                      <h3 className="font-display text-3xl text-white sm:text-4xl">{current.name}</h3>
                      <p className="mt-2 text-sm text-white/85 sm:text-base">{current.tagline}</p>
                      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/85">
                        <span className="flex items-center gap-1.5 font-semibold text-white">
                          <Star className="h-4 w-4 fill-coral-primary text-coral-primary" />
                          {current.rating.toFixed(1)}
                          <span className="font-normal text-white/75">({current.reviewCount} reviews)</span>
                        </span>
                        <span>
                          {current.location.city}, {current.location.region}
                        </span>
                      </p>
                    </div>
                    <Link
                      href={`/profile/${current.slug}`}
                      className="pill-btn inline-flex items-center gap-2 bg-bg-surface px-6 py-3 text-sm font-semibold text-ink-primary shadow-[0_8px_24px_rgba(0,0,0,0.18)] transition-colors hover:bg-coral-tint"
                    >
                      Meet {current.name.split(" ")[0]} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex items-center justify-center gap-2.5">
                {featured.map((_, i) => {
                  const active = i === slide % featured.length;
                  return (
                    <button
                      key={i}
                      onClick={() => setSlide(i)}
                      aria-label={`Show featured provider ${i + 1} of ${featured.length}`}
                      aria-current={active}
                      className={cn(
                        "relative h-2.5 overflow-hidden rounded-full transition-[width,background-color] duration-300",
                        active ? "w-9 bg-coral-primary/25" : "w-2.5 bg-coral-primary/40 hover:bg-coral-primary/70"
                      )}
                    >
                      {active && (
                        <motion.span
                          key={`${slide}-${i}`}
                          className="absolute inset-y-0 left-0 rounded-full bg-coral-deep"
                          initial={{ width: "0%" }}
                          animate={{ width: "100%" }}
                          transition={{ duration: reduceMotion || featured.length < 2 ? 0 : 7, ease: "linear" }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* How it works + pull quote */}
      <section className="mx-auto max-w-[1320px] px-6 py-20 sm:py-24">
        <BlurFade>
          <h2 className="font-display text-3xl sm:text-4xl">Three small steps to a happy pet</h2>
        </BlurFade>

        <div className="relative mt-12 grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-3">
          <div
            className="pointer-events-none absolute left-[16%] right-[16%] top-7 hidden h-px overflow-hidden bg-gradient-to-r from-coral-primary/0 via-coral-primary/35 to-coral-primary/0 md:block"
            aria-hidden="true"
          >
            {!reduceMotion && (
              <motion.span
                className="absolute top-1/2 h-2 w-24 -translate-y-1/2 rounded-full bg-gradient-to-r from-transparent via-coral-deep to-transparent blur-[1px]"
                initial={{ left: "-15%" }}
                animate={{ left: "100%" }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.8 }}
              />
            )}
          </div>

          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <BlurFade key={step.title} delay={i * 0.1} className="relative">
                <span
                  className={cn(
                    "relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-bg-surface shadow-soft ring-4 ring-bg-base",
                    step.tint
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <p className="font-display mt-5 text-xl font-medium">
                  <span className="mr-2 text-base italic text-coral-deep/80">0{i + 1}</span>
                  {step.title}
                </p>
                <p className="mt-1.5 text-sm text-ink-secondary">{step.body}</p>
              </BlurFade>
            );
          })}
        </div>

        <BlurFade delay={0.1}>
          <figure className="relative mt-16 overflow-hidden rounded-[36px] bg-sage-tint px-7 py-12 text-center sm:px-16 sm:py-16">
            <PawPrint className="absolute -left-6 -top-6 h-28 w-28 text-sage-secondary/25" aria-hidden="true" />
            <PawPrint className="absolute -bottom-8 -right-6 h-32 w-32 text-sage-secondary/20" aria-hidden="true" />
            <Sparkles className="twinkle absolute left-[14%] top-8 h-5 w-5 text-coral-primary" aria-hidden="true" />
            <Sparkles
              className="twinkle absolute right-[16%] top-10 h-4 w-4 text-sage-secondary [animation-delay:1.2s]"
              aria-hidden="true"
            />
            <Sparkles
              className="twinkle absolute bottom-8 left-[20%] h-4 w-4 text-sage-secondary [animation-delay:2.2s]"
              aria-hidden="true"
            />
            <blockquote className="font-display relative mx-auto max-w-3xl text-2xl italic leading-snug text-ink-primary sm:text-3xl">
              &ldquo;Max is going to love this groomer. I found a quiet cat-only studio in ten minutes, and they replied
              before lunch.&rdquo;
            </blockquote>
            <figcaption className="relative mt-6 text-sm text-ink-secondary">
              <span className="font-semibold text-ink-primary">Priya N.</span> · Pet owner in Minneapolis
            </figcaption>
          </figure>
        </BlurFade>
      </section>

      {/* Medical vs everyday care */}
      <section className="mx-auto max-w-[1320px] px-6 pb-20 sm:pb-24">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <BlurFade className="h-full">
            <SpotlightCard className="card-soft h-full bg-sky-tint" glow="rgba(47, 100, 120, 0.12)">
              <Link
                href="/directory?service=Veterinary"
                className="group relative z-10 flex h-full items-center gap-5 p-6 sm:p-7"
              >
                <span className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-bg-surface text-sky-ink">
                  <Stethoscope className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-medium">Veterinary care</h3>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Clinics, hospitals and house-call vets. Emergency care is marked only when confirmed.
                  </p>
                </div>
                <ArrowRight
                  className="ml-auto h-5 w-5 flex-shrink-0 text-sky-ink transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </SpotlightCard>
          </BlurFade>

          <BlurFade delay={0.08} className="h-full">
            <SpotlightCard className="card-soft h-full bg-coral-tint" glow="rgba(196, 83, 44, 0.12)">
              <Link
                href="/directory?service=Grooming%20%26%20Spa"
                className="group relative z-10 flex h-full items-center gap-5 p-6 sm:p-7"
              >
                <span className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-bg-surface text-coral-ink">
                  <PawPrint className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-medium">Everyday pet care</h3>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Grooming, boarding, training, walking, photography, transport and more.
                  </p>
                </div>
                <ArrowRight
                  className="ml-auto h-5 w-5 flex-shrink-0 text-coral-ink transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </SpotlightCard>
          </BlurFade>
        </div>
      </section>

      {/* Provider CTA */}
      <section className="mx-auto max-w-[1320px] px-6 pb-20 sm:pb-24">
        <BlurFade>
          <div className="relative overflow-hidden rounded-[40px] bg-coral-deep px-8 py-12 text-white sm:px-14 sm:py-14">
            <BorderBeam size={180} duration={9} borderWidth={2} colorFrom="#fff1e6" colorVia="#ffd7c2" colorTo="#ff8a65" />
            <div className="absolute -bottom-10 right-6 hidden w-52 text-white/25 md:block" aria-hidden="true">
              <DogDoodle className="h-auto w-full" />
            </div>
            <div className="relative max-w-xl">
              <p className="text-sm font-semibold text-white/80">For vets, groomers, walkers and everyone in between</p>
              <h2 className="font-display mt-2 text-3xl sm:text-4xl">Tell pet owners about your practice.</h2>
              <p className="mt-3 text-white/85">
                Build a warm, complete profile in a few short steps. Our care team reviews every listing before it goes live.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/register?type=provider">
                  <Button variant="secondary" size="lg">
                    Join as a Provider
                  </Button>
                </Link>
                <Link href="/signin" className="inline-flex items-center px-4 py-3 text-sm font-semibold text-white underline-offset-4 hover:underline">
                  I already have an account
                </Link>
              </div>
            </div>
          </div>
        </BlurFade>
      </section>
    </div>
  );
}
