"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import type { Discipline, Profile } from "@/lib/types";
import { DISCIPLINE_OPTIONS } from "@/lib/types";
import { GlassFolder } from "@/components/glass/GlassFolder";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { SplitText } from "@/components/effects/TextEffect";
import { cn } from "@/lib/utils";

const NOTES: Record<Discipline, string> = {
  "Interior Design": "Rooms you live in.",
  Architecture: "Buildings that hold their ground.",
  "UI/UX Design": "Screens that work.",
  Illustration: "Pictures that carry a page.",
};

const TINTS: Record<Discipline, string> = {
  "Interior Design": "rgba(37, 55, 216, 0.4)",
  Architecture: "rgba(255, 150, 80, 0.42)",
  "UI/UX Design": "rgba(36, 170, 160, 0.38)",
  Illustration: "rgba(226, 84, 122, 0.36)",
};

interface FolderData {
  discipline: Discipline;
  note: string;
  meta: string;
  count: number;
  images: string[];
  tint: string;
}

function circularOffset(i: number, active: number, n: number) {
  let offset = i - active;
  if (offset > n / 2) offset -= n;
  if (offset < -n / 2) offset += n;
  return offset;
}

export function FolderStage({ profiles }: { profiles: Profile[] | null }) {
  const reduce = useReducedMotion();
  const n = DISCIPLINE_OPTIONS.length;

  const folders: FolderData[] = useMemo(
    () =>
      DISCIPLINE_OPTIONS.map((d) => {
        const studios = (profiles ?? []).filter((p) => p.discipline === d);
        const pool = [
          ...studios.map((s) => s.heroImageUrl),
          ...studios.flatMap((s) => s.projectGalleries.flatMap((g) => g.images)),
        ];
        const images = pool.filter((src, idx) => pool.indexOf(src) === idx).slice(0, 4);
        return {
          discipline: d,
          note: NOTES[d],
          meta: profiles ? `${String(studios.length).padStart(2, "0")} studios` : "— studios",
          count: studios.length,
          images,
          tint: TINTS[d],
        };
      }),
    [profiles]
  );

  const [active, setActive] = useState(0);
  const [viewer, setViewer] = useState<FolderData | null>(null);
  const [photo, setPhoto] = useState(0);
  const folderBtnRef = useRef<HTMLButtonElement>(null);
  const suppressClick = useRef(false);
  const wheelLock = useRef(0);

  const current = folders[active];

  const step = useCallback(
    (dir: number) => {
      setActive((a) => (a + dir + n) % n);
    },
    [n]
  );

  const openViewer = useCallback((folder: FolderData) => {
    if (folder.images.length === 0) return;
    setPhoto(0);
    setViewer(folder);
  }, []);

  const closeViewer = useCallback(() => {
    setViewer(null);
    folderBtnRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!viewer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeViewer();
      if (e.key === "ArrowRight") setPhoto((p) => (p + 1) % viewer.images.length);
      if (e.key === "ArrowLeft") setPhoto((p) => (p - 1 + viewer.images.length) % viewer.images.length);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [viewer, closeViewer]);

  function onWheel(e: React.WheelEvent<HTMLDivElement>) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return;
    const now = Date.now();
    if (now - wheelLock.current < 450) return;
    wheelLock.current = now;
    step(e.deltaX > 0 ? 1 : -1);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  }

  return (
    <section id="disciplines" className="relative scroll-mt-24">
      <div className="wrap pt-6 sm:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div>
            <p className="glass-chip meta inline-flex items-center gap-2 px-3.5 py-1.5 text-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Independent studios · {profiles ? profiles.length : "—"} on DesignBase
            </p>
            <h1 className="mt-5 font-display text-[clamp(2.5rem,7.4vw,6.6rem)] leading-[0.9] tracking-[-0.055em]">
              <SplitText text="Pick a room." />
              <br />
              <span className="text-ink-soft">
                <SplitText text="Open the work." delay={0.14} />
              </span>
            </h1>
          </div>
          <p className="meta hidden max-w-[24ch] text-right sm:block">
            Drag a folder, tap the dots, or press the arrow keys.
          </p>
        </div>
      </div>

      <div className="wrap mt-2 sm:mt-4">
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Disciplines"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onWheel={onWheel}
          className="relative rounded-[32px] focus-visible:outline-offset-4"
        >
          <div className="relative h-[540px] touch-pan-y select-none overflow-hidden sm:h-[620px]">
            {/* Counter */}
            <p className="glass-chip tabular absolute right-3 top-3 z-30 px-3.5 py-1.5 text-xs font-medium text-ink sm:right-5 sm:top-5">
              {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </p>

            {folders.map((f, i) => {
              const offset = circularOffset(i, active, n);
              const isActive = offset === 0;
              const hidden = Math.abs(offset) > 1;
              return (
                <div
                  key={f.discipline}
                  aria-hidden={!isActive}
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  style={{ zIndex: isActive ? 20 : 10 }}
                >
                  <motion.div
                    initial={false}
                    animate={{
                      x: `${offset * (hidden ? 52 : 66)}%`,
                      scale: isActive ? 1 : 0.8,
                      rotate: offset * 4,
                      opacity: hidden ? 0 : isActive ? 1 : 0.6,
                    }}
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 210, damping: 26, mass: 0.9 }}
                    className={cn(
                      "w-[min(82vw,420px)]",
                      isActive ? "pointer-events-auto" : "pointer-events-none"
                    )}
                  >
                    {isActive ? (
                      <motion.div
                        drag={reduce ? false : "x"}
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.22}
                        onDragStart={() => {
                          suppressClick.current = false;
                        }}
                        onDrag={(_, info) => {
                          if (Math.abs(info.offset.x) > 8) suppressClick.current = true;
                        }}
                        onDragEnd={(_, info) => {
                          if (info.offset.x < -70) step(1);
                          else if (info.offset.x > 70) step(-1);
                        }}
                        className="cursor-grab active:cursor-grabbing"
                      >
                        <button
                          ref={folderBtnRef}
                          type="button"
                          onClick={() => {
                            if (suppressClick.current) {
                              suppressClick.current = false;
                              return;
                            }
                            openViewer(f);
                          }}
                          aria-label={`Open the ${f.discipline} folder`}
                          className="block w-full cursor-pointer rounded-panel text-left focus-visible:outline-offset-4"
                        >
                          <GlassFolder
                            title={f.discipline}
                            note={f.note}
                            meta={f.meta}
                            images={f.images}
                            tint={f.tint}
                            active
                            sizes="(min-width: 640px) 420px, 82vw"
                          />
                        </button>
                      </motion.div>
                    ) : (
                      <GlassFolder
                        title={f.discipline}
                        note={f.note}
                        meta={f.meta}
                        images={f.images}
                        tint={f.tint}
                        sizes="(min-width: 640px) 420px, 82vw"
                      />
                    )}
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-2 flex flex-col-reverse items-center gap-5 sm:mt-4 sm:flex-row sm:justify-between">
          {current.count > 0 ? (
            <ArrowLink href={`/directory?discipline=${encodeURIComponent(current.discipline)}`} direction="right">
              See all {current.count} {current.discipline} studios
            </ArrowLink>
          ) : (
            <ArrowLink href="/directory" direction="right">
              Browse the directory
            </ArrowLink>
          )}

          <div className="glass-chip flex items-center gap-1.5 p-1.5" role="group" aria-label="Choose a discipline">
            {folders.map((f, i) => (
              <button
                key={f.discipline}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show ${f.discipline}`}
                aria-current={i === active ? "true" : undefined}
                className={cn(
                  "h-2.5 cursor-pointer rounded-full transition-[width,background-color] duration-500 ease-out-soft",
                  i === active ? "w-8 bg-ink" : "w-2.5 bg-ink/25 hover:bg-ink/50"
                )}
              />
            ))}
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {current.discipline}, {current.count} studios, {active + 1} of {n}
        </p>
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {viewer && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={`${viewer.discipline} — photos`}
                className="fixed inset-0 z-[88] flex items-center justify-center bg-ink/35 p-3 backdrop-blur-md sm:p-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0.01 : 0.25 }}
                onClick={closeViewer}
              >
                <motion.div
                  onClick={(e) => e.stopPropagation()}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }}
                  transition={reduce ? { duration: 0.01 } : { type: "spring", stiffness: 240, damping: 26, mass: 0.9 }}
                  className="glass-strong max-h-[92svh] w-full max-w-3xl overflow-y-auto rounded-panel p-4 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="meta">
                        {viewer.meta} · {viewer.discipline}
                      </p>
                      <h2 className="mt-1 font-display text-2xl leading-none sm:text-[28px]">{viewer.discipline}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={closeViewer}
                      autoFocus
                      aria-label="Close folder"
                      className="glass-chip flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink"
                    >
                      <X className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </div>

                  <div className="relative mt-4 aspect-[4/3] w-full overflow-hidden rounded-tile bg-stage-deep sm:aspect-[16/10]">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={viewer.images[photo]}
                        className="absolute inset-0"
                        initial={reduce ? false : { opacity: 0, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={reduce ? { duration: 0.01 } : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <Image
                          src={viewer.images[photo]}
                          alt={`${viewer.discipline} work ${photo + 1}`}
                          fill
                          sizes="(min-width: 768px) 720px, 92vw"
                          className="object-cover"
                        />
                      </motion.div>
                    </AnimatePresence>
                    <span className="glass-chip tabular absolute bottom-3 right-3 px-3 py-1 text-xs font-medium text-ink">
                      {String(photo + 1).padStart(2, "0")} / {String(viewer.images.length).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-end gap-2">
                      {viewer.images.map((src, idx) => (
                        <motion.button
                          key={`${src}-${idx}`}
                          type="button"
                          onClick={() => setPhoto(idx)}
                          aria-label={`Show photo ${idx + 1}`}
                          aria-current={idx === photo ? "true" : undefined}
                          animate={{
                            rotate: (idx - (viewer.images.length - 1) / 2) * 5,
                            y: idx === photo ? -6 : 0,
                          }}
                          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 22 }}
                          className={cn(
                            "relative h-14 w-14 cursor-pointer overflow-hidden rounded-[14px] shadow-glass-soft ring-2 transition-shadow sm:h-16 sm:w-16",
                            idx === photo ? "ring-accent" : "ring-white/80"
                          )}
                        >
                          <Image src={src} alt="" fill sizes="64px" className="object-cover" />
                        </motion.button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPhoto((p) => (p - 1 + viewer.images.length) % viewer.images.length)}
                        aria-label="Previous photo"
                        className="glass-chip flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-ink"
                      >
                        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhoto((p) => (p + 1) % viewer.images.length)}
                        aria-label="Next photo"
                        className="glass-chip flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-ink"
                      >
                        <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                      <Link
                        href={`/directory?discipline=${encodeURIComponent(viewer.discipline)}`}
                        className="group ml-1 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-white transition-[transform,background-color] duration-300 ease-out-soft hover:-translate-y-0.5 hover:bg-accent"
                      >
                        See all {viewer.count} studios
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
