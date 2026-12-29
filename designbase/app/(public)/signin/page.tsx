"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight } from "lucide-react";
import { homeForRole, roleLabel, signIn, signOut } from "@/lib/auth";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { FieldWrap, Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const schema = z.object({
  email: z.string().email("Enter your email address."),
  password: z.string().min(1, "Enter your password."),
});
type FormValues = z.infer<typeof schema>;

function safeNext(raw: string | null) {
  if (!raw) return null;
  return raw.startsWith("/") && !raw.startsWith("//") ? raw : null;
}

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const { user, loading } = useCurrentUser();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });

  function go(userRole: Parameters<typeof homeForRole>[0]) {
    router.replace(next ?? homeForRole(userRole));
  }

  async function onSubmit(values: FormValues) {
    setFormError(null);
    try {
      const signedIn = await signIn(values.email, values.password);
      go(signedIn.role);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not sign in. Try again.");
    }
  }

  if (!loading && user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 sm:px-8 sm:py-28">
        <div className="glass-strong flex flex-col items-center gap-4 rounded-panel px-6 py-12 text-center sm:px-10">
          <h1 className="font-display text-3xl">You&rsquo;re signed in.</h1>
          <p className="text-sm text-ink-soft">
            Signed in as {user.name} ({roleLabel(user.role)}).
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <Link href={homeForRole(user.role)}>
              <Button variant="accent">Go to your page</Button>
            </Link>
            <Button
              variant="glass"
              onClick={() => {
                signOut();
              }}
            >
              Sign out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap pb-16 pt-8 sm:pb-24 sm:pt-12">
      <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="glass-strong relative overflow-hidden rounded-panel p-6 sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-accent/25 blur-3xl"
          />
          <div className="relative">
            <p className="glass-chip meta inline-flex items-center gap-2 px-3.5 py-1.5 text-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Sign in
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.4rem,5.4vw,4.2rem)] leading-[0.94] tracking-[-0.05em]">
              Welcome back.
            </h1>
            <p className="mt-3 max-w-[42ch] text-[15px] leading-relaxed text-ink-soft">
              Sign in to open your studio dashboard, the review queue, or your saved briefs.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
              <FieldWrap label="Email" htmlFor="signin-email" error={errors.email?.message}>
                <Input
                  id="signin-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  {...register("email")}
                  error={errors.email?.message}
                />
              </FieldWrap>
              <FieldWrap label="Password" htmlFor="signin-password" error={errors.password?.message}>
                <Input
                  id="signin-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Your password"
                  {...register("password")}
                  error={errors.password?.message}
                />
              </FieldWrap>

              {formError && (
                <p role="alert" className="rounded-field bg-danger/8 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <Button type="submit" variant="accent" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? "Signing in…" : "Sign in"}
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Button>
                <p className="text-sm text-ink-soft">
                  New here?{" "}
                  <Link href="/signup" className="font-medium text-accent underline-offset-4 hover:underline">
                    Create an account
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>

        <div className="glass-soft rounded-panel p-6 sm:p-8">
          <h2 className="font-display text-xl leading-none">Need an account?</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            Create a free client account to send briefs, or a studio account to list your work in the directory.
          </p>
          <div className="mt-6">
            <Link href="/signup" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition-[transform,background-color] duration-300 ease-out-soft hover:-translate-y-0.5 hover:bg-accent">
              Create an account
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="wrap py-16">
          <div className="glass h-96 w-full animate-pulse rounded-panel" />
        </div>
      }
    >
      <SignInContent />
    </Suspense>
  );
}
