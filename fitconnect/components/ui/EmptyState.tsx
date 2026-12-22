import { LucideIcon, SearchX, Inbox, AlertOctagon } from "lucide-react";
import { Button } from "./Button";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon = SearchX, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-[12px] border border-border-subtle bg-bg-surface px-6 py-16 text-center">
      <div className="rounded-full border border-neon-lime/30 bg-bg-surface-raised p-4">
        <Icon className="h-7 w-7 text-neon-lime" />
      </div>
      <h3 className="font-display text-lg font-bold">{title}</h3>
      <p className="max-w-sm text-sm text-text-muted">{description}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction} className="mt-2">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function InboxEmptyState({ title, description }: { title: string; description: string }) {
  return <EmptyState icon={Inbox} title={title} description={description} />;
}

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry: () => void;
}

export function ErrorState({
  title = "This trainer's fully booked right now — check back soon.",
  description = "We couldn't reach the directory service. Your connection, or ours, might be having a moment.",
  onRetry,
}: ErrorStateProps) {
  return (
    <EmptyState
      icon={AlertOctagon}
      title={title}
      description={description}
      actionLabel="Try again"
      onAction={onRetry}
    />
  );
}
