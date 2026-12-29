import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ArrowLinkProps {
  href: string;
  children: React.ReactNode;
  tone?: "ink" | "paper";
  direction?: "up-right" | "right";
  className?: string;
}

export function ArrowLink({ href, children, tone = "ink", direction = "up-right", className }: ArrowLinkProps) {
  const Icon = direction === "right" ? ArrowRight : ArrowUpRight;
  const onPaper = tone === "paper";

  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 rounded-full py-1.5 pl-4 pr-1.5 text-sm font-medium transition-[transform,background-color,color] duration-300 ease-out-soft hover:-translate-y-0.5 focus-visible:outline-offset-4",
        onPaper ? "bg-white/15 text-white hover:bg-white/25" : "glass-chip text-ink hover:bg-white/70",
        className
      )}
    >
      <span>{children}</span>
      <span
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300",
          onPaper ? "bg-white text-ink" : "bg-ink text-white group-hover:bg-accent"
        )}
      >
        <Icon
          className={cn(
            "h-3.5 w-3.5 transition-transform duration-300 ease-out-soft",
            direction === "up-right" ? "group-hover:-translate-y-0.5 group-hover:translate-x-0.5" : "group-hover:translate-x-0.5"
          )}
          strokeWidth={1.75}
        />
      </span>
    </Link>
  );
}
