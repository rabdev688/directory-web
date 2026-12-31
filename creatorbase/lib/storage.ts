import { SEED_VERSION, seedEnquiries, seedProfiles, seedUsers } from "./seed-data";
import type { Enquiry, EnquiryStatus, Profile, ProfileStatus, User } from "./types";
import { randomLatency, slugify } from "./utils";

const KEYS = {
  profiles: "creatorbase:profiles",
  enquiries: "creatorbase:enquiries",
  users: "creatorbase:users",
  currentUser: "creatorbase:currentUser",
  seedVersion: "creatorbase:seedVersion",
};

function readList<T>(key: string): T[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

/** Swaps in the current starter data while keeping anything created or edited in this browser. */
function upgradeSeed() {
  const storedProfiles = readList<Profile>(KEYS.profiles);
  const storedEnquiries = readList<Enquiry>(KEYS.enquiries);
  const seedProfileIds = new Set(seedProfiles.map((p) => p.id));
  const seedEnquiryIds = new Set(seedEnquiries.map((e) => e.id));

  const profiles = seedProfiles.map((seed) => {
    const stored = storedProfiles.find((p) => p.id === seed.id);
    if (!stored || stored.updatedAt === stored.createdAt) return seed;
    return { ...stored, avatarUrl: stored.avatarUrl.includes("i.pravatar.cc") ? seed.avatarUrl : stored.avatarUrl };
  });
  const enquiries = seedEnquiries.map((seed) => ({
    ...seed,
    status: storedEnquiries.find((e) => e.id === seed.id)?.status ?? seed.status,
  }));

  writeProfiles([...profiles, ...storedProfiles.filter((p) => !seedProfileIds.has(p.id))]);
  writeEnquiries([...enquiries, ...storedEnquiries.filter((e) => !seedEnquiryIds.has(e.id))]);
  localStorage.setItem(KEYS.users, JSON.stringify(seedUsers));
  localStorage.setItem(KEYS.seedVersion, SEED_VERSION);
}

function ensureSeeded() {
  if (typeof window === "undefined") return;
  if (localStorage.getItem(KEYS.seedVersion) !== SEED_VERSION) upgradeSeed();
  if (!localStorage.getItem(KEYS.profiles)) {
    localStorage.setItem(KEYS.profiles, JSON.stringify(seedProfiles));
  }
  if (!localStorage.getItem(KEYS.enquiries)) {
    localStorage.setItem(KEYS.enquiries, JSON.stringify(seedEnquiries));
  }
  if (!localStorage.getItem(KEYS.users)) {
    localStorage.setItem(KEYS.users, JSON.stringify(seedUsers));
  }
  if (!localStorage.getItem(KEYS.currentUser)) {
    localStorage.setItem(KEYS.currentUser, "user-visitor");
  }
}

function readProfiles(): Profile[] {
  ensureSeeded();
  return JSON.parse(localStorage.getItem(KEYS.profiles) ?? "[]");
}

function writeProfiles(profiles: Profile[]) {
  localStorage.setItem(KEYS.profiles, JSON.stringify(profiles));
}

function readEnquiries(): Enquiry[] {
  ensureSeeded();
  return JSON.parse(localStorage.getItem(KEYS.enquiries) ?? "[]");
}

function writeEnquiries(enquiries: Enquiry[]) {
  localStorage.setItem(KEYS.enquiries, JSON.stringify(enquiries));
}

function readUsers(): User[] {
  ensureSeeded();
  return JSON.parse(localStorage.getItem(KEYS.users) ?? "[]");
}

export async function getProfiles(): Promise<Profile[]> {
  await randomLatency();
  return readProfiles();
}

export async function getPublishedProfiles(): Promise<Profile[]> {
  await randomLatency();
  return readProfiles().filter((p) => p.status === "published");
}

export async function getProfileBySlug(slug: string): Promise<Profile | null> {
  await randomLatency();
  return readProfiles().find((p) => p.slug === slug) ?? null;
}

export async function getProfileByOwner(ownerId: string): Promise<Profile | null> {
  await randomLatency();
  return readProfiles().find((p) => p.ownerId === ownerId) ?? null;
}

export async function getPendingProfiles(): Promise<Profile[]> {
  await randomLatency();
  return readProfiles().filter((p) => p.status === "pending");
}

export async function saveProfileDraft(
  ownerId: string,
  data: Omit<Profile, "id" | "slug" | "ownerId" | "status" | "createdAt" | "updatedAt">
): Promise<Profile> {
  await randomLatency();
  const profiles = readProfiles();
  const existing = profiles.find((p) => p.ownerId === ownerId);
  const now = new Date().toISOString();

  if (existing) {
    const updated: Profile = { ...existing, ...data, updatedAt: now };
    writeProfiles(profiles.map((p) => (p.id === existing.id ? updated : p)));
    return updated;
  }

  const id = `profile-${Math.random().toString(36).slice(2, 9)}`;
  const created: Profile = {
    ...data,
    id,
    ownerId,
    status: "draft",
    slug: slugify(data.name || "creator", id),
    createdAt: now,
    updatedAt: now,
  };
  writeProfiles([...profiles, created]);
  return created;
}

export async function submitProfileForReview(profileId: string): Promise<void> {
  await randomLatency();
  const profiles = readProfiles();
  writeProfiles(
    profiles.map((p) =>
      p.id === profileId ? { ...p, status: "pending" as ProfileStatus, updatedAt: new Date().toISOString() } : p
    )
  );
}

export async function setProfileStatus(
  profileId: string,
  status: ProfileStatus,
  extra?: { rejectionReason?: string; reviewerNotes?: string }
): Promise<void> {
  await randomLatency();
  const profiles = readProfiles();
  writeProfiles(
    profiles.map((p) =>
      p.id === profileId
        ? {
            ...p,
            status,
            rejectionReason: extra?.rejectionReason ?? p.rejectionReason,
            reviewerNotes: extra?.reviewerNotes ?? p.reviewerNotes,
            updatedAt: new Date().toISOString(),
          }
        : p
    )
  );
}

export async function getEnquiries(): Promise<Enquiry[]> {
  await randomLatency();
  return readEnquiries();
}

export async function getEnquiriesForProfile(profileId: string): Promise<Enquiry[]> {
  await randomLatency();
  return readEnquiries().filter((e) => e.profileId === profileId);
}

export async function createEnquiry(
  data: Omit<Enquiry, "id" | "status" | "createdAt">
): Promise<Enquiry> {
  await randomLatency();
  const enquiries = readEnquiries();
  const created: Enquiry = {
    ...data,
    id: `enq-${Math.random().toString(36).slice(2, 9)}`,
    status: "new",
    createdAt: new Date().toISOString(),
  };
  writeEnquiries([...enquiries, created]);
  return created;
}

export async function setEnquiryStatus(enquiryId: string, status: EnquiryStatus): Promise<void> {
  await randomLatency();
  const enquiries = readEnquiries();
  writeEnquiries(enquiries.map((e) => (e.id === enquiryId ? { ...e, status } : e)));
}

export async function getUsers(): Promise<User[]> {
  await randomLatency();
  return readUsers();
}

export function getCurrentUserId(): string {
  ensureSeeded();
  return localStorage.getItem(KEYS.currentUser) ?? "user-visitor";
}

export function setCurrentUserId(id: string) {
  localStorage.setItem(KEYS.currentUser, id);
  window.dispatchEvent(new CustomEvent("creatorbase:user-changed"));
}

export function signOut() {
  setCurrentUserId("user-visitor");
}

export async function getCurrentUser(): Promise<User | null> {
  const id = getCurrentUserId();
  const users = await getUsers();
  return users.find((u) => u.id === id) ?? null;
}
