"use client";

import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Profile } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { PlatformBadge, NicheChip } from "@/components/ui/Badge";
import { cn, formatFollowers, formatPercent } from "@/lib/utils";

interface CreatorCardProps {
  profile: Profile;
  className?: string;
}

export function CreatorCard({ profile: p, className }: CreatorCardProps) {
  const primary = p.platforms[0];
  const totalFollowers = p.platforms.reduce((sum, pl) => sum + pl.followers, 0);
  const avgEngagement = p.platforms.reduce((sum, pl) => sum + pl.engagementRate, 0) / p.platforms.length;

  return (
    <Link
      href={`/profile/${p.slug}`}
      className={cn(
        "metric-card-hover group flex h-full flex-col rounded-2xl border border-border-subtle bg-bg-surface p-5",
        className
      )}
    >
      <div className="mb-4 flex items-start gap-3.5">
        <Avatar src={p.avatarUrl} name={p.name} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-[15px] font-semibold leading-tight text-ink-primary">{p.name}</p>
            <ArrowUpRight className="h-3.5 w-3.5 flex-shrink-0 text-ink-tertiary opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink-primary group-hover:opacity-100" />
          </div>
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-ink-secondary">
            <MapPin className="h-3 w-3 flex-shrink-0" />
            {p.location}
          </p>
        </div>
        <PlatformBadge platform={primary.platform} />
      </div>

      <p className="mb-3 line-clamp-2 text-[13px] leading-snug text-ink-secondary">{p.tagline}</p>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {p.niche.slice(0, 2).map((n) => (
          <NicheChip key={n} label={n} />
        ))}
        {p.niche.length > 2 && <NicheChip label={`+${p.niche.length - 2}`} />}
      </div>

      <div className="font-tabular mt-auto grid grid-cols-3 gap-2 border-t border-border-subtle pt-4 text-center">
        <div>
          <p className="text-[15px] font-semibold leading-tight">{formatFollowers(totalFollowers)}</p>
          <p className="eyebrow mt-1 text-[10px]">Followers</p>
        </div>
        <div className="border-x border-border-subtle">
          <p className="text-[15px] font-semibold leading-tight">{formatPercent(avgEngagement)}</p>
          <p className="eyebrow mt-1 text-[10px]">Engage</p>
        </div>
        <div>
          <p className="text-[15px] font-semibold leading-tight">{formatFollowers(primary.avgViews)}</p>
          <p className="eyebrow mt-1 text-[10px]">Avg. views</p>
        </div>
      </div>
    </Link>
  );
}
