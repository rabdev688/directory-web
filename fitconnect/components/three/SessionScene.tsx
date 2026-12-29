"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Barbell, PLATE_COUNT, PLATE_RADIUS } from "./Barbell";
import { ChalkDust, StudioLight } from "./Studio";
import { span, token } from "./scene-utils";

export type ProgressSource = { get: () => number };

const LIFT_HEIGHT = 1.15;

export const loadAt = (p: number) =>
  PLATE_COUNT * (THREE.MathUtils.clamp((p - 0.2) / 0.17, 0, 1) - THREE.MathUtils.clamp((p - 0.84) / 0.12, 0, 1));

const liftAt = (p: number) => span(p, 0.42, 0.56) - span(p, 0.74, 0.82);

// Camera position and look-at target at the midpoint of each phase.
const SHOTS: { at: number; eye: [number, number, number]; look: [number, number, number] }[] = [
  { at: 0.05, eye: [-2.4, 1.7, 6.2], look: [-0.7, 0.55, 0] },
  { at: 0.3, eye: [4.3, 1.15, 3.1], look: [0.7, 0.42, 0] },
  { at: 0.5, eye: [-1.6, 0.5, 8], look: [-0.75, 1.35, 0] },
  { at: 0.7, eye: [5.6, 1.5, 1.7], look: [0.5, 0.9, 0.7] },
  { at: 0.95, eye: [-2.8, 2.7, 6], look: [-0.9, 0.35, 0] },
];

function shotAt(p: number, key: "eye" | "look", out: THREE.Vector3) {
  const next = SHOTS.findIndex((s) => s.at >= p);
  if (next === 0) return out.set(...SHOTS[0][key]);
  if (next === -1) return out.set(...SHOTS[SHOTS.length - 1][key]);
  const a = SHOTS[next - 1];
  const b = SHOTS[next];
  const t = span(p, a.at, b.at);
  return out.set(
    THREE.MathUtils.lerp(a[key][0], b[key][0], t),
    THREE.MathUtils.lerp(a[key][1], b[key][1], t),
    THREE.MathUtils.lerp(a[key][2], b[key][2], t)
  );
}

function Platform() {
  const line = token("--color-neon-lime");
  const edges = useMemo(
    () => [
      { pos: [0, 1.5], size: [5.6, 0.025] },
      { pos: [0, -1.5], size: [5.6, 0.025] },
      { pos: [2.8, 0], size: [0.025, 3.025] },
      { pos: [-2.8, 0], size: [0.025, 3.025] },
      { pos: [0.95, 0], size: [0.012, 3] },
      { pos: [-0.95, 0], size: [0.012, 3] },
    ],
    []
  );
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.004}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color={token("--color-bg-surface")} roughness={0.75} metalness={0.2} />
      </mesh>
      <gridHelper args={[40, 80, token("--color-border-subtle"), token("--color-border-subtle")]} />
      {edges.map((e, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[e.pos[0], 0.004, e.pos[1]]}>
          <planeGeometry args={[e.size[0], e.size[1]]} />
          <meshBasicMaterial color={line} transparent opacity={i < 4 ? 0.7 : 0.25} />
        </mesh>
      ))}
    </group>
  );
}

function Lift({ progress }: { progress: ProgressSource }) {
  const bar = useRef<THREE.Group>(null);
  const trails = useRef<(THREE.Mesh | null)[]>([]);
  const p = useRef(0);
  const eye = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, size, scene }, delta) => {
    p.current = THREE.MathUtils.damp(p.current, progress.get(), 7, Math.min(delta, 0.05));
    const lift = liftAt(p.current);
    const y = PLATE_RADIUS + lift * LIFT_HEIGHT;
    if (bar.current) bar.current.position.y = y;

    const trailOpacity = span(p.current, 0.44, 0.58) * (1 - span(p.current, 0.76, 0.84));
    trails.current.forEach((mesh) => {
      if (!mesh) return;
      const height = Math.max(0.001, y - PLATE_RADIUS);
      mesh.scale.y = height;
      mesh.position.y = PLATE_RADIUS + height / 2;
      (mesh.material as THREE.MeshBasicMaterial).opacity = trailOpacity;
    });

    shotAt(p.current, "eye", eye);
    shotAt(p.current, "look", look);
    // Portrait screens: step back and aim lower so the bar sits above the caption.
    const portrait = size.width < size.height;
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.near = portrait ? 13 : 6;
      scene.fog.far = portrait ? 28 : 15;
    }
    if (portrait) {
      eye.multiplyScalar(size.height / size.width > 1.5 ? 2 : 1.5);
      look.set(0, look.y - 0.8, 0);
    }
    camera.position.copy(eye);
    camera.lookAt(look);
  });

  return (
    <>
      <group ref={bar} position-y={PLATE_RADIUS}>
        <Barbell getLoad={() => loadAt(p.current)} />
      </group>
      {[2.24, -2.24].map((x, i) => (
        <mesh
          key={x}
          position-x={x}
          ref={(el) => {
            trails.current[i] = el;
          }}
        >
          <boxGeometry args={[0.02, 1, 0.02]} />
          <meshBasicMaterial color={token("--color-neon-lime")} transparent opacity={0} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}

export default function SessionScene({ active, progress }: { active: boolean; progress: ProgressSource }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: SHOTS[0].eye, fov: 34 }} frameloop={active ? "always" : "never"}>
      <color attach="background" args={[token("--color-bg-base")]} />
      <fog attach="fog" args={[token("--color-bg-base"), 6, 15]} />
      <StudioLight intensity={0.35} />
      <Platform />
      <Lift progress={progress} />
      <ChalkDust count={160} spread={6} />
    </Canvas>
  );
}
