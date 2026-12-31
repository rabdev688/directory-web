import { Star } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

const TESTIMONIALS = [
  {
    quote:
      "CreatorBase replaced three spreadsheets and a very long email thread. We shortlist creators in an afternoon now, and the rate cards mean budget talks start from reality.",
    name: "Priyanka Desai",
    role: "Partnerships Lead, Brightfield Agency",
    avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=160&h=160&q=80",
  },
  {
    quote:
      "We used to find out an audience was wrong after the spend. Now the demographic breakdown is on the profile, before we ever reach out. It has quietly saved us a quarter of our budget.",
    name: "Marcus Hale",
    role: "Growth Director, Vantage Laptops",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=160&h=160&q=80",
  },
  {
    quote:
      "Four beauty creators who actually match our audience, all vetted by the numbers. Our last campaign had the best cost-per-acquisition we've ever recorded.",
    name: "Elena Ruiz",
    role: "Brand Manager, Fernglow Skincare",
    avatar: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=160&h=160&q=80",
  },
];

export function Testimonials() {
  return (
    <section id="stories" className="mx-auto max-w-[1400px] scroll-mt-24 px-6 py-20 lg:py-28">
      <SectionHeading
        eyebrow="Customer stories"
        title="Teams that stopped guessing"
        description="How brand and agency teams run their creator programs on CreatorBase."
        align="center"
      />

      <RevealGroup className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {TESTIMONIALS.map((t, i) => (
          <RevealItem key={t.name} className="h-full">
            <figure
              className={cn(
                "flex h-full flex-col rounded-2xl border p-7 transition-all duration-300 hover:-translate-y-1",
                i === 1
                  ? "border-transparent bg-bg-dark-panel text-white shadow-[0_30px_60px_-40px_rgba(0,0,0,0.8)]"
                  : "border-border-subtle bg-bg-surface",
              )}
            >
              <div className="mb-5 flex gap-1">
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star
                    key={s}
                    className={cn("h-4 w-4", i === 1 ? "text-signal-pink" : "text-signal-amber")}
                    fill="currentColor"
                  />
                ))}
              </div>
              <blockquote
                className={cn("flex-1 text-[15px] leading-relaxed", i === 1 ? "text-white/85" : "text-ink-secondary")}
              >
                “{t.quote}”
              </blockquote>
              <figcaption
                className="mt-6 flex items-center gap-3 border-t pt-5"
                style={{ borderColor: i === 1 ? "rgba(255,255,255,0.12)" : undefined }}
              >
                <Avatar src={t.avatar} name={t.name} size="sm" />
                <div className="min-w-0">
                  <p className={cn("truncate text-sm font-semibold", i === 1 && "text-white")}>{t.name}</p>
                  <p className={cn("truncate text-xs", i === 1 ? "text-white/55" : "text-ink-secondary")}>{t.role}</p>
                </div>
              </figcaption>
            </figure>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
