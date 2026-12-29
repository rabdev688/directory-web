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
    <div className="flex flex-col gap-2">
      {label && (
        <label htmlFor={htmlFor} className="meta text-ink">
          {label}
        </label>
      )}
      {children}
      {hint && !error && (
        <p id={htmlFor ? `${htmlFor}-hint` : undefined} className="text-xs leading-relaxed text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={htmlFor ? `${htmlFor}-error` : undefined} role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

const fieldBase =
  "w-full rounded-field glass-inset px-4 text-[15px] text-ink placeholder:text-ink-soft/60 outline-none transition-[box-shadow,background-color] duration-300 focus:bg-white/75 focus:shadow-[0_0_0_3px_rgba(37,55,216,0.22)]";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { error?: string }>(
  function Input({ className, error, id, ...props }, ref) {
    return (
      <input
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error && id ? `${id}-error` : undefined}
        className={cn(
          fieldBase,
          "h-12",
          error && "shadow-[0_0_0_2px_rgba(192,52,43,0.55)] focus:shadow-[0_0_0_3px_rgba(192,52,43,0.35)]",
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
>(function Textarea({ className, error, id, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      id={id}
      aria-invalid={error ? true : undefined}
      aria-describedby={error && id ? `${id}-error` : undefined}
      className={cn(
        fieldBase,
        "min-h-36 resize-y py-3 leading-relaxed",
        error && "shadow-[0_0_0_2px_rgba(192,52,43,0.55)] focus:shadow-[0_0_0_3px_rgba(192,52,43,0.35)]",
        className
      )}
      {...props}
    />
  );
});
