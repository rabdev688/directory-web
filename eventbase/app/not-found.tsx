import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Wordmark } from "@/components/brand/Logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 pb-24 text-center">
      <Link href="/" aria-label="EventBase — home" className="mb-10 inline-flex">
        <Wordmark />
      </Link>
      <p className="eyebrow">Page not found</p>
      <h1 className="mt-4 max-w-2xl font-display text-[clamp(2.2rem,4.4vw,3.4rem)] leading-[0.98] tracking-[-0.035em] text-ink">
        This profile isn&apos;t public — or the page has moved.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-dim">
        Listings stay private while they are in draft, pending review or changes requested. Open the directory to find
        a published supplier instead.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/directory">
          <Button>Explore suppliers</Button>
        </Link>
        <Link href="/">
          <Button variant="secondary">Back to home</Button>
        </Link>
      </div>
    </div>
  );
}
