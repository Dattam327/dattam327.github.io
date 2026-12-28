import { lazy, Suspense, useEffect, useState } from "react";
import { NavLink, Route, Routes, useLocation, Link } from "react-router-dom";
import { site } from "./data/site";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import Experience from "./pages/Experience";
import Notes from "./pages/Notes";
import Contact from "./pages/Contact";
import Resume from "./pages/Resume";
import Telemetry from "./pages/Telemetry";
import STM32 from "./pages/STM32";
import TestBench from "./pages/TestBench";
import PX4 from "./pages/PX4";
import CanSniffer from "./pages/CanSniffer";
import Pitstop from "./pages/Pitstop";
import Floor from "./pages/Floor";
import Scuttle from "./pages/Scuttle";

const Virion = lazy(() => import("./pages/Virion"));
const FusionMcp = lazy(() => import("./pages/FusionMcp"));

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  const nav: [string, string][] = [
    ["/projects", "Projects"],
    ["/experience", "Experience"],
    ["/notes", "Notes"],
    ...(site.resumePdf || site.resumeImage ? ([["/resume", "Resume"]] as [string, string][]) : []),
    ["/contact", "Contact"],
  ];
  return (
    <>
      <ScrollTop />
      <header className="top">
        <div className="wrap top-in">
          <Link to="/" className="name">Datta Mullapudi</Link>
          <button className="menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
          <nav id="nav" className={open ? "open" : ""}>
            {nav.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => (isActive ? "on" : "")}>{label}</NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main>
        <Suspense fallback={<div className="wrap loading">Loading…</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/virion" element={<Virion />} />
            <Route path="/projects/test-bench" element={<TestBench />} />
            <Route path="/projects/floor-robot" element={<Floor />} />
            <Route path="/projects/scuttle" element={<Scuttle />} />
            <Route path="/projects/px4-test-campaign" element={<PX4 />} />
            <Route path="/projects/fusion-mcp" element={<FusionMcp />} />
            <Route path="/projects/can-sniffer" element={<CanSniffer />} />
            <Route path="/projects/pitstop-diagnostics" element={<Pitstop />} />
            <Route path="/projects/telemetry-pipeline" element={<Telemetry />} />
            <Route path="/projects/stm32-assembly" element={<STM32 />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
      </main>
      <footer className="foot">
        <div className="wrap foot-in">
          <span>{site.name}, {site.school}</span>
          <span className="foot-links">
            {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
            <a href={site.github} target="_blank" rel="noreferrer">GitHub</a>
            <a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          </span>
        </div>
      </footer>
    </>
  );
}
