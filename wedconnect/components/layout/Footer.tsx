import { OrnamentDivider } from "@/components/ui/Card";

export function Footer() {
  return (
    <footer className="bg-bg-base py-12">
      <div className="mx-auto max-w-[1400px] px-6">
        <OrnamentDivider className="mb-8" />
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="font-display text-xl font-medium">WedConnect</p>
          <p className="text-sm italic text-ink-secondary">Your day, beautifully planned.</p>
          <p className="mt-4 text-xs text-ink-secondary">© 2026 WedConnect.</p>
        </div>
      </div>
    </footer>
  );
}
