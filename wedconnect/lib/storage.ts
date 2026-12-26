import { seedEnquiries, seedProfiles, seedUsers } from "./seed-data";
import { loginAccounts } from "./accounts-data";
import type { Enquiry, EnquiryStatus, Profile, ProfileStatus, User } from "./types";
import { randomLatency } from "./utils";

const KEYS = {
  profiles: "wedconnect:profiles",
  enquiries: "wedconnect:enquiries",
  users: "wedconnect:users",
  currentUser: "wedconnect:currentUser",
  simulateErrors: "wedconnect:simulateErrors",
  savedVendors: "wedconnect:savedVendors",
  planner: "wedconnect:planner",
  session: "wedconnect:session",
};

const isProd = process.env.NODE_ENV === "production";

export function getSavedVendorIds(): string[] {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem(KEYS.savedVendors) ?? "[]");
}

export function isVendorSaved(profileId: string): boolean {
  return getSavedVendorIds().includes(profileId);
}

export function toggleSavedVendor(profileId: string): boolean {
  const ids = getSavedVendorIds();
  const idx = ids.indexOf(profileId);
  if (idx >= 0) {
    ids.splice(idx, 1);
  } else {
    ids.push(profileId);
  }
  localStorage.setItem(KEYS.savedVendors, JSON.stringify(ids));
  window.dispatchEvent(new CustomEvent("wedconnect:saved-vendors-changed"));
  return idx < 0;
}

export interface PlannerData {
  name: string;
  email: string;
  weddingDate?: string;
  createdAt: string;
  checklist: { id: string; label: string; done: boolean }[];
}

const DEFAULT_CHECKLIST = [
  "Book your venue",
  "Book a photographer",
  "Choose your florist",
  "Book entertainment for the reception",
  "Sort hair & makeup trials",
  "Send save-the-dates",
  "Finalize your guest list",
  "Book a planner or coordinator",
].map((label, i) => ({ id: `item-${i}`, label, done: false }));

export function getPlanner(): PlannerData | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(KEYS.planner);
  return raw ? JSON.parse(raw) : null;
}

export function createPlanner(data: { name: string; email: string; weddingDate?: string }): PlannerData {
  const planner: PlannerData = {
    ...data,
    createdAt: new Date().toISOString(),
    checklist: DEFAULT_CHECKLIST,
  };
  localStorage.setItem(KEYS.planner, JSON.stringify(planner));
  return planner;
}

export function updatePlannerChecklist(itemId: string, done: boolean) {
  const planner = getPlanner();
  if (!planner) return;
  planner.checklist = planner.checklist.map((item) => (item.id === itemId ? { ...item, done } : item));
  localStorage.setItem(KEYS.planner, JSON.stringify(planner));
}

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
    localStorage.setItem(KEYS.currentUser, "user-visitor-1");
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

export function setSimulateErrors(on: boolean) {
  localStorage.setItem(KEYS.simulateErrors, on ? "true" : "false");
}

export function resetSeedData() {
  localStorage.removeItem(KEYS.profiles);
  localStorage.removeItem(KEYS.enquiries);
  localStorage.removeItem(KEYS.users);
  ensureSeeded();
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

export async function saveProfileDraft(ownerId: string, data: Partial<Profile>): Promise<Profile> {
  await randomLatency();
  maybeThrow();
  const profiles = readProfiles();
  const existingIdx = profiles.findIndex((p) => p.ownerId === ownerId);
  const now = new Date().toISOString();
  if (existingIdx >= 0) {
    profiles[existingIdx] = { ...profiles[existingIdx], ...data, updatedAt: now };
    writeProfiles(profiles);
    return profiles[existingIdx];
  }
  const id = `user-profile-${Date.now()}`;
  const name = data.name ?? "Unnamed Vendor";
  const newProfile: Profile = {
    id,
    slug: `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${id.slice(-4)}`,
    name,
    tagline: data.tagline ?? "",
    bio: data.bio ?? "",
    avatarUrl: data.avatarUrl ?? "https://i.pravatar.cc/300?img=1",
    heroImageUrl: data.heroImageUrl ?? "",
    category: data.category ?? "Venue",
    packages: data.packages ?? [],
    capacity: data.capacity,
    showreelImages: data.showreelImages ?? [],
    testimonials: data.testimonials ?? [],
    region: data.region ?? "",
    rating: 0,
    reviewCount: 0,
    status: "draft",
    ownerId,
    createdAt: now,
    updatedAt: now,
  };
  profiles.push(newProfile);
  writeProfiles(profiles);
  return newProfile;
}

export async function submitProfileForReview(profileId: string): Promise<void> {
  await randomLatency();
  maybeThrow();
  const profiles = readProfiles();
  const idx = profiles.findIndex((p) => p.id === profileId);
  if (idx >= 0) {
    profiles[idx].status = "pending";
    profiles[idx].updatedAt = new Date().toISOString();
    writeProfiles(profiles);
  }
}

export async function setProfileStatus(
  profileId: string,
  status: ProfileStatus,
  notes?: { rejectionReason?: string; reviewerNotes?: string }
): Promise<void> {
  await randomLatency();
  maybeThrow();
  const profiles = readProfiles();
  const idx = profiles.findIndex((p) => p.id === profileId);
  if (idx >= 0) {
    profiles[idx].status = status;
    profiles[idx].updatedAt = new Date().toISOString();
    if (notes?.rejectionReason) profiles[idx].rejectionReason = notes.rejectionReason;
    if (notes?.reviewerNotes) profiles[idx].reviewerNotes = notes.reviewerNotes;
    writeProfiles(profiles);
  }
}

export async function getEnquiries(): Promise<Enquiry[]> {
  await randomLatency();
  maybeThrow();
  return readEnquiries();
}

export async function getEnquiriesForProfile(profileId: string): Promise<Enquiry[]> {
  await randomLatency();
  maybeThrow();
  return readEnquiries()
    .filter((e) => e.profileId === profileId)
    .sort((a, b) => new Date(a.weddingDate).getTime() - new Date(b.weddingDate).getTime());
}

export async function createEnquiry(data: Omit<Enquiry, "id" | "status" | "createdAt">): Promise<Enquiry> {
  await randomLatency();
  maybeThrow();
  const enquiries = readEnquiries();
  const newEnquiry: Enquiry = {
    ...data,
    id: `e-${Date.now()}`,
    status: "new",
    createdAt: new Date().toISOString(),
  };
  enquiries.push(newEnquiry);
  writeEnquiries(enquiries);
  return newEnquiry;
}

export async function setEnquiryStatus(id: string, status: EnquiryStatus): Promise<void> {
  await randomLatency();
  maybeThrow();
  const enquiries = readEnquiries();
  const idx = enquiries.findIndex((e) => e.id === id);
  if (idx >= 0) {
    enquiries[idx].status = status;
    writeEnquiries(enquiries);
  }
}

export async function getUsers(): Promise<User[]> {
  await randomLatency();
  maybeThrow();
  return readUsers();
}

export interface Session {
  userId: string;
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(KEYS.session);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
}

export function getCurrentUserId(): string {
  ensureSeeded();
  if (isProd) {
    return getSession()?.userId ?? "user-visitor-1";
  }
  return localStorage.getItem(KEYS.currentUser) ?? "user-visitor-1";
}

export function setCurrentUserId(id: string) {
  localStorage.setItem(KEYS.currentUser, id);
  window.dispatchEvent(new CustomEvent("wedconnect:user-changed"));
}

export function loginWithAccount(userId: string): User | null {
  ensureSeeded();
  const account = loginAccounts.find((a) => a.userId === userId);
  if (!account) return null;
  const user = readUsers().find((u) => u.id === account.userId);
  if (!user) return null;
  localStorage.setItem(KEYS.session, JSON.stringify({ userId: user.id }));
  localStorage.setItem(KEYS.currentUser, user.id);
  window.dispatchEvent(new CustomEvent("wedconnect:user-changed"));
  return user;
}

export function logout() {
  localStorage.removeItem(KEYS.session);
  localStorage.setItem(KEYS.currentUser, "user-visitor-1");
  window.dispatchEvent(new CustomEvent("wedconnect:user-changed"));
}
