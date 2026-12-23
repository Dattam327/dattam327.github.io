import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { Page, Figures } from "../components";
import { site } from "../data/site";
import { ProjectIndex } from "./Projects";

const VirionCanvas = lazy(() => import("../three/VirionViewer").then((m) => ({ default: m.VirionCanvas })));

export default function Home() {
  const [explode, setExplode] = useState(0);
  return (
    <Page>
      <section className="wrap intro">
        <div className="intro-text">
          <h1>{site.name}</h1>
          <p className="lead">{site.tagline}</p>
          <p className="mute" style={{ margin: "0 0 6px" }}>Mechatronics, {site.school}. Graduating {site.graduation}.</p>
          <p className="seeking">{site.seeking}.</p>
          <div className="actions">
            <Link to="/projects" className="solid">View projects</Link>
            {site.resumePdf ? (
              <a href={site.resumePdf} className="arrow" target="_blank" rel="noreferrer">Download resume</a>
            ) : site.resumeImage ? (
              <Link to="/resume" className="arrow">Resume</Link>
            ) : null}
            <a href={site.github} className="arrow" target="_blank" rel="noreferrer">GitHub</a>
            <Link to="/contact" className="arrow">Contact</Link>
          </div>
        </div>
        <div>
          <div className="stage">
            <Suspense fallback={<div style={{ height: "min(62vh, 560px)" }} />}>
              <VirionCanvas view={{ explode, hullOpacity: 1, faired: true, selected: null }} onSelect={() => {}} spin height="min(62vh, 560px, 85vw)" />
            </Suspense>
          </div>
          <div className="stage-cap">
            <span>Virion v2, assembled from the Fusion part meshes. Drag to turn it.</span>
            <span>
              <button onClick={() => setExplode(explode ? 0 : 1)}>{explode ? "Assemble" : "Explode"}</button>
              {"  "}<Link to="/projects/virion" className="arrow" style={{ marginRight: 0, marginLeft: 16 }}>Open the model</Link>
            </span>
          </div>
        </div>
      </section>

      <section className="wrap">
        <Figures items={[
          { value: "3x", label: "Test throughput on the lab bench: 45 to 15 minutes per validation run" },
          { value: "65 h → 15 min", label: "AS9102 FAI data extraction per drawing package at Tata; engineers then verify each drawing" },
          { value: "17%", label: "Predicted hull drag reduction on Virion v2 from CFD-driven fairings (simulation)" },
        ]} />
      </section>

      <section className="wrap">
        <div className="sec-title">
          <h2>Projects</h2>
          <Link to="/projects" className="arrow" style={{ marginRight: 0 }}>All projects</Link>
        </div>
        <ProjectIndex />
      </section>

      <section className="wrap split">
        <h2>Where the hands-on part comes from</h2>
        <div>
          <p>
            Since 2022 I have run Pitstop Pros, a mobile auto repair business with 70+ active customers, and that is where I learned vehicle
            diagnostics. One case I like: a P0102 MAF code on a 2011 Volvo XC70 that I traced to a clogged PCV flame trap.
          </p>
          <p>
            At Tata Advanced Systems I worked in aerospace quality: I performed first article inspections, designed a CMM inspection fixture
            and wrote the tools that pulled inspection data into SPC charts.
          </p>
          <Link to="/projects/pitstop-diagnostics" className="arrow">The repair case file</Link>
          <Link to="/experience" className="arrow">Experience</Link>
        </div>
      </section>
    </Page>
  );
}
