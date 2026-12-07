#!/usr/bin/env python3
"""The program's 16 x 16 icon in System 7.5's menu bar (the application menu):
its own ics8 200 masked by ics# 200 when it has one (3.0.1), else its icl8
200 masked by ICN# 200 made small as System 7.5 makes it (4.0.5). The
program's icons, not the Color Picts file's (whose icl8/ics8 200 are other
pictures: the skins' i200/s200).

    python3 tools/extract/shrink_icon.py "<Spaceward Ho! 3.0.1 or 4.0.5>" assets/skins/mac3c/sprites/app16.png
    python3 tools/extract/shrink_icon.py --bw "<Spaceward Ho! 3.0.1 or 4.0.5>" assets/skins/mac3/sprites/app16.png

--bw: a black-and-white screen's (the skins mac3, mac4): the 1-bit members, ics# 200 (3.0.1) or ICN#
200 made small by the same rule, which on one bit is black wherever any of the four is black. (No
black-and-white capture: the rule is the colour one, read off s7-67, where the highest index wins and
an OR of the indices does not: 91 pixels off.)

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


def mono(d, size):
    """An ICN# / ics# as an RGBA image: black where the icon's bit is set, white elsewhere in the mask, clear outside it."""
    n = size * size // 8
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    px = im.load()
    bit = lambda b, x, y: (b[y * size // 8 + x // 8] >> (7 - x % 8)) & 1
    for y in range(size):
        for x in range(size):
            if bit(d[n:2 * n], x, y):
                px[x, y] = (0, 0, 0, 255) if bit(d[:n], x, y) else (255, 255, 255, 255)
    return im


def app_icon_bw(res):
    if ('ics#', 200) in res:
        return mono(res[('ics#', 200)][1], 16)
    return shrink(mono(res[('ICN#', 200)][1], 32))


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
    bw = sys.argv[1] == '--bw'
    a = sys.argv[2:] if bw else sys.argv[1:]
    res = mac4.fork(a[0], os.path.dirname(os.path.abspath(a[1])))
    (app_icon_bw if bw else app_icon)(res).save(a[1])
