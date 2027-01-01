import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/Reveal";

interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  align?: "left" | "center";
  className?: string;
  action?: React.ReactNode;
  delay?: number;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
  action,
  delay = 0,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <Reveal
      delay={delay}
      className={cn(
        "mb-10 flex flex-col gap-4 sm:mb-14",
        centered ? "items-center text-center" : "items-start sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className={cn("max-w-2xl", centered && "mx-auto")}>
        {eyebrow && (
          <p className={cn("eyebrow mb-3 flex items-center gap-2 text-ink-secondary", centered && "justify-center")}>
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-tight">
          {title}
        </h2>
        {description && <p className="mt-4 text-[16px] leading-relaxed text-ink-secondary">{description}</p>}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </Reveal>
  );
}
