import { FileSearch, Inbox, AlertTriangle } from "lucide-react";
import { Button } from "./Button";

interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon = FileSearch, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[6px] border border-dashed border-border-default bg-bg-surface px-6 py-16 text-center">
      <Icon className="mb-3 h-8 w-8 text-ink-secondary" strokeWidth={1.5} />
      <p className="mb-1 text-sm font-semibold">{title}</p>
      {description && <p className="mb-4 max-w-sm text-sm text-ink-secondary">{description}</p>}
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
      title="This data didn't load."
      description="A network error occurred while loading this page."
      actionLabel="Retry"
      onAction={onRetry}
    />
  );
}
