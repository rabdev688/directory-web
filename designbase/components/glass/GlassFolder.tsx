import Image from "next/image";
import { cn } from "@/lib/utils";

export interface GlassFolderProps {
  title: string;
  note: string;
  meta: string;
  /** First image is the cover; the next three become the round pocket thumbnails. */
  images: string[];
  /** Glass tint over the cover, e.g. "rgba(37,55,216,0.35)". */
  tint?: string;
  active?: boolean;
  className?: string;
  sizes?: string;
}

/** A frosted folder: tab on top, tinted cover photo, glass pocket with round thumbnails. */
export function GlassFolder({
  title,
  note,
  meta,
  images,
  tint = "rgba(37,55,216,0.28)",
  active = false,
  className,
  sizes = "(min-width: 768px) 34vw, 84vw",
}: GlassFolderProps) {
  const [cover, ...rest] = images;
  const thumbs = rest.slice(0, 3);

  return (
    <div className={cn("relative pt-4", className)}>
      <div
        aria-hidden="true"
        className={cn(
          "glass-strong absolute left-7 top-0 h-10 w-28 rounded-t-[18px] transition-all duration-500 ease-out-soft",
          active ? "-translate-y-1 opacity-100" : "translate-y-1 opacity-70"
        )}
      />
      <div
        className={cn(
          "glass-strong relative overflow-hidden rounded-panel p-2.5 transition-shadow duration-500 ease-out-soft",
          active && "shadow-glass"
        )}
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-tile bg-stage-deep">
          {cover ? (
            <Image src={cover} alt="" fill sizes={sizes} className="object-cover" />
          ) : (
            <div className="h-full w-full animate-pulse bg-white/40" />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 transition-opacity duration-700 ease-out-soft"
            style={{
              background: `linear-gradient(160deg, ${tint}, transparent 62%)`,
              opacity: active ? 1 : 0.55,
            }}
          />
        </div>

        <div className="glass-strong relative -mt-8 rounded-tile p-4">
          <div className="flex items-center gap-2">
            {thumbs.map((src, i) => (
              <span
                key={`${src}-${i}`}
                className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full ring-2 ring-white/85"
              >
                <Image src={src} alt="" fill sizes="32px" className="object-cover" />
              </span>
            ))}
            <span className="meta tabular ml-auto shrink-0">{meta}</span>
          </div>
          <p className="mt-3 font-display text-[clamp(1.15rem,1.7vw,1.5rem)] leading-[1.05]">{title}</p>
          <p className="mt-1 text-[13px] leading-snug text-ink-soft">{note}</p>
        </div>
      </div>
    </div>
  );
}
