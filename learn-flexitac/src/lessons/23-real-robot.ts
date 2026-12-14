// Lesson 1.6, "What touch lets a robot do" (2026-11-21, user: a lead-in to deeper learning, the end of Section 1. Real
// footage from two papers with FlexiTac pads on real grippers, to show how much the sensor does once it is on a robot:
// Touch in the Wild, for collecting data by hand with a UMI-style gripper and the robot's own rollouts; VT-Refine, for
// real -> sim -> real). The stage is src/widgets/robot-learning.ts, one scene of the papers' project-page videos per
// step (widgetView {scene}). Was the real-robot placeholder (out of the course 2026-11-16, its link sent to
// put-on-a-robot); the id stays, so that old link leads here again.
// Facts are from the two project pages (binghao-huang.github.io/touch_in_the_wild, /vt_refine) and their abstracts.
// 2026-11-26 (user: one collected data sample for each way of collecting data): step 3 plays one real demonstration
// from the Touch in the Wild dataset (the handheld gripper), step 6 one from VT-Refine's pre-training data for each of
// its two ways of teaching a robot by teleoperation (a second pair of arms; a VR headset), frame by frame
// (src/widgets/robot-learning/sample.ts). Facts on VT-Refine's setups and data are from its camera-ready paper
// (section 5.2 and the visuo-tactile representation in section 4) and the data files themselves.
import { COLS, FRAME_HZ, ROWS } from "@shared/data/constants.mjs";
import type { Lesson } from "../types";

const TW = "Touch in the Wild project page (binghao-huang.github.io/touch_in_the_wild)";
const VT = "VT-Refine project page (binghao-huang.github.io/vt_refine)";

export const lesson: Lesson = {
  id: "real-robot",
  n: 6,
  title: "What touch lets a robot do",
  kicker: "On a robot",
  lede: `With FlexiTac on its fingers, a robot can learn tasks that vision alone gets wrong. Watch two research projects do it on real robots: one collects touch by hand, anywhere; the other lets a robot practise in simulation and brings it back to the real world.`,
  status: "ready",
  features: [
    { icon: "touch", title: "Collect touch anywhere", text: "A handheld gripper records what the pads feel" },
    { icon: "robot", title: "Robots on their own", text: "Learned policies, with touch and without" },
    { icon: "loop", title: "Real → sim → real", text: "Practise in simulation, then back to the real robot" },
  ],
  widget: "robot-learning",
  steps: [
    {
      title: "Touch in the Wild",
      text: "A handheld gripper with a FlexiTac pad on each finger. People carry it anywhere and do a task by hand; then the same gripper goes on a robot arm, which learns the task from them.",
      start: true,
      widgetView: { scene: "tw-teaser" },
    },
    {
      title: "Collect anywhere",
      text: "More than 2,700 demonstrations of 43 tasks, in shops, cafés, labs and outdoors. Each one records what the camera saw and, under it, what both pads felt.",
      widgetView: { scene: "tw-wild" },
    },
    {
      title: "One recorded demonstration",
      text: "Here is one of them as the dataset stores it, frame by frame: the camera image and both pads, recorded together. Watch the pads light up while the ball is held and go dark when it is thrown. Drag the slider to step through.",
      widgetView: { scene: "tw-sample" },
    },
    {
      title: "The robot on its own",
      text: "After learning from those demonstrations, the robot does the work with nobody driving. Each task needs touch: how the tube sits in the hand, how hard to squeeze or press.",
      widgetView: { scene: "tw-robot" },
    },
    {
      title: "With touch, without",
      text: "The same task, once with touch and once with vision only. Pick a task above the videos. Without touch the robot cannot tell a tilted tube from an upright one, or how hard it presses.",
      widgetView: { scene: "tw-compare" },
    },
    {
      title: "Teach the robot itself",
      text: "VT-Refine collects demonstrations on the robot: a person steers it with a second pair of arms or a VR headset. Each frame stores the camera's 3D points, the pads' touch points and the joints. Pick a robot above.",
      widgetView: { scene: "vt-sample" },
    },
    {
      title: "Practise in simulation",
      text: "VT-Refine trains a policy on a few real demonstrations, then copies the robot and its pads into simulation, where thousands of copies practise and improve. Section 3 builds that touch simulator.",
      widgetView: { scene: "vt-sim" },
    },
    {
      title: "Back on the real robot",
      text: "The policy practised in simulation goes back to the real robots. Fine-tuned with touch, it feels how a part sits and adjusts it; without touch, it fails. Pick a task above the videos.",
      widgetView: { scene: "vt-real" },
    },
  ],
  overview: `
<p>The last lessons put FlexiTac pads on a gripper and read them. This one shows what that buys you. A camera sees the
scene, but not what happens between the fingers: whether a part has slipped, whether it sits straight, how hard the
gripper is pressing. FlexiTac feels exactly that, ${FRAME_HZ} times a second over ${ROWS * COLS} points per pad, and a robot that learns from
both can do tasks that vision alone gets wrong. The videos on the stage come from two research projects that use these
pads, filmed on real robots.</p>
<p>The first is <a href="https://binghao-huang.github.io/touch_in_the_wild/" target="_blank" rel="noopener">Touch in the
Wild</a> (NeurIPS 2025). Instead of steering a robot to teach it, people do the task themselves with a handheld gripper
in the style of UMI, the Universal Manipulation Interface: a camera on top and a FlexiTac pad on each finger. Because it
needs no robot, it can go anywhere. The team collected more than 2,700 demonstrations of 43 tasks in 12 places indoors
and outdoors, about 2.6 million pairs of a camera image and the touch that went with it. A model first learns from all of
them how sight and touch go together, then learns a task from a few hundred demonstrations, and the same gripper on a
robot arm runs it on its own.</p>
<p>The four tasks need touch. To rack a test tube or square a pencil to a sharpener, the robot has to know how the object
sits in its hand. To squeeze a pipette or erase a whiteboard, it has to know how hard it is pressing. Side by side with a
policy that sees but does not feel, the difference is plain: the vision-only robot keeps turning the tube, or leaves
ink on the board.</p>
<p>What does a demonstration look like as data? Step 3 plays one from the dataset, frame by frame. Each frame is one
camera image and the two pads' touch maps, the same 0 to 1 maps that Lesson 1.4's viewer makes, recorded together 59.94
times a second.</p>
<p>The second is <a href="https://binghao-huang.github.io/vt_refine/" target="_blank" rel="noopener">VT-Refine</a>
(CoRL 2025), with NVIDIA. Here the demonstrations are collected on the robot itself, by teleoperation: a person steers it.
On the table-top robot the person moves a second, identical pair of arms and the robot copies them; on the semi-humanoid
they hold the controllers of a VR headset. Each frame stores the camera's view as 3D points, every point of the four pads
as a 3D point with its reading, and the joint positions, so sight and touch sit in one shared space (step 6 plays one of
each). Demonstrations by people are few and not always good. So the robot first learns two-handed
assembly from a small set of them, 30 per task, and then the robot, its parts and its pads are copied into
simulation. There, many copies practise at once and the policy improves by trial and error (reinforcement learning).
Then it goes back to the real robot. This works because FlexiTac is simple to simulate: each point reports how hard it is
pressed, which a small spring per point can model, fast enough to run on thousands of copies on a GPU. Section 3 of this
course builds that model step by step.</p>
<p>Both projects started from the pads you built in this section. To go further, the papers, code and data are on their
project pages, linked above the videos.</p>`,
  specs: [
    { label: "Touch in the Wild", value: "NeurIPS 2025 · Xinyue Zhu, Binghao Huang, Yunzhu Li", src: TW },
    { label: "Demonstrations", value: "2,700+ · 43 tasks · 12 environments", src: TW, note: "Indoor and outdoor, collected by hand with the gripper" },
    { label: "Visuo-tactile pairs", value: "about 2.6 million", src: TW, note: "A camera image and the touch from both pads" },
    { label: "Robot tasks", value: "Test tube, pencil, pipette, whiteboard", src: TW },
    { label: "Recorded per frame", value: "One camera image (224 × 224) and two 12 × 32 touch maps, 59.94 times a second", src: "Touch in the Wild dataset (huggingface.co/datasets/binghaohuang-robot/touch_in_the_wild-dataset)" },
    { label: "VT-Refine", value: "CoRL 2025 · Columbia University, NVIDIA, UC San Diego", src: VT },
    { label: "Teleoperation", value: "A second pair of arms (table-top) · a Meta Quest 2 headset (semi-humanoid)", src: "VT-Refine paper, section 5.2" },
    { label: "Recorded per frame", value: "512 camera points, the four pads' touch points with their readings, 16 joint positions, 16 commands", src: "VT-Refine pre-training data (CC BY-NC 4.0)", note: "30 demonstrations per task, as the paper gives it" },
    { label: "Training", value: "Real demonstrations, then reinforcement learning in simulation", src: VT, note: "A diffusion policy, fine-tuned in a digital twin with simulated pads" },
    { label: "Robot tasks", value: "Nut and bolt, bayonet joint, peg in hole, shaft collar, connector", src: VT, note: "On two arms at a table and on a semi-humanoid" },
  ],
  quiz: [
    {
      q: "Why can Touch in the Wild collect demonstrations in a shop or on a lawn?",
      choices: ["The robot arm is on wheels", "People hold the gripper and do the task by hand, so no robot is needed", "The demonstrations are made in simulation", "The camera records only the touch maps"],
      answer: 1,
      why: "The handheld gripper has the same camera and FlexiTac pads as the robot's, so anyone can carry it anywhere. The robot learns from what it recorded.",
    },
    {
      q: "In the test tube task, what does the vision-only policy get wrong?",
      choices: ["It drops the tube", "It cannot tell whether the tube in its grip is tilted or upright, so it keeps turning it", "It moves too slowly", "It picks the wrong rack"],
      answer: 1,
      why: "How the tube sits between the fingers is hard to see, but the pads feel it at once: a tilted tube presses on them along a slanted line.",
    },
    {
      q: "What does VT-Refine do in simulation?",
      choices: ["It collects all of the demonstrations", "It lets many copies of the robot practise and improve a policy first trained on real demonstrations", "It designs new tactile sensors", "It replaces the real robot for good"],
      answer: 1,
      why: "Real demonstrations give a starting policy. Simulation, with simulated pads, gives many safe tries to improve it, and the improved policy goes back to the real robot.",
    },
    {
      q: "In VT-Refine's recorded data, how is touch stored?",
      choices: ["As a photo of each pad", "As one number per finger", "As 3D points at the pads' sensing spots, each with its reading, next to the camera's points", "It is not stored, only the joints are"],
      answer: 2,
      why: "Each sensing spot becomes a point in the same 3D space as the camera's points, carrying how hard it is pressed. The policy sees where the touch is and what is around it together.",
    },
  ],
};
