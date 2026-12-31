import { BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AvailabilityStatus, ProfileStatus } from "@/lib/types";

export function Tag({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-ink/12 bg-ink/[0.03] px-2.5 py-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.1em] text-ink-dim",
        className
      )}
    >
      {label}
    </span>
  );
}

const AVAILABILITY_STYLES: Record<AvailabilityStatus, { label: string; text: string; dot: string }> = {
  available: { label: "Available", text: "text-success", dot: "bg-success" },
  limited: { label: "Limited", text: "text-warning", dot: "bg-warning" },
  booked: { label: "Booked", text: "text-danger", dot: "bg-danger" },
};

export function AvailabilityBadge({ status, className }: { status: AvailabilityStatus; className?: string }) {
  const s = AVAILABILITY_STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-surface/85 px-2.5 py-1 font-mono text-[9.5px] font-medium uppercase leading-none tracking-[0.08em] shadow-[0_2px_8px_-4px_rgba(48,34,18,0.25)] backdrop-blur-md",
        s.text,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} aria-hidden="true" />
      {s.label}
    </span>
  );
}

const STATUS_STYLES: Record<ProfileStatus, { label: string; className: string; dot: string }> = {
  draft: { label: "Draft", className: "border-ink/15 text-ink-dim", dot: "bg-ink-mute" },
  pending: { label: "Pending review", className: "border-warning/35 text-warning", dot: "bg-warning" },
  published: { label: "Published", className: "border-success/35 text-success", dot: "bg-success" },
  rejected: { label: "Rejected", className: "border-danger/35 text-danger", dot: "bg-danger" },
  changes_requested: {
    label: "Changes requested",
    className: "border-warning/35 text-warning",
    dot: "bg-warning",
  },
};

export function StatusBadge({ status }: { status: ProfileStatus }) {
  const s = STATUS_STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border bg-surface/70 px-2.5 py-1 font-mono text-[9.5px] font-medium uppercase leading-none tracking-[0.08em]",
        s.className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} aria-hidden="true" />
      {s.label}
    </span>
  );
}

export function VerifiedBadge({ className, label = "Verified supplier" }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-surface/85 px-2.5 py-1 font-mono text-[9.5px] font-medium uppercase leading-none tracking-[0.08em] text-ink shadow-[0_2px_8px_-4px_rgba(48,34,18,0.25)] backdrop-blur-md",
        className
      )}
    >
      <BadgeCheck className="h-3.5 w-3.5 text-bronze" strokeWidth={1.8} aria-hidden="true" />
      {label}
    </span>
  );
}
