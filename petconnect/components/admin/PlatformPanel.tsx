"use client";

import { useEffect, useState } from "react";
import { Mail, Pencil } from "lucide-react";
import {
  getContactMessages,
  getInactiveCategories,
  getTemplates,
  setCategoryActive,
  updateTemplate,
} from "@/lib/storage";
import { CATEGORY_META, SERVICE_TYPE_OPTIONS, type EmailTemplate, type PlatformMessage, type ServiceType } from "@/lib/types";
import { Pill } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { ErrorState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { timeAgo } from "@/lib/utils";

export function PlatformPanel() {
  const { show } = useToast();
  const [inactive, setInactive] = useState<ServiceType[] | null>(null);
  const [templates, setTemplates] = useState<EmailTemplate[] | null>(null);
  const [messages, setMessages] = useState<PlatformMessage[]>([]);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [editing, setEditing] = useState<EmailTemplate | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    Promise.all([getInactiveCategories(), getTemplates(), getContactMessages()])
      .then(([cat, tpl, msg]) => {
        setInactive(cat);
        setTemplates(tpl);
        setMessages(msg);
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  async function toggleCategory(name: ServiceType, active: boolean) {
    try {
      await setCategoryActive(name, active);
      setInactive((prev) => {
        const list = prev ?? [];
        return active ? list.filter((c) => c !== name) : [...list, name];
      });
      show(active ? `${name} is visible in the directory.` : `${name} is hidden from new searches.`);
    } catch {
      show("Couldn't update the category — try again.", "error");
    }
  }

  function openTemplate(t: EmailTemplate) {
    setEditing(t);
    setSubject(t.subject);
    setBody(t.body);
    setEnabled(t.enabled);
  }

  async function saveTemplate() {
    if (!editing) return;
    try {
      await updateTemplate(editing.id, { subject: subject.trim(), body, enabled });
      show("Email template saved.");
      setEditing(null);
      setReloadKey((k) => k + 1);
    } catch {
      show("Couldn't save the template — try again.", "error");
    }
  }

  if (error) return <ErrorState onRetry={() => setReloadKey((k) => k + 1)} />;

  if (inactive === null || templates === null) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="card-soft bg-bg-surface p-6">
        <h2 className="font-display text-xl">Categories</h2>
        <p className="mt-1 text-xs text-ink-secondary">
          Turn a category off to hide it from the landing page and filter panel. Existing profiles stay untouched.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SERVICE_TYPE_OPTIONS.map((name) => {
            const isActive = !inactive.includes(name);
            const meta = CATEGORY_META.find((c) => c.name === name);
            return (
              <div key={name} className="flex items-center justify-between gap-3 rounded-2xl bg-bg-base px-4 py-3">
                <div>
                  <p className="text-sm font-semibold">{name}</p>
                  <p className="text-xs text-ink-secondary">{meta?.blurb}</p>
                </div>
                <Button size="sm" variant={isActive ? "secondary" : "primary"} onClick={() => toggleCategory(name, !isActive)}>
                  {isActive ? "Active" : "Hidden"}
                </Button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card-soft bg-bg-surface p-6">
        <h2 className="font-display text-xl">Email templates</h2>
        <p className="mt-1 text-xs text-ink-secondary">
          Notifications use these templates. Duplicate status updates are suppressed automatically.
        </p>
        <div className="mt-4 space-y-3">
          {templates.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-bg-base px-4 py-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold">{t.name}</p>
                  <Pill label={t.enabled ? "Enabled" : "Disabled"} tone={t.enabled ? "success" : "sand"} />
                </div>
                <p className="mt-0.5 text-xs text-ink-secondary">{t.subject}</p>
              </div>
              <Button size="sm" variant="secondary" onClick={() => openTemplate(t)}>
                <Pencil className="h-4 w-4" /> Edit
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section className="card-soft bg-bg-surface p-6">
        <h2 className="font-display text-xl">Contact form messages</h2>
        {messages.length === 0 ? (
          <p className="mt-2 flex items-center gap-2 text-sm text-ink-secondary">
            <Mail className="h-4 w-4" /> No messages from the contact page yet.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {messages.map((m) => (
              <li key={m.id} className="rounded-2xl bg-bg-base p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">
                    {m.topic} · {m.name}
                  </p>
                  <span className="text-xs text-ink-secondary">{timeAgo(m.createdAt)}</span>
                </div>
                <p className="text-xs text-ink-secondary">{m.email}</p>
                <p className="mt-2 text-ink-secondary">{m.message}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.name ?? ""}>
        <div className="space-y-4">
          <FieldWrap label="Subject" htmlFor="tpl-subject">
            <Input id="tpl-subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
          </FieldWrap>
          <FieldWrap label="Body" htmlFor="tpl-body" hint="Use placeholders like {{provider}}, {{customer}}, {{pet}}.">
            <Textarea id="tpl-body" rows={7} value={body} onChange={(e) => setBody(e.target.value)} />
          </FieldWrap>
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="h-4 w-4 accent-[var(--color-coral-deep)]" />
            Template enabled
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={saveTemplate} disabled={!subject.trim() || !body.trim()}>
              Save template
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
