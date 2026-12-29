"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, Briefcase, Home } from "lucide-react";
import { signUp } from "@/lib/auth";
import { FieldWrap, Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const schema = z
  .object({
    name: z.string().min(2, "Enter your name."),
    email: z.string().email("Enter a valid email address."),
    password: z.string().min(8, "Use at least 8 characters."),
    confirm: z.string(),
    accountType: z.enum(["customer", "studio"]),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "The two passwords do not match." });

type FormValues = z.infer<typeof schema>;

function SignUpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsStudio = searchParams.get("role") === "studio";
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirm: "",
      accountType: wantsStudio ? "studio" : "customer",
    },
  });

  const accountType = watch("accountType");

  async function onSubmit(values: FormValues) {
    setFormError(null);
    try {
      const user = await signUp({
        name: values.name,
        email: values.email,
        password: values.password,
        accountType: values.accountType,
      });
      router.replace(user.role === "provider" ? "/onboarding/1" : "/directory");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not create your account. Try again.");
    }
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
              Create an account
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.4rem,5.4vw,4.2rem)] leading-[0.94] tracking-[-0.05em]">
              Join DesignBase.
            </h1>
            <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-ink-soft">
              Choose a client account to send briefs, or a studio account to list your work in the directory.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 space-y-5">
              <fieldset>
                <legend className="mb-2 block text-[13px] font-medium text-ink">I am joining as</legend>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <label
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-card p-4 ring-1 transition-[background-color,box-shadow] duration-300",
                      accountType === "customer"
                        ? "bg-white/80 ring-accent/45 shadow-glass-soft"
                        : "bg-white/40 ring-transparent hover:bg-white/60"
                    )}
                  >
                    <input type="radio" value="customer" {...register("accountType")} className="sr-only" />
                    <span
                      className={cn(
                        "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                        accountType === "customer" ? "bg-accent text-white" : "bg-white/70 text-ink-soft"
                      )}
                    >
                      <Home className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">Client</span>
                      <span className="mt-1 block text-xs leading-relaxed text-ink-soft">
                        Browse studios and send project briefs. Free.
                      </span>
                    </span>
                  </label>

                  <label
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-card p-4 ring-1 transition-[background-color,box-shadow] duration-300",
                      accountType === "studio"
                        ? "bg-white/80 ring-accent/45 shadow-glass-soft"
                        : "bg-white/40 ring-transparent hover:bg-white/60"
                    )}
                  >
                    <input type="radio" value="studio" {...register("accountType")} className="sr-only" />
                    <span
                      className={cn(
                        "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                        accountType === "studio" ? "bg-accent text-white" : "bg-white/70 text-ink-soft"
                      )}
                    >
                      <Briefcase className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">Studio</span>
                      <span className="mt-1 block text-xs leading-relaxed text-ink-soft">
                        Build a portfolio page and receive enquiries.
                      </span>
                    </span>
                  </label>
                </div>
              </fieldset>

              <FieldWrap label={accountType === "studio" ? "Studio or your name" : "Your name"} htmlFor="signup-name" error={errors.name?.message}>
                <Input id="signup-name" autoComplete="name" placeholder="First and last name" {...register("name")} error={errors.name?.message} />
              </FieldWrap>

              <FieldWrap label="Email" htmlFor="signup-email" error={errors.email?.message}>
                <Input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  {...register("email")}
                  error={errors.email?.message}
                />
              </FieldWrap>

              <div className="grid gap-5 sm:grid-cols-2">
                <FieldWrap label="Password" htmlFor="signup-password" error={errors.password?.message}>
                  <Input
                    id="signup-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    {...register("password")}
                    error={errors.password?.message}
                  />
                </FieldWrap>
                <FieldWrap label="Confirm password" htmlFor="signup-confirm" error={errors.confirm?.message}>
                  <Input
                    id="signup-confirm"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Repeat your password"
                    {...register("confirm")}
                    error={errors.confirm?.message}
                  />
                </FieldWrap>
              </div>

              {formError && (
                <p role="alert" className="rounded-field bg-danger/8 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <Button type="submit" variant="accent" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? "Creating account…" : accountType === "studio" ? "Create studio account" : "Create account"}
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Button>
                <p className="text-sm text-ink-soft">
                  Already have an account?{" "}
                  <Link href="/signin" className="font-medium text-accent underline-offset-4 hover:underline">
                    Sign in
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>

        <div className="glass-soft rounded-panel p-6 sm:p-8">
          <h2 className="font-display text-xl leading-none">What happens next</h2>
          <ol className="mt-6 space-y-3">
            {[
              {
                title: accountType === "studio" ? "Create your portfolio" : "Find studios",
                text:
                  accountType === "studio"
                    ? "After sign-up you go straight to the five-step portfolio builder."
                    : "After sign-up you land in the directory and can save studios you like.",
              },
              {
                title: accountType === "studio" ? "Send it for review" : "Send a brief",
                text:
                  accountType === "studio"
                    ? "A reviewer reads every page before it joins the directory."
                    : "Open any studio page and send your project brief in one short form.",
              },
              {
                title: accountType === "studio" ? "Read your enquiries" : "Hear back",
                text:
                  accountType === "studio"
                    ? "New briefs land in your studio dashboard with reply-time notes."
                    : "Studios reply to the email on your account, usually within their listed time.",
              },
            ].map((step, i) => (
              <li key={step.title} className="flex gap-4 rounded-card bg-white/45 p-4">
                <span className="tabular flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white">
                  {i + 1}
                </span>
                <span>
                  <span className="block text-sm font-semibold">{step.title}</span>
                  <span className="mt-1 block text-[13px] leading-relaxed text-ink-soft">{step.text}</span>
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-6 flex items-center justify-between gap-4 rounded-card bg-white/40 p-4">
            <p className="text-sm text-ink-soft">Just looking around?</p>
            <button
              type="button"
              onClick={() => setValue("accountType", "customer")}
              className="cursor-pointer rounded-full px-3 py-2 text-sm font-medium text-accent transition-colors hover:bg-white/70"
            >
              Switch to client
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="wrap py-16">
          <div className="glass h-96 w-full animate-pulse rounded-panel" />
        </div>
      }
    >
      <SignUpContent />
    </Suspense>
  );
}
