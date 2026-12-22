"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Star, Clock, MapPin, Laptop, Award } from "lucide-react";
import { getProfileBySlug } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { ErrorState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { EnquiryForm } from "@/components/features/EnquiryForm";
import { formatCurrency } from "@/lib/utils";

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
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8">
        <Skeleton className="mb-6 h-64 w-full" />
        <Skeleton className="mb-3 h-8 w-1/3" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    );
  }

  if (profile === null || profile.status !== "published") {
    notFound();
  }

  const p = profile as Profile;

  return (
    <div>
      <div className="relative h-56 w-full sm:h-72">
        <Image src={p.heroImageUrl} alt={p.name} fill className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-bg-base via-bg-base/30 to-transparent" />
      </div>

      <div className="mx-auto max-w-[1200px] px-5 pb-20 sm:px-8">
        <div className="-mt-14 flex items-end gap-4">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[12px] border-4 border-bg-base">
            <Image src={p.avatarUrl} alt={p.name} fill className="object-cover" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{p.name}</h1>
            <p className="text-sm text-text-muted">{p.tagline}</p>
          </div>
        </div>

        {/* Stat chips */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatChip icon={Star} label="Rating" value={`${p.rating.toFixed(1)} (${p.reviewCount})`} />
          <StatChip icon={Award} label="Experience" value={`${p.yearsExperience} yrs`} />
          <StatChip icon={Clock} label="Response Time" value={`${p.responseTimeHours}h`} />
          <StatChip
            icon={p.deliveryMode === "online" ? Laptop : MapPin}
            label="Location"
            value={p.location ? `${p.location.city}, ${p.location.region}` : "Online"}
          />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_320px]">
          <Tabs
            tabs={[
              { id: "overview", label: "Overview" },
              { id: "certifications", label: "Certifications" },
              { id: "pricing", label: "Pricing" },
              { id: "reviews", label: "Reviews" },
            ]}
          >
            {(active) => (
              <>
                {active === "overview" && (
                  <div className="space-y-5">
                    <p className="leading-relaxed text-text-muted">{p.bio}</p>
                    <div className="flex flex-wrap gap-2">
                      {p.specialties.map((s) => (
                        <Badge key={s} color="magenta">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {active === "certifications" && (
                  <ul className="space-y-3">
                    {p.certifications.map((c) => (
                      <li
                        key={c}
                        className="flex items-center gap-3 rounded-[12px] border border-border-subtle bg-bg-surface px-4 py-3"
                      >
                        <Award className="h-4 w-4 text-neon-cyan" />
                        <span className="font-semibold">{c}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {active === "pricing" && (
                  <div className="space-y-3">
                    {p.pricing.map((price, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-[12px] border border-border-subtle bg-bg-surface px-4 py-3"
                      >
                        <span className="font-semibold">{price.sessionType}</span>
                        <span className="font-stat text-neon-lime">
                          {formatCurrency(price.price)} / {price.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {active === "reviews" && (
                  <div className="rounded-[12px] border border-border-subtle bg-bg-surface p-6 text-center text-text-muted">
                    <p className="font-stat text-3xl text-neon-lime">★ {p.rating.toFixed(1)}</p>
                    <p className="mt-2 text-sm">Based on {p.reviewCount} verified sessions.</p>
                  </div>
                )}
              </>
            )}
          </Tabs>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <EnquiryForm profileId={p.id} providerName={p.name} />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatChip({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Star;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[12px] border border-border-subtle bg-bg-surface p-4">
      <div className="mb-1 flex items-center gap-1.5 text-text-muted">
        <Icon className="h-3.5 w-3.5" />
        <span className="text-[11px] uppercase tracking-wide">{label}</span>
      </div>
      <p className="font-stat text-lg font-bold">{value}</p>
    </div>
  );
}
