// A saved game of the original DOS or Windows 3.1 Spaceward Ho! 2.0 (NAME.HO!, one format) as the same game in the remake. File > Open, as the
// programs' own, and Import take one (js/skins/classic/ui.js gameFile); tools/ho2-save.js does it from the command line, to compare screens.
//
(function (root, make) {
  if (typeof module === 'object' && module.exports) { const HO = require('./engine.js'); Object.assign(HO.DATA, require('./data.js')); module.exports = make(HO); }
  else root.HO2SAVE = make(root.HO);
})(typeof window !== 'undefined' ? window : globalThis, function (HO) {
'use strict';
// The file (22 Dec 2026; the private repo's emulators/dosbox/ho-save/README.md): a 48-byte header, then chunks of tag (4), id (u16), name (18), size
// (u32, with this 28-byte header) and data, little-endian. All but BTL and GNM are ciphered (FUN_1050_26e4: each 32-bit word XOR 0x29bd5e3a - player * 0x3d2, player 0
// for the shared ones). A chunk's data is the program's own record in memory, so each field below is the one the decompiled routine named beside it uses.
// What the file does not hold, or is not read yet, is printed as a warning: nothing is made up silently.
// the bytes, read as the program does
class Bytes extends Uint8Array {
  get dv() { return new DataView(this.buffer, this.byteOffset, this.byteLength); }
  readInt16LE(o) { return this.dv.getInt16(o, true); } readUInt16LE(o) { return this.dv.getUint16(o, true); }
  readInt32LE(o) { return this.dv.getInt32(o, true); } readUInt32LE(o) { return this.dv.getUint32(o, true); }
  writeUInt32LE(v, o) { this.dv.setUint32(o, v, true); }
  str(a, b) { let t = ''; for (let i = a; i < Math.min(b, this.length); i++) t += String.fromCharCode(this[i]); return t; }
}
const TECHS = ['range', 'speed', 'weapons', 'shields', 'mini'];
const TYPES = ['scout', 'fighter', 'colony', 'satellite'];
const text = (b, o, n) => { const e = b.indexOf(0, o); return b.str(o, e < 0 || e > o + n ? o + n : e); };

const is = (b) => new Bytes(b.slice(0, 13)).str(0, 13) === 'Spaceward Ho!';
function chunks(b) {
  if (!is(b)) throw new Error('not a Spaceward Ho! 2.0 saved game'); b = new Bytes(b);
  const out = {};
  for (let o = 0x30; o + 28 <= b.length;) {
    const size = b.readUInt32LE(o + 24), tag = b.str(o, o + 3), id = b.readUInt16LE(o + 4);
    if (size < 28 || o + size > b.length) break;
    if (tag !== '\0\0\0') { // (a tag of zeros: space given back)
      const d = b.slice(o + 28, o + size), key = (0x29bd5e3a - (id >= 1000 ? id - 1000 : 0) * 0x3d2) >>> 0;
      if (tag !== 'BTL' && tag !== 'GNM') {
        const flip = i => d.writeUInt32LE((d.readUInt32LE(i) ^ key) >>> 0, i), end = d.length - d.length % 4; for (let i = 0; i + 4 < end; i += 4) flip(i);
        // (the DOS program leaves the last word plain; Windows' ciphers it. High half of the key: 0x29bd less a little, which no record ends on)
        if (end >= 4 && Math.abs(d.readUInt16LE(end - 2) - (key >>> 16)) < 0x100 && tag !== 'GLX') flip(end - 4);
        else if (end >= 4 && tag === 'GLX' && d.subarray(end - 4, end).some(x => x > 0 && x < 32 || x > 126)) flip(end - 4);
      }
      out[tag + id] = d;
    }
    o += size;
  }
  return out;
}

// opts.as: whose seat to take (else the first player who is a person); opts.name: a name for a person the file leaves without one
function convert(buf, opts = {}) {
  const c = chunks(buf), warn = [], S = c.GMS1, X = c.GLX1; if (!S || !X) throw new Error('no game in this file');
  const nP = S.readInt16LE(0), nC = S.readInt16LE(6), year = S.readInt32LE(8), nS = X.readInt16LE(2), turn = (year - 2000) / 10;
  // +0x282 a player's status: under 4 in the game, 5 or a year when out (FUN_1040_3bd4); +0x232 the last year each has played
  const inGame = i => S.readInt16LE(0x282 + 2 * i) < 4, played = i => S.readInt32LE(0x232 + 4 * i) >= year, seats = [...Array(nP).keys()].filter(i => i >= nC);
  let me = opts.as; if (me == null) me = [seats.find(i => inGame(i) && !played(i)), seats.find(inGame), seats[0]].find(i => i != null);
  if (opts.as == null && !seats.length) throw Object.assign(new Error('nobody has joined this game yet'), { empty: true }); // (the program saves a new galaxy before its Player Entry window)
  const persons = [];
  // the program numbers its computers first; the remake's people come first. to[]: the program's number -> the remake's
  const order = [me, ...[...Array(nP).keys()].filter(i => i !== me && i >= nC), ...[...Array(nP).keys()].filter(i => i !== me && i < nC)], to = i => i < 0 ? -1 : order.indexOf(i);
  const pname = i => text(S, 0x16 + 16 * i, 16), human = i => i >= nC || i === me; // (0x16: names; +6: how many are computers: EndTurn, FUN_1040_0038)
  for (const i of order) if (human(i)) persons.push({ name: pname(i) || opts.name || 'Player', female: S.readInt16LE(0x20a + 2 * i) === 500 });
  if (nP - persons.length < 1 && persons.length < 2) throw new Error('a game of one player');
  const G = HO.newGame({ seed: 1, rules: 'dos', size: nS < 26 ? 'small' : nS < 40 ? 'medium' : nS < 58 ? 'large' : 'xl', shape: 'random', computers: nP - persons.length, humans: persons, iq: 'average' });
  G.opts.galaxy = c.GNM1 ? text(c.GNM1, 0, c.GNM1.length) : ''; G.year = year; G.turn = turn; G.fleets = []; G.battles = []; G.nextId = 1; G.W = G.H = X.readInt16LE(4) / 2;
  // the stars (33 bytes each from 0x3a): temperature, gravity, owner, metal, place, ..., name at +24
  G.stars = [...Array(nS).keys()].map(id => {
    const o = 0x3a + 33 * id, x = X.readInt16LE(o + 10), y = X.readInt16LE(o + 12);
    return { id, name: text(X, o + 24, 9), x: x / 2, y: y / 2, g: X.readInt16LE(o + 2) / 100, t: X.readInt16LE(o) / 10, metal: X.readInt32LE(o + 6), owner: to(X.readInt16LE(o + 4)), pop: 0, terra: 0.5, nova: 0, debris: 0, everProfit: false, x10: x * 10, y10: y * 10 };
  });
  const did = (i, k) => 100 * (i + 1) + k;
  for (let i = 0; i < nP; i++) {
    const P = c['PLR' + (1000 + i)], F = c['FLT' + (1000 + i)], V = c['VUE' + (1000 + i)], p = G.players[to(i)]; if (!P) { warn.push(`player ${i} has no record`); continue; }
    const w = o => P.readInt16LE(o), l = o => P.readInt32LE(o);
    // ComputeIncomeAndPopulation (1040:27ee): +0 money, +4 its change, +8 income, +0xc its change, +0x10 metal, +0x14 its change, +0x1c interest
    Object.assign(p, { name: persons[to(i)] ? persons[to(i)].name : pname(i), female: S.readInt16LE(0x20a + 2 * i) === 500, face: S.readInt16LE(0x2d2 + 2 * i), savings: l(0), metal: l(0x10), oInc: l(8), lastGross: l(8), lastInterest: l(0x1c), oInterest: l(0x1c), oRefund: 0, oKept: 0,
      homeT: w(0x28) / 10, homeG: w(0x2a) / 100, chg: { money: l(4), income: l(0xc), metal: l(0x14) }, inbox: [], reportLog: [], hist: [], profitNoted: {}, lastTechMsg: {}, alive: inGame(i), auto: false });
    if (!inGame(i)) { const y = S.readInt16LE(0x282 + 2 * i); p.outYear = y >= 2000 ? y : year; }
    TECHS.forEach((t, k) => { p.tprog[t] = w(0x2c + 2 * k); p.tech[t] = Math.trunc(p.tprog[t] / 100); p.talloc[t] = w(0x36 + 2 * k); });
    // the ship types: 56 bytes each from 0x44; Scrap This Type's mark at +0x26
    p.designs = [...Array(w(0x42)).keys()].map(k => {
      const o = 0x44 + 56 * k; return { id: did(i, k), type: TYPES[w(o)], R: w(o + 2), V: w(o + 4), W: w(o + 6), S: w(o + 8), M: w(o + 10), built: w(o + 28), name: text(P, o + 40, 16), free: false, scrapped: !!w(o + 38), cost2: { proto: l(o + 12), money: l(o + 16), metal: l(o + 20) } };
    });
    // the budget's rows: 48 bytes each from 0xec0, how many at +0x20; the star at +0x2c (-2 Savings, -1 Technology)
    p.budget = { tech: 0, savings: 0, col: {} }; p.slots20 = []; p.colOrder = [];
    for (let k = 0; k < w(0x20); k++) {
      const o = 0xec0 + 48 * k, st = w(o + 44), share = w(o) / 1000;
      if (st === -2) { p.budget.savings = share; p.slots20.push('sav'); continue; }
      if (st === -1) { p.budget.tech = share; p.slots20.push('tech'); continue; }
      const s = G.stars[st]; if (!s) { warn.push(`player ${i}: a budget row for star ${st}`); continue; }
      p.budget.col[st] = share; p.slots20.push(st); p.colOrder.push(st);
      const T = w(o + 2), M = w(o + 4), B = w(o + 6), t = Math.max(0, T), x = Math.max(0, M), queue = [];
      for (let q = 0; q < 3; q++) if (w(o + 0x26 + 2 * q) > 0) queue.push({ did: did(i, w(o + 0x20 + 2 * q)), n: w(o + 0x26 + 2 * q) });
      Object.assign(s, { owner: to(i), oInc: l(o + 8), pop: l(o + 12) / 1000, cls20: w(o + 0x12), yard: l(o + 0x18), yardMetal: l(o + 0x1c), queue, bars: [T, M, B], ship: Math.max(0, B) / 1000, everProfit: l(o + 8) >= 0, terra: t + x ? t / (t + x) : T === -1 && M !== -1 ? 0 : M === -1 && T !== -1 ? 1 : 0.5 });
      if (queue.length) s.yardDid = queue[0].did; s._bsig = s.terra + '|' + s.ship;
      if (s.cls20 === 0 && (p.homeStar0 == null || s.pop > G.stars[p.homeStar0].pop)) p.homeStar0 = st;
    }
    if (p.homeStar0 != null) p.homeStar = p.homeStar0; delete p.homeStar0; // (the file has no home star that was found: the largest paying colony)
    // the fleets: 26 bytes each, how many at +0x24: type, ships, fuel used, colonists aboard, satellite, at star, next stop, this leg's light-years, turns left on it, destination, ...
    for (let k = 0; F && k < w(0x24); k++) {
      const r = [...Array(13).keys()].map(q => F.readInt16LE(26 * k + 2 * q)), d = p.designs[r[0]]; if (!d) { warn.push(`player ${i}: a fleet of type ${r[0]}`); continue; }
      const f = { id: 5000 + 200 * i + k, owner: to(i), star: r[5] < 0 ? null : r[5], from: null, to: null, dist: 0, prog: 0, ships: { [d.id]: r[1] }, fuel: d.R - r[2] - r[7], sat: !!r[4], newThisTurn: false, name: d.name, delayed: false, dest: null, path: null };
      if (r[5] >= 0 && r[9] >= 0) f.dest = r[9]; // (ordered, not yet left)
      if (r[5] < 0) {
        const near = G.stars.filter(s => s.id !== r[6] && HO.RULESETS.dos.distance(G, s, G.stars[r[6]]) === r[7]).sort((x, y) => (y.owner === to(i)) - (x.owner === to(i)));
        Object.assign(f, { to: r[6], dist: r[7], legFuel: r[7], prog: Math.max(0, r[7] - r[8] * d.V), from: near.length ? near[0].id : r[6] });
        warn.push(`${p.name}: ${r[1]} ${d.name} on the way to ${G.stars[r[6]].name}, ${r[8]} turn(s) left: the file does not say from where (${near.map(s => s.name).join(' or ') || 'no star fits'})`);
        if (r[9] !== r[6]) f.path = [r[9]];
      }
      if (d.type === 'colony') f.colonists = r[3];
      G.fleets.push(f);
    }
    // what the player knows of each star: 50 bytes each (ExploreStar, 1040:34e9): the year seen, gravity, temperature, metal, class, icon; the last battle; the owner at +0x26
    p.know = {};
    for (let q = 0; V && q < nS; q++) {
      const o = 50 * q, L = a => V.readInt32LE(o + a), y = L(0), seen = y >= 2000, owner = to(V.readInt16LE(o + 0x26));
      p.know[q] = { explored: seen, owner, pop: owner === to(i) ? G.stars[q].pop : 0, metal: seen ? L(8) : 0, g: seen ? V.readInt16LE(o + 4) / 100 : 0, t: seen ? V.readInt16LE(o + 6) / 10 : 0, seen: seen ? (y - 2000) / 10 : -1, battle: false, enemyShips: 0, nova: 0, x12: { by: L(16), e16: L(0x16), e1a: L(0x1a), e1e: L(0x1e), e22: L(0x22), pop: 0 } };
    }
    // the start level (0 Novice to 4 Expert); a computer's is 4 - 2 * (IQ - 1) (FUN_1050_1ec9)
    const lv = S.readInt16LE(0x2fa + 2 * i); p.start = p.skill = ['novice', 'beginner', 'normal', 'advanced', 'expert'][lv] || 'normal';
    if (!human(i)) { p.iq = { 0: 'smart', 2: 'average', 4: 'dumb' }[lv] || 'average'; p.ai = null; }
  }
  G.nextId = 9000;
  // several people at one computer: those who have ended this year's turn
  const done = seats.filter(i => inGame(i) && played(i)).map(to); if (done.length && !done.includes(0)) G.done = done;
  if (Object.keys(c).some(k => k.startsWith('BTL'))) warn.push('the saved battles are not read (Review Battle has none)');
  warn.push('not read: the reports, the computers\' plans, the galaxy\'s size and shape as chosen');
  return { G: HO.load(HO.save(G)), warn };
}
return { is, chunks, convert };
});
