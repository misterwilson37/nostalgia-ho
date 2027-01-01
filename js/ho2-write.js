// A game of the remake as a saved game the original program opens: DOS and Windows 3.1's 2.0 (NAME.HO!), Mac 1.2 and 2.0.1 (js/ho-mac-save.js puts the
// records in the Mac's shape), and Mac 3.0.1 and 4.0.5 (js/ho3-save.js and js/ho4-save.js write theirs; this keeps the original's and lays the disk). The way back from js/ho2-save.js, whose fields these are; docs/game-file-20.md, "There and back".
//
// Nothing the file holds may be lost on the way. A game read from an original's file keeps that file with it (G.file20, packed). To write it again the file is read
// again as it was, the game then and the game now are both put into records, and every field that is the same in the two keeps what the file had: what
// the remake doesn't use (the players' own settings, spare bytes) and what the program worked out its own way. What the remake changed is
// written from the game. A row (a ship type, a fleet, a colony, a report) is matched with its own old row, wherever it has moved. A game not touched
// since is the file itself again, byte for byte.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./engine.js'), require('./ho2-save.js'), require('./ho-mac-save.js'), require('./ho3-save.js'), require('./ho4-save.js'));
  else root.HO2WRITE = make(root.HO, root.HO2SAVE, root.HOMACSAVE, root.HO3SAVE, root.HO4SAVE);
})(typeof window !== 'undefined' ? window : globalThis, function (HO, HO2, MAC, HO3, HO4) {
'use strict';
const { TECHS, TYPES } = HO2, trunc = Math.trunc, D = () => HO.RULESETS.dos;
const KINDS = { dos: 'dos', 12: 'mac12', mac20: 'mac20', 301: 'mac301', mac405: 'mac405', 405: 'win405' }; // the rulesets whose program's file this writes
const STARTS = ['novice', 'beginner', 'normal', 'advanced', 'expert'], SHAPES = ['circle', 'random', 'ring', 'spiral', 'grid'], SIZES = ['small', 'medium', 'large', 'xl', 'huge'];

// ---------- letters ----------
let table = null;
const macCode = (c) => { if (!table) { const d = new TextDecoder('macintosh'); table = new Map(); for (let i = 128; i < 256; i++) table.set(d.decode(new Uint8Array([i])), i); } const n = c.codePointAt(0); return n < 128 ? n : table.get(c) || 63; };
const leftNames = (p, L) => (p.oldNames || []).slice(0, 20 - L.length);
class Out { // a record, as the PC keeps it
  constructor(n, mac) { this.b = new HO2.Bytes(n); this.d = this.b.dv; this.mac = mac; }
  w(o, v) { this.d.setInt16(o, v | 0, true); } l(o, v) { this.d.setInt32(o, v | 0, true); }
  s(o, n, t) { this.b.fill(0, o, o + n); [...String(t || '')].slice(0, n - 1).forEach((c, i) => { this.b[o + i] = this.mac ? macCode(c) : c.charCodeAt(0) < 256 ? c.charCodeAt(0) : 63; }); }
}

// ---------- a report back into its record: [code, the word +2, the long +4, the spare bytes: words, or a text] ----------
const digits = (t) => { const k = /K$/.test(t) ? 1000 : 1; return (+String(t).replace(/[^\d]/g, '') || 0) * k; };
function recordOf(G, p, m, N, bid) {
  const t = String(m.text || ''), rs = HO.rules(G), st = m.star != null ? m.star : -1; let r;
  const who = (x) => { let q = null; for (const y of G.players) if (x.startsWith(y.name) && (!q || y.name.length > q.name.length)) q = y; return q ? N[q.id] : 0; };
  const star = (x) => { const s = G.stars.find(y => y.name === x); return s ? s.id : st; };
  // (a fleet's words: the reports of the 1.2F are in French, as its MakeFleetDescription writes them; the remake keeps the English and translates it on the screen)
  const label = (x) => { const n = /^one /.test(x) ? 1 : parseInt(x, 10) || 0; if (rs.fileText) for (const d of p.designs) if (rs.shipsDesc(G, d, n) === x) return rs.fileText(d, n); return x; };
  const battle = m.battle != null && bid(m.battle) != null ? bid(m.battle) : null;
  const wi = rs.welcome.findIndex(w => w[0] === t); if (wi >= 0 && wi < 2) return [1000 + wi, 0, 0, null];
  if ((r = / Technology has reached level (\d+)\.$/.exec(t)) && m.tech) return [1002 + TECHS.indexOf(m.tech), +r[1], 0, null];
  if ((r = /^The game has been updated to the year (\d+)\.$/.exec(t))) return [1010, +r[1], 0, null];
  if (/^You have abandoned /.test(t)) return [1007, st, 0, null];
  if ((r = /^(.*) destroyed your colony at /.exec(t))) return [1009, st, battle || 0, battle == null ? null : [who(r[1]), 0, battle]]; // (a meteor's gives no words: the ones that were there name someone)
  if (t === '' && m.star != null) return [1059, st, 0, null]; // (1.2's meteor report, rules-12.js)
  if (/ is not receiving sufficient funds to support itself\.$/.test(t)) return [1011, st, 0, null];
  if (/^Warning: you are terraforming /.test(t)) return [1013, st, 0, null];
  if (/^You have completely terraformed /.test(t)) return [1014, st, 0, null];
  if ((r = /^Your fleet of (.*) at .* has been scrapped for (.*) metal\.$/.exec(t))) return [1016, st, digits(r[2]), label(r[1])];
  if ((r = /^Your [“`"](.*)[”'’"] ship type has been scrapped\. (\d+) .* for (.*) metal\.$/.exec(t))) return [1017, +r[2], digits(r[3]), r[1]];
  if (/^You have ships queued at .* but have no money/.test(t)) return [1018, st, 0, null];
  if ((r = /^Built (.*) at ([^ ]+)\.$/.exec(t)) || (r = /^Built (.*) at (.*)\.$/.exec(t))) return [1019, st, 0, label(r[1])];
  if (/^You are spending money on shipbuilding at .* no ships queued\.$/.test(t)) return [1021, st, 0, null];
  if (/^You are spending money on shipbuilding at .* no metal available\.$/.test(t)) return [1022, st, 0, null];
  if ((r = /^Your (.*) can no longer reach (.*)\.$/.exec(t))) return [1023, star(r[2]), 0, label(r[1])];
  if ((r = /^Your fleet of (.*) has arrived at (.*)\.$/.exec(t))) return [1024, st, 0, label(r[1])];
  for (const a of G.stars) if (m.star === a.id && (r = new RegExp('^Your fleet of (.*) has stopped at ' + a.name.replace(/[^\w ]/g, '.') + ' on (?:the|its) way to (.*)\\.$').exec(t))) return [1025, 0, (a.id << 16) | (star(r[2]) & 0xffff), label(r[1])];
  if (/ has run out of metal\.$/.test(t)) return [1026, st, 0, null];
  if (/ has run out of metal\. You should probably abandon it\.$/.test(t)) return [1027, st, 0, null];
  if (/ has just become a profitable colony\.$/.test(t)) return [1028, st, 0, null];
  if (/^It’s a baby boom!/.test(t)) return [1029, st, 0, null];
  if (/ population growth rate has slowed\.$/.test(t)) return [1030, st, 0, null];
  if ((r = /^You have explored .*\. Gravity: (\d+)\.(\d\d)G\. Temp: (-?)(\d+)\.(\d)°F\. Metal: (.*)\.$/.exec(t))) { const T = (r[3] ? -1 : 1) * (+r[4] * 10 + +r[5]); return [1031, st, 0, [+r[1] * 100 + +r[2], rs.id === '12' ? Math.trunc((T - 324) * 5 / 9) : T, digits(r[6])]]; } // (1.2F's in °C)
  if (/^You have colonized /.test(t)) return [1032, st, 0, null];
  if ((r = /^You (won|lost) a battle at .*\. You lost (\d+) of your ships\. (.*) lost (\d+)\.$/.exec(t))) return [r[1] === 'won' ? 1033 : 1034, st, who(r[3]), [+r[2], +r[4], battle || 0]];
  if ((r = / successfully defended itself against an enemy attack from (.*)\.$/.exec(t))) return [1035, st, battle || 0, [who(r[1]), m.lost || 0, battle || 0]]; // (MakeResultMessages, Mac 2.0.1 @d285e, hands over the attacker and what the attacker's own report left after it: your ships lost, the battle)
  if ((r = /^You have recovered (.*) metal from the battle at /.exec(t))) return [1051, st, digits(r[1]), null];
  if ((r = /^(.*) metal has fallen onto .* from your recent battle\.$/.exec(t))) return [1052, st, digits(r[1]), null];
  if ((r = /^Oh no! (.*) people were killed when a heavy meteor shower /.exec(t))) return [1053, st, digits(r[1]), null];
  if (t === 'You have just been eliminated from the game.') return [1055, N[p.id], 0, null];
  if ((r = /^(.*) has just been eliminated from the game\.$/.exec(t))) return [1054, who(r[1]), 0, null];
  if (/^Congratulations! You have just won the game\.$/.test(t)) return [1057, N[p.id], 0, null];
  if ((r = /^(.*) has just won the game\.$/.exec(t))) return [1056, who(r[1]), 0, null];
  if (/^You are not spending any money on technology research\.$/.test(t)) return [1058, 0, 0, null];
  // Send Message: to the one it was for (he, she), and the sender's own copy
  const V = [['likes', 'like'], ['doesn’t like', 'don’t like'], ['likes', 'like'], ['doesn’t like', 'don’t like'], ['owns', 'own']];
  const about = (x, verb, k) => { const s = G.stars.find(y => y.name === x), q = x === 'you' ? p : G.players.find(y => y.name === x), i = V.findIndex(v => v[k] === verb); return s ? [i, s.id] : q ? [i + 2, N[q.id]] : null; };
  if ((r = /^(.*) sends a message saying (he|she) (likes|doesn’t like|owns) (.*)\.$/.exec(t))) { const a = about(r[4], r[3], 0); if (a) return [(r[2] === 'he' ? 1036 : 1041) + a[0], a[1], who(r[1]), null]; }
  if ((r = /^You sent a message to (.*) saying you (like|don’t like|own) (.*)\.$/.exec(t))) { const a = about(r[3], r[2], 1); if (a) return [1046 + a[0], a[1], who(r[1]), null]; }
  return null;
}

// ---------- the game's records ----------
// R0: the file's own records, for what is copied whole (reports by number, battles). -> { c: { GMS1, GLX1, PLR1000 … }, rows, warn }
function build(G, kind, R0, keptYear) {
  const mac = kind !== 'dos', c = {}, rows = {}, warn = [], rs = HO.rules(G), nP = G.players.length, nS = G.stars.length, start = G.year === 2000;
  // the program's players: a file's own places; else the computers first (New Game; the last places are the people's)
  const order = G.order20 && G.order20.length === nP ? G.order20.map((n, i) => [n, i]).sort((a, b) => a[0] - b[0]).map(x => x[1]) : G.players.filter(p => !p.human).concat(G.players.filter(p => p.human)).map(p => p.id);
  const N = {}; order.forEach((id, i) => { N[id] = i; }); const num = (id) => id == null || id < 0 || N[id] == null ? -1 : N[id];
  const P = order.map(id => G.players[id]), nC = P.filter(p => !p.human).length, live = (p) => p.designs.filter(d => !d.scrapped).slice(0, 20), att = (d) => HO.rules(G).shipPower(G, d); // (its own rating, 32 bits on the Mac: 23 Dec 2026)

  // the battles, numbered as the program numbers them: a file's keep their numbers
  const duels = (G.oldDuels || []).concat(G.battles).filter(r => r.sides && r.sides.length === 2), nums = new Map(); let next = mac ? 200 : 1;
  for (const k in R0 || {}) if (k.startsWith('BTL')) next = Math.max(next, +k.slice(3) + 1);
  for (const r of duels) if (r.n20 != null) { if (R0 && R0['BTL' + r.n20]) nums.set(r.id, r.n20); next = Math.max(next, r.n20 + 1); }
  // (the Mac numbers a battle at random, UniqueID, so a file's highest can stand near the top: then from the bottom, the first number free)
  const used = new Set(nums.values()), free = () => { if (next > 32000) for (next = mac ? 200 : 1; used.has(next);) next++; while (used.has(next)) next++; used.add(next); return next++; };
  for (const r of duels) if ((r.n20 == null || !(R0 && R0['BTL' + r.n20])) && r.re && r.re.seed != null && !!r.re.mac === mac /* (another program's generator: it would end otherwise) */ && r.year >= G.year - 500) {
    const X = r.re, n = X.ships[0].length + X.ships[1].length, L = X.ships.map((q, k) => q.map(([id, m]) => ({ d: G.players[r.sides[k]].designs.find(d => d.id === id), m }))); if (n > 40 || L.some(q => q.some(e => !e.d))) continue;
    const no = r.n20 != null && !used.has(r.n20) ? r.n20 : free();
    const o = new Out(0x168 + 56 * n, mac), win = r.survivors[r.sides[1]] > 0 || (r.planetOwner >= 0 && !r.planetDied) ? r.sides[1] : r.survivors[r.sides[0]] > 0 ? r.sides[0] : -1;
    o.w(0, num(r.sides[0])); o.w(2, num(r.sides[1])); L.forEach((q, k) => o.w(4 + 2 * k, q.reduce((a, e) => a + e.m, 0)));
    o.l(0xa8, X.php); o.w(0xac, X.pW); if (mac) o.l(0xae, X.seed); else { o.w(0xae, X.seed); o.w(0xb0, 0); } o.w(0xb2, r.star); o.l(0xb4, r.year); o.l(0xb8, X.debris || 0); o.w(0xbc, num(win));
    o.l(0x10e, X.php > 0 ? Math.round(r.pop1 * 1000) : 0); o.w(0x112, X.rounds || 0); o.w(0x114, L[0].length); o.w(0x116, n);
    let i = 0; L.forEach((q, k) => q.forEach((e, j) => {
      o.w((k ? 0x58 : 8) + 2 * i, e.m); o.w(0xbe + 2 * i, X.left ? X.left[k][j] : 0); o.w(0x118 + 2 * i, Math.max(0, live(G.players[r.sides[k]]).indexOf(e.d))); design(o, 0x168 + 56 * i, e.d, 0, -1); i++;
    }));
    c['BTL' + no] = o.b; nums.set(r.id, no);
  }
  function design(o, at, d, now, home) {
    const x = HO.designCost(G, d);
    [Math.max(0, TYPES.indexOf(d.type)), d.R, d.V, d.W, d.S, d.M].forEach((v, k) => o.w(at + 2 * k, v));
    o.l(at + 12, x.protoTotal); o.l(at + 16, x.money); o.l(at + 20, x.metal); o.l(at + 24, att(d)); o.w(at + 28, d.built || 0); o.w(at + 30, now); o.w(at + 32, home); o.l(at + 34, x.hp); o.w(at + 38, d.scrap301 ? 1 : 0); o.s(at + 40, 16, d.name);
  }

  // the header
  const S = new Out(0x61a, mac), done = (p) => p.human && G.done && G.done.includes(p.id), T = rs.compare ? HO.compareTable(G) : G.players.map(p => p.alive && !p.surrendered && !p.dying ? D().compare.values(G, p) : Array(9).fill(-1)); // (1.2 keeps the figures too, though it has no window for them)
  S.w(0, nP); S.w(2, 20 - nC); S.w(4, nP - nC); S.w(6, nC); S.l(8, G.year); S.w(0xc, G.year === 2000 ? 0xffff : 0); // (CreateGalaxy @e0004: -1 until the game is started, so that the program asks "… players. Start the game?" or about playing alone; 0 from then on)
  const won = G.wonFile != null ? G.wonFile : G.over && G.winner != null ? G.winner : -1; S.w(0xe, num(won)); S.l(0x10, won >= 0 ? G.winYear != null ? G.winYear : G.year : -1);
  for (let i = 0; i < 20; i++) {
    const p = P[i]; S.l(0x232 + 4 * i, 1990); S.w(0x282 + 2 * i, 1); S.w(0x2d2 + 2 * i, i); if (!p) continue;
    S.s(0x16 + 16 * i, 16, p.name); if (p.human) S.s(0x156 + 9 * i, 9, p.pw || ''); /* (the password: rs.login) */ S.w(0x20a + 2 * i, p.female ? 500 : 0); S.l(0x232 + 4 * i, p.human && p.doneTo > G.year ? p.doneTo : done(p) ? G.year : G.year - 10);
    S.w(0x282 + 2 * i, !p.alive || p.surrendered ? p.outYear || G.year - 10 : p.dying ? 5 : p.human && p.auto ? 3 : p.human && p.autoMark ? 2 /* (Auto Play: played by the computer, or only marked done) */ : 1); S.w(0x2d2 + 2 * i, p.face || 0); S.w(0x2fa + 2 * i, Math.max(0, STARTS.indexOf(p.start || p.skill || 'normal'))); S.w(0x322 + 2 * i, 900);
    if (!start) T[p.id].forEach((v, k) => S.l(0x34a + 4 * (20 * k + i), Math.round(v) + (k === 2 && v >= 0 ? 2 : 0) /* (the budget's rows: Savings and Technology count) */));
  }
  c.GMS1 = S.b;

  // the galaxy; each star's strongest-by-number player as the turn left it (NoteShipPowers, 1.2F @a4254)
  const X = new Out(0x3a + 33 * nS, mac), at = (p, s) => G.fleets.filter(f => f.owner === p.id && f.star === s.id && f.to == null && !(f.lost20 && f.sat)); // (lost20: FUN_10f0_085e leaves out satellites with anything in +0x18)
  const power = (p, s, types) => at(p, s).reduce((a, f) => a + HO.fleetDesigns(G, f).reduce((b, d) => b + (!types || types.includes(d.type) ? f.ships[d.id] * att(d) : 0), 0), 0);
  X.w(0, kind === 'mac12' ? 0x120 : 0x200); X.w(2, nS); X.w(4, Math.round(G.W * 2)); X.w(6, kind === 'mac12' ? 1 : SHAPES.indexOf(G.opts.shape) + 1 || 2); X.w(8, G.opts.density === 'sparse' ? 2 : 1); X.w(10, kind === 'mac12' ? 1 : SIZES.indexOf(G.opts.size) + 1 || 2);
  X.w(12, { dumb: 1, average: 2, smart: 3 }[G.opts.iq || (P[0] && P[0].iq)] || 2); X.l(0x36, 0x3a + (mac ? 34 : 33) * nS);
  const homes = P.map(p => p.homeStar != null ? p.homeStar : 0); for (const h of (G.homes20 || []).concat([...Array(nS).keys()])) if (homes.length < 20 && !homes.includes(h)) homes.push(h); while (homes.length < 20) homes.push(0);
  (G.order20 && G.homes20 ? G.homes20 : homes).forEach((h, i) => X.w(0xe + 2 * i, h));
  G.stars.forEach((s, i) => {
    const o = 0x3a + 33 * i; let own = -1, a = 0, b = 0;
    if (!start) P.forEach((p, k) => { const all = power(p, s) + (s.owner === p.id && s.ghost20 !== p.id ? D().planetPower(D().popU(s), p.tech.weapons) : 0); if (all > 0) { own = k; a = power(p, s, ['fighter', 'scout']); b = all; } });
    X.w(o, Math.round(s.t * 10)); X.w(o + 2, Math.round(s.g * 100)); X.w(o + 4, num(s.owner)); X.l(o + 6, Math.round(s.metal)); X.w(o + 10, Math.round(s.x10 != null ? s.x10 / 10 : s.x * 2)); X.w(o + 12, Math.round(s.y10 != null ? s.y10 / 10 : s.y * 2));
    X.w(o + 14, start ? 0 : own); X.l(o + 16, a); X.l(o + 20, b); X.s(o + 24, mac ? 10 : 9, s.name);
  });
  c.GLX1 = X.b;

  // the players
  P.forEach((p, i) => {
    const id = 1000 + i, L = live(p), slots = (p.slots20 ? p.slots20 : (p.colOrder || []).slice(0, -1).concat(['sav', 'tech']).concat((p.colOrder || []).slice(-1))).filter(k => typeof k !== 'number' || G.stars[k].owner === p.id);
    for (const s of HO.colonies(G, p.id)) if (!slots.includes(s.id)) slots.unshift(s.id);
    const mine = G.fleets.filter(f => f.owner === p.id && HO.fleetCount(f) > 0).reverse(), F = [], fk = []; // (newest first; satellites after the rest, NewFleet @110004)
    for (const f of mine.filter(f => !f.sat).concat(mine.filter(f => f.sat))) for (const did in f.ships) { // (one design a fleet)
      const d = L.find(x => x.id === +did), n = f.ships[did]; if (!d || !(n > 0)) continue;
      const stops = (f.to != null ? [f.to] : f.dest != null ? [f.dest] : []).concat(f.path || []), r = [L.indexOf(d), n, Math.max(0, Math.round(d.R - f.fuel)), d.type === 'colony' && f.colonists > 0 ? 1 : 0, f.scrap301 ? 1 : 0, f.to != null ? -1 : f.star, -1, 0, 0, -1, 0, 0, f.sat && f.lost20 || 0];
      if (stops.length) { // (GiveFleetPath @110d56: the next star, this leg, its turns, the last star, the whole way and its turns)
        const turns = (x) => Math.ceil(x / d.V - 1e-9), leg = f.to != null ? Math.round(f.dist) : HO.starDist(G, f.star, stops[0]); let way = leg, tt = f.to != null ? Math.max(1, turns(f.dist - f.prog)) : turns(leg); r[8] = tt;
        for (let k = 1; k < stops.length; k++) { const x = HO.starDist(G, stops[k - 1], stops[k]); way += x; tt += turns(x); }
        r[6] = stops[0]; r[7] = leg; r[9] = stops[stops.length - 1]; r[10] = way; r[11] = tt;
      }
      F.push(r); fk.push(f.id + (Object.keys(f.ships).length > 1 ? '.' + did : ''));
    }
    // (room for rows: the program's own is kept, a new game's is CreatePlayer's; its size and the record's must agree, NewFleet, ColonizeStar)
    const old = R0 && R0['PLR' + id], room = (at, n, least) => Math.max(n, least, old ? old.readInt16LE(at) : 0), sr = room(0x22, slots.length, 4), fr = room(0x26, F.length, 4);
    const o = new Out(0xec0 + 48 * sr, mac), chg = p.chg || {}, a = p.ai && p.ai.v12 ? p.ai : null;
    o.l(0, Math.round(p.savings)); o.l(4, Math.round(chg.money || 0)); o.l(8, Math.round(p.oInc || 0)); o.l(12, Math.round(chg.income || 0)); o.l(16, Math.round(p.metal)); o.l(20, Math.round(p.gain20 || 0)); o.l(24, Math.round(chg.metal || 0)); o.l(28, Math.round(p.oInterest || 0));
    o.w(0x20, slots.length); o.w(0x22, sr); o.w(0x24, F.length); o.w(0x26, fr); o.w(0x28, Math.round(p.homeT * 10)); o.w(0x2a, Math.round(p.homeG * 100));
    const tot = TECHS.reduce((x, k) => x + (p.talloc[k] || 0), 0); TECHS.forEach((k, j) => { o.w(0x2c + 2 * j, Math.round(p.tprog[k])); o.w(0x36 + 2 * j, tot > 0 ? Math.round((p.talloc[k] || 0) * (tot > 2 ? 1 : 1000)) : 0); });
    o.w(0x40, p.human && !start ? 1 : 0); // (1: who is out and who has won has been told, CheckEndGame @100702; the remake tells it in the turn)
    o.w(0x42, L.length); L.forEach((d, k) => design(o, 0x44 + 56 * k, d, G.fleets.reduce((x, f) => x + (f.owner === p.id && f.ships[d.id] || 0), 0), d.w20 != null ? d.w20 : homes[i]));
    leftNames(p, L).forEach((n, k) => o.s(0x44 + 56 * (L.length + k) + 40, 16, n)); // (the names scrapped types left behind: js/engine.js leaveName)
    // the computer's character, which the program draws for people too (SetCompAttrs @e20f6)
    const A = a || character(G, i), tw = A.tw; if (!a && p.def20) for (const lost of p.def20) HO.rules(G).metalDef20(A, !!lost); o.w(0x4a4, A.rebuild); o.w(0x4a6, A.upfront); o.w(0x4a8, A.addl); o.l(0x4aa, A.reqInc);
    [A.colDef, A.metalDef, tw.range, tw.speed, tw.weapons, tw.shields, tw.mini, A.attDom, A.defDom, A.aggr, A.style, A.metalF, A.saving, A.satShield].forEach((v, k) => o.w(0x4ae + 2 * k, v));
    reports(o, p);
    const box = (p.outbox || []).filter(m => m.code >= 0x40c && m.code <= 0x410).slice(0, 10); o.w(0xe6e, box.length);
    box.forEach((m, k) => { o.w(0xe70 + 8 * k, N[p.id]); o.w(0xe72 + 8 * k, num(m.to)); o.w(0xe74 + 8 * k, m.code === 0x40e || m.code === 0x40f ? num(m.a) : m.a); o.w(0xe76 + 8 * k, m.code); });
    slots.forEach((k, j) => {
      const q = 0xec0 + 48 * j; o.w(q + 46, 1);
      if (typeof k !== 'number') { o.w(q, Math.round(1000 * (k === 'sav' ? p.budget.savings : p.budget.tech) || 0)); o.w(q + 0x12, 5); o.w(q + 44, k === 'sav' ? -2 : -1); return; }
      const s = G.stars[k], b = D().bars20(s), Q = (s.queue || []).slice(0, 3);
      o.w(q, Math.round(1000 * (p.budget.col[k] || 0))); b.forEach((v, n) => o.w(q + 2 + 2 * n, v)); o.l(q + 8, Math.round(s.oInc || 0)); o.l(q + 12, D().popU(s)); o.w(q + 16, s.oStarve ? 1 : 0); o.w(q + 0x12, s.cls20 || 0);
      o.l(q + 0x14, Math.round(s.oSink != null ? s.oSink : 5000)); o.l(q + 0x18, Math.round(s.yard || 0)); o.l(q + 0x1c, Math.round(s.yardMetal || 0)); o.w(q + 44, k);
      for (let n = 0; n < 3; n++) { const e = Q[n], x = e ? L.findIndex(d => d.id === e.did) : -1; o.w(q + 0x20 + 2 * n, x); o.w(q + 0x26 + 2 * n, x >= 0 ? e.n : 0); }
    });
    c['PLR' + id] = o.b;
    const f = new Out(26 * fr, mac); F.forEach((r, k) => r.forEach((v, j) => f.w(26 * k + 2 * j, v))); c['FLT' + id] = f.b;
    // what the player knows (ExploreStar @a3b4c, MakeResultMessages @d2828, SetPlanetTypesForStar @a3806, CalcFleetsAtAllStars @11030a)
    const v = new Out(50 * nS, mac);
    G.stars.forEach((s, j) => {
      const q = 50 * j, k = p.know[j] || {}, x = k.x12 || {}, seen = !!k.explored, own = num(k.owner), by = x.by || 0, last = duels.filter(r => r.star === j && r.year === by && r.sides.includes(p.id) && nums.has(r.id)).pop();
      v.l(q, seen ? 2000 + 10 * Math.max(0, k.seen) : 0); if (seen) { v.w(q + 4, Math.round(k.g * 100)); v.w(q + 6, Math.round(k.t * 10)); v.l(q + 8, Math.round(k.metal)); }
      const poor = D().hab(p, s).gR > 256, person = (z) => 2000 + (G.players[z].female ? 500 : 0) + (G.players[z].face || 0); let pic, icon;
      if (seen && own === i) { const sl = s.oInc || 0; if (sl >= 0) { pic = 0; icon = 1000; } else if (!poor) { pic = 1; icon = 1001; } else { pic = 2; icon = k.metal < 100 ? 1003 : 1002; } if (p.female) icon += 500; }
      else if (own >= 0) { pic = 4; icon = person(k.owner); }
      else if (seen) { pic = 3; icon = !poor ? 1004 : k.metal < 100 ? 1006 : 1005; }
      else if (by < 2000) { pic = 5; icon = F.some(r => r[9] === j) ? 1008 : 1007; } else { pic = 4; icon = 1009; }
      v.w(q + 12, pic); v.w(q + 14, icon); v.l(q + 16, by);
      v.w(q + 20, last ? num(last.survivors[last.sides[1]] > 0 || (last.planetOwner >= 0 && !last.planetDied) ? last.sides[1] : last.survivors[last.sides[0]] > 0 ? last.sides[0] : -1) : -1);
      v.l(q + 22, x.e16 || 0); v.l(q + 26, x.e1a || 0); v.l(q + 30, x.e1e || 0); v.l(q + 34, x.e22 || 0); v.w(q + 38, own); v.w(q + 40, last ? nums.get(last.id) : 0); v.l(q + 42, x.pop || 0); v.w(q + 48, -1);
      const here = at(p, s); v.w(q + 46, here.reduce((n, g) => n + HO.fleetDesigns(G, g).reduce((z, d) => z + (d.type === 'satellite' ? g.ships[d.id] : 0), 0), 0) | (here.some(g => HO.fleetDesigns(G, g).some(d => d.type !== 'satellite')) ? 0x4000 : 0));
    });
    c['VUE' + id] = v.b;
    rows[i] = { designs: L.map(d => d.id), slots, fleets: fk };
  });

  // the list of reports: at 50 the last 40 move down and the new ones go after them, a report with no words of its own keeping the bytes that were there (AddNewMessage @131052)
  function reports(o, p) {
    const i = N[p.id], old = R0 && R0['PLR' + (1000 + i)], at = 0x4d4, sz = 49, same = keptYear === G.year, body = Array.from({ length: 50 }, (_, k) => old ? k : null); let n = 0; // (body: whose words each place still has, for the Mac's shape: a place in the file, or 'text' or 'words' written here)
    if (!p.human && !old && !(p.reportLog || []).concat(p.inbox || []).length) { o.w(0x4d2, 2); o.w(at, 1000); o.w(at + sz, 1001); return; } // (a computer of a game saved before 24 Dec 2026, which kept it none)
    if (old) { n = old.readInt16LE(0x4d2); o.b.set(old.subarray(at, at + 50 * sz), at); }
    for (const m of (p.reportLog || []).concat(p.inbox || [])) {
      if (m.r20 >= 0 && old) continue; if (m.r20 === -1 && old && same) continue; // (the file has it, or will tell it itself)
      const r = recordOf(G, p, m, N, (id) => nums.get(id)); if (!r) { warn.push(m.text); continue; }
      if (n === 50) { o.b.copyWithin(at, at + 10 * sz, at + 50 * sz); body.copyWithin(0, 10); n = 40; }
      if (r[3]) body[n] = typeof r[3] === 'string' ? 'text' : 'words';
      const q = at + sz * n++; o.w(q, r[0]); o.w(q + 2, r[1]); o.l(q + 4, r[2]);
      if (typeof r[3] === 'string') o.s(q + 8, 41, r[3]); else if (r[3]) r[3].forEach((v, k) => o.w(q + 8 + 2 * k, v));
    }
    o.w(0x4d2, n); o.b.body20 = body;
  }
  return { c, rows, warn, start, name: G.opts.galaxy || G.galaxyName || 'Milky Way' };
}
// a person's character, in SetCompAttrs's ranges for people, with draws of its own (the game's are not touched)
function character(G, i) {
  let s = ((G.stars[0].metal * 7919) ^ (0x9e3779b9 * (i + 1))) >>> 0; const R = (a, b) => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return a + (s >>> 8) % (b - a + 1); };
  return { rebuild: 1, upfront: R(15, 25), addl: R(15, 25), reqInc: R(33000, 37000), colDef: R(30, 70), metalDef: R(30, 70), attDom: R(150, 250), defDom: R(150, 250), aggr: R(3, 7), style: 1, metalF: R(25, 75), saving: 50, satShield: R(11, 13), tw: { range: 200, speed: 200, weapons: 200, shields: 200, mini: 200 } };
}

// ---------- what hasn't changed keeps what the file had ----------
const size = (f) => f === 'w' ? 2 : f === 'l' ? 4 : f[0] === 'x' ? +f.slice(1) : +f;
function keepField(now, p, was, q, raw, r, layout) {
  for (const f of layout) {
    const n = size(f), str = f !== 'w' && f !== 'l' && f[0] !== 'x'; let same = true;
    for (let k = 0; k < n && same; k++) { if (now[p + k] !== was[q + k]) same = false; if (str && !now[p + k]) break; }
    if (same) now.set(raw.subarray(r, r + n), p);
    p += n; q += n; r += n;
  }
}
// what the file had nothing in (build leaves a 0 there), but the game has now: never the file's
const apart = (a, b, o, n) => { for (let i = o; i < o + n; i++) b[i] = ~a[i]; };
function merge(A, B, raw) { // A the game now, B the game as it was read, raw the file
  const L = MAC.L, a = A.c, b = B.c, S = raw.GLX1.readInt16LE(2);
  if (B.start && !A.start) apart(a.GMS1, b.GMS1, 0x34a, 720);
  // (who holds each star, and with how much: the program counts them afresh every turn, so after one nothing there is the old file's)
  if (a.GMS1.readInt32LE(8) !== b.GMS1.readInt32LE(8)) for (let i = 0; i < S; i++) apart(a.GLX1, b.GLX1, 0x3a + 33 * i + 14, 10);
  keepField(a.GMS1, 0, b.GMS1, 0, raw.GMS1, 0, L.head); keepField(a.GLX1, 0, b.GLX1, 0, raw.GLX1, 0, L.galaxy);
  const star = L.star.slice(0, -1).concat('9'); for (let i = 0; i < S; i++) { const o = 0x3a + 33 * i; keepField(a.GLX1, o, b.GLX1, o, raw.GLX1, o, star); }
  for (const i in A.rows) {
    const id = 1000 + +i, [x, y, z] = [a, b, raw].map(k => k['PLR' + id]), n = A.rows[i], w = B.rows[i]; if (!z || !w) continue;
    const range = (from, to) => { const out = []; let at = 0; for (const f of L.player) { if (at >= from && at < to) out.push(f); at += size(f); } return out; };
    const each = (now, was, base, step, layout, X = x, Y = y, Z = z) => now.forEach((k, j) => { const h = was.indexOf(k); if (h >= 0) keepField(X, base + step * j, Y, base + step * h, Z, base + step * h, layout); });
    for (let k = y.readInt16LE(0xe6e); k < x.readInt16LE(0xe6e); k++) apart(x, y, 0xe70 + 8 * k, 8); // (a message more than there were)
    apart(x, y, 0x40, 2); // (the end is told already: the reader does what CheckEndGame does on opening, so the file's 0 would tell it twice)
    keepField(x, 0, y, 0, z, 0, range(0, 0x44)); each(n.designs, w.designs, 0x44, 56, L.design); keepField(x, 0x4a4, y, 0x4a4, z, 0x4a4, range(0x4a4, 0x4d2)); keepField(x, 0xe66, y, 0xe66, z, 0xe66, L.after); each(n.slots, w.slots, 0xec0, 48, L.slot);
    for (const [arr, was, base, step, X, Z] of [[n.designs, w.designs, 0x44, 56, x, z], [n.slots, w.slots, 0xec0, 48, x, z], [n.fleets, w.fleets, 0, 26, a['FLT' + id], raw['FLT' + id]]]) // (the spare rows after the last)
      if (Z && arr.length === was.length) { const o = base + step * arr.length, end = step === 56 ? 0x4a4 : Math.min(X.length, Z.length), left = step === 56 ? X.slice() : null; if (end > o) X.set(Z.subarray(o, end), o);
        if (left) for (let q = o + 40; q < end; q += 56) { const s = (b) => { const e = b.indexOf(0, q); return String(b.subarray(q, e < 0 || e > q + 16 ? q + 16 : e)); }; if (s(left) !== s(X)) X.set(left.subarray(q, q + 16), q); } } // (the names behind the list as they are now)
    if (raw['FLT' + id]) each(n.fleets, w.fleets, 0, 26, L.fleet, a['FLT' + id], b['FLT' + id], raw['FLT' + id]);
    if (raw['VUE' + id]) for (let s = 0; s < S; s++) { const x = a['VUE' + id], y = b['VUE' + id]; if (x.readInt32LE(50 * s) && !y.readInt32LE(50 * s)) apart(x, y, 50 * s + 4, 8); keepField(a['VUE' + id], 50 * s, b['VUE' + id], 50 * s, raw['VUE' + id], 50 * s, L.view); }
  }
}

// ---------- the file a game came from, kept with it ----------
const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const un64 = (t) => Uint8Array.from(atob(t), ch => ch.charCodeAt(0));
const pipe = async (u, T) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
// file: a .HO!'s bytes, or the Mac's file ({ name, type, creator, data, rsrc }); opts: what convert was given
async function keep(G, file, opts) {
  const mac = !(file instanceof Uint8Array), u = mac ? MAC.toMacBinary(file) : file;
  G.file20 = { kind: mac ? KINDS[G.rules] : 'dos', name: mac ? file.name : null, as: G.order20[0], who: opts && opts.name || null, z: b64(await pipe(u, new CompressionStream('deflate-raw'))) };
  if (mac && file.mate) G.file20.mate = { name: file.mate.name, z: b64(await pipe(MAC.toMacBinary(file.mate), new CompressionStream('deflate-raw'))) }; // (4.0.5's History)
  return G;
}
async function kept(G) {
  const k = G.file20; if (!k || k.kind !== KINDS[G.rules]) return null;
  const out = (z) => pipe(un64(z), new DecompressionStream('deflate-raw')), u = await out(k.z), f = k.kind === 'dos' ? null : (await MAC.files(u, k.name))[0]; if (k.mate) f.mate = (await MAC.files(await out(k.mate.z), k.mate.name))[0];
  const M = f && (k.kind === 'mac405' || k.kind === 'win405' ? { sh4: f.data, history: f.mate ? f.mate.data : null, name: f.name, rules: k.kind === 'win405' ? '405' : 'mac405' } : k.kind === 'mac301' ? { sh3: f.data, name: f.name } : MAC.records(f));
  const c = M && (M.sh3 || M.sh4) ? null : M ? M.records : HO2.chunks(u); // (read twice: the reader may not change what is kept)
  return { u, f, c, G: HO2.convert(M || u, { as: k.as, name: k.who }).G };
}
// ---------- a PC's file (FUN_0010a990's cipher as DOS has it: the last whole long word plain when the record's length divides by four) ----------
// Windows' own (FUN_1050_26e4) goes by GLOBALSIZE, which rounds a block up to 32 bytes, so its players, fleets and views are kept that long, and the last word of a galaxy (the end of the last star's
// name) is ciphered unless its length is a multiple of 32: opened there, a DOS galaxy may show "Vives:^½)". So each program gets its own.
function pcFile(c, name, win) {
  const parts = [], head = new Uint8Array(48), put = (b, o, t) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
  const list = [['GNM', 1, 'GlxName'], ['GMS', 1, 'Game Status'], ['GLX', 1, 'Galaxy']]; for (let i = 0; c['PLR' + (1000 + i)]; i++) list.push(['PLR', 1000 + i, 'Player'], ['FLT', 1000 + i, 'Fleet'], ['VUE', 1000 + i, 'View']);
  for (const k of Object.keys(c).filter(x => x.startsWith('BTL'))) list.push(['BTL', +k.slice(3), 'Battle']);
  put(head, 0, 'Spaceward Ho! v2.0 Game File\r\n\0\x1aHO!GAME\0'); new DataView(head.buffer).setUint32(0x2c, list.length, true); parts.push(head);
  const gn = new Uint8Array(name.length + 1); put(gn, 0, name);
  for (const [tag, id, word] of list) {
    let b = tag === 'GNM' ? gn : Uint8Array.from(c[tag + id]); if (win && /PLR|FLT|VUE/.test(tag)) { const w = new Uint8Array(b.length + 31 & ~31); w.set(b); b = w; }
    const h = new Uint8Array(28), d = new DataView(h.buffer), e = new DataView(b.buffer);
    put(h, 0, tag); d.setUint16(4, id, true); put(h, 6, word); d.setUint32(24, 28 + b.length, true);
    if (tag !== 'GNM' && tag !== 'BTL') { const key = (0x29bd5e3a - (id >= 1000 ? id - 1000 : 0) * 0x3d2) >>> 0, n = b.length % (win ? 32 : 4) ? b.length >> 2 : (b.length >> 2) - 1; for (let i = 0; i < n; i++) e.setUint32(4 * i, (e.getUint32(4 * i, true) ^ key) >>> 0, true);
      if (win && 4 * n < (b.length + 31 & ~31) - 4) for (let i = 4 * n; i < b.length; i++) b[i] ^= key >>> 8 * (i - 4 * n) & 255; } // (and what is left over past it: 1 Jan 2027)
    parts.push(h, b);
  }
  const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
}

// files as a zip, nothing packed: [[name, bytes]]
function zip(L) {
  const crc = (u) => { let c = -1; for (const x of u) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; }, parts = [], dir = []; let at = 0;
  const rec = (sig, name, u, sum, o) => { const c = o != null, b = new Uint8Array((c ? 46 : 30) + name.length), d = new DataView(b.buffer), s = c ? 6 : 4; d.setUint32(0, sig, true); if (c) d.setUint16(4, 20, true); d.setUint16(s, 20, true); d.setUint16(s + 2, 0x800, true); d.setUint16(s + 8, 0x21, true); d.setUint32(s + 10, sum, true); d.setUint32(s + 14, u.length, true); d.setUint32(s + 18, u.length, true); d.setUint16(s + 22, name.length, true); if (c) d.setUint32(42, o, true); b.set(name, c ? 46 : 30); return b; };
  for (const [n, u] of L) { const name = new TextEncoder().encode(n), sum = crc(u), h = rec(0x04034b50, name, u, sum); dir.push(rec(0x02014b50, name, u, sum, at)); parts.push(h, u); at += h.length + u.length; }
  const size = dir.reduce((a, b) => a + b.length, 0), end = new Uint8Array(22), e = new DataView(end.buffer); e.setUint32(0, 0x06054b50, true); e.setUint16(8, L.length, true); e.setUint16(10, L.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
  const out = new Uint8Array(at + size + 22); let o = 0; for (const p of parts.concat(dir, [end])) { out.set(p, o); o += p.length; } return out;
}

// a game -> { kind, name, bytes, warn, same }: a PC's NAME.HO!, or a Mac's as a disk image (opts.bin: MacBinary; opts.win: a .HO! for Windows, when the game wasn't one's already)
async function write(G, opts = {}) {
  const kind = KINDS[G.rules]; if (!kind) throw new Error('no original file for these rules');
  if (kind === 'mac301') { // (js/ho3-save.js: one data fork)
    const K = await kept(G), r = HO3.compose(G, K && { sh3: K.f.data, G: K.G }), base = String(G.opts.galaxy || 'Milky Way').replace(/[\\/:*?"<>|]+/g, '-'), f = { name: K ? K.f.name : base.slice(0, 31), type: HO3.TYPE, creator: HO3.CREATOR, data: r.data, rsrc: K ? K.f.rsrc : new Uint8Array(0) };
    return { kind, name: base + (opts.bin ? '.bin' : '.dsk'), bytes: opts.bin ? MAC.toMacBinary(f) : MAC.disk(f, base), file: f, warn: r.warn };
  }
  if (kind === 'win405') { // (the same two files, NAME.Ho! and "NAME History", side by side in a zip)
    const K = await kept(G), r = HO4.compose(G, K && { sh4: K.f.data, history: K.f.mate ? K.f.mate.data : null, G: K.G }), base = String(K ? K.f.name : G.opts.galaxy || 'Milky Way').replace(/[\\/:*?"<>|]+/g, '-'), none = new Uint8Array(0);
    const mate = r.history && { name: K && K.f.mate ? K.f.mate.name : base + ' History', type: '', creator: '', data: r.history, rsrc: none }, f = { name: base, type: '', creator: '', data: r.data, rsrc: none, mate };
    return { kind, name: base + '.zip', bytes: zip([[base + '.Ho!', r.data]].concat(mate ? [[mate.name, r.history]] : [])), file: f, warn: r.warn };
  }
  if (kind === 'mac405') { // (js/ho4-save.js: two files, the game and its History, which the program looks for in its own folder under the galaxy's name: CreateAndOrOpenHistoryFile @1408dc; not finding it, it begins an empty one)
    const K = await kept(G), r = HO4.compose(G, K && { sh4: K.f.data, history: K.f.mate ? K.f.mate.data : null, G: K.G }), base = String(G.opts.galaxy || 'Milky Way').replace(/[\\/:*?"<>|]+/g, '-'), old = K && K.f.mate, none = new Uint8Array(0);
    const f = { name: K ? K.f.name : base.slice(0, 31), type: HO4.TYPE, creator: HO4.CREATOR, data: r.data, rsrc: K ? K.f.rsrc : none }, mate = r.history && { name: old ? old.name : (String(G.opts.galaxy || 'Galaxy').slice(0, 31) + ' History').replace(/:/g, '-').slice(0, 31), type: HO4.HISTORY, creator: HO4.CREATOR, data: r.history, rsrc: old ? old.rsrc : none }; f.mate = mate;
    return { kind, name: base + (opts.bin ? '.bin' : '.dsk'), bytes: opts.bin ? MAC.toMacBinary(f) : MAC.disk(mate ? [f, mate] : f, base), file: f, warn: r.warn };
  }
  const K = await kept(G); if (K) K.G.players.forEach((p, i) => { if (G.players[i] && G.players[i].pw == null) delete p.pw; }); // (opened before the remake read passwords, or not joined yet: the file's own stays)
  const A = build(G, kind, K && K.c, K && K.G.year), c = A.c, warn = A.warn; let f, u;
  const B = K && build(K.G, kind, K.c, K.G.year), eq = (x, y) => x && y && x.length === y.length && x.every((v, i) => v === y[i]);
  if (K && Object.keys(c).length === Object.keys(B.c).length && Object.keys(c).every(k => eq(c[k], B.c[k]))) { u = K.u; f = K.f; } // (nothing done since: the file itself)
  else {
    if (K) { merge(A, B, K.c); for (const k in K.c) if (k.startsWith('BTL') && K.c[k].readInt32LE(0xb4) >= G.year - 500) c[k] = K.c[k]; } // (ExpungeOldBattles @a4e62)
    if (kind === 'dos') u = pcFile(c, A.name, opts.win || !!K && HO2.from(K.u) === 'win31'); else f = MAC.fromRecords(c, A.name, K && K.f);
  }
  const base = String(G.opts.galaxy || G.galaxyName || 'Milky Way').replace(/[\\/:*?"<>|]+/g, '-');
  if (kind === 'dos') return { kind, name: ((base.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 8)) || 'GALAXY') + '.HO!', bytes: u, warn };
  return { kind, name: base + (opts.bin ? '.bin' : '.dsk'), bytes: opts.bin ? MAC.toMacBinary(f) : MAC.disk(f, base /* (two disks of one name, made in the same second, the Finder takes for one) */), file: f, warn };
}
// A DOS file as Windows 2.0 has it once it has opened it: a file in Windows' own form, misread as Windows misreads it. DOS ciphers a record by its length, all but the last whole word of a length that is a multiple of four;
// Windows deciphers all but the last whole word of the memory block it is in (FUN_1050_26e4: GLOBALSIZE, 32 bytes at a time), so what DOS left plain at the end is scrambled: a player's last budget row (+0x2c, its star),
// when the rows are full and odd; their last fleet (+0x16, +0x18), when the list is full; the last star's view and the end of its name. clean: the same file with nothing scrambled (js/rules-dos.js FIXES20 dosFile)
function asWindows(u, clean) {
  return !byDos(u) ? u : misread(u, clean ? [] : null);
}
// the same for a file both programs have written in (a network of DOS and Windows PCs, 25 Dec 2026): each record by its own length, Windows' being whole blocks already; who: only these players' records (their numbers in the file), as
// the Windows PC reads its own person's before DOS works the turn out; nobody given, all of it
// has DOS written any of it? (Windows' records are whole blocks of 32 bytes)
function byDos(u) {
  const f = HO2.from(u); if (f !== 'win31') return f === 'dos'; const c = HO2.chunks(u); return Object.keys(c).some(k => /^(PLR|FLT|VUE)/.test(k) && c[k].length % 32);
}
function misread(u, who) {
  const c = HO2.chunks(u);
  for (const k in c) { const m = /^(GLX|PLR|FLT|VUE)(\d+)$/.exec(k); if (!m || (who && !who.includes(m[2] - 1000)) || (m[1] === 'GLX' && c.glxWin)) continue;
    const d = c[k], id = +m[2], key = (0x29bd5e3a - (id >= 1000 ? id - 1000 : 0) * 0x3d2) >>> 0, p = d.length % 4 ? d.length - d.length % 4 : d.length - 4, room = d.length + 31 & ~31;
    if (p >= 0 && p < room - 4) for (let i = p; i < d.length; i++) d[i] ^= key >>> 8 * (i - p) & 255;
    if (m[1] === 'PLR') { const n = d.readInt16LE(0x20), st = d.readInt16LE(0xec0 + 48 * (n - 1) + 44); if (n > 0 && (st < -2 || st >= c.GLX1.readInt16LE(2))) d.dv.setInt16(0x20, n - 1, true); } } // (a row for no star: gone with the first turn)
  const g = c.GNM1, n = g ? g.indexOf(0) : 0; return pcFile(c, g ? g.str(0, n < 0 ? g.length : n) : '', true);
}
// what Windows loses of a DOS file: { homes: planets (the last row is the home's), sats: people's satellites not counted, star: the last star's name as it reads it }, or null
function dosLoses(u) {
  if (!byDos(u)) return null; const a = HO2.chunks(u), b = HO2.chunks(asWindows(u)); let homes = 0, sats = 0, rows = 0;
  for (let i = 1000; a['PLR' + i]; i++) { const P = a['PLR' + i], Q = b['PLR' + i], n = P.readInt16LE(0x20), o = 0xec0 + 48 * (n - 1) + 44, F = a['FLT' + i], E = b['FLT' + i]; if (n > 0 && Q.readInt16LE(0x20) < n) { rows++; if (P.readInt16LE(o) >= 0) homes++; }
    for (let k = 0; F && i - 1000 >= a.GMS1.readInt16LE(6) /* (a computer writes the mark anew as it plans) */ && k < P.readInt16LE(0x24); k++) if (P.readInt16LE(0x44 + 56 * F.readInt16LE(26 * k)) === 3 && F.readInt16LE(26 * k + 24) !== E.readInt16LE(26 * k + 24)) sats += F.readInt16LE(26 * k + 2); }
  const o = 0x3a + 33 * (a.GLX1.readInt16LE(2) - 1) + 24, name = (c) => { const x = c.GLX1, e = x.indexOf(0, o); return x.str(o, e < 0 || e > o + 9 ? o + 9 : e); }, star = name(a) !== name(b) ? name(b) : null;
  return rows || sats || star ? { homes, sats, star, rows } : null;
}
return { KINDS, keep, kept, write, build, asWindows, misread, dosLoses };
});
