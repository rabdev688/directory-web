"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

const SIZES = {
  xs: "h-7 w-7 text-[10px]",
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-16 w-16 text-lg",
  xl: "h-24 w-24 text-2xl",
};

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

interface AvatarProps {
  src?: string;
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
  priority?: boolean;
}

export function Avatar({ src, name, size = "md", className, priority }: AvatarProps) {
  const fallback = (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-gradient-to-br from-signal-violet via-[#8b7bff] to-signal-pink font-semibold text-white",
        SIZES[size],
        className
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </div>
  );

  if (!src) return fallback;

  const px = { xs: 28, sm: 36, md: 44, lg: 64, xl: 96 }[size];

  return (
    <div className={cn("relative overflow-hidden rounded-full bg-border-subtle", SIZES[size], className)}>
      <Image
        src={src}
        alt={name}
        fill
        sizes={`${px}px`}
        className="object-cover"
        priority={priority}
        unoptimized={src.startsWith("/")}
      />
    </div>
  );
}
