"use client";

import { useEffect, useState } from "react";
import { useParams, notFound } from "next/navigation";
import Image from "next/image";
import { getProfileBySlug } from "@/lib/storage";
import type { Profile } from "@/lib/types";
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
      <div className="mx-auto max-w-3xl px-6 py-20 sm:px-10">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-14 sm:px-10">
        <Skeleton className="mb-8 h-[50vh] w-full" />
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
      <div className="relative h-[50vh] min-h-[360px] w-full">
        <Image src={p.heroImageUrl} alt={p.name} fill priority className="object-cover" />
      </div>

      <div className="mx-auto max-w-[900px] px-6 py-16 sm:px-10">
        <p className="eyebrow mb-3">
          {p.discipline} — {p.location ? `${p.location.city}, ${p.location.region}` : "Remote"}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl">{p.name}</h1>
        <p className="font-display mt-4 text-xl italic text-ink-secondary">&ldquo;{p.tagline}&rdquo;</p>
        <p className="mt-8 max-w-2xl leading-relaxed text-ink-secondary">{p.bio}</p>

        <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-xs text-ink-secondary">
          <span>Founded {p.foundedYear}</span>
          <span>{p.teamSize === 1 ? "Solo practice" : `${p.teamSize}-person team`}</span>
          <span className="capitalize">{p.pricingBasis.replace("-", " ")}</span>
        </div>

        {p.portfolioLinks.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-6">
            {p.portfolioLinks.map((link) => (
              <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="text-sm underline-grow text-accent-clay">
                {link.label}
              </a>
            ))}
          </div>
        )}

        {/* Case studies */}
        <div className="mt-20 space-y-20">
          {p.projectGalleries.map((project) => (
            <article key={project.title} className="border-t border-line-hairline pt-12">
              <p className="eyebrow mb-2">
                {project.year}
                {project.location ? ` — ${project.location}` : ""}
              </p>
              <h2 className="font-display mb-5 text-2xl sm:text-3xl">{project.title}</h2>
              <p className="mb-8 max-w-2xl leading-relaxed text-ink-secondary">{project.description}</p>
              <div className={`grid gap-4 ${project.images.length > 1 ? "sm:grid-cols-2" : ""}`}>
                {project.images.map((img, i) => (
                  <div key={i} className="relative aspect-[4/3] w-full overflow-hidden">
                    <Image src={img} alt={`${project.title} — image ${i + 1}`} fill className="object-cover" />
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-20 max-w-xl">
          <EnquiryForm profileId={p.id} providerName={p.name} />
        </div>
      </div>
    </div>
  );
}
