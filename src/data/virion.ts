// Numbers from the Virion v2 design package (DESIGN_1m.md, hand_calcs.py, CFD.md).
// Everything here is calculated or predicted: the vehicle has not been built or tested.

export type PartGroup = "hull" | "frame" | "propulsion" | "fairing" | "sled" | "ballast";

export interface PartInfo {
  id: string;
  name: string;
  material: string;
  group: PartGroup;
  notes: string[];
}

export const PARTS: Record<string, PartInfo> = {
  "VH-01": { id: "VH-01", name: "Hull tube", material: "6061-T6, hard anodized", group: "hull",
    notes: ["ID 152.4 mm (6 in), wall 3.175 mm (1/8 in), 620 mm long", "Ends bored to Ra 0.8 µm for the O-rings", "Long-tube buckling sets the wall: about 6.6x margin at 20 m (calculated)"] },
  "VH-02": { id: "VH-02", name: "End flanges and O-rings", material: "6061-T6; AS568-256 x2 radial, -252 face seal", group: "hull",
    notes: ["Plug Ø152.2 x 28 mm with 2 radial O-rings, so each end has a redundant seal", "Lip Ø194 x 12 mm with a face seal that external pressure pushes onto the groove ID", "8x M5 on a 175 mm bolt circle"] },
  "VH-03": { id: "VH-03", name: "Rear end cap, penetrators, Bar30", material: "6061-T6, 12 mm plate", group: "hull",
    notes: ["10x M10 penetrators on PCD 100: 4 thrusters, tether, Bar30, vent, 3 spare", "Every penetrator on one face keeps the leak points in one place", "Flat plate stress at 20 m: 8.2 MPa, about 34x on yield (calculated)", "Has a full GD&T drawing (VH-03)"] },
  "VH-04": { id: "VH-04", name: "Front dome", material: "Cast acrylic, SS316 M5 screws", group: "hull",
    notes: ["Hemisphere R82.5 x 6 mm with an integral Ø194 x 10 mm rim", "Ø120 mm camera opening", "Buckling about 6x at 20 m with a 0.2 knockdown (calculated)"] },
  "VF-01": { id: "VF-01", name: "Hull collars (2)", material: "6061, black anodized", group: "frame",
    notes: ["Split clamp rings at x = 50 and 280 mm with an M5 clamp bolt", "Side pads for the thruster arms, keel pad for the skids"] },
  "VF-02": { id: "VF-02", name: "Aft thruster arms (2)", material: "6061, 10 mm, black anodized", group: "frame",
    notes: ["Carry the T200's own pattern: 4x M3 on a 19 mm diamond plus a centre M6", "Mounting face 49.0 mm from the thrust axis, so no adapters are needed"] },
  "VF-03": { id: "VF-03", name: "Mid thruster arms (2)", material: "6061, 10 mm, black anodized", group: "frame",
    notes: ["Hold the vertical pair near the centre of buoyancy, so heave doesn't pitch the vehicle"] },
  "T200": { id: "T200", name: "Thrusters (4x Blue Robotics T200)", material: "Bought part, shown as a simple stand-in", group: "propulsion",
    notes: ["2 aft horizontal (surge, yaw), 2 mid vertical (heave, roll)", "Shapes here are simplified envelopes, not the vendor model", "51.5 N bollard thrust each at 16 V (Blue Robotics data); 344 g each"] },
  "VF-04": { id: "VF-04", name: "Skid rails (2)", material: "HDPE", group: "frame",
    notes: ["670 x 20 x 25 mm", "Protect the dome and carry the ballast"] },
  "VF-05": { id: "VF-05", name: "Lead ballast bars (2)", material: "Lead, painted", group: "ballast",
    notes: ["250 x 31 x 20 mm each", "Slide along the skids for trim: 5.6 mm of slide moves the CG 1 mm", "Moved 5 mm forward in the last pass, which put the CG directly over the CB"] },
  "VF-06": { id: "VF-06", name: "Tail fairing", material: "ASA, printed", group: "fairing",
    notes: ["Flooded cone with cable slots and flood holes", "Held by 4 radial M4 screws"] },
  "VF-06F": { id: "VF-06", name: "Syntactic foam trim block", material: "Syntactic foam, 0.40 g/cm³", group: "ballast",
    notes: ["Top half of the tail, 420 cm³", "Lifts the tail and raises the centre of buoyancy"] },
  "VF-07": { id: "VF-07", name: "Nose fairing ring", material: "ASA, printed", group: "fairing",
    notes: ["Tangent from the Ø194 rim onto the dome, keeps the Ø120 camera opening clear", "Added after CFD showed separation at the dome-to-rim step", "Does most of the 17% predicted hull drag cut"] },
  "VF-08": { id: "VF-08", name: "Collar and lip fairings (5)", material: "ASA, printed", group: "fairing",
    notes: ["20° ramps ahead of and behind the collars and flange lips", "On their own they give about 5% (CFD)"] },
  "VE": { id: "VE-01-03", name: "Electronics sled", material: "6061 plate, SS316 rods, PETG nose ring", group: "sled",
    notes: ["Slides out with the rear cap and flange as one unit for service", "Carries Raspberry Pi + Navigator (ArduSub), 4 ESCs, tether interface, leak sensor, camera", "4S 15.6 Ah battery, 1.15 kg assumed (electronics shown as envelopes)"] },
  "VC-01": { id: "VC-01", name: "Thruster cables and tether", material: "Polyurethane-jacketed cable", group: "propulsion",
    notes: ["Routed from the penetrators out through the fairing slots to the thrusters", "The tether leaves through the tail"] },
};

// mesh file id (parts.json) -> PARTS key
export function meshInfoKey(id: string): string {
  if (id.startsWith("VF-06_foam")) return "VF-06F";
  if (id.startsWith("REF_bar30")) return "VH-03";
  if (id.startsWith("REF_electronics") || id.startsWith("VE")) return "VE";
  return id.slice(0, 5);
}

export const HEADLINE = [
  { value: "975 mm", label: "Overall length" },
  { value: "19.68 kg", label: "Calculated mass" },
  { value: "20 m", label: "Design depth" },
  { value: "17%", label: "Predicted hull drag reduction" },
];

// Mass and balance from check_virion_v2_1m.py (Fusion model, lead trimmed)
export const BUOYANCY_RANGE = { low: -0.58, high: 0.43, expected: -0.07 }; // kg, from assumed part-mass ranges
export const MASS_KG = 19.68;
export const DISP_L = 19.789;
export const CB_X = 301.3; // mm
export const BG_MM = 24.5;
export const BATTERY_KG = 1.15;
export const BATTERY_X = 480; // centre of the battery box, x 400 to 560
export const LEAD_X = 545; // centre of the lead bars, x 420 to 670
export const RHO_LEAD = 11.34; // kg/L

export const HAND_CALCS = [
  { part: "Hull tube", check: "Hoop stress P·D/2t", result: "5.0 MPa (yield 276 MPa)", margin: "about 55x" },
  { part: "Hull tube", check: "Long-tube buckling 2E/(1-ν²)·(t/D)³", result: "1.31 MPa, about 130 m", margin: "about 6.6x (governs)" },
  { part: "Rear cap", check: "Flat plate over the seal", result: "8.2 MPa", margin: "about 34x" },
  { part: "Dome", check: "Sphere buckling 0.365E(t/R)²", result: "6.2 MPa", margin: "about 30x, about 6x with 0.2 knockdown" },
];

export const DRAG = {
  speeds: [0.5, 1.0, 1.5],
  hull: [1.97, 7.9, 17.81],
  vehicle: [7, 27, 61],
  thrust2x: 103,
  variants: [
    { name: "As designed", n: 7.9 },
    { name: "20° collar and lip ramps", n: 7.53 },
    { name: "Ramps + nose ring", n: 6.56 },
  ],
};
