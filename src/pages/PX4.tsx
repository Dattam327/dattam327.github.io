import { Page, ProjectHead, Block, Note } from "../components";

// Results go here once the simulator logs behind them are published: [criterion, result].
const RESULTS: [string, string][] = [];

const LIMITS: [string, string][] = [
  ["Cross-track error on waypoint missions", "within 1.5 m"],
  ["Altitude hold", "within 0.5 m"],
  ["Landing precision", "within 1.0 m"],
  ["Manual overrides", "none allowed"],
  ["Fault detected to return-to-launch", "under 2.0 s"],
  ["Geofence breach attempts", "no excursions"],
  ["Simulated failures", "controlled recovery every time"],
];

export default function PX4() {
  return (
    <Page>
      <ProjectHead
        title="PX4 test campaign"
        line="A personal project in simulation only: I wrote a one-page test plan with hard pass/fail limits before writing any code, then ran it as automated PX4 SITL missions with fault injection and log analysis."
        facts={[["Type", "Personal project, simulation only"], ["Sim stack", "PX4 SITL, Gazebo, QGroundControl"], ["Harness", "Python, MAVSDK, pyulog"], ["Hardware", "None, no real flights"]]}
      />
      <div className="wrap">
        <div className="duo">
          <div>
            <h2 style={{ marginBottom: 10 }}>The test plan's pass/fail limits</h2>
            <div className="scroll">
              <table className="tbl">
                <thead><tr><th>Criterion</th><th>Limit</th>{RESULTS.length > 0 && <th>Result</th>}</tr></thead>
                <tbody>
                  {LIMITS.map(([c, l]) => (
                    <tr key={c}><td>{c}</td><td className="num">{l}</td>{RESULTS.length > 0 && <td className="num">{RESULTS.find((r) => r[0] === c)?.[1] ?? ""}</td>}</tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Note>These are the limits I set before running anything. The results aren't shown here until the simulator logs behind them are published.</Note>
          </div>
          <div>
            <h2 style={{ marginBottom: 10 }}>How a run works</h2>
            <ol className="steps">
              <li>A Python harness on MAVSDK uploads a waypoint mission to PX4 running in SITL with Gazebo.</li>
              <li>Faults are injected through PX4 parameters and MAVLink: GPS loss, a geofence breach, low battery and loss of comms.</li>
              <li>The flight log (.ulg) is parsed with pyulog and every criterion is checked against its limit automatically.</li>
              <li>Runs are batched into a regression matrix, so a change gets re-tested across every scenario, not just one.</li>
            </ol>
            <p>I also wrote an Extended Kalman Filter in Python to analyse position and attitude drift in the logs during simulated GPS-denied segments.</p>
          </div>
        </div>
      </div>
      <Block title="Limits of this work">
        <p>Everything here ran in simulation on my Mac. None of it involved real flight hardware, a Pixhawk or a Part 107 operation, and there is no public repository for it yet.</p>
      </Block>
    </Page>
  );
}
