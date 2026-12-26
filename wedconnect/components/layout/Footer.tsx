import Link from "next/link";
import { AtSign, Globe, Share2 } from "lucide-react";
import { OrnamentDivider } from "@/components/ui/Card";
import { CATEGORY_OPTIONS } from "@/lib/types";

export function Footer() {
  return (
    <footer className="bg-bg-base pb-10 pt-16">
      <div className="mx-auto max-w-[1400px] px-6">
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <p className="font-display text-2xl font-medium text-ink-primary">WedConnect</p>
            <p className="mt-3 max-w-[26ch] text-sm italic leading-relaxed text-ink-secondary">
              Your day, beautifully planned — a curated directory of venues, photographers, planners and artisans.
            </p>
            <div className="mt-5 flex items-center gap-3 text-ink-secondary">
              <AtSign className="h-4 w-4 transition-colors hover:text-champagne-accent" />
              <Share2 className="h-4 w-4 transition-colors hover:text-champagne-accent" />
              <Globe className="h-4 w-4 transition-colors hover:text-champagne-accent" />
            </div>
          </div>
          <div>
            <p className="eyebrow mb-4 text-champagne-accent">Categories</p>
            <ul className="space-y-2.5 text-sm text-ink-secondary">
              {CATEGORY_OPTIONS.map((c) => (
                <li key={c}>
                  <Link href={`/directory?category=${encodeURIComponent(c)}`} className="transition-colors hover:text-champagne-accent">
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-4 text-champagne-accent">For Couples</p>
            <ul className="space-y-2.5 text-sm text-ink-secondary">
              <li><Link href="/directory" className="transition-colors hover:text-champagne-accent">Find Vendors</Link></li>
              <li><Link href="/dresses" className="transition-colors hover:text-champagne-accent">Dress Catalogue</Link></li>
              <li><Link href="/destinations" className="transition-colors hover:text-champagne-accent">Destination Weddings</Link></li>
              <li><Link href="/dashboard" className="transition-colors hover:text-champagne-accent">My Dashboard</Link></li>
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-4 text-champagne-accent">For Vendors</p>
            <ul className="space-y-2.5 text-sm text-ink-secondary">
              <li><Link href="/onboarding/1" className="transition-colors hover:text-champagne-accent">List Your Business</Link></li>
              <li><Link href="/admin" className="transition-colors hover:text-champagne-accent">Review Team</Link></li>
            </ul>
          </div>
        </div>

        <div
          className="mt-16 h-[clamp(90px,16vw,240px)] overflow-hidden text-center"
          style={{ WebkitMaskImage: "linear-gradient(180deg, #000 55%, transparent)", maskImage: "linear-gradient(180deg, #000 55%, transparent)" }}
        >
          <span className="font-display font-medium leading-none tracking-tight text-ink-primary/90" style={{ fontSize: "clamp(70px, 14vw, 220px)" }}>
            WedConnect
          </span>
        </div>

        <OrnamentDivider className="my-10" />

        <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:justify-between sm:text-left">
          <p className="text-xs text-ink-secondary">© 2026 WedConnect. All rights reserved.</p>
          <p className="text-xs italic text-ink-secondary">Say yes to the details.</p>
        </div>
      </div>
    </footer>
  );
}
