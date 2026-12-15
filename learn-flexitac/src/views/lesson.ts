// Lesson page: a head row (the lesson's number, title and goal, and the doors to its reference), then the stage (figure /
// widget / media) with the guided steps' bar under it, and beside it the companion (src/ui/companion.ts): the right
// card, which follows the step on show, holds the lesson's Check, and gives its place to the whole article or a
// reference table when a door is opened. Before 2026-12-14 the right card was a panel with tabs whose Overview held the
// title, the article and the quiz, painted once (the audit of that month: docs and report in audit-2026-12-14/).
// "Try it yourself" is off for now (SHOW_CODE_CARD; the Code door shows the code instead). The lesson strip under the
// page was removed on 2026-11-15 (user: its cards drew learners off to other lessons before they found the steps); the
// steps bar's last step leads on instead ("Next lesson").
// A language switch (src/i18n) repaints the words in place and keeps the rest: the guided step on show and the figure's
// pose (the figure gets setLang: a live act, never a reload unless it cannot switch live), the widget (ctx.onLang), what
// the companion shows (the step, an open fold, the question), the code card's values and output, an open detail window.
import { FigureHost, type FigureMode, type FigureStatus } from "../figure/FigureHost";
import { lang, loc, onLang, t } from "../i18n";
import { FLAT_QUERY, WIDE_QUERY } from "../state/layout";
import { onTheme, reducedMotion, theme } from "../state/theme";
import type { CodeSample, DemoId, Lesson, LessonCtx, StageId, WidgetInstance } from "../types";
import { loadWidget } from "../widgets";
import { badge, sourceChips, specRows } from "../ui/bits";
import { codeCard, type CodeCard } from "../ui/codecard";
import { companion, type Companion, type RefId } from "../ui/companion";
import { esc, h } from "../ui/dom";
import { fill, highlight } from "../ui/highlight";
import { icon } from "../ui/icons";
import { demoHost, whenReady, type DemoHost } from "../ui/demo";
import { detailsWindow } from "../ui/details";
import { lc } from "../ui/lessoncolor";
import { openingStep, stepsBar, type StepsBar } from "../ui/steps";
import { stageCard, type StageCard } from "../ui/stagecard";

// The "Try it yourself" code card and its fold: removed from every lesson by the user on 2026-11-12 (true brings them back).
const SHOW_CODE_CARD = false;

type TableId = Exclude<RefId, "lesson">;

/** The Code door's own copy of the lesson's code (while the code card is away): highlighted, read only, each {{param}}
 *  at its default value, under the code's caption. */
function codeBlock(code: CodeSample): string {
  const plain: CodeSample = { ...code, source: fill(code, {}), params: [] };
  const lines = plain.source.split("\n").length;
  return `${code.caption ? `<p class="code-caption mono">${esc(code.caption)}</p>` : ""}
    <div class="code-wrap">
      <div class="code-gutter mono" aria-hidden="true">${Array.from({ length: lines }, (_, i) => `<span>${i + 1}</span>`).join("")}</div>
      <pre class="code mono"><code class="lang-${code.lang}">${highlight(plain, {})}</code></pre>
    </div>`;
}

/** Stacked layouts (one column; the window scrolls): a step change can change the stage's height above the steps bar
 *  (a step that hides the widget, GuidedStep.widget false; a demo card under the figure that comes a moment later). The
 *  learner's finger is on the bar, so for a short while after they use it (a dot, Show me / Next step, restart) the
 *  bar never leaves the screen: when the stage above it shrinks, the bar stays where it was (the page scrolls up by as
 *  much, so what the step shows sits right above the bar); when it grows, the bar moves down only as far as the
 *  bottom of the window, so as much of the figure as fits stays in view (the figure pauses off screen). A scroll of
 *  their own (wheel, touch, keys) lets go at once. Desktop stages have a fixed height, so nothing moves there.
 *  Returns a disposer. */
function keepBarInPlace(stage: HTMLElement, bar: HTMLElement): () => void {
  const wide = matchMedia(WIDE_QUERY);
  const HOLD_MS = 3000;
  let keep: { top: number; until: number } | null = null;
  const hold = () => {
    keep = null;
    if (wide.matches) return;
    const r = bar.getBoundingClientRect();
    if (r.bottom <= 0 || r.top >= innerHeight) return;
    keep = { top: r.top, until: performance.now() + HOLD_MS };
  };
  const adjust = () => {
    if (!keep) return;
    if (performance.now() > keep.until || wide.matches) {
      keep = null;
      return;
    }
    const r = bar.getBoundingClientRect();
    // the window's visible bottom: above the phone's fixed bottom bar (the sidebar, shell.css)
    const side = document.querySelector<HTMLElement>(".sidebar");
    const sr = side && getComputedStyle(side).position === "fixed" ? side.getBoundingClientRect() : null;
    const floor = sr && sr.top > innerHeight / 2 ? sr.top : innerHeight;
    // grew: as low as the window allows (never lower than where it lands, never higher than where it was); shrank:
    // it stays put
    const to = r.top > keep.top ? Math.min(r.top, Math.max(keep.top, floor - r.height - 8)) : keep.top;
    keep.top = to;
    const d = r.top - to;
    if (Math.abs(d) >= 1) window.scrollBy({ top: d, behavior: "instant" });
  };
  const letGo = () => {
    keep = null;
  };
  // capture: measured before the step's own handler changes anything
  bar.addEventListener("click", hold, true);
  const ro = new ResizeObserver(adjust);
  ro.observe(stage);
  addEventListener("wheel", letGo, { passive: true });
  addEventListener("touchmove", letGo, { passive: true });
  addEventListener("keydown", letGo);
  return () => {
    ro.disconnect();
    bar.removeEventListener("click", hold, true);
    removeEventListener("wheel", letGo);
    removeEventListener("touchmove", letGo);
    removeEventListener("keydown", letGo);
  };
}

export function renderLesson(outlet: HTMLElement, lesson: Lesson): () => void {
  const disposers: (() => void)[] = [];
  // Every lesson has its own colour (--ft-lesson-n): CSS maps it onto --accent inside the view.
  const view = h("div", { class: "lesson-view", style: lc(lesson.n), "data-lesson": lesson.n });
  outlet.append(view);

  // ---------------------------------------------------------------- stage
  const stage = h("section", { class: "stage card", "aria-label": t("lesson.stageAria") });
  const stageBody = h("div", { class: "stage-body" });
  stage.append(stageBody);

  let figure: FigureHost | null = null;
  let widget: WidgetInstance | null = null;
  const ctx: LessonCtx = {
    lesson,
    get figure() {
      return figure;
    },
    get widget() {
      return widget;
    },
    theme,
    onTheme(fn) {
      const off = onTheme(fn);
      disposers.push(off);
      return off;
    },
    reducedMotion,
    lang,
    onLang(fn) {
      const off = onLang(fn);
      disposers.push(off);
      return off;
    },
  };

  const split = Boolean(lesson.figure && lesson.widget);
  stageBody.classList.toggle("is-split", split);
  // A step may hide the widget (GuidedStep.widget: false): the split stage then gives the figure
  // the whole stage body for that step. The widget stays mounted, only hidden; the figure refits to its new size (a
  // layout change on a step change, like any resize). Applied before the stage is in the page, so the figure loads at
  // the size of the step the lesson opens on.
  let widgetSlot: HTMLElement | null = null;
  /** The step on show (for Run in a step that hides the widget). */
  let stepNow = 0;
  // A step may also ask the widget for a form of its own (GuidedStep.widgetView -> WidgetInstance.view: lesson 4's frame
  // strip); in a lesson that uses it, a
  // step without one gets the widget's default form. Sent when the step is reached or opened on, and once the widget
  // has mounted (it loads after the steps bar is built).
  const viewing = Boolean(lesson.steps?.some((s) => s.widgetView));
  const showWidgetAt = (k: number) => {
    stepNow = k;
    if (!lesson.widget) return;
    const on = lesson.steps?.[k]?.widget !== false;
    if (widgetSlot) widgetSlot.hidden = !on;
    stageBody.classList.toggle("is-split", split && on);
    if (viewing) widget?.view?.(lesson.steps?.[k]?.widgetView);
  };
  if (split && lesson.figure?.split) {
    // as a ratio against 1fr (0.55 -> 1.222fr : 1fr, the same split): when the figure row sits at its minimum
    // (lesson.css), the widget's flex factor alone must still be >= 1, or the leftover height goes to the readout row
    const f = Math.min(0.8, Math.max(0.3, lesson.figure.split));
    stageBody.style.setProperty("--split-fig", `${(f / (1 - f)).toFixed(3)}fr`);
    stageBody.style.setProperty("--split-widget", "1fr");
    // "stage": the widget row's share of the stage body (default 36 %, the figure gets the rest; lesson.css clamps
    // the row to 260-380 px). Scaled so the default split (1.15 : 1, f = 0.535) maps to that same 36 %.
    stageBody.style.setProperty("--split-widget-share", `${((1 - f) * 77.4).toFixed(1)}%`);
  }

  if (lesson.figure) {
    const slot = h("div", { class: "figure-slot" });
    const status = h("div", { class: "figure-status mono", role: "status" });
    slot.append(status);
    stageBody.append(slot);
    // Desktop/tablet: the stage has a fixed size and the card fills it both ways at natural px ("stage"; the drawing
    // widens its viewBox to the room, so extra width is usable and text stays at its own size). Stacked layouts: the
    // card takes the stage width and tells us its height ("fill"), so phones get the figure's own narrow layout; a
    // phone on its side stacks too, but its figure fills a slot as tall as the window ("stage", state/layout.ts
    // FLAT_QUERY, lesson.css). ("fit", the old desktop mode that zoomed the whole 650 px card, still works in FigureHost
    // but is not used here.)
    const wide = matchMedia(WIDE_QUERY);
    const flat = matchMedia(FLAT_QUERY);
    const modeNow = (): FigureMode => (wide.matches || flat.matches ? "stage" : "fill");
    figure = new FigureHost(slot, lesson.figure.fig, theme(), { title: t(`fig.title.${lesson.figure.fig}`), mode: modeNow(), reveal: Boolean(lesson.figure.reveal), lang: lang() });
    const host = figure;
    // CSS hook: the split-stage row shares and the duplicate readout depend on the layout (lesson.css)
    stageBody.dataset.figMode = host.currentMode;
    const onWide = () => {
      host.setMode(modeNow());
      stageBody.dataset.figMode = host.currentMode;
    };
    // (a phone turned either way loads its figure again in the new layout's mode, so the page is the one a lesson opened
    // that way gets; what the learner did in the figure (Fig 5's pose and grip, pan and zoom) starts again. Keeping a
    // "stage" figure in a phone's portrait slot instead left its readout, cards and the grid card short of room)
    wide.addEventListener("change", onWide);
    flat.addEventListener("change", onWide);
    disposers.push(() => {
      wide.removeEventListener("change", onWide);
      flat.removeEventListener("change", onWide);
    });
    disposers.push(
      figure.onSize(({ height }) => {
        if (host.currentMode === "fill") slot.style.setProperty("--fig-h", `${height}px`);
      }),
    );
    figure.acts(lesson.figure.initial);
    if (split) {
      // In "fit" the split stage scales the figure card down, so its own readout gets tiny: repeat it here at a legible
      // size. Only "fit" shows it: CSS hides it in "stage" (the card is not scaled; the figure's readout corner is
      // 11-13 px, measured at 1024-2560 px windows) and in the stacked layouts. It stays in the DOM so a layout switch
      // (window resize, setMode) needs no bookkeeping here.
      const read = h("p", { class: "figure-readout", "aria-hidden": "true" });
      stageBody.append(read);
      disposers.push(
        figure.onState((st) => {
          const t = typeof st.readout === "string" ? st.readout : "";
          if (read.textContent !== t) read.textContent = t;
        }),
      );
    }
    const paintStatus = (s: FigureStatus) => {
      slot.dataset.status = s;
      status.textContent = s === "loading" ? t("fig.loading") : s === "no-bridge" ? t("fig.noBridge") : "";
      status.hidden = s === "ready";
    };
    disposers.push(figure.onStatus(paintStatus));
    // a language switch: the figure's own words (figures/EMBED.md, docs/i18n.md "Figures") and its frame's title
    disposers.push(
      onLang((l) => {
        host.setLang(l);
        host.setTitle(t(`fig.title.${host.fig}`));
        paintStatus(host.status);
      }),
    );
    disposers.push(onTheme((t) => figure?.setTheme(t)));
    // Clicking anywhere on the figure focuses the iframe so the figure's own keys work there (and only there).
    figure.iframe.addEventListener("load", () => slot.classList.add("is-loaded"));

    // Explore mode: the figure starts clean (no dots, no labels). A click on a part shows that part's label inside the
    // figure; its "Details ›" link opens the detail window over the right panel (ft:details, below). Nothing here
    // resizes or refits the figure. Reveal mode (lesson 1): the pad starts assembled behind a "Click to expand" hint.
    if (lesson.figure.reveal) host.reveal(true);
  }

  if (lesson.widget) {
    const slot = h("div", { class: "widget-slot" }, `<p class="figure-status mono">${t("widget.loading")}</p>`);
    // The split stage's row a widget asks for on its slot when it mounts (data-row, lesson.css), set ahead from what the
    // lesson opens on, so the row has its size while the widget loads and nothing under it jumps when it comes (a
    // stacked layout on a slow network): 2.2's maps ask for the short row, 1.4's frame runner in its strip form (a step's
    // widgetView grid: false) for the strip. The widget sets the same on mount.
    const rowAhead = split ? (lesson.widget === "teleop-maps" ? "short" : lesson.widget === "frame-runner" && lesson.steps?.[openingStep(lesson)]?.widgetView?.grid === false ? "strip" : null) : null;
    if (rowAhead) slot.dataset.row = rowAhead;
    // the row on the stage body too (data-wrow), for the split stage's row sizes (lesson.css): a selector on the stage
    // body itself, so a browser without :has() (Firefox before 121, ESR 115) sizes the rows the same
    const mirrorRow = () => {
      if (slot.dataset.row) stageBody.dataset.wrow = slot.dataset.row;
      else delete stageBody.dataset.wrow;
    };
    mirrorRow();
    const rowWatch = new MutationObserver(mirrorRow);
    rowWatch.observe(slot, { attributes: true, attributeFilter: ["data-row"] });
    disposers.push(() => rowWatch.disconnect());
    stageBody.append(slot);
    widgetSlot = slot;
    showWidgetAt(openingStep(lesson));
    // Section 3: the widget is a card in the middle of the stage (Lesson.widgetCard, src/ui/stagecard.ts)
    let card: StageCard | null = null;
    disposers.push(() => card?.destroy());
    loadWidget(lesson.widget)
      .then((mount) => {
        if (!view.isConnected) return;
        slot.innerHTML = "";
        if (lesson.widgetCard && !lesson.figure) card = stageCard(slot, lesson.widget!);
        widget = mount(card ? card.body : slot, {
          lesson,
          figure,
          theme,
          onTheme: ctx.onTheme,
          reducedMotion,
          lang,
          onLang: ctx.onLang,
          nextStep: (lesson.steps?.length ?? 0) > 1 ? () => bar?.next() : undefined,
          hold: lesson.steps?.length ? (why) => bar?.hold(why) : undefined,
          // a widget with stops of its own (Lesson.walk): the companion opens the same row, and holds the Check
          walkAt: lesson.walk?.length ? (k) => comp?.show(k) : undefined,
          check: lesson.walk?.length ? () => comp?.openCheck() : undefined,
        });
        if (viewing) widget.view?.(lesson.steps?.[stepNow]?.widgetView);
        card?.attach(widget);
      })
      .catch((err: Error) => {
        slot.innerHTML = `<p class="figure-status mono">${t("widget.failed", { msg: esc(err.message) })}</p>`;
        console.error(err);
        // (a gated step waits for its widget's word: without the widget nothing would ever lift it)
        bar?.hold(null);
      });
  }

  if (!lesson.figure && !lesson.widget) {
    const media = loc(lesson).media ?? [];
    const L = loc(lesson);
    stageBody.append(
      media.length
        ? h(
            "div",
            { class: "media-grid" },
            media
              .map((m) =>
                m.kind === "video"
                  ? `<figure><video src="${esc(m.src)}" controls preload="metadata" playsinline aria-label="${esc(m.alt)}"></video>${m.caption ? `<figcaption>${esc(m.caption)} ${badge(m.badge)}</figcaption>` : ""}</figure>`
                  : `<figure><img src="${esc(m.src)}" alt="${esc(m.alt)}" loading="lazy">${m.caption ? `<figcaption>${esc(m.caption)} ${badge(m.badge)}</figcaption>` : ""}</figure>`,
              )
              .join(""),
          )
        : h(
            "div",
            { class: "stage-empty" },
            `<span class="stage-empty-icon">${icon(lesson.id === "build-your-own" ? "photo" : lesson.id === "real-robot" ? "film" : lesson.features[0].icon)}</span>
             <p class="mono">${lesson.id === "build-your-own" ? t("stage.buildMedia") : lesson.id === "real-robot" ? t("stage.realRobot") : t("stage.noFigure")}</p>
             <p>${esc(L.features.map((f) => f.title).join(" · "))}</p>`,
          ),
    );
  }

  // A step's own picture over the whole stage (GuidedStep.stage; lesson 1 step 1: the robot grasp). It is a widget
  // mounted in a layer over the stage body the first time a step asks for it, and kept (hidden, so its video pauses)
  // until the lesson goes. The figure stays loaded underneath, in the pose the step's acts give it (the next step's),
  // inert and hidden from assistive tech while it is covered. A step change cross-fades: the layer fades in over the
  // figure (which is then hidden), or the figure shows again under the layer as it fades out. Stacked layouts swap the
  // two in the page flow instead (the layer takes its own height there).
  // The picture also gets the step's form (GuidedStep.widgetView -> its view(), undefined for a step without one): once
  // it has mounted, and on every step that shows it, including a step change that keeps the same picture on show
  // (lesson 2.3 steps 2-4: the schematic, the layout, the order). A picture without view() (the robot grasp) is left as
  // it was.
  const STAGE_FADE_MS = 320;
  let over: HTMLElement | null = null;
  let overId: StageId | null = null;
  let overInst: WidgetInstance | null = null;
  let overTimer = 0;
  /** The step whose picture is on show (or was last), for the form sent once the picture has mounted. */
  let overStep = 0;
  const figSlot = stageBody.querySelector<HTMLElement>(":scope > .figure-slot");
  const showStageAt = (k: number) => {
    const want = lesson.steps?.[k]?.stage ?? null;
    if (want) {
      overStep = k;
      if (want === overId) overInst?.view?.(lesson.steps?.[k]?.widgetView);
    }
    if (want === (over && !over.hidden && over.classList.contains("is-on") ? overId : null)) return;
    clearTimeout(overTimer);
    const fade = reducedMotion() ? 0 : STAGE_FADE_MS;
    if (want) {
      if (!over || overId !== want) {
        overInst?.destroy();
        overInst = null;
        over?.remove();
        overId = want;
        const layer = h("div", { class: "stage-over", "data-stage": want });
        over = layer;
        stageBody.append(layer);
        loadWidget(want)
          .then((mount) => {
            if (!view.isConnected || over !== layer) return;
            overInst = mount(layer, { lesson, figure, theme, onTheme: ctx.onTheme, reducedMotion, lang, onLang: ctx.onLang });
            overInst.view?.(lesson.steps?.[overStep]?.widgetView);
          })
          .catch((err: Error) => {
            layer.innerHTML = `<p class="figure-status mono">${t("stage.failed", { msg: esc(err.message) })}</p>`;
            console.error(err);
          });
      }
      const layer = over;
      layer.hidden = false;
      stageBody.dataset.stage = want;
      // the figure under it: no pointer, no keys, no screen reader while it is covered (it keeps rendering: a hidden
      // frame may be throttled, and the next step must find it settled)
      if (figSlot) {
        figSlot.inert = true;
        figSlot.setAttribute("aria-hidden", "true");
      }
      if (!stage.isConnected) {
        // the lesson opens on this step: the picture is there from the first paint, no fade
        layer.classList.add("is-on");
        stageBody.classList.add("is-over");
        return;
      }
      // (two frames: the layer is laid out at opacity 0 before it fades in)
      requestAnimationFrame(() => requestAnimationFrame(() => over === layer && !layer.hidden && layer.classList.add("is-on")));
      // (a marker once the figure is fully covered)
      overTimer = window.setTimeout(() => stageBody.classList.add("is-over"), fade);
    } else {
      delete stageBody.dataset.stage;
      stageBody.classList.remove("is-over");
      if (figSlot) {
        figSlot.inert = false;
        figSlot.removeAttribute("aria-hidden");
      }
      if (!over) return;
      const layer = over;
      layer.classList.remove("is-on");
      overTimer = window.setTimeout(() => {
        if (!layer.classList.contains("is-on")) layer.hidden = true;
      }, fade);
    }
  };
  if (lesson.steps?.some((s) => s.stage)) {
    showStageAt(openingStep(lesson));
    disposers.push(() => {
      clearTimeout(overTimer);
      overInst?.destroy();
    });
  }

  const onComplete = () => {
    stage.classList.add("just-done");
    setTimeout(() => stage.classList.remove("just-done"), 1600);
    view.querySelector(".lesson-done-chip")?.removeAttribute("hidden");
  };
  let comp: Companion | null = null;
  // A step's demo card (GuidedStep.demo) opens once that step's acts have played and the figure shows the pose the card
  // belongs with (src/ui/demo.ts whenReady: the label up for velostat), and goes away when the step changes or the
  // learner closes it (× / Escape; a band the figure keeps for it stays until the step changes, so the figure moves only
  // on a step change). A card for a step that labels a part (its `select` act) belongs to that part; any other card
  // belongs to the step's own pose (nothing picked: lesson 2's ring). While the learner has another part picked, the
  // card steps aside and comes back when the step's part (or nothing) is picked again; the figure is told
  // (FigureHost.bandCard), so that part's labels (e.g. an FPC's on the left and its gold-finger label on the right) may
  // use the band from their first frame, while the camera keeps it. The host is created below, once the panel exists.
  let demos: DemoHost | null = null;
  let demoWant: DemoId | null = null;
  let demoPart: string | null = null;
  let cancelDemoWait: (() => void) | null = null;
  const syncDemo = () => {
    cancelDemoWait?.();
    cancelDemoWait = null;
    // the figure keeps its labels out of the band only while the card is in it: nothing (or the step's part) picked
    figure?.bandCard(demoWant ? { part: demoPart } : false);
    const other = Boolean(figure?.picked && figure.picked.id !== demoPart);
    const id = demoWant && !other ? demoWant : null;
    if (!id) return demos?.hide();
    if (demos?.showing === id) return;
    cancelDemoWait = whenReady(id, figure, () => {
      cancelDemoWait = null;
      demos?.show(id);
    });
  };
  const onStep = (k: number, on: boolean) => {
    showWidgetAt(k);
    if (over || lesson.steps?.[k]?.stage) showStageAt(k);
    const step = lesson.steps?.[k];
    demoWant = (on && step?.demo) || null;
    const sel = (Array.isArray(step?.act) ? step.act : step?.act ? [step.act] : []).find((a) => a.name === "select");
    demoPart = demoWant && typeof sel?.arg === "string" ? sel.arg : null;
    // the figure makes room for the card now, with the step's acts (one movement), and gives it back on step exit
    demos?.want(demoWant);
    syncDemo();
  };
  if (figure && lesson.steps?.some((s) => s.demo)) disposers.push(figure.onPick(() => demoWant && syncDemo()));
  disposers.push(() => cancelDemoWait?.());
  let bar: StepsBar | null = null;
  if (lesson.steps?.length) {
    // (a restart also puts the widgets back as they opened: the lesson's widget and a step's stage picture)
    bar = stepsBar(
      lesson,
      figure,
      onComplete,
      onStep,
      () => {
        widget?.reset?.();
        overInst?.reset?.();
      },
      { onShow: (k) => comp?.show(k), onCheck: () => comp?.openCheck() },
    );
    stage.append(bar);
    disposers.push(keepBarInPlace(stage, bar));
  }

  // ---------------------------------------------------------------- the companion (right card) and the head row
  const panel = h("div", { class: "panel" });
  const tables: TableId[] = (["parts", "wiring", "code", "specs"] as TableId[]).filter((id) => (id === "parts" ? lesson.parts : id === "wiring" ? lesson.wiring : id === "code" ? lesson.code : true));
  /** A reference table in the site's language (loc: the lesson's Chinese file over the English). */
  const refHtml = (id: TableId): string => {
    const L = loc(lesson);
    // Parts (Lesson 2.1: what the build needs)
    if (id === "parts" && L.parts)
      return `${L.parts.intro ? `<p class="prose">${L.parts.intro}</p>` : ""}
       <div class="table-wrap"><table class="pin-table parts-table">
         <thead><tr><th scope="col">${t("parts.part")}</th><th scope="col">${t("parts.qty")}</th><th scope="col">${t("parts.note")}</th></tr></thead>
         <tbody>${L.parts.rows
           .map((r) => `<tr><td>${r.name} ${badge(r.badge)}</td><td>${esc(r.qty)}</td><td>${esc(r.note)}${r.src ? `<span class="chips" aria-label="${t("sources.aria")}">${sourceChips(r.src)}</span>` : ""}</td></tr>`)
           .join("")}</tbody>
       </table></div>
       ${L.parts.foot ? `<p class="foot">${L.parts.foot}</p>` : ""}`;
    if (id === "wiring" && L.wiring)
      return `${L.wiring.intro ? `<p class="prose">${L.wiring.intro}</p>` : ""}
       <div class="table-wrap"><table class="pin-table">
         <thead><tr><th scope="col">${t("wiring.from")}</th><th scope="col">${t("wiring.to")}</th><th scope="col">${t("wiring.note")}</th></tr></thead>
         <tbody>${L.wiring.rows
           .map((r) => `<tr><td>${esc(r.from)}</td><td>${esc(r.to)}</td><td>${esc(r.note)} ${badge(r.badge)}</td></tr>`)
           .join("")}</tbody>
       </table></div>
       ${L.wiring.foot ? `<p class="foot">${L.wiring.foot}</p>` : ""}`;
    // Code (the code itself while the code card is away) and its notes
    if (id === "code" && L.code)
      return `${SHOW_CODE_CARD ? "" : codeBlock(L.code)}
       <p class="prose">${t("code.what")}</p>
       <ol class="code-notes">${(L.code.notes ?? []).map((n) => `<li>${n}</li>`).join("")}</ol>`;
    return `${specRows(L.specs)}
    <p class="foot">${t("specs.foot")}
      ${badge("inferred")} ${t("specs.inferred")} · ${badge("illustrative")} ${t("specs.illustrative")} · ${badge("external")} ${t("specs.external")}${L.specs.some((x) => x.badge === "proposed") || L.parts?.rows.some((r) => r.badge === "proposed") ? ` · ${badge("proposed")} ${t("specs.proposed")}` : ""}${t("specs.end")}</p>`;
  };
  comp = companion({
    lesson,
    stage,
    refs: tables,
    refHtml,
    // (a lesson with guided steps: its bar goes there and reports back; a walk: the widget opens that stop and says so)
    goStep: (k) => (bar ? bar.goto(k) : widget?.walkTo?.(k)),
    onDone: onComplete,
    onMode: (m) => bar?.checking(m === "check"),
    atEnd: () => (bar ? bar.atEnd() : false),
  });
  const info = comp.card;
  if (bar) comp.show(bar.current());
  disposers.push(() => comp?.destroy());
  panel.append(info);

  // Try it yourself (away for now: SHOW_CODE_CARD; without it the info card takes the whole column)
  let card: CodeCard | null = null;
  if (SHOW_CODE_CARD && lesson.code) {
    const code = lesson.code;
    const canRun = Boolean(code.run || lesson.widget);
    card = codeCard(lesson, loc(lesson).code ?? code, {
      canRun,
      onRun: (values) => {
        const lines: string[] = [];
        const a = code.run?.(values, ctx);
        if (a) lines.push(...(Array.isArray(a) ? a : [a]));
        const b = widget?.run?.(values);
        if (b) lines.push(...(Array.isArray(b) ? b : [b]));
        // a step that hides the widget (GuidedStep.widget false): the widget still takes the values, and says when it shows them
        if (widget?.run && widgetSlot?.hidden) {
          const next = (lesson.steps ?? []).findIndex((s, k) => k > stepNow && s.widget !== false);
          const name = (lesson.widget ?? "widget").replace(/-/g, " ");
          lines.push(next >= 0 ? t("run.drawsFrom", { name, n: next + 1, title: loc(lesson).steps![next].title }) : t("run.hidden", { name }));
        }
        if (!figure && !widget && !code.run) lines.push(t("run.nothing"));
        return lines;
      },
      // a language switch: the same lines in the new language, from the parts that can say them without running
      onSay: (values) => {
        const lines: string[] = [];
        const add = (x: string | string[] | void) => {
          if (x) lines.push(...(Array.isArray(x) ? x : [x]));
        };
        if (code.run) {
          if (!code.pureRun) return null;
          add(code.run(values, ctx));
        }
        if (widget?.run) {
          if (!widget.say) return null;
          add(widget.say(values));
          if (widgetSlot?.hidden) {
            const next = (lesson.steps ?? []).findIndex((s, k) => k > stepNow && s.widget !== false);
            const name = (lesson.widget ?? "widget").replace(/-/g, " ");
            lines.push(next >= 0 ? t("run.drawsFrom", { name, n: next + 1, title: loc(lesson).steps![next].title }) : t("run.hidden", { name }));
          }
        }
        if (!figure && !widget && !code.run) lines.push(t("run.nothing"));
        return lines;
      },
    });
    panel.append(card.el);
  }

  view.append(comp.head, stage, panel);
  if (lesson.steps?.some((s) => s.demo)) {
    const host = demoHost({ stage, stageBody }, ctx, () => {
      // closed by the learner: stays closed until the step changes (the band stays, and the figure's labels may use it)
      demoWant = null;
      cancelDemoWait?.();
      cancelDemoWait = null;
      figure?.bandCard(false);
    });
    demos = host;
    disposers.push(() => host.destroy());
  }
  // "Details ›" under a part's label in the figure: a floating window over this panel (a bottom sheet when stacked).
  const details = figure ? detailsWindow(panel, figure, lesson) : null;
  if (details) disposers.push(() => details.destroy());

  // A language switch: the words again, in place (the header of this file says what stays).
  disposers.push(
    onLang(() => {
      stage.setAttribute("aria-label", t("lesson.stageAria"));
      comp?.relabel();
      bar?.relabel();
      if (card && lesson.code) card.relabel(loc(lesson).code ?? lesson.code);
      details?.relabel();
      const ws = stageBody.querySelector<HTMLElement>(".widget-slot > .figure-status");
      if (ws && !widget) ws.textContent = t("widget.loading");
    }),
  );

  return () => {
    for (const d of disposers) d();
    card?.destroy();
    widget?.destroy();
    figure?.destroy();
  };
}
