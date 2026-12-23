import { Page } from "../components";
import { site } from "../data/site";

export default function Resume() {
  if (!site.resumePdf && !site.resumeImage) return null;
  return (
    <Page>
      <div className="wrap" style={{ paddingTop: 34 }}>
        <div className="sec-title" style={{ paddingTop: 0 }}>
          <h1>Resume</h1>
          {site.resumePdf && <a className="solid" href={site.resumePdf} download style={{ marginRight: 0 }}>Download PDF</a>}
        </div>
        {site.resumeImage && <img src={site.resumeImage} alt="One-page resume of Datta Mullapudi" style={{ border: "1px solid var(--rule)", maxWidth: 900, width: "100%", background: "#fff" }} />}
      </div>
    </Page>
  );
}
