"use client";

import { useEffect, useState } from "react";
import { getPublishedProfiles } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { ScrollProgress } from "@/components/landing/ScrollProgress";
import { Hero } from "@/components/landing/Hero";
import { SpecialtyMarquee } from "@/components/landing/SpecialtyMarquee";
import { CategoryGrid } from "@/components/landing/CategoryGrid";
import { FeaturedCoaches } from "@/components/landing/FeaturedCoaches";
import { CoachExplorer } from "@/components/landing/CoachExplorer";
import { SessionJourney } from "@/components/landing/SessionJourney";
import { ActionBanner } from "@/components/landing/ActionBanner";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { ComparisonSection } from "@/components/landing/ComparisonSection";
import { Testimonials } from "@/components/landing/Testimonials";
import { FinalCTA } from "@/components/landing/FinalCTA";
import { StickyCTA } from "@/components/landing/StickyCTA";

export default function LandingPage() {
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getPublishedProfiles()
      .then((p) => {
        setProfiles(p.sort((a, b) => b.rating - a.rating));
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  return (
    <div>
      <ScrollProgress />
      <Hero />
      <SpecialtyMarquee />
      <CategoryGrid />
      <FeaturedCoaches profiles={profiles} error={error} onRetry={load} />
      {profiles && profiles.length > 0 && <CoachExplorer profiles={profiles} />}
      <SessionJourney />
      <ActionBanner />
      <HowItWorks />
      <ComparisonSection />
      <Testimonials />
      <FinalCTA />
      <StickyCTA />
    </div>
  );
}
