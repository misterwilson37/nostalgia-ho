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
let roman = null; // (a Mac's records, js/ho-mac-save.js: their letters are the Mac's)
const text = (b, o, n) => { let e = b.indexOf(0, o); if (e < 0 || e > o + n) e = o + n; return roman ? roman.decode(b.slice(o, e)) : b.str(o, e); };

// Which program saved it (23 Dec 2026): the Amiga's text line ends LF, a PC's CR LF; DOS writes each record as long as it is, Windows as long as the memory
// block it is in (GLOBALSIZE, 32 bytes at a time: a file saved by each, looked at): a view of 50 bytes a star, a player's 0xec0 and 48 a budget row, 26 a fleet.
// (A file whose records all happen to be whole blocks is called DOS's.)
function from(b) {
  if (!is(b)) return null; if (b[0x1c] === 0x0a) return 'amiga';
  const c = chunks(b), n = c.GLX1 ? c.GLX1.readInt16LE(2) : 0;
  return Object.keys(c).some(k => { const z = c[k].length; return k.startsWith('VUE') ? z > 50 * n : k.startsWith('PLR') ? z > 0xec0 && (z - 0xec0) % 48 : k.startsWith('FLT') && z % 26; }) ? 'win31' : 'dos';
}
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
        // (the last whole word of a length that is a multiple of four is left plain, any other's is ciphered; Windows' blocks are all multiples of 32, so the same rule. It had been told by its look, which failed
        // when a view's last word held a fleet at the last star: DOS 2.0's own turns, 24 Dec 2026. A galaxy isn't rounded up by Windows, so its last letters tell)
        if (end >= 4 && tag !== 'GLX') { if (d.length % 4) flip(end - 4); }
        else if (end >= 4 && tag === 'GLX' && d.subarray(end - 4, end).some(x => x > 0 && x < 32 || x > 126)) { flip(end - 4); Object.defineProperty(out, 'glxWin', { value: true }); } // (glxWin: Windows began the galaxy)
        // (the one to three bytes past the last whole word: DOS leaves them plain; Windows ciphers them with the rest of its block in a galaxy it began, whose last byte, the end of a name or nothing, is then not 0: a game
        // begun in the running program, 1 Jan 2027. So "Scorpio" had been read "ScorpiU^½")
        if (/^G[ML]/.test(tag) && end < d.length && d[d.length - 1]) { for (let i = end; i < d.length; i++) d[i] ^= key >>> 8 * (i - end) & 255; if (tag === 'GLX') Object.defineProperty(out, 'glxWin', { value: true }); }
      }
      out[tag + id] = d;
    }
    o += size;
  }
  return out;
}

// The reports a player was sent (the 50 at most of their record: count +0x4d2, 49 bytes each from +0x4d4: a code, a star or player, a 32-bit number, 41 spare
// bytes) in the remake's own words, as GetReportString (FUN_10c0_0784) fills in the program's strings (code - 328). ref: { star, player, battle } turn
// the program's numbers into the remake's; a report of no code the program words is left out and warned of.
const TECHWORD = ['Range', 'Speed', 'Weapons', 'Shield', 'Miniaturization'], TECHICON = { range: 'm9005', speed: 'm9006', weapons: 'm9007', shields: 'm9008', mini: 'm9003' };
// 1.2F's exploring report holds the temperature in tenths of a °C, C = (T - 324) x 5 / 9 cut off (ExploreStar @a3b4c), the others' in °F: the T that gives C, the star's as it is now if it does
const fromC = (C, now) => Math.trunc((now - 324) * 5 / 9) === C ? now : 324 + Math.sign(C) * Math.ceil(Math.abs(C) * 9 / 5);
// (1.2F's file has the ships in French; the remake's own report says them as it does and the page turns it to its language)
function ships(G, pid, t) {
  const rs = HO.rules(G), n = parseInt(t, 10); if (!rs.fileText || !(n > 0)) return t;
  const d = G.players[pid].designs.find(d => rs.fileText(d, n) === t); return d ? rs.shipsDesc(G, d, n) : rs.fromFileText(G, t) || t;
}
function reportOf(G, pid, P, o, ref, bad) {
  const w = k => P.readInt16LE(o + k), code = w(0), big = P.readInt32LE(o + 4), rs = HO.rules(G), extra = ships(G, pid, text(P, o + 8, 41)), num = n => rs.fmtNum(n);
  const s = G.stars[w(2)], S = s ? s.name : '', who = k => ref.player(w(k)), N = q => q ? q.name : '';
  const st = (t, opt) => [t, Object.assign({ star: s ? s.id : null }, opt)];
  switch (code) {
    case 1000: case 1001: return rs.welcome[code - 1000];
    case 1002: case 1003: case 1004: case 1005: case 1006: { const k = TECHS[code - 1002]; return [`Your ${TECHWORD[code - 1002]} Technology has reached level ${w(2)}.`, { icon: TECHICON[k], sound: 2000, tech: k }]; }
    case 1007: return st(`You have abandoned ${S}.`, { icon: 'm9036' });
    case 1009: return st(`${N(who(8))} destroyed your colony at ${S}.`, { icon: 'm9036', sound: 2001, battle: ref.battle(w(4)) });
    case 1010: return [`The game has been updated to the year ${w(2)}.`, { icon: 'm9024', sound: 2000, quiet: true }];
    case 1011: return st(`Your colony at ${S} is not receiving sufficient funds to support itself.`, { icon: 'm9020', sound: 3002 });
    case 1013: return st(`Warning: you are terraforming ${S}, a planet that will never become profitable.`, { icon: 'm9013' });
    case 1014: return st(`You have completely terraformed ${S}.`, { icon: 'm9017' });
    case 1016: return st(`Your fleet of ${extra} at ${S} has been scrapped for ${num(big)} metal.`, { icon: 'm9014', quiet: true });
    case 1017: return [rs.scrapTypeReport(extra, w(2), num(big)), { icon: 'm9014', quiet: true }];
    case 1018: return st(`You have ships queued at ${S} but have no money allocated for shipbuilding.`, { icon: 'm9020', quiet: true });
    case 1019: return st(`Built ${extra} at ${S}.`, { icon: 'm9003', quiet: true });
    case 1021: return st(`You are spending money on shipbuilding at ${S} but have no ships queued.`, { icon: 'm9020', quiet: true });
    case 1022: return st(`You are spending money on shipbuilding at ${S} but have no metal available.`, { icon: 'm9020', quiet: true });
    case 1023: return st(`Your ${extra} can no longer reach ${S}.`, { icon: 'm9038' });
    case 1024: return st(`Your fleet of ${extra} has arrived at ${S}.`, { icon: 'm9038', quiet: true });
    case 1025: { const at = G.stars[w(6)], on = G.stars[w(4)]; if (!at || !on) break; return [HO.report(25, extra, at.name, on.name), { icon: 'm9038', star: at.id, quiet: true }]; }
    case 1026: return st(`${S} has run out of metal.`, { icon: 'm9001' });
    case 1027: return st(`${S} has run out of metal. You should probably abandon it.`, { icon: 'm9001' });
    case 1028: return st(`${S} has just become a profitable colony.`, { icon: 'm9000', sound: 2000 });
    case 1029: return st(`It’s a baby boom! The population at ${S} has started growing quickly.`, { icon: 'm9023' });
    case 1030: return st(`${S}’s population growth rate has slowed.`, { icon: 'm9030', quiet: true });
    case 1031: { // gravity x 100 and temperature x 10 as the player sees them, the metal (its picture is the star's as it is now: FUN_10c0_0b3b, record of stars +0xe)
      if (!s) break; const q = rs.exploreQuality(G, G.players[pid], s), T = rs.id === '12' ? fromC(w(10), Math.round(s.t * 10) + 720 - Math.round(G.players[pid].homeT * 10)) : w(10), a = Math.abs(T);
      return st(`You have explored ${S}. Gravity: ${Math.trunc(w(8) / 100)}.${String(w(8) % 100).padStart(2, '0')}G. Temp: ${T < 0 ? '-' : ''}${Math.trunc(a / 10)}.${a % 10}°F. Metal: ${num(w(12))}.`,
        { icon: q === 'good' ? 'm9027' : q === 'mediocre' ? 'm9028' : 'm9029', sound: q === 'good' ? 6000 : q === 'mediocre' ? 6002 : 6001, explore: q, temp: HO.seenT(G.players[pid], s) }); }
    case 1032: return st(`You have colonized ${S}.`, { icon: 'm9031', sound: 7018 });
    case 1033: case 1034: return st(`You ${code === 1033 ? 'won' : 'lost'} a battle at ${S}. You lost ${w(8)} of your ships. ${N(who(4))} lost ${w(10)}.`, { icon: code === 1033 ? 'p3000' : 'm9025', battle: ref.battle(w(12)) });
    case 1035: return st(`${S} successfully defended itself against an enemy attack from ${N(who(8))}.`, { battle: ref.battle(w(4)) });
    case 1051: return st(`You have recovered ${num(big)} metal from the battle at ${S}.`, { icon: 'm9046', quiet: true });
    case 1052: return st(`${num(big)} metal has fallen onto ${S} from your recent battle.`, { icon: 'm9046', quiet: true });
    case 1053: return st(`Oh no! ${num(big)} people were killed when a heavy meteor shower hit ${S}.`, { icon: 'm9021' });
    case 1054: return [`${N(who(2))} has just been eliminated from the game.`, { icon: 'm9036', sound: 7020 }];
    case 1055: return ['You have just been eliminated from the game.', { icon: 'p3040', sound: 7020, big: 'p3040' }];
    case 1056: return [`${N(who(2))} has just won the game.`, { icon: 'p3040', sound: 7020, big: 'p3040' }];
    case 1057: return ['Congratulations! You have just won the game.', { icon: 'p3030', sound: 7021, big: 'p3030' }];
    case 1059: if (rs.id === '12' && s) return st('', { icon: 'white0_0', sound: 2001 }); break; // (a colony wiped out by meteors: 1.2 has no template of that number, a blank line; js/rules-12.js pass2_12)
    case 1058: return ['You are not spending any money on technology research.', { icon: 'm9011', quiet: true }];
  }
  if (code >= 1036 && code <= 1050) { // messages: he, she, and the sender's own copy; the sender (or whom it was sent to) at +4, the star or player spoken of at +2
    const n = (code - 1036) % 5, q = who(4), of = n === 2 || n === 3 ? who(2) : s; if (!q || !of) { bad.add(code); return null; }
    const C = rs.cannedChat, m = { a: of.id, code: 0x40c + n, from: q.id, to: pid };
    if (code < 1046) return [C.said(G, m).replace(/ (she|he) (?=[^ ]+ )/, code < 1041 ? ' he ' : ' she '), { icon: q.human ? 'm9024' : 'bad' + q.face + '_' + (q.female ? 1 : 0), chat: true }];
    return [C.told(G, Object.assign(m, { from: pid, to: q.id })), { quiet: true }];
  }
  bad.add(code); return null;
}
// the game's battle records (BTL, numbered; FUN_1018_0032 writes one a duel, and Review Battle, FUN_1018_2499, fights it again from the seed in it): the
// attacker and the holder, their ships by type (40 counts each at +8 and +0x58), the colony's people and Weapons (+0xa8, +0xac), the seed (+0xae), the star, the
// year, how it ended, and the types themselves (56 bytes each from +0x168, the attacker's first, as many as +0x114 of the +0x116). The duel is fought here with the program's
// generator (rules-dos refightDuel), and must end as the record says it did.
function battlesOf(G, c, to, warn, mac) {
  const by = {}, nth = {};
  for (const id of Object.keys(c).filter(k => k.startsWith('BTL')).map(k => +k.slice(3)).sort((a, b) => a - b)) {
    const b = c['BTL' + id], w = o => b.readInt16LE(o), l = o => b.readInt32LE(o), nA = w(0x114), n = w(0x116), sides = [to(w(0)), to(w(2))], star = w(0xb2), year = l(0xb4);
    if (!G.players[sides[0]] || !G.players[sides[1]] || !G.stars[star] || n < 0 || n > 40 || b.length < 0x168 + 56 * n) { warn.push(`battle ${id}: its record is not one the program writes`); continue; }
    const ships = [[], []], left = [];
    for (let i = 0; i < n; i++) {
      const k = i < nA ? 0 : 1, o = 0x168 + 56 * i, L = G.players[sides[k]].designs, f = { type: TYPES[w(o)], R: w(o + 2), V: w(o + 4), W: w(o + 6), S: w(o + 8), M: w(o + 10), name: text(b, o + 40, 16) };
      // (a type scrapped since is no longer in its owner's list: kept with the scrapped ones, as the remake keeps its own)
      let d = L.find(x => Object.keys(f).every(q => x[q] === f[q]));
      if (!d) L.push(d = Object.assign({ id: G.nextId++, built: w(o + 28), free: false, scrapped: true }, f));
      ships[k].push([d.id, w((k ? 0x58 : 8) + 2 * i)]); left.push(w(0xbe + 2 * i));
    }
    const duel = nth[star + ' ' + year] = (nth[star + ' ' + year] ?? -1) + 1;
    const re = { seed: mac ? b.readUInt32LE(0xae) : b.readUInt16LE(0xae), mac, A: sides[0], D: sides[1], ships, php: l(0xa8), pW: w(0xac) }, r = HO.RULESETS.dos.refightDuel(G, { id: G.nextId++, star, year, duel, re }, 5);
    if (!r) { warn.push(`battle ${id} could not be fought again`); continue; }
    delete r.refought; r.n20 = +id; by[id] = r; G.battles.push(r);
    const win = w(0xbc), alive = [0, 1].map(k => left.slice(k ? nA : 0, k ? n : nA).reduce((a, x) => a + x, 0));
    if (r.allRounds !== w(0x112) || sides.some((q, k) => (r.survivors[q] || 0) !== alive[k]) || (win >= 0 && Math.round(r.pop1 * 1000) !== l(0x10e) && r.planetOwner >= 0)) warn.push(`battle ${id} (${G.stars[star].name}, ${year}): fought again it ends otherwise than the file says`);
    delete r.allRounds; r.re = Object.assign(re, { rounds: w(0x112), debris: l(0xb8), left: [left.slice(0, nA), left.slice(nA)] }); // (js/ho2-write.js)
  }
  G.battles.sort((a, b) => a.year - b.year); // (each star's last is its newest: a year never comes back)
  return by;
}

// opts.as: whose seat to take (else the first player who is a person); opts.name: a name for a person the file leaves without one
// buf: the file's bytes, or a Mac's records in the PC's shape ({ records, name, rules }: js/ho-mac-save.js, whose file is named for its galaxy)
function convert(buf, opts = {}) {
  if (buf && buf.sh3) return API.sh3(buf, opts); // (Mac 3.0.1's: js/ho3-save.js)
  if (buf && buf.sh4) return API.sh4(buf, opts); // (Mac 4.0.5's: js/ho4-save.js)
  roman = null; const M = buf && buf.records ? buf : null; if (M) roman = new TextDecoder('macintosh');
  try { return make(M, M ? M.records : chunks(buf), opts); } finally { roman = null; }
}
function make(M, c, opts) {
  const warn = [], S = c.GMS1, X = c.GLX1; if (!S || !X) throw new Error('no game in this file'); // (S the game's header, X the galaxy)
  const nP = S.readInt16LE(0), nC = S.readInt16LE(6), year = S.readInt32LE(8), nS = X.readInt16LE(2), turn = (year - 2000) / 10;
  // +0x282 a player's status: under 4 in the game, 5 or a year when out (FUN_1040_3bd4); +0x232 the last year each has played
  // (5: lost everything this turn, out at the next unless a colony comes: rules-dos checkElimination)
  const dying = i => S.readInt16LE(0x282 + 2 * i) === 5, inGame = i => S.readInt16LE(0x282 + 2 * i) < 4, onAuto = i => S.readInt16LE(0x282 + 2 * i) === 3 /* (Auto Play, ChangeAutoPlay, Mac 2.0.1 @1014f2: EndTurn has a computer take the turn) */, played = i => !onAuto(i) && S.readInt32LE(0x232 + 4 * i) >= year, seats = [...Array(nP).keys()].filter(i => i >= nC);
  let me = opts.as; if (me == null) me = [seats.find(i => inGame(i) && !played(i)), seats.find(inGame), seats[0]].find(i => i != null);
  if (opts.as == null && !seats.length) throw Object.assign(new Error('nobody has joined this game yet'), { empty: true }); // (the program saves a new galaxy before its Player Entry window)
  const persons = [];
  // the program numbers its computers first; the remake's people come first. to[]: the program's number -> the remake's
  const order = [me, ...[...Array(nP).keys()].filter(i => i !== me && i >= nC), ...[...Array(nP).keys()].filter(i => i !== me && i < nC)], to = i => i < 0 ? -1 : order.indexOf(i);
  const pname = i => text(S, 0x16 + 16 * i, 16), human = i => i >= nC || i === me; // (0x16: names; +6: how many are computers: EndTurn, FUN_1040_0038)
  for (const i of order) if (human(i)) persons.push({ name: pname(i) || opts.name || 'Player', female: S.readInt16LE(0x20a + 2 * i) === 500 });
  if (nP - persons.length < 1 && persons.length < 2) throw new Error('a game of one player');
  const G = HO.newGame({ seed: 1, rules: M ? M.rules : 'dos', size: nS < 26 ? 'small' : nS < 40 ? 'medium' : nS < 58 ? 'large' : 'xl', shape: 'random', fromFile: true, computers: nP - persons.length, humans: persons, iq: 'average' });
  delete G.opts.fromFile; // (only for newGame: rules-12 fixOptions)
  G.opts.galaxy = M ? M.name : c.GNM1 ? text(c.GNM1, 0, c.GNM1.length) : ''; G.year = year; G.turn = turn; G.fleets = []; G.battles = []; G.nextId = 1; G.W = G.H = X.readInt16LE(4) / 2;
  // the stars (33 bytes each from 0x3a): temperature, gravity, owner, metal, place, ..., name at +24
  G.stars = [...Array(nS).keys()].map(id => {
    const o = 0x3a + 33 * id, x = X.readInt16LE(o + 10), y = X.readInt16LE(o + 12);
    return { id, name: text(X, o + 24, 9), x: x / 2, y: y / 2, g: X.readInt16LE(o + 2) / 100, t: X.readInt16LE(o) / 10, metal: X.readInt32LE(o + 6), owner: to(X.readInt16LE(o + 4)), pop: 0, terra: 0.5, nova: 0, debris: 0, everProfit: false, x10: x * 10, y10: y * 10 };
  });
  G.homes20 = [...Array(20).keys()].map(i => X.readInt16LE(0xe + 2 * i)); // (each slot's home star: rules-dos limbo20)
  // Compare Players' nine figures, kept as the turn left them (header +0x34a, 20 players to a row; the third counts the budget's rows, Savings and Technology with the colonies)
  if (year !== 2000 && HO.RULESETS[G.rules].compare) { G.cmp = {}; for (let i = 0; i < nP; i++) G.cmp[to(i)] = [...Array(9).keys()].map(k => { const v = S.readInt32LE(0x34a + 4 * (20 * k + i)); return k === 2 && v >= 2 ? v - 2 : v; }); }
  const did = (i, k) => 100 * (i + 1) + k;
  const iqOf = { 1: 'dumb', 2: 'average', 3: 'smart' }[X.readInt16LE(0xc)] || 'average'; G.opts.iq = iqOf;
  for (let i = 0; i < nP; i++) {
    const P = c['PLR' + (1000 + i)], F = c['FLT' + (1000 + i)], V = c['VUE' + (1000 + i)], p = G.players[to(i)]; if (!P) { warn.push(`player ${i} has no record`); continue; }
    const w = o => P.readInt16LE(o), l = o => P.readInt32LE(o);
    // ComputeIncomeAndPopulation (1040:27ee): +0 money, +4 its change, +8 income, +0xc its change, +0x10 metal, +0x14 what was mined or recovered this turn, +0x18 its change (DrawIncomeRect, 1.2F @c3f70), +0x1c interest
    Object.assign(p, { name: persons[to(i)] ? persons[to(i)].name : pname(i), female: S.readInt16LE(0x20a + 2 * i) === 500, face: S.readInt16LE(0x2d2 + 2 * i), savings: l(0), metal: l(0x10), oInc: l(8), lastGross: l(8), lastInterest: l(0x1c), oInterest: l(0x1c), oRefund: 0, oKept: 0,
      homeT: w(0x28) / 10, homeG: w(0x2a) / 100, chg: { money: l(4), income: l(0xc), metal: l(0x18) }, gain20: l(0x14), inbox: [], reportLog: [], hist: [], profitNoted: {}, lastTechMsg: {}, alive: inGame(i) || dying(i), dying: dying(i), auto: human(i) && onAuto(i) });
    if (human(i) && S.readInt32LE(0x232 + 4 * i) > year) p.doneTo = S.readInt32LE(0x232 + 4 * i); // (done until that year: EndTurn @a0004 keeps the later of the mark and the year. No program sets one; the test games of two people have 9990 there)
    if (human(i) && S.readInt16LE(0x282 + 2 * i) === 2) p.autoMark = true; // ("Just mark me done every turn.")
    if (!p.alive || dying(i)) { const y = S.readInt16LE(0x282 + 2 * i); p.outYear = y >= 2000 ? y : year; }
    TECHS.forEach((t, k) => { p.tprog[t] = w(0x2c + 2 * k); p.tech[t] = Math.trunc(p.tprog[t] / 100); p.talloc[t] = w(0x36 + 2 * k); });
    // the ship types: 56 bytes each from 0x44; Scrap This Type's mark at +0x26
    p.designs = [...Array(w(0x42)).keys()].map(k => {
      const o = 0x44 + 56 * k; return { id: did(i, k), type: TYPES[w(o)], R: w(o + 2), V: w(o + 4), W: w(o + 6), S: w(o + 8), M: w(o + 10), built: w(o + 28), name: text(P, o + 40, 16), free: false, scrapped: false, scrap301: w(o + 38) === 1, cost2: { proto: l(o + 12), money: l(o + 16), metal: l(o + 20) } };
    });
    p.oldNames = []; for (let k = p.designs.length; k < 20; k++) p.oldNames.push(text(P, 0x44 + 56 * k + 40, 16)); while (p.oldNames.length && !p.oldNames[p.oldNames.length - 1]) p.oldNames.pop(); // (the names scrapped types left behind: js/engine.js leaveName)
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
      Object.assign(s, { owner: to(i), oInc: l(o + 8), pop: l(o + 12) / 1000, cls20: w(o + 0x12), yard: l(o + 0x18), yardMetal: l(o + 0x1c), oSink: l(o + 0x14), oStarve: w(o + 0x10) !== 0, queue, bars: [T, M, B], ship: Math.max(0, B) / 1000, everProfit: l(o + 8) >= 0, terra: t + x ? t / (t + x) : T === -1 && M !== -1 ? 0 : M === -1 && T !== -1 ? 1 : 0.5 });
      if (queue.length) s.yardDid = queue[0].did; s._bsig = s.terra + '|' + s.ship;
      if (s.cls20 === 0 && (p.homeStar0 == null || s.pop > G.stars[p.homeStar0].pop)) p.homeStar0 = st;
    }
    for (const s of G.stars) if (s.owner === to(i) && !p.colOrder.includes(s.id)) s.ghost20 = to(i); // (the galaxy says theirs, and no row does: Windows' misreading of a DOS file, js/ho2-write.js asWindows)
    if (p.homeStar0 != null) p.homeStar = p.homeStar0; delete p.homeStar0; // (the file has no home star that was found: the largest paying colony)
    // the stars on the way: the file holds the next one and the last; the program works the rest out again at each stop (CheckFleetDestination, 1.2F @a23d2)
    const ROUTE = HO.RULESETS.dos.findRoute, route = (next, fin, d) => next === fin || next < 0 ? [fin] : [next].concat(ROUTE(G, { owner: to(i), star: next, to: null, fuel: d.R, ships: { [d.id]: 1 } }, fin) || [fin]);
    // the fleets: 26 bytes each, how many at +0x24: type, ships, fuel used, loaded with colonists (1: 10 a ship, FUN_1040_3645), marked to be scrapped (FUN_1040_0fca), at star, next stop, this leg's light-years, turns left on it, destination, ...
    // (the newest first, NewFleet, 1.2F @110004: the remake's list has it last)
    for (let k = w(0x24) - 1; F && k >= 0; k--) {
      const r = [...Array(13).keys()].map(q => F.readInt16LE(26 * k + 2 * q)), d = p.designs[r[0]]; if (!d) { warn.push(`player ${i}: a fleet of type ${r[0]}`); continue; }
      const f = { id: 5000 + 200 * i + w(0x24) - 1 - k, owner: to(i), star: r[5] < 0 ? null : r[5], from: null, to: null, dist: 0, prog: 0, ships: { [d.id]: r[1] }, fuel: d.R - r[2] /* (a leg's own is taken as it arrives: MoveShips) */, sat: d.type === 'satellite', scrap301: r[4] === 1, ...(r[12] && d.type === 'satellite' ? { lost20: r[12] } : {}), newThisTurn: false, name: d.name, delayed: false, dest: null, path: null };
      if (r[5] >= 0 && r[9] >= 0) { f.path = route(r[6], r[9], d); f.dest = f.path.shift(); if (f.path.length) f.routeTo = r[9]; else f.path = null; } // (ordered, not yet left)
      if (r[5] < 0) {
        const near = G.stars.filter(s => s.id !== r[6] && HO.RULESETS.dos.distance(G, s, G.stars[r[6]]) === r[7]).sort((x, y) => (y.owner === to(i)) - (x.owner === to(i)));
        Object.assign(f, { to: r[6], dist: r[7], legFuel: r[7], prog: Math.max(0, r[7] - r[8] * d.V), from: near.length ? near[0].id : r[6] });
        warn.push(`${p.name}: ${r[1]} ${d.name} on the way to ${G.stars[r[6]].name}, ${r[8]} turn(s) left: the file does not say from where (${near.map(s => s.name).join(' or ') || 'no star fits'})`);
        if (r[9] !== r[6]) { f.path = route(r[6], r[9], d).slice(1); f.routeTo = r[9]; }
      }
      if (d.type === 'colony') f.colonists = r[3] ? 10 * r[1] : 0;
      G.fleets.push(f);
    }
    // the messages waiting for End Turn (Send Message): how many at +0xe6e, then from, to, about, code
    const box = []; for (let k = 0, n = w(0xe6e); k < Math.min(10, n); k++) { const o = 0xe70 + 8 * k; if (w(o + 6) >= 0x40c && w(o + 6) <= 0x410) box.push({ from: to(w(o)), to: to(w(o + 2)), a: w(o + 6) === 0x40e || w(o + 6) === 0x40f ? to(w(o + 4)) : w(o + 4), code: w(o + 6) }); }
    if (box.length) { p.outbox = box; p.chatThisTurn = box.length; }
    // what the player knows of each star: 50 bytes each (ExploreStar, 1040:34e9): the year seen, gravity, temperature, metal, class, icon; the last battle; the owner at +0x26
    p.know = {};
    for (let q = 0; V && q < nS; q++) {
      const o = 50 * q, L = a => V.readInt32LE(o + a), y = L(0), seen = y >= 2000, owner = to(V.readInt16LE(o + 0x26));
      p.know[q] = { explored: seen, owner, pop: owner === to(i) ? G.stars[q].pop : 0, metal: seen ? L(8) : 0, g: seen ? V.readInt16LE(o + 4) / 100 : 0, t: seen ? V.readInt16LE(o + 6) / 10 : 0, seen: seen ? (y - 2000) / 10 : -1, battle: false, enemyShips: 0, nova: 0, x12: { by: L(16), e16: L(0x16), e1a: L(0x1a), e1e: L(0x1e), e22: L(0x22), pop: L(0x2a) } };
    }
    if (human(i)) p.pw = text(S, 0x156 + 9 * i, 9); // (the password: rs.login)
    // the start level (0 Novice to 4 Expert); a computer's is 4 - 2 * (IQ - 1) (FUN_1050_1ec9)
    const lv = S.readInt16LE(0x2fa + 2 * i); p.start = p.skill = ['novice', 'beginner', 'normal', 'advanced', 'expert'][lv] || 'normal';
    if (!human(i)) { p.iq = iqOf; p.ai = null; } // (the galaxy record's +0xc, which FUN_1050_1ec9 draws the players' levels and characters from: 1 Dumb, 2 Average, 3 Smart; MILKYWAY.HO!'s computer has the level 0 and a Dumb one's character, and opened as a Smart one until 23 Dec 2026)
    // a computer's character, drawn when the game was made and kept in its record from +0x4a4 (js/ai-12.js makeAI names each field; every one of the 22 records looked at has them all
    // in makeAI's ranges, and the metal for defence falling a turn at a time as there): until 23 Dec 2026 a new one was drawn on opening
    // (known by the income wanted from a colony, 33000 to 37000, which never changes; not by the research shares' sum: it is 1000 when drawn, but a computer that moves
    // them halves whole numbers, so 998 and less later, and until 23 Dec 2026 such a computer got a new character on opening)
    if (w(0x4a4) >= 1 && w(0x4c2) === 1 && l(0x4aa) >= 33000 && l(0x4aa) <= 37000)
      p.ai = { v12: true, iq: human(i) ? 0 : { smart: 3, average: 2, dumb: 1 }[p.iq] || 2, rebuild: w(0x4a4), upfront: w(0x4a6), addl: w(0x4a8), reqInc: l(0x4aa), colDef: w(0x4ae), metalDef: w(0x4b0),
        tw: { range: w(0x4b2), speed: w(0x4b4), weapons: w(0x4b6), shields: w(0x4b8), mini: w(0x4ba), radical: 0 }, attDom: w(0x4bc), defDom: w(0x4be), aggr: w(0x4c0), style: 1, metalF: w(0x4c4), saving: w(0x4c6), satShield: w(0x4c8) };
  }
  if (year === 2000 && nC > 0) G.unnamed20 = true; // (the computers get their names, and everyone his face, at the first End Turn: js/engine.js solidify20)
  G.nextId = 9000; G.order20 = order; // (the program's number of each player: js/ho2-write.js)
  // a game won (+0xe the winner, -1 none, +0x10 the year: CheckForWinner, 1.2F @a4948): this turn, over, as the remake's own; earlier, the programs' player has
  // played on, so it goes on here, and the win isn't told again (js/rules-dos.js)
  const won = S.readInt16LE(0xe) >= 0 && S.readInt16LE(0xe) < nP ? S.readInt16LE(0xe) : -1, wonNow = won >= 0 && S.readInt32LE(0x10) === year;
  if (wonNow) Object.assign(G, { over: true, winner: to(won), winYear: year }); else if (won >= 0) { G.wonFile = to(won); G.winYear = S.readInt32LE(0x10); }
  // several people at one computer: those who have ended this year's turn
  const done = seats.filter(i => inGame(i) && played(i)).map(to); if (done.length && !done.includes(0)) G.done = done;
  const by = battlesOf(G, c, to, warn, !!M), bad = new Set(), ref = { player: q => G.players[to(q)], battle: q => by[q] && by[q].id };
  for (let i = 0; i < nP; i++) { // (the computers' lists too: rs.computerReports)
    const P = c['PLR' + (1000 + i)], p = G.players[to(i)]; if (!P || !p) continue;
    const n = Math.max(0, Math.min(50, P.readInt16LE(0x4d2))), at = k => 0x4d4 + 49 * k, w = (k, o) => P.readInt16LE(at(k) + o);
    // opening a game goes to this year's reports, from its "updated to the year" on (FUN_10c0_0eca, FUN_10c0_14bd); the rest are the Reports window's
    let now = n; for (let k = 0; k < n; k++) if (w(k, 0) === 1010 && w(k, 2) === year) { now = k; break; }
    for (let k = 0; k < n; k++) {
      const m = reportOf(G, p.id, P, at(k), ref, bad); if (!m) continue;
      const box = p.inbox; HO.msg(G, p.id, m[0], Object.assign({}, m[1], { r20: k })); if (k < now) p.reportLog.push(box.pop());
    }
    // who is out and who has won are told when the player opens the turn (CheckEndGame, 1.2F @100702; DOS the same), the record's +0x40 being 1 once they have been
    if (p.human && P.readInt16LE(0x40) !== 1 && year !== 2000) {
      const tell = (code, k) => { const R = new Bytes(49); R.dv.setInt16(0, code, true); R.dv.setInt16(2, k, true); const m = reportOf(G, p.id, R, 0, ref, bad); if (m) HO.msg(G, p.id, m[0], Object.assign({}, m[1], { r20: -1 })); }; // (r20: which of the file's reports it is, -1 not in it yet)
      for (let k = 0; k < nP; k++) if (dying(k)) tell(k === i ? 1055 : 1054, k);
      if (wonNow) tell(won === i ? 1057 : 1056, won);
    }
    // the spare bytes of the places the next reports go to (rules-dos log20: what a meteor's 1009 will name)
    const L = p.log20 = { n: n - 2, w: Array(10).fill(0), t: G.turn - 1 /* (this year's are counted, and the next turn counts its own from the first) */, i: p.inbox.length, defer: [], pend: [] };
    if (n >= 50 || (n && w(0, 0) !== 1000)) { L.n = n >= 50 ? 48 : n + 8; for (let k = 40; k < 50; k++) L.w[(k - 31) % 10] = w(k, 8) & 0xffff; }
    else { L.pre = {}; for (let k = Math.max(1, L.n + 1); k <= 48; k++) L.pre[k] = w(k + 1, 8) & 0xffff; for (let k = Math.max(1, L.n - 9); k <= L.n; k++) L.w[k % 10] = w(k + 1, 8) & 0xffff; }
  }
  if (bad.size) warn.push('reports the program has no words for: ' + [...bad].join(', '));
  warn.push('not in the file: the galaxy\'s size and shape as chosen.');
  return { G: HO.load(HO.save(G)), warn };
}
const API = { is, from, chunks, convert, Bytes, TECHS, TYPES, reportOf }; // (reportOf: the Amiga's game file words its reports with it too, js/gamefile20.js)
return API;
});
