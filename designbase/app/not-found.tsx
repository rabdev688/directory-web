import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg-base px-6 text-center text-ink-primary">
      <h1 className="font-display text-3xl">This portfolio hasn&apos;t been published yet.</h1>
      <p className="max-w-md text-sm text-ink-secondary">
        The page you&apos;re looking for doesn&apos;t exist, or isn&apos;t public yet.
      </p>
      <Link href="/directory">
        <Button>Browse the Work</Button>
      </Link>
    </div>
  );
}
