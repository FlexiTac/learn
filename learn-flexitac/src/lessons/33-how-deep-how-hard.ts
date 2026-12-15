// Lesson 3.3: how deep, how hard (PLAN-section2-3.md §2). Contact to force, point by point: the penetration depth d of
// each point, a spring and a damper per point (Kelvin-Voigt, f = k_n d + k_d d'), normal force only, and the depth and
// force maps. The card is src/widgets/sim-springs.ts on the shared engine (shared/models/touchsim.mjs); the steps pick
// its tour (view({mode: "slow" | "tap"})). The numbers are the engine's chosen ones (illustrative); the paper's are in
// the Specs tab, with how the released code bases differ.
import { DEFAULTS, PAPER, PRESETS } from "@shared/models/touchsim.mjs";
import type { Lesson } from "../types";

const MODEL = "touchsim (this course's in-browser model, shared/models/touchsim.mjs)";
const VT = "VT-Refine (Huang et al., CoRL 2025) §3, App. B.2";

export const lesson: Lesson = {
  id: "how-deep-how-hard",
  n: 15,
  title: "How deep, how hard",
  kicker: "Contact to signal",
  lede: `When an object presses into the pad, the simulator asks two questions for every point: how deep is it pressed, and how hard does it push back?`,
  status: "ready",
  features: [
    { icon: "ruler", title: "Depth d", text: "How far the object has pushed into each point" },
    { icon: "spring", title: "Spring + damper", text: "f = kₙ·d + k_d·ḋ, at every point" },
    { icon: "heat", title: "Two maps", text: "A depth map and a force map, 12 × 32 each" },
  ],
  widget: "sim-springs",
  widgetCard: true,
  overview: `
<p data-step="1">Wherever an object overlaps the pad, the simulator measures how far it has pushed into each point: the
<dfn>penetration depth</dfn> d, in millimetres. Points outside the object have d = 0.</p>
<p data-step="2">Each point then acts like a tiny spring with a damper beside it, a <dfn>Kelvin–Voigt</dfn> model:</p>
<p data-step="2" class="formula">f = k<sub>n</sub> · d + k<sub>d</sub> · ḋ</p>
<p data-step="2">The spring part, k<sub>n</sub> · d, pushes back more the deeper the point is pressed. The damper part, k<sub>d</sub> · ḋ,
depends on how <i>fast</i> the depth changes (ḋ, "d-dot"): it adds force while the object moves in and takes some away while
it moves out, like a door closer. A point only ever pushes; it never pulls the object in.</p>
<p data-step="3">The model keeps the force straight into the pad and leaves out sideways rubbing (shear).
A FlexiTac pad feels squeezing through its thickness, not sliding across its face, so the simulator leaves it out too. (The VT-Refine authors note that missing shear limits some tasks.)</p>
<p data-step="4">The result is two ${"12 × 32"} pictures, like a real frame: how deep each point is pressed, and how
hard it pushes back. The force map is the one that becomes the simulated pad's reading.</p>
<p class="aside">k<sub>n</sub> = ${DEFAULTS.kn} N/mm and k<sub>d</sub> = ${DEFAULTS.kd} N·s/mm per point are chosen for this
course (<span class="badge badge-illustrative">illustrative</span>). Tuning the two numbers until the simulated pad reads like a real one is called <dfn>calibration</dfn>; it is not in this
course yet.</p>`,
  specs: [
    { label: "Model", value: "f = k<sub>n</sub> d + k<sub>d</sub> ḋ, normal force only", src: VT },
    { label: "In this course", value: `k<sub>n</sub> = ${DEFAULTS.kn} N/mm, k<sub>d</sub> = ${DEFAULTS.kd} N·s/mm per point`, src: MODEL, badge: "illustrative" },
    { label: "In VT-Refine's paper", value: `k<sub>n</sub> = ${PAPER.kn}, k<sub>d</sub> = ${PAPER.kd} (SI units)`, src: VT, note: "Different units and a different pad model: not comparable one to one" },
    { label: "Released code", value: "spring only (no damper), normal force kept", src: "VT-Refine code (easysim-envs tactile_sensor.py)", note: "The paper's damper is not in the released code" },
    { label: "Isaac Lab port", value: "spring only, clamped at a maximum force", src: "FlexiTac Isaac Sim simulation (warp_sdf_tactile)" },
    { label: "Ball in the card", value: `r = ${PRESETS.fingertip.radius} mm, pressed ${PRESETS.firmDepth} mm`, src: MODEL, badge: "illustrative" },
  ],
  steps: [
    {
      title: "How deep",
      try: `Drag up and down on the ball and read the depth d under each point.`,
      note: `A simulator lets shapes overlap a little. For every point it measures how far the object has pushed past the surface: the <dfn>penetration depth</dfn> d. It stands for how much the soft finger would be squeezed; the pad itself is under 1 mm thick.`,
      keep: `Depth d stands for how hard the object presses at that point.`,
      start: true,
      widgetView: { mode: "slow" },
    },
    {
      title: "A spring and a damper",
      try: `Watch the quick tap, played slowly: where does the extra force appear?`,
      note: `Each point pushes back like a spring: the deeper, the harder (k<sub>n</sub> × d). The paper adds a damper, like a door closer: the faster the object moves in, the harder (k<sub>d</sub> × the speed of d, written ḋ, d with a dot). The released simulator code keeps only the spring.`,
      keep: `Force = stiffness × depth: twice as deep, twice the force.`,
      hide: ["demo-extra"],
      widgetView: { mode: "tap" },
    },
    {
      title: "Push only",
      try: `Watch the force as the ball leaves: does it ever pull?`,
      note: `Only the push straight into the pad counts. Sideways rubbing (shear) is left out, because a FlexiTac pad mostly feels squeezing through its thickness. And a point never pulls: if the sum comes out negative, it gives 0.`,
      keep: `A point pushes straight back, or does nothing.`,
      hide: ["demo-extra"],
      widgetView: { mode: "slow" },
    },
    {
      title: "Two maps",
      try: `Compare the depth map with the force map as the ball presses.`,
      note: `The result is two 12 × 32 maps: how deep each point is pressed, and how hard it pushes back. The force map is the simulated touch. A real pad does not send newtons: its reading rises fast for a light press and flattens for a hard one.`,
      keep: `The force map is the simulated touch, not yet the bytes a real pad sends.`,
      widgetView: { mode: "slow" },
    },
  ],
  goal: `How a simulator turns a contact into a reading: how deep each point is pressed, and how hard it pushes back.`,
  check: [
    { q: 0, step: 0, whyNot: `d is measured at each point. In step 1, what does the number under each point tell you about the ball?` },
    { q: 2, step: 2, whyNot: `Think of how the pad senses: Velostat squeezed between two copper lines. Which direction of force squeezes it?` },
    { q: 1, step: 1, whyNot: `One part grows with how deep the point is pressed, the other with how fast the depth changes. The d with a dot, ḋ, is the speed of d.` },
  ],
  quiz: [
    {
      q: "What is the penetration depth d of a point?",
      choices: ["How far the object has pushed into that point", "The pad's thickness", "The distance between two points", "How long the press lasts"],
      answer: 0,
      why: "d is how far the object overlaps the pad at that point; outside the object d = 0.",
    },
    {
      q: "In f = kₙ·d + k_d·ḋ, which part depends on how fast the press changes?",
      choices: ["kₙ·d, the spring", "k_d·ḋ, the damper", "Neither", "Both equally"],
      answer: 1,
      why: "ḋ is how fast the depth changes, so the damper adds force while the object moves in and takes some away while it moves out.",
    },
    {
      q: "Why does the model leave out sideways (shear) forces?",
      choices: ["They are too small to matter for any sensor", "A FlexiTac pad feels squeezing through its thickness, not sliding across it", "Simulators cannot compute them", "They would make the maps too bright"],
      answer: 1,
      why: "The pad's Velostat changes with pressure through its thickness; the simulator copies what the real pad can feel.",
    },
  ],
};
