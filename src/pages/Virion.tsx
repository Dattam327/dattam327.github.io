import { useState } from "react";
import { Page, ProjectHead, Block, Note, Figures } from "../components";
import VirionExplorer from "../three/VirionViewer";
import { site } from "../data/site";
import { HEADLINE, MASS_KG, DISP_L, CB_X, BG_MM, BATTERY_KG, BATTERY_X, LEAD_X, RHO_LEAD, DRAG, HAND_CALCS, BUOYANCY_RANGE } from "../data/virion";

function BuoyancyCalc() {
  const [battery, setBattery] = useState(BATTERY_KG);
  const [lead, setLead] = useState(0);
  const [sea, setSea] = useState(false);
  const rho = sea ? 1.025 : 1.0;
  const dBat = battery - BATTERY_KG;
  const mass = MASS_KG + dBat + lead;
  const vol = DISP_L + lead / RHO_LEAD; // the battery sits inside the sealed hull, so it adds no volume
  const net = vol * rho - mass;
  const cgX = (MASS_KG * CB_X + dBat * BATTERY_X + lead * LEAD_X) / mass;
  const cbX = (DISP_L * CB_X + (lead / RHO_LEAD) * LEAD_X) / vol;
  const pitch = (Math.atan2(cgX - cbX, BG_MM) * 180) / Math.PI;
  const state = net > 0.05 ? "Positive: it would rise slowly with the thrusters off" : net < -0.05 ? "Negative: take lead off" : "Close to neutral";
  return (
    <div className="calc">
      <div>
        <label htmlFor="bat"><span>Battery mass</span><span className="num">{battery.toFixed(2)} kg</span></label>
        <input id="bat" type="range" min={0.8} max={1.8} step={0.01} value={battery} onChange={(e) => setBattery(+e.target.value)} />
        <label htmlFor="lead"><span>Lead added or removed</span><span className="num">{lead >= 0 ? "+" : ""}{lead.toFixed(2)} kg</span></label>
        <input id="lead" type="range" min={-1} max={1} step={0.01} value={lead} onChange={(e) => setLead(+e.target.value)} />
        <div className="toggles" style={{ marginTop: 10 }}>
          <button className={`tg ${!sea ? "on" : ""}`} onClick={() => setSea(false)}>Fresh water</button>
          <button className={`tg ${sea ? "on" : ""}`} onClick={() => setSea(true)}>Sea water</button>
          <button className="tg" onClick={() => { setBattery(BATTERY_KG); setLead(0); setSea(false); }}>Reset</button>
        </div>
      </div>
      <div className="readouts">
        <div>
          <div>Net buoyancy</div>
          <div className={`big ${net < 0 ? "neg" : ""}`}>{net >= 0 ? "+" : ""}{net.toFixed(2)} kg</div>
          <div className="note" style={{ margin: 0 }}>{state}</div>
        </div>
        <div>
          <div>Static trim</div>
          <div className="big">{Math.abs(pitch) < 0.05 ? "0.0°" : `${Math.abs(pitch).toFixed(1)}°`}</div>
          <div className="note" style={{ margin: 0 }}>{Math.abs(pitch) < 0.05 ? "Level" : pitch > 0 ? "Nose down" : "Nose up"}, CG {(cgX - cbX >= 0 ? "+" : "") + (cgX - cbX).toFixed(1)} mm from CB</div>
        </div>
        <div>
          <div>Totals</div>
          <div className="num" style={{ fontSize: "0.95rem", marginTop: 6 }}>{mass.toFixed(2)} kg<br />{vol.toFixed(2)} L displaced</div>
        </div>
      </div>
    </div>
  );
}

function DragChart() {
  const W = 560, H = 250, pad = { l: 40, r: 12, t: 12, b: 36 };
  const xs = (v: number) => pad.l + ((v - 0.4) / 1.2) * (W - pad.l - pad.r);
  const ys = (v: number) => H - pad.b - (v / 110) * (H - pad.t - pad.b);
  const line = (vals: number[]) => DRAG.speeds.map((s, i) => `${i ? "L" : "M"}${xs(s)},${ys(vals[i])}`).join(" ");
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Predicted drag against speed">
        {[0, 25, 50, 75, 100].map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={ys(t)} y2={ys(t)} className="grid" />
            <text x={pad.l - 8} y={ys(t) + 4} textAnchor="end" className="ax">{t}</text>
          </g>
        ))}
        {DRAG.speeds.map((s) => <text key={s} x={xs(s)} y={H - pad.b + 16} textAnchor="middle" className="ax">{s.toFixed(1)} m/s</text>)}
        <line x1={pad.l} x2={W - pad.r} y1={ys(DRAG.thrust2x)} y2={ys(DRAG.thrust2x)} className="lim" />
        <text x={W - pad.r} y={ys(DRAG.thrust2x) - 6} textAnchor="end" className="ax">2x T200 bollard thrust, 103 N</text>
        <path d={line(DRAG.vehicle)} className="s1" />
        <path d={line(DRAG.hull)} className="s2" />
        {DRAG.speeds.map((s, i) => (
          <g key={s}>
            <circle cx={xs(s)} cy={ys(DRAG.vehicle[i])} r={3} className="p1" />
            <text x={xs(s) + 7} y={ys(DRAG.vehicle[i]) - 6} className="lb">{DRAG.vehicle[i]} N</text>
            <circle cx={xs(s)} cy={ys(DRAG.hull[i])} r={3} className="p2" />
          </g>
        ))}
        <text x={xs(1.5) - 8} y={ys(DRAG.hull[2]) + 16} textAnchor="end" className="ax">hull only</text>
        <text x={xs(1.5) - 8} y={ys(DRAG.vehicle[2]) + 4} textAnchor="end" className="ax">whole vehicle</text>
      </svg>
      <figcaption>Drag in newtons against speed. Whole vehicle = CFD hull + a friction allowance + hand-estimated appendage drag (about ±30%). Hull only = OpenFOAM, k-ω SST.</figcaption>
    </figure>
  );
}

export default function Virion() {
  return (
    <Page>
      <ProjectHead
        title="Virion v2"
        line="A 1 m underwater vehicle I designed in Autodesk Fusion. Every part comes from one parametric build script run through Fusion MCP; I then checked it for collisions, trim, pressure and drag."
        facts={[["Status", "Designed and simulated, not built yet"], ["Tools", "Fusion, OpenFOAM, Python"], ["Depth rating", "20 m (calculated)"], ["Mass", "19.68 kg (calculated)"]]}
        links={[{ href: "https://github.com/Dattam327/virion", label: "Repository" }]}
      />
      <div className="wrap">
        <VirionExplorer />
        <Figures items={HEADLINE.map((h) => ({ value: h.value, label: h.label.includes("Predicted") ? h.label + " (CFD)" : h.label.includes("mass") ? h.label + " from the Fusion model" : h.label }))} />
      </div>

      <Block title="Buoyancy and trim">
        <p>
          My first mass pass put the centre of gravity 55 mm behind the centre of buoyancy, which would have pitched the vehicle steeply nose-up.
          Moving the battery and lead forward and adding syntactic foam in the tail brought it within 1 mm, and a last 5 mm lead move put the CG
          directly over the CB. The battery mass is an assumption (1.15 kg), so try a heavier one.
        </p>
        <BuoyancyCalc />
        <Note>
          Calculated from the Fusion mass model (19.68 kg, 19.79 L). Pitch is a small-angle estimate with BG held at {BG_MM} mm. The assumed part-mass ranges alone
          span {BUOYANCY_RANGE.low} to +{BUOYANCY_RANGE.high} kg (expected {BUOYANCY_RANGE.expected} kg), so the lead gets trimmed after the parts are weighed.
        </Note>
      </Block>

      <Block title="Drag">
        <div className="duo">
          <figure className="figure">
            <img src="img/virion-cfd-1ms.webp" alt="CFD velocity field around the hull at 1 m/s, as designed and with fairings" loading="lazy" />
            <figcaption>Velocity at 1.0 m/s, as designed (top) and faired (bottom). Axisymmetric RANS, hull only.</figcaption>
          </figure>
          <div>
            <p>
              The CFD showed the step from the dome up to the 194 mm rim tripping a separation bubble along most of the tube. A printed nose ring
              tangent to the dome, plus 20° ramps on the collars and lips, cut predicted hull drag from 7.9 N to 6.6 N at 1 m/s.
            </p>
            <div className="bars">
              {DRAG.variants.map((v, i) => (
                <div className="bar-row" key={v.name}>
                  <span>{v.name}</span>
                  <span className="bar-wrap"><span className={`bar ${i === 2 ? "n" : ""}`} style={{ display: "block", width: `${(v.n / 8) * 100}%` }} /></span>
                  <span className="num">{v.n.toFixed(2)} N</span>
                </div>
              ))}
            </div>
            <Note>For the whole vehicle the fairings save about 5%. The mid thrusters sit side-on to the flow and are the biggest remaining drag item.</Note>
          </div>
        </div>
        <DragChart />
      </Block>

      <Block title="Pressure at 20 m">
        <div className="scroll">
          <table className="tbl">
            <thead><tr><th>Part</th><th>Check</th><th>Result</th><th>Margin</th></tr></thead>
            <tbody>{HAND_CALCS.map((r) => <tr key={r.check}><td>{r.part}</td><td>{r.check}</td><td className="num">{r.result}</td><td>{r.margin}</td></tr>)}</tbody>
          </table>
        </div>
        <Note>Buckling of the tube, not hoop stress, sets the 1/8 in wall. All four are reproduced by <code>scripts/hand_calcs.py</code> in the repository.</Note>
      </Block>

      <Block title="Drawing and renders">
        <div className="duo">
          <figure className="figure">
            <a href="img/vh03-drawing-full.webp" target="_blank" rel="noreferrer"><img src="img/vh03-drawing.webp" alt="VH-03 rear end cap drawing with GD&T" loading="lazy" /></a>
            <figcaption>
              VH-03 rear end cap, dimensioned to ASME Y14.5.{" "}
              <a href="img/vh03-drawing-full.webp" target="_blank" rel="noreferrer">Full size</a>
              {site.drawingPdf && <>{" · "}<a href={site.drawingPdf} target="_blank" rel="noreferrer">PDF</a></>}
            </figcaption>
          </figure>
          <figure className="figure">
            <img src="img/virion-exploded.webp" alt="Fusion render of the exploded Virion v2 assembly" loading="lazy" />
            <figcaption>Fusion render of the exploded assembly, made before the fairings were added.</figcaption>
          </figure>
        </div>
      </Block>

      <Block title="What it can't do yet">
        <p>It hasn't been built, so nothing on this page is a test result. It also can't navigate on its own: GPS doesn't work underwater, so long-range autonomy would need a DVL or acoustic positioning. Before claiming any depth, the plan is:</p>
        <ol className="steps">
          <li>Vacuum leak test through the vent at −0.5 bar for 15 minutes.</li>
          <li>Pressure test to 1.5x design depth, a 30 m equivalent.</li>
          <li>Pool trim, then depth and heading hold on the tether.</li>
          <li>3D CFD with the thrusters and skids, then a tow or coast-down test to check the drag numbers.</li>
        </ol>
      </Block>
    </Page>
  );
}
