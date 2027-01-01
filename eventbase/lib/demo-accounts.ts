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
    name: "Elena Rowe",
    email: "elena.rowe@northstar-events.example",
  },
  {
    role: "provider",
    label: "Supplier",
    name: "Spectrum Staging & Rigging",
    email: "hello@spectrumstaging.example",
  },
  {
    role: "admin",
    label: "Review team",
    name: "EventBase Review Team",
    email: "team@eventbase.app",
  },
];
