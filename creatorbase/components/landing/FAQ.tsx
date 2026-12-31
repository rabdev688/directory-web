"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

const QUESTIONS = [
  {
    q: "Who gets listed?",
    a: "Creators submit a media kit with their platforms, audience and rates. Trust & Safety reviews each one, and only approved profiles appear in search.",
  },
  {
    q: "What happens when a media kit falls short?",
    a: "The reviewer sends it back with notes, for example about unclear sponsorship disclosure. The creator edits and resubmits, and the profile stays private until it passes.",
  },
  {
    q: "Can I see where an audience lives?",
    a: "Yes. Every media kit lists the top audience countries, next to the age and gender split, so you can check fit before you reach out.",
  },
  {
    q: "Are the rates final?",
    a: "Rate cards show each creator's usual range per deliverable. Usage rights, exclusivity and timelines are agreed directly with the creator.",
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="border-t border-border-subtle bg-bg-surface">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-24 lg:grid-cols-[1fr_1.5fr]">
        <Reveal>
          <h2 className="font-display text-4xl leading-[1.08] font-bold tracking-[-0.03em] text-balance sm:text-5xl">
            Before you brief anyone.
          </h2>
        </Reveal>
        <div>
          {QUESTIONS.map((item, i) => (
            <div key={item.q} className="border-b border-border-subtle first:border-t">
              <h3>
                <button
                  id={`faq-q-${i}`}
                  aria-expanded={open === i}
                  aria-controls={`faq-a-${i}`}
                  onClick={() => setOpen(open === i ? null : i)}
                  className="font-display flex w-full items-center justify-between gap-6 py-5 text-left text-lg font-semibold transition-colors hover:text-signal-violet"
                >
                  {item.q}
                  <Plus
                    className={cn("h-5 w-5 shrink-0 transition-transform duration-200", open === i && "rotate-45")}
                  />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    id={`faq-a-${i}`}
                    role="region"
                    aria-labelledby={`faq-q-${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-xl pb-6 text-base leading-relaxed text-ink-secondary">{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
