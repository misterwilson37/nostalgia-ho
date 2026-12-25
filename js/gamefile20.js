// Spaceward Ho! web remake — the 2.0 game file (".HO!"), read and written.
//
// The game file of the Amiga 2.0 / 2.1 (big-endian) and of DOS and Windows 2.0
// (little-endian). docs/game-file-20.md describes it; every field below is
// from the originals' code (the Amiga 2.1 English, 1.05: its byte-swap
// routines FUN_0010aeca to FUN_0010b5c8 give every field's size; the writer
// FUN_0011dd30, the cipher FUN_0010a990; the meanings from Mac 2.0.1's named
// routines, the same records big-endian: CreateGalaxy, GiveStarsValues,
// CreatePlayer, SetCompAttrs, NewFleet, MoveShips, GiveFleetPath,
// ColonizeStar, ExploreStar, MakeResultMessages).
//
// The file: a 0x20-byte text line ("Spaceward Ho! v2.0 Game File", then LF on
// the Amiga or CR LF on a PC, 0, 0x1a), "HO!GAME\0", 4 zero bytes and the
// count of records; then the records, each a 28-byte head (a 4-byte tag, a
// word, an 18-byte name, the record's whole length) and its body. A record the
// program rewrote larger is written again at the end and the old one's tag is
// zeroed: the live record of a kind is the last one with its tag. Records:
//   GNM "GlxName"      the galaxy's name, plain
//   GMS "Game Status"  the game header (0x61a bytes)
//   GLX "Galaxy"       a 0x3a-byte head and the stars (0x22 bytes each; 0x21 on a PC)
//   PLR "Player"       one a player (word = 1000 + the player's number)
//   FLT "Fleet"        the player's fleets, 0x1a bytes each
//   VUE "View"         what the player knows of each star, 0x32 bytes each
//   BTL "Battle"       a battle to review, plain
// Every body but GNM's and BTL's is XORed, a 32-bit word at a time in the
// file's own byte order, with 0x29bd5e3a - 0x3d2 x the player's number (0
// for GMS and GLX), all words but the last whole one (FUN_0010a990).
(function (root) {
'use strict';

const KEY = 0x29bd5e3a, KEY_STEP = 0x3d2;
const TEXT = 'Spaceward Ho! v2.0 Game File';
// the picture numbers of the Amiga (slot +0x12, view +0xc) against the PC's (the 1.05 tables at data+0xf88, +0xfa8)
const PC_TO_AMIGA = [10, 13, 15, 9, 12, 14, 1, 11, 6, 6, 6, 6, 6, 6, 6, 6];
const AMIGA_TO_PC = [6, 6, 6, 6, 6, 6, 6, 6, 6, 3, 0, 7, 4, 1, 5, 2];
// report codes the 1.05 converter leaves unswapped from +8 (their spare bytes are text)
const TEXT_REPORTS = [0x10, 0x11, 0x13, 0x17, 0x18, 0x19];
const CLASSES = ['scout', 'fighter', 'colony', 'satellite']; // design +0 (CreatePlayer's four designs, NewFleet's colony test)
const STARTS = ['novice', 'beginner', 'normal', 'advanced', 'expert']; // header +0x2fa (CreatePlayer's money and metal by level)

// ---------- bytes ----------
function reader(bytes, le) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    w: (o) => dv.getInt16(o, le), uw: (o) => dv.getUint16(o, le), l: (o) => dv.getInt32(o, le),
    str: (o, n) => { let s = ''; for (let i = 0; i < n && bytes[o + i]; i++) s += String.fromCharCode(bytes[o + i]); return s; },
  };
}
function writer(bytes, le) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    w: (o, v) => dv.setInt16(o, v | 0, le), l: (o, v) => dv.setInt32(o, v | 0, le),
    str: (o, n, s) => { for (let i = 0; i < n; i++) bytes[o + i] = 0; for (let i = 0; i < Math.min(n - 1, s.length); i++) bytes[o + i] = s.charCodeAt(i) & 0xff; },
  };
}
function cipher(body, player, le) {
  const out = Uint8Array.prototype.slice.call(body), key = (KEY - KEY_STEP * player) >>> 0, n = (out.length >> 2) - 1;
  const dv = new DataView(out.buffer, out.byteOffset, out.byteLength);
  for (let i = 0; i < n; i++) dv.setUint32(i * 4, (dv.getUint32(i * 4, le) ^ key) >>> 0, le);
  return out;
}

// ---------- the container ----------
// -> { le, records: [{ tag, ver, name, body }] }, the live records only, bodies deciphered
function parse(buf) {
  const bytes = new Uint8Array(buf); // a copy: a Node Buffer's slice() is a view, and the cipher must not change the caller's bytes
  const head = String.fromCharCode(...bytes.slice(0, TEXT.length));
  if (head !== TEXT) throw new Error('not a Spaceward Ho! 2.0 game file');
  const le = bytes[0x1c] === 0x0d; // CR LF: a PC's
  const r = reader(bytes, le), all = [];
  let o = 0x30;
  while (o + 28 <= bytes.length) {
    const tag = r.str(o, 4), ver = r.uw(o + 4), name = r.str(o + 6, 18), len = r.l(o + 24);
    if (len < 28 || o + len > bytes.length) break;
    let body = bytes.slice(o + 28, o + len);
    if (tag && tag !== 'GNM' && tag !== 'BTL') body = cipher(body, ver >= 1000 ? ver - 1000 : 0, le);
    if (tag) all.push({ tag, ver, name, body });
    o += len;
  }
  // the live record of each kind and number is the last one written
  const live = new Map();
  for (const rec of all) live.set(rec.tag + ':' + rec.ver, rec);
  return { le, records: [...live.values()] };
}
function build(le, records) {
  const parts = [], head = new Uint8Array(0x30);
  for (let i = 0; i < TEXT.length; i++) head[i] = TEXT.charCodeAt(i);
  if (le) { head[0x1c] = 0x0d; head[0x1d] = 0x0a; head[0x1e] = 0; head[0x1f] = 0x1a; }
  else { head[0x1c] = 0x0a; head[0x1d] = 0; head[0x1e] = 0; head[0x1f] = 0x1a; }
  const hw = writer(head, le);
  'HO!GAME'.split('').forEach((c, i) => { head[0x20 + i] = c.charCodeAt(0); });
  hw.l(0x2c, records.length);
  parts.push(head);
  for (const rec of records) {
    const h = new Uint8Array(28), w = writer(h, le);
    w.str(0, 4, rec.tag); w.w(4, rec.ver); w.str(6, 18, rec.name);
    const body = rec.tag === 'GNM' || rec.tag === 'BTL' ? rec.body : cipher(rec.body, rec.ver >= 1000 ? rec.ver - 1000 : 0, le);
    w.l(24, 28 + body.length);
    parts.push(h, body);
  }
  const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0));
  let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

// ---------- the records, in the Amiga's layout (a PC file's are read into it) ----------
function readGMS(b, le) {
  const r = reader(b, le), arr = (o, n, f) => Array.from({ length: n }, (_, i) => f(o + i * (f === r.l ? 4 : 2)));
  return {
    players: r.w(0), humanRoom: r.w(2), humans: r.w(4), computers: r.w(6), year: r.l(8),
    w0c: r.w(0xc), winner: r.w(0xe), winYear: r.l(0x10), w14: r.w(0x14),
    names: Array.from({ length: 20 }, (_, i) => r.str(0x16 + 16 * i, 16)),
    b156: Array.from(b.slice(0x156, 0x20a)),
    iconSet: arr(0x20a, 20, r.w).map(v => le && v === 500 ? 20 : v), // the Amiga's 20 is 500 in a PC file (FUN_0010aeca)
    doneYear: arr(0x232, 20, r.l), status: arr(0x282, 20, r.w), w2aa: arr(0x2aa, 20, r.w),
    face: arr(0x2d2, 20, r.w), start: arr(0x2fa, 20, r.w), poll: arr(0x322, 20, r.w),
    // +0x34a, the Compare Players table: nine figures, each twenty longs, one a player (figure-major: 20 x k + the player; a two-player
    // game's figures at 0, 1, 20, 21 ... 160, 161, its metal at 20 + the player). cmpFlat: all 180 longs as read (DOS leaves junk in the rest)
    cmpFlat: Array.from({ length: 180 }, (_, j) => r.l(0x34a + 4 * j)),
    cmp: Array.from({ length: 20 }, (_, i) => Array.from({ length: 9 }, (_, k) => r.l(0x34a + 4 * (20 * k + i)))),
  };
}
function readGLX(b, le) {
  // (an Amiga 2.1 file saved as a player joined held an empty live GLX, its size taken from the galaxy's +0x36, and the stars only in a
  // zero-tag filler after it, FUN_0010c01c's in-place rewrite; whether the program can open such a file again isn't known: refused)
  if (b.length < 0x3a) throw new Error('the file holds no galaxy');
  const r = reader(b, le), n = r.w(2), size = le ? 0x21 : 0x22;
  const g = { version: r.w(0), stars: [], S: r.w(4), shape: r.w(6), density: r.w(8), size: r.w(0xa), iq: r.w(0xc),
    homes: Array.from({ length: 20 }, (_, i) => r.w(0xe + 2 * i)), bytes: r.l(0x36) };
  for (let i = 0; i < n; i++) {
    const o = 0x3a + i * size;
    g.stars.push({ temp: r.w(o), grav: r.w(o + 2), owner: r.w(o + 4), metal: r.l(o + 6), x: r.w(o + 0xa), y: r.w(o + 0xc),
      tOwner: r.w(o + 0xe), tPow: r.l(o + 0x10), tPow2: r.l(o + 0x14), name: r.str(o + 0x18, size - 0x18) });
  }
  return g;
}
function readDesign(r, o) {
  return { cls: r.w(o), R: r.w(o + 2), V: r.w(o + 4), W: r.w(o + 6), S: r.w(o + 8), M: r.w(o + 0xa),
    c0c: r.l(o + 0xc), c10: r.l(o + 0x10), c14: r.l(o + 0x14), att: r.l(o + 0x18),
    built: r.w(o + 0x1c), w1e: r.w(o + 0x1e), w20: r.w(o + 0x20), l22: r.l(o + 0x22), scrap: r.w(o + 0x26), name: r.str(o + 0x28, 16) };
}
function readPLR(b, le) {
  const r = reader(b, le), rep = le ? 0x31 : 0x32, base = 0x4d4 + 50 * rep; // the reports: 0x31 bytes on a PC (docs/dos-findings.md)
  const p = {
    money: r.l(0), moneyKept: r.l(4), income: r.l(8), incomeKept: r.l(0xc), metal: r.l(0x10), l14: r.l(0x14), metalKept: r.l(0x18), interest: r.l(0x1c),
    nSlots: r.w(0x20), slotRoom: r.w(0x22), nFleets: r.w(0x24), fleetRoom: r.w(0x26), homeT: r.w(0x28), homeG: r.w(0x2a),
    tech: [0, 1, 2, 3, 4].map(i => r.w(0x2c + 2 * i)), talloc: [0, 1, 2, 3, 4].map(i => r.w(0x36 + 2 * i)), w40: r.w(0x40), nDesigns: r.w(0x42),
    designs: Array.from({ length: 20 }, (_, i) => readDesign(r, 0x44 + 0x38 * i)),
    ai: { rebuild: r.w(0x4a4), upfront: r.w(0x4a6), addl: r.w(0x4a8), reqInc: r.l(0x4aa), words: Array.from({ length: 18 }, (_, i) => r.w(0x4ae + 2 * i)) },
    nReports: r.w(0x4d2), reports: [],
    e98: Array.from({ length: 42 }, (_, i) => r.w(base + 2 * i)), eec: Array.from(b.slice(base + 0x54, base + 0x5a)), slots: [],
  };
  for (let i = 0; i < 50; i++) {
    const o = 0x4d4 + i * rep, raw = Array.from(b.slice(o, o + rep));
    const code = r.w(o) - (le ? 1000 : 0); // a PC's codes are the Amiga's + 1000 (FUN_0010afe4)
    p.reports.push({ code, w2: r.w(o + 2), l4: r.l(o + 4), words: Array.from({ length: 8 }, (_, k) => r.w(o + 8 + 2 * k)), raw: raw.concat(le ? [0] : []) });
  }
  const so = base + 0x5a;
  for (let i = 0; i < p.slotRoom; i++) {
    const o = so + 0x30 * i;
    if (o + 0x30 > b.length) break;
    const pic = r.w(o + 0x12);
    p.slots.push({ share: r.w(o), T: r.w(o + 2), X: r.w(o + 4), S: r.w(o + 6), income: r.l(o + 8), pop: r.l(o + 0xc), w10: r.w(o + 0x10),
      pic: le ? PC_TO_AMIGA[pic & 15] : pic, sink: r.l(o + 0x14), paid: r.l(o + 0x18), paidMetal: r.l(o + 0x1c),
      qd: [0, 1, 2].map(k => r.w(o + 0x20 + 2 * k)), qn: [0, 1, 2].map(k => r.w(o + 0x26 + 2 * k)), star: r.w(o + 0x2c), w2e: r.w(o + 0x2e) });
  }
  return p;
}
function readFLT(b, le) {
  const r = reader(b, le), out = [];
  for (let o = 0; o + 0x1a <= b.length; o += 0x1a)
    out.push({ design: r.w(o), count: r.w(o + 2), used: r.w(o + 4), colonists: r.w(o + 6), w8: r.w(o + 8), star: r.w(o + 0xa), next: r.w(o + 0xc),
      leg: r.w(o + 0xe), legTurns: r.w(o + 0x10), dest: r.w(o + 0x12), stops: r.w(o + 0x14), turns: r.w(o + 0x16), w18: r.w(o + 0x18) });
  return out;
}
function readVUE(b, le) {
  const r = reader(b, le), out = [];
  for (let o = 0; o + 0x32 <= b.length; o += 0x32)
    out.push({ explored: r.l(o), grav: r.w(o + 4), temp: r.w(o + 6), metal: r.l(o + 8), pic: r.w(o + 0xc), icon: r.w(o + 0xe), battleYear: r.l(o + 0x10),
      battleWinner: r.w(o + 0x14), e16: r.l(o + 0x16), e1a: r.l(o + 0x1a), e1e: r.l(o + 0x1e), e22: r.l(o + 0x22), owner: r.w(o + 0x26), battleNo: r.w(o + 0x28),
      pop: r.l(o + 0x2a), ships: r.w(o + 0x2e), sel: r.w(o + 0x30) });
  return out;
}
// -> the file's records, decoded: { le, name, gms, glx, players: [{ plr, flt, vue }], battles }
function decode(buf) {
  const { le, records } = parse(buf), get = (t, v) => records.find(x => x.tag === t && x.ver === v);
  const gnm = get('GNM', 1), gms = get('GMS', 1), glx = get('GLX', 1);
  if (!gms || !glx) throw new Error('the game file has no Game Status or Galaxy record');
  const out = { le, name: gnm ? reader(gnm.body, le).str(0, gnm.body.length) : '', gms: readGMS(gms.body, le), glx: readGLX(glx.body, le), players: [], battles: records.filter(x => x.tag === 'BTL') };
  for (let i = 0; i < out.gms.players; i++) {
    const p = get('PLR', 1000 + i), f = get('FLT', 1000 + i), v = get('VUE', 1000 + i);
    out.players.push({ plr: p ? readPLR(p.body, le) : null, flt: f ? readFLT(f.body, le) : [], vue: v ? readVUE(v.body, le) : [] });
  }
  return out;
}

// ---------- into a remake game ----------
// HO: the engine (js/engine.js). The game is made by the ruleset's own New Game (so every field the remake keeps exists) and then
// given the file's galaxy, players, colonies, fleets and knowledge. What the file has that the remake doesn't keep, and the remake's
// own notes the file can't give, are listed in docs/game-file-20.md.
// ---------- the battles and the reports of a game file ----------
// A battle record (BTL, numbered; FUN_1018_0032 in Windows writes one a duel; the Amiga's the same struct, big-endian): the attacker and
// the holder (+0, +2), their ships by type (40 counts each at +8 and +0x58), the colony's people and Weapons (+0xa8, +0xac), the seed
// (+0xae), the star and year (+0xb2, +0xb4), how it ended (+0xbc the winner, +0xbe the ships left, +0x10e the people left, +0x112 the
// rounds), and the types (56 bytes each from +0x168, the attacker's first, +0x114 of them of the +0x116). Read as js/ho2-save.js reads a
// PC's. The duel is fought again with the program's generator from the seed (rules-dos refightDuel) and kept with what it started from,
// so Review Battle fights it as the original does. The group limit isn't in the file: the Amiga fights the turn's duels with none until a
// battle has been shown in the session, then 4 (js/rules-amiga.js battleGroups), DOS and Windows with 5. Each limit is tried, and the
// fight that ends as the file says is the real duel; the patch's review shows that one (the file keeps the real ending, which the
// original's review never reads: it always fights again with 4).
function battles20(HO, G, F, warn) {
  const D = HO.RULESETS.dos, by = {}, nth = {}, lims = G.rules === 'amiga' || G.rules === 'amiga21' ? [0, 4] : [5];
  for (const B of F.battles.slice().sort((a, b) => a.ver - b.ver)) {
    const b = B.body, r = reader(b, F.le), w = r.w, l = r.l, id = B.ver;
    if (b.length < 0x168) { warn.push(`battle ${id}: its record is not one the program writes`); continue; }
    const nA = w(0x114), n = w(0x116), sides = [w(0), w(2)], star = w(0xb2), year = l(0xb4);
    if (!G.players[sides[0]] || !G.players[sides[1]] || !G.stars[star] || n < 0 || n > 40 || b.length < 0x168 + 56 * n) { warn.push(`battle ${id}: its record is not one the program writes`); continue; }
    const ships = [[], []], left = [];
    for (let i = 0; i < n; i++) {
      const k = i < nA ? 0 : 1, o = 0x168 + 56 * i, L = G.players[sides[k]].designs;
      const f = { type: CLASSES[w(o)] || 'scout', R: w(o + 2), V: w(o + 4), W: w(o + 6), S: w(o + 8), M: w(o + 10), name: r.str(o + 40, 16) };
      // (a type scrapped since is no longer in its owner's list: kept with the scrapped ones, as the remake keeps its own)
      let d = L.find(x => Object.keys(f).every(q => x[q] === f[q]));
      if (!d) L.push(d = Object.assign({ id: G.nextId++, built: w(o + 28), free: false, scrapped: true }, f));
      ships[k].push([d.id, w((k ? 0x58 : 8) + 2 * i)]); left.push(w(0xbe + 2 * i));
    }
    const duel = nth[star + ' ' + year] = (nth[star + ' ' + year] ?? -1) + 1;
    const win = w(0xbc), alive = [0, 1].map(k => left.slice(k ? nA : 0, k ? n : nA).reduce((a, x) => a + x, 0));
    const ends = (x) => x && x.allRounds === w(0x112) && sides.every((q, k) => (x.survivors[q] || 0) === alive[k]) && !(win >= 0 && x.planetOwner >= 0 && Math.round(x.pop1 * 1000) !== l(0x10e));
    const re = { seed: F.le ? r.uw(0xae) : r.l(0xae) >>> 0, gen: F.le ? null : 'amiga', A: sides[0], D: sides[1], ships, php: l(0xa8), pW: w(0xac) };
    let got = null, first = null;
    for (const lim of lims) {
      const x = D.refightDuel(G, { id: G.nextId, star, year, duel, re: Object.assign({}, re, { lim }) }, lim);
      if (x) x.re = Object.assign({}, re, { lim });
      if (!first) first = x;
      if (ends(x)) { got = x; break; }
    }
    if (!got) { got = first; if (got) warn.push(`battle ${id} (${G.stars[star].name}, ${year}): fought again it ends otherwise than the file says`); }
    if (!got) { warn.push(`battle ${id} could not be fought again`); continue; }
    G.nextId++; delete got.refought; delete got.allRounds; got.n20 = id; by[id] = got; G.battles.push(got); // (n20: the record's number, so it is written back as it was and not again)
  }
  G.battles.sort((a, b) => a.year - b.year); // (each star's last is its newest: a year never comes back)
  return by;
}
// The reports each person was sent (the 50 at most of their record, +0x4d2 of them from +0x4d4): a code (the Amiga's are a PC's less
// 1000), a star or player (+2), then words or a long (+4) and the program's text (+8). Worded by js/ho2-save.js's reportOf, as the
// programs' GetReportString does (Windows FUN_10c0_0784; the Amiga's the same codes and fields: its 2040 file's "updated to the year
// 2040", code 10, and "no ships queued" at Alderan, 21, as its Reports window showed them), so the remake has one wording of them. An
// Amiga report is put in a PC's byte order for it. The Amiga's AddReport (FUN_0010f364) writes the code and the star as words, +4 as one
// long (a player, a battle, an amount, or report 25's two stars, high and low half: FUN_0010ecd8 case 0x19), and copies 0x2a bytes to +8:
// text for reports 16, 17, 19, 23, 24 and 25 (FUN_0010ecd8 passes param_1 + 4 as a string), else words (+8, +10, +12: case 0x1f, 0x21).
const TEXT8 = new Set([16, 17, 19, 23, 24, 25]);
function reportBytes(raw, le) {
  const out = new Uint8Array(49), b = Uint8Array.from(raw);
  // (the 2.1 words report 10's year from the long at +4 in a PC's file too, which DOS leaves 0: "The game has been updated to the year
  // 0.", DOS's MILKYWAY as the remake writes it, on the English 2.1, 24 Dec 2026)
  if (le) { out.set(b.subarray(0, 49)); const lv = new DataView(out.buffer); if (V21() === true && !PCYEAR && lv.getInt16(0, true) === 1010) lv.setInt16(2, lv.getInt32(4, true), true); return out; }
  const dv = new DataView(b.buffer), ov = new DataView(out.buffer), code = dv.getInt16(0, false);
  out.set(b.subarray(0, 49));
  ov.setInt16(0, code + 1000, true); ov.setInt16(2, dv.getInt16(2, false), true);
  ov.setInt32(4, dv.getInt32(4, false), true);
  // (report 10's year: the English 2.1 reads the long at +4 (FUN_0010ecd8) and writes the word at +2 as well; the German 2.0 reads and
  // writes only the word (FUN_0010dc66, case 10 with 2-6: its DEMARS.HO!, 23 Dec 2026). js/ho2-save.js reads a PC's word at +2)
  if (code === 10) ov.setInt16(2, V21() === true ? dv.getInt32(4, false) : V21() === false ? dv.getInt16(2, false) : dv.getInt32(4, false) || dv.getInt16(2, false), true); // (each program its own: V21)
  if (!TEXT8.has(code)) for (const o of [8, 10, 12]) ov.setInt16(o, dv.getInt16(o, false), true);
  return out;
}
function leBytes(u8) {
  const b = Uint8Array.from(u8), dv = new DataView(b.buffer);
  b.readInt16LE = (o) => dv.getInt16(o, true); b.readUInt16LE = (o) => dv.getUint16(o, true); b.readInt32LE = (o) => dv.getInt32(o, true);
  b.str = (a, z) => { let t = ''; for (let i = a; i < Math.min(z, b.length); i++) t += String.fromCharCode(b[i]); return t; };
  return b;
}
function reports20(HO, G, F, byBtl, warn) {
  const H2 = (typeof window !== 'undefined' && window.HO2SAVE) || (typeof require === 'function' ? require('./ho2-save.js') : null);
  if (!H2 || !H2.reportOf) { warn.push('the reports: js/ho2-save.js is not loaded'); return; }
  const bad = new Set(), ref = { player: (q) => G.players[q], battle: (q) => byBtl[q] && byBtl[q].id };
  for (let i = 0; i < F.gms.players; i++) { // (the computers' lists too: rs.computerReports)
    const P = F.players[i].plr, p = G.players[i]; if (!P || !p) continue;
    const n = Math.max(0, Math.min(50, P.nReports)), R = P.reports;
    p.inbox = []; p.reportLog = [];
    // opening a game goes to this year's reports, from its "updated to the year" on (Windows FUN_10c0_0eca, FUN_10c0_14bd); the rest
    // are the Reports window's
    // (report 10's year: a word at +2 on a PC, as DOS 2.0 writes it; the long at +4 on the Amiga, which FUN_0010ecd8 reads)
    // (each Amiga program reads its own: the 2.0 the word at +2, FUN_0010e95a; the 2.1 the long at +4, FUN_0010fa1c, which a file the
    // 2.0 saved holds as 0, so the 2.1 opens one with none of the year's reports and no year card, as the emulator shows, 24 Dec 2026)
    const y10 = (x) => V21() === true && !(F.le && PCYEAR) ? x.l4 : F.le || V21() === false ? x.w2 : (x.l4 || x.w2); // (a PC's +4 too in the 2.1: FUN_0010afe4 swaps it, 0 from DOS)
    let now = n; for (let k = 0; k < n; k++) if (R[k].code === 10 && y10(R[k]) === F.gms.year) { now = k; break; }
    // (the 2.1, finding none, leaves its Reports list's range as it was, two rows, so it shows the first two reports: FUN_0010f9b0 sets
    // it only for a year it finds; the German 2.1 opened DEMARS 2030 so with its credits alone and nothing to scroll, 24 Dec 2026)
    // (the German 2.0 the same: FUN_0010e8ea sets the list's range only for a year it finds, so CLSF of 2000, which the remake wrote with
    // no report for its year, opened with the two credits in Nachrichten on the emulator, 25 Dec 2026)
    if (now === n && (V21() === true ? !(F.le && PCYEAR) : V21() === false)) p.noYear21 = F.gms.year; else delete p.noYear21;
    for (let k = 0; k < n; k++) {
      const m = H2.reportOf(G, p.id, leBytes(reportBytes(R[k].raw, F.le)), 0, ref, bad); if (!m) continue;
      HO.msg(G, p.id, m[0], Object.assign({}, m[1], { r20: k })); if (k < now) p.reportLog.push(p.inbox.pop()); // (r20: read from the file, for the writer)
    }
    // the first words of the text of the places the next reports go to (rules-dos log20: what a meteor's report 1009 names), as
    // js/ho2-save.js keeps a PC's; the Amiga reads the word big-endian, as the reader does
    const w8 = (k) => R[k] ? R[k].words[0] & 0xffff : 0;
    const L = p.log20 = { n: n - 2, w: Array(10).fill(0), t: G.turn, i: p.inbox.length, defer: [], pend: [] };
    if (n >= 50 || (n && R[0].code !== 0)) { L.n = n >= 50 ? 48 : n + 8; for (let k = 40; k < 50; k++) L.w[(k - 31) % 10] = w8(k); }
    else { L.pre = {}; for (let k = Math.max(1, L.n + 1); k <= 48; k++) L.pre[k] = w8(k + 1); for (let k = Math.max(1, L.n - 9); k <= L.n; k++) L.w[k % 10] = w8(k + 1); }    // entering the year (the 2.0's FUN_00108c98, the 2.1's FUN_00108f3c, the same routine): with the player's +0x40 still 0 (the turn's
    // FUN_0011ca36 clears it) and the year past 2000, the person is told of each player dying (state 5: 0x37 "You have just been
    // eliminated", else 0x36) and of a winner named this year (0x39 to the winner, else 0x38), at the end of their reports, and +0x40 is
    // set. Not kept in the file till it is saved again (the emulator, 25 Dec 2026: AUTO-2080 with Auto Play off, the 2.0's file of 2090
    // without them, the requester and the card after the reports). (enter20: the writer leaves them out and writes +0x40 as 0.)
    if (!F.le && p.human && !P.w40 && F.gms.year !== 2000) {
      const say = (t, x) => HO.msg(G, p.id, t, Object.assign({ enter20: true }, x));
      for (let j = 0; j < F.gms.players; j++) if (F.gms.status[j] === 5 && G.players[j]) {
        if (j === i) say('You have just been eliminated from the game.', { icon: 'p3040', sound: 7020, big: 'p3040' });
        else say(`${G.players[j].name} has just been eliminated from the game.`, { icon: 'm9036', sound: 7020 });
      }
      const wn = F.gms.winner;
      if (wn !== -1 && wn != null && F.gms.winYear === F.gms.year && G.players[wn]) {
        if (wn === i) say('Congratulations! You have just won the game.', { icon: 'p3030', sound: 7021, big: 'p3030' });
        else say(`${G.players[wn].name} has just won the game.`, { icon: 'p3040', sound: 7020, big: 'p3040' });
      }
    }
  }
  if (bad.size) warn.push('reports the program has no words for: ' + [...bad].join(', '));
}
function toGame(HO, buf, opts) {
  const o = opts || {}; PCYEAR = !!o.pcYear; V21R = v21Of(o.rules || null);
  try { return toGame1(HO, buf, o); } finally { PCYEAR = false; V21R = null; }
}
// a PC's file whose people have no names (DOS leaves a name blank till its player joins: DOSBox, 24 Dec 2026): the Amiga 2.1 lets
// nobody in, "too late to enter your name" (string 42, FUN_0010fa1c's caller), since no name typed is in the game
function noNames(buf) {
  const F = decode(buf), nC = F.gms.computers, nP = F.gms.players;
  for (let i = nC; i < nP; i++) if (String(F.gms.names[i] || '').trim()) return false;
  return nP > nC;
}
function toGame1(HO, buf, o) {
  const F = decode(buf);
  const rules = o.rules || (F.le ? 'dos' : 'amiga');
  const nComp = F.gms.computers, nPl = F.gms.players;
  const humans = [];
  let named = false; // (o.name: the player's own name for the first one the file left blank, the patch's pcName)
  for (let i = nComp; i < nPl; i++) { const blank = !F.gms.names[i], name = blank && o.name && !named ? (named = true, o.name) : F.gms.names[i] || 'Player ' + (i + 1); humans.push({ name, female: false }); }
  const iq = ['dumb', 'dumb', 'average', 'smart'][F.glx.iq] || 'average';
  // o.lang: the language to open it in (the page's: the player's choice, as New Game takes it); the file holds none
  const G = HO.newGame({ seed: o.seed || 1, rules, size: 'small', shape: 'random', computers: nComp, humans, iq, alliances: true, novas: true, lang: o.lang });
  const rs = HO.rules(G);
  // the file numbers the computers first (the header's computer count, +6; the names loop of FUN_0011dffa); the remake's New Game
  // puts the people first, so its players are put in the file's order
  G.players = G.players.filter(p => !p.human).concat(G.players.filter(p => p.human));
  G.players.forEach((p, i) => { p.id = i; });
  G.cur = nComp < nPl ? nComp : 0;
  // a game still in 2000: its computers are "Comp 0" ... (MEGALOMARS's New Game file) and get their names, and everyone a face, at the
  // first End Turn, as js/ho2-save.js has it for the PC's (js/engine.js solidify20; job 2's note, 25 Dec 2026)
  if (F.gms.year === 2000 && nComp > 0) G.unnamed20 = true;
  G.galaxyName = F.name;
  if (G.opts) G.opts.galaxy = G.galaxyName; // (the name the skins show: the Amiga's title bar, Saved Games)
  G.fromFile = { platform: F.le ? 'pc' : 'amiga' };
  G.year = F.gms.year; G.turn = Math.max(0, Math.round((F.gms.year - 2000) / 10));
  G.W = G.H = F.glx.S / 2;
  G.homes20 = F.glx.homes.slice();
  G.winner = F.gms.winner; G.over = F.gms.winner >= 0;
  if (G.over) G.winYear = F.gms.winYear;
  // the stars (GiveStarsValues: temperature in tenths of a degree, gravity x 100, whole light-years)
  G.stars = F.glx.stars.map((s, i) => ({ id: i, name: s.name, x: s.x / 2, y: s.y / 2, x10: s.x * 10, y10: s.y * 10, g: s.grav / 100, t: s.temp / 10,
    metal: s.metal, owner: s.owner, pop: 0, terra: 0.5, nova: 0, debris: 0, everProfit: false }));
  G.fleets = [];
  G.battles = [];
  // the players, computers first (the header's computer count, +6)
  G.players.forEach((p, i) => {
    const P = F.players[i].plr, V = F.players[i].vue, FL = F.players[i].flt;
    p.name = F.gms.names[i] || p.name;
    p.face = F.gms.face[i];
    const st = F.gms.status[i];
    p.alive = st < 4; p.dying = st === 5;
    // (an out player's word: the German 2.0 and 2.1 1.02 leave the turn's year less 10 (FUN_0011ca36: the year already raised, so the
    // engine's outYear, as DOS keeps it), the English 2.1 (1.05) leaves 4 (FUN_0011dbe8); every test reads both as out. Kept as written)
    if (st === 4) p.out4 = true; else delete p.out4;
    // (3: "the computer plays for me": the turn plays for that person, the 2.0's FUN_00119f18 @11a166 calling FUN_0011302c)
    if (st === 3 && p.human) p.auto = true;
    if (st === 2 && p.human) p.autoMark = true; // ("Just mark me done every turn": js/skins/classic/ui.js setAutoState)
    p.start = p.skill = STARTS[F.gms.start[i]] || 'normal';
    p.homeStar = F.glx.homes[i];
    if (!P) return;
    p.savings = P.money; p.metal = P.metal; p.oInc = P.income; p.oInterest = P.interest; p.lastGross = P.income; p.lastInterest = P.interest;
    // the panel's changes since last year (+4 money, +0xc income, +0x14 metal: ComputeIncomeAndPopulation, as js/ho2-save.js reads a PC's)
    p.chg = { money: P.moneyKept, income: P.incomeKept, metal: P.l14 }; p.gain20 = P.l14;
    p.female = F.gms.iconSet[i] === 20; // (the Amiga's 20, a PC's 500: js/ho2-save.js)
    if (!p.alive) p.outYear = st >= 2000 ? st : G.year;
    if (!p.alive && st >= 2000) p.outYear20 = true; else delete p.outYear20; // (the year, as the 2.0 or DOS wrote it: the 2.1 keeps a word it finds)
    p.homeT = P.homeT / 10; p.homeG = P.homeG / 100;
    const T = ['range', 'speed', 'weapons', 'shields', 'mini'];
    p.tprog = { radical: 0 }; p.tech = { radical: 0 }; p.talloc = { radical: 0 };
    T.forEach((k, j) => { p.tprog[k] = P.tech[j]; p.tech[k] = Math.trunc(P.tech[j] / 100); p.talloc[k] = P.talloc[j]; });
    // the designs: their place in the list is the fleets' design number
    p.designs = P.designs.slice(0, P.nDesigns).map(d => ({ id: G.nextId++, type: CLASSES[d.cls] || 'scout', R: d.R, V: d.V, W: d.W, S: d.S, M: d.M,
      built: d.built, name: d.name, free: false, scrap301: !!d.scrap, w20: d.w20, file20: { c0c: d.c0c, c10: d.c10, c14: d.c14, att: d.att, l22: d.l22 } }));
    // the names behind the list (a scrapped type's, left there: FUN_0011aa10), which a computer's next type can't take (rs.leftNames)
    p.oldNames = P.designs.slice(P.nDesigns).map(d => d.name); while (p.oldNames.length && !p.oldNames[p.oldNames.length - 1]) p.oldNames.pop();
    // the budget slots, in the program's order (Savings -2, Technology -1, else a colony's star)
    p.slots20 = []; p.colOrder = []; p.budget = { tech: 0, savings: 0, col: {} };
    for (const sl of P.slots.slice(0, P.nSlots)) {
      if (sl.star === -2) { p.slots20.push('sav'); p.budget.savings = sl.share / 1000; continue; }
      if (sl.star === -1) { p.slots20.push('tech'); p.budget.tech = sl.share / 1000; continue; }
      const s = G.stars[sl.star]; if (!s) continue;
      p.slots20.push(s.id); p.colOrder.push(s.id); p.budget.col[s.id] = sl.share / 1000;
      s.owner = p.id; s.pop = Math.max(0, sl.pop) / 1000; s.oInc = sl.income; s.oSink = sl.sink;
      s.yard = sl.paid; s.yardMetal = sl.paidMetal; s.cls20 = AMIGA_TO_PC[sl.pic & 15];
      s.everProfit = sl.income >= 0;
      s.queue = [];
      for (let k = 0; k < 3; k++) if (sl.qd[k] >= 0 && sl.qn[k] > 0 && p.designs[sl.qd[k]]) s.queue.push({ d: p.designs[sl.qd[k]].id, n: sl.qn[k] });
      if (rs.setBars20) rs.setBars20(s, sl.T, sl.X, sl.S); else { s.bars = [sl.T, sl.X, sl.S]; s.ship = Math.max(0, sl.S) / 1000; }
    }
    // what the player knows of each star (the view record)
    p.know = {};
    V.forEach((v, j) => {
      const explored = v.explored >= 2000;
      p.know[j] = { explored, owner: v.owner, pop: v.owner === i && G.stars[j].owner === p.id ? G.stars[j].pop : 0, metal: v.metal, g: v.grav / 100, t: v.temp / 10, seen: explored ? Math.round((v.explored - 2000) / 10) : -1,
        battle: v.battleYear === G.year, enemyShips: 0, x12: { by: v.battleYear, bw: v.battleWinner, bn: v.battleNo, bwy: v.battleYear, e16: v.e16, e1a: v.e1a, e1e: v.e1e, e22: v.e22, pop: v.pop } };
    });
    // the computers' attributes (SetCompAttrs, player +0x4a4: the names ai-12.js gives them)
    // a human's too: SetCompAttrs (FUN_00110d2a, called @1109cc as each player is made, FUN_00110780) gives a human the five research
    // shares of 200, and Auto Play (status 3: the turn's start @11a16a calls the computers' turn FUN_0011302c with the level 0) plays from
    // that record, never a new one (DEMARS on Auto Play, 2010 to 2020, keeps Pilot's +0x4a6 17, 24 Dec 2026), as js/ho2-save.js does a PC's
    if (p.human && P.ai.rebuild >= 1 && P.ai.reqInc >= 33000 && P.ai.reqInc <= 37000) p.ai = { v12: true, iq: 0 };
    if (p.ai && p.ai.v12) {
      const w = P.ai.words, at = (off) => w[(off - 0x4ae) / 2];
      Object.assign(p.ai, { rebuild: P.ai.rebuild, upfront: P.ai.upfront, addl: P.ai.addl, reqInc: P.ai.reqInc, colDef: at(0x4ae), metalDef: at(0x4b0),
        defDom: at(0x4be), attDom: at(0x4bc), aggr: at(0x4c0), style: at(0x4c2), metalF: at(0x4c4), saving: at(0x4c6), satShield: at(0x4c8),
        tw: { range: at(0x4b2), speed: at(0x4b4), weapons: at(0x4b6), shields: at(0x4b8), mini: at(0x4ba), radical: 0 } });
    }
    // the fleets (NewFleet, MoveShips, GiveFleetPath): one design and a count each. The file holds the player's list, newest first, as
    // the program shows it (the English 2.1 and the German 2.0 list DEMARS 2010's fleets in the file's order, 24 Dec 2026); G.fleets is
    // the oldest first (rs.fleetList turns it round, rules-dos fleetList20), so they go in from the end, as js/ho2-save.js does a PC's
    const mine0 = G.fleets.length, byIx = {};
    for (const [ix, fl] of FL.slice(0, P.nFleets).entries()) {
      const d = p.designs[fl.design]; if (!d || fl.count <= 0) continue;
      const f = { id: G.nextId++, owner: p.id, star: fl.star >= 0 ? fl.star : null, from: null, to: null, dist: 0, prog: 0, ships: { [d.id]: fl.count },
        fuel: Math.max(0, d.R - fl.used), sat: d.type === 'satellite', newThisTurn: false, name: d.name, delayed: false, dest: null, path: null };
      if (fl.colonists) f.colonists = 10 * fl.count;
      if (fl.w8 === 1) f.scrap301 = true; // (+8: marked to be scrapped, FUN_1040_0fca in Windows, as js/ho2-save.js reads it)
      if (fl.w18) f.w18 = fl.w18; // (+0x18: the computer player's used-fleet mark, MarkUsedFleets (Windows FUN_1020_54df, the Amiga's FUN_0011819a): set afresh at the start of each plan (1 in flight or with a destination), then 1 on a fleet the plan gives a job; nothing reads it across turns, so the file holds the last plan's leftovers; kept as read, and ai-12.js's C.used is the remake's own)
      if (fl.dest >= 0) f.flt20 = { star: fl.star, next: fl.next, dest: fl.dest, leg: fl.leg, legTurns: fl.legTurns, stops: fl.stops, turns: fl.turns };
      if (fl.star < 0 && fl.next >= 0) {
        // in hyperspace: the leg's length (+0xe) and the turns left on it (+0x10); the star it left isn't kept
        const v = Math.max(1, HO.fleetSpeed ? HO.fleetSpeed(G, f) : d.V);
        f.to = fl.next; f.from = fl.next; f.dist = fl.leg; f.prog = Math.max(0, fl.leg - fl.legTurns * v); f.legFuel = fl.leg; f.fuel = Math.max(0, d.R - fl.used);
        if (fl.dest >= 0 && fl.dest !== fl.next) f.path = [fl.dest];
      } else if (fl.star >= 0 && fl.dest >= 0 && fl.dest !== fl.star) {
        f.dest = fl.next >= 0 ? fl.next : fl.dest;
        if (fl.dest !== f.dest) f.path = [fl.dest];
      }
      // the file keeps the next stop and the destination only; the stops between are planned again at each star, as the original does
      // (CheckFleetDestination; rules-dos replan20, which needs routeTo)
      if (fl.dest >= 0 && f.path) f.routeTo = fl.dest;
      G.fleets.push(f); byIx[ix] = f.id;
    }
    G.fleets.push(...G.fleets.splice(mine0).reverse());
    // the fleet marked at each star (view +0x30, the fleet's number in the list: FUN_00118d1e keeps it while that fleet is there, and
    // the German 2.0's skin opens the star's list on it, js/skins/amiga/ui.js fleetPanel); -1 for none. Written back by fromRemake
    // (the player's fmark20, which the skin's marks keep, else this sel: 25 Dec 2026)
    V.forEach((v, j) => { if (v.sel >= 0 && byIx[v.sel] != null && p.know[j]) p.know[j].x12.sel = byIx[v.sel]; });
    p.inbox = [];
  });
  // the battles and the reports (23 Dec 2026: until then neither came in)
  G.fromFile.warn = [];
  const byBtl = battles20(HO, G, F, G.fromFile.warn);
  reports20(HO, G, F, byBtl, G.fromFile.warn);
  // several people at one computer: those who have ended this year's turn (GMS +0x232, as js/ho2-save.js)
  const done = []; for (let i = nComp; i < nPl; i++) if (F.gms.status[i] < 4 && F.gms.doneYear[i] >= F.gms.year) done.push(i);
  const next = [...Array(nPl - nComp).keys()].map(k => k + nComp).find(i => F.gms.status[i] < 4 && !done.includes(i)); // (the seat: the first still to play, as js/ho2-save.js)
  if (next != null) G.cur = next;
  if (done.length && !done.includes(G.cur)) G.done = done;
  // the Compare Players table kept by the turn (header +0x34a: nine figures a player)
  G.cmp = {}; G.players.forEach((p, i) => { G.cmp[p.id] = F.gms.cmp[i].slice(); });
  G.fromFile.keep = { le: F.le, year: F.gms.year, names: F.gms.names.slice(), battles: F.battles.map(b => ({ ver: b.ver, body: Array.from(b.body) })), w0c: F.gms.w0c, b156: F.gms.b156, poll: F.gms.poll, doneYear: F.gms.doneYear, w2aa: F.gms.w2aa.slice(), fltSlots: F.players.map((P, i) => { const x = parse(buf).records.find(y => y.tag === 'FLT' && y.ver === 1000 + i); return x ? Array.from(x.body) : []; }), shape: F.glx.shape, density: F.glx.density, size: F.glx.size, iq: F.glx.iq,
    iconSet: F.gms.iconSet.slice(), cmpFlat: F.gms.cmpFlat.slice(), turnAt: F.glx.stars.map(s => ({ tOwner: s.tOwner, tPow: s.tPow, tPow2: s.tPow2 })), players: F.players.map(P => P.plr ? { kept: [P.plr.moneyKept, P.plr.incomeKept, P.plr.metalKept], slotRoom: P.plr.slotRoom, fleetRoom: P.plr.fleetRoom, l14: P.plr.l14, w40: P.plr.w40, nReports: P.plr.nReports, reports: P.plr.reports, e98: P.plr.e98, eec: P.plr.eec, aiWords: P.plr.ai.words,
      aiHead: { rebuild: P.plr.ai.rebuild, upfront: P.plr.ai.upfront, addl: P.plr.ai.addl, reqInc: P.plr.ai.reqInc } } : {}) };
  return G;
}

// ---------- out of a remake game ----------
// The map's picture (view +0xc) and icon (+0xe) of a star, in the Amiga's numbers: the Amiga's own SetPlanetTypesForStar
// (FUN_0011d3f6), which the program runs only at End Turn, so a file has to carry them. gm: the header; glx: the galaxy;
// P: the player record; flts: its fleets; v: the view; j: the star; me: the player's number.
function planetType(gm, glx, P, flts, v, j, me) {
  const ratio = () => { const g = glx.stars[j].grav, h = P.homeG; return g < h ? Math.trunc(h * 100 / g) : Math.trunc(g * 100 / h); };
  const outfit = (o) => gm.face[o] + gm.iconSet[o] + 0x195;
  if (v.explored < 2000 || v.owner !== me) {
    if (v.explored < 2000 && v.battleYear < 2000) {
      if (v.owner === -1) { v.pic = 14; v.icon = flts.some(f => f.dest === j) ? 399 : 398; }
      else { v.icon = outfit(v.owner); v.pic = 12; }
    } else if (v.owner === -1 && v.explored >= 2000) { v.pic = 9; v.icon = ratio() <= 256 ? 0x18b : v.metal < 100 ? 0x18d : 0x18c; }
    else if (v.owner === -1) { v.icon = 400; v.pic = 12; }
    else { v.icon = outfit(v.owner); v.pic = 12; }
  } else {
    const sl = P.slots.find(x => x.star === j);
    if (sl && sl.income < 0) {
      if (ratio() <= 256) { v.icon = 0x188; v.pic = 13; } else if (v.metal < 100) { v.icon = 0x18a; v.pic = 15; } else { v.icon = 0x189; v.pic = 15; }
    } else { v.icon = 0x187; v.pic = 10; }
    if (gm.iconSet[me] === 20 || gm.iconSet[me] === 500) v.icon += 10;
  }
}
// a remake game -> the file's records, decoded (the same shape decode gives). Fields the remake doesn't keep come from the file the
// game was read from (G.fromFile.keep), else from what the program's New Game writes (CreateGalaxy, CreatePlayer).
// ---------- the remake's own reports, written as the Amiga writes them ----------
// The Amiga's MakeFleetDescription (FUN_00117ac4, the 2.0's; the English 2.1's the same): "%s (%d/%d) %s" for no ships, "Ein %s (%d/%d) %s"
// (the 2.1: string 838, "One %s (%d/%d) %s") for one, "%d %s (%d/%d) %s" for more, the class word from strings 81-84 for any number (both
// tables, data 0x2047bf and 0x2047fb, are filled from the same string), the result cut at 40 (@117b2c)
const CLASS_AM = { de: ['Späher', 'Kampfschiff', 'Kolonieschiff', 'Satellit'], en: ['Scout', 'Fighter', 'Colonyship', 'Satellite'] };
function fleetTextA(d, n, de) {
  const cls = CLASS_AM[de ? 'de' : 'en'][Math.max(0, CLASSES.indexOf(d.type))], ws = `(${d.W}/${d.S})`;
  const t = n < 1 ? `${d.name} ${ws} ${cls}` : n === 1 ? `${de ? 'Ein' : 'One'} ${d.name} ${ws} ${cls}` : `${n} ${d.name} ${ws} ${cls}`;
  return t.slice(0, 40);
}
// A remake report back into the Amiga's record (code, +2, +4 and, from +8, words or a text): the remake writes each report in the DOS
// 2.0's English (rules-dos), so this reads those texts as js/ho2-write.js recordOf does a PC's, with the Amiga's codes (a PC's less 1000)
// and the Amiga's own fleet words. -> [code, w2, l4, words or text] or null
// Which Amiga program reads or writes the file: the game's ruleset, 'amiga21' (the 2.1: true) or 'amiga' (the 2.0: false), set by toGame
// and fromGame for their call (until 25 Dec 2026 the skin showing, and with neither the language: Jake, 25 Dec 2026, "The remake should
// follow the version, not the language"). null, a game of another ruleset: the reader takes either field, the writer writes both, so
// either program reads it
// (the patch's pcYear, js/rules-amiga.js: a PC's file read with the year where DOS put it, the word at +2; set by toGame for its call)
let PCYEAR = false;
let V21R = null;
const v21Of = (rules) => rules === 'amiga21' ? true : rules === 'amiga' ? false : null;
const V21 = () => V21R;
const digitsA = (t) => { const k = /K$/.test(t) ? 1000 : 1; return (+String(t).replace(/[^\d]/g, '') || 0) * k; };
function recordA(HO, G, p, m, own, bnum, de) {
  const t = String(m.text || ''), rs = HO.rules(G), st = m.star != null ? m.star : -1; let r;
  const who = (x) => { let q = null; for (const y of G.players) if (x.startsWith(y.name) && (!q || y.name.length > q.name.length)) q = y; return q ? own(q.id) : 0; };
  const star = (x) => { const s = G.stars.find(y => y.name === x); return s ? s.id : st; };
  const label = (x) => { const n = /^one /i.test(x) ? 1 : parseInt(x, 10) || 0; for (const d of p.designs) if (rs.shipsDesc(G, d, n) === x) return fleetTextA(d, n, de); return x; };
  const battle = m.battle != null ? bnum(m.battle) : 0;
  const TECH = ['Range', 'Speed', 'Weapons', 'Shield', 'Miniaturization'], wi = rs.welcome.findIndex(w => w[0] === t); if (wi >= 0 && wi < 2) return [wi, 0, 0, null]; // (the two credits every list begins with)
  if ((r = /^Your (\w+) Technology has reached level (\d+)\.$/.exec(t)) && TECH.includes(r[1])) return [2 + TECH.indexOf(r[1]), +r[2], 0, null];
  if ((r = /^The game has been updated to the year (\d+)\.$/.exec(t))) return [10, +r[1], V21() !== false ? +r[1] : 0, null]; // (the 2.0 writes 0 at +4, the 2.1 the year too: @0010e2d8's and @0010f364's callers)
  if (/^You have abandoned /.test(t)) return [7, st, 0, null];
  if ((r = /^(.*) destroyed your colony at /.exec(t))) return [9, st, battle, battle ? [who(r[1]), 0, battle] : null]; // (a meteor's gives no words: the ones that were there name someone)
  if (/ is not receiving sufficient funds to support itself\.$/.test(t)) return [11, st, 0, null];
  if (/^Warning: you are terraforming /.test(t)) return [13, st, 0, null];
  if (/^You have completely terraformed /.test(t)) return [14, st, 0, null];
  if ((r = /^Your fleet of (.*) at .* has been scrapped for (.*) metal\.$/.exec(t))) return [16, st, digitsA(r[2]), label(r[1])];
  if ((r = /^Your [“`"](.*)[”'’"] ship type has been scrapped\. (\d+) .* for (.*) metal\.$/.exec(t))) return [17, +r[2], digitsA(r[3]), r[1]];
  if (/^You have ships queued at .* but have no money/.test(t)) return [18, st, 0, null];
  if ((r = /^Built (.*) at ([^ ]+)\.$/.exec(t)) || (r = /^Built (.*) at (.*)\.$/.exec(t))) return [19, st, 0, label(r[1])];
  if (/^You are spending money on shipbuilding at .* no ships queued\.$/.test(t)) return [21, st, 0, null];
  if (/^You are spending money on shipbuilding at .* no metal available\.$/.test(t)) return [22, st, 0, null];
  if ((r = /^Your (.*) can no longer reach (.*)\.$/.exec(t))) return [23, star(r[2]), 0, label(r[1])];
  if ((r = /^Your fleet of (.*) has arrived at (.*)\.$/.exec(t))) return [24, st, 0, label(r[1])];
  for (const a of G.stars) if (m.star === a.id && (r = new RegExp('^Your fleet of (.*) has stopped at ' + a.name.replace(/[^\w ]/g, '.') + ' on (?:the|its) way to (.*)\\.$').exec(t))) return [25, 0, (a.id << 16) | (star(r[2]) & 0xffff), label(r[1])];
  if (/ has run out of metal\.$/.test(t)) return [26, st, 0, null];
  if (/ has run out of metal\. You should probably abandon it\.$/.test(t)) return [27, st, 0, null];
  if (/ has just become a profitable colony\.$/.test(t)) return [28, st, 0, null];
  if (/^It’s a baby boom!/.test(t)) return [29, st, 0, null];
  if (/ population growth rate has slowed\.$/.test(t)) return [30, st, 0, null];
  if ((r = /^You have explored .*\. Gravity: (\d+)\.(\d\d)G\. Temp: (-?)(\d+)\.(\d)°F\. Metal: (.*)\.$/.exec(t))) { const T = (r[3] ? -1 : 1) * (+r[4] * 10 + +r[5]); return [31, st, 0, [+r[1] * 100 + +r[2], T, digitsA(r[6])]]; }
  if (/^You have colonized /.test(t)) return [32, st, 0, null];
  if ((r = /^You (won|lost) a battle at .*\. You lost (\d+) of your ships\. (.*) lost (\d+)\.$/.exec(t))) return [r[1] === 'won' ? 33 : 34, st, who(r[3]), [+r[2], +r[4], battle]];
  // (35: MakeResultMessages, the 2.0's FUN_0011f53e, copies its three words from the stack: the attacker, then what the attacker's own
  // report (0x22) left there, the defender's ships lost (0: this report goes only to a defender with no ships) and the battle's number;
  // where the attacker got no report the two are left from before, which nothing can know: AUTO 2040 to 2050 has 0 and 2)
  if ((r = / successfully defended itself against an enemy attack from (.*)\.$/.exec(t))) return [35, st, battle, [who(r[1]), m.lost || 0, battle]];
  if ((r = /^You have recovered (.*) metal from the battle at /.exec(t))) return [51, st, digitsA(r[1]), null];
  if ((r = /^(.*) metal has fallen onto .* from your recent battle\.$/.exec(t))) return [52, st, digitsA(r[1]), null];
  if ((r = /^Oh no! (.*) people were killed when a heavy meteor shower /.exec(t))) return [53, st, digitsA(r[1]), null];
  if (t === 'You have just been eliminated from the game.') return [55, own(p.id), 0, null];
  if ((r = /^(.*) has just been eliminated from the game\.$/.exec(t))) return [54, who(r[1]), 0, null];
  if (/^Congratulations! You have just won the game\.$/.test(t)) return [57, own(p.id), 0, null];
  if ((r = /^(.*) has just won the game\.$/.exec(t))) return [56, who(r[1]), 0, null];
  if (/^You are not spending any money on technology research\.$/.test(t)) return [58, 0, 0, null];
  return null;
}
// The person's list after a turn here: the reports the file had (read back from it, m.r20) as they were, then the turn's, each added as
// AddReport adds it (the 2.0's FUN_0010e2d8: at 50 the last 40 move down; a text or words copied to +8, 0x2a bytes, else the bytes that
// were in the place kept)
function reportsAfter(HO, G, p, P, own, bnum) {
  const de = !!(G.opts && G.opts.lang === 'de'), list = (P.reports || []).slice(0, P.nReports).map(r => ({ code: r.code, w2: r.w2, l4: r.l4, words: r.words.slice(), raw: r.raw.slice(0, 0x32) }));
  const kept = list.length;
  for (const m of (p.reportLog || []).concat(p.inbox || [])) {
    if (m.r20 != null && kept) continue;
    if (m.enter20) continue; // (told on entering the year, not kept by the turn: the reader, above)
    const x = recordA(HO, G, p, m, own, bnum, de); if (!x) continue;
    if (list.length === 50) list.splice(0, 10);
    const at = list.length, raw = at < 50 && P.reports && P.reports[at] ? P.reports[at].raw.slice(0, 0x32) : Array(0x32).fill(0);
    const e = { code: x[0], w2: x[1], l4: x[2], words: Array(8).fill(0), raw };
    for (let k = 0; k < 8; k++) e.words[k] = ((raw[8 + 2 * k] << 8) | raw[9 + 2 * k]) << 16 >> 16;
    if (typeof x[3] === 'string') { for (let k = 0; k < 0x2a; k++) raw[8 + k] = 0; for (let k = 0; k < Math.min(0x29, x[3].length); k++) raw[8 + k] = x[3].charCodeAt(k) & 0xff; }
    else if (x[3]) x[3].forEach((v, k) => { e.words[k] = v; });
    list.push(e);
  }
  P.reports = list; P.nReports = list.length; P.repLE = false;
}
function fromRemake(HO, G, le) {
  const keep = (G.fromFile && G.fromFile.keep) || {}, sameKind = keep.le != null && !!keep.le === !!le;
  const same = keep.year === G.year && keep.turnAt && keep.turnAt.length === G.stars.length; // (still the turn the file holds)
  // the file lists the computers first (New Game, FUN_0011dffa), and the Enter Game box refuses any number below the computers' count
  // (FUN_0010a06e), so a game begun in the remake has its players renumbered: N[the remake's number] = the file's
  const order = G.players.filter(p => !p.human).concat(G.players.filter(p => p.human)), N = {};
  order.forEach((p, i) => { N[p.id] = i; });
  const own = (o) => o == null || o < 0 || N[o] == null ? -1 : N[o];
  const nPl = G.players.length, comps = order.filter(p => !p.human).length;
  const z20 = (v) => Array(20).fill(v);
  const gms = {
    players: nPl, humanRoom: 20 - comps, humans: nPl - comps, computers: comps, year: G.year, w0c: keep.w0c != null && !(keep.w0c === -1 && G.year > 2000) ? keep.w0c : G.year === 2000 ? -1 : 0, // (-1: still waiting for people to join, as New Game leaves it; no turn runs
    // while it is -1 (Mac 2.0.1 at 0x101306: DAT_00effe42[6] != -1); 0 once "play alone" is answered, and so 0 in a game read in 2000
    // and played on: docs/game-file-20.md "A game begun in the remake"; job 2's note, 25 Dec 2026)
    winner: G.wonFile != null ? own(G.wonFile) : G.over && G.winner >= 0 ? own(G.winner) : -1, winYear: (G.over || G.wonFile != null) && G.winYear != null ? G.winYear : -1, w14: 0,
    names: z20(''), b156: keep.b156 || Array(180).fill(0), iconSet: z20(0), doneYear: z20(1990), status: z20(1), w2aa: z20(0),
    face: z20(0).map((_, i) => i), start: z20(0), poll: keep.poll || z20(0), cmp: Array.from({ length: 20 }, () => Array(9).fill(0)), cmpFlat: same && keep.cmpFlat ? keep.cmpFlat : null,
  };
  const table = HO.compareTable ? HO.compareTable(G) : null;
  order.forEach((p, i) => {
    // the name the remake shows: a blank one from a DOS file becomes "Player n", since the Amiga's Enter Game box won't take a blank name
    gms.names[i] = (p.name || '').slice(0, 15); gms.face[i] = p.face != null ? p.face : i;
    // the icon set chosen in Player Registration (the join, 0x10a30c); New Game leaves 0 and only tests it (0x11e050): as kept, else 0
    gms.iconSet[i] = keep.iconSet ? keep.iconSet[i] || 0 : 0;
    // +0x2aa: set when the player enters the year (@1099ba), cleared by the turn (FUN_0011b044 @11b122): kept in the same year
    gms.w2aa[i] = keep.w2aa && keep.year === G.year ? keep.w2aa[i] || 0 : 0;
    gms.status[i] = p.alive && !p.surrendered ? (p.dying ? 5 : p.human && p.auto ? 3 : p.human && p.autoMark ? 2 : 1) : p.out4 || (G.rules === 'amiga21' && !p.outYear20) ? 4 : p.outYear || G.year - 10; // (the 2.1 leaves 4 for one it puts out)
    // the year each player last ended: as read in the same year; after turns, at least the year of the last turn played, as the
    // original's turn raises each one (FUN_0011b044 @11b0f8, done = max(done, year); its own file after the 2030 turn held 2030 for the computers, 23 Dec 2026)
    gms.doneYear[i] = keep.doneYear && keep.year === G.year ? keep.doneYear[i] : Math.max(keep.doneYear ? keep.doneYear[i] : 0, G.year - 10);
    gms.start[i] = Math.max(0, STARTS.indexOf(p.start || p.skill || 'normal'));
    // (figure 2, the planets, is the record's budget rows, +0x20, Savings and Technology among them: FUN_00119f18's turn, the 2.0 @11a... (all.c 9731))
    if (!same && table && G.year > 2000) gms.cmp[i] = table[p.id].map((v, k) => Math.round(v) + (k === 2 && v >= 0 ? 2 : 0));
  });
  const S = Math.round((G.W || 17.5) * 2);
  const glx = { version: 0x200, S, shape: keep.shape || 2, density: keep.density || 1, size: keep.size || 1, iq: keep.iq || 2,
    homes: Array.from({ length: 20 }, (_, i) => G.homes20 && G.homes20[i] != null ? G.homes20[i] : order[i] ? order[i].homeStar : i), bytes: 0x3a + 0x22 * G.stars.length,
    stars: G.stars.map((s, j) => ({ temp: Math.round(s.t * 10), grav: Math.round(s.g * 100), owner: own(s.owner), metal: Math.round(s.metal),
      x: s.x10 != null ? Math.round(s.x10 / 10) : Math.round(s.x * 2), y: s.y10 != null ? Math.round(s.y10 / 10) : Math.round(s.y * 2),
      ...(same && keep.turnAt && keep.turnAt[j] ? keep.turnAt[j] : { tOwner: G.year === 2000 ? 0 : -1, tPow: 0, tPow2: 0 }), name: s.name })) };
  // (+0xe, +0x10, +0x14, the turn's strongest player there: kept as read in the file's year; else 0 from New Game, -1 from End Turn's clearing)
  const players = order.map((p, i) => {
    const kp = (keep.players && keep.players[i]) || {};
    const kept = (j, k) => kp.kept && keep.year === G.year ? kp.kept[j] : Math.round((p.chg && p.chg[k]) || 0);
    const T = ['range', 'speed', 'weapons', 'shields', 'mini'];
    const live = p.designs.filter(d => !d.scrapped).slice(0, 20);
    const dIndex = (id) => live.findIndex(d => d.id === id);
    const designs = Array.from({ length: 20 }, (_, k) => {
      const d = live[k]; if (!d) return { cls: 0, R: 0, V: 0, W: 0, S: 0, M: 0, c0c: 0, c10: 0, c14: 0, att: 0, built: 0, w1e: 0, w20: 0, l22: 0, scrap: 0, name: (p.oldNames || [])[k - live.length] || '' }; // (the names behind the list: rs.leftNames)
      // the costs, attack and hit points (+0xc to +0x18, +0x22): as read while the game is in the file's year (the program's own
      // figures: DOS 2.0 wrote an attack of 128 where the remake works out 194, a cost a dollar off); else the remake's designCost
      const c0 = HO.designCost(G, d), f2 = same && d.file20;
      const c = f2 ? { protoTotal: f2.c0c, money: f2.c10, metal: f2.c14, att: f2.att, hp: f2.l22 } : c0, n = G.fleets.reduce((a, f) => a + (f.owner === p.id && f.ships[d.id] ? f.ships[d.id] : 0), 0);
      return { cls: Math.max(0, CLASSES.indexOf(d.type)), R: d.R, V: d.V, W: d.W, S: d.S, M: d.M, c0c: c.protoTotal, c10: c.money, c14: c.metal, att: c.att,
        built: d.built || 0, w1e: n, w20: d.w20 != null ? d.w20 : -1, l22: c.hp, scrap: d.scrap301 ? 1 : 0, name: d.name || '' };
    });
    // the budget slots in the program's order
    const order = p.slots20 && p.slots20.length ? p.slots20 : (p.colOrder || []).slice(0, -1).concat(['sav', 'tech']).concat((p.colOrder || []).slice(-1));
    const slots = order.map(k => {
      if (k === 'sav' || k === 'tech') return { share: Math.round(1000 * (k === 'sav' ? p.budget.savings : p.budget.tech) || 0), T: 0, X: 0, S: 0, income: 0, pop: 0, w10: 0, pic: 1,
        sink: 0, paid: 0, paidMetal: 0, qd: [0, 0, 0], qn: [0, 0, 0], star: k === 'sav' ? -2 : -1, w2e: 1 };
      const s = G.stars[k]; if (!s || s.owner !== p.id) return null;
      const b = s.bars || [0, 0, 0], q = (s.queue || []).slice(0, 3);
      return { share: Math.round(1000 * (p.budget.col[k] || 0)), T: b[0], X: b[1], S: b[2], income: Math.round(s.oInc || 0), pop: Math.round(s.pop * 1000), w10: 0,
        pic: PC_TO_AMIGA[(s.cls20 || 0) & 15], sink: Math.round(s.oSink != null ? s.oSink : 5000), paid: Math.round(s.yard || 0), paidMetal: Math.round(s.yardMetal || 0),
        qd: [0, 1, 2].map(j => q[j] ? dIndex(q[j].d) : -1), qn: [0, 1, 2].map(j => q[j] ? q[j].n : 0), star: s.id, w2e: 1 };
    }).filter(Boolean);
    // the fleets: one design each (a remake fleet of several designs is written as one fleet a design)
    // (in the list's order, newest first: rs.fleetList, as the reader takes them)
    const flts = [], first = {}, fOrder = HO.rules(G).fleetList ? HO.rules(G).fleetList(G, p) : G.fleets.filter(f => f.owner === p.id).reverse();
    for (const f of fOrder) {
      if (f.owner !== p.id) continue;
      for (const k in f.ships) {
        const d = live.find(x => x.id === +k); if (!d || !(f.ships[k] > 0)) continue;
        const R = d.R, fuel = f.legFuel != null && f.to != null ? f.fuel : f.fuel;
        const rec = { design: dIndex(d.id), count: f.ships[k], used: Math.max(0, Math.round(R - (fuel || 0))), colonists: f.colonists > 0 && d.type === 'colony' ? 1 : 0, w8: f.scrap301 ? 1 : 0,
          star: f.star != null ? f.star : -1, next: -1, leg: 0, legTurns: 0, dest: -1, stops: 0, turns: 0, w18: same && f.w18 ? f.w18 : 0 };
        const fin = f.path && f.path.length ? f.path[f.path.length - 1] : f.dest != null ? f.dest : f.to != null ? f.to : null;
        // the route as GiveFleetPath leaves it (Mac 2.0.1 @110d56; the Amiga and Windows the same record): +0xc the next stop, +0xe that
        // leg's length, +0x10 its turns, (leg + V - 1) / V with the design's Speed, +0x12 the destination, +0x14 the whole route's length,
        // +0x16 the turns of all its legs. The turn (MoveShips @a2166) counts +0x10 and +0x16 down and arrives when +0x10 is 0, and plans
        // the stops again from +0xc and +0x12 at each star (CheckFleetDestination), so a fleet with orders that hasn't left must carry its
        // leg's turns: with 0 the original counts on past it and the fleet never arrives. A fleet read from a file keeps its own figures
        // while its orders are those it was read with.
        const V = Math.max(1, d.V || 1), turnsOf = (L) => Math.trunc((L + V - 1) / V), dist = (a, b) => Math.round(HO.starDist(G, a, b));
        // (only while the game is in the file's year: a fleet under way matches its old record after a turn too, and its turns have gone down)
        const kept = same && f.flt20 && f.flt20.star === rec.star && f.flt20.next === (f.to != null ? f.to : f.dest) && f.flt20.dest === fin ? f.flt20 : null;
        if (f.to != null) {
          const v = Math.max(1, HO.fleetSpeed ? HO.fleetSpeed(G, f) : d.V), after = [f.to].concat(f.path || []);
          const rest = after.slice(1).map((x, k) => dist(after[k], x));
          rec.next = f.to; rec.leg = Math.round(f.dist); rec.legTurns = Math.max(1, Math.ceil((f.dist - f.prog) / v - 1e-9)); rec.dest = fin;
          rec.stops = rec.leg + rest.reduce((a, x) => a + x, 0); rec.turns = rec.legTurns + rest.reduce((a, x) => a + turnsOf(x), 0); rec.w18 = 1;
        } else if (fin != null && f.star != null) {
          const stops = (f.dest != null ? [f.dest] : []).concat(f.path || []), legs = stops.map((x, k) => dist(k ? stops[k - 1] : f.star, x));
          rec.next = stops[0]; rec.dest = fin; rec.leg = legs[0]; rec.legTurns = turnsOf(legs[0]);
          rec.stops = legs.reduce((a, x) => a + x, 0); rec.turns = legs.reduce((a, x) => a + turnsOf(x), 0);
        }
        if (kept) Object.assign(rec, { leg: kept.leg, legTurns: kept.legTurns, stops: kept.stops, turns: kept.turns });
        if (first[f.id] == null) first[f.id] = flts.length; // (a fleet of several designs is a record each: the first stands for it)
        flts.push(rec);
      }
    }
    const P = {
      // (+4, +0xc, +0x18, the panel's "(+ ...)": kept as read while the game is in the file's year; else the remake's last change)
      money: Math.round(p.savings), moneyKept: kept(0, 'money'), income: Math.round(p.oInc || 0), incomeKept: kept(1, 'income'),
      // (+0x14: the metal the turn brought in, mined and recovered, cleared as the turn begins (the 2.0's FUN_00119f18 @11a192, added
      // @11a9f2 and @11ab04): rules-dos gain20)
      metal: Math.round(p.metal), l14: same && kp.l14 != null ? kp.l14 : Math.round(p.gain20 || 0), metalKept: kept(2, 'metal'), interest: Math.round(p.oInterest || 0),
      // room for slots and fleets: an Amiga file's own (its New Game leaves spare room), else just what is in use. The Amiga 2.1 refused
      // a converted DOS game whose second player had room for 7 slots and 6 in use, and took the same game with room for 6 (FS-UAE, 23 Dec 2026)
      nSlots: slots.length, slotRoom: Math.max(slots.length, sameKind ? kp.slotRoom || 0 : 0, 1),
      nFleets: flts.length, fleetRoom: Math.max(flts.length, sameKind ? kp.fleetRoom || 0 : 0, 1),
      homeT: Math.round(p.homeT * 10), homeG: Math.round(p.homeG * 100),
      tech: T.map(k => Math.round(p.tprog[k] || 0)), talloc: (() => { // per mille as they stand, as the rules read the shares (rules-dos.js, research20); the panel keeps fractions of 1
        const tot = T.reduce((a, k) => a + (p.talloc[k] || 0), 0), sc = tot > 2 ? 1 : 1000;
        return T.map(k => Math.round((p.talloc[k] || 0) * sc)); })(), w40: same ? kp.w40 || 0 : 0, // (the turn clears it: FUN_0011ca36)
      nDesigns: live.length, designs,
      ai: null, nReports: kp.nReports || 2, reports: kp.reports || null, repLE: kp.reports ? !!keep.le : null, e98: kp.e98 || Array(42).fill(0), eec: kp.eec || Array(6).fill(0), slots,
    };
    // the computer attributes (SetCompAttrs, player +0x4a4), which the program gives people too (for "Computer plays for me"):
    // a computer's from the remake's computer player; a person's as read from the file, else drawn in SetCompAttrs's ranges for a
    // person (Savings and the research shares 200 each) with numbers of its own, not the game's
    const a = p.ai && p.ai.v12 ? p.ai : null;
    const words = kp.aiWords ? kp.aiWords.slice() : Array(18).fill(0), put = (off, v) => { words[(off - 0x4ae) / 2] = Math.round(v || 0); };
    let head = kp.aiHead || null;
    if (a) {
      head = { rebuild: a.rebuild, upfront: a.upfront, addl: a.addl, reqInc: a.reqInc };
      put(0x4ae, a.colDef); put(0x4b0, a.metalDef); put(0x4bc, a.attDom); put(0x4be, a.defDom); put(0x4c0, a.aggr); put(0x4c2, a.style); put(0x4c4, a.metalF); put(0x4c6, a.saving); put(0x4c8, a.satShield);
      put(0x4b2, a.tw.range); put(0x4b4, a.tw.speed); put(0x4b6, a.tw.weapons); put(0x4b8, a.tw.shields); put(0x4ba, a.tw.mini);
    } else if (!head) {
      let seed = ((G.rs >>> 0) ^ (0x9e3779b9 * (i + 1))) >>> 0;
      const rnd = (lo, hi) => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return lo + (seed >>> 8) % (hi - lo + 1); };
      head = { rebuild: 1, upfront: rnd(15, 25), addl: rnd(15, 25), reqInc: rnd(33000, 37000) };
      put(0x4ae, rnd(30, 70)); put(0x4b0, rnd(30, 70)); put(0x4be, rnd(150, 250)); put(0x4bc, rnd(150, 250)); put(0x4c0, rnd(3, 7)); put(0x4c2, 1);
      put(0x4c4, rnd(25, 75)); put(0x4c6, 50); put(0x4c8, rnd(11, 13));
      [0x4b2, 0x4b4, 0x4b6, 0x4b8, 0x4ba].forEach(o => put(o, 200));
    }
    // a person with no record in the remake: the battles at its colonies raise its metal for defence as MakeResultMessages does
    // (@11f53e, rules-dos battle20 keeps them in p.def20), as js/ho2-write.js applies them
    if (!a && p.def20 && p.def20.length && HO.rules(G).metalDef20) {
      const t = { metalDef: words[1], colDef: words[0] };
      for (const lost of p.def20) HO.rules(G).metalDef20(t, !!lost);
      put(0x4b0, t.metalDef);
    }
    P.ai = { rebuild: head.rebuild, upfront: head.upfront, addl: head.addl, reqInc: head.reqInc, words };
    // the view
    const vue = G.stars.map((s, j) => {
      const k = p.know[j] || {}, x = k.x12 || {};
      const v = { explored: k.explored ? 2000 + 10 * Math.max(0, k.seen) : 0, grav: k.explored ? Math.round(k.g * 100) : 0, temp: k.explored ? Math.round(k.t * 10) : 0,
        metal: k.explored ? Math.round(k.metal) : 0, pic: 14, icon: 398, battleYear: x.by || 0, battleWinner: x.bw != null && (same || x.bwy === x.by) ? (x.bw >= 0 ? own(x.bw) : x.bw) : -1, e16: x.e16 || 0, e1a: x.e1a || 0, e1e: x.e1e || 0, e22: x.e22 || 0,
        owner: own(k.owner), battleNo: x.bn != null && (same || x.bwy === x.by) ? x.bn : 0, pop: x.pop || 0, ships: 0,
        // the star's marked fleet, its number in the file's list while it is still at the star (FUN_00118d1e); else -1, the first
        sel: (m => m != null && first[m] != null && flts[first[m]].star === j ? first[m] : -1)(p.fmark20 && p.fmark20[j] != null ? p.fmark20[j] : x.sel) };
      if (s.owner === p.id) { v.explored = Math.max(v.explored, 2000); v.owner = i; v.grav = Math.round(s.g * 100); v.temp = Math.round(s.t * 10); v.metal = Math.round(s.metal); }
      return v;
    });
    return { plr: P, flt: flts, vue };
  });
  players.forEach((pl, i) => pl.vue.forEach((v, j) => {
    planetType(gms, glx, pl.plr, pl.flt, v, j, i);
    if (G.year === 2000 && v.pic === 14) v.pic = 15; // New Game's picture of an unexplored star (the English 2.1's file), until the first End Turn
  }));
  // each star's strongest player this turn, after a turn (NoteShipPowers, the 2.0's FUN_0011c928, called for each player in turn by the
  // turn, all.c 9723, after every star is cleared to -1, 0, 0 @9620): the last player in the file's order with power there above 0;
  // +0x10 its Scouts' and Fighters' attack, +0x14 all its ships' and, at its own colony, the planet's ((people + 49) / 50 x (Weapons + 1)^2
  // / 125). CalcShipPower (FUN_00118446) counts the fleets whose star (+0xa) is this one, and a fleet of Satellites only with +0x18 0.
  if (!same && G.year > 2000) glx.stars.forEach((st, j) => {
    st.tOwner = -1; st.tPow = 0; st.tPow2 = 0;
    players.forEach((pl, i) => {
      let a = 0, b = 0;
      for (const f of pl.flt) { const d = pl.plr.designs[f.design]; if (f.star !== j || !d || (d.cls === 3 && f.w18)) continue; const x = f.count * d.att; b += x; if (d.cls <= 1) a += x; }
      const sl = st.owner === i ? pl.plr.slots.find(q => q.star === j) : null;
      if (sl) b += Math.trunc(Math.trunc((sl.pop + 49) / 50) * Math.pow(Math.trunc(pl.plr.tech[2] / 100) + 1, 2) / 125);
      if (b > 0) { st.tOwner = i; st.tPow = a; st.tPow2 = b; }
    });
  });
  // the turn's own battles (DoBattleStage, the 2.0's FUN_0011d678): a record for each duel fought from a seed with the Amiga's generator
  // (rules-dos amigaRnd; js/rules-amiga.js duelSeed), numbered from 1 past every number in use (FUN_0011d648: its counter starts at 1,
  // data+0x2910, and steps over a number the file has), in the order fought. The record (0x168 + 0x38 per design; the attacker's
  // designs with ships there, then the holder's, each a copy of the player's design record as it was in the battle: its ships in
  // service before the losses of this duel and the later ones) is the one ho2-write.js writes for a PC, big-endian, the seed a long
  // at +0xae (the 2.0's +0xae from the clock, @11db2e). Each side's view of the star (MakeResultMessages @11f53e) gets the year, the
  // winner (+0x14) and the record's number (+0x28). A remake duel fought otherwise (no seed: the remake's own draws) gets no record,
  // as the original's review couldn't fight it again.
  const battles = [], nums = new Map();
  if (!le && G.year > 2000) {
    const used = new Set(((keep.battles || []).map(b => b.ver))), kept = !!keep.le === !!le;
    if (!kept) used.clear();
    const duels = G.battles.filter(r => r.year === G.year && r.n20 == null && r.sides && r.sides.length === 2 && r.re && r.re.seed != null && r.re.gen === 'amiga');
    const lost = duels.map(r => r.re.ships.map((q, k) => q.map(([id, m], j) => [id, m - (r.re.left ? r.re.left[k][j] : 0)])));
    let no = 1;
    duels.forEach((r, x) => {
      const X = r.re, n = X.ships[0].length + X.ships[1].length; if (n > 40 || X.ships.some((q, k) => q.some(([id]) => !G.players[r.sides[k]].designs.find(d => d.id === id)))) return;
      while (used.has(no)) no++;
      const b = new Uint8Array(0x168 + 0x38 * n), w = writer(b, false), win = r.survivors[r.sides[1]] > 0 || (r.planetOwner >= 0 && !r.planetDied) ? r.sides[1] : r.survivors[r.sides[0]] > 0 ? r.sides[0] : -1;
      w.w(0, own(r.sides[0])); w.w(2, own(r.sides[1])); X.ships.forEach((q, k) => w.w(4 + 2 * k, q.reduce((a, e) => a + e[1], 0)));
      w.l(0xa8, X.php || 0); w.w(0xac, X.pW || 0); w.l(0xae, X.seed | 0); w.w(0xb2, r.star); w.l(0xb4, r.year); w.l(0xb8, X.debris || 0); w.w(0xbc, own(win));
      w.l(0x10e, X.php > 0 ? Math.round(r.pop1 * 1000) : 0); w.w(0x112, X.rounds || 0); w.w(0x114, X.ships[0].length); w.w(0x116, n);
      let i = 0; X.ships.forEach((q, k) => q.forEach(([id, m], j) => {
        const pl = players[own(r.sides[k])], pr = G.players[r.sides[k]], live = pr.designs.filter(d => !d.scrapped).slice(0, 20), di = live.findIndex(d => d.id === id);
        w.w((k ? 0x58 : 8) + 2 * i, m); w.w(0xbe + 2 * i, X.left ? X.left[k][j] : 0); w.w(0x118 + 2 * i, Math.max(0, di));
        const d = di >= 0 ? pl.plr.designs[di] : null, o = 0x168 + 0x38 * i;
        if (d) {
          // (the ships of this design lost in this duel and the turn's later ones: in service still as this one began)
          let back = 0; for (let y = x; y < duels.length; y++) duels[y].sides.forEach((q2, kk) => { if (q2 === r.sides[k]) for (const [id2, m2] of lost[y][kk]) if (id2 === id) back += m2; });
          [d.cls, d.R, d.V, d.W, d.S, d.M].forEach((v, q2) => w.w(o + 2 * q2, v));
          w.l(o + 0xc, d.c0c); w.l(o + 0x10, d.c10); w.l(o + 0x14, d.c14); w.l(o + 0x18, d.att); w.w(o + 0x1c, d.built); w.w(o + 0x1e, d.w1e + back); w.w(o + 0x20, d.w20); w.l(o + 0x22, d.l22);
          w.w(o + 0x26, d.scrap); w.str(o + 0x28, 16, d.name);
        }
        i++;
      }));
      // (+0x118, each design's number in its owner's list: DoBattleStage writes every design's, the attacker's from 0 and then the holder's
      // after the attacker's, and takes those with no ships there out by moving the rest down (FUN_00112f14), which leaves the last place
      // as it was: so past the list the record holds the numbers left behind, as the original's do: DEMARS's of 2050 has 0, 0, 2, 3, 3)
      { const idx = Array(40).fill(0), cnt = Array(40).fill(0); let tot = 0;
        X.ships.forEach((q, k) => {
          const pr = G.players[r.sides[k]], live = pr.designs.filter(d => !d.scrapped).slice(0, 20), from = tot;
          live.forEach((d, j) => { if (from + j < 40) { idx[from + j] = j; cnt[from + j] = (q.find(e => e[0] === d.id) || [0, 0])[1]; } });
          tot = Math.min(40, from + live.length);
          for (let z = from; z < tot; z++) if (!cnt[z]) { idx.copyWithin(z, z + 1, tot); cnt.copyWithin(z, z + 1, tot); cnt[tot - 1] = 0; tot--; z--; }
        });
        for (let z = n; z < 40; z++) w.w(0x118 + 2 * z, idx[z]); }
      battles.push({ ver: no, body: b }); used.add(no); nums.set(r, no);
    });
    // (the views: MakeResultMessages gives each side's view of the star the year, the winner and the record's number for every duel, in
    // the order fought; they stay until the next battle there (DEMARS's views of Gedi still held 2050's winner in 2070))
    for (const r of G.battles.filter(r => r.year === G.year && r.n20 == null && r.sides && r.sides.length === 2)) {
      const win = r.survivors[r.sides[1]] > 0 || (r.planetOwner >= 0 && !r.planetDied) ? r.sides[1] : r.survivors[r.sides[0]] > 0 ? r.sides[0] : -1;
      for (const q of r.sides) { const v = players[own(q)] && players[own(q)].vue[r.star]; if (v) { v.battleYear = r.year; v.battleWinner = own(win); v.battleNo = nums.get(r) || 0; } }
    }
  }
  // the people's reports after a turn played here: the file's as they were, then the turn's (js/gamefile20.js reportsAfter)
  if (!le && !same && G.year > 2000) order.forEach((p, i) => { if (p.human || (p.reportLog || []).concat(p.inbox || []).length) reportsAfter(HO, G, p, players[i].plr, own, (id) => { const r = G.battles.find(b => b.id === id); return r ? nums.get(r) || r.n20 || 0 : 0; }); });
  return { le: false, name: G.galaxyName || 'Galaxy', gms, glx, players, battles };
}
// the decoded records -> bytes (the Amiga's layout; le: a PC's)
function writeGMS(g, le) {
  const b = new Uint8Array(0x61a), w = writer(b, le);
  w.w(0, g.players); w.w(2, g.humanRoom); w.w(4, g.humans); w.w(6, g.computers); w.l(8, g.year); w.w(0xc, g.w0c); w.w(0xe, g.winner); w.l(0x10, g.winYear); w.w(0x14, g.w14);
  g.names.forEach((n, i) => w.str(0x16 + 16 * i, 16, n));
  b.set(g.b156.slice(0, 180), 0x156);
  for (let i = 0; i < 20; i++) {
    w.w(0x20a + 2 * i, le && g.iconSet[i] === 20 ? 500 : g.iconSet[i]); w.l(0x232 + 4 * i, g.doneYear[i]); w.w(0x282 + 2 * i, g.status[i]); w.w(0x2aa + 2 * i, g.w2aa[i]);
    w.w(0x2d2 + 2 * i, g.face[i]); w.w(0x2fa + 2 * i, g.start[i]); w.w(0x322 + 2 * i, g.poll[i]);
    if (!g.cmpFlat) for (let k = 0; k < 9; k++) w.l(0x34a + 4 * (20 * k + i), g.cmp[i][k]);
  }
  if (g.cmpFlat) g.cmpFlat.forEach((v, j) => w.l(0x34a + 4 * j, v)); // (as read, in the file's year)
  return b;
}
function writeGLX(g, le) {
  const size = le ? 0x21 : 0x22, b = new Uint8Array(0x3a + size * g.stars.length), w = writer(b, le);
  w.w(0, g.version); w.w(2, g.stars.length); w.w(4, g.S); w.w(6, g.shape); w.w(8, g.density); w.w(0xa, g.size); w.w(0xc, g.iq);
  g.homes.forEach((h, i) => w.w(0xe + 2 * i, h)); w.l(0x36, b.length);
  g.stars.forEach((s, i) => {
    const o = 0x3a + size * i;
    w.w(o, s.temp); w.w(o + 2, s.grav); w.w(o + 4, s.owner); w.l(o + 6, s.metal); w.w(o + 0xa, s.x); w.w(o + 0xc, s.y); w.w(o + 0xe, s.tOwner); w.l(o + 0x10, s.tPow); w.l(o + 0x14, s.tPow2);
    w.str(o + 0x18, size - 0x18, s.name);
  });
  return b;
}
function writePLR(p, le) {
  const rep = le ? 0x31 : 0x32, base = 0x4d4 + 50 * rep, b = new Uint8Array(base + 0x5a + 0x30 * p.slotRoom), w = writer(b, le);
  w.l(0, p.money); w.l(4, p.moneyKept); w.l(8, p.income); w.l(0xc, p.incomeKept); w.l(0x10, p.metal); w.l(0x14, p.l14); w.l(0x18, p.metalKept); w.l(0x1c, p.interest);
  w.w(0x20, p.nSlots); w.w(0x22, p.slotRoom); w.w(0x24, p.nFleets); w.w(0x26, p.fleetRoom); w.w(0x28, p.homeT); w.w(0x2a, p.homeG);
  p.tech.forEach((v, i) => w.w(0x2c + 2 * i, v)); p.talloc.forEach((v, i) => w.w(0x36 + 2 * i, v)); w.w(0x40, p.w40); w.w(0x42, p.nDesigns);
  p.designs.forEach((d, i) => {
    const o = 0x44 + 0x38 * i;
    [d.cls, d.R, d.V, d.W, d.S, d.M].forEach((v, k) => w.w(o + 2 * k, v));
    w.l(o + 0xc, d.c0c); w.l(o + 0x10, d.c10); w.l(o + 0x14, d.c14); w.l(o + 0x18, d.att); w.w(o + 0x1c, d.built); w.w(o + 0x1e, d.w1e); w.w(o + 0x20, d.w20); w.l(o + 0x22, d.l22);
    w.w(o + 0x26, d.scrap); w.str(o + 0x28, 16, d.name);
  });
  w.w(0x4a4, p.ai.rebuild); w.w(0x4a6, p.ai.upfront); w.w(0x4a8, p.ai.addl); w.l(0x4aa, p.ai.reqInc); p.ai.words.forEach((v, i) => w.w(0x4ae + 2 * i, v));
  w.w(0x4d2, p.nReports);
  if (p.reports) p.reports.forEach((r, i) => {
    const o = 0x4d4 + rep * i;
    b.set(r.raw.slice(0, rep), o);
    w.w(o, r.code + (le ? 1000 : 0)); w.w(o + 2, r.w2); w.l(o + 4, r.l4);
    if (!TEXT_REPORTS.includes(r.code)) r.words.forEach((v, k) => w.w(o + 8 + 2 * k, v));
    // "The game has been updated to the year …" (code 10): DOS 2.0 writes the year as a word at +2 (its MILKYWAY.HO!), the Amiga reads
    // a long at +4 (FUN_0010ecd8), so a report crossing between the two has its year moved. The other codes are copied as they are.
    if (r.code === 10 && p.repLE != null && p.repLE !== le) {
      const year = p.repLE ? r.w2 : (r.l4 || r.w2);
      // (to the Amiga both, as its 2.1 writes them: the 2.0 reads the word, the 2.1 the long)
      if (le) { w.w(o + 2, year); w.l(o + 4, 0); } else { w.w(o + 2, year); w.l(o + 4, year); }
    }
  });
  else { w.w(0x4d4, le ? 1000 : 0); w.w(0x4d4 + rep, le ? 1001 : 1); } // the two credits (CreatePlayer)
  p.e98.forEach((v, i) => w.w(base + 2 * i, v)); b.set(p.eec.slice(0, 6), base + 0x54);
  p.slots.forEach((s, i) => {
    const o = base + 0x5a + 0x30 * i;
    w.w(o, s.share); w.w(o + 2, s.T); w.w(o + 4, s.X); w.w(o + 6, s.S); w.l(o + 8, s.income); w.l(o + 0xc, s.pop); w.w(o + 0x10, s.w10);
    w.w(o + 0x12, le ? AMIGA_TO_PC[s.pic & 15] : s.pic); w.l(o + 0x14, s.sink); w.l(o + 0x18, s.paid); w.l(o + 0x1c, s.paidMetal);
    s.qd.forEach((v, k) => w.w(o + 0x20 + 2 * k, v)); s.qn.forEach((v, k) => w.w(o + 0x26 + 2 * k, v)); w.w(o + 0x2c, s.star); w.w(o + 0x2e, s.w2e);
  });
  return b;
}
function writeFLT(list, room, le) {
  const b = new Uint8Array(0x1a * Math.max(room, list.length)), w = writer(b, le);
  list.forEach((f, i) => { const o = 0x1a * i; [f.design, f.count, f.used, f.colonists, f.w8, f.star, f.next, f.leg, f.legTurns, f.dest, f.stops, f.turns, f.w18].forEach((v, k) => w.w(o + 2 * k, v)); });
  return b;
}
// the Amiga's icon numbers against a PC's (FUN_0010b1b2: a PC's less 0x261 below 2000, 0x63b below 2500, else 0x81b)
const iconToPC = (v) => v < 0x195 ? v + 0x261 : v < 0x1a9 ? v + 0x63b : v + 0x81b;
function writeVUE(list, le) {
  const b = new Uint8Array(0x32 * list.length), w = writer(b, le);
  list.forEach((v, i) => {
    const o = 0x32 * i;
    w.l(o, v.explored); w.w(o + 4, v.grav); w.w(o + 6, v.temp); w.l(o + 8, v.metal); w.w(o + 0xc, le ? AMIGA_TO_PC[v.pic & 15] : v.pic); w.w(o + 0xe, le ? iconToPC(v.icon) : v.icon);
    w.l(o + 0x10, v.battleYear); w.w(o + 0x14, v.battleWinner); w.l(o + 0x16, v.e16); w.l(o + 0x1a, v.e1a); w.l(o + 0x1e, v.e1e); w.l(o + 0x22, v.e22);
    w.w(o + 0x26, v.owner); w.w(o + 0x28, v.battleNo); w.l(o + 0x2a, v.pop); w.w(o + 0x2e, v.ships); w.w(o + 0x30, v.sel);
  });
  return b;
}
// a remake game -> the bytes of a game file the original opens (opts.pc: a DOS / Windows file, else the Amiga's)
function fromGame(HO, G, opts) {
  V21R = v21Of(G.rules);
  try { return fromGame1(HO, G, opts); } finally { V21R = null; }
}
function fromGame1(HO, G, opts) {
  const le = !!(opts && opts.pc), F = fromRemake(HO, G, le);
  const name = new Uint8Array(F.name.length + 1); for (let i = 0; i < F.name.length; i++) name[i] = F.name.charCodeAt(i) & 0xff;
  const recs = [{ tag: 'GNM', ver: 1, name: 'GlxName', body: name }, { tag: 'GMS', ver: 1, name: 'Game Status', body: writeGMS(F.gms, le) }, { tag: 'GLX', ver: 1, name: 'Galaxy', body: writeGLX(F.glx, le) }];
  F.players.forEach((P, i) => {
    recs.push({ tag: 'PLR', ver: 1000 + i, name: 'Player', body: writePLR(P.plr, le) });
    // (the record holds the program's whole block of fleets, which grows by steps and isn't shrunk: kept in the year it was read)
    const kf = (G.fromFile && G.fromFile.keep) || {};
    // (and what the program left in the unused slots, bytes of old fleets)
    const old = kf.fltSlots && kf.year === G.year && !!kf.le === le ? kf.fltSlots[i] || [] : [];
    const body = writeFLT(P.flt, Math.max(P.plr.fleetRoom, old.length / 0x1a | 0), le);
    for (let k = 0x1a * P.flt.length; k < old.length && k < body.length; k++) body[k] = old[k];
    recs.push({ tag: 'FLT', ver: 1000 + i, name: 'Fleet', body });
    recs.push({ tag: 'VUE', ver: 1000 + i, name: 'View', body: writeVUE(P.vue, le) });
  });
  // the battles to review: as read, and the turn's own (fromRemake)
  const keep = (G.fromFile && G.fromFile.keep) || {};
  // (the program keeps a battle's record in the file after its year: DEMARS's of 2050 was still there in 2080, FS-UAE 24 Dec 2026)
  if (keep.battles && !!keep.le === le) for (const b of keep.battles) recs.push({ tag: 'BTL', ver: b.ver, name: 'Battle', body: Uint8Array.from(b.body) });
  for (const b of F.battles || []) recs.push({ tag: 'BTL', ver: b.ver, name: 'Battle', body: b.body });
  return build(le, recs);
}

// ---------- play by mail: Datei > Aufteilen and Vereinen (the Amiga 2.1; Briefspiel.dok on its disk) ----------
// Aufteilen (FUN_00127760): for each person (the computers come first), a file "<n><the game's file name>" ("%ld%s", data 0x2038bc;
// 2MULTI.HO! for MULTI.HO! with two computers): GNM (not the game's: the file's name up to its first '.', "MULTI"), GMS (the first person's done-year, +0x232, written as 1990), GLX, the person's
// own PLR, FLT and VUE, and the battles that person can review (a view's +0x28; a report's battle: codes 9 and 0x23 the long at +4,
// 0x21 and 0x22 the word at +0xc). Byte for byte the records the program writes; the order is the program's.
// -> [{ n, name, bytes }]. The program asks for 300,000 bytes free on the disk first (string 30); a browser has no such limit.
function split(buf, fileName) {
  const F = parse(buf); if (F.le) throw new Error('Aufteilen is the Amiga\u2019s: this is a PC file');
  const rec = (tag, ver) => F.records.find(x => x.tag === tag && x.ver === ver);
  const gms = rec('GMS', 1), r = reader(gms.body, false), nP = r.w(0), nC = r.w(6), out = [];
  for (let n = nC; n < nP; n++) {
    const body = gms.body.slice(); writer(body, false).l(0x232 + 4 * nC, 1990);
    const base = String(fileName || '').split('.')[0], gnm = new Uint8Array(base.length + 1);
    for (let i = 0; i < base.length; i++) gnm[i] = base.charCodeAt(i) & 0xff;
    const recs = [{ tag: 'GNM', ver: 1, name: 'GlxName', body: gnm }, { tag: 'GMS', ver: 1, name: 'Game Status', body }, rec('GLX', 1),
      rec('PLR', 1000 + n), rec('FLT', 1000 + n), rec('VUE', 1000 + n)].filter(Boolean);
    const want = [], vue = rec('VUE', 1000 + n), plr = rec('PLR', 1000 + n), nStars = reader(rec('GLX', 1).body, false).w(2);
    if (vue) { const v = reader(vue.body, false); for (let j = 0; j < nStars; j++) { const b = v.w(0x32 * j + 0x28); if (b) want.push(b); } }
    if (plr) {
      const p = reader(plr.body, false);
      for (let i = 0; i < p.w(0x4d2); i++) {
        const o = 0x4d4 + 0x32 * i, code = p.w(o);
        const b = code === 9 || code === 0x23 ? p.l(o + 4) : code === 0x21 || code === 0x22 ? p.w(o + 0xc) : 0;
        if (b) want.push(b & 0xffff);
      }
    }
    for (const b of want) { const x = rec('BTL', b); if (x && !recs.includes(x)) recs.push(x); }
    out.push({ n, name: n + String(fileName || ''), bytes: build(false, recs) });
  }
  return out;
}
// Vereinen (FUN_00127b7c): for each person, the file "<n><name>" if there is one, taken only when it has the same number of players
// and every player's name the same, and its done-year for that person (+0x232) is no older than the game's and not before the year
// the game was opened in; then the person's PLR, FLT and VUE, done-year and +0x282 come into the game, and the game is written again.
// files: { n: bytes }. -> { bytes, joined: [n...] }
function join(buf, files) {
  const F = parse(buf); if (F.le) throw new Error('Vereinen is the Amiga\u2019s: this is a PC file');
  const recs = F.records.map(x => Object.assign({}, x, { body: x.body.slice() }));
  const gms = recs.find(x => x.tag === 'GMS'), r = reader(gms.body, false), w = writer(gms.body, false);
  const nP = r.w(0), nC = r.w(6), year = r.l(8), joined = [];
  for (let n = nC; n < nP; n++) {
    if (!files || !files[n]) continue;
    let E; try { E = parse(files[n]); } catch (e) { continue; }
    const g2 = E.records.find(x => x.tag === 'GMS' && x.ver === 1); if (E.le || !g2) continue;
    const r2 = reader(g2.body, false);
    if (r2.w(0) !== nP) continue;
    let same = true; for (let i = 0; i < nP && same; i++) same = r2.str(0x16 + 16 * i, 16) === r.str(0x16 + 16 * i, 16);
    const done = r2.l(0x232 + 4 * n);
    if (!same || done < r.l(0x232 + 4 * n) || done < year) continue;
    const mine = ['PLR', 'FLT', 'VUE'].map(t => E.records.find(x => x.tag === t && x.ver === 1000 + n));
    if (mine.some(x => !x)) continue; // (FUN_0010a7d0 reads all three or none: string 52)
    for (const x of mine) { const i = recs.findIndex(y => y.tag === x.tag && y.ver === x.ver); const c = Object.assign({}, x, { body: x.body.slice() }); if (i >= 0) recs[i] = c; else recs.push(c); }
    w.l(0x232 + 4 * n, done); w.w(0x282 + 2 * n, r2.w(0x282 + 2 * n));
    joined.push(n);
  }
  return { bytes: build(false, recs), joined };
}
// The batch run at start-up, the tool types BATCH=ON and FORCE=ON (0x1005ca; "HO! MULTI.HO! BATCH=AN FORCE=AN" in Briefspiel.dok's
// nightly script): Vereinen, save; then, if FORCE or every person's done-year has reached the game's year, the turn and Aufteilen.
// turn(bytes) -> bytes plays the turn (the remake's: tools/ho-batch.js). -> { bytes, joined, played, files }
function batch(buf, files, fileName, turn, force) {
  const J = join(buf, files), F = parse(J.bytes), g = F.records.find(x => x.tag === 'GMS'), r = reader(g.body, false);
  const nP = r.w(0), nC = r.w(6), year = r.l(8);
  let all = true; for (let n = nC; n < nP; n++) if (r.l(0x232 + 4 * n) < year) all = false;
  if (!force && !all) return { bytes: J.bytes, joined: J.joined, played: false, files: [] };
  const after = turn(J.bytes);
  return { bytes: after, joined: J.joined, played: true, files: split(after, fileName) };
}

const api = { parse, build, decode, toGame, noNames, fromGame, fromRemake, cipher, planetType, split, join, batch, PC_TO_AMIGA, AMIGA_TO_PC, readGMS, readGLX, readPLR, readFLT, readVUE };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.HOGameFile20 = api;
})(this);
