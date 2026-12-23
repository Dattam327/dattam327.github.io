import { Page, ProjectHead, Block, Note } from "../components";

// Photos and screenshots go here once there are real ones to show: { src, caption }.
const PHOTOS: { src: string; caption: string }[] = [];

function BenchDiagram() {
  return (
    <svg className="diagram" viewBox="0 0 900 300" role="img" aria-label="Block diagram of the automated test bench">
      <rect x="20" y="110" width="150" height="70" />
      <text x="95" y="140" textAnchor="middle">Powertrain</text>
      <text x="95" y="158" textAnchor="middle">subsystem under test</text>
      <rect x="250" y="40" width="160" height="60" />
      <text x="330" y="66" textAnchor="middle">Sensors</text>
      <text x="330" y="84" textAnchor="middle" className="s">wired to the chassis</text>
      <rect x="250" y="190" width="160" height="60" />
      <text x="330" y="216" textAnchor="middle">Heater and load</text>
      <text x="330" y="234" textAnchor="middle" className="s">thermal and load profiles</text>
      <rect x="490" y="110" width="170" height="70" className="hi" />
      <text x="575" y="140" textAnchor="middle">NI CompactDAQ</text>
      <text x="575" y="158" textAnchor="middle" className="s">LabVIEW Real-Time</text>
      <rect x="730" y="40" width="150" height="60" />
      <text x="805" y="66" textAnchor="middle">Pass/fail limits</text>
      <text x="805" y="84" textAnchor="middle" className="s">checked every run</text>
      <rect x="730" y="190" width="150" height="60" />
      <text x="805" y="216" textAnchor="middle">Synchronized log</text>
      <text x="805" y="234" textAnchor="middle" className="s">no manual logging</text>
      <path d="M170 135 L250 70" /><path d="M250 220 L170 160" />
      <path d="M410 70 L490 130" /><path d="M490 160 L410 220" className="n" />
      <text x="452" y="206" className="s">PID loop</text>
      <path d="M660 130 L730 70" /><path d="M660 160 L730 220" />
    </svg>
  );
}

export default function TestBench() {
  return (
    <Page>
      <ProjectHead
        title="Automated test bench"
        line="In my research lab I built and wired an NI CompactDAQ test bench in LabVIEW Real-Time that runs powertrain subsystem validation on its own, with limit checks and logging built in."
        facts={[["Where", "Texas A&M, Embedded Systems R&D"], ["When", "Jul to Dec 2025"], ["Result", "45 to 15 min per run (3x)"], ["Tools", "NI cDAQ, LabVIEW RT, oscilloscope"]]}
      />
      <div className="wrap">
        <div className="duo">
          <figure className="figure">
            <BenchDiagram />
            <figcaption>Simplified block diagram of the bench. It shows how the pieces connect, not the exact wiring.</figcaption>
          </figure>
          <div>
            <div className="bars" style={{ marginTop: 0 }}>
              <div className="bar-row"><span>Manual run</span><span className="bar-wrap"><span className="bar l" style={{ display: "block", width: "100%" }} /></span><span className="num">45 min</span></div>
              <div className="bar-row"><span>Automated run</span><span className="bar-wrap"><span className="bar n" style={{ display: "block", width: "33.3%" }} /></span><span className="num">15 min</span></div>
            </div>
            <p>
              A validation run used to take 45 minutes. On the bench it takes 15: a 67% cut, or three times the runs in the same time.
            </p>
            <p>
              The bench runs closed-loop PID thermal control and load profiling sequences, checks every reading against pass/fail limits automatically and logs
              everything on one synchronized timeline, so nobody writes numbers down during a test. The thermal tests run as repeated cycles.
            </p>
          </div>
        </div>
      </div>

      <Block title="A debugging example">
        <p>
          The rig had recurring motor stalls. I put an oscilloscope and a logic analyzer on it, traced the stalls to a calibration fault
          and corrected the calibration routine, which cleared them.
        </p>
        <p>
          Separately, I rewrote the sensor-polling loop, which cut the time for a calibration pass by 20%.
        </p>
      </Block>

      {PHOTOS.length > 0 && (
        <Block title="Photos">
          <div className="cols">{PHOTOS.map((p) => <figure className="figure" key={p.src}><img src={p.src} alt={p.caption} loading="lazy" /><figcaption>{p.caption}</figcaption></figure>)}</div>
        </Block>
      )}

      <Block title="Other work on the same appointment">
        <ul className="plain">
          <li>Structural and thermal FEA in ANSYS on post-processed 316L stainless parts, with a mesh I built myself.</li>
          <li>Commissioned an MR-1 CNC mill for the lab: spindle tramming, axis calibration, backlash compensation and test cuts to under 0.005 in.</li>
          <li>Modelled layer height against surface roughness in DED additive manufacturing with Python.</li>
        </ul>
        <Note>There are no photos of the bench on this page yet.</Note>
      </Block>
    </Page>
  );
}
