import { z } from "zod";
import {
  seedAuditLogs,
  seedEnquiries,
  seedFavourites,
  seedNotifications,
  seedProfiles,
  seedTemplates,
  seedUsers,
} from "./seed-data";
import type {
  AppNotification,
  AuditLog,
  EmailTemplate,
  Enquiry,
  EnquiryStatus,
  Favourite,
  PlatformMessage,
  Profile,
  ProfileInput,
  ProfileStatus,
  Role,
  ServiceType,
  User,
} from "./types";
import { randomLatency, slugify } from "./utils";

const KEYS = {
  seedVersion: "petconnect:seedVersion",
  profiles: "petconnect:profiles",
  enquiries: "petconnect:enquiries",
  users: "petconnect:users",
  currentUser: "petconnect:currentUser",
  simulateErrors: "petconnect:simulateErrors",
  favourites: "petconnect:favourites",
  notifications: "petconnect:notifications",
  auditLogs: "petconnect:auditLogs",
  templates: "petconnect:templates",
  categories: "petconnect:inactiveCategories",
  messages: "petconnect:messages",
  rateLimits: "petconnect:rateLimits",
} as const;

const SEED_VERSION = "2";
export const DEMO_PASSWORD = "demo1234";

function ensureSeeded() {
  if (typeof window === "undefined") return;
  const version = localStorage.getItem(KEYS.seedVersion);
  if (version !== SEED_VERSION) {
    localStorage.setItem(KEYS.profiles, JSON.stringify(seedProfiles));
    localStorage.setItem(KEYS.enquiries, JSON.stringify(seedEnquiries));
    localStorage.setItem(KEYS.users, JSON.stringify(seedUsers));
    localStorage.setItem(KEYS.favourites, JSON.stringify(seedFavourites));
    localStorage.setItem(KEYS.notifications, JSON.stringify(seedNotifications));
    localStorage.setItem(KEYS.auditLogs, JSON.stringify(seedAuditLogs));
    localStorage.setItem(KEYS.templates, JSON.stringify(seedTemplates));
    if (!localStorage.getItem(KEYS.categories)) localStorage.setItem(KEYS.categories, JSON.stringify([]));
    if (!localStorage.getItem(KEYS.messages)) localStorage.setItem(KEYS.messages, JSON.stringify([]));
    if (!localStorage.getItem(KEYS.currentUser)) localStorage.setItem(KEYS.currentUser, "user-visitor");
    localStorage.setItem(KEYS.seedVersion, SEED_VERSION);
  }
}

function readList<T>(key: string, fallback: T[] = []): T[] {
  ensureSeeded();
  try {
    return JSON.parse(localStorage.getItem(key) ?? JSON.stringify(fallback)) as T[];
  } catch {
    return fallback;
  }
}

function writeList<T>(key: string, value: T[]) {
  localStorage.setItem(key, JSON.stringify(value));
}

function maybeThrow() {
  if (typeof window !== "undefined" && localStorage.getItem(KEYS.simulateErrors) === "true") {
    throw new Error("Simulated storage error");
  }
}

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function clean(value: string | undefined) {
  return (value ?? "").trim().replace(/\s+/g, " ");
}

function resolveOwnerUserId(profile: Profile): string {
  const owner = readList<User>(KEYS.users).find((u) => u.profileId === profile.id);
  return owner?.id ?? profile.ownerId;
}

export function setSimulateErrors(enabled: boolean) {
  localStorage.setItem(KEYS.simulateErrors, String(enabled));
}

export function resetSeedData() {
  Object.entries(KEYS).forEach(([name, key]) => {
    if (name === "simulateErrors") return;
    localStorage.removeItem(key);
  });
}

/* ------------------------------- Profiles ------------------------------- */

export async function getProfiles(): Promise<Profile[]> {
  await randomLatency();
  maybeThrow();
  return readList<Profile>(KEYS.profiles);
}

export async function getPublishedProfiles(): Promise<Profile[]> {
  await randomLatency();
  maybeThrow();
  return readList<Profile>(KEYS.profiles).filter((p) => p.status === "published");
}

export async function getProfileBySlug(slug: string): Promise<Profile | null> {
  await randomLatency();
  maybeThrow();
  return readList<Profile>(KEYS.profiles).find((p) => p.slug === slug) ?? null;
}

export async function getProfileByOwner(ownerId: string): Promise<Profile | null> {
  await randomLatency();
  maybeThrow();
  return readList<Profile>(KEYS.profiles).find((p) => p.ownerId === ownerId) ?? null;
}

export async function getProfileForUser(user: { id: string; profileId?: string }): Promise<Profile | null> {
  await randomLatency();
  maybeThrow();
  const profiles = readList<Profile>(KEYS.profiles);
  return profiles.find((p) => user.profileId && p.id === user.profileId) ?? profiles.find((p) => p.ownerId === user.id) ?? null;
}

export async function getPendingProfiles(): Promise<Profile[]> {
  await randomLatency();
  maybeThrow();
  return readList<Profile>(KEYS.profiles).filter((p) => p.status === "pending");
}

export async function saveProfileDraft(ownerId: string, data: ProfileInput, existingProfileId?: string): Promise<Profile> {
  await randomLatency();
  maybeThrow();
  const profiles = readList<Profile>(KEYS.profiles);
  const existing =
    (existingProfileId ? profiles.find((p) => p.id === existingProfileId) : undefined) ??
    profiles.find((p) => p.ownerId === ownerId);
  const now = new Date().toISOString();
  const safe: ProfileInput = {
    ...data,
    name: clean(data.name) || "Unnamed Provider",
    tagline: clean(data.tagline),
    bio: clean(data.bio),
    contactPerson: clean(data.contactPerson),
    email: clean(data.email),
    phone: clean(data.phone),
    address: clean(data.address),
    openingHours: clean(data.openingHours),
  };

  if (existing) {
    const updated: Profile = {
      ...existing,
      ...safe,
      featured: existing.featured,
      id: existing.id,
      slug: existing.slug,
      ownerId: existing.ownerId,
      createdAt: existing.createdAt,
      updatedAt: now,
    };
    writeList(
      KEYS.profiles,
      profiles.map((p) => (p.id === existing.id ? updated : p))
    );
    return updated;
  }

  const id = uid("profile");
  const created: Profile = {
    ...safe,
    featured: safe.featured ?? false,
    id,
    ownerId,
    status: "draft",
    slug: slugify(safe.name || "pet-care-provider", id),
    createdAt: now,
    updatedAt: now,
  };
  writeList(KEYS.profiles, [...profiles, created]);
  return created;
}

export async function submitProfileForReview(profileId: string): Promise<void> {
  await randomLatency();
  maybeThrow();
  const profiles = readList<Profile>(KEYS.profiles);
  const target = profiles.find((p) => p.id === profileId);
  if (!target) return;
  const now = new Date().toISOString();
  writeList(
    KEYS.profiles,
    profiles.map((p) =>
      p.id === profileId
        ? { ...p, status: "pending" as ProfileStatus, rejectionReason: undefined, reviewerNotes: undefined, updatedAt: now }
        : p
    )
  );
  await pushNotification({
    audience: "provider",
    userId: resolveOwnerUserId(target),
    event: "profile.submitted",
    title: "We've got your profile!",
    body: `${target.name} is in the review queue. Our care team usually replies within two working days.`,
    dedupeKey: `provider.profile.submitted:${profileId}`,
  });
  await pushNotification({
    audience: "admin",
    event: "profile.submitted",
    title: "New profile to review",
    body: `${target.name} submitted a profile for review.`,
    dedupeKey: `admin.profile.submitted:${profileId}:${now.slice(0, 10)}`,
  });
  await logAudit({
    actorName: target.name,
    actorRole: "provider",
    action: "Submitted profile for review",
    targetType: "profile",
    targetName: target.name,
    previousStatus: target.status,
    newStatus: "pending",
  });
}

interface StaffActor {
  name: string;
  role: Role;
}

const DEFAULT_ADMIN: StaffActor = { name: "PetConnect Care Team", role: "admin" };

export async function setProfileStatus(
  profileId: string,
  status: ProfileStatus,
  extra?: { rejectionReason?: string; reviewerNotes?: string; internalNote?: string; actor?: StaffActor }
): Promise<void> {
  await randomLatency();
  maybeThrow();
  const profiles = readList<Profile>(KEYS.profiles);
  const target = profiles.find((p) => p.id === profileId);
  if (!target) return;
  const actor = extra?.actor ?? DEFAULT_ADMIN;
  writeList(
    KEYS.profiles,
    profiles.map((p) =>
      p.id === profileId
        ? {
            ...p,
            status,
            rejectionReason: status === "rejected" ? extra?.rejectionReason ?? p.rejectionReason : p.rejectionReason,
            reviewerNotes:
              status === "changes_requested" ? extra?.reviewerNotes ?? p.reviewerNotes : status === "pending" ? undefined : p.reviewerNotes,
            updatedAt: new Date().toISOString(),
          }
        : p
    )
  );

  if (target.status !== status) {
    const messages: Record<string, { title: string; body: string; action: string }> = {
      published: {
        title: `${target.name} is live!`,
        body: "Your profile has been approved and pet owners can now find you in the directory.",
        action: "Approved profile",
      },
      rejected: {
        title: "An update on your profile",
        body: extra?.rejectionReason || "Your profile was not approved. Read the reviewer notes in your dashboard.",
        action: "Rejected profile",
      },
      changes_requested: {
        title: "A few small changes needed",
        body: extra?.reviewerNotes || "Our care team asked for a few updates before your profile can go live.",
        action: "Requested changes",
      },
      suspended: {
        title: "Your profile is paused",
        body: extra?.internalNote || "Your profile has been paused while our care team reviews it.",
        action: "Suspended profile",
      },
    };
    const message = messages[status];
    if (message) {
      await pushNotification({
        audience: "provider",
        userId: resolveOwnerUserId(target),
        event: `profile.${status}`,
        title: message.title,
        body: message.body,
        dedupeKey: `provider.profile.${status}:${profileId}:${target.updatedAt ?? ""}`,
      });
      await logAudit({
        actorName: actor.name,
        actorRole: actor.role,
        action: message.action,
        targetType: "profile",
        targetName: target.name,
        previousStatus: target.status,
        newStatus: status,
        note: extra?.internalNote || extra?.reviewerNotes || extra?.rejectionReason,
      });
    }
  }
}

export async function setProfileFeatured(profileId: string, featured: boolean, actor?: StaffActor): Promise<void> {
  await randomLatency();
  maybeThrow();
  const profiles = readList<Profile>(KEYS.profiles);
  const target = profiles.find((p) => p.id === profileId);
  if (!target) return;
  writeList(
    KEYS.profiles,
    profiles.map((p) => (p.id === profileId ? { ...p, featured, updatedAt: new Date().toISOString() } : p))
  );
  await logAudit({
    actorName: (actor ?? DEFAULT_ADMIN).name,
    actorRole: (actor ?? DEFAULT_ADMIN).role,
    action: featured ? "Featured profile" : "Removed from featured",
    targetType: "profile",
    targetName: target.name,
  });
}

/* ------------------------------- Enquiries ------------------------------- */

const enquirySchema = z.object({
  profileId: z.string().min(1),
  customerId: z.string().optional(),
  customerName: z.string().trim().min(2, "Let us know your name.").max(80),
  customerEmail: z.string().trim().email("Enter a valid email.").max(120),
  customerPhone: z.string().trim().max(30).optional(),
  petName: z.string().trim().max(60).optional(),
  petSpecies: z.string().trim().min(1).max(40),
  petAge: z.string().trim().min(1).max(40),
  serviceRequired: z.string().trim().min(2).max(120),
  preferredDate: z.string().trim().max(20).optional(),
  location: z.string().trim().min(2).max(120),
  message: z.string().trim().min(10, "Tell them a bit about what you need.").max(2000),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export async function getEnquiries(): Promise<Enquiry[]> {
  await randomLatency();
  maybeThrow();
  return readList<Enquiry>(KEYS.enquiries).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getEnquiriesForProfile(profileId: string): Promise<Enquiry[]> {
  await randomLatency();
  maybeThrow();
  return readList<Enquiry>(KEYS.enquiries)
    .filter((e) => e.profileId === profileId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getEnquiriesForCustomer(customerId: string, email: string): Promise<Enquiry[]> {
  await randomLatency();
  maybeThrow();
  const lower = email.toLowerCase();
  return readList<Enquiry>(KEYS.enquiries)
    .filter((e) => e.customerId === customerId || e.customerEmail.toLowerCase() === lower)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function pruneRateLimits(): Record<string, number[]> {
  const raw = readList<Record<string, number[]>>(KEYS.rateLimits, [{}])[0] ?? {};
  const cutoff = Date.now() - 60 * 60 * 1000;
  const pruned: Record<string, number[]> = {};
  Object.entries(raw).forEach(([email, times]) => {
    const fresh = times.filter((t) => t > cutoff);
    if (fresh.length) pruned[email] = fresh;
  });
  return pruned;
}

export async function createEnquiry(input: EnquiryInput): Promise<Enquiry> {
  await randomLatency();
  maybeThrow();
  const parsed = enquirySchema.parse(input);
  const email = parsed.customerEmail.toLowerCase();

  const existing = readList<Enquiry>(KEYS.enquiries);
  // Duplicate-submission guard: same customer, same provider, same brief, within 10 minutes.
  const recentDuplicate = existing.find(
    (e) =>
      e.profileId === parsed.profileId &&
      e.customerEmail.toLowerCase() === email &&
      e.message.trim() === parsed.message.trim() &&
      Date.now() - new Date(e.createdAt).getTime() < 10 * 60 * 1000
  );
  if (recentDuplicate) throw new Error("duplicate");

  // Basic rate limit: max 5 enquiries per email per hour.
  const limits = pruneRateLimits();
  const stamps = limits[email] ?? [];
  if (stamps.length >= 5) throw new Error("rate_limit");
  limits[email] = [...stamps, Date.now()];
  writeList(KEYS.rateLimits, [limits]);

  const now = new Date().toISOString();
  const created: Enquiry = {
    ...parsed,
    customerName: clean(parsed.customerName),
    customerPhone: parsed.customerPhone ? clean(parsed.customerPhone) : undefined,
    petName: parsed.petName ? clean(parsed.petName) : undefined,
    message: parsed.message.trim(),
    id: uid("enq"),
    status: "new",
    contactShared: false,
    createdAt: now,
    updatedAt: now,
  };
  writeList(KEYS.enquiries, [...existing, created]);

  const profiles = readList<Profile>(KEYS.profiles);
  const profile = profiles.find((p) => p.id === parsed.profileId);

  if (parsed.customerId) {
    await pushNotification({
      audience: "customer",
      userId: parsed.customerId,
      event: "enquiry.ack",
      title: "Your message is on its way!",
      body: `We passed your enquiry about ${created.petName || "your pet"} to ${profile?.name ?? "the provider"}. Most providers reply within a day.`,
      dedupeKey: `customer.enquiry.ack:${created.id}`,
    });
  }
  await pushNotification({
    audience: "admin",
    event: "enquiry.new",
    title: `New enquiry for ${profile?.name ?? "a provider"}`,
    body: `${created.customerName} asked about ${created.serviceRequired} for ${created.petName || "their pet"}.`,
    dedupeKey: `admin.enquiry.new:${created.id}`,
  });
  if (profile) {
    const owner = readList<User>(KEYS.users).find((u) => u.profileId === profile.id) ?? { id: profile.ownerId };
    await pushNotification({
      audience: "provider",
      userId: owner.id,
      event: "enquiry.new",
      title: `New enquiry from ${created.customerName}`,
      body: `${created.petName || "A pet"} needs ${created.serviceRequired}. Our care team shares the customer's contact details when you are ready to reply.`,
      dedupeKey: `provider.enquiry.new:${created.id}`,
    });
  }
  return created;
}

export async function setEnquiryStatus(enquiryId: string, status: EnquiryStatus, actor?: StaffActor): Promise<void> {
  await randomLatency();
  maybeThrow();
  const enquiries = readList<Enquiry>(KEYS.enquiries);
  const target = enquiries.find((e) => e.id === enquiryId);
  if (!target) return;
  const now = new Date().toISOString();
  writeList(
    KEYS.enquiries,
    enquiries.map((e) => (e.id === enquiryId ? { ...e, status, updatedAt: now } : e))
  );
  await logAudit({
    actorName: (actor ?? DEFAULT_ADMIN).name,
    actorRole: (actor ?? DEFAULT_ADMIN).role,
    action: "Updated enquiry status",
    targetType: "enquiry",
    targetName: `${target.customerName} → ${target.profileId}`,
    previousStatus: target.status,
    newStatus: status,
  });
  if (target.customerId && status !== "spam") {
    await pushNotification({
      audience: "customer",
      userId: target.customerId,
      event: "enquiry.status",
      title: "Your enquiry was updated",
      body: `The status of your enquiry is now "${status.replace("_", " ")}".`,
      dedupeKey: `customer.enquiry.status:${enquiryId}:${status}`,
    });
  }
}

export async function assignEnquiry(enquiryId: string, assignedTo: string, actor?: StaffActor): Promise<void> {
  await randomLatency();
  maybeThrow();
  const enquiries = readList<Enquiry>(KEYS.enquiries);
  const target = enquiries.find((e) => e.id === enquiryId);
  if (!target) return;
  writeList(
    KEYS.enquiries,
    enquiries.map((e) => (e.id === enquiryId ? { ...e, assignedTo, updatedAt: new Date().toISOString() } : e))
  );
  await logAudit({
    actorName: (actor ?? DEFAULT_ADMIN).name,
    actorRole: (actor ?? DEFAULT_ADMIN).role,
    action: "Assigned enquiry",
    targetType: "enquiry",
    targetName: `${target.customerName} → ${target.profileId}`,
    note: assignedTo || "Unassigned",
  });
}

export async function updateEnquiryNote(enquiryId: string, internalNotes: string, actor?: StaffActor): Promise<void> {
  await randomLatency();
  maybeThrow();
  const enquiries = readList<Enquiry>(KEYS.enquiries);
  const target = enquiries.find((e) => e.id === enquiryId);
  if (!target) return;
  writeList(
    KEYS.enquiries,
    enquiries.map((e) => (e.id === enquiryId ? { ...e, internalNotes, updatedAt: new Date().toISOString() } : e))
  );
  await logAudit({
    actorName: (actor ?? DEFAULT_ADMIN).name,
    actorRole: (actor ?? DEFAULT_ADMIN).role,
    action: "Saved internal note",
    targetType: "enquiry",
    targetName: `${target.customerName} → ${target.profileId}`,
  });
}

export async function setEnquiryContactShared(enquiryId: string, shared: boolean, actor?: StaffActor): Promise<void> {
  await randomLatency();
  maybeThrow();
  const enquiries = readList<Enquiry>(KEYS.enquiries);
  const target = enquiries.find((e) => e.id === enquiryId);
  if (!target) return;
  writeList(
    KEYS.enquiries,
    enquiries.map((e) => (e.id === enquiryId ? { ...e, contactShared: shared, updatedAt: new Date().toISOString() } : e))
  );
  const profile = readList<Profile>(KEYS.profiles).find((p) => p.id === target.profileId);
  if (shared && profile) {
    const owner = readList<User>(KEYS.users).find((u) => u.profileId === profile.id);
    await pushNotification({
      audience: "provider",
      userId: owner?.id ?? profile.ownerId,
      event: "enquiry.contact_shared",
      title: "Customer contact details are ready",
      body: `Our care team approved contact details for ${target.customerName}'s enquiry about ${target.petName || "their pet"}. Open your dashboard to see how to reach them.`,
      dedupeKey: `provider.enquiry.contact:${enquiryId}`,
    });
    if (target.customerId) {
      await pushNotification({
        audience: "customer",
        userId: target.customerId,
        event: "enquiry.contact_shared",
        title: "The provider has your details",
        body: `${profile.name} has been given your enquiry details and will contact you directly.`,
        dedupeKey: `customer.enquiry.contact:${enquiryId}`,
      });
    }
  }
  await logAudit({
    actorName: (actor ?? DEFAULT_ADMIN).name,
    actorRole: (actor ?? DEFAULT_ADMIN).role,
    action: shared ? "Shared provider contact details" : "Withheld provider contact details",
    targetType: "enquiry",
    targetName: `${target.customerName} → ${target.profileId}`,
  });
}

/* ------------------------------- Favourites ------------------------------- */

export async function getFavouriteIds(userId: string): Promise<string[]> {
  await randomLatency();
  maybeThrow();
  return readList<Favourite>(KEYS.favourites)
    .filter((f) => f.userId === userId)
    .map((f) => f.profileId);
}

export async function toggleFavourite(userId: string, profileId: string): Promise<boolean> {
  await randomLatency();
  maybeThrow();
  const favourites = readList<Favourite>(KEYS.favourites);
  const existing = favourites.find((f) => f.userId === userId && f.profileId === profileId);
  if (existing) {
    writeList(
      KEYS.favourites,
      favourites.filter((f) => f.id !== existing.id)
    );
    return false;
  }
  const created: Favourite = { id: uid("fav"), userId, profileId, createdAt: new Date().toISOString() };
  writeList(KEYS.favourites, [...favourites, created]);
  return true;
}

/* ------------------------------ Notifications ----------------------------- */

async function pushNotification(input: Omit<AppNotification, "id" | "read" | "createdAt">): Promise<void> {
  const notifications = readList<AppNotification>(KEYS.notifications);
  if (notifications.some((n) => n.dedupeKey === input.dedupeKey)) return;
  const created: AppNotification = {
    ...input,
    id: uid("notif"),
    read: false,
    createdAt: new Date().toISOString(),
  };
  writeList(KEYS.notifications, [created, ...notifications].slice(0, 80));
}

export async function getNotifications(filter: { audience: AppNotification["audience"]; userId?: string }): Promise<AppNotification[]> {
  await randomLatency();
  maybeThrow();
  return readList<AppNotification>(KEYS.notifications)
    .filter((n) => n.audience === filter.audience && (filter.userId ? n.userId === filter.userId : true))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function markNotificationRead(id: string): Promise<void> {
  const notifications = readList<AppNotification>(KEYS.notifications);
  writeList(
    KEYS.notifications,
    notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
  );
}

export async function markAllNotificationsRead(filter: { audience: AppNotification["audience"]; userId?: string }): Promise<void> {
  const notifications = readList<AppNotification>(KEYS.notifications);
  writeList(
    KEYS.notifications,
    notifications.map((n) =>
      n.audience === filter.audience && (filter.userId ? n.userId === filter.userId : true) ? { ...n, read: true } : n
    )
  );
}

/* -------------------------------- Audit log ------------------------------- */

async function logAudit(entry: Omit<AuditLog, "id" | "createdAt">): Promise<void> {
  const logs = readList<AuditLog>(KEYS.auditLogs);
  const created: AuditLog = { ...entry, id: uid("audit"), createdAt: new Date().toISOString() };
  writeList(KEYS.auditLogs, [created, ...logs].slice(0, 200));
}

export async function getAuditLogs(): Promise<AuditLog[]> {
  await randomLatency();
  maybeThrow();
  return readList<AuditLog>(KEYS.auditLogs).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/* -------------------------------- Templates ------------------------------- */

export async function getTemplates(): Promise<EmailTemplate[]> {
  await randomLatency();
  maybeThrow();
  return readList<EmailTemplate>(KEYS.templates);
}

export async function updateTemplate(id: string, patch: { subject: string; body: string; enabled: boolean }): Promise<void> {
  await randomLatency();
  maybeThrow();
  const templates = readList<EmailTemplate>(KEYS.templates);
  const target = templates.find((t) => t.id === id);
  writeList(
    KEYS.templates,
    templates.map((t) => (t.id === id ? { ...t, ...patch } : t))
  );
  await logAudit({
    actorName: DEFAULT_ADMIN.name,
    actorRole: "admin",
    action: patch.enabled ? "Updated email template" : "Disabled email template",
    targetType: "template",
    targetName: target?.name ?? id,
  });
}

/* -------------------------------- Categories ------------------------------- */

export async function getInactiveCategories(): Promise<ServiceType[]> {
  await randomLatency();
  maybeThrow();
  return readList<ServiceType>(KEYS.categories);
}

export async function setCategoryActive(name: ServiceType, active: boolean): Promise<void> {
  await randomLatency();
  maybeThrow();
  const inactive = readList<ServiceType>(KEYS.categories);
  const next = active ? inactive.filter((c) => c !== name) : Array.from(new Set([...inactive, name]));
  writeList(KEYS.categories, next);
  await logAudit({
    actorName: DEFAULT_ADMIN.name,
    actorRole: "admin",
    action: active ? "Enabled category" : "Disabled category",
    targetType: "category",
    targetName: name,
  });
}

/* ------------------------------ Contact inbox ----------------------------- */

export async function submitContactMessage(input: { name: string; email: string; topic: string; message: string }): Promise<void> {
  await randomLatency();
  maybeThrow();
  const cleanInput = {
    name: clean(input.name),
    email: clean(input.email),
    topic: clean(input.topic),
    message: input.message.trim(),
  };
  if (cleanInput.name.length < 2 || !/^\S+@\S+\.\S+$/.test(cleanInput.email) || cleanInput.message.length < 10) {
    throw new Error("invalid");
  }
  const messages = readList<PlatformMessage>(KEYS.messages);
  const created: PlatformMessage = { ...cleanInput, id: uid("msg"), createdAt: new Date().toISOString() };
  writeList(KEYS.messages, [created, ...messages].slice(0, 100));
  await pushNotification({
    audience: "admin",
    event: "contact.message",
    title: `Contact form: ${cleanInput.topic}`,
    body: `${cleanInput.name} (${cleanInput.email}): ${cleanInput.message.slice(0, 140)}`,
    dedupeKey: `admin.contact:${created.id}`,
  });
}

export async function getContactMessages(): Promise<PlatformMessage[]> {
  await randomLatency();
  maybeThrow();
  return readList<PlatformMessage>(KEYS.messages);
}

/* ---------------------------------- Users --------------------------------- */

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function getUsers(): Promise<User[]> {
  await randomLatency();
  return readList<User>(KEYS.users);
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  role: "customer" | "provider";
}): Promise<User> {
  await randomLatency();
  maybeThrow();
  const name = clean(input.name);
  const email = input.email.trim().toLowerCase();
  if (name.length < 2) throw new Error("invalid_name");
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("invalid_email");
  if (input.password.length < 8) throw new Error("weak_password");
  const users = readList<User>(KEYS.users);
  if (users.some((u) => u.email.toLowerCase() === email)) throw new Error("email_taken");
  const salt = uid("salt");
  const passwordHash = await hashPassword(input.password, salt);
  const created: User = {
    id: uid("user"),
    role: input.role,
    name,
    email,
    status: "active",
    passwordHash,
    salt,
    communicationPrefs: { emailUpdates: true, providerReplies: true },
    createdAt: new Date().toISOString(),
  };
  writeList(KEYS.users, [...users, created]);
  await pushNotification({
    audience: "customer",
    userId: created.id,
    event: "welcome",
    title: `Welcome to PetConnect, ${name}!`,
    body:
      input.role === "provider"
        ? "Let's get your practice listed. Start with the first step of your profile builder."
        : "Search reviewed providers and save your favourites so they're easy to find again.",
    dedupeKey: `welcome:${created.id}`,
  });
  await logAudit({
    actorName: name,
    actorRole: input.role,
    action: input.role === "provider" ? "Registered as provider" : "Registered as pet owner",
    targetType: "user",
    targetName: email,
  });
  return created;
}

export async function signIn(email: string, password: string): Promise<User> {
  await randomLatency();
  maybeThrow();
  const users = readList<User>(KEYS.users);
  const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user) throw new Error("invalid");
  if (user.status === "suspended") throw new Error("suspended");
  if (user.role === "visitor") throw new Error("invalid");
  let valid = false;
  if (user.passwordHash && user.salt) {
    valid = (await hashPassword(password, user.salt)) === user.passwordHash;
  } else {
    valid = password === DEMO_PASSWORD;
  }
  if (!valid) throw new Error("invalid");
  setCurrentUserId(user.id);
  return user;
}

export function setCurrentUserId(id: string) {
  ensureSeeded();
  localStorage.setItem(KEYS.currentUser, id);
  window.dispatchEvent(new CustomEvent("petconnect:user-changed"));
}

export function signOut() {
  setCurrentUserId("user-visitor");
}

export function getCurrentUserId(): string {
  ensureSeeded();
  return localStorage.getItem(KEYS.currentUser) ?? "user-visitor";
}

export async function getCurrentUser(): Promise<User | null> {
  const id = getCurrentUserId();
  const users = await getUsers();
  return users.find((u) => u.id === id) ?? null;
}

export async function updateUser(
  userId: string,
  patch: Partial<Pick<User, "name" | "email" | "phone" | "communicationPrefs">>
): Promise<User> {
  await randomLatency();
  maybeThrow();
  const users = readList<User>(KEYS.users);
  const target = users.find((u) => u.id === userId);
  if (!target) throw new Error("not_found");
  if (patch.email) {
    const email = patch.email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("invalid_email");
    if (users.some((u) => u.id !== userId && u.email.toLowerCase() === email)) throw new Error("email_taken");
    patch.email = email;
  }
  const updated: User = { ...target, ...patch, name: patch.name ? clean(patch.name) : target.name };
  writeList(
    KEYS.users,
    users.map((u) => (u.id === userId ? updated : u))
  );
  return updated;
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
  await randomLatency();
  maybeThrow();
  if (newPassword.length < 8) throw new Error("weak_password");
  const users = readList<User>(KEYS.users);
  const target = users.find((u) => u.id === userId);
  if (!target) throw new Error("not_found");
  if (target.passwordHash && target.salt) {
    const ok = (await hashPassword(currentPassword, target.salt)) === target.passwordHash;
    if (!ok) throw new Error("invalid");
  } else if (currentPassword !== DEMO_PASSWORD) {
    throw new Error("invalid");
  }
  const salt = uid("salt");
  const passwordHash = await hashPassword(newPassword, salt);
  writeList(
    KEYS.users,
    users.map((u) => (u.id === userId ? { ...u, salt, passwordHash } : u))
  );
}

export async function setUserStatus(userId: string, status: User["status"], actor?: StaffActor): Promise<void> {
  await randomLatency();
  maybeThrow();
  const users = readList<User>(KEYS.users);
  const target = users.find((u) => u.id === userId);
  if (!target) return;
  writeList(
    KEYS.users,
    users.map((u) => (u.id === userId ? { ...u, status } : u))
  );
  await logAudit({
    actorName: (actor ?? DEFAULT_ADMIN).name,
    actorRole: (actor ?? DEFAULT_ADMIN).role,
    action: status === "suspended" ? "Suspended account" : "Reactivated account",
    targetType: "user",
    targetName: `${target.name} (${target.email})`,
    previousStatus: target.status,
    newStatus: status,
  });
}

export async function linkProfileToUser(userId: string, profileId: string): Promise<void> {
  const users = readList<User>(KEYS.users);
  writeList(
    KEYS.users,
    users.map((u) => (u.id === userId ? { ...u, profileId } : u))
  );
}
