"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { PawPrint } from "lucide-react";
import { DEMO_PASSWORD, signIn } from "@/lib/storage";
import { Button } from "@/components/ui/Button";
import { FieldWrap, Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { DogDoodle } from "@/components/ui/Illustration";

const DEMO_ACCOUNTS = [
  { label: "Pet owner (Jamie)", email: "jamie.alcott@gmail.com" },
  { label: "Provider (Happy Tails, pending)", email: "hello@happytailsdaycare.com" },
  { label: "Provider (Second Leash, live)", email: "hello@secondpets.com" },
  { label: "Care team (staff)", email: "reviews@petconnect.app" },
];

export default function SignInPage() {
  const router = useRouter();
  const { show } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const user = await signIn(email, password);
      show(`Welcome back, ${user.name.split(" ")[0]}!`);
      if (user.role === "provider") router.push("/dashboard");
      else if (user.role === "admin") router.push("/admin");
      else router.push("/account");
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      setError(
        code === "suspended"
          ? "This account is suspended. Contact the care team for help."
          : "That email and password don't match. Try again or use a demo account below."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-10 px-6 py-14 lg:grid-cols-[1fr_0.9fr]">
      <div className="card-soft bg-bg-surface p-7 sm:p-9">
        <p className="text-sm font-semibold text-coral-ink">Welcome back</p>
        <h1 className="font-display mt-1 text-3xl sm:text-4xl">Sign in to PetConnect</h1>
        <p className="mt-2 text-sm text-ink-secondary">Pet owners can manage favourites and enquiries. Providers can build and track their listing.</p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          <FieldWrap label="Email" htmlFor="signin-email">
            <Input id="signin-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </FieldWrap>
          <FieldWrap label="Password" htmlFor="signin-password">
            <Input id="signin-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </FieldWrap>
          {error && (
            <p className="rounded-2xl bg-danger-tint px-4 py-3 text-sm font-semibold text-danger" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" className="w-full" disabled={busy || !email || !password}>
            {busy ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <div className="mt-7 rounded-[20px] bg-sand-surface p-4">
          <p className="text-sm font-semibold">Demo accounts</p>
          <p className="mt-0.5 text-xs text-ink-secondary">
            Password for every demo account: <code className="rounded bg-bg-surface px-1.5 py-0.5">{DEMO_PASSWORD}</code>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.email}
                type="button"
                onClick={() => {
                  setEmail(a.email);
                  setPassword(DEMO_PASSWORD);
                  setError("");
                }}
                className="rounded-full bg-bg-surface px-3 py-1.5 text-xs font-semibold text-ink-primary transition-colors hover:bg-coral-tint"
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-6 text-sm text-ink-secondary">
          New to PetConnect?{" "}
          <Link href="/register" className="font-semibold text-coral-ink hover:underline">
            Create an account
          </Link>
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="card-soft hidden flex-col justify-between bg-coral-tint p-8 lg:flex"
      >
        <div>
          <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-bg-surface text-coral-ink">
            <PawPrint className="h-6 w-6" />
          </span>
          <p className="font-display text-2xl leading-snug">
            One calm place for your pet&apos;s whole care team — from the vet to the dog walker.
          </p>
        </div>
        <div className="mt-8 text-coral-ink">
          <DogDoodle className="h-auto w-40" />
        </div>
      </motion.div>
    </div>
  );
}
