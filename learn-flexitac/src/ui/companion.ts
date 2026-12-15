// The companion: the lesson's right card, which follows the step on show (2026-12-14, after the audit of that month:
// the right panel was an article painted once that never moved with the steps, 19,133 words beside a guided path of
// 1,974, and the quiz sat screens below it).
//   head      above the two cards: the lesson's number and title (the page's h1), one sentence on what the lesson is
//             for (Lesson.goal), and the reference "doors": Whole lesson, Parts, Wiring, Code, Specs
//   steps     every guided step (or stop of a walk, Lesson.walk) is a row; the one on show is open: what to do on the
//             stage (GuidedStep.try), what happens and why (note; the step's old text when it has none), the sentence
//             to keep (keep), and the article's paragraphs that belong to the step, folded ("Read more · N words")
//   check     "Check yourself" at the card's foot on every step: two or three questions (Lesson.check), one at a time.
//             A wrong answer gets a reason that does not give the answer away, and the way back to the step that
//             teaches it. Passing it marks the lesson done.
//   doors     the whole article in the card's place, one section per step; the reference tables
// The article is not copied: its blocks say which step they belong to in the lesson file (data-step="2" on a top-level
// block of `overview`, 1-based; data-covered on one the step's note already says, which then shows only in the whole
// lesson; a heading with data-step makes a fold of its own out of the blocks under it, named by the heading). The
// Chinese article takes the English one's tags by place when the two have the same number of blocks.
// One thing is read in one place: the steps bar under the stage has only the dots and the button.
import { lang, loc, t } from "../i18n";
import { HANDBOOK, LINKS } from "../content/sources";
import { lessonNo, neighbours } from "../lessons";
import { isDone, load, markDone, migrateQuiz, update } from "../state/store";
import type { CheckItem, Lesson, StageLine } from "../types";
import { enhanceDfns } from "./dfn";
import { esc, h } from "./dom";
import { icon } from "./icons";
import { quiz } from "./quiz";

export type RefId = "lesson" | "parts" | "wiring" | "code" | "specs";
export type CompanionMode = "steps" | "check" | "ref";

export interface CompanionHost {
  lesson: Lesson;
  /** The stage card: a step's hidden lines (GuidedStep.hide) are classes on it. */
  stage: HTMLElement;
  /** The reference tables this lesson has, in order, and each one's HTML in the site's language. */
  refs: Exclude<RefId, "lesson">[];
  refHtml(id: Exclude<RefId, "lesson">): string;
  /** Show step k on the stage (the steps bar goes there, or the walk's widget opens that stop). */
  goStep(k: number): void;
  /** The Check was passed just now (the lesson is marked done already). */
  onDone(): void;
  /** The card changed between the steps, the check and a reference (the steps bar marks its check dot). */
  onMode?(mode: CompanionMode): void;
  /** The stage's own button reads "Next lesson" now (the last step, shown). */
  atEnd?(): boolean;
}

export interface Companion {
  /** Goes above the stage and the card. */
  head: HTMLElement;
  /** The right card. */
  card: HTMLElement;
  /** Step k is on show on the stage. */
  show(k: number): void;
  openCheck(): void;
  /** The words again, after a language switch (the step, the open folds, the question and the answers stay). */
  relabel(): void;
  destroy(): void;
}

const STAGE_LINES: StageLine[] = ["demo-extra", "rl-cap", "pcb-hint"];
const REF_ICON: Record<RefId, Parameters<typeof icon>[0]> = { lesson: "book", parts: "tools", wiring: "cable", code: "byte", specs: "ruler" };
const REF_LABEL = { parts: "tab.parts", wiring: "tab.wiring", code: "tab.code", specs: "tab.specs" } as const;

/** Words in English, characters in Chinese (a Latin word inside Chinese counts as one). */
export function countWords(s: string): number {
  return (s.match(/[㐀-鿿]/g) ?? []).length + (s.replace(/[㐀-鿿]/g, " ").match(/[A-Za-z0-9][A-Za-z0-9'’.×\-/]*/g) ?? []).length;
}
/** A number stays on the line of its unit, and "2 × 2" stays in one piece. */
const nb = (x: string | undefined): string =>
  (x ?? "").replace(/(\d)\s(?=(?:mm|µm|V|kΩ|Ω|MΩ|ms|min|s|Hz|px)(?![A-Za-z]))/g, "$1 ").replace(/(\d+)\s×\s(\d+)/g, "$1 × $2");
const plain = (el: Element): string => (el.textContent ?? "").replace(/\s+/g, " ").trim();
const isHead = (el: Element): boolean => /^H[1-6]$/.test(el.tagName);

interface Block {
  el: HTMLElement;
  head: boolean;
  /** 0-based step the block belongs to, or null (only in the whole lesson, under "Also in this lesson"). */
  step: number | null;
  /** The step's note says it: not in Read more. */
  covered: boolean;
  /** The place of the tagged heading the block sits under (a fold of its own), or null (the step's "Read more"). */
  fold: number | null;
}

function parse(html: string): HTMLElement[] {
  const d = document.createElement("div");
  d.innerHTML = html ?? "";
  let els = [...d.children] as HTMLElement[];
  if (els.length === 1 && els[0].tagName === "DIV" && els[0].children.length > 1) els = [...els[0].children] as HTMLElement[];
  return els;
}

/** The article of the lesson in the site's language, as blocks with their steps. */
function articleBlocks(lesson: Lesson): Block[] {
  const en = parse(lesson.overview);
  const L = loc(lesson);
  const cur = L === lesson ? en : parse(L.overview);
  // the Chinese article: the English one's tags by place (the same blocks in the same order), else its own
  const byPlace = cur !== en && cur.length === en.length && !cur.some((e) => e.dataset.step);
  if (import.meta.env.DEV && cur !== en && cur.length !== en.length && en.some((e) => e.dataset.step))
    console.warn(`companion: ${lesson.id}: the Chinese article has ${cur.length} blocks, the English ${en.length}; its paragraphs cannot take the English steps by place`);
  let fold: number | null = null;
  let foldStep: number | null = null;
  return cur.map((el, i) => {
    const src = byPlace ? en[i] : el;
    const head = isHead(el);
    const n = Number(src.dataset.step);
    const own = src.dataset.step && Number.isInteger(n) && n > 0 ? n - 1 : null;
    if (head) {
      fold = own !== null ? i : null;
      foldStep = own;
    }
    return { el, head, step: own ?? (head ? null : foldStep), covered: src.hasAttribute("data-covered"), fold: head ? fold : own !== null ? null : fold };
  });
}

/** A block as it is shown under its step: a bold run-in label that opens a paragraph goes (the step's title, or the
 *  fold's, says it; the author's rule of 2026-11-09: no bold run-in labels), and the tags that placed it. */
function shown(b: Block, strip: boolean): string {
  const c = b.el.cloneNode(true) as HTMLElement;
  c.removeAttribute("data-step");
  c.removeAttribute("data-covered");
  if (strip && c.tagName === "P") {
    const first = [...c.childNodes].find((x) => x.nodeType !== 3 || (x.textContent ?? "").trim());
    if (first && first.nodeType === 1 && /^(STRONG|B)$/.test((first as Element).tagName)) {
      const label = (first.textContent ?? "").trim();
      if (label.length <= 64 && /[.:。：？?]$/.test(label)) {
        first.remove();
        if (c.firstChild?.nodeType === 3) c.firstChild.textContent = (c.firstChild.textContent ?? "").replace(/^\s+/, "");
      }
    }
  }
  return c.outerHTML;
}

export function companion(host: CompanionHost): Companion {
  const { lesson } = host;
  const L = () => loc(lesson);
  /** The rows: the guided steps, or the stops of a walk. */
  const stops = () => (lesson.steps?.length ? L().steps! : (L().walk ?? [])) as { title: string; text?: string; try?: string; note?: string; keep?: string; hide?: StageLine[] }[];
  /** What row k is numbered: a guided step's place; a walk stop's own number on the stage, which it may not have (then
   *  the row shows a dot and goes by its title alone). */
  const noOf = (k: number): string => (lesson.steps?.length ? String(k + 1) : (lesson.walk?.[k]?.no ?? ""));
  const n = (lesson.steps?.length ? lesson.steps : (lesson.walk ?? [])).length;
  const hasStops = n > 0;

  // The Check: the lesson's own choice of questions, else its first three.
  migrateQuiz(lesson.id, lesson.quizDropped);
  const nQuiz = lesson.quiz?.length ?? 0;
  const checkItems = (): CheckItem[] => {
    const own = (L().check ?? []).filter((c) => c.q >= 0 && c.q < nQuiz);
    return own.length ? own : Array.from({ length: Math.min(3, nQuiz) }, (_, i) => ({ q: i, step: -1, whyNot: "" }));
  };
  const nCheck = checkItems().length;
  const inCheck = new Set(checkItems().map((c) => c.q));
  const rest = Array.from({ length: nQuiz }, (_, i) => i).filter((i) => !inCheck.has(i));
  const saved = (q: number): number | null => load().quiz[lesson.id]?.[q] ?? null;
  const solved = (i: number): boolean => {
    const c = checkItems()[i];
    return saved(c.q) === lesson.quiz![c.q].answer;
  };
  const passed = () => nCheck > 0 && checkItems().every((_, i) => solved(i));

  let cur = 0;
  let mode: CompanionMode = hasStops ? "steps" : "ref";
  let ref: RefId = "lesson";
  let qi = 0;
  /** The answer picked for the question on show in this visit (a wrong one stays up until another is picked). */
  let picked: number | null = null;
  const openMore = new Set<string>();

  // ------------------------------------------------------------------ the pieces
  const head = h("header", { class: "lesson-head" });
  const card = h("section", { class: "card info-card cp", "aria-label": t("lesson.panelAria") });
  const main = h("div", { class: "cp-main", tabindex: "0" });
  const foot = h("div", { class: "cp-foot" });
  const fadeTop = h("div", { class: "cp-fade cp-fade-top", "aria-hidden": "true" });
  const fadeEnd = h("div", { class: "cp-fade cp-fade-end", "aria-hidden": "true" });
  card.append(main, fadeTop, fadeEnd, foot);
  const updFade = () => {
    card.classList.toggle("is-clipped", main.scrollHeight - main.scrollTop - main.clientHeight > 4);
    card.classList.toggle("is-scrolled", main.scrollTop > 2);
  };
  main.addEventListener("scroll", updFade, { passive: true });
  const ro = new ResizeObserver(updFade);
  ro.observe(main);

  let blocks: Block[] = [];
  let articleWords = 0;
  const readBlocks = () => {
    blocks = articleBlocks(lesson);
    articleWords = blocks.reduce((s, b) => s + countWords(plain(b.el)), 0);
  };
  const wordsOf = (bs: Block[]) => bs.reduce((s, b) => s + countWords(plain(b.el)), 0);
  const tagged = () => blocks.some((b) => b.step !== null);

  // ------------------------------------------------------------------ head
  const paintHead = () => {
    const l = L();
    const goal = l.goal ?? l.lede.replace(/<[^>]*>/g, "");
    const door = (id: RefId, label: string, extra = "") =>
      `<button type="button" class="door" data-act="ref" data-ref="${id}" aria-pressed="${mode === "ref" && ref === id}">${icon(REF_ICON[id])}<span>${label}</span>${extra}</button>`;
    head.innerHTML = `
      <div class="lesson-head-l">
        <h1 class="lesson-title"><span class="lesson-no" aria-hidden="true">${lessonNo(lesson)}</span><span class="lesson-title-text"><span class="visually-hidden">${t("lesson.noTitle", { no: lessonNo(lesson) })}</span>${esc(l.title)}</span>${
          lesson.status === "draft" ? `<span class="badge badge-draft">${t("badge.draft")}</span>` : ""
        }<span class="lesson-done-chip" ${isDone(lesson.id) ? "" : "hidden"}>${icon("check")}<span>${t("state.done")}</span></span></h1>
        <p class="lesson-goal" title="${esc(goal)}">${nb(esc(goal))}</p>
      </div>
      <nav class="doors" aria-label="${t("cp.refsAria")}">
        ${hasStops && articleWords ? door("lesson", t("cp.whole"), `<span class="door-n">${t("cp.words", { n: articleWords })}</span>`) : ""}
        ${host.refs.map((id) => door(id, t(REF_LABEL[id]))).join("")}
      </nav>`;
  };

  // ------------------------------------------------------------------ steps
  const foldsOf = (k: number): { key: string; label: string; bs: Block[] }[] => {
    const out: { key: string; label: string; bs: Block[] }[] = [];
    const mainBs = blocks.filter((b) => b.step === k && b.fold === null && !b.head && !b.covered);
    if (mainBs.length) out.push({ key: `${k}:m`, label: t("cp.more", { n: wordsOf(mainBs) }), bs: mainBs });
    blocks.forEach((hb, i) => {
      if (!hb.head || hb.step !== k || hb.fold !== i) return;
      const bs = blocks.filter((b) => b.fold === i && !b.head && !b.covered);
      if (bs.length) out.push({ key: `${k}:${i}`, label: t("cp.moreSec", { title: esc(plain(hb.el)), n: wordsOf(bs) }), bs });
    });
    return out;
  };
  const stepBody = (k: number): string => {
    const s = stops()[k];
    const note = s.note ?? s.text ?? "";
    return `<div class="cp-body">
      ${s.try ? `<p class="cp-try"><span class="cp-try-ico" role="img" aria-label="${t("cp.tryAria")}">${icon("touch")}</span><span>${nb(s.try)}</span></p>` : ""}
      <div class="cp-note">${nb(note)}</div>
      ${s.keep ? `<p class="cp-keep">${nb(s.keep)}</p>` : ""}
      ${foldsOf(k)
        .map((f) => {
          const open = openMore.has(f.key);
          return `<div class="cp-more${open ? " is-open" : ""}">
            <button type="button" class="cp-more-btn" data-act="more" data-key="${f.key}" aria-expanded="${open}"><span>${open ? t("cp.less") : f.label}</span>${icon("chevron")}</button>
            ${open ? `<div class="cp-more-body prose">${f.bs.map((b) => shown(b, true)).join("")}</div>` : ""}
          </div>`;
        })
        .join("")}
    </div>`;
  };
  const paintSteps = () => {
    const reached = lesson.steps?.length ? (load().steps[lesson.id] ?? 0) : cur;
    main.innerHTML = `<ol class="cp-track${n > 6 ? " is-long" : ""}">${stops()
      .map((s, k) => {
        const open = k === cur;
        return `<li class="cp-row${open ? " is-open" : ""}${k < reached && !open ? " is-done" : ""}">
          <button type="button" class="cp-row-head" data-act="go" data-k="${k}"${open ? ' aria-current="step"' : ""} aria-label="${esc(noOf(k) ? t("steps.dot", { k: noOf(k), title: s.title }) : s.title)}"><span class="cp-num mono${noOf(k) ? "" : " is-dot"}" aria-hidden="true">${noOf(k)}</span><span class="cp-row-title">${esc(s.title)}</span></button>
          ${open ? stepBody(k) : ""}
        </li>`;
      })
      .join("")}</ol>`;
  };

  // ------------------------------------------------------------------ the check
  const paintCheck = () => {
    const items = checkItems();
    const c = items[qi];
    const q = L().quiz![c.q];
    const a = picked ?? (solved(qi) ? q.answer : null);
    const right = a === q.answer;
    const pips = items.map((_, i) => `<span class="cp-pip${solved(i) ? " is-ok" : ""}${i === qi ? " is-cur" : ""}"></span>`).join("");
    const stop = c.step >= 0 ? stops()[c.step] : undefined;
    const lastQ = qi === nCheck - 1;
    const nextOpen = items.findIndex((_, i) => !solved(i));
    let fb = "";
    if (a !== null && right)
      fb = `<div class="cp-fb is-right" role="status"><p>${t("quiz.right")} ${q.why}</p>${
        passed()
          ? `<p class="cp-done">${icon("check")}<span>${t(!neighbours(lesson).next ? "cp.doneLast" : host.atEnd?.() ? "cp.doneNext" : "cp.done")}</span></p>${
              neighbours(lesson).next ? "" : `<p class="cp-next">${t("cp.whatNext", { doc: HANDBOOK, hw: LINKS.HW_REPO, py: LINKS.PYFLEXITAC })}</p>`
            }`
          : `<button type="button" class="cp-btn" data-act="nextq" data-to="${lastQ ? nextOpen : qi + 1}"><span>${t("cp.nextQ")}</span>${icon("chevron")}</button>`
      }</div>`;
    else if (a !== null)
      fb = `<div class="cp-fb is-wrong" role="status"><p>${c.whyNot ? nb(c.whyNot) : t("quiz.wrong")}</p>${
        stop ? `<button type="button" class="cp-btn" data-act="again" data-k="${c.step}"><span>${noOf(c.step) ? t("cp.again", { k: noOf(c.step), title: esc(stop.title) }) : t("cp.againBare", { title: esc(stop.title) })}</span>${icon("chevron")}</button>` : ""
      }</div>`;
    main.innerHTML = `<div class="cp-quiz">
      <div class="cp-qhead"><h2 class="cp-qtitle">${t("cp.check")}</h2><span class="cp-qmeta">${t("cp.qOf", { i: qi + 1, n: nCheck })}</span><span class="cp-pips" aria-hidden="true">${pips}</span></div>
      <p class="cp-q" id="cp-q">${esc(q.q)}</p>
      <div class="cp-choices" role="group" aria-labelledby="cp-q">${q.choices
        .map((ch, j) => {
          const st = a === j ? (right ? " is-right" : " is-wrong") : "";
          const mark = a === j ? `<span class="cp-mark" aria-hidden="true">${icon(right ? "check" : "close")}</span>` : `<span class="cp-letter mono" aria-hidden="true">${"abcdef"[j]}</span>`;
          return `<button type="button" class="cp-choice${st}" data-act="pick" data-j="${j}" aria-pressed="${a === j}">${mark}<span>${esc(ch)}</span></button>`;
        })
        .join("")}</div>${fb}</div>`;
  };

  // ------------------------------------------------------------------ the whole lesson, and the reference tables
  let moreQs: HTMLElement | null = null;
  const paintLesson = () => {
    const l = L();
    const secs: { title: string; bs: Block[]; k: number }[] = [];
    if (tagged())
      stops().forEach((s, k) => {
        let bs = blocks.filter((b) => b.step === k);
        // (the article's own heading that only repeats the step's title: the section's title says it already)
        const same = (x: string) => x.replace(/\s+/g, " ").trim().toLowerCase();
        if (bs[0]?.head && same(bs[0].el.textContent ?? "") === same(s.title)) bs = bs.slice(1);
        if (bs.length) secs.push({ title: noOf(k) ? t("cp.step", { k: noOf(k), title: esc(s.title) }) : esc(s.title), bs, k });
      });
    // (what no step claims; a heading stays only if the block under it stays)
    const others = blocks.filter((b, i) => b.step === null && (!b.head || (blocks[i + 1]?.step === null && !blocks[i + 1].head)));
    const lede = hasStops && l.goal ? `<p class="cp-lede">${l.lede}</p>` : "";
    main.innerHTML = `<div class="cp-lesson">${lede}${secs
      .map((s) => `<section class="cp-sec is-step${s.k === cur ? " is-cur" : ""}"><h2 class="cp-sec-title">${s.title}</h2><div class="prose">${s.bs.map((b) => shown(b, true)).join("")}</div></section>`)
      .join("")}${
      others.length ? `<section class="cp-sec">${secs.length ? `<h2 class="cp-sec-title">${t("cp.also")}</h2>` : ""}<div class="prose">${others.map((b) => shown(b, false)).join("")}</div></section>` : ""
    }</div>`;
    if (rest.length) {
      moreQs = quiz(lesson, { only: rest, title: t("cp.moreQs") });
      main.firstElementChild!.append(moreQs);
    }
    const at = main.querySelector<HTMLElement>(".cp-sec.is-cur");
    main.scrollTop = at ? at.offsetTop - 14 : 0;
  };
  const paintRef = () => {
    main.innerHTML = `<div class="cp-ref" data-ref="${ref}">${host.refHtml(ref as Exclude<RefId, "lesson">)}</div>`;
    main.scrollTop = 0;
  };

  // ------------------------------------------------------------------ foot
  const paintFoot = () => {
    const back = hasStops ? (noOf(cur) ? t("cp.back", { k: noOf(cur) }) : t("cp.backBare")) : "";
    if (mode !== "steps" && hasStops) {
      const meta = mode === "ref" && ref === "lesson" ? `<span class="cp-meta">${t("cp.words", { n: articleWords })} · ${t("cp.minutes", { m: Math.max(1, Math.round(articleWords / (lang() === "zh" ? 400 : 200))) })}</span>` : "";
      foot.className = "cp-foot is-back";
      foot.innerHTML = `<button type="button" class="cp-back" data-act="back">${icon("chevron")}<span>${back}</span></button>${meta}`;
      return;
    }
    if (!nCheck) {
      foot.className = "cp-foot";
      foot.innerHTML = "";
      foot.hidden = true;
      return;
    }
    foot.hidden = false;
    const done = passed();
    const last = !done && hasStops && cur === n - 1;
    foot.className = `cp-foot is-check${last ? " is-last" : ""}${done ? " is-passed" : ""}`;
    foot.innerHTML = `<button type="button" class="cp-check-btn" data-act="check">
      <span class="cp-check-ico" aria-hidden="true">${icon("check")}</span>
      <span class="cp-check-txt"><span class="cp-check-title">${t("cp.check")}</span><span class="cp-check-sub">${done ? t("cp.checkPassed", { n: nCheck }) : t(last ? "cp.checkSubLast" : "cp.checkSub", { n: nCheck })}</span></span>
      <span class="cp-check-go" aria-hidden="true">${last ? `<span class="cp-start">${t("cp.start")}</span>` : ""}${icon("chevron")}</span>
    </button>`;
  };

  // ------------------------------------------------------------------ all
  let offDfns: (() => void) | null = null;
  const paint = () => {
    card.dataset.mode = mode;
    card.setAttribute("aria-label", t("lesson.panelAria"));
    moreQs = null;
    paintHead();
    if (mode === "check") paintCheck();
    else if (mode === "ref") ref === "lesson" ? paintLesson() : paintRef();
    else paintSteps();
    paintFoot();
    // say it once: the lines on the stage that the note on show already says
    const hide = mode === "steps" ? (stops()[cur]?.hide ?? lesson.steps?.[cur]?.hide ?? []) : [];
    for (const name of STAGE_LINES) host.stage.classList.toggle(`hide-${name}`, hide.includes(name));
    offDfns?.();
    offDfns = enhanceDfns(card);
    requestAnimationFrame(updFade);
  };
  const setMode = (m: CompanionMode, r: RefId = ref) => {
    const was = mode;
    mode = m;
    ref = r;
    paint();
    if (was !== m) host.onMode?.(m);
  };
  /** Back on the steps after the stage was asked to go to one (it says so itself, through show(), only when the step
   *  changed: the step already on show, or a gated step that refused, says nothing). */
  const toSteps = () => {
    if (mode !== "steps") setMode("steps");
  };
  const openCheck = () => {
    if (!nCheck) return;
    const open = checkItems().findIndex((_, i) => !solved(i));
    qi = open >= 0 ? open : 0;
    picked = null;
    setMode("check");
    main.scrollTop = 0;
  };
  const pick = (j: number) => {
    const c = checkItems()[qi];
    const q = lesson.quiz![c.q];
    picked = j;
    update((s) => {
      const a = (s.quiz[lesson.id] ??= []);
      while (a.length < nQuiz) a.push(null);
      a[c.q] = j;
    });
    const justPassed = j === q.answer && passed() && markDone(lesson.id);
    paint();
    if (justPassed) host.onDone();
  };

  const onClick = (e: Event) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-act]");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "go") {
      const k = Number(b.dataset.k);
      if (k === cur && mode === "steps") return;
      host.goStep(k);
      toSteps();
    } else if (act === "more") {
      const key = b.dataset.key!;
      const opening = !openMore.has(key);
      opening ? openMore.add(key) : openMore.delete(key);
      paint();
      // the open row's title at the top of the card, so the text that came has the room
      if (opening) {
        const row = main.querySelector<HTMLElement>(".cp-row.is-open");
        if (row) main.scrollTop = Math.max(0, row.offsetTop - 8);
      }
      main.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
    } else if (act === "check") openCheck();
    else if (act === "pick") pick(Number(b.dataset.j));
    else if (act === "nextq") {
      qi = Math.max(0, Math.min(nCheck - 1, Number(b.dataset.to)));
      picked = null;
      paint();
      main.scrollTop = 0;
    } else if (act === "again") {
      host.goStep(Number(b.dataset.k));
      toSteps();
    } else if (act === "back") setMode("steps");
    else if (act === "ref") {
      const r = b.dataset.ref as RefId;
      if (mode === "ref" && ref === r && hasStops) setMode("steps");
      else setMode("ref", r);
    }
  };
  head.addEventListener("click", onClick);
  card.addEventListener("click", onClick);

  readBlocks();
  paint();

  return {
    head,
    card,
    show(k) {
      if (k < 0 || k >= n) return;
      const moved = k !== cur;
      cur = k;
      // the stage moved on: the card follows it (out of the check or a reference, back to the steps)
      if (moved && mode !== "steps") return setMode("steps");
      paint();
      if (moved) {
        const row = main.querySelector<HTMLElement>(".cp-row.is-open");
        if (row && (row.offsetTop < main.scrollTop || row.offsetTop + row.offsetHeight > main.scrollTop + main.clientHeight)) main.scrollTop = Math.max(0, row.offsetTop - 8);
      }
    },
    openCheck,
    relabel() {
      const at = main.scrollTop;
      readBlocks();
      paint();
      main.scrollTop = at;
    },
    destroy() {
      offDfns?.();
      ro.disconnect();
      for (const name of STAGE_LINES) host.stage.classList.remove(`hide-${name}`);
    },
  };
}
