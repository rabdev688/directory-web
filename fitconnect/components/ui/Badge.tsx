import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeColor = "lime" | "magenta" | "cyan" | "success" | "danger" | "neutral";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  color?: BadgeColor;
}

const colorClasses: Record<BadgeColor, string> = {
  lime: "border-neon-lime/50 text-neon-lime",
  magenta: "border-neon-magenta/50 text-neon-magenta",
  cyan: "border-neon-cyan/50 text-neon-cyan",
  success: "border-success/50 text-success",
  danger: "border-danger/50 text-danger",
  neutral: "border-border-subtle text-text-muted",
};

export function Badge({ className, color = "neutral", children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide",
        colorClasses[color],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

const STATUS_COLOR: Record<string, BadgeColor> = {
  draft: "neutral",
  pending: "cyan",
  published: "success",
  rejected: "danger",
  changes_requested: "magenta",
  new: "cyan",
  contacted: "lime",
  closed: "neutral",
};

const STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  pending: "Pending Review",
  published: "Published",
  rejected: "Rejected",
  changes_requested: "Changes Requested",
  new: "New",
  contacted: "Contacted",
  closed: "Closed",
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge color={STATUS_COLOR[status] ?? "neutral"}>{STATUS_LABEL[status] ?? status}</Badge>;
}
