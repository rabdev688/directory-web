import { forwardRef, InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface FieldWrapProps {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

export function FieldWrap({ label, htmlFor, error, hint, children }: FieldWrapProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-xs font-semibold text-ink-primary">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-ink-secondary">{hint}</p>}
      {error && <p className="text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ className, error, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "w-full rounded-lg border bg-bg-surface px-3.5 py-2.5 text-sm text-ink-primary outline-none transition-all",
      "border-border-subtle placeholder:text-ink-tertiary",
      "focus:border-signal-violet focus:ring-4 focus:ring-signal-violet/10",
      error && "border-danger focus:border-danger focus:ring-danger/10",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, error, ...props }, ref) => (
  <textarea
    ref={ref}
    rows={4}
    className={cn(
      "w-full rounded-lg border bg-bg-surface px-3.5 py-2.5 text-sm text-ink-primary outline-none transition-all",
      "border-border-subtle placeholder:text-ink-tertiary",
      "focus:border-signal-violet focus:ring-4 focus:ring-signal-violet/10",
      error && "border-danger focus:border-danger focus:ring-danger/10",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
