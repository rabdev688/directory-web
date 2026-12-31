"use client";

import { useEffect, useState } from "react";
import { getPublishedProfiles } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { ErrorState } from "@/components/ui/EmptyState";
import { Hero } from "@/components/landing/Hero";
import { CreatorMarquee } from "@/components/landing/CreatorMarquee";
import { AudienceExplorer } from "@/components/landing/AudienceExplorer";
import { Outreach } from "@/components/landing/Outreach";
import { EngagementMap } from "@/components/landing/EngagementMap";
import { NicheBento } from "@/components/landing/NicheBento";
import { TopCreators } from "@/components/landing/TopCreators";
import { Testimonials } from "@/components/landing/Testimonials";
import { FAQ } from "@/components/landing/FAQ";
import { FinalCTA } from "@/components/landing/FinalCTA";

export default function LandingPage() {
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    getPublishedProfiles()
      .then((p) => {
        setProfiles(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20">
        <ErrorState onRetry={() => setReloadKey((k) => k + 1)} />
      </div>
    );
  }

  return (
    <>
      <Hero profiles={profiles} />
      <CreatorMarquee profiles={profiles} />
      <AudienceExplorer profiles={profiles} />
      <Outreach profiles={profiles} />
      <EngagementMap profiles={profiles} />
      <NicheBento profiles={profiles} />
      <TopCreators profiles={profiles} />
      <Testimonials />
      <FAQ />
      <FinalCTA />
    </>
  );
}
