"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getProfileBySlug, getPublishedProfiles } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { ErrorState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Reveal } from "@/components/motion/Reveal";
import { ProfileHero } from "@/components/profile/ProfileHero";
import { ProjectFolders } from "@/components/profile/ProjectFolders";
import { Lightbox } from "@/components/profile/Lightbox";
import { EnquiryForm } from "@/components/features/EnquiryForm";
import { SplitText } from "@/components/effects/TextEffect";
import { cn } from "@/lib/utils";

interface LightboxState {
  images: string[];
  index: number;
  title: string;
}

export default function ProfileDetailPage() {
  const params = useParams<{ slug: string }>();
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [nextProfile, setNextProfile] = useState<Profile | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let active = true;
    Promise.all([getProfileBySlug(params.slug), getPublishedProfiles()])
      .then(([p, all]) => {
        if (!active) return;
        setProfile(p);
        if (p && p.status === "published" && all.length > 1) {
          const idx = all.findIndex((x) => x.id === p.id);
          const next = all[(idx + 1) % all.length];
          setNextProfile(next && next.id !== p.id ? next : null);
        } else {
          setNextProfile(null);
        }
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [params.slug, reloadKey]);

  if (error) {
    return (
      <div className="wrap max-w-3xl py-20">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="wrap pb-24 pt-6">
        <div className="glass rounded-panel p-2.5">
          <Skeleton className="h-[58svh] min-h-[400px] w-full rounded-[22px]" />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-tile" />
          ))}
        </div>
      </div>
    );
  }

  if (profile === null || profile.status !== "published") {
    notFound();
  }

  const p = profile;
  const location = p.location ? `${p.location.city}, ${p.location.region}` : "Remote";

  const facts = [
    { label: "Founded", value: String(p.foundedYear), capitalize: false },
    { label: "Team", value: p.teamSize === 1 ? "Solo practice" : `${p.teamSize} people`, capitalize: false },
    { label: "Pricing", value: p.pricingBasis.replace("-", " "), capitalize: true },
    { label: "Based", value: location, capitalize: false },
    {
      label: "Client notes",
      value: p.reviewCount > 0 ? `${p.rating.toFixed(1)} · ${p.reviewCount} notes` : "Newly listed",
      capitalize: false,
    },
  ];

  return (
    <article className="pb-4">
      <ProfileHero profile={p} />

      {/* Facts + about */}
      <section className="wrap pt-6 sm:pt-8">
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {facts.map((f) => (
            <div key={f.label} className="glass-soft rounded-tile px-4 py-3.5">
              <dt className="meta">{f.label}</dt>
              <dd className={cn("tabular mt-1 text-[15px] font-semibold text-ink", f.capitalize && "capitalize")}>
                {f.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 grid grid-cols-12 gap-4 sm:mt-7">
          <Reveal className="col-span-12 lg:col-span-8">
            <div className="glass h-full rounded-panel p-6 sm:p-9">
              <p className="meta">About the studio</p>
              <p className="mt-3 text-[clamp(1.05rem,1.45vw,1.3rem)] leading-[1.6] text-ink">{p.bio}</p>
            </div>
          </Reveal>

          <Reveal className="col-span-12 lg:col-span-4" delay={0.08}>
            <div className="glass-soft flex h-full flex-col rounded-panel p-5 sm:p-6">
              {p.portfolioLinks.length > 0 && (
                <ul className="space-y-1.5">
                  {p.portfolioLinks.map((link) => (
                    <li key={link.url}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex items-center justify-between gap-4 rounded-full px-3.5 py-2.5 text-sm font-medium text-ink transition-colors duration-300 hover:bg-white/65"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 text-ink-soft transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          strokeWidth={1.75}
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <ArrowLink href="#enquire" direction="right">
                  Send a brief
                </ArrowLink>
                <p className="text-xs leading-relaxed text-ink-soft">Replies in about {p.responseTimeHours} hours.</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Selected work */}
      <ProjectFolders
        projects={p.projectGalleries}
        onOpen={(images, index, title) => setLightbox({ images, index, title })}
      />

      {/* Enquiry */}
      <section id="enquire" className="wrap mt-8 scroll-mt-24 sm:mt-12">
        <div className="glass-strong relative overflow-hidden rounded-panel p-6 sm:p-10 lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-accent/25 blur-3xl"
          />
          <div className="relative">
            <p className="glass-chip meta inline-flex items-center gap-2 px-3.5 py-1.5 text-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Work with {p.name}
            </p>
            <h2 className="mt-4 max-w-[16ch] font-display text-[clamp(2.1rem,5.2vw,4.6rem)] leading-[0.94] tracking-[-0.05em]">
              <SplitText text="Tell them what you’re making." />
            </h2>

            <div className="mt-8 grid grid-cols-12 gap-4 lg:gap-6">
              <aside className="col-span-12 lg:col-span-3">
                <div className="glass-soft rounded-card p-5">
                  <p className="meta">At a glance</p>
                  <dl className="mt-3 space-y-2.5 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-soft">Replies</dt>
                      <dd className="tabular font-medium">{p.responseTimeHours}h</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-soft">Pricing</dt>
                      <dd className="font-medium capitalize">{p.pricingBasis.replace("-", " ")}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-soft">Based</dt>
                      <dd className="text-right font-medium">{location}</dd>
                    </div>
                  </dl>
                </div>
              </aside>

              <div className="col-span-12 lg:col-span-9">
                <EnquiryForm profileId={p.id} providerName={p.name} responseTimeHours={p.responseTimeHours} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Next studio */}
      <nav aria-label="Next studio" className="wrap mt-8 sm:mt-12">
        {nextProfile ? (
          <Link
            href={`/profile/${nextProfile.slug}`}
            className="glass lift group block overflow-hidden rounded-panel p-2.5 focus-visible:outline-offset-4"
          >
            <div className="grid gap-2.5 sm:grid-cols-[1fr_1.15fr]">
              <div className="relative h-56 overflow-hidden rounded-tile bg-stage-deep sm:h-auto sm:min-h-[280px]">
                <Image
                  src={nextProfile.heroImageUrl}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 45vw, 100vw"
                  className="object-cover transition-transform duration-[1100ms] ease-out-soft group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent"
                />
              </div>
              <div className="flex flex-col justify-between gap-8 px-4 pb-4 pt-5 sm:px-7 sm:pb-7 sm:pt-8">
                <div>
                  <p className="meta">
                    Next studio · {nextProfile.discipline} ·{" "}
                    {nextProfile.location ? nextProfile.location.city : "Remote"}
                  </p>
                  <p className="mt-3 font-display text-[clamp(2rem,4.8vw,4rem)] leading-[0.96] tracking-[-0.05em]">
                    {nextProfile.name}
                  </p>
                  <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-ink-soft">{nextProfile.tagline}</p>
                </div>
                <span className="inline-flex w-fit items-center gap-2.5 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition-[transform,background-color] duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:bg-accent">
                  Open studio
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-ink">
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </span>
                </span>
              </div>
            </div>
          </Link>
        ) : (
          <ArrowLink href="/directory" direction="right">
            Browse the directory
          </ArrowLink>
        )}
      </nav>

      <Lightbox
        open={!!lightbox}
        images={lightbox?.images ?? []}
        index={lightbox?.index ?? 0}
        title={lightbox?.title ?? ""}
        onClose={() => setLightbox(null)}
        onIndexChange={(i) => setLightbox((l) => (l ? { ...l, index: i } : l))}
      />
    </article>
  );
}
