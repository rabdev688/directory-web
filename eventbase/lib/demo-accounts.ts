import type { Role } from "./types";

/** Local prototype accounts. Everything lives in this browser's localStorage. */
export const DEMO_PASSWORD = "demo1234";

/** cyrb53("eventbase:demo1234") — matches `hashPassword` in lib/storage.ts. */
export const DEMO_PASSWORD_HASH = "1lefhf7csrl";

export interface DemoAccount {
  role: Role;
  label: string;
  name: string;
  email: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: "customer",
    label: "Planner",
    name: "Priya Shah",
    email: "priya.shah@acmecorp.example",
  },
  {
    role: "provider",
    label: "Supplier",
    name: "Spectrum Staging & Rigging",
    email: "ops@spectrumstaging.example",
  },
  {
    role: "admin",
    label: "Review team",
    name: "EventBase Review Team",
    email: "reviews@eventbase.app",
  },
];
