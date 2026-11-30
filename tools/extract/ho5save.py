# Spaceward Ho! 5.0.5 saved-game reader: python3 -I tools/extract/ho5save.py <saved game>. The layout from FUN_1006bde0 (the file), FUN_10071ac0 /
# FUN_10071f00 (a player's block: a 0x1e header, then LZW, FUN_100c05c0: 9 to 14 bits, MSB first, 0x100 the end, codes from 0x101). docs/issues-505-android.md, M4.
import struct, sys
def lzw(data, rawlen):
    pos = 0; buf = 0; nb = 0
    def read(n):
        nonlocal pos, buf, nb
        while nb < 25:
            b = data[pos] if pos < len(data) else 0; pos += 1
            buf |= b << (24 - nb); nb += 8
        v = (buf >> (32 - n)) & ((1 << n) - 1); buf = (buf << n) & 0xffffffff; nb -= n
        return v
    n, maxc, nxt = 9, 511, 257
    pre, app = {}, {}
    def dec(c):
        s = []
        while c > 255: s.append(app[c]); c = pre[c]
        s.append(c); return s[::-1]
    old = read(n); out = bytearray([old]); fc = old
    while True:
        new = read(n)
        if new == 256 or len(out) >= rawlen: break
        s = dec(old) + [fc] if new >= nxt else dec(new)
        out += bytes(s); fc = s[0]
        if nxt <= maxc:
            pre[nxt] = old; app[nxt] = fc; nxt += 1
            if nxt == maxc and n < 14: n += 1; maxc = (1 << n) - 1
        old = new
    return bytes(out)
def load(path):
    d = open(path, 'rb').read(); p = 0x2800
    L = struct.unpack('>I', d[p:p+4])[0]; game = d[p+4:p+4+L]; p += 4 + L
    n = struct.unpack('>I', d[p:p+4])[0]; p += 4; players = []
    for i in range(n):
        L = struct.unpack('>I', d[p:p+4])[0]; b = d[p+4:p+4+L]; p += 4 + L
        clen, rlen = struct.unpack('>II', b[0xc:0x14]); cnt = struct.unpack('>5h', b[0x14:0x1e])
        raw = lzw(b[0x1e:0x1e+clen], rlen)
        players.append(dict(hdr=b[:0x1e], counts=cnt, raw=raw, rlen=rlen))
    return game, players
if __name__ == '__main__':
    g, P = load(sys.argv[1])
    for i, p in enumerate(P): print(i, 'counts (colonies, stars, fleets, designs, other)', p['counts'], 'raw', len(p['raw']), 'expected', p['rlen'])
