"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/storage";
import type { AppNotification } from "@/lib/types";
import { ListRowSkeleton } from "@/components/ui/Skeleton";
import { InboxEmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { cn, timeAgo } from "@/lib/utils";

interface NotificationListProps {
  audience: AppNotification["audience"];
  userId?: string;
  title?: string;
}

export function NotificationList({ audience, userId, title = "Notifications" }: NotificationListProps) {
  const [items, setItems] = useState<AppNotification[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (audience !== "admin" && !userId) return;
    let active = true;
    getNotifications({ audience, userId })
      .then((n) => {
        if (!active) return;
        setItems(n);
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [audience, userId, reloadKey]);

  async function handleRead(n: AppNotification) {
    if (n.read) return;
    await markNotificationRead(n.id).catch(() => undefined);
    setItems((prev) => prev?.map((x) => (x.id === n.id ? { ...x, read: true } : x)) ?? prev);
  }

  async function handleReadAll() {
    await markAllNotificationsRead({ audience, userId }).catch(() => undefined);
    setItems((prev) => prev?.map((x) => ({ ...x, read: true })) ?? prev);
  }

  const unread = items?.filter((n) => !n.read).length ?? 0;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl">
          {title} {items && unread > 0 && <span className="ml-1 text-sm font-semibold text-coral-ink">{unread} new</span>}
        </h2>
        {items && unread > 0 && (
          <Button variant="ghost" size="sm" onClick={handleReadAll}>
            <CheckCheck className="h-4 w-4" /> Mark all read
          </Button>
        )}
      </div>

      {error && <ErrorState onRetry={() => setReloadKey((k) => k + 1)} />}
      {!error && items === null && (
        <div>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </div>
      )}
      {!error && items !== null && items.length === 0 && (
        <InboxEmptyState title="No updates yet." description="Profile reviews, enquiries and account news will show up here." />
      )}
      {!error && items !== null && items.length > 0 && (
        <ul className="space-y-3">
          {items.map((n) => (
            <li key={n.id}>
              <button
                onClick={() => handleRead(n)}
                className={cn(
                  "card-soft flex w-full items-start gap-3 bg-bg-surface p-4 text-left",
                  !n.read && "bg-coral-tint/40"
                )}
              >
                <span className="relative mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-sand-surface text-coral-ink">
                  <Bell className="h-4 w-4" />
                  {!n.read && <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-coral-deep" aria-label="Unread" />}
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">{n.title}</span>
                  <span className="mt-0.5 block text-sm text-ink-secondary">{n.body}</span>
                  <span className="mt-1 block text-xs text-ink-secondary">{timeAgo(n.createdAt)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
