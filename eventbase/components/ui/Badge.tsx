import { cn } from "@/lib/utils";
import type { AvailabilityStatus, ProfileStatus } from "@/lib/types";

export function Tag({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-[4px] bg-accent-blue-light px-2 py-0.5 text-xs font-medium text-accent-blue", className)}>
      {label}
    </span>
  );
}

const AVAILABILITY_STYLES: Record<AvailabilityStatus, { label: string; className: string }> = {
  available: { label: "Available", className: "bg-success text-white" },
  limited: { label: "Limited", className: "bg-warning text-white" },
  booked: { label: "Booked", className: "bg-danger text-white" },
};

export function AvailabilityBadge({ status }: { status: AvailabilityStatus }) {
  const s = AVAILABILITY_STYLES[status];
  return <span className={cn("inline-flex items-center rounded-[4px] px-2 py-0.5 text-xs font-semibold", s.className)}>{s.label}</span>;
}

const STATUS_STYLES: Record<ProfileStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-status-slate text-white" },
  pending: { label: "Pending review", className: "bg-warning text-white" },
  published: { label: "Published", className: "bg-success text-white" },
  rejected: { label: "Rejected", className: "bg-danger text-white" },
  changes_requested: { label: "Changes requested", className: "bg-warning text-white" },
};

export function StatusBadge({ status }: { status: ProfileStatus }) {
  const s = STATUS_STYLES[status];
  return <span className={cn("inline-flex items-center rounded-[4px] px-2 py-0.5 text-xs font-semibold", s.className)}>{s.label}</span>;
}
