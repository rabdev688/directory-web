import { Inbox, SearchX, AlertTriangle } from "lucide-react";
import { Button } from "./Button";

interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon = SearchX, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="dot-grid-bg flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-subtle px-6 py-20 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-border-subtle bg-bg-surface shadow-sm">
        <Icon className="h-5 w-5 text-ink-secondary" />
      </div>
      <p className="font-display mb-1 text-base font-semibold">{title}</p>
      {description && <p className="mb-5 max-w-sm text-sm text-ink-secondary">{description}</p>}
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function InboxEmptyState({ title, description }: { title: string; description?: string }) {
  return <EmptyState icon={Inbox} title={title} description={description} />;
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <EmptyState
      icon={AlertTriangle}
      title="We couldn't load this data."
      description="Something went wrong while fetching this view — please try again."
      actionLabel="Retry"
      onAction={onRetry}
    />
  );
}
