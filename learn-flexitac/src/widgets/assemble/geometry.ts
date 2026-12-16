// Lesson 1.4's assembly game: where everything is (plan millimetres, x to the right, Y toward the viewer, z up from the
// mat's top). The rules (./engine.ts) and the 3D scene (../assemble3d/scene.ts) share these numbers.
//
// The pad is built the way Lesson 1.3 builds it. Each FPC lies copper up on a lamination sheet. The Velostat goes on the
// bottom part (the 32 drive lines). The top part (the 12 sense lines) turns face down over it, a half turn about the
// plan's Y axis, so its copper meets the Velostat and its lines cross the bottom part's at right angles. Then both tails
// leave the pad on the same side, near the viewer: the bottom tail's 32 gold fingers at the corner, and the top tail's
// 12 short of them (TOP_TAIL_CUT). The finished pad is then turned over, another half turn about the plan's Y axis, on
// its way to its place by the board (PAD_SPOT): its tails now point left, the 32 fingers on the left and the 12 to
// their right, each in front of its own socket. A connector (an extender: a tiny board with a socket on each side)
// takes each tail, and a flat cable runs from each connector straight forward to the reading board, whose two sockets
// face the pad: the 32-pin cable to FPC2, the 16-pin cable to FPC1 on its right. The FPC outlines and fingers come
// from the Gerbers (@shared/data/fpc_*.json), the board's parts and sockets from board.json; the sheets, the Velostat,
// the connectors and the cables are sized from Lesson 1.3's parts and the guide's photos.
//
// Two things are the bench's own (2026-12-15, user). On the real pad both tails end at the same corner (the hardware
// guide's photo of the pad, seen from above), the top tail's fingers just beyond the bottom tail's, so the top tail
// has to rise over the 32-pin connector and the two connectors lie one on the other: hard to tell apart on a bench.
// - The top FPC's tail is drawn TOP_TAIL_CUT shorter, so the 16-pin connector lies beside the 32-pin one, both on the
//   mat.
// - That alone puts the 16-pin connector on the wrong side of the 32-pin one (FPC1 is to the right of FPC2 on the
//   board), and the two cables would cross. Turned over, the pad has them the right way round.
import { components as BOARD_PARTS, connectors as BOARD_CONN, outline as BOARD_OUTLINE } from "@shared/data/board.json";

export type P2 = [number, number];

/** A pre-cut lamination sheet, the Velostat square (plan mm; t is the drawn thickness). */
export const SHEET = { w: 30, h: 72, t: 0.15 };
export const VELO = { w: 26, h: 66, t: 0.12 };

/** The drawn heights of the stack (z of each layer's underside, mm above the mat). */
export const Z = { sheet: 0, fpcOnSheet: 0.16, fpcBare: 0.02, velo: 0.18, topFpc: 0.31, topSheet: 0.32 };
/** The connectors: an extender board (pcb) with a socket each side; w = across (x), d = along the tail (Y). */
export const CONN = {
  c16: { pins: 16, w: 11.4 },
  c32: { pins: 32, w: 19.4 },
  d: 12.4,
  pcbT: 0.8,
  sockH: 2.0,
};
/** The flat cables: width across (x), length when they lie straight, the stiffened blue ends. */
export const CABLE = { f16: { pins: 16, w: 9 }, f32: { pins: 32, w: 17 }, len: 82, tab: 6 };

// ------------------------------------------------------------------ the reading board
/** board.json's frame is EasyEDA's (x right, y up); the board's own frame starts at its outline's lower left. */
const [bx0, by0, bx1, by1] = BOARD_OUTLINE.bbox as [number, number, number, number];
export const BOARD = {
  /** where the board's lower left corner lies (plan) */
  x: 22.3,
  w: bx1 - bx0,
  d: by1 - by0,
  /** its far edge (the sockets' edge, toward the pad) */
  Y: 100,
  t: 1.6,
  ox: bx0,
  oy: by0,
};
/** A board point (its own frame, mm) to plan. */
export const boardToPlan = (x: number, y: number): P2 => [BOARD.x + x, BOARD.Y + (BOARD.d - y)];
export type Socket = "fpc1" | "fpc2";
/** The board's two sockets: centre and pins in the board's frame, from board.json (pin 1 and the pin step). */
export const SOCKETS = (["FPC1", "FPC2"] as const).map((des) => {
  const c = BOARD_PARTS.find((p) => p.designator === des)!;
  const k = BOARD_CONN[des];
  const pins = ((des === "FPC1" ? (k as { pins16: number[][] }).pins16 : (k as { pins32: number[][] }).pins32) as number[][]).map(([x, y]) => [x - bx0, y - by0] as P2);
  const xs = pins.map((p) => p[0]);
  return { id: des.toLowerCase() as Socket, n: pins.length, pins, cx: (Math.min(...xs) + Math.max(...xs)) / 2, py: pins[0][1], body: { x: c.x - bx0, y: c.y - by0 } };
});
/** How deep a board socket is (pins to the cable side) and how wide, by pin count (datasheet-typical). */
export const SOCK = { d: 5.2, h: 2.0, w: (n: number) => (n - 1) * 0.5 + 4.2 };
/** Where a cable goes into a board socket (plan) and the socket's mouth height. */
export const portOnBoard = (s: Socket): P2 => {
  const k = SOCKETS.find((q) => q.id === s)!;
  return boardToPlan(k.cx, k.py + 0.55 + SOCK.d);
};
export const BOARD_PORT_Z = BOARD.t + 0.9;

// ------------------------------------------------------------------ the tails
/** The Gerbers' gold fingers, relative to the electrode block's centre: the bottom tail's are centred on x = 61.75,
 *  the top tail's on x = -66.42 (copper up), 4.67 mm further out. */
const FINGERS = { bot: 61.75, top: 66.42 };
/** How much shorter than the Gerber's the bench draws the top FPC's tail (mm): as much as leaves the two tails' fingers
 *  exactly as far apart as the board's two sockets (18.8 mm), so both cables run straight. The connectors, 21 and
 *  13 mm wide with their ears, then lie 1.8 mm apart. */
export const TOP_TAIL_CUT = FINGERS.top - FINGERS.bot + (SOCKETS[0].cx - SOCKETS[1].cx);
/** The tails' gold fingers, relative to their part's block centre (plan): the fingers' centre, and the Y where they
 *  go into a socket (their inner end). bot: the bottom FPC, copper up. topUp: the top FPC copper up (before the
 *  sandwich); topPad: in the closed pad (face down, mirrored x). Once the pad is turned over, both are mirrored again
 *  (../assemble/engine.ts tailAt). */
export const TAIL = {
  bot: { at: [FINGERS.bot, 32.5] as P2, inner: 31 },
  topUp: { at: [-FINGERS.top + TOP_TAIL_CUT, 42.5] as P2, inner: 41.2 },
  topPad: { at: [FINGERS.top - TOP_TAIL_CUT, 42.5] as P2, inner: 41.2 },
};
/** A plugged connector: its centre relative to the pad before the pad is turned over (the socket's mouth at the
 *  fingers' inner end), its height. */
export const PLUG = {
  c32: { at: [TAIL.bot.at[0], TAIL.bot.inner + CONN.d / 2] as P2, z: 0 },
  c16: { at: [TAIL.topPad.at[0], TAIL.topPad.inner + CONN.d / 2] as P2, z: 0 },
};

/** The Nano: its outline's centre in the board's frame (it sits in the board's two 1 x 15 sockets). */
export const NANO_CENTRE: P2 = [9.129, 20.066];
export const nanoSeat = (): P2 => boardToPlan(...NANO_CENTRE);

// ------------------------------------------------------------------ the mat
/** Where everything starts (2026-11-16, user: the layout of the chapter's cover, scripts/cover-parts.mjs): every part
 *  laid out flat in two rows, 258 mm wide, built leftward from the reading board (which cannot move: x 21.5..79.1,
 *  y 99.6..141.7). Footprints measured from above.
 *  - top row, centred on y 36.65, 18 mm apart: the top FPC (its tail to the left), the two lamination sheets, the
 *    bottom FPC (its tail to the right): each FPC's sensing block next to a sheet. sheetA, the right one, is the near
 *    sheet the Hint lays the bottom FPC on (nearest the board). (They were 10 mm apart until the top FPC's tail got
 *    TOP_TAIL_CUT shorter, 2026-12-15: the 24 mm went into the three gaps, so the row is still as wide as the other)
 *  - bottom row, centred on the board's middle (y 120.65), 13.2 mm apart: the Velostat, the 32-pin extender over the
 *    16-pin one, the 32-pin cable over the 16-pin one, the Nano (USB toward the viewer), the board */
export const SPOT = { sheetA: [-38.2, 36.65] as P2, sheetB: [-86.4, 36.65] as P2 };
export const START = {
  sheetA: SPOT.sheetA,
  sheetB: SPOT.sheetB,
  top: [-132.4, 30.85] as P2,
  bot: [8.1, 35.65] as P2,
  velo: [-166.1, 120.65] as P2,
  c32: [-129.7, 111.4] as P2,
  c16: [-129.7, 129.9] as P2,
  nano: [-1.4, 119.1] as P2,
  f32: { a: [-105.8, 113.15] as P2, b: [-23.8, 113.15] as P2 },
  f16: { a: [-105.8, 132.15] as P2, b: [-23.8, 132.15] as P2 },
};
/** The start layout's extent (plan mm), the parts' footprints from above. */
export const LAYOUT = { x0: -179.1, x1: 79.1, y0: -2.35, y1: 153.65 };
/** Where the pad goes once the sandwich is closed (it slides there from its sheet, turning over on the way): to the
 *  right of the board and beyond it, its tails pointing left, the 32-pin extender 50 mm in front of FPC2 and in line
 *  with it (and so the 16-pin one in line with FPC1), so the cables run short and straight. */
export const PAD_SPOT: P2 = [portOnBoard("fpc2")[0] + FINGERS.bot, 6];
/** How near a part has to be dropped to its place to snap in. */
export const SNAP = { big: 24, small: 11 };
