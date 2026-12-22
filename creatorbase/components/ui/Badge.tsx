import { cn } from "@/lib/utils";
import type { Platform, ProfileStatus } from "@/lib/types";
import { Camera, PlaySquare, Music2 } from "lucide-react";

const PLATFORM_STYLES: Record<Platform, string> = {
  Instagram: "bg-[#fce4ec] text-[#c2185b]",
  TikTok: "bg-[#e8e8e8] text-[#111827]",
  YouTube: "bg-[#fde8e8] text-[#c62828]",
  X: "bg-[#e8e8e8] text-[#111827]",
};

const PLATFORM_ICONS: Record<Platform, React.ComponentType<{ className?: string }>> = {
  Instagram: Camera,
  TikTok: Music2,
  YouTube: PlaySquare,
  X: (props) => (
    <svg viewBox="0 0 24 24" className={props.className} fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
};

export function PlatformBadge({ platform, className }: { platform: Platform; className?: string }) {
  const Icon = PLATFORM_ICONS[platform];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-[6px] px-2 py-1 text-xs font-medium", PLATFORM_STYLES[platform], className)}>
      <Icon className="h-3 w-3" />
      {platform}
    </span>
  );
}

export function DeltaChip({ value }: { value: number }) {
  const positive = value >= 0;
  return (
    <span
      className={cn(
        "font-mono-num inline-flex items-center rounded-[6px] px-1.5 py-0.5 text-[11px] font-semibold",
        positive ? "bg-signal-teal-tint text-signal-teal" : "bg-[#fde8e8] text-signal-amber"
      )}
    >
      {positive ? "▲" : "▼"} {Math.abs(value)}%
    </span>
  );
}

const STATUS_STYLES: Record<ProfileStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-border-subtle text-ink-secondary" },
  pending: { label: "Pending Review", className: "bg-[#fff4e0] text-signal-amber" },
  published: { label: "Published", className: "bg-signal-teal-tint text-signal-teal" },
  rejected: { label: "Rejected", className: "bg-[#fde8e8] text-danger" },
  changes_requested: { label: "Changes Requested", className: "bg-signal-violet-tint text-signal-violet" },
};

export function StatusBadge({ status }: { status: ProfileStatus }) {
  const s = STATUS_STYLES[status];
  return (
    <span className={cn("inline-flex items-center rounded-[6px] px-2 py-1 text-xs font-semibold", s.className)}>
      {s.label}
    </span>
  );
}

export function NicheChip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-[6px] border border-border-subtle px-2 py-1 text-xs text-ink-secondary">
      {label}
    </span>
  );
}
