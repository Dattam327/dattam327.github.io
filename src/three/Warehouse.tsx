// A warehouse set for the F.L.O.O.R. viewer, drawn in model coordinates (mm, Z up). Every texture is painted
// on a canvas here, so the scene needs no image files.
import { useMemo } from "react";
import * as THREE from "three";

type V3 = [number, number, number];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function canvasTexture(w: number, h: number, paint: (g: CanvasRenderingContext2D, w: number, h: number) => void, repeat: [number, number] = [1, 1]) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  return t;
}

function useTextures() {
  return useMemo(() => {
    const concrete = canvasTexture(1024, 1024, (g, w, h) => {
      const r = rng(7);
      g.fillStyle = "#b9b7b2";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { // broad mottling
        const x = r() * w, y = r() * h, rad = 60 + r() * 220;
        const grd = g.createRadialGradient(x, y, 0, x, y, rad);
        const v = 160 + Math.floor(r() * 50);
        grd.addColorStop(0, `rgba(${v},${v - 2},${v - 6},0.35)`);
        grd.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = grd;
        g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      const img = g.getImageData(0, 0, w, h);
      for (let i = 0; i < img.data.length; i += 4) { // fine grain
        const n = (r() - 0.5) * 26;
        img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
      }
      g.putImageData(img, 0, 0);
      g.strokeStyle = "rgba(90,88,84,0.35)"; // saw-cut joints
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(0, 1); g.lineTo(w, 1); g.moveTo(1, 0); g.lineTo(1, h); g.stroke();
    }, [3, 3]);
    const wood = canvasTexture(512, 512, (g, w, h) => {
      const r = rng(3);
      g.fillStyle = "#b98a5a";
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        const v = Math.sin(y * 0.07 + Math.sin(y * 0.013) * 4) * 0.5 + 0.5;
        g.fillStyle = `rgba(${110 + v * 40},${70 + v * 25},${40 + v * 15},${0.18 + r() * 0.12})`;
        g.fillRect(0, y, w, 2);
      }
    });
    const cardboard = canvasTexture(512, 512, (g, w, h) => {
      const r = rng(11);
      g.fillStyle = "#b8956a";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(80,55,30,${r() * 0.06})`; g.fillRect(r() * w, r() * h, 2, 2); }
      g.fillStyle = "#c9ab7f"; // tape
      g.fillRect(w * 0.44, 0, w * 0.12, h);
      g.fillStyle = "#f4f2ec"; // label
      g.fillRect(w * 0.12, h * 0.16, w * 0.24, h * 0.12);
      g.fillStyle = "#3a3a3a";
      for (let i = 0; i < 3; i++) g.fillRect(w * 0.14, h * (0.18 + i * 0.03), w * (0.14 + r() * 0.06), h * 0.012);
    });
    const pallet = canvasTexture(256, 256, (g, w, h) => {
      g.fillStyle = "#a57d52";
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(90,60,30,${0.08 + (y % 7) * 0.01})`; g.fillRect(0, y, w, 1); }
    });
    const wall = canvasTexture(512, 512, (g, w, h) => {
      g.fillStyle = "#d9dad8";
      g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 32) { // corrugated panels
        const grd = g.createLinearGradient(x, 0, x + 32, 0);
        grd.addColorStop(0, "rgba(255,255,255,0.35)");
        grd.addColorStop(0.5, "rgba(0,0,0,0.08)");
        grd.addColorStop(1, "rgba(255,255,255,0.35)");
        g.fillStyle = grd;
        g.fillRect(x, 0, 32, h);
      }
    }, [8, 1]);
    return { concrete, wood, cardboard, pallet, wall };
  }, []);
}

type Tex = ReturnType<typeof useTextures>;

// Two-way pallet with three runners and top boards, 1200 x 1000 x 140 mm.
function Pallet({ at, tex }: { at: V3; tex: Tex }) {
  const mat = <meshStandardMaterial map={tex.pallet} roughness={0.9} />;
  return (
    <group position={at}>
      {[-430, 0, 430].map((y) => (
        <mesh key={y} position={[0, y, 50]} castShadow receiveShadow><boxGeometry args={[1200, 120, 100]} />{mat}</mesh>
      ))}
      {[-540, -360, -180, 0, 180, 360, 540].map((x) => (
        <mesh key={x} position={[x, 0, 120]} castShadow receiveShadow><boxGeometry args={[120, 1000, 22]} />{mat}</mesh>
      ))}
    </group>
  );
}

function BoxStack({ at, tex, seed, levels = 2 }: { at: V3; tex: Tex; seed: number; levels?: number }) {
  const r = rng(seed);
  const boxes: { p: V3; s: V3; rot: number }[] = [];
  for (let k = 0; k < levels; k++)
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        if (k === levels - 1 && r() < 0.25) continue;
        const s: V3 = [560 - r() * 40, 470 - r() * 30, 420 - r() * 40];
        boxes.push({ p: [-290 + i * 580, -245 + j * 490, 131 + s[2] / 2 + k * 430], s, rot: (r() - 0.5) * 0.04 });
      }
  return (
    <group position={at}>
      <Pallet at={[0, 0, 0]} tex={tex} />
      {boxes.map((b, i) => (
        <mesh key={i} position={b.p} rotation={[0, 0, b.rot]} castShadow receiveShadow>
          <boxGeometry args={b.s} />
          <meshStandardMaterial map={tex.cardboard} roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

// Selective pallet rack: blue uprights, orange beams, three levels, bays 2700 mm wide, along the model Y axis.
function Rack({ x, y0, bays, tex, seed }: { x: number; y0: number; bays: number; tex: Tex; seed: number }) {
  const blue = <meshStandardMaterial color="#1f4fa0" roughness={0.45} metalness={0.3} />;
  const orange = <meshStandardMaterial color="#e2641c" roughness={0.45} metalness={0.3} />;
  const depth = 1100, bay = 2700, H = 4200;
  const levels = [0, 1450, 2900];
  return (
    <group>
      {Array.from({ length: bays + 1 }, (_, i) => y0 + i * bay).map((y) =>
        [x - depth / 2, x + depth / 2].map((ux) => (
          <mesh key={`${y}-${ux}`} position={[ux, y, H / 2]} castShadow><boxGeometry args={[80, 80, H]} />{blue}</mesh>
        )))}
      {Array.from({ length: bays }, (_, i) => y0 + i * bay + bay / 2).map((yc, bi) => (
        <group key={yc}>
          {levels.slice(1).map((z) =>
            [x - depth / 2, x + depth / 2].map((bx) => (
              <mesh key={`${z}-${bx}`} position={[bx, yc, z - 60]} castShadow><boxGeometry args={[60, bay - 80, 120]} />{orange}</mesh>
            )))}
          {levels.map((z, li) =>
            [-1, 1].map((side) => (
              <BoxStack key={`${li}-${side}`} at={[x, yc + side * 640, z]} tex={tex} seed={seed + bi * 17 + li * 5 + side} levels={li === 2 ? 1 : 2} />
            )))}
        </group>
      ))}
    </group>
  );
}

function Screwdriver({ at, rot }: { at: V3; rot: number }) {
  return (
    <group position={at} rotation={[0, 0, rot]}>
      <mesh position={[0, 0, 14]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[14, 70, 6, 16]} />
        <meshStandardMaterial color="#c8231f" roughness={0.35} />
      </mesh>
      <mesh position={[-110, 0, 14]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[3.5, 3.5, 130, 12]} />
        <meshStandardMaterial color="#d6d8db" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

export function Warehouse({ shelfAt, shelfTop = 120 }: { shelfAt: V3; shelfTop?: number }) {
  const tex = useTextures();
  const floorTex = useMemo(() => { const t = tex.concrete.clone(); t.repeat.set(14, 14); t.needsUpdate = true; return t; }, [tex]);
  return (
    <group>
      <mesh position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[24000, 24000]} />
        <meshStandardMaterial map={floorTex} roughness={0.92} />
      </mesh>
      {/* painted aisle line */}
      <mesh position={[-900, -500, 1]} receiveShadow><planeGeometry args={[90, 9000]} /><meshStandardMaterial color="#e5b92a" roughness={0.7} /></mesh>
      <Rack x={-2300} y0={-6000} bays={4} tex={tex} seed={1} />
      <Rack x={2600} y0={-6000} bays={4} tex={tex} seed={40} />
      <BoxStack at={[-300, -3400, 0]} tex={tex} seed={90} />
      <BoxStack at={[1100, 2200, 0]} tex={tex} seed={95} levels={1} />
      <mesh position={[0, -6600, 3500]} receiveShadow><planeGeometry args={[24000, 7000]} /><meshStandardMaterial map={tex.wall} roughness={0.8} side={THREE.DoubleSide} /></mesh>
      <mesh position={[-4600, 0, 3500]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[24000, 7000]} />
        <meshStandardMaterial map={tex.wall} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      <Screwdriver at={[shelfAt[0] + 330, shelfAt[1] + 120, 0]} rot={0.35} />
      {/* the shelf: 420 x 300 board on two sides */}
      <group position={shelfAt}>
        <mesh position={[0, 0, shelfTop - 9]} castShadow receiveShadow><boxGeometry args={[420, 300, 18]} /><meshStandardMaterial map={tex.wood} roughness={0.7} /></mesh>
        <mesh position={[-201, 0, (shelfTop - 18) / 2]} castShadow receiveShadow><boxGeometry args={[18, 300, shelfTop - 18]} /><meshStandardMaterial map={tex.wood} roughness={0.7} /></mesh>
        <mesh position={[201, 0, (shelfTop - 18) / 2]} castShadow receiveShadow><boxGeometry args={[18, 300, shelfTop - 18]} /><meshStandardMaterial map={tex.wood} roughness={0.7} /></mesh>
      </group>
    </group>
  );
}
