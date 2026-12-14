# Minimal, pickle-free .npz / .npy reader (no numpy on this machine). Refuses object arrays.
#   python3 -I npz.py <file.npz>      lists each array: name, dtype, shape, fortran order
import ast
import struct
import sys
import zipfile

FMT = {"<f4": "f", "<f8": "d", "<i4": "i", "<i8": "q", "<u4": "I", "|u1": "B", "|i1": "b", "<i2": "h", "<u2": "H", "|b1": "?", "<f2": "e"}


def header(f):
    magic = f.read(6)
    assert magic == b"\x93NUMPY", "not a .npy"
    major, _ = f.read(2)
    hlen = struct.unpack("<H" if major == 1 else "<I", f.read(2 if major == 1 else 4))[0]
    h = ast.literal_eval(f.read(hlen).decode("latin1"))
    assert "O" not in h["descr"], "object array (pickle): refused"
    return h


class Npz:
    def __init__(self, path):
        self.z = zipfile.ZipFile(path)

    def names(self):
        return [n[:-4] for n in self.z.namelist() if n.endswith(".npy")]

    def info(self, name):
        with self.z.open(name + ".npy") as f:
            return header(f)

    def rows(self, name, start, stop):
        """Values of rows start..stop-1 along axis 0, flat, as a Python list (C order only)."""
        with self.z.open(name + ".npy") as f:
            h = header(f)
            assert not h["fortran_order"]
            shape = h["shape"]
            per = 1
            for s in shape[1:]:
                per *= s
            code = FMT[h["descr"]]
            size = struct.calcsize(code)
            f.seek(f.tell() + start * per * size)
            n = (stop - start) * per
            return list(struct.unpack("<%d%s" % (n, code), f.read(n * size))), shape


if __name__ == "__main__":
    z = Npz(sys.argv[1])
    for n in z.names():
        h = z.info(n)
        print(f"{n:28s} {h['descr']:5s} {h['shape']} fortran={h['fortran_order']}")
