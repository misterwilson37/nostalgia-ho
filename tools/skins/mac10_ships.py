#!/usr/bin/env python3
"""The Mac 1.0 skin's ship pictures (assets/skins/mac10/sprites/m10ship-*.png): the remake's own, not 1.0's.

No copy of Spaceward Ho! 1.0 (1990) is known, and its manual shows no ship: it says only that battles could be watched "graphically"
("Graphic battles are not meant to show realistically how the battle went -- just what happened", p. 31). Jake asked (17 Dec 2026) for
the 1.0 skin to draw what later rulesets add in the manual's style, with free rein. These are drawn here in the manner of the manual's
map pictures (tools/skins/mac10_icons.py): 32 x 32 one-bit icons, a white body with black lines and 50% dither, a black outline and a
white rim outside it (so each reads on the black map and battle window and on a white list alike). The manual's planets wear cowboy
hats, so the ships are the frontier's, flying right:

- scout: a lone rider's rocket, slim, a pennant on its aerial;
- fighter: a six-shooter with a rocket's flame;
- colony: a covered wagon, the settlers' canvas over its wheels and a rocket's flame (Westward Ho!);
- satellite: a small moon in a lasso's loop, the rope's end trailing;
- tanker: a water barrel with hoops, fins and a spigot;
- dread (the Dreadnought, 4.0.5 on): a river steamboat, two smokestacks and a paddle wheel;
- bio (the Biological, 4.0.5 on): a tumbleweed;
- decoy (the Decoy, 5.0.5): a false front, a saloon's painted face propped up from behind.

Each is drawn with PIL's unsmoothed primitives on a 32 x 32 grid: 1 the body (white), 2 ink (black), 3 dither (a 50% checker). The rim
is every clear pixel touching the picture (8 ways). Also the rank picture, m10badge.png (a sheriff's tin star, 64 x 64; badge below). Run: python3 -I tools/skins/mac10_ships.py (adds them to the skin's manifest).
"""
import json, os, random
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'assets', 'skins', 'mac10')
BODY, INK, DITH = 1, 2, 3


def flame(d, x0, y0, x1, y1):
    """a rocket's exhaust, pointing left: a dithered teardrop with an inked edge"""
    d.polygon([(x1, y0), (x0, (y0 + y1) // 2), (x1, y1)], fill=DITH, outline=INK)


def scout(d):
    flame(d, 1, 14, 7, 18)
    d.polygon([(5, 11), (10, 13), (10, 19), (5, 21)], fill=BODY, outline=INK)  # the fins
    d.polygon([(8, 13), (22, 13), (30, 16), (22, 19), (8, 19)], fill=BODY, outline=INK)
    d.line([(11, 13), (11, 19)], fill=INK); d.line([(22, 13), (22, 19)], fill=INK)
    d.ellipse((15, 14, 18, 17), fill=DITH, outline=INK)  # the porthole
    d.line([(13, 12), (13, 5)], fill=INK)  # the aerial and its pennant
    d.polygon([(14, 5), (20, 7), (14, 9)], fill=DITH, outline=INK)


def fighter(d):
    flame(d, 1, 10, 6, 15)
    d.polygon([(6, 9), (10, 9), (10, 17), (7, 26), (3, 26), (6, 17)], fill=BODY, outline=INK)  # the grip
    d.line([(5, 21), (7, 21)], fill=INK); d.line([(4, 24), (6, 24)], fill=INK)
    d.rectangle((9, 8, 18, 18), fill=BODY, outline=INK)  # the frame and cylinder
    for x in (11, 13, 15): d.line([(x, 9), (x, 17)], fill=INK)
    d.rectangle((12, 10, 16, 16), fill=None, outline=INK)
    d.polygon([(8, 8), (8, 4), (11, 6), (11, 8)], fill=BODY, outline=INK)  # the hammer
    d.rectangle((18, 9, 30, 13), fill=BODY, outline=INK)  # the barrel
    d.line([(19, 11), (29, 11)], fill=INK)
    d.line([(28, 8), (29, 8)], fill=INK)  # the front sight
    d.arc((12, 15, 20, 23), 0, 180, fill=INK)  # the trigger guard
    d.line([(15, 18), (15, 20)], fill=INK)


def colony(d):
    flame(d, 0, 15, 5, 20)
    d.chord((5, 4, 25, 26), 180, 360, fill=BODY, outline=INK)  # the canvas
    for x0 in (10, 15, 20): d.line([(x0, 5), (x0, 15)], fill=INK)
    for y, x in ((9, 7), (12, 6), (9, 22), (12, 23)): d.point((x, y), fill=INK)
    d.rectangle((4, 15, 27, 19), fill=DITH, outline=INK)  # the wagon's bed
    d.line([(27, 18), (31, 20)], fill=INK)  # its tongue
    for cx in (9, 21):  # the wheels
        d.ellipse((cx - 5, 17, cx + 5, 27), fill=BODY, outline=INK)
        d.line([(cx - 4, 22), (cx + 4, 22)], fill=INK); d.line([(cx, 18), (cx, 26)], fill=INK)
        d.line([(cx - 3, 19), (cx + 3, 25)], fill=INK); d.line([(cx - 3, 25), (cx + 3, 19)], fill=INK)
        d.point((cx, 22), fill=BODY)


def satellite(d):
    d.arc((2, 11, 28, 21), 180, 360, fill=INK)  # the loop behind the moon
    d.ellipse((8, 6, 22, 20), fill=BODY, outline=INK)
    d.ellipse((11, 9, 14, 12), fill=DITH, outline=INK); d.ellipse((16, 13, 19, 16), fill=DITH, outline=INK); d.point((12, 16), fill=INK)
    d.arc((2, 11, 28, 21), 0, 180, fill=INK)  # the loop in front
    d.arc((2, 12, 28, 22), 20, 160, fill=INK)
    d.line([(26, 19), (27, 22), (25, 25), (27, 28), (30, 29)], fill=INK)  # the rope's end


def tanker(d):
    flame(d, 0, 14, 4, 18)
    d.polygon([(4, 9), (9, 11), (9, 21), (4, 23)], fill=BODY, outline=INK)  # the fins
    d.ellipse((22, 8, 28, 24), fill=BODY, outline=INK)  # the barrel: its far end, its staves, its near end
    d.rectangle((9, 8, 25, 24), fill=BODY, outline=None)
    d.line([(9, 8), (25, 8)], fill=INK); d.line([(9, 24), (25, 24)], fill=INK)
    d.ellipse((6, 8, 12, 24), fill=BODY, outline=INK)
    for x in (14, 21): d.rectangle((x, 8, x + 1, 24), fill=INK)  # the hoops
    for y in (12, 16, 20): d.line([(16, y), (19, y)], fill=DITH)
    d.rectangle((28, 17, 30, 19), fill=BODY, outline=INK)  # the spigot


def dread(d):
    for x in (11, 17): d.ellipse((x - 2, 0, x + 3, 4), fill=DITH, outline=None)  # the smoke
    d.polygon([(1, 19), (31, 19), (27, 25), (4, 25)], fill=BODY, outline=INK)  # the hull
    d.line([(3, 22), (29, 22)], fill=INK)
    d.rectangle((6, 14, 25, 19), fill=BODY, outline=INK)  # the main deck
    for x in range(8, 24, 3): d.point((x, 16), fill=INK); d.point((x, 17), fill=INK)
    d.rectangle((9, 10, 21, 14), fill=BODY, outline=INK)  # the pilot house
    d.line([(12, 12), (18, 12)], fill=DITH)
    for x in (10, 16): d.rectangle((x, 4, x + 2, 10), fill=BODY, outline=INK); d.line([(x - 1, 4), (x + 3, 4)], fill=INK)  # the stacks
    d.ellipse((0, 12, 10, 22), fill=BODY, outline=INK)  # the paddle wheel at the stern
    d.line([(1, 17), (9, 17)], fill=INK); d.line([(5, 13), (5, 21)], fill=INK); d.line([(2, 14), (8, 20)], fill=INK); d.line([(2, 20), (8, 14)], fill=INK)


def bio(d):
    rnd = random.Random(1990)
    for y, x in ((26, 2), (22, 0), (29, 6)): d.line([(x, y), (x + 3, y)], fill=INK)  # its tumble
    d.ellipse((5, 4, 29, 28), fill=BODY, outline=INK)
    t = Image.new('L', (32, 32), 0); td = ImageDraw.Draw(t)  # the tangle, kept inside the ball
    for _ in range(16):
        a, b = rnd.uniform(0, 360), rnd.uniform(70, 160)
        r = rnd.randint(3, 7); cx, cy = rnd.randint(10, 24), rnd.randint(9, 23)
        td.arc((cx - r, cy - r, cx + r, cy + r), a, a + b, fill=INK)
    m = Image.new('L', (32, 32), 0); ImageDraw.Draw(m).ellipse((6, 5, 28, 27), fill=255)
    d._image.paste(t, (0, 0), Image.composite(t, Image.new('L', (32, 32), 0), m).point(lambda v: 255 if v else 0))


def decoy(d):
    d.line([(20, 14), (29, 28)], fill=INK); d.line([(21, 14), (30, 28)], fill=INK)  # the prop behind
    d.rectangle((10, 3, 20, 8), fill=BODY, outline=INK)  # the false front's sign
    for x in range(12, 19, 2): d.point((x, 5), fill=INK); d.point((x + 1, 6), fill=INK)
    d.rectangle((5, 8, 25, 26), fill=BODY, outline=INK)  # the front
    d.line([(5, 15), (25, 15)], fill=INK)
    for x in (7, 19): d.rectangle((x, 10, x + 4, 13), fill=DITH, outline=INK)  # the upstairs windows
    d.rectangle((12, 18, 18, 26), fill=BODY, outline=INK); d.line([(15, 18), (15, 26)], fill=INK)  # the swinging doors
    for x in (7, 20): d.rectangle((x, 18, x + 3, 22), fill=DITH, outline=INK)
    d.line([(3, 26), (27, 26)], fill=INK)



def badge(d):
    """The rank picture (Rank history, the Master Point List: later rulesets' ranks; 1.0 had none): a sheriff's tin star, 64 x 64, its six
    points tipped with balls, a ring round the middle with a small star stamped in it. The same for every rank."""
    import math
    c, R, r = 32, 25, 13
    pts = []
    for k in range(12):
        a = math.pi / 2 + k * math.pi / 6
        rr = R if k % 2 == 0 else r
        pts.append((round(c + rr * math.cos(a)), round(c - rr * math.sin(a))))
    d.polygon(pts, fill=DITH, outline=INK)
    for k in range(6):
        a = math.pi / 2 + k * math.pi / 3
        x, y = round(c + (R + 3) * math.cos(a)), round(c - (R + 3) * math.sin(a))
        d.ellipse((x - 3, y - 3, x + 3, y + 3), fill=BODY, outline=INK)
    d.ellipse((c - 11, c - 11, c + 11, c + 11), fill=BODY, outline=INK)
    d.ellipse((c - 8, c - 8, c + 8, c + 8), fill=None, outline=INK)
    small = []  # a small star stamped in the ring
    for k in range(10):
        a = math.pi / 2 + k * math.pi / 5
        rr = 6 if k % 2 == 0 else 2.5
        small.append((round(c + rr * math.cos(a)), round(c - rr * math.sin(a))))
    d.polygon(small, fill=INK, outline=INK)


SHIPS = {'scout': scout, 'fighter': fighter, 'colony': colony, 'satellite': satellite, 'tanker': tanker, 'dread': dread, 'bio': bio, 'decoy': decoy}


def render(draw, N=32):
    im = Image.new('L', (N, N), 0)
    draw(ImageDraw.Draw(im))
    px = im.load()
    out = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    W, B = (255, 255, 255, 255), (0, 0, 0, 255)
    for y in range(N):
        for x in range(N):
            v = px[x, y]
            if v == BODY: out.putpixel((x, y), W)
            elif v == INK: out.putpixel((x, y), B)
            elif v == DITH: out.putpixel((x, y), B if (x + y) % 2 else W)
            elif any(0 <= x + i < N and 0 <= y + j < N and px[x + i, y + j] for i in (-1, 0, 1) for j in (-1, 0, 1)): out.putpixel((x, y), W)  # the rim
    return out


def main():
    os.makedirs(os.path.join(OUT, 'sprites'), exist_ok=True)
    names = []
    for k, f in SHIPS.items():
        render(f).save(os.path.join(OUT, 'sprites', 'm10ship-' + k + '.png'))
        names.append('m10ship-' + k)
    render(badge, 64).save(os.path.join(OUT, 'sprites', 'm10badge.png')); names.append('m10badge')
    mf = os.path.join(OUT, 'manifest.json')
    with open(mf) as fh: man = json.load(fh)
    man['sprites'] = sorted(set(n for n in man['sprites'] if not n.startswith('m10ship-') and n != 'm10badge') | set(names))
    with open(mf, 'w') as fh:
        json.dump(man, fh, indent=1)
        fh.write('\n')


if __name__ == '__main__':
    main()
