import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeColor = "clay" | "success" | "danger" | "neutral";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  color?: BadgeColor;
}

const colorClasses: Record<BadgeColor, string> = {
  clay: "text-accent bg-accent/10",
  success: "text-success bg-success/10",
  danger: "text-danger bg-danger/10",
  neutral: "text-ink-soft bg-white/45",
};

export function Badge({ className, color = "neutral", children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium tabular",
        colorClasses[color],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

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

const STATUS_COLOR: Record<string, BadgeColor> = {
  draft: "neutral",
  pending: "clay",
  published: "success",
  rejected: "danger",
  changes_requested: "danger",
  new: "clay",
  contacted: "success",
  closed: "neutral",
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge color={STATUS_COLOR[status] ?? "neutral"}>{STATUS_LABEL[status] ?? status}</Badge>;
}
