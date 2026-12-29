"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef } from "react";
import type { Profile } from "@/lib/types";
import { ErrorState } from "@/components/ui/EmptyState";
import { TiltCard } from "@/components/ui/TiltCard";
import { SectionHeading } from "./SectionHeading";

interface FeaturedCoachesProps {
  profiles: Profile[] | null;
  error: boolean;
  onRetry: () => void;
}

export function FeaturedCoaches({ profiles, error, onRetry }: FeaturedCoachesProps) {
  const rail = useRef<HTMLDivElement>(null);
  const move = (dir: number) => rail.current?.scrollBy({ left: dir * 640, behavior: "smooth" });

  return (
    <section className="overflow-hidden px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-[1440px]">
        <SectionHeading eyebrow="Featured" lead="Top rated." rest="Ready when you are." />
        <div className="mb-6 mt-6 flex items-center justify-between">
          <Link href="/directory" className="group inline-flex items-center gap-2 font-display text-sm font-semibold text-neon-lime">
            View all coaches
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <div className="hidden gap-2 sm:flex">
            {[
              { dir: -1, label: "Previous coaches", Icon: ArrowLeft },
              { dir: 1, label: "Next coaches", Icon: ArrowRight },
            ].map(({ dir, label, Icon }) => (
              <motion.button
                key={label}
                onClick={() => move(dir)}
                aria-label={label}
                whileTap={{ scale: 0.88 }}
                className="cursor-pointer rounded-full border border-white/[0.14] p-3 transition-colors hover:border-neon-lime hover:text-neon-lime"
              >
                <Icon className="h-4 w-4" />
              </motion.button>
            ))}
          </div>
        </div>

        {error && <ErrorState onRetry={onRetry} />}

        {!error && profiles === null && (
          <div className="flex gap-5 overflow-hidden">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-[330px] w-72 shrink-0 animate-pulse rounded-[16px] bg-bg-surface-raised" />
            ))}
          </div>
        )}

        {!error && profiles && profiles.length > 0 && (
          <div ref={rail} className="snap-scroll -mx-2 flex snap-x scroll-px-2 gap-5 overflow-x-auto px-2 pb-6 pt-2">
            {profiles.slice(0, 8).map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, x: 90 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: Math.min(i, 4) * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="w-72 shrink-0 snap-start"
              >
                <TiltCard>
                  <Link href={`/profile/${p.slug}`} className="group block p-4 outline-none">
                    <div className="relative mb-4 h-48 w-full overflow-hidden rounded-[10px]">
                      <Image
                        src={p.heroImageUrl}
                        alt=""
                        fill
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                        sizes="288px"
                      />
                      <span className="absolute right-2.5 top-2.5 rounded-full bg-bg-base/80 px-2.5 py-1 font-display text-xs font-semibold tabular-nums text-neon-lime backdrop-blur-sm">
                        ★ {p.rating.toFixed(1)}
                      </span>
                    </div>
                    <h3 className="font-display font-semibold transition-colors group-hover:text-neon-lime">{p.name}</h3>
                    <p className="mt-1 line-clamp-2 min-h-10 text-sm text-text-muted">{p.tagline}</p>
                    <p className="mt-3 text-sm text-text-primary/80">{p.location ? p.location.city : "Online"}</p>
                  </Link>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
