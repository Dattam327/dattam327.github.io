import { lazy, Suspense } from "react";
import { Page, ProjectHead, Block, Note } from "../components";

const ScuttleViewer = lazy(() => import("../three/ScuttleViewer"));

const VIDEO_ID = "VQMLXEFh1V8";
// The preview host blocks outside frames, so the preview build links to the video instead.
const PREVIEW = !!import.meta.env.VITE_PREVIEW;

// Datta's part as he described it (2026-12-28); teammates' parts from the team's final slides.
// Teammates are credited by role, not by name.
const MY_PART = [
  "Built the Node-RED flow: a slider for each HSV filter bound (hue, saturation and value, minimum and maximum) that saves the value to a file and shows it live, next to the camera stream, so the color filter can be tuned live.",
  "Modeled the whole SCUTTLE robot in CAD, including the mounting bracket for the Raspberry Pi enclosure.",
];
const TEAM_PART = [
  "Odometry from the camera, path planning, the mapping logic, and testing and refining that code.",
  "The mechanism and behavior code.",
  "The colored cubes, the final report and the final presentation.",
];
const STEPS: [string, string][] = [
  ["Find", "The robot spins in place while its webcam, running an HSV color filter, looks for a red, yellow or blue cube. It steers toward the cube until the cube sits in the front push piece."],
  ["Carry", "With the cube in the push piece, it heads back toward home base while the camera looks for the pad that matches the cube's color."],
  ["Place", "At the matching pad it backs away and leaves the cube there, then starts searching for the next one. The camera also keeps it clear of the arena walls."],
];
const LABS = "Integrated the SICK TiM561 lidar and I2C wheel encoders, implemented forward kinematics and frame transformations, and compared PID controller tunings.";

export default function Scuttle() {
  return (
    <Page>
      <ProjectHead
        title="SCUTTLE"
        line="An autonomous SCUTTLE color-sorting robot: a webcam and a 3D-printed push piece let it find red, yellow and blue cubes in an arena and push each one onto the pad of its color. It was my team's final project for MXET 300 Mechatronics I."
        facts={[["Course", "MXET 300 Mechatronics I, Texas A&M, Fall 2026"], ["Team", "Five students, Section 506"], ["My part", "Node-RED flow coding and the CAD model of the SCUTTLE"], ["Stack", "Raspberry Pi, webcam with HSV color filter, Node-RED"]]}
        links={[{ href: "https://github.com/Dattam327/scuttle-robot", label: "Repository" }]}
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
            <img src="img/scuttle/robot.webp" alt="The final SCUTTLE build with the red push piece and webcam at the front" loading="lazy" />
            <figcaption>The final build.</figcaption>
          </figure>
          <figure className="figure" style={{ margin: 0 }}>
            <img src="img/scuttle/push_piece.webp" alt="The red push piece mounted below the camera" loading="lazy" />
            <figcaption>The push piece sits right below the camera, so the robot lines up with the cube and carries it to the pad.</figcaption>
          </figure>
        </div>
        <figure className="figure" style={{ margin: "18px 0 0" }}>
          <img src="img/scuttle/arena.webp" alt="Top view of the arena with red, yellow and blue pads and cubes" loading="lazy" style={{ width: "100%", display: "block" }} />
          <figcaption>The arena from above: a red, a yellow and a blue pad, each with a cube of its color to bring to it.</figcaption>
        </figure>
      </Block>

      <Block title="The CAD model">
        <p>The whole robot, modeled in Fusion. Turn it around, or pick a part from the list to see where it sits.</p>
        <Suspense fallback={<div className="stage" style={{ height: "min(64vh, 600px, 100vw)" }} />}>
          <ScuttleViewer />
        </Suspense>
      </Block>

      <Block title="What I did">
        <ul className="plain">{MY_PART.map((m) => <li key={m}>{m}</li>)}</ul>
        <figure className="figure" style={{ margin: "18px 0 0", maxWidth: 300 }}>
          <img src="img/scuttle/node_red.webp" alt="The Node-RED flow with HSV minimum and maximum sliders" loading="lazy" style={{ width: "100%", display: "block" }} />
          <figcaption>My Node-RED flow for the HSV filter bounds.</figcaption>
        </figure>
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
