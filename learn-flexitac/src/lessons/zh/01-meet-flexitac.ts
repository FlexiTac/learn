// Chinese for src/lessons/01-meet-flexitac.ts (docs/i18n.md; words per docs/i18n-terms-zh.md). An empty slot shows the English.
import { COLS, FRAME_HZ, ROWS } from "@shared/data/constants.mjs";
import type { LessonZh } from "../../i18n/localize";

const TAXELS = ROWS * COLS;

export const zh: LessonZh = {
  id: "meet-flexitac",
  title: "认识 FlexiTac",
  kicker: "从这里开始",
  lede: `一只能感觉到手中物体的机器人手。FlexiTac 就是贴在它手指上的那层又薄又能弯的触觉传感器：它能感觉到<b>哪里</b>被按压，以及大致<b>按得多重</b>。`,
  features: [
    { title: `${ROWS} × ${COLS} 网格`, text: `${TAXELS} 个触摸点，分布在 24 × 64 mm 的区域里` },
    { title: "薄薄的三明治", text: "五层薄片，总厚度不到 1 mm" },
    { title: `每秒 ${FRAME_HZ} 幅图像`, text: "每一幅都是一张完整的压力分布图" },
  ],
  overview: `
<p>在第 1 步里，一个机器人夹爪拿起一颗草莓。它有两根软指，每根软指接触草莓的那一面都贴着一块 FlexiTac 传感垫。机器人旁边显示的，是夹住草莓时每块传感垫感觉到的内容。这幅触觉图像告诉机器人：草莓夹在手指间的什么位置，握得有多紧。这样它就能握稳草莓，又不会把它捏碎。</p>
<p>FlexiTac 是一层又薄又能弯的<b>机器人手的皮肤</b>。把它包在指尖上，机器人就能感觉到哪里被碰到，以及大致按得多重。</p>
<p>两张塑料薄片上各印着一排平行的铜线，两排线彼此交叉，中间夹着一层黑色的压敏薄膜（<dfn data-term="velostat">Velostat</dfn>）。两条线交叉的每一处，就是一个小小的触摸点，叫作<dfn data-term="taxel">触觉像素（taxel）</dfn>，意思是“触觉的像素”（tactile pixel）。按压某个点，那里的薄膜就更容易导电。一块小电路板会一个接一个、飞快地检查每个点。</p>
<p>大约每秒 ${FRAME_HZ} 次，机器人得到一幅完整的触觉图像：${TAXELS} 个数字，每个点一个。它就像相机照片里的像素，只不过记录的是压力。根据这幅图像，机器人能判断物体在手指间的位置，以及自己握得有多紧。</p>
<p class="aside">先看机器人。然后亲手按一按传感器，看触觉图亮起来；再把它拆开，看看它为什么能工作。机器人场景是<span class="badge badge-illustrative">示意</span>：根据机器人的 CAD 文件绘制，读数是仿真出来的。后面的课会逐一详细讲解每个部件。本课程讲的是 FlexiTac-V2，也就是 <a href="https://flexitac.github.io/" target="_blank" rel="noopener">FlexiTac 论文</a>里的那一款；真要动手做的时候，请看官方手册 <a href="https://flexitac.github.io/doc/" target="_blank" rel="noopener">Build with FlexiTac</a>。</p>`,
  specs: [
    { label: "触觉像素" },
    { label: "感应线", note: "在顶层 FPC 上，通过多路选择器读取" },
    { label: "驱动线", note: "在底层 FPC 上，由四个移位寄存器驱动" },
    { label: "感应区域" },
    { label: "线间距（pitch）", note: "中心到中心，两张 FPC 相同" },
    { label: "传感垫厚度" },
    { label: "帧率", note: "每秒完整图像的幅数" },
    { label: "帧大小", note: `AA 55 帧头 + ${TAXELS} 个读数` },
    { label: "串口速率" },
    { label: "Velostat 薄膜" },
    { label: "制作时间", note: "每块传感垫的手工时间，零件已裁好" },
    { label: "每个传感器的成本", note: "传感垫、读取板和它的 Nano；排线另算" },
  ],
  steps: [
    {
      title: "装在机器人上",
      try: `先猜两张图上哪里会亮，再看手指合拢夹住草莓。`,
      note: `FlexiTac 是贴在这只夹爪两根手指上的一层薄皮肤。右边的图是每块传感垫会发出的画面（这里是模拟的，真实录像在 1.6 课）：一幅 ${ROWS} × ${COLS} 的触觉图像，每秒 ${FRAME_HZ} 次，一根手指一张。`,
      keep: `触觉传感器给机器人的，是一幅“手指哪里被压着”的图。`,
    },
    {
      title: "感受一下",
      try: `先点“演示一下”，再自己按传感垫：先按一处，再同时按两处。`,
      note: `每按一下，手指下面的触摸点就在图上亮起来。这张图就是机器人“感觉”到的东西：${TAXELS} 个数，一个点一个，每秒刷新 ${FRAME_HZ} 次。`,
      keep: `触觉是以图像的形式送来的：${TAXELS} 个数，每秒 ${FRAME_HZ} 次。`,
    },
    {
      title: "拆开看看",
      try: `<span class="only-mouse">点击</span><span class="only-touch">轻点</span>传感器把它拆开，再选任意一层，看它是做什么的。`,
      note: `里面是五层薄片。两张塑料薄片各印着一排平行的铜线，互相交叉，中间夹着一张黑色薄膜，哪里被挤压，哪里就更容易导电。每个交叉点是一个触摸点，也叫<dfn data-term="taxel">触觉像素（taxel）</dfn>：${ROWS} 条 × ${COLS} 条 = ${TAXELS} 个。`,
      keep: `黑膜只是一整张没有图案的薄片，网格来自铜线的交叉。`,
    },
  ],
  goal: `FlexiTac 是什么，它给机器人什么：一幅触觉图像，${TAXELS} 个点，每秒 ${FRAME_HZ} 次。`,
  check: [
    { whyNot: `触觉像素就是传感器的“像素”。回到第 3 步，看两组铜线在哪里相遇。` },
    { whyNot: `一张薄片上的每条线，都和另一张上的每条线交叉一次。要数交叉点，不是数线。` },
  ],
  quiz: [
    {
      q: "什么是触觉像素（taxel）？",
      choices: ["三明治结构中的一层", "一条上层铜线与一条下层铜线交叉的那一个点", "顶层薄片上的一条铜线", "两张薄片中间的那层黑膜"],
      why: "触觉像素（tactile pixel）就是一个交叉点：下面一条驱动线（drive line），上面一条感应线（sense line），中间夹着一小块 Velostat。",
    },
    {
      q: `一块 ${ROWS} × ${COLS} 的传感垫有多少个触觉像素？`,
      why: `${ROWS} 条感应线中的每一条，都与 ${COLS} 条驱动线中的每一条交叉一次：${ROWS} × ${COLS} = ${TAXELS}。`,
    },
  ],
};
