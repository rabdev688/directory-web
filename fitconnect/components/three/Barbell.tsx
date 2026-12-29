"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { clamp01, easeOutCubic, token } from "./scene-utils";

const PLATES = [
  { kg: 25, radius: 0.45, width: 0.13, color: "--color-neon-lime", ink: "--color-bg-base" },
  { kg: 20, radius: 0.45, width: 0.11, color: "--color-bg-surface-raised", ink: "--color-text-primary" },
  { kg: 15, radius: 0.4, width: 0.09, color: "--color-neon-magenta", ink: "--color-bg-base" },
];

export const PLATE_COUNT = PLATES.length;
export const PLATE_RADIUS = PLATES[0].radius;

const SLEEVE_START = 1.32;

function plateProfile(radius: number, width: number) {
  const h = width / 2;
  const rim = radius * 0.82;
  const hub = radius * 0.3;
  const dish = h * 0.62;
  return [
    [0.055, -h],
    [hub, -h],
    [hub + 0.02, -dish],
    [rim, -dish],
    [rim + 0.02, -h],
    [radius - 0.015, -h],
    [radius, -h + 0.015],
    [radius, h - 0.015],
    [radius - 0.015, h],
    [rim + 0.02, h],
    [rim, dish],
    [hub + 0.02, dish],
    [hub, h],
    [0.055, h],
  ].map(([x, y]) => new THREE.Vector2(x, y));
}

function drawArcText(ctx: CanvasRenderingContext2D, text: string, radius: number, centre: number) {
  const widths = [...text].map((c) => ctx.measureText(c).width + 6);
  let angle = centre - widths.reduce((a, b) => a + b, 0) / radius / 2;
  [...text].forEach((char, i) => {
    const half = widths[i] / radius / 2;
    angle += half;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillText(char, 0, -radius);
    ctx.restore();
    angle += half;
  });
}

function plateLabel(kg: number, ink: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(256, 256);
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo") || "sans-serif";
  ctx.font = `800 52px ${family}`;
  drawArcText(ctx, "FITCONNECT", 178, 0);
  ctx.font = `800 64px ${family}`;
  drawArcText(ctx, `${kg} KG`, 174, Math.PI);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function Plate({ plate }: { plate: (typeof PLATES)[number] }) {
  const { geometry, label, color } = useMemo(
    () => ({
      geometry: new THREE.LatheGeometry(plateProfile(plate.radius, plate.width), 72),
      label: plateLabel(plate.kg, token(plate.ink)),
      color: token(plate.color),
    }),
    [plate]
  );
  const face = (plate.width / 2) * 0.62 + 0.002;

  return (
    <group rotation-z={-Math.PI / 2}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color={color} roughness={0.55} metalness={0.05} side={THREE.DoubleSide} />
      </mesh>
      {[1, -1].map((dir) => (
        <mesh key={dir} position-y={face * dir} rotation-x={(-Math.PI / 2) * dir}>
          <ringGeometry args={[plate.radius * 0.36, plate.radius * 0.82, 64]} />
          <meshBasicMaterial map={label} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      <mesh>
        <cylinderGeometry args={[0.1, 0.1, plate.width + 0.012, 40]} />
        <meshStandardMaterial color="#c9d3dd" roughness={0.25} metalness={1} />
      </mesh>
    </group>
  );
}

function Steel({ radius, length, x = 0, rough = 0.28 }: { radius: number; length: number; x?: number; rough?: number }) {
  return (
    <mesh position-x={x} rotation-z={Math.PI / 2}>
      <cylinderGeometry args={[radius, radius, length, 40]} />
      <meshStandardMaterial color="#c9d3dd" roughness={rough} metalness={1} />
    </mesh>
  );
}

/** `getLoad` returns how many plates are on each side, 0 to PLATE_COUNT; fractions are mid-slide. */
export function Barbell({ getLoad, getSpin }: { getLoad: () => number; getSpin?: () => number }) {
  const plates = useRef<(THREE.Group | null)[]>([]);

  const slots = useMemo(
    () =>
      [1, -1].flatMap((side) =>
        PLATES.map((plate, i) => {
          const before = PLATES.slice(0, i).reduce((sum, p) => sum + p.width + 0.012, 0);
          return { side, plate, index: i, x: SLEEVE_START + 0.06 + before + plate.width / 2 };
        })
      ),
    []
  );

  useFrame(() => {
    const load = getLoad();
    const spin = getSpin?.() ?? 0;
    slots.forEach((slot, i) => {
      const group = plates.current[i];
      if (!group) return;
      const t = clamp01(load - slot.index);
      group.visible = t > 0.001;
      group.position.x = slot.side * (slot.x + (1 - easeOutCubic(t)) * 2.4);
      group.rotation.x = spin + (1 - easeOutCubic(t)) * 3;
    });
  });

  return (
    <group>
      <Steel radius={0.028} length={SLEEVE_START * 2} rough={0.38} />
      {[1, -1].map((side) => (
        <group key={side}>
          <Steel radius={0.075} length={0.06} x={side * (SLEEVE_START + 0.02)} />
          <Steel radius={0.05} length={0.86} x={side * (SLEEVE_START + 0.43)} rough={0.2} />
        </group>
      ))}
      {slots.map((slot, i) => (
        <group
          key={`${slot.side}-${slot.plate.kg}`}
          ref={(el) => {
            plates.current[i] = el;
          }}
        >
          <Plate plate={slot.plate} />
        </group>
      ))}
    </group>
  );
}
