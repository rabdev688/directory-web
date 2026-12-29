"use client";

import { useSyncExternalStore } from "react";
import { hasWebGL } from "@/components/three/scene-utils";

const QUERY = "(prefers-reduced-motion: reduce)";
let webgl: boolean | undefined;

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** True when the visitor's system asks for less motion. */
export function useStillMode() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}

/** False on the server and on devices that cannot draw 3D. */
export function useCanRender3D() {
  return useSyncExternalStore(
    () => () => {},
    () => (webgl ??= hasWebGL()),
    () => false
  );
}
