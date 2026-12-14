# usage: python3 -I zipget.py <url> <entries.jsonl> <out dir> <name> [<name> ...]
# Fetches single entries of a remote zip with HTTP range requests (stored or deflated), writes each to
# <out dir>/<name with / replaced by __>. Only for entries listed by zipdir.py.
import json
import os
import struct
import subprocess
import sys
import zlib

url, listing, out = sys.argv[1], sys.argv[2], sys.argv[3]
names = sys.argv[4:]
entries = {e["name"]: e for e in (json.loads(l) for l in open(listing))}


def get(a: int, b: int) -> bytes:
    r = subprocess.run(["curl", "-sfL", "-r", f"{a}-{b}", url], check=True, capture_output=True)
    return r.stdout


for name in names:
    e = entries[name]
    head = get(e["off"], e["off"] + 30 + len(name.encode()) + 256 + e["csize"])
    sig, _, _, method, _, _, _, _, _, nlen, xlen = struct.unpack("<IHHHHHIIIHH", head[:30])
    assert sig == 0x04034B50, name
    start = 30 + nlen + xlen
    data = head[start : start + e["csize"]]
    if len(data) < e["csize"]:
        data = get(e["off"] + start, e["off"] + start + e["csize"] - 1)
    if method == 8:
        data = zlib.decompress(data, -15)
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, name.replace("/", "__")), "wb") as f:
        f.write(data)
    print(name, len(data))
