"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Apple, ArrowUpRight, Dumbbell, HeartPulse, Laptop, Sparkles, Users } from "lucide-react";
import { TiltCard } from "@/components/ui/TiltCard";
import { SectionHeading } from "./SectionHeading";

const CATEGORIES = [
  { label: "Strength", icon: Dumbbell, specialty: "Strength Training" },
  { label: "Yoga", icon: Sparkles, specialty: "Yoga" },
  { label: "Nutrition", icon: Apple, specialty: "Nutrition Coaching" },
  { label: "Group Classes", icon: Users, specialty: "HIIT" },
  { label: "Online Coaching", icon: Laptop, specialty: "" },
  { label: "Recovery", icon: HeartPulse, specialty: "Mobility & Recovery" },
];

export function CategoryGrid() {
  return (
    <section className="px-5 pb-12 pt-20 sm:px-8 sm:pt-28">
      <div className="mx-auto max-w-[1440px]">
        <SectionHeading eyebrow="Browse by specialty" lead="Pick your lane." />
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px 0px" }}
          variants={{ show: { transition: { staggerChildren: 0.07 } } }}
          className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6"
        >
          {CATEGORIES.map((cat) => (
            <motion.div
              key={cat.label}
              variants={{
                hidden: { opacity: 0, y: 40, scale: 0.94 },
                show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 200, damping: 20 } },
              }}
            >
              <TiltCard maxTilt={14}>
                <Link
                  href={
                    cat.specialty ? `/directory?specialty=${encodeURIComponent(cat.specialty)}` : "/directory?mode=online"
                  }
                  className="group flex h-40 flex-col justify-between p-5 outline-none"
                >
                  <span className="flex items-start justify-between">
                    <cat.icon className="h-8 w-8 text-neon-lime transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-125" />
                    <ArrowUpRight className="h-4 w-4 -translate-x-1 translate-y-1 text-text-muted opacity-0 transition-all group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100" />
                  </span>
                  <span className="font-display font-semibold">{cat.label}</span>
                </Link>
              </TiltCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
