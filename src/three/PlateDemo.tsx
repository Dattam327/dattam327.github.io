// Browser replay of a Fusion MCP tool-call sequence. Geometry is drawn with three.js;
// nothing here talks to Fusion.
import { useMemo } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { Boundary } from "../components";
import { OrbitControls, Grid, Line } from "@react-three/drei";

export const PLATE = { w: 60, h: 40, t: 8, holeD: 5.5, inset: 6, fillet: 4, density: 2.7 };

export function plateVolume(step: number) {
  const { w, h, t, holeD, fillet } = PLATE;
  let v = w * h * t;
  if (step >= 5) v -= 4 * Math.PI * (holeD / 2) ** 2 * t;
  if (step >= 6) v -= 4 * (fillet ** 2 - (Math.PI * fillet ** 2) / 4) * t;
  return v; // mm^3
}

function outline(rounded: boolean) {
  const { w, h, fillet } = PLATE;
  const r = rounded ? fillet : 0;
  const s = new THREE.Shape();
  const x0 = -w / 2, y0 = -h / 2, x1 = w / 2, y1 = h / 2;
  s.moveTo(x0 + r, y0);
  s.lineTo(x1 - r, y0);
  if (r) s.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x1, y1 - r);
  if (r) s.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  s.lineTo(x0 + r, y1);
  if (r) s.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x0, y0 + r);
  if (r) s.absarc(x0 + r, y0 + r, r, Math.PI, 1.5 * Math.PI, false);
  return s;
}

const HOLES: [number, number][] = [
  [-PLATE.w / 2 + PLATE.inset, -PLATE.h / 2 + PLATE.inset],
  [PLATE.w / 2 - PLATE.inset, -PLATE.h / 2 + PLATE.inset],
  [PLATE.w / 2 - PLATE.inset, PLATE.h / 2 - PLATE.inset],
  [-PLATE.w / 2 + PLATE.inset, PLATE.h / 2 - PLATE.inset],
];

function Plate({ step }: { step: number }) {
  const geo = useMemo(() => {
    const s = outline(step >= 6);
    if (step >= 5) {
      for (const [x, y] of HOLES) {
        const p = new THREE.Path();
        p.absarc(x, y, PLATE.holeD / 2, 0, Math.PI * 2, true);
        s.holes.push(p);
      }
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: PLATE.t, bevelEnabled: false, curveSegments: 24 });
    g.rotateX(-Math.PI / 2);
    return g;
  }, [step]);

  const sketchPts = useMemo(() => outline(false).getPoints(4).map((p) => new THREE.Vector3(p.x, 0.05, -p.y)), []);
  const circlePts = useMemo(
    () => HOLES.map(([x, y]) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        pts.push(new THREE.Vector3(x + (PLATE.holeD / 2) * Math.cos(a), PLATE.t + 0.05, -(y + (PLATE.holeD / 2) * Math.sin(a))));
      }
      return pts;
    }),
    []
  );

  return (
    <group>
      {step >= 2 && step < 3 && <Line points={sketchPts} color="#1f3a5f" lineWidth={2} />}
      {step >= 3 && (
        <mesh geometry={geo} castShadow>
          <meshStandardMaterial color="#a9aeb5" metalness={0.6} roughness={0.38} side={THREE.DoubleSide} />
        </mesh>
      )}
      {step === 4 && circlePts.map((p, i) => <Line key={i} points={p} color="#1f3a5f" lineWidth={2} />)}
    </group>
  );
}

export default function PlateCanvas({ step }: { step: number }) {
  return (
    <div style={{ height: "100%", minHeight: 360 }}>
      <Boundary fallback={<div className="fail" style={{ height: "100%", minHeight: 360 }}>The 3D view couldn't load in this browser.</div>}>
      <Canvas camera={{ position: [70, 70, 80], fov: 35, near: 1, far: 2000 }} dpr={[1, 2]} gl={{ preserveDrawingBuffer: true }}>
        <color attach="background" args={["#e6e4df"]} />
        <hemisphereLight args={["#e6ecf2", "#1a1c20", 1]} />
        <directionalLight position={[60, 120, 40]} intensity={2} />
        {step >= 1 && <Grid args={[200, 200]} cellSize={5} sectionSize={25} cellColor="#d2cfc8" sectionColor="#bcb8b0" fadeDistance={260} infiniteGrid />}
        <Plate step={step} />
        <OrbitControls makeDefault enablePan={false} minDistance={50} maxDistance={300} />
      </Canvas>
      </Boundary>
    </div>
  );
}
