"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { OCCASION_OPTIONS, type Profile } from "@/lib/types";
import { getPublishedProfiles } from "@/lib/storage";

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

/* Four featured occasions form the diagonal staircase. */
const FEATURED = OCCASION_OPTIONS.slice(0, 4);
const TOTAL = FEATURED.length;

/* Staircase motion: one step every 2.8s, eased between 1, 0.2 (hover) and 0 (paused). */
const SECONDS_PER_STEP = 2.8;
const SPEED_FULL = 1;
const SPEED_HOVER = 0.2;
const SPEED_PAUSED = 0;
const SPEED_EASE = 5;

/* Eight blocks (four occasions twice) hide the wrap on standard screens.
   Wider or taller stages step up to 12 / 16 blocks so the jump stays off screen. */
const BLOCK_COUNTS = [8, 12, 16, 20, 24] as const;

/* Lumière-tuned print palette: espresso, terracotta, ochre and deep green with warm stripes. */
const OCCASION_TONES = [
  { bg: "#241d16", fg: "#d2b077" },
  { bg: "#9c4032", fg: "#efd8cc" },
  { bg: "#85572e", fg: "#eed2a0" },
  { bg: "#21564d", fg: "#c2d993" },
];

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/* Hydration-safe: the server snapshot is always "false" so SSR markup matches the first client render. */
function useReducedMotionPreference() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false
  );
}

function stairStep(width: number) {
  return Math.min(190, Math.max(100, width * 0.14));
}

/* At p = ±n/2 a wrapping block is fully off screen when either its horizontal
   or its vertical span clears the stage. Pick the first even block count that fits. */
function blockCountFor(width: number, height: number) {
  const s = stairStep(width);
  for (const count of BLOCK_COUNTS) {
    if ((count - 3) * s >= width - 0.5 || (count - 1) * s >= height - 0.5) return count;
  }
  return BLOCK_COUNTS[BLOCK_COUNTS.length - 1];
}

/**
 * Occasions — a full-bleed staircase of eight split image / colour-panel blocks.
 * A single requestAnimationFrame loop writes translate3d positions directly to
 * the blocks, moving them bottom-left to top-right edge to edge. Hover eases the
 * pace to 0.2, the pause control eases it to 0, and reduced motion starts paused.
 * The block nearest the centre updates the footer copy, CTA and link.
 */
export function Occasions() {
  const reduce = useReducedMotionPreference();
  const [pausedOverride, setPausedOverride] = useState<boolean | null>(null);
  const paused = pausedOverride === null ? reduce : pausedOverride;

  const [blockCount, setBlockCount] = useState<number>(BLOCK_COUNTS[0]);
  /* The active block is the one nearest the centre; at t = 0 that is index 4 for every
     even block count once t is shifted by half the added blocks. */
  const [activeBlock, setActiveBlock] = useState(4);
  const [profiles, setProfiles] = useState<Profile[] | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const blockRefs = useRef<Array<HTMLDivElement | null>>([]);
  const blockCountRef = useRef<number>(BLOCK_COUNTS[0]);

  /* Motion values live in refs; the rAF loop never triggers React renders for positions. */
  const tRef = useRef(0);
  const speedRef = useRef(1);
  const lastRef = useRef(0);
  const hoverRef = useRef(false);
  const pausedRef = useRef(false);
  const appliedCountRef = useRef<number>(BLOCK_COUNTS[0]);
  const activeBlockRef = useRef(4);
  const desiredCountRef = useRef<number>(BLOCK_COUNTS[0]);

  /* Keep the loop's pause target in sync with the button / reduced-motion state. */
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    blockCountRef.current = blockCount;
  }, [blockCount]);

  useEffect(() => {
    let cancelled = false;
    getPublishedProfiles()
      .then((p) => {
        if (!cancelled) setProfiles(p);
      })
      .catch(() => {
        if (!cancelled) setProfiles([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /* Re-read stage size on resize, orientation change and mobile footer height changes.
     Only switch the block count when the current count would wrap on screen. */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const measure = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (!width || !height) return;
      const next = blockCountFor(width, height);
      if (next !== desiredCountRef.current) {
        desiredCountRef.current = next;
        setBlockCount(next);
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  /* One rAF loop drives all blocks. Strict Mode's setup → cleanup → setup cycle
     cancels the first frame, so the staircase never runs at double speed. */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    pausedRef.current = pausedRef.current || window.matchMedia(REDUCED_MOTION_QUERY).matches;
    speedRef.current = pausedRef.current ? SPEED_PAUSED : SPEED_FULL;
    lastRef.current = performance.now();

    let raf = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastRef.current) / 1000));
      lastRef.current = now;

      const target = pausedRef.current ? SPEED_PAUSED : hoverRef.current ? SPEED_HOVER : SPEED_FULL;
      speedRef.current += (target - speedRef.current) * Math.min(1, dt * SPEED_EASE);
      tRef.current += (dt * speedRef.current) / SECONDS_PER_STEP;

      const blocks = blockRefs.current;
      const n = blockCountRef.current;
      if (n < 1) {
        raf = requestAnimationFrame(frame);
        return;
      }

      const countChanged = n !== appliedCountRef.current;
      if (countChanged) {
        /* Shifting t by half the added blocks keeps the visible staircase and active occasion steady. */
        tRef.current += (n - appliedCountRef.current) / 2;
        appliedCountRef.current = n;
      }

      /* Re-read W and H every frame so a resize lands immediately on the next paint. */
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      const s = stairStep(width);
      const t = tRef.current;

      let best = 0;
      let bestDist = Infinity;

      for (let i = 0; i < n; i++) {
        const el = blocks[i];
        if (!el) continue;
        const p = (((i + t) % n) + n) % n - n / 2;
        const x = width / 2 - 1.5 * s + p * s;
        const y = height / 2 - s / 2 - p * s;

        el.style.width = `${3 * s}px`;
        el.style.height = `${s}px`;
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;

        const dist = Math.abs(p);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      }

      /* State changes only when the centred block changes, so the footer copy, CTA
         label and link update in the same commit as the active class. */
      if (best !== activeBlockRef.current) {
        activeBlockRef.current = best;
        setActiveBlock(best);
      }

      if (stage.dataset.ready !== "true") stage.dataset.ready = "true";
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const meta = FEATURED[activeBlock % TOTAL];

  const count = useMemo(() => {
    if (profiles === null) return null;
    return profiles.filter((p) => p.occasions.includes(meta.label)).length;
  }, [profiles, meta.label]);

  function handlePointerEnter(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "touch") hoverRef.current = true;
  }

  function handlePointerLeave() {
    hoverRef.current = false;
  }

  function togglePaused() {
    setPausedOverride(!paused);
  }

  return (
    <section id="occasions" aria-labelledby="occasions-heading" className="occasion-shell">
      <div
        ref={stageRef}
        className="occasion-stage"
        aria-hidden="true"
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
      >
        {Array.from({ length: blockCount }, (_, index) => {
          const occasion = FEATURED[index % TOTAL];
          const tone = OCCASION_TONES[index % TOTAL];
          return (
            <div
              key={index}
              ref={(element) => {
                blockRefs.current[index] = element;
              }}
              className={index === activeBlock ? "occasion-block is-active" : "occasion-block"}
              style={{ "--bg": tone.bg, "--fg": tone.fg } as CSSProperties}
            >
              <span className="occasion-block-media">
                <Image
                  src={occasion.image}
                  alt=""
                  fill
                  sizes="(min-width: 820px) 380px, 200px"
                  className="object-cover"
                  draggable={false}
                />
              </span>
              <span className="occasion-block-panel">
                <span className="occasion-block-title">{occasion.label}</span>
              </span>
            </div>
          );
        })}
      </div>

      <div className="occasion-copy">
        <p className="eyebrow">01 · Occasions</p>
        <h2 id="occasions-heading">Start with the occasion.</h2>
        <p className="occasion-sub">
          Four ways to gather, each with its own short list of crews who do it best.
        </p>
      </div>

      <footer className="occasion-footer">
        <div className="occasion-footer-inner">
          <div className="occasion-footer-main">
            <motion.div
              key={meta.label}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 26, mass: 0.8 }}
              className="occasion-footer-info"
            >
              <p className="occasion-blurb">{meta.blurb}</p>
              <ul className="occasion-chips" aria-label="Typical disciplines">
                {meta.categories.map((category) => (
                  <li
                    key={category}
                    className="inline-flex items-center rounded-full border border-ink/12 bg-surface/70 px-2.5 py-1 font-mono text-[9.5px] leading-none text-ink-dim"
                  >
                    {category}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.p
              key={`${meta.label}-meta`}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
              className="occasion-meta tabular font-mono text-[10px] uppercase tracking-[0.16em] text-signal-deep"
            >
              {meta.index} / {String(TOTAL).padStart(2, "0")}
              <span className="mx-2 text-ink-mute" aria-hidden="true">
                ·
              </span>
              <span className="text-ink-dim">
                {count === null ? "…" : `${String(count).padStart(2, "0")} suppliers`}
              </span>
            </motion.p>

            <div className="occasion-footer-actions">
              <Link
                href={`/directory?occasion=${encodeURIComponent(meta.label)}`}
                className="pill-primary occasion-cta"
              >
                <motion.span
                  key={`${meta.label}-cta`}
                  initial={reduce ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 28, mass: 0.7 }}
                  className="inline-flex items-center gap-2"
                >
                  Explore {meta.label.toLowerCase()}
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                </motion.span>
              </Link>
              <button
                type="button"
                onClick={togglePaused}
                aria-pressed={paused}
                className="occasion-pause"
              >
                {paused ? (
                  <Play className="h-3 w-3 fill-current" strokeWidth={1.6} aria-hidden="true" />
                ) : (
                  <Pause className="h-3 w-3 fill-current" strokeWidth={1.6} aria-hidden="true" />
                )}
                <span>{paused ? "Play" : "Pause"}</span>
              </button>
            </div>
          </div>
        </div>
      </footer>
    </section>
  );
}
