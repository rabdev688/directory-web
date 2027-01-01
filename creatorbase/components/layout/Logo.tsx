import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

/** Intrinsic size of public/logo-wordmark.png (trimmed wordmark). */
const MARK_W = 1436;
const MARK_H = 196;

export function Logo({ className, href = "/", priority }: { className?: string; href?: string; priority?: boolean }) {
  return (
    <Link
      href={href}
      className={cn("group flex items-center", className)}
      aria-label="CreatorBase home"
    >
      <Image
        src="/logo-wordmark.png"
        alt="CreatorBase"
        width={MARK_W}
        height={MARK_H}
        priority={priority}
        className="h-[26px] w-auto transition-opacity duration-200 group-hover:opacity-80"
      />
    </Link>
  );
}
