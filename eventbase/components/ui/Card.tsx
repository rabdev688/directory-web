import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("panel", className)} {...props} />;
}

export function SectionPanel({
  index,
  title,
  action,
  children,
  className,
}: {
  index?: string;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("panel min-w-0 p-5 sm:p-7", className)}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-ink/10 pb-4">
        <div className="flex items-baseline gap-3">
          {index && (
            <span className="tabular shrink-0 font-mono text-[10px] font-medium tracking-[0.12em] text-bronze">
              {index}
            </span>
          )}
          <h2 className="font-display text-[clamp(1.5rem,2vw,1.85rem)] leading-[1.02] tracking-[-0.025em] text-ink">
            {title}
          </h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
