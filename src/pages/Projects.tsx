import { Link } from "react-router-dom";
import { Page } from "../components";
import { PROJECTS } from "../data/projects";

export function ProjectIndex() {
  return (
    <ul className="index">
      {PROJECTS.map((p) => (
        <li key={p.title}>
          {p.slug ? (
            <Link to={`/projects/${p.slug}`}>
              <h3>{p.title}</h3>
              <span className="kind">{p.kind}</span>
              <p>{p.line}</p>
              <span className="go" aria-hidden>→</span>
            </Link>
          ) : (
            <div className="row">
              <h3>{p.title}</h3>
              <span className="kind">{p.kind}</span>
              <p>{p.line}</p>
              <span />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function Projects() {
  return (
    <Page>
      <div className="wrap">
        <div className="sec-title" style={{ paddingTop: 34 }}>
          <h1>Projects</h1>
        </div>
        <ProjectIndex />
        <p className="note" style={{ marginTop: 14 }}>Each page says what was measured, what was calculated and what was simulated.</p>
      </div>
    </Page>
  );
}
