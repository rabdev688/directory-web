"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { getPublishedProfiles } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { DISCIPLINE_OPTIONS } from "@/lib/types";
import { ErrorState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";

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

  const featured = profiles ? profiles.slice(0, 3) : [];

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[72vh] min-h-[480px] w-full overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=2000&q=80"
          alt=""
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
        <div className="relative mx-auto flex h-full max-w-[1600px] flex-col justify-end px-6 pb-16 sm:px-10">
          <p className="eyebrow mb-4 text-white/80">A directory of independent studios</p>
          <h1 className="font-display max-w-2xl text-5xl italic leading-[1.05] text-white sm:text-7xl">
            Browse the work.
          </h1>
          <Link href="/directory" className="mt-8 w-fit text-sm text-white underline-grow">
            Start exploring →
          </Link>
        </div>
      </section>

      {/* Category nav */}
      <section className="border-b border-line-hairline px-6 py-8 sm:px-10">
        <nav className="mx-auto flex max-w-[1600px] flex-wrap gap-x-10 gap-y-3">
          {DISCIPLINE_OPTIONS.map((d) => (
            <Link
              key={d}
              href={`/directory?discipline=${encodeURIComponent(d)}`}
              className="text-sm underline-grow text-ink-secondary"
            >
              {d}
            </Link>
          ))}
        </nav>
      </section>

      {/* Featured — editorial spread */}
      <section className="mx-auto max-w-[1600px] px-6 py-20 sm:px-10">
        <div className="mb-12 flex items-end justify-between">
          <h2 className="font-display text-3xl">A studio worth meeting</h2>
          <Link href="/directory" className="text-sm underline-grow text-ink-secondary">
            View all
          </Link>
        </div>

        {error && <ErrorState onRetry={load} />}

        {!error && profiles === null && (
          <div className="grid grid-cols-1 gap-12 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/5] w-full" />
            ))}
          </div>
        )}

        {!error && featured.length > 0 && (
          <div className="grid grid-cols-1 gap-12 sm:grid-cols-3">
            {featured.map((p) => (
              <Link key={p.id} href={`/profile/${p.slug}`} className="group block">
                <div className="relative mb-5 aspect-[4/5] w-full overflow-hidden">
                  <Image
                    src={p.heroImageUrl}
                    alt={p.name}
                    fill
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    sizes="(min-width: 640px) 33vw, 100vw"
                  />
                </div>
                <p className="eyebrow mb-1">{p.discipline}</p>
                <h3 className="font-display text-xl underline-grow">{p.name}</h3>
                <p className="mt-1 text-xs text-ink-secondary">
                  {p.location ? `${p.location.city}, ${p.location.region}` : "Remote"}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
