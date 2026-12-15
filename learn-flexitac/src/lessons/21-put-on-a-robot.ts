// Lesson 1.6 (1.5 until 2026-11-16, when "Put it together" came before it): put FlexiTac on a robot, then grasp with your mouse (PLAN-section2-3.md §1). 2026-10-29: the course's
// Section 1 ends on the robot, and "Grasp with your mouse" (once Lesson 2.2, now src/lessons/_retired/
// 22-grasp-with-your-mouse.ts) became this lesson's last four steps; its old links and saved progress come here
// (src/state/store.ts MOVED, migrateIds revision 3). 2026-11-01 (user): those four became one, step 6, whose Show me
// grasps the strawberry (reach, close, lift); the cube is still on the mat to try.
// The robot is already fitted with fin-shaped soft fingers (the UMI finger); the lesson shows how the pad goes on and how
// it is wired, never how to swap the stock gripper, and it says the same three moves (stick it on, plug the tails into an
// extender, cable to a reading board) work on other grippers. Mounting facts are the FlexiTac team's build (their photos,
// refs/s2s3-research/user-photos/, 2026-10-25).
// Step 1 is the robot (Lesson 1.1's robot grasp, src/widgets/robot-grasp.ts, over the stage); steps 2-5 are Fig 5
// (figures/gripper, figures/EMBED.md "Fig 5"): its step acts play each stage of the mounting. Step 6 is Fig 5's
// teleop mode (figures/EMBED.md "Fig 5 gripper: teleop mode"): the gripper over a cutting mat with a strawberry and a
// wooden cube in a row; the learner drives it with a plain 2D mouse (left / right along the row, up / down the height,
// hold the button to grip; figures/EMBED.md "Controls") and the widget under it, src/widgets/teleop-maps.ts, draws what
// the two pads feel, frame by frame, as the figure computes it with the shared touch engine (shared/models/touchsim.mjs:
// the same model Section 3 takes apart). The widget is hidden on steps 1-5 (the figure has the whole stage). Every
// number in the teleop step is illustrative. Its "Show me" queues the figure's own guided acts (reach, close, lift),
// and any mouse move, wheel or key hands the gripper back to the learner.
import { COLS, FRAME_HZ, ROWS } from "@shared/data/constants.mjs";
import { DEFAULTS } from "@shared/models/touchsim.mjs";
import { fact, getFact } from "../content/facts";
import type { Lesson } from "../types";

const TAXELS = ROWS * COLS;
/** Source strings (src/content/sources.ts turns them into chips). */
const BUILD = "the FlexiTac team's build (photos, 2026-10-25)";
const REBOT = "reBot-DevArm B601-DM docs (Seeed Studio)";
const UMI = "UMI soft finger (UMI hardware guide, UMI_figure_tip.stl)";
const MODEL = "touchsim (this course's in-browser model, shared/models/touchsim.mjs)";

export const lesson: Lesson = {
  id: "put-on-a-robot",
  n: 5,
  title: "Put FlexiTac on a robot",
  kicker: "On a robot",
  lede: `Two pads, two boards, two USB cables: how FlexiTac goes onto a gripper's fingers and how its touch gets to the computer. Then drive the gripper yourself and feel what it grasps.`,
  status: "ready",
  features: [
    { icon: "tape", title: "Tape it on", text: "Polyimide tape holds the pad on, its tails round the finger to the back" },
    { icon: "usb", title: "One board per finger", text: "Two boards, two USB cables, two touch maps" },
    { icon: "mouse", title: "Grasp with your mouse", text: "Pick up a strawberry or a cube and watch both maps" },
  ],
  figure: {
    fig: "gripper",
    // The lesson opens on step 1, the robot (a picture over the stage). Underneath, Fig 5 waits in the pose step 2 starts
    // from: the fingers bare (wrap false takes the pads, tape, tails, cables and USB off), so step 2 shows the pad going
    // on. reset (a dot or the restart button) does the same from any pose: it ends the teleop mode of step 6 first,
    // then step 5's press mode.
    initial: [{ name: "wrap", arg: false }],
    reset: [{ name: "teleop", arg: false }, { name: "labels", arg: null }, { name: "feel", arg: false }, { name: "reset" }, { name: "wrap", arg: false }],
  },
  // step 6: the two maps, a force bar and one status line under the figure (the widget asks the split stage for its
  // short row); steps 1-5 hide it
  widget: "teleop-maps",
  overview: `
<p data-step="1">A gripper touches things with the flat faces of its fingers, so that is where the pads go:
one FlexiTac pad on each finger's gripping face. Here the gripper has soft, fin-shaped fingers that bend round what they
hold, so more of the pad touches the object.</p>
<p data-step="2">Mounting the pads takes three moves.</p>
<ul data-step="2">
<li>Stick the pad on. Thin single-sided <dfn>polyimide</dfn> tape presses it flat. Each strip runs along the finger:
over the pad, round the fingertip and onto the finger's back, so the pad cannot peel off when the finger bends.</li>
<li>Take the tails to the back. The pad's two tails come out of its side (as you saw from the top in Lesson 1.1). Each
wraps round the finger's side to its back and never goes past the fingertip. Their <dfn>gold fingers</dfn> plug into a
small off-the-shelf <dfn>FFC</dfn> extender there, and a flat cable of about 15 cm runs to the reading board.</li>
<li>Give each finger its own board. Each finger's cables go to its own reading board beside the gripper motor, and each board
has its own USB cable. The computer sees two serial ports: left finger and right finger.</li>
</ul>
<p data-step="5">Each finger has its own board for a reason. A board reads exactly one pad (${ROWS} × ${COLS} = ${TAXELS} touch spots), so the
two pads never share wires or wait for each other: each sends its own ${FRAME_HZ} frames a second. The cables stay short and
only have to follow the finger's slide, never a robot joint. They still need slack, so the fingers can open and close all
the way without pulling on them. Once both pads are on, take a new baseline with the gripper open, then press along every
row and column once: each should answer. The handbook's
<a href="https://flexitac.github.io/doc/robot-learning/data-collection/#tips" target="_blank" rel="noopener">data collection tips</a> has the full check.</p>
<p data-step="1">This gripper is one example. The same three moves work on flat parallel jaws, ALOHA and xArm grippers and
LeRobot arms: stick the pad on the gripping surface, plug the tails into extenders, cable them to a board. Only the holder
that carries the finger changes. The official handbook's first robot setup is smaller still: one pad and one board on a
low-cost SO-101 arm (LeFlexiTac), the same moves with half the parts. For a finger of another shape,
<a href="https://flexitac.github.io/flexitac-gen/" target="_blank" rel="noopener">FlexiTac-Gen</a> draws a pad to fit it. See the handbook's page on
<a href="https://flexitac.github.io/doc/robot-learning/data-collection/" target="_blank" rel="noopener">data collection</a>.</p>
<p data-step="6">In step 6 you drive the gripper. The fingertips follow the mouse: move it left and right and the gripper slides
along the row of things on the mat; move it up and down and the gripper rises and sinks. Hold the mouse button to close
the fingers; let go to open them. Close on something and move the mouse up: it comes along. Near an object the gripper
eases onto it, a dashed line shows where the fingertips will land, and the object glows when the open fingers are low
enough round it. (Keys work too: the arrows move it and raise and lower it, Space grips; the wheel also raises and
lowers.) <span class="only-touch">On a touch screen, drag on the drawing to move the gripper and tap <b>Grip</b> to close
the fingers; <b>Let go</b> opens them.</span></p>
<p data-step="6">Under the gripper are the two pads' touch maps, left finger and right finger, each
${ROWS} × ${COLS} squares: exactly what the two reading boards would send. A square lights where its touch spot is pressed.
Each map is scaled to its own strongest square, as in Lesson 1.4, so the brightest square is always full colour: a firmer
squeeze makes the bright patch wider, not brighter. The bar beside them is the total squeeze, which is simulated here (a
real pad gives readings, not newtons), with a mark at the squeeze this object needs before it lifts.</p>
<p data-step="6">Each shape leaves its own pattern. The strawberry leaves a rounded patch, the cube's edge a line along the finger. Grab
off-centre and only one finger touches at first: one map lights, the other stays dark, and the object is pushed along
until the second finger meets it.</p>
<p data-step="6">A robot that sees these pictures knows whether it is really holding something, where it sits
between its fingers and what shape the contact has, even when a camera cannot see the fingers.</p>
<p class="aside">The mounting follows the FlexiTac team's own build (their photos). The robot is a reBot-DevArm with UMI
soft fingers. The finger holders and the board trays are drawn for this gripper: <span class="badge badge-proposed">proposed</span>,
one way to do it. The touch maps from step 5 on are simulated in your browser (<span class="badge badge-illustrative">illustrative</span>):
each pad is ${TAXELS} points pressed by the objects' shapes, a tiny spring per point and the same rule the real viewer uses
to scale a frame. <a href="#/lesson/why-simulate-touch">Section 3</a> takes that model apart, one idea at a time.</p>`,
  parts: {
    intro: "What this lesson adds to a two-finger gripper: the pads you met in Lessons 1.1–1.4, and the reading board that Section 2 opens up.",
    rows: [
      { name: "FlexiTac pad", qty: "2", note: "One on each finger's gripping face.", src: getFact("sensor.taxels").src },
      { name: "Single-sided polyimide tape", qty: "a few strips", note: "Presses each pad flat; each strip runs over the pad, round the fingertip and onto the back.", src: BUILD },
      { name: "FFC extender (16- and 32-pin; or the BOM's compact 20- and 40-pin, see Lesson 1.3)", qty: "4", note: "Two per finger, one for each tail: the tail's gold fingers go in one side, a flat cable in the other.", src: BUILD },
      { name: "FFC cable, 0.5 mm pitch, about 15 cm", qty: "4", note: "A 32-pin and a 16-pin per finger, from the extenders to that finger's board, with slack.", src: `${BUILD}; ${getFact("board.part.FPC2").src}` },
      { name: "Reading board with Arduino Nano", qty: "2", note: "One per finger, beside the gripper motor.", src: BUILD },
      { name: "USB cable (mini-USB to USB-A)", qty: "2", note: "One per board, to the computer: two serial ports, left and right.", src: BUILD },
      { name: "Finger holder and board tray", qty: "2 + 2", note: "Printed parts that carry the fingers and the boards on this gripper.", src: REBOT, badge: "proposed" },
    ],
    foot: "The soft fingers themselves (UMI fin, printed in TPU 95A) are already on the robot at the start of this lesson.",
  },
  specs: [
    fact("sensor.taxels", "Touch spots per pad"),
    fact("pad.activeArea", "Sensing area"),
    { label: "Pads and boards", value: "2 pads, 2 reading boards, 2 USB cables", src: BUILD },
    { label: "Where the boards sit", value: "beside the gripper motor, one per finger", src: BUILD },
    { label: "Cable length", value: "about 15 cm, slack for the full stroke", src: BUILD },
    fact("system.frameRate", "Frames per board", { note: "Each board sends its own pad's frames" }),
    fact("firmware.frameBytes", "Frame size", { note: "Per board, per frame" }),
    { label: "Soft finger", value: "UMI fin, TPU 95A, 40 × 123.4 × 25.8 mm", src: UMI },
    { label: "Gripper opening", value: "0–100 mm", src: REBOT },
    { label: "Holders and trays", value: "drawn for this gripper", src: REBOT, badge: "proposed" },
    // the teleop step (6)
    { label: "Grip force", value: "up to 5 N per pad", src: MODEL, badge: "illustrative", note: "Where the closing stops: the motor's stall in this model" },
    { label: "Spring per point", value: `k<sub>n</sub> = ${DEFAULTS.kn} N/mm`, src: MODEL, badge: "illustrative" },
    { label: "Damper per point", value: `k<sub>d</sub> = ${DEFAULTS.kd} N·s/mm`, src: MODEL, badge: "illustrative" },
    { label: "Friction", value: "μ = 0.6", src: MODEL, badge: "illustrative", note: "An object lifts once the squeeze × μ holds its weight" },
    { label: "Objects", value: "strawberry 20 g · cube 28 mm, 14 g", src: MODEL, badge: "illustrative" },
    fact("host.threshold", "Noise threshold", { note: "The real viewer's rule, used here too: smaller readings count as 0" }),
    fact("host.noiseScale", "Quiet-frame scale", { note: "A frame whose top value is under the threshold is divided by this" }),
  ],
  // steps 6-9 came from "Grasp with your mouse" at the end, so saved counts stayed where they were (its own saved steps
  // moved on top of a finished mounting: src/state/store.ts migrateIds revision 3); 2026-11-01 they became one step, 6:
  // a count above 6 drops to 6 (src/state/store.ts migrateSteps)
  stepsAdded: [{ keep: 6 }],
  steps: [
    {
      title: "A robot that can feel",
      try: `Look at where the pads sit on the two fingers.`,
      note: `This robot has a FlexiTac pad on each soft finger, on the flat face that meets whatever it grabs. The same steps work on flat jaws and other grippers.`,
      keep: `The pad goes exactly where the finger touches the object.`,
      // the robot grasp (Lesson 1.1's picture) over the stage; Fig 5 waits underneath with bare fingers (figure.initial)
      start: true,
      stage: "robot-grasp",
      widget: false,
    },
    {
      title: "Wrap the pad on",
      try: `Watch the tape strips go over the pad and round the fingertip.`,
      note: `The pad lies on the finger's flat gripping face. Strips of thin <dfn>polyimide</dfn> tape press it flat: over the pad, round the fingertip and onto the finger's back, so it cannot peel off.`,
      keep: `Tape round the tip holds the pad flat and keeps it from peeling.`,
      act: { name: "step", arg: 2 },
      widget: false,
    },
    {
      title: "Tail to the back",
      try: `Follow the two tails from the pad's side to the back of the finger.`,
      note: `The tails come out of the pad's side. They fold round the finger's side to its back, never past the tip, so the <dfn>gold fingers</dfn> and their connectors sit behind the finger, away from what it grips.`,
      keep: `Nothing but the pad belongs on the gripping face.`,
      act: { name: "step", arg: 3 },
      widget: false,
    },
    {
      title: "Extenders and cables",
      try: `Watch the loop of slack as the gripper opens and closes.`,
      note: `Each tail plugs into a small extender, and flat cables of about 15 cm run on to that finger's board by the motor. The cables need a loop of slack for the full stroke; let them bend in the loop, not at the extender.`,
      keep: `Leave slack for the whole stroke, or the cables pull on the tails.`,
      // Fig 5's step 4 also labels the near finger's FFC extender (its one label, Details ›) once the extenders seat,
      // and takes it away on the next step or a reset (figures/EMBED.md "Fig 5", step)
      act: { name: "step", arg: 4 },
      widget: false,
    },
    {
      title: "Two boards, two USB",
      try: `<span class="only-mouse">Click</span><span class="only-touch">Tap</span> a finger to press its pad, and see which map lights up.`,
      note: `Each finger has its own board and its own USB cable, so the computer gets two touch maps, left and right. On a real gripper, take a new baseline (lesson 1.4) with the gripper open and nothing touching, because the tape itself presses a little.`,
      keep: `One pad, one board, one USB cable per finger.`,
      // the USB cables plug in and the two maps appear; a click on a finger presses its pad (feel mode); Show me presses
      // the left finger, then the right (momentary: never replayed after a theme switch)
      act: [{ name: "step", arg: 5 }, { name: "feel", arg: true }],
      show: [
        { name: "press", arg: { finger: "left", amount: 1, hold: 1.4 }, at: 300, once: true },
        { name: "press", arg: { finger: "right", amount: 1, hold: 1.4 }, at: 2300, once: true },
      ],
      widget: false,
    },
    {
      title: "Your turn: grasp",
      try: `<span class="only-mouse">Move the mouse</span><span class="only-touch">Drag</span> to put the fingers round the strawberry, <span class="only-mouse">hold the button</span><span class="only-touch">tap <b>Grip</b></span> to grip, then <span class="only-mouse">move up</span><span class="only-touch">drag up</span> to lift.`,
      note: `Both maps light where the pads touch. Each map is scaled to its own strongest square, so a firmer squeeze widens the bright patch instead of brightening it. Grab off-centre and one map lights first; the cube's edge leaves a line, the strawberry a round patch.`,
      keep: `The maps tell which finger touches, where, and in what shape.`,
      // into teleop mode: the camera eases to the table, the mat and objects fade in, the gripper waits over the cube.
      // Show me grasps the strawberry: the figure queues these one after another (each starts when the one before is done)
      act: [{ name: "labels", arg: null }, { name: "feel", arg: false }, { name: "teleop", arg: { object: "strawberry" } }],
      show: [
        { name: "reach", arg: "strawberry", once: true },
        { name: "close", once: true },
        { name: "lift", arg: 35, once: true },
      ],
    },
  ],
  // (questions 4-6 came from "Grasp with your mouse" with their saved answers, src/state/store.ts migrateIds)
  goal: `How a FlexiTac pad is mounted on a gripper finger, and how to read the two touch maps during a grasp.`,
  check: [
    { q: 0, step: 2, whyNot: `Think about what the gripping face is for. What would happen to connectors and cables that sat on it?` },
    { q: 3, step: 5, whyNot: `Each map is scaled to its own strongest square. So what can still change when you squeeze harder?` },
    { q: 4, step: 5, whyNot: `A map lights only where its own pad is pressed. Which finger has reached the cube so far?` },
  ],
  quiz: [
    {
      q: "Why do the pad's tails wrap round to the finger's back?",
      choices: ["To make the pad more sensitive", "So the gold contacts and cables stay away from what the finger grips", "Because the tape only sticks there", "To keep the pad warm"],
      answer: 1,
      why: "On the back, the gold fingers, extenders and cables are out of the way: only the flat pad meets the object.",
    },
    {
      q: "A two-finger gripper with one pad per finger, wired as in this lesson. How many USB cables go to the computer?",
      choices: ["1", "2", "4", "384"],
      answer: 1,
      why: "One reading board per finger, and each board has its own USB cable: two in all, so the computer sees two serial ports.",
    },
    {
      q: "Why do the flat cables need a loop of slack?",
      choices: ["So the fingers can open and close all the way without pulling on them", "To make the signal stronger", "Because shorter cables cannot carry 32 lines", "To cool the board"],
      answer: 0,
      why: "The fingers slide in and out; the boards stay by the motor. The loop takes up the change in distance, so nothing is ever pulled tight.",
    },
    {
      q: "You squeeze the strawberry harder. What happens on the maps?",
      // (2026-12-14, audit V-s1b-01: this question's old right answer, "the touched squares get brighter", was the one
      // Lesson 1.4's Q5 marks wrong; the maps are scaled to their own strongest square)
      choices: ["They go dark", "The bright patch grows wider", "The brightest square turns brighter", "Nothing changes"],
      answer: 1,
      why: "Each map is scaled to its own strongest square, so the brightest square is always full colour. A firmer squeeze flattens more of the strawberry onto the pad, so more squares light: the patch grows.",
    },
    {
      q: "You grab the cube off-centre and only the left map lights up. Why?",
      choices: ["The right pad is broken", "Only the left pad touches the cube so far", "The right board is not plugged in", "Cubes only show on one side"],
      answer: 1,
      why: "The left finger meets the cube first and pushes it along; the right map lights once the right finger reaches it too.",
    },
    {
      q: "Which pattern does the cube's edge leave on a pad?",
      choices: ["A round patch", "A line along the finger", "A ring", "Every square at once"],
      answer: 1,
      why: "The cube is turned so one of its vertical edges meets each pad: a thin line of touch spots along the finger.",
    },
  ],
};
