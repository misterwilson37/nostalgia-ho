#!/usr/bin/env python3
"""The patch's new outfits: recolours of each skin's own player pictures (12 Dec 2026, at Jake's ask).

The 5.0.5 family has 16 outfits (5.0.5, iOS, Android, the remake's classic and Cozy sets) and the Palm 9; 1.2 to 4.0.5
have 20. With more players than outfits (the patch's twentyPlayers and palmHotSeat: up to 20), the rest wear new
colours of the game's own outfits, made here. Nothing is drawn: each new outfit is one of the set's own pictures with
its hat's colour (and whatever shares that colour: a bandana, pigtails) moved to another colour, the rest of the
picture (the face, the glasses, the other accessories) untouched. The sets share one order (outfit n is the same
design in every set; the Palm's 9 are the first 9), so each new outfit is the same colour in every skin:

  17 pink      (the red hat, 0)          18 charcoal  (the orange hat with a bandana, 5)
  19 cream     (the green hat with a moustache, 3)   20 sky blue (the olive hat with pigtails, 13; the Palm: the purple, 6)

and the Palm's 10th to 16th take the colours of the 16-outfit sets' own 10th to 16th (measured from the classic set).

    python3 tools/extract/outfits.py          # writes the new pictures and adds them to the manifests
    python3 tools/extract/outfits.py --check  # says whether the files match what it would write
"""
import colorsys, json, math, os, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
A = lambda *p: os.path.join(ROOT, 'assets', *p)

# the new outfits past 16: (base outfit, target hat colour as hue in degrees, saturation, value)
NEW16 = {16: (0, 330, 0.62, 0.92), 17: (5, 30, 0.08, 0.30), 18: (3, 42, 0.30, 0.95), 19: (13, 200, 0.50, 0.98)}
# the Palm's own bases for its 10th to 20th (its 9 are the 16-sets' first 9; 13 has no Palm picture)
PALM_BASE = {9: 1, 10: 7, 11: 5, 12: 3, 13: 2, 14: 0, 15: 3, 16: 0, 17: 5, 18: 3, 19: 6}


def hsv(px):
    r, g, b, a = px
    return colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)


def hat_pixels(im):
    """The hat: the saturated pixels of the picture's upper part (the hats sit on top in every set)."""
    w, h = im.size
    out = []
    for y in range(int(h * 0.5)):
        for x in range(w):
            p = im.getpixel((x, y))
            if p[3] < 128: continue
            H, S, V = hsv(p)
            if S > 0.3 and V > 0.15: out.append((H, S, V))
    return out


def circ_mean(hs):
    sx = sum(math.cos(2 * math.pi * h) for h in hs); sy = sum(math.sin(2 * math.pi * h) for h in hs)
    return (math.atan2(sy, sx) / (2 * math.pi)) % 1


def hat_colour(im):
    px = hat_pixels(im)
    if not px: return None
    h0 = circ_mean([p[0] for p in px])
    near = [p for p in px if min(abs(p[0] - h0), 1 - abs(p[0] - h0)) < 0.1] or px
    return (circ_mean([p[0] for p in near]), sum(p[1] for p in near) / len(near), sum(p[2] for p in near) / len(near))


def recolour(im, target):
    """The base picture with every pixel of its hat's colour family moved to the target colour (hue, mean saturation, mean value)."""
    im = im.convert('RGBA'); base = hat_colour(im)
    if base is None: raise SystemExit('no hat found')
    h0, s0, v0 = base; th, ts, tv = target
    out = im.copy()
    for y in range(im.height):
        for x in range(im.width):
            p = im.getpixel((x, y))
            if p[3] == 0: continue
            H, S, V = hsv(p)
            d = (H - h0 + 0.5) % 1 - 0.5
            if S < 0.2 or abs(d) > 0.09: continue
            nh = (th / 360 + d * 0.5) % 1
            ns = min(1, S * ts / max(s0, 0.01)); nv = min(1, V * tv / max(v0, 0.01))
            r, g, b = colorsys.hsv_to_rgb(nh, ns, nv)
            out.putpixel((x, y), (round(r * 255), round(g * 255), round(b * 255), p[3]))
    return out


def targets_16():
    """the 16-outfit sets' colours, for the Palm's 10th to 16th: measured from the classic set's men"""
    t = {}
    for n in range(9, 16):
        h, s, v = hat_colour(Image.open(A('sprites', f'bad{n}_0.png')).convert('RGBA'))
        t[n] = (h * 360, s, v)
    for n, (b, h, s, v) in NEW16.items(): t[n] = (h, s, v)
    return t


def jobs():
    """(output path, base picture path, base outfit, target) for every new picture, and the manifest entries"""
    J = []; M = {}
    T16 = {n: (h, s, v) for n, (b, h, s, v) in NEW16.items()}
    # the classic set (assets/sprites) and the Cozy skin's: bad<n>_<0 man|1 woman>
    for d, man in ((('sprites',), 'manifest.json'), (('skins', 'cozy', 'sprites'), os.path.join('skins', 'cozy', 'manifest.json'))):
        for n, (b, *_) in NEW16.items():
            for f in (0, 1):
                J.append((A(*d, f'bad{n}_{f}.png'), A(*d, f'bad{b}_{f}.png'), T16[n])); M.setdefault(man, []).append(f'bad{n}_{f}')
    # iOS and Android: enemy_<n>_<m|f> (the map) and player_list_<n>_<m|f> (the lists; 16 is your own, so the new ones are 17-20)
    for n, (b, *_) in NEW16.items():
        for f in ('m', 'f'):
            J.append((A('skins', 'ios', 'sprites', f'enemy_{n}_{f}.png'), A('skins', 'ios', 'sprites', f'enemy_{b}_{f}.png'), T16[n]))
            J.append((A('skins', 'ios', 'sprites', f'player_list_{n + 1}_{f}.png'), A('skins', 'ios', 'sprites', f'player_list_{b}_{f}.png'), T16[n]))
            M.setdefault(os.path.join('skins', 'ios', 'manifest.json'), []).extend([f'enemy_{n}_{f}', f'player_list_{n + 1}_{f}'])
    # the Palm: b2818 + n (+9 a woman) on the map, b2918 / l2918 in the lists; the new ones b2840 + n - 9 (b2860 a woman), b2940 / l2940 (2960)
    T = targets_16()
    for n, b in PALM_BASE.items():
        for (old, new, pre) in ((2818, 2840, 'b'), (2918, 2940, 'b'), (2918, 2940, 'l')):
            for f in (0, 1):
                src = A('skins', 'palm', 'sprites', f'{pre}{old + b + 9 * f}.png'); dst = A('skins', 'palm', 'sprites', f'{pre}{new + 20 * f + n - 9}.png')
                J.append((dst, src, T[n])); M.setdefault(os.path.join('skins', 'palm', 'manifest.json'), []).append(os.path.basename(dst)[:-4])
    return J, M


def strip_5():
    """5.0.5's player strip (assets/skins/mac5/players.png, PICT 10000's 2 x 19 cells of 21): rows 19-22 the new outfits"""
    src = Image.open(A('skins', 'mac5', 'players.png')).convert('RGBA')
    base = src.crop((0, 0, 42, 399))
    out = Image.new('RGBA', (42, 399 + 4 * 21), (0, 0, 0, 0)); out.paste(base, (0, 0))
    for k, (n, (b, h, s, v)) in enumerate(NEW16.items()):
        for col in (0, 1):
            cell = base.crop((col * 21, b * 21, col * 21 + 20, b * 21 + 20))
            out.paste(recolour(cell, (h, s, v)), (col * 21, (19 + k) * 21))
    return out


def main():
    check = '--check' in sys.argv
    J, M = jobs(); bad = 0
    for dst, src, t in J:
        im = recolour(Image.open(src), t)
        if check:
            if not os.path.exists(dst) or Image.open(dst).convert('RGBA').tobytes() != im.tobytes(): print('differs:', dst); bad += 1
        else: im.save(dst)
    st = strip_5(); p5 = A('skins', 'mac5', 'players.png')
    if check:
        if Image.open(p5).convert('RGBA').tobytes() != st.tobytes() or Image.open(p5).size != st.size: print('differs:', p5); bad += 1
    else: st.save(p5)
    for man, names in M.items():
        p = A(man); m = json.load(open(p))
        add = [x for x in names if x not in m['sprites']]
        if add:
            if check: print('not in', man + ':', ' '.join(add)); bad += 1
            else:
                m['sprites'] = m['sprites'] + add
                json.dump(m, open(p, 'w'), indent=1); open(p, 'a').write('\n')
    print(('outfits: %d differ' % bad) if check else 'outfits: %d pictures, 5.0.5\'s strip, %d manifests' % (len(J), len(M)))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
