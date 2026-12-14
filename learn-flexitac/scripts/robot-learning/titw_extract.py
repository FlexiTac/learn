# usage: python3 -I titw_extract.py <dataset.zarr.zip> <episode index> <out dir> [step]
# One episode of a Touch in the Wild UMI-style zarr: its camera frames (JPEG XL codestreams, as stored) as
# <out>/f0000.jxl ..., and its touch maps (float32, 12 x 64 per frame: left pad columns 0-31, right 32-63) as
# <out>/tactile.f32, every <step>-th frame. Writes <out>/meta.json (frames kept, source frame numbers, rate).
import json
import os
import struct
import sys
import zipfile

path, ep, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
step = int(sys.argv[4]) if len(sys.argv) > 4 else 1
z = zipfile.ZipFile(path)
ends_raw = z.read("meta/episode_ends/0")
ends = struct.unpack("<%dq" % (len(ends_raw) // 8), ends_raw)
shape = json.loads(z.read("meta/episode_ends/.zarray"))["shape"][0]
ends = ends[:shape]
start = 0 if ep == 0 else ends[ep - 1]
stop = ends[ep]
tz = json.loads(z.read("data/camera0_tactile/.zarray"))
cz = tz["chunks"][0]
per = 12 * 64
os.makedirs(out, exist_ok=True)
frames = list(range(start, stop, step))
tac = bytearray()
cache = {}
for k, f in enumerate(frames):
    with open(os.path.join(out, "f%04d.jxl" % k), "wb") as fh:
        fh.write(z.read("data/camera0_rgb/%d.0.0.0" % f))
    c = f // cz
    if c not in cache:
        cache[c] = z.read("data/camera0_tactile/%d.0.0" % c)
    o = (f - c * cz) * per * 4
    tac += cache[c][o : o + per * 4]
with open(os.path.join(out, "tactile.f32"), "wb") as fh:
    fh.write(tac)
json.dump({"episode": ep, "source_frames": [start, stop], "step": step, "frames": len(frames), "hz": 59.94 / step}, open(os.path.join(out, "meta.json"), "w"))
print(ep, start, stop, "kept", len(frames))
