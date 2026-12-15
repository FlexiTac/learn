// Robot learning with touch (Lesson 1.6): real footage from two papers that put FlexiTac pads on real grippers, shown
// on the stage one scene per guided step (GuidedStep.widgetView {scene}).
//   Touch in the Wild (NeurIPS 2025): a handheld visuo-tactile gripper in the style of UMI, carried anywhere to collect
//   demonstrations by hand, then the same gripper on a robot arm running the learned policy on its own; with touch
//   against a vision-only policy.
//   VT-Refine (CoRL 2025): a policy trained on a few real demonstrations, fine-tuned in simulation with simulated pads,
//   then run on the real robots again; with touch against without.
// The clips are the papers' own project-page videos (public/media/robot-learning/<name>.mp4, a poster <name>.jpg each:
// a frame at 40 %, grabbed in headless Chrome), copied as they were (2026-11-21; not re-encoded).
// Speeds ("x2 / x4 Speed") are burned into the clips.
// A scene is rows of clips; each row's height and each clip's width follow the clips' shapes, so the videos fill the
// stage with little black around them. A scene with more than one form (tabs: the task in a comparison) keeps the tab
// the learner chose until the step changes. Only the scene on show has videos loaded (the others are removed, so a
// step loads only its own clips). Motion: muted, looping, autoplay while the stage is on screen and the tab visible;
// one play / pause button for the scene. Reduced motion: the posters, until play is pressed.
// 2026-11-26 (user: one collected data sample for each way of collecting data): two scenes show a real recorded
// demonstration frame by frame instead of videos (./robot-learning/sample.ts): the handheld gripper's (Touch in the
// Wild, camera image + both pads) and the two VT-Refine robots' (camera points + touch points in 3D, joint positions;
// tabs: the table-top robot taught with a second pair of arms, the semi-humanoid with a VR headset).
import { strings } from "../i18n";
import { paintText } from "../i18n/paint";
import type { WidgetCtx, WidgetInstance } from "../types";
import { mountSample, type SampleId, type SampleView } from "./robot-learning/sample";
import "./robot-learning.css";

const BASE = `${import.meta.env.BASE_URL}media/robot-learning/`;

type Paper = "tw" | "vt";
interface Clip {
  /** File name without .mp4 (its poster is <f>.jpg). */
  f: string;
  /** Width / height of the video. */
  a: number;
  /** A strings key for the clip's corner tag. */
  tag?: string;
  tone?: "good" | "bad";
}
interface Form {
  /** A strings key for the tab (scenes with one form have no tabs). */
  tab?: string;
  rows?: Clip[][];
  /** A recorded demonstration shown frame by frame in place of videos. */
  sample?: SampleId;
  /** A strings key for the caption under the videos. */
  cap: string;
}
interface Scene {
  paper: Paper;
  /** A strings key for the badge: real footage, or real and simulated. */
  kind: string;
  forms: Form[];
}

const SQ = 732 / 720;
const HD = 16 / 9;
const SCENES: Record<string, Scene> = {
  "tw-teaser": { paper: "tw", kind: "kind.real", forms: [{ rows: [[{ f: "tw-teaser", a: 1280 / 480 }]], cap: "cap.twTeaser" }] },
  "tw-wild": {
    paper: "tw",
    kind: "kind.real",
    forms: [
      {
        rows: [
          [{ f: "tw-wild-3", a: 384 / 360, tag: "tag.store" }, { f: "tw-wild-11", a: 384 / 360, tag: "tag.outdoors" }, { f: "tw-wild-14", a: 384 / 360, tag: "tag.lawn" }],
          [{ f: "tw-wild-18", a: 640 / 600, tag: "tag.cafe" }, { f: "tw-wild-21", a: 640 / 600, tag: "tag.street" }, { f: "tw-wild-29", a: 384 / 360, tag: "tag.lab" }],
        ],
        cap: "cap.twWild",
      },
    ],
  },
  "tw-sample": { paper: "tw", kind: "kind.data", forms: [{ sample: "lawn", cap: "cap.twSample" }] },
  "tw-robot": {
    paper: "tw",
    kind: "kind.real",
    forms: [
      {
        rows: [
          [{ f: "tw-tube", a: SQ, tag: "tag.tube" }, { f: "tw-insert", a: SQ, tag: "tag.pencil" }],
          [{ f: "tw-transfer", a: SQ, tag: "tag.pipette" }, { f: "tw-erase", a: SQ, tag: "tag.eraser" }],
        ],
        cap: "cap.twRobot",
      },
    ],
  },
  "tw-compare": {
    paper: "tw",
    kind: "kind.real",
    forms: [
      { tab: "tab.tube", rows: [[{ f: "tw-tube-touch", a: SQ, tag: "tag.touch", tone: "good" }, { f: "tw-tube-vision", a: SQ, tag: "tag.vision", tone: "bad" }]], cap: "cap.twTube" },
      { tab: "tab.erase", rows: [[{ f: "tw-erase-touch", a: SQ, tag: "tag.touch", tone: "good" }, { f: "tw-erase-vision", a: SQ, tag: "tag.vision", tone: "bad" }]], cap: "cap.twErase" },
    ],
  },
  "vt-sample": {
    paper: "vt",
    kind: "kind.data",
    forms: [
      { tab: "tab.aloha", sample: "aloha", cap: "cap.vtAloha" },
      { tab: "tab.rummy", sample: "rummy", cap: "cap.vtRummy" },
    ],
  },
  "vt-sim": {
    paper: "vt",
    kind: "kind.sim",
    forms: [
      {
        rows: [[{ f: "vt-teaser", a: 1280 / 438 }], [{ f: "vt-training", a: HD }, { f: "vt-sim", a: 1050 / 720, tag: "tag.copies" }]],
        cap: "cap.vtSim",
      },
    ],
  },
  "vt-real": {
    paper: "vt",
    kind: "kind.real",
    forms: [
      { tab: "tab.bayonet", rows: [[{ f: "vt-bayonet-touch", a: HD, tag: "tag.touch", tone: "good" }], [{ f: "vt-bayonet-notouch", a: HD, tag: "tag.notouch", tone: "bad" }]], cap: "cap.vtBayonet" },
      { tab: "tab.nut", rows: [[{ f: "vt-nut-touch", a: HD, tag: "tag.touch", tone: "good" }], [{ f: "vt-nut-notouch", a: HD, tag: "tag.notouch", tone: "bad" }]], cap: "cap.vtNut" },
      { tab: "tab.more", rows: [[{ f: "vt-nut", a: HD, tag: "tag.tabletop" }], [{ f: "vt-peg-humanoid", a: HD, tag: "tag.humanoid" }]], cap: "cap.vtMore" },
    ],
  },
};
const FIRST = "tw-teaser";

const PAPERS: Record<Paper, { name: string; url: string }> = {
  tw: { name: "paper.tw", url: "https://binghao-huang.github.io/touch_in_the_wild/" },
  vt: { name: "paper.vt", url: "https://binghao-huang.github.io/vt_refine/" },
};

const S = strings(
  {
    "paper.tw": "Touch in the Wild · NeurIPS 2025",
    "paper.vt": "VT-Refine · CoRL 2025",
    "kind.real": "real footage",
    "kind.sim": "real + simulation",
    "kind.data": "recorded data",
    page: "Project page",
    play: "Play",
    pause: "Pause",
    playAria: "Play the videos",
    pauseAria: "Pause the videos",
    tabsAria: "Which task",
    "tag.store": "A shop",
    "tag.outdoors": "Outdoors",
    "tag.lawn": "On the grass",
    "tag.cafe": "A café",
    "tag.street": "A street",
    "tag.lab": "A lab bench",
    "tag.tube": "Test tube",
    "tag.pencil": "Pencil",
    "tag.pipette": "Pipette",
    "tag.eraser": "Eraser",
    "tag.touch": "With touch",
    "tag.vision": "Vision only",
    "tag.notouch": "Without touch",
    "tag.copies": "Many copies in simulation",
    "tag.tabletop": "Nut and bolt · two arms on a table",
    "tag.humanoid": "Peg in hole · semi-humanoid",
    "tab.tube": "Test tube",
    "tab.erase": "Whiteboard",
    "tab.bayonet": "Bayonet joint",
    "tab.nut": "Nut and bolt",
    "tab.more": "More robots",
    "tab.aloha": "Two arms · leader arms",
    "tab.rummy": "Semi-humanoid · VR headset",
    "sample.loading": "Loading the recorded data…",
    "sample.failed": "The data could not load: {msg}",
    "sample.drag": "drag to turn",
    "sample.totals2": "Touch on each pad, over the whole demonstration",
    "sample.totals4": "Touch on each pad, over the whole demonstration",
    "sample.joints": "16 joint positions, both arms",
    "sample.left": "Left pad",
    "sample.right": "Right pad",
    "sample.pad": "Pad {n}",
    "sample.gripper": "Gripper {n}",
    "sample.frame": "frame {k} / {n}",
    "sample.scrubAria": "Which frame",
    "sample.picAria.lawn": "The gripper camera's image in this frame: a blue ball between the two fingers on a lawn, then thrown.",
    "sample.picAria.aloha": "This frame in 3D: the camera's points in grey and the four pads' touch points, coloured where they are pressed.",
    "sample.picAria.rummy": "This frame in 3D: the camera's points in grey and the four pads' touch points, coloured where they are pressed.",
    "sample.holds.lawn": "Each frame holds one camera image (224 × 224) and two touch maps (12 × 32), one set for each of the video's 59.94 frames a second (the pads were read about 23 times a second and matched to the video afterwards). Played at half speed. Data: Touch in the Wild dataset, lawn, episode 3.",
    "sample.holds.aloha": "Each frame holds 512 camera points (x, y, z), 1,536 touch points (x, y, z and a reading), 16 joint positions and the person's 16 commands. Grey: the camera's points; coloured: touch points that are pressed. Data: VT-Refine pre-training data, nut and bolt, demonstration 1 (CC BY-NC 4.0).",
    "sample.holds.rummy": "Each frame holds 512 camera points (x, y, z), 512 touch points (each pad stored as 8 × 16 points, 3 mm apart; x, y, z and a reading), 16 joint positions and the person's 16 commands. Data: VT-Refine pre-training data, peg in hole, demonstration 9 (CC BY-NC 4.0).",
    "cap.twTeaser": "Collect with the handheld gripper anywhere, learn from it, and the robot then does the task on its own.",
    "cap.twWild": "Six of more than 2,700 demonstrations: what the gripper's camera saw, and under it what the left and right pads felt.",
    "cap.twRobot": "The learned policy on a robot arm, nobody driving: rack a test tube, square a pencil to the sharpener, squeeze a pipette, erase a whiteboard.",
    "cap.twSample": "One real demonstration from the dataset, frame by frame: a ball held, then thrown. Both pads light up while it is held and go dark the moment it leaves the fingers.",
    "cap.vtAloha": "A person moves a second pair of arms and the robot copies them. In this demonstration one gripper closes on the first part, then the other on the second, and both let go at the end.",
    "cap.vtRummy": "A person wearing a VR headset moves two controllers, and the robot's grippers follow them. The same data: the camera's points, the four pads and the joints.",
    "cap.twTube": "With touch, the robot feels whether the tube is tilted or upright, turns it and racks it. Vision only, it keeps turning it. In the project's tests: 17 of 20 tries with touch, 5 of 20 with vision only.",
    "cap.twErase": "With touch, it presses just hard enough to erase cleanly. Vision only, it leaves ink behind.",
    "cap.vtSim": "Top: the same policy on the real robot (left) and in simulation (right). Below: stage 1 trains the policy on real demonstrations, stage 2 goes on practising in simulation, many copies at once.",
    "cap.vtBayonet": "Fine-tuned with touch, it feels how the part sits in its grip and adjusts it before inserting. Without touch, the adjustment fails.",
    "cap.vtNut": "With touch it inserts straight. Without touch it pushes in the wrong direction.",
    "cap.vtMore": "The same method on two robots: two arms on a table, and a semi-humanoid.",
  },
  {
    "kind.real": "真机视频",
    "kind.sim": "真机 + 仿真",
    "kind.data": "真实采集的数据",
    page: "项目主页",
    play: "播放",
    pause: "暂停",
    playAria: "播放视频",
    pauseAria: "暂停视频",
    tabsAria: "选一个任务",
    "tag.store": "商店里",
    "tag.outdoors": "户外",
    "tag.lawn": "草地上",
    "tag.cafe": "咖啡馆",
    "tag.street": "街边",
    "tag.lab": "实验台",
    "tag.tube": "试管",
    "tag.pencil": "铅笔",
    "tag.pipette": "滴管",
    "tag.eraser": "板擦",
    "tag.touch": "有触觉",
    "tag.vision": "只用视觉",
    "tag.notouch": "没有触觉",
    "tag.copies": "仿真里的许多副本",
    "tag.tabletop": "螺母与螺栓 · 桌面双臂",
    "tag.humanoid": "插销入孔 · 半人形机器人",
    "tab.tube": "试管",
    "tab.erase": "白板",
    "tab.bayonet": "卡口连接",
    "tab.nut": "螺母与螺栓",
    "tab.more": "更多机器人",
    "tab.aloha": "桌面双臂 · 主从臂",
    "tab.rummy": "半人形 · VR 头显",
    "sample.loading": "正在加载采集的数据…",
    "sample.failed": "数据加载失败：{msg}",
    "sample.drag": "拖动可旋转",
    "sample.totals2": "整段演示里每块传感垫的触觉",
    "sample.totals4": "整段演示里每块传感垫的触觉",
    "sample.joints": "16 个关节位置，两条手臂",
    "sample.left": "左侧传感垫",
    "sample.right": "右侧传感垫",
    "sample.pad": "传感垫 {n}",
    "sample.gripper": "夹爪 {n}",
    "sample.frame": "第 {k} / {n} 帧",
    "sample.scrubAria": "选择帧",
    "sample.picAria.lawn": "这一帧夹爪相机的画面：草地上，一个蓝色的球夹在两根手指之间，然后被扔出去。",
    "sample.picAria.aloha": "这一帧的 3D 视图：灰色是相机的点，四块传感垫的触觉点在被按压的地方带上颜色。",
    "sample.picAria.rummy": "这一帧的 3D 视图：灰色是相机的点，四块传感垫的触觉点在被按压的地方带上颜色。",
    "sample.holds.lawn": "每一帧包含一张相机画面（224 × 224）和两张触觉图（12 × 32），视频每秒 59.94 帧，每帧配一组（传感垫每秒约读 23 次，事后配到视频帧上）。这里以半速播放。数据：Touch in the Wild 数据集，草地，第 3 段。",
    "sample.holds.aloha": "每一帧包含 512 个相机点（x、y、z）、1,536 个触觉点（x、y、z 和读数）、16 个关节位置，以及操作者的 16 个指令。灰色是相机的点；带颜色的是被按压的触觉点。数据：VT-Refine 预训练数据，螺母与螺栓，第 1 条演示（CC BY-NC 4.0）。",
    "sample.holds.rummy": "每一帧包含 512 个相机点（x、y、z）、512 个触觉点（每块传感垫存为 8 × 16 个点，间距 3 mm；x、y、z 和读数）、16 个关节位置，以及操作者的 16 个指令。数据：VT-Refine 预训练数据，插销入孔，第 9 条演示（CC BY-NC 4.0）。",
    "cap.twTeaser": "拿着手持夹爪到处采集，模型从中学习，然后机器人自己完成任务。",
    "cap.twWild": "2,700 多条演示中的六条：夹爪相机看到的画面，下面是左右两块传感垫感觉到的。",
    "cap.twRobot": "学到的策略装在机械臂上，没有人操控：把试管插上架子，把铅笔摆正插进削笔器，挤滴管，擦白板。",
    "cap.twSample": "数据集里的一条真实演示，一帧一帧地看：先握住一个球，再把它扔出去。握住时两块传感垫都亮着，球离开手指的那一刻就暗了下去。",
    "cap.vtAloha": "人移动另一对机械臂，机器人跟着做同样的动作。在这条演示里，一个夹爪先夹住第一个零件，另一个再夹住第二个，最后两个一起松开。",
    "cap.vtRummy": "人戴着 VR 头显，移动两个手柄，机器人的夹爪跟着它们动。数据还是一样：相机的点、四块传感垫和各个关节。",
    "cap.twTube": "有触觉时，机器人能感觉到试管是歪的还是正的，把它转正再插上架子。只用视觉时，它一直在转。项目的测试里：有触觉 20 次成功 17 次，只用视觉 20 次成功 5 次。",
    "cap.twErase": "有触觉时，它压得刚刚好，擦得干干净净。只用视觉时，会留下墨迹。",
    "cap.vtSim": "上面：同一个策略在真机上（左）和在仿真里（右）。下面：第一阶段用真实演示训练策略，第二阶段在仿真里继续练，许多副本同时练习。",
    "cap.vtBayonet": "用触觉微调后，它能感觉到零件在手里的位置，先调整再插入。没有触觉时，调整失败。",
    "cap.vtNut": "有触觉时，它插得笔直。没有触觉时，它朝错误的方向推。",
    "cap.vtMore": "同样的方法用在两台机器人上：桌面上的双臂，以及一台半人形机器人。",
  },
);

const PLAY = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7.5-4.5z"/></svg>`;
const PAUSE = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 3.5h2.5v9H4.5zM9 3.5h2.5v9H9z"/></svg>`;

export function mount(el: HTMLElement, ctx: WidgetCtx): WidgetInstance {
  const root = document.createElement("div");
  root.className = "w-rl";
  root.innerHTML = `
    <div class="rl-head">
      <p class="rl-paper mono"></p>
      <span class="badge badge-real rl-kind"></span>
      <a class="rl-page mono" target="_blank" rel="noopener"><span data-t="page"></span> ↗</a>
      <button type="button" class="rl-play mono"></button>
    </div>
    <div class="rl-tabs" role="tablist" hidden></div>
    <div class="rl-rows"></div>
    <p class="rl-cap"></p>`;
  el.append(root);
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const rowsEl = $(".rl-rows");
  const tabsEl = $(".rl-tabs");
  const playBtn = $<HTMLButtonElement>(".rl-play");

  let sceneId = "";
  let formNow = 0;
  /** The learner's own pause (reduced motion starts paused). */
  let paused = ctx.reducedMotion();
  let onScreen = true;
  const videos = () => [...rowsEl.querySelectorAll("video")];
  /** The recorded demonstration on show (a sample scene), or null. */
  let sample: SampleView | null = null;

  const say = (k: string, vars?: Record<string, string | number>) => {
    const t = (S() as Record<string, string>)[k] ?? k;
    return vars ? t.replace(/\{(\w+)\}/g, (m, n: string) => (n in vars ? String(vars[n]) : m)) : t;
  };
  const paintPlay = () => {
    playBtn.innerHTML = `${paused ? PLAY : PAUSE}<span>${say(paused ? "play" : "pause")}</span>`;
    playBtn.setAttribute("aria-label", say(paused ? "playAria" : "pauseAria"));
  };
  const run = () => {
    const go = !paused && onScreen && !document.hidden;
    sample?.setPlaying(!paused);
    sample?.setVisible(onScreen && !document.hidden);
    for (const v of videos()) {
      if (go) v.play().catch(() => {});
      else v.pause();
    }
  };
  const unload = () => {
    sample?.destroy();
    sample = null;
    for (const v of videos()) {
      v.pause();
      v.removeAttribute("src");
      v.load();
    }
    rowsEl.innerHTML = "";
  };

  const showForm = (k: number) => {
    const sc = SCENES[sceneId];
    formNow = k;
    const form = sc.forms[k];
    unload();
    rowsEl.classList.toggle("is-sample", Boolean(form.sample));
    if (form.sample) {
      const box = document.createElement("div");
      box.className = "rl-sample";
      rowsEl.append(box);
      sample = mountSample(box, form.sample, say, { playing: !paused, reduced: ctx.reducedMotion() });
    }
    for (const row of form.rows ?? []) {
      const r = document.createElement("div");
      r.className = "rl-row";
      // a row's height goes as 1 / (sum of its clips' widths at height 1), so every clip fits its tile (scaled up: flex
      // weights that sum to less than 1 hand out only that share of the free height)
      r.style.flexGrow = (100 / row.reduce((s, c) => s + c.a, 0)).toFixed(3);
      for (const c of row) {
        const tile = document.createElement("div");
        tile.className = "rl-tile";
        tile.style.aspectRatio = c.a.toFixed(4);
        const v = document.createElement("video");
        v.muted = true;
        v.loop = true;
        v.playsInline = true;
        v.preload = "auto";
        v.poster = `${BASE}${c.f}.jpg`;
        v.src = `${BASE}${c.f}.mp4`;
        v.setAttribute("aria-hidden", "true");
        tile.append(v);
        if (c.tag) tile.insertAdjacentHTML("beforeend", `<span class="rl-tag${c.tone ? ` is-${c.tone}` : ""}" data-t="${c.tag}">${say(c.tag)}</span>`);
        r.append(tile);
      }
      rowsEl.append(r);
    }
    const cap = $(".rl-cap");
    cap.dataset.t = form.cap;
    cap.innerHTML = say(form.cap);
    for (const b of tabsEl.querySelectorAll<HTMLButtonElement>("button")) {
      const on = Number(b.dataset.k) === k;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
    }
    run();
  };

  const showScene = (id: string) => {
    if (!SCENES[id]) id = FIRST;
    if (id === sceneId) return;
    sceneId = id;
    const sc = SCENES[id];
    const p = PAPERS[sc.paper];
    root.dataset.paper = sc.paper;
    const paper = $(".rl-paper");
    paper.dataset.t = p.name;
    paper.textContent = say(p.name);
    const kind = $(".rl-kind");
    kind.dataset.t = sc.kind;
    kind.textContent = say(sc.kind);
    $<HTMLAnchorElement>(".rl-page").href = p.url;
    tabsEl.hidden = sc.forms.length < 2;
    tabsEl.setAttribute("aria-label", say("tabsAria"));
    tabsEl.innerHTML = sc.forms.length < 2 ? "" : sc.forms.map((f, k) => `<button type="button" role="tab" class="rl-tab mono" data-k="${k}" data-t="${f.tab}">${say(f.tab!)}</button>`).join("");
    showForm(0);
  };

  tabsEl.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-k]");
    if (b) showForm(Number(b.dataset.k));
  });
  tabsEl.addEventListener("keydown", (e) => {
    const n = SCENES[sceneId].forms.length;
    const k = e.key === "ArrowRight" ? (formNow + 1) % n : e.key === "ArrowLeft" ? (formNow + n - 1) % n : -1;
    if (k < 0) return;
    e.preventDefault();
    showForm(k);
    tabsEl.querySelector<HTMLButtonElement>(`button[data-k="${k}"]`)?.focus();
  });
  playBtn.addEventListener("click", () => {
    paused = !paused;
    paintPlay();
    run();
  });
  const io = new IntersectionObserver((es) => {
    onScreen = es.some((e) => e.isIntersecting);
    run();
  });
  io.observe(root);
  const onVis = () => run();
  document.addEventListener("visibilitychange", onVis);

  paintText(root, S());
  paintPlay();
  showScene(FIRST);
  const offLang = ctx.onLang(() => {
    paintText(root, S());
    tabsEl.setAttribute("aria-label", say("tabsAria"));
    paintPlay();
    sample?.relabel();
  });
  // (the sample's charts and 3D points read their colours from the theme)
  const offTheme = ctx.onTheme(() => requestAnimationFrame(() => sample?.repaint()));

  return {
    view(v) {
      const id = typeof v?.scene === "string" ? v.scene : FIRST;
      showScene(id);
    },
    reset() {
      sceneId = "";
      showScene(FIRST);
    },
    destroy() {
      offLang();
      offTheme();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      unload();
      root.remove();
    },
  };
}
