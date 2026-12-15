// Lesson 3.2: a pad made of points (PLAN-section2-3.md §2). How a simulator sees a FlexiTac pad: 12 x 32 points on the
// finger's face, 2 mm apart, numbered in the real frame's order, riding along when the soft finger bends. The card is
// src/widgets/sim-points.ts on the shared engine (shared/models/touchsim.mjs); the steps set its object, the order
// sweep and the bend (view()).
import { COLS, ROWS } from "@shared/data/constants.mjs";
import { fact, getFact } from "../content/facts";
import type { Lesson } from "../types";

const TAXELS = ROWS * COLS;
const VT = "VT-Refine (Huang et al., CoRL 2025), App. B.1";

export const lesson: Lesson = {
  id: "pad-made-of-points",
  n: 14,
  title: "A pad made of points",
  kicker: "Touch as points",
  lede: `To a simulator, a FlexiTac pad is not a sandwich of films. It is ${TAXELS} points on the finger's face, numbered exactly like a real frame.`,
  status: "ready",
  features: [
    { icon: "points", title: `${TAXELS} points`, text: `${ROWS} × ${COLS}, 2 mm apart, on the finger's face` },
    { icon: "byte", title: "Frame order", text: "Point k = i × 32 + j, as the real board sends them" },
    { icon: "finger", title: "They bend along", text: "The points ride with the soft finger" },
  ],
  widget: "sim-points",
  widgetCard: true,
  overview: `
<p data-step="1">A simulator cannot afford to model the pad's five thin layers, Velostat included. It keeps
only what matters: <i>where</i> the pad can feel. It lays ${ROWS} × ${COLS} = ${TAXELS} <dfn>taxel points</dfn> on the
finger's gripping face, 2 mm apart, one for every crossing of the real pad.</p>
<p data-step="1">At every step of the simulation, the simulator checks each point against the objects around it. A point that
ends up inside an object is touched; the others feel nothing. In the card, move the glass ball (or tube) over the pad and
hold the button to press it in.</p>
<p data-step="2">Each point gets a number, k = i × 32 + j (i = sense line 0–11, j = drive line
0–31), in exactly the order the reading board sends its ${TAXELS} readings in a frame. So a simulated frame and a real
frame line up square by square, and the same program can read both.</p>
<p data-step="3">The points are fixed to the finger's surface, so when the finger moves, the points go with it
and keep their numbers.</p>
<p class="aside">This is this course's own simplified model, running in your browser
(<span class="badge badge-illustrative">illustrative</span>). Research simulators such as VT-Refine lay their points the
same way: a 12 × 32 lattice at 2 mm on the pad's face.</p>`,
  specs: [
    fact("sensor.taxels", "Points per pad", { note: "One per crossing of the real pad" }),
    fact("fpc_top.electrodes.pitch", "Spacing", { note: "The real pad's line spacing" }),
    { label: "Numbering", value: "k = i × 32 + j", src: getFact("firmware.frameBytes").src, note: "i = sense line 0–11, j = drive line 0–31: the frame's order" },
    { label: "In research simulators", value: "12 × 32 lattice at 2 mm, ray-cast onto the pad", src: VT },
    { label: "Press depth in the card", value: "1.3 mm", src: "touchsim (this course's in-browser model)", badge: "illustrative" },
  ],
  steps: [
    {
      title: "384 points",
      try: `<span class="only-mouse">Move the ball over the pad and hold the mouse button.</span><span class="only-touch">Press and hold on the pad, and drag to move the ball.</span>`,
      note: `To the simulator, the pad is just ${ROWS} × ${COLS} = ${TAXELS} points on the finger's face, 2 mm apart. A point inside the ball is touched; the others feel nothing. A point only feels what touches it exactly; a real crossing also feels a little around it.`,
      keep: `The simulator checks ${TAXELS} points, not five layers of film.`,
      start: true,
      widgetView: { object: "ball", bent: false, order: false },
    },
    {
      title: "In frame order",
      try: `Guess the number of a point before the count reaches it, then watch the count run.`,
      note: `Each point has a number, k = i × ${COLS} + j, where i is its sense line and j its drive line, both counted from 0. That is exactly the order in which the real board sends a frame.`,
      keep: `The numbering is the same, so one program can read simulated frames and real ones.`,
      widgetView: { bent: false, order: true },
    },
    {
      title: "They move with the finger",
      try: `Press the tube on the bent finger and watch the map keep its order.`,
      note: `The points are fixed to the finger's face, so they move with it and keep their numbers. The bending here is an illustration: in the research simulators the pad is rigid, and softness is handled by letting the contact give a little.`,
      keep: `The points ride with the finger; the frame order never changes.`,
      widgetView: { bent: true, order: false },
    },
  ],
  goal: `How a simulator stands for a FlexiTac pad: ${TAXELS} points on the finger, numbered like a real frame.`,
  check: [
    { q: 0, step: 0, whyNot: `Five layers are what the real pad is made of. Step 1 shows what the simulator checks instead.` },
    { q: 1, step: 1, whyNot: `Put the numbers into k = i × 32 + j. Multiply the sense line by 32 first, then add the drive line.` },
    { q: 2, step: 2, whyNot: `The points are fixed to the finger's face. When the face moves, where do the points go, and does their order change?` },
  ],
  quiz: [
    {
      q: "How does the simulator in this lesson see a FlexiTac pad?",
      choices: ["As five thin layers", `As ${TAXELS} points on the finger's face`, "As one big spring", "As a camera image"],
      answer: 1,
      why: `One point for every crossing of the real pad: ${ROWS} × ${COLS} = ${TAXELS}, 2 mm apart.`,
    },
    {
      q: "Point k = i × 32 + j. Which number has sense line i = 2 and drive line j = 5?",
      choices: ["7", "37", "69", "165"],
      answer: 2,
      why: "k = 2 × 32 + 5 = 69: the same place the real board's frame puts that reading.",
    },
    {
      q: "The finger moves and turns as the robot works. What happens to the points?",
      choices: ["They stay where they were", "They move with the finger's face and keep their numbers", "They get new numbers", "Half of them switch off"],
      answer: 1,
      why: "The points are fixed to the finger's surface: they follow it and the frame keeps its order.",
    },
  ],
};
