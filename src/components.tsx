import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export function Page({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      {children}
    </motion.div>
  );
}

// Compact project header: title, one line, facts on the right. Kept short so the demo sits high.
export function ProjectHead({ title, line, facts, links }: {
  title: string; line: ReactNode; facts: [string, string][]; links?: { href: string; label: string }[];
}) {
  return (
    <header className="phead wrap">
      <Link to="/projects" className="crumb">Projects</Link>
      <div className="phead-grid">
        <div>
          <h1>{title}</h1>
          <p className="phead-line">{line}</p>
        </div>
        <dl className="facts">
          {facts.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
          {links && links.length > 0 && (
            <div><dt>Links</dt><dd>{links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="arrow">{l.label}</a>)}</dd></div>
          )}
        </dl>
      </div>
    </header>
  );
}

export function Figures({ items }: { items: { value: string; label: string }[] }) {
  return (
    <div className="figures">
      {items.map((m) => (
        <div key={m.label}>
          <div className="fig-v">{m.value}</div>
          <div className="fig-l">{m.label}</div>
        </div>
      ))}
    </div>
  );
}

// Editorial block: a short heading in the left margin, content in the main column.
export function Block({ title, children, id, wide = false }: { title: string; children: ReactNode; id?: string; wide?: boolean }) {
  return (
    <section className={`block wrap ${wide ? "wide" : ""}`} id={id}>
      <h2>{title}</h2>
      <div className="block-body">{children}</div>
    </section>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="note">{children}</p>;
}

// Keeps one failing part (usually a 3D view) from blanking the whole page.
import { Component, ErrorInfo } from "react";
export class Boundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error("Section failed to render:", error, info.componentStack); }
  render() {
    if (!this.state.failed) return this.props.children;
    return this.props.fallback ?? (
      <div className="fail">This part of the page couldn't load in this browser. The rest of the page still works.</div>
    );
  }
}
