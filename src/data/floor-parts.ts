// Parts of the F.L.O.O.R. recreation, grouped by how each would be made. Materials are the recreation's
// assumptions, not a bill of materials from the real robot. Node names match floor_robot.glb.
export interface FloorPart { name: string; nodes: string[]; material?: string }
export interface FloorGroup { process: string; parts: FloorPart[] }

export const FLOOR_PARTS: FloorGroup[] = [
  {
    process: "Saw",
    parts: [
      { name: "Chassis", nodes: ["chassis"], material: "Aluminum 6061" },
      { name: "Upper arm", nodes: ["upper"], material: "Aluminum 6061" },
      { name: "Forearm", nodes: ["forearm"], material: "Aluminum 6061" },
      { name: "Rear claw finger", nodes: ["finger_rear"], material: "Aluminum 6061" },
    ],
  },
  {
    process: "Saw and bend",
    parts: [
      { name: "Wrist and claw base", nodes: ["claw"], material: "Aluminum 6061" },
      { name: "Front claw finger", nodes: ["finger_front"], material: "Aluminum 6061" },
    ],
  },
  {
    process: "Filament print",
    parts: [
      { name: "Printed standoffs", nodes: ["standoffs"], material: "PLA" },
      { name: "Sensor mount", nodes: ["tof_left", "tof_right", "tof_front"], material: "PLA" },
      { name: "Color sensor mount", nodes: ["color_front"], material: "PLA" },
      { name: "Claw pads", nodes: ["pad_front", "pad_rear"], material: "TPU" },
    ],
  },
  {
    process: "Laser cut",
    parts: [{ name: "Electronics deck", nodes: ["deck"], material: "Acrylic" }],
  },
  {
    process: "Buy",
    parts: [
      { name: "DC gear motor with encoder", nodes: ["drive_l", "drive_r", "shoulder_motor", "elbow_motor"] },
      { name: "Servo", nodes: ["wrist_servo", "servo_front", "servo_rear"] },
      { name: "Omni wheel", nodes: ["hub_fl", "rollers_fl_a", "rollers_fl_b", "hub_fr", "rollers_fr_a", "rollers_fr_b"] },
      { name: "Drive wheel, 90 mm", nodes: ["wheel_rl", "wheel_rr"] },
      { name: "Spur gears", nodes: ["shoulder_gear", "idler", "pinion", "elbow_gear", "elbow_pinion"] },
      { name: "Raspberry Pi in case", nodes: ["pi"] },
      { name: "Motor drivers and PWM board", nodes: ["drivers"] },
    ],
  },
  {
    process: "Prop",
    parts: [{ name: "Block, 70 mm", nodes: ["block"], material: "Wood" }],
  },
];

// How many of a part there are, for names that cover several nodes.
export const partCount = (p: FloorPart) => {
  if (p.name === "Omni wheel") return 2;
  return p.nodes.length;
};
