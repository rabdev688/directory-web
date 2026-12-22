import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg-base px-6 text-center">
      <h1 className="font-display text-2xl font-bold">This creator&apos;s profile isn&apos;t public yet.</h1>
      <p className="max-w-md text-sm text-ink-secondary">
        The page you&apos;re looking for doesn&apos;t exist, or is still under review.
      </p>
      <Link href="/directory">
        <Button>Browse Creators</Button>
      </Link>
    </div>
  );
}
