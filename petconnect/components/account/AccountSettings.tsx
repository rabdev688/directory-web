"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { changePassword, signOut, updateUser } from "@/lib/storage";
import type { User } from "@/lib/types";
import { FieldWrap, Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export function AccountSettings({ user, onUpdated }: { user: User; onUpdated?: (u: User) => void }) {
  const router = useRouter();
  const { show } = useToast();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [emailUpdates, setEmailUpdates] = useState(user.communicationPrefs?.emailUpdates ?? true);
  const [providerReplies, setProviderReplies] = useState(user.communicationPrefs?.providerReplies ?? true);
  const [savingDetails, setSavingDetails] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  async function handleSaveDetails(e: React.FormEvent) {
    e.preventDefault();
    setSavingDetails(true);
    try {
      const updated = await updateUser(user.id, {
        name,
        email,
        phone,
        communicationPrefs: { emailUpdates, providerReplies },
      });
      onUpdated?.(updated);
      show("Account details saved.");
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      show(code === "email_taken" ? "That email is already used by another account." : "Couldn't save your details — check the fields and try again.", "error");
    } finally {
      setSavingDetails(false);
    }
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      show("The new passwords don't match.", "error");
      return;
    }
    setSavingPassword(true);
    try {
      await changePassword(user.id, currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      show("Password updated.");
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      show(code === "weak_password" ? "Use at least 8 characters for your new password." : "Your current password doesn't match.", "error");
    } finally {
      setSavingPassword(false);
    }
  }

  function handleSignOut() {
    signOut();
    show("You're signed out.");
    router.push("/");
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSaveDetails} className="card-soft space-y-4 bg-bg-surface p-6">
        <h2 className="font-display text-xl">Account details</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldWrap label="Name" htmlFor="acc-name">
            <Input id="acc-name" value={name} onChange={(e) => setName(e.target.value)} />
          </FieldWrap>
          <FieldWrap label="Email" htmlFor="acc-email">
            <Input id="acc-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </FieldWrap>
        </div>
        <FieldWrap label="Phone (optional)" htmlFor="acc-phone">
          <Input id="acc-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </FieldWrap>

        <fieldset className="space-y-2 rounded-[20px] bg-sand-surface p-4">
          <legend className="px-1 text-sm font-semibold">Communication preferences</legend>
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" checked={emailUpdates} onChange={(e) => setEmailUpdates(e.target.checked)} className="h-4 w-4 accent-[var(--color-coral-deep)]" />
            Email me product updates and care tips
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" checked={providerReplies} onChange={(e) => setProviderReplies(e.target.checked)} className="h-4 w-4 accent-[var(--color-coral-deep)]" />
            Email me when a provider replies to my enquiries
          </label>
        </fieldset>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={savingDetails}>
            {savingDetails ? "Saving…" : "Save details"}
          </Button>
          <Button type="button" variant="ghost" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" /> Sign out
          </Button>
        </div>
      </form>

      <form onSubmit={handlePasswordChange} className="card-soft space-y-4 bg-bg-surface p-6">
        <div>
          <h2 className="font-display text-xl">Change password</h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Demo accounts start with the password <code className="rounded bg-sand-surface px-1.5 py-0.5 text-xs">demo1234</code>. New passwords need at least 8 characters.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FieldWrap label="Current password" htmlFor="cur-pass">
            <Input id="cur-pass" type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          </FieldWrap>
          <FieldWrap label="New password" htmlFor="new-pass">
            <Input id="new-pass" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </FieldWrap>
          <FieldWrap label="Confirm new password" htmlFor="confirm-pass">
            <Input id="confirm-pass" type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
          </FieldWrap>
        </div>
        <Button type="submit" variant="secondary" disabled={savingPassword || !currentPassword || !newPassword}>
          {savingPassword ? "Updating…" : "Update password"}
        </Button>
      </form>
    </div>
  );
}
