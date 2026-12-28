// Parts of the F.L.O.O.R. model, grouped by kind. The robot is a TETRIX MAX build; the model uses the kit's own
// part geometry at true size. Node names match floor_robot.glb (the text before the first ".").
export interface FloorPart { name: string; nodes: string[]; material?: string }
export interface FloorGroup { process: string; parts: FloorPart[] }

export const FLOOR_PARTS: FloorGroup[] = [
  {
    process: "Frame (TETRIX MAX)",
    parts: [
      { name: "288 mm channel", nodes: ["rail_l_front", "rail_l_rear", "rail_r_front", "rail_r_rear", "cross_front", "cross_rear"], material: "Aluminum 6061-T6" },
      { name: "Flat building plate", nodes: ["deck_plate_00", "deck_plate_01", "deck_plate_02", "deck_plate_03", "deck_plate_04", "deck_plate_10", "deck_plate_11", "deck_plate_12", "deck_plate_13", "deck_plate_14", "deck_plate_20", "deck_plate_21", "deck_plate_22", "deck_plate_23", "deck_plate_24"], material: "Aluminum 6061-T6" },
      { name: "Side bars and posts", nodes: ["side_bar_l", "side_post_l0", "side_post_l1", "side_bar_r", "side_post_r0", "side_post_r1", "front_bar"], material: "Aluminum 6061-T6" },
      { name: "Arm towers", nodes: ["tower_l", "tower_r", "tower_bracket_l", "tower_bracket_r"], material: "Aluminum 6061-T6" },
    ],
  },
  {
    process: "Drive",
    parts: [
      { name: "DC gear motor with encoder", nodes: ["drive_motor_left", "drive_motor_right", "drive_mount_left", "drive_mount_right"] },
      { name: "4 in wheel", nodes: ["rear_wheel_left", "rear_hub_left", "rear_wheel_right", "rear_hub_right"] },
      { name: "4 in dual omni wheel", nodes: ["omni_left", "omni_hub_left", "omni_axle_left", "omni_bracket_left", "omni_right", "omni_hub_right", "omni_axle_right", "omni_bracket_right"] },
    ],
  },
  {
    process: "Arm",
    parts: [
      { name: "Shoulder motor and gears", nodes: ["shoulder_motor", "shoulder_axle", "shoulder_gear_120", "shoulder_idler_80", "shoulder_pinion_40"] },
      { name: "Upper arm", nodes: ["upper_arm"], material: "Aluminum 6061-T6" },
      { name: "Elbow motor and gears", nodes: ["elbow_motor", "elbow_mount", "elbow_axle", "elbow_gear_120", "elbow_pinion_40"] },
      { name: "Forearm", nodes: ["forearm"], material: "Aluminum 6061-T6" },
      { name: "Servo", nodes: ["wrist_servo", "claw_servo_front", "claw_servo_rear"] },
      { name: "Claw", nodes: ["claw_plate", "finger_front", "finger_rear", "pad_front", "pad_rear"] },
    ],
  },
  {
    process: "Electronics",
    parts: [
      { name: "Raspberry Pi in case", nodes: ["pi"] },
      { name: "Motor drivers and PWM board", nodes: ["drivers"] },
      { name: "Electronics deck and standoffs", nodes: ["deck", "standoffs"] },
      { name: "Distance sensors", nodes: ["tof_left", "tof_right", "tof_front"] },
      { name: "Color sensor", nodes: ["color_front"] },
    ],
  },
  {
    process: "Prop",
    parts: [{ name: "Block, 70 mm", nodes: ["block"], material: "Wood" }],
  },
];

// How many of a part there are, for names that cover several nodes.
export const partCount = (p: FloorPart) => {
  const counts: Record<string, number> = { "288 mm channel": 6, "Flat building plate": 15, "DC gear motor with encoder": 2, "4 in wheel": 2, "4 in dual omni wheel": 2, Servo: 3, "Distance sensors": 3 };
  return counts[p.name] ?? 1;
};
