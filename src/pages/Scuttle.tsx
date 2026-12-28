import { Page, ProjectHead, Block, Note } from "../components";

const VIDEO_ID = "VQMLXEFh1V8";
// The preview host blocks outside frames, so the preview build links to the video instead.
const PREVIEW = !!import.meta.env.VITE_PREVIEW;

// Work split from the team's final slides ("Technical Work Distribution"). Only Datta's own items say "I".
// Teammates are credited by role, not by name.
const MY_PART = [
  "Came up with the original robot concept, with the first drawing and description of it.",
  "Built the Node-RED flow for the robot.",
  "Designed the mounting bracket for the Raspberry Pi enclosure.",
];
const TEAM_PART = [
  "The robot arm and the storage caddy: CAD, printing, building, wiring the arm to the Raspberry Pi, and the servo controller hardware.",
  "Odometry from the camera, path planning, the mapping logic, and testing and refining that code.",
  "The mechanism and behavior code.",
  "The colored cubes, the final report and the final presentation.",
];
const LABS = "Integrated the SICK TiM561 lidar and I2C wheel encoders, implemented forward kinematics and frame transformations, and compared PID controller tunings.";

export default function Scuttle() {
  return (
    <Page>
      <ProjectHead
        title="SCUTTLE"
        line="A SCUTTLE mobile robot with an added arm that finds red, yellow and blue cubes in an arena and moves each one onto the pad of its color. It was my team's final project for MXET 300 Mechatronics I."
        facts={[["Course", "MXET 300 Mechatronics I, Texas A&M, Fall 2026"], ["Team", "Five students"], ["My part", "Robot concept, Node-RED flow, Pi enclosure bracket"], ["Stack", "Raspberry Pi, Node-RED"]]}
      />
      <div className="wrap">
        <figure className="figure" style={{ margin: 0 }}>
          <div style={{ position: "relative", aspectRatio: "16 / 9", background: "#e6e4df" }}>
            {PREVIEW ? (
              <a href={`https://youtu.be/${VIDEO_ID}`} target="_blank" rel="noreferrer" className="fail" style={{ position: "absolute", inset: 0 }}>
                The demo video plays here on the live site. Open it on YouTube.
              </a>
            ) : <iframe
              src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?rel=0`}
              title="SCUTTLE final project demo"
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
            />}
          </div>
          <figcaption>
            The team's final demo. <a href={`https://youtu.be/${VIDEO_ID}`} target="_blank" rel="noreferrer">Watch on YouTube</a>.
          </figcaption>
        </figure>
      </div>

      <Block title="What I did">
        <ul className="plain">{MY_PART.map((m) => <li key={m}>{m}</li>)}</ul>
      </Block>

      <Block title="What my teammates did">
        <ul className="plain">{TEAM_PART.map((m) => <li key={m}>{m}</li>)}</ul>
        <Note>From the team's own work split in the final presentation.</Note>
      </Block>

      <Block title="Before the project">
        <p>In the course labs on the same robot, I {LABS.charAt(0).toLowerCase() + LABS.slice(1)}</p>
      </Block>
    </Page>
  );
}
