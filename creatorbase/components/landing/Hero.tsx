import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Profile } from "@/lib/types";
import { Spotlight } from "@/components/aceternity/spotlight";
import { ContainerScroll } from "@/components/aceternity/container-scroll-animation";
import { ShimmerLink } from "@/components/magicui/shimmer-link";
import { LiveSearch } from "./LiveSearch";

export function Hero({ profiles }: { profiles: Profile[] | null }) {
  return (
    <section className="relative -mt-[72px] overflow-hidden">
      <div
        aria-hidden="true"
        className="dot-grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_70%_55%_at_50%_30%,black,transparent)]"
      />
      <Spotlight className="-top-40 left-0 md:-top-24 md:-left-20" fill="var(--color-signal-violet)" />
      <div className="absolute inset-0 -scale-x-100" aria-hidden="true">
        <Spotlight className="-top-40 left-0 md:-top-24 md:-left-20" fill="var(--color-signal-teal)" />
      </div>

      <div className="relative z-[2] mx-auto max-w-[1400px] px-6 pt-36 pb-24 sm:pt-44">
        <h1 className="font-display mx-auto max-w-4xl text-center text-[42px] leading-[1.04] font-bold tracking-[-0.035em] text-balance sm:text-6xl lg:text-7xl">
          Find creators brands can actually measure.
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-center text-base leading-relaxed text-pretty text-ink-secondary sm:text-lg">
          Search by platform, niche and engagement. Check the audience and the rates before you send a single pitch.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <ShimmerLink
            href="/directory"
            background="var(--color-ink-primary)"
            borderRadius="8px"
            className="h-12 text-sm font-semibold"
          >
            Find creators
          </ShimmerLink>
          <Link
            href="/onboarding/1"
            className="group inline-flex h-12 items-center gap-2 rounded-lg border border-border-subtle bg-bg-surface px-6 text-sm font-semibold transition-colors hover:border-signal-violet"
          >
            Build your media kit
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-16">
          <ContainerScroll>
            <LiveSearch profiles={profiles} />
          </ContainerScroll>
        </div>
      </div>
    </section>
  );
}
