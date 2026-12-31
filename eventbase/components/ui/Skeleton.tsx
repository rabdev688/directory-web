import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-full bg-ink/[0.07]", className)} aria-hidden="true" />;
}

export function TableRowSkeleton({ columns = 6 }: { columns?: number }) {
  return (
    <tr>
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="px-4 py-3.5">
          <Skeleton className="h-3.5 w-full" />
        </td>
      ))}
    </tr>
  );
}

export function TableSkeleton({ rows = 6, columns = 7 }: { rows?: number; columns?: number }) {
  return (
    <tbody>
      {Array.from({ length: rows }).map((_, i) => (
        <TableRowSkeleton key={i} columns={columns} />
      ))}
    </tbody>
  );
}

export function CardSkeleton({ aspect = "aspect-[4/3]", className }: { aspect?: string; className?: string }) {
  return (
    <div className={cn("flex h-full flex-col", className)} aria-hidden="true">
      <Skeleton className={cn("w-full rounded-[24px]", aspect)} />
      <div className="space-y-2.5 pt-4">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}

export function ListRowSkeleton() {
  return (
    <div className="flex items-center gap-4 border-b border-ink/10 py-4" aria-hidden="true">
      <Skeleton className="h-16 w-20 rounded-[16px]" />
      <div className="flex-1 space-y-2.5">
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
  );
}
