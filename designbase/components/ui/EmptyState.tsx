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
    <div className="flex flex-col items-center justify-center gap-3 border-t border-line-hairline py-24 text-center">
      <Icon className="h-6 w-6 text-accent-clay" strokeWidth={1.25} />
      <h3 className="font-display text-xl">{title}</h3>
      <p className="max-w-sm text-sm text-ink-secondary">{description}</p>
      {actionLabel && onAction && (
        <Button variant="text" size="sm" onClick={onAction} className="mt-2">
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
