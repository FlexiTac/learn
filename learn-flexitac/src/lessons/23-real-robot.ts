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
      try: `Watch the gripper work by hand, then on the robot arm.`,
      note: `Touch in the Wild is a handheld gripper with a camera on top and a FlexiTac pad on each finger. People do a task with it by hand, anywhere, and a robot arm with the same gripper learns from them.`,
      keep: `No robot is needed to collect touch, so the data can come from anywhere.`,
      start: true,
      widgetView: { scene: "tw-teaser" },
    },
    {
      title: "Collect anywhere",
      try: `Look at where the demonstrations were recorded.`,
      note: `The team recorded more than 2,700 demonstrations of 43 tasks in 12 places, indoors and out. Each frame pairs what the camera saw with what both pads felt.`,
      keep: `Many varied examples teach a model how sight and touch go together.`,
      widgetView: { scene: "tw-wild" },
    },
    {
      title: "One recorded demonstration",
      try: `Drag the slider and stop where the ball leaves the fingers.`,
      note: `The chart under the pads shows what each pad feels through the demonstration: high while the ball is held, gone a few frames after the throw. A task demonstration also stores how the gripper moved. Learning from such recordings is called <dfn>imitation learning</dfn>.`,
      keep: `Touch turns “am I still holding it?” into a signal a robot can read.`,
      hide: ["rl-cap"],
      widgetView: { scene: "tw-sample" },
    },
    {
      title: "The robot on its own",
      try: `Play a task and watch the robot work with nobody steering.`,
      note: `After learning from one to two hundred demonstrations of a task, the robot does the task on its own. Each task needs touch: how the tube sits in the hand, or how hard to squeeze or press. What the robot learned is called a <dfn>policy</dfn>.`,
      keep: `A policy turns what the robot sees and feels into its next move.`,
      widgetView: { scene: "tw-robot" },
    },
    {
      title: "With touch, without",
      try: `Guess which run will fail, then pick a task and compare the two videos.`,
      note: `The same task runs twice. Both robots wear the same pads and touch is recorded in both runs (the strips under each video), but the vision-only policy is not given it. It cannot tell a tilted tube from an upright one, so it keeps turning it.`,
      keep: `Vision sees where things are; touch feels how they sit in the hand.`,
      widgetView: { scene: "tw-compare" },
    },
    {
      title: "Teach the robot itself",
      try: `Pick a robot and play its recorded demonstration.`,
      note: `VT-Refine collects demonstrations on the robot itself: a person steers it with a second pair of arms or a VR headset (<dfn>teleoperation</dfn>). Its camera measures distance, so the scene is stored as a cloud of 3D points, and every taxel becomes a point too, coloured when pressed.`,
      keep: `Sight and touch are stored in one shared 3D space.`,
      widgetView: { scene: "vt-sample" },
    },
    {
      title: "Practise in simulation",
      try: `Watch the copies practise in simulation.`,
      note: `Real demonstrations are few, so VT-Refine starts from 30 per task, then copies the robot and its pads into simulation. There many copies practise at once and improve by trial and error, which is called reinforcement learning.`,
      keep: `Simulation turns a few real demonstrations into thousands of practice runs.`,
      widgetView: { scene: "vt-sim" },
    },
    {
      title: "Back on the real robot",
      try: `Pick a task and see the result on the real robot.`,
      note: `The policy practised in simulation goes back to the real robots. Fine-tuned with touch (trained further from what it already knew), it feels how a part sits and adjusts it. Section 3 builds the touch simulator this needs.`,
      keep: `Touch has to be simulated too, or the practice does not carry over.`,
      widgetView: { scene: "vt-real" },
    },
  ],
  overview: `
<p data-step="1">The last lessons put FlexiTac pads on a gripper and read them. This one shows what that buys you. A camera sees the
scene, but not what happens between the fingers: whether a part has slid, whether it sits straight, how hard the
gripper is pressing. FlexiTac feels where and how firmly the fingers press, ${FRAME_HZ} times a second over ${ROWS * COLS} points per pad
(when a part slides, its pressure pattern moves across the pad), and a robot that learns from
both can do tasks that vision alone gets wrong. The videos on the stage come from two research projects that use these
pads, filmed on real robots.</p>
<p data-step="2">The first is <a href="https://binghao-huang.github.io/touch_in_the_wild/" target="_blank" rel="noopener">Touch in the
Wild</a> (NeurIPS 2025). Instead of steering a robot to teach it, people do the task themselves with a handheld gripper
in the style of UMI, the Universal Manipulation Interface: a camera on top and a FlexiTac pad on each finger. Because it
needs no robot, it can go anywhere. The team collected more than 2,700 demonstrations of 43 tasks in 12 places indoors
and outdoors, about 2.6 million pairs of a camera image and the touch that went with it. A model first learns from all of
them how sight and touch go together, then learns each task from 100 to 200 demonstrations, and the same gripper on a
robot arm runs it on its own.</p>
<p data-step="5">The four tasks need touch. To rack a test tube or square a pencil to a sharpener, the robot has to know how the object
sits in its hand. To squeeze a pipette or erase a whiteboard, it has to know how hard it is pressing. Side by side with a
policy that sees but does not feel, the difference is plain: the vision-only robot keeps turning the tube, or leaves
ink on the board.</p>
<p data-step="3">What does a demonstration look like as data? Step 3 plays one from the dataset, frame by frame. Each frame is one
camera image and the two pads' touch maps, scaled as Lesson 1.4's viewer scales them (a firmer press shows as a wider,
fuller patch). The video runs at 59.94 frames a second; this project's firmware read the pads about 23 times a second,
and each touch frame was matched to a video frame afterwards. (The board you build in this course sends about
${FRAME_HZ} frames a second.) To learn a task, a demonstration also stores how the gripper moved and how wide it opened:
the moves the robot has to learn to make. Learning a task from recorded demonstrations like this is called imitation
learning.</p>
<p data-step="6">The second is <a href="https://binghao-huang.github.io/vt_refine/" target="_blank" rel="noopener">VT-Refine</a>
(CoRL 2025), with NVIDIA. Here the demonstrations are collected on the robot itself, by teleoperation: a person steers it.
On the table-top robot the person moves a second, identical pair of arms and the robot copies them; on the semi-humanoid
they hold the controllers of a VR headset. Each frame stores the camera's view as 3D points, every point of the four pads
as a 3D point with its reading, and the joint positions, so sight and touch sit in one shared space (step 6 plays one of
each). Demonstrations by people are few and not always good. So the robot first learns two-handed
assembly from a small set of them, 30 per task, and then the robot, its parts and its pads are copied into
simulation. There, many copies practise at once and the policy improves by trial and error (reinforcement learning).
Then it goes back to the real robot. This works because FlexiTac is simple to simulate: a small spring per point gives
a pressure, fast enough to run many copies at once on one GPU, and after the same threshold and normalising steps as
the real viewer, simulated and real touch look alike. Section 3 of this course builds that model step by step.</p>
<p data-step="8">Both projects use FlexiTac pads like the one in this section, read by earlier board firmware (the semi-humanoid's
pads are an earlier, coarser version), so their code does not read a board set up as in this course without changes.
The official handbook says which code reads which board: start at
<a href="https://flexitac.github.io/doc/robot-learning/" target="_blank" rel="noopener">Learning with FlexiTac</a>. The
papers, code and data are on the project pages, linked above the videos. Other projects use the same pads, among them
3D-ViTac and LeFlexiTac (FlexiTac on LeRobot arms); the handbook lists them under
<a href="https://flexitac.github.io/doc/resources/" target="_blank" rel="noopener">All resources</a>.</p>`,
  specs: [
    { label: "Touch in the Wild", value: "NeurIPS 2025 · Xinyue Zhu, Binghao Huang, Yunzhu Li", src: TW },
    { label: "Demonstrations", value: "2,700+ · 43 tasks · 12 environments", src: TW, note: "Indoor and outdoor, collected by hand with the gripper" },
    { label: "Visuo-tactile pairs", value: "about 2.6 million", src: TW, note: "A camera image and the touch from both pads" },
    { label: "Robot tasks", value: "Test tube, pencil, pipette, whiteboard", src: TW },
    { label: "Recorded per frame", value: "One camera image (224 × 224) and two 12 × 32 touch maps for every video frame (59.94 a second; the pads were read about 23 times a second and matched afterwards)", src: "Touch in the Wild dataset (huggingface.co/datasets/binghaohuang-robot/touch_in_the_wild-dataset)" },
    { label: "VT-Refine", value: "CoRL 2025 · Columbia University, NVIDIA, UC San Diego", src: VT },
    { label: "Teleoperation", value: "A second pair of arms (table-top) · a Meta Quest 2 headset (semi-humanoid)", src: "VT-Refine paper, section 5.2" },
    { label: "Recorded per frame", value: "512 camera points, the four pads' touch points with their readings, 16 joint positions, 16 commands", src: "VT-Refine pre-training data (CC BY-NC 4.0)", note: "30 demonstrations per task, as the paper gives it" },
    { label: "Training", value: "Real demonstrations, then reinforcement learning in simulation", src: VT, note: "A diffusion policy, fine-tuned in a digital twin with simulated pads" },
    { label: "Robot tasks", value: "Nut and bolt, bayonet joint, peg in hole, shaft collar, connector", src: VT, note: "On two arms at a table and on a semi-humanoid" },
  ],
  goal: `What a robot can do once it can feel, seen in two research projects on real robots.`,
  check: [
    { q: 0, step: 0, whyNot: `Look at who holds the gripper while the demonstrations are recorded.` },
    { q: 1, step: 4, whyNot: `Watch the vision-only video in step 5 again: what does the robot keep doing with the tube?` },
    { q: 2, step: 6, whyNot: `In simulation nobody demonstrates anything new. Step 7 says what the copies do there.` },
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
