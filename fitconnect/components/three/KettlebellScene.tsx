"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { ChalkDust, StudioLight } from "./Studio";
import { token } from "./scene-utils";

const BODY = 0.82;
const HANDLE_TOP = 1.5;

function useKettlebell() {
  return useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        [-0.42, 0.5],
        [-0.56, 0.88],
        [-0.52, 1.28],
        [-0.3, HANDLE_TOP],
        [0.3, HANDLE_TOP],
        [0.52, 1.28],
        [0.56, 0.88],
        [0.42, 0.5],
      ].map(([x, y]) => new THREE.Vector3(x, y, 0))
    );

    const profile: THREE.Vector2[] = [new THREE.Vector2(0, -0.7)];
    for (let i = 0; i <= 48; i++) {
      const angle = -Math.PI / 2 + (i / 48) * Math.PI;
      const y = Math.sin(angle) * BODY;
      if (y > -0.7) profile.push(new THREE.Vector2(Math.max(0.0001, Math.cos(angle) * BODY), y));
    }

    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 384;
    const ctx = canvas.getContext("2d")!;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo") || "sans-serif";
    ctx.fillStyle = token("--color-bg-base");
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 210px ${family}`;
    ctx.fillText("24", 256, 165);
    ctx.font = `800 62px ${family}`;
    ctx.fillText("KG", 256, 310);
    const label = new THREE.CanvasTexture(canvas);
    label.colorSpace = THREE.SRGBColorSpace;
    label.anisotropy = 8;

    return {
      handle: new THREE.TubeGeometry(curve, 80, 0.115, 20),
      body: new THREE.LatheGeometry(profile, 72),
      label,
    };
  }, []);
}

function Swing({ still }: { still: boolean }) {
  const pivot = useRef<THREE.Group>(null);
  const elapsed = useRef(0);
  const { handle, body, label } = useKettlebell();

  useFrame((_, delta) => {
    if (!pivot.current || still) return;
    elapsed.current += Math.min(delta, 0.05);
    const t = elapsed.current;
    pivot.current.rotation.z = Math.sin(t * 1.9) * 0.3;
    pivot.current.rotation.y = -0.35 + Math.sin(t * 0.7) * 0.35;
  });

  return (
    <group ref={pivot} position-y={1.35} rotation-y={-0.35}>
      <group position-y={-HANDLE_TOP}>
        <mesh geometry={body}>
          <meshStandardMaterial color={token("--color-neon-lime")} roughness={0.42} metalness={0.1} side={THREE.DoubleSide} />
        </mesh>
        <mesh geometry={handle}>
          <meshStandardMaterial color="#c9d3dd" roughness={0.3} metalness={1} />
        </mesh>
        {[1, -1].map((side) => (
          <mesh key={side} position={[side * 0.5, 0.72, 0]} rotation={[Math.PI / 2, side * 0.3, 0]}>
            <torusGeometry args={[0.118, 0.026, 14, 40]} />
            <meshStandardMaterial color={token("--color-neon-magenta")} roughness={0.5} />
          </mesh>
        ))}
        <mesh>
          <sphereGeometry args={[BODY + 0.004, 40, 40, Math.PI / 2 - 0.6, 1.2, Math.PI / 2 - 0.42, 0.9]} />
          <meshBasicMaterial map={label} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

export default function KettlebellScene({ active, still }: { active: boolean; still: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.35, 6.4], fov: 32 }}
      frameloop={still ? "demand" : active ? "always" : "never"}
      gl={{ antialias: true, alpha: true }}
    >
      <StudioLight />
      <Swing still={still} />
      <ChalkDust count={120} spread={4} />
    </Canvas>
  );
}
