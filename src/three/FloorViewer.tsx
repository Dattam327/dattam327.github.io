// F.L.O.O.R. recreation: one GLB with 37 named parts (mm, Z up, front is -Y), rebuilt from photos.
// It is not the original SolidWorks assembly. Joints turn about the axes in parts_and_joints.json (all about +X).
// The run replays the pick-and-place timeline from the 3D Builds model's "Shelve a block" scene as keyframed
// motion (no physics here), in a stand-in course scene.
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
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
type Joint = "shoulder" | "elbow" | "wrist" | "claw_front" | "claw_rear" | "idler" | "pinion" | "elbow_pinion" | "wheel_fl" | "wheel_fr" | "wheel_rl" | "wheel_rr";
// Pivot point (model mm), parent pivot, and the parts that turn with it.
const CHAIN: { joint: Joint; at: V3; parent: Joint | null; parts: string[] }[] = [
  { joint: "shoulder", at: [0, -172, 229], parent: null, parts: ["upper", "shoulder_gear", "elbow_motor"] },
  { joint: "elbow_pinion", at: [37, -265.233, 344.586], parent: "shoulder", parts: ["elbow_pinion"] },
  { joint: "elbow", at: [0, -299, 388], parent: "shoulder", parts: ["forearm", "elbow_gear", "wrist_servo"] },
  { joint: "wrist", at: [0, -515, 372], parent: "elbow", parts: ["claw", "servo_front", "servo_rear"] },
  { joint: "claw_front", at: [12, -545, 345], parent: "wrist", parts: ["finger_front", "pad_front"] },
  { joint: "claw_rear", at: [12, -452, 340], parent: "wrist", parts: ["finger_rear", "pad_rear"] },
  { joint: "idler", at: [37, -169.005, 175.083], parent: null, parts: ["idler"] },
  { joint: "pinion", at: [37, -198.142, 152.28], parent: null, parts: ["pinion"] },
  { joint: "wheel_fl", at: [176, -222, 45], parent: null, parts: ["hub_fl", "rollers_fl_a", "rollers_fl_b"] },
  { joint: "wheel_fr", at: [-176, -222, 45], parent: null, parts: ["hub_fr", "rollers_fr_a", "rollers_fr_b"] },
  { joint: "wheel_rl", at: [171, 222, 45], parent: null, parts: ["wheel_rl"] },
  { joint: "wheel_rr", at: [-171, 222, 45], parent: null, parts: ["wheel_rr"] },
];

// Degrees. Positive shoulder dips the arm forward; positive claw_front / negative claw_rear closes the claw.
interface Pose { shoulder: number; elbow: number; wrist: number; claw_front: number; claw_rear: number; wheel: number }
const ZERO: Pose = { shoulder: 0, elbow: 0, wrist: 0, claw_front: 0, claw_rear: 0, wheel: 0 };
const WHEEL_R = 45; // mm

// Timeline from the "Shelve a block" scene: [start s, duration s, joint, target deg].
type Step = [number, number, keyof Pose, number];
const STEPS: Step[] = [
  [0.5, 0.8, "claw_front", -10], [0.5, 0.8, "claw_rear", 10],
  [1.5, 2, "shoulder", 38], [1.5, 2, "elbow", -8], [1.5, 2, "wrist", -12],
  [3.8, 0.8, "claw_front", 16], [3.8, 0.8, "claw_rear", -13],
  [5, 2, "shoulder", 17], [5, 2, "wrist", 10],
  [7.5, 2.5, "wheel", 191],
  [10.5, 1.5, "shoulder", 20], [10.5, 1.5, "wrist", 8],
  [12.3, 0.8, "claw_front", -10], [12.3, 0.8, "claw_rear", 10],
  [13.4, 1.5, "shoulder", 0], [13.4, 1.5, "elbow", 0], [13.4, 1.5, "wrist", 0],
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

// The shelf from that scene (model mm): top board 420 x 300 x 18 at z 111, two sides.
const SHELF_AT: V3 = [13.5, -790, 0];
const SHELF_TOP = 120;

function Shelf() {
  return (
    <group position={SHELF_AT}>
      <mesh position={[0, 0, 111]} castShadow receiveShadow><boxGeometry args={[420, 300, 18]} /><meshStandardMaterial color="#b8875a" roughness={0.8} /></mesh>
      <mesh position={[-201, 0, 51]} castShadow receiveShadow><boxGeometry args={[18, 300, 102]} /><meshStandardMaterial color="#a87a50" roughness={0.8} /></mesh>
      <mesh position={[201, 0, 51]} castShadow receiveShadow><boxGeometry args={[18, 300, 102]} /><meshStandardMaterial color="#a87a50" roughness={0.8} /></mesh>
    </group>
  );
}

// A stand-in for the course: concrete floor, low white walls with yellow rails (the camera side is left open), bins along the back.
function Course() {
  const walls: { at: V3; size: V3 }[] = [
    { at: [470, -250, 150], size: [24, 1700, 300] },
    { at: [0, -1100, 150], size: [964, 24, 300] },
  ];
  return (
    <group>
      <mesh position={[0, -250, -1]} receiveShadow><planeGeometry args={[6000, 6000]} /><meshStandardMaterial color="#8e8e8b" roughness={0.95} /></mesh>
      {walls.map((w, i) => (
        <group key={i}>
          <mesh position={w.at} castShadow receiveShadow><boxGeometry args={w.size} /><meshStandardMaterial color="#f1f0ec" roughness={0.7} /></mesh>
          <mesh position={[w.at[0], w.at[1], 2 * w.at[2] + 14]} castShadow>
            <boxGeometry args={[Math.max(w.size[0], 30), Math.max(w.size[1], 30), 28]} />
            <meshStandardMaterial color="#e8c21c" roughness={0.5} />
          </mesh>
        </group>
      ))}
      {[-700, -350, 0, 350, 700].map((x, i) => (
        <mesh key={x} position={[x, -1500, 120 + (i % 2) * 120]} castShadow>
          <boxGeometry args={[320, 420, 240 + (i % 2) * 240]} />
          <meshStandardMaterial color="#2448b8" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function Scene({ getPose, getT }: { getPose: () => Pose | null; getT: () => number | null }) {
  const scene = suspend(() => loadScene(modelUrl), ["floor-robot", modelUrl]);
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
    for (const child of [...src.children]) {
      child.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      if (child.name === "block") { block = child; continue; }
      (home[child.name] ?? robot).add(child);
    }
    let blockRest = new THREE.Matrix4();
    if (block) {
      const b = block as THREE.Object3D;
      b.updateMatrix();
      blockRest = b.matrix.clone();
      b.matrixAutoUpdate = false;
    }
    return { robot, pivots, holders, block: block as THREE.Object3D | null, blockRest, gripOffset: null as THREE.Matrix4 | null, releaseMatrix: null as THREE.Matrix4 | null };
  }, [scene]);

  // Model coordinates throughout (mm, Z up). The robot group moves in -Y as the wheels roll.
  const apply = (p: Pose) => {
    const r = THREE.MathUtils.degToRad;
    const { pivots } = built;
    pivots.shoulder!.rotation.x = r(p.shoulder);
    pivots.elbow!.rotation.x = r(p.elbow);
    pivots.wrist!.rotation.x = r(p.wrist);
    pivots.claw_front!.rotation.x = r(p.claw_front);
    pivots.claw_rear!.rotation.x = r(p.claw_rear);
    pivots.idler!.rotation.x = r((-64 / 44) * p.shoulder);
    pivots.pinion!.rotation.x = r((64 / 30) * p.shoulder);
    pivots.elbow_pinion!.rotation.x = r((-72 / 38) * p.elbow);
    for (const w of ["wheel_fl", "wheel_fr", "wheel_rl", "wheel_rr"] as Joint[]) pivots[w]!.rotation.x = r(p.wheel);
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

  useFrame(() => {
    const t = getT();
    const pose = t == null ? getPose() : poseAt(t);
    if (!pose) return;
    apply(pose);
    const b = built.block;
    if (!b) return;
    if (t == null || t < GRIP_T || !built.gripOffset || !built.releaseMatrix) b.matrix.copy(built.blockRest);
    else if (t < RELEASE_T) b.matrix.copy(clawMatrix().multiply(built.gripOffset));
    else b.matrix.copy(built.releaseMatrix);
    b.matrixWorldNeedsUpdate = true;
  });

  // Z-up mm -> Y-up metres.
  return (
    <group rotation={[-Math.PI / 2, 0, 0]} scale={0.001}>
      <primitive object={built.robot} />
      {built.block && <primitive object={built.block} />}
      <Shelf />
      <Course />
    </group>
  );
}

const TARGET: V3 = [0, 0.13, 0.42];
function FitCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const f = Math.max(1, 1.4 / (size.width / size.height));
    camera.position.set(TARGET[0] - 1.25 * f, TARGET[1] + 0.6 * f, TARGET[2] + 0.95 * f);
    camera.lookAt(TARGET[0], TARGET[1], TARGET[2]);
  }, [camera, size.width, size.height]);
  return null;
}

export default function FloorExplorer() {
  const [mode, setMode] = useState<"run" | "hand">("run");
  const [pose, setPose] = useState<Pose>(ZERO);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const tRef = useRef(0);
  const poseRef = useRef(pose);
  poseRef.current = pose;
  const modeRef = useRef(mode);
  modeRef.current = mode;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      tRef.current = Math.min(RUN_LENGTH, tRef.current + (now - last) / 1000);
      last = now;
      setT(tRef.current);
      if (tRef.current >= RUN_LENGTH) { setPlaying(false); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const seek = (v: number) => { tRef.current = v; setT(v); };
  const play = () => { if (tRef.current >= RUN_LENGTH) seek(0); setMode("run"); setPlaying(true); };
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
      <div className="exhibit">
        <div style={{ height: "min(64vh, 600px, 100vw)", width: "100%" }}>
          <Boundary fallback={<div className="fail" style={{ height: "100%" }}>The 3D model couldn't load in this browser.</div>}>
            <Canvas shadows dpr={[1, 2]} camera={{ position: [-1.05, 0.75, 1.3], fov: 32, near: 0.01, far: 30 }} gl={{ preserveDrawingBuffer: true, antialias: true }}>
              <color attach="background" args={["#d9d8d3"]} />
              <hemisphereLight args={["#ffffff", "#9d9a92", 1.0]} />
              <directionalLight position={[1.5, 3, 2]} intensity={2.0} castShadow shadow-mapSize={[2048, 2048]}
                shadow-camera-left={-1.5} shadow-camera-right={1.5} shadow-camera-top={1.5} shadow-camera-bottom={-1.5} />
              <directionalLight position={[-2, 1, -1.5]} intensity={0.6} />
              <Suspense fallback={null}>
                <Scene getPose={() => (modeRef.current === "hand" ? poseRef.current : null)} getT={() => (modeRef.current === "run" ? tRef.current : null)} />
              </Suspense>
              <FitCamera />
              <OrbitControls enablePan={false} minDistance={0.4} maxDistance={3.5} maxPolarAngle={Math.PI / 2.05} target={TARGET} makeDefault />
            </Canvas>
          </Boundary>
        </div>
        <div className="exhibit-hint">Drag to turn, scroll to zoom. A recreation from photos in a stand-in course, not the original CAD.</div>
      </div>
      <div className="exhibit-bar">
        <button className={`tg ${mode === "run" ? "on" : ""}`} onClick={() => setMode("run")}>Pick-and-place run</button>
        <button className={`tg ${mode === "hand" ? "on" : ""}`} onClick={() => { setPlaying(false); setMode("hand"); }}>Move the arm</button>
      </div>
      {mode === "run" ? (
        <div className="exhibit-bar">
          <button className="tg on" onClick={() => (playing ? setPlaying(false) : play())}>{playing ? "Pause" : t > 0 && t < RUN_LENGTH ? "Resume" : "Play"}</button>
          {CHAPTERS.map(([s, name]) => (
            <button key={name} className={`tg ${chapter === name ? "on" : ""}`} onClick={() => { seek(s); setPlaying(true); }}>{name}</button>
          ))}
          <label style={{ flex: "1 1 220px" }}>
            <input type="range" min={0} max={RUN_LENGTH} step={0.05} value={t} onChange={(e) => { setPlaying(false); seek(Number(e.target.value)); }} style={{ width: "100%" }} aria-label="Run time" />
            <span className="mono" style={{ minWidth: "4em" }}>{t.toFixed(1)} s</span>
          </label>
        </div>
      ) : (
        <div className="exhibit-bar">
          {slider("Shoulder", "shoulder", -40, 60)}
          {slider("Elbow", "elbow", -50, 50)}
          {slider("Wrist", "wrist", -30, 30)}
          <label>
            Claw
            <input type="range" min={0} max={100} step={1} value={open}
              onChange={(e) => { const o = Number(e.target.value) / 100; setPose((p) => ({ ...p, claw_front: 16 - 26 * o, claw_rear: -13 + 23 * o })); }} />
          </label>
          <button className="tg" onClick={() => setPose(ZERO)}>Reset</button>
        </div>
      )}
    </div>
  );
}
