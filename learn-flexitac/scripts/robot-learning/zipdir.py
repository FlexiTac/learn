# usage: python3 -I zipdir.py <tail.bin> <total size> [filter]
# Lists a remote zip's entries from a downloaded tail (end-of-central-directory + central directory, zip64 aware):
# name, method (0 stored, 8 deflate), compressed size, size, local header offset. Prints JSON lines.
import json
import struct
import sys

tail_path, total = sys.argv[1], int(sys.argv[2])
flt = sys.argv[3] if len(sys.argv) > 3 else ""
b = open(tail_path, "rb").read()
base = total - len(b)  # file offset of b[0]
i = b.rfind(b"PK\x05\x06")
assert i >= 0, "no EOCD"
(_, _, _, _, n, cd_size, cd_off, _) = struct.unpack("<IHHHHIIH", b[i : i + 22])
j = b.rfind(b"PK\x06\x07")
if j >= 0:  # zip64 locator -> zip64 EOCD
    (z64_off,) = struct.unpack("<Q", b[j + 8 : j + 16])
    k = z64_off - base
    (_, _, _, _, _, _, n, _, cd_size, cd_off) = struct.unpack("<IQHHIIQQQQ", b[k : k + 56])
p = cd_off - base
assert p >= 0, f"central directory starts before the tail: need {-p} more bytes"
out = []
for _ in range(n):
    sig, _, _, _, method, _, _, _, csize, usize, nlen, xlen, clen, _, _, _, off = struct.unpack("<IHHHHHHIIIHHHHHII", b[p : p + 46])
    assert sig == 0x02014B50
    name = b[p + 46 : p + 46 + nlen].decode()
    extra = b[p + 46 + nlen : p + 46 + nlen + xlen]
    q = 0
    while q < len(extra):
        hid, hlen = struct.unpack("<HH", extra[q : q + 4])
        if hid == 1:
            vals = extra[q + 4 : q + 4 + hlen]
            r = 0
            if usize == 0xFFFFFFFF:
                (usize,) = struct.unpack("<Q", vals[r : r + 8]); r += 8
            if csize == 0xFFFFFFFF:
                (csize,) = struct.unpack("<Q", vals[r : r + 8]); r += 8
            if off == 0xFFFFFFFF:
                (off,) = struct.unpack("<Q", vals[r : r + 8]); r += 8
        q += 4 + hlen
    p += 46 + nlen + xlen + clen
    if flt in name:
        out.append({"name": name, "method": method, "csize": csize, "size": usize, "off": off})
for e in out:
    print(json.dumps(e))
print(f"# {n} entries, {len(out)} shown", file=sys.stderr)
