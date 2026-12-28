// F.L.O.O.R.: one GLB of TETRIX MAX kit parts at true size (mm, Z up, front is -Y), placed from photos.
// Joints turn about the axes in parts_and_joints.json (all about +X).
// The run replays the pick-and-place timeline from the 3D Builds model's "Shelve a block" scene as keyframed
// motion (no physics here), in a stand-in course scene.
import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Warehouse } from "./Warehouse";
import { FLOOR_PARTS, partCount, type FloorPart } from "../data/floor-parts";
import { suspend } from "suspend-react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import modelUrl from "../assets/floor_robot.glb?url";
import { Boundary } from "../components";

// Inlined in the preview build (data: URL), so decode it here instead of fetching it.
async function loadScene(url: string): Promise<THREE.Group> {
  const loader = new GLTFLoader();
  if (url.startsWith("data:")) {
    const bin = atob(url.slice(url.indexOf(",") + 1));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return (await loader.parseAsync(bytes.buffer, "")).scene;
  }
  return (await loader.loadAsync(url)).scene;
}

type V3 = [number, number, number];
type Joint = "shoulder" | "elbow" | "wrist" | "claw_front" | "claw_rear" | "idler" | "pinion" | "elbow_pinion" | "wheel_rl" | "wheel_rr";
// Pivot point (model mm, from parts_and_joints.json), parent pivot, and the parts that turn with it.
const CHAIN: { joint: Joint; at: V3; parent: Joint | null; parts: string[] }[] = [
  { joint: "shoulder", at: [0, -190, 252], parent: null, parts: ["upper_arm", "shoulder_gear_120", "elbow_motor", "elbow_mount", "elbow_axle"] },
  { joint: "elbow_pinion", at: [0, -269.577, 415.247], parent: "shoulder", parts: ["elbow_pinion_40"] },
  { joint: "elbow", at: [0, -331.704, 430.617], parent: "shoulder", parts: ["forearm", "elbow_gear_120", "wrist_servo"] },
  { joint: "wrist", at: [-96, -574.704, 430.617], parent: "elbow", parts: ["claw_plate", "claw_servo_front", "claw_servo_rear"] },
  { joint: "claw_front", at: [-98, -634.704, 430.617], parent: "wrist", parts: ["finger_front", "pad_front"] },
  { joint: "claw_rear", at: [-98, -514.704, 430.617], parent: "wrist", parts: ["finger_rear", "pad_rear"] },
  { joint: "idler", at: [0, -174, 173.744], parent: null, parts: ["shoulder_idler_80"] },
  { joint: "pinion", at: [0, -144, 136.114], parent: null, parts: ["shoulder_pinion_40"] },
  { joint: "wheel_rl", at: [0, 236.5, 48.8], parent: null, parts: ["rear_wheel_left", "rear_hub_left"] },
  { joint: "wheel_rr", at: [0, 236.5, 48.8], parent: null, parts: ["rear_wheel_right", "rear_hub_right"] },
];

// Degrees. Positive shoulder dips the arm forward; positive claw_front / negative claw_rear closes the claw.
interface Pose { shoulder: number; elbow: number; wrist: number; claw_front: number; claw_rear: number; wheel: number }
const ZERO: Pose = { shoulder: 0, elbow: 0, wrist: 0, claw_front: 0, claw_rear: 0, wheel: 0 };
const WHEEL_R = 48.8; // mm, TETRIX 4 in wheel

// Timeline from the "Shelve a block" scene: [start s, duration s, joint, target deg].
type Step = [number, number, keyof Pose, number];
const STEPS: Step[] = [
  [0.5, 0.8, "claw_front", -10], [0.5, 0.8, "claw_rear", 10],
  [1.5, 2, "shoulder", 46], [1.5, 2, "elbow", -16], [1.5, 2, "wrist", -30],
  [3.8, 0.6, "claw_front", 3], [3.8, 0.6, "claw_rear", -3],
  [5, 2, "shoulder", 0], [5, 2, "elbow", 0], [5, 2, "wrist", 0],
  [7.5, 2.5, "wheel", 470],
  [10.5, 1.5, "shoulder", 15], [10.5, 1.5, "elbow", -5], [10.5, 1.5, "wrist", -10],
  [12.3, 0.8, "claw_front", -10], [12.3, 0.8, "claw_rear", 10],
  [13.4, 1.5, "shoulder", 0], [13.4, 1.5, "elbow", 0], [13.4, 1.5, "wrist", 0],
  [13.4, 1.5, "claw_front", 0], [13.4, 1.5, "claw_rear", 0],
];
const RUN_LENGTH = 16;
const GRIP_T = 4.4; // claw closed on the block
const RELEASE_T = 12.6; // claw opening over the shelf
const CHAPTERS: [number, string][] = [[0.5, "Pick up the block"], [7.5, "Drive to the shelf"], [10.5, "Set it on the shelf"]];
const ease = (f: number) => f * f * (3 - 2 * f);
function poseAt(t: number): Pose {
  const p = { ...ZERO };
  for (const [ts, dur, j, to] of STEPS) {
    if (t <= ts) continue;
    const f = Math.min(1, (t - ts) / dur);
    p[j] = p[j] + (to - p[j]) * ease(f);
  }
  return p;
}

// Shelf under the claw at the release pose, after the drive (model mm); top at 190 mm.
const SHELF_AT: V3 = [-145, -1012, 0];
const SHELF_TOP = 190;

// Image-based lighting from three's procedural room, so the metal parts have something to reflect.
function Lighting() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.35;
    return () => { scene.environment = null; env.dispose(); pmrem.dispose(); };
  }, [gl, scene]);
  return null;
}

type Mode = "run" | "hand" | "parts";
interface Live { mode: Mode; t: number; pose: Pose; drag: THREE.Vector2; highlight: string[] | null }

function Scene({ live, onSizes, onDragging }: {
  live: React.MutableRefObject<Live>;
  onSizes: (s: Record<string, [number, number, number]>) => void;
  onDragging: (d: boolean) => void;
}) {
  const scene = suspend(() => loadScene(modelUrl), ["floor-robot", modelUrl]);
  const controls = useThree((s) => s.controls) as unknown as { enabled: boolean } | null;
  const built = useMemo(() => {
    const src = scene.clone(true);
    const robot = new THREE.Group();
    const pivots: Partial<Record<Joint, THREE.Group>> = {};
    const holders: Partial<Record<Joint, THREE.Group>> = {};
    for (const c of CHAIN) {
      const pivot = new THREE.Group();
      pivot.position.set(c.at[0], c.at[1], c.at[2]);
      const holder = new THREE.Group(); // undoes the pivot offset, so children keep their model coordinates
      holder.position.set(-c.at[0], -c.at[1], -c.at[2]);
      pivot.add(holder);
      (c.parent ? holders[c.parent]! : robot).add(pivot);
      pivots[c.joint] = pivot;
      holders[c.joint] = holder;
    }
    const home: Record<string, THREE.Group> = {};
    for (const c of CHAIN) for (const p of c.parts) home[p] = holders[c.joint]!;
    let block: THREE.Object3D | null = null;
    const meshes: Record<string, THREE.Mesh[]> = {};
    const sizes: Record<string, [number, number, number]> = {};
    for (const child of [...src.children]) {
      // "omni_left.part_36466_...[3]" arrives as "omni_leftpart_36466_..." (the loader drops the ".").
      const key = child.name.replace(/\.?part_\d+.*$/, "");
      const list: THREE.Mesh[] = meshes[key] ?? [];
      const box = new THREE.Box3();
      child.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        if (!m.geometry.attributes.normal) m.geometry.computeVertexNormals();
        m.castShadow = true;
        m.receiveShadow = true;
        const mat = (m.material as THREE.MeshStandardMaterial).clone(); // own material, so one part can be highlighted
        mat.userData.base = { color: mat.color.clone(), opacity: mat.opacity };
        m.material = mat;
        m.geometry.computeBoundingBox();
        box.union(m.geometry.boundingBox!);
        list.push(m);
      });
      meshes[key] = list;
      const sz = box.getSize(new THREE.Vector3()).multiply(child.scale);
      if (!sizes[key]) sizes[key] = [sz.x, sz.y, sz.z].map((v) => Math.round(v * 10) / 10).sort((x, y) => y - x) as [number, number, number];
      if (key === "block") { block = child; continue; }
      (home[key] ?? robot).add(child);
    }
    let blockRest = new THREE.Matrix4();
    if (block) {
      const b = block as THREE.Object3D;
      b.updateMatrix();
      blockRest = b.matrix.clone();
      b.matrixAutoUpdate = false;
    }
    return { robot, pivots, holders, meshes, sizes, block: block as THREE.Object3D | null, blockRest, gripOffset: null as THREE.Matrix4 | null, releaseMatrix: null as THREE.Matrix4 | null };
  }, [scene]);

  useEffect(() => onSizes(built.sizes), [built]);

  // Model coordinates throughout (mm, Z up). The robot group moves in -Y as the wheels roll.
  const apply = (p: Pose) => {
    const r = THREE.MathUtils.degToRad;
    const { pivots } = built;
    pivots.shoulder!.rotation.x = r(p.shoulder);
    pivots.elbow!.rotation.x = r(p.elbow);
    pivots.wrist!.rotation.x = r(p.wrist);
    pivots.claw_front!.rotation.x = r(p.claw_front);
    pivots.claw_rear!.rotation.x = r(p.claw_rear);
    pivots.idler!.rotation.x = r((-120 / 80) * p.shoulder);
    pivots.pinion!.rotation.x = r((120 / 40) * p.shoulder);
    pivots.elbow_pinion!.rotation.x = r((-120 / 40) * p.elbow);
    // The front omni wheels turn about Y, across the direction of travel, so they stay still and their rollers do the rolling.
    for (const w of ["wheel_rl", "wheel_rr"] as Joint[]) pivots[w]!.rotation.x = r(p.wheel);
    built.robot.position.y = -r(p.wheel) * WHEEL_R;
  };
  // The wrist (claw) frame in model coordinates.
  const clawMatrix = () => {
    const chain: THREE.Object3D[] = [];
    let n: THREE.Object3D | null = built.holders.wrist!;
    while (n) { chain.unshift(n); if (n === built.robot) break; n = n.parent; }
    const m = new THREE.Matrix4();
    for (const c of chain) { c.updateMatrix(); m.multiply(c.matrix); }
    return m;
  };

  useEffect(() => {
    const b = built.block;
    if (!b) return;
    // Block pose relative to the claw when it closes, and where it comes to rest on the shelf.
    apply(poseAt(GRIP_T));
    built.gripOffset = clawMatrix().invert().multiply(built.blockRest);
    apply(poseAt(RELEASE_T));
    const m = clawMatrix().multiply(built.gripOffset);
    const geo = new THREE.Box3();
    b.traverse((o) => { const g = (o as THREE.Mesh).geometry; if (g) { g.computeBoundingBox(); geo.union(g.boundingBox!); } });
    const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((i) =>
      new THREE.Vector3(i & 1 ? geo.max.x : geo.min.x, i & 2 ? geo.max.y : geo.min.y, i & 4 ? geo.max.z : geo.min.z).applyMatrix4(m));
    const minZ = Math.min(...corners.map((c) => c.z));
    built.releaseMatrix = new THREE.Matrix4().makeTranslation(0, 0, SHELF_TOP - minZ).multiply(m);
    apply(ZERO);
  }, [built]);

  const lastHighlight = useRef<string | null>("");
  useFrame(() => {
    const L = live.current;
    const t = L.mode === "run" ? L.t : null;
    apply(t == null ? (L.mode === "hand" ? L.pose : ZERO) : poseAt(t));
    const b = built.block;
    if (b) {
      if (t == null || t < GRIP_T || !built.gripOffset || !built.releaseMatrix) {
        b.matrix.copy(built.blockRest);
        if (L.mode === "hand") b.matrix.premultiply(new THREE.Matrix4().makeTranslation(L.drag.x, L.drag.y, 0));
      } else if (t < RELEASE_T) b.matrix.copy(clawMatrix().multiply(built.gripOffset));
      else b.matrix.copy(built.releaseMatrix);
      b.matrixWorldNeedsUpdate = true;
    }
    // Parts view: the chosen part in navy, the rest faded.
    const key = L.mode === "parts" && L.highlight ? L.highlight.join(",") : null;
    if (key !== lastHighlight.current) {
      lastHighlight.current = key;
      const on = new Set(key ? L.highlight! : []);
      for (const [name, list] of Object.entries(built.meshes))
        for (const m of list) {
          const mat = m.material as THREE.MeshStandardMaterial;
          const base = mat.userData.base as { color: THREE.Color; opacity: number };
          const hit = on.has(name);
          mat.color.copy(hit ? new THREE.Color("#2f5d9a") : base.color);
          mat.transparent = !!key && !hit;
          mat.opacity = key && !hit ? 0.18 : base.opacity;
          mat.depthWrite = !(key && !hit);
          mat.needsUpdate = true;
        }
    }
  });

  // Dragging the block across the floor in "Move the arm".
  const grab = useRef<THREE.Vector2 | null>(null);
  const toModel = (p: THREE.Vector3) => new THREE.Vector2(p.x * 1000, -p.z * 1000);
  useEffect(() => {
    const up = () => { if (grab.current) { grab.current = null; if (controls) controls.enabled = true; onDragging(false); } };
    window.addEventListener("pointerup", up);
    return () => window.removeEventListener("pointerup", up);
  }, [controls]);

  // Z-up mm -> Y-up metres.
  return (
    <group rotation={[-Math.PI / 2, 0, 0]} scale={0.001}>
      <primitive object={built.robot} />
      {built.block && (
        <primitive
          object={built.block}
          onPointerDown={(e: any) => {
            if (live.current.mode !== "hand") return;
            e.stopPropagation();
            grab.current = toModel(e.point).sub(live.current.drag);
            if (controls) controls.enabled = false;
            onDragging(true);
          }}
          onPointerOver={() => { if (live.current.mode === "hand") document.body.style.cursor = "grab"; }}
          onPointerOut={() => { document.body.style.cursor = ""; }}
        />
      )}
      <group onPointerMove={(e: any) => {
        if (!grab.current) return;
        const p = toModel(e.point).sub(grab.current);
        p.clampLength(0, 600);
        live.current.drag.copy(p);
      }}>
        <Warehouse shelfAt={SHELF_AT} shelfTop={SHELF_TOP} />
      </group>
    </group>
  );
}

const TARGET: V3 = [-0.05, 0.2, 0.62];
function FitCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    // Narrow views widen the lens instead of backing up, so the camera stays clear of the racks.
    const need = Math.max(1, 1.4 / (size.width / size.height));
    const f = Math.min(need, 1.2);
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = Math.min(60, 34 * (need / f));
    cam.updateProjectionMatrix();
    camera.position.set(TARGET[0] + 1.45 * f, TARGET[1] + 0.55 * f, TARGET[2] + 0.75 * f);
    camera.lookAt(TARGET[0], TARGET[1], TARGET[2]);
  }, [camera, size.width, size.height]);
  return null;
}

const mm = (v: number) => (v >= 100 ? Math.round(v) : Math.round(v * 10) / 10);

export default function FloorExplorer() {
  const [mode, setMode] = useState<Mode>("run");
  const [pose, setPose] = useState<Pose>(ZERO);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sizes, setSizes] = useState<Record<string, [number, number, number]>>({});
  const [picked, setPicked] = useState<FloorPart | null>(null);
  const [dragging, setDragging] = useState(false);
  const live = useRef<Live>({ mode, t: 0, pose, drag: new THREE.Vector2(), highlight: null });
  live.current.mode = mode;
  live.current.pose = pose;
  live.current.highlight = picked ? picked.nodes : null;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      live.current.t = Math.min(RUN_LENGTH, live.current.t + (now - last) / 1000);
      last = now;
      setT(live.current.t);
      if (live.current.t >= RUN_LENGTH) { setPlaying(false); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const seek = (v: number) => { live.current.t = v; setT(v); };
  const toMode = (m: Mode) => { setPlaying(false); setMode(m); if (m !== "parts") setPicked(null); };
  const runFrom = (s: number) => { seek(s); setMode("run"); setPlaying(true); };
  const slider = (label: string, key: keyof Pose, min: number, max: number) => (
    <label>
      {label}
      <input type="range" min={min} max={max} step={1} value={pose[key]} onChange={(e) => setPose((p) => ({ ...p, [key]: Number(e.target.value) }))} />
    </label>
  );
  const open = Math.round(((16 - pose.claw_front) / 26) * 100); // 100 = open (-10 deg), 0 = closed (16 deg)
  const chapter = [...CHAPTERS].reverse().find(([s]) => t > s)?.[1] ?? null;

  return (
    <div>
      <div className="exhibit-bar" style={{ borderBottom: 0, paddingTop: 0 }}>
        <button className={`tg ${mode === "run" ? "on" : ""}`} onClick={() => toMode("run")}>Try it</button>
        <button className={`tg ${mode === "hand" ? "on" : ""}`} onClick={() => toMode("hand")}>Move the arm</button>
        <button className={`tg ${mode === "parts" ? "on" : ""}`} onClick={() => toMode("parts")}>Parts</button>
      </div>
      <div className={`exhibit floor-stage ${mode === "parts" ? "with-panel" : ""}`}>
        <div className="floor-canvas" style={{ height: "min(68vh, 640px, 110vw)", width: "100%", cursor: dragging ? "grabbing" : undefined }}>
          <Boundary fallback={<div className="fail" style={{ height: "100%" }}>The 3D model couldn't load in this browser.</div>}>
            <Canvas shadows dpr={[1, 2]} camera={{ position: [1.1, 0.55, 1.2], fov: 34, near: 0.02, far: 40 }}
              gl={{ preserveDrawingBuffer: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.85 }}>
              <color attach="background" args={["#cfd0cd"]} />
              <fog attach="fog" args={["#cfd0cd", 6, 16]} />
              <Lighting />
              <hemisphereLight args={["#ffffff", "#8f8b83", 0.55]} />
              <directionalLight position={[2.2, 3.4, 1.6]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}
                shadow-camera-left={-1.6} shadow-camera-right={1.6} shadow-camera-top={1.6} shadow-camera-bottom={-1.6} shadow-camera-far={8} />
              <Suspense fallback={null}>
                <Scene live={live} onSizes={setSizes} onDragging={setDragging} />
              </Suspense>
              <FitCamera />
              <OrbitControls enablePan={false} minDistance={0.45} maxDistance={4} maxPolarAngle={Math.PI / 2.08} target={TARGET} makeDefault />
            </Canvas>
          </Boundary>
          {mode === "run" && (
            <div className="floor-steps">
              {CHAPTERS.map(([s, name]) => (
                <button key={name} className={chapter === name ? "on" : ""} onClick={() => runFrom(s)}>{name}</button>
              ))}
            </div>
          )}
          {mode === "hand" && <div className="floor-tip">Drag the block to move it.</div>}
        </div>
        {mode === "parts" && (
          <div className="floor-parts">
            {FLOOR_PARTS.map((g) => (
              <div key={g.process} className="floor-group">
                <h4>{g.process}</h4>
                {g.parts.map((p) => {
                  const s = sizes[p.nodes[0]];
                  const n = partCount(p);
                  const made = g.process === "Frame (TETRIX MAX)";
                  return (
                    <button key={p.name} className={`floor-part ${picked?.name === p.name ? "on" : ""}`}
                      onClick={() => setPicked(picked?.name === p.name ? null : p)}>
                      <span>{p.name}{n > 1 ? ` × ${n}` : ""}</span>
                      <small>{[p.material, made && s ? `${mm(s[0])} × ${mm(s[1])} × ${mm(s[2])} mm` : null].filter(Boolean).join(", ")}</small>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}
        <div className="exhibit-hint">Drag to turn, scroll to zoom.</div>
      </div>
      {mode === "run" && (
        <div className="exhibit-bar">
          <button className="tg on" onClick={() => (playing ? setPlaying(false) : t > 0 && t < RUN_LENGTH ? setPlaying(true) : runFrom(0))}>
            {playing ? "Pause" : t > 0 && t < RUN_LENGTH ? "Resume" : "Play the whole run"}
          </button>
          <label style={{ flex: "1 1 220px" }}>
            <input type="range" min={0} max={RUN_LENGTH} step={0.05} value={t} onChange={(e) => { setPlaying(false); seek(Number(e.target.value)); }} style={{ width: "100%" }} aria-label="Run time" />
            <span className="mono" style={{ minWidth: "4em" }}>{t.toFixed(1)} s</span>
          </label>
        </div>
      )}
      {mode === "hand" && (
        <div className="exhibit-bar">
          {slider("Shoulder", "shoulder", -40, 60)}
          {slider("Elbow", "elbow", -50, 50)}
          {slider("Wrist", "wrist", -30, 30)}
          <label>
            Claw
            <input type="range" min={0} max={100} step={1} value={open}
              onChange={(e) => { const o = Number(e.target.value) / 100; setPose((p) => ({ ...p, claw_front: 16 - 26 * o, claw_rear: -13 + 23 * o })); }} />
          </label>
          <button className="tg" onClick={() => { setPose(ZERO); live.current.drag.set(0, 0); }}>Reset</button>
        </div>
      )}
      {mode === "parts" && (
        <div className="exhibit-bar"><span className="note">Pick a part to find it on the robot. Parts are grouped by where they sit on the robot.</span></div>
      )}
    </div>
  );
}
