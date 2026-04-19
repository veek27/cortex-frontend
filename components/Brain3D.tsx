"use client";

/**
 * Interactive 3D cortex.
 *
 * - Loads the fsaverage5 mesh (shipped as a static JSON asset)
 * - Colors each vertex per the current activation frame (quantized uint8 → float)
 * - Spawns glowing "pins" on the anatomical centroid of each ROI with hover labels
 */
import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AtlasJSON, MeshJSON, buildVertexRoiMap, loadAtlas, loadMesh } from "@/lib/mesh";

type BrainProps = {
  /** flat uint8 activations, length n_timesteps * n_vertices */
  activationsQ8: Uint8Array;
  nTimesteps: number;
  nVertices: number;
  /** current frame [0, nTimesteps-1] */
  frame: number;
  /** active ROI (e.g. highlighted by an insight) */
  highlightedRoi?: string | null;
  /** called when a vertex / ROI is clicked */
  onPickRoi?: (roi: string | null) => void;
};

function BrainMesh({
  activationsQ8,
  nTimesteps,
  nVertices,
  frame,
  highlightedRoi,
  onPickRoi,
}: BrainProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [ready, setReady] = useState(false);
  const [meshData, setMeshData] = useState<{ json: MeshJSON; geom: THREE.BufferGeometry } | null>(null);
  const [atlas, setAtlas] = useState<AtlasJSON | null>(null);
  const vertexRoiRef = useRef<(string | null)[]>([]);

  useEffect(() => {
    let live = true;
    Promise.all([loadMesh(), loadAtlas()]).then(([m, a]) => {
      if (!live) return;
      setMeshData(m);
      setAtlas(a);
      vertexRoiRef.current = buildVertexRoiMap(m.json.n_vertices, a);
      setReady(true);
    });
    return () => { live = false; };
  }, []);

  // Write vertex colors from the current frame (interpolated between neighbors for smoothness)
  useFrame(() => {
    if (!meshData) return;
    const colorAttr = meshData.geom.getAttribute("color") as THREE.BufferAttribute;
    const arr = colorAttr.array as Float32Array;

    const t = Math.min(Math.max(frame, 0), nTimesteps - 1);
    const t0 = Math.floor(t);
    const t1 = Math.min(t0 + 1, nTimesteps - 1);
    const mix = t - t0;

    const baseCold = new THREE.Color("#2a2a55");
    const warm = new THREE.Color("#ff5cb1");
    const hot = new THREE.Color("#a78bff");
    const tmp = new THREE.Color();

    const strideA = t0 * nVertices;
    const strideB = t1 * nVertices;

    for (let v = 0; v < nVertices; v++) {
      const a = activationsQ8[strideA + v] / 255;
      const b = activationsQ8[strideB + v] / 255;
      const x = a * (1 - mix) + b * mix;

      // Two-stop gradient: cold → pink → violet as activation climbs
      if (x < 0.5) {
        tmp.copy(baseCold).lerp(warm, x * 2);
      } else {
        tmp.copy(warm).lerp(hot, (x - 0.5) * 2);
      }

      // Boost brightness on highlighted ROI
      if (highlightedRoi && vertexRoiRef.current[v] === highlightedRoi) {
        tmp.multiplyScalar(1.4);
        tmp.r = Math.min(tmp.r, 1);
        tmp.g = Math.min(tmp.g, 1);
        tmp.b = Math.min(tmp.b, 1);
      }

      arr[v * 3] = tmp.r;
      arr[v * 3 + 1] = tmp.g;
      arr[v * 3 + 2] = tmp.b;
    }
    colorAttr.needsUpdate = true;
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!ready) return;
    e.stopPropagation();
    const idx = e.face?.a;
    if (idx == null) return;
    const roi = vertexRoiRef.current[idx] ?? null;
    onPickRoi?.(roi);
  };

  if (!ready || !meshData) return null;

  return (
    <>
      <mesh
        ref={meshRef}
        geometry={meshData.geom}
        onClick={handleClick}
      >
        <meshStandardMaterial
          vertexColors
          roughness={0.6}
          metalness={0.15}
          emissive={"#120821"}
          emissiveIntensity={0.4}
        />
      </mesh>
      {atlas && <RoiPins atlas={atlas} mesh={meshData} highlightedRoi={highlightedRoi} />}
    </>
  );
}

function RoiPins({
  atlas,
  mesh,
  highlightedRoi,
}: {
  atlas: AtlasJSON;
  mesh: { geom: THREE.BufferGeometry; json: MeshJSON };
  highlightedRoi?: string | null;
}) {
  // Compute each ROI centroid once
  const centroids = useMemo(() => {
    const pos = mesh.geom.getAttribute("position") as THREE.BufferAttribute;
    const out: Record<string, THREE.Vector3> = {};
    for (const [roi, verts] of Object.entries(atlas.rois)) {
      const c = new THREE.Vector3();
      let n = 0;
      for (const v of verts) {
        if (v < 0 || v >= pos.count) continue;
        c.x += pos.getX(v);
        c.y += pos.getY(v);
        c.z += pos.getZ(v);
        n++;
      }
      if (n > 0) {
        c.divideScalar(n);
        // Push the pin slightly outward from origin so labels don't intersect the mesh
        c.multiplyScalar(1.08);
        out[roi] = c;
      }
    }
    return out;
  }, [atlas, mesh]);

  return (
    <>
      {Object.entries(centroids).map(([roi, pos]) => (
        <Pin key={roi} name={roi} pos={pos} active={highlightedRoi === roi} atlas={atlas} />
      ))}
    </>
  );
}

function Pin({
  name, pos, active, atlas,
}: {
  name: string; pos: THREE.Vector3; active: boolean; atlas: AtlasJSON;
}) {
  const [hover, setHover] = useState(false);
  const meta = atlas.metadata[name];
  const visible = hover || active;

  return (
    <group position={pos}>
      <mesh
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); }}
        onPointerOut={() => setHover(false)}
      >
        <sphereGeometry args={[active ? 0.018 : 0.012, 12, 12]} />
        <meshBasicMaterial color={active ? "#ffffff" : "#a78bff"} />
      </mesh>
      {visible && (
        <Html center distanceFactor={6} position={[0, 0.05, 0]}>
          <div className="pointer-events-none min-w-[180px] max-w-[220px] rounded-lg border border-ink-700 bg-ink-900/95 px-3 py-2 text-left shadow-xl backdrop-blur-xl">
            <div className="font-mono text-[10px] uppercase tracking-wider text-accent-glow">{name}</div>
            {meta && (
              <>
                <div className="mt-0.5 text-xs font-medium text-white">{meta.full}</div>
                <div className="mt-1 text-[11px] leading-snug text-ink-300">{meta.desc}</div>
              </>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}

function AutoRotate({ enabled }: { enabled: boolean }) {
  const { camera } = useThree();
  useFrame((_, dt) => {
    if (!enabled) return;
    camera.position.x = camera.position.x * Math.cos(dt * 0.15) - camera.position.z * Math.sin(dt * 0.15);
    camera.position.z = camera.position.x * Math.sin(dt * 0.15) + camera.position.z * Math.cos(dt * 0.15);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export function Brain3D(props: BrainProps & { autoRotate?: boolean }) {
  const { autoRotate = false, ...rest } = props;
  return (
    <Canvas
      camera={{ position: [2.4, 0.4, 0], fov: 40 }}
      gl={{ antialias: true }}
      style={{ background: "transparent" }}
      dpr={[1, 1.6]}
    >
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 4, 2]} intensity={0.9} color="#e8d8ff" />
      <directionalLight position={[-3, -2, -2]} intensity={0.4} color="#5cc8ff" />
      <BrainMesh {...rest} />
      <OrbitControls
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.7}
        minDistance={1.6}
        maxDistance={4}
        autoRotate={autoRotate}
        autoRotateSpeed={0.6}
      />
    </Canvas>
  );
}
