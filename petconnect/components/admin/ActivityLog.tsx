"use client";

import type { AuditLog } from "@/lib/types";
import { Pill } from "@/components/ui/Badge";
import { timeAgo } from "@/lib/utils";

export function ActivityLog({ logs }: { logs: AuditLog[] }) {
  return (
    <div>
      <div className="mb-4">
        <h2 className="font-display text-xl">Activity log</h2>
        <p className="text-xs text-ink-secondary">Status changes and staff actions across profiles, enquiries, users and content.</p>
      </div>
      {logs.length === 0 ? (
        <p className="card-soft bg-bg-surface p-6 text-center text-sm text-ink-secondary">No activity yet.</p>
      ) : (
        <ol className="space-y-3">
          {logs.map((l) => (
            <li key={l.id} className="card-soft bg-bg-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{l.action}</p>
                <span className="text-xs text-ink-secondary">{timeAgo(l.createdAt)}</span>
              </div>
              <p className="mt-1 text-xs text-ink-secondary">
                {l.targetType}: {l.targetName} · by {l.actorName} ({l.actorRole})
              </p>
              {(l.previousStatus || l.newStatus) && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {l.previousStatus && <Pill label={l.previousStatus.replace("_", " ")} tone="sand" />}
                  {l.previousStatus && l.newStatus && <span className="text-xs text-ink-secondary">→</span>}
                  {l.newStatus && <Pill label={l.newStatus.replace("_", " ")} tone="coral" />}
                </div>
              )}
              {l.note && <p className="mt-2 rounded-2xl bg-bg-base px-3 py-2 text-xs text-ink-secondary">{l.note}</p>}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
