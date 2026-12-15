#!/usr/bin/env python3
"""Pull the art, sounds and text out of Spaceward Ho! 2.0 for DOS.

    python3 tools/extract/dos.py <folder with HO.PRS and HOCOLOR.PRS>

Writes assets/skins/dos/: sprites/*.png, sounds/*.wav, strings.json and
manifest.json. The DOS game keeps everything in "PRS" resource files:
a 48-byte header, then records of
    type[4]  id(u16)  name[18]  length(u32, includes this 28-byte header)  data
Pictures are ordinary Windows BMPs. IL8/IS8 are 32x32 and 16x16 colour
icons whose masks are the ILM/ISM icons in HO.PRS (white = solid). DIBs
(ship parts, title pictures) have no mask; their plain background
(white or black) is made see-through where it touches the edges.
SND records are [u16 3][u16 sample count][u16 sample rate] then 8-bit
unsigned samples. STR 0 holds every text string as
[u16 id] text NUL.
"""
import io, json, os, struct, sys, wave
from collections import deque
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'assets', 'skins', 'dos')


def parse(path):
    d = open(path, 'rb').read()
    p, out = 0x30, []
    while p + 28 <= len(d):
        t = d[p:p + 4].rstrip(b'\0').decode('latin1')
        rid = struct.unpack('<H', d[p + 4:p + 6])[0]
        name = d[p + 6:p + 24].split(b'\0')[0].decode('latin1')
        ln = struct.unpack('<I', d[p + 24:p + 28])[0]
        if not t or ln < 28:
            break
        out.append((t, rid, name, d[p + 28:p + ln]))
        p += ln
    return out


def bmp(data):
    return Image.open(io.BytesIO(data))


def edges_clear(im, tol=14):
    """Make the background (the colour of the top-left pixel, white or
    black in these pictures) see-through where it touches the edges."""
    im = im.convert('RGBA')
    px = im.load()
    w, h = im.size
    br, bg_, bb, _ = px[0, 0]
    seen = [[False] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        if not (0 <= x < w and 0 <= y < h) or seen[y][x]:
            continue
        seen[y][x] = True
        r, g, b, a = px[x, y]
        if abs(r - br) <= tol and abs(g - bg_) <= tol and abs(b - bb) <= tol:
            px[x, y] = (r, g, b, 0)
            q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    return im


# The VGA DAC holds 6 bits a channel: the program loads each BMP's palette into it as byte >> 2, so the screen shows
# (v >> 2) expanded back to 8 bits. As DOSBox draws it (and every v20dos-orig capture shows: only the 16 values 0, 16, 32,
# 48, 69 ... 255 occur), x6 << 2 | x6 >> 4: the Mac-style 51, 102, 153, 204 become 48, 101, 154, 207 (15 Dec 2026).
VGA = [((v >> 2) << 2) | ((v >> 2) >> 4) for v in range(256)]


def vga(im):
    r, g, b, a = im.split()
    return Image.merge('RGBA', (r.point(VGA), g.point(VGA), b.point(VGA), a))


def main(src):
    mono = {(t, rid): data for t, rid, _, data in parse(os.path.join(src, 'HO.PRS'))}
    color = parse(os.path.join(src, 'HOCOLOR.PRS'))
    os.makedirs(os.path.join(OUT, 'sprites'), exist_ok=True)
    os.makedirs(os.path.join(OUT, 'sounds'), exist_ok=True)
    sprites = []
    for t, rid, _, data in color:
        if data[:2] != b'BM':
            continue
        im = bmp(data).convert('RGBA')
        if t in ('IL8', 'IS8'):
            m = mono.get(('ILM' if t == 'IL8' else 'ISM', rid))
            if m and m[:2] == b'BM':
                mask = bmp(m).convert('L').resize(im.size)
                im.putalpha(mask)
            key = ('i' if t == 'IL8' else 's') + str(rid)
        else:
            im = edges_clear(im)
            key = 'd' + str(rid)
        im = vga(im)
        im.save(os.path.join(OUT, 'sprites', key + '.png'), optimize=True)
        sprites.append(key)
    # The Startup window shows the New World Computing logo (DIB 9999, drawn in greys) while picture 1002 holds the screen's one VGA palette, so the
    # program shows the logo's colour numbers in 1002's colours (teal, green, pink ...: v20dos-orig-startup.png, 4522 of the logo's 4761 drawn pixels
    # the same, the rest in its last rows, which the window cuts at the foot of the logo's item). Kept as d9999-1002 beside the greys (15 Dec 2026).
    dib = {rid: data for t, rid, _, data in color if t == 'DIB'}
    if 9999 in dib and 1002 in dib:
        logo, pic = Image.open(io.BytesIO(dib[9999])), Image.open(io.BytesIO(dib[1002]))
        if logo.mode == 'P' and pic.mode == 'P':
            logo = logo.copy(); logo.putpalette(pic.getpalette())
            vga(edges_clear(logo.convert('RGBA'))).save(os.path.join(OUT, 'sprites', 'd9999-1002.png'), optimize=True)
            sprites.append('d9999-1002')
    sounds = []
    for (t, rid), data in mono.items():
        if t != 'SND':
            continue
        _, n, rate = struct.unpack('<HHH', data[:6])
        with wave.open(os.path.join(OUT, 'sounds', f'{rid}.wav'), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(1); w.setframerate(rate)
            w.writeframes(data[6:6 + n])
        sounds.append(rid)
    s = mono[('STR', 0)]
    p, strings = 0, {}
    while p + 2 < len(s):
        i = struct.unpack('<H', s[p:p + 2])[0]
        e = s.find(b'\0', p + 2)
        if e < 0:
            break
        strings[i] = s[p + 2:e].decode('cp437')
        p = e + 1
    json.dump(strings, open(os.path.join(OUT, 'strings.json'), 'w'), ensure_ascii=False, indent=0)
    json.dump({'sprites': sorted(sprites), 'sounds': sorted(sounds)}, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1)
    print(len(sprites), 'sprites,', len(sounds), 'sounds,', len(strings), 'strings ->', OUT)


if __name__ == '__main__':
    main(sys.argv[1])
