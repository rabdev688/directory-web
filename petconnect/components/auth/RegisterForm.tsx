"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Briefcase, Heart, PawPrint } from "lucide-react";
import { registerUser, setCurrentUserId } from "@/lib/storage";
import type { User } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { FieldWrap, Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";
import { DogDoodle } from "@/components/ui/Illustration";

export function RegisterForm({ initialType }: { initialType: "customer" | "provider" }) {
  const router = useRouter();
  const { show } = useToast();
  const [role, setRole] = useState<"customer" | "provider">(initialType);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("The passwords don't match.");
      return;
    }
    setBusy(true);
    try {
      const user: User = await registerUser({ name, email, password, role });
      setCurrentUserId(user.id);
      show(role === "provider" ? "Welcome! Let's get your practice listed." : "Welcome to PetConnect!");
      router.push(role === "provider" ? "/onboarding/1" : "/account");
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      const messages: Record<string, string> = {
        email_taken: "An account already uses that email. Try signing in instead.",
        weak_password: "Use at least 8 characters for your password.",
        invalid_email: "Check the email address and try again.",
        invalid_name: "Add your name so we know what to call you.",
      };
      setError(messages[code] ?? "Couldn't create your account — try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-10 px-6 py-14 lg:grid-cols-[1fr_0.9fr]">
      <div className="card-soft bg-bg-surface p-7 sm:p-9">
        <p className="text-sm font-semibold text-coral-ink">Join PetConnect</p>
        <h1 className="font-display mt-1 text-3xl sm:text-4xl">Create your account</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Choose how you&apos;ll use PetConnect. You can always ask our care team to help.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setRole("customer")}
            aria-pressed={role === "customer"}
            className={cn(
              "rounded-[22px] border-2 p-4 text-left transition-all",
              role === "customer" ? "border-coral-deep bg-coral-tint" : "border-sand-surface bg-bg-base hover:border-coral-primary/50"
            )}
          >
            <Heart className={cn("mb-2 h-5 w-5", role === "customer" ? "text-coral-ink" : "text-ink-secondary")} />
            <p className="font-display font-semibold">I&apos;m a pet owner</p>
            <p className="mt-0.5 text-xs text-ink-secondary">Save favourites, send enquiries and track replies.</p>
          </button>
          <button
            type="button"
            onClick={() => setRole("provider")}
            aria-pressed={role === "provider"}
            className={cn(
              "rounded-[22px] border-2 p-4 text-left transition-all",
              role === "provider" ? "border-coral-deep bg-coral-tint" : "border-sand-surface bg-bg-base hover:border-coral-primary/50"
            )}
          >
            <Briefcase className={cn("mb-2 h-5 w-5", role === "provider" ? "text-coral-ink" : "text-ink-secondary")} />
            <p className="font-display font-semibold">I&apos;m a provider</p>
            <p className="mt-0.5 text-xs text-ink-secondary">Build a profile and submit it for our care team to review.</p>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <FieldWrap label={role === "provider" ? "Practice or business name" : "Your name"} htmlFor="reg-name">
            <Input id="reg-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </FieldWrap>
          <FieldWrap label="Email" htmlFor="reg-email">
            <Input id="reg-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </FieldWrap>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FieldWrap label="Password" htmlFor="reg-password" hint="At least 8 characters.">
              <Input id="reg-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </FieldWrap>
            <FieldWrap label="Confirm password" htmlFor="reg-confirm">
              <Input id="reg-confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
            </FieldWrap>
          </div>
          {error && (
            <p className="rounded-2xl bg-danger-tint px-4 py-3 text-sm font-semibold text-danger" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" className="w-full" disabled={busy || !name || !email || !password || !confirm}>
            {busy ? "Creating account…" : role === "provider" ? "Create provider account" : "Create pet owner account"}
          </Button>
        </form>

        <p className="mt-6 text-sm text-ink-secondary">
          Already have an account?{" "}
          <Link href="/signin" className="font-semibold text-coral-ink hover:underline">
            Sign in
          </Link>
        </p>
      </div>

      <div className="card-soft hidden flex-col justify-between bg-sage-tint p-8 lg:flex">
        <div>
          <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-bg-surface text-sage-ink">
            <PawPrint className="h-6 w-6" />
          </span>
          <p className="font-display text-2xl leading-snug">
            {role === "provider"
              ? "Tell pet owners about your practice. Our care team reviews every listing before it goes live."
              : "Find reviewed care nearby, save your favourites and message providers with one friendly note."}
          </p>
        </div>
        <div className="mt-8 text-sage-ink">
          <DogDoodle className="h-auto w-40" />
        </div>
      </div>
    </div>
  );
}
