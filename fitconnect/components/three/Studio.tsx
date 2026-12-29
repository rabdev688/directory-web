"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { token } from "./scene-utils";

/** Soft-box reflections for the steel, generated locally so no HDR file is downloaded. */
export function StudioLight({ intensity = 0.45 }: { intensity?: number }) {
  const get = useThree((s) => s.get);

  useEffect(() => {
    const { gl, scene } = get();
    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = intensity;
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
    };
  }, [get, intensity]);

  return (
    <>
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <pointLight position={[-4, 1.5, -2]} intensity={30} color={token("--color-neon-lime")} />
      <pointLight position={[4, 0.5, -2.5]} intensity={14} color={token("--color-neon-magenta")} />
    </>
  );
}

function hash(n: number) {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
}

export function ChalkDust({ count = 220, spread = 5 }: { count?: number; spread?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const array = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      array[i * 3] = (hash(i) - 0.5) * spread * 1.6;
      array[i * 3 + 1] = (hash(i + 500) - 0.5) * spread;
      array[i * 3 + 2] = (hash(i + 900) - 0.5) * spread;
    }
    return array;
  }, [count, spread]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.025;
    ref.current.rotation.x += delta * 0.008;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.014} color={token("--color-text-primary")} transparent opacity={0.45} depthWrite={false} />
    </points>
  );
}
