import { BadgeCheck, Star } from "lucide-react";
import type { Profile } from "@/lib/types";
import { SectionPanel } from "@/components/ui/Card";
import { formatMonth } from "@/lib/utils";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={i < Math.round(rating) ? "h-3.5 w-3.5 fill-bronze text-bronze" : "h-3.5 w-3.5 text-ink/15"}
          strokeWidth={1.5}
        />
      ))}
    </span>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function Reviews({ profile }: { profile: Profile }) {
  const reviews = profile.reviews ?? [];

  return (
    <SectionPanel index="05" title="Planner reviews">
      {reviews.length === 0 ? (
        <p className="text-sm leading-relaxed text-ink-dim">
          {profile.reviewCount > 0
            ? `${profile.reviewCount} planners have rated this supplier ${profile.rating.toFixed(1)} out of 5. Written reviews are being collected.`
            : "No reviews on file yet. This listing has not been rated by planners."}
        </p>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[10rem_1fr] lg:gap-12">
          <div className="shrink-0">
            <p className="font-display text-6xl leading-none tracking-[-0.03em] text-ink">{profile.rating.toFixed(1)}</p>
            <div className="mt-3">
              <Stars rating={profile.rating} />
              <span className="sr-only">{profile.rating.toFixed(1)} out of 5</span>
            </div>
            <p className="mt-2 text-xs text-ink-mute">{profile.reviewCount} planner reviews</p>
            {profile.verified && (
              <p className="mt-4 flex items-start gap-1.5 text-xs leading-snug text-ink-dim">
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-bronze" strokeWidth={1.75} aria-hidden="true" />
                Reviews collected from completed bookings
              </p>
            )}
          </div>

          <div className="space-y-6">
            {reviews.map((r) => (
              <figure key={r.id} className="border-t border-ink/10 pt-5 first:border-t-0 first:pt-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/12 bg-surface-2 font-display text-[15px] font-medium text-ink-dim"
                      aria-hidden="true"
                    >
                      {initials(r.author)}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-ink">{r.author}</p>
                      <p className="text-xs text-ink-mute">
                        {r.role} · {r.company}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-ink-mute">
                    <Stars rating={r.rating} />
                    <span className="sr-only">{r.rating} out of 5</span>
                    <span>{formatMonth(r.date)}</span>
                  </div>
                </div>
                <blockquote className="mt-3 text-[14px] leading-relaxed text-ink/85">“{r.quote}”</blockquote>
                {r.verifiedBooking && (
                  <figcaption className="mt-2.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-mute">
                    Verified booking
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </div>
      )}
    </SectionPanel>
  );
}
