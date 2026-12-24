// A saved game of the original Spaceward Ho! 5.0.5 (one file, type 'Ho5D', creator 'Ho5c') as the same game in the remake. docs/game-file-20.md, "Mac 5.0.5", has the layout; the names of the
// fields are the program's own offsets in its records in memory, which the file holds as they are (FUN_100b7974 the header, FUN_1006bde0 the rest; FUN_100b7bb0 and FUN_1006c170 read them).
(function (root, make) {
  if (typeof module === 'object' && module.exports) { const HO = require('./engine.js'); Object.assign(HO.DATA, require('./data.js')); module.exports = make(HO); }
  else root.HO5SAVE = make(root.HO);
})(typeof window !== 'undefined' ? window : globalThis, function (HO) {
'use strict';
const trunc = Math.trunc, TECHS = ['range', 'speed', 'weapons', 'shields', 'mini', 'radical'], TYPES = ['scout', 'dread', 'fighter', 'tanker', 'colony', 'satellite', 'bio'];
const SHAPES = ['circle', 'spiral', 'cluster', 'ring', 'grid', 'random', 'hex'], LEVELS = ['outpost', 'barren', 'backward', 'normal', 'advanced', 'thriving', 'abundant'], IQS = ['dumb', 'average', 'smart', 'diabolical'];
const FLAGS = ['mining', 'pop', 'terra', 'generals', 'recycle', 'research', 'save', 'borrow']; // (+0x8e)
const TYPE = 'Ho5D', CREATOR = 'Ho5c', TOP = 0x2800; // (the header's room)
const ROW = 0x1c, VIEW = 0x2c, FLEET = 0x96, KIND = 0x3c, YEAR = 0x2c, REPORT = 0x30, LOG = 80, STAR = 0x24, REC = 0x1130, SIDE = 0x67c; // (REC: a player's record before its lists)
const RS = () => HO.RULESETS.original, view = (u) => new DataView(u.buffer, u.byteOffset, u.byteLength);
const mac = typeof TextDecoder !== 'undefined' ? new TextDecoder('macintosh') : null;
const cstr = (b, o, n) => { let k = 0; while (k < n && b[o + k]) k++; return mac.decode(b.subarray(o, o + k)); };
const is = (b) => { if (!b || b.length < TOP + 8) return false; const v = view(b).getUint16(0) & 0xfff0; return v >= 0x310 && v <= 0x320 && view(b).getUint16(8) <= 16 && view(b).getInt32(2) >= 2000; };

// the program's LZW (FUN_100c02a0, FUN_100c05c0): codes of 9 to 14 bits, the high bit first, 0x100 the end, new ones from 0x101
function expand(b, len) {
  let i = 0, acc = 0, nb = 0, w = 9, lim = 511, next = 257; const pre = new Int32Array(16384), app = new Uint8Array(16384), o = new Uint8Array(len); let p = 0;
  const get = () => { while (nb < w) { acc = (acc << 8 | (b[i++] || 0)) & 0x3fffffff; nb += 8; } nb -= w; return acc >> nb & (1 << w) - 1; };
  const str = (c) => { const s = []; while (c > 255) { s.push(app[c]); c = pre[c]; } s.push(c); return s.reverse(); };
  let old = get(), first = old; o[p++] = old;
  while (p < len) {
    const c = get(); if (c === 256) break; if (c > next) throw new Error('a player’s record is damaged');
    const s = c >= next ? [...str(old), first] : str(c); first = s[0]; for (const x of s) if (p < len) o[p++] = x;
    if (next <= lim) { pre[next] = old; app[next++] = first; if (next === lim && w < 14) { w++; lim = (1 << w) - 1; } }
    old = c;
  }
  return o;
}
// the file in its pieces
function pieces(b) {
  if (!is(b)) throw new Error('not a saved game of 5.0.5');
  const d = view(b); let o = TOP; const long = () => { if (o + 4 > b.length) throw new Error('the file ends too soon'); const v = d.getInt32(o); o += 4; return v; }, take = (n) => { if (n < 0 || o + n > b.length) throw new Error('the file ends too soon'); const r = b.subarray(o, o + n); o += n; return r; };
  const nH = d.getUint16(8), at = 0xa + 0x2c * nH, F = { head: b.subarray(0, TOP), nH, people: d.getUint16(6), names: [...Array(nH).keys()].map(k => b.subarray(0xa + 0x2c * k, 0x36 + 0x2c * k)), options: b.subarray(at, at + 0x48), comps: b.subarray(at + 0x48, at + 0x190), P: [], battles: [] };
  F.game = take(long());
  for (let n = long(), i = 0; i < n; i++) {
    const u = take(long()), h = view(u), count = [0, 1, 2, 3, 4].map(k => h.getInt16(0x14 + 2 * k)), raw = expand(u.subarray(0x1e, 0x1e + h.getInt32(0xc)), h.getInt32(0x10)); let q = REC; const list = (n, size) => [...Array(n).keys()].map(() => { const r = raw.subarray(q, q + size); q += size; return r; });
    // r: the record from the player's +8 (this and the lists are its +8 to +0x33 and +0x34 to +0x1137)
    F.P.push({ head: u.subarray(0, 0x1e), raw, rows: list(count[0], ROW), stars: list(count[1], VIEW), fleets: list(count[2], FLEET), kinds: list(count[3], KIND), years: list(count[4], YEAR) });
  }
  for (let n = long(), i = 0; i < n; i++) { const id = long(), year = long(); F.battles.push({ id, year, data: take(long()) }); }
  return F;
}

// ---------- the reports ----------
// each report's code: what its words in STR# 6020 (js/data.js) are filled with, as the program's own writer does it (FUN_1009c240), and the picture and sound js/rules-original.js gives it. From the record's
// word at +2 (a), its long at +4 (b) and its 40 bytes at +8 (c): S star a, s star b's low word, h star b's high word, P player a, p player b, Q player c, N number b, A number a, W a itself, L b itself,
// T c's words, D c's first word as a number, G whom or what a computer likes (a player; the number of players: "You"; -1: "No One", STR# 30 and 44), B c's first word as a star
const m = (icon, sound, more) => Object.assign({ icon }, sound ? { sound } : null, more), quiet = { quiet: true };
const R = {
  0x3f1: ['S', m('m9013')], 0x3f4: ['L', m('m9024', 0, quiet)], 0x3f5: ['S', m('m9020')], 0x3f7: ['S', m('m9013')], 0x3f8: ['S', m('m9017')], 0x3fa: ['TSN', m('m9014', 0, quiet)], 0x3fb: ['T', m('m9014', 0, quiet)], 0x3fc: ['TWN', m('m9014', 0, quiet)],
  0x3fd: ['T', m('m9036')], 0x3fe: ['TS', m('m9038', 0, quiet)], 0x3ff: ['TS', m('m9038', 0, quiet)], 0x400: ['Ths', m('m9038', 0, quiet)], 0x401: ['pTS', m('m9038')], 0x402: ['TNS', m('m9026', 7013)], 0x403: ['QNS', m('m9026', 7013)],
  0x404: ['S', m('m9001')], 0x405: ['S', m('m9001')], 0x406: ['S', m('m9000', 2000)], 0x407: ['S', m('m9023')], 0x408: ['S', m('m9030', 0, quiet)], 0x40b: ['S', m('m9031', 7018)],
  0x42f: ['NS', m('m9046', 0, quiet)], 0x430: ['NS', m('m9046', 0, quiet)], 0x431: ['NS', m('m9021', 3003)], 0x432: ['P', m('m9036', 7021)], 0x433: ['', m('p3040', 2001, { big: 'p3040' })], 0x434: ['P', m('p3040', 2001, { big: 'p3040' })], 0x435: ['P', m('p3030', 7021)],
  0x437: ['', m('m9011', 0, quiet)], 0x438: ['S', m('m9036')], 0x43a: ['S', m('m9036')], 0x43b: ['S', m('m9036', 7020)], 0x43c: ['DSN', m('m9036')],
  0x43f: ['P', m('m9024')], 0x440: ['P', m('m9024')], 0x441: ['P', m('m9024', 0, quiet)], 0x442: ['P', m('m9024')], 0x443: ['P', m('m9024')], 0x444: ['P', m('m9024')], 0x445: ['P', m('m9024')], 0x446: ['P', m('m9024')], 0x447: ['P', m('m9024', 0, quiet)], 0x448: ['P', m('m9024')], 0x449: ['P', m('m9024')], 0x44a: ['P', m('m9024')],
  0x44b: ['S', m('m9036', 0, quiet)], 0x44c: ['PN', m('m9048', 7015)], 0x44d: ['PN', m('m9046', 7015)], 0x44e: ['PN', m('m9048', 0, quiet)], 0x44f: ['PN', m('m9046', 0, quiet)], 0x450: ['P', m('m9036')], 0x451: ['pG', m('m9036')], 0x452: ['', m('p3040', 2001)], 0x453: ['P', m('p3040', 2001)],
  0x3f0: ['', m('m9010')], 0x454: ['A', m('m9046', 7007)], 0x455: ['', m('m9018', 7007)], 0x456: ['', m('m9047', 7007)], 0x457: ['', m('m9049', 7007)], 0x458: ['', m('m9026', 7007)], 0x45c: ['', m('m9046', 7007)], 0x45d: ['', m('m9044', 7007)], 0x45e: ['', m('m9045', 7007)],
  0x45f: ['', m('m9041', 7007)], 0x460: ['', m('m9014', 7007)], 0x461: ['', m('m9039', 7007)], 0x462: ['', m('m9048', 7007)], 0x463: ['', m('m9047', 7007)], 0x464: ['P', m('m9040', 7007)], 0x465: ['N', m('m9048', 7007)],
  0x466: ['', m('m9010', 0, quiet)], 0x467: ['S', m('m9020', 0, quiet)], 0x468: ['', m('m9020', 7020)], 0x469: ['', m('p3030', 2000)], 0x46a: ['', m('m9020', 7020)], 0x46b: ['', m('m9020', 2001)], 0x46c: ['', m('m9014')], 0x46d: ['', m('m9036', 8000)], 0x46e: ['', m('m9036')], 0x46f: ['', m('m9036', 2001)],
  0x470: ['P', m('m9036')], 0x471: ['P', m('m9036')], 0x472: ['NS', m('m9014')], 0x473: ['PN', m('m9030', 7019)], 0x475: ['pT', m('m9024')], 0x47b: ['PN', m('m9048', 7015)], 0x47c: ['PN', m('m9046', 7015)], 0x47d: ['pS', m('m9031', 7015)], 0x47e: ['S', m('m9038')], 0x480: ['TS', m('m9038', 0, quiet)], 0x481: ['Ths', m('m9038', 0, quiet)], 0x482: ['NS', m('m9021')], 0x484: ['TS', m('m9038')], 0x485: ['S', m('m9010')], 0x486: ['S', m('m9010', 0, quiet)],
};
// the messages (0x40f to 0x41c) and what the sender is told of each (0x10 more)
const SAID = { 0x40f: 'pS', 0x410: 'pS', 0x411: 'pG', 0x412: 'pG', 0x413: 'pS', 0x414: 'p', 0x415: 'p', 0x416: 'pS', 0x417: 'p', 0x418: 'p', 0x419: 'p', 0x41b: 'pPB', 0x41c: 'pS', 0x41e: 'pT' };
for (const c in SAID) R[+c + 0x10] = [SAID[c], m('m9024', 0, quiet)];
R[0x42a] = ['p', m('m9024', 0, quiet)];
// one report's 48 bytes as [words, options], or null for one this doesn't know. X: { G, to (the program's player as the remake's) }
function reportOf(X, p, r) {
  const d = view(r), G = X.G, code = d.getInt16(0), a = d.getInt16(2), b = d.getInt32(4), num = (n) => HO.num505(n), who = (n) => G.players[X.to(n)], star = (n) => G.stars[n], c = (k) => d.getInt16(8 + 2 * k), metal = (k) => num(c(k) * 32768 + c(k + 1));
  if (code === 500) return (HO.DATA.hints || [])[a - 1] ? [HO.DATA.hints[a - 1], { icon: 'm9049', quiet: true, hint: true }] : null; if (code === 1000 || code === 1002) return [HO.report(code - 999), { icon: code === 1000 ? 'm9031' : 'm9032', sound: 7001 }];
  if (code === 0x43d) { const k = TECHS[a]; return k ? [`Your ${{ range: 'Range', speed: 'Speed', weapons: 'Weapons', shields: 'Shields', mini: 'Miniaturization' }[k]} technology just jumped to ${b}.`, { icon: 'm900' + [5, 6, 7, 8, 3][a], sound: 7007, tech: k }] : null; }
  if (code >= 0x3eb && code <= 0x3ef && a < 21) return [HO.report(code - 0x3eb + 0x476 - 999, (HO.DATA.techNames[TECHS[code - 0x3eb]] || [])[a - 1] || String(a), String(a)), { icon: 'm900' + [5, 6, 7, 8, 3][code - 0x3eb], tech: TECHS[code - 0x3eb] }];
  if (code >= 0x3eb && code <= 0x3ef) return [HO.report(code - 999, String(a)), { icon: 'm900' + [5, 6, 7, 8, 3][code - 0x3eb], tech: TECHS[code - 0x3eb] }];
  const s = star(a), at = s ? { star: s.id } : null;
  if (code === 0x409 || code === 0x40a) {
    if (!s) return null; const g = c(0), T = c(1) + 720 - c(2), finder = code === 0x40a ? who(b) : null; if (code === 0x40a && !finder) return null;
    return [`${finder ? finder.name + ' has' : 'You have'} explored ${s.name}. Gravity: ${HO.gravToken(g)}. Temp: ${HO.tempToken(T)}. Metal: ${metal(3)}.`, Object.assign({ icon: 'm9028', explore: RS().exploreQuality(G, p, s) }, at, finder ? quiet : null)];
  }
  if (code === 0x3f3 || (code >= 0x40c && code <= 0x40e) || code === 0x47f) {
    if (!s) return null; const rec = X.battle && X.battle(code === 0x40c || code === 0x40d ? c(2) : b); if (rec != null) at.battle = rec; if (code === 0x47f) return [HO.report(code - 999, s.name), Object.assign({ icon: 'm9025', won: true }, quiet, at)];
    // the enemy, when there was one side of them, else -1; ships lost, theirs; whether you had allies there (+0x12, how many sides were yours)
    const big = code === 0x3f3 || code === 0x40e, foe = big ? who(c(0)) : who(b), lost = c(big ? 1 : 0), theirs = c(big ? 2 : 1), sides = c(big ? 5 : 3), us = sides > 1 ? 'and your allies ' : '', e = foe ? foe.name : 'Your enemies', face = foe ? (foe.human ? 'white0_' : 'bad' + foe.face + '_') + (foe.female ? 1 : 0) : 'm9025';
    if (code === 0x3f3) return [HO.report(code - 999, e, s.name, us, lost, e, theirs, metal(3)), Object.assign({ icon: 'm9036', sound: 2001, won: false }, at)];
    if (code === 0x40e) return [HO.report(code - 999, s.name, e, us, lost, e, theirs, metal(3)), Object.assign({ icon: 'm9036', won: true }, at)];
    return [HO.report(code - 999, us, s.name, us, lost, e, theirs), Object.assign(code === 0x40d ? { icon: face, won: false } : { icon: 'm9036', won: true }, at)];
  }
  if (code === 0x41a) { const q = who(b); return q ? [HO.report(code - 999, q.name, ...HO.gravToken(trunc(a * 100 / Math.max(1, Math.round(p.homeG * 100)))).replace('G', '').split('.'), HO.tempToken(c(0) + 720 - Math.round(p.homeT * 10))), said(q)] : null; }
  const e = SAID[code] ? [SAID[code]] : R[code]; if (!e) return null; let bad = false, first = at && /S/.test(e[0]) ? at : null;
  const args = [...e[0]].map(k => {
    const sid = k === 'S' ? a : k === 's' ? b & 0xffff : k === 'h' ? b >>> 16 : null; if (sid != null) { const q = star(sid); if (!q) bad = true; else if (!first) first = { star: q.id }; return q ? q.name : ''; }
    if ('PpQ'.includes(k)) { const q = who(k === 'P' ? a : k === 'p' ? b : c(0)); if (!q) bad = true; return q ? q.name : ''; }
    if (k === 'G') { if (a === X.nP) return 'You'; if (a === -1) return 'No One'; const q = who(a); if (!q) bad = true; return q ? q.name : ''; } if (k === 'B') { const q = star(c(0)); if (!q) bad = true; return q ? q.name : ''; }
    return k === 'N' ? num(b) : k === 'A' ? num(a) : k === 'W' ? String(a) : k === 'L' ? String(b) : k === 'D' ? num(c(0)) : k === 'T' ? cstr(r, 8, 0x28) : '';
  });
  return bad ? null : [HO.report(code - 999, ...args), SAID[code] ? said(who(b)) : Object.assign({}, e[1], first)];
}
const said = (q) => ({ icon: q.human ? 'white0_' + (q.female ? 1 : 0) : 'bad' + q.face + '_' + (q.female ? 1 : 0), quiet: true, chat: true });

// a ship type (60 bytes)
function typeOf(b) {
  const d = view(b), D = { type: TYPES[b[0]], R: d.getInt16(2), V: d.getInt16(4), W: d.getInt16(6), S: d.getInt16(8), M: d.getInt16(0xa), built: d.getInt16(0x20), name: cstr(b, 0x2c, 16), free: d.getInt32(0x10) === d.getInt32(0x14) }; if (b[0] === 2 && D.M === -1) D.type = 'decoy';
  // (what it costs and can take is worked out from its figures; a program's own slip can leave others: kept)
  const kept = { money: d.getInt32(0x14), metal: d.getInt32(0x18), proto: Math.max(0, d.getInt32(0x10) - d.getInt32(0x14)), protoTotal: d.getInt32(0x10), hp: d.getInt32(0x28), att: d.getInt32(0x1c) }, w505 = RS().designCost({ rules: 'original' }, D);
  if (D.free) Object.assign(w505, { proto: 0, protoTotal: w505.money });
  if (Object.keys(kept).some(c => kept[c] !== w505[c])) D.c505 = kept; return D;
}
// ---------- the file as a game ----------
// M: { name, ho5: the file's bytes }. opts.as: whose seat to take (else the first person still in); opts.name: a name for a person the file leaves without one
function convert(M, opts = {}) {
  const F = pieces(M.ho5), warn = [], rs = RS(), S = view(F.game), O = view(F.options), nP = F.P.length, nS = S.getUint16(4), year = S.getInt32(0), turn = (year - 2000) / 10, seats = [...Array(nP).keys()].slice(0, F.people);
  if (!seats.length) throw Object.assign(new Error('nobody has joined this game yet'), { empty: true });
  const g = (o) => 6 + o - 0x1b8, seen = (o) => o < 0x208 ? S.getInt16(g(o)) : S.getInt16(0x56 + o - 0x208), bit = (v, i) => (v >> i & 1) === 1, set = (v) => { const L = []; for (let i = 0; i < nP; i++) if (bit(v, i)) L.push(i); return L; };
  const P5 = F.P.map(q => { const R = view(q.raw), at = (o) => o < 0x34 ? o - 8 : o - 8; return { q, b: q.raw, w: (o) => R.getInt16(at(o)), l: (o) => R.getInt32(at(o)), c: (o) => q.raw[at(o)], s: (o) => R.getInt8(at(o)) }; });
  const name = (i) => cstr(P5[i].b, 0, 0x20), flags = O.getInt32(0x3c), O1 = (o) => F.options[o - 0x20], persons = seats.map(i => ({ name: name(i) || opts.name || 'Player', female: P5[i].c(0x28) === 1 }));
  const levels = (n) => n === 9 ? 'iq' : LEVELS[n - 1];
  const G = HO.newGame({ seed: 1, rules: 'original', size: 'medium', shape: 'random', computers: Math.max(nP - F.people, persons.length < 2 ? 1 : 0), humans: persons }); G.players.length = nP;
  Object.assign(G.opts, { galaxy: cstr(F.options, 4, 0x30), seed: O.getInt32(0) >>> 0, shape: SHAPES[O1(0x56) - 1] || 'random', size: O1(0x57), density: O1(0x58), iqNum: O1(0x59), cstart: levels(O1(0x5a)), start: LEVELS[P5[seats[0]].c(0x29) - 1] || 'normal',
    alliances: bit(flags, 0), novas: bit(flags, 1), luck: bit(flags, 2), buddies: bit(flags, 5), yearsPerTurn: Math.max(10, O1(0x62)), computers: nP - F.people, humans: persons, hints: true });
  if (O.getInt16(0x44) > 0) G.opts.timeLimit = O.getInt16(0x44); else delete G.opts.timeLimit;
  Object.assign(G, { year, turn, fleets: [], battles: [], nextId: 90000, armageddons: seen(0x216), allyWarn505: F.game[g(0x1be)] === 1, step505: turn - 1, no505: seen(0x20e), die5: S.getUint32(0x56) % 5000, order20: seats.concat([...Array(nP).keys()].slice(F.people)) });
  // the stars (+0x244): name, temperature +0xc, gravity +0xe, owner +0x10, a big battle's glow +0x12, the nova +0x14, metal +0x18, the place +0x1c
  G.stars = [...Array(nS).keys()].map(id => {
    const o = 0x86 + STAR * id, w = (x) => S.getInt16(o + x), x = w(0x1c), y = w(0x1e);
    return { id, name: cstr(F.game, o, 12), x: x / 20, y: y / 20, g: w(0xe) / 100, t: w(0xc) / 10, metal: S.getInt32(o + 0x18), owner: S.getInt8(o + 0x10), pop: 0, terra: 0, nova: S.getInt32(o + 0x14), debris: 0, everProfit: false, x10: x, y10: y, glow505: S.getInt8(o + 0x12) };
  });
  const pacts = {}; for (let i = 0; i < nP; i++) pacts[i] = { allies: set(seen(0x1c0 + 2 * i)).filter(q => q !== i), buddies: set(seen(0x1e0 + 2 * i)).filter(q => q !== i) };
  G.pactCur505 = pacts; G.pactPrev505 = JSON.parse(JSON.stringify(pacts)); G.armMask505 = {}; for (const i of set(seen(0x200))) G.armMask505[i] = true; G.armPrev505 = {};
  const did = (i, k) => 100 * (i + 1) + k;
  P5.forEach((R, i) => {
    const p = G.players[i], { w, l, c } = R, human = i < F.people, out = l(0x34);
    Object.assign(p, { name: human ? persons[i].name : name(i), female: c(0x28) === 1, face: c(0x8d), alive: out === 0, surrendered: false, homeT: w(0x64) / 10, homeG: w(0x66) / 100, start: LEVELS[c(0x29) - 1] || 'normal', startRank: c(0x29), flags: {}, bonus: {}, designs: [], hist: [], inbox: [], news: [], reportLog: [], spentThisTurn: [],
      tm: l(0x38), oInc: l(0x3c), lastGross: l(0x3c), net505: l(0x40), lastNet: l(0x40), lastIncome: l(0x40) - l(0x4c), savings: l(0x48), oInterest: l(0x4c), lastInterest: l(0x4c), lim505: l(0x50), dip: w(0x54), metal: l(0x58), chg: { metal: l(0x60), money: 0, income: l(0x44) },
      surrenderTo: R.s(0x8c) < 0 ? null : R.s(0x8c) >= nP ? -1 : R.s(0x8c), armageddon: c(0x1110) !== 0, allies: set(w(0x110c)).filter(q => q !== i), buddies: set(w(0x110e)).filter(q => q !== i), hand505: year >= 2010 || l(0x1118) !== 0, deck: [], mile505: {}, refund505: 0 });
    if (out) { p.outNoted505 = out !== 1; p.outYear505 = out; }
    for (let k = 0; k < 20; k++) if (l(0x1118) >> k & 1) p.deck.push(k); for (const v of [1, 2, 4, 8, 16]) if (w(0x1114) & v) p.mile505[v] = true;
    FLAGS.forEach((k, b) => { if (w(0x8e) >> b & 1) p.flags[k] = true; }); TECHS.forEach((t, k) => { p.tech[t] = w(0x68 + 2 * k); p.tprog[t] = w(0x74 + 2 * k); p.talloc[t] = w(0x80 + 2 * k); });
    // the ship types: class +0, R V W S M from +2, marked to be scrapped +0xc, the costs to develop +0x10, to build +0x14, built +0x20, name +0x2c (a decoy is a Fighter of Mini -1, FUN_10079860)
    R.q.kinds.forEach((b, k) => {
      const D = Object.assign({ id: did(i, k) }, typeOf(b), { scrapped: false }); if (D.type === 'decoy') p.hasDecoy = true; if (D.type === 'bio') p.hasBio = true; if (b[0xc] === 1) D.scrap301 = true; p.designs.push(D);
    });
    // the budget: Savings (-2), Technology (-1) and the colonies as they stand (a row's share, its two bars, income +8, people +0xc, ships built this turn +0x10, starving +0x12, evacuating +0x13, finished +0x14, sunk +0x16, star +0x18)
    p.budget = { savings: 0, tech: 0, col: {} }; p.slots301 = []; const built = [];
    for (const b of R.q.rows) {
      const d = view(b), st = d.getInt16(0x18), share = d.getInt16(0) / 1000; if (st < 0) { p.slots301.push(st === -2 ? 'sav' : 'tech'); p.budget[st === -2 ? 'savings' : 'tech'] = share; continue; }
      const s = G.stars[st]; if (!s) { warn.push(`player ${i}: a budget row for star ${st}`); continue; } p.slots301.push(st); p.budget.col[st] = share; if (d.getInt16(0x10) > 0) built.push([st, d.getInt16(0x10)]);
      Object.assign(s, { owner: i, oInc: d.getInt32(8), pop: d.getInt32(0xc) / 1000, oStarve: b[0x12] !== 0, abandon301: b[0x13] !== 0, done301: b[0x14] !== 0, oSink: d.getInt16(0x16), everProfit: d.getInt32(8) >= 0 }); HO.RULESETS['405'].setBars(s, d.getInt16(2), d.getInt16(4));
    }
    // the fleets: ships of each type +0x28, a type's stance +0x58, colonists +0x70, to be scrapped +0x72, bought this turn +0x74, arrived +0x75, the star +0x76 (-1 on the way), the last star +0x78, fuel used +0x7a,
    // the stops +0x7c (their count, then each), this leg's length +0x8e and turns left +0x92
    const fresh = {};
    R.q.fleets.forEach((b, k) => {
      const d = view(b), f = (o) => d.getInt16(o), ships = {}, st = {}, D = [], stops = [...Array(Math.max(0, Math.min(8, f(0x7c)))).keys()].map(n => f(0x7e + 2 * n)), fly = f(0x76) < 0;
      p.designs.forEach((x, n) => { const v = f(0x28 + 2 * n); if (v > 0) { ships[x.id] = v; D.push(x); if (b[0x58 + n]) st[x.id] = b[0x58 + n]; } }); if (!D.length) { warn.push(`player ${i}: a fleet with no ships`); return; }
      const range = Math.min(...D.map(x => x.R)), V = Math.min(...D.map(x => x.V)), q = { id: 5000 + 1000 * i + k, owner: i, star: fly ? null : f(0x76), from: fly ? f(0x78) : null, to: fly ? stops[0] : null, dist: fly ? f(0x8e) : 0, prog: fly ? Math.max(0, (trunc((f(0x8e) + V - 1) / V) - f(0x92)) * V) : 0, ships, fuel: D.every(x => x.type === 'satellite') ? 0 : range - f(0x7a),
        sat: D.every(x => x.type === 'satellite'), newThisTurn: b[0x74] !== 0, arrived505: b[0x75] !== 0, scrap301: b[0x72] !== 0, name: D[0].name, delayed: false, dest: fly || !stops.length ? null : stops[0], path: stops.length > 1 ? stops.slice(1) : null, arrivedFrom: f(0x78) };
      if (fly) q.legFuel = q.dist; if (stops.length) q.routeTo = stops[stops.length - 1]; if (Object.keys(st).length) q.dstance = st; if (D.some(x => x.type === 'colony') || f(0x70)) q.colonists = d.getUint16(0x70);
      if (q.newThisTurn && !fly) (fresh[q.star] = fresh[q.star] || []).push(...D.flatMap(x => Array(ships[x.id]).fill(x))); G.fleets.push(q);
    });
    // (what each ship built this turn cost, so that it can be taken back)
    for (const [sid, n] of built) for (let k = 0; k < n; k++) { const x = (fresh[sid] || [])[k], b = x && R.q.kinds[p.designs.indexOf(x)]; p.spentThisTurn.push(x ? { did: x.id, sid, money: view(b).getInt32(x.built === 1 ? 0x10 : 0x14), metal: view(b).getInt32(0x18) } : { did: -2, sid, money: 0, metal: 0, failed: true }); }
    // what the player knows of each star: seen +0, metal +4, gravity +8, temperature +0xa, a battle +0xc and its number +0x12, people +0x14, what a computer reckons there +0x18 to +0x24, its owner +0x29
    p.know = {};
    R.q.stars.forEach((b, q) => {
      const d = view(b), y = d.getInt32(0), been = y >= 2000, owner = d.getInt8(0x29), by = d.getInt32(0xc);
      p.know[q] = { explored: been, owner, pop: d.getInt32(0x14) / 1000, metal: been ? d.getInt32(4) : 0, g: been ? d.getInt16(8) / 100 : 0, t: been ? d.getInt16(0xa) / 10 : 0, seen: been ? (y - 2000) / 10 : -1, battle: by >= 2000 && by > y, enemyShips: 0, nova: G.stars[q].nova, est: { by, e16: d.getInt32(0x18), e1a: d.getInt32(0x1c), e1e: d.getInt32(0x20), e22: d.getInt32(0x24) } };
      if (by) p.know[q].by505 = by; if (owner === i && G.stars[q]) p.know[q].pop = G.stars[q].pop;
    });
    // a computer's character (FUN_100704d0), and the one Auto Play uses for a person
    const A = p.ai = { v505: true, iq: w(0xa6), auto: human, ev: [], upfront: w(0xa4), reqInc: l(0xa8), colDef: w(0xac), metalDef: w(0xae), tw: {}, attDom: w(0xbc), defDom: w(0xbe), aggr: w(0xc0), style: w(0xc2), metalF: w(0xc4), saveGoal: w(0xc6), minFleet: w(0xca), att: {}, told: {}, prefG: {}, prefT: {}, retire: {}, redesign: {}, colOrder: [], budPrev: [] };
    TECHS.forEach((t, k) => { A.tw[t] = w(0xb0 + 2 * k); }); TYPES.slice(0, 6).forEach((t, k) => { A.retire[t] = w(0xec + 2 * k); A.redesign[t] = w(0xf8 + 2 * k); }); A.retire.bio = A.redesign.bio = 0; if (!human) p.iq = IQS[w(0xa6) - 1] || 'average';
    for (let q = 0; q < 16; q++) { A.att[q] = w(0xcc + 2 * q); if (c(0x104 + q)) A.told[q] = c(0x104 + q); if (w(0x114 + 2 * q) !== -1) A.prefG[q] = w(0x114 + 2 * q); if (w(0x134 + 2 * q) !== -1) A.prefT[q] = w(0x134 + 2 * q); }
    A.budPrev = p.buddies.filter(q => q < nP && bit(P5[q].w(0x110e), i));
    // the messages (+0x1058, 0x30 each) and gifts (+0x10e8, 12 each) waiting for End Turn
    for (let k = 0; k < Math.min(3, w(0x10e4)); k++) { const o = 0x10e8 + 12 * k; (G.gifts = G.gifts || []).push({ from: i, to: w(o + 2), metal: l(o + 4), money: l(o + 8) }); p.giftsThisTurn = k + 1; }
    if (w(0x1058) > 0 && human) warn.push(`${p.name}: ${w(0x1058)} message(s) not sent yet are left out`);
    // the graph (FUN_1007a860): the year, net income, metal, savings, ship power, income's rank and five technologies' (shares of 100)
    for (const b of R.q.years) { const d = view(b), v = [...Array(11).keys()].map(k => d.getInt32(4 * k)); p.hist.push({ y: v[0], pop: 0, cols: 0, ships: 0, tech: 0, inc: v[1], hx: { net: v[1], met: v[2], sav: v[3], pw: v[4], rk: v[5], tr: v.slice(6) } }); }
  });
  G.stars.forEach(s => { if (s.owner >= 0 && !(s.pop > 0) && !(s.id in G.players[s.owner].budget.col)) warn.push(`${s.name}: its owner has no colony there`); }); P5.forEach((R, i) => { const L = G.players[i]; L.homeStar = G.stars.findIndex((s, k) => R.q.stars[k] && R.q.stars[k][0x28] === 0x10); if (L.homeStar < 0) L.homeStar = i; });
  // a game won (the winners +0x1bc, the year +0x1b8, FUN_1007acf0): this turn, over; earlier, the player has played on
  const won = set(seen(0x1bc)), wonAt = S.getInt32(g(0x1b8)); if (won.length && wonAt >= year) Object.assign(G, { over: true, winners: won, winner: won.find(q => G.players[q].human) ?? won[0], winYear: wonAt }); else if (won.length) { G.wonFile = won; G.winYear = wonAt; }
  G.cur = opts.as != null && seats.includes(opts.as) ? opts.as : Math.max(0, seats.find(i => G.players[i].alive) ?? 0);
  battlesOf(G, F, did, warn); const byNo = new Map((G.oldDuels || []).concat(G.battles).map(r => [r.no, r.id]));
  const X = { G, nP, to: (n) => n, battle: (n) => byNo.get(n) }, unknown = new Set();
  P5.forEach((R, i) => {
    const p = G.players[i], n = Math.max(0, Math.min(LOG, R.w(0x156))), rec = (k) => R.b.subarray(0x150 + REPORT * k, 0x180 + REPORT * k), code = (k) => view(rec(k)).getInt16(0);
    let now = n; for (let k = 0; k < n; k++) if (code(k) === 0x3f4 && view(rec(k)).getInt32(4) > year - G.opts.yearsPerTurn) { now = k; break; } if (year === 2000) now = 0;
    for (let k = now; k < n; k++) { const e = eventOf(rec(k)); if (e) (e.type ? p.news : p.ai.ev).push(e); }
    if (!p.human) return;
    for (let k = 0; k < n; k++) { const q = reportOf(X, p, rec(k)); if (!q) { unknown.add('0x' + code(k).toString(16)); continue; } HO.msg(G, i, q[0], Object.assign({}, q[1])); if (k < now) p.reportLog.push(p.inbox.pop()); }
  });
  if (unknown.size) warn.push('reports this doesn’t know: ' + [...unknown].join(', '));
  return { G: HO.load(HO.save(G)), warn };
}
// the battles kept (every one of the game's): each side's owner, luck, allies +4, ships destroyed +6, people killed +8, people before +0xc and after +0x10, Weapons and Shields +0x14, how many ship types he had +0x18, the ships
// he brought +0x1a and, for each type, how many attacked, stood normally and defended (+0x1c, +0x4c, +0x7c) and were left (+0xac), then the types themselves (+0xdc). Each is fought again from its seed; the last 60 are kept
// ready, as the engine keeps them, the others when they are asked for
function battlesOf(G, F, did, warn) {
  const old = [], odd = [];
  for (const b of F.battles) {
    const d = view(b.data), n = d.getInt32(0x16), sides = [], left = [], after = []; if (b.data.length !== 26 + SIDE * n) { warn.push(`battle ${b.id}: its record is not one the program writes`); continue; }
    for (let i = 0; i < n; i++) {
      const o = 26 + SIDE * i, w = (x) => d.getInt16(o + x), P = G.players[w(0)], t = []; if (!P) break;
      for (let k = 0; k < Math.min(24, w(0x18)); k++) {
        const c = [0x1c, 0x4c, 0x7c, 0xac].map(x => w(x + 2 * k)); if (!(c[0] + c[1] + c[2] > 0)) continue;
        const x = typeOf(b.data.subarray(o + 0xdc + KIND * k, o + 0xdc + KIND * (k + 1))); let e = P.designs.find(y => ['type', 'R', 'V', 'W', 'S', 'M', 'name'].every(q => y[q] === x[q])); if (!e) P.designs.push(e = Object.assign(x, { id: G.nextId++, scrapped: true })); // (scrapped since)
        t.push([e.id, ...c, k]); left.push(c[3]);
      }
      sides.push({ o: w(0), luck: w(2), ally: d.getUint16(o + 4), pop: d.getInt32(o + 0xc), W: w(0x14), S: w(0x16), n: w(0x18), t }); after.push(d.getInt32(o + 0x10));
    }
    const r = { id: G.nextId++, no: d.getInt16(4), star: d.getInt16(0xe), year: d.getInt32(6), sides: sides.map(q => q.o), re: { seed: d.getUint32(0), sides } }; if (sides.length !== n || !G.stars[r.star]) { warn.push(`battle ${b.id}: its record is not one the program writes`); continue; }
    const twin = old.find(q => q.star === r.star && q.year === r.year); if (twin) { twin.duel = twin.duel || 0; r.duel = twin.duel + 1; }
    const R = RS().refight505(G, r), pl = sides.findIndex(q => q.pop > 0);
    if (R.re.rounds !== d.getInt16(0x10) || String(R.re.sides.flatMap(q => q.t.map(t => t[4]))) !== String(left) || (pl >= 0 && R.re.left !== after[pl])) odd.push(b.id);
    Object.assign(r, { re: R.re, survivors: R.survivors, pop1: R.pop1, planetOwner: R.planetOwner, planetDied: R.planetDied }); old.push(r); r.rec = R;
  }
  if (odd.length) warn.push(`fought again, ${odd.length} of ${old.length} battles end otherwise than the file says: ${odd.slice(0, 8).join(', ')}`);
  G.battles = old.splice(-60).map(r => r.rec); if (old.length) G.oldDuels = old.map(r => { delete r.rec; return r; });
}
// a report as what a computer answers (js/ai-original.js, FUN_10087530): { code … } among p.ai.ev, { type … } among p.news
function eventOf(r) {
  const d = view(r), c = d.getInt16(0), a = d.getInt16(2), b = d.getInt32(4), x = (k) => d.getInt16(8 + 2 * k);
  if (c >= 0x3eb && c <= 0x3ef) return { code: c, level: a }; if (c === 0x3f3) return { code: c, by: x(0) }; if (c === 0x40c) return { code: c, other: b, theirLoss: x(1) };
  if (c === 0x41a) return { type: 'chat', from: b, code: c, g: a, t: x(0) }; if (c >= 0x40f && c <= 0x419) return { type: 'chat', from: b, code: c };
  if (c === 0x443 || c === 0x444) return { type: c === 0x443 ? 'allied' : 'broken', with: a }; if (c === 0x44c) return { type: 'gift', from: a, money: b }; if (c === 0x44d) return { type: 'gift', from: a, metal: b };
  return null;
}
// what was picked -> { games: [{ name, year, game, file }] }, as js/ho-mac-save.js find gives them. unpack: that file's files, which opens a disk image, a zip and the like (5.0.5 keeps a game in the data fork alone, so a
// plain copy of the file will do)
async function find(buf, name, unpack) {
  let F; try { F = await unpack(buf, name || ''); } catch (e) { F = [{ name: name || '', type: '', data: buf }]; }
  return { games: F.filter(f => is(f.data)).map(f => ({ name: f.name, year: view(f.data).getInt32(2), game: { ho5: f.data, name: f.name, rules: 'original' }, file: f })) };
}
return { convert, find, pieces, is, expand, reportOf, eventOf, TYPE, CREATOR };
});
