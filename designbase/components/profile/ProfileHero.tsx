"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { Profile } from "@/lib/types";

export function ProfileHero({ profile }: { profile: Profile }) {
  const reduce = useReducedMotion();
  const heroRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "7%"]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.1]);

  const location = profile.location ? `${profile.location.city}, ${profile.location.region}` : "Remote";

  return (
    <header className="wrap pt-5 sm:pt-7">
      <div className="glass rounded-panel p-2 sm:p-2.5">
        <div
          ref={heroRef}
          className="relative h-[58svh] max-h-[660px] min-h-[400px] overflow-hidden rounded-[22px] bg-stage-deep"
        >
          <motion.div className="absolute inset-0" style={reduce ? undefined : { y: heroY, scale: heroScale }}>
            <Image
              src={profile.heroImageUrl}
              alt={`${profile.name} — ${profile.discipline} studio work`}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </motion.div>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-ink/10"
          />

          <nav aria-label="Breadcrumb" className="absolute left-3 top-3 z-20 sm:left-5 sm:top-5">
            <span className="glass-strong inline-flex flex-wrap items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-ink">
              <Link href="/directory" className="text-ink-soft transition-colors hover:text-ink">
                Directory
              </Link>
              <span aria-hidden="true" className="text-ink-soft/50">
                /
              </span>
              <Link
                href={`/directory?discipline=${encodeURIComponent(profile.discipline)}`}
                className="text-ink-soft transition-colors hover:text-ink"
              >
                {profile.discipline}
              </Link>
            </span>
          </nav>

          <div className="absolute inset-x-3 bottom-3 z-20 sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-[min(78%,640px)]">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 190, damping: 24, mass: 0.9 }}
              className="glass-strong rounded-card p-5 sm:p-7"
            >
              <p className="meta flex items-center gap-2 text-ink">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                {profile.discipline} · {location}
              </p>
              <h1 className="mt-2.5 font-display text-[clamp(2.1rem,5.4vw,4.6rem)] leading-[0.94] tracking-[-0.05em]">
                {profile.name}
              </h1>
              <p className="mt-2.5 max-w-[48ch] text-[15px] leading-relaxed text-ink-soft">{profile.tagline}</p>
            </motion.div>
          </div>
        </div>
      </div>
    </header>
  );
}
