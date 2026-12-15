// Chinese for src/lessons/32-pad-made-of-points.ts (docs/i18n.md; words per docs/i18n-terms-zh.md). An empty slot shows the English.
import { COLS, ROWS } from "@shared/data/constants.mjs";
import type { LessonZh } from "../../i18n/localize";

const TAXELS = ROWS * COLS;

export const zh: LessonZh = {
  id: "pad-made-of-points",
  title: "由点组成的传感垫",
  kicker: "用点表示触觉",
  lede: `在仿真器眼里，FlexiTac 传感垫不是一叠薄膜做成的三明治，而是手指表面上的 ${TAXELS} 个点，编号方式和真实的一帧完全一样。`,
  features: [
    { title: `${TAXELS} 个点`, text: `${ROWS} × ${COLS}，间距 2 mm，在手指表面上` },
    { title: "帧的顺序", text: "点 k = i × 32 + j，和真实读取板发送的顺序一样" },
    { title: "跟着手指动", text: "这些点随手指一起移动" },
  ],
  overview: `
<p>仿真器负担不起去模拟传感垫的五层薄膜（含 Velostat）。它只保留最要紧的东西：传感垫<b>在哪里</b>能感觉到。它在手指的夹持面上放 ${ROWS} × ${COLS} = ${TAXELS} 个<dfn data-term="taxel-point">触觉像素点（taxel point）</dfn>，间距 2 mm，真实传感垫的每个交叉点（crossing）对应一个。</p>
<p>仿真每走一步，仿真器都会拿每个点和周围的物体比一比。落到物体内部的点就是被碰到了；其余的点什么也感觉不到。在卡片里，把玻璃球（或圆管）移到传感垫上方，按住按键把它压进去。</p>
<p>每个点都有一个编号 k = i × 32 + j，其中 i 是感应线（sense line）的序号 0–11，j 是驱动线（drive line）的序号 0–31。这个顺序和读取板在一帧（frame）里发送 ${TAXELS} 个读数的顺序完全一样。所以仿真的一帧和真实的一帧能一格一格地对上，同一个程序两者都能读。</p>
<p>这些点固定在手指表面上，所以手指移动时，点也跟着走，编号不变。</p>
<p class="aside">这是本课程自己的简化模型，在你的浏览器里运行（<span class="badge badge-illustrative">示意</span>）。VT-Refine 等科研仿真器也用同样的方式放点：在传感垫表面放一个 12 × 32、间距 2 mm 的点阵。</p>`,
  specs: [
    // 384 taxels (fact sensor.taxels)
    { label: "每块传感垫的点数", note: "真实传感垫的每个交叉点对应一个" },
    // 2 mm (fact fpc_top.electrodes.pitch)
    { label: "间距", note: "真实传感垫的线间距" },
    { label: "编号", note: "i = 感应线 0–11，j = 驱动线 0–31：即帧的顺序" },
    { label: "科研仿真器中", value: "12 × 32 点阵，间距 2 mm，用射线投射（ray-cast）到传感垫上" },
    // 1.3 mm
    { label: "卡片里的按压深度" },
  ],
  steps: [
    {
      title: `${TAXELS} 个点`,
      try: `<span class="only-mouse">把球移到传感垫上，按住鼠标左键。</span><span class="only-touch">在传感垫上按住，再拖动球。</span>`,
      note: `对仿真器来说，传感垫就是手指表面上的 ${ROWS} × ${COLS} = ${TAXELS} 个点，间距 2 mm。落进球里的点算被碰到，其余的什么也感觉不到。一个点只能感觉到正好碰到它的东西；真实的交叉点还会感觉到周围一点点。`,
      keep: `仿真器检查的是 ${TAXELS} 个点，而不是五层薄膜。`,
    },
    {
      title: "按帧的顺序",
      try: `在计数走到某个点之前，先猜它的编号，再看计数走一遍。`,
      note: `每个点都有一个编号：k = i × ${COLS} + j，i 是它的感应线，j 是它的驱动线，都从 0 数起。这正是真实读取板发送一帧时的顺序。`,
      keep: `编号一样，所以同一个程序既能读仿真帧，也能读真实帧。`,
    },
    {
      title: "跟着手指动",
      try: `在弯曲的手指上按一按管子，看触觉图的顺序有没有变。`,
      note: `这些点固定在手指表面，所以跟着手指一起动，编号不变。这里的弯曲只是示意：在研究用的仿真器里，传感垫是刚性的，柔软是靠让接触稍微“让一让”来近似的。`,
      keep: `点跟着手指走，帧的顺序永远不变。`,
    },
  ],
  goal: `仿真器怎样表示一块 FlexiTac 传感垫：手指上的 ${TAXELS} 个点，编号和真实的一帧一样。`,
  check: [
    { whyNot: `五层薄膜是真实传感垫的构造。第 1 步演示的是仿真器实际检查的东西。` },
    { whyNot: `把数代进 k = i × 32 + j：先用感应线的编号乘 32，再加上驱动线的编号。` },
    { whyNot: `这些点固定在手指表面上。表面一动，点去哪里？它们的顺序变不变？` },
  ],
  quiz: [
    {
      q: "本课的仿真器把 FlexiTac 传感垫看成什么？",
      choices: ["五层薄膜", `手指表面上的 ${TAXELS} 个点`, "一根大弹簧", "一张相机图像"],
      why: `真实传感垫的每个交叉点对应一个点：${ROWS} × ${COLS} = ${TAXELS} 个，间距 2 mm。`,
    },
    {
      q: "点 k = i × 32 + j。感应线 i = 2、驱动线 j = 5 的点，编号是多少？",
      why: `k = 2 × 32 + 5 = 69：和真实读取板在帧里放这个读数的位置相同。`,
    },
    {
      q: "机器人干活时，手指会移动、转动。这些点会怎样？",
      choices: ["留在原来的位置", "随手指表面移动，编号不变", "得到新的编号", "一半的点关掉"],
      why: `这些点固定在手指表面上：它们跟着表面走，帧的顺序保持不变。`,
    },
  ],
};
