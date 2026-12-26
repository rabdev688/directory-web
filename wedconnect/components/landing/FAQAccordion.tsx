"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "How does vendor vetting work?",
    a: "Every vendor submits packages, pricing, capacity and a showreel through our builder. Our review team checks each profile before it goes live, so you're never guessing who's real.",
  },
  {
    q: "Is sending an enquiry free?",
    a: "Yes — browsing and sending enquiries is always free for couples. We never charge for an introduction, and vendors can't pay to appear higher in search results.",
  },
  {
    q: "How quickly do vendors respond?",
    a: "Most vendors respond within 48 hours. Your enquiry goes straight to them — there's no call centre or middle step in between.",
  },
  {
    q: "Can I compare more than one vendor at once?",
    a: "Yes — shortlist as many as you like from the directory, and compare packages, pricing and capacity side by side before you reach out.",
  },
  {
    q: "What happens after I send an enquiry?",
    a: "The vendor replies directly, by email or through your dashboard. You can track every enquiry you've sent and its status from My Dashboard.",
  },
];

export function FAQAccordion() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-3xl px-6 py-24">
      <div className="mb-12 text-center">
        <p className="eyebrow mb-3 text-champagne-accent">Questions couples ask</p>
        <h2 className="font-display text-3xl font-normal sm:text-4xl">Good to know.</h2>
      </div>
      <div>
        {FAQS.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.q} className="border-b border-ink-secondary/15">
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="h-px origin-left bg-champagne-accent/50"
              />
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 py-6 text-left"
                aria-expanded={isOpen}
              >
                <span className="font-display text-lg font-medium text-ink-primary sm:text-xl">{item.q}</span>
                <ChevronDown className={cn("h-5 w-5 flex-none text-champagne-accent transition-transform duration-400", isOpen && "rotate-180")} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    <p className="pb-6 text-sm leading-relaxed text-ink-secondary">{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
