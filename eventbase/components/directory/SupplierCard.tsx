"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Heart } from "lucide-react";
import type { Profile } from "@/lib/types";
import { useFavorites } from "@/lib/useFavorites";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

interface SupplierCardProps {
  profile: Profile;
  sizes?: string;
  priority?: boolean;
  aspect?: string;
  titleClass?: string;
  showTagline?: boolean;
  className?: string;
  /** Wide lead card whose image stretches to match the row height on desktop. */
  featured?: boolean;
  /** Quiet plate number printed on the photograph. */
  index?: string;
  /** When provided, the card opens a quick-view drawer instead of navigating. */
  onOpen?: (profile: Profile) => void;
}

/** Borderless editorial card: photograph above a clean, quiet caption. */
export function SupplierCard({
  profile,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  priority = false,
  aspect = "aspect-[4/3]",
  titleClass,
  showTagline = false,
  className,
  featured = false,
  index,
  onOpen,
}: SupplierCardProps) {
  const { isFavorite, toggle } = useFavorites();
  const { show } = useToast();
  const saved = isFavorite(profile.id);

  function handleFavorite(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    toggle(profile.id);
    show(saved ? `${profile.name} removed from your shortlist.` : `${profile.name} saved to your shortlist.`);
  }

  return (
    <article className={cn("group relative flex h-full flex-col", className)}>
      {onOpen ? (
        <button
          type="button"
          onClick={() => onOpen(profile)}
          aria-label={`Preview ${profile.name}`}
          className="absolute inset-0 z-[1] cursor-pointer rounded-[24px]"
        />
      ) : (
        <Link
          href={`/profile/${profile.slug}`}
          aria-label={`View ${profile.name}`}
          className="absolute inset-0 z-[1] rounded-[24px]"
        />
      )}

      <div
        className={cn(
          "media-frame relative w-full shrink-0 overflow-hidden rounded-[24px] bg-surface-2 shadow-[0_26px_50px_-36px_rgba(48,34,18,0.45)]",
          featured ? "aspect-[16/10] lg:aspect-auto lg:min-h-0 lg:flex-1" : aspect
        )}
      >
        <Image
          src={profile.heroImageUrl}
          alt={`${profile.name} — ${profile.tagline}`}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent"
          aria-hidden="true"
        />
        {index && (
          <span className="tabular absolute left-4 top-4 z-[3] inline-flex h-7 items-center rounded-full border border-white/50 bg-surface/85 px-2.5 font-mono text-[9.5px] font-medium tracking-[0.12em] text-ink backdrop-blur-md">
            {index}
          </span>
        )}
        <button
          type="button"
          onClick={handleFavorite}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${profile.name} from your shortlist` : `Save ${profile.name} to your shortlist`}
          className="absolute right-4 top-4 z-[3] flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/50 bg-surface/90 text-ink shadow-[0_8px_20px_-12px_rgba(20,12,4,0.5)] backdrop-blur-md transition-[color,border-color,background-color,transform] duration-200 hover:bg-surface active:scale-90"
        >
          <Heart
            className={cn("h-3.5 w-3.5 transition-colors duration-200", saved && "fill-bronze text-bronze")}
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="flex items-start gap-3 pt-4">
        <div className="min-w-0 flex-1">
          <h3
            className={cn(
              "font-display leading-[1.05] tracking-[-0.025em] text-ink transition-colors duration-200 group-hover:text-signal-deep",
              featured ? "text-[clamp(1.55rem,2vw,2rem)]" : "text-[clamp(1.3rem,1.6vw,1.55rem)]",
              titleClass
            )}
          >
            {profile.name}
          </h3>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-mute">
            <span>{profile.category}</span>
            <span className="h-1 w-1 rounded-full bg-ink/20" aria-hidden="true" />
            <span>{profile.region}</span>
            {profile.rating > 0 && (
              <>
                <span className="hidden h-1 w-1 rounded-full bg-ink/20 sm:inline-block" aria-hidden="true" />
                <span className="tabular hidden sm:inline">{profile.rating.toFixed(1)} / 5</span>
              </>
            )}
          </p>
          {showTagline && <p className="mt-2 text-[13px] leading-relaxed text-ink-dim">{profile.tagline}</p>}
        </div>
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink-dim transition-[background-color,border-color,color,transform] duration-300 group-hover:border-signal group-hover:bg-signal group-hover:text-signal-ink">
          <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}
