import { Link } from "react-router-dom";
import { Page } from "../components";
import { HAND_CALCS } from "../data/virion";

const TOC = [
  ["hull", "Hull wall"],
  ["seals", "Seals"],
  ["trim", "Trim"],
  ["fusion", "Checks in Fusion"],
  ["cfd", "CFD limits"],
  ["claims", "Measured or calculated"],
];

export default function Notes() {
  return (
    <Page>
      <div className="wrap" style={{ paddingTop: 30 }}>
        <h1>Engineering notes</h1>
        <p className="phead-line">The calculations and checks behind the projects, for anyone who wants more than the summary.</p>
      </div>
      <div className="wrap article">
        <nav className="toc" aria-label="On this page">
          {TOC.map(([id, label]) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); }}>{label}</a>)}
        </nav>
        <div>
          <section id="hull">
            <h2>Virion: what sets the hull wall</h2>
            <p>
              The hull is a 6061-T6 tube with a 1/8 in wall. At the 20 m design depth, hoop stress leaves a large margin; long-tube buckling is the check that
              governs, at about 6.6x.
            </p>
            <div className="scroll">
              <table className="tbl">
                <thead><tr><th>Part</th><th>Check</th><th>Result</th><th>Margin</th></tr></thead>
                <tbody>{HAND_CALCS.map((r) => <tr key={r.check}><td>{r.part}</td><td>{r.check}</td><td className="num">{r.result}</td><td className="num">{r.margin}</td></tr>)}</tbody>
              </table>
            </div>
          </section>
          <section id="seals">
            <h2>Seals: two radial O-rings and a face seal per end</h2>
            <p>
              Each end has a redundant pair of radial AS568-256 O-rings plus an AS568-252 face seal. As modeled, the radial gland gives 17% squeeze and 71% fill,
              and the face groove 28% squeeze and 81% fill. The face groove is the tighter of the two, and it still needs checking against the Parker O-ring
              handbook tables before anything is machined.
            </p>
          </section>
          <section id="trim">
            <h2>Trim, worked out on paper</h2>
            <p>
              The first mass pass put the centre of gravity 55 mm aft of the centre of buoyancy. Moving the battery and lead forward and adding 420 cm³ of
              syntactic foam in the tail brought it within 1 mm, and a final 5 mm lead move put the CG directly over the CB, with 24.5 mm of BG.
            </p>
            <ul className="plain">
              <li>Sliding the lead 5.6 mm moves the CG 1 mm.</li>
              <li>A battery 300 g heavier than assumed leaves the vehicle about 0.19 kg negative in fresh water.</li>
              <li>Part-mass uncertainty spans −0.58 to +0.43 kg (expected −0.07 kg), so the lead gets trimmed after the parts are weighed.</li>
            </ul>
            <p><Link to="/projects/virion" className="arrow">Try the buoyancy calculator</Link></p>
          </section>
          <section id="fusion">
            <h2>Checks run in Fusion</h2>
            <ul className="plain">
              <li>Interference analysis: 0 collisions. All 100 overlaps are accounted for: 8 designed O-ring squeeze, 88 inside the vendor thruster model, 4 cable ends.</li>
              <li>Volumes against hand calculations: hull tube 962.11 cm³ both ways, lead bars 155.00 cm³.</li>
              <li>Mass from each body's volume and a density table, plus fixed estimates for bought parts: 19.68 kg.</li>
            </ul>
          </section>
          <section id="cfd">
            <h2>What the CFD does and doesn't cover</h2>
            <p>
              The CFD is a 2D axisymmetric, steady RANS model of the hull only (OpenFOAM, k-ω SST). Appendage drag is a hand estimate, roughly ±30%, and it's
              larger than the hull's own drag. Separation off sharp steps is only approximate in RANS. A 3D run with the thrusters and skids, and then a tow or
              coast-down test, would be needed to confirm the numbers.
            </p>
          </section>
          <section id="claims">
            <h2>Measured, calculated or simulated</h2>
            <p>
              Each project page says which numbers are measured and which are calculated or simulated. Virion is a design, so nothing on its page is a test
              result. Fusion MCP's CI runs against a stub of the Fusion API, so a separate smoke script checks real geometry in Fusion. The telemetry pipeline's
              restart behaviour is covered by tests; its throughput hasn't been measured. The PX4 page describes a simulation campaign only.
            </p>
          </section>
        </div>
        <div />
      </div>
    </Page>
  );
}
