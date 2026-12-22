export function Footer() {
  return (
    <footer className="border-t border-border-subtle bg-bg-surface py-10">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="font-display flex items-center gap-2 text-sm font-bold">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-bg-dark-panel text-signal-violet text-xs">
            C
          </span>
          CreatorBase
        </div>
        <p className="eyebrow">Vet creators by the numbers</p>
        <p className="text-xs text-ink-secondary">© 2026 CreatorBase.</p>
      </div>
    </footer>
  );
}
