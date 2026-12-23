import { useEffect, useState } from "react";
import { Page, ProjectHead, Block, Note } from "../components";
import PlateCanvas, { PLATE, plateVolume } from "../three/PlateDemo";

interface Step { tool: string; args: string; label: string; result: (s: number) => string }

const STEPS: Step[] = [
  { label: "Check connection", tool: "fusion_status", args: "{}", result: () => `{"connected": true, "scripts_enabled": false}` },
  { label: "New design", tool: "new_design", args: `{"name": "bracket_plate"}`, result: () => `{"ok": true}` },
  { label: "Sketch the outline", tool: "sketch_rectangle", args: `{"plane": "XY", "width": 60, "height": 40}`, result: () => `{"sketch": "Sketch1", "profiles": 1}` },
  { label: "Extrude 8 mm", tool: "extrude", args: `{"profile": 0, "distance": 8}`, result: () => `{"body": "Body1"}` },
  { label: "Sketch the holes", tool: "sketch_circle", args: `{"face": "top", "diameter": 5.5, "x4"}`, result: () => `{"sketch": "Sketch2", "profiles": 4}` },
  { label: "Cut M5 clearance", tool: "cut_hole", args: `{"through_all": true}`, result: () => `{"ok": true}` },
  { label: "Fillet 4 mm", tool: "fillet", args: `{"edges": "vertical", "radius": 4}`, result: () => `{"ok": true}` },
  { label: "Mass in 6061", tool: "get_body_properties", args: `{"body": "Body1"}`,
    result: (s) => `{"volume_mm3": ${plateVolume(s).toFixed(1)}, "mass_g": ${((plateVolume(s) * PLATE.density) / 1000).toFixed(2)}}` },
  { label: "Export STEP", tool: "export", args: `{"format": "STEP"}`, result: () => `{"path": "exports/bracket_plate.step"}` },
];

function CadDemo() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    if (step >= STEPS.length) { setPlaying(false); return; }
    const t = window.setTimeout(() => setStep((s) => s + 1), 850);
    return () => window.clearTimeout(t);
  }, [playing, step]);
  const geo = Math.max(0, step - 1); // fusion_status draws nothing
  const vol = plateVolume(geo);
  return (
    <div className="cad">
      <div className="cad-cmds">
        <div className="toggles" style={{ marginBottom: 8 }}>
          <button className="tg on" onClick={() => { setStep(0); setPlaying(true); }}>Play the sequence</button>
          <button className="tg" onClick={() => { setPlaying(false); setStep(0); }}>Reset</button>
        </div>
        {STEPS.map((s, i) => (
          <button key={s.tool + i} className={`cmd ${i < step ? "done" : ""} ${i === step - 1 ? "cur" : ""}`} onClick={() => { setPlaying(false); setStep(i + 1); }}>
            <span className="i">{i + 1}</span>
            <span>{s.label}<br /><code>{s.tool}</code></span>
          </button>
        ))}
      </div>
      <div className="cad-geo">
        <div style={{ position: "relative", flex: 1, minHeight: 380 }}>
          <PlateCanvas step={geo} />
          {geo >= 3 && (
            <div className="cad-props">
              {PLATE.w} x {PLATE.h} x {PLATE.t} mm<br />
              {vol.toFixed(0)} mm³ · {((vol * PLATE.density) / 1000).toFixed(1)} g in 6061
            </div>
          )}
        </div>
        <div className="cad-log" aria-live="polite">
          {step === 0 && <div className="ret">Pick a command on the left, or play the whole sequence.</div>}
          {STEPS.slice(0, step).map((s, i) => (
            <div key={i}>
              <div className="call">→ {s.tool} {s.args}</div>
              <div className="ret">← {s.result(i)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function FusionMcp() {
  return (
    <Page>
      <ProjectHead
        title="Fusion MCP"
        line="An MCP server and Autodesk Fusion add-in I built that let any MCP client sketch, extrude, revolve, fillet, inspect and export parts in a live Fusion design."
        facts={[["Tools exposed", "24 CAD operations"], ["Tests", "115 in CI, Python 3.10 and 3.12"], ["Real-Fusion check", "8 of 8 passed (Fusion 2707.1.23, Mac)"], ["Stack", "Python, Fusion API, MCP"]]}
        links={[{ href: "https://github.com/Dattam327/fusion-mcp", label: "Repository" }, { href: "https://github.com/Dattam327/fusion-mcp/actions/workflows/tests.yml", label: "CI runs" }]}
      />
      <div className="wrap">
        <CadDemo />
        <Note>
          This is a replay in your browser, drawn with three.js. It doesn't connect to Fusion and the arguments are shortened. The part is the first example in the
          README: a 60 x 40 x 8 mm plate, four M5 clearance holes 6 mm in from each corner, vertical edges filleted at 4 mm. Volume and mass are calculated here from those dimensions.
        </Note>
      </div>

      <Block title="How a request reaches Fusion">
        <div className="arch">
          <span><b>MCP client</b></span>
          <span className="to"><i>stdio</i> <b>fusion-mcp server</b></span>
          <span className="to"><i>HTTP on 127.0.0.1 with a token</i> <b>FusionMCP add-in</b></span>
          <span className="to"><i>CustomEvent</i> <b>Fusion main thread</b></span>
        </div>
        <p>
          Fusion's API is only safe on its main thread, so the add-in runs a small local HTTP server, hands each request to the main thread through a
          <code>CustomEvent</code>, waits for the result and returns it. The MCP server stays thin: one tool per operation, each forwarding to a validated function.
        </p>
      </Block>

      <Block title="Keeping it safe on a desktop">
        <ul className="plain">
          <li>It listens on 127.0.0.1 only and checks the Host header, which blocks DNS rebinding.</li>
          <li>Any request with an Origin header gets a 403, so a browser tab can't drive it even with a valid token.</li>
          <li>A fresh random token each start, compared in constant time, deleted when the add-in stops.</li>
          <li>JSON only, a 5 MB body cap, and every field type-checked before any CAD call.</li>
          <li>Exports can't leave the export folder, and the <code>run_script</code> escape hatch is off unless an environment switch turns it on.</li>
        </ul>
      </Block>

      <Block title="Testing">
        <p>
          CI runs 115 tests on every push against a stub of the Fusion API, so it needs no Fusion install. An end-to-end test drives a real MCP client against the real
          server and the real add-in HTTP layer, with only Fusion faked. Because the stub can't prove the geometry is right, a separate smoke script builds a plate and a rod
          in real Fusion and checks volume and bounding box: 8 of 8 passed on Fusion 2707.1.23.
        </p>
        <p>I also used it to generate the whole <a href="#/projects/virion">Virion v2</a> assembly from one parametric script.</p>
        <img src="https://github.com/Dattam327/fusion-mcp/actions/workflows/tests.yml/badge.svg" alt="Live test status from GitHub Actions" style={{ height: 20 }} />
      </Block>
    </Page>
  );
}
