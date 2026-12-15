// Chinese for src/lessons/12-build-your-own.ts (docs/i18n.md; words per docs/i18n-terms-zh.md). An empty slot shows the English.
// The numbers and prices come from the English lesson's own tables (BOM, LCSC) and the shared data.
// The build checklist's cards (BUILD in the English lesson) are in ./_build.ts (BUILD_ZH, read by the widget); the
// media list below takes their photo and clip words from there.
import { BAUD, COLS, FRAME_HZ, MUX_OFFSET, ROWS } from "@shared/data/constants.mjs";
import { getFact, num } from "../../content/facts";
import type { LessonZh } from "../../i18n/localize";
import { BOM, BUILD, perSensor, usd } from "../12-build-your-own";
import { BUILD_ZH } from "./_build";

const h3 = (t: string) => `<h3 class="section-title" style="margin:1.6em 0 .3em">${t}</h3>`;
const BUILD_MIN = num("build.time");
const BAUD_TXT = BAUD.toLocaleString("en-US");
const LAST_CH = MUX_OFFSET + ROWS - 1;
const inf = '<span class="badge badge-inferred" title="根据固件、查看器和共享模型推断，资料中没有写明">推断</span>';
const ext = '<span class="badge badge-external" title="来自 FlexiTac 资料之外">外部</span>';
/** A badge and the full stop after it never part at a line end. */
const nw = (t: string) => `<span style="white-space:nowrap">${t}</span>`;
const fpcThick = getFact("fpc_top.thickness").value as number;

/** The BOM's part names (the English BOM, by its id). */
const BOM_PART: Record<number, string> = {
  1: "顶层 + 底层 FPC 一对",
  2: "聚酰亚胺胶带，4 in × 108 ft",
  3: "Velostat / Linqstat 薄膜（Adafruit 1361）",
  4: "带胶覆膜",
  5: "读取板 PCB，已组装",
  6: "Arduino Nano",
  7: "扁平排线，32 针（5 根装）",
  8: "扁平排线，16 针（5 根装）",
  9: "Mini USB 线（2 根装）",
  10: "20 针 FFC 转接板（Adafruit 5203）",
  11: "40 针 FFC 转接板（Adafruit 4523）",
};
const pick = (z: string | undefined | null, en: string) => (z && z.trim() ? z : en);

export const zh: LessonZh = {
  id: "build-your-own",
  title: `自己动手做：约 ${BUILD_MIN} 分钟`,
  kicker: "动手做一个",
  lede: `订购两块柔性电路板和一块小电路板，然后亲手把传感垫做出来：贴覆膜、放 Velostat、封边、接线。零件到手后，大约只要 ${BUILD_MIN} 分钟。接着给 Nano 烧录（flash）固件；如果画面看起来不对，再动手排查。`,
  features: [
    { title: "4 个步骤", text: "贴膜、叠层、封边、接线" },
    { title: `约 ${BUILD_MIN} 分钟`, text: "零件到手之后" },
    { title: "测试、烧录、排错", text: "先点亮测试，再运行 <code>flexitac-flash</code>，然后排查常见问题" },
  ],
  // the media list is BUILD's photos and clips, in order (the English lesson's `media`)
  media: BUILD.flatMap((s) => {
    const z = BUILD_ZH[s.id];
    const title = pick(z?.title, s.title);
    return [
      ...s.photos.map((p, i) => ({ alt: pick(z?.photos?.[i], p.alt), caption: title })),
      ...(s.clip ? [{ alt: pick(z?.clip, s.clip.caption), caption: pick(z?.clip, s.clip.caption) }] : []),
    ];
  }),
  overview: `
<p>这门课讲的一切，最后都落到一块你在书桌上就能做出来的传感垫上。两张 <dfn data-term="fpc">FPC（柔性电路板）</dfn>承载铜线，由电路板工厂制造；其余的都是文具：<dfn data-term="laminating-sheet">覆膜（laminating sheet）</dfn>、一小块 Velostat，以及<dfn data-term="polyimide">聚酰亚胺胶带（polyimide tape）</dfn>，也就是电子工程师到处都在用的那种耐热的琥珀色胶带。制作清单里的照片和短视频来自作者的硬件指南和视频。边做边勾选方框，页面会记住你的进度。</p>
<p>这一页讲的是每一站为什么要这样做。要用的文件、设置和命令都在官方手册 <a href="https://flexitac.github.io/doc/get-started/" target="_blank" rel="noopener">Build with FlexiTac</a> 里，手册会持续更新。两边不一致时，请按手册来。</p>

${h3("订购零件")}
<p>有两样东西要定做，都交给 JLCPCB 之类的 PCB 工厂：一对 FPC 和一块读取板（reading board）。你上传设计文件（<dfn data-term="gerber">Gerber 文件</dfn>，也就是每一层铜的图纸），再选几个选项。FPC 要选柔性基材、厚 ${fpcThick} mm、带金手指，这样尾线才能稳稳地插进连接器。读取板要打开组装（<dfn data-term="pcba">PCBA（贴片成品板）</dfn>），芯片到手时就已经焊好。交货要一到两周，所以请一次下齐，并多订几块备用的传感垫。手册的 <a href="https://flexitac.github.io/doc/get-started/order-parts/" target="_blank" rel="noopener">Order parts</a> 一页有要下载的文件、每个选项的截图和零件清单。</p>
<p>Nano 不在组装订单里。读取板上为它留了两排孔，每排 15 个；把 Nano（或者两排 15 针的排母）焊上去即可。<span class="badge badge-inferred" title="来自读取板的钻孔文件；指南没有展示这一步">推断</span></p>

${h3("要花多少钱")}
<p>价格按指南物料清单上印的为准，算的是一块传感垫加一块读取板。“份额”是一个传感器用掉一包的多少。</p>
<div class="table-wrap" style="margin:.75em 0">
<table class="pin-table">
  <thead><tr><th scope="col">零件</th><th scope="col">单价</th><th scope="col">份额</th><th scope="col">每个传感器</th></tr></thead>
  <tbody>${BOM.map((b) => `<tr><td>${pick(BOM_PART[b.id], b.part)}</td><td>${usd(b.price)}</td><td>${b.share}</td><td>${usd(b.share * b.price)}</td></tr>`).join("")}
  <tr><td><b>传感垫</b> · <b>读取板</b> · <b>排线</b></td><td colspan="3"><b>${usd(perSensor("Pad"))}</b> · <b>${usd(perSensor("Board"))}</b> · <b>${usd(perSensor("Cables & tools"))}</b></td></tr></tbody>
</table></div>
<p class="foot" style="margin-top:.75em">来源：硬件指南的 BOM（指南把这三项取整为约 $4、约 $30 和约 $10）。常说的“一套约 $30”指的是传感垫、读取板和它的 Nano，不含排线。指南第一次订的 5 块组装好的读取板共花了 $40.41，其中大部分是一次性的工程费，所以订得越多，每块板越便宜：论文（第 2.4 节）给出的裸板价格是 30 件时 $3.10、1000 件时 $2.61，FPC 一对是 30 件时 $3.55、1000 件时 $1.36。价格会变，下单前请先核对。</p>
<p class="foot">连接器：指南的视频用的是小巧的 Adafruit 转接板（BOM 第 10–11 项，标为 20 针和 40 针），需要仔细对齐。指南还推荐了一种更好用、但更大的 AliExpress 转接板（第 12 项，$0.55–0.88）：选 16 针和 32 针的版本。</p>

${h3("四个步骤")}
<p>卡片 1 到 4 就是指南自己的四个步骤，照片和短视频也来自指南：把每张 FPC 贴到一张覆膜上，把 Velostat 夹在中间，封边，接到读取板。指南说每块传感垫“&lt; 3 mins”；论文说大约 5 分钟。两者都假设零件已经裁好。手册的 <a href="https://flexitac.github.io/doc/get-started/fabricate/" target="_blank" rel="noopener">Fabricate a sensor</a> 一页讲的是同样的步骤，还有做好传感垫的几条提示，以及接上之前要检查什么。</p>

${h3("烧录固件")}
<p><dfn data-term="flash">烧录（flash）</dfn> Nano，就是通过 USB 把<dfn data-term="firmware">固件（firmware）</dfn>，也就是第 2.6 课里的扫描程序，复制到它的存储器里。只需要做一次：拔掉电源后程序还在，Nano 一通电就开始扫描。有四个设置必须和你的传感垫、查看器一致：</p>
<ul>
  <li><code>ROW_COUNT ${ROWS}</code>：要读多少条感应线（sense line）。固件把感应线叫作 <i>rows</i>，即“行”。</li>
  <li><code>COLUMN_COUNT ${COLS}</code>：要读多少条驱动线（drive line），即“列”（<i>columns</i>）。</li>
  <li><code>MUX_CHANNEL_OFFSET ${MUX_OFFSET}</code>：传感垫的第一条感应线在多路选择器（multiplexer，简称 mux）的通道 ${MUX_OFFSET} 上，所以 ${ROWS} 条线是通道 ${MUX_OFFSET}–${LAST_CH}。</li>
  <li><code>BAUD_RATE ${BAUD_TXT}</code>：<dfn data-term="baud">波特率（baud rate）</dfn>，也就是 Nano 的芯片到它的 USB 转换芯片之间那条串口线的速度。在这个速度下，一帧 ${2 + ROWS * COLS} 字节大约只要 2 ms，所以每秒 ${FRAME_HZ} 帧绰绰有余。</li>
</ul>
<p>PyFlexiTac 的默认值正是这些。它的 <code>flexitac-flash</code> 把这四项填进固件模板，编译，再上传；它需要 Python 3.11 或更新的版本，以及 <dfn data-term="arduino-cli">arduino-cli</dfn>。用 Arduino IDE 也能手动完成同样的事，打开 PyFlexiTac 的 <code>template.ino</code> 即可。两种方法手册里都有分步说明：<a href="https://flexitac.github.io/doc/get-started/stream/#flash" target="_blank" rel="noopener">Flash the reading board</a> 和 <a href="https://flexitac.github.io/doc/get-started/pyflexitac/#flexitac-flash" target="_blank" rel="noopener">Flash from the command line</a>。</p>
<p>有两处容易出错。很多 Nano，尤其是兼容板，用的是旧版<dfn data-term="bootloader">引导程序（bootloader）</dfn>，也就是 Nano 上负责接收新固件的那个小程序。如果上传失败并提示 <i>not in sync</i>，就在 IDE 里选 <b>ATmega328P (Old Bootloader)</b>，或者给 <code>flexitac-flash</code> 加上 <code>--fqbn arduino:avr:nano:cpu=atmega328old</code> ${nw(`${ext}。`)}另外，硬件仓库里的 <code>32_16_fast.ino</code> 是 16 行的版本：它每帧发 ${2 + 16 * COLS} 字节，用在这块传感垫上时前 ${MUX_OFFSET} 行是暗的。如果烧录它，就保持 16 行，并用 <code>--rows 16</code> 来读；不要只改 <code>ROW_COUNT</code>。</p>

${h3("第一次点亮")}
<p>用 USB 线把 Nano 接到电脑，启动查看器，捏一捏传感垫：应该有一个亮点跟着你的手指走，而且每一行、每一列都有反应。<code>flexitac-stream</code> 先给出数字：<b>fps</b> 会稳定在 ${FRAME_HZ} 左右，<b>raw_max</b> 静止时很小，一按就跳高。<code>flexitac-heatmap</code> 显示画面。不要用 IDE 的 Serial Monitor（串口监视器）来检查：帧是原始字节，所以它只会显示乱码；而且它开着的时候，别的程序都用不了这个端口。命令见手册的 <a href="https://flexitac.github.io/doc/get-started/stream/#first-signal" target="_blank" rel="noopener">See the first signal</a>。</p>

${h3("画面不对时")}
<p>问题分两类：要么没有帧到达电脑（程序、端口或速率的问题），要么帧到了但画面不对（排线和传感垫的问题）。清单里的<b>排错</b>卡片是一个故障排查器，常见的问题它都能处理。它的画面是算出来的：共享的扫描模型让固件对着一块按症状接线的传感垫运行，再由真实的查看器代码读取这些字节。</p>
<p>其中两种情况，只要知道传感垫是怎么读的，就能自己想明白。画面的每一行是一条感应线，每一列是一条驱动线（查看器把传感垫横着画，前面几课是竖着画的），所以某一行或某一列一直不变，说明问题出在那一条线上：连接器里的一个触点、一根插歪的排线，或者一条断裂的走线 ${nw(`${inf}。`)}如果传感垫上什么都没有，整张图却全部发亮，说明查看器记录静止值的时候，传感垫正被弯折、夹住，或者被绷紧的排线拉着。把它放平，让排线松弛，然后重启查看器 ${nw(`${inf}。`)}</p>
<p>其他情况请看手册的 <a href="https://flexitac.github.io/doc/get-started/troubleshooting/" target="_blank" rel="noopener">Troubleshooting</a> 一页，它从你在屏幕上看到的现象讲起。</p>`,
  wiring: {
    intro: "第 4 步的细节，以及用来烧录和传输数据的 USB 线：什么插到哪里。",
    rows: [
      { from: `顶层 FPC 尾线 · ${ROWS} 根金手指`, to: "16 针连接器 + 16 针 FFC", note: `感应线。尾线有 ${ROWS} 根金手指；插座有 16 个位置。` },
      { from: "16 针 FFC", to: "读取板 FPC1", note: `多路选择器通道 ${MUX_OFFSET}–${MUX_OFFSET + ROWS - 1}，假设排线是直通的。` },
      { from: `底层 FPC 尾线 · ${COLS} 根金手指`, to: "32 针连接器 + 32 针 FFC", note: "驱动线。" },
      { from: "32 针 FFC", to: "读取板 FPC2", note: `四个移位寄存器的 ${COLS} 个输出。` },
      { to: "电脑，Mini-USB 线", note: "电源进来，帧出去；烧录固件也用这根线。烧录时传感垫可以一直插着。" },
    ],
    foot: "哪根金手指落在插座的哪个针脚上，取决于每根排线是怎么翻转的；资料里没有说，所以这个对应关系标为“推断”。如果热力图上的触摸错位了 4 行、有一行是死的，或者什么都没有，请看最后一站<b>画面不对时</b>，或者清单里的<b>排错</b>卡片。",
  },
  code: {
    caption: "Python · 做 n 个传感器要花多少钱（按指南价格）",
    params: [{ label: "传感器数量" }],
    notes: [
      "每一项都是指南价格乘以一个传感器用掉的份额：5 根装的排线是 0.2，一张 Velostat 是 0.05。",
      "这里每个传感器都配一块自己的读取板和 Nano，这是成本的大头。一次订很多块读取板，板子的价格会低很多（见第一站“要花多少钱”里论文给出的数字）。",
    ],
  },
  specs: [
    { label: "制作时间", note: "每块传感垫，零件已裁好；论文说约 5 分钟" },
    { label: "FPC 厚度（下单选项）" },
    { label: "金手指厚度（下单选项）" },
    { label: "FPC 价格，100 对", value: "每对约 $2.57" },
    { label: "FPC 一对（BOM）" },
    { label: "读取板 PCBA，5 块", value: "共 $40.41", note: "大约一周送达" },
    { label: "Arduino Nano（BOM）" },
    { label: "一套完整传感器", note: `传感垫、读取板和它的 Nano；加上排线和工具，按指南价格约 ${usd(perSensor())}` },
    { label: "Velostat" },
    { label: "感应区域" },
    { label: "Nano 排针孔", note: "两排，每排 15 个" },
    { label: "默认固件", value: `PyFlexiTac ${ROWS} 行版本（mux 偏移量 ${MUX_OFFSET}）` },
    { label: "用到的 mux 通道", note: `偏移量 ${MUX_OFFSET}：帧的第 0 行 = 通道 ${MUX_OFFSET}` },
    { label: "串口速率" },
    { label: "IDE / arduino-cli 里的板卡", note: "旧版引导程序：Processor → ATmega328P (Old Bootloader)，或 cpu=atmega328old" },
    { label: "全是 0 或全是 255", value: "接线问题，不是烧录问题" },
    { label: "没有帧（fps 0，TimeoutError）", value: "行数、列数和波特率必须与烧录的一致" },
  ],
  goal: `在书桌上做出一块能用的传感垫，接好它，并知道画面不对时先查什么。`,
  walk: [
    { title: `摆好零件`, note: `只有两张 <dfn data-term="fpc">FPC</dfn> 要找电路板厂做，因为铜线在它们上面。其余的都是普通文具。每样东西都会成为 1.2 课里拆开看过的那个三明治的一层。`, keep: `两样要定做，其余的随处能买。` },
    { title: `把每块 FPC 贴到一张覆膜上`, note: `每张 FPC 贴到自己的一张覆膜上，没有铜的一面朝下，再按四角对齐。铜线必须保持裸露，因为它要贴着 Velostat。现在对得准不准，决定了之后 ${ROWS * COLS} 个交叉点能不能全部对上。`, keep: `没有铜的一面贴胶，现在就把四角对齐。` },
    { title: `把 Velostat 夹在中间`, note: `Velostat 夹在两张贴好的薄片中间，放在铜线正中，第二张 FPC 铜面朝下盖上去。三明治一合上，传感垫就已经能感知了。`, keep: `Velostat 同时贴着两面的铜，传感垫就能工作。` },
    { title: `用聚酰亚胺胶带封边`, note: `聚酰亚胺胶带绕边缘一圈，把各层锁住，不让它们滑开。它和做 FPC 用的是同一种琥珀色塑料，又薄又结实，还耐热。`, keep: `封边是为了耐用，不是为了感知。` },
    { title: `连接到读取板`, note: `每条尾线上的金手指插进一个连接器，再用排线接到读取板：16 针排线把 ${ROWS} 条感应线接到板上标着 FPC1 的插座，32 针排线把 ${COLS} 条驱动线接到 FPC2。`, keep: `尾线插歪了，之后会表现为某一整行或整列没有读数。` },
    { title: `烧录固件`, note: `新的 Nano 出厂时是空的。<dfn data-term="flash">烧录（flash）</dfn>就是通过 USB 把扫描程序复制进它的存储器。只需做一次，之后 Nano 一通电就会开始扫描。`, keep: `四项设置由 flexitac-flash 替你填好。` },
    { title: `第一次点亮`, note: `接上 Nano，打开查看器，再按一按传感垫。亮点跟着手指走，而且每一行每一列都有反应，就说明每一层、每条尾线、每根排线都没问题。`, keep: `这幅画面本身就是测试。` },
    { title: `画面不对时`, note: `问题分两类：电脑收不到帧（查程序、端口或速率），或者收得到帧但画面不对（查排线和传感垫）。`, keep: `先问有没有帧，所有问题就被分成了两半。` },
  ],
  check: [
    { whyNot: `胶带贴上之前，传感垫就已经能感知了。想一想，用上几个星期以后，没有固定的各层会怎样？` },
    { whyNot: `${COLS} 条驱动线要用宽的那根排线。那 ${ROWS} 条感应线用的是哪一根？` },
    { whyNot: `收得到帧，说明程序、端口和速率都没问题。剩下的就是另一半问题。` },
  ],
  quiz: [
    {
      q: "哪根扁平排线把感应线接到读取板？",
      choices: ["32 针排线，接 FPC2", "16 针排线，接 FPC1", "Mini-USB 线", "哪根都行，它们是一样的"],
      why: `顶层 FPC 的 ${ROWS} 条感应线经 16 针排线接到 FPC1 和多路选择器；${COLS} 条驱动线用 32 针排线接到 FPC2。`,
    },
    {
      q: "第 3 步的聚酰亚胺封边有什么用？",
      choices: ["让传感垫能感知压力", "防止各层滑动，让传感垫经得起真实使用", "让金手指绝缘", "把排线固定住"],
      why: "第 2 步之后，三明治就已经能感知了。指南加上封边，是为了让它足够结实，能用于真实实验。",
    },
    {
      q: "指南里 5 块组装好的读取板花了 $40.41，而论文给出的 30 块时的价格是每块 $3.10。为什么差这么多？",
      choices: ["论文写错了", "小订单要付一次性的工程费和元件费，大订单把它们分摊掉了", "指南的板子层数更多", "论文的价格包含运费"],
      why: "工程费和扩展元件费每个订单只收一次。分到 5 块板上，它们占了大头；分到 30 块或 1000 块上，几乎可以忽略。",
    },
    {
      q: "上传停在“stk500_getsync(): not in sync”。你该试什么？",
      choices: ["选择 Processor → ATmega328P (Old Bootloader)", "把波特率降到 9600", "把 ROW_COUNT 设为 16", "拔掉传感垫"],
      why: "很多 Nano 用的是旧版引导程序，它以不同的速度接收上传。选上它，上传就能同步。",
    },
    {
      q: "帧以正确的速率到达，但即使你按下去，每个字节也都是 0。你应该先检查什么？",
      choices: ["重新烧录固件", "改波特率", "扁平排线和传感垫尾线有没有在连接器里插好", "改选旧版引导程序"],
      why: "帧能到达，说明固件和波特率都没问题。全是 0 或全是 255 是接线问题，所以要重新插好排线。",
    },
  ],
};
