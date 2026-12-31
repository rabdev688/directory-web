import { forwardRef, InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type FieldTone = "dark" | "paper";

interface FieldWrapProps {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  tone?: FieldTone;
  children: React.ReactNode;
  className?: string;
}

export function FieldWrap({ label, htmlFor, error, hint, tone = "dark", children, className }: FieldWrapProps) {
  void tone;
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="block font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-ink-mute"
      >
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs leading-relaxed text-ink-mute">{hint}</p>}
      {error && <p className="text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}

const fieldClass =
  "w-full rounded-[12px] border border-ink/14 bg-surface px-3.5 py-2.5 text-[13px] text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] outline-none transition-[border-color,background-color,box-shadow] duration-200 placeholder:text-ink-mute hover:border-ink/25 focus:border-ink/40 focus:bg-white focus:shadow-[0_0_0_3px_rgba(169,119,63,0.18)] [color-scheme:light]";

/** Kept for components that still pass `tone="paper"`; now shares the warm light field. */
export const paperFieldClass = fieldClass;

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  tone?: FieldTone;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ className, error, tone = "dark", ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      fieldClass,
      tone === "paper" && paperFieldClass,
      error ? "border-danger/70" : "",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
  tone?: FieldTone;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, tone = "dark", ...props }, ref) => (
    <textarea
      ref={ref}
      rows={4}
      className={cn(
        fieldClass,
        "resize-y leading-relaxed",
        tone === "paper" && paperFieldClass,
        error ? "border-danger/70" : "",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";
