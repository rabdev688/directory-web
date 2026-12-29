import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-tile bg-white/50", className)} aria-hidden="true" />;
}

export function ProfileCardSkeleton() {
  return (
    <div className="glass rounded-card p-2.5">
      <Skeleton className="aspect-[4/5] w-full" />
      <div className="px-1.5 pb-1 pt-4">
        <Skeleton className="mb-2.5 h-3 w-1/3 rounded-full" />
        <Skeleton className="h-5 w-2/3 rounded-full" />
      </div>
    </div>
  );
}

export function ProfileGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <ProfileCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ListRowSkeleton() {
  return (
    <div className="glass-soft flex items-center gap-4 rounded-card px-4 py-4">
      <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3 w-1/3 rounded-full" />
        <Skeleton className="h-3 w-1/2 rounded-full" />
      </div>
      <Skeleton className="h-7 w-24 rounded-full" />
    </div>
  );
}
