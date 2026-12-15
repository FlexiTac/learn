// Chinese for src/lessons/02-the-sandwich.ts (docs/i18n.md; words per docs/i18n-terms-zh.md). An empty slot shows the English.
// The numbers come from the same shared data and models as the English lesson.
import { COLS, R1, ROWS } from "@shared/data/constants.mjs";
import stack from "@shared/data/stack.json";
import { getFact, num } from "../../content/facts";
import type { LessonZh } from "../../i18n/localize";
import { fmtR } from "../../ui/ohms";

const FPC = num("fpc_top.thickness");
const VELO = num("velostat.thickness");
const LIMIT = stack.totalThickness.value;
const CORE = 2 * FPC + VELO;
const BUILD = stack.fpcBuild;
const AREA = getFact("pad.activeArea").value as number[];
const TAXELS = num("sensor.taxels");
const HZ = num("system.frameRate");
const mm = (v: number) => `${+v.toFixed(2)} mm`;

export const zh: LessonZh = {
  id: "the-sandwich",
  title: "三明治结构",
  kicker: "传感垫",
  lede: `挤压 Velostat，它的电阻就会下降。然后从一个触摸点讲到整块传感垫：一条上层线压在一条下层线上，中间夹着 Velostat；接着是四个这样的点，最后是全部 ${TAXELS} 个，每次读取一个交叉点。五层薄片，总厚度不到 ${LIMIT}&nbsp;mm。`,
  features: [
    { title: "一个触摸点", text: "一条上层线、Velostat、一条下层线：一按，读数就升高" },
    { title: "每次一个交叉点", text: `读一条上层线，给一条下层线通电：每幅图像 ${TAXELS} 个读数` },
    { title: `不到 ${LIMIT} mm`, text: `两张 ${FPC} mm 的 FPC、${VELO} mm 的 Velostat，再加上覆膜` },
  ],
  overview: `
<p>三明治好吃，是因为每一层都有自己的任务：面包负责托住，黄油负责粘合，馅料负责味道。FlexiTac 也一样：五张薄片平平地叠在一起，每一张都有它的用处。从上往下依次是：</p>
<ul>
  <li>一张<b>覆膜（laminating sheet）</b>。</li>
  <li><b>顶层 FPC（Top FPC）</b>，上面有 ${ROWS} 条感应线（sense line）。</li>
  <li>中间的 <b>Velostat</b>。</li>
  <li><b>底层 FPC（Bottom FPC）</b>，上面有 ${COLS} 条驱动线（drive line）。</li>
  <li>又一张<b>覆膜</b>。</li>
</ul>
<p>中间三层负责感知。<dfn data-term="fpc">FPC</dfn>（柔性电路板）是印在一层又薄又能弯的塑料膜上的电路板，而不是印在硬的玻璃纤维板上。FlexiTac 的两张 FPC 每张厚 <b>${FPC} mm</b>，大约相当于两张纸。夹在它们之间的 <dfn data-term="velostat">Velostat</dfn> 厚 <b>${VELO} mm</b>。电流只有<b>穿过</b> Velostat 才能到达感应线，所以由 Velostat 决定有多少电流能通过：挤压它，通过的电流就更多。（论文只数这三层，把传感垫叫作 three-layer stack；加上外面两张覆膜，就是五层。）</p>
<p>顶层 FPC 的一条铜线和底层 FPC 的一条铜线交叉，中间隔着 Velostat，这就是一个<dfn title="上层一条线与下层一条线的一个交叉点：传感器的“像素”">触摸点</dfn>，也就是一个交叉点（crossing）。按压它，那里的 Velostat 导电更好，于是通过的电流更多，读取板（reading board）测到的电压就升高。</p>
<p>${ROWS} 条<dfn data-term="sense-line">感应线</dfn>沿一个方向排列，${COLS} 条<dfn data-term="drive-line">驱动线</dfn>沿另一个方向排列，所以每条感应线都和每条驱动线交叉一次：${ROWS} × ${COLS} = ${TAXELS} 个触摸点。读取板从不同时读取所有的点。它每次只读一条感应线、只给一条驱动线通电（这条线接 5 V，其余的接 0 V），所以到达感应线的电流几乎全部来自这两条线交叉的那一个点，每个读数说的就是那个点。它逐条给驱动线通电，然后换到下一条感应线。${TAXELS} 个读数组成一幅图像，每秒 ${HZ} 幅。</p>
<p>每张 FPC <b>只有一面</b>有铜：制造文件里另一面什么都没有。要让交叉点工作，两边的铜条都必须接触 Velostat。所以底层 FPC 铜面朝上平放，顶层 FPC 则必须翻过来，<b>铜面朝下</b>。官方手册的 <a href="https://flexitac.github.io/doc/get-started/fabricate/" target="_blank" rel="noopener">Fabricate a sensor</a> 一页也是这样写的：两张 FPC 的铜面都朝向 Velostat。</p>
<p>外面两层把它固定在一起。<dfn data-term="laminating-sheet">覆膜</dfn>是一面带胶的薄塑料膜。在制作指南里，每张 FPC 先贴到各自的一张覆膜上，并按四角对齐。覆膜让 FPC 保持平整、位置不动；两张覆膜合起来又把整叠薄片包在里面，让全部 ${ROWS * COLS} 个交叉点上的铜都紧贴着 Velostat。Velostat 本身只是放在两张准备好的覆膜之间（指南第 2 步），靠整叠薄片夹住。</p>
<p>最后，用<dfn data-term="polyimide">聚酰亚胺胶带（polyimide tape）</dfn>把边缘封好。（图中和截面图里都没有画胶带，这样五个主要的层更容易看清。）聚酰亚胺就是做 FPC 用的那种结实的琥珀色塑料，所以这种胶带和传感器本身一样，又薄又结实，还能弯。指南给的理由很简单：它让传感垫“更结实，在真实实验中用得更久”。</p>
<p>论文说整块传感垫的厚度<b>不到 ${LIMIT} mm</b>。两张 FPC 加上 Velostat 是 ${FPC} + ${VELO} + ${FPC} = <b>${mm(CORE)}</b>。资料没有给出覆膜和胶带的厚度。但有一点可以确定：两张覆膜加上封边胶带，合起来一定比 ${LIMIT} − ${mm(CORE)} = <b>${mm(LIMIT - CORE)}</b> 薄。</p>
<p class="aside">第 4 步的截面图把各层画得比实际厚得多，好让你看清。按真实比例，和传感垫 ${AREA[0]} mm 的宽度相比，整个三明治只是薄薄的一片。</p>`,
  specs: [
    { label: "层数", value: "5 层 + 封边胶带", note: "覆膜、顶层 FPC、Velostat、底层 FPC、覆膜；聚酰亚胺胶带封住边缘" },
    { label: "整块传感垫" },
    { label: "顶层 FPC", note: `${ROWS} 条感应线，铜面朝下安装` },
    { label: "底层 FPC", note: `${COLS} 条驱动线，铜面朝上` },
    { label: "Velostat", note: "Adafruit 1361，4 mil" },
    { label: "Velostat 电阻率", note: "按压会降低它的电阻" },
    { label: "覆膜", value: "资料中未给出", note: "每张 FPC 贴在一张覆膜上（指南第 1 步）" },
    { label: "聚酰亚胺胶带", value: "资料中未给出", note: "封住边缘（指南第 3 步）；图中未画出" },
    { label: "FPC 铜层", value: "只有一面", note: "文件中另一层铜是空的" },
    { label: "顶层 FPC 的朝向", value: "铜面朝下", note: "这样两面的铜都接触 Velostat" },
    { label: "FPC 叠层", value: `${BUILD.copper} 铜 · ENIG 沉金`, note: `聚酰亚胺 ${BUILD.dielectric_um} µm，覆盖膜 ${BUILD.coverlay.replace("adhesive", "胶层")}` },
  ],
  steps: [
    {
      title: "挤压 Velostat",
      try: `在 Velostat 卡片的曲线图上左右拖动，<span class="nb">按重一点</span>或<span class="nb">轻一点</span>。`,
      note: `<dfn data-term="velostat">Velostat</dfn> 是掺了碳的黑色塑料，只有 ${VELO} mm 厚。它是一种<dfn data-term="piezoresistive"><span class="nb">压阻（piezoresistive）</span></dfn>材料：一按，碳颗粒挤得更近，电流的通路变多，电阻就下降。`,
      keep: `一次按压变成电阻的变化，电路再把它变成电压。`,
    },
    {
      title: "一个触摸点",
      try: `先猜，再看：压头按下时，R1 上的电压是升高还是降低？`,
      note: `上层铜条和下层铜条交叉，中间夹着 Velostat，这就是一个<dfn title="上层一条线与下层一条线的一个交叉点：传感器的“像素”，也叫触觉像素（taxel）">触摸点（touch spot）</dfn>。下层铜条接 5 V，上层铜条接到 ${fmtR(R1)} 的电阻 R1。一按，流到 R1 的电流变多，它上面的电压就升高。`,
      keep: `读取板从不直接测力，它测的是 R1 上的电压。`,
    },
    {
      title: "四个触摸点",
      try: `看 2 × 2 小图：每读一次，就填上一个交叉点。`,
      note: `两条上层线（<dfn data-term="sense-line">感应线</dfn>）和两条下层线（<dfn data-term="drive-line">驱动线</dfn>）交出四个点。读取板给一条驱动线通电，另一条保持 0 V，同时只读一条感应线。这时电流几乎都从这两条线的交叉点过来。`,
      keep: `一个读数说的是一个交叉点，四个读数拼成一幅图像。`,
    },
    {
      title: `整块传感垫：${ROWS} × ${COLS}`,
      try: `看扫描走过整块传感垫，再看下面各层的截面。`,
      note: `真正的传感垫有 ${ROWS} 条<dfn data-term="sense-line">感应线（sense line）</dfn>和 ${COLS} 条<dfn data-term="drive-line">驱动线（drive line）</dfn>，共 ${TAXELS} 个交叉点，也叫<dfn data-term="taxel">触觉像素（taxel）</dfn>，每秒一个一个读 ${HZ} 遍。截面里是两张 ${FPC} mm 的 FPC 夹着 ${VELO} mm 的 Velostat，外面用覆膜压平。`,
      keep: `还是第 3 步的规则，重复 ${TAXELS} 次，整块不到 ${LIMIT} mm 厚。`,
    },
  ],
  goal: `五层薄片怎样感受一次按压，读取板又怎样把 ${TAXELS} 个触摸点一个一个读出来。`,
  check: [
    { whyNot: `想想那些碳颗粒：一按，它们挤得更近，电流在薄片里就有更多路可走。` },
    { whyNot: `电流从唯一接 5 V 的那条线出发，最后要到达电表所接的那条线。它能在哪里从一条线走到另一条？` },
    { whyNot: `这两层不导电，既不能感知也不能驱动。想一想，没有它们，这一叠薄片会怎样？` },
  ],
  quiz: [
    {
      q: "两个指尖同时按在传感垫的两个不同位置。图像上会看到什么？",
      choices: ["一个亮斑，在两者正中间", "两个亮斑，每个指尖下面一个", "什么都没有：读取板一次只能读一处按压", "整块传感垫都亮起来"],
      why: `读取板一次读一个交叉点，把 ${TAXELS} 个交叉点挨个读完，所以每处按压都显示在它自己的交叉点上。两处按压就是两个亮斑。`,
    },
    {
      q: "为什么顶层 FPC 要铜面朝下安装？",
      choices: ["为了不让手指碰到铜", "它只有一面有铜，而这一面必须接触 Velostat", "这样覆膜粘得更牢", "不是这样的，两张 FPC 都朝上"],
      why: "在每个交叉点，电流都必须走 铜 → Velostat → 铜。既然只有一面有铜，两张 FPC 都必须朝向 Velostat，所以顶层那张要翻过来。",
    },
    {
      q: "覆膜和聚酰亚胺胶带起什么作用？",
      choices: ["感知压力", "承载驱动线", "让各层保持平整、对齐并封好", "让传感垫变硬"],
      why: "它们不导电。它们让 FPC 保持平整、对齐，把铜压在 Velostat 上，并封住边缘，让传感垫经得起使用。",
    },
    {
      q: `整块传感垫的厚度不到 ${LIMIT} mm，两张 FPC 和 Velostat 合计 ${mm(CORE)}。两张覆膜加上封边胶带，合起来最多能有多厚？`,
      choices: [`正好 ${mm(LIMIT - CORE)}`, `小于 ${mm(LIMIT - CORE)}`, `大于 ${mm(LIMIT - CORE)}`, "什么也推不出"],
      why: `${LIMIT} − ${mm(CORE)}，留给两张覆膜和胶带的厚度小于 ${mm(LIMIT - CORE)}。这是一个上限，不是量出来的厚度。`,
    },
    {
      q: "在 2 × 2 里，D1 接 5 V，D2 保持 0 V，电表接在 S2 上。这个读数来自哪个交叉点？",
      choices: ["四个交叉点一起", "D1 和 S2 的交叉点", "D2 和 S2 的交叉点", "D1 和 S1 的交叉点"],
      why: "只有 D1 接 5 V，也只有 S2 接到电表上，所以到达电表的电流几乎全部经过 D1 与 S2 交叉处的那一小块 Velostat。四个这样的读数组成 2 × 2 网格的一幅图像。",
    },
    {
      q: "你更用力地按压 Velostat，它的电阻会怎样？",
      choices: ["升高", "降低", "不变"],
      why: "Velostat 是压阻材料：挤压它会降低它的电阻，于是通过那个交叉点的电流更多。",
    },
  ],
};
