import { Heart, Inbox, AlertTriangle } from "lucide-react";
import { Button } from "./Button";

interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon = Heart, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-champagne-accent/30 bg-bg-surface px-6 py-20 text-center">
      <Icon className="mb-4 h-8 w-8 text-champagne-accent" strokeWidth={1.25} />
      <p className="mb-1 font-display text-xl font-medium">{title}</p>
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
      title="This didn't quite load."
      description="Something went wrong fetching this page. Please try again."
      actionLabel="Retry"
      onAction={onRetry}
    />
  );
}
