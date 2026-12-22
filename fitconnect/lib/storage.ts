"use client";

import type { Enquiry, EnquiryStatus, Profile, ProfileStatus, User } from "./types";
import { seedEnquiries, seedProfiles, seedUsers } from "./seed-data";
import { randomLatency, slugify } from "./utils";

const KEYS = {
  profiles: "fitconnect:profiles",
  enquiries: "fitconnect:enquiries",
  users: "fitconnect:users",
  currentUserId: "fitconnect:currentUserId",
  simulateErrors: "fitconnect:simulateErrors",
} as const;

function readJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const raw = window.localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function ensureSeeded() {
  if (typeof window === "undefined") return;
  if (!window.localStorage.getItem(KEYS.profiles)) {
    writeJSON(KEYS.profiles, seedProfiles);
  }
  if (!window.localStorage.getItem(KEYS.enquiries)) {
    writeJSON(KEYS.enquiries, seedEnquiries);
  }
  if (!window.localStorage.getItem(KEYS.users)) {
    writeJSON(KEYS.users, seedUsers);
  }
  if (!window.localStorage.getItem(KEYS.currentUserId)) {
    writeJSON(KEYS.currentUserId, "user-visitor-1");
  }
}

async function maybeFail() {
  const shouldFail = readJSON(KEYS.simulateErrors, false);
  if (shouldFail) {
    throw new Error("Simulated network error — the directory service is temporarily unreachable.");
  }
}

export function setSimulateErrors(on: boolean) {
  writeJSON(KEYS.simulateErrors, on);
}

export function getSimulateErrors(): boolean {
  ensureSeeded();
  return readJSON(KEYS.simulateErrors, false);
}

export function resetSeedData() {
  writeJSON(KEYS.profiles, seedProfiles);
  writeJSON(KEYS.enquiries, seedEnquiries);
  writeJSON(KEYS.users, seedUsers);
  writeJSON(KEYS.simulateErrors, false);
}

// ---------- Profiles ----------

export async function getProfiles(): Promise<Profile[]> {
  ensureSeeded();
  await randomLatency();
  await maybeFail();
  return readJSON<Profile[]>(KEYS.profiles, []);
}

export async function getPublishedProfiles(): Promise<Profile[]> {
  const all = await getProfiles();
  return all.filter((p) => p.status === "published");
}

export async function getProfileBySlug(slug: string): Promise<Profile | null> {
  const all = await getProfiles();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getProfileByOwner(ownerId: string): Promise<Profile | null> {
  const all = await getProfiles();
  return all.find((p) => p.ownerId === ownerId) ?? null;
}

export async function getProfileById(id: string): Promise<Profile | null> {
  const all = await getProfiles();
  return all.find((p) => p.id === id) ?? null;
}

export async function getPendingProfiles(): Promise<Profile[]> {
  const all = await getProfiles();
  return all.filter((p) => p.status === "pending");
}

export type ProfileDraftInput = Omit<
  Profile,
  "id" | "slug" | "status" | "createdAt" | "updatedAt" | "rating" | "reviewCount"
>;

export async function saveProfileDraft(
  ownerId: string,
  data: Partial<ProfileDraftInput> & { name: string }
): Promise<Profile> {
  await randomLatency();
  await maybeFail();
  const all = readJSON<Profile[]>(KEYS.profiles, []);
  const existingIndex = all.findIndex((p) => p.ownerId === ownerId);
  const nowIso = new Date().toISOString();

  if (existingIndex >= 0) {
    const updated: Profile = {
      ...all[existingIndex],
      ...data,
      updatedAt: nowIso,
    };
    all[existingIndex] = updated;
    writeJSON(KEYS.profiles, all);
    return updated;
  }

  const id = `profile-${ownerId}-${Date.now()}`;
  const created: Profile = {
    id,
    slug: slugify(data.name, id.slice(-6)),
    ownerId,
    status: "draft",
    name: data.name,
    tagline: data.tagline ?? "",
    bio: data.bio ?? "",
    avatarUrl: data.avatarUrl ?? "https://i.pravatar.cc/200",
    heroImageUrl: data.heroImageUrl ?? "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1200&q=80",
    certifications: data.certifications ?? [],
    specialties: data.specialties ?? [],
    deliveryMode: data.deliveryMode ?? "in-person",
    pricing: data.pricing ?? [],
    yearsExperience: data.yearsExperience ?? 0,
    location: data.location ?? null,
    rating: 0,
    reviewCount: 0,
    responseTimeHours: data.responseTimeHours ?? 24,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  all.push(created);
  writeJSON(KEYS.profiles, all);
  return created;
}

export async function submitProfileForReview(profileId: string): Promise<Profile> {
  return setProfileStatus(profileId, "pending");
}

export async function setProfileStatus(
  profileId: string,
  status: ProfileStatus,
  extra?: { rejectionReason?: string; reviewerNotes?: string }
): Promise<Profile> {
  await randomLatency();
  await maybeFail();
  const all = readJSON<Profile[]>(KEYS.profiles, []);
  const index = all.findIndex((p) => p.id === profileId);
  if (index === -1) throw new Error("Profile not found.");
  const updated: Profile = {
    ...all[index],
    status,
    rejectionReason: status === "rejected" ? extra?.rejectionReason : undefined,
    reviewerNotes: status === "changes_requested" ? extra?.reviewerNotes : undefined,
    updatedAt: new Date().toISOString(),
  };
  all[index] = updated;
  writeJSON(KEYS.profiles, all);
  return updated;
}

// ---------- Enquiries ----------

export async function getEnquiries(): Promise<Enquiry[]> {
  ensureSeeded();
  await randomLatency();
  await maybeFail();
  return readJSON<Enquiry[]>(KEYS.enquiries, []);
}

export async function getEnquiriesForProfile(profileId: string): Promise<Enquiry[]> {
  const all = await getEnquiries();
  return all
    .filter((e) => e.profileId === profileId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export interface CreateEnquiryInput {
  profileId: string;
  customerName: string;
  customerEmail: string;
  message: string;
  goal?: string;
}

export async function createEnquiry(input: CreateEnquiryInput): Promise<Enquiry> {
  await randomLatency();
  await maybeFail();
  const all = readJSON<Enquiry[]>(KEYS.enquiries, []);
  const enquiry: Enquiry = {
    id: `enquiry-${Date.now()}`,
    status: "new",
    createdAt: new Date().toISOString(),
    ...input,
  };
  all.unshift(enquiry);
  writeJSON(KEYS.enquiries, all);
  return enquiry;
}

export async function setEnquiryStatus(id: string, status: EnquiryStatus): Promise<Enquiry> {
  await randomLatency();
  await maybeFail();
  const all = readJSON<Enquiry[]>(KEYS.enquiries, []);
  const index = all.findIndex((e) => e.id === id);
  if (index === -1) throw new Error("Enquiry not found.");
  all[index] = { ...all[index], status };
  writeJSON(KEYS.enquiries, all);
  return all[index];
}

// ---------- Users / current-user role switcher ----------

export async function getUsers(): Promise<User[]> {
  ensureSeeded();
  await randomLatency(80, 150);
  return readJSON<User[]>(KEYS.users, []);
}

export function getCurrentUserId(): string {
  ensureSeeded();
  return readJSON(KEYS.currentUserId, "user-visitor-1");
}

export function setCurrentUserId(id: string) {
  writeJSON(KEYS.currentUserId, id);
  window.dispatchEvent(new Event("fitconnect:user-changed"));
}

export async function getCurrentUser(): Promise<User> {
  const [users] = await Promise.all([getUsers()]);
  const id = getCurrentUserId();
  return users.find((u) => u.id === id) ?? users[0];
}
