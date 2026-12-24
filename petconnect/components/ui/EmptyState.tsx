import { Button } from "./Button";
import { PawIllustration } from "./Illustration";

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="card-soft flex flex-col items-center justify-center bg-bg-surface px-6 py-16 text-center">
      <div className="mb-4 rounded-full bg-sand-surface p-4">
        <PawIllustration className="text-coral-deep" />
      </div>
      <p className="font-display mb-1 text-lg font-semibold">{title}</p>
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
  return <EmptyState title={title} description={description} />;
}

export function ErrorState({ onRetry, title }: { onRetry: () => void; title?: string }) {
  return (
    <EmptyState
      title={title ?? "Hmm, that didn't load."}
      description="Something went sideways on our end — let's give it another try."
      actionLabel="Try again"
      onAction={onRetry}
    />
  );
}
