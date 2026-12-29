import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[72svh] flex-col justify-center py-16">
      <div className="glass-strong mx-auto w-full max-w-2xl rounded-panel p-8 sm:p-12">
        <p className="meta">404</p>
        <p className="mt-4 font-display text-[clamp(2.6rem,8vw,5.5rem)] leading-[0.92] tracking-[-0.05em]">
          Nothing here yet.
        </p>
        <p className="mt-4 max-w-[42ch] text-[15px] leading-relaxed text-ink-soft">
          This page doesn&apos;t exist, or the studio hasn&apos;t been published yet.
        </p>
        <Link
          href="/directory"
          className="group mt-8 inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white transition-transform duration-300 ease-out-soft hover:-translate-y-0.5"
        >
          Browse studios
          <ArrowUpRight
            strokeWidth={1.75}
            className="h-4 w-4 transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </div>
  );
}
