"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Eye } from "lucide-react";
import type { Profile } from "@/lib/types";
import { cn } from "@/lib/utils";

interface StudioCardProps {
  profile: Profile;
  number: number;
  aspect?: string;
  className?: string;
  /** Shared layout id used by the quick-look morph dialog. */
  layoutId?: string;
  /** True while the quick-look dialog for this card is open. */
  morphOpen?: boolean;
  onQuickLook?: () => void;
}

export function StudioCard({
  profile,
  number,
  aspect = "4 / 5",
  className,
  layoutId,
  morphOpen = false,
  onQuickLook,
}: StudioCardProps) {
  const city = profile.location ? `${profile.location.city}, ${profile.location.region}` : "Remote";

  return (
    <div className={cn("glass lift group relative rounded-card p-2.5", className)}>
      <motion.div
        layoutId={morphOpen ? undefined : layoutId}
        style={{ aspectRatio: aspect }}
        className={cn(
          "relative w-full overflow-hidden rounded-tile bg-stage-deep transition-opacity duration-200",
          morphOpen && "opacity-0"
        )}
      >
        <Link
          href={`/profile/${profile.slug}`}
          aria-label={`Open ${profile.name}`}
          className="absolute inset-0 block focus-visible:outline-offset-[-4px]"
        >
          <Image
            src={profile.heroImageUrl}
            alt={`${profile.name} — ${profile.discipline}`}
            fill
            priority={number <= 4}
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="object-cover transition-transform duration-[900ms] ease-out-soft group-hover:scale-[1.05]"
          />
          <span
            aria-hidden="true"
            className="glass-chip absolute right-2.5 top-2.5 flex h-9 w-9 -translate-y-1 items-center justify-center rounded-full text-ink opacity-0 transition-[opacity,transform] duration-300 ease-out-soft group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100"
          >
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </span>
        </Link>

        {onQuickLook && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickLook();
            }}
            aria-label={`Quick look at ${profile.name}`}
            className="glass-strong absolute bottom-2.5 left-2.5 z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-medium text-ink opacity-100 shadow-glass-soft transition-[opacity,transform] duration-300 ease-out-soft hover:scale-[1.04] focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
            Quick look
          </button>
        )}
      </motion.div>

      <div className="flex items-start justify-between gap-3 px-1.5 pb-1 pt-3.5">
        <div className="min-w-0">
          <p className="meta truncate">
            {profile.discipline} · {city}
          </p>
          <Link
            href={`/profile/${profile.slug}`}
            className="mt-0.5 block truncate font-display text-[17px] leading-tight transition-colors duration-300 hover:text-accent focus-visible:outline-offset-4"
          >
            {profile.name}
          </Link>
        </div>
        <span className="tabular mt-0.5 shrink-0 rounded-full bg-white/50 px-2 py-0.5 text-[11px] font-medium text-ink-soft">
          {String(number).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
