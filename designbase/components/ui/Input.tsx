import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface FieldWrapProps {
  label?: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  htmlFor?: string;
}

export function FieldWrap({ label, error, hint, children, htmlFor }: FieldWrapProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={htmlFor} className="eyebrow">
          {label}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-ink-secondary">{hint}</p>}
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { error?: string }>(
  function Input({ className, error, ...props }, ref) {
    return (
      <input
        ref={ref}
        className={cn(
          "w-full border-0 border-b bg-transparent px-0.5 py-2 text-sm text-ink-primary placeholder:text-ink-secondary/60 outline-none transition-colors focus:border-accent-clay",
          error ? "border-danger" : "border-line-hairline",
          className
        )}
        {...props}
      />
    );
  }
);

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: string }
>(function Textarea({ className, error, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        "w-full border bg-transparent px-3 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 outline-none transition-colors focus:border-accent-clay min-h-28",
        error ? "border-danger" : "border-line-hairline",
        className
      )}
      {...props}
    />
  );
});
