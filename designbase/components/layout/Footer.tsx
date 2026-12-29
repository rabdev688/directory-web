import Link from "next/link";
import { DISCIPLINE_OPTIONS } from "@/lib/types";

const exploreLinks = [
  { href: "/directory", label: "Directory" },
  { href: "/#disciplines", label: "Disciplines" },
  { href: "/#studios", label: "For studios" },
  { href: "/dashboard", label: "Provider dashboard" },
];

export function Footer() {
  return (
    <footer className="on-dark px-3 pb-3 pt-8 sm:px-5 sm:pb-5">
      <div className="mx-auto max-w-[1500px] overflow-hidden rounded-panel bg-ink text-white shadow-glass-dark">
        <div className="px-6 pt-10 sm:px-10 sm:pt-14">
          <div className="flex flex-col gap-10 pb-10 md:flex-row md:items-start md:justify-between">
            <div className="max-w-sm">
              <p className="flex items-center gap-2.5 text-[15px] font-semibold tracking-[-0.02em]">
                <span
                  aria-hidden="true"
                  className="relative flex h-7 w-7 items-center justify-center rounded-[9px] bg-accent"
                >
                  <span className="absolute left-[6px] top-[6px] h-3 w-1.5 rounded-[2px] bg-white/55" />
                  <span className="absolute bottom-[5px] right-[5px] h-3.5 w-2 rounded-[2px] bg-white" />
                </span>
                DesignBase
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-white/60">
                A directory of independent design studios. Look at the work, then talk to the people who made it.
              </p>
            </div>

            <div className="flex flex-col gap-8 sm:flex-row sm:gap-16">
              <ul className="space-y-3 text-sm">
                {DISCIPLINE_OPTIONS.map((d) => (
                  <li key={d}>
                    <Link
                      href={`/directory?discipline=${encodeURIComponent(d)}`}
                      className="text-white/65 transition-colors duration-300 hover:text-white"
                    >
                      {d}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="space-y-3 text-sm">
                {exploreLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-white/65 transition-colors duration-300 hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-5 text-xs text-white/45">
            <span>Type: Switzer — photography via Unsplash</span>
            <span className="tabular">© {new Date().getFullYear()} DesignBase</span>
          </div>

          <p
            aria-hidden="true"
            className="select-none whitespace-nowrap pb-2 text-center font-display text-[clamp(2.8rem,13.6vw,13.5rem)] font-bold leading-[0.82] tracking-[-0.06em] text-white"
          >
            DesignBase<span className="text-accent-lift">.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
