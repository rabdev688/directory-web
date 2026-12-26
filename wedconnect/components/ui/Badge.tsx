import { cn } from "@/lib/utils";
import type { Category, ProfileStatus } from "@/lib/types";

export function CategoryTag({ category, className }: { category: Category; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full bg-blush-tint px-3 py-1 text-xs font-medium text-ink-primary", className)}>
      {category}
    </span>
  );
}

export function PriceChip({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full bg-champagne-tint px-3 py-1 text-xs font-medium text-champagne-accent", className)}>
      {label}
    </span>
  );
}

export function FilterChip({
  label,
  count,
  active,
  onClick,
  variant = "filled",
}: {
  label: string;
  count?: number;
  active?: boolean;
  onClick?: () => void;
  variant?: "filled" | "outline";
}) {
  const base = "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm transition-colors";
  const filled = active
    ? "border border-champagne-accent bg-champagne-tint text-champagne-accent"
    : "border border-transparent bg-champagne-tint/60 text-ink-primary hover:border-champagne-accent/40";
  const outline = active
    ? "border border-champagne-accent bg-champagne-tint text-champagne-accent"
    : "border border-border-input bg-bg-surface text-ink-primary hover:border-champagne-accent/50";
  return (
    <button type="button" onClick={onClick} className={cn(base, variant === "filled" ? filled : outline)}>
      {label}
      {typeof count === "number" && <span className="text-xs text-ink-secondary">({count})</span>}
    </button>
  );
}

export function FeaturedBadge({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full bg-featured-badge px-3 py-1 text-xs font-medium text-champagne-accent", className)}>
      Featured
    </span>
  );
}

const STATUS_STYLES: Record<ProfileStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-ink-secondary/20 text-ink-secondary" },
  pending: { label: "Being finalized", className: "bg-champagne-tint text-champagne-accent" },
  published: { label: "Published", className: "bg-success-tint text-success" },
  rejected: { label: "Rejected", className: "bg-danger-tint text-danger" },
  changes_requested: { label: "Changes requested", className: "bg-danger-tint text-danger" },
};

export function StatusBadge({ status }: { status: ProfileStatus }) {
  const s = STATUS_STYLES[status];
  return <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-xs font-medium", s.className)}>{s.label}</span>;
}
