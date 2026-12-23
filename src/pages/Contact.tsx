import { Page } from "../components";
import { site } from "../data/site";

export default function Contact() {
  const rows = [
    site.email && { k: "Email", v: site.email, href: `mailto:${site.email}` },
    { k: "LinkedIn", v: "linkedin.com/in/dattam327", href: site.linkedin },
    { k: "GitHub", v: "github.com/Dattam327", href: site.github },
  ].filter(Boolean) as { k: string; v: string; href: string }[];
  return (
    <Page>
      <div className="wrap" style={{ paddingTop: 34 }}>
        <h1 style={{ marginBottom: 14 }}>Contact</h1>
        <p className="mute" style={{ marginBottom: 28 }}>{site.seeking}: mechanical, mechatronics, test and manufacturing. I'm in Texas and happy to relocate.</p>
        <div className="contact">
          {rows.map((r) => (
            <a key={r.k} href={r.href} target="_blank" rel="noreferrer"><span>{r.k}</span><span>{r.v}</span></a>
          ))}
        </div>
        <p className="note" style={{ marginTop: 18 }}>{site.degree}, {site.school}. Expected {site.graduation}.</p>
      </div>
    </Page>
  );
}
