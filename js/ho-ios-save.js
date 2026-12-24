// A saved game of Spaceward Ho! for iOS (1.2.9) or Android (1.2.8) as the same game in the remake, and back. The app keeps each game in one file of its Documents, <number>.game (the number is the galaxy's own, the
// second it was made in), and iOS sends all of them by mail when the title screen's "Ho!" is tapped (-[WelcomeScene email]). Written by +[SavedGameData saveGame:] (FUN_10003c1cc, FUN_10003a85c, FUN_100039fc8, FUN_10003b960;
// Android's CPlayer::GetPlayerBlock and the rest are the same), read by FUN_10003c2c8 and FUN_10003aa24.
// The records are 5.0.5's own, the low byte first, nothing packed, and with two differences (every offset set against both decompiles, 24 Dec 2026): a player's own number stands after his name (4 bytes at +0x2c), and a ship type's
// class is a number of 4 bytes (what follows is 2 further on). So they are turned into the Mac's file here and js/ho5-save.js does the rest. docs/game-file-20.md, "iOS and Android", has the layout.
// Made from the code: no file of the app's own had been seen when it was written.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./ho5-save.js')); else root.HOIOSSAVE = make(root.HO5SAVE);
})(typeof window !== 'undefined' ? window : globalThis, function (H5) {
'use strict';
const view = (u) => new DataView(u.buffer, u.byteOffset, u.byteLength), cat = (L) => { const u = new Uint8Array(L.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of L) { u.set(x, o); o += x.length; } return u; };
const long = (v, le) => { const u = new Uint8Array(4); view(u).setInt32(0, v, le); return u; }, word = (v, le) => { const u = new Uint8Array(2); view(u).setInt16(0, v, le); return u; };
// how wide the numbers of each record are, in order: b a byte, w two, l four, with how many of them
const wide = (t) => t.split(' ').flatMap(x => Array(+x.slice(1) || 1).fill({ b: 1, w: 2, l: 4 }[x[0]]));
const NAME = wide('b34 w l2'), REPORT = wide('w2 l w20'), WORDS = wide('w2 l b40'), KIND = wide('l w5 b2 l4 w3 b2 l b16'), MACKIND = wide('b2 w5 b4 l4 w3 b2 l b16'), MSG = wide('w23');
const REST = wide('l8 w2 l3 w20 b2 w2 w l3 w b2 w2 l w44 b16 w34'), TAIL = wide('w2 b4 w2 l8'); // (+0x34 to the reports, and from +0x110c on)
const W = { ROW: wide('w4 l2 w b4 w3'), VIEW: wide('l2 w2 l w2 l5 b4'), FLEET: wide('b40 w24 b24 w b4 w16'), YEAR: wide('l11'), STAR: wide('b12 w2 b4 l2 w4'), GAME: wide('l w l w b2 w36 l b2 w21'), OPTIONS: wide('l b56 l b4 w2'), HEAD: wide('l w l2 w4 l'), PIECE: wide('l5 w5') };
const SIZE = { ROW: 0x1c, VIEW: 0x2c, FLEET: 0x96, KIND: 0x3c, YEAR: 0x2c, STAR: 0x24, GAME: 0x86, REC: 0x1130, SIDE: 0x67c, HEAD: 26 }, LOG = 80, REP = 0x144, GAPS = 0x1050 - 0x24; // (a record less the name's part: its reports at 0x150 - 0xc, their end)
const turn = (u, T) => { const o = u.slice(); let i = 0; for (const n of T) { for (let k = 0; k < n; k++) o[i + k] = u[i + n - 1 - k]; i += n; } return o; }; // (the same either way)
const each = (u, size, f) => cat([...Array(Math.floor(u.length / size)).keys()].map(k => f(u.subarray(size * k, size * (k + 1)))));
const kindIn = (u) => { const t = turn(u, KIND), o = new Uint8Array(0x3c); o[0] = t[3]; o.set(t.subarray(4, 16), 2); o.set(t.subarray(16), 16); return o; }, kindOut = (u) => { const t = new Uint8Array(0x3c); t[3] = u[0]; t.set(u.subarray(2, 14), 4); t.set(u.subarray(16), 16); return turn(t, KIND); };
const report = (u, le) => turn(u, H5.wordy(view(u).getInt16(0, le)) ? WORDS : REPORT), side = (kind) => (u) => cat([turn(u.subarray(0, 0xdc), wide('w4 l3 w100')), each(u.subarray(0xdc), 0x3c, kind)]);
const battle = (u, le, kind) => { const n = view(u).getInt32(0x16, le); return n < 0 || SIZE.HEAD + SIZE.SIDE * n > u.length ? u : cat([turn(u.subarray(0, SIZE.HEAD), W.HEAD), each(u.subarray(SIZE.HEAD, SIZE.HEAD + SIZE.SIDE * n), SIZE.SIDE, side(kind)), u.subarray(SIZE.HEAD + SIZE.SIDE * n)]); };
const galaxy = (u) => { const n = Math.floor((u.length - 0x86) / 0x24); return cat([turn(u.subarray(0, 0x86), W.GAME), each(u.subarray(0x86, 0x86 + 0x24 * n), 0x24, (s) => turn(s, W.STAR)), u.subarray(0x86 + 0x24 * n)]); };
// a player's record from +0x34 on, its size 0x1130 - 0x2c = 0x1104 in both
function body(u, le) {
  const R = 0x1104, L = [turn(u.subarray(0, 0x124), REST)]; for (let k = 0; k < LOG; k++) L.push(report(u.subarray(0x124 + 0x30 * k, 0x154 + 0x30 * k), le));
  // (three messages written and not sent, 0x2e each, their code at +0x2c; three gifts)
  L.push(turn(u.subarray(0x1024, 0x1026), [2])); for (let k = 0; k < 3; k++) { const m = u.subarray(0x1026 + 0x2e * k, 0x1054 + 0x2e * k), text = H5.wordy(view(m).getInt16(0x2c, le)); L.push(turn(m, text ? wide('w2 b40 w') : MSG)); }
  L.push(turn(u.subarray(0x10b0, 0x10b4), [2, 2])); for (let k = 0; k < 3; k++) L.push(turn(u.subarray(0x10b4 + 12 * k, 0x10c0 + 12 * k), [2, 2, 4, 4])); L.push(turn(u.subarray(0x10d8, R), TAIL)); return cat(L);
}
const LISTS = ['ROW', 'VIEW', 'FLEET', 'KIND', 'YEAR'];

const is = (b) => { if (!b || b.length < 0x200) return false; const d = view(b), y = d.getInt32(2, true), n = d.getInt16(8, true), p = d.getInt16(6, true); if (d.getUint16(0, true) !== 1 || y < 2000 || y > 1e6 || n < 1 || n > 20 || p < 0 || p > n) return false;
  const at = 10 + 0x30 * n + 0x190; return b.length > at + 0x90 && d.getInt32(at + 4, true) === y && d.getInt32(at, true) === 0x88 + 0x24 * d.getInt16(at + 8, true); };
// the file in its pieces, as they stand
function parts(b) {
  if (!is(b)) throw new Error('not a saved game of iOS or Android'); const d = view(b); let o = 10; const take = (n) => { if (n < 0 || o + n > b.length) throw new Error('the file ends too soon'); o += n; return b.subarray(o - n, o); }, num = () => view(take(4)).getInt32(0, true), nP = d.getInt16(8, true);
  const F = { year: d.getInt32(2, true), people: d.getInt16(6, true), nP, names: [...Array(nP).keys()].map(() => take(0x30)), options: take(0x48), comps: take(0x148), P: [], battles: [] };
  F.game = take(num()); for (let n = num(), i = 0; i < n; i++) F.P.push(take(num())); for (let n = num(), i = 0; i < n; i++) { const h = take(12); F.battles.push({ h, data: take(view(h).getInt32(8, true)) }); } return F;
}
function toMac(b) { // -> a file of 5.0.5's
  const F = parts(b), out = [], piece = (u) => out.push(long(u.length), u), head = new Uint8Array(0x2800), h = view(head); h.setUint16(0, 800); h.setInt32(2, F.year); h.setUint16(6, F.people); h.setUint16(8, F.nP);
  F.names.forEach((u, i) => head.set(turn(u.subarray(0, 0x2c), NAME), 10 + 0x2c * i)); head.set(turn(F.options, W.OPTIONS), 10 + 0x2c * F.nP); head.set(F.comps, 0x52 + 0x2c * F.nP); out.push(head); piece(galaxy(F.game)); out.push(long(F.P.length));
  for (const u of F.P) {
    const top = turn(u.subarray(0, 0x1e), W.PIECE), c = view(top), raw = u.subarray(0x1e), L = [turn(raw.subarray(0, 0x2c), NAME), body(raw.subarray(0x30, 0x1134), true)]; let o = 0x1134;
    LISTS.forEach((k, i) => { const n = c.getInt16(0x14 + 2 * i) * SIZE[k]; L.push(each(raw.subarray(o, o + n), SIZE[k], k === 'KIND' ? kindIn : (r) => turn(r, W[k]))); o += n; });
    const all = cat(L), packed = H5.pack(all), t = new Uint8Array(0x20 + packed.length), d = view(t); t.set(top); d.setInt32(0xc, packed.length); d.setInt32(0x10, all.length); t.set(packed, 0x1e); piece(t);
  }
  out.push(long(F.battles.length)); for (const { h, data } of F.battles) { out.push(turn(h.subarray(0, 8), [4, 4])); piece(battle(data, true, kindIn)); } return cat(out);
}
function fromMac(b) { // b: a file as js/ho5-save.js writes it
  const F = H5.pieces(b), h = view(F.head), nP = F.P.length, out = [word(1, true), long(h.getInt32(2), true), word(F.people, true), word(nP, true)], piece = (u) => out.push(long(u.length, true), u), name = (p, i) => cat([turn(p.raw.subarray(0, 0x2c), NAME), long(i, true)]);
  F.P.forEach((p, i) => out.push(name(p, i))); out.push(turn(F.options, W.OPTIONS), F.comps); piece(galaxy(F.game)); out.push(long(nP, true));
  F.P.forEach((p, i) => {
    const lists = [p.rows, p.stars, p.fleets, p.kinds, p.years], raw = cat([name(p, i), body(p.raw.subarray(0x2c, 0x1130), false), ...lists.flatMap((L, k) => L.map(r => LISTS[k] === 'KIND' ? kindOut(r) : turn(r, W[LISTS[k]])))]), top = p.head.slice(0, 0x1e), d = view(top); d.setInt32(0, i); d.setInt32(0xc, raw.length); d.setInt32(0x10, raw.length); lists.forEach((L, k) => d.setInt16(0x14 + 2 * k, L.length));
    piece(cat([turn(top, W.PIECE), raw, new Uint8Array(2)]));
  });
  out.push(long(F.battles.length, true)); for (const x of F.battles) { out.push(long(x.id, true), long(x.year, true)); piece(battle(x.data, false, kindOut)); } return cat(out);
}

// ---------- what was picked, the file a game came from kept with it, and the game written for the app ----------
const convert = (M, opts) => H5.convert({ name: M.name, ho5: M.ho5 || toMac(M.ios), rules: M.rules || 'ios' }, opts), text = (b, o, n) => { let s = ''; for (let i = 0; i < n && b[o + i]; i++) s += String.fromCharCode(b[o + i]); return s; };
function find(files) { // files: [{ name, data }], the .game files by themselves or out of a zip
  return { games: files.filter(f => is(f.data)).map(f => { const F = parts(f.data), name = text(F.options, 4, 0x20) || f.name; return { name, year: F.year, game: { ios: f.data, name, rules: 'ios' }, file: { name: f.name, data: f.data } }; }) };
}
const KIND_OF = 'ios';
async function keep(G, file, opts) { G.file20 = { kind: KIND_OF, name: file.name || null, who: opts && opts.name || null, z: H5.b64(await H5.pipe(file.data, new CompressionStream('deflate-raw'))) }; return G; }
async function kept(G) { const k = G.file20; if (!k || k.kind !== KIND_OF || !/^(ios|android)$/.test(G.rules)) return null; const own = await H5.pipe(H5.un64(k.z), new DecompressionStream('deflate-raw')), data = toMac(own); return { own, data, G: H5.convert({ name: k.name, ho5: data, rules: G.rules }, { name: k.who }).G }; }
function compose(G, K) { const r = H5.compose(G, K); return { bytes: r.same ? K.own : fromMac(r.data), data: r.data, warn: r.warn, same: r.same }; }
async function write(G) { const r = compose(G, await kept(G)); return { name: (view(r.bytes).getUint32(10 + 0x30 * G.players.length, true) >>> 0) + '.game', bytes: r.bytes, warn: r.warn }; }
return { find, convert, compose, keep, kept, write, toMac, fromMac, parts, is };
});
