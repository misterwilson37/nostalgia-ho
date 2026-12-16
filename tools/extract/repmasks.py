# The report pictures' masks (Mac 5.0.5, 16 Dec 2026).
#
# FUN_100b9530 draws a report's picture with DrawPicture (PICT 9000 + n). Seventeen of PICTs 9000-9051 are DirectBitsRgn (opcode 0x9B):
# their pixels come with a mask region, and DrawPicture paints only inside it, so on the bubble the picture has no white square round it
# (shots 006, 090, 143). assets.py keeps the pixels and drops the region; this applies each PICT's region to the remake's sprite
# (assets/sprites/m<n>.png, the same pixels) and writes the masked copy for the mac5 skin.
#
#   python3 -I tools/extract/repmasks.py "<5.0.5's Spaceward Ho!.rsrc>"   ->  assets/skins/mac5/rep/m<n>.png
import struct, sys, os
from PIL import Image

def fork(path):
    f = open(path, 'rb').read()
    if f[:4] == b'\x00\x05\x16\x07':  # AppleDouble, as unar writes it: entry 2 is the resource fork
        n = struct.unpack('>H', f[24:26])[0]
        for i in range(n):
            eid, off, ln = struct.unpack('>III', f[26 + 12 * i:38 + 12 * i])
            if eid == 2: return f[off:off + ln]
    return f

def picts(f):
    doff, moff, dlen, mlen = struct.unpack('>IIII', f[:16])
    m = f[moff:moff + mlen]; tl = struct.unpack('>H', m[24:26])[0]
    out = {}
    for i in range(struct.unpack('>H', m[tl:tl + 2])[0] + 1):
        t, c, o = struct.unpack('>4sHH', m[tl + 2 + 8 * i:tl + 10 + 8 * i])
        if t != b'PICT': continue
        for j in range(c + 1):
            r, no, a = struct.unpack('>hhI', m[tl + o + 12 * j:tl + o + 12 * j + 8])
            do = a & 0xffffff; ln = struct.unpack('>I', f[doff + do:doff + do + 4])[0]
            out[r] = f[doff + do + 4:doff + do + 4 + ln]
    return out

def region(d):
    """The frame and the mask region of a version-2 PICT whose first image is DirectBitsRgn, else None."""
    frame = struct.unpack('>hhhh', d[2:10]); p = 10
    while p < len(d) - 1:
        if p % 2: p += 1
        op = struct.unpack('>H', d[p:p + 2])[0]; p += 2
        if op == 0x11: p += 2
        elif op == 0xc00: p += 24
        elif op == 0x1e: pass
        elif op == 0x01: p += struct.unpack('>H', d[p:p + 2])[0]
        elif op == 0xa0: p += 2
        elif op == 0xa1: p += 4 + struct.unpack('>H', d[p + 2:p + 4])[0]
        elif op == 0x9b:
            q = p + 4 + 2 + 8 + 36 + 8 + 8 + 2  # baseAddr, rowBytes, bounds, the PixMap's rest, srcRect, dstRect, mode
            size = struct.unpack('>H', d[q:q + 2])[0]
            return frame, d[q:q + size]
        else: return None
    return None

def mask(frame, rgn, w, h):
    """QuickDraw's region: its box, then (when not rectangular) each line's y and the x's where the inside flips, against the line above."""
    t, l, b, r = struct.unpack('>hhhh', rgn[2:10]); ft, fl = frame[0], frame[1]
    out = [[False] * w for _ in range(h)]
    if len(rgn) <= 10:
        for y in range(max(0, t - ft), min(h, b - ft)):
            for x in range(max(0, l - fl), min(w, r - fl)): out[y][x] = True
        return out
    vals = struct.unpack('>%dh' % ((len(rgn) - 10) // 2), rgn[10:])
    row = set(); lines = []; i = 0
    while i < len(vals) and vals[i] != 0x7fff:
        y = vals[i]; i += 1; xs = []
        while vals[i] != 0x7fff: xs.append(vals[i]); i += 1
        i += 1
        for k in range(0, len(xs) - 1, 2):
            for x in range(xs[k], xs[k + 1]): row ^= {x}
        lines.append((y, frozenset(row)))
    for n, (y, s) in enumerate(lines):
        y1 = lines[n + 1][0] if n + 1 < len(lines) else b
        for yy in range(y, y1):
            if 0 <= yy - ft < h:
                for x in s:
                    if 0 <= x - fl < w: out[yy - ft][x - fl] = True
    return out

if __name__ == '__main__':
    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
    dst = os.path.join(here, 'assets', 'skins', 'mac5', 'rep'); os.makedirs(dst, exist_ok=True)
    ps = picts(fork(sys.argv[1]))
    for n in range(9000, 9052):
        if n not in ps: continue
        got = region(ps[n])
        if not got: continue
        frame, rgn = got
        src = os.path.join(here, 'assets', 'sprites', 'm%d.png' % n)
        im = Image.open(src).convert('RGBA'); w, h = im.size
        if (w, h) != (frame[3] - frame[1], frame[2] - frame[0]): print(n, 'size differs from the frame', (w, h), frame); continue
        mk = mask(frame, rgn, w, h); px = im.load(); cut = 0
        for y in range(h):
            for x in range(w):
                if not mk[y][x]: px[x, y] = (0, 0, 0, 0); cut += 1
        im.save(os.path.join(dst, 'm%d.png' % n), optimize=True)
        print(n, 'masked', cut, 'of', w * h)
