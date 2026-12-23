import { Page, ProjectHead, Block, Note } from "../components";

const FMEA = [
  { mode: "Caliper bolts under-torqued", before: 270, after: 36, action: "Torque-spec lookup and a paint stripe on every bolt" },
  { mode: "Wrong pads ordered", before: 96, after: 24, action: "VIN decode and a part scan before the job" },
];

export default function Pitstop() {
  return (
    <Page>
      <ProjectHead
        title="Pitstop Pros diagnostics"
        line="Pitstop Pros is the mobile auto repair business I started in 2022 and run myself. It began as brake repair at the customer's doorstep and grew into diagnosis and repair across most vehicle systems."
        facts={[["Since", "May 2022"], ["Customers", "70+ active"], ["Based", "Sugar Land, TX"], ["Tools", "Foxwell scan tool, BMW ISTA / E-Sys"]]}
      />
      <div className="wrap">
        <div className="case">
          <h2>Case: P0102 on a 2011 Volvo XC70</h2>
          <dl>
            <dt>Code</dt><dd>P0102, mass air flow circuit low</dd>
            <dt>Root cause</dt><dd>A clogged PCV flame trap</dd>
            <dt>Why it's here</dt><dd>The code names the MAF circuit, but the cause was in the crankcase ventilation. It's a good example of the gap between what a code says and what's actually wrong.</dd>
          </dl>
        </div>
        <div className="case" style={{ marginTop: 28 }}>
          <h2>Case: P0303</h2>
          <dl>
            <dt>Code</dt><dd>P0303, cylinder 3 misfire</dd>
            <dt>Root cause</dt><dd>A fuel-fouled spark plug</dd>
          </dl>
        </div>
      </div>

      <Block title="Process FMEA of the brake job">
        <p>
          I ran a process FMEA on my front brake pad replacement, seven failure modes ranked by risk priority number. I completed the actions for the top two;
          the other five are still proposals, so they're not shown as done.
        </p>
        {FMEA.map((f) => (
          <div key={f.mode} style={{ marginBottom: 16 }}>
            <div>{f.mode}</div>
            <div className="bars" style={{ margin: "6px 0 2px" }}>
              <div className="bar-row"><span className="mute">Before</span><span className="bar-wrap"><span className="bar l" style={{ display: "block", width: `${(f.before / 270) * 100}%` }} /></span><span className="num">RPN {f.before}</span></div>
              <div className="bar-row"><span className="mute">After</span><span className="bar-wrap"><span className="bar n" style={{ display: "block", width: `${(f.after / 270) * 100}%` }} /></span><span className="num">RPN {f.after}</span></div>
            </div>
            <div className="note" style={{ margin: 0 }}>{f.action}</div>
          </div>
        ))}
        <Note>The top risk fell 87%. The FMEA started as a class assignment that I applied to my own business.</Note>
      </Block>

      <Block title="What the work covers">
        <ul className="plain">
          <li>Diagnosis with a Foxwell bi-directional scan tool: live PID streaming, fault isolation and actuation tests across makes.</li>
          <li>BMW module coding and firmware flashing with ISTA and E-Sys over ENET (UDS underneath).</li>
          <li>Brakes, suspension, steering, CV axles, wheel bearings, cooling (including electric water pumps) and drivetrain repairs, plus hybrid (Prius) batteries.</li>
          <li>Timing belts, oil pumps, valve bodies, cooler lines and CVT fluid service.</li>
          <li>Running every parts order through a commercial supplier account has saved more than $10,000 so far.</li>
        </ul>
        <Note>Before Pitstop I was a senior technician and state safety and emissions inspector at Valvoline. Separately, I have rebuilt three transmissions as a personal project.</Note>
      </Block>
    </Page>
  );
}
