import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import type { Profile } from "@/lib/types";
import { OrbitCards } from "@/components/effects/OrbitCards";

export function GlassInvite({ profiles }: { profiles: Profile[] }) {
  const orbitItems = profiles.slice(0, 4).map((p) => ({
    key: p.id,
    image: p.heroImageUrl,
    label: p.name,
    href: `/profile/${p.slug}`,
  }));

  return (
    <section id="studios" className="wrap mt-8 scroll-mt-24 sm:mt-12">
      <div className="glass-strong relative overflow-hidden rounded-panel p-6 sm:p-10 lg:p-14">
        {/* ambient tint */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-accent/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-[#ffbe82]/40 blur-3xl"
        />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="glass-chip meta inline-flex items-center gap-2 px-3.5 py-1.5 text-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              For studios
            </p>
            <h2 className="mt-5 font-display text-[clamp(2.6rem,6.6vw,5.6rem)] leading-[0.92] tracking-[-0.05em]">
              Your work belongs here.
            </h2>
            <p className="mt-5 max-w-[40ch] text-[15px] leading-relaxed text-ink-soft sm:text-base">
              Free to list. Create a studio account, build your page in five steps, and a person reads it before it
              joins the directory.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/signup?role=studio"
                className="group inline-flex items-center gap-2.5 rounded-full bg-accent px-6 py-3.5 text-[15px] font-medium text-white shadow-glass-soft transition-[transform,background-color] duration-300 ease-out-soft hover:-translate-y-0.5 hover:bg-accent-deep"
              >
                Create a studio account
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  strokeWidth={1.75}
                />
              </Link>
              <Link
                href="/signin"
                className="glass-chip inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-medium text-ink transition-transform duration-300 ease-out-soft hover:-translate-y-0.5"
              >
                Studio sign in
              </Link>
            </div>
            <p className="meta mt-6">Already listing? Sign in to open your studio dashboard.</p>
          </div>

          {/* Orbit of studios around the reserved slot */}
          <div className="w-full">
            <OrbitCards
              items={orbitItems}
              center={
                <Link
                  href="/signup?role=studio"
                  aria-label="Create a studio account and claim the open slot"
                  className="group relative block rounded-panel focus-visible:outline-offset-4"
                >
                  <span
                    aria-hidden="true"
                    className="glass-strong absolute left-5 top-0 h-7 w-20 rounded-t-[14px] transition-transform duration-500 ease-out-soft group-hover:-translate-y-1"
                  />
                  <span className="glass-strong relative flex aspect-[4/5] w-full -rotate-2 flex-col justify-between rounded-panel p-4 shadow-glass ring-1 ring-white/80 transition-[transform,background-color] duration-500 ease-out-soft group-hover:rotate-0 group-hover:bg-white/80">
                    <span className="meta flex items-center justify-between">
                      <span>Reserved</span>
                      <span className="tabular">05 / 05</span>
                    </span>
                    <span className="flex flex-col items-center gap-2.5 text-center">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-white">
                        <Plus className="h-5 w-5" strokeWidth={1.75} />
                      </span>
                      <span className="font-display text-xl leading-tight">For your studio</span>
                    </span>
                    <span className="inline-flex items-center justify-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-xs font-medium text-white">
                      Add a studio
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                  </span>
                </Link>
              }
            />
            <p className="meta mt-4 text-center">Studios orbit the next open slot. Hover to pause.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
