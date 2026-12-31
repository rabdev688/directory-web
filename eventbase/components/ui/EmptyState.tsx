import { AlertTriangle, FileSearch, Inbox } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({ icon: Icon = FileSearch, title, description, actionLabel, onAction, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "panel flex flex-col items-center justify-center px-6 py-16 text-center",
        className
      )}
    >
      <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-ink/12 text-ink-dim">
        <Icon className="h-5 w-5" strokeWidth={1.5} />
      </span>
      <p className="font-display text-[1.6rem] leading-tight tracking-[-0.02em] text-ink">{title}</p>
      {description && <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-dim">{description}</p>}
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" className="mt-6" onClick={onAction}>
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
      title="This page didn't load."
      description="A connection error stopped the data from arriving. Check your connection and try again."
      actionLabel="Try again"
      onAction={onRetry}
    />
  );
}
