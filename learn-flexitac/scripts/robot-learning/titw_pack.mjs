// usage: PW=... node titw_pack.mjs <episode dir> <out prefix> [cols] [quality]
// Packs an extracted Touch in the Wild episode (titw_extract.py) for the site: <prefix>.webp, an atlas of the camera
// frames (224 x 224 each, <cols> per row, decoded from JPEG XL in Chrome); <prefix>.bin, the touch maps as uint8
// [frames][12][64] (round(value * 255); left pad columns 0-31, right 32-63); <prefix>.json, the layout.
import { createRequire } from "module";
import fs from "fs";
import path from "path";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW);
const [dir, prefix, colsArg = "12", qArg = "0.72"] = process.argv.slice(2);
const meta = JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8"));
const n = meta.frames;
const cols = +colsArg;
const frames = Array.from({ length: n }, (_, k) => fs.readFileSync(path.join(dir, `f${String(k).padStart(4, "0")}.jxl`)).toString("base64"));
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
try {
  const p = await b.newPage();
  await p.setContent("<!doctype html><title>p</title>");
  const url = await p.evaluate(async ({ frames, cols, q }) => {
    const S = 224;
    const c = document.createElement("canvas");
    c.width = cols * S;
    c.height = Math.ceil(frames.length / cols) * S;
    const g = c.getContext("2d");
    for (let i = 0; i < frames.length; i++) {
      const bytes = Uint8Array.from(atob(frames[i]), (ch) => ch.charCodeAt(0));
      const bmp = await createImageBitmap(new Blob([bytes], { type: "image/jxl" }));
      g.drawImage(bmp, (i % cols) * S, Math.floor(i / cols) * S);
    }
    return c.toDataURL("image/webp", q);
  }, { frames, cols, q: +qArg });
  fs.writeFileSync(prefix + ".webp", Buffer.from(url.split(",")[1], "base64"));
} finally {
  await b.close();
}
const f32 = fs.readFileSync(path.join(dir, "tactile.f32"));
const vals = new Float32Array(f32.buffer, f32.byteOffset, f32.length / 4);
const u8 = Uint8Array.from(vals, (v) => Math.max(0, Math.min(255, Math.round(v * 255))));
fs.writeFileSync(prefix + ".bin", u8);
const out = { source: "touch_in_the_wild-dataset/in_the_wild_data/lawn/dataset.zarr.zip", episode: meta.episode, sourceFrames: meta.source_frames, frames: n, hz: meta.hz, size: 224, cols, rows: 12, padCols: 32, layout: "webp atlas of camera frames; uint8 touch [frames][12][64], left pad columns 0-31, right 32-63" };
fs.writeFileSync(prefix + ".json", JSON.stringify(out, null, 1));
console.log(prefix, fs.statSync(prefix + ".webp").size, "bytes webp,", u8.length, "bytes touch");
