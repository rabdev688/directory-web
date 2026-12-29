"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Armchair,
  ArrowUpRight,
  Building2,
  ChevronDown,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  MonitorSmartphone,
  PencilLine,
  PenTool,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
  type LucideIcon,
} from "lucide-react";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { roleLabel, signOut } from "@/lib/auth";
import { getPublishedProfiles } from "@/lib/storage";
import { DISCIPLINE_OPTIONS, type Discipline, type Profile } from "@/lib/types";
import { cn } from "@/lib/utils";

type RoomKey = "all" | Discipline;
type MenuKey = "explore" | "for-studios";

interface RoomMeta {
  label: string;
  icon: LucideIcon;
  /** Solid colour for the icon tile and accent dots. */
  tile: string;
  /** Soft tint for the glow behind the preview pane. */
  glow: string;
  blurb: string;
  href: string;
}

const ROOM_META: Record<RoomKey, RoomMeta> = {
  all: {
    label: "All studios",
    icon: LayoutGrid,
    tile: "#16171a",
    glow: "rgba(37, 55, 216, 0.16)",
    blurb:
      "Every independent studio on DesignBase — interiors, architecture, interface and illustration. Filter by room or city, or search for a name.",
    href: "/directory",
  },
  "Interior Design": {
    label: "Interior Design",
    icon: Armchair,
    tile: "#2537d8",
    glow: "rgba(37, 55, 216, 0.2)",
    blurb:
      "Rooms you live in. Residential and hospitality interiors, carried from the first sketch to the final styling.",
    href: `/directory?discipline=${encodeURIComponent("Interior Design")}`,
  },
  Architecture: {
    label: "Architecture",
    icon: Building2,
    tile: "#d97b36",
    glow: "rgba(255, 150, 80, 0.26)",
    blurb:
      "Buildings that hold their ground. Houses, civic work and adaptive reuse, drawn with an eye on context.",
    href: `/directory?discipline=${encodeURIComponent("Architecture")}`,
  },
  "UI/UX Design": {
    label: "UI/UX Design",
    icon: MonitorSmartphone,
    tile: "#14897f",
    glow: "rgba(36, 170, 160, 0.22)",
    blurb:
      "Screens that work. Product teams and independent designers shaping interfaces, systems and the details in between.",
    href: `/directory?discipline=${encodeURIComponent("UI/UX Design")}`,
  },
  Illustration: {
    label: "Illustration",
    icon: PenTool,
    tile: "#cc4970",
    glow: "rgba(226, 84, 122, 0.2)",
    blurb:
      "Pictures that carry a page. Editorial, brand and botanical illustration — hand-finished work with a point of view.",
    href: `/directory?discipline=${encodeURIComponent("Illustration")}`,
  },
};

const ROOM_ORDER: RoomKey[] = ["all", ...DISCIPLINE_OPTIONS];

const STUDIO_LINKS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/#studios", label: "Why DesignBase", icon: Sparkles },
  { href: "/signup?role=studio", label: "Create a studio account", icon: UserPlus },
  { href: "/signin", label: "Studio sign in", icon: LogIn },
];

const STUDIO_STEPS = [
  "Create your studio account",
  "Build your page in five steps",
  "A person reviews it before it joins the directory",
];

function roomFromLocation(): RoomKey {
  if (typeof window === "undefined") return "all";
  const d = new URLSearchParams(window.location.search).get("discipline");
  return d && (DISCIPLINE_OPTIONS as string[]).includes(d) ? (d as Discipline) : "all";
}

function Wordmark() {
  return (
    <>
      <span
        aria-hidden="true"
        className="relative flex h-8 w-8 items-center justify-center rounded-[11px] bg-accent shadow-[0_6px_14px_-6px_rgba(37,55,216,0.8)]"
      >
        <span className="absolute left-[7px] top-[7px] h-3.5 w-2 rounded-[3px] bg-white/55" />
        <span className="absolute bottom-[6px] right-[6px] h-4 w-2.5 rounded-[3px] bg-white" />
      </span>
      <span className="font-display text-[17px] font-semibold leading-none tracking-[-0.035em]">DesignBase</span>
    </>
  );
}

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

interface ExplorePanelProps {
  profiles: Profile[] | null;
  counts: Record<RoomKey, number> | null;
  activeRoom: RoomKey;
  onActiveRoom: (room: RoomKey) => void;
  onNavigate: () => void;
}

function ExplorePanel({ profiles, counts, activeRoom, onActiveRoom, onNavigate }: ExplorePanelProps) {
  const room = ROOM_META[activeRoom];

  const previews = useMemo(() => {
    if (!profiles) return null;
    const list = activeRoom === "all" ? profiles : profiles.filter((p) => p.discipline === activeRoom);
    return [...list]
      .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
      .slice(0, 3);
  }, [profiles, activeRoom]);

  const roomNumber = ROOM_ORDER.indexOf(activeRoom);
  const total = counts ? counts[activeRoom] : null;
  const eyebrow =
    activeRoom === "all"
      ? counts
        ? `The whole directory · ${counts.all} studios`
        : "The whole directory"
      : `Room ${String(roomNumber).padStart(2, "0")} of 04`;
  const ctaLabel =
    activeRoom === "all"
      ? "Open the directory"
      : total !== null
        ? `Browse ${total} ${total === 1 ? "studio" : "studios"}`
        : "Browse the room";

  return (
    <div className="grid gap-2 md:grid-cols-[228px_minmax(0,1fr)] lg:grid-cols-[292px_minmax(0,1fr)]">
      {/* Rail: rooms */}
      <div className="flex flex-col rounded-[22px] bg-white/45 p-2">
        <p className="meta px-3 pb-1 pt-2.5">Browse by room</p>
        <div className="mt-1 space-y-0.5">
          {ROOM_ORDER.map((key) => {
            const meta = ROOM_META[key];
            const Icon = meta.icon;
            const active = activeRoom === key;
            return (
              <Link
                key={key}
                href={meta.href}
                onPointerEnter={() => onActiveRoom(key)}
                onFocus={() => onActiveRoom(key)}
                onClick={onNavigate}
                className={cn(
                  "group flex items-center gap-3 rounded-2xl px-2.5 py-2 transition-[background-color,color,box-shadow] duration-200",
                  active
                    ? "bg-white text-ink shadow-glass-soft"
                    : "text-ink-soft hover:bg-white/60 hover:text-ink"
                )}
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_12px_-8px_rgba(22,23,26,0.5)]"
                  style={{ backgroundColor: meta.tile }}
                  aria-hidden="true"
                >
                  <Icon className="h-[17px] w-[17px]" strokeWidth={1.75} />
                </span>
                <span className="flex-1 text-[13px] font-medium leading-tight">{meta.label}</span>
                {counts ? (
                  <span
                    className={cn(
                      "tabular text-[11px] font-medium",
                      active ? "text-ink-soft" : "text-ink-soft/60"
                    )}
                  >
                    {String(counts[key] ?? 0).padStart(2, "0")}
                  </span>
                ) : (
                  <span
                    className="h-1.5 w-4 animate-pulse rounded-full bg-ink/10"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </div>
        <div className="mt-auto pt-2">
          <Link
            href="/#disciplines"
            onClick={onNavigate}
            className="group flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-xs font-medium text-ink-soft transition-colors duration-200 hover:bg-white/60 hover:text-ink"
          >
            <Layers className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span className="flex-1">Pick a room on the home page</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>

      {/* Pane: selected room + top studios */}
      <div className="relative overflow-hidden rounded-[22px] bg-white/35 p-4 lg:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full blur-3xl transition-colors duration-500"
          style={{ backgroundColor: room.glow }}
        />
        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="meta flex items-center gap-2">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: room.tile }}
                aria-hidden="true"
              />
              {eyebrow}
            </p>
            <h3 className="mt-2 font-display text-[clamp(1.65rem,2.3vw,2.15rem)] leading-none tracking-[-0.045em]">
              {room.label}.
            </h3>
            <p className="mt-2 max-w-[56ch] text-[13px] leading-relaxed text-ink-soft">{room.blurb}</p>
          </div>
          <Link
            href={room.href}
            onClick={onNavigate}
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[13px] font-medium text-white transition-[transform,background-color] duration-300 ease-out-soft hover:-translate-y-0.5 hover:bg-accent"
          >
            {ctaLabel}
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="relative mt-4 grid grid-cols-2 gap-2.5 lg:mt-5 lg:grid-cols-3">
          {previews === null ? (
            [0, 1, 2].map((i) => (
              <div
                key={i}
                className={cn(
                  "h-[178px] animate-pulse rounded-[18px] bg-white/60",
                  i === 2 && "hidden lg:block"
                )}
              />
            ))
          ) : previews.length === 0 ? (
            <p className="col-span-2 rounded-[18px] bg-white/55 px-4 py-6 text-center text-[13px] text-ink-soft lg:col-span-3">
              No studios to preview yet — open the directory to see what&apos;s live.
            </p>
          ) : (
            previews.map((p, i) => (
              <Link
                key={p.id}
                href={`/profile/${p.slug}`}
                onClick={onNavigate}
                className={cn(
                  "group rounded-[18px] bg-white/65 p-1.5 transition-[transform,background-color,box-shadow] duration-300 ease-out-soft hover:-translate-y-0.5 hover:bg-white hover:shadow-glass-soft",
                  i === 2 && "hidden lg:block"
                )}
              >
                <div className="relative aspect-[16/10] overflow-hidden rounded-[13px] bg-stage-deep">
                  <Image
                    src={p.heroImageUrl}
                    alt=""
                    fill
                    sizes="320px"
                    className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.05]"
                  />
                  <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-ink backdrop-blur-sm">
                    {p.location?.city ?? "Remote"}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2 px-1.5 pb-1.5 pt-2">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold leading-tight">{p.name}</p>
                    <p className="mt-0.5 truncate text-[11px] text-ink-soft">
                      {p.rating > 0
                        ? `${p.rating.toFixed(1)} · ${p.reviewCount} ${
                            p.reviewCount === 1 ? "note" : "notes"
                          }`
                        : "New on DesignBase"}
                    </p>
                  </div>
                  <ArrowUpRight
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-soft transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function ForStudiosPanel({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="grid gap-2 md:grid-cols-[228px_minmax(0,1fr)]">
      {/* Rail */}
      <div className="flex flex-col rounded-[22px] bg-white/45 p-2">
        <p className="meta px-3 pb-1 pt-2.5">For studios</p>
        <div className="mt-1 space-y-0.5">
          {STUDIO_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onNavigate}
                className="group flex items-center gap-3 rounded-2xl px-2.5 py-2.5 text-ink-soft transition-colors duration-200 hover:bg-white/70 hover:text-ink"
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-white text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_12px_-8px_rgba(22,23,26,0.25)]"
                  aria-hidden="true"
                >
                  <Icon className="h-[17px] w-[17px]" strokeWidth={1.75} />
                </span>
                <span className="flex-1 text-[13px] font-medium leading-tight">{link.label}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 opacity-0 transition-[opacity,transform] duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
        <p className="meta mt-auto px-3 pb-2 pt-4 leading-relaxed">
          Free to list. A person reads every page before it joins the directory.
        </p>
      </div>

      {/* Promo */}
      <div className="on-dark relative overflow-hidden rounded-[22px] bg-ink p-5 text-white lg:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-accent/50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -right-10 h-48 w-48 rounded-full bg-[#ffbe82]/20 blur-3xl"
        />
        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.07] px-3 py-1 text-[11px] font-medium text-white/85 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-lift" aria-hidden="true" />
            Studio accounts
          </p>
          <h3 className="mt-3 font-display text-[clamp(1.6rem,2.2vw,2rem)] leading-[0.98] tracking-[-0.045em]">
            Your work belongs here.
          </h3>
          <p className="mt-2 max-w-[42ch] text-[13px] leading-relaxed text-white/65">
            Create a studio account, build your page in five steps, and a person reads it before it
            joins the directory. Then talk directly with the people who want to hire you.
          </p>
          <ol className="mt-4 space-y-2">
            {STUDIO_STEPS.map((step, i) => (
              <li key={step} className="flex items-center gap-3 text-[13px] text-white/80">
                <span className="tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-[10px] font-medium text-white/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <Link
            href="/signup?role=studio"
            onClick={onNavigate}
            className="group mt-5 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-[13px] font-medium text-ink transition-[transform,background-color] duration-300 ease-out-soft hover:-translate-y-0.5 hover:bg-accent-soft"
          >
            Create a studio account
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useCurrentUser();
  const reduce = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [activeRoom, setActiveRoom] = useState<RoomKey>("all");
  const [profiles, setProfiles] = useState<Profile[] | null>(null);

  const headerRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Record<MenuKey, HTMLButtonElement | null>>({
    explore: null,
    "for-studios": null,
  });
  const closeTimerRef = useRef<number | null>(null);
  const openedByHoverRef = useRef(false);
  const profilesLoadingRef = useRef(false);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeMenuNow = useCallback(() => {
    clearCloseTimer();
    openedByHoverRef.current = false;
    setOpenMenu(null);
  }, [clearCloseTimer]);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      openedByHoverRef.current = false;
      setOpenMenu(null);
    }, 160);
  }, [clearCloseTimer]);

  const loadProfiles = useCallback(() => {
    if (profilesLoadingRef.current) return;
    profilesLoadingRef.current = true;
    getPublishedProfiles()
      .then((p) => setProfiles(p))
      .catch(() => setProfiles((prev) => prev ?? []))
      .finally(() => {
        profilesLoadingRef.current = false;
      });
  }, []);

  // Close the mobile sheet on Escape and lock scroll while it is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  // Close the account menu on outside click or Escape.
  useEffect(() => {
    if (!accountOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setAccountOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [accountOpen]);

  // Close the desktop mega menu on outside click, Escape or browser history moves.
  useEffect(() => {
    if (!openMenu) return;
    const menuKey = openMenu;
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) closeMenuNow();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenuNow();
        triggerRefs.current[menuKey]?.focus();
      }
    };
    const onPop = () => closeMenuNow();
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
    };
  }, [openMenu, closeMenuNow]);

  // Load published studios lazily the first time a menu needs previews or counts.
  useEffect(() => {
    if (openMenu === "explore" || open) loadProfiles();
  }, [openMenu, open, loadProfiles]);

  // Drop any pending hover-close timer when the navbar unmounts.
  useEffect(
    () => () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    },
    []
  );

  function closeAll() {
    closeMenuNow();
    setOpen(false);
    setAccountOpen(false);
  }

  function hoverOpen(key: MenuKey) {
    clearCloseTimer();
    openedByHoverRef.current = true;
    setAccountOpen(false);
    if (key === "explore" && openMenu !== "explore") setActiveRoom(roomFromLocation());
    setOpenMenu(key);
  }

  function handleTriggerClick(key: MenuKey) {
    setAccountOpen(false);
    if (openMenu === key) {
      if (openedByHoverRef.current) {
        // The pointer already opened this menu on hover; the first click just pins it open.
        openedByHoverRef.current = false;
        return;
      }
      closeMenuNow();
      return;
    }
    clearCloseTimer();
    openedByHoverRef.current = false;
    if (key === "explore") setActiveRoom(roomFromLocation());
    setOpenMenu(key);
  }

  function handleSignOut() {
    closeAll();
    signOut();
    router.push("/");
  }

  const counts = useMemo(() => {
    if (!profiles) return null;
    const map = { all: profiles.length } as Record<RoomKey, number>;
    for (const d of DISCIPLINE_OPTIONS) {
      map[d] = profiles.filter((p) => p.discipline === d).length;
    }
    return map;
  }, [profiles]);

  const inDirectory = pathname.startsWith("/directory") || pathname.startsWith("/profile");
  const isActive = (href: string) =>
    (href === "/directory" && inDirectory) ||
    (href === "/dashboard" && (pathname.startsWith("/dashboard") || pathname.startsWith("/onboarding"))) ||
    (href === "/admin" && pathname.startsWith("/admin")) ||
    pathname === href;

  const directLinks = [
    { href: "/directory", label: "Directory" },
    ...(user?.role === "provider" ? [{ href: "/dashboard", label: "Dashboard" }] : []),
    ...(user?.role === "admin" ? [{ href: "/admin", label: "Review queue" }] : []),
  ];
  const showForStudios = !user || user.role === "customer";

  const mobileLinks = [
    { href: "/directory", label: "Directory" },
    { href: "/#disciplines", label: "Disciplines" },
    ...(showForStudios ? [{ href: "/#studios", label: "For studios" }] : []),
    ...(user?.role === "provider" ? [{ href: "/dashboard", label: "Studio dashboard" }] : []),
    ...(user?.role === "admin" ? [{ href: "/admin", label: "Review queue" }] : []),
  ];

  const triggerClass = (active: boolean) =>
    cn(
      "relative flex cursor-pointer items-center gap-1 rounded-full px-4 py-2 text-[13px] font-medium transition-[color,background-color,box-shadow] duration-200",
      active
        ? "bg-white text-ink shadow-glass-soft"
        : "text-ink-soft hover:bg-white/50 hover:text-ink"
    );

  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
        <div
          ref={headerRef}
          className="relative mx-auto max-w-[1500px]"
          onPointerEnter={clearCloseTimer}
          onPointerLeave={() => {
            if (openMenu) scheduleClose();
          }}
          onBlurCapture={(e) => {
            const next = e.relatedTarget as Node | null;
            if (next && headerRef.current && !headerRef.current.contains(next)) closeMenuNow();
          }}
        >
          {/* Floating pill */}
          <div className="glass-strong flex h-14 items-center justify-between gap-3 rounded-full pl-2 pr-2 sm:pl-3 sm:pr-2.5">
            <Link
              href="/"
              onClick={closeAll}
              className="flex items-center gap-2.5 rounded-full focus-visible:outline-offset-4"
              aria-label="DesignBase — home"
            >
              <Wordmark />
            </Link>

            <nav
              aria-label="Primary"
              className="hidden items-center gap-0.5 rounded-full bg-white/35 p-1 md:flex"
            >
              <button
                ref={(node) => {
                  triggerRefs.current.explore = node;
                }}
                type="button"
                aria-expanded={openMenu === "explore"}
                aria-controls="nav-mega-explore"
                onClick={() => handleTriggerClick("explore")}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") hoverOpen("explore");
                }}
                className={triggerClass(openMenu === "explore")}
              >
                Explore
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-300",
                    openMenu === "explore" && "rotate-180"
                  )}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>

              {directLinks.map((l) => {
                const active = isActive(l.href);
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={closeAll}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-300",
                      active ? "text-white" : "text-ink-soft hover:bg-white/50 hover:text-ink"
                    )}
                  >
                    {active &&
                      (reduce ? (
                        <span className="absolute inset-0 rounded-full bg-ink" aria-hidden="true" />
                      ) : (
                        <motion.span
                          layoutId="nav-pill"
                          className="absolute inset-0 rounded-full bg-ink"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          aria-hidden="true"
                        />
                      ))}
                    <span className="relative z-10">{l.label}</span>
                  </Link>
                );
              })}

              {showForStudios && (
                <button
                  ref={(node) => {
                    triggerRefs.current["for-studios"] = node;
                  }}
                  type="button"
                  aria-expanded={openMenu === "for-studios"}
                  aria-controls="nav-mega-for-studios"
                  onClick={() => handleTriggerClick("for-studios")}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") hoverOpen("for-studios");
                  }}
                  className={triggerClass(openMenu === "for-studios")}
                >
                  For studios
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform duration-300",
                      openMenu === "for-studios" && "rotate-180"
                    )}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
              )}
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {user ? (
                <div ref={accountRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      closeMenuNow();
                      setAccountOpen((v) => !v);
                    }}
                    aria-expanded={accountOpen}
                    aria-haspopup="menu"
                    aria-label={`Account menu — ${user.name}, ${roleLabel(user.role)}`}
                    className="glass-chip flex cursor-pointer items-center gap-2 rounded-full py-1.5 pl-1.5 pr-2.5 text-[13px] font-medium text-ink"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-[11px] font-semibold tracking-wide text-white">
                      {initialsOf(user.name)}
                    </span>
                    <span className="hidden max-w-[130px] truncate lg:block">{user.name}</span>
                    <ChevronDown
                      className={cn(
                        "hidden h-3.5 w-3.5 text-ink-soft transition-transform duration-300 sm:block",
                        accountOpen && "rotate-180"
                      )}
                      strokeWidth={1.75}
                    />
                  </button>

                  <AnimatePresence>
                    {accountOpen && (
                      <motion.div
                        role="menu"
                        aria-label="Account"
                        initial={reduce ? false : { opacity: 0, y: -6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
                        transition={
                          reduce ? { duration: 0.01 } : { type: "spring", stiffness: 320, damping: 28 }
                        }
                        className="glass-strong absolute right-0 top-[calc(100%+10px)] w-64 origin-top-right rounded-card p-2"
                      >
                        <div className="px-3 pb-2 pt-2">
                          <p className="truncate text-sm font-semibold leading-tight">{user.name}</p>
                          <p className="meta mt-1 truncate">{roleLabel(user.role)}</p>
                          <p className="mt-0.5 truncate text-xs text-ink-soft">{user.email}</p>
                        </div>

                        <div className="space-y-0.5">
                          {user.role === "provider" && (
                            <>
                              <MenuLink
                                href="/dashboard"
                                icon={<LayoutDashboard className="h-4 w-4" strokeWidth={1.75} />}
                                label="Studio dashboard"
                                onClick={() => setAccountOpen(false)}
                              />
                              <MenuLink
                                href="/onboarding/1"
                                icon={<PencilLine className="h-4 w-4" strokeWidth={1.75} />}
                                label="Edit my portfolio"
                                onClick={() => setAccountOpen(false)}
                              />
                            </>
                          )}
                          {user.role === "admin" && (
                            <MenuLink
                              href="/admin"
                              icon={<ShieldCheck className="h-4 w-4" strokeWidth={1.75} />}
                              label="Review queue"
                              onClick={() => setAccountOpen(false)}
                            />
                          )}
                          <MenuLink
                            href="/directory"
                            icon={<ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />}
                            label="Browse studios"
                            onClick={() => setAccountOpen(false)}
                          />
                        </div>

                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleSignOut}
                          className="mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-full px-3 py-2.5 text-left text-[13px] font-medium text-ink transition-colors hover:bg-white/70"
                        >
                          <LogOut className="h-4 w-4 text-ink-soft" strokeWidth={1.75} />
                          Sign out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <>
                  <Link
                    href="/signin"
                    onClick={closeAll}
                    className="rounded-full px-3.5 py-2 text-[13px] font-medium text-ink-soft transition-colors duration-200 hover:bg-white/60 hover:text-ink"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/signup?role=studio"
                    onClick={closeAll}
                    className="group hidden items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[13px] font-medium text-white transition-[transform,background-color] duration-300 ease-out-soft hover:-translate-y-0.5 hover:bg-accent sm:inline-flex"
                  >
                    Add a studio
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      strokeWidth={1.75}
                    />
                  </Link>
                </>
              )}

              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label="Open menu"
                className="glass-chip flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-ink md:hidden"
              >
                <Menu className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* Desktop mega panel */}
          <AnimatePresence>
            {openMenu && (
              <motion.div
                key="nav-panel"
                initial={reduce ? false : { opacity: 0, y: -10, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.985 }}
                transition={
                  reduce ? { duration: 0.01 } : { type: "spring", stiffness: 300, damping: 30, mass: 0.8 }
                }
                onPointerEnter={clearCloseTimer}
                className={cn(
                  "absolute top-full z-50 hidden origin-top pt-2 md:block",
                  openMenu === "explore"
                    ? "inset-x-0"
                    : "inset-x-0 mx-auto w-[min(760px,100%)]"
                )}
              >
                <div
                  id={`nav-mega-${openMenu}`}
                  role="region"
                  aria-label={openMenu === "explore" ? "Explore studios" : "For studios"}
                  className="glass-strong max-h-[calc(100vh-6rem)] overflow-y-auto rounded-[28px] p-2"
                >
                  {openMenu === "explore" ? (
                    <ExplorePanel
                      profiles={profiles}
                      counts={counts}
                      activeRoom={activeRoom}
                      onActiveRoom={setActiveRoom}
                      onNavigate={closeAll}
                    />
                  ) : (
                    <ForStudiosPanel onNavigate={closeAll} />
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Mobile sheet */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.01 : 0.25 }}
            className="fixed inset-0 z-50 bg-ink/25 p-3 backdrop-blur-md md:hidden"
          >
            <motion.div
              initial={reduce ? false : { y: 28, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { y: 18, opacity: 0 }}
              transition={
                reduce ? { duration: 0.01 } : { type: "spring", stiffness: 260, damping: 26 }
              }
              className="glass-strong flex h-full flex-col overflow-y-auto rounded-panel p-4"
            >
              <div className="flex items-center justify-between px-1">
                <Link
                  href="/"
                  onClick={closeAll}
                  className="flex items-center gap-2.5"
                  aria-label="DesignBase — home"
                >
                  <Wordmark />
                </Link>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="glass-chip flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-ink"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>

              {user && (
                <div className="mt-5 flex items-center gap-3 rounded-tile bg-white/45 px-4 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white">
                    {initialsOf(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold leading-tight">{user.name}</p>
                    <p className="meta mt-0.5">{roleLabel(user.role)}</p>
                  </div>
                </div>
              )}

              <nav aria-label="Mobile" className="mt-5 flex flex-col gap-2">
                {mobileLinks.map((l, i) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={closeAll}
                    className="glass-soft lift flex items-center gap-3 rounded-tile px-4 py-4"
                  >
                    <span className="meta tabular w-6">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-display text-[22px] leading-none">{l.label}</span>
                    <ArrowUpRight className="ml-auto h-4 w-4 text-ink-soft" strokeWidth={1.75} />
                  </Link>
                ))}
              </nav>

              <div className="mt-5 rounded-tile bg-white/45 p-3">
                <p className="meta px-1">Browse by room</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {DISCIPLINE_OPTIONS.map((d) => {
                    const meta = ROOM_META[d];
                    const Icon = meta.icon;
                    const count = counts ? counts[d] : null;
                    return (
                      <Link
                        key={d}
                        href={meta.href}
                        onClick={closeAll}
                        className="glass-soft flex items-center gap-2 rounded-2xl px-2.5 py-2.5"
                      >
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] text-white"
                          style={{ backgroundColor: meta.tile }}
                          aria-hidden="true"
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.75} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[12.5px] font-medium leading-tight">{d}</span>
                          <span className="meta tabular mt-0.5 block text-[11px] leading-none">
                            {count === null ? "…" : `${count} ${count === 1 ? "studio" : "studios"}`}
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="mt-auto space-y-2 pt-8">
                {user ? (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="glass-chip flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-medium text-ink"
                  >
                    <LogOut className="h-4 w-4" strokeWidth={1.75} />
                    Sign out
                  </button>
                ) : (
                  <>
                    <Link
                      href="/signup?role=studio"
                      onClick={closeAll}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-4 text-sm font-medium text-white"
                    >
                      Create a studio account
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                    </Link>
                    <Link
                      href="/signin"
                      onClick={closeAll}
                      className="glass-chip flex w-full items-center justify-center rounded-full px-6 py-4 text-sm font-medium text-ink"
                    >
                      Sign in
                    </Link>
                  </>
                )}
                <p className="meta pt-2 text-center">
                  Independent studios — interiors, architecture, interface, illustration
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function MenuLink({
  href,
  icon,
  label,
  onClick,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      className="flex items-center gap-2.5 rounded-full px-3 py-2.5 text-[13px] font-medium text-ink transition-colors hover:bg-white/70"
    >
      <span className="text-ink-soft">{icon}</span>
      {label}
    </Link>
  );
}
