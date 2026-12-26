"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const IMAGES = {
  ceremonyChairs: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&q=80&w=1200",
  bouquetClose: "https://images.unsplash.com/photo-1550005809-91ad75fb315f?auto=format&fit=crop&q=80&w=900",
  floralArch: "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&q=80&w=900",
  sunsetEmbrace: "https://images.unsplash.com/photo-1606490194859-07c18c9f0968?auto=format&fit=crop&q=80&w=900",
  hillsideSilhouette: "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&q=80&w=900",
  sky: "https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&q=75&w=1600",
};

function Print({
  src,
  alt,
  w,
  h,
  rotate,
  className,
}: {
  src: string;
  alt: string;
  w: number;
  h: number;
  rotate: number;
  className?: string;
}) {
  return (
    <motion.div
      className={cn("group flex-none rounded-[14px] bg-[#fbfaf6] p-2.5 shadow-[0_1px_2px_rgba(40,30,20,0.14),0_14px_30px_-10px_rgba(40,30,20,0.3)] transition-transform duration-500 ease-out", className)}
      style={{ width: w, height: h, rotate }}
      whileHover={{ rotate: 0, y: -6, scale: 1.035 }}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[8px]">
        <Image src={src} alt={alt} fill className="object-cover" sizes="320px" />
      </div>
    </motion.div>
  );
}

function ArrowDoodle({ className, flip }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 60"
      className={cn("pointer-events-none h-10 w-16 text-champagne-accent/60", flip && "-scale-x-100", className)}
      aria-hidden="true"
    >
      <path d="M4 6 C2 30 20 52 88 44" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M68 32 L90 44 L66 54" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const NOISE_BG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .33 0 0 0 0 .25 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E";

export function RealWeddingsAlbum() {
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [range, setRange] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const measure = () => {
      if (!trackRef.current) return;
      setRange(Math.max(0, trackRef.current.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    const imgs = trackRef.current ? Array.from(trackRef.current.querySelectorAll("img")) : [];
    for (const img of imgs) if (!img.complete) img.addEventListener("load", measure, { once: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      for (const img of imgs) img.removeEventListener("load", measure);
    };
  }, [reduceMotion]);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -range]);

  const track = (
    <div ref={trackRef} className="relative flex h-full items-center gap-[7vw] pl-[6vw]" style={{ width: "max-content" }}>
      {/* Hero */}
      <div className="flex w-[70vw] max-w-[640px] flex-none flex-col gap-6 sm:w-[46vw]">
        <p className="font-script text-2xl text-champagne-accent/80 sm:text-3xl">real weddings</p>
        <h2 className="font-display text-4xl font-normal leading-[1.1] text-ink-primary sm:text-5xl">
          Real weddings, <span className="italic">worth falling in love with.</span>
        </h2>
        <p className="max-w-[32ch] text-sm leading-relaxed text-ink-secondary">
          Love stories, verified — every vendor below is a real WedConnect booking, not a stock photo.
        </p>
        <Link href="/directory" className="w-fit">
          <Button size="md">Browse Real Weddings</Button>
        </Link>
      </div>

      <div className="relative flex flex-none items-center gap-6">
        <Print src={IMAGES.ceremonyChairs} alt="A ceremony aisle lined with flowers" w={280} h={200} rotate={-3} />
        <Print src={IMAGES.bouquetClose} alt="A bride's bouquet, close up" w={190} h={270} rotate={3} className="mt-10" />
      </div>

      {/* Intro */}
      <div className="flex w-[60vw] max-w-[460px] flex-none flex-col gap-4">
        <p className="font-script -rotate-3 text-xl text-ink-secondary/70">a real-wedding showcase</p>
        <p className="max-w-[30ch] text-lg leading-relaxed text-ink-secondary">
          <span className="font-medium text-ink-primary">Every vendor on WedConnect is reviewed before they ever appear in search.</span> That&apos;s why these photos are real days, with real couples who found their people here.
        </p>
      </div>

      {/* Labelled cluster */}
      <div className="relative flex flex-none items-end gap-8 pb-6">
        <div className="flex flex-col items-center gap-3">
          <p className="font-script -rotate-2 text-lg text-ink-secondary/80">Garden ceremonies</p>
          <ArrowDoodle />
          <Print src={IMAGES.floralArch} alt="A garden ceremony beneath a floral arch" w={190} h={270} rotate={-1} />
        </div>
        <div className="flex flex-col items-center gap-3 pb-14">
          <Print src={IMAGES.sunsetEmbrace} alt="A couple's first dance at sunset" w={200} h={280} rotate={3} />
          <ArrowDoodle flip className="-mt-1 rotate-12" />
          <p className="font-script rotate-2 text-lg text-ink-secondary/80">First dances</p>
        </div>
        <div className="flex flex-col items-center gap-3">
          <p className="font-script -rotate-1 text-lg text-ink-secondary/80">Golden hour portraits</p>
          <ArrowDoodle />
          <Print src={IMAGES.hillsideSilhouette} alt="A couple silhouetted on a hillside at golden hour" w={210} h={300} rotate={-4} />
        </div>
      </div>

      {/* Manifesto */}
      <div className="flex w-[64vw] max-w-[480px] flex-none flex-col gap-4">
        <p className="max-w-[34ch] text-lg leading-relaxed text-ink-secondary">
          In a world of pay-to-play directories where the highest bidder shows up first,{" "}
          <span className="font-medium text-ink-primary">WedConnect vendors earn their place through real reviews, not ad spend.</span>
        </p>
        <p className="font-script rotate-6 w-fit text-lg text-champagne-accent/80">no pay-to-rank,{"\n"}ever</p>
      </div>

      {/* Closing, with sky backdrop */}
      <div className="relative flex h-full flex-none items-center">
        <div className="pointer-events-none absolute inset-y-0 -left-24 right-0 w-[48vw] [mask-image:linear-gradient(90deg,transparent,#000_58%)]">
          <Image src={IMAGES.sky} alt="" fill className="object-cover opacity-70" sizes="48vw" />
        </div>
        <div className="relative flex w-[70vw] max-w-[520px] flex-col gap-6 pl-[8vw] pr-[6vw]">
          <h2 className="font-display text-4xl font-normal leading-[1.1] text-ink-primary sm:text-[2.75rem]">
            Find the people who&apos;ll make your day unforgettable.
          </h2>
          <Link href="/directory" className="w-fit">
            <Button size="md" className="border-ink-primary bg-bg-base text-ink-primary hover:bg-champagne-accent hover:text-white">
              Start Browsing
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );

  if (reduceMotion) {
    return (
      <section
        className="overflow-x-auto bg-champagne-tint/40 py-20"
        style={{ backgroundImage: `url("${NOISE_BG}")` }}
      >
        <div className="h-[560px]">{track}</div>
      </section>
    );
  }

  return (
    <section ref={containerRef} className="relative" style={{ height: `calc(100vh + ${range}px)` }}>
      <div
        className="sticky top-0 h-screen w-screen overflow-hidden bg-champagne-tint/40"
        style={{ backgroundImage: `url("${NOISE_BG}")` }}
      >
        <motion.div style={{ x }} className="h-full">
          {track}
        </motion.div>
      </div>
    </section>
  );
}
