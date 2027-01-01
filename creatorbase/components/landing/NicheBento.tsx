import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Profile } from "@/lib/types";
import { NICHE_OPTIONS } from "@/lib/types";
import { MagicCard } from "@/components/magicui/magic-card";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatPercent, parseMinRate } from "@/lib/utils";
import { Reveal } from "./Reveal";

const PHOTOS: Record<(typeof NICHE_OPTIONS)[number], string> = {
  Beauty: "photo-1596462502278-27bfdc403348",
  "Tech Reviews": "photo-1498049794561-7780e7231661",
  Gaming: "photo-1612287230202-1ff1d85d1bdf",
  Fitness: "photo-1517836357463-d25dfeac3438",
  Lifestyle: "photo-1489987707025-afc232f7ea0f",
  Finance: "photo-1554224155-6726b3ff858f",
  Food: "photo-1466637574441-749b8f19452f",
  Travel: "photo-1488646953014-85cb44e25828",
};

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
          const from = creators?.length ? Math.min(...creators.map((p) => parseMinRate(p.rateCard))) : 0;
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
                <div className="relative m-1.5 h-44 overflow-hidden rounded-xl bg-border-subtle">
                  <Image
                    src={`https://images.unsplash.com/${PHOTOS[niche]}?auto=format&fit=crop&w=900&h=600&q=80`}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover/niche:scale-105 motion-reduce:transition-none"
                  />
                </div>
                <div className="px-5 pt-3 pb-5">
                  <div className="flex items-start justify-between">
                    <h3 className="font-display text-xl font-semibold">{niche}</h3>
                    <ArrowUpRight className="h-5 w-5 text-ink-secondary transition-transform group-hover/niche:translate-x-0.5 group-hover/niche:-translate-y-0.5 group-hover/niche:text-signal-violet" />
                  </div>
                  {creators ? (
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <p className="font-tabular text-sm leading-relaxed text-ink-secondary">
                        {creators.length} creators, from ${from.toLocaleString("en-US")}
                        <br />
                        {formatPercent(avg)} avg. engagement
                      </p>
                      <div className="flex shrink-0 -space-x-2">
                        {creators.slice(0, 3).map((p) => (
                          <Image
                            key={p.id}
                            src={p.avatarUrl}
                            alt=""
                            width={36}
                            height={36}
                            className="h-9 w-9 rounded-full border-2 border-bg-surface object-cover"
                          />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <Skeleton className="mt-3 h-11 w-full" />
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
