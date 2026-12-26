import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function ProfileNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 gradient-dawn px-6 text-center">
      <h1 className="font-display text-3xl font-medium">This vendor&apos;s profile is being finalized and isn&apos;t public yet.</h1>
      <p className="max-w-md text-sm text-ink-secondary">The page you&apos;re looking for doesn&apos;t exist, or isn&apos;t ready to share just yet.</p>
      <Link href="/directory">
        <Button>Find Vendors</Button>
      </Link>
    </div>
  );
}
