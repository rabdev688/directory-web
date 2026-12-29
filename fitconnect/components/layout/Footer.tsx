import Link from "next/link";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="border-t border-border-subtle bg-bg-base">
      <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold">
            <Image src="/logo.png" alt="FitConnect" width={28} height={28} className="rounded-[7px]" />
            FitConnect
          </Link>
          <p className="font-stat text-xs uppercase tracking-wide text-text-muted">
            No excuses, just results.
          </p>
        </div>
        <p className="mt-6 text-xs text-text-muted">
          © {new Date().getFullYear()} FitConnect. A directory of independent trainers &amp; studios.
        </p>
      </div>
    </footer>
  );
}
