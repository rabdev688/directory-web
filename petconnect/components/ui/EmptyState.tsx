import { Button } from "./Button";

function PawIllustration() {
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="28" cy="34" r="11" stroke="#FF8A65" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="12" cy="20" r="5.5" stroke="#FF8A65" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="44" cy="20" r="5.5" stroke="#FF8A65" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="18" cy="9" r="4.5" stroke="#FF8A65" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="38" cy="9" r="4.5" stroke="#FF8A65" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="card-soft flex flex-col items-center justify-center bg-bg-surface px-6 py-16 text-center">
      <div className="mb-4">
        <PawIllustration />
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

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <EmptyState
      title="Hmm, that didn't load."
      description="Something went sideways on our end — let's give it another try."
      actionLabel="Try again"
      onAction={onRetry}
    />
  );
}
