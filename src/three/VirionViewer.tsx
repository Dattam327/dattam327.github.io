import { Suspense, useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import VirionModel, { ViewState } from "./VirionModel";
import { PARTS, meshInfoKey } from "../data/virion";
import { Boundary } from "../components";
import partsJson from "../data/virion-parts.json";

const MASS_G: Record<string, number> = { T200: 4 * 344 };
for (const p of (partsJson as unknown as { parts: { id: string; mass_g: number }[] }).parts) {
  const k = meshInfoKey(p.id);
  MASS_G[k] = (MASS_G[k] ?? 0) + p.mass_g;
}

// Pull the camera back on narrow screens so the whole vehicle stays in frame.
function FitCamera({ base }: { base: [number, number, number] }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const f = Math.max(1, 1.45 / (size.width / size.height));
    camera.position.set(base[0] * f, base[1] * f, base[2] * f);
    camera.lookAt(0, 0, 0);
  }, [camera, size.width, size.height, base[0], base[1], base[2]]);
  return null;
}

export function VirionCanvas({ view, onSelect, spin, height = 520, labels = false, camera = [0.95, 0.42, 0.95] }: {
  view: ViewState; onSelect: (p: string | null) => void; spin?: boolean; height?: number | string; labels?: boolean; camera?: [number, number, number];
}) {
  return (
    <div style={{ height, width: "100%" }}>
      <Boundary fallback={<div className="fail" style={{ height: "100%" }}>The 3D model couldn't load in this browser.</div>}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: camera, fov: 32, near: 0.01, far: 20 }}
        onPointerMissed={() => onSelect(null)}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
      >
        <color attach="background" args={["#e6e4df"]} />
        <hemisphereLight args={["#ffffff", "#b9b6ae", 1.1]} />
        <directionalLight position={[2, 3, 1.5]} intensity={2.0} castShadow shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[-2, 1, -1.5]} intensity={0.7} />
        <Suspense fallback={null}>
          <VirionModel view={view} onSelect={onSelect} spin={spin} labels={labels} />
          <ContactShadows position={[0, -0.15, 0]} opacity={0.35} scale={3} blur={2.6} far={0.6} />
        </Suspense>
        <FitCamera base={camera} />
        <OrbitControls enablePan={false} enableZoom minDistance={0.45} maxDistance={3.2} makeDefault />
      </Canvas>
      </Boundary>
    </div>
  );
}

export default function VirionExplorer() {
  const [view, setView] = useState<ViewState>({ explode: 0, hullOpacity: 1, faired: true, selected: null });
  const [labels, setLabels] = useState(true);
  const part = view.selected ? PARTS[view.selected] : null;
  const set = (p: Partial<ViewState>) => setView((v) => ({ ...v, ...p }));
  return (
    <div>
      <div className="exhibit">
        <VirionCanvas view={view} onSelect={(p) => set({ selected: p })} height="min(72vh, 680px, 105vw)" labels={labels} camera={[0.85, 0.38, 0.95]} />
        <div className="exhibit-hint">Drag to turn, scroll to zoom, click a part</div>
        {part && (
          <aside className="exhibit-panel" aria-live="polite">
            <button className="x" onClick={() => set({ selected: null })} aria-label="Close part details">×</button>
            <div className="pid">{part.id}</div>
            <h3>{part.name}</h3>
            <div className="mute">{part.material}</div>
            {view.selected && MASS_G[view.selected] ? (
              <div className="mute num" style={{ fontSize: "0.85rem", marginTop: 4 }}>{(MASS_G[view.selected] / 1000).toFixed(2)} kg in the mass model</div>
            ) : null}
            <ul>{part.notes.map((n) => <li key={n}>{n}</li>)}</ul>
          </aside>
        )}
      </div>
      <div className="exhibit-bar">
        <label>
          Explode
          <input type="range" min={0} max={1} step={0.01} value={view.explode} onChange={(e) => set({ explode: +e.target.value })} aria-label="Explode assembly" />
        </label>
        <span className="toggles">
          <button className={`tg ${view.hullOpacity === 1 ? "on" : ""}`} onClick={() => set({ hullOpacity: 1 })}>Hull solid</button>
          <button className={`tg ${view.hullOpacity < 1 ? "on" : ""}`} onClick={() => set({ hullOpacity: 0.16 })}>Hull clear</button>
        </span>
        <span className="sep" />
        <span className="toggles">
          <button className={`tg ${!view.faired ? "on" : ""}`} onClick={() => set({ faired: false })}>Original hull</button>
          <button className={`tg ${view.faired ? "on" : ""}`} onClick={() => set({ faired: true })}>Faired hull</button>
        </span>
        <span className="sep" />
        <button className={`tg ${labels ? "on" : ""}`} onClick={() => setLabels(!labels)}>Labels</button>
        <span className="mute num" style={{ fontSize: "0.88rem", marginLeft: "auto" }}>
          Hull drag at 1 m/s: {view.faired ? "6.56 N" : "7.90 N"} (CFD)
        </span>
      </div>
      <div className="parts-key">
        {Object.entries(PARTS).map(([k, p]) => (
          <button key={k} className={view.selected === k ? "on" : ""} onClick={() => set({ selected: k })}>
            <span className="pid">{p.id.slice(0, 6)}</span>{p.name}
          </button>
        ))}
      </div>
    </div>
  );
}
