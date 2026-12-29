"use client";

import type { Role, User } from "./types";
import { ensureStoreSeeded, readUsers, writeUsers } from "./storage";
import { randomLatency } from "./utils";

const AUTH_KEYS = {
  accounts: "designbase:accounts",
  session: "designbase:session",
} as const;

export const DEMO_PASSWORD = "demo1234";

interface StoredAccount {
  userId: string;
  email: string;
  passwordHash: string;
  salt: string;
}

export const DEMO_ACCOUNTS: { role: Role; label: string; name: string; email: string }[] = [
  {
    role: "provider",
    label: "Studio account",
    name: "Harlow & Finch Studio",
    email: "studio@harlowandfinch.example.com",
  },
  {
    role: "admin",
    label: "Review team",
    name: "DesignBase Review",
    email: "review@designbase.example.com",
  },
  {
    role: "customer",
    label: "Client account",
    name: "Priya Nandakumar",
    email: "priya.nandakumar@example.com",
  },
];

export function roleLabel(role: Role): string {
  switch (role) {
    case "provider":
      return "Studio account";
    case "admin":
      return "Review team";
    case "customer":
      return "Client account";
    default:
      return "Visitor";
  }
}

function readAccounts(): StoredAccount[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(AUTH_KEYS.accounts) ?? "[]") as StoredAccount[];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]) {
  window.localStorage.setItem(AUTH_KEYS.accounts, JSON.stringify(accounts));
}

function randomSalt() {
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hashPassword(password: string, salt: string) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await window.crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function notify() {
  window.dispatchEvent(new Event("designbase:user-changed"));
}

async function ensureAccounts() {
  if (typeof window === "undefined") return;
  ensureStoreSeeded();
  if (window.localStorage.getItem(AUTH_KEYS.accounts)) return;

  const users = readUsers().filter((u) => u.role !== "visitor");
  const accounts: StoredAccount[] = [];
  for (const u of users) {
    const salt = randomSalt();
    accounts.push({
      userId: u.id,
      email: u.email.toLowerCase(),
      salt,
      passwordHash: await hashPassword(DEMO_PASSWORD, salt),
    });
  }
  writeAccounts(accounts);
}

export async function getSessionUser(): Promise<User | null> {
  if (typeof window === "undefined") return null;
  await ensureAccounts();
  const id = window.localStorage.getItem(AUTH_KEYS.session);
  if (!id) return null;
  return readUsers().find((u) => u.id === id) ?? null;
}

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
  accountType: "customer" | "studio";
}

export async function signUp(input: SignUpInput): Promise<User> {
  await randomLatency(250, 450);
  await ensureAccounts();

  const email = input.email.trim().toLowerCase();
  const accounts = readAccounts();
  if (accounts.some((a) => a.email === email)) {
    throw new Error("An account with this email already exists. Sign in instead.");
  }

  const role: Role = input.accountType === "studio" ? "provider" : "customer";
  const user: User = {
    id: `user-${Date.now()}`,
    role,
    name: input.name.trim(),
    email,
    avatarUrl: `https://i.pravatar.cc/200?img=${10 + (Date.now() % 60)}`,
  };

  writeUsers([...readUsers(), user]);
  const salt = randomSalt();
  writeAccounts([
    ...accounts,
    { userId: user.id, email, salt, passwordHash: await hashPassword(input.password, salt) },
  ]);
  window.localStorage.setItem(AUTH_KEYS.session, user.id);
  notify();
  return user;
}

export async function signIn(email: string, password: string): Promise<User> {
  await randomLatency(250, 450);
  await ensureAccounts();

  const accounts = readAccounts();
  const account = accounts.find((a) => a.email === email.trim().toLowerCase());
  const failMessage = "Email or password is not correct.";
  if (!account) throw new Error(failMessage);

  const hash = await hashPassword(password, account.salt);
  if (hash !== account.passwordHash) throw new Error(failMessage);

  window.localStorage.setItem(AUTH_KEYS.session, account.userId);
  const user = readUsers().find((u) => u.id === account.userId);
  if (!user) throw new Error("This account no longer exists.");
  notify();
  return user;
}

export function signOut() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTH_KEYS.session);
  notify();
}

export function homeForRole(role: Role): string {
  if (role === "provider") return "/dashboard";
  if (role === "admin") return "/admin";
  return "/directory";
}
