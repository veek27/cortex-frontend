"use client";

/**
 * A decorative, slowly-rotating brain-ish particle field for the landing page.
 * Not the "real" brain — that one lives on the result page and uses the actual
 * fsaverage5 mesh. This is just atmosphere.
 */
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

function BrainCloud({ count = 2400, spread = 1.6 }: { count?: number; spread?: number }) {
  const ref = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Sample inside a flattened ellipsoid ~ brain shape
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = Math.cbrt(Math.random()) * spread;
      const x = r * Math.sin(phi) * Math.cos(theta) * 1.2;
      const y = r * Math.sin(phi) * Math.sin(theta) * 0.9;
      const z = r * Math.cos(phi) * 1.0;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;

      // Violet → pink gradient with sparse "hot" points
      const t = (y + spread) / (2 * spread);
      const hot = Math.random() < 0.04;
      const c = new THREE.Color().setHSL(hot ? 0.92 : 0.75 - 0.1 * t, 0.7, hot ? 0.7 : 0.55);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, [count, spread]);

  useFrame((state, dt) => {
    if (!ref.current) return;
    ref.current.rotation.y += dt * 0.05;
    ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.018}
        sizeAttenuation
        vertexColors
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export function AmbientBrain({ dense = false }: { dense?: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.2], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: "transparent" }}
    >
      <ambientLight intensity={0.5} />
      <BrainCloud count={dense ? 4200 : 2400} />
    </Canvas>
  );
}
