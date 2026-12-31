"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, ArrowLeft, ArrowUpRight, Check, ChevronDown, Eye, EyeOff, Loader2 } from "lucide-react";
import type { ZodError } from "zod";
import { Wordmark } from "@/components/brand/Logo";
import { FieldWrap, Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { DEMO_ACCOUNTS, DEMO_PASSWORD, type DemoAccount } from "@/lib/demo-accounts";
import { signInSchema, signUpSchema } from "@/lib/schemas";
import { signIn, signUp } from "@/lib/storage";
import type { Role, User } from "@/lib/types";
import { cn } from "@/lib/utils";

type Mode = "login" | "signup";
type SignupRole = "customer" | "provider";

interface AuthScreenProps {
  mode: Mode;
  nextPath?: string;
  initialRole?: SignupRole;
}

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

const ROLE_CHOICES: { value: SignupRole; label: string; note: string }[] = [
  { value: "customer", label: "Planner", note: "Save suppliers and send briefs" },
  { value: "provider", label: "Supplier", note: "List your business for review" },
];

const FIELD_CLASS = "h-11 rounded-[13px] bg-surface/80 px-3.5 text-[14px]";

function cleanNext(nextPath?: string) {
  if (!nextPath) return undefined;
  if (!nextPath.startsWith("/") || nextPath.startsWith("//")) return undefined;
  if (nextPath.startsWith("/login") || nextPath.startsWith("/signup")) return undefined;
  return nextPath;
}

function workspaceFor(role: Role) {
  if (role === "provider") return "/dashboard";
  if (role === "admin") return "/admin";
  return "/";
}

function destinationFor(user: User, nextPath: string | undefined, freshSignup = false) {
  if (freshSignup) {
    if (user.role === "provider") {
      const canUseNext =
        nextPath && (nextPath.startsWith("/dashboard") || nextPath.startsWith("/onboarding"));
      return canUseNext ? nextPath : "/onboarding/1";
    }
    return nextPath && !nextPath.startsWith("/admin") && !nextPath.startsWith("/dashboard") && !nextPath.startsWith("/onboarding")
      ? nextPath
      : "/";
  }
  if (nextPath) {
    const restricted =
      (nextPath.startsWith("/admin") && user.role !== "admin") ||
      ((nextPath.startsWith("/dashboard") || nextPath.startsWith("/onboarding")) && user.role !== "provider");
    if (!restricted) return nextPath;
  }
  return workspaceFor(user.role);
}

function fieldErrors(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

function errorMessage(error: unknown) {
  if (error instanceof Error && !("issues" in error)) return error.message;
  return "Something went wrong. Please try again.";
}

export function AuthScreen({ mode, nextPath, initialRole = "customer" }: AuthScreenProps) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { show } = useToast();
  const safeNext = cleanNext(nextPath);

  const [role, setRole] = useState<SignupRole>(initialRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const demoRef = useRef<HTMLDivElement>(null);
  const demoButtonRef = useRef<HTMLButtonElement>(null);

  const isLogin = mode === "login";
  const activeRoleNote = ROLE_CHOICES.find((choice) => choice.value === role)?.note;

  useEffect(() => {
    if (!demoOpen) return;
    function onPointerDown(event: PointerEvent) {
      if (demoRef.current && !demoRef.current.contains(event.target as Node)) {
        setDemoOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDemoOpen(false);
        demoButtonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [demoOpen]);
  const nextQuery = safeNext ? `next=${encodeURIComponent(safeNext)}` : "";

  const signupParams = new URLSearchParams();
  if (isLogin) {
    const suggested: SignupRole =
      safeNext && (safeNext.startsWith("/dashboard") || safeNext.startsWith("/onboarding")) ? "provider" : "customer";
    if (suggested === "provider") signupParams.set("role", "supplier");
  }
  if (nextQuery) signupParams.set("next", safeNext as string);

  const signupHref = `/signup${signupParams.size ? `?${signupParams.toString()}` : ""}`;
  const loginHref = `/login${nextQuery ? `?${nextQuery}` : ""}`;

  function clearField(key: string) {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function fillDemo(account: DemoAccount) {
    setEmail(account.email);
    setPassword(DEMO_PASSWORD);
    setErrors({});
    setFormError("");
    setDemoOpen(false);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setFormError("");

    if (isLogin) {
      const parsed = signInSchema.safeParse({ email, password });
      if (!parsed.success) {
        setErrors(fieldErrors(parsed.error));
        return;
      }
      setErrors({});
      setPending(true);
      try {
        const user = await signIn(parsed.data.email, parsed.data.password);
        show(`Welcome back, ${user.name.split(" ")[0]}.`);
        router.push(destinationFor(user, safeNext));
      } catch (error) {
        setPending(false);
        setFormError(errorMessage(error));
      }
      return;
    }

    const parsed = signUpSchema.safeParse({ name, email, password, role });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setPending(true);
    try {
      const user = await signUp(parsed.data);
      show(`Welcome to EventBase, ${user.name.split(" ")[0]}.`);
      router.push(destinationFor(user, safeNext, true));
    } catch (error) {
      setPending(false);
      setFormError(errorMessage(error));
    }
  }

  return (
    <main className="h-[100svh] overflow-hidden px-2 py-2 sm:px-4 sm:py-4">
      <div className="grid h-full min-h-0 overflow-hidden rounded-[26px] border border-line/70 bg-surface shadow-[0_44px_96px_-58px_rgba(44,32,18,0.6)] sm:rounded-[34px] lg:grid-cols-[1.04fr_0.96fr]">
        {/* Cream form panel */}
        <section className="hero-panel relative flex min-h-0 min-w-0 flex-col overflow-y-auto px-5 py-4 sm:px-9 sm:py-6 lg:px-12 lg:py-5 xl:px-14 xl:py-6">
          <div className="flex shrink-0 items-center justify-between gap-4">
            <Link href="/" aria-label="EventBase — home" className="inline-flex w-fit">
              <Wordmark />
            </Link>
            <Link
              href="/"
              className="group inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-medium text-ink-dim transition-colors hover:text-ink"
            >
              <ArrowLeft
                className="h-3.5 w-3.5 transition-transform duration-300 ease-stage group-hover:-translate-x-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Back to home
            </Link>
          </div>

          <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-1 sm:py-3 lg:py-2">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
            >
              <p className="eyebrow">{isLogin ? "Member access" : "Create an account"}</p>
              <h1 className="mt-2.5 font-display text-[clamp(2.2rem,min(4.4vw,6.4vh),3.25rem)] font-medium leading-[0.95] tracking-[-0.02em] text-ink">
                {isLogin ? (
                  <>
                    Welcome <span className="italic">back.</span>
                  </>
                ) : (
                  <>
                    Join <span className="italic">EventBase.</span>
                  </>
                )}
              </h1>
              <p className="mt-2 max-w-[46ch] text-[12.5px] leading-[1.5] text-ink-dim sm:text-[13px] sm:leading-[1.55]">
                {isLogin
                  ? "Your shortlist, supplier workspace or review queue."
                  : "Save the suppliers you love, or list your business."}
              </p>
            </motion.div>

            <motion.form
              onSubmit={handleSubmit}
              noValidate
              className="mt-4 grid gap-2.5 sm:mt-5 sm:gap-3 [@media(min-width:1024px)_and_(max-height:700px)]:grid-cols-2"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EASE }}
            >
              {!isLogin && (
                <div className="space-y-1.5 [@media(min-width:1024px)_and_(max-height:700px)]:col-span-2">
                  <div className="flex items-baseline justify-between gap-3">
                    <span
                      id="auth-role-label"
                      className="font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-ink-mute"
                    >
                      Account type
                    </span>
                    <span className="truncate text-[10.5px] leading-none text-ink-mute" aria-hidden="true">
                      {activeRoleNote}
                    </span>
                  </div>
                  <div
                    role="radiogroup"
                    aria-labelledby="auth-role-label"
                    className="grid grid-cols-2 gap-1 rounded-[14px] border border-ink/10 bg-surface-2/60 p-1"
                  >
                    {ROLE_CHOICES.map((choice) => {
                      const active = role === choice.value;
                      return (
                        <button
                          key={choice.value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          title={choice.note}
                          onClick={() => {
                            setRole(choice.value);
                            clearField("role");
                          }}
                          className={cn(
                            "flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-3 text-[12.5px] font-semibold transition-[background-color,box-shadow,color] duration-200",
                            active
                              ? "bg-surface text-ink shadow-[0_8px_18px_-14px_rgba(46,35,22,0.6),inset_0_1px_0_rgba(255,255,255,0.7)]"
                              : "text-ink-dim hover:text-ink"
                          )}
                        >
                          {choice.label}
                          {active && <Check className="h-3.5 w-3.5 text-bronze" strokeWidth={2} aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                  {errors.role && <p className="text-xs font-medium text-danger">{errors.role}</p>}
                </div>
              )}

              {!isLogin && (
                <FieldWrap label={role === "provider" ? "Business name" : "Full name"} htmlFor="auth-name" error={errors.name}>
                  <Input
                    id="auth-name"
                    name="name"
                    type="text"
                    autoComplete={role === "provider" ? "organization" : "name"}
                    placeholder={role === "provider" ? "e.g. Northlight Studio" : "Your name"}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearField("name");
                    }}
                    error={errors.name}
                    className={FIELD_CLASS}
                  />
                </FieldWrap>
              )}

              <FieldWrap label="Email address" htmlFor="auth-email" error={errors.email}>
                <Input
                  id="auth-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearField("email");
                  }}
                  error={errors.email}
                  className={FIELD_CLASS}
                />
              </FieldWrap>

              <FieldWrap
                label="Password"
                htmlFor="auth-password"
                error={errors.password}
                className="[@media(min-width:1024px)_and_(max-height:700px)]:col-span-2"
              >
                <div className="relative">
                  <Input
                    id="auth-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    placeholder={isLogin ? "Your password" : "At least 8 characters"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearField("password");
                    }}
                    error={errors.password}
                    className={cn(FIELD_CLASS, "pr-11")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink-mute transition-colors hover:bg-ink/[0.05] hover:text-ink"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </FieldWrap>

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-[13px] border border-danger/25 bg-danger/[0.06] px-3 py-2.5 text-[12px] leading-snug text-danger-deep [@media(min-width:1024px)_and_(max-height:700px)]:col-span-2"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={pending}
                className="group pill-primary h-11 w-full cursor-pointer text-[13.5px] font-semibold disabled:cursor-default disabled:opacity-70 sm:h-12 [@media(min-width:1024px)_and_(max-height:700px)]:col-span-2"
              >
                {pending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.9} aria-hidden="true" />
                    {isLogin ? "Signing in…" : "Creating account…"}
                  </>
                ) : (
                  <>
                    {isLogin ? "Sign in" : "Create account"}
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-300 ease-stage group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                  </>
                )}
              </button>
            </motion.form>

            <motion.div
              className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-ink-dim sm:mt-4"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.16 }}
            >
              {isLogin ? (
                <>
                  <span>New to EventBase?</span>
                  <Link
                    href={signupHref}
                    className="link-underline font-medium text-ink transition-colors hover:text-signal-deep"
                  >
                    Create an account
                  </Link>
                </>
              ) : (
                <>
                  <span>Already have an account?</span>
                  <Link
                    href={loginHref}
                    className="link-underline font-medium text-ink transition-colors hover:text-signal-deep"
                  >
                    Sign in
                  </Link>
                </>
              )}
            </motion.div>

            {isLogin && (
              <div ref={demoRef} className="relative mt-4 border-t border-ink/10 pt-3.5 sm:mt-5 sm:pt-4">
                <button
                  ref={demoButtonRef}
                  type="button"
                  onClick={() => setDemoOpen((v) => !v)}
                  aria-expanded={demoOpen}
                  aria-controls="prototype-accounts"
                  className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
                >
                  <span className="font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-ink-mute">
                    Prototype accounts
                  </span>
                  <span className="flex items-center gap-2 font-mono text-[10px] text-ink-mute">
                    {DEMO_PASSWORD}
                    <ChevronDown
                      className={cn("h-3.5 w-3.5 transition-transform duration-300", demoOpen && "rotate-180")}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {demoOpen && (
                    <motion.div
                      id="prototype-accounts"
                      initial={reduce ? false : { opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
                      className="absolute inset-x-0 bottom-full z-30 mb-2 origin-bottom rounded-[18px] border border-line-strong/80 bg-[#fbf8f2] p-2 shadow-[0_26px_60px_-24px_rgba(44,32,18,0.55),0_2px_8px_rgba(50,38,24,0.08)]"
                    >
                      <p className="px-2 pb-1 pt-1 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-ink-mute">
                        Choose an account to fill
                      </p>
                      <div className="grid gap-0.5">
                        {DEMO_ACCOUNTS.map((account) => (
                          <button
                            key={account.email}
                            type="button"
                            onClick={() => fillDemo(account)}
                            className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-[11px] px-2.5 py-2 text-left transition-colors hover:bg-ink/[0.05]"
                          >
                            <span className="min-w-0">
                              <span className="block text-[12px] font-medium leading-tight text-ink">{account.label}</span>
                              <span className="mt-0.5 block truncate font-mono text-[10px] leading-tight text-ink-mute">
                                {account.email}
                              </span>
                            </span>
                            <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.12em] text-bronze opacity-0 transition-opacity group-hover:opacity-100">
                              Fill
                            </span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          <p className="auth-footnote shrink-0 font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-mute/80">
            24 reviewed suppliers · 6 disciplines · 20 regions
          </p>
        </section>

        {/* Editorial photograph */}
        <aside className="relative hidden overflow-hidden bg-ink lg:block">
          <motion.div
            className="absolute inset-0"
            initial={reduce ? false : { scale: 1.06 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2, ease: EASE }}
          >
            <Image
              src={isLogin ? "/images/hero-main.jpg" : "/images/wren-estate-hero.jpg"}
              alt={
                isLogin
                  ? "A candlelit gala dinner beneath festoon lights in a grand hall"
                  : "A long banquet table set beneath trees at a private estate"
              }
              fill
              priority
              sizes="(min-width: 1024px) 48vw, 100vw"
              className="object-cover"
            />
          </motion.div>
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120c07]/88 via-[#120c07]/20 to-[#120c07]/28"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(65%_50%_at_72%_28%,rgba(255,214,158,0.16),transparent_70%)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-3 rounded-[30px] border border-white/12"
            aria-hidden="true"
          />

          <div className="absolute inset-x-0 bottom-0 p-8 xl:p-12">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-bronze-soft">
              The EventBase standard
            </p>
            <p className="mt-4 max-w-[15ch] font-display text-[clamp(2.3rem,3.3vw,3.1rem)] font-medium leading-[0.95] tracking-[-0.015em] text-signal-ink">
              Considered suppliers for <span className="italic">unforgettable</span> rooms.
            </p>
            <p className="mt-4 max-w-[34ch] text-[12.5px] leading-[1.7] text-signal-ink/70">
              Every listing is read by our review team before it joins the directory.
            </p>
          </div>

          <span className="absolute right-7 top-7 hidden rounded-full border border-white/20 bg-[#120c07]/35 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-signal-ink/80 backdrop-blur-md xl:inline-flex">
            {isLogin ? "Members" : "New accounts"}
          </span>
        </aside>
      </div>
    </main>
  );
}
