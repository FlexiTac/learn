// Thumbnails (public/thumbs/*.webp, made by `npm run thumbs`): the three figures for the home cards, and one picture
// per lesson (a figure pose that shows the lesson's idea, a frame of the build footage, or a heatmap from the shared
// models). Figure pictures exist in both themes; both are in the DOM and CSS shows one.
import { lang } from "../i18n";
import type { Lesson } from "../types";

const base = import.meta.env.BASE_URL;

/** The lesson pictures with words in them (a touch map's title and legend, a card's labels): in Chinese their Chinese
 *  picture, L<nn>-zh-<theme>.webp (scripts/thumbs.mjs and scripts/covers.mjs with --lang zh). The others are the same in
 *  both languages. (The views that show thumbnails draw again on a language switch.) */
const ZH_THUMBS = new Set(["L01", "L04", "L09", "L10", "L11", "L16"]);

function pair(name: string, alt: string): string {
  return `<img class="thumb thumb-light" src="${base}thumbs/${name}-light.webp" alt="${alt}" loading="lazy" decoding="async">` +
    `<img class="thumb thumb-dark" src="${base}thumbs/${name}-dark.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">`;
}

export function figThumb(fig: string, alt = ""): string {
  return pair(fig, alt);
}

/** Each lesson's picture, by its id: the files are named for the lesson's place in the course when they were made
 *  (public/thumbs/L<nn>, scripts/thumbs.mjs and scripts/covers.mjs), and the course has been re-ordered since (2026-10-29),
 *  so the id picks the file. A path starting with "media/" is a two-theme still from public (<path>-{light,dark}.webp). */
const THUMB: Record<string, string> = {
  "meet-flexitac": "L01",
  "the-sandwich": "L02",
  "meet-the-board": "L03",
  "one-frame": "L04",
  "bytes-to-touch": "L05",
  "build-your-own": "L06",
  "put-on-a-robot": "L07",
  // 2026-11-21: 1.6, a frame of Touch in the Wild's test tube rollout (real footage, one picture for both themes)
  "real-robot": "media/covers/robot-learning",
  // 2026-11-16: 1.5, its assembly bench put together (step 6, angled view)
  "put-it-together": "L19",
  // 2026-11-09: Section 2's basics. 2.1 is a crop of its own bench render (public/media/bench: the base and the wires),
  // 2.2 a capture of its chips-lab widget (step 1, the multiplexer on channel 8; it has words, so a Chinese one too)
  "arduino-fsr": "L15",
  "two-chips": "L16",
  // 2026-11-12: 2.2 is its finished build on the 3D bench (step 5, on the blue mat since 2026-11-15), 2.4 the
  // Bottom FPC's 32 gold fingers from its step 1 (neither has words)
  "build-the-circuit": "L17",
  "fingers-and-cables": "L18",
  "why-simulate-touch": "L09",
  "pad-made-of-points": "L10",
  "how-deep-how-hard": "L11",
  // (scripts/covers.mjs draws the playground card as L14; L12 is the set-aside calibration card's)
  "sim-playground": "L14",
};

/** Lesson pictures that are the same in both themes (the heatmap, the build footage). */
const ONE_THEME = new Set(["L05", "L06"]);

export function thumbFor(l: Lesson, alt = ""): string {
  const name = THUMB[l.id] ?? `L${String(l.n).padStart(2, "0")}`;
  if (name.startsWith("media/"))
    return `<img class="thumb thumb-light" src="${base}${name}-light.webp" alt="${alt}" loading="lazy" decoding="async">` +
      `<img class="thumb thumb-dark" src="${base}${name}-dark.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">`;
  if (ONE_THEME.has(name)) return `<img class="thumb thumb-any" src="${base}thumbs/${name}.webp" alt="${alt}" loading="lazy" decoding="async">`;
  return pair(lang() === "zh" && ZH_THUMBS.has(name) ? `${name}-zh` : name, alt);
}
