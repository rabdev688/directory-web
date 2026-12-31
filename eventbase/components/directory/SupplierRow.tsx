"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Profile } from "@/lib/types";

interface SupplierRowProps {
  profile: Profile;
  onOpen?: (profile: Profile) => void;
}

/** Quiet list row: thumbnail, serif name, one line of facts. */
export function SupplierRow({ profile, onOpen }: SupplierRowProps) {
  return (
    <article className="group relative flex items-center gap-4 border-b border-ink/12 py-4 sm:gap-5 sm:py-5">
      {onOpen ? (
        <button
          type="button"
          onClick={() => onOpen(profile)}
          aria-label={`Preview ${profile.name}`}
          className="absolute inset-0 z-[1] cursor-pointer rounded-[18px]"
        />
      ) : (
        <Link
          href={`/profile/${profile.slug}`}
          aria-label={`View ${profile.name}`}
          className="absolute inset-0 z-[1] rounded-[18px]"
        />
      )}

      <div className="media-frame relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-[16px] bg-surface-2 sm:w-24">
        <Image
          src={profile.heroImageUrl}
          alt={`${profile.name} — ${profile.tagline}`}
          fill
          sizes="96px"
          className="object-cover"
        />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="font-display text-[clamp(1.35rem,1.9vw,1.75rem)] leading-[1.02] tracking-[-0.025em] text-ink transition-colors duration-200 group-hover:text-signal-deep">
          {profile.name}
        </h3>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-mute">
          <span>{profile.category}</span>
          <span className="h-1 w-1 rounded-full bg-ink/20" aria-hidden="true" />
          <span>{profile.region}</span>
          {profile.rating > 0 && (
            <>
              <span className="hidden h-1 w-1 rounded-full bg-ink/20 sm:inline-block" aria-hidden="true" />
              <span className="tabular hidden sm:inline">
                {profile.rating.toFixed(1)} / 5 · {profile.reviewCount} reviews
              </span>
            </>
          )}
        </p>
      </div>

      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink-dim transition-[background-color,border-color,color,transform] duration-300 group-hover:border-signal group-hover:bg-signal group-hover:text-signal-ink">
        <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      </span>
    </article>
  );
}
