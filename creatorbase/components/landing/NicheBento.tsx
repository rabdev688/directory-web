import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Profile } from "@/lib/types";
import { NICHE_OPTIONS } from "@/lib/types";
import { MagicCard } from "@/components/magicui/magic-card";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatPercent } from "@/lib/utils";
import { Reveal } from "./Reveal";

const SPANS = [
  "lg:col-span-5",
  "lg:col-span-4",
  "lg:col-span-3",
  "lg:col-span-3",
  "lg:col-span-4",
  "lg:col-span-5",
  "lg:col-span-6",
  "lg:col-span-6",
];

export function NicheBento({ profiles }: { profiles: Profile[] | null }) {
  return (
    <section className="mx-auto max-w-[1400px] px-6 py-24 sm:py-32">
      <Reveal className="mb-10">
        <h2 className="font-display text-4xl leading-[1.08] font-bold tracking-[-0.03em] sm:text-5xl">
          Start with a niche.
        </h2>
      </Reveal>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
        {NICHE_OPTIONS.map((niche, i) => {
          const creators = profiles?.filter((p) => p.niche.includes(niche));
          const rates = creators?.flatMap((p) => p.platforms.map((s) => s.engagementRate)) ?? [];
          const avg = rates.length ? rates.reduce((a, b) => a + b, 0) / rates.length : 0;
          return (
            <Link
              key={niche}
              href={`/directory?niche=${encodeURIComponent(niche)}`}
              className={cn("group/niche rounded-2xl", SPANS[i])}
            >
              <MagicCard
                className="h-full rounded-2xl"
                gradientSize={260}
                gradientColor="var(--color-signal-violet-tint)"
                gradientFrom="var(--color-signal-violet)"
                gradientTo="var(--color-signal-teal)"
              >
                <div className="flex h-44 flex-col justify-between p-5">
                  <div className="flex items-start justify-between">
                    <h3 className="font-display text-xl font-semibold">{niche}</h3>
                    <ArrowUpRight className="h-5 w-5 text-ink-secondary transition-transform group-hover/niche:translate-x-0.5 group-hover/niche:-translate-y-0.5 group-hover/niche:text-signal-violet" />
                  </div>
                  {creators ? (
                    <div className="flex items-end justify-between">
                      <div className="flex -space-x-2">
                        {creators.slice(0, 4).map((p) => (
                          <Image
                            key={p.id}
                            src={p.avatarUrl}
                            alt=""
                            width={40}
                            height={40}
                            className="h-10 w-10 rounded-full border-2 border-bg-surface object-cover"
                          />
                        ))}
                      </div>
                      <p className="text-right text-xs text-ink-secondary">
                        <span className="font-tabular block text-lg font-semibold text-ink-primary">
                          {formatPercent(avg)}
                        </span>
                        avg. engagement
                      </p>
                    </div>
                  ) : (
                    <Skeleton className="h-10 w-full" />
                  )}
                </div>
              </MagicCard>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
