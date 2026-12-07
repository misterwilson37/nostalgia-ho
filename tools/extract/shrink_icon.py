#!/usr/bin/env python3
"""The program's 16 x 16 icon in System 7.5's menu bar (the application menu):
its own ics8 200 masked by ics# 200 when it has one (3.0.1), else its icl8
200 masked by ICN# 200 made small as System 7.5 makes it (4.0.5). The
program's icons, not the Color Picts file's (whose icl8/ics8 200 are other
pictures: the skins' i200/s200).

    python3 tools/extract/shrink_icon.py "<Spaceward Ho! 3.0.1 or 4.0.5>" assets/skins/mac3c/sprites/app16.png

The argument is the program's resource fork, as tools/extract/mac4.py takes it.

Each small pixel takes the highest index, in the Mac's standard 8-bit
palette, of the four pixels it covers (a pixel outside the mask counts as
0, white); the result is clear where all four are outside the mask. Checked
against Jake's 4.0.5 System 7 capture (s7-67, the menu bar at 608, 1): all
256 pixels the same. (A fixed corner of each block is 80-96 pixels off;
the darkest of the four, 16; an average, more.)
"""
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image  # noqa: E402
import mac3, mac4  # noqa: E402


def app_icon(res):
    pal = mac3.mac_palette()
    if ('ics8', 200) in res:
        return mac3.colour_icon(res[('ics8', 200)][1], res[('ics#', 200)][1], 16, pal)
    return shrink(mac3.colour_icon(res[('icl8', 200)][1], res[('ICN#', 200)][1], 32, pal))


def shrink(im):
    pal = mac3.mac_palette()
    idx = {c: i for i, c in enumerate(pal)}
    src = im.convert('RGBA').load()
    out = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    px = out.load()
    for y in range(16):
        for x in range(16):
            pts = [src[2 * x + i, 2 * y + j] for j in (0, 1) for i in (0, 1)]
            if not any(p[3] for p in pts):
                continue
            px[x, y] = pal[max(idx[p[:3]] if p[3] else 0 for p in pts)] + (255,)
    return out


if __name__ == '__main__':
    app_icon(mac4.fork(sys.argv[1], os.path.dirname(os.path.abspath(sys.argv[2])))).save(sys.argv[2])
