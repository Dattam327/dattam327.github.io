import { lazy, Suspense } from "react";
import { Page, ProjectHead, Block, Note } from "../components";

const FloorExplorer = lazy(() => import("../three/FloorViewer"));

const HARDWARE: [string, string][] = [
  ["Drive", "2 DC drive motors on the rear wheels, omni wheels at the front"],
  ["Arm", "Shoulder and elbow DC gear motors through spur gear reductions"],
  ["Claw", "A wrist servo and two finger servos"],
  ["Totals", "4 DC motors with REV encoders, 3 servos"],
  ["Controllers", "Raspberry Pi and an Arduino"],
  ["Motor output", "Adafruit PCA9685 16-channel PWM HAT on the Pi, 100 Hz"],
  ["Sensing", "3 VL53L4CD time-of-flight sensors (front, left, right) and an APDS9960 for the shelf marker, on a TCA9548A I2C mux; TCS34725 color sensors"],
];

const STATES: [string, string][] = [
  ["NAVIGATE", "Follow the left wall on the time-of-flight readings. When the front reads under 30 cm, back up and turn toward the open side."],
  ["APPROACH", "Once the color sensor's clear channel sees the bright shelf marker, stop and creep forward."],
  ["PLACE", "Wrist to the place angle, extend the shoulder and elbow, open the claw, retract and stow."],
  ["DONE", "Stop all motors."],
];

export default function Floor() {
  return (
    <Page>
      <ProjectHead
        title="F.L.O.O.R."
        line="Four Leaf Object Oriented Robot: a mobile manipulator that drives a walled course, picks up colored blocks with its claw and places each one on a shelf. It was my team's final project for MXET 250 Robotic Systems Design. I did the CAD and the code."
        facts={[["Course", "MXET 250, Texas A&M, Fall 2025"], ["Team", "Team 3"], ["My part", "SolidWorks CAD and the control code"], ["Stack", "Python on a Raspberry Pi, Arduino"]]}
      />
      <div className="wrap">
        <figure className="figure" style={{ margin: 0 }}>
          <video src="video/floor-demo.mp4" poster="img/floor/run_24s.webp" controls muted playsInline preload="metadata" style={{ width: "100%", display: "block", background: "#e6e4df" }} />
          <figcaption>An autonomous run of the control code, with nobody driving: it drives the course, picks up the red, green and blue blocks and places each one on the matching shelf. The clip has no sound.</figcaption>
        </figure>
      </div>

      <Block title="The robot">
        <div className="duo even">
          <figure className="figure" style={{ margin: 0 }}>
            <img src="img/floor/side.webp" alt="F.L.O.O.R. from the side, arm raised" loading="lazy" />
          </figure>
          <figure className="figure" style={{ margin: 0 }}>
            <img src="img/floor/three_quarter.webp" alt="F.L.O.O.R. from the front three-quarter view" loading="lazy" />
          </figure>
        </div>
        <div className="scroll" style={{ marginTop: 18 }}>
          <table className="tbl">
            <tbody>{HARDWARE.map(([k, v]) => <tr key={k}><td style={{ width: "11em" }}>{k}</td><td>{v}</td></tr>)}</tbody>
          </table>
        </div>
      </Block>

      <Block title="3D recreation">
        <Suspense fallback={<div className="stage" style={{ height: "min(64vh, 600px, 100vw)" }} />}>
          <FloorExplorer />
        </Suspense>
        <Note>
          This model was rebuilt from the photos, not exported from the original SolidWorks assembly. Sizes are scaled from the 90 mm wheels and are
          only accurate to about ±10%. The gear tooth counts are guesses, and the block, shelf and course are stand-ins. The pick-and-place
          run is an animation of the pick-and-place steps, not a physics simulation or recorded data.
        </Note>
      </Block>

      <Block title="How the code runs it">
        <p>
          The autonomous routine is a state machine that runs at about 12 Hz. A Robot class wraps the drive, the arm and the sensors. Every distance,
          duty cycle, servo angle and arm timing is a constant at the top of the file.
        </p>
        <div className="scroll">
          <table className="tbl">
            <thead><tr><th>State</th><th>What it does</th></tr></thead>
            <tbody>{STATES.map(([k, v]) => <tr key={k}><td className="mono">{k}</td><td>{v}</td></tr>)}</tbody>
          </table>
        </div>
        <Note>The I2C mux and color sensor drivers are adapted from Adafruit's CircuitPython libraries (MIT license).</Note>
      </Block>

      <Block title="From the run">
        <div className="duo even">
          <figure className="figure" style={{ margin: 0 }}>
            <img src="img/floor/run_57s.webp" alt="F.L.O.O.R. carrying blocks on its deck and lifting a green block toward the shelf" loading="lazy" />
            <figcaption>Carrying blocks on the deck and lifting one to the shelf.</figcaption>
          </figure>
          <figure className="figure" style={{ margin: 0 }}>
            <img src="img/floor/run_84s.webp" alt="F.L.O.O.R. lifting the red block to the shelf" loading="lazy" />
            <figcaption>Lifting the red block to the shelf.</figcaption>
          </figure>
        </div>
      </Block>
    </Page>
  );
}
