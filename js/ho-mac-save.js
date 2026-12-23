// A saved game of the original Mac Spaceward Ho! 1.2 or 2.0.1 as the same game in the remake. File > Open and Import take one (js/skins/classic/ui.js
// gameFile); tools/ho2-save.js does it from the command line.
//
// The game (23 Dec 2026, from 1.2F's own code: ReadGalaxyInfo @1003ca, WritePlayerInfo @101e44, Encrypt @102134, DoBattleStage @d0004, and 2.0.1's, the same):
// a file of type 'SH2¶'. Its data fork is the 0x61a-byte header and the stars; its resource fork each player's record ('PlYr' 1000 + the player), fleets ('FlEt') and
// view of the stars ('ViEw'), and the battles to review ('bTTl'). They are the records DOS and Windows 2.0 keep in their .HO! files (js/ho2-save.js), with a 68000's
// byte order, Pascal strings, a star of 0x22 bytes for their 0x21 and a report of 0x32 for their 0x31. All but the battles are ciphered as theirs are, the last five
// long words left plain. So each is put in the PC's shape here, and js/ho2-save.js makes the game of them.
//
// A Mac file is two forks, and most other computers keep only the first. What still has both, and is read here: a disk image (HFS, as the emulators use; an Apple
// partition map or a Disk Copy 4.2 header is stepped over), MacBinary, BinHex, AppleSingle or AppleDouble, and a zip of any of them (the Finder's Compress puts the
// resource fork in __MACOSX/._name; Basilisk II's shared folder in .rsrc/name).
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./ho2-save.js'));
  else root.HOMACSAVE = make(root.HO2SAVE);
})(typeof window !== 'undefined' ? window : globalThis, function (HO2) {
'use strict';
const view = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength);
const u8 = (b) => b instanceof Uint8Array ? new Uint8Array(b.buffer, b.byteOffset, b.byteLength) : new Uint8Array(b);
const ascii = (b, o, n) => String.fromCharCode(...b.subarray(o, o + n));
let roman; const mac = (b) => (roman || (roman = new TextDecoder('macintosh'))).decode(b);
const pstr = (b, o, max) => mac(b.subarray(o + 1, o + 1 + Math.min(b[o], max)));
const TYPE = 'SH2\xb6', OTHERS = /^SH[^2]/; // (SH3p and the like are the later versions' picture files; SH3¶, SH4¶ their games)

// ---------- the files in what was picked: [{ name, type, data, rsrc }] ----------
const extents = (d, o) => [0, 1, 2].map(i => [d.getUint16(o + 4 * i), d.getUint16(o + 4 * i + 2)]).filter(e => e[1]);
function hfs(b, base) { // Inside Macintosh: Files, chapter 2: the MDB, the catalog's leaves, the extents overflow file
  const d = view(b), m = base + 1024, size = d.getUint32(m + 20), first = base + 512 * d.getUint16(m + 28);
  if (d.getUint16(m + 0x7c) === 0x482b) throw Object.assign(new Error('an HFS Plus disk'), { plus: true });
  const read = (ex, len) => {
    const out = new Uint8Array(ex.reduce((a, e) => a + e[1], 0) * size); let o = 0;
    for (const [s, n] of ex) { out.set(b.subarray(first + s * size, first + (s + n) * size), o); o += n * size; }
    return out.subarray(0, len);
  };
  const leaves = function* (T) {
    const t = view(T), ns = t.getUint16(32); let n = t.getUint32(24);
    for (let seen = 0; n && seen < T.length / ns; seen++) {
      const o = n * ns, k = t.getUint16(o + 10);
      for (let i = 0; i < k; i++) { const r = o + t.getUint16(o + ns - 2 * (i + 1)), kl = T[r]; if (kl) yield [T, t, r, r + ((kl + 2) & ~1)]; }
      n = t.getUint32(o);
    }
  };
  const xt = read(extents(d, m + 134), d.getUint32(m + 130)), over = new Map();
  if (xt.length) for (const [T, t, r, v] of leaves(xt)) { const k = T[r + 1] + ':' + t.getUint32(r + 2); over.set(k, (over.get(k) || []).concat([[t.getUint16(r + 6), extents(t, v)]])); }
  const all = (fork, id, ex) => ex.concat(...(over.get(fork + ':' + id) || []).sort((x, y) => x[0] - y[0]).map(x => x[1]));
  const cat = read(all(0, 4, extents(d, m + 150)), d.getUint32(m + 146)), out = [];
  for (const [T, t, r, v] of leaves(cat)) {
    if (T[v] !== 2) continue; // (a file's record)
    const id = t.getUint32(v + 20), type = ascii(T, v + 4, 4);
    if (type !== TYPE && !OTHERS.test(type)) continue;
    out.push({ name: pstr(T, r + 6, 31), type, data: read(all(0, id, extents(t, v + 74)), t.getUint32(v + 26)), rsrc: read(all(255, id, extents(t, v + 86)), t.getUint32(v + 36)) });
  }
  return out;
}
function disks(b) { // where a disk image's HFS volumes start
  const d = view(b), at = [], is = (o) => o + 1536 <= b.length && d.getUint16(o + 1024) === 0x4244 && d.getUint32(o + 1044) >= 512 && d.getUint32(o + 1044) % 512 === 0;
  if (is(0)) return [0]; if (is(84)) return [84];
  if (b.length > 1024 && d.getUint16(512) === 0x504d) for (let i = 1, n = d.getUint32(516); i <= n && i < 64 && 512 * i + 512 <= b.length; i++) { const o = 512 * d.getUint32(512 * i + 8); if (is(o)) at.push(o); }
  return at;
}
function macBinary(b) {
  if (b.length < 128 || b[0] || b[74] || !b[1] || b[1] > 63) return null;
  const d = view(b), nd = d.getUint32(83), nr = d.getUint32(87), pad = (n) => (n + 127) & ~127, x = 128 + pad(d.getUint16(120));
  if (nd + nr === 0 || x + pad(nd) + nr > b.length) return null;
  return [{ name: pstr(b, 1, 63), type: ascii(b, 65, 4), data: b.subarray(x, x + nd), rsrc: b.subarray(x + pad(nd), x + pad(nd) + nr) }];
}
function appleFile(b, name) { // AppleSingle (…1600) or AppleDouble (…1607), whose data fork is the file beside it
  if (b.length < 26) return null; const d = view(b), k = d.getUint32(0); if (k !== 0x00051600 && k !== 0x00051607) return null;
  const f = { name, type: '', data: new Uint8Array(0), rsrc: new Uint8Array(0), half: k === 0x00051607 };
  for (let i = 0, n = d.getUint16(24); i < n && 38 + 12 * i <= b.length; i++) {
    const o = 26 + 12 * i, id = d.getUint32(o), at = d.getUint32(o + 4), part = b.subarray(at, at + d.getUint32(o + 8));
    if (id === 1) f.data = part; else if (id === 2) f.rsrc = part; else if (id === 3) f.name = mac(part); else if (id === 9) f.type = ascii(part, 0, 4);
  }
  return [f];
}
function binHex(b) {
  const t = ascii(b.subarray(0, 4096), 0, Math.min(b.length, 4096)), s = t.indexOf('(This file must be converted with BinHex'); if (s < 0) return null;
  const A = '!"#$%&\'()*+,-012345689@ABCDEFGHIJKLMNPQRSTUVXYZ[`abcdefhijklmpqr'; let i = b.indexOf(58, s) + 1, acc = 0, bits = 0; if (!i) return null;
  const out = []; let run = false;
  const put = (v) => { if (run) { run = false; if (!v) out.push(0x90); else { const c = out[out.length - 1]; while (--v > 0) out.push(c); } } else if (v === 0x90) run = true; else out.push(v); };
  for (; i < b.length && b[i] !== 58; i++) { const v = A.indexOf(String.fromCharCode(b[i])); if (v < 0) continue; acc = (acc << 6 | v) & 0xffffff; bits += 6; if (bits >= 8) { bits -= 8; put(acc >> bits & 255); } }
  const u = new Uint8Array(out), d = view(u), n = u[0], h = 2 + n; if (u.length < h + 20) return null;
  const nd = d.getUint32(h + 10), nr = d.getUint32(h + 14), at = h + 20; if (at + nd + 2 + nr > u.length) return null;
  return [{ name: pstr(u, 0, 63), type: ascii(u, h, 4), data: u.subarray(at, at + nd), rsrc: u.subarray(at + nd + 2, at + nd + 2 + nr) }];
}
async function unzip(b) { // [{ path, b }]
  const d = view(b), out = []; let e = b.length - 22; while (e >= 0 && d.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) return out;
  for (let i = 0, n = d.getUint16(e + 10, true), o = d.getUint32(e + 16, true); i < n && o + 46 <= b.length && d.getUint32(o, true) === 0x02014b50; i++) {
    const how = d.getUint16(o + 10, true), size = d.getUint32(o + 20, true), full = d.getUint32(o + 24, true), nl = d.getUint16(o + 28, true), at = d.getUint32(o + 42, true);
    const path = new TextDecoder().decode(b.subarray(o + 46, o + 46 + nl)), s = at + 30 + d.getUint16(at + 26, true) + d.getUint16(at + 28, true), raw = b.subarray(s, s + size);
    o += 46 + nl + d.getUint16(o + 30, true) + d.getUint16(o + 32, true);
    if (path.endsWith('/') || full > 0x20000000) continue;
    if (how === 0) out.push({ path, b: raw });
    else if (how === 8) out.push({ path, b: new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()) });
  }
  return out;
}
async function files(buf, name, inZip) {
  const b = u8(buf), at = disks(b); let L;
  if (at.length) return [].concat(...at.map(o => hfs(b, o)));
  if (!inZip && b.length > 22 && view(b).getUint32(0) === 0x504b0304) {
    const Z = await unzip(b), out = [], by = new Map(Z.map(z => [z.path.normalize(), z.b])), leaf = (p) => p.split('/').pop(), dir = (p) => p.slice(0, p.length - leaf(p).length);
    for (const z of Z) {
      const p = z.path.normalize(); if (/(^|\/)(__MACOSX|\.rsrc|\.finf)\//.test(p) || leaf(p).startsWith('._')) continue;
      const beside = by.get('__MACOSX/' + dir(p) + '._' + leaf(p)) || by.get(dir(p) + '._' + leaf(p)), dbl = beside && appleFile(beside, leaf(p)), r = by.get(dir(p) + '.rsrc/' + leaf(p));
      if (dbl) out.push(Object.assign(dbl[0], { data: z.b, half: false })); else if (r) out.push({ name: leaf(p), type: '', data: z.b, rsrc: r });
      else out.push(...await files(z.b, leaf(p), true));
    }
    return out;
  }
  if ((L = appleFile(b, name) || binHex(b) || macBinary(b))) return L;
  return [{ name, type: '', data: b, rsrc: new Uint8Array(0) }];
}

// ---------- a game's two forks ----------
function resources(b) { // -> { 'PlYr1000': bytes, … } (Inside Macintosh: More Macintosh Toolbox, the resource file format)
  const out = {}; if (b.length < 286) return out; const d = view(b), D = d.getUint32(0), M = d.getUint32(4); if (M + 30 > b.length) return out;
  const T = M + d.getUint16(M + 24);
  for (let i = 0, n = (d.getUint16(T) + 1) & 0xffff; i < n; i++) {
    const o = T + 2 + 8 * i, type = ascii(b, o, 4), R = T + d.getUint16(o + 6);
    for (let k = 0, c = d.getUint16(o + 4) + 1; k < c; k++) { const r = R + 12 * k, at = D + (d.getUint32(r + 4) & 0xffffff); out[type + d.getInt16(r)] = b.subarray(at + 4, at + 4 + d.getUint32(at)); }
  }
  return out;
}
function plain(b, player) { // (Encrypt @102134: the size / 4 - 5 first long words)
  const out = b.slice(), d = view(out), key = (0x29bd5e3a - 0x3d2 * player) >>> 0, n = (out.length >> 2) - 5;
  for (let i = 0; i < n; i++) d.setUint32(4 * i, (d.getUint32(4 * i) ^ key) >>> 0);
  return out;
}
// is it a game's data fork: a galaxy header with a year and players the program can have, and a whole star table
function isGame(data) {
  const b = u8(data); if (b.length < 0x61a + 0x3a + 20) return false;
  const h = plain(b.subarray(0, 0x61a), 0), g = plain(b.subarray(0x61a), 0), H = view(h), X = view(g), n = X.getInt16(2);
  return H.getInt16(0) >= 0 && H.getInt16(0) <= 20 && H.getInt32(8) >= 2000 && H.getInt32(8) % 10 === 0 && n > 0 && n < 1000 && g.length >= 0x3a + 0x22 * n;
}
// one record in the PC's shape. The layout: w a word, l a long word, a number a string of that room (Pascal's, to a C one), xN bytes as they are; (…)N again
const times = (n, s) => Array(n).fill(s).join(' ');
const DESIGN = 'w w w w w w l l l l w w w l w 16', L = {
  head: ['w w w w l w w l w', times(20, '16'), times(20, 'w'), times(20, 'l'), times(100, 'w'), times(180, 'l')].join(' '),
  galaxy: times(27, 'w') + ' l', star: 'w w w l w w w l l 10',
  player: [times(8, 'l'), times(18, 'w'), times(20, DESIGN), 'w w w l', times(19, 'w')].join(' '),
  after: times(42, 'w') + ' x6', slot: 'w w w w l l w w l l l ' + times(8, 'w'),
  fleet: times(13, 'w'), view: 'l w w l w w l w l l l l w w l w w',
  battle: [times(84, 'w'), 'l w l w l l', times(41, 'w'), 'l w w w', times(40, 'w')].join(' '), design: DESIGN,
};
for (const k in L) L[k] = L[k].split(' ');
function turn(src, o, dst, p, layout) {
  const s = view(src), d = view(dst);
  for (const f of layout) {
    if (f === 'w') { d.setInt16(p, s.getInt16(o), true); o += 2; p += 2; }
    else if (f === 'l') { d.setInt32(p, s.getInt32(o), true); o += 4; p += 4; }
    else if (f[0] === 'x') { const n = +f.slice(1); dst.set(src.subarray(o, o + n), p); o += n; p += n; }
    else { const n = +f, k = Math.min(src[o], n - 1); dst.fill(0, p, p + n); dst.set(src.subarray(o + 1, o + 1 + k), p); o += n; p += n; }
  }
}
const many = (src, o, dst, p, layout, from, to, n) => { for (let i = 0; i < n; i++) turn(src, o + from * i, dst, p + to * i, layout); };
const WORDY = [1016, 1017, 1019, 1020, 1023, 1024, 1025]; // the reports whose spare bytes are the ships' name (GetReportString @130746)
function player(b) {
  const n = Math.max(0, Math.floor((b.length - 0xef2) / 0x30)), out = new Uint8Array(0xec0 + 0x30 * n), s = view(b), d = view(out);
  turn(b, 0, out, 0, L.player);
  for (let i = 0; i < 50; i++) {
    const o = 0x4d4 + 0x32 * i, p = 0x4d4 + 0x31 * i, code = s.getInt16(o);
    d.setInt16(p, code, true); d.setInt16(p + 2, s.getInt16(o + 2), true); d.setInt32(p + 4, s.getInt32(o + 4), true);
    if (WORDY.includes(code)) { const k = Math.min(b[o + 8], 40); out.set(b.subarray(o + 9, o + 9 + k), p + 8); }
    else { for (let k = 8; k < 48; k += 2) d.setInt16(p + k, s.getInt16(o + k), true); out[p + 48] = b[o + 48]; }
  }
  turn(b, 0xe98, out, 0xe66, L.after); many(b, 0xef2, out, 0xec0, L.slot, 0x30, 0x30, n);
  return out;
}
// a file ({ name, data, rsrc }) -> what js/ho2-save.js convert takes in place of a .HO!
function records(f) {
  if (!isGame(f.data)) throw new Error('not a Mac Spaceward Ho! 1.2 or 2.0.1 saved game');
  const R = resources(u8(f.rsrc)); if (!R.PlYr1000) throw Object.assign(new Error('the resource fork, with the players in it, is missing'), { fork: true });
  const B = HO2.Bytes, c = {}, H = plain(u8(f.data).subarray(0, 0x61a), 0), X = plain(u8(f.data).subarray(0x61a), 0), nS = view(X).getInt16(2), version = view(X).getInt16(0);
  c.GMS1 = new B(0x61a); turn(H, 0, c.GMS1, 0, L.head);
  c.GLX1 = new B(0x3a + 0x21 * nS); turn(X, 0, c.GLX1, 0, L.galaxy);
  const st = new Uint8Array(0x22); for (let i = 0; i < nS; i++) { turn(X, 0x3a + 0x22 * i, st, 0, L.star); c.GLX1.set(st.subarray(0, 0x21), 0x3a + 0x21 * i); }
  for (const k in R) {
    const id = +k.slice(4), type = k.slice(0, 4), p = id - 1000;
    if (type === 'bTTl') { const n = view(R[k]).getInt16(0x116), o = new B(R[k].length); if (R[k].length < 0x168 + 56 * n || n < 0) continue; turn(R[k], 0, o, 0, L.battle); many(R[k], 0x168, o, 0x168, L.design, 56, 56, n); c['BTL' + id] = o; continue; }
    if (p < 0 || p >= 20) continue; const b = plain(R[k], p);
    if (type === 'PlYr' && b.length >= 0xef2) c['PLR' + id] = new B(player(b).buffer);
    else if (type === 'FlEt') { const o = c['FLT' + id] = new B(b.length); many(b, 0, o, 0, L.fleet, 26, 26, Math.floor(b.length / 26)); }
    else if (type === 'ViEw') { const o = c['VUE' + id] = new B(b.length); many(b, 0, o, 0, L.view, 50, 50, Math.floor(b.length / 50)); }
  }
  // (1.2 writes 0x120 there, CreateGalaxy @e0004, and opens nothing later, ReadGalaxyInfo; 2.0.1 writes 0x200)
  return { records: c, name: f.name, rules: version > 0x120 ? 'mac20' : '12', mac: true };
}
// what was picked -> { games: [{ name, year, game }], problem }: problem (when there is no game): 'fork' the file's players were left behind on the Mac, 'later' a later version's, 'plus'
// a disk format this doesn't read, null: nothing of Spaceward Ho!'s
async function find(buf, name) {
  let F; try { F = await files(buf, name || ''); } catch (e) { if (e.plus) return { games: [], problem: 'plus' }; throw e; }
  const games = []; let problem = null;
  for (const f of F) {
    if (!isGame(f.data)) { if (/^SH[345]\xb6/.test(f.type)) problem = problem || 'later'; continue; }
    try { const game = records(f); games.push({ name: f.name, year: game.records.GMS1.readInt32LE(8), game }); } catch (e) { if (!e.fork) throw e; problem = 'fork'; }
  }
  return { games, problem: games.length ? null : problem };
}
return { find, files, isGame, records };
});
