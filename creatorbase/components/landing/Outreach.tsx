"use client";

import { forwardRef, useRef } from "react";
import Image from "next/image";
import { FileCheck2 } from "lucide-react";
import type { Profile } from "@/lib/types";
import { AnimatedBeam } from "@/components/magicui/animated-beam";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatHours } from "@/lib/utils";
import { Reveal } from "./Reveal";

const STEPS = [
  {
    title: "Shortlist by the numbers",
    body: "Filter on platform, niche, followers and engagement. The result count updates as you go.",
  },
  {
    title: "Send one brief",
    body: "Request a media kit from the profile itself. Your campaign type and message go straight to the creator.",
  },
  {
    title: "Track the reply",
    body: "Every request moves from new to contacted to closed, so nothing gets lost between inboxes.",
  },
];

const BEAM = {
  duration: 4,
  pathColor: "var(--color-ink-secondary)",
  gradientStartColor: "var(--color-signal-violet)",
  gradientStopColor: "var(--color-signal-teal)",
};

const CreatorNode = forwardRef<HTMLDivElement, { profile?: Profile }>(({ profile }, ref) => (
  <div
    ref={ref}
    className="relative z-10 flex items-center gap-3 rounded-2xl border border-border-subtle bg-bg-surface p-2 sm:pr-5"
  >
    {profile ? (
      <>
        <Image src={profile.avatarUrl} alt="" width={40} height={40} className="h-10 w-10 rounded-md object-cover" />
        <span className="hidden sm:block">
          <span className="block text-sm font-semibold">{profile.name}</span>
          <span className="block text-xs text-ink-secondary">
            {profile.replyHours ? `Replies within ${formatHours(profile.replyHours)}` : profile.location}
          </span>
        </span>
      </>
    ) : (
      <Skeleton className="h-10 w-10 sm:w-36" />
    )}
  </div>
));
CreatorNode.displayName = "CreatorNode";

export function Outreach({ profiles }: { profiles: Profile[] | null }) {
  const matches = profiles?.filter((p) => p.niche.includes("Beauty"));
  const container = useRef<HTMLDivElement>(null);
  const brief = useRef<HTMLDivElement>(null);
  const hub = useRef<HTMLDivElement>(null);
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);
  const c = useRef<HTMLDivElement>(null);
  return (
    <section id="how-it-works" className="scroll-mt-[72px] border-y border-border-subtle bg-bg-surface">
      <div className="mx-auto grid max-w-[1400px] gap-14 px-6 py-24 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-20">
        <div
          ref={container}
          className="dot-grid-bg relative flex h-[380px] items-center justify-between overflow-hidden rounded-2xl border border-border-subtle bg-bg-base px-4 sm:px-10"
        >
          <div
            ref={brief}
            className="relative z-10 w-24 rounded-2xl border border-border-subtle bg-bg-surface p-3 sm:w-40 sm:p-4"
          >
            <FileCheck2 className="mb-3 h-5 w-5 text-signal-violet" />
            <p className="text-sm font-semibold">Vitamin C serum launch</p>
            <p className="mt-1 hidden text-xs text-ink-secondary sm:block">Two TikToks and one Reel, live in March</p>
          </div>
          <div
            ref={hub}
            className="font-display relative z-10 flex h-14 w-14 items-center justify-center rounded-xl border border-border-subtle bg-bg-surface sm:h-16 sm:w-16"
          >
            <Image
              src="/logo-wordmark.png"
              alt="CreatorBase"
              width={1436}
              height={196}
              className="h-7 w-[26px] object-cover object-right"
            />
          </div>
          <div className="flex flex-col gap-8">
            <CreatorNode ref={a} profile={matches?.[0]} />
            <CreatorNode ref={b} profile={matches?.[1]} />
            <CreatorNode ref={c} profile={matches?.[2]} />
          </div>
          <AnimatedBeam {...BEAM} containerRef={container} fromRef={brief} toRef={hub} />
          <AnimatedBeam {...BEAM} containerRef={container} fromRef={hub} toRef={a} curvature={60} delay={0.5} />
          <AnimatedBeam {...BEAM} containerRef={container} fromRef={hub} toRef={b} delay={0.75} />
          <AnimatedBeam {...BEAM} containerRef={container} fromRef={hub} toRef={c} curvature={-60} delay={1} />
        </div>

        <Reveal>
          <h2 className="font-display text-4xl leading-[1.08] font-bold tracking-[-0.03em] text-balance sm:text-5xl">
            From shortlist to signed brief.
          </h2>
          <ol className="mt-10">
            {STEPS.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[32px_1fr] border-t border-border-subtle py-5">
                <span className="font-tabular pt-0.5 text-sm text-signal-violet">{i + 1}</span>
                <div>
                  <h3 className="font-display text-base font-semibold">{s.title}</h3>
                  <p className="mt-1 max-w-md text-sm leading-relaxed text-ink-secondary">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
