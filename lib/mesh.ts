/**
 * Load the precomputed fsaverage5 mesh + atlas shipped as static assets in /public.
 * (Generated once by the Colab notebook's step 6.)
 */
import type { BufferGeometry } from "three";
import * as THREE from "three";

export type AtlasJSON = {
  metadata: Record<string, { full: string; desc: string }>;
  rois: Record<string, number[]>;   // ROI name → vertex indices (into the concatenated mesh)
};

export type MeshJSON = {
  vertices: number[];   // flat [x,y,z,...]
  faces: number[];      // flat [i,j,k,...]
  n_vertices: number;
  n_faces: number;
  n_lh: number;
};

let meshCache: { geom: BufferGeometry; json: MeshJSON } | null = null;
let atlasCache: AtlasJSON | null = null;

export async function loadMesh(): Promise<{ geom: BufferGeometry; json: MeshJSON }> {
  if (meshCache) return meshCache;
  const res = await fetch("/fsaverage5_mesh.json", { cache: "force-cache" });
  if (!res.ok) throw new Error("Could not load fsaverage5_mesh.json — generate it from the notebook and drop it in /public.");
  const json: MeshJSON = await res.json();

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(json.vertices), 3));
  geom.setIndex(new THREE.BufferAttribute(new Uint32Array(json.faces), 1));
  // Placeholder colors — updated every frame from activation data
  geom.setAttribute("color", new THREE.BufferAttribute(new Float32Array(json.n_vertices * 3), 3));
  geom.computeVertexNormals();

  // Center + scale to fit unit sphere-ish
  geom.computeBoundingSphere();
  const bs = geom.boundingSphere!;
  geom.translate(-bs.center.x, -bs.center.y, -bs.center.z);
  const scale = 1 / bs.radius;
  geom.scale(scale, scale, scale);

  meshCache = { geom, json };
  return meshCache;
}

export async function loadAtlas(): Promise<AtlasJSON> {
  if (atlasCache) return atlasCache;
  const res = await fetch("/atlas.json", { cache: "force-cache" });
  if (!res.ok) throw new Error("Could not load atlas.json — generate it from the notebook and drop it in /public.");
  atlasCache = await res.json();
  return atlasCache!;
}

/** Build a vertex → [roiName | null] index map for fast hit-testing on click. */
export function buildVertexRoiMap(n_vertices: number, atlas: AtlasJSON): (string | null)[] {
  const out: (string | null)[] = new Array(n_vertices).fill(null);
  for (const [roi, verts] of Object.entries(atlas.rois)) {
    for (const v of verts) if (v >= 0 && v < n_vertices) out[v] = roi;
  }
  return out;
}
