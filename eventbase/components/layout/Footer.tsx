import Link from "next/link";
import { Wordmark } from "@/components/brand/Logo";
import { CATEGORY_OPTIONS } from "@/lib/types";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line/80 sm:mt-28">
      <div className="wrap pb-24 pt-14 sm:pb-12 sm:pt-16">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" aria-label="EventBase — home" className="inline-flex">
              <Wordmark />
            </Link>
            <p className="mt-5 max-w-xs text-[13.5px] leading-relaxed text-ink-dim">
              The considered directory of the people who make events happen. Compare suppliers by capability, capacity
              and quote.
            </p>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-ink-mute">
              Every published supplier is reviewed by the EventBase team before it joins the directory.
            </p>
          </div>

          <div>
            <p className="eyebrow mb-4">Explore</p>
            <ul className="space-y-2.5 text-[13.5px] text-ink-dim">
              <li>
                <Link href="/directory" className="link-underline transition-colors hover:text-ink">
                  All suppliers
                </Link>
              </li>
              <li>
                <Link href="/#occasions" className="link-underline transition-colors hover:text-ink">
                  Explore by occasion
                </Link>
              </li>
              <li>
                <Link href="/#process" className="link-underline transition-colors hover:text-ink">
                  How it works
                </Link>
              </li>
              <li>
                <Link href="/#story" className="link-underline transition-colors hover:text-ink">
                  Anatomy of an event
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-4">Disciplines</p>
            <ul className="space-y-2.5 text-[13.5px] text-ink-dim">
              {CATEGORY_OPTIONS.map((c) => (
                <li key={c}>
                  <Link
                    href={`/directory?category=${encodeURIComponent(c)}`}
                    className="link-underline transition-colors hover:text-ink"
                  >
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-4">For suppliers</p>
            <ul className="space-y-2.5 text-[13.5px] text-ink-dim">
              <li>
                <Link href="/dashboard" className="link-underline transition-colors hover:text-ink">
                  Supplier dashboard
                </Link>
              </li>
              <li>
                <Link href="/onboarding/1" className="link-underline transition-colors hover:text-ink">
                  List your business
                </Link>
              </li>
              <li>
                <Link href="/admin" className="link-underline transition-colors hover:text-ink">
                  Review team
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-line pt-6 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 EventBase</p>
          <p className="tabular">24 suppliers / 6 disciplines / 20 regions</p>
        </div>
      </div>
    </footer>
  );
}
