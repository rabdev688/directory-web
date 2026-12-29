"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { TiltCard } from "@/components/ui/TiltCard";
import { SectionHeading } from "./SectionHeading";

const QUOTES = [
  {
    name: "Priya Shah",
    detail: "Trains with Reyes Performance Coaching · 7 months",
    avatar: "https://i.pravatar.cc/200?img=47",
    quote:
      "I messaged three trainers the same afternoon and had pricing back from all of them within a day. Ended up booking someone fifteen minutes from my gym that I'd never have found otherwise.",
  },
  {
    name: "Marcus Webb",
    detail: "Marathon Prep client · 4 months",
    avatar: "https://i.pravatar.cc/200?img=32",
    quote:
      "The delivery-mode filter alone saved me weeks. I needed online-only because of my schedule, and every profile I opened actually offered it — no back-and-forth to find out.",
  },
  {
    name: "Dani Okafor",
    detail: "Books group HIIT classes · 1 year",
    avatar: "https://i.pravatar.cc/200?img=15",
    quote:
      "What sold me was seeing real response times on each profile before I enquired. My coach replied in under two hours, exactly like her listing said.",
  },
];

export function Testimonials() {
  return (
    <section className="border-t border-border-subtle px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-[1440px]">
        <SectionHeading eyebrow="From members" lead="They found theirs." />

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {QUOTES.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 70, rotate: (i - 1) * 4 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: "spring", stiffness: 110, damping: 17, delay: i * 0.12 }}
            >
              <TiltCard maxTilt={6}>
                <figure className="flex h-full flex-col p-6 sm:p-7">
                  <div role="img" aria-label="5 out of 5 stars" className="flex gap-1 text-neon-lime">
                    {Array.from({ length: 5 }).map((_, star) => (
                      <motion.span
                        key={star}
                        initial={{ scale: 0, rotate: -90 }}
                        whileInView={{ scale: 1, rotate: 0 }}
                        viewport={{ once: true }}
                        transition={{ type: "spring", stiffness: 320, damping: 14, delay: 0.35 + i * 0.12 + star * 0.07 }}
                      >
                        <Star className="h-4 w-4 fill-current" />
                      </motion.span>
                    ))}
                  </div>
                  <blockquote className="mt-5 flex-1 leading-relaxed">&ldquo;{t.quote}&rdquo;</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3">
                    <Image src={t.avatar} alt="" width={44} height={44} className="rounded-full" />
                    <div>
                      <p className="font-display font-semibold">{t.name}</p>
                      <p className="text-sm text-text-muted">{t.detail}</p>
                    </div>
                  </figcaption>
                </figure>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
