import Link from "next/link";
import { PawPrint } from "lucide-react";
import { CATEGORY_META } from "@/lib/types";

export function Footer() {
  return (
    <footer className="bg-sand-surface">
      <div className="mx-auto max-w-[1320px] px-6 py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="font-display flex items-center gap-2 text-base font-semibold">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-coral-deep text-white">
                <PawPrint className="h-4 w-4" />
              </span>
              PetConnect
            </div>
            <p className="mt-3 max-w-xs text-sm text-ink-secondary">
              Trusted care for the pets you love. Every provider is reviewed by our care team before it goes live.
            </p>
          </div>

          <div>
            <p className="mb-3 text-sm font-semibold text-ink-primary">Explore care</p>
            <ul className="space-y-2 text-sm text-ink-secondary">
              {CATEGORY_META.slice(0, 6).map((c) => (
                <li key={c.slug}>
                  <Link href={`/directory?service=${encodeURIComponent(c.name)}`} className="hover:text-ink-primary">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-3 text-sm font-semibold text-ink-primary">For providers</p>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li>
                <Link href="/register?type=provider" className="hover:text-ink-primary">
                  List your practice
                </Link>
              </li>
              <li>
                <Link href="/signin" className="hover:text-ink-primary">
                  Provider sign in
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-ink-primary">
                  Provider dashboard
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-ink-primary">
                  Pet owner FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-3 text-sm font-semibold text-ink-primary">Company</p>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li>
                <Link href="/about" className="hover:text-ink-primary">
                  About PetConnect
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-ink-primary">
                  Contact us
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-ink-primary">
                  Privacy notice
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-ink-primary">
                  Terms of use
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-coral-primary/15 pt-6 text-xs text-ink-secondary sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 PetConnect. Made with care for pets and their people.</p>
          <p>PetConnect is a directory. It does not provide veterinary diagnosis or emergency treatment advice.</p>
        </div>
      </div>
    </footer>
  );
}
