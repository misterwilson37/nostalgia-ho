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
let now = 'original'; // (whose rules the file in hand is played by: the Palm's game is the same record, js/ho-palm-save.js)
const RS = () => HO.RULESETS[now], view = (u) => new DataView(u.buffer, u.byteOffset, u.byteLength);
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
  0x470: ['P', m('m9036')], 0x471: ['P', m('m9036')], 0x472: ['NS', m('m9014')], 0x473: ['PN', m('m9030', 7019)], 0x474: ['K', m('m9034', 7020)], 0x475: ['pT', m('m9024')], 0x47b: ['PN', m('m9048', 7015)], 0x47c: ['PN', m('m9046', 7015)], 0x47d: ['pS', m('m9031', 7015)], 0x47e: ['S', m('m9038')], 0x480: ['TS', m('m9038', 0, quiet)], 0x481: ['Ths', m('m9038', 0, quiet)], 0x482: ['NS', m('m9021')], 0x484: ['TS', m('m9038')], 0x485: ['S', m('m9010')], 0x486: ['S', m('m9010', 0, quiet)],
};
// the messages (0x40f to 0x41c) and what the sender is told of each (0x10 more)
const SAID = { 0x40f: 'pS', 0x410: 'pS', 0x411: 'pG', 0x412: 'pG', 0x413: 'pS', 0x414: 'p', 0x415: 'p', 0x416: 'pS', 0x417: 'p', 0x418: 'p', 0x419: 'p', 0x41b: 'pPB', 0x41c: 'pS', 0x41e: 'pT' };
for (const c in SAID) R[+c + 0x10] = [SAID[c], m('m9024', 0, quiet)];
R[0x42a] = ['p', m('m9024', 0, quiet)];
// one report's 48 bytes as [words, options], or null for one this doesn't know. X: { G, to (the program's player as the remake's) }
const PALM3 = ['Click the G button to see the Galaxy, click the $ button to see the Spendingscreen and click the H button to see these messages.', 'Fleets appear as icons next to your planets. To send a fleet to another planet, select it and then drag it to the new planet.', 'Play with the spending bars. Conquer the galaxy. Gain ranks to unlock more game options. Enjoy.'];
const IOS3 = ['Tap here to make this message go away. Tap on the End Turn button to complete the turn.', 'Fleets appear as dots next to your planets. To move a fleet, select a star. Drag the ship to send it to another star.', 'Play with the spending bars. Conquer the galaxy. Gain ranks to brag to your friends. Enjoy.'];
const hints = () => now === 'palm' ? PALM3.concat(RS().hintTexts) : /^(ios|android)$/.test(now) ? IOS3.concat(RS().hintTexts) : HO.DATA.hints || []; // (report 500's words by their number: the Palm has its own, tSTL 6021)
// (iOS and Android put every report's words through their own: straight quotes, their "™" and "•", their millions; rs.msgText)
const inWords = (G, t) => RS().msgText ? RS().msgText(G, t) : t;
function reportOf(X, p, r) { const q = wordsOf(X, p, r); return q && [inWords(X.G, q[0]), q[1]]; }
const KINDS = ['Range', 'Speed', 'Weapons', 'Shields', 'Mini', 'Radical']; // (STR# 6001, 4 to 9: the demo's 0x474)
function wordsOf(X, p, r) {
  const d = view(r), G = X.G, code = d.getInt16(0), a = d.getInt16(2), b = d.getInt32(4), num = (n) => HO.num505(n), who = (n) => G.players[X.to(n)], star = (n) => G.stars[n], c = (k) => d.getInt16(8 + 2 * k), metal = (k) => num(c(k) * 32768 + c(k + 1));
  if (code === 500) return hints()[a - 1] ? [hints()[a - 1], { icon: 'm9049', quiet: true, hint: true }] : null; if (code >= 1000 && code <= 1002) return [HO.report(code - 999), { icon: ['m9031', 'm9033', 'm9032'][code - 1000], sound: 7001 }]; // (1001: the demo's credit, FUN_1009d670)
  if (code === 0x43d) { const k = TECHS[a]; return k ? [`Your ${KINDS[a]} technology just jumped to ${b}.`, { icon: 'm900' + [5, 6, 7, 8, 3][a], sound: 7007, tech: k }] : null; }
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
  if (code === 0x436) return [HO.report(79, a, num(b)), { icon: 'm9035', won: true }]; // (the win's points; the page's own is awardMasterPoints')
  if (code === 0x487 && now === 'palm') return ['Palm OS version by Christopher Cotton and Steve Orens of Mobilefreon (tm)', { icon: 'm9051' }]; // (STR 6020.160, the Palm's own)
  const e = SAID[code] ? [SAID[code]] : R[code]; if (!e) return null; let bad = false, first = at && /S/.test(e[0]) ? at : null;
  const args = [...e[0]].map(k => {
    const sid = k === 'S' ? a : k === 's' ? b & 0xffff : k === 'h' ? b >>> 16 : null; if (sid != null) { const q = star(sid); if (!q) bad = true; else if (!first) first = { star: q.id }; return q ? q.name : ''; }
    if ('PpQ'.includes(k)) { const q = who(k === 'P' ? a : k === 'p' ? b : c(0)) || (k === 'p' && code >= 0x41f && code <= 0x42e && b >= X.nP && b < X.nP + 3 ? { name: now !== 'original' || HO.fixed(G, 'groupNames') ? GROUPS[b - X.nP] : '' } : k === 'p' && code === 0x429 && b === -1 ? { name: '' } : null); if (!q) bad = true; return q ? q.name : ''; }
    if (k === 'G') { if (a === X.nP) return 'You'; if (a === -1) return 'No One'; const q = who(a); if (!q) bad = true; return q ? q.name : ''; } if (k === 'B') { const q = star(c(0)); if (!q) bad = true; return q ? q.name : ''; }
    return k === 'N' ? num(b) : k === 'A' ? num(a) : k === 'W' ? String(a) : k === 'L' ? String(b) : k === 'D' ? num(c(0)) : k === 'K' ? KINDS[a] || '' : k === 'T' ? cstr(r, 8, 0x28) : '';
  });
  // (a ready-made message sent to a group: which one, 0 everyone, 1 allies, 2 best buddies; the words leave it out, 4.0.5's file wants it: SEATNAMES, js/ho4-save.js)
  const group = !SAID[code] && code >= 0x41f && code <= 0x42e && b >= X.nP && b < X.nP + 3 ? { own: [b - X.nP] } : null;
  return bad ? null : [HO.report(code - 999, ...args), SAID[code] ? said(who(b)) : Object.assign({}, e[1], first, group)];
}
const GROUPS = ['Everyone', 'Allies', 'Best Buddies']; // (a message to more than one: the number after the players')
const said = (q) => ({ icon: q.human ? 'white0_' + (q.female ? 1 : 0) : 'bad' + q.face + '_' + (q.female ? 1 : 0), quiet: true, chat: true });

// a ship type (60 bytes)
function typeOf(b) {
  const d = view(b), D = { type: TYPES[b[0]], R: d.getInt16(2), V: d.getInt16(4), W: d.getInt16(6), S: d.getInt16(8), M: d.getInt16(0xa), built: d.getInt16(0x20), name: cstr(b, 0x2c, 16), free: d.getInt32(0x10) === d.getInt32(0x14) }; if (b[0] === 2 && D.M === -1) D.type = 'decoy';
  // (what it costs and can take is worked out from its figures; a program's own slip can leave others: kept)
  const kept = { money: d.getInt32(0x14), metal: d.getInt32(0x18), proto: Math.max(0, d.getInt32(0x10) - d.getInt32(0x14)), protoTotal: d.getInt32(0x10), hp: d.getInt32(0x28), att: d.getInt32(0x1c) }, w505 = RS().designCost({ rules: now }, D);
  if (D.free) Object.assign(w505, { proto: 0, protoTotal: w505.money });
  if (Object.keys(kept).some(c => kept[c] !== w505[c])) D.c505 = kept; return D;
}
// ---------- the file as a game ----------
// M: { name, ho5: the file's bytes }. opts.as: whose seat to take (else the first person still in); opts.name: a name for a person the file leaves without one
function convert(M, opts = {}) {
  now = M.rules || 'original'; const F = pieces(M.ho5), warn = [], rs = RS(), S = view(F.game), O = view(F.options), nP = F.P.length, nS = S.getUint16(4), year = S.getInt32(0), turn = (year - 2000) / 10, seats = [...Array(nP).keys()].slice(0, F.people);
  if (!seats.length) throw Object.assign(new Error('nobody has joined this game yet'), { empty: true });
  const g = (o) => 6 + o - 0x1b8, seen = (o) => o < 0x208 ? S.getInt16(g(o)) : S.getInt16(0x56 + o - 0x208), bit = (v, i) => (v >> i & 1) === 1, set = (v) => { const L = []; for (let i = 0; i < nP; i++) if (bit(v, i)) L.push(i); return L; };
  const P5 = F.P.map(q => { const R = view(q.raw), at = (o) => o < 0x34 ? o - 8 : o - 8; return { q, b: q.raw, w: (o) => R.getInt16(at(o)), l: (o) => R.getInt32(at(o)), c: (o) => q.raw[at(o)], s: (o) => R.getInt8(at(o)) }; });
  const name = (i) => cstr(P5[i].b, 0, 0x20), flags = O.getInt32(0x3c), O1 = (o) => F.options[o - 0x20], persons = seats.map(i => ({ name: name(i) || opts.name || 'Player', female: P5[i].c(0x28) === 0 }));
  const levels = (n) => n === 9 ? 'iq' : LEVELS[n - 1];
  const G = HO.newGame({ seed: 1, rules: now, size: 'medium', shape: 'random', computers: Math.max(nP - F.people, persons.length < 2 ? 1 : 0), humans: persons }); G.players.length = nP;
  if (O1(0x60)) G.demo505 = true; // (the demo made it: FUN_100b0bc0; its caps, js/rules-original.js research505)
  Object.assign(G.opts, { galaxy: cstr(F.options, 4, 0x30), seed: O.getInt32(0) >>> 0, shape: SHAPES[O1(0x56) - 1] || 'random', size: O1(0x57), density: O1(0x58), iqNum: O1(0x59), cstart: levels(O1(0x5a)), start: LEVELS[P5[seats[0]].c(0x29) - 1] || 'normal',
    alliances: bit(flags, 0), novas: bit(flags, 1), luck: bit(flags, 2), buddies: bit(flags, 5), yearsPerTurn: Math.max(10, O1(0x62)), computers: nP - F.people, humans: persons, hints: true });
  if (O.getInt16(0x44) > 0 && now !== 'palm') /* (the Palm's 7,200 counts nothing) */ G.opts.timeLimit = O.getInt16(0x44); else delete G.opts.timeLimit;
  Object.assign(G, { year, turn, fleets: [], battles: [], nextId: 90000, armageddons: seen(0x216), allyWarn505: F.game[g(0x1be)] === 1, ...(F.game[g(0x1bf)] ? { gaveUp505: F.game[g(0x1bf)] } : null), step505: turn - 1, no505: seen(0x20e), ...(seen(0x212) > 0 ? { x212: seen(0x212), W: seen(0x212) / 2, H: seen(0x212) / 2 } : null), /* (the galaxy's size, light years across: the map's extent) */ die5: S.getUint32(0x56) % 5000, order20: seats.concat([...Array(nP).keys()].slice(F.people)) });
  G.joinPoints = { cap: P5[seats[0]].w(0x2a) & 0xffff };
  // the stars (+0x244): name, temperature +0xc, gravity +0xe, owner +0x10, a big battle's glow +0x12, the nova +0x14, metal +0x18, the place +0x1c
  G.stars = [...Array(nS).keys()].map(id => {
    const o = 0x86 + STAR * id, w = (x) => S.getInt16(o + x), x = w(0x1c), y = w(0x1e);
    return { id, name: cstr(F.game, o, 12), x: x / 20, y: y / 20, g: w(0xe) / 100, t: w(0xc) / 10, metal: S.getInt32(o + 0x18), owner: S.getInt8(o + 0x10), pop: 0, terra: 0, nova: S.getInt32(o + 0x14), debris: 0, everProfit: false, x10: x, y10: y, glow505: S.getInt8(o + 0x12) };
  });
  const pacts = {}; for (let i = 0; i < nP; i++) pacts[i] = { allies: set(seen(0x1c0 + 2 * i)).filter(q => q !== i), buddies: set(seen(0x1e0 + 2 * i)).filter(q => q !== i) };
  G.pactCur505 = pacts; G.pactPrev505 = JSON.parse(JSON.stringify(pacts)); G.armMask505 = {}; for (const i of set(seen(0x200))) G.armMask505[i] = true; G.armPrev505 = {};
  const did = (i, k) => 100 * (i + 1) + k;
  P5.forEach((R, i) => {
    const p = G.players[i], { w, l, c } = R, human = i < F.people, out = l(0x34); if (!human && w(0x2a)) p.cap505 = w(0x2a) & 0xffff; else delete p.cap505;
    Object.assign(p, { name: human ? persons[i].name : name(i), female: c(0x28) === 0, /* (1 a man: FUN_1006d0c0) */ face: c(0x8d), alive: out === 0, surrendered: false, homeT: w(0x64) / 10, homeG: w(0x66) / 100, start: LEVELS[c(0x29) - 1] || 'normal', startRank: c(0x29), flags: {}, bonus: {}, designs: [], hist: [], inbox: [], news: [], reportLog: [], spentThisTurn: [], told301: undefined,
      tm: l(0x38), oInc: l(0x3c), lastGross: l(0x3c), net505: l(0x40), lastNet: l(0x40), lastIncome: l(0x40) - l(0x4c), savings: l(0x48), oInterest: l(0x4c), lastInterest: l(0x4c), lim505: l(0x50), dip: w(0x54), metal: l(0x58), chg: { metal: l(0x60), money: 0, income: l(0x44) },
      surrenderTo: R.s(0x8c) < 0 ? null : R.s(0x8c) >= nP ? -1 : R.s(0x8c), armageddon: c(0x1110) !== 0, allies: set(w(0x110c)).filter(q => q !== i), buddies: set(w(0x110e)).filter(q => q !== i), hand505: year >= 2010 || l(0x1118) !== 0, deck: [], mile505: {}, refund505: 0 });
    if (out) { p.outNoted505 = out !== 1; p.outYear505 = out; }
    for (let k = 0; k < 20; k++) if (l(0x1118) >> k & 1) p.deck.push(k); for (const v of [1, 2, 4, 8, 16]) if (w(0x1114) & v) p.mile505[v] = true;
    FLAGS.forEach((k, b) => { if (w(0x8e) >> b & 1) p.flags[k] = true; }); TECHS.forEach((t, k) => { p.tech[t] = w(0x68 + 2 * k); p.tprog[t] = w(0x74 + 2 * k); p.talloc[t] = w(0x80 + 2 * k); });
    // the ship types: class +0, R V W S M from +2, marked to be scrapped +0xc, the costs to develop +0x10, to build +0x14, built +0x20, name +0x2c (a decoy is a Fighter of Mini -1, FUN_10079860)
    R.q.kinds.forEach((b, k) => {
      const D = Object.assign({ id: did(i, k) }, typeOf(b), { scrapped: false }); if (D.type === 'decoy') p.hasDecoy = true; if (D.type === 'bio') p.hasBio = true; if (b[0xc] === 1) D.scrap301 = true; if (!b[0xd] && p.tech.weapons - D.W > 3 && p.tech.shields - D.S > 3) D.made = year; p.designs.push(D);
    });
    // the budget: Savings (-2), Technology (-1) and the colonies as they stand (a row's share, its two bars, income +8, people +0xc, ships built this turn +0x10, starving +0x12, evacuating +0x13, finished +0x14, sunk +0x16, star +0x18)
    p.budget = { savings: 0, tech: 0, col: {} }; p.slots301 = []; const built = [];
    for (const b of R.q.rows) {
      const d = view(b), st = d.getInt16(0x18), share = d.getInt16(0) / 1000; if (st < 0) { p.slots301.push(st === -2 ? 'sav' : 'tech'); p.budget[st === -2 ? 'savings' : 'tech'] = share; continue; }
      const s = G.stars[st]; if (!s) { warn.push(`player ${i}: a budget row for star ${st}`); continue; } p.slots301.push(st); p.budget.col[st] = share; if (d.getInt16(0x10) > 0) built.push([st, d.getInt16(0x10)]);
      Object.assign(s, { owner: i, oInc: d.getInt32(8), pop: d.getInt32(0xc) / 1000, oStarve: b[0x12] !== 0, abandon301: b[0x13] !== 0, done301: b[0x14] !== 0, oSink: d.getInt16(0x16), face505: b[0x15], everProfit: d.getInt32(8) >= 0 }); HO.RULESETS['405'].setBars(s, d.getInt16(2), d.getInt16(4));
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
      const d = view(b), y = d.getInt32(0), been = y >= 2000, held = been || y === -1, owner = d.getInt8(0x29), by = d.getInt32(0xc);
      p.know[q] = { explored: been, owner, pop: d.getInt32(0x14) / 1000, metal: held ? d.getInt32(4) : 0, g: held ? d.getInt16(8) / 100 : 0, t: held ? d.getInt16(0xa) / 10 : 0, seen: been ? (y - 2000) / 10 : -1, battle: by >= 2000 && by > y, enemyShips: 0, nova: G.stars[q].nova, est: { by, e16: d.getInt32(0x18), e1a: d.getInt32(0x1c), e1e: d.getInt32(0x20), e22: d.getInt32(0x24) } };
      if (y === -1) p.know[q].gone505 = true; if (by) p.know[q].by505 = by; if (owner === i && G.stars[q]) p.know[q].pop = G.stars[q].pop;
    });
    // a computer's character (FUN_100704d0), and the one Auto Play uses for a person
    const A = p.ai = { v505: true, iq: w(0xa6), auto: human, ev: [], upfront: w(0xa4), reqInc: l(0xa8), colDef: w(0xac), metalDef: w(0xae), tw: {}, attDom: w(0xbc), defDom: w(0xbe), aggr: w(0xc0), style: w(0xc2), metalF: w(0xc4), saveGoal: w(0xc6), minFleet: w(0xca), att: {}, told: {}, prefG: {}, prefT: {}, retire: {}, redesign: {}, colOrder: [], budPrev: [] };
    TECHS.forEach((t, k) => { A.tw[t] = w(0xb0 + 2 * k); }); TYPES.slice(0, 6).forEach((t, k) => { A.retire[t] = w(0xec + 2 * k); A.redesign[t] = w(0xf8 + 2 * k); }); A.retire.bio = A.redesign.bio = 0; if (!human) p.iq = IQS[w(0xa6) - 1] || 'average';
    for (let q = 0; q < (RS().seats505 || 16); q++) { A.att[q] = w(0xcc + 2 * q); if (c(0x104 + q)) A.told[q] = c(0x104 + q); if (w(0x114 + 2 * q) !== -1) A.prefG[q] = w(0x114 + 2 * q); if (w(0x134 + 2 * q) !== -1) A.prefT[q] = w(0x134 + 2 * q); }
    A.budPrev = p.buddies.filter(q => q < nP && bit(P5[q].w(0x110e), i));
    // the messages (+0x1058, 0x30 each) and gifts (+0x10e8, 12 each) waiting for End Turn
    for (let k = 0; k < Math.min(3, w(0x10e4)); k++) { const o = 0x10e8 + 12 * k; (G.gifts = G.gifts || []).push({ from: i, to: w(o + 2), metal: l(o + 4), money: l(o + 8) }); p.giftsThisTurn = k + 1; }
    for (let k = 0; k < Math.min(3, w(0x1058)); k++) { const o = 0x105a + 0x2e * k, to = w(o + 2); (p.outbox = p.outbox || []).push({ from: i, to: to < nP ? to : ['all', 'allies', 'buddies'][to - nP] || 'all', code: w(o + 0x2c) }); p.chatThisTurn = k + 1; }
    // the graph (FUN_1007a860): the year, net income, metal, savings, ship power, income's rank and five technologies' (shares of 100)
    for (const b of R.q.years) { const d = view(b), v = [...Array(11).keys()].map(k => d.getInt32(4 * k)); p.hist.push({ y: v[0], pop: 0, cols: 0, ships: 0, tech: 0, inc: v[1], hx: { net: v[1], met: v[2], sav: v[3], pw: v[4], rk: v[5], tr: v.slice(6) } }); }
  });
  G.stars.forEach(s => { if (s.owner >= 0 && !(s.pop > 0) && !(s.id in G.players[s.owner].budget.col)) warn.push(`${s.name}: its owner has no colony there`); }); P5.forEach((R, i) => { const L = G.players[i]; L.homeStar = seen(0x218 + 2 * i); if (!G.stars[L.homeStar]) L.homeStar = i; });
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
    const at = R.w(0x154); p.at505 = -1; // (+0x154: the report on the screen when it was saved, which it opens at again)
    for (let k = 0; k < n; k++) { if (k >= at && k >= now && p.at505 < 0) p.at505 = p.inbox.length; const q = reportOf(X, p, rec(k)); if (!q) { unknown.add('0x' + code(k).toString(16)); continue; } HO.msg(G, i, q[0], Object.assign({}, q[1])); if (k < now) p.reportLog.push(p.inbox.pop()); }
    if (p.at505 < 0) p.at505 = p.inbox.length;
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
  if (c === 0x41a) return { type: 'chat', from: b, code: c, g: a, t: x(0) }; if (c >= 0x40f && c <= 0x419) return Object.assign({ type: 'chat', from: b, code: c }, c === 0x411 || c === 0x412 ? { subject: a } : [0x40f, 0x410, 0x413, 0x416].includes(c) ? { star: a } : null); // (whom or which star it is about: 5.0.5's computers don't look, 4.0.5's do: js/switch-rules.js)
  if (c === 0x443 || c === 0x444) return { type: c === 0x443 ? 'allied' : 'broken', with: a }; if (c === 0x44c) return { type: 'gift', from: a, money: b }; if (c === 0x44d) return { type: 'gift', from: a, metal: b };
  return null;
}
// ---------- the game as a file ----------
// Each record is a list of fields, [offset, kind, value], worked out alike for the game now and for the game as it was read from its file; only what differs is written over the file's own bytes, so what the remake doesn't
// keep stays as it was. A game with no file of 5.0.5's behind it is written from nothing (FRESH: what the program itself puts there).
let enc = null; const code8 = (c) => { if (!enc) { enc = new Map(); for (let i = 128; i < 256; i++) enc.set(mac.decode(new Uint8Array([i])), i); } const n = c.codePointAt(0); return n < 128 ? n : enc.get(c) || 63; };
const str8 = (t, n) => { const u = new Uint8Array(n); [...String(t || '')].slice(0, n - 1).forEach((c, i) => { u[i] = code8(c); }); return u; };
class Rec {
  constructor() { this.f = []; }
  B(o, v) { this.f.push([o, 'B', v & 255]); return this; } b(o, v) { this.f.push([o, 'b', v & 255]); return this; } w(o, v) { this.f.push([o, 'w', v << 16 >> 16]); return this; } l(o, v) { this.f.push([o, 'l', v | 0]); return this; } s(o, n, t) { this.f.push([o, n, String(t || '')]); return this; }
}
const put = (d, [o, k, v]) => { if (k === 'b' || k === 'B') d.setUint8(o, v); else if (k === 'w') d.setInt16(o, v); else if (k === 'l') d.setInt32(o, v); else new Uint8Array(d.buffer, d.byteOffset + o, k).set(str8(v, k)); };
// moved: the game has gone on since: what the program works out each turn (kind in capitals) is written whether or not it seems to have changed
const lay = (size, a, b, raw, moved) => { const u = new Uint8Array(size); if (raw && b) u.set(raw.subarray(0, size)); const d = view(u), was = new Map(raw && b ? b.f.map(x => [x[0], x[2]]) : []); for (const x of a.f) if (!was.has(x[0]) || was.get(x[0]) !== x[2] || (moved && x[1] === 'B')) put(d, x); return u; };
// the packing (FUN_100c02a0), as expand undoes it; the program leaves two bytes more
function pack(b) {
  // (FUN_100c02a0: codes of 9 to 14 bits, 256 the end and three 0s after it)
  const out = []; let acc = 0, nb = 0, w = 9, lim = 511, next = 257; const T = new Map();
  const send = (c) => { acc = acc << w | c; nb += w; while (nb >= 8) { nb -= 8; out.push(acc >> nb & 255); acc &= (1 << nb) - 1; } };
  let cur = b[0]; for (let i = 1; i < b.length; i++) { const k = cur * 256 + b[i], t = T.get(k); if (t != null) { cur = t; continue; } if (next <= lim) T.set(k, next++); send(cur); if (next > lim && w < 14) { w++; lim = (1 << w) - 1; } cur = b[i]; }
  send(cur); if (next === lim) w++; for (const c of [256, 0, 0, 0]) send(c); return Uint8Array.from(out);
}
const checksum = (raw, rows) => { const d = view(raw), l = (o) => d.getUint32(o - 8); let v = l(0x38) + l(0x3c) + l(0x48) + l(0x58) + d.getUint16(0x8e - 8); for (let k = 0; k < 5; k++) v += d.getInt16(0x60 + 2 * k); for (let i = 0; i < rows; i++) v += d.getUint32(REC + ROW * i + 8) + d.getUint32(REC + ROW * i + 0xc); return v | 0; }; // (+0x111c, FUN_1007b410)

// a report back into its 48 bytes: the words are looked for among the reports' own (R), then read again as a check. X as reportOf's, with bno(the remake's battle) its number in the file
const TOK = { S: 'a', s: 'b', h: 'b', P: 'a', p: 'b', Q: 'c', G: 'a', B: 'c', N: 'b', A: 'a', W: 'a', L: 'b', D: 'c', T: 't', K: 'a' }; let RE = null, REof = null; // (REof: whose wording they were made for)
const DATED = [0x43b, 0x485, 0x486]; // (a supernova's, or a star saved from one: the year is its second number, which the words leave out)
const figure = (t) => { const k = /K$|\.\d{3}M$/.test(t) ? 1000 : 1; return (+String(t).replace(/[^\d]/g, '') || 0) * k * (/^-/.test(t) ? -1 : 1); };
const shape = (t) => new RegExp('^' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\u0001/g, '(.*?)') + '$', 's');
// (a game that went on by another version's rules, js/switch-rules.js: what was said before is in that one's words. 0x487, the Palm's own line, is in none of the others)
// (a game that went on from 4.0.5's: what was said before, in 5.0.5's words for the same report. What it has none for, a fleet's stop out of reach and 4.0.5's own hints, stays out)
const KEYS405 = ['Range', 'Speed', 'Weapons', 'Shield', 'Miniaturization'].map((w, i) => [new RegExp(`^You now have .* ${w} Technology \\((\\d+)\\)\\.$`), TECHS[i], i]);
function said405(text, group) {
  let t = String(text || '').replace(/ {2,}/g, ' ').replace(/ says ?,? ["“](.*)["”]$/s, ' says, “$1”').replace(/^(You (?:told|said) ?)(.*)$/s, (_, a, b) => a + b.replace(/ "(.*)"/s, ', “$1”').replace(/^"(.*?)" to/, '“$1” to')).replace(/“[#!][^”a-zA-Z]*!”/, () => '“#!$@*$&@•™!”').replace(/(says, “I (?:like|hate) )you\./, '$1You.'), q;
  for (const [re, k, i] of KEYS405) if ((q = re.exec(t))) { const a = +q[1]; return a < 21 ? HO.report(0x476 + i - 999, (HO.DATA.techNames[k] || [])[a - 1] || String(a), String(a)) : HO.report(0x3eb + i - 999, String(a)); }
  t = t.replace(/^Year (\d+)\.$/, 'Year $1:').replace(/^Your "(.*)" ship type has been scrapped\./, 'Your “$1” ship type has been dismantled.').replace(/^(Your fleet of .* at .*) has been scrapped for/, '$1 has been dismantled for')
    .replace(/^You have abandoned /, 'You have evacuated ').replace(/probably abandon it\.$/, 'probably evacuate it.').replace(/^Warning! Ship money is/, 'Warning! Savings is').replace(/ borrow more ship money to/, ' borrow more to').replace(/^Your radical researchers are/, 'Your Radical researchers are')
    .replace(/^(.*) survived an enemy attack from (.*)\. (You .*?lost \d+ of your ships)\. /, '$1 survived an attack from $2. $3; ').replace(/^(You have found a wealth .* savings by )\$?([\d,]+)\.$/, '$1$$$2').replace(/( has just surrendered)$/, '$1.')
    .replace(/ caused half of the stars to supernova$/, '$&!').replace(/Global warming is taking place\.$/, 'Global warming is taking place!').replace(/enough mass in the galaxy to get it to work\.$/, 'enough mass in the galaxy to get it to work…').replace('The armageddon device was activated', 'The armadeddon device was activated')
    .replace(/^Spaceward Ho! Version .* by Peter Commons\.$/, 'Spaceward Ho! by Peter Commons.').replace('Bob Van de Walle.', 'Bob Van de walle.');
  if (/^Your ship technicians have designed a decoy ship\./.test(t)) return HO.report(0x457 - 999);
  if (group) t = t.replace(group, '');
  return t.replace(/^It's a/, 'It’s a').replace(/^It's |(\w)'s? (?=population growth|fleet of|armageddon device)/g, (x) => x.replace("'", '’')).replace(/(Oh No! It)'s/, '$1’s').replace(/(don|can)'t(?= have enough| be maintained)/, '$1’t').replace("You're neglecting", 'You’re neglecting');
}
function recordOf(X, p, m) {
  const r = recordIn(X, p, m), at = now; if (r) return r;
  try { for (const id of new Set((X.G.rulesWere || []).map(w => w[1]))) if (id !== at && /^(original|palm|ios|android)$/.test(id)) { now = id; const q = recordIn(X, p, m); if (q && view(q).getInt16(0) !== 0x487) return q; } } finally { now = at; }
  if ((X.G.rulesWere || []).some(w => /405$/.test(w[1]))) { const q = /^You (?:told|said .* to) (Everyone|Allies|Best Buddies)\b/.exec(m.text), t = said405(m.text, q && q[1]), k = KEYS405.find(([re]) => re.test(m.text)); // (5.0.5 leaves the name of a group out: reportOf)
    if (t !== m.text || k) return recordIn(X, p, Object.assign({}, m, { text: t }, k ? { tech: k[1] } : null, q ? { own: [GROUPS.indexOf(q[1])] } : null)); }
  return null;
}
function recordIn(X, p, m) {
  const t = String(m.text || ''), G = X.G, r = new Uint8Array(REPORT), d = view(r), star = (n, on) => { const i = (on ? [m.star2, m.star] : [m.star, m.star2]).find(i => i != null && G.stars[i] && G.stars[i].name === n); return i ?? G.stars.findIndex(s => s.name === n); }, /* (two stars may have one name) */ who = (n) => G.players.findIndex(q => q.name === n), bno = m.battle != null ? X.bno(m.battle) : null;
  const good = () => { const q = reportOf(X, p, r); return q && q[0] === t; }, put = (code, a, b, c) => { r.fill(0); d.setInt16(0, code); d.setInt16(2, a); d.setInt32(4, b | 0); if (typeof c === 'string') r.set(str8(c, 0x28), 8); else (c || []).forEach((v, k) => d.setInt16(8 + 2 * k, v)); return good() ? r : null; };
  const cut = (n) => [n >> 15, n & 0x7fff]; let k, q; // (a quantity in the record's words: 32768s and the rest)
  if (now === 'palm' && /^Palm OS version by/.test(t)) return put(0x487, 0, 0);
  k = hints().findIndex(h => inWords(G, h) === t); if (k >= 0) return put(500, k + 1, 0); if (m.hint) return null;
  for (const c of [1000, 1001, 1002]) if (t === inWords(G, HO.report(c - 999))) return put(c, 0, 0);
  if ((q = /^Congratulations! You won a (\d+) difficulty game and have earned (.*) master points\.$/.exec(t))) { d.setInt16(0, 0x436); d.setInt16(2, +q[1]); d.setInt32(4, figure(q[2])); return r; } // (a computer's: a person's is the skin's own)
  if ((q = /^Your (\w+) technology just jumped to (\d+)\.$/s.exec(t))) return put(0x43d, q[1] === 'Miniaturization' ? 4 : KINDS.indexOf(q[1]), +q[2]);
  if (m.tech && TECHS.includes(m.tech) && TECHS.indexOf(m.tech) < 5) { k = 0x3eb + TECHS.indexOf(m.tech); for (let a = 1; a < 21; a++) if (put(k, a, 0)) return r; return (q = /(\d+)\.$/s.exec(t)) ? put(k, +q[1], 0) : null; }
  if ((q = /^(?:You have|(.*) has) explored (.*)\. Gravity: (\d+)\.(\d\d)G\. Temp: (-?)(\d+)\.(\d)\u00b0F\. Metal: (.*)\.$/s.exec(t))) { const h = Math.round(p.homeT * 10); return put(q[1] ? 0x40a : 0x409, star(q[2]), q[1] ? who(q[1]) : 0, [+q[3] * 100 + +q[4], (q[5] ? -1 : 1) * (+q[6] * 10 + +q[7]) - 720 + h, h, ...cut(figure(q[8]))]); }
  if (m.star != null && (m.battle != null || /lost \d+ of your ships|fight a battle/.test(t))) {
    const c = [0x3f3, 0x40e, 0x40c, 0x40d, 0x47f], n = bno || 0, us = [0, 1, 2]; if (put(0x47f, m.star, n)) return r;
    for (const x of c.slice(0, 2)) { const e = shape(inWords(G, HO.report(x - 999, '\u0001', '\u0001', '\u0001', '\u0001', '\u0001', '\u0001', '\u0001'))).exec(t); if (e) for (const s of [1, 2]) if (put(x, m.star, n, [who(x === 0x3f3 ? e[1] : e[2]), +e[4], +e[6], ...cut(figure(e[7])), s])) return r; }
    for (const x of c.slice(2, 4)) { const e = shape(inWords(G, HO.report(x - 999, '\u0001', '\u0001', '\u0001', '\u0001', '\u0001', '\u0001'))).exec(t); if (e) for (const s of [1, 2]) if (put(x, m.star, who(e[5]), [+e[4], +e[6], n, s])) return r; }
    return null;
  }
  if ((q = /^(.*) says, [“"]I like planets that are (\d+)\.(\d\d)G and (-?)(\d+)\.(\d)/s.exec(t))) { const f = who(q[1]), o = G.players[f]; if (o) for (const g of [Math.round(o.homeG * 100), trunc((+q[2] * 100 + +q[3]) * Math.round(p.homeG * 100) / 100)]) for (const x of [0, 1, -1]) if (put(0x41a, g + x, f, [(q[4] ? -1 : 1) * (+q[5] * 10 + +q[6]) - 720 + Math.round(p.homeT * 10)])) return r; return null; }
  if (!RE || REof !== inWords(G, '“•')) RE = Object.entries(R).concat(Object.entries(SAID).map(([c, k]) => [c, [k, {}]])).map(([c, e]) => ({ c: +c, k: [...e[0]], icon: e[1].icon, re: shape(inWords(G, HO.report(+c - 999, ...[...e[0]].map(k => k === 'N' ? '7\u0001' : '\u0001'))).replace(/7\u0001/g, '\u0001')) /* (a number starts with a figure: the Palm leaves the $ out before one) */ })), REof = inWords(G, '“•');
  const fit = RE.filter(e => (e.icon === m.icon || SAID[e.c]) && e.re.test(t)).concat(RE.filter(e => e.icon !== m.icon && !SAID[e.c] && e.re.test(t)));
  for (const e of fit) {
    const g = e.re.exec(t).slice(1), v = { a: 0, b: 0, c: [] }; let bad = false; // (the words come in the report's order, which is the arguments')
    e.k.forEach((k, i) => {
      const x = g[i]; let n = 'SshB'.includes(k) ? star(x, k === 's' || e.c === 0x3fe || e.c === 0x484) : 'PpQ'.includes(k) ? who(x) : k === 'G' ? (x === 'You' ? X.nP : x === 'No One' ? -1 : who(x)) : k === 'T' ? x : k === 'K' ? KINDS.findIndex(w => inWords(G, w) === x || w === x) : figure(x); if (n === -1 && k === 'p' && e.c >= 0x41f && e.c <= 0x42e && (!x || GROUPS.includes(x)) && !(m.own && m.own[0] === -1 && (v.b = -1))) n = X.nP + (x ? GROUPS.indexOf(x) : m.own ? m.own[0] : 0); if (n === -1 && k !== 'G' && v.b !== -1) bad = true;
      if (k === 's') v.b |= n; else if (k === 'h') v.b |= n << 16; else if (TOK[k] === 't') v.c = n; else if (TOK[k] === 'c') v.c = [n]; else v[TOK[k]] = n;
    });
    if (e.c === 0x44b) v.b = -8; if (e.c === 0x3f0) v.a = p.tech.radical || 0; if (m.own && m.own[1] != null) v.a = m.own[1]; if (m.own && m.own[2] != null) v.c = [m.own[2]]; if (e.c === 0x3fb) v.a = -1; if (e.c === 0x433) v.a = G.players.indexOf(p); if (e.c === 0x46f && m.year) v.a = m.year; if (DATED.includes(e.c) && m.year) v.b = m.year; // (what the words don't show)
    if (!bad && put(e.c, v.a, v.b, v.c)) return r;
  }
  return null;
}
// what a computer answers, back into its report (eventOf)
function eventRec(e) {
  const r = new Uint8Array(REPORT), d = view(r), put = (c, a, b, x) => { d.setInt16(0, c); d.setInt16(2, a); d.setInt32(4, b | 0); (x || []).forEach((v, k) => d.setInt16(8 + 2 * k, v)); return r; };
  if (e.type === 'chat') return e.code ? put(e.code, e.g || e.subject || e.star || 0, e.from, [e.t || 0]) : null; if (e.type === 'allied' || e.type === 'broken') return put(e.type === 'allied' ? 0x443 : 0x444, e.with, 0);
  if (e.type === 'gift') return e.money ? put(0x44c, e.from, e.money) : put(0x44d, e.from, e.metal);
  return e.code === 0x3f3 ? put(e.code, 0, 0, [e.by]) : e.code === 0x40c ? put(e.code, 0, e.other, [0, e.theirLoss]) : e.level != null ? put(e.code, e.level, 0) : null;
}

const there = (G, d) => G.fleets.reduce((n, f) => n + (f.ships[d.id] || 0), 0); // (how many of a type there are)
// the master points a win may still bring, noted when the game is joined (+0x2a; FUN_10063a40, js/rules-original.js addMasterPoints505): 0 there and a win brings none. G.joinPoints: the points at the start, or { cap } from a file
const pointsLeft = (G) => { const j = G.joinPoints, C = HO.RULESETS.original.mpCap505; return j && j.cap != null ? j.cap : C(typeof j === 'number' ? j : 0); };
// (+0xd: rusty, more than 3 behind in both Weapons and Shields, set at each turn's end: Palm FUN_0005249e; so in every kept file, and in a battle's copies by the Weapons and Shields its owner had going into that turn: q.tw, 25 Dec 2026)
const kindRec = (G, d, [tW, tS], year = G.year) => { const c = d.c505 || RS().designCost(G, d), money = c.money, all = d.free ? money : c.protoTotal; return new Rec().b(0, TYPES.indexOf(d.type === 'decoy' ? 'fighter' : d.type)).w(2, d.R).w(4, d.V).w(6, d.W).w(8, d.S).w(0xa, d.M).b(0xc, d.scrap301 ? 1 : 0).b(0xd, d.made !== year && tW - d.W > 3 && tS - d.S > 3 ? 1 : 0).l(0x10, all).l(0x14, money).l(0x18, c.metal).l(0x1c, c.att).w(0x20, d.built || 0).w(0x22, there(G, d)).w(0x24, -1).l(0x28, c.hp).s(0x2c, 16, d.name); };
// gravity against yours, the larger way round, in hundredths (row +0x15, FUN_10077200), and as it is (a star's picture, FUN_1007ba90)
const g100 = (g) => Math.round(g * 100), gRatio = (p, g) => { const a = g100(g), h = g100(p.homeG); return a < h ? trunc(h * 100 / a) : trunc(a * 100 / h); };
const face = (G, p, s, k, by) => { const own = k.owner ?? -1; if (k.explored && own === p.id && s.owner === p.id) { if ((s.oInc == null ? -7501 : s.oInc) >= 0) return 0x10; const r = trunc(g100(s.g) * 100 / g100(p.homeG)); return r < 60 || r > 174 ? 2 : 3; } return own < 0 ? k.explored ? 0xe : by >= 2000 ? 0x11 : 9 : 0x11; };
// the game (G) as lists of fields
function build(G) {
  // (a game begun here has no battle numbers: they are given now, from 1 as the program's, and the count goes on from there; without them every record was number 0 and the program couldn't find any, 25 Dec 2026)
  if (G.no505 == null) { let n = 1; for (const b of (G.oldDuels || []).concat(G.battles)) if (b.re) b.no = n++; G.no505 = n; }
  const rs = RS(), nP = G.players.length, nS = G.stars.length, mask = (L) => (L || []).reduce((a, i) => a | 1 << i, 0), n10 = (v, k) => Math.round((v || 0) * k), o = G.opts, warn = [];
  const live = (p) => p.designs.filter(d => !d.scrapped), GR = (x) => 6 + x - 0x1b8, GT = (x) => 0x56 + x - 0x208, pacts = G.pactCur505 || {};
  const won = G.over && G.winners ? G.winners : G.wonFile || [], S = new Rec().l(0, G.year).w(4, nS).l(GR(0x1b8), won.length ? G.winYear || G.year : -1).w(GR(0x1bc), mask(won)).b(GR(0x1be), G.allyWarn505 ? 1 : 0).b(GR(0x1bf), G.gaveUp505 || 0).w(GR(0x200), mask(Object.keys(G.armMask505 || {}).filter(k => G.armMask505[k]).map(Number)))
    .l(0x56, G.die5 != null ? G.die5 : (o.seed >>> 0) % 5000).w(GT(0x20e), G.no505 || 1).w(GT(0x216), G.armageddons || 0); S.w(GR(0x204), -1).b(GT(0x20c), nP).w(GT(0x210), nS).w(GT(0x212), G.x212 || trunc((Math.max(...G.stars.map(s => Math.max(s.x10, s.y10))) + 9) / 10) + 9); G.players.forEach((p, i) => S.w(GT(0x218 + 2 * i), p.homeStar || 0));
  for (let i = 0; i < 16; i++) S.w(GR(0x1c0 + 2 * i), mask(((pacts[i] || {}).allies || []).concat(i))).w(GR(0x1e0 + 2 * i), mask(((pacts[i] || {}).buddies || []).concat(i)));
  const at = {}; for (const f of G.fleets) if (f.to == null && HO.fleetCount(f) > 0) at[f.star] = at[f.star] | 1 << f.owner; // (star +0x20: whose fleets are there)
  const stars = G.stars.map(s => new Rec().s(0, 12, s.name).w(0xc, n10(s.t, 10)).w(0xe, n10(s.g, 100)).b(0x10, s.owner).b(0x12, s.glow505 || 0).l(0x14, s.nova || 0).l(0x18, Math.round(s.metal)).w(0x1c, s.x10 != null ? s.x10 : Math.round(s.x * 20)).w(0x1e, s.y10 != null ? s.y10 : Math.round(s.y * 20)).w(0x20, at[s.id] || 0));
  // the battles, each by its number; last: at a star in a year, for each who was in it, the last one's number and who was left
  const battles = (G.oldDuels || []).concat(G.battles).filter(b => b.re).map(b => ({ no: b.no, id: b.id, b })), last = {}; for (const { no, b } of battles) for (const q of b.sides) last[`${b.star} ${b.year} ${q}`] = [no, b.survivors ? leftIn(b) : 0];
  const iq = { dumb: 1, average: 2, smart: 3, diabolical: 4 }, players = G.players.map((p, i) => {
    const A = p.ai || {}, T = live(p), r = new Rec().s(8, 0x20, p.name).b(0x28, p.female ? 0 : 1).b(0x29, p.startRank || LEVELS.indexOf(p.start) + 1).w(0x2a, p.human ? pointsLeft(G) : null).l(0x34, p.alive ? 0 : p.outYear505 || 1).l(0x38, p.tm || 0).l(0x3c, p.oInc || 0).l(0x40, p.net505 || 0).l(0x44, (p.chg || {}).income || 0).l(0x48, Math.round(p.savings)).l(0x4c, p.oInterest || 0).l(0x50, p.lim505 || 0).w(0x54, p.dip || 0).l(0x58, Math.round(p.metal)).l(0x60, (p.chg || {}).metal || 0)
      .w(0x64, n10(p.homeT, 10)).w(0x66, n10(p.homeG, 100)).b(0x8c, p.surrenderTo == null ? -1 : p.surrenderTo < 0 ? nP : p.surrenderTo).b(0x8d, p.face || 0).w(0x8e, FLAGS.reduce((a, k, b) => a | (p.flags[k] ? 1 << b : 0), 0)).w(0x110c, mask((p.allies || []).concat(i))).w(0x110e, mask((p.buddies || []).concat(i))).b(0x1110, p.armageddon ? 1 : 0).w(0x1114, Object.keys(p.mile505 || {}).reduce((a, k) => a | +k, 0)).l(0x1118, mask(p.deck));
    const pm = TECHS.reduce((a, t) => a + (p.talloc[t] || 0), 0) <= 2 ? 1000 : 1; // (the page keeps a person's shares as fractions of 1)
    TECHS.forEach((t, k) => r.w(0x68 + 2 * k, p.tech[t]).w(0x74 + 2 * k, p.tprog[t]).w(0x80 + 2 * k, Math.round((p.talloc[t] || 0) * pm)));
    if (p.ai) {
      r.w(0xa4, A.upfront).w(0xa6, A.iq || iq[p.iq] || 2).l(0xa8, A.reqInc).w(0xac, A.colDef).w(0xae, A.metalDef).w(0xbc, A.attDom).w(0xbe, A.defDom).w(0xc0, A.aggr).w(0xc2, A.style).w(0xc4, A.metalF).w(0xc6, A.saveGoal).w(0xca, A.minFleet); TECHS.forEach((t, k) => r.w(0xb0 + 2 * k, (A.tw || {})[t] || 0)); TYPES.slice(0, 6).forEach((t, k) => r.w(0xec + 2 * k, (A.retire || {})[t] || 0).w(0xf8 + 2 * k, (A.redesign || {})[t] || 0));
      for (let q = 0; q < 16; q++) r.w(0xcc + 2 * q, (A.att || {})[q] || 0).b(0x104 + q, (A.told || {})[q] || 0).w(0x114 + 2 * q, (A.prefG || {})[q] ?? -1).w(0x134 + 2 * q, (A.prefT || {})[q] ?? -1);
    }
    // the messages (0x2e each from +0x105a: from, to, the code at +0x2c; the groups are the number of players and on) and gifts waiting for End Turn
    const out = (p.outbox || []).slice(0, 3), gifts = (G.gifts || []).filter(g => g.from === i).slice(0, 3); r.w(0xa0, -1).w(0xc8, 500).b(0x1111, 1).b(0x1112, 1).w(0x1058, out.length).w(0x10e4, gifts.length);
    out.forEach((m, k) => { const at = 0x105a + 0x2e * k; r.w(at, i).w(at + 2, typeof m.to === 'number' ? m.to : nP + Math.max(0, ['all', 'allies', 'buddies'].indexOf(m.to))).w(at + 0x2c, m.code); }); gifts.forEach((g, k) => { const at = 0x10e8 + 12 * k; r.w(at, i).w(at + 2, g.to).l(at + 4, g.metal || 0).l(at + 8, g.money || 0); });
    const spent = {}; for (const x of p.spentThisTurn || []) spent[x.sid] = (spent[x.sid] || 0) + 1;
    const rows = (p.slots301 || []).map(k => {
      if (typeof k !== 'number') return { key: k, r: new Rec().w(0, n10(p.budget[k === 'sav' ? 'savings' : 'tech'], 1000)).l(8, k === 'sav' ? -100000 : -50000).b(0x15, k === 'sav' ? 0x11 : 0xa).w(0x18, k === 'sav' ? -2 : -1) };
      const s = G.stars[k], [t, x] = HO.RULESETS['405'].bars(s); return { key: k, r: new Rec().w(0, n10(p.budget.col[k], 1000)).w(2, t).w(4, x).l(8, s.oInc == null ? -7501 : s.oInc).l(0xc, n10(s.pop, 1000)).w(0x10, spent[k] || 0).b(0x12, s.oStarve ? 1 : 0).b(0x13, s.abandon301 ? 1 : 0).b(0x14, s.done301 ? 1 : 0).b(0x15, s.face505 != null ? s.face505 : t < 0 ? 4 : x < 0 ? gRatio(p, s.g) < 257 ? 3 : 2 : 0x10).w(0x16, s.oSink || 0).w(0x18, k) };
    });
    const fleets = G.fleets.filter(f => f.owner === i && HO.fleetCount(f) > 0).map(f => {
      const L = T.filter(d => f.ships[d.id] > 0), range = Math.min(...L.map(d => d.R)), V = Math.max(1, Math.min(...L.map(d => d.V))), fly = f.to != null, stops = (fly ? [f.to] : []).concat(f.dest != null ? [f.dest] : [], f.path || []).slice(0, 8), q = new Rec();
      for (let k = 0; k < 24; k++) { const d = T[k]; q.w(0x28 + 2 * k, d ? f.ships[d.id] || 0 : 0).b(0x58 + k, d && f.dstance && f.ships[d.id] > 0 ? f.dstance[d.id] || 0 : 0); }
      q.w(0x70, f.colonists || 0).b(0x72, f.scrap301 ? 1 : 0).b(0x74, f.newThisTurn ? 1 : 0).b(0x75, f.arrived505 ? 1 : 0).w(0x76, fly ? -1 : f.star).w(0x78, fly ? f.from : f.star).w(0x7a, f.sat ? 0 : range - f.fuel).w(0x7c, stops.length); for (let k = 0; k < 8; k++) q.w(0x7e + 2 * k, k < stops.length ? stops[k] : 0);
      const legs = stops.map((x, k) => k || !fly ? HO.starDist(G, k ? stops[k - 1] : f.star, x) : f.dist), turns = legs.map(x => Math.ceil(x / V)), sum = (L) => L.reduce((a, x) => a + x, 0), all = sum(turns) - (fly ? Math.round(f.prog / V) : 0); if (fly) turns[0] = Math.max(1, turns[0] - Math.round(f.prog / V));
      if (!fly && legs.length && (legs[0] > f.fuel || (!(f.colonists > 0) && L.some(d => d.type === 'colony') && G.stars[f.star].owner === i && !G.stars[f.star].abandon301))) turns[0] = -1; // (it can't leave, FUN_10075f10)
      // (this leg, all of them, and the turns each takes)
      return { key: f.id, r: q.w(0x8e, legs[0] || 0).w(0x90, sum(legs)).w(0x92, turns[0] || 0).w(0x94, all) };
    });
    const V = G.stars.map((s, q) => { const k = p.know[q] || {}, e = k.est || {}, been = !!k.explored, own = k.owner ?? -1; const b = k.by505 && last[q + ' ' + k.by505 + ' ' + i], v = new Rec(); if (b) v.w(0x10, b[1]).w(0x12, b[0]); else if (k.big505 && k.big505 === k.by505) v.w(0x12, -8);  const held = been || k.gone505; return v.l(0, been ? 2000 + 10 * k.seen : k.gone505 ? -1 : 0).l(4, held ? Math.round(k.metal || 0) : 0).w(8, held ? n10(k.g, 100) : 0).w(0xa, held ? n10(k.t, 10) : 0).l(0xc, k.by505 || e.by || 0).l(0x14, own === i ? 0 : n10(k.pop, 1000)).l(0x18, e.e16 || 0).l(0x1c, e.e1a || 0).l(0x20, e.e1e || 0).l(0x24, e.e22 || 0).B(0x28, face(G, p, s, k, k.by505 || e.by || 0)).b(0x29, own); });
    return { p, r, rows, fleets, V, kinds: T.map(d => ({ key: d.id, r: kindRec(G, d, [p.tech.weapons, p.tech.shields]) })), years: p.hist.filter(h => h.hx).map(h => { const q = new Rec(), x = h.hx; [h.y, x.net, x.met, x.sav, x.pw, x.rk, ...x.tr].forEach((v, k) => q.l(4 * k, v)); return { key: h.y, r: q }; }) };
  });
  return { G, S, stars, players, battles, nP, nS, warn };
}
const leftIn = (r) => r.sides.reduce((m, q) => m | (r.survivors[q] > 0 || (r.planetOwner === q && !r.planetDied) ? 1 << q : 0), 0); // (who was left: ships, or the colony)
function battleRec(G, r) {
  const n = r.re.sides.length, R = RS().refight505(G, r), u = new Uint8Array(26 + SIDE * n), d = view(u); d.setUint32(0, r.re.seed); d.setInt16(4, r.no); d.setInt32(6, r.year); d.setInt16(0xe, r.star); d.setInt16(0x10, R.re.rounds); d.setUint16(0x12, leftIn(R)); d.setInt32(0x16, n);
  r.re.sides.forEach((q, i) => {
    const o = 26 + SIDE * i, w = (x, v) => d.setInt16(o + x, v), P = G.players[q.o]; w(0, q.o); w(2, q.luck); d.setUint16(o + 4, q.ally); w(6, R.hits[q.o][0]); d.setInt32(o + 8, R.hits[q.o][1]); d.setInt32(o + 0xc, q.pop); d.setInt32(o + 0x10, q.pop > 0 ? R.re.left || 0 : -1); w(0x14, q.W); w(0x16, q.S); w(0x18, q.n); let ships = 0; const live = P.designs.filter(x => !x.scrapped), kind = (D, k) => { for (const f of kindRec(G, D, q.tw || [P.tech.weapons, P.tech.shields], r.year - 10).f) put(d, [o + 0xdc + KIND * k + f[0], f[1], f[2]]); };
    for (let k = 0; k < Math.min(24, q.n); k++) { const D = q.d0 ? P.designs.find(x => x.id === q.d0[k]) : live[k]; if (D) kind(D, k); } // (all the types of the time, those that weren't there too)
    R.re.sides[i].t.forEach((t, j) => { const k = t[5] != null ? t[5] : j, D = P.designs.find(x => x.id === t[0]); [0x1c, 0x4c, 0x7c, 0xac].forEach((x, y) => w(x + 2 * k, t[1 + y])); ships += t[1] + t[2] + t[3]; if (D) kind(D, k); }); w(0x1a, ships);
  });
  return u;
}
const hintRec = (n) => { const r = new Uint8Array(REPORT); view(r).setInt16(0, 500); view(r).setInt16(2, n); return r; };
// the reports of player i: the file's own as far as they are still there, then what has come since, 10 going whenever 80 are full (FUN_10071180)
const past = (p) => p.reportLog || [];
function logOf(A, B, F, i, X, warn) {
  const p = A.players[i].p, q = B && B.players[i].p, raw = F && F.P[i].raw, had = raw ? Math.max(0, Math.min(LOG, view(raw).getInt16(0x14e))) : 0, old = [...Array(had).keys()].map(k => raw.subarray(0x150 + REPORT * k, 0x180 + REPORT * k)); let L, from = -1;
  const words = (p) => past(p).concat(p.inbox).map(m => m.text).join('\n'), evs = (p) => JSON.stringify([(p.ai || {}).ev, p.news, p.told301]);
  if (q && A.G.year === B.G.year && (p.human ? words(p) === words(q) : evs(p) === evs(q))) return null; // (as it was)
  const marker = () => { const r = new Uint8Array(REPORT), d = view(r); d.setInt16(0, 0x3f4); d.setInt32(4, A.G.year); return r; };
  if (p.human) { let lost = 0, yr = 0; const dated = (r) => { if (r && view(r).getInt16(0) === 0x3f4) yr = view(r).getInt32(4); return r; }, all = past(p).concat(p.inbox); let at = 0; const kept = old.map(r => reportOf(X, p, r)); // (a report the file already had keeps its own bytes)
    L = all.map((m, k) => { let j = at; while (j < old.length && !(kept[j] && kept[j][0] === m.text)) j++; if (j < old.length) { at = j + 1; return dated(old[j]); } const r = dated(recordOf(X, p, yr && m.year == null ? Object.assign({}, m, { year: yr }) : m)); if (!r) lost++; else if (k === past(p).length) from = 0; return r; }); from = L.slice(0, past(p).length).filter(Boolean).length; L = L.filter(Boolean); if (lost) warn.push(`${p.name}: ${lost} report(s) the original has no words for`); }
  else if (p.told301) { let lost = 0; L = old.slice(); from = raw ? view(raw).getInt16(0x14c) : -1; // (a computer's: rs.tellComputer. +0x154 is where the turn's first "Year" is, FUN_10072a10)
    let year = 0, at = null; for (const [text, star, battle, own, icon, tech, star2] of p.told301) { const r = typeof text === 'number' ? hintRec(text) : recordOf(X, p, { text, star, battle, own, icon, tech, star2, year }); if (!r) { lost++; continue; } if (L.length >= LOG) { L.splice(0, 10); from = Math.max(0, from - 10); } if (view(r).getInt16(0) === 0x3f4) { year = view(r).getInt32(4); if (at == null || at <= A.G.year - A.G.opts.yearsPerTurn) { at = year; from = L.length; } } L.push(r.slice()); }
    if (lost) warn.push(`${p.name}: ${lost} report(s) the original has no words for`); return { L, from }; }
  else { L = old.slice(); if (!q || A.G.year !== B.G.year) { from = L.length; L.push(marker()); } for (const e of ((p.ai || {}).ev || []).concat(p.news || [])) { const r = eventRec(e); if (r) L.push(r); } }
  while (L.length > LOG) { L.splice(0, 10); from = Math.max(0, from - 10); } return { L, from };
}
// G: the game; K: { data: the file it came from, G: that file read again }, or nothing -> { data, warn, same }
function compose(G, K) {
  now = G.rules;
  const A = build(G), F = K && pieces(K.data), B = K && build(K.G), warn = A.warn, parts = [], moved = !!K && G.year !== K.G.year, eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  const long = (v) => { const u = new Uint8Array(4); view(u).setInt32(0, v); return u; }, piece = (u) => { parts.push(long(u.length), u); }, bno = new Map(A.battles.map(b => [b.id, b.no]));
  const game = new Uint8Array(0x88 + STAR * A.nS); if (F) game.set(F.game.subarray(0, game.length)); game.set(lay(0x86, A.S, B && B.S, F && F.game)); A.stars.forEach((r, k) => { const o = 0x86 + STAR * k; game.set(lay(STAR, r, B && B.stars[k], F && F.game.subarray(o, o + STAR)), o); });
  const back = pieces === null ? null : { G, nP: A.nP, to: (n) => n, battle: (n) => { const b = A.battles.find(b => b.no === n); return b && b.id; }, bno: (id) => bno.get(id) };
  const P = A.players.map((a, i) => {
    const b = B && B.players[i], f = F && F.P[i], shift = (r) => { const q = new Rec(); q.f = r.f.map(x => [x[0] - 8, x[1], x[2]]); return q; }, main = lay(REC, shift(a.r), b && shift(b.r), f && f.raw), lists = [];
    const each = (now, was, raws, size, fresh) => now.forEach((x) => { const h = was ? was.findIndex(y => y.key === x.key) : -1; lists.push(lay(size, h < 0 && fresh ? fresh(x) : x.r, h < 0 ? null : was[h].r, h < 0 ? null : raws[h], moved)); });
    const log = logOf(A, B, F, i, back, warn); if (log) { const d = view(main); main.fill(0, 0x150, 0x150 + REPORT * LOG); log.L.forEach((r, k) => main.set(r, 0x150 + REPORT * k)); d.setInt16(0x14e, log.L.length); d.setInt16(0x14c, log.from + (A.players[i].p.human ? A.players[i].p.at505 || 0 : 0)); }
    else if (A.players[i].p.human && (A.players[i].p.at505 || 0) !== (B.players[i].p.at505 || 0)) { const d = view(main); d.setInt16(0x14c, d.getInt16(0x14e) - A.players[i].p.inbox.length + (A.players[i].p.at505 || 0)); }
    each(a.rows, b && b.rows, f && f.rows, ROW); a.V.forEach((r, k) => lists.push(lay(VIEW, r, b && b.V[k], f && f.stars[k], moved))); each(a.fleets, b && b.fleets, f && f.fleets, FLEET); each(a.kinds, b && b.kinds, f && f.kinds, KIND); each(a.years, b && b.years, f && f.years, YEAR);
    const raw = new Uint8Array(REC + lists.reduce((n, u) => n + u.length, 0)); raw.set(main); let o = REC; for (const u of lists) { raw.set(u, o); o += u.length; } view(raw).setInt32(0x1114, (b ? !moved && !view(F.P[i].raw).getInt32(0x1114) : G.year === 2000) ? 0 : checksum(raw, a.rows.length)); // (0: not looked at, till the first End Turn)
    return { raw, count: [a.rows.length, A.nS, a.fleets.length, a.kinds.length, a.years.length] };
  });
  const battles = A.battles.map(({ no, b }) => { const h = F ? F.battles.find(x => view(x.data).getInt16(4) === no) : null; return h || { id: 1000 + no, year: b.year, data: battleRec(G, b) }; });
  if (F && G.year === K.G.year && eq(game, F.game) && P.every((p, i) => eq(p.raw, F.P[i].raw)) && battles.length === F.battles.length) return { data: K.data, warn, same: true };
  // the header: 800, the year, how many people and players, each one's name (the record's first 0x2c), the settings and the computers' names
  const head = new Uint8Array(TOP), h = view(head), people = F ? F.people : G.players.filter(p => p.human).length, opt = F ? F.options : FRESH.options(G); h.setUint16(0, F ? view(F.head).getUint16(0) : 800); h.setInt32(2, G.year); h.setUint16(6, people); h.setUint16(8, A.nP); P.forEach((p, i) => head.set(p.raw.subarray(0, 0x2c), 0xa + 0x2c * i)); head.set(opt, 0xa + 0x2c * A.nP); head.set(F ? F.comps : FRESH.comps(G, P), 0x52 + 0x2c * A.nP);
  parts.push(head); piece(game); parts.push(long(P.length));
  P.forEach((p, i) => { const u = pack(p.raw), b = new Uint8Array(0x20 + u.length), d = view(b); if (F) b.set(F.P[i].head); const old = F && G.year === K.G.year; if (!old) { d.setInt32(0, i); d.setInt32(4, G.year | (F ? view(F.P[i].head).getInt32(4) & 1 : 0)); d.setInt32(8, view(game).getInt32(0x56)); } // (the player's number, the year, the place in the dice)
    d.setInt32(0xc, u.length); d.setInt32(0x10, p.raw.length); p.count.forEach((n, k) => d.setInt16(0x14 + 2 * k, n)); b.set(u, 0x1e); piece(b); });
  parts.push(long(battles.length)); for (const b of battles) { parts.push(long(b.id), long(b.year)); piece(b.data); }
  const data = new Uint8Array(parts.reduce((n, u) => n + u.length, 0)); let o = 0; for (const u of parts) { data.set(u, o); o += u.length; } return { data, warn };
}
// what New Game leaves in the header (FUN_10059570): the settings, and the computers' names (8 of 0x20 bytes, then a byte each for their sex)
const FRESH = {
  options: (G) => {
    const u = new Uint8Array(0x48), d = view(u), o = G.opts, n = (v, k) => Math.max(0, Math.min(255, Math.round(v == null ? k : v))), people = G.players.filter(p => p.human).length;
    d.setUint32(0, (o.seed != null ? o.seed : G.rs) >>> 0); u.set(str8(o.galaxy || HO.galaxyName && HO.galaxyName(G) || 'Galaxy', 0x1f), 4); u[0x34] = G.players.length - people; u[0x35] = people > 8 ? 0 : people; u[0x36] = Math.max(0, SHAPES.indexOf(o.shape)) + 1; const num = (v, k) => typeof v === 'number' ? v : k; u[0x37] = n(num(o.size, { small: 25, medium: 50, large: 75, huge: 100 }[o.size] ?? 50)); u[0x38] = n(num(o.density, { dense: 0, normal: 25, sparse: 60 }[o.density] ?? 25)); u[0x39] = n(num(o.iqNum, { dumb: 50, average: 80, smart: 110, diabolical: 140 }[o.iq] ?? 100));
    u[0x3a] = o.cstart === 'iq' || !LEVELS.includes(o.cstart) ? 9 : LEVELS.indexOf(o.cstart) + 1; u[0x3b] = 9; d.setInt32(0x3c, (o.alliances ? 1 : 0) | (o.novas !== false ? 2 : 0) | (o.luck ? 4 : 0) | (o.buddies ? 32 : 0)); u[0x40] = G.demo505 ? 1 : 0; u[0x41] = 1; u[0x42] = n(o.yearsPerTurn, 10); d.setInt16(0x44, o.timeLimit > 0 ? o.timeLimit : G.rules === 'palm' ? 7200 : 0); /* (the Palm's: js/rules-palm.js difficulty) */ d.setInt16(0x46, o.timeLimit > 0 ? o.timeLimit * 2 : 0); return u;
  },
  comps: (G) => { const u = new Uint8Array(0x148); G.players.filter(p => !p.human).slice(0, 8).forEach((p, k) => { u.set(str8(p.name, 0x1f), 0x20 * k); u[0x100 + k] = p.female ? 0 : 1; }); return u; },
};

// what was picked -> { games: [{ name, year, game, file }] }, as js/ho-mac-save.js find gives them. unpack: that file's files, which opens a disk image, a zip and the like (5.0.5 keeps a game in the data fork alone, so a
// plain copy of the file will do)
async function find(buf, name, unpack) {
  // (js/ho-mac-save.js lists only the files of a disk whose type begins with SH, and 5.0.5's is Ho5D: so its catalog's are shown to it as SH5D. The files' own bytes hold no type)
  let u = buf instanceof Uint8Array ? buf : new Uint8Array(buf); const D = [0, 84].find(o => u[o + 1024] === 0x42 && u[o + 1025] === 0x44); if (D != null) { u = u.slice(); const t = [...TYPE + CREATOR].map(c => c.charCodeAt(0)); for (let i = u.indexOf(0x48); i >= 0; i = u.indexOf(0x48, i + 1)) if (t.every((c, k) => u[i + k] === c)) { u[i] = 0x53; u[i + 1] = 0x48; } }
  let F; try { F = await unpack(u, name || ''); } catch (e) { F = [{ name: name || '', type: '', data: u }]; }
  return { games: F.filter(f => is(f.data)).map(f => ({ name: f.name, year: view(f.data).getInt32(2), game: { ho5: f.data, name: f.name, rules: 'original' }, file: f })) };
}

// ---------- the file a game came from, kept with it, and the game written for the original (as js/ho2-write.js does for the older ones) ----------
const KIND505 = 'mac505', b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, un64 = (t) => Uint8Array.from(atob(t), ch => ch.charCodeAt(0));
const pipe = async (u, T) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
async function keep(G, file, opts) { G.file20 = { kind: KIND505, name: file.name || null, who: opts && opts.name || null, z: b64(await pipe(file.data, new CompressionStream('deflate-raw'))) }; return G; }
async function kept(G) { const k = G.file20; if (!k || k.kind !== KIND505 || G.rules !== 'original') return null; const data = await pipe(un64(k.z), new DecompressionStream('deflate-raw')); return { name: k.name, data, G: convert({ name: k.name, ho5: data }, { name: k.who }).G }; }
// MAC: js/ho-mac-save.js. -> { name, bytes, file, warn, big }: a disk image with the game on it, or for one too large for a floppy the file in MacBinary (big)
async function write(G, MAC) {
  const K = await kept(G), r = compose(G, K), base = String(G.opts.galaxy || 'Milky Way').replace(/[\\/:*?"<>|]+/g, '-'), f = { name: (K && K.name || base).slice(0, 31), type: TYPE, creator: CREATOR, data: r.data, rsrc: new Uint8Array(0) };
  let bytes, big = false; try { bytes = MAC.disk(f, base); } catch (e) { big = true; bytes = MAC.toMacBinary(f); }
  return { name: base + (big ? '.bin' : '.dsk'), bytes, file: f, warn: r.warn, big };
}
const wordy = (code) => !!(R[code] && R[code][0].includes('T')); // (a report whose 40 bytes are words, not numbers)
return { convert, compose, find, face, wordy, pieces, is, expand, pack, checksum, reportOf, eventOf, keep, kept, write, b64, un64, pipe, TYPE, CREATOR };
});
