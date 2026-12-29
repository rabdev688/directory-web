import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Tone = "default" | "soft" | "strong" | "dark";
type Radius = "tile" | "card" | "panel" | "field" | "none";

interface GlassSurfaceProps extends HTMLAttributes<HTMLDivElement> {
  tone?: Tone;
  radius?: Radius;
  interactive?: boolean;
}

const TONE: Record<Tone, string> = {
  default: "glass",
  soft: "glass-soft",
  strong: "glass-strong",
  dark: "glass-dark text-white",
};

const RADIUS: Record<Radius, string> = {
  tile: "rounded-tile",
  card: "rounded-card",
  panel: "rounded-panel",
  field: "rounded-field",
  none: "",
};

/** Tinted glass panel: tinted surface, crisp top highlight, soft depth. */
export function GlassSurface({
  tone = "default",
  radius = "card",
  interactive = false,
  className,
  children,
  ...props
}: GlassSurfaceProps) {
  return (
    <div
      className={cn(TONE[tone], RADIUS[radius], interactive && "lift", "relative", className)}
      {...props}
    >
      {children}
    </div>
  );
}
