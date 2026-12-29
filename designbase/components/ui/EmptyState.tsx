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
    <div className="glass flex flex-col items-start gap-3 rounded-panel px-6 py-14 sm:items-center sm:px-10 sm:py-20 sm:text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent">
        <Icon className="h-5 w-5" strokeWidth={1.5} />
      </span>
      <h3 className="font-display text-2xl sm:text-3xl">{title}</h3>
      <p className="max-w-md text-sm leading-relaxed text-ink-soft">{description}</p>
      {actionLabel && onAction && (
        <Button variant="glass" size="sm" onClick={onAction} className="mt-3">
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
  title = "This portfolio hasn't loaded — try again.",
  description = "We couldn't reach the directory service just now.",
  onRetry,
}: ErrorStateProps) {
  return (
    <EmptyState icon={AlertOctagon} title={title} description={description} actionLabel="Try again" onAction={onRetry} />
  );
}
