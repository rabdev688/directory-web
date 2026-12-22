"use client";

import { useEffect, useState } from "react";
import { useParams, notFound } from "next/navigation";
import Image from "next/image";
import { Star, MapPin, Award } from "lucide-react";
import { getProfileBySlug } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { AmenityPill, SpeciesPill } from "@/components/ui/Badge";
import { ErrorState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { EnquiryForm } from "@/components/features/EnquiryForm";

export default function ProfileDetailPage() {
  const params = useParams<{ slug: string }>();
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getProfileBySlug(params.slug)
      .then((p) => {
        setProfile(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, [params.slug, reloadKey]);

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-14">
        <Skeleton className="mb-6 h-64 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (profile === null || profile.status !== "published") {
    notFound();
  }

  const p = profile as Profile;

  return (
    <div>
      <div className="relative h-72 w-full sm:h-96">
        <Image src={p.heroImageUrl} alt={p.name} fill priority className="object-cover" />
      </div>

      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_340px]">
          <div>
            <div className="card-soft -mt-20 bg-bg-surface p-6 sm:-mt-24 sm:p-8">
              <div className="flex items-start gap-4">
                <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-full border-4 border-bg-surface">
                  <Image src={p.avatarUrl} alt={p.name} fill className="object-cover" sizes="80px" />
                </div>
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl">{p.name}</h1>
                  <p className="mt-1 text-ink-secondary">{p.tagline}</p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-sand-surface pt-5 text-sm">
                {p.rating > 0 && (
                  <span className="flex items-center gap-1 font-semibold">
                    <Star className="h-4 w-4 fill-coral-primary text-coral-primary" />
                    {p.rating.toFixed(1)} ({p.reviewCount} reviews)
                  </span>
                )}
                <span className="flex items-center gap-1 text-ink-secondary">
                  <MapPin className="h-4 w-4" /> {p.location.city}, {p.location.region}
                </span>
                <span className="flex items-center gap-1 text-ink-secondary">
                  <Award className="h-4 w-4" /> {p.yearsInPractice} years in practice
                </span>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {p.licenses.map((l) => (
                  <AmenityPill key={l.name} label={l.name} />
                ))}
              </div>
            </div>

            <section className="mt-10">
              <h2 className="font-display mb-3 text-xl">About</h2>
              <p className="leading-relaxed text-ink-secondary">{p.bio}</p>
            </section>

            <section className="mt-10">
              <h2 className="font-display mb-3 text-xl">Services &amp; Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {p.serviceTypes.map((s) => (
                  <SpeciesPill key={s} label={s} />
                ))}
                {p.amenities.map((a) => (
                  <AmenityPill key={a} label={a} />
                ))}
              </div>
            </section>

            <section className="mt-10">
              <h2 className="font-display mb-3 text-xl">Species &amp; Breeds Covered</h2>
              <div className="flex flex-wrap gap-2">
                {p.speciesCovered.map((s) => (
                  <SpeciesPill key={s} label={s} />
                ))}
              </div>
            </section>

            {p.licenses.length > 0 && (
              <section className="mt-10">
                <h2 className="font-display mb-3 text-xl">Licenses &amp; Certifications</h2>
                <ul className="space-y-2">
                  {p.licenses.map((l) => (
                    <li key={l.name} className="card-soft flex items-center justify-between bg-bg-surface px-5 py-3 text-sm">
                      <span className="font-semibold">{l.name}</span>
                      <span className="text-ink-secondary">
                        {l.issuer} · {l.year}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="mt-10">
              <h2 className="font-display mb-3 text-xl">Reviews</h2>
              {p.reviewCount > 0 ? (
                <p className="text-sm text-ink-secondary">
                  {p.reviewCount} pet owners have rated {p.name} an average of {p.rating.toFixed(1)} stars.
                </p>
              ) : (
                <p className="text-sm text-ink-secondary">No reviews yet — be the first to visit and leave one.</p>
              )}
            </section>
          </div>

          <div className="lg:sticky lg:top-24 lg:h-fit">
            <EnquiryForm profileId={p.id} providerName={p.name} />
          </div>
        </div>
      </div>
    </div>
  );
}
