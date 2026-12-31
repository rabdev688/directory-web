import { DEMO_PASSWORD_HASH } from "./demo-accounts";
import { enquirySchema, profileDraftSchema, signUpSchema } from "./schemas";
import { seedEnquiries, seedProfiles, seedUsers } from "./seed-data";
import type { AvailabilityStatus, Enquiry, EnquiryStatus, Profile, ProfileStatus, User } from "./types";
import { randomLatency, slugify } from "./utils";

const KEYS = {
  profiles: "eventbase:profiles",
  enquiries: "eventbase:enquiries",
  users: "eventbase:users",
  credentials: "eventbase:credentials",
  authVersion: "eventbase:authVersion",
  currentUser: "eventbase:currentUser",
  simulateErrors: "eventbase:simulateErrors",
  favorites: "eventbase:favorites",
};

const AUTH_VERSION = "2";

export type ProfileDraftInput = Omit<Profile, "id" | "slug" | "ownerId" | "status" | "createdAt" | "updatedAt">;
export type SignUpData = { name: string; email: string; password: string; role: "customer" | "provider" };

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Small deterministic hash so local credentials are not kept in plain text.
 * This is a front-end prototype: auth is per-browser and never sent to a server.
 */
function hashPassword(password: string): string {
  const input = `eventbase:${password}`;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

function ensureSeeded() {
  if (typeof window === "undefined") return;
  if (!localStorage.getItem(KEYS.profiles)) {
    localStorage.setItem(KEYS.profiles, JSON.stringify(seedProfiles));
  }
  if (!localStorage.getItem(KEYS.enquiries)) {
    localStorage.setItem(KEYS.enquiries, JSON.stringify(seedEnquiries));
  }

  // Seed once per auth schema version, keeping any accounts created during signup
  // and dropping the old passwordless "visitor" placeholder from earlier builds.
  if (localStorage.getItem(KEYS.authVersion) !== AUTH_VERSION) {
    const existing = readJSON<User[]>(KEYS.users, []);
    const seeds = new Set(seedUsers.map((u) => u.id));
    const seedEmails = new Set(seedUsers.map((u) => u.email.toLowerCase()));
    const custom = existing.filter(
      (u) => !seeds.has(u.id) && !seedEmails.has(u.email.toLowerCase()) && (u.role === "customer" || u.role === "provider" || u.role === "admin")
    );
    const users = [...seedUsers, ...custom];
    const credentials = readJSON<Record<string, string>>(KEYS.credentials, {});
    for (const seed of seedUsers) credentials[seed.id] = DEMO_PASSWORD_HASH;
    localStorage.setItem(KEYS.users, JSON.stringify(users));
    localStorage.setItem(KEYS.credentials, JSON.stringify(credentials));
    localStorage.setItem(KEYS.authVersion, AUTH_VERSION);

    const currentId = localStorage.getItem(KEYS.currentUser);
    if (currentId && !users.some((u) => u.id === currentId)) {
      localStorage.removeItem(KEYS.currentUser);
    }
  } else if (!localStorage.getItem(KEYS.users)) {
    localStorage.setItem(KEYS.users, JSON.stringify(seedUsers));
  }
}

function readProfiles(): Profile[] {
  ensureSeeded();
  return JSON.parse(localStorage.getItem(KEYS.profiles) ?? "[]") as Profile[];
}

function writeProfiles(profiles: Profile[]) {
  localStorage.setItem(KEYS.profiles, JSON.stringify(profiles));
}

function readEnquiries(): Enquiry[] {
  ensureSeeded();
  return JSON.parse(localStorage.getItem(KEYS.enquiries) ?? "[]") as Enquiry[];
}

function writeEnquiries(enquiries: Enquiry[]) {
  localStorage.setItem(KEYS.enquiries, JSON.stringify(enquiries));
}

function readUsers(): User[] {
  ensureSeeded();
  return JSON.parse(localStorage.getItem(KEYS.users) ?? "[]") as User[];
}

function maybeThrow() {
  if (typeof window !== "undefined" && localStorage.getItem(KEYS.simulateErrors) === "true") {
    throw new Error("Simulated network error");
  }
}

export function setSimulateErrors(enabled: boolean) {
  localStorage.setItem(KEYS.simulateErrors, String(enabled));
}

export function resetSeedData() {
  localStorage.removeItem(KEYS.profiles);
  localStorage.removeItem(KEYS.enquiries);
  localStorage.removeItem(KEYS.users);
  localStorage.removeItem(KEYS.credentials);
  localStorage.removeItem(KEYS.authVersion);
  localStorage.removeItem(KEYS.currentUser);
  localStorage.removeItem(KEYS.favorites);
}

export async function getProfiles(): Promise<Profile[]> {
  await randomLatency();
  maybeThrow();
  return readProfiles();
}

export async function getPublishedProfiles(): Promise<Profile[]> {
  await randomLatency();
  maybeThrow();
  return readProfiles().filter((p) => p.status === "published");
}

export async function getProfileBySlug(slug: string): Promise<Profile | null> {
  await randomLatency();
  maybeThrow();
  return readProfiles().find((p) => p.slug === slug) ?? null;
}

export async function getProfileByOwner(ownerId: string): Promise<Profile | null> {
  await randomLatency();
  maybeThrow();
  return readProfiles().find((p) => p.ownerId === ownerId) ?? null;
}

export async function getPendingProfiles(): Promise<Profile[]> {
  await randomLatency();
  maybeThrow();
  return readProfiles().filter((p) => p.status === "pending");
}

export async function saveProfileDraft(ownerId: string, data: ProfileDraftInput): Promise<Profile> {
  profileDraftSchema.parse(data);
  await randomLatency();
  maybeThrow();
  const profiles = readProfiles();
  const existing = profiles.find((p) => p.ownerId === ownerId);
  const now = new Date().toISOString();

  if (existing) {
    const updated: Profile = {
      ...existing,
      ...data,
      // Review history, verification and reviews belong to the platform, not the draft form.
      verified: existing.verified,
      verification: existing.verification,
      rating: existing.rating,
      reviewCount: existing.reviewCount,
      reviews: existing.reviews,
      updatedAt: now,
    };
    writeProfiles(profiles.map((p) => (p.id === existing.id ? updated : p)));
    return updated;
  }

  const id = `p-${Date.now()}`;
  const created: Profile = {
    ...data,
    id,
    slug: slugify(data.name, id),
    ownerId,
    status: "draft",
    rating: 0,
    reviewCount: 0,
    reviews: [],
    verified: false,
    verification: undefined,
    createdAt: now,
    updatedAt: now,
  };
  writeProfiles([...profiles, created]);
  return created;
}

export async function submitProfileForReview(profileId: string): Promise<void> {
  await randomLatency();
  maybeThrow();
  const profiles = readProfiles();
  writeProfiles(
    profiles.map((p) => (p.id === profileId ? { ...p, status: "pending", updatedAt: new Date().toISOString() } : p))
  );
}

export async function setProfileStatus(
  profileId: string,
  status: ProfileStatus,
  notes?: { rejectionReason?: string; reviewerNotes?: string }
): Promise<void> {
  await randomLatency();
  maybeThrow();
  const profiles = readProfiles();
  writeProfiles(
    profiles.map((p) =>
      p.id === profileId
        ? {
            ...p,
            status,
            rejectionReason: notes?.rejectionReason,
            reviewerNotes: notes?.reviewerNotes,
            verified: status === "published" ? true : p.verified,
            updatedAt: new Date().toISOString(),
          }
        : p
    )
  );
}

export async function setAvailabilityStatus(profileId: string, status: AvailabilityStatus): Promise<void> {
  await randomLatency();
  maybeThrow();
  const profiles = readProfiles();
  writeProfiles(
    profiles.map((p) => (p.id === profileId ? { ...p, availabilityStatus: status, updatedAt: new Date().toISOString() } : p))
  );
}

export async function getEnquiries(): Promise<Enquiry[]> {
  await randomLatency();
  maybeThrow();
  return readEnquiries();
}

export async function getEnquiriesForProfile(profileId: string): Promise<Enquiry[]> {
  await randomLatency();
  maybeThrow();
  return readEnquiries().filter((e) => e.profileId === profileId);
}

export async function createEnquiry(data: Omit<Enquiry, "id" | "status" | "createdAt">): Promise<Enquiry> {
  const parsed = enquirySchema.parse(data);
  await randomLatency();
  maybeThrow();
  const enquiries = readEnquiries();
  const created: Enquiry = {
    ...parsed,
    id: `enq-${Date.now()}`,
    status: "new",
    createdAt: new Date().toISOString(),
  };
  writeEnquiries([...enquiries, created]);
  return created;
}

export async function setEnquiryStatus(enquiryId: string, status: EnquiryStatus): Promise<void> {
  await randomLatency();
  maybeThrow();
  const enquiries = readEnquiries();
  writeEnquiries(enquiries.map((e) => (e.id === enquiryId ? { ...e, status } : e)));
}

export async function getUsers(): Promise<User[]> {
  await randomLatency();
  maybeThrow();
  return readUsers();
}

export function getCurrentUserId(): string | null {
  ensureSeeded();
  if (typeof window === "undefined") return null;
  return localStorage.getItem(KEYS.currentUser);
}

function notifyAuthChange() {
  window.dispatchEvent(new CustomEvent("eventbase:user-changed"));
}

export async function signIn(email: string, password: string): Promise<User> {
  await randomLatency();
  maybeThrow();
  const normalized = email.trim().toLowerCase();
  const user = readUsers().find((u) => u.email.toLowerCase() === normalized);
  const credentials = readJSON<Record<string, string>>(KEYS.credentials, {});
  if (!user || credentials[user.id] !== hashPassword(password)) {
    throw new Error("Incorrect email or password.");
  }
  localStorage.setItem(KEYS.currentUser, user.id);
  notifyAuthChange();
  return user;
}

export async function signUp(data: SignUpData): Promise<User> {
  const parsed = signUpSchema.parse(data);
  await randomLatency();
  maybeThrow();
  const email = parsed.email.toLowerCase();
  const users = readUsers();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error("An account with this email already exists.");
  }
  const created: User = {
    id: `user-${parsed.role}-${Date.now().toString(36)}`,
    role: parsed.role,
    name: parsed.name,
    email,
  };
  const credentials = readJSON<Record<string, string>>(KEYS.credentials, {});
  credentials[created.id] = hashPassword(parsed.password);
  localStorage.setItem(KEYS.users, JSON.stringify([...users, created]));
  localStorage.setItem(KEYS.credentials, JSON.stringify(credentials));
  localStorage.setItem(KEYS.currentUser, created.id);
  notifyAuthChange();
  return created;
}

export function signOut() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEYS.currentUser);
  notifyAuthChange();
}

/* ---------- Saved suppliers (favourites) ---------- */

export function getFavoriteIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEYS.favorites) ?? "[]") as string[];
  } catch {
    return [];
  }
}

export function toggleFavoriteId(profileId: string): string[] {
  const next = new Set(getFavoriteIds());
  if (next.has(profileId)) next.delete(profileId);
  else next.add(profileId);
  const list = Array.from(next);
  localStorage.setItem(KEYS.favorites, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent("eventbase:favorites-changed"));
  return list;
}
