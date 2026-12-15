// Chinese for src/lessons/21-put-on-a-robot.ts (docs/i18n.md; words per docs/i18n-terms-zh.md). An empty slot shows the English.
// 2026-10-29: steps 6-9, the last three quiz questions and the teleop specs came from "Grasp with your mouse" (its old
// Chinese is in src/lessons/_retired/zh-22-grasp-with-your-mouse.ts). 2026-11-01: those four steps became one, step 6.
import { COLS, FRAME_HZ, ROWS } from "@shared/data/constants.mjs";
import type { LessonZh } from "../../i18n/localize";

const TAXELS = ROWS * COLS;

export const zh: LessonZh = {
  id: "put-on-a-robot",
  title: "把 FlexiTac 装到机器人上",
  kicker: "装到机器人上",
  lede: `两块传感垫、两块读取板、两根 USB 线：看 FlexiTac 怎样装到夹爪的手指上，它的触觉又怎样传到电脑。然后自己操控夹爪，感受它抓住的东西。`,
  features: [
    { title: "贴上去", text: "聚酰亚胺胶带把传感垫固定住，尾线绕过手指折到背面" },
    { title: "每根手指一块板", text: "两块板、两根 USB 线、两张触觉图" },
    { title: "用鼠标抓取", text: "拿起一颗草莓或一个立方体，同时看两张触觉图" },
  ],
  overview: `
<p>夹爪用手指的平面去接触物体，所以传感垫就贴在那里：每根手指的夹持面上贴一块 FlexiTac 传感垫。这台夹爪装的是柔软的鳍形软指（fin-shaped finger），它们会弯曲着包住抓住的东西，让传感垫有更多面积接触物体。</p>
<p>安装传感垫分三步。</p>
<ul>
<li>把传感垫贴上去。用薄的单面<dfn data-term="polyimide">聚酰亚胺（polyimide）</dfn>胶带把传感垫压平。每条胶带都沿着手指走：盖过传感垫，绕过指尖，贴到手指背面。这样手指弯曲时，传感垫也不会翘起来。</li>
<li>把尾线绕到背面。传感垫的两条尾线从它的侧面伸出（第 1.1 课里你从上面看到过）。每条尾线都绕过手指侧面到背面，从不越过指尖。尾线上的<dfn data-term="gold-fingers">金手指（gold fingers）</dfn>插进背面一块现成的小 <dfn data-term="ffc">FFC</dfn> 转接板（extender），再由一根约 15 cm 长的排线连到读取板（reading board）。</li>
<li>每根手指配一块板。每根手指的排线都连到它自己的读取板，读取板放在夹爪电机旁边，每块板各有一根 USB 线。电脑会看到两个串口：左手指和右手指。</li>
</ul>
<p>每根手指各配一块板是有原因的。每块板正好读一块传感垫（${ROWS} × ${COLS} = ${TAXELS} 个触摸点），所以两块传感垫从不共用导线，也不用互相等待：各自每秒发送 ${FRAME_HZ} 帧（frame）。排线很短，只需跟着手指滑动，不用经过机器人的任何关节。但它们仍要留出余量，让手指能完全张开和合拢，而不会拉扯排线。两块传感垫都装好以后，让夹爪张开，重新取一次基线，再沿每一行、每一列各按一遍：每一处都应该有反应。完整的检查见手册的 <a href="https://flexitac.github.io/doc/robot-learning/data-collection/#tips" target="_blank" rel="noopener">数据采集提示</a>。</p>
<p>这台夹爪只是一个例子。同样的三个步骤也适用于平行平爪、ALOHA 和 xArm 的夹爪以及 LeRobot 机械臂：把传感垫贴在夹持面上，把尾线插进转接板，再用排线连到读取板。要换的只是承载手指的支架。官方手册里的第一套机器人配置更小：在低成本的 SO-101 机械臂上只用一块传感垫、一块读取板（LeFlexiTac），做法相同，零件减半。手指形状不一样的话，<a href="https://flexitac.github.io/flexitac-gen/" target="_blank" rel="noopener">FlexiTac-Gen</a> 可以按它的形状生成一块传感垫。见手册的 <a href="https://flexitac.github.io/doc/robot-learning/data-collection/" target="_blank" rel="noopener">data collection</a> 一页。</p>
<p>第 6 步由你来操控夹爪。指尖跟着鼠标走：左右移动鼠标，夹爪就沿着切割垫上的一排物体滑动；上下移动鼠标，夹爪就升高或降低。按住鼠标按键，手指合拢；松开，手指张开。夹住东西后把鼠标往上移，它就被带起来了。靠近物体时，夹爪会自动对准它，一条虚线标出指尖将落下的位置；张开的手指降到足够低、围住物体时，物体会发光。（键盘也可以：方向键移动和升降，空格键夹紧；滚轮也能升降。）<span class="only-touch">在触摸屏上，在图上拖动来移动夹爪，轻点<b>夹住</b>合拢手指，轻点<b>松开</b>张开。</span></p>
<p>夹爪下方是两块传感垫的触觉图，左手指和右手指，各 ${ROWS} × ${COLS} 个方格：正是两块读取板会发送的数据。某个触摸点被按压时，对应的方格就亮起来。每张图都按自己最强的那一格缩放，和 1.4 课一样，所以最亮的方格总是满色：夹得更紧，亮斑会变大，而不是变得更亮。旁边的条形图是总的夹紧力，这里是仿真出来的（真实传感垫给出的是读数，不是牛顿），上面有一个标记，表示这个物体被提起之前需要多大的夹紧力。</p>
<p>不同的形状留下不同的图案。草莓压出一片圆形的区域，立方体的棱压出一条沿着手指的线。如果抓偏了，一开始只有一根手指碰到物体：一张图亮了，另一张还是暗的，物体会被推着走，直到另一根手指也碰到它。</p>
<p>机器人看到这些图，就知道自己是不是真的抓住了东西、东西夹在手指间的哪个位置、接触是什么形状，即使摄像头看不到手指也一样。</p>
<p class="aside">安装方式参照 FlexiTac 团队自己的实物（他们的照片）。机器人是装有 UMI 软指的 reBot-DevArm。手指支架和板托是专为这台夹爪画的（<span class="badge badge-proposed">建议做法</span>），只是其中一种方案。从第 5 步开始的触觉图都是在你的浏览器里仿真出来的（<span class="badge badge-illustrative">示意</span>）：每块传感垫是 ${TAXELS} 个点，被物体的形状按压，每个点下面有一个小弹簧，再用真实查看器缩放一帧（frame）所用的同一条规则。<a href="#/lesson/why-simulate-touch">第 3 部分</a>会一步一步拆解这个模型。</p>`,
  specs: [
    // Touch spots per pad | 384 taxels (fact sensor.taxels)
    { label: "每块传感垫的触摸点" },
    // Sensing area | 24 × 64 mm (fact pad.activeArea)
    { label: "感应面积" },
    { label: "传感垫和读取板", value: "2 块传感垫、2 块读取板、2 根 USB 线" },
    { label: "读取板的位置", value: "夹爪电机旁边，每根手指一块" },
    { label: "排线长度", value: "约 15 cm，为完整行程留出余量" },
    // 100 Hz (fact system.frameRate)
    { label: "每块板的帧率", note: "每块板发送自己那块传感垫的帧" },
    // 386 bytes (fact firmware.frameBytes)
    { label: "帧大小", note: "每块板、每一帧" },
    { label: "软指", value: "UMI 鳍形软指，TPU 95A，40 × 123.4 × 25.8 mm" },
    // 0–100 mm
    { label: "夹爪开合范围" },
    { label: "支架和板托", value: "为这台夹爪绘制" },
    // the teleop step (6)
    { label: "夹紧力", value: "每块传感垫最大 5 N", note: "手指合拢在这里停下：即本模型中电机的堵转力" },
    // k_n = 0.6 N/mm
    { label: "每个点的弹簧" },
    // k_d = 0.012 N·s/mm
    { label: "每个点的阻尼器" },
    { label: "摩擦", note: "夹紧力 × μ 托得住物体的重量时，物体就能被提起" },
    { label: "物体", value: "草莓 20&nbsp;g · 立方体 28&nbsp;mm，14&nbsp;g" },
    // 15 counts (fact host.threshold)
    { label: "噪声阈值", note: "真实查看器的规则，这里也用：更小的读数算作 0" },
    // 60 counts (fact host.noiseScale)
    { label: "安静帧缩放值", note: "一帧的最大值低于阈值时，就除以这个数" },
  ],
  steps: [
    {
      title: "有触觉的机器人",
      try: `看看两根手指上，传感垫贴在什么位置。`,
      note: `这台机器人的每根软手指上都有一块 FlexiTac 传感垫，贴在手指碰到物体的那个平面上。同样的做法也适用于平口夹爪和其他夹爪。`,
      keep: `手指哪里碰到物体，传感垫就贴在哪里。`,
    },
    {
      title: "把传感垫贴上",
      try: `看胶带怎样压过传感垫，再绕过指尖。`,
      note: `传感垫贴在手指平整的夹持面上。几条薄薄的<dfn data-term="polyimide">聚酰亚胺（polyimide）</dfn>胶带把它压平：压过传感垫，绕过指尖，一直贴到手指背面，这样它就不会翘起来。`,
      keep: `胶带绕过指尖，把传感垫压平，也防止它脱落。`,
    },
    {
      title: "尾线绕到背面",
      try: `顺着两条尾线，从传感垫侧边一直看到手指背面。`,
      note: `尾线从传感垫的侧边伸出。它们沿手指侧面折到背面，绝不越过指尖，这样<dfn data-term="gold-fingers">金手指（gold fingers）</dfn>和连接器都在手指后面，远离被夹的东西。`,
      keep: `夹持面上只留传感垫，别的都不放。`,
    },
    {
      title: "转接板和排线",
      try: `看夹爪开合时，排线那一圈余量怎样变化。`,
      note: `每条尾线插进一块小小的转接板，再用大约 15 cm 的排线接到电机旁边属于这根手指的读取板。排线要为整个行程留出一圈余量，而且要在这一圈里弯，不要在转接板那里弯。`,
      keep: `给整个行程留足余量，不然排线会扯动尾线。`,
    },
    {
      title: "两块板，两根 USB 线",
      try: `<span class="only-mouse">点击</span><span class="only-touch">轻点</span>一根手指按它的传感垫，看是哪张图亮起来。`,
      note: `每根手指都有自己的读取板和 USB 线，所以电脑得到两张触觉图：左和右。在真的夹爪上，贴好以后要在夹爪张开、什么都不碰的时候重新取一次基线（1.4 课），因为胶带本身就有一点压力。`,
      keep: `一根手指：一块传感垫、一块读取板、一根 USB 线。`,
    },
    {
      title: "轮到你：抓取",
      try: `<span class="only-mouse">移动鼠标</span><span class="only-touch">在图上拖动</span>，让张开的手指围住草莓；<span class="only-mouse">按住鼠标按键</span><span class="only-touch">轻点<b>夹住</b></span>夹紧，再<span class="only-mouse">往上移</span><span class="only-touch">往上拖</span>把它提起来。`,
      note: `两张图在传感垫接触的地方亮起来。每张图都按自己最强的那一格缩放，所以夹得更紧，亮斑是变大，不是变亮。抓偏了，一张图会先亮；方块的棱留下一条线，草莓留下一个圆斑。`,
      keep: `两张图告诉你：哪根手指碰到了、碰在哪里、接触是什么形状。`,
    },
  ],
  goal: `FlexiTac 传感垫怎样装到夹爪手指上，以及抓取时怎样读懂两张触觉图。`,
  check: [
    { whyNot: `想想夹持面是用来做什么的。如果连接器和排线也在这一面上，会发生什么？` },
    { whyNot: `每张图都按自己最强的那一格缩放。那么夹得更紧时，还有什么能变？` },
    { whyNot: `一张图只在它自己的传感垫被压到的地方亮。到目前为止，是哪根手指碰到了方块？` },
  ],
  quiz: [
    {
      q: "为什么传感垫的尾线要绕到手指背面？",
      choices: ["让传感垫更灵敏", "让金色触点和排线远离手指抓住的东西", "因为胶带只能贴在那里", "给传感垫保暖"],
      why: `在背面，金手指、转接板和排线都不碍事：只有平整的传感垫接触物体。`,
    },
    {
      q: "一台两指夹爪，每根手指一块传感垫，按本课的方式接线。有几根 USB 线连到电脑？",
      why: `每根手指一块读取板，每块板有自己的 USB 线：一共两根，所以电脑会看到两个串口。`,
    },
    {
      q: "为什么排线要留出一圈余量？",
      choices: ["让手指能完全张开和合拢，而不拉扯排线", "让信号更强", "因为短排线传不了 32 条线", "给读取板散热"],
      why: `手指会来回滑动，读取板却固定在电机旁边。那圈余量吸收了距离的变化，所以排线永远不会被拉紧。`,
    },
    {
      q: "你把草莓夹得更紧。触觉图上会怎样？",
      choices: ["图变暗了", "亮斑变得更大", "最亮的方格变得更亮", "没有变化"],
      why: `每张图都按自己最强的那一格缩放，所以最亮的方格总是满色。夹得更紧，草莓被压平的部分更多，亮起的方格也更多：亮斑变大了。`,
    },
    {
      q: "你抓偏了立方体，只有左边的图亮了。为什么？",
      choices: ["右边的传感垫坏了", "到目前为止只有左边的传感垫碰到了立方体", "右边的读取板没插好", "立方体只会显示在一侧"],
      why: `左手指先碰到立方体并推着它走；等右手指也碰到它，右边的图才会亮。`,
    },
    {
      q: "立方体的棱在传感垫上留下什么图案？",
      choices: ["一片圆形区域", "沿着手指的一条线", "一个圆环", "所有方格同时亮"],
      why: `立方体转了一个角度，让一条竖直的棱碰到每块传感垫：触摸点沿着手指排成一条细线。`,
    },
  ],
  parts: {
    intro: `本课给一台两指夹爪加上的东西：传感垫就是第 1.1–1.4 课里的那块，读取板则在第 2 部分里细讲。`,
    rows: [
      { name: "FlexiTac 传感垫", note: "每根手指的夹持面上一块。" },
      { name: "单面聚酰亚胺胶带", qty: "几条", note: "把每块传感垫压平；每条胶带盖过传感垫，绕过指尖，贴到背面。" },
      { name: "FFC 转接板（16 针和 32 针；或 BOM 里更小的 20 针和 40 针，见 1.3 课）", note: "每根手指两块，每条尾线一块：一侧插尾线的金手指，另一侧插排线。" },
      { name: "FFC 排线，0.5 mm 间距，约 15 cm", note: "每根手指一根 32 针、一根 16 针，从转接板连到这根手指的读取板，留出余量。" },
      { name: "带 Arduino Nano 的读取板", note: "每根手指一块，放在夹爪电机旁边。" },
      { name: "USB 线（mini-USB 转 USB-A）", note: "每块板一根，连到电脑：两个串口，左和右。" },
      { name: "手指支架和板托", note: "打印件，在这台夹爪上承载手指和读取板。" },
    ],
    foot: `软指本身（UMI 鳍形软指，用 TPU 95A 打印）在本课开始时已经装在机器人上了。`,
  },
};
