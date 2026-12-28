// SCUTTLE as built: one GLB from the Fusion rebuild (metres, Y up, origin at the frame centre on the floor).
// Node names are "component|body|index"; the parts list groups meshes by component.
import { Suspense, useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { suspend } from "suspend-react";
import modelUrl from "../assets/scuttle.glb?url";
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

const component = (name: string) => name.split("|")[0].replace(/_/g, " ");

function Lighting() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.4;
    return () => { scene.environment = null; env.dispose(); pmrem.dispose(); };
  }, [gl, scene]);
  return null;
}

function Robot({ picked, onParts }: { picked: string | null; onParts: (p: string[]) => void }) {
  const scene = suspend(() => loadScene(modelUrl), ["scuttle-glb"]) as THREE.Group;
  const meshes = useMemo(() => {
    const list: { mesh: THREE.Mesh; comp: string; base: THREE.Material }[] = [];
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      // The export carries positions only, so build normals for lighting.
      if (!m.geometry.attributes.normal) m.geometry.computeVertexNormals();
      m.castShadow = true;
      m.receiveShadow = true;
      // Mesh names can carry a three.js suffix; the component name is on the mesh or its parent.
      const name = m.name.includes("|") ? m.name : m.parent?.name ?? m.name;
      list.push({ mesh: m, comp: component(name), base: m.material as THREE.Material });
    });
    return list;
  }, [scene]);
  useEffect(() => { onParts([...new Set(meshes.map((m) => m.comp))].sort()); }, [meshes, onParts]);
  useEffect(() => {
    for (const { mesh, comp, base } of meshes) {
      if (!picked) { mesh.material = base; continue; }
      if (comp === picked) {
        mesh.material = new THREE.MeshStandardMaterial({ color: "#2f6fb5", emissive: "#2f6fb5", emissiveIntensity: 0.55, roughness: 0.45, side: THREE.DoubleSide, metalness: 0.1 });
      } else {
        const m = (base as THREE.MeshStandardMaterial).clone();
        m.transparent = true;
        m.opacity = 0.14;
        m.depthWrite = false;
        mesh.material = m;
      }
    }
  }, [picked, meshes]);
  return <primitive object={scene} />;
}

export default function ScuttleViewer() {
  const [parts, setParts] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div>
    <div className="exhibit floor-stage with-panel">
      <div className="floor-canvas" style={{ height: "min(64vh, 600px, 100vw)", width: "100%" }}>
        <Boundary fallback={<div className="fail" style={{ height: "100%" }}>The 3D model couldn't load in this browser.</div>}>
          <Canvas shadows dpr={[1, 2]} camera={{ position: [0.62, 0.42, -0.62], fov: 34, near: 0.01, far: 20 }}
            gl={{ preserveDrawingBuffer: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.9 }}>
            <color attach="background" args={["#dcdbd7"]} />
            <fog attach="fog" args={["#dcdbd7", 2.5, 7]} />
            <Lighting />
            <hemisphereLight args={["#ffffff", "#8f8b83", 0.6]} />
            <directionalLight position={[1.2, 2.2, -0.8]} intensity={2} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}
              shadow-camera-left={-0.6} shadow-camera-right={0.6} shadow-camera-top={0.6} shadow-camera-bottom={-0.6} shadow-camera-far={5} />
            <mesh rotation-x={-Math.PI / 2} receiveShadow>
              <circleGeometry args={[12, 64]} />
              <meshStandardMaterial color="#b9b4aa" roughness={0.9} />
            </mesh>
            <Suspense fallback={null}>
              <Robot picked={picked} onParts={setParts} />
            </Suspense>
            <OrbitControls enablePan={false} minDistance={0.3} maxDistance={2.2} maxPolarAngle={Math.PI / 2.08} target={[0, 0.12, 0]} makeDefault />
          </Canvas>
        </Boundary>
      </div>
      <div className="floor-parts">
        <div className="floor-group">
          <h4>Parts</h4>
          {parts.map((p) => (
            <button key={p} className={`floor-part ${picked === p ? "on" : ""}`} onClick={() => setPicked(picked === p ? null : p)}>
              <span>{p}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
    <p className="note" style={{ marginTop: 10 }}>Drag to turn, scroll to zoom, click a part to find it. Fusion model of the robot as built: official SCUTTLE parts plus parts sized from the build photos.</p>
    </div>
  );
}
