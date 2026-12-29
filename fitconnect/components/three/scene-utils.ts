export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export const smooth = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

/** Progress of `value` through the range [from, to], eased. */
export const span = (value: number, from: number, to: number) => smooth((value - from) / (to - from));

/** Reads a theme colour from globals.css so 3D materials follow the site palette. */
export const token = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#ffffff";

export function hasWebGL() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}
