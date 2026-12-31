import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Profile } from "@/lib/types";
import { CardBody, CardContainer, CardItem } from "@/components/aceternity/3d-card";
import { PlatformBadge } from "@/components/ui/Badge";
import { CreatorCardSkeleton } from "@/components/ui/Skeleton";
import { formatFollowers, formatPercent } from "@/lib/utils";
import { Reveal } from "./Reveal";

export function TopCreators({ profiles }: { profiles: Profile[] | null }) {
  const top = profiles
    ?.map((p) => ({ profile: p, best: p.platforms.reduce((a, b) => (b.engagementRate > a.engagementRate ? b : a)) }))
    .sort((a, b) => b.best.engagementRate - a.best.engagementRate)
    .slice(0, 4);

  return (
    <section id="featured" className="scroll-mt-24 mx-auto max-w-[1400px] px-6 pb-24 sm:pb-32">
      <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-4xl leading-[1.08] font-bold tracking-[-0.03em] sm:text-5xl">
          Highest engagement right now.
        </h2>
        <Link
          href="/directory"
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-signal-violet"
        >
          See all creators
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </Reveal>
      <div className="-mx-6 flex snap-x scroll-px-6 gap-4 overflow-x-auto px-6 pb-4 lg:grid lg:grid-cols-4 lg:overflow-visible">
        {top
          ? top.map(({ profile: p, best }) => (
              <div key={p.id} className="w-72 shrink-0 snap-start lg:w-auto">
                <CardContainer containerClassName="h-full items-stretch py-0" className="w-full items-stretch">
                  <CardBody className="h-full w-full rounded-2xl border border-border-subtle bg-bg-surface transition-colors hover:border-signal-violet">
                    <Link
                      href={`/profile/${p.slug}`}
                      className="flex h-full flex-col p-5 [transform-style:preserve-3d]"
                    >
                      <CardItem translateZ={50} className="w-full">
                        <Image
                          src={p.avatarUrl}
                          alt={p.name}
                          width={300}
                          height={300}
                          className="aspect-[4/3] w-full rounded-lg object-cover"
                        />
                      </CardItem>
                      <CardItem translateZ={34} className="w-full mt-5 flex items-start justify-between gap-2">
                        <h3 className="font-display text-base font-semibold">{p.name}</h3>
                        <PlatformBadge platform={best.platform} />
                      </CardItem>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-secondary">{p.tagline}</p>
                      <CardItem
                        translateZ={24}
                        className="w-full font-tabular mt-auto flex items-baseline justify-between pt-5"
                      >
                        <span className="text-2xl font-semibold">{formatPercent(best.engagementRate)}</span>
                        <span className="text-sm text-ink-secondary">{formatFollowers(best.followers)}</span>
                      </CardItem>
                    </Link>
                  </CardBody>
                </CardContainer>
              </div>
            ))
          : Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-72 shrink-0 lg:w-auto">
                <CreatorCardSkeleton />
              </div>
            ))}
      </div>
    </section>
  );
}
