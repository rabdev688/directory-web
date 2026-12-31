"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { CATEGORY_OPTIONS, REGION_OPTIONS, type Category } from "@/lib/types";
import { CATEGORY_META } from "@/components/directory/categoryMeta";
import { cn } from "@/lib/utils";

type Panel = "category" | "region" | null;

/** Frosted two-field search centred over the hero photograph. */
export function HeroSearch() {
  const router = useRouter();
  const [category, setCategory] = useState<Category | "">("");
  const [region, setRegion] = useState("");
  const [panel, setPanel] = useState<Panel>(null);
  const [placement, setPlacement] = useState<{ up: boolean; maxHeight: number }>({ up: false, maxHeight: 360 });
  const rootRef = useRef<HTMLDivElement>(null);
  const firstTrigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!panel) return;
    const onPointer = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setPanel(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanel(null);
    };
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [panel]);

  // Keep the popover inside the visible viewport: flip above the search when
  // there is more room there, and cap its height to the available space.
  useEffect(() => {
    if (!panel) return;
    const update = () => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const gap = 12;
      const margin = 16;
      const below = window.innerHeight - rect.bottom - gap - margin;
      const above = rect.top - gap - margin;
      const up = below < 250 && above > below;
      const available = up ? above : below;
      setPlacement({ up, maxHeight: Math.max(140, Math.min(380, Math.floor(available))) });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [panel]);

  useEffect(() => {
    const onFocusSearch = () => {
      rootRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      setPanel("category");
      firstTrigger.current?.focus();
    };
    window.addEventListener("eb:focus-search", onFocusSearch);
    return () => window.removeEventListener("eb:focus-search", onFocusSearch);
  }, []);

  function submit() {
    setPanel(null);
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (region) params.set("region", region);
    const query = params.toString();
    router.push(query ? `/directory?${query}` : "/directory");
  }

  const triggerClass =
    "group/trigger flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 py-1.5 text-left sm:gap-3";
  const labelClass =
    "block font-mono text-[8.5px] font-medium uppercase tracking-[0.2em] text-[#ecd6b4]/85 sm:text-[9px]";
  const optionClass =
    "flex w-full cursor-pointer items-center gap-3 rounded-[14px] px-3 py-2.5 text-left transition-colors duration-150 hover:bg-ink/[0.045]";
  const popoverStyle: CSSProperties = {
    top: placement.up ? undefined : "calc(100% + 12px)",
    bottom: placement.up ? "calc(100% + 12px)" : undefined,
    maxHeight: placement.maxHeight,
  };

  return (
    <div ref={rootRef} className="relative z-50 mx-auto mt-7 w-full max-w-[560px] text-left sm:mt-8">
      <div className="flex items-center gap-1.5 rounded-[24px] border border-white/15 bg-[#150e08]/45 px-3 py-2 shadow-[0_30px_70px_-30px_rgba(6,4,2,0.85),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl sm:gap-4 sm:px-5 sm:py-2.5">
        <button
          ref={firstTrigger}
          type="button"
          onClick={() => setPanel((p) => (p === "category" ? null : "category"))}
          aria-expanded={panel === "category"}
          aria-haspopup="listbox"
          className={cn(triggerClass, "flex-[1.3]")}
        >
          <span className="min-w-0">
            <span className={labelClass}>Discipline</span>
            <span
              className={cn(
                "mt-0.5 block truncate text-[13.5px] font-medium transition-colors sm:text-[14.5px]",
                category ? "text-[#f8f3ea]" : "text-[#f8f3ea]/65 group-hover/trigger:text-[#f8f3ea]"
              )}
            >
              {category || "Any discipline"}
            </span>
          </span>
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 shrink-0 text-[#f8f3ea]/55 transition-transform duration-300",
              panel === "category" && "rotate-180"
            )}
            strokeWidth={1.7}
            aria-hidden="true"
          />
        </button>

        <span className="h-9 w-px shrink-0 bg-white/15" aria-hidden="true" />

        <button
          type="button"
          onClick={() => setPanel((p) => (p === "region" ? null : "region"))}
          aria-expanded={panel === "region"}
          aria-haspopup="listbox"
          className={triggerClass}
        >
          <span className="min-w-0">
            <span className={labelClass}>Region</span>
            <span
              className={cn(
                "mt-0.5 block truncate text-[13.5px] font-medium transition-colors sm:text-[14.5px]",
                region ? "text-[#f8f3ea]" : "text-[#f8f3ea]/65 group-hover/trigger:text-[#f8f3ea]"
              )}
            >
              {region || "Anywhere"}
            </span>
          </span>
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 shrink-0 text-[#f8f3ea]/55 transition-transform duration-300",
              panel === "region" && "rotate-180"
            )}
            strokeWidth={1.7}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={submit}
          aria-label="Search suppliers"
          className="group ml-0.5 inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#f8f3ea] text-ink shadow-[0_16px_30px_-16px_rgba(0,0,0,0.8)] ring-1 ring-inset ring-white/60 transition-[background-color,transform,box-shadow] duration-300 ease-stage hover:bg-white hover:shadow-[0_18px_34px_-14px_rgba(0,0,0,0.85)] active:scale-95 sm:ml-1 sm:h-11 sm:w-11"
        >
          <ArrowRight
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
            strokeWidth={1.9}
            aria-hidden="true"
          />
        </button>
      </div>

      {panel === "category" && (
        <div
          role="listbox"
          aria-label="Choose a discipline"
          style={popoverStyle}
          className="veil-strong absolute left-0 right-0 z-50 overflow-y-auto rounded-[22px] p-2 sm:w-[430px]"
        >
          <button
            type="button"
            role="option"
            aria-selected={category === ""}
            onClick={() => {
              setCategory("");
              setPanel(null);
            }}
            className={cn(optionClass, category === "" && "bg-ink/[0.045]")}
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] font-medium text-ink">Any discipline</span>
              <span className="mt-0.5 block text-xs text-ink-dim">See every reviewed supplier</span>
            </span>
            {category === "" && <Check className="h-4 w-4 text-signal-deep" strokeWidth={2} aria-hidden="true" />}
          </button>
          {CATEGORY_OPTIONS.map((c) => {
            const meta = CATEGORY_META[c];
            const Icon = meta.icon;
            const active = category === c;
            return (
              <button
                key={c}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setCategory(c);
                  setPanel(null);
                }}
                className={cn(optionClass, active && "bg-ink/[0.045]")}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-surface text-ink-dim">
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13.5px] font-medium text-ink">{c}</span>
                  <span className="mt-0.5 block text-xs text-ink-dim">{meta.blurb}</span>
                </span>
                {active && <Check className="h-4 w-4 shrink-0 text-signal-deep" strokeWidth={2} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}

      {panel === "region" && (
        <div
          role="listbox"
          aria-label="Choose a region"
          style={popoverStyle}
          className="veil-strong absolute left-0 right-0 z-50 overflow-y-auto rounded-[22px] p-2 sm:left-auto sm:right-0 sm:w-[400px]"
        >
          <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
            <button
              type="button"
              role="option"
              aria-selected={region === ""}
              onClick={() => {
                setRegion("");
                setPanel(null);
              }}
              className="flex cursor-pointer items-center justify-between rounded-[10px] px-3 py-2 text-left text-[13px] text-ink transition-colors duration-150 hover:bg-ink/[0.045]"
            >
              Anywhere
              {region === "" && <Check className="h-3.5 w-3.5 text-signal-deep" strokeWidth={2} aria-hidden="true" />}
            </button>
            {REGION_OPTIONS.map((r) => (
              <button
                key={r}
                type="button"
                role="option"
                aria-selected={region === r}
                onClick={() => {
                  setRegion(r);
                  setPanel(null);
                }}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-2 rounded-[10px] px-3 py-2 text-left text-[13px] transition-colors duration-150 hover:bg-ink/[0.045]",
                  region === r ? "bg-ink/[0.045] text-ink" : "text-ink-dim hover:text-ink"
                )}
              >
                <span className="truncate">{r}</span>
                {region === r && <Check className="h-3.5 w-3.5 shrink-0 text-signal-deep" strokeWidth={2} aria-hidden="true" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
