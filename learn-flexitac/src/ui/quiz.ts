// A list of the lesson's multiple-choice questions, all on show at once: the "More questions" at the end of the whole
// lesson (src/ui/companion.ts), which are the questions the lesson's Check leaves out. The Check itself, one question at
// a time, is the companion's; passing the Check is what marks a lesson done (2026-12-14), not this list.
// Its words are the lesson's in the site's language (loc); the companion builds it again after a language switch (the
// saved answers come back with it). An answer is saved at the question's own place in the lesson's quiz.
import { loc, t } from "../i18n";
import type { Lesson } from "../types";
import { load, migrateQuiz, update } from "../state/store";
import { esc, h } from "./dom";

export function quiz(lesson: Lesson, opts: { only?: number[]; title?: string } = {}): HTMLElement {
  const all = loc(lesson).quiz ?? [];
  // answers saved before a question was taken out (Lesson.quizDropped) move back onto their own questions first
  migrateQuiz(lesson.id, lesson.quizDropped);
  const ids = (opts.only ?? all.map((_, i) => i)).filter((i) => i >= 0 && i < all.length);
  const answers = new Map<number, number | null>(ids.map((i) => [i, load().quiz[lesson.id]?.[i] ?? null]));
  const el = h("section", { class: "quiz", "aria-labelledby": `quiz-${lesson.id}` });
  el.innerHTML = `
    <h2 class="cp-sec-title" id="quiz-${lesson.id}">${opts.title ?? t("quiz.title")}</h2>
    ${ids
      .map((i, n) => {
        const q = all[i];
        return `
      <fieldset class="q" data-q="${i}">
        <legend><span class="q-n mono">${n + 1}</span> ${esc(q.q)}</legend>
        <div class="q-choices">
          ${q.choices.map((c, j) => `<label class="q-choice"><input type="radio" name="q-${lesson.id}-${i}" value="${j}"><span>${esc(c)}</span></label>`).join("")}
        </div>
        <p class="q-why" aria-live="polite" hidden></p>
      </fieldset>`;
      })
      .join("")}
    <p class="quiz-score" aria-live="polite"></p>`;

  const score = el.querySelector<HTMLElement>(".quiz-score")!;
  const paint = () => {
    let right = 0;
    for (const i of ids) {
      const q = all[i];
      const fs = el.querySelector<HTMLElement>(`[data-q="${i}"]`)!;
      const why = fs.querySelector<HTMLElement>(".q-why")!;
      const a = answers.get(i) ?? null;
      for (const inp of fs.querySelectorAll<HTMLInputElement>("input")) {
        inp.checked = a !== null && Number(inp.value) === a;
        const lab = inp.closest("label")!;
        lab.classList.toggle("is-right", a !== null && Number(inp.value) === q.answer && a === q.answer);
        lab.classList.toggle("is-wrong", a !== null && Number(inp.value) === a && a !== q.answer);
      }
      fs.classList.toggle("is-right", a === q.answer);
      fs.classList.toggle("is-wrong", a !== null && a !== q.answer);
      if (a === null) why.hidden = true;
      else {
        why.hidden = false;
        why.innerHTML = a === q.answer ? `${t("quiz.right")} ${q.why}` : t("quiz.wrong");
      }
      if (a === q.answer) right++;
    }
    const answered = [...answers.values()].filter((a) => a !== null).length;
    score.textContent = answered ? t("quiz.score", { right, n: ids.length }) : "";
    el.classList.toggle("is-passed", right === ids.length);
  };

  el.addEventListener("change", (e) => {
    const inp = e.target as HTMLInputElement;
    const i = Number(inp.closest<HTMLElement>("[data-q]")!.dataset.q);
    answers.set(i, Number(inp.value));
    update((s) => {
      const a = (s.quiz[lesson.id] ??= []);
      while (a.length < all.length) a.push(null);
      a[i] = Number(inp.value);
    });
    paint();
  });
  paint();
  return el;
}
