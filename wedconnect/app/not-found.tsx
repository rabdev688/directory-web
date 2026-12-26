import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 gradient-dawn px-6 text-center">
      <h1 className="font-display text-3xl font-medium">Page not found.</h1>
      <p className="max-w-md text-sm text-ink-secondary">The page you&apos;re looking for doesn&apos;t exist, or may have moved.</p>
      <Link href="/">
        <Button>Back to home</Button>
      </Link>
    </div>
  );
}
