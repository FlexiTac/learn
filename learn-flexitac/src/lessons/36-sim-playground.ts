// Lesson 3.4: playground (PLAN-section2-3.md §2; it was 3.6 until 3.4-3.5 were set aside). Everything from 3.2-3.3 in one card to try freely: an object pressing
// the finger's pad, the same press read two ways (simulated and real-style: bytes, noise, a baseline), and sliders for
// the press, k_n, k_d, noise and the threshold. The card is src/widgets/sim-playground.ts on the shared engine
// (shared/models/touchsim.mjs). Step 2 turns the real-style noise up (view({noise})) so the two maps visibly differ;
// steps 1 and 3 put it back to the default. Illustrative throughout.
import { NOISE_SCALE, THRESHOLD } from "@shared/data/constants.mjs";
import { DEFAULTS, READOUT } from "@shared/models/touchsim.mjs";
import { fact } from "../content/facts";
import type { Lesson } from "../types";

const MODEL = "touchsim (this course's in-browser model, shared/models/touchsim.mjs)";
/** Step 2's real-style noise (counts): enough that a few readings clear the threshold and speckle the real-style map */
const LOUD = 6;

export const lesson: Lesson = {
  id: "sim-playground",
  n: 16,
  title: "Playground",
  kicker: "Contact to signal",
  lede: `The whole model in one place. Pick an object, turn the knobs, add noise, and compare a simulated frame with a real-style one.`,
  status: "ready",
  features: [
    { icon: "touch", title: "Four objects", text: "A ball, a tube, a bar's edge and a strawberry" },
    { icon: "spring", title: "Every knob", text: "Press, kₙ, k_d, noise and threshold" },
    { icon: "heat", title: "Sim vs real-style", text: "The same press, read two ways" },
  ],
  widget: "sim-playground",
  widgetCard: true,
  overview: `
<p data-step="1">An object presses into the finger's pad again and again. Drag on the drawing (or click a square on a map)
to move where it presses, and pick another object with the buttons.</p>
<p data-step="2">The two maps read the same press in two ways. The <i>Simulated</i> map is the model's force, scaled by the same rule the real viewer uses (Lesson 1.4).
The <i>Real-style</i> map turns the same force into bytes first, the way a real board would send them: every point has its
own resting level, a little noise, and the viewer subtracts a <dfn>baseline</dfn> measured from the first frames. Then the
same rule scales it.</p>
<p data-step="3">A few things to try:</p>
<ul data-step="3">
<li>Make k<sub>n</sub> stiffer: the same press pushes back harder. The total force rises, but the colours do not get brighter, because the viewer scales every frame to its strongest point.</li>
<li>Raise k<sub>d</sub> and shorten the press time: the damper adds force while the object moves.</li>
<li>Add noise: the real-style map speckles, but the threshold (${THRESHOLD} counts) hides most of it.</li>
<li>Press very lightly: when a frame's top value is under the threshold, the rule divides by a fixed ${NOISE_SCALE} instead
of the top value, so a light touch stays dim instead of jumping to full brightness.</li>
</ul>
<p class="aside">Every number here is this course's own choice (<span class="badge badge-illustrative">illustrative</span>),
except the viewer's threshold, noise scale and baseline frames, which are the FlexiTac hardware repo viewer's values (PyFlexiTac uses a threshold of 25 and a scale of 30). To go
further, the research code is open: VT-Refine and the FlexiTac Isaac Sim simulation. The handbook's page
<a href="https://flexitac.github.io/doc/simulation/" target="_blank" rel="noopener">Tactile simulation</a> shows how to run
it.</p>`,
  specs: [
    { label: "Spring, damper (start)", value: `k<sub>n</sub> = ${DEFAULTS.kn} N/mm, k<sub>d</sub> = ${DEFAULTS.kd} N·s/mm`, src: MODEL, badge: "illustrative" },
    { label: "Force to counts", value: "125 counts per newton", src: MODEL, badge: "illustrative" },
    { label: "Engine rate", value: "100 steps a second, like a real pad's frames", src: MODEL },
    fact("host.threshold", "Threshold"),
    fact("host.noiseScale", "Quiet-frame scale"),
    fact("host.initFrames", "Baseline frames"),
  ],
  steps: [
    {
      title: "Pick an object",
      try: `Pick another object, or drag on the drawing to move where it presses.`,
      note: `An object presses the pad over and over, and both maps show the same press. The shape of the lit area tells the objects apart: a ball leaves a round patch, an edge a line. That shape is what a touch policy learns to read.`,
      keep: `The lit shape, not its brightness, tells what is being touched.`,
      start: true,
      widgetView: { noise: READOUT.noise },
    },
    {
      title: "Sim vs real-style",
      try: `Turn the noise up until stray dots flicker on the right map.`,
      note: `Left is the simulated frame. Right is the same force as a real board would send it: a small reading at rest, jitter (noise), and the viewer subtracting the rest reading it recorded at start (lesson 1.4's baseline). Both maps come from one model.`,
      keep: `A real frame is a simulated one plus rest readings, noise and the viewer's steps.`,
      // the noise up from 1 to 6 counts: a few readings clear the threshold, so the real-style map speckles
      widgetView: { noise: LOUD },
    },
    {
      title: "Turn the knobs",
      try: `Guess first: double k<sub>n</sub>. Will the map get brighter? Then try it, and watch the total force.`,
      note: `It will not: a stiffer spring doubles the force, but the viewer scales every frame to its strongest point, so the colours stay. The total force and the number of lit points do change. A higher threshold hides noise, and the lightest touches with it.`,
      keep: `Scaled to its own maximum, a map shows shape; the totals show strength.`,
      hide: ["demo-extra"],
      widgetView: { noise: READOUT.noise },
    },
  ],
  goal: `Run the whole simulated-touch pipeline, and see what a real board and its viewer add to a simulated frame.`,
  check: [
    { q: 0, step: 1, whyNot: `Step 2 lists what a real board and its viewer add to the same force. Which choice names those things?` },
    { q: 1, step: 2, whyNot: `Dividing by a tiny top value would blow noise up to full brightness. So for a very quiet frame the rule uses a number that does not depend on the frame.` },
  ],
  quiz: [
    {
      q: "What does the real-style map add that the simulated one does not have?",
      choices: ["More touch spots", "Resting levels, noise and a baseline, like a real board's bytes", "A different numbering", "A second layer of points"],
      answer: 1,
      why: "The real-style frame turns the force into bytes first: each point has its own resting level and a little noise, and the viewer subtracts a baseline.",
    },
    {
      q: "A very light press: the frame's top value is under the threshold. What does the rule divide by?",
      choices: ["The frame's top value", `A fixed ${NOISE_SCALE}`, "The threshold", "The number of points"],
      answer: 1,
      why: `Dividing a nearly empty frame by its own top value would blow tiny noise up to full brightness; a fixed ${NOISE_SCALE} keeps it dim.`,
    },
  ],
};
