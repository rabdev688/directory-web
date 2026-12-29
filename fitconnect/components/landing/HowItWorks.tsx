"use client";

import Image from "next/image";
import { motion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";
import { SectionHeading } from "./SectionHeading";

const STEPS = [
  {
    title: "Browse by specialty, not guesswork",
    body: "Filter by certification, price, and delivery mode. See real pricing before you ever send a message.",
    image: "https://images.unsplash.com/photo-1517963879433-6ad2b056d712?w=800&q=75",
    alt: "Lifter setting up for a deadlift",
  },
  {
    title: "Message the ones who fit",
    body: "Send an enquiry straight from the profile. Each one shows how quickly that coach usually replies.",
    image: "https://images.unsplash.com/photo-1550345332-09e3ac987658?w=800&q=75",
    alt: "Lifter under a barbell in a dark gym",
  },
  {
    title: "Lock in your first session",
    body: "Compare who got back to you, pick your coach, and get on the calendar.",
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&q=75",
    alt: "Silhouette in a low lunge stretch at sunset",
  },
];

const EASE = [0.16, 1, 0.3, 1] as const;

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 70%"] });
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section className="px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-[1440px]">
        <SectionHeading eyebrow="How it works" lead="Three steps." rest="No wasted sessions." />

        <div ref={ref} className="relative mt-14">
          <div className="absolute inset-x-0 top-5 hidden h-px bg-border-subtle sm:block">
            <motion.div style={{ scaleX: line }} className="h-full origin-left bg-neon-lime" />
          </div>
          <ol className="grid gap-10 sm:grid-cols-3 sm:gap-6">
            {STEPS.map((step, i) => (
              // The trigger sits on the step itself: a fully clipped or zero-size child never counts as in view.
              <motion.li key={step.title} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.25 }}>
                <motion.span
                  variants={{ hidden: { scale: 0 }, show: { scale: 1 } }}
                  transition={{ type: "spring", stiffness: 300, damping: 16, delay: i * 0.2 }}
                  className="relative flex h-10 w-10 items-center justify-center rounded-full bg-neon-lime font-display font-bold text-bg-base ring-8 ring-bg-base"
                >
                  {i + 1}
                </motion.span>
                <motion.div
                  variants={{
                    hidden: { clipPath: "inset(0% 0% 100% 0% round 16px)" },
                    show: { clipPath: "inset(0% 0% 0% 0% round 16px)" },
                  }}
                  transition={{ duration: 1, delay: i * 0.18, ease: EASE }}
                  className="group relative mt-6 h-64 overflow-hidden"
                >
                  <motion.div
                    variants={{ hidden: { scale: 1.35 }, show: { scale: 1 } }}
                    transition={{ duration: 1.3, delay: i * 0.18, ease: EASE }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={step.image}
                      alt={step.alt}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(min-width: 640px) 33vw, 100vw"
                    />
                  </motion.div>
                </motion.div>
                <h3 className="mt-5 font-display text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-text-muted">{step.body}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
