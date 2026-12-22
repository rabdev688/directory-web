import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[10px] border border-border-subtle bg-bg-surface transition-colors",
        className
      )}
      {...props}
    />
  );
}

export function MetricCard({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("metric-card-hover", "rounded-[10px] border border-border-subtle bg-bg-surface", className)} {...props} />;
}
