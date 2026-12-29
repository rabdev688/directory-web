"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { Barbell, PLATE_COUNT } from "./Barbell";
import { ChalkDust, StudioLight } from "./Studio";
import { clamp01 } from "./scene-utils";

function Rig({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const elapsed = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    function onMove(e: PointerEvent) {
      pointer.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      };
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, delta) => {
    if (!group.current || still) return;
    elapsed.current += Math.min(delta, 0.05);
    const t = elapsed.current;
    const g = group.current;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, 0.95 + pointer.current.x * 0.28, 3, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, pointer.current.y * 0.12, 3, delta);
    g.position.y = Math.sin(t * 0.9) * 0.05;
  });

  return (
    <group ref={group} rotation={[0, 0.95, 0]}>
      <group rotation-z={0.2}>
        <Barbell
          getLoad={() => (still ? PLATE_COUNT : clamp01((elapsed.current - 0.3) / 2.1) * PLATE_COUNT)}
          getSpin={() => elapsed.current * 0.25}
        />
      </group>
    </group>
  );
}

export default function HeroScene({ active, still }: { active: boolean; still: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.35, 5.4], fov: 32 }}
      frameloop={still ? "demand" : active ? "always" : "never"}
      gl={{ antialias: true, alpha: true }}
    >
      <StudioLight />
      <Rig still={still} />
      <ChalkDust />
    </Canvas>
  );
}
