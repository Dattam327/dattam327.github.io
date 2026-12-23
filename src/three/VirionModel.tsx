// Virion v2 (1 m): per-part meshes exported from the Fusion model (mm, X forward, Y port, Z up).
// Blue Robotics T200 geometry is not redistributable, so the thrusters are simple stand-ins
// placed in the vendor model's bounding boxes.
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { suspend, preload } from "suspend-react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Group } from "three";
import partsJson from "../data/virion-parts.json";
import { meshInfoKey } from "../data/virion";

export interface ViewState {
  explode: number; // 0..1
  hullOpacity: number; // 1 = solid
  faired: boolean;
  selected: string | null;
}

type V3 = [number, number, number];
interface MeshPart { id: string; file: string; explode_mm: number[] }
type Look = { color: string; metal: number; rough: number; kind?: "hull" | "dome" | "fair" };

// Part meshes are bundled by Vite. In the preview build they are inlined (see vite.config.ts),
// because the preview host won't serve .glb files to fetch.
const MODEL_URLS = import.meta.glob("../assets/models/*.glb", { query: "?url", import: "default", eager: true }) as Record<string, string>;
const modelUrl = (file: string) => MODEL_URLS[`../assets/models/${file}`];

// Inlined meshes are decoded here and parsed directly: the preview host's security policy blocks fetch() on data: URLs.
async function loadMesh(url: string): Promise<Group> {
  const loader = new GLTFLoader();
  if (url.startsWith("data:")) {
    const bin = atob(url.slice(url.indexOf(",") + 1));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const gltf = await loader.parseAsync(bytes.buffer, "");
    return gltf.scene;
  }
  return (await loader.loadAsync(url)).scene;
}
const useMesh = (url: string) => suspend(() => loadMesh(url), ["virion-mesh", url]);
const PARTS = (partsJson as unknown as { parts: MeshPart[] }).parts;
const T200 = (partsJson as unknown as { t200_thrusters: { bbox_mm: number[][] }[] }).t200_thrusters;

function look(id: string): Look {
  if (id.startsWith("VH-01")) return { color: "#9aa0a8", metal: 0.55, rough: 0.4, kind: "hull" };
  if (id.startsWith("VH-04_front")) return { color: "#d6ebff", metal: 0, rough: 0.05, kind: "dome" };
  if (id.includes("screws") || id.startsWith("REF_bar30")) return { color: "#c4c8ce", metal: 0.8, rough: 0.3 };
  if (id.startsWith("VH-02") || id.startsWith("VH-03")) return { color: "#a3a8b0", metal: 0.6, rough: 0.35 };
  if (id.startsWith("VF-01") || id.startsWith("VF-02") || id.startsWith("VF-03")) return { color: "#1f2125", metal: 0.3, rough: 0.5 };
  if (id.startsWith("VF-04")) return { color: "#2b2d31", metal: 0, rough: 0.7 };
  if (id.startsWith("VF-05")) return { color: "#6a6f77", metal: 0.3, rough: 0.6 };
  if (id.startsWith("VF-06_foam")) return { color: "#d8d2c4", metal: 0, rough: 0.9 };
  if (id.startsWith("VF-06")) return { color: "#e8b500", metal: 0, rough: 0.55 };
  if (id.startsWith("VF-07") || id.startsWith("VF-08")) return { color: "#e8b500", metal: 0, rough: 0.55, kind: "fair" };
  if (id.startsWith("VC-01")) return { color: "#101113", metal: 0, rough: 0.8 };
  if (id.startsWith("REF_electronics")) return { color: "#2f6b48", metal: 0.1, rough: 0.6 };
  if (id.startsWith("VE")) return { color: "#b9bdc4", metal: 0.6, rough: 0.35 };
  return { color: "#888c92", metal: 0.3, rough: 0.5 };
}

interface Common { view: ViewState; hovered: string | null; setHovered: (k: string | null) => void; onSelect: (k: string) => void }

function Mat({ lk, view, active }: { lk: Look; view: ViewState; active: "sel" | "hov" | null }) {
  const transparent = lk.kind === "dome" || (lk.kind === "hull" && view.hullOpacity < 1);
  const opacity = lk.kind === "dome" ? 0.3 : lk.kind === "hull" ? view.hullOpacity : 1;
  return (
    <meshStandardMaterial
      color={lk.color}
      metalness={lk.metal}
      roughness={lk.rough}
      transparent={transparent}
      opacity={opacity}
      depthWrite={!transparent}
      side={THREE.DoubleSide}
      emissive={active === "sel" ? "#2f5d9a" : active === "hov" ? "#5a606a" : "#000000"}
      emissiveIntensity={active === "sel" ? 0.5 : active === "hov" ? 0.4 : 0}
    />
  );
}

function handlers(key: string, c: Common) {
  return {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); c.setHovered(key); document.body.style.cursor = "pointer"; },
    onPointerOut: () => { c.setHovered(null); document.body.style.cursor = ""; },
    onClick: (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); c.onSelect(key); },
  };
}

function GlbPart({ part, c }: { part: MeshPart; c: Common }) {
  const scene = useMesh(modelUrl(part.file));
  const geometries = useMemo(() => {
    const out: THREE.BufferGeometry[] = [];
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        const g = m.geometry.clone();
        g.applyMatrix4(m.matrixWorld);
        if (!g.getAttribute("normal")) g.computeVertexNormals();
        out.push(g);
      }
    });
    return out;
  }, [scene]);
  const lk = look(part.id);
  const key = meshInfoKey(part.id);
  const { view } = c;
  const active = view.selected === key ? "sel" : c.hovered === key ? "hov" : null;
  const visible = lk.kind === "fair" ? view.faired : true;
  const e = view.explode;
  const ex = part.explode_mm;
  // a see-through hull must not catch clicks meant for the sled inside it
  const pickable = !(lk.kind === "hull" && view.hullOpacity < 0.5);
  const transparent = lk.kind === "dome" || (lk.kind === "hull" && view.hullOpacity < 1);
  return (
    <group visible={visible} position={[ex[0] * e, ex[1] * e, ex[2] * e]}>
      {geometries.map((g, i) => (
        <mesh key={i} geometry={g} castShadow={!transparent} renderOrder={transparent ? 2 : 0} {...(pickable && visible ? handlers(key, c) : {})}>
          <Mat lk={lk} view={view} active={active} />
        </mesh>
      ))}
    </group>
  );
}

// stand-in thruster (duct ring plus hub) placed in the vendor model's bounding box
function Thruster({ bbox, c }: { bbox: number[][]; c: Common }) {
  const [lo, hi] = bbox;
  const size = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]];
  const axisX = size[0] < size[2]; // aft pair thrusts along X, mid pair along Z
  const len = Math.min(size[0], size[2]);
  const along = axisX ? (lo[0] + hi[0]) / 2 : (lo[2] + hi[2]) / 2;
  const geos = useMemo(() => {
    const duct = new THREE.LatheGeometry(
      ([[-len / 2, 40], [-len / 2, 48.6], [len / 2 - 20, 48.6], [len / 2 - 20, 44], [-len / 2, 40]] as [number, number][]).map(([x, r]) => new THREE.Vector2(r, x)), 48);
    const hub = new THREE.LatheGeometry(
      ([[-len / 2, 0], [-len / 2, 14], [-len / 2 + 15, 20], [len / 2 - 10, 20], [len / 2, 0]] as [number, number][]).map(([x, r]) => new THREE.Vector2(r, x)), 32);
    return [duct, hub];
  }, [len]);
  const key = "T200";
  const active = c.view.selected === key ? "sel" : c.hovered === key ? "hov" : null;
  const side = (lo[1] + hi[1]) / 2 > 0 ? 1 : -1;
  const e = c.view.explode;
  const pos: V3 = axisX ? [along, side * (163 + 140 * e), 0] : [330, side * (163 + 140 * e), along];
  // lathe axis is three.js Y (here model Y); turn it onto model X or model Z
  const rot: V3 = axisX ? [0, 0, -Math.PI / 2] : [Math.PI / 2, 0, 0];
  return (
    <group position={pos} rotation={rot}>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g} castShadow {...handlers(key, c)}>
          <Mat lk={{ color: "#2a2c31", metal: 0.2, rough: 0.5 }} view={c.view} active={active} />
        </mesh>
      ))}
    </group>
  );
}

// Callout anchors in model mm (assembled position) and which mesh's explode offset they follow.
const CALLOUTS: { key: string; text: string; sub: string; at: V3; follows: string }[] = [
  { key: "VH-04", text: "Acrylic dome", sub: "R82.5 x 6 mm", at: [700, 0, 60], follows: "VH-04_front_dome" },
  { key: "VF-07", text: "Nose fairing", sub: "ASA, from CFD", at: [660, 0, 92], follows: "VF-07_nose_ring" },
  { key: "VH-01", text: "6061-T6 hull", sub: "6 in ID, 1/8 in wall", at: [470, 0, 80], follows: "VH-01_hull_tube" },
  { key: "VF-01", text: "Clamp collars", sub: "x = 50, 280 mm", at: [280, 0, 110], follows: "VF-01_collar_x280" },
  { key: "T200", text: "T200 thrusters", sub: "stand-in shapes", at: [330, 163, 48], follows: "VF-03_arm_mid_port" },
  { key: "VH-03", text: "Rear cap", sub: "10 penetrators", at: [-24, 0, 97], follows: "VH-03_rear_end_cap" },
  { key: "VF-06", text: "Tail fairing", sub: "flooded, ASA", at: [-160, 0, 70], follows: "VF-06_tail_fairing" },
  { key: "VF-05", text: "Lead ballast", sub: "slides for trim", at: [600, 30, -133], follows: "VF-05_lead_ballast" },
];

export default function VirionModel({ view, onSelect, spin = false, labels = false }: { view: ViewState; onSelect: (k: string | null) => void; spin?: boolean; labels?: boolean }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const root = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (spin && root.current) root.current.rotation.y += dt * 0.18;
  });
  const c: Common = { view, hovered, setHovered, onSelect: (k) => onSelect(k) };
  return (
    <group ref={root}>
      {/* model mm, Z up -> three.js metres, Y up; centred on the vehicle */}
      <group rotation={[-Math.PI / 2, 0, 0]} scale={0.001}>
        <group position={[-237, 0, 12]}>
          {PARTS.map((p) => <GlbPart key={p.id} part={p} c={c} />)}
          {T200.map((t, i) => <Thruster key={i} bbox={t.bbox_mm} c={c} />)}
          {labels && CALLOUTS.filter((l) => view.faired || l.key !== "VF-07").map((l) => {
            const ex = PARTS.find((p) => p.id === l.follows)?.explode_mm ?? [0, 0, 0];
            const e = view.explode;
            return (
              <Html key={l.key} position={[l.at[0] + ex[0] * e, l.at[1] + ex[1] * e, l.at[2] + ex[2] * e]} zIndexRange={[10, 0]}>
                <button className={`lbl3d ${view.selected === l.key ? "on" : ""}`} onClick={() => onSelect(l.key)}>
                  {l.text}<small>{l.sub}</small>
                </button>
              </Html>
            );
          })}
        </group>
      </group>
    </group>
  );
}

PARTS.forEach((p) => preload(() => loadMesh(modelUrl(p.file)), ["virion-mesh", modelUrl(p.file)]));
