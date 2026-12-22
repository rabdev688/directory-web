"use client";

import { useEffect, useState } from "react";
import { useParams, notFound } from "next/navigation";
import Image from "next/image";
import { Star } from "lucide-react";
import { getProfileBySlug } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { CategoryTag, PriceChip } from "@/components/ui/Badge";
import { OrnamentDivider } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { EnquiryForm } from "@/components/features/EnquiryForm";
import { formatPrice, formatWeddingDate } from "@/lib/utils";

export default function ProfileDetailPage() {
  const params = useParams<{ slug: string }>();
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [galleryIdx, setGalleryIdx] = useState(0);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getProfileBySlug(params.slug)
      .then((p) => {
        setProfile(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, [params.slug, reloadKey]);

  useEffect(() => {
    if (!profile || profile.showreelImages.length < 2) return;
    const interval = setInterval(() => setGalleryIdx((i) => (i + 1) % profile.showreelImages.length), 5000);
    return () => clearInterval(interval);
  }, [profile]);

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-14">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-10">
        <Skeleton className="mb-6 h-[420px] w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (profile === null || profile.status !== "published") {
    notFound();
  }

  const p = profile as Profile;

  return (
    <div>
      <div className="relative h-[55vh] w-full overflow-hidden">
        {p.showreelImages.map((img, i) => (
          <Image
            key={img}
            src={img}
            alt={p.name}
            fill
            priority={i === 0}
            className="object-cover transition-opacity duration-1000"
            style={{ opacity: i === galleryIdx ? 1 : 0 }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-primary/60 via-transparent to-transparent" />
        <div className="absolute bottom-10 left-0 right-0 px-6 text-center text-white">
          <p className="eyebrow mb-2 text-white/80">{p.category}</p>
          <h1 className="font-display text-5xl font-medium">{p.name}</h1>
          <p className="mt-3 italic text-white/90">&ldquo;{p.tagline}&rdquo;</p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_340px]">
          <div className="space-y-14">
            <section>
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <CategoryTag category={p.category} />
                <span className="text-sm text-ink-secondary">{p.region}</span>
                {p.rating > 0 && (
                  <span className="flex items-center gap-1 text-sm text-ink-secondary">
                    <Star className="h-3.5 w-3.5 fill-champagne-accent text-champagne-accent" />
                    {p.rating.toFixed(1)} ({p.reviewCount} reviews)
                  </span>
                )}
              </div>
              <p className="text-base leading-relaxed text-ink-secondary">{p.bio}</p>
            </section>

            <section>
              <OrnamentDivider className="mb-8" />
              <h2 className="mb-6 font-display text-2xl font-medium">Packages &amp; Pricing</h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {p.packages.map((pkg) => (
                  <div key={pkg.name} className="card-elegant p-6">
                    <h3 className="font-display text-lg font-medium">{pkg.name}</h3>
                    <PriceChip label={`From ${formatPrice(pkg.priceFrom)}`} className="my-3" />
                    <ul className="space-y-1.5 text-sm text-ink-secondary">
                      {pkg.inclusions.map((inc) => (
                        <li key={inc}>— {inc}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {p.capacity && (
              <section>
                <OrnamentDivider className="mb-8" />
                <h2 className="mb-4 font-display text-2xl font-medium">Capacity &amp; Logistics</h2>
                <p className="text-sm text-ink-secondary">
                  Comfortably hosts <span className="font-medium text-ink-primary">{p.capacity.min}–{p.capacity.max} guests</span>.
                </p>
              </section>
            )}

            <section>
              <OrnamentDivider className="mb-8" />
              <h2 className="mb-6 font-display text-2xl font-medium">Showreel</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {p.showreelImages.map((img, i) => (
                  <div key={i} className="relative h-36 overflow-hidden rounded-2xl">
                    <Image src={img} alt="" fill className="object-cover" />
                  </div>
                ))}
              </div>
            </section>

            <section>
              <OrnamentDivider className="mb-8" />
              <h2 className="mb-6 font-display text-2xl font-medium">Testimonials</h2>
              {p.testimonials.length === 0 ? (
                <p className="text-sm text-ink-secondary">This vendor is still gathering their first testimonials.</p>
              ) : (
                <div className="space-y-8">
                  {p.testimonials.map((t) => (
                    <blockquote key={t.coupleNames} className="border-l-2 border-champagne-accent/40 pl-6">
                      <p className="font-display text-xl italic leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                      <footer className="mt-2 text-sm text-ink-secondary">
                        — {t.coupleNames}, married {formatWeddingDate(t.weddingDate)}
                      </footer>
                    </blockquote>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="lg:sticky lg:top-24 lg:h-fit">
            <EnquiryForm profileId={p.id} vendorName={p.name} />
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-champagne-accent/20 bg-bg-surface p-4 shadow-lg sm:hidden">
        <a href="#enquiry" className="btn-pill-outline block w-full rounded-full py-3 text-center text-sm font-medium">
          Request Details
        </a>
      </div>
    </div>
  );
}
