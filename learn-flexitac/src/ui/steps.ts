// Guided steps under the stage. A step has a pose (`act`: played when the learner reaches the step) and may have a
// "Show me" (`show`: a scripted press, the pad taken apart) that plays once the step is in its pose.
//   button   "Show me"   the step is not reached yet (its pose, then its show) or it is reached and has a show left
//            "Next step" moves on: reaches the next step (plays its pose)
//            "Next lesson"  the last step, shown: a solid ink button (unlike the lesson colour of the buttons
//                          before it) that opens the next lesson; "Done", disabled, after the course's last lesson (once its Check is passed; "Check yourself" until then)
//                          (2026-11-15, user, with the lesson strip removed)
// Reaching every step marks the lesson seen, not done (2026-12-14: done is passing the lesson's Check; a lesson without
// questions is still done here). Jumping to step k (its dot) replays the poses of steps 1..k so the figure lands in
// the same pose no matter where you start; shows are never replayed.
// A first step marked `start` is the lesson's starting pose (lesson.figure.initial puts the figure there): the lesson
// always opens on it, already reached, and the restart button comes back to it (lesson 1: "On a robot"; lesson 2:
// "Squeeze the Velostat"; lesson 3: "The reading board"; lesson 4: "Plug in the pad").
// A lesson without one resumes where the learner left off, but a lesson whose steps were all done opens on step 1 again
// (2026-10-25, user: "I entered lesson 4 and it went straight to step 4"): coming back to a finished lesson starts it
// over, never on its last step with the figure still at its starting pose.
// The bar has no words of its own since 2026-12-14: a step is read in one place, the companion beside the stage
// (src/ui/companion.ts), which follows the bar (hooks.onShow) and can move it (goto). The bar is one row: the dots, a
// dashed dot for the lesson's Check after them (hooks.onCheck), and the button. The Show me / Next step / Done button
// keeps the width of its widest label, so the bar is the same in every step and never resizes the figure above it.
// onStep(k, on) reports every time a step is reached (on = true, including the start step when the bar is built and on
// restart) and a restart onto a step that is not reached yet (on = false): the lesson view uses it for a step's demo
// card (src/ui/demo.ts).
// The words (each step's title and text, the button labels) are in the site's language: the bar's relabel() paints them
// again after a language switch and keeps everything else (the step on show, its pose, a Show me in progress).
// A gated step (GuidedStep.gate; Lesson 1.4 step 1, 2026-12-13, user: "Next step" went straight to the test, so nobody
// put the sensor together) holds the learner until the lesson's widget says its own task is done (hold(), from
// WidgetCtx.hold). While it holds, "Next step" is drawn locked (an outline and a lock, not the lesson colour: the thing
// to do is on the stage, not this button). It can still be pressed: it then stays where it is, shakes once, and the
// widget's words on what is still to do take the step text's place, with the widget's own way to get on with it beside
// them (the bench's Hint); the widget is told, so it can point at the work (StepHold.nudge). The dots of the steps
// after it do the same. When the widget lifts the hold the button turns back into "Next step" and a ring goes out from
// it. The words show in the bar's middle, between the dots and the button.
import { loc, t } from "../i18n";
import type { FigAct, Lesson, StepHold } from "../types";
import type { FigureHost } from "../figure/FigureHost";
import { lessonNo, neighbours } from "../lessons";
import { isDone, load, markDone, markSeen, migrateSteps, update } from "../state/store";
import { h } from "./dom";
import { icon } from "./icons";

const asList = (a: FigAct | FigAct[] | undefined): FigAct[] => (a ? (Array.isArray(a) ? a : [a]) : []);
const onwardLabel = () => `<span>${t("steps.nextLesson")}</span>${icon("chevron")}`;
const goLabels = (onward: boolean, toCheck = false) => ({
  show: `${icon("play")}<span>${t("steps.show")}</span>`,
  next: `<span>${t("steps.next")}</span>${icon("chevron")}`,
  // (a gated step whose task is not done yet)
  held: `${icon("lock")}<span>${t("steps.next")}</span>`,
  // (the course's last lesson has no next lesson: its last step leads to the Check until that is passed)
  done: onward
    ? onwardLabel()
    : toCheck
      ? `<span>${t("cp.check")}</span>${icon("chevron")}`
      : `${icon("check")}<span>${t("steps.done")}</span>`,
});
const onwardAria = (next: Lesson) => t("steps.nextLessonAria", { no: lessonNo(next), title: loc(next).title });

/** The way on to the lesson after this one, as the steps bar's last button looks (null after the course's last). */
export function nextLessonButton(lesson: Lesson): HTMLAnchorElement | null {
  const { next } = neighbours(lesson);
  if (!next) return null;
  return h("a", { class: "btn-primary btn-next-lesson", href: `#/lesson/${next.id}`, "aria-label": onwardAria(next) }, onwardLabel());
}

/** The guided-steps bar; relabel() paints its words again in the site's language, next() moves on to the next step as
 *  its "Next step" button does (a widget's own way on: WidgetCtx.nextStep), hold() is the lesson's widget saying what
 *  is still to do on a gated step, or null once the learner may go on (WidgetCtx.hold). */
export type StepsBar = HTMLElement & {
  relabel(): void;
  next(): void;
  hold(why: StepHold | null): void;
  /** Go to step k as its dot does (the companion's row, or the Check's "Look again at step k"). */
  goto(k: number): void;
  /** The step on show (0-based). */
  current(): number;
  /** The button reads "Next lesson" (or "Done"): the last step, shown. */
  atEnd(): boolean;
  /** The companion is on the lesson's Check: the check dot is the current one. */
  checking(on: boolean): void;
};

/** What the lesson view hears from the bar besides onStep: the step on show changed (every change, reached or not);
 *  the check dot was pressed. */
export interface StepsHooks {
  onShow?(k: number): void;
  onCheck?(): void;
}

/** An old link that leads to one step of a lesson (src/state/store.ts MOVED_STEP: Lesson 1.3's heatmap is now 1.4's
 *  step 2): the lesson opens on that step this once, instead of where it would. Set by the router before it renders the
 *  lesson, and again (or cleared) on every route. */
let openOn: { id: string; k: number } | null = null;
export function openLessonOn(id: string | null, k = 0): void {
  openOn = id ? { id, k } : null;
}

/** The step a lesson opens on: the step an old link leads to; its start step; else where the learner left off (after
 *  migrateSteps), or step 1 again once every step was done. */
export function openingStep(lesson: Lesson): number {
  const steps = lesson.steps ?? [];
  if (!steps.length) return 0;
  if (openOn?.id === lesson.id && openOn.k < steps.length) return openOn.k;
  if (steps[0].start) return 0;
  migrateSteps(lesson.id, lesson.stepsAdded, steps.length);
  const n = Math.floor(Number(load().steps[lesson.id]) || 0);
  return n >= steps.length ? 0 : Math.max(0, n);
}

export function stepsBar(
  lesson: Lesson,
  figure: FigureHost | null,
  onComplete: () => void,
  onStep?: (k: number, on: boolean) => void,
  /** The restart button was pressed (after the figure's reset acts, before the first step is reported again): the lesson
   *  view resets its widgets (WidgetInstance.reset). */
  onRestart?: () => void,
  hooks: StepsHooks = {},
): StepsBar {
  const steps = lesson.steps ?? [];
  /** The steps' words in the site's language (same steps, same order). */
  const words = () => loc(lesson).steps ?? steps;
  // progress saved before a step was inserted (Lesson.stepsAdded) is moved onto the same steps first
  migrateSteps(lesson.id, lesson.stepsAdded, steps.length);
  const el = h("section", { class: "steps", "aria-label": t("steps.aria") }) as StepsBar;
  const startStep = Boolean(steps[0]?.start);
  const hasShow = (k: number) => Boolean(steps[k]?.show?.length);
  // A start step: always open on it (the figure is in its pose). Otherwise resume where the learner left off (step 1
  // once every step was done).
  let i = openingStep(lesson);
  /** The current step's pose is on the figure. */
  let reachedNow = startStep;
  /** Its show has played (or it has none). */
  let shown = reachedNow && !hasShow(i);
  // Resuming mid-way: the first Show me replays the earlier steps too.
  let fresh = i > 0;
  // A gated step holds from the start, before the lesson's widget has loaded and said anything (its words come with
  // its first hold(); the lesson view lifts the hold if the widget cannot load). No widget, no gate.
  const gated = Boolean(lesson.widget) && steps.some((s) => s.gate);
  let hold: StepHold | null = gated ? { text: "" } : null;
  /** The widget itself has said "not yet" at least once (so a hold lifted later is news, and is shown as such). */
  let heldByWidget = false;
  /** The learner asked to go on while held: the words on what is still to do stay up until the hold lifts or the step
   *  changes. */
  let asked = false;
  const heldAt = (k: number) => Boolean(hold && steps[k]?.gate);
  /** The first step from `from` up to (not including) `to` that still holds the learner, or -1. */
  const blockAt = (from: number, to: number) => {
    for (let k = from; k < to; k++) if (heldAt(k)) return k;
    return -1;
  };

  el.innerHTML = `
    <div class="steps-dots" role="list" aria-label="${t("steps.dotsAria")}">
      ${words().map((s, k) => `<button type="button" role="listitem" class="step-dot" data-k="${k}" aria-label="${t("steps.dot", { k: k + 1, title: s.title })}"><span class="mono">${k + 1}</span></button>`).join("")}
      ${lesson.quiz?.length ? `<button type="button" role="listitem" class="step-dot step-check" data-check aria-label="${t("cp.check")}" title="${t("cp.check")}">${icon("check")}</button>` : ""}
    </div>
    <div class="steps-body" aria-live="polite">
      <div class="steps-textbox">
        ${gated ? `<p class="steps-hold" role="status" aria-hidden="true"><span class="steps-hold-icon">${icon("lock")}</span><span class="steps-hold-text"></span><button type="button" class="steps-hold-act" hidden></button></p>` : ""}
      </div>
    </div>
    <div class="steps-actions">
      <button type="button" class="btn-ghost" data-restart title="${t("steps.restart")}" aria-label="${t("steps.restart")}">${icon("reset")}</button>
      <button type="button" class="btn-primary" data-go></button>
    </div>`;

  const go = el.querySelector<HTMLButtonElement>("[data-go]")!;
  const textbox = el.querySelector<HTMLElement>(".steps-textbox")!;
  const holdEl = el.querySelector<HTMLElement>(".steps-hold");
  const holdText = el.querySelector<HTMLElement>(".steps-hold-text");
  const holdAct = el.querySelector<HTMLButtonElement>(".steps-hold-act");
  const { next: nextLesson } = neighbours(lesson);
  const holdWords = () => hold?.text || t("steps.held");

  const reached = () => load().steps[lesson.id] ?? 0;
  let shownStep = -1;
  let checking = false;
  /** The button's label now: "show" | "next" | "held" | "done". */
  let label = "show";
  const paint = () => {
    const last = i === steps.length - 1;
    // all three labels share the button's grid cell (only the current one is visible), so the button keeps one width
    // and the step text beside it never rewraps when the label changes
    const plain = !reachedNow || !shown ? "show" : last ? "done" : "next";
    // (the step's own task is not done: "Next step" is locked)
    const heldNow = plain === "next" && heldAt(i);
    const cur = heldNow ? "held" : plain;
    label = cur;
    const toCheck = !nextLesson && Boolean(lesson.quiz?.length && hooks.onCheck) && !isDone(lesson.id);
    const labels = goLabels(Boolean(nextLesson), toCheck);
    go.innerHTML = (Object.keys(labels) as (keyof typeof labels)[])
      .map((k) => `<span class="go-label${k === cur ? "" : " go-sizer"}"${k === cur ? "" : ' aria-hidden="true"'}>${labels[k]}</span>`)
      .join("");
    const onward = cur === "done" && Boolean(nextLesson);
    go.disabled = cur === "done" && !nextLesson && !toCheck;
    go.classList.toggle("btn-next-lesson", onward);
    if (onward) go.setAttribute("aria-label", onwardAria(nextLesson!));
    else if (heldNow) go.setAttribute("aria-label", t("steps.heldAria", { why: holdWords() }));
    else go.removeAttribute("aria-label");
    // locked, but still a button to press: pressing it says why (aria-disabled, not disabled)
    go.classList.toggle("is-held", heldNow);
    if (heldNow) {
      go.setAttribute("aria-disabled", "true");
      go.title = holdWords();
    } else {
      go.removeAttribute("aria-disabled");
      go.removeAttribute("title");
    }
    if (holdEl && holdText && holdAct) {
      // the words always keep their room (so the bar keeps its height); they show once the learner has asked to go on.
      // A lifted hold leaves the last words where they are, unseen: the room they keep stays the same
      const on = heldNow && asked;
      if (hold) {
        if (holdText.textContent !== holdWords()) holdText.textContent = holdWords();
        const act = hold.action;
        holdAct.hidden = !act;
        if (act && holdAct.textContent !== act.label) holdAct.textContent = act.label;
      }
      textbox.classList.toggle("is-held", on);
      el.classList.toggle("has-hold", on);
      holdEl.setAttribute("aria-hidden", String(!on));
      holdAct.tabIndex = on ? 0 : -1;
    }
    for (const d of el.querySelectorAll<HTMLElement>(".step-dot[data-k]")) {
      const k = Number(d.dataset.k);
      // (while the companion is on the Check, the check dot is the current one and this step's dot is only "done")
      d.classList.toggle("is-current", k === i && !checking);
      d.classList.toggle("is-done", k < reached() || (k === i && checking));
      d.classList.toggle("is-locked", k > i && blockAt(i, k) >= 0);
      if (k === i && !checking) d.setAttribute("aria-current", "step");
      else d.removeAttribute("aria-current");
    }
    const cd = el.querySelector<HTMLElement>(".step-check");
    if (cd) {
      cd.classList.toggle("is-current", checking);
      cd.classList.toggle("is-passed", load().done.includes(lesson.id));
    }
    if (i !== shownStep) {
      shownStep = i;
      hooks.onShow?.(i);
    }
  };

  const progress = (k: number) => {
    if (k + 1 > reached())
      update((s) => {
        s.steps[lesson.id] = k + 1;
        // (the count is made against today's steps: stamp the revision, so no later migration moves it)
        if (lesson.stepsAdded?.length) (s.stepsRev ??= {})[lesson.id] = lesson.stepsAdded.length;
      });
    if (reached() >= steps.length) {
      markSeen(lesson.id);
      // (a lesson without questions has no Check to pass: walking through it is all there is)
      if (!lesson.quiz?.length && markDone(lesson.id)) onComplete();
    }
  };

  /** Reach step k: play its pose (and, with replay, the poses of every step before it). */
  const reach = (k: number, replay: boolean) => {
    cancelShow();
    const acts = replay ? steps.slice(0, k + 1).flatMap((s) => asList(s.act)) : asList(steps[k].act);
    figure?.acts(acts);
    reachedNow = true;
    shown = !hasShow(k);
    fresh = false;
    asked = false;
    progress(k);
    onStep?.(k, true);
  };

  /** The learner asked to go on from a step that still holds them: stay, say what is still to do, point at it. */
  const refuse = () => {
    asked = true;
    paint();
    // (the words again for a screen reader, and the shake again from its start, each time)
    if (holdText) holdText.textContent = holdWords();
    go.classList.remove("is-refused", "is-freed");
    void go.offsetWidth;
    go.classList.add("is-refused");
    hold?.nudge?.();
  };
  go.addEventListener("animationend", (e) => {
    if (e.animationName === "steps-refused") go.classList.remove("is-refused");
    if (e.animationName === "steps-freed") go.classList.remove("is-freed");
  });
  holdAct?.addEventListener("click", () => hold?.action?.run());

  /** Step k's Show me. A longer show (lesson 1's 7 s fingertip demo) is cut short when the step changes: its pending
   *  timed acts are dropped and its last act (the release) is sent at once, so a release is never lost. */
  let pending: number[] = [];
  let settle: (() => void) | null = null;
  const cancelShow = () => {
    if (!pending.length) return;
    for (const t of pending) window.clearTimeout(t);
    pending = [];
    settle?.();
    settle = null;
  };
  const showMe = (k: number) => {
    cancelShow();
    const list = steps[k].show ?? [];
    const last = list.reduce<(typeof list)[number] | null>((m, a) => (!m || (a.at ?? 0) >= (m.at ?? 0) ? a : m), null);
    for (const a of list) {
      const send = () => figure?.act(a.name, a.arg, { once: a.once });
      if (a.at && a.at > 0) {
        const t = window.setTimeout(() => {
          pending = pending.filter((p) => p !== t);
          if (a === last) settle = null;
          if (el.isConnected) send();
        }, a.at);
        pending.push(t);
      } else send();
    }
    settle = last && last.at ? () => figure?.act(last.name, last.arg, { once: last.once }) : null;
    shown = true;
    progress(k);
  };

  go.addEventListener("click", () => {
    if (!reachedNow) {
      // Show me on a step not reached yet: its pose, then its show
      reach(i, fresh);
      if (!shown) showMe(i);
    } else if (!shown) showMe(i);
    else if (i < steps.length - 1) {
      if (heldAt(i)) return refuse();
      i++;
      reach(i, false);
    } else if (nextLesson) {
      location.hash = `#/lesson/${nextLesson.id}`;
      return;
    } else if (lesson.quiz?.length && hooks.onCheck && !isDone(lesson.id)) {
      hooks.onCheck();
      return;
    }
    paint();
  });
  // A Show me that only opens the figure may be done by the learner's own hand, as the step text asks: lesson 1's takes
  // the pad apart (a click on the sensor, ft:state apart), lesson 3's lifts the Nano (a click on the board, ft:state
  // lift). Once the figure reports it opened after this step was reached, its show is done and the button moves on
  // ("Next step"), instead of an act that would change nothing. Seen as a change in ft:state (closed, then open), so a
  // state still on its way from before the step's acts never counts. A lift by hand is not an act, so it is sent as one
  // then (it changes nothing on the figure): kept in the figure's history, a theme switch brings the Nano back up.
  const OPENS: Record<string, (s: Record<string, unknown>) => boolean> = {
    explode: (s) => s.apart === true,
    lift: (s) => typeof s.lift === "number" && s.lift >= 0.5,
  };
  const opener = (k: number): string | null => {
    const names = new Set((steps[k]?.show ?? []).map((a) => a.name));
    const [name] = names;
    return hasShow(k) && names.size === 1 && name in OPENS ? name : null;
  };
  const openSeen: Record<string, boolean | null> = { explode: null, lift: null };
  let connected = false;
  const stopState = figure?.onState((s) => {
    if (el.isConnected) connected = true;
    else if (connected) {
      stopState?.();
      return;
    }
    const by = opener(i);
    for (const [name, test] of Object.entries(OPENS)) {
      const now = test(s);
      const opened = openSeen[name] === false && now;
      openSeen[name] = now;
      if (opened && name === by && reachedNow && !shown) {
        shown = true;
        if (name === "lift") figure?.act("lift");
        progress(i);
        paint();
      }
    }
  });
  /** Go to step k as its dot does. */
  const jump = (k: number) => {
    if (!(k >= 0 && k < steps.length)) return;
    // a later step behind a step that still holds the learner: as far as that step, and no further
    const stop = k > i ? blockAt(i, k) : -1;
    if (stop === i) return refuse();
    const to = stop >= 0 ? stop : k;
    figure?.acts(lesson.figure?.reset);
    i = to;
    reach(to, true);
    if (stop >= 0) refuse();
    else paint();
  };
  el.querySelector(".steps-dots")!.addEventListener("click", (e) => {
    const d = (e.target as HTMLElement).closest<HTMLElement>(".step-dot");
    if (!d) return;
    if (d.hasAttribute("data-check")) return hooks.onCheck?.();
    jump(Number(d.dataset.k));
  });
  el.querySelector("[data-restart]")!.addEventListener("click", () => {
    figure?.clearHistory();
    figure?.acts(lesson.figure?.reset);
    i = 0;
    reachedNow = startStep;
    shown = reachedNow && !hasShow(0);
    fresh = false;
    asked = false;
    paint();
    onRestart?.();
    onStep?.(0, reachedNow);
  });
  paint();
  // the start step is on show from the beginning (its demo card opens with the lesson); so is the step an old link leads
  // to, in a lesson with a start step
  if (reachedNow) queueMicrotask(() => el.isConnected && onStep?.(i, true));
  el.next = () => {
    if (i >= steps.length - 1) return;
    if (heldAt(i)) return refuse();
    if (!reachedNow) reach(i, fresh);
    i++;
    reach(i, false);
    paint();
  };
  el.hold = (why) => {
    if (!gated) return;
    const lifted = Boolean(hold) && !why && heldByWidget;
    if (why) {
      heldByWidget = true;
      // (held again while the ring of an earlier release is still going out)
      go.classList.remove("is-freed");
    }
    hold = why;
    if (!why) asked = false;
    paint();
    // lifted while the learner is on the step it held: "Next step" is news (a ring goes out from it)
    if (lifted && steps[i]?.gate && el.isConnected) {
      go.classList.remove("is-refused", "is-freed");
      void go.offsetWidth;
      go.classList.add("is-freed");
    }
  };
  el.goto = jump;
  el.current = () => i;
  el.atEnd = () => label === "done";
  el.checking = (on) => {
    if (checking === on) return;
    checking = on;
    paint();
  };
  el.relabel = () => {
    const w = words();
    el.setAttribute("aria-label", t("steps.aria"));
    el.querySelector(".steps-dots")!.setAttribute("aria-label", t("steps.dotsAria"));
    for (const d of el.querySelectorAll<HTMLElement>(".step-dot[data-k]")) {
      const k = Number(d.dataset.k);
      d.setAttribute("aria-label", t("steps.dot", { k: k + 1, title: w[k].title }));
    }
    const cd = el.querySelector<HTMLElement>(".step-check");
    if (cd) {
      cd.setAttribute("aria-label", t("cp.check"));
      cd.title = t("cp.check");
    }
    const restart = el.querySelector<HTMLElement>("[data-restart]")!;
    restart.title = t("steps.restart");
    restart.setAttribute("aria-label", t("steps.restart"));
    paint();
  };
  return el;
}
