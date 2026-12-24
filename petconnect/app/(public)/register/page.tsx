import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a free PetConnect pet owner account or register your pet-care business as a provider.",
};

interface RegisterPageProps {
  searchParams: Promise<{ type?: string }>;
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const sp = await searchParams;
  return <RegisterForm initialType={sp.type === "provider" ? "provider" : "customer"} />;
}
