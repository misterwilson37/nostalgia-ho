// A saved game of the Palm's Spaceward Ho! (1.0.4, "5.0" for Palm OS) as the same game in the remake, and back. The Palm is 5.0.5 with other windows, and keeps its one game in three databases of its own:
//   ho-saved-games (type SAVD, creator PaHo): record 1 the game, 2 and on the players (FUN_00018134, FUN_000183f6; read by FUN_0001854e, FUN_000189c8)
//   ho-messages (MESS): every report, 48 bytes, the player's number its category (FUN_000479e8); ho-battle-records (BATL): the battles kept (FUN_00016472)
// Each record is 5.0.5's own, field for field, but with 9 players' room where the Mac has 16, no filler between the fields and nothing packed (FUN_00033a04, FUN_00033d34), so the Palm's records are laid out as the Mac's file
// here and js/ho5-save.js does the rest. docs/game-file-20.md, "The Palm", has the layout.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./ho5-save.js')); else root.HOPALMSAVE = make(root.HO5SAVE);
})(typeof window !== 'undefined' ? window : globalThis, function (H5) {
'use strict';
const NAMES = ['ho-saved-games', 'ho-messages', 'ho-battle-records'], KINDS = ['SAVD', 'MESS', 'BATL'], CREATOR = 'PaHo', SEATS = 9;
const view = (u) => new DataView(u.buffer, u.byteOffset, u.byteLength), text = (b, o, n) => { let s = ''; for (let i = 0; i < n && b[o + i]; i++) s += String.fromCharCode(b[o + i]); return s; };
const cat = (L) => { const u = new Uint8Array(L.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of L) { u.set(x, o); o += x.length; } return u; }, long = (v) => { const u = new Uint8Array(4); view(u).setInt32(0, v); return u; }, eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

// ---------- a Palm database ----------
const kindOf = (b) => b && b.length >= 80 && text(b, 64, 4) === CREATOR ? KINDS.indexOf(text(b, 60, 4)) : -1;
function database(b) { // -> { head, recs: [{ a: its attributes and category, id, d: its bytes }] }
  const d = view(b), n = d.getUint16(76), at = [...Array(n).keys()].map(i => d.getUint32(78 + 8 * i)).concat(b.length); if (78 + 8 * n > b.length || at.some((o, i) => o > b.length || (i && o < at[i - 1]))) throw new Error('a damaged Palm database');
  return { head: b.slice(0, 78), recs: at.slice(0, n).map((o, i) => ({ a: b[82 + 8 * i], id: b.slice(83 + 8 * i, 86 + 8 * i), d: b.slice(o, at[i + 1]) })) };
}
function bytes(D) {
  const n = D.recs.length, head = new Uint8Array(78 + 8 * n + 2), d = view(head); head.set(D.head); d.setUint16(76, n); let o = head.length, fresh = D.recs.some(r => !r.id), uid = fresh ? 1 : d.getUint32(68); if (fresh) for (const r of D.recs) if (r.id) uid = Math.max(uid, (r.id[0] << 16 | r.id[1] << 8 | r.id[2]) + 1);
  D.recs.forEach((r, i) => { d.setUint32(78 + 8 * i, o); head[82 + 8 * i] = r.a; const id = r.id || [uid >> 16 & 255, uid >> 8 & 255, uid++ & 255]; head.set(id, 83 + 8 * i); o += r.d.length; }); d.setUint32(68, uid); return cat([head].concat(D.recs.map(r => r.d)));
}
function empty(k) { // (a new database's header: its name, version, dates (none), type and creator)
  const h = new Uint8Array(78), put = (o, t) => [...t].forEach((c, i) => { h[o + i] = c.charCodeAt(0); }); put(0, NAMES[k]); h[33] = 8; put(60, KINDS[k]); put(64, CREATOR); return { head: h, recs: [] };
}

// ---------- the two layouts ----------
// [the Mac's offset, the Palm's, how many bytes]; a player's from his record's +8 and +6 on
const PLAYER = [[8, 6, 0x2c], [0x34, 0x36, 0x20], [0x54, 0x56, 2], [0x58, 0x58, 0x3a], [0x94, 0x92, 0x38], [0xcc, 0xca, 2 * SEATS], [0xec, 0xdc, 0x18], [0x104, 0xf4, SEATS], [0x114, 0xfe, 2 * SEATS], [0x134, 0x110, 2 * SEATS],
  [0x154, 0x122, 2], [0x1058, 0x124, 0x8c], [0x10e4, 0x1b0, 2], [0x10e8, 0x1b2, 0x2e], [0x1118, 0x1e0, 0x20]];
const GAME = [[0, 0, 0xe], [0xe, 0xe, 2 * SEATS], [0x2e, 0x20, 2 * SEATS], [0x4e, 0x32, 8], [0x56, 0x3a, 0x10], [0x66, 0x4a, 2 * SEATS]];
const ROW = [[0, 0, 6], [8, 6, 0x12]], VIEW = [[0, 0, 0x2a]], FLEET = [[0, 0, 0x96]], KIND = [[0, 0, 0xe], [0x10, 0xe, 0x18], [0x28, 0x24, 0x14]], STAR = [[0, 0, 0x22]];
const SIZE = { mac: { REC: 0x1130, ROW: 0x1c, VIEW: 0x2c, FLEET: 0x96, KIND: 0x3c, STAR: 0x24, GAME: 0x86, SIDE: 0x67c }, palm: { REC: 0x1fa, ROW: 0x18, VIEW: 0x2a, FLEET: 0x96, KIND: 0x38, STAR: 0x22, GAME: 0x5c, SIDE: 0x61c } };
const LISTS = [['ROW', ROW], ['VIEW', VIEW], ['FLEET', FLEET], ['KIND', KIND]], HEAD = 26;
const up = (map, u, size, m0 = 0, p0 = 0) => { const o = new Uint8Array(size); for (const [m, p, n] of map) o.set(u.subarray(p - p0, p - p0 + n), m - m0); return o; }; // (a Palm's record as the Mac's)
const down = (map, u, size, m0 = 0, p0 = 0, was) => { const o = new Uint8Array(size); if (was) o.set(was.subarray(0, size)); for (const [m, p, n] of map) o.set(u.subarray(m - m0, m - m0 + n), p - p0); return o; };
// a battle: the head and each side's figures are the Mac's, but its ship types are the Palm's 0x38 bytes
const battle = (u, a, b, kind) => { const n = view(u).getInt32(0x16), out = [u.subarray(0, HEAD)]; if (n < 0 || n > SEATS || HEAD + a.SIDE * n > u.length) return u; for (let i = 0; i < n; i++) { const o = HEAD + a.SIDE * i; out.push(u.subarray(o, o + 0xdc)); for (let k = 0; k < 24; k++) out.push(kind(u.subarray(o + 0xdc + a.KIND * k, o + 0xdc + a.KIND * (k + 1)))); } return cat(out); };

// ---------- the Palm's databases as a file of the Mac's ----------
// set: the three databases' bytes, in the order of NAMES (the last two may be missing)
function parts(set) {
  const D = set.map((b, k) => b ? database(b) : empty(k)), rec = (n) => D[0].recs.find(r => r.d.length >= 8 && view(r.d).getUint32(0) === n), g = rec(1); if (!g) throw Object.assign(new Error('no game in this database'), { none: true });
  // the game's record: its number, its length, then version, year, a byte, how many people and players, each one's name (0x30), the settings, the computers' names, what the map showed (16 bytes), the game with its length, and the number of players again
  const b = g.d.subarray(8, 8 + view(g.d).getUint32(4)), d = view(b), nP = d.getInt16(9), at = 11 + 0x30 * nP, F = { D, version: d.getUint16(0), year: d.getInt32(2), people: d.getInt16(7), nP, at, top: b.subarray(0, at), options: b.subarray(at, at + 0x48), comps: b.subarray(at + 0x48, at + 0x190), shown: b.subarray(at + 0x190, at + 0x1a0) };
  if (nP < 1 || nP > SEATS || at + 0x1a4 > b.length) throw new Error('not a saved game of the Palm’s'); F.game = b.subarray(at + 0x1a4, at + 0x1a4 + d.getInt32(at + 0x1a0));
  F.P = [...Array(nP).keys()].map(i => { const r = rec(i + 2); if (!r) throw new Error('a player’s record is missing'); return r.d.subarray(0xc, 0xc + view(r.d).getInt32(8)); }); return F;
}
function toMac(set) {
  const F = parts(set), M = SIZE.mac, P = SIZE.palm, out = [], piece = (u) => out.push(long(u.length), u);
  const nS = view(F.game).getUint16(4), game = new Uint8Array(M.GAME + 2 + M.STAR * nS); game.set(up(GAME, F.game, M.GAME)); for (let i = 0; i < nS; i++) game.set(up(STAR, F.game.subarray(P.GAME + P.STAR * i, P.GAME + P.STAR * (i + 1)), M.STAR), M.GAME + M.STAR * i);
  const head = new Uint8Array(0x2800), h = view(head); h.setUint16(0, F.version); h.setInt32(2, F.year); h.setUint16(6, F.people); h.setUint16(8, F.nP); for (let i = 0; i < F.nP; i++) head.set(F.top.subarray(11 + 0x30 * i, 11 + 0x30 * i + 0x2c), 0xa + 0x2c * i); head.set(F.options, 0xa + 0x2c * F.nP); head.set(F.comps, 0x52 + 0x2c * F.nP);
  out.push(head); piece(game); out.push(long(F.nP));
  F.P.forEach((u, i) => {
    const c = view(u), n = [0, 1, 2, 3].map(k => c.getInt16(0x14 + 2 * k)), r = u.subarray(0x1e), main = up(PLAYER, r, M.REC, 8, 6), L = [main]; for (let k = SEATS; k < 16; k++) for (const o of [0x114, 0x134]) view(main).setInt16(o - 8 + 2 * k, -1); // (no liking for the seats the Palm hasn't)
    let o = P.REC;
    const said = F.D[1].recs.filter(x => (x.a & 15) === i && x.d.length >= 0x30).slice(-80); view(main).setInt16(0x14e, said.length); said.forEach((x, k) => main.set(x.d.subarray(0, 0x30), 0x150 + 0x30 * k));
    LISTS.forEach(([size, map], k) => { for (let j = 0; j < n[k]; j++) { L.push(up(map, r.subarray(o, o + P[size]), M[size])); o += P[size]; } });
    const raw = cat(L), packed = H5.pack(raw), t = new Uint8Array(0x20 + packed.length), d = view(t); t.set(u.subarray(0, 0x1e)); d.setInt32(0, i); d.setInt32(0xc, packed.length); d.setInt32(0x10, raw.length); d.setInt16(0x1c, 0); t.set(packed, 0x1e); piece(t);
  });
  const B = F.D[2].recs.filter(r => r.d.length > 12); out.push(long(B.length)); for (const r of B) { const d = view(r.d); out.push(long(1000 + d.getInt32(0)), r.d.subarray(4, 8)); piece(battle(r.d.subarray(12, 12 + d.getInt32(8)), P, M, (u) => up(KIND, u, M.KIND))); }
  return cat(out);
}
// ---------- and back: b, a file as js/ho5-save.js writes it; was: the databases the game came from, or nothing. A field the Mac has no room for keeps what it was ----------
function fromMac(b, was) {
  const F = H5.pieces(b), W = was && parts(was), M = SIZE.mac, P = SIZE.palm, D = W ? W.D : [0, 1, 2].map(empty), nP = F.P.length, nS = view(F.game).getUint16(4), h = view(F.head);
  const game = new Uint8Array(P.GAME + P.STAR * nS); game.set(down(GAME, F.game, P.GAME)); for (let i = 0; i < nS; i++) game.set(down(STAR, F.game.subarray(M.GAME + M.STAR * i, M.GAME + M.STAR * (i + 1)), P.STAR), P.GAME + P.STAR * i);
  { const d = view(game); d.setInt16(0x36, (1 << SEATS) - 1); if (!W) game[0x3e] = 5; } // (FUN_000232e6: everybody's bit, and 5 where the Mac has the number of players)
  const top = new Uint8Array(11 + 0x30 * nP), d = view(top); d.setUint16(0, h.getUint16(0)); d.setInt32(2, h.getInt32(2)); top[6] = W ? W.top[6] : 0; d.setInt16(7, F.people); d.setInt16(9, nP);
  const players = F.P.map((p, i) => {
    const old = W && W.P[i], main = down(PLAYER, p.raw, P.REC, 8, 6, old && old.subarray(0x1e)); if (!old) view(main).setInt16(0x2e, i); top.set(main.subarray(0, 0x30), 11 + 0x30 * i); // (+0x34: the seat again)
    const lists = [p.rows, p.stars, p.fleets, p.kinds], raw = cat([main].concat(...LISTS.map(([size, map], k) => lists[k].map(u => down(map, u, P[size]))))), t = new Uint8Array(0x1e + raw.length), c = view(t); t.set(p.head); c.setInt32(0, i); c.setInt32(0xc, raw.length); c.setInt32(0x10, raw.length); lists.forEach((L, k) => c.setInt16(0x14 + 2 * k, L.length)); c.setInt16(0x1c, old ? view(old).getInt16(0x1c) : 0); t.set(raw, 0x1e); return t;
  });
  const shown = W ? W.shown : Uint8Array.from([255, 255, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 10, 0]), whole = cat([top, F.options, F.comps, shown, long(game.length), game, Uint8Array.from([0, nP])]);
  const keep = (k, i, u) => { const r = D[k].recs.find(x => view(x.d).getUint32(0) === i), q = cat([long(i), long(u.length), u, r ? r.d.slice(-2) : new Uint8Array(2)]); return { a: r ? r.a : 0x40, id: r && r.id, d: q }; }; // (two bytes more than its length, as the program leaves them)
  const saved = { head: D[0].head, recs: [keep(0, 1, whole)].concat(players.map((t, i) => keep(0, i + 2, cat([long(t.length), t])))) };
  // the reports: a player's own that are still there stay where they are, the new ones come after them all
  const now = F.P.map((p) => { const n = Math.max(0, Math.min(80, view(p.raw).getInt16(0x14e))); return [...Array(n).keys()].map(k => p.raw.slice(0x150 + 0x30 * k, 0x180 + 0x30 * k)); }), at = now.map(() => 0), kept = [];
  now.forEach((L, i) => { const O = D[1].recs.filter(r => (r.a & 15) === i); let s = 0; while (s < O.length && !(L.length && O.slice(s).every((r, k) => L[k] && eq(r.d, L[k])))) s++; O.slice(s).forEach(r => kept.push(r)); at[i] = O.length - s; });
  const said = { head: D[1].head, recs: D[1].recs.filter(r => kept.includes(r)).concat(...now.map((L, i) => L.slice(at[i]).map(u => ({ a: 0x40 | i, d: u })))) };
  // (a battle's record goes by its own number; the Mac's, iOS's and Android's by 1000 more. Until 25 Dec 2026 the Mac's was written here for a new record, and the Palm answered "the battle record for this battle is no longer available")
  const fought = { head: D[2].head, recs: F.battles.slice(-31).map(x => { const no = view(x.data).getInt16(4), r = D[2].recs.find(q => view(q.d).getInt32(0) === no && view(q.d).getInt32(4) === x.year); if (r) return r; const u = battle(x.data, M, P, (k) => down(KIND, k, P.KIND)); return { a: 0x40, d: cat([long(no), long(x.year), long(u.length), u, new Uint8Array(2)]) }; }) };
  return [saved, said, fought].map(bytes);
}

// ---------- what was picked, the databases a game came from kept with it, and the game written for the Palm ----------
const box = (set) => cat(set.flatMap(b => [long(b ? b.length : 0), b || new Uint8Array(0)])), unbox = (u) => { const L = []; for (let o = 0; o < u.length;) { const n = view(u).getInt32(o); L.push(n ? u.slice(o + 4, o + 4 + n) : null); o += 4 + n; } return L; };
const convert = (M, opts) => H5.convert({ name: M.name, ho5: M.ho5 || toMac(M.palm), rules: 'palm' }, opts);
// files: [{ name, data }]: a HotSync's or an emulator's backup, or the databases by themselves
function find(files) {
  const set = [null, null, null]; for (const f of files) { const k = kindOf(f.data); if (k >= 0 && !set[k]) set[k] = f.data; } if (!set[0]) return { games: [], partial: set.some(Boolean) };
  let F; try { F = parts(set); } catch (e) { return { games: [], empty: !!e.none }; } const name = text(F.options, 4, 0x20) || 'Milky Way';
  return { games: [{ name, year: F.year, alone: !set[1], game: { palm: set, name, rules: 'palm' }, file: { name, data: box(set) } }] };
}
// kept in the remake's own save (G.file20), as js/ho5-save.js keeps a file of the Mac's
const KIND_OF = 'palm';
async function keep(G, file, opts) { G.file20 = { kind: KIND_OF, name: file.name || null, who: opts && opts.name || null, z: H5.b64(await H5.pipe(file.data, new CompressionStream('deflate-raw'))) }; return G; }
async function kept(G) { const k = G.file20; if (!k || k.kind !== KIND_OF || G.rules !== 'palm') return null; const set = unbox(await H5.pipe(H5.un64(k.z), new DecompressionStream('deflate-raw'))); return { set, data: toMac(set), G: convert({ name: k.name, palm: set }, { name: k.who }).G }; }
// a zip, nothing packed: [[name, bytes]]
function zip(L) {
  const crc = (u) => { let c = -1; for (const x of u) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; }, out = [], dir = []; let at = 0;
  const entry = (name, u, sum, o) => { const c = o == null ? 0 : 2, b = new Uint8Array((c ? 46 : 30) + name.length), d = view(b), w = (x, v) => d.setUint16(x, v, true), l = (x, v) => d.setUint32(x, v, true); l(0, c ? 0x02014b50 : 0x04034b50); if (c) { w(4, 20); l(42, o); } w(4 + c, 20); w(12 + c, 0x21); l(14 + c, sum); l(18 + c, u.length); l(22 + c, u.length); w(26 + c, name.length); b.set(name, c ? 46 : 30); return b; };
  for (const [n, u] of L) { const name = new TextEncoder().encode(n), sum = crc(u), h = entry(name, u, sum); dir.push(entry(name, u, sum, at)); out.push(h, u); at += h.length + u.length; }
  const end = new Uint8Array(22), e = view(end); e.setUint32(0, 0x06054b50, true); e.setUint16(8, L.length, true); e.setUint16(10, L.length, true); e.setUint32(12, dir.reduce((n, u) => n + u.length, 0), true); e.setUint32(16, at, true); return cat(out.concat(dir, [end]));
}
// K: { set, data, G } as kept gives it, or nothing -> the three databases
function compose(G, K) { const r = H5.compose(G, K); return { set: r.same ? K.set : fromMac(r.data, K && K.set), data: r.data, warn: r.warn, same: r.same }; }
async function write(G) { const r = compose(G, await kept(G)); return { name: String(G.opts.galaxy || 'Milky Way').replace(/[\\/:*?"<>|]+/g, '-') + '.zip', bytes: zip(r.set.map((u, k) => [NAMES[k] + '.pdb', u])), set: r.set, warn: r.warn }; }
return { find, convert, compose, keep, kept, write, toMac, fromMac, parts, database, bytes, box, unbox, kindOf, NAMES };
});
