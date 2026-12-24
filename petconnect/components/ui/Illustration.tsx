import { cn } from "@/lib/utils";
import Image from "next/image";

/** Rounded-line paw-print illustration used in empty states and section dividers. */
export function PawIllustration({ className }: { className?: string }) {
  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="28"
        cy="35"
        r="11"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle
        cx="12"
        cy="21"
        r="5.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle
        cx="44"
        cy="21"
        r="5.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle
        cx="18"
        cy="10"
        r="4.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle
        cx="38"
        cy="10"
        r="4.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Cream mascot image used for landing, sign-in and registration accents. */
export function DogDoodle({ className }: { className?: string }) {
  return (
    <Image
      src="/cute.png"
      alt="A happy cream-colored mascot dog"
      width={800}
      height={800}
      className={className}
    />
  );
}

/** Small decorative paw divider row (signature device). */
export function PawDivider({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "paw-divider flex items-center justify-center gap-3",
        className,
      )}
      aria-hidden="true"
    >
      <span className="h-px w-10 bg-coral-primary/40 sm:w-16" />
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="15.5" r="4.5" />
        <circle cx="5.5" cy="9.5" r="2.4" />
        <circle cx="18.5" cy="9.5" r="2.4" />
        <circle cx="9" cy="4.8" r="2" />
        <circle cx="15" cy="4.8" r="2" />
      </svg>
      <span className="h-px w-10 bg-coral-primary/40 sm:w-16" />
    </div>
  );
}

/** Soft organic background blobs used behind the hero. */
export function HeroBlobs() {
  return (
    <div
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      <div className="blob-soft absolute -left-24 top-6 h-72 w-72 bg-coral-tint/80" />
      <div className="blob-soft absolute right-[-6rem] top-24 h-80 w-80 bg-sage-tint/80" />
      <div className="blob-soft absolute bottom-[-4rem] left-1/3 h-56 w-56 bg-sky-tint/70" />
    </div>
  );
}
