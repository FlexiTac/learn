// Chinese for src/lessons/36-sim-playground.ts (docs/i18n.md; words per docs/i18n-terms-zh.md). An empty slot shows the English.
import { NOISE_SCALE, THRESHOLD } from "@shared/data/constants.mjs";
import { DEFAULTS } from "@shared/models/touchsim.mjs";
import type { LessonZh } from "../../i18n/localize";

export const zh: LessonZh = {
  id: "sim-playground",
  title: "实验场",
  kicker: "从接触到信号",
  lede: `整个模型都在这里。选一个物体，转动旋钮，加点噪声，再把仿真的一帧和类真实的一帧比一比。`,
  features: [
    { title: "四个物体", text: "一个球、一根圆管、一根横条的棱和一颗草莓" },
    { title: "所有旋钮", text: "按压、kₙ、k_d、噪声和阈值" },
    { title: "仿真 vs 类真实", text: "同一次按压，两种读法" },
  ],
  overview: `
<p>一个物体一次又一次地压进手指上的传感垫。在图上拖动（或点击触觉图上的一个方格）来改变按压的位置，用按钮换一个物体。</p>
<p>两张图用两种方式读同一次按压。“仿真”图是模型算出的力，用真实查看器的同一条规则缩放（第 1.4 课）。“类真实”图先把同样的力变成字节（byte），就像真实读取板发送的那样：每个点有自己的静息水平和一点噪声，查看器再减去从最初几帧测得的<dfn data-term="baseline">基线（baseline）</dfn>。然后用同一条规则缩放。</p>
<p>可以试试这几件事：</p>
<ul>
<li>把 k<sub>n</sub> 调硬：同样的按压，往回推的力更大。总力升高，但颜色不会变亮，因为查看器把每一帧都按最强的点缩放。</li>
<li>调高 k<sub>d</sub>，缩短按压时间：物体运动时，阻尼器会多加一些力。</li>
<li>加噪声：类真实图会出现斑点，但阈值（threshold，${THRESHOLD} 计数）会挡住其中大部分。</li>
<li>非常轻地按：一帧的最大值低于阈值时，规则会除以固定的 ${NOISE_SCALE}，而不是这个最大值。所以轻轻一碰仍然是暗的，不会一下跳到最亮。</li>
</ul>
<p class="aside">这里的每个数都是本课程自己选的（<span class="badge badge-illustrative">示意</span>），只有查看器的阈值、噪声缩放值和基线帧数取自 FlexiTac 硬件仓库的查看器（PyFlexiTac 用的阈值是 25，缩放值是 30）。想深入了解的话，科研代码是开源的：VT-Refine 和 FlexiTac Isaac Sim 仿真。官方手册的 <a href="https://flexitac.github.io/doc/simulation/" target="_blank" rel="noopener">Tactile simulation</a> 一页讲了怎样运行它。</p>`,
  specs: [
    { label: "弹簧、阻尼器（初始值）", value: `k<sub>n</sub>&nbsp;=&nbsp;${DEFAULTS.kn}&nbsp;N/mm，k<sub>d</sub>&nbsp;=&nbsp;${DEFAULTS.kd}&nbsp;N·s/mm` },
    { label: "力到计数", value: "每牛顿 125 计数" },
    { label: "引擎频率", value: "每秒 100 步，和真实帧率一样" },
    // 15 counts (fact host.threshold)
    { label: "阈值" },
    // 60 counts (fact host.noiseScale)
    { label: "安静帧缩放值" },
    // 30 frames (fact host.initFrames)
    { label: "基线帧数" },
  ],
  steps: [
    {
      title: "选一个物体",
      try: `换一个物体，或者在图上拖动，改变它压在哪里。`,
      note: `一个物体一遍一遍地压在传感垫上，两张图显示的是同一次按压。亮起区域的形状能分出不同的物体：球留下一个圆斑，棱留下一条线。触觉策略学着读的，正是这个形状。`,
      keep: `告诉你碰到了什么的，是亮斑的形状，不是它的亮度。`,
    },
    {
      title: "仿真 vs 类真实",
      try: `把噪声调大，直到右边的图上冒出零星的杂点。`,
      note: `左边是仿真出来的一帧。右边是同样的力按真实读取板的方式送出来的样子：每个点静止时有一个小读数，读数会抖动（噪声），查看器再减去它启动时记下的静止读数（1.4 课的基线）。两张图来自同一个模型。`,
      keep: `真实的一帧，是仿真的一帧加上静止读数、噪声和查看器的那几步。`,
    },
    {
      title: "转动旋钮",
      try: `先猜：把 k<sub>n</sub> 加倍，图会变亮吗？再动手试，同时看总力。`,
      note: `不会：弹簧变硬一倍，力也大一倍，但查看器把每一帧都按最强的点缩放，所以颜色不变。变的是总力和亮起的点数。把阈值调高，噪声被藏起来了，最轻的触碰也一起被藏了。`,
      keep: `按自己的最大值缩放以后，图显示的是形状，强弱要看总量。`,
    },
  ],
  goal: `把整条仿真触觉流程跑一遍，看真实读取板和查看器给一帧仿真数据添了什么。`,
  check: [
    { whyNot: `第 2 步列出了真实读取板和查看器给同样的力添上的东西。哪个选项说的是它们？` },
    { whyNot: `如果除以一个很小的最大值，噪声就会被放大到满亮度。所以对很安静的一帧，这条规则用的是一个不随这一帧变化的数。` },
  ],
  quiz: [
    {
      q: "类真实图比仿真图多了什么？",
      choices: ["更多的触摸点", "静息水平、噪声和基线，就像真实读取板发出的字节", "不同的编号", "第二层点阵"],
      why: `类真实的一帧先把力变成字节：每个点有自己的静息水平和一点噪声，查看器再减去基线。`,
    },
    {
      q: "一次很轻的按压：这一帧的最大值低于阈值。规则会除以什么？",
      choices: ["这一帧的最大值", `固定的 ${NOISE_SCALE}`, "阈值", "点的个数"],
      why: `把一个几乎空的帧除以它自己的最大值，会把微小的噪声放大到最亮；除以固定的 ${NOISE_SCALE} 能让它保持暗淡。`,
    },
  ],
};
