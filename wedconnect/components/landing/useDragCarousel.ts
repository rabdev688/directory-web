"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useDragCarousel(cardSelector: string, cardGap: number) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ dragging: false, startX: 0, startScroll: 0, moved: false });

  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [progress, setProgress] = useState(0);
  const [visibleShare, setVisibleShare] = useState(1);

  const updateEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft >= el.scrollWidth - el.clientWidth - 4);
    const maxScroll = el.scrollWidth - el.clientWidth;
    setProgress(maxScroll <= 0 ? 0 : el.scrollLeft / maxScroll);
    setVisibleShare(el.scrollWidth <= 0 ? 1 : Math.min(1, el.clientWidth / el.scrollWidth));
  }, []);

  useEffect(() => {
    updateEdges();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateEdges, { passive: true });
    window.addEventListener("resize", updateEdges);
    return () => {
      el.removeEventListener("scroll", updateEdges);
      window.removeEventListener("resize", updateEdges);
    };
  }, [updateEdges]);

  const scrollByCard = useCallback(
    (dir: 1 | -1) => {
      const el = trackRef.current;
      if (!el) return;
      const card = el.querySelector<HTMLElement>(cardSelector);
      const step = card ? card.offsetWidth + cardGap : 184;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollBy({ left: dir * step, behavior: reduceMotion ? "auto" : "smooth" });
    },
    [cardSelector, cardGap],
  );

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollByCard(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollByCard(-1);
      }
    },
    [scrollByCard],
  );

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    const el = trackRef.current;
    if (!el || e.pointerType !== "mouse") return;
    e.preventDefault();
    dragState.current = { dragging: true, startX: e.clientX, startScroll: el.scrollLeft, moved: false };

    function onMove(ev: PointerEvent) {
      const state = dragState.current;
      if (!el || !state.dragging) return;
      const dx = ev.clientX - state.startX;
      if (Math.abs(dx) > 4) state.moved = true;
      el.scrollLeft = state.startScroll - dx;
    }
    function onUp() {
      dragState.current.dragging = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    }
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }, []);

  const onClickCapture = useCallback((e: React.MouseEvent) => {
    if (dragState.current.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
    dragState.current.moved = false;
  }, []);

  return {
    trackRef,
    atStart,
    atEnd,
    progress,
    visibleShare,
    scrollByCard,
    onKeyDown,
    onPointerDown,
    onClickCapture,
  };
}
