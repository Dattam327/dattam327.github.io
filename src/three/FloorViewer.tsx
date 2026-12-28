// F.L.O.O.R. recreation: one GLB with 37 named parts (mm, Z up, front is -Y), rebuilt from photos.
// It is not the original SolidWorks assembly. The arm joints pivot on the axes in parts_and_joints.json.
import { Suspense, useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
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

// Joint points in model mm; every arm joint turns about the X axis.
const JOINTS = {
  shoulder: [0, -172, 229],
  elbow: [0, -299, 388],
  wrist: [0, -515, 372],
  claw_front: [12, -545, 345],
  claw_rear: [12, -452, 340],
} as const;
type JointName = keyof typeof JOINTS;
const CHAIN: { joint: JointName; parent: JointName | null; parts: string[] }[] = [
  { joint: "shoulder", parent: null, parts: ["upper", "shoulder_gear", "elbow_pinion", "elbow_motor"] },
  { joint: "elbow", parent: "shoulder", parts: ["forearm", "elbow_gear", "wrist_servo"] },
  { joint: "wrist", parent: "elbow", parts: ["claw", "servo_front", "servo_rear"] },
  { joint: "claw_front", parent: "wrist", parts: ["finger_front", "pad_front"] },
  { joint: "claw_rear", parent: "wrist", parts: ["finger_rear", "pad_rear"] },
];

export interface ArmPose { shoulder: number; elbow: number; wrist: number; claw: number } // degrees; claw 0 closed .. 1 open

function Robot({ pose }: { pose: ArmPose }) {
  const scene = suspend(() => loadScene(modelUrl), ["floor-robot", modelUrl]);
  const { root, pivots } = useMemo(() => {
    const src = scene.clone(true);
    const root = new THREE.Group();
    const pivots: Partial<Record<JointName, THREE.Group>> = {};
    const holders: Partial<Record<JointName, THREE.Group>> = {};
    for (const c of CHAIN) {
      const pivot = new THREE.Group();
      const [jx, jy, jz] = JOINTS[c.joint];
      pivot.position.set(jx, jy, jz);
      const holder = new THREE.Group(); // undoes the pivot offset, so children keep their model coordinates
      holder.position.set(-jx, -jy, -jz);
      pivot.add(holder);
      (c.parent ? holders[c.parent]! : root).add(pivot);
      pivots[c.joint] = pivot;
      holders[c.joint] = holder;
    }
    const home: Record<string, THREE.Group> = {};
    for (const c of CHAIN) for (const p of c.parts) home[p] = holders[c.joint]!;
    for (const child of [...src.children]) {
      child.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      (home[child.name] ?? root).add(child);
    }
    return { root, pivots };
  }, [scene]);

  useEffect(() => {
    const r = THREE.MathUtils.degToRad;
    pivots.shoulder!.rotation.x = r(pose.shoulder);
    pivots.elbow!.rotation.x = r(pose.elbow);
    pivots.wrist!.rotation.x = r(pose.wrist);
    pivots.claw_front!.rotation.x = r(35 * pose.claw);
    pivots.claw_rear!.rotation.x = r(-35 * pose.claw);
  }, [pose, pivots]);

  // Z-up mm -> Y-up metres, centred on the chassis footprint.
  return (
    <group rotation={[-Math.PI / 2, 0, 0]} scale={0.001} position={[0, 0, -0.17]}>
      <primitive object={root} />
    </group>
  );
}

function FitCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const f = Math.max(1, 1.4 / (size.width / size.height));
    camera.position.set(-0.95 * f, 0.6 * f, 1.0 * f);
    camera.lookAt(0, 0.15, 0);
  }, [camera, size.width, size.height]);
  return null;
}

export default function FloorExplorer() {
  const [pose, setPose] = useState<ArmPose>({ shoulder: 0, elbow: 0, wrist: 0, claw: 0 });
  const set = (p: Partial<ArmPose>) => setPose((v) => ({ ...v, ...p }));
  const slider = (label: string, key: keyof ArmPose, min: number, max: number, step = 1) => (
    <label>
      {label}
      <input type="range" min={min} max={max} step={step} value={pose[key]} onChange={(e) => set({ [key]: Number(e.target.value) })} />
    </label>
  );
  return (
    <div>
      <div className="exhibit">
        <div style={{ height: "min(64vh, 600px, 100vw)", width: "100%" }}>
          <Boundary fallback={<div className="fail" style={{ height: "100%" }}>The 3D model couldn't load in this browser.</div>}>
            <Canvas shadows dpr={[1, 2]} camera={{ position: [-0.95, 0.6, 1.0], fov: 32, near: 0.01, far: 20 }} gl={{ preserveDrawingBuffer: true, antialias: true }}>
              <color attach="background" args={["#e6e4df"]} />
              <hemisphereLight args={["#ffffff", "#b9b6ae", 1.1]} />
              <directionalLight position={[2, 3, 1.5]} intensity={2.0} castShadow shadow-mapSize={[1024, 1024]} />
              <directionalLight position={[-2, 1, -1.5]} intensity={0.7} />
              <Suspense fallback={null}>
                <Robot pose={pose} />
                <ContactShadows position={[0, 0.001, 0]} opacity={0.35} scale={2} blur={2.4} far={0.5} />
              </Suspense>
              <FitCamera />
              <OrbitControls enablePan={false} minDistance={0.4} maxDistance={3} target={[0, 0.15, 0]} makeDefault />
            </Canvas>
          </Boundary>
        </div>
        <div className="exhibit-hint">Drag to turn, scroll to zoom. A recreation from photos, not the original CAD.</div>
      </div>
      <div className="exhibit-bar">
        {slider("Shoulder", "shoulder", -40, 60)}
        {slider("Elbow", "elbow", -50, 50)}
        {slider("Wrist", "wrist", -30, 30)}
        {slider("Claw", "claw", 0, 1, 0.01)}
        <button className="tg" onClick={() => setPose({ shoulder: 0, elbow: 0, wrist: 0, claw: 0 })}>Reset</button>
      </div>
    </div>
  );
}
