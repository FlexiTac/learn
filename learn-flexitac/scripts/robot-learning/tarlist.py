# usage: curl ... | python3 -I tarlist.py <max members> [<extract dir> <substring> ...]
# Reads a .tar.gz from stdin as a stream: prints each member (size, name); extracts regular files whose name contains
# one of the substrings (into <extract dir>, flattened, never outside it); stops after <max members>.
import os
import sys
import tarfile

limit = int(sys.argv[1])
out = sys.argv[2] if len(sys.argv) > 2 else None
want = sys.argv[3:]
n = 0
with tarfile.open(fileobj=sys.stdin.buffer, mode="r|gz") as t:
    for m in t:
        print(m.size, m.name, flush=True)
        if out and m.isfile() and any(w in m.name for w in want):
            os.makedirs(out, exist_ok=True)
            dst = os.path.join(out, m.name.replace("/", "__"))
            with t.extractfile(m) as src, open(dst, "wb") as f:
                f.write(src.read())
            print("  -> extracted", dst, flush=True)
        n += 1
        if n >= limit:
            break
