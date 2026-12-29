"use client";

import { useEffect, useState } from "react";
import { getPublishedProfiles } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { ErrorState } from "@/components/ui/EmptyState";
import { FolderStage } from "@/components/landing/FolderStage";
import { ByName } from "@/components/landing/ByName";
import { Spotlight } from "@/components/landing/Spotlight";
import { GlassInvite } from "@/components/landing/GlassInvite";

export default function LandingPage() {
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getPublishedProfiles()
      .then((p) => {
        setProfiles(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  return (
    <div className="pb-4">
      {error ? (
        <section className="wrap py-16 sm:py-24">
          <ErrorState onRetry={load} />
        </section>
      ) : (
        <>
          <FolderStage profiles={profiles} />
          <ByName profiles={profiles} />
          <Spotlight profiles={profiles} />
        </>
      )}

      <GlassInvite profiles={profiles ?? []} />
    </div>
  );
}
