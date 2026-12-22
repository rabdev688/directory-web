import { PawPrint } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-sand-surface py-14">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="font-display flex items-center gap-2 text-base font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-coral-primary text-white">
            <PawPrint className="h-4 w-4" />
          </span>
          PetConnect
        </div>
        <p className="text-sm text-ink-secondary">Trusted care for the pets you love.</p>
        <p className="text-xs text-ink-secondary">© 2026 PetConnect.</p>
      </div>
    </footer>
  );
}
