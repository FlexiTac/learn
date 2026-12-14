// One recorded demonstration, frame by frame (Lesson 1.6, src/widgets/robot-learning.ts): what a robot-learning dataset
// actually holds, one sample per way of collecting it. Real data, packed by scripts/robot-learning (see its README.md)
// into public/media/robot-learning/sample-<name>.{json,bin[,webp]} (2026-11-26):
//   lawn   Touch in the Wild, the handheld gripper (in_the_wild_data/lawn, episode 3, MIT licence): each frame is the
//          gripper camera's image (224 x 224, a webp atlas) and both pads' touch maps (12 x 32 each, 0-1 after the
//          viewer's baseline / threshold / peak steps), 59.94 frames a second. A ball held, then thrown.
//   aloha  VT-Refine, the table-top robot taught with a second pair of arms (aloha-00581 nut and bolt, trajectory 0,
//          CC BY-NC 4.0): each frame is 512 camera points (x, y, z), the four pads' touch points (x, y, z and the
//          reading) and 16 joint positions. Every 2nd frame kept.
//   rummy  VT-Refine, the semi-humanoid taught with a VR headset (srl_rummy-00186 peg in hole, trajectory 8): as aloha,
//          its pads stored as 8 x 16 points, 3 mm apart.
// The VT-Refine pads' points are stored column by column (measured in the data: 2 mm steps, a jump every 12 points on
// the table-top robot's pads; 3 mm, every 8 on the semi-humanoid's): point c * rows + r is row r of column c.
// Layout: the picture on the left (the camera image; or the points in 3D, drag to turn), on the right the pads' maps and
// a chart of each pad's total touch over the demonstration (and, for the robots, the joint positions), a cursor on
// both; under them a play button, a slider over every frame and the frame number, and one line that says what each
// frame holds. Plays in a loop while on screen (the lawn sample at half speed); reduced motion: paused on the frame
// with the most touch.
import { VIRIDIS_RGB } from "@shared/models/viridis.mjs";

const BASE = `${import.meta.env.BASE_URL}media/robot-learning/`;
const VIR = VIRIDIS_RGB as number[][];
const vir = (v: number) => {
  const c = VIR[Math.max(0, Math.min(255, Math.round(v * 255)))];
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

export type SampleId = "lawn" | "aloha" | "rummy";

/** The words a sample needs, in the site's language (from the widget's strings table). */
export type Say = (key: string, vars?: Record<string, string | number>) => string;

interface LawnMeta {
  frames: number;
  hz: number;
  size: number;
  cols: number;
  rows: number;
  padCols: number;
}
interface VtMeta {
  frames: number;
  nPc: number;
  nTac: number;
  joints: number;
  unit: number;
  origin: number[];
}
interface Data {
  frames: number;
  /** Frames a second the loop plays at. */
  fps: number;
  /** Pads: per frame, per pad, padRows x padCols values 0-1. */
  pads: number;
  padRows: number;
  padCols: number;
  touch(f: number, pad: number, r: number, c: number): number;
  /** Each pad's mean touch per frame (0-1), for the chart. */
  totals: Float32Array[];
  atlas?: HTMLImageElement;
  meta: LawnMeta | VtMeta;
  pc?: Uint16Array;
  tac?: Uint16Array;
  read?: Uint8Array;
  joints?: Float32Array;
}

const PAD_COLORS = ["#2f7bd8", "#e0732b", "#15918f", "#b0459c"];

async function load(id: SampleId): Promise<Data> {
  const meta = await (await fetch(`${BASE}sample-${id}.json`)).json();
  const buf = await (await fetch(`${BASE}sample-${id}.bin`)).arrayBuffer();
  if (id === "lawn") {
    const m = meta as LawnMeta;
    const u8 = new Uint8Array(buf);
    const atlas = new Image();
    atlas.src = `${BASE}sample-${id}.webp`;
    await atlas.decode();
    const per = m.rows * m.padCols * 2;
    const touch = (f: number, pad: number, r: number, c: number) => u8[f * per + r * m.padCols * 2 + pad * m.padCols + c] / 255;
    const totals = [0, 1].map((p) => {
      const t = new Float32Array(m.frames);
      for (let f = 0; f < m.frames; f++) {
        let s = 0;
        for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.padCols; c++) s += touch(f, p, r, c);
        t[f] = s / (m.rows * m.padCols);
      }
      return t;
    });
    return { frames: m.frames, fps: m.hz / 2, pads: 2, padRows: m.rows, padCols: m.padCols, touch, totals, atlas, meta: m };
  }
  const m = meta as VtMeta;
  const F = m.frames;
  let o = 0;
  const pc = new Uint16Array(buf, o, F * m.nPc * 3);
  o += pc.byteLength;
  const tac = new Uint16Array(buf, o, F * m.nTac * 3);
  o += tac.byteLength;
  const read = new Uint8Array(buf, o, F * m.nTac);
  o += read.byteLength;
  o = Math.ceil(o / 4) * 4;
  const joints = new Float32Array(buf, o, F * m.joints);
  const perPad = m.nTac / 4;
  // (12 x 32 on the table-top robot's pads, 8 x 16 on the semi-humanoid's; stored column by column)
  const rows = perPad === 384 ? 12 : 8;
  const cols = perPad / rows;
  const touch = (f: number, pad: number, r: number, c: number) => read[f * m.nTac + pad * perPad + c * rows + r] / 255;
  const totals = [0, 1, 2, 3].map((p) => {
    const t = new Float32Array(F);
    for (let f = 0; f < F; f++) {
      let s = 0;
      for (let i = 0; i < perPad; i++) s += read[f * m.nTac + p * perPad + i] / 255;
      t[f] = s / perPad;
    }
    return t;
  });
  return { frames: F, fps: 15, pads: 4, padRows: rows, padCols: cols, touch, totals, meta: m, pc, tac, read, joints };
}

export interface SampleView {
  /** Paint the words again (a language switch). */
  relabel(): void;
  /** Colours again (a theme switch). */
  repaint(): void;
  /** Play or pause with the scene's own button (true = playing wanted). */
  setPlaying(on: boolean): void;
  /** On screen and the tab visible. */
  setVisible(on: boolean): void;
  destroy(): void;
}

export function mountSample(host: HTMLElement, id: SampleId, say: Say, opts: { playing: boolean; reduced: boolean }): SampleView {
  const vt = id !== "lawn";
  host.innerHTML = `
    <div class="rs rs-${vt ? "vt" : "tw"}">
      <div class="rs-main">
        <div class="rs-view">
          <canvas class="rs-pic" role="img"></canvas>
          <p class="rs-hint mono"${vt ? "" : " hidden"}></p>
        </div>
        <div class="rs-side">
          <div class="rs-pads"></div>
          <div class="rs-chart"><p class="rs-chart-name mono"></p><canvas class="rs-totals" aria-hidden="true"></canvas></div>
          ${vt ? `<div class="rs-chart"><p class="rs-chart-name rs-joints-name mono"></p><canvas class="rs-joints" aria-hidden="true"></canvas></div>` : ""}
        </div>
      </div>
      <div class="rs-bar">
        <input class="rs-scrub" type="range" min="0" value="0" step="1">
        <span class="rs-frame mono"></span>
      </div>
      <p class="rs-holds"></p>
      <p class="rs-status mono" role="status"></p>
    </div>`;
  const $ = <T extends Element>(s: string) => host.querySelector<T>(s)!;
  const root = $<HTMLElement>(".rs");
  const pic = $<HTMLCanvasElement>(".rs-pic");
  const padsEl = $<HTMLElement>(".rs-pads");
  const totalsCv = $<HTMLCanvasElement>(".rs-totals");
  const jointsCv = host.querySelector<HTMLCanvasElement>(".rs-joints");
  const scrub = $<HTMLInputElement>(".rs-scrub");
  const frameEl = $<HTMLElement>(".rs-frame");
  const status = $<HTMLElement>(".rs-status");

  let data: Data | null = null;
  let alive = true;
  let f = 0;
  let want = opts.playing && !opts.reduced;
  let visible = true;
  let raf = 0;
  let last = 0;
  let acc = 0;
  // 3D view (the robots): turned by dragging; yaw about z (up), pitch down from level
  // (the semi-humanoid's pads face sideways, so its view starts turned toward the side, where they are seen face on)
  let yaw = id === "rummy" ? -1.15 : -0.35;
  let pitch = id === "rummy" ? 0.55 : 0.42;
  let padCvs: HTMLCanvasElement[] = [];

  const css = (v: string) => getComputedStyle(root).getPropertyValue(v).trim() || "#888";

  const relabel = () => {
    status.textContent = data ? "" : say("sample.loading");
    $<HTMLElement>(".rs-hint").textContent = say("sample.drag");
    $<HTMLElement>(".rs-chart-name").textContent = say(vt ? "sample.totals4" : "sample.totals2");
    const jn = host.querySelector<HTMLElement>(".rs-joints-name");
    if (jn) jn.textContent = say("sample.joints");
    $<HTMLElement>(".rs-holds").innerHTML = say(`sample.holds.${id}`);
    scrub.setAttribute("aria-label", say("sample.scrubAria"));
    pic.setAttribute("aria-label", say(`sample.picAria.${id}`));
    padsEl.querySelectorAll<HTMLElement>(".rs-pad-name").forEach((n, p) => (n.textContent = say(vt ? "sample.pad" : p ? "sample.right" : "sample.left", { n: p + 1 })));
    if (vt) padsEl.querySelectorAll<HTMLElement>(".rs-pad-group").forEach((n, g) => (n.textContent = say("sample.gripper", { n: g + 1 })));
    paintFrame();
  };

  const fitCanvas = (cv: HTMLCanvasElement) => {
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    return { w, h, dpr };
  };

  const buildPads = () => {
    if (!data) return;
    const d = data;
    padsEl.innerHTML = "";
    padCvs = [];
    const groups = vt ? [[0, 1], [2, 3]] : [[0, 1]];
    for (const [g, list] of groups.entries()) {
      const grp = document.createElement("div");
      grp.className = "rs-group";
      if (vt) grp.insertAdjacentHTML("beforeend", `<p class="rs-pad-group mono">${say("sample.gripper", { n: g + 1 })}</p>`);
      for (const p of list) {
        const box = document.createElement("div");
        box.className = "rs-pad";
        box.insertAdjacentHTML("beforeend", `<p class="rs-pad-name mono"><i style="background:${PAD_COLORS[p]}"></i>${say(vt ? "sample.pad" : p ? "sample.right" : "sample.left", { n: p + 1 })}</p>`);
        const cv = document.createElement("canvas");
        cv.className = "rs-map";
        cv.setAttribute("aria-hidden", "true");
        cv.style.aspectRatio = `${d.padCols} / ${d.padRows}`;
        box.append(cv);
        grp.append(box);
        padCvs.push(cv);
      }
      padsEl.append(grp);
    }
  };

  const drawPads = () => {
    if (!data) return;
    const d = data;
    const zero = css("--rs-map-zero");
    padCvs.forEach((cv, p) => {
      const { w, h } = fitCanvas(cv);
      const g = cv.getContext("2d")!;
      const cw = w / d.padCols, ch = h / d.padRows;
      g.fillStyle = zero;
      g.fillRect(0, 0, w, h);
      for (let r = 0; r < d.padRows; r++)
        for (let c = 0; c < d.padCols; c++) {
          const v = d.touch(f, p, r, c);
          if (v <= 0.02) continue;
          g.fillStyle = vir(v);
          g.fillRect(Math.floor(c * cw), Math.floor(r * ch), Math.ceil(cw), Math.ceil(ch));
        }
    });
  };

  const drawChart = (cv: HTMLCanvasElement, series: Float32Array[] | ((k: number) => number)[], colors: string[], lo: number, hi: number) => {
    if (!data) return;
    const { w, h, dpr } = fitCanvas(cv);
    const g = cv.getContext("2d")!;
    g.clearRect(0, 0, w, h);
    const n = data.frames;
    const X = (k: number) => (k / Math.max(1, n - 1)) * (w - 2 * dpr) + dpr;
    const Y = (v: number) => h - dpr * 2 - ((v - lo) / (hi - lo || 1)) * (h - dpr * 4);
    g.strokeStyle = css("--line");
    g.lineWidth = dpr;
    g.beginPath();
    g.moveTo(0, h - dpr / 2);
    g.lineTo(w, h - dpr / 2);
    g.stroke();
    series.forEach((s, i) => {
      g.strokeStyle = colors[i % colors.length];
      g.lineWidth = (colors.length > 4 ? 1 : 1.6) * dpr;
      g.beginPath();
      for (let k = 0; k < n; k++) {
        const v = typeof s === "function" ? s(k) : s[k];
        if (k) g.lineTo(X(k), Y(v));
        else g.moveTo(X(k), Y(v));
      }
      g.stroke();
    });
    g.strokeStyle = css("--ink");
    g.lineWidth = 1.5 * dpr;
    g.beginPath();
    g.moveTo(X(f), 0);
    g.lineTo(X(f), h);
    g.stroke();
  };

  const drawPic = () => {
    if (!data) return;
    const d = data;
    const { w, h, dpr } = fitCanvas(pic);
    const g = pic.getContext("2d")!;
    g.clearRect(0, 0, w, h);
    if (!vt) {
      const m = d.meta as LawnMeta;
      const s = Math.min(w, h);
      g.imageSmoothingQuality = "high";
      g.drawImage(d.atlas!, (f % m.cols) * m.size, Math.floor(f / m.cols) * m.size, m.size, m.size, (w - s) / 2, (h - s) / 2, s, s);
      return;
    }
    const m = d.meta as VtMeta;
    // the whole demonstration's box (its middle 98 % on each axis, so a few stray camera points do not shrink the view),
    // so the view does not jump between frames
    const box = bounds;
    const cx = (box[0] + box[3]) / 2, cy = (box[1] + box[4]) / 2, cz = (box[2] + box[5]) / 2;
    const span = Math.max(box[3] - box[0], box[4] - box[1], box[5] - box[2]) || 1;
    const sy = Math.sin(yaw), cyw = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
    const scale = (Math.min(w, h) / span) * 1.05;
    const proj = (x: number, y: number, z: number) => {
      // look along +x (forward, from behind the robot), z up: screen right = -y
      const X = x - cx, Yv = y - cy, Z = z - cz;
      const rx = X * cyw - Yv * sy, ry = X * sy + Yv * cyw;
      // the eye looks forward and down by `pitch`: forward (cos p, 0, -sin p), up (sin p, 0, cos p)
      const depth = rx * cp - Z * sp;
      const up = rx * sp + Z * cp;
      const persp = 1 / (1 + (depth / span) * 0.35);
      return [w / 2 - ry * scale * persp, h / 2 - up * scale * persp, depth];
    };
    const pts: [number, number, number, string, number][] = [];
    const grey = css("--rs-pc");
    const base = f * m.nPc * 3;
    for (let i = 0; i < m.nPc; i++) {
      const p = proj(m.origin[0] + d.pc![base + i * 3] * m.unit, m.origin[1] + d.pc![base + i * 3 + 1] * m.unit, m.origin[2] + d.pc![base + i * 3 + 2] * m.unit);
      pts.push([p[0], p[1], p[2], grey, 1.6]);
    }
    const tb = f * m.nTac * 3;
    const faint = css("--rs-tac-off");
    for (let i = 0; i < m.nTac; i++) {
      const v = d.read![f * m.nTac + i] / 255;
      const p = proj(m.origin[0] + d.tac![tb + i * 3] * m.unit, m.origin[1] + d.tac![tb + i * 3 + 1] * m.unit, m.origin[2] + d.tac![tb + i * 3 + 2] * m.unit);
      pts.push([p[0], p[1], p[2] - (v > 0.02 ? 1e3 : 0), v > 0.02 ? vir(0.25 + v * 0.75) : faint, v > 0.02 ? 2.6 : 1.3]);
    }
    // far first
    pts.sort((a, b) => b[2] - a[2]);
    for (const [x, y, , c, r] of pts) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y, r * dpr, 0, Math.PI * 2);
      g.fill();
    }
  };

  let bounds = [0, 0, 0, 1, 1, 1];
  const computeBounds = () => {
    if (!data || !vt) return;
    const d = data, m = d.meta as VtMeta;
    const axes: number[][] = [[], [], []];
    for (const arr of [d.pc!, d.tac!]) for (let i = 0; i < arr.length; i += 3) for (let a = 0; a < 3; a++) axes[a].push(arr[i + a]);
    const b = [0, 0, 0, 0, 0, 0];
    axes.forEach((vals, a) => {
      vals.sort((p, q) => p - q);
      b[a] = m.origin[a] + vals[Math.floor(vals.length * 0.01)] * m.unit;
      b[a + 3] = m.origin[a] + vals[Math.floor(vals.length * 0.99)] * m.unit;
    });
    bounds = b;
  };

  let jointRange: [number, number] = [-1, 1];
  const paintFrame = () => {
    if (!data) return;
    const d = data;
    scrub.value = String(f);
    const sec = vt ? "" : ` · ${(f / (d.meta as LawnMeta).hz).toFixed(2)} s`;
    frameEl.textContent = say("sample.frame", { k: f + 1, n: d.frames }) + sec;
    drawPic();
    drawPads();
    drawChart(totalsCv, d.totals, PAD_COLORS, 0, Math.max(0.05, ...d.totals.map((t) => Math.max(...t))) * 1.08);
    if (jointsCv && d.joints) {
      const J = (d.meta as VtMeta).joints;
      const series = Array.from({ length: J }, (_, j) => (k: number) => d.joints![k * J + j]);
      drawChart(jointsCv, series, JOINT_COLORS, jointRange[0], jointRange[1]);
    }
  };

  const tick = (t: number) => {
    raf = 0;
    if (!alive || !data) return;
    if (last) acc += (t - last) / 1000;
    last = t;
    const step = 1 / data.fps;
    if (acc >= step) {
      const n = Math.floor(acc / step);
      acc -= n * step;
      f = (f + n) % data.frames;
      paintFrame();
    }
    schedule();
  };
  const schedule = () => {
    if (!raf && want && visible && !document.hidden && data) raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    acc = 0;
  };

  scrub.addEventListener("input", () => {
    f = Number(scrub.value);
    paintFrame();
  });
  // turn the points by dragging
  let drag: { x: number; y: number; yaw: number; pitch: number } | null = null;
  if (vt) {
    pic.addEventListener("pointerdown", (e) => {
      drag = { x: e.clientX, y: e.clientY, yaw, pitch };
      pic.setPointerCapture(e.pointerId);
    });
    pic.addEventListener("pointermove", (e) => {
      if (!drag) return;
      yaw = drag.yaw + (e.clientX - drag.x) * 0.008;
      pitch = Math.max(-0.2, Math.min(1.45, drag.pitch + (e.clientY - drag.y) * 0.006));
      drawPic();
    });
    const end = () => (drag = null);
    pic.addEventListener("pointerup", end);
    pic.addEventListener("pointercancel", end);
  }
  const ro = new ResizeObserver(() => paintFrame());
  ro.observe(root);

  relabel();
  load(id)
    .then((d) => {
      if (!alive) return;
      data = d;
      scrub.max = String(d.frames - 1);
      computeBounds();
      if (d.joints) {
        let lo = Infinity, hi = -Infinity;
        for (const v of d.joints) {
          if (v < lo) lo = v;
          if (v > hi) hi = v;
        }
        jointRange = [lo - 0.05 * (hi - lo), hi + 0.05 * (hi - lo)];
      }
      // paused (reduced motion): the frame with the most touch
      if (!want) {
        let best = 0, bv = -1;
        for (let k = 0; k < d.frames; k++) {
          const v = d.totals.reduce((s, t) => s + t[k], 0);
          if (v > bv) (bv = v), (best = k);
        }
        f = best;
      }
      buildPads();
      relabel();
      schedule();
    })
    .catch((err: Error) => {
      if (alive) status.textContent = say("sample.failed", { msg: err.message });
    });

  return {
    relabel,
    repaint: paintFrame,
    setPlaying(on) {
      want = on;
      if (on) schedule();
      else stop();
    },
    setVisible(on) {
      visible = on;
      if (on) schedule();
      else stop();
    },
    destroy() {
      alive = false;
      stop();
      ro.disconnect();
      host.innerHTML = "";
    },
  };
}

// 16 joints: the first arm's in blues, the second's in oranges (each arm's joints and gripper fingers, as recorded)
const JOINT_COLORS = [
  "#1f4e8c", "#2a62a8", "#3677c2", "#4b8bd3", "#64a0df", "#80b5e8", "#9cc8ef", "#b8daf5",
  "#8c3d12", "#a64d1a", "#c05f24", "#d47334", "#e08a4c", "#e9a168", "#f0b888", "#f5cfaa",
];
