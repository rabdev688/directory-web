import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("card-elegant", className)} {...props} />;
}

export function OrnamentDivider({ className }: { className?: string }) {
  return (
    <div className={cn("ornament-divider", className)}>
      <span className="text-sm">&#10022;</span>
    </div>
  );
}
