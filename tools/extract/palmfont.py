"""The Palm OS system fonts from a Palm OS ROM image (NFNT resources, Palm OS's FontType, version 0x9000).
    python3 -I tools/extract/palmfont.py <rom> <id> [text]      prints the text in that font, or the font's widths
The resource list's entries are type(4) id(2) local ID(4); a local ID is the address on card 0 (0x10000000 + the offset in
the ROM). FontType: fontType firstChar lastChar maxWidth kernMax nDescent fRectWidth fRectHeight owTLoc ascent descent leading
rowWords (13 words), the strike (rowWords x fRectHeight words), the location table (lastChar - firstChar + 3 words), and the
offset/width table owTLoc words on from the owTLoc word (one word a character: offset, width; 0xFFFF none)."""
import re, struct, sys


def fonts(rom):
    d, out = open(rom, 'rb').read(), {}
    for m in re.finditer(b'NFNT', d):
        t, rid, lid = struct.unpack('>4sHI', d[m.start():m.start() + 10])
        if 0x10000000 <= lid < 0x10000000 + len(d) and rid not in out:
            out[rid] = font(d, lid - 0x10000000)
    return out


def font(d, o):
    ft, fc, lc, mw, km, nd, fw, fh, ow, asc, desc, lead, rw = struct.unpack('>HHHHhhhhHhhhH', d[o:o + 26])
    strike = o + 26
    loc = strike + rw * 2 * fh
    n = lc - fc + 3
    locs = struct.unpack('>%dH' % n, d[loc:loc + 2 * n])
    owt = o + 16 + ow * 2
    ows = struct.unpack('>%dH' % n, d[owt:owt + 2 * n])
    rows = [int.from_bytes(d[strike + y * rw * 2:strike + (y + 1) * rw * 2], 'big') for y in range(fh)]
    bits = rw * 16
    glyphs = {}
    for i in range(n - 1):
        if ows[i] == 0xFFFF:
            continue
        c = fc + i if i < n - 2 else None  # (the last: the missing-character glyph)
        x0, x1 = locs[i], locs[i + 1]
        off, wid = ows[i] >> 8, ows[i] & 0xFF
        pix = [[(rows[y] >> (bits - 1 - x)) & 1 for x in range(x0, x1)] for y in range(fh)]
        glyphs[c] = (off + km, wid, pix)
    return {'first': fc, 'last': lc, 'height': fh, 'ascent': asc, 'descent': desc, 'leading': lead, 'kernMax': km, 'glyphs': glyphs}


def render(f, text):
    w = sum((f['glyphs'].get(ord(c)) or f['glyphs'][None])[1] for c in text)
    canvas = [[0] * w for _ in range(f['height'])]
    x = 0
    for c in text:
        off, wid, pix = f['glyphs'].get(ord(c)) or f['glyphs'][None]
        for y, row in enumerate(pix):
            for i, b in enumerate(row):
                if b and 0 <= x + off + i < w: canvas[y][x + off + i] = 1
        x += wid
    return canvas


def to_js(rom, out):
    """js/skins/palm/romfonts.js: window.PALMFONTS, Palm OS 4.1's stdFont, boldFont, largeFont and largeBoldFont (NFNT 32000-32003) and the large digits (NFNT 10003) in
    the m515's English ROM), by Palm character code: [offset, width, columns, row bits ...] (row bits: the leftmost column the
    highest bit); key 'm' the missing-character glyph."""
    import json
    F = fonts(rom)
    res = {}
    for name, rid in (('std', 32000), ('bold', 32001), ('large', 32002), ('largeBold', 32003), ('digits', 10003)):
        f = F[rid]
        g = {}
        for c, (off, wid, pix) in f['glyphs'].items():
            cols = len(pix[0]) if pix and pix[0] else 0
            g['m' if c is None else str(c)] = [off, wid, cols] + [int(''.join(map(str, r)) or '0', 2) for r in pix]
        res[name] = {'height': f['height'], 'ascent': f['ascent'], 'descent': f['descent'], 'g': g}
    with open(out, 'w') as o:
        o.write('// Palm OS 4.1\'s own fonts, from the m515\'s English ROM (NFNT 32000-32003: stdFont, boldFont, largeFont, largeBoldFont; 10003 the large digits), made by\n'
                '// tools/extract/palmfont.py. By Palm character code (Palm OS\'s Latin set, Windows-1252\'s for 128-255):\n'
                '// [offset, width, columns, one number a row: its pixels, the leftmost column the highest bit]; "m" the missing-character glyph.\n')
        o.write('window.PALMFONTS = ' + json.dumps(res, separators=(',', ':')) + ';\n')


if __name__ == "__main__" and sys.argv[2] == "js":
    to_js(sys.argv[1], sys.argv[3])
elif __name__ == "__main__":
    F = fonts(sys.argv[1])[int(sys.argv[2])]
    if len(sys.argv) > 3:
        for row in render(F, sys.argv[3]): print(''.join('#' if b else '.' for b in row))
    else:
        print({k: F[k] for k in ('first', 'last', 'height', 'ascent', 'descent', 'leading', 'kernMax')})
        print(' '.join('%s%d' % (chr(c), g[1]) for c, g in sorted((k, v) for k, v in F['glyphs'].items() if k and 32 < k < 127)))
