import { Page, ProjectHead, Block, Note } from "../components";

const VIDEO_ID = "VQMLXEFh1V8";
// The preview host blocks outside frames, so the preview build links to the video instead.
const PREVIEW = !!import.meta.env.VITE_PREVIEW;

// Datta's part as he described it (2026-12-28); teammates' parts from the team's final slides.
// Teammates are credited by role, not by name.
const MY_PART = [
  "Wrote the Node-RED flow that runs the robot.",
  "Modeled the whole SCUTTLE robot in CAD, including the mounting bracket for the Raspberry Pi enclosure.",
];
const TEAM_PART = [
  "Odometry from the camera, path planning, the mapping logic, and testing and refining that code.",
  "The mechanism and behavior code.",
  "The colored cubes, the final report and the final presentation.",
];
const STEPS: [string, string][] = [
  ["Find", "A webcam on the front of the robot runs an HSV color filter to pick out the red, yellow and blue cubes from everything else in the arena."],
  ["Capture", "The robot drives to a cube and takes it into the 3D-printed front scoop."],
  ["Place", "It finds the pad of the same color and pushes the cube onto it."],
];
const LABS = "Integrated the SICK TiM561 lidar and I2C wheel encoders, implemented forward kinematics and frame transformations, and compared PID controller tunings.";

export default function Scuttle() {
  return (
    <Page>
      <ProjectHead
        title="SCUTTLE"
        line="A SCUTTLE mobile robot with a webcam and a front scoop that finds red, yellow and blue cubes in an arena and pushes each one onto the pad of its color. It was my team's final project for MXET 300 Mechatronics I."
        facts={[["Course", "MXET 300 Mechatronics I, Texas A&M, Fall 2026"], ["Team", "Five students"], ["My part", "Node-RED flow coding and the CAD model of the SCUTTLE"], ["Stack", "Raspberry Pi, webcam with HSV color filter, Node-RED"]]}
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

      <Block title="How it works">
        <div className="scroll">
          <table className="tbl">
            <tbody>{STEPS.map(([k, v]) => <tr key={k}><td style={{ width: "8em" }}>{k}</td><td>{v}</td></tr>)}</tbody>
          </table>
        </div>
        <div className="duo even" style={{ marginTop: 18 }}>
          <figure className="figure" style={{ margin: 0 }}>
            <img src="img/scuttle/robot.webp" alt="The SCUTTLE robot with its red front scoop and webcam" loading="lazy" />
            <figcaption>The robot, with the red front scoop and the webcam above it.</figcaption>
          </figure>
          <figure className="figure" style={{ margin: 0 }}>
            <img src="img/scuttle/scoop_camera.webp" alt="Close-up of the front scoop and the webcam mount" loading="lazy" />
            <figcaption>The scoop and the camera mount.</figcaption>
          </figure>
        </div>
      </Block>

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
