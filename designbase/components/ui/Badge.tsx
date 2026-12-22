import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeColor = "clay" | "success" | "danger" | "neutral";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  color?: BadgeColor;
}

const colorClasses: Record<BadgeColor, string> = {
  clay: "text-accent-clay",
  success: "text-success",
  danger: "text-danger",
  neutral: "text-ink-secondary",
};

export function Badge({ className, color = "neutral", children, ...props }: BadgeProps) {
  return (
    <span className={cn("eyebrow", colorClasses[color], className)} {...props}>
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
