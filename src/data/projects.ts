export interface Project {
  slug: string | null; // null: listed without its own page
  title: string;
  kind: string;
  line: string;
}

// Order follows what a test or mechanical reviewer most needs to see first.
export const PROJECTS: Project[] = [
  { slug: "virion", title: "Virion v2", kind: "Underwater vehicle, design and simulation",
    line: "A 1 m, four-thruster AUV generated from one parametric Fusion script, checked for collisions and trim, rated for 20 m by hand calcs and drag-tuned in OpenFOAM." },
  { slug: "test-bench", title: "Automated test bench", kind: "Test automation, research lab",
    line: "An NI CompactDAQ bench in LabVIEW Real-Time that took powertrain subsystem validation from 45 to 15 minutes per run." },
  { slug: "floor-robot", title: "F.L.O.O.R.", kind: "Mobile manipulator, team build",
    line: "A drive base with a two-joint arm and a servo claw that runs a walled course on its own, picks up colored blocks and places them on a shelf. I did the CAD and the code." },
  { slug: "scuttle", title: "SCUTTLE", kind: "Mobile robot, team build",
    line: "A mobile robot that finds colored cubes with a webcam and pushes them onto matching pads with a front scoop. I wrote the Node-RED flow and modeled the robot in CAD." },
  { slug: "px4-test-campaign", title: "PX4 test campaign", kind: "Autonomy testing, simulation",
    line: "A written test plan with hard pass/fail limits, run as automated PX4 SITL missions with fault injection and log analysis." },
  { slug: "fusion-mcp", title: "Fusion MCP", kind: "CAD automation software",
    line: "An MCP server and Fusion add-in exposing 24 CAD operations through a token-authenticated localhost bridge, with 115 tests in CI." },
  { slug: "can-sniffer", title: "OBD-II and CAN bus sniffer", kind: "Embedded C, STM32",
    line: "Bare-metal CAN capture and OBD-II diagnostics on an STM32, checked on an oscilloscope and against live vehicle traffic." },
  { slug: "pitstop-diagnostics", title: "Pitstop Pros diagnostics", kind: "Field repair, since 2022",
    line: "My mobile repair business: symptom to root cause on customer cars, plus a process FMEA of the brake job." },
  { slug: "telemetry-pipeline", title: "Telemetry pipeline", kind: "Streaming data software",
    line: "Kafka to Spark Structured Streaming to Parquet, with every rejected record kept in a dead letter queue and tagged with a reason." },
  { slug: "stm32-assembly", title: "STM32 assembly labs", kind: "Coursework, bare metal",
    line: "Register-level GPIO, polling and multi-sensor logic in ARM Cortex-M4 assembly, no HAL." },
  { slug: null, title: "Navy VTOL prototype", kind: "Aggies Invent, team build",
    line: "Built a small prototype VTOL aircraft for the Navy with a team. I designed the schematic and PCB layout in KiCad." },
];
