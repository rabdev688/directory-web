import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-[6px] border border-border-default bg-bg-surface", className)} {...props} />;
}

export function SectionPanel({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <div className="border-b border-border-default bg-bg-base px-4 py-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">{title}</h3>
      </div>
      <div className="p-4">{children}</div>
    </Card>
  );
}
