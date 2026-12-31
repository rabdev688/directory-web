import Link from "next/link";
import { BackgroundBeams } from "@/components/aceternity/background-beams";
import { ShimmerLink } from "@/components/magicui/shimmer-link";

export function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-bg-dark-panel text-white">
      <BackgroundBeams />
      <div className="relative z-10 mx-auto max-w-[1400px] px-6 py-28 text-center sm:py-36">
        <h2 className="font-display mx-auto max-w-3xl text-4xl leading-[1.05] font-bold tracking-[-0.035em] text-balance sm:text-6xl">
          Your next campaign starts with better numbers.
        </h2>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <ShimmerLink
            href="/directory"
            background="var(--color-signal-violet)"
            borderRadius="8px"
            className="h-12 text-sm font-semibold"
          >
            Find creators
          </ShimmerLink>
          <Link
            href="/onboarding/1"
            className="inline-flex h-12 items-center rounded-lg border border-white/20 bg-bg-dark-panel px-6 text-sm font-semibold transition-colors hover:border-white/50"
          >
            Build your media kit
          </Link>
        </div>
      </div>
    </section>
  );
}
