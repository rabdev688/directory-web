"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useRef } from "react";
import { Magnetic } from "@/components/ui/Magnetic";
import { useCanRender3D, useStillMode } from "@/lib/useMediaFlags";

const KettlebellScene = dynamic(() => import("@/components/three/KettlebellScene"), { ssr: false });

const LINES = ["Your trainer", "is on here.", "Go find them."];

export function FinalCTA() {
  const ref = useRef<HTMLElement>(null);
  const near = useInView(ref, { margin: "400px", once: true });
  const inView = useInView(ref);
  const still = useStillMode();
  const can3D = useCanRender3D();

  return (
    <section ref={ref} className="relative overflow-hidden border-t border-border-subtle">
      <Image
        src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1920&q=70"
        alt=""
        fill
        className="object-cover opacity-25"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_50%,rgba(127,227,255,0.16),transparent_55%),linear-gradient(to_right,var(--color-bg-base),transparent)]" />

      <div className="relative mx-auto grid max-w-[1440px] items-center px-5 sm:px-8 lg:min-h-[600px] lg:grid-cols-2">
        <div aria-hidden className="pointer-events-none h-[340px] lg:order-2 lg:h-[600px]">
          {can3D && near && <KettlebellScene active={inView} still={still} />}
        </div>
        <div className="pb-20 lg:py-24">
          <motion.h2
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.6 }}
            variants={{ show: { transition: { staggerChildren: 0.12 } } }}
            className="font-condensed text-6xl font-bold uppercase leading-[0.94] tracking-tight sm:text-8xl"
          >
            {LINES.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.04em]">
                <motion.span
                  variants={{ hidden: { y: "105%" }, show: { y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } } }}
                  className={i === 2 ? "block text-neon-lime" : "block"}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </motion.h2>
          <div className="mt-9">
            <Magnetic>
              <Link
                href="/directory"
                className="group inline-flex items-center gap-2 rounded-[10px] bg-neon-lime px-7 py-4 font-display font-semibold text-bg-base shadow-[0_8px_40px_rgba(127,227,255,0.3)] hover:brightness-110"
              >
                Browse the directory
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
