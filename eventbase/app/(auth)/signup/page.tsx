import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/AuthScreen";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create an EventBase planner or supplier account.",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string | string[]; next?: string | string[] }>;
}) {
  const params = await searchParams;
  const next = Array.isArray(params.next) ? params.next[0] : params.next;
  const rawRole = Array.isArray(params.role) ? params.role[0] : params.role;
  const initialRole = rawRole === "supplier" || rawRole === "provider" ? "provider" : "customer";
  return <AuthScreen mode="signup" nextPath={next} initialRole={initialRole} />;
}
