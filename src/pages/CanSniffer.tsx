import { Page, ProjectHead, Block, Note } from "../components";

// Photos, scope captures or a recorded log go here once Datta shares them: { src, caption }.
const MEDIA: { src: string; caption: string }[] = [];

// One CAN bit at 500 kbps (2 µs) with the sample point at 87.5%.
function BitTiming() {
  const x0 = 40, w = 800, sp = x0 + w * 0.875;
  return (
    <svg className="diagram" viewBox="0 0 880 170" role="img" aria-label="One CAN bit at 500 kbps with the sample point at 87.5 percent">
      <rect x={x0} y="50" width={w * 0.875} height="40" className="fillrule" />
      <rect x={sp} y="50" width={w * 0.125} height="40" className="fillrule" style={{ opacity: 0.5 }} />
      <line x1={x0} y1="40" x2={x0} y2="100" />
      <line x1={x0 + w} y1="40" x2={x0 + w} y2="100" />
      <line x1={sp} y1="30" x2={sp} y2="110" className="n" style={{ strokeWidth: 2 }} />
      <text x={sp} y="22" textAnchor="middle">sample point, 87.5%</text>
      <text x={x0 + (w * 0.875) / 2} y="76" textAnchor="middle" className="s">before the sample point: 1.75 µs</text>
      <text x={sp + (w * 0.125) / 2} y="76" textAnchor="middle" className="s">0.25 µs</text>
      <text x={x0} y="130" textAnchor="start" className="s">bit start</text>
      <text x={x0 + w} y="130" textAnchor="end" className="s">2.0 µs at 500 kbps</text>
    </svg>
  );
}

const SPECS: [string, string][] = [
  ["Bus speed", "500 kbps"],
  ["Sample point", "87.5%"],
  ["Live traffic handled", "about 1,500+ frames per second"],
  ["Dropped frames", "0"],
  ["CAN error counters (TEC / REC)", "0 / 0 under that load"],
  ["OBD-II coverage", "12+ Mode 01 PIDs and Mode 03 DTCs"],
  ["Request to response", "under 5 ms"],
];

export default function CanSniffer() {
  return (
    <Page>
      <ProjectHead
        title="OBD-II and CAN bus sniffer"
        line="A personal project in bare-metal embedded C on an STM32. It captures every frame on a car's CAN bus and runs OBD-II diagnostics, and I checked it on a real vehicle."
        facts={[["Type", "Personal project"], ["Platform", "STM32, bare-metal C"], ["Validated on", "Oscilloscope and live ECU traffic"], ["Code", "Not public yet"]]}
      />
      <div className="wrap">
        <div className="duo">
          <div>
            <BitTiming />
            <Note>Bit timing I configured on the STM32's CAN peripheral, drawn to scale. I verified the differential signal and bit timing on an oscilloscope.</Note>
          </div>
          <div>
            <div className="scroll">
              <table className="tbl">
                <thead><tr><th>Measured on a live vehicle bus</th><th></th></tr></thead>
                <tbody>{SPECS.map(([k, v]) => <tr key={k}><td>{k}</td><td className="num">{v}</td></tr>)}</tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <Block title="How it captures without dropping frames">
        <div className="arch">
          <span><b>Car's CAN bus</b> <i>via the OBD-II port</i></span>
          <span className="to"><b>STM32 CAN peripheral</b></span>
          <span className="to"><b>Short RX interrupt</b></span>
          <span className="to"><b>Lock-free ring buffer</b></span>
          <span className="to"><b>OBD-II state machine</b></span>
        </div>
        <p>
          The receive interrupt does as little as possible: it copies the frame into a lock-free ring buffer and returns, so the bus is never waiting on the main loop.
          Diagnostics run in a non-blocking OBD-II request and response state machine on top of that.
        </p>
      </Block>
      {MEDIA.length > 0 && (
        <Block title="From the bench">
          <div className="cols">{MEDIA.map((m) => <figure className="figure" key={m.src}><img src={m.src} alt={m.caption} loading="lazy" /><figcaption>{m.caption}</figcaption></figure>)}</div>
        </Block>
      )}
      <Block title="What's not here yet">
        <p>No code, photos or recorded logs are posted yet, so there's no replay of a session. This isn't production hardware.</p>
      </Block>
    </Page>
  );
}
