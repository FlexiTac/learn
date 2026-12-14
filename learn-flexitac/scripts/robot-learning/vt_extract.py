# usage: python3 -I vt_extract.py <train.npz> <trajectory index> <out prefix> [step]
# One VT-Refine demonstration, packed for the site (Lesson 1.6's data sample, src/widgets/robot-learning.ts):
#   <prefix>.bin  little-endian, in this order, every <step>-th frame:
#     camera points   uint16 [frames][nPc][3]   (x, y, z) = origin + value * unit   (metres)
#     touch points    uint16 [frames][nTac][3]  same frame and units
#     readings        uint8  [frames][nTac]     round(reading * 255), reading 0..1 as recorded
#     (padding to 4 bytes)
#     joint positions float32 [frames][16]      as recorded
#   <prefix>.json  frames, nPc, nTac, unit, origin, step, the source frames, and the layout above
import json
import struct
import sys

sys.path.insert(0, __file__.rsplit("/", 1)[0])
from npz import Npz  # noqa: E402

path, traj, prefix = sys.argv[1], int(sys.argv[2]), sys.argv[3]
step = int(sys.argv[4]) if len(sys.argv) > 4 else 2
z = Npz(path)
tl, _ = z.rows("traj_lengths", 0, z.info("traj_lengths")["shape"][0])
start = sum(tl[:traj])
stop = start + tl[traj]
n_pc = z.info("point_cloud")["shape"][2]
n_tac = z.info("tactile_points")["shape"][2]
pc, _ = z.rows("point_cloud", start, stop)
tac, _ = z.rows("tactile_points", start, stop)
js, _ = z.rows("joint_states", start, stop)
frames = list(range(0, stop - start, step))
xs, ys, zs = [], [], []
for f in frames:
    b = f * 3 * n_pc
    xs += pc[b : b + n_pc]; ys += pc[b + n_pc : b + 2 * n_pc]; zs += pc[b + 2 * n_pc : b + 3 * n_pc]
    b = f * 4 * n_tac
    xs += tac[b : b + n_tac]; ys += tac[b + n_tac : b + 2 * n_tac]; zs += tac[b + 2 * n_tac : b + 3 * n_tac]
origin = [min(xs), min(ys), min(zs)]
unit = 0.0005
span = max(max(xs) - origin[0], max(ys) - origin[1], max(zs) - origin[2])
assert span / unit < 65535, span


def q(v, o):
    return max(0, min(65535, round((v - o) / unit)))


out = bytearray()
for f in frames:
    b = f * 3 * n_pc
    for i in range(n_pc):
        out += struct.pack("<3H", q(pc[b + i], origin[0]), q(pc[b + n_pc + i], origin[1]), q(pc[b + 2 * n_pc + i], origin[2]))
for f in frames:
    b = f * 4 * n_tac
    for i in range(n_tac):
        out += struct.pack("<3H", q(tac[b + i], origin[0]), q(tac[b + n_tac + i], origin[1]), q(tac[b + 2 * n_tac + i], origin[2]))
for f in frames:
    b = f * 4 * n_tac + 3 * n_tac
    out += bytes(max(0, min(255, round(r * 255))) for r in tac[b : b + n_tac])
while len(out) % 4:
    out += b"\0"
for f in frames:
    out += struct.pack("<16f", *js[f * 16 : f * 16 + 16])
open(prefix + ".bin", "wb").write(out)
meta = {
    "source": path.rsplit("/", 1)[-1],
    "trajectory": traj,
    "sourceFrames": [0, stop - start],
    "step": step,
    "frames": len(frames),
    "nPc": n_pc,
    "nTac": n_tac,
    "joints": 16,
    "unit": unit,
    "origin": [round(v, 6) for v in origin],
    "layout": "uint16 camera points [frames][nPc][3], uint16 touch points [frames][nTac][3], uint8 readings [frames][nTac], pad to 4, float32 joints [frames][16]",
}
json.dump(meta, open(prefix + ".json", "w"), indent=1)
print(prefix, len(out), "bytes", meta["frames"], "frames, span %.3f m" % span)
