import { Link } from "react-router-dom";
import { Page } from "../components";

interface Job { org: string; role: string; when: string; where: string; line: string; points: { k?: string; text: string }[]; more?: { to: string; label: string } }

const JOBS: Job[] = [
  {
    org: "Tata Advanced Systems",
    role: "Process Automation Intern",
    when: "Jun to Aug 2026",
    where: "Hyderabad, India",
    line: "Aerospace quality engineering: inspection, first article inspection, CMM and SPC, and corrective action.",
    points: [
      { k: "65 h → 15 min", text: "I automated AS9102 first article inspection data extraction for a whole drawing package with a Python computer vision pipeline (OpenCV, EasyOCR). Extraction went from 65 hours of manual work to under 15 minutes; engineers then verified each drawing." },
      { k: "98%", text: "Fewer transcription errors from a Python pipeline I built that turns CMM inspection reports into SPC control charts and Cpk tracking, with colour-coded confidence flags on each value." },
      { k: "17%", text: "Less rework and scrap, by monitoring critical dimensions in CMM and SPC data to catch tooling wear and setup drift early and feeding corrective actions back to production." },
      { k: "40%", text: "Faster closure of non-conformance (RCCA) tickets with a corrective action tracker that replaced spreadsheet tracking." },
      { k: "12%", text: "Fewer findings over 25 Gemba audits after I rewrote the Gemba walk procedure using Kaizen." },
      { text: "I also performed AS9102 first article inspections, designed a CMM inspection fixture, helped run and analyze tensile and fatigue tests on aerospace parts, and helped improve production electron beam welding systems." },
    ],
  },
  {
    org: "Texas A&M University",
    role: "Student Researcher, Embedded Systems R&D",
    when: "May 2024 to present",
    where: "College Station, TX",
    line: "Test automation and hardware work for lab research.",
    points: [
      { k: "45 → 15 min", text: "I built and wired an automated NI CompactDAQ test bench in LabVIEW Real-Time that cut powertrain subsystem validation from 45 to 15 minutes per run." },
      { text: "Closed-loop PID thermal control and load profiling sequences, with automatic pass/fail limit checks and synchronized logging, run over repeated thermal cycles." },
      { text: "Structural and thermal FEA in ANSYS on post-processed 316L stainless parts. I built the mesh myself." },
    ],
    more: { to: "/projects/test-bench", label: "The test bench" },
  },
  {
    org: "Pitstop Pros",
    role: "Founder, mobile auto repair",
    when: "May 2022 to present",
    where: "Sugar Land, TX",
    line: "Brake repair at the customer's doorstep, which grew into diagnosis and repair across vehicle systems, including hybrids. 70+ active customers.",
    points: [
      { text: "I diagnose with a Foxwell bi-directional scan tool and code and flash BMW modules with ISTA and E-Sys over ENET (UDS)." },
      { k: "RPN 270 → 36", text: "A seven-failure-mode process FMEA on my brake service. The top risk, under-torqued caliper bolts, fell 87% after I added a torque-spec lookup and paint striping." },
      { k: "$10,000+", text: "Saved on parts by running every order through a commercial supplier account." },
    ],
    more: { to: "/projects/pitstop-diagnostics", label: "Diagnostic cases" },
  },
  {
    org: "Valvoline Instant Oil Change",
    role: "Senior Technician and State Inspector",
    when: "May 2023 to Jan 2025",
    where: "Sugar Land, TX",
    line: "Vehicle service and state safety and emissions inspections.",
    points: [
      { k: "30%", text: "Shorter customer wait times, and 10% higher yearly sales, after I put an inventory management system in place." },
    ],
  },
];

export default function Experience() {
  return (
    <Page>
      <div className="wrap" style={{ paddingTop: 30 }}>
        <h1>Experience</h1>
        <p className="phead-line" style={{ marginBottom: 28 }}>Where I've worked, and what changed because of the work. Employer details stay at what's public.</p>
        {JOBS.map((j) => (
          <article key={j.org} className="job">
            <div>
              <h3>{j.org}</h3>
              <div className="when">{j.when}<br />{j.where}</div>
            </div>
            <div>
              <div className="role">{j.role}. {j.line}</div>
              <ul className="pts">
                {j.points.map((p) => (
                  <li key={p.text}><span className="k">{p.k ?? ""}</span><span>{p.text}</span></li>
                ))}
              </ul>
              {j.more && <p style={{ marginTop: 12 }}><Link to={j.more.to} className="arrow">{j.more.label}</Link></p>}
            </div>
          </article>
        ))}
        <article className="job">
          <div><h3>Transmission rebuilds</h3><div className="when">Personal project</div></div>
          <div><p style={{ margin: 0 }}>I've rebuilt three transmissions, including custom-fitting an Xtreme Performance 4R75E.</p></div>
        </article>
      </div>
    </Page>
  );
}
