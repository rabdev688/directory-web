import { seedEnquiries, seedProfiles, seedUsers } from "./seed-data";
import type { AvailabilityStatus, Enquiry, EnquiryStatus, Profile, ProfileStatus, User } from "./types";
import { randomLatency, slugify } from "./utils";

const KEYS = {
  profiles: "eventbase:profiles",
  enquiries: "eventbase:enquiries",
  users: "eventbase:users",
  currentUser: "eventbase:currentUser",
  simulateErrors: "eventbase:simulateErrors",
};

function ensureSeeded() {
  if (typeof window === "undefined") return;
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
  localStorage.removeItem(KEYS.currentUser);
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

export async function saveProfileDraft(
  ownerId: string,
  data: Omit<Profile, "id" | "slug" | "ownerId" | "status" | "createdAt" | "updatedAt">
): Promise<Profile> {
  await randomLatency();
  maybeThrow();
  const profiles = readProfiles();
  const existing = profiles.find((p) => p.ownerId === ownerId);
  const now = new Date().toISOString();

  if (existing) {
    const updated: Profile = { ...existing, ...data, updatedAt: now };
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
  await randomLatency();
  maybeThrow();
  const enquiries = readEnquiries();
  const created: Enquiry = {
    ...data,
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

export function getCurrentUserId(): string {
  ensureSeeded();
  if (typeof window === "undefined") return "user-visitor";
  return localStorage.getItem(KEYS.currentUser) ?? "user-visitor";
}

export function setCurrentUserId(id: string) {
  localStorage.setItem(KEYS.currentUser, id);
  window.dispatchEvent(new CustomEvent("eventbase:user-changed"));
}
