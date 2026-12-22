import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg-base px-5 text-center text-text-primary">
      <SearchX className="h-10 w-10 text-neon-lime" />
      <h1 className="font-display text-3xl font-bold">This trainer&apos;s fully booked right now — check back soon.</h1>
      <p className="max-w-md text-sm text-text-muted">
        The profile you&apos;re looking for doesn&apos;t exist, or isn&apos;t published yet.
      </p>
      <Link href="/directory">
        <Button>Browse the Directory</Button>
      </Link>
    </div>
  );
}
