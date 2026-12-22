import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-line-hairline">
      <div className="mx-auto max-w-[1600px] px-6 py-14 sm:px-10">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <Link href="/" className="font-display text-xl">
            DesignBase
          </Link>
          <p className="eyebrow">a studio worth meeting</p>
        </div>
        <p className="mt-8 text-xs text-ink-secondary">
          © {new Date().getFullYear()} DesignBase. A directory of independent studios.
        </p>
      </div>
    </footer>
  );
}
