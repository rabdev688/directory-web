import { cn } from "@/lib/utils";
import type { ProfileStatus } from "@/lib/types";

export function Pill({
  label,
  tone = "sand",
}: {
  label: string;
  tone?: "sand" | "sage" | "sky" | "coral";
}) {
  const tones = {
    sand: "bg-sand-surface text-ink-primary",
    sage: "bg-sage-tint text-sage-secondary",
    sky: "bg-sky-tint text-[#3C7489]",
    coral: "bg-coral-tint text-coral-primary",
  };
  return <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold", tones[tone])}>{label}</span>;
}

export function SpeciesPill({ label }: { label: string }) {
  return <Pill label={label} tone="sky" />;
}

export function AmenityPill({ label }: { label: string }) {
  return <Pill label={label} tone="sage" />;
}

const STATUS_STYLES: Record<ProfileStatus, { label: string; tone: "sand" | "sage" | "sky" | "coral" }> = {
  draft: { label: "Draft", tone: "sand" },
  pending: { label: "Pending review", tone: "sky" },
  published: { label: "Published", tone: "sage" },
  rejected: { label: "Rejected", tone: "coral" },
  changes_requested: { label: "Changes requested", tone: "coral" },
};

export function StatusBadge({ status }: { status: ProfileStatus }) {
  const s = STATUS_STYLES[status];
  return <Pill label={s.label} tone={s.tone} />;
}
