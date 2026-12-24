import { cn } from "@/lib/utils";
import type { EnquiryStatus, ProfileStatus } from "@/lib/types";

export type PillTone = "sand" | "sage" | "sky" | "coral" | "success" | "danger" | "coralSolid";

const TONES: Record<PillTone, string> = {
  sand: "bg-sand-surface text-ink-primary",
  sage: "bg-sage-tint text-sage-ink",
  sky: "bg-sky-tint text-sky-ink",
  coral: "bg-coral-tint text-coral-ink",
  success: "bg-sage-tint text-success-ink",
  danger: "bg-danger-tint text-danger",
  coralSolid: "bg-coral-deep text-white",
};

export function Pill({
  label,
  tone = "sand",
  className,
}: {
  label: string;
  tone?: PillTone;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold", TONES[tone], className)}>
      {label}
    </span>
  );
}

export function SpeciesPill({ label }: { label: string }) {
  return <Pill label={label} tone="sky" />;
}

export function AmenityPill({ label }: { label: string }) {
  return <Pill label={label} tone="sage" />;
}

const STATUS_STYLES: Record<ProfileStatus, { label: string; tone: PillTone }> = {
  draft: { label: "Draft", tone: "sand" },
  pending: { label: "Pending review", tone: "sky" },
  published: { label: "Published", tone: "success" },
  rejected: { label: "Rejected", tone: "danger" },
  changes_requested: { label: "Changes requested", tone: "coral" },
  suspended: { label: "Suspended", tone: "danger" },
};

export function StatusBadge({ status }: { status: ProfileStatus }) {
  const s = STATUS_STYLES[status];
  return <Pill label={s.label} tone={s.tone} />;
}

const ENQUIRY_TONES: Record<EnquiryStatus, PillTone> = {
  new: "coral",
  in_review: "sky",
  contacted: "sand",
  qualified: "success",
  closed: "sand",
  spam: "danger",
};

const ENQUIRY_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  in_review: "In review",
  contacted: "Contacted",
  qualified: "Qualified",
  closed: "Closed",
  spam: "Spam",
};

export function EnquiryStatusBadge({ status }: { status: EnquiryStatus }) {
  return <Pill label={ENQUIRY_LABELS[status]} tone={ENQUIRY_TONES[status]} />;
}
