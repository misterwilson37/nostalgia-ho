#!/usr/bin/env python3
# The 25 rank icons of Mac 5.0.5 (icon suites 1001-1025: 'ics8' with its 'ics#' mask, 16 x 16), as one strip for the mac5 skin's
# Rank History list (LMasterPointsDataBrowser's Rank column, a Data Browser icon-and-text cell: FUN_100c61f0 asks FUN_10053c80 for
# GetIconSuite(row - 28999), rows numbered 30000 + the rank, so rank r shows suite 1001 + r).
#   python3 -I tools/extract/mac5_ranks.py <the 5.0.5 "Spaceward Ho!.rsrc" (the resource fork)> assets/skins/mac5/ranks.png
# The resource fork is in the private repo: extracted/mac-5.0.5/bundle/Spaceward Ho!.app/Contents/Resources/Spaceward Ho!.rsrc.
import struct, sys
from PIL import Image


def resources(path):
    d = open(path, 'rb').read()
    do, mo, dl, ml = struct.unpack('>IIII', d[:16])
    m = d[mo:mo + ml]
    tl = struct.unpack('>H', m[24:26])[0]
    n = struct.unpack('>H', m[28:30])[0] + 1
    out = {}
    for i in range(n):
        t, c, off = struct.unpack('>4sHH', m[tl + 2 + i * 8:tl + 10 + i * 8])
        for j in range(c + 1):
            rid, _no, _a, b, cc = struct.unpack('>hhBBH', m[tl + off + j * 12:tl + off + j * 12 + 8])
            o = do + (b << 16 | cc)
            ln = struct.unpack('>I', d[o:o + 4])[0]
            out[(t.decode('mac_roman'), rid)] = d[o + 4:o + 4 + ln]
    return out


def mac_palette():  # the system's 8-bit colour table (clut 8), as tools/extract/mac3.py
    v = [0xFF, 0xCC, 0x99, 0x66, 0x33, 0x00]
    pal = [(r, g, b) for r in v for g in v for b in v][:215]
    ramp = [0xEE, 0xDD, 0xBB, 0xAA, 0x88, 0x77, 0x55, 0x44, 0x22, 0x11]
    pal += [(x, 0, 0) for x in ramp] + [(0, x, 0) for x in ramp] + [(0, 0, x) for x in ramp] + [(x, x, x) for x in ramp]
    return pal + [(0, 0, 0)]


def main(src, dst):
    R, pal = resources(src), mac_palette()
    strip = Image.new('RGBA', (16 * 25, 16), (0, 0, 0, 0))
    for k in range(25):
        px, mk = R[('ics8', 1001 + k)], R[('ics#', 1001 + k)][32:64]
        for y in range(16):
            for x in range(16):
                if mk[y * 2 + x // 8] & (0x80 >> (x % 8)):
                    strip.putpixel((k * 16 + x, y), pal[px[y * 16 + x]] + (255,))
    strip.save(dst)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
