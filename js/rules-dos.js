// Spaceward Ho! web remake — the "DOS 2.0" ruleset.
//
// Spaceward Ho! 2.0 for DOS (1993, ported by Presage for New World
// Computing) is the same game as Spaceward Ho! 2.0 for Windows 3.1
// (WINHO.EXE, 1992), and the Windows program was decompiled to write these
// rules. It is an earlier build of the engine behind the Mac 5.0.5 game, so
// this ruleset is built over the "Original" (5.0.5) one, but every rule it
// still takes from there was checked against 2.0's code (docs/dos-findings.md,
// "Inherited rules audit"); the rest are replaced here. Its computer players
// are 2.0's own, the same as Mac 1.2's (js/ai-12.js).
//
// Labels: CONFIRMED (seg:off) = read from that WINHO.EXE function;
// GUESS = not settled by the decompile (the remake's choice).
// docs/dos-findings.md explains each rule in plain English, and
// docs/coverage-20.md lists every routine of WINHO.EXE. The turn itself is
// in the "2.0's turn, routine by routine" section near the end.
//
// The money model is 2.0's, not 5.0.5's: there is one pool of money (kept in
// p.savings). Every turn all of it is divided by shares (per mille): one per
// colony, one for Technology and one kept as Savings. Money a colony or the
// lab doesn't use comes back only as a refund; what is kept earns interest;
// at the end of the turn the pool is rebuilt from what was kept, the
// refunds, the interest and the colonies' income.
(function (root) {
'use strict';
const E = typeof module !== 'undefined' ? require('./engine.js') : root.HO;
const { RI, clamp, msg, fmt, num, colonies, getDesign, shipCostNow, addShipsToStar, findOrCreateDesign, observe, starDist,
  fleetCount, fleetDesigns, fleetMaxRange, queueShips, isAllied, TECHS } = E;
const O = E.RULESETS.original;
const { popU, setPopU, hab } = O;
const trunc = Math.trunc;
// integer square root of a long (FUN_10d0_0000: FSQRT, then truncate; 0 for x <= 0)
const isqrt = (x) => x > 0 ? trunc(Math.sqrt(x)) : 0;
const TECH5 = ['range', 'speed', 'weapons', 'shields', 'mini'];
const LY_PER_UNIT = 2; // map units, as in the Original ruleset
const MONEY_MAX = 999999999; // CONFIRMED (FUN_1040_0038): the pool is clamped to 0..999,999,999

// ---------- player setup (FUN_1030_1299) ----------
// CONFIRMED (FUN_1030_1299): money, metal, home population and the colony
// income field per skill. 2.0 has one money pool: the skill's money is that
// pool, not a separate income plus savings.
const SKILLS = {
  novice:   { money: 51000, metal: 20000, pop: 750000, homeInc: 51000, designs: true, scouts: 2, colony: 1 },
  beginner: { money: 41000, metal: 12000, pop: 625000, homeInc: 30000, designs: true, scouts: 2, colony: 0 },
  normal:   { money: 30000, metal: 5000,  pop: 500000, homeInc: 30000, designs: true, scouts: 0, colony: 0 },
  advanced: { money: 20000, metal: 2500,  pop: 350000, homeInc: 30000, designs: false, scouts: 0, colony: 0 },
  expert:   { money: 20000, metal: 0,     pop: 350000, homeInc: 30000, designs: false, scouts: 0, colony: 0 },
};
// CONFIRMED (FUN_1050_1ec9 @1050:1fc2): a computer starts at skill 4 - 2*(IQ-1):
// Dumb like an Expert, Average like Normal, Smart like a Novice
const COMPUTER_START = { dumb: 'expert', average: 'normal', smart: 'novice' };
function setupPlayer(G, p, home, start) {
  const k = SKILLS[start] ? start : 'normal', st = SKILLS[k];
  // home star: CONFIRMED (FUN_1030_1299), the same as 5.0.5: 0..200 F, 0.5..2 G, 10,000 metal
  home.t = RI(G, 0, 2000) / 10;
  const g = RI(G, 1, 2);
  home.g = RI(G, 25 * (1 << g), 25 * (1 << (g + 1))) / 100;
  home.metal = 10000;
  p.homeG = home.g; p.homeT = home.t;
  home.owner = p.id; setPopU(home, st.pop); home.everProfit = true;
  home.oInc = st.homeInc; home.oSink = 5000;
  // home colony bar chart: CONFIRMED (1030:1299, words +1..+3 of the colony
  // slot): terraforming done (-1), mining 200, ships 800 per mille
  home.terra = 0; home.ship = 0.8; home.queue = []; home.yard = 0; home.yardMetal = 0;
  p.savings = st.money; p.metal = st.metal;
  // the income field starts as a copy of the money (shown as the first turn's income)
  p.oInc = st.money; p.oInterest = 0; p.oRefund = 0; p.oKept = 0;
  p.lastGross = p.lastIncome = p.lastNet = st.money;
  // CONFIRMED (1030:1299): tech 6/2/2/2/0 with no progress into the next level,
  // five equal research shares, no Radical
  p.tech = { range: 6, speed: 2, weapons: 2, shields: 2, mini: 0, radical: 0 };
  p.tprog = {}; for (const t of TECHS) p.tprog[t] = p.tech[t] * 100;
  p.talloc = { range: 200, speed: 200, weapons: 200, shields: 200, mini: 200, radical: 0 };
  // CONFIRMED (1030:1299): three budget slots: Savings 0, Technology 150, home 850 per mille
  p.budget = { tech: 0.15, savings: 0, col: { [home.id]: 0.85 } };
  p.flags = {}; p.bonus = {}; p.deck = [];
  p.skill = k; p.startRank = 0;
  p.colOrder = [home.id]; // the colony budget slots, newest first (colOrder)
}
// starting designs (CONFIRMED, 1030:1299): Scout R8 V2 W1 S1; Satellite, Colony
// Ship and Fighter R6 V2 W2 S2; Mini 0. Advanced and Expert players start with none.
function defaultDesigns(G, p) {
  if (!SKILLS[p.skill].designs) return;
  findOrCreateDesign(G, p, { type: 'scout', R: 8, V: 2, W: 1, S: 1, M: 0 });
  findOrCreateDesign(G, p, { type: 'satellite', R: 0, V: 2, W: 2, S: 2, M: 0 });
  findOrCreateDesign(G, p, { type: 'colony', R: 6, V: 2, W: 2, S: 2, M: 0 });
  findOrCreateDesign(G, p, { type: 'fighter', R: 6, V: 2, W: 2, S: 2, M: 0 });
}
// free ships (CONFIRMED, 1030:1299 -> FUN_1068_0000): Novice a Colony Ship,
// Novice and Beginner two Scouts, each Scout in a fleet of its own
function afterSetup(G) {
  for (const p of G.players) {
    const st = SKILLS[p.skill], home = G.stars[p.homeStar];
    const by = (t) => p.designs.find(d => d.type === t);
    if (st.colony && by('colony')) { const d = by('colony'); const f = addShipsToStar(G, p.id, home.id, d, 1); d.built++; f.colonists = 10; }
    for (let i = 0; i < st.scouts && by('scout'); i++) { addShipsToStar(G, p.id, home.id, by('scout'), 1); by('scout').built++; }
  }
}
// CONFIRMED (FUN_1030_036b): one IQ for every computer, Dumb, Average or Smart
function computerSetup(G, opts, k, nComp) {
  const iq = COMPUTER_START[opts.iq] ? opts.iq : 'average';
  return { start: COMPUTER_START[iq], iq };
}

// ---------- galaxy (FUN_1030_0000 and the shape routines) ----------
// Star x, y are whole light-years. Distance (FUN_1100_006c), CONFIRMED:
// max + 0.3 min, rounded up.
function wdist(a, b) {
  const dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y);
  return trunc((10 * Math.max(dx, dy) + 3 * Math.min(dx, dy) + 9) / 10);
}
function distance(G, a, b) {
  if (a === b) return 0;
  if (a.x10 == null || b.x10 == null) return O.distance(G, a, b); // a game started before these rules
  return wdist({ x: Math.round(a.x10 / 10), y: Math.round(a.y10 / 10) }, { x: Math.round(b.x10 / 10), y: Math.round(b.y10 / 10) });
}
// 100 x cos/sin of each degree. CONFIRMED: WINHO.EXE's RCDATA "COSINES" and
// "SINES" (loaded by FUN_1118_0583 into 0x5d54 / 0x5d58, read by the shape
// routines) are 100 x cos / sin truncated, except for six entries, set below.
// Mac 1.2 has the very same two tables in its resource fork.
const COS = [], SIN = [];
for (let a = 0; a < 360; a++) { COS.push(trunc(100 * Math.cos(a * Math.PI / 180))); SIN.push(trunc(100 * Math.sin(a * Math.PI / 180))); }
COS[180] = -99; COS[300] = 49;
SIN[90] = 99; SIN[150] = 50; SIN[210] = -49; SIN[270] = -99;
const up3 = (s) => (trunc((s - 1) / 3) + 1) * 3;
const SHAPES = ['circle', 'random', 'ring', 'spiral', 'grid'];
const SIZES = ['small', 'medium', 'large', 'xl', 'huge'];
// star counts, CONFIRMED (1030:019b..024d)
const GRID_COUNT = { small: 25, medium: 36, large: 64, xl: 100, huge: 169 };
const COUNT = { small: [20, 12], medium: [32, 16], large: [48, 20], xl: [68, 32] };
function sizeKey(v) {
  if (SIZES.includes(v)) return v;
  if (typeof v === 'number') return v < 20 ? 'small' : v < 45 ? 'medium' : v < 65 ? 'large' : v < 90 ? 'xl' : 'huge';
  return 'medium';
}
function makeGalaxy(G, opts, nPlayers) {
  const shape = SHAPES.includes(opts.shape) ? opts.shape : 'random';
  const size = sizeKey(opts.size);
  const sparse = opts.density === 'sparse' || (typeof opts.density === 'number' && opts.density >= 50);
  // (opts.starCount: a number of stars asked for, the Mac 1.0 reconstruction's 32 to 109; no other ruleset sets it)
  const n = opts.starCount > 0 ? clamp(opts.starCount | 0, 8, 190) : shape === 'grid' ? GRID_COUNT[size] : size === 'huge' ? RI(G, 101, 190) : RI(G, 1, COUNT[size][1]) + COUNT[size][0];
  // CONFIRMED (Create Galaxy dialog, shape routines): Dense step 4 / cap 35,
  // Sparse step 6 / cap 49 for rings; grid spacing 4 or 6 ly
  const step = sparse ? 6 : 4, cap = sparse ? 49 : 35;
  const P = [];
  for (let i = 0; i < n; i++) P.push({ x: 0, y: 0 });
  // CONFIRMED (FUN_1030_0f33): a star is at least 4 ly from every star placed before it
  const ok = (i) => { for (let j = 0; j < i; j++) if (wdist(P[j], P[i]) < 4) return false; return true; };
  let S = 0, homes = null;
  const put = (idx, r, a) => { // up to 20 tries near angle a on ring r
    for (let t = 0; t < 20; t++) {
      P[idx].x = (S >> 1) + trunc(COS[a] * r / 100) + RI(G, -1, 1);
      P[idx].y = (S >> 1) + trunc(SIN[a] * r / 100) + RI(G, -1, 1);
      if (ok(idx)) return true;
    }
    return false;
  };
  const ringSteps = (r) => trunc(360 / (trunc(r * 44 / cap) + 1));
  if (shape === 'circle' || shape === 'ring') { // CONFIRMED (FUN_1030_04dc, FUN_1030_0690)
    const r0 = shape === 'ring' ? clamp(trunc(n / 4), 7, 12) : 0;
    let r = r0, c = 0;
    while (c < n) { c += trunc(r * 44 / cap) + 1; r += step; }
    S = up3((r + (shape === 'ring' ? trunc(step / 2) : step)) * 2);
    let idx = 0;
    for (r = r0; idx < n; r += step) {
      let as = ringSteps(r);
      if (n - idx < trunc(360 / as)) as = trunc(360 / (n - idx));
      for (let a = 0; a < 360 && idx < n; a += as) if (put(idx, r, a)) idx++;
    }
  } else if (shape === 'random') { // CONFIRMED (FUN_1030_03ba)
    S = isqrt(25 * n);
    if (sparse) S = trunc(S * 5 / 4);
    S = up3(S);
    const h = trunc(S / 2), b = S % 2 === 1 ? h - 2 : h - 3;
    let a = h - 2;
    // rs.randomWiden (the Amiga, CONFIRMED GiveGalaxyRandomCoords @10fa0a-10fa1e):
    // after more than 2 x n tries in a row fail for one star, the first range
    // (x's and y's) grows by 1, for the stars after it too. Windows and the
    // Mac try forever; the remake gives up after 20,000 tries.
    const widen = !!E.rules(G).randomWiden;
    for (let i = 0, guard = 0; i < n;) {
      P[i].x = RI(G, 0, a) + RI(G, 0, b) + 2; P[i].y = RI(G, 0, a) + RI(G, 0, b) + 2;
      if (ok(i)) { i++; guard = 0; }
      else if (widen) { if (++guard > 2 * n) { a++; guard = 0; } }
      else if (++guard > 20000) { i++; guard = 0; } // 2.0 has no give-up guard
    }
    homes = [...Array(nPlayers).keys()]; // the first stars are the homes
  } else if (shape === 'grid') { // CONFIRMED (FUN_1030_0bd0)
    const sp = sparse ? 6 : 4;
    let k = 1; while (k * k < n) k++;
    S = up3(k * sp);
    let idx = 0;
    for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) if (idx < n) { P[idx].x = trunc(sp / 2) + i * sp; P[idx].y = trunc(sp / 2) + j * sp; idx++; }
  } else { // spiral, CONFIRMED (FUN_1030_086f)
    const core = Math.max(8, trunc(isqrt(n) * step / 2));
    // arms: computers plus the humans of the last game, 6..10 (here: the players)
    const arms = clamp(nPlayers, 6, 10);
    let c = 0, rr = 0;
    for (; c < n && rr < core; rr += step) c += trunc(rr * 44 / cap) + 1;
    if (c < n) rr += trunc((n + arms - 1) / arms);
    S = up3((rr + 2 * step) * 2);
    let idx = 0, r = 0;
    for (; idx < n && r < core; r += step) for (let a = 0; a < 360 && idx < n; a += ringSteps(r)) if (put(idx, r, a)) idx++;
    // CONFIRMED (FUN_1030_086f; 1.2's GiveGalaxySpiralCoords
    // @e0a90, the Amiga's @10fe86, the same): each turn of the arms steps
    // 360 / arms degrees while the angle is under 360, so 7 arms (step 51)
    // place 8 stars a turn, the 8th at 357 degrees
    const as = trunc(360 / arms);
    let twist = 0;
    while (idx < n) { // stars fill forward; no wider search for the arm tips
      twist = (twist + 6) % 360;
      for (let a = 0; a < 360 && idx < n; a += as) if (put(idx, r, (a + twist) % 360)) idx++;
      r += step - 1;
    }
  }
  // CONFIRMED (FUN_1030_0c97): home stars for all 20 player slots, at least
  // 20 ly apart if possible, relaxing 4 ly at a time
  if (!homes) {
    homes = [];
    for (let slot = 0; slot < Math.min(20, n); slot++) {
      let pickd = -1;
      for (let minD = 20; minD >= 0 && pickd < 0; minD -= 4) {
        for (let t = 0; t < 25; t++) {
          let c = -1;
          for (let u = 0; u < 20; u++) { const v = RI(G, 0, n - 1); if (!homes.includes(v)) { c = v; break; } }
          if (c < 0) c = [...Array(n).keys()].find(v => !homes.includes(v));
          if (homes.every(hh => wdist(P[hh], P[c]) >= minD)) { pickd = c; break; }
        }
      }
      homes.push(pickd);
    }
    // the galaxy header keeps all 20 slots' home stars (+0xe), and report
    // 1016 for a fleet scrapped in hyperspace reads three of them (limbo20,
    // below), so they are kept (a Random galaxy's are 0..19 and aren't)
    G.homes20 = homes.slice();
    homes = homes.slice(0, nPlayers);
  }
  // CONFIRMED (FUN_1030_0e47): shift so the smallest x and y are 2 ly; S = max(maxX, maxY + 2) + 3
  const minX = Math.min(...P.map(q => q.x)), minY = Math.min(...P.map(q => q.y));
  for (const q of P) { q.x += 2 - minX; q.y += 2 - minY; }
  S = Math.max(Math.max(...P.map(q => q.x)), Math.max(...P.map(q => q.y)) + 2) + 3;
  return { W: S / LY_PER_UNIT, H: S / LY_PER_UNIT, pts: P.map(q => ({ x: q.x / LY_PER_UNIT, y: q.y / LY_PER_UNIT, x10: q.x * 10, y10: q.y * 10 })), homes };
}
// CONFIRMED (FUN_1030_1049): the 190 star names of 2.0 (string ids 432..621),
// at most 7 letters. (Names that winners add to the list aren't kept.)
const STAR_NAMES = ['Sol', 'Sirius', 'Canopus', 'Vega', 'Rigel', 'Capella', 'Procyon', 'Mira', 'Altair', 'Antares', 'Spica', 'Pollux', 'Castor', 'Deneb', 'Regulus', 'Polaris', 'Algol', 'Proxima', 'Alban', 'Thuban', 'Mizar', 'Alcor', 'Doobie', 'Merak', 'Phad', 'Megrez', 'Alioth', 'Alkaid', 'Mintaka', 'Alnitak', 'Atlas', 'Remus', 'Alcyon', 'Electra', 'Maia', 'Merope', 'Taygeta', 'Sterope', 'Hadar', 'Quark', 'Mimosa', 'Adhara', 'Shaula', 'Nath', 'Almak', 'Alshain', 'Tarazed', 'Hamal', 'Izar', 'Shedir', 'Menkar', 'Diphda', 'Etamin', 'Acamar', 'Alhena', 'Alphard', 'Arneb', 'Nihal', 'Saiph', 'Markab', 'Kansas', 'Enif', 'Nunki', 'Kokab', 'Ain', 'Ancha', 'Arkab', 'Atik', 'Atria', 'Shadow', 'Azha', 'Baham', 'Beid', 'Botein', 'Caph', 'Coxa', 'Cursa', 'Dabih', 'Furud', 'Gedi', 'Gienah', 'Heka', 'Keid', 'Maaz', 'Matar', 'Mirfak', 'Murzim', 'Delta', 'Ozworld', 'Okda', 'Phact', 'Propus', 'Rana', 'Risha', 'Sabik', 'Petro', 'Syrma', 'Tarf', 'Wasat', 'Wazn', 'Yed', 'Yildun', 'Zaniah', 'Zaurac', 'Zosma', 'Ylum', 'Arrakis', 'Akworld', 'Colma', 'Henry', 'Foundat', 'Trantor', 'Barsoom', 'Rover', 'Fluffy', 'Lennon', 'Gorby', 'Atlanta', 'Chicago', 'Miami', 'Home', 'Binar', 'Nemesis', 'Harkon', 'Talos', 'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Pisces', 'Canis', 'Ursa', 'Beta', 'Zeta', 'Upsilon', 'Rho', 'Cepheus', 'Calvin', 'Hobbes', 'Pooh', 'Tigger', 'Bambi', 'Dumbo', 'Tweety', 'Bugs', 'Torino', 'Denali', 'Woz', 'Sauron', 'Smaug', 'Thune', 'Thorin', 'Gollum', 'Fazaron', 'Trellor', 'Regor', 'Basil', 'Ursula', 'Styx', 'Lentor', 'Sooltar', 'Romula', 'Vulcan', 'Paradox', 'Kessel', 'Redox', 'Sith', 'Yavin', 'Quatro', 'Remulak', 'Kathoon', 'Thanos', 'Krypton', 'Darven', 'Gotham', 'Klah', 'Zaphod', 'Turin', 'Vives', 'Timmer', 'Argot', 'Willy', 'Sirgil', 'Ender', 'Wobbler', 'Quayle'];
// star stats: CONFIRMED (FUN_1030_1049), the same as 5.0.5 (O.newStar)

// ---------- ships ----------
const TYPES4 = ['scout', 'fighter', 'colony', 'satellite']; // CONFIRMED: the four classes
// CONFIRMED (FUN_10f0_05e9): costs. Price = mm*B (+45,000 for a colony ship),
// prototype 2*mm*price-before-extra, metal B/(3 mm), hit points B/3, and
// the computers' attack rating (attack, below).
const WPNRAT = [1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 5, 6, 8, 10, 15, 25, 50,
  74, 84, 89, 91, 93, 94, 95, 95, 96, 96, 96, 96, 97, 97, 97, 97, 97, 97, 97, 97, 97, 98, 98, 98, 98]; // CONFIRMED: RCDATA #3 "WPNRAT"
const wpn = (x) => WPNRAT[clamp(x, 0, 50)];
function designCost(G, d) {
  const M = Math.max(0, d.M | 0), R = d.R | 0, V = d.V | 0, W = d.W | 0, S = d.S | 0;
  const mm = (M + 1) / 2 + 0.5;
  // (kept as a 32-bit float by every one of these programs, so a price can come a dollar short: CalcShipCosts, 1.2F @114746, Windows @10f0:06a8, the Amiga's
  // @11823c; seen in 1.2F, 23 Dec 2026: a prototype of exactly 12,160 costs 12,159)
  const B = Math.fround(d.type === 'satellite' ? (W + 13) * (S + 13) * 4.445 : (R + 10) * (V + 15) * (W + 13) * (S + 13) / 30.6);
  let money, protoTotal, metal, hp;
  if (d.type === 'colony') {
    money = trunc(mm * B + 45000); protoTotal = trunc(2 * mm * (mm * B + 45000));
    metal = trunc(B / (3 * mm) + 3000); hp = trunc(B / 3 + 1000);
  } else {
    money = trunc(mm * B); protoTotal = trunc(2 * mm * mm * B);
    metal = trunc(B / (3 * mm)); hp = trunc(B / 3);
  }
  return { money, metal, proto: Math.max(0, protoTotal - money), protoTotal, hp: Math.max(1, hp), att: attack(hp, W, E.fixed(G, 'attack16') || !!E.rules(G).attack32) };
}
// CONFIRMED (FUN_10f0_05e9 @10f0:079d-0851): the attack rating the computer
// players use (design field +0x18) is the larger of (hp / 50) x W^2 and
// W^2 x WPNRAT(W) x (5W + 20) / 300, not divided by 50. The second term is
// worked out in 16-bit registers: W^2 x WPNRAT keeps its low 16 bits, the
// product with (5W + 20) is cut back to a signed 16-bit number (CWD) before
// the division, so from about Weapons 4 it wraps round and the first term
// wins. (Mac 1.2 does it in 32 bits; js/rules-12.js keeps that. So does
// Mac 2.0.1, CalcShipCosts @114c9a-114d1a: a difference of the Windows
// build, whose ints are 16 bits.)
// The patch (fix 'attack16'): the second term in 32 bits, as Mac 1.2 and
// 3.0.1 work it out, so it no longer wraps.
const i16 = (x) => ((x & 0xffff) ^ 0x8000) - 0x8000;
function attack(hp, W, fix) {
  const a = trunc(hp / 50) * W * W;
  const b = fix ? trunc(W * W * wpn(W + 25) * (5 * W + 20) / 300) : trunc(i16(i16(i16(W * W) * wpn(W + 25)) * (5 * W + 20)) / 300);
  return Math.max(a, b);
}
const shipPower = (G, d) => d ? designCost(G, d).att : 0;
// a planet's strength as the computers reckon it, ((pop + 49) / 50) x
// (W + 1)^2 / 125 (CONFIRMED: FUN_1018_260b, FUN_1020_1c73, FUN_1040_3a2b)
const planetPower = (pop, W) => trunc(trunc((pop + 49) / 50) * (W + 1) * (W + 1) / 125);
// CONFIRMED (CREATETYPEDLGPROC 10e8:0c79-0d72): Range 3..tech (+2 for a Scout,
// 0 for a Satellite); Speed 1..tech, a Satellite's fixed at the tech;
// Weapons and Shields 1..tech (-1 for a Scout); Mini 0..tech.
function designLimits(G, p, type) {
  const t = p.tech;
  const L = { R: t.range, V: t.speed, W: t.weapons, S: t.shields, M: t.mini };
  if (type === 'scout') { L.R = t.range + 2; L.W = Math.max(1, t.weapons - 1); L.S = Math.max(1, t.shields - 1); }
  if (type === 'satellite') L.R = 0;
  return L;
}
function designMin(G, k, type) {
  if (k === 'M') return 0;
  if (k === 'R') return type === 'satellite' ? 0 : 3;
  if (k === 'V' && type === 'satellite' && G.players[G.cur || 0]) return G.players[G.cur || 0].tech.speed;
  return 1;
}
// computer designs, CONFIRMED (FUN_1020_4019): Scout R+2 W-1 S-1, Satellite R0,
// Colony Ship Mini/3 when above 1
function aiSpec(p, type) {
  const t = p.tech, s = { type, R: t.range, V: t.speed, W: t.weapons, S: t.shields, M: t.mini };
  if (type === 'scout') { s.R += 2; s.W = Math.max(1, s.W - 1); s.S = Math.max(1, s.S - 1); }
  if (type === 'satellite') s.R = 0;
  if (type === 'colony' && s.M > 1) s.M = trunc(s.M / 3);
  return s;
}
// CONFIRMED (FUN_1040_1479, FUN_1040_1a2f): only humans pay for prototypes
const paysPrototype = (G, p) => !!p.human;

// ---------- fleets ----------
// CONFIRMED (FUN_1040_1a2f): new Fighters and Satellites join an idle fleet
// of the same ship type at the star; Scouts and Colony Ships get a fleet of their own.
// CONFIRMED (NewFleet, 1.2F @110004, Windows FUN_1068_0000): a player's fleet list has the newest fleet first, and the satellites after all the
// others, the newest of them first. G.fleets has the oldest first (js/ho2-save.js, js/ho2-write.js turn it round). The fleet panel, the lists, Next
// Fleet, the ships' fleet they join and the turn (MoveShips) go through the list from its start.
function fleetList20(G, p) {
  const L = G.fleets.filter(f => f.owner === p.id).reverse();
  return L.filter(f => !f.sat).concat(L.filter(f => f.sat));
}
function fleetFor(G, pid, sid, d) {
  if (d.type !== 'fighter' && d.type !== 'satellite') return null;
  return fleetList20(G, G.players[pid]).find(x => x.star === sid && x.to == null && x.dest == null && !x.path && Object.keys(x.ships).every(k => +k === d.id)) || null;
}
// CONFIRMED (FUN_1040_25ce -> FUN_1068_03a9; DeterminePath, 1.2F @1105ae): a fleet sent too far for its fuel
// is routed through your own colonies, each hop within its Range, at most
// 42/Range hops, the shortest such way if it is under three times the direct
// distance. (Planned again at every stop: replan20, for 2.0 and 1.2.)
// The search goes deep first, through the colonies in the budget's order; a colony within Range of the target always goes straight there; a way
// is only gone into while it is 2 light-years or more under the best so far; of two as long the one with fewer stops wins, else the one
// found first. (Seen in 1.2F, 23 Dec 2026: two ways of 20 light-years, and the budget's order decided.)
function route(G, f, tgt) {
  const R = fleetMaxRange(G, f);
  if (!(R > 0) || f.star == null) return null;
  const direct = starDist(G, f.star, tgt);
  if (direct <= f.fuel + 1e-9) return [tgt];
  const n = [f.star].concat(colIds20(G, G.players[f.owner]).filter(i => i !== f.star && i !== tgt)), N = n.length;
  const toT = n.map((v, i) => { const d = i ? starDist(G, v, tgt) : 0; return d > R ? 0 : d; }), used = n.map((v, i) => i === 0);
  const maxHops = trunc(42 / R), at = [0, 1], leg = [0], lim = [f.fuel + 1e-9], cap = 3 * direct;
  let d = 1, sum = 0, best = cap, hops = 0, way = null;
  const on = () => { do at[d]++; while (at[d] < N && used[at[d]]); };
  while (at[1] < N) {
    if (at[d] >= N && d > 1) { d--; sum -= leg[d]; used[at[d]] = false; on(); continue; }
    leg[d] = starDist(G, n[at[d - 1]], n[at[d]]);
    if (leg[d] <= lim[d - 1] && sum + leg[d] + 2 < best) {
      lim[d] = R;
      if (toT[at[d]]) {
        const t = sum + leg[d] + toT[at[d]];
        if (t < best || (t === best && d < hops)) { best = t; hops = d + 1; way = at.slice(1, d + 1).map(i => n[i]).concat([tgt]); }
      } else if (d < maxHops) { used[at[d]] = true; sum += leg[d]; d++; at[d] = 0; }
    }
    on();
  }
  return best < cap ? way : null;
}

// ---------- the money pool ----------
// Shares are fractions of the pool (the remake keeps them as fractions; 2.0
// keeps per mille). They are normalized here, as the budget bars do.
function shareOf(G, p) {
  const b = p.budget, cols = colonies(G, p.id);
  for (const k in b.col) if (!G.stars[k] || G.stars[k].owner !== p.id) delete b.col[k];
  for (const s of cols) if (b.col[s.id] == null) b.col[s.id] = 0;
  let tot = (b.tech || 0) + (b.savings || 0); for (const k in b.col) tot += b.col[k];
  if (!(tot > 0)) { b.savings = 1; tot = 1; }
  const M0 = Math.max(0, p.savings);
  return (x) => trunc(M0 * (x || 0) / tot);
}
// what a colony has to spend (FUN_1040_0925, 0aea and 1479 all do this):
// its share, less its loss if it is losing money
function colonyMoney(G, p, s, share) {
  const inc = s.oInc || 0;
  return share(p.budget.col[s.id]) + (inc < 0 ? inc : 0);
}
function removeColony(G, p, s) {
  s.owner = -1; s.pop = 0; s.queue = []; s.yard = 0; s.yardMetal = 0;
  delete p.budget.col[s.id];
}
function disposable(G, p) {
  const M0 = Math.max(0, p.savings);
  let support = 0;
  for (const s of colonies(G, p.id)) if ((s.oInc || 0) < 0) support += -s.oInc;
  return { D: Math.max(0, M0 - support), support, I: p.oInterest || 0 };
}
// for the budget panel: the bars divide the whole pool
function projected(G, p) {
  const { I } = disposable(G, p);
  // the Total Income line is the paying colonies' income and the interest, +8 plus +0x1c of the player; what the others lose is not taken off
  // (DrawIncomeRect: Mac 1.2F and 2.0.1 @c3fa6; seen in the DOS and Windows 2.0 programs, 22 Dec 2026)
  return { gross: p.oInc, income: (p.oInc || 0) + I, interest: I, net: Math.max(0, p.savings), dip: 0 };
}
// colonies whose share won't cover their loss this turn (they lose people)
function underfunded(G, p) {
  const share = shareOf(G, p);
  return colonies(G, p.id).filter(s => (s.oInc || 0) < 0 && colonyMoney(G, p, s, share) < 0);
}

// CONFIRMED (FUN_1040_1479): each colony builds its queue (three slots of
// design and count) from its Ship share. A ship is built when its price and
// metal are both there; what can't finish part-pays the first ship (money and
// a matching part of its metal, set aside), and any other money left goes
// back into the pool. Computer players use the same queues.
const QUEUE_SLOTS = 3;
function shipyard(G, p, s, M, shipMoney) { // shipMoney: 2.0's per-mille share of M (shipyard20); else M x the fraction
  const q = s.queue || (s.queue = []);
  // CONFIRMED (FUN_1040_0fca @1040:1225-1321; 1.2's ScrapFleetsAndTypes
  // @a0e02): a scrapped ship type leaves every queue; if it was first in
  // line, what was paid toward it (money and metal) is lost
  for (let i = q.length - 1; i >= 0; i--) {
    const d = getDesign(G, p.id, q[i].did);
    if (d && !d.scrapped) continue;
    if (i === 0) { s.yard = 0; s.yardMetal = 0; }
    q.splice(i, 1);
  }
  const ship = clamp(s.ship || 0, 0, 1);
  if ((M < 500 || ship <= 0) && q.length) msg(G, p.id, `You have ships queued at ${s.name} but have no money allocated for shipbuilding.`, { icon: 'm9020', star: s.id, quiet: true });
  if (M <= 0 || ship <= 0) return;
  let S = (shipMoney != null ? shipMoney : trunc(M * ship)) + (s.yard || 0);
  p.metal += s.yardMetal || 0; s.yard = 0; s.yardMetal = 0;
  const built = {};
  let any = false;
  while (S > 0 && p.metal > 0 && q.length) {
    const it = q[0], d = getDesign(G, p.id, it.did);
    if (!d || d.scrapped) { q.shift(); continue; }
    const c = shipCostNow(G, p, d);
    if (c.money <= S && c.metal <= p.metal) {
      any = true; S -= c.money; p.metal -= c.metal; d.built++;
      addShipsToStar(G, p.id, s.id, d, 1);
      built[d.id] = (built[d.id] || 0) + 1;
      if (--it.n <= 0) q.shift();
      if (s.loopQueue && E.rules(G).loopQueue) q.push({ did: d.id, n: 1 }); // (the Mac 1.0 reconstruction's Loop Queue: what is built goes back on the end)
    } else {
      const fm = trunc(S * 100 / c.money), fx = trunc(p.metal * 100 / Math.max(1, c.metal));
      if (S < c.money && fm < fx) { s.yard = S; S = 0; s.yardMetal = trunc(fm * c.metal / 100); }
      else { s.yardMetal = p.metal; s.yard = trunc(fx * c.money / 100); S -= s.yard; }
      p.metal -= s.yardMetal; s.yardDid = d.id;
      break;
    }
  }
  for (const did in built) { const d = getDesign(G, p.id, +did), n = built[did]; msg(G, p.id, `Built ${E.rules(G).shipsDesc ? E.rules(G).shipsDesc(G, d, n) : `${n === 1 ? 'one' : n} ${d.name}`} at ${s.name}.`, { icon: 'm9003', star: s.id, quiet: true }); }
  const limit = Math.max(500, trunc(Math.max(0, p.savings) / 100));
  if (S > limit) {
    if (q.length) msg(G, p.id, `You are spending money on shipbuilding at ${s.name} but have no metal available.`, { icon: 'm9020', star: s.id, quiet: true });
    else if (!any && G.opts.overspendWarnings !== false) msg(G, p.id, `You are spending money on shipbuilding at ${s.name} but have no ships queued.`, { icon: 'm9020', star: s.id, quiet: true });
  }
  p.oRefund += Math.max(0, S);
}
// what the first ship in the queue still needs, for the interface
function yardProgress(G, p, s) {
  const it = (s.queue || [])[0]; if (!it) return null;
  const d = getDesign(G, p.id, it.did); if (!d) return null;
  const c = shipCostNow(G, p, d), paid = s.yardDid === d.id ? s.yard || 0 : 0;
  return { design: d, paid, cost: c.money, metal: c.metal, pct: Math.min(100, Math.floor(100 * paid / Math.max(1, c.money))) };
}
// CONFIRMED (FUN_1040_1b11): points = isqrt(money / divisor) x 60..140%,
// per tech every turn; level costs Range L^2, Speed (L+6)^2, Weapons and
// Shields (L+2)^2, Mini (L+7)^2. No bonus on reaching a level and no cap.
const DIV = { range: 120, speed: 150, weapons: 150, shields: 150, mini: 200 };
const levelCost = (k, L) => k === 'range' ? L * L : k === 'speed' ? (L + 6) * (L + 6) : k === 'mini' ? (L + 7) * (L + 7) : (L + 2) * (L + 2);
const TECHLABEL = { range: 'Range', speed: 'Speed', weapons: 'Weapons', shields: 'Shield', mini: 'Miniaturization' };
const TECHICON = { range: 'm9005', speed: 'm9006', weapons: 'm9007', shields: 'm9008', mini: 'm9003' };
function research(G, p, T) {
  let tot = 0; for (const k of TECH5) tot += p.talloc[k] || 0;
  for (const k of TECH5) {
    const X = tot > 0 ? trunc(T * (p.talloc[k] || 0) / tot) : 0;
    let pts = trunc(isqrt(trunc(X / DIV[k])) * RI(G, 60, 140) / 100);
    while (pts > 0) {
      const L = trunc(p.tprog[k] / 100), frac = 100 - p.tprog[k] % 100, cost = levelCost(k, L);
      if (cost <= 0) { p.tprog[k] += frac; continue; }
      const need = trunc(frac * cost / 100);
      if (pts > need) { p.tprog[k] += frac; pts -= need; }
      else { p.tprog[k] += trunc(pts * 100 / cost); pts = 0; }
    }
    const lvl = trunc(p.tprog[k] / 100);
    if (lvl > p.tech[k]) {
      p.tech[k] = lvl;
      msg(G, p.id, `Your ${TECHLABEL[k]} Technology has reached level ${lvl}.`, { icon: TECHICON[k], sound: 2000, tech: k });
    }
  }
}

// ---------- pass 2: savings, interest, meteors, growth, income (FUN_1040_27ee) ----------
// CONFIRMED (FUN_1040_27ee): ln of the integer square root
function incomeU(u, H, div = 76, whole = false) {
  const r = isqrt(u), ln = r > 0 ? Math.log(r) : 1, mult = Math.max(1, whole ? trunc(ln) : ln);
  return trunc(mult * u / div) - trunc((H / 40 + 100) * u / 10000 + 7500);
}
// a ruleset built on this one may change the 76 (rs.incomeDiv(G): the Mac 1.0 reconstruction, js/rules-10.js) and with it the gravity ratio
// past which a colony can never pay (rs.grLimit(G); 2.0's 2.56); every ruleset that doesn't set them plays as before
const IDIV = (G) => { const r = E.rules(G); return r.incomeDiv ? r.incomeDiv(G) : 76; };
// rs.wholeLn: the logarithm cut to a whole number, as the Amiga's programs do (ComputeIncomeAndPopulation, 2.0 @11bf58-11bf7c: made an int before the "at least 1", which compares ints; seen in
// FS-UAE 24 Dec 2026: 8 of 8 colonies). Unset, the income is as before: nothing sets it yet (js/rules-amiga.js should). 3.0.1 and 4.0.5 have incomeU of their own and don't read it
const WLN = (G) => !!E.rules(G).wholeLn;
const GRL = (G) => { const r = E.rules(G); return r.grLimit ? r.grLimit(G) : 256; };
function planetIncome(G, p, s) { return incomeU(popU(s), hab(p, s).H, IDIV(G), WLN(G)); }
// (No longer used: 2.0 and Mac 1.2 both use pass2_20 below.)
function afterMovement(G, p) {
  // CONFIRMED (1040:284f-2995): kept money plus refunds earns 10 x isqrt of itself; no borrowing
  const saved = (p.oKept || 0) + (p.oRefund || 0);
  const interest = E.rules(G).noInterest ? 0 : 10 * isqrt(saved); // (rs.noInterest: the Mac 1.0 reconstruction)
  let M = saved + interest;
  p.oKept = 0; p.oRefund = 0;
  meteors(G, p);
  let gross = 0, net = 0;
  for (const s of colonies(G, p.id)) {
    // a colony founded this turn waits a turn (2.0 founds it after this step)
    if (s.oNew) continue;
    const before = s.oInc == null ? -7501 : s.oInc;
    const mx = O.maxPopU(p, s);
    let u = popU(s), add;
    // CONFIRMED (1040:2ad0-2f96): growth as in 5.0.5, also for underfunded colonies
    if (u >= mx) add = trunc(mx / 1000) + RI(G, 0, trunc(mx / 10000));
    else if (before <= -7500) add = Math.min(trunc(mx / 1000), 2 * u) + RI(G, 0, 5);
    else {
      const r1 = RI(G, 0, 5), r2 = RI(G, 0, trunc(mx / 100)), base = trunc(mx / 20);
      add = base + r2 < 2 * u + r1 ? base + RI(G, 0, trunc(mx / 100)) : 2 * u + RI(G, 0, 5);
      if (u + add >= mx) msg(G, p.id, `${s.name}’s population growth rate has slowed.`, { icon: 'm9030', star: s.id, quiet: true });
    }
    u += add; setPopU(s, u);
    const inc = incomeU(u, hab(p, s).H, IDIV(G), WLN(G));
    s.oInc = inc;
    if (inc > 0) { M += inc; gross += inc; } // a losing colony is paid from its own share
    net += inc;
    if (before < 0 && inc >= 0) { s.everProfit = true; msg(G, p.id, `${s.name} has just become a profitable colony.`, { icon: 'm9000', sound: 2000, star: s.id }); }
    if (before <= -7500 && inc > -7500) msg(G, p.id, `It’s a baby boom! The population at ${s.name} has started growing quickly.`, { icon: 'm9023', star: s.id });
  }
  p.savings = clamp(M, 0, MONEY_MAX);
  p.oInterest = interest; p.oInc = gross;
  p.lastGross = gross; p.lastIncome = net; p.lastInterest = interest; p.lastNet = net + interest;
  // CONFIRMED (FUN_1040_3645): a new colony gets a share worth $15,000 when
  // the pool is over $20,000 (FUN_1010_16f2), taken from the other shares but
  // never below what a losing colony needs (FUN_1010_218e); otherwise nothing
  for (const s of colonies(G, p.id)) {
    if (!s.oNew) continue;
    s.oNew = false;
    if (p.savings > 20000 && !p.noSpendNew) giveShare(G, p, s.id, 15000 / p.savings); // (p.noSpendNew: the Mac 1.0 skin's Spend On New Stars off)
  }
}
function giveShare(G, p, sid, want) {
  const b = p.budget, M0 = Math.max(1, p.savings);
  let tot = (b.tech || 0) + (b.savings || 0); for (const k in b.col) if (+k !== sid) tot += b.col[k];
  if (!(tot > 0)) { b.col[sid] = 1; return; }
  const ents = [['tech', b, 0], ['savings', b, 0]];
  for (const k in b.col) if (+k !== sid) { const s = G.stars[k]; ents.push([k, b.col, s && (s.oInc || 0) < 0 ? Math.min(1, -s.oInc / M0) : 0]); }
  for (const e of ents) e[1][e[0]] = (e[1][e[0]] || 0) / tot; // sum to 1
  let room = 0; for (const [k, o, min] of ents) room += Math.max(0, o[k] - min);
  const take = Math.min(want, room);
  for (const [k, o, min] of ents) { const x = Math.max(0, o[k] - min); if (room > 0) o[k] -= x * take / room; }
  b.col[sid] = take;
}
// CONFIRMED (FUN_1040_0fca + FUN_1040_27ee): the only meteor showers are
// ships scrapped in hyperspace: their metal falls on the star they were
// heading to next and kills 50 people (units) per unit of metal. No escape
// into colony ships. The report's number is the people as they are (@1040:27ee
// hands it over as counted; the running 1.2F's Hamal: 2,235 metal, "111 750
// personnes", 23 Dec 2026).
function meteors(G, p) {
  if (!G.meteors) return;
  for (const s of colonies(G, p.id)) {
    const m = G.meteors[s.id]; if (!m) continue;
    const kill = Math.min(popU(s), m * 50);
    setPopU(s, popU(s) - kill);
    msg(G, p.id, `Oh no! ${num(G, kill)} people were killed when a heavy meteor shower hit ${s.name}.`, { icon: 'm9021', star: s.id });
    if (popU(s) <= 0) { msg(G, p.id, `A meteor shower destroyed your colony at ${s.name}.`, { icon: 'm9036', sound: 2001, star: s.id }); removeColony(G, p, s); }
  }
}
// CONFIRMED (FUN_1040_0fca, FUN_1040_23ed and every caller of the report and
// alert routines): 2.0 has no random events. Its files hold the text of a
// nova, a revolt, a volcano, a wormhole, metal found and a fleet lost in
// hyperspace, but its code never shows them (they arrive in later versions).
function randomEvents(G) { if (G.meteors) G.meteors = {}; }

// ---------- colonies ----------
// CONFIRMED (FUN_1040_3645): 10 colonists per colony ship in the fleet;
// income -7501; bar chart terraform 900 / mine 100 / ships 0, or mine 1000
// when the gravity can never pay (ratio over 2.56). The new colony's share is
// set at the end of the turn (afterMovement).
function settle(G, p, s, f) {
  const n = f.colonists || 10;
  f.colonists = 0;
  s.owner = p.id; setPopU(s, n); s.everProfit = false; s._warned = false;
  s.oInc = -7501; s.oSink = 0; s.oStarve = false; s.oNew = true;
  s.terra = hab(p, s).gR > GRL(G) ? 0 : 0.9; s.ship = 0;
  s.queue = []; s.yard = 0; s.yardMetal = 0;
  p.budget.col[s.id] = 0;
  (p.colOrder || (p.colOrder = [])).unshift(s.id); // its slot goes in front (colOrder)
}

// ---------- battles (FUN_1018_0032, 1340, 14f7, 0976, 172a, 1e98, 260b) ----------
// CONFIRMED: the colony's owner holds the star; the others, in random order,
// fight the holder one at a time and the winner holds the star.
// hooks.duel: called after each duel (2.0's and 1.2's reports and debris,
// battle20). With it, each duel is a replay of its own, as 2.0 and 1.2 kept
// them: CONFIRMED (FUN_1018_0032 writes each duel's battle record to the
// game file, FUN_1050_2bf3 @1018:0720, right after the duel, FUN_1018_0976
// @1018:06a9, and before its reports, FUN_1018_260b @1018:0732; 1.2's DoBattleStage @d0004 makes a 'bTTl'
// resource for each duel, AddResource @d0738, before MakeResultMessages
// @d0768). Each
// record holds the two sides' ships at the star as the duel began, and the
// planet when the holder owns it; it gets duel: 0, 1, … and its id is
// passed to hooks.duel (bid) for that duel's reports.
function battle(G, sid, hooks) {
  const s = G.stars[sid];
  const present = G.fleets.filter(f => f.star === sid && f.to == null && fleetCount(f) > 0);
  const planetOwner = s.owner >= 0 && s.pop > 0 ? s.owner : -1;
  const owners = new Set(present.map(f => f.owner)); if (planetOwner >= 0) owners.add(planetOwner);
  const ownerIds = [...owners];
  if (!ownerIds.some(a => ownerIds.some(b => !isAllied(G, a, b)))) return null;
  const startPop = s.pop;
  const perDuel = !!(hooks && hooks.duel);
  // every ship at the star (rec.start); without hooks.duel this is the one replay
  const rec = { id: perDuel ? null : G.nextId++, star: sid, year: G.year + 10, sides: ownerIds, rounds: [], start: [], planetOwner, pop0: s.pop, popR: [] };
  let nDuel = 0, lastRec = null;
  // each player's ships, by design
  const army = {};
  for (const o of ownerIds) army[o] = [];
  for (const f of present) for (const k in f.ships) {
    const d = getDesign(G, f.owner, +k), n = f.ships[k];
    if (!d || n <= 0) continue;
    let e = army[f.owner].find(x => x.d.id === d.id);
    if (!e) { const c = designCost(G, d); e = { d, c, n: 0, n0: 0, alive: [], members: [] }; army[f.owner].push(e); }
    e.members.push({ f, k, n }); e.n += n;
  }
  // CONFIRMED (Amiga DoBattleStage, its CreateBattle part @11e2xx; 1.2's and
  // Windows' the same): a side's designs are listed in its design-slot order
  for (const o of ownerIds) { const L = G.players[o].designs; army[o].sort((x, y) => L.indexOf(x.d) - L.indexOf(y.d)); }
  if (hooks && hooks.refight && hooks.refight.seed != null) for (const o of ownerIds) { const L = hooks.refight.ships[o === hooks.refight.A ? 0 : 1].map(x => x[0]); army[o].sort((x, y) => L.indexOf(x.d.id) - L.indexOf(y.d.id)); } // (the list as it was then)
  for (const o of ownerIds) for (const e of army[o]) { e.n0 = e.n; for (let i = 0; i < e.n; i++) { e.alive.push(rec.start.length); rec.start.push({ o, t: e.d.type, did: e.d.id }); } }
  const planet = planetOwner >= 0 ? { planet: true, o: planetOwner, hp: popU(s), W: G.players[planetOwner].tech.weapons } : null;
  const speedless = !!E.rules(G).speedlessBattles; // (rs.speedlessBattles: the Mac 1.0 reconstruction, where Speed doesn't decide who fires first)
  let debris = 0, lastRounds = 0;
  const hasShips = (o) => army[o].some(e => e.n > 0);
  const standing = (o) => hasShips(o) || (planet && o === planetOwner && planet.hp > 0);
  // units (FUN_1018_1340 / 14f7; 1.2's CalculateGroups @d1194 and
  // CalcOneGroup @d1324, the Amiga's @11e5e2 and @11e776): each design, in
  // list order, is cut into groups of at most N ships, at most 20 groups, the
  // defender's planet first (speed 0). With fewer designs than the limit
  // (5; rs.battleGroups) N starts at the side's ships / the limit, rounded up,
  // and grows while the side has more groups than the limit (the planet
  // counts) and more than its designs (the defender: plus one); with as many
  // designs as the limit, N is the side's ships. Both sides use the larger N,
  // so a side with many designs makes the other's groups as big as its fleet.
  const RF = hooks && hooks.refight; // (a duel fought again for its review: refightDuel, below)
  // (a duel from an original's saved game, js/ho2-save.js: its shots are drawn with the program's own generator, from the seed in the file)
  let RND = RF && RF.seed != null ? (RF.gen === 'amiga' ? amigaRnd : RF.mac ? macRand : borland)(RF.seed) : (a, b) => RI(G, a, b), exact = !!(RF && RF.seed != null);
  // rs.duelSeed ('pc', 'mac', 'amiga'): each duel draws a seed and is fought with the program's own generator from it, as DoOneBattle does (the Mac's seed is the clock,
  // Ticks, DoBattleStage @d0004; a PC's 16 bits, below), so its review, and the original's of a game saved for it (js/ho2-write.js), is the same fight
  const seeded = perDuel && !RF && E.rules(G).duelSeed;
  const LIM = RF ? RF.lim : E.rules(G).battleGroups ? E.rules(G).battleGroups(G) : 5;
  // (rs.battleRefight, the Amiga unpatched: each duel keeps what it started from, so its review can be fought again)
  const keepStart = perDuel && !RF && !!E.rules(G).battleRefight && !E.fixed(G, 'battleGroups');
  const G21 = E.fixed(G, 'groups21');
  const hasPlanet = (o, defending) => !!(defending && planet && o === planetOwner && planet.hp > 0);
  const groupSize = (o, defending) => {
    const es = army[o].filter(e => e.n > 0), ships = es.reduce((a, e) => a + e.n, 0);
    if (!(es.length < LIM)) return ships;
    const pl = hasPlanet(o, defending) ? 1 : 0;
    const count = (g) => { const c = es.reduce((a, e) => a + Math.ceil(e.n / g), 0) + pl; return c > 20 ? -1 : c; };
    let g = trunc((ships + LIM - 1) / LIM); if (g < 2) g = 1;
    for (let c = count(g); (c < 1 || c > LIM) && es.length + (defending ? 1 : 0) < c; c = count(g)) g++;
    return g;
  };
  const units = (o, g, defending) => {
    const U = [];
    if (hasPlanet(o, defending)) U.push({ o, planet: true, init: 0, W: planet.W, S: planet.W, hp: planet.hp, n: 1, idx: [] });
    for (const e of army[o]) {
      if (e.n <= 0) continue;
      const ids = e.alive.slice(0, e.n), size = Math.max(1, g);
      for (let i = 0; i < ids.length && U.length < 20 + (G21 && U.length && U[0].planet ? 1 : 0); i += size)
        U.push({ o, e, type: e.d.type, init: speedless ? 1 : e.d.V, W: e.d.W, S: e.d.S, hp: e.c.hp, debris: trunc(e.c.metal / 5), dmg: 0, idx: ids.slice(i, i + size), n: Math.min(size, ids.length - i) });
    }
    return U;
  };
  // CONFIRMED (CalcOneGroup: Windows FUN_1018_14f7, 1.2 and Mac 2.0.1 @d1324, the Amiga @11e776): a side whose 21st group
  // is cut gets a count of -1, so DoOneBattle's rounds (while both counts are above 0) never start: that side loses all
  // its ships (and the defender its colony) without a shot, and its groups aren't drawn; both such sides: no winner
  // (the patch's 'groups21': the colony has a place of its own, so a colony and 20 designs' groups all fight)
  const tooMany = (o, g, defending) => army[o].reduce((a, e) => a + (e.n > 0 ? Math.ceil(e.n / Math.max(1, g)) : 0), 0) + (hasPlanet(o, defending) ? 1 : 0) > 20 + (G21 && hasPlanet(o, defending) ? 1 : 0);
  const fight = (A, D) => {
    const g = Math.max(groupSize(A, false), groupSize(D, true));
    const bad = [tooMany(A, g, false), tooMany(D, g, true)];
    const side = [units(A, g, false), units(D, g, true)];
    const seed = seeded ? (RI(G, 0, 65535) + (seeded === 'mac' || seeded === 'amiga' ? RI(G, 0, 32767) * 65536 : 0)) : null, d00 = debris;
    if (seeded) { RND = (seeded === 'mac' ? macRand : borland)(seed); exact = true; }
    if (seeded === 'amiga') RND = amigaRnd(seed); // (its seed is the clock, all 32 bits: @11db2e, @11dca6)
    // the duel's own replay: its ships numbered afresh (map: star-wide number -> the duel's)
    let R = rec, map = null;
    if (perDuel) {
      const po = planet && D === planetOwner && planet.hp > 0 ? planetOwner : -1;
      R = { id: G.nextId++, star: sid, year: G.year + 10, duel: nDuel++, sides: [A, D], rounds: [], start: [], planetOwner: po, pop0: po >= 0 ? planet.hp / 1000 : s.pop, popR: [] };
      map = new Map();
      for (const o of [A, D]) for (const e of army[o]) for (const i of e.alive.slice(0, e.n)) { map.set(i, R.start.length); R.start.push(rec.start[i]); }
      R.n0 = { [A]: R.start.filter(u => u.o === A).length, [D]: R.start.filter(u => u.o === D).length };
      // the random state the duel starts from (the Amiga's record seed, +0xae), its ships by design, the planet and its weapons, the limit
      if (keepStart || seeded) R.re = { ...(seeded ? { seed, mac: seeded === 'mac' } : { rs: G.rs }), A, D, lim: LIM, ships: [A, D].map(o => army[o].filter(e => e.n > 0).map(e => [e.d.id, e.n])), php: po >= 0 ? planet.hp : 0, pW: po >= 0 ? planet.W : 0 };
      if (seeded === 'amiga') R.re.gen = 'amiga'; // (refightDuel, js/gamefile20.js)
    }
    const id = (i) => map && i >= 0 ? map.get(i) : i;
    // (grp, display only: each side's groups as the fight cut them, a group's ship numbers or -1 for the colony; the Mac 1.2 skin's
    // battle window draws them as DoOneBattle @d07d0 does, one row a group)
    if (!R.grp) R.grp = side.map((U, k) => (bad[k] ? [] : U.map(u => (u.planet ? -1 : u.idx.map(id)))));
    for (const k of [0, 1]) if (bad[k]) {
      for (const u of side[k]) { u.n = 0; if (u.planet) u.hp = 0; }
      for (const e of army[[A, D][k]]) { e.n = 0; e.alive = []; }
    }
    const tgt = [null, null];
    const up = (U) => U.some(u => u.n > 0);
    const maxInit = Math.max(0, ...side[0].concat(side[1]).map(u => u.init));
    // CONFIRMED (FUN_1018_1e98; 1.2's PickTarget @d1f0e, the Amiga's
    // @11ee5e): one target per side: a group of colony ships, else of
    // satellites, else from a random start among all the side's groups (the
    // planet's too, and drawn even when only the planet is left) the first
    // group of ships, else the planet
    const pickTarget = (U) => {
      const c = U.find(u => !u.planet && u.type === 'colony' && u.n > 0) || U.find(u => !u.planet && u.type === 'satellite' && u.n > 0);
      if (c) return c;
      if (!U.length) return null;
      const i0 = RND(0, U.length - 1);
      let pl = null;
      for (let j = 0; j < U.length; j++) { const u = U[(i0 + j) % U.length]; if (u.planet && u.n > 0) pl = u; if (!u.planet && u.n > 0) return u; }
      return pl;
    };
    let rounds = 0;
    lastRounds = 0;
    while (up(side[0]) && up(side[1]) && rounds < 20000) {
      rounds++;
      const ev = [];
      for (let lvl = maxInit; lvl >= 0; lvl--) {
        for (const U of side) for (const u of U) u.n0 = u.n; // ships hit this level still fire
        for (let k = 0; k < 2; k++) for (const u of side[k]) {
          if (u.init !== lvl || u.n0 <= 0) continue;
          // the planet fires only when it is its side's one group left, as
          // counted when the speed began (CONFIRMED: 1.2's DoOneBattle, the
          // Amiga's @11dc84: the count is updated after each speed)
          if (u.planet && side[k].some(x => !x.planet && x.n0 > 0)) continue;
          for (let i = 0; i < u.n0; i++) { // one shot per ship (satellites too)
            if (!tgt[k] || tgt[k].n <= 0) tgt[k] = pickTarget(side[1 - k]);
            const t = tgt[k]; if (!t) { if (exact) continue; break; } // (the program picks again for every shot left, FUN_1018_172a: a draw each)
            const si = u.planet ? -1 : u.idx[i % u.idx.length];
            const base = (RND(0, 20) + u.W * 5 + 10) * wpn(u.W + 25 - t.S);
            if (t.planet) {
              const d = Math.min(t.hp, base * 4); t.hp -= d; if (t.hp <= 0) { t.hp = 0; t.n = 0; }
              t.dm = (t.dm || 0) + d; // (dm, display only: the damage the target has taken, which 1.2's DrawExplosion @d40f8 places its hit picture by)
              if (ev.length < 80) ev.push({ a: u.o, si: id(si), p: 1, snd: t.hp <= 0 ? 3003 : 3002, dm: t.dm, php: t.hp });
            } else {
              const hit = Math.max(1, trunc(base / 6)), ratio = trunc(hit * 10 / t.hp); // (the sound's ratio: Mac 1.2 HaveGroupShoot @d19ce)
              t.dmg += hit;
              let k2 = 0, ti = t.idx[Math.max(0, t.n - 1)];
              if (t.dmg >= t.hp) { t.dmg = 0; t.n--; debris += t.debris; k2 = 1; } // no carry-over
              if (ev.length < 80) ev.push({ a: u.o, si: id(si), t: t.o, k: k2, ti: id(ti), f: k2 ? 0 : t.dmg / t.hp, snd: k2 ? 3003 : ratio < 2 ? 3000 : ratio < 5 ? 3001 : 3002, dm: t.dmg }); // (a ship that dies is sound 3003 and DrawExplosion's ovals: HaveGroupShoot @d1746 makes it 0xbbb when its hit points are gone)
            }
          }
        }
      }
      lastRounds = rounds;
      const pu = side[1].find(u => u.planet); if (pu) planet.hp = pu.hp;
      if (R.rounds.length < 60) { R.rounds.push(ev); R.popR.push(planet ? planet.hp / 1000 : s.pop); } // (the people after the round: until 23 Dec 2026 before it, so a colony shot dead still had some in the summary, which could call a won battle lost)
    }
    const pu = side[1].find(u => u.planet); if (pu) planet.hp = pu.hp;
    for (const k of [0, 1]) {
      const left = new Map();
      for (const u of side[k]) if (!u.planet) { const a = left.get(u.e) || []; left.set(u.e, a.concat(u.idx.slice(0, u.n))); }
      for (const [e, ids] of left) { e.alive = ids; e.n = ids.length; }
    }
    if (perDuel) {
      const alive = new Set(); for (const o of [A, D]) for (const e of army[o]) for (const i of e.alive.slice(0, e.n)) alive.add(map.get(i));
      const left = (o) => army[o].reduce((x, e) => x + e.n, 0);
      R.survivors = { [A]: left(A), [D]: left(D) };
      R.lost = { [A]: R.n0[A] - left(A), [D]: R.n0[D] - left(D) }; delete R.n0;
      if (exact) { R.allRounds = rounds; R.sky = RND.sky; }
      if (seeded) Object.assign(R.re, { rounds: R.allRounds, debris: debris - d00, left: [A, D].map((o, k) => R.re.ships[k].map(([id]) => (army[o].find(e => e.d.id === id) || { n: 0 }).n)) });
      if (seeded) delete R.allRounds;
      R.pop1 = planet ? planet.hp / 1000 : s.pop;
      R.planetDied = R.planetOwner >= 0 && !(planet.hp > 0);
      R.end = R.start.map((_, i) => alive.has(i) ? 1 : 0);
      G.battles.push(R); lastRec = R;
    }
    return up(side[1]) ? D : up(side[0]) ? A : -1;
  };
  if (RF) { G.rs = RF.rs; fight(RF.A, RF.D); return lastRec; }
  // CONFIRMED (Windows @1018:0032, Mac 1.2F and 2.0.1 DoBattleStage @d0004): the players there but the star's owner, in the order of their numbers, are
  // shuffled; the last holds a star that has no owner there, and the others come at the holder from the end of the list back. (Until 24 Dec 2026 they were
  // listed as their fleets came and sent from the front: the same odds, another battle with the same dice. Found by 2.0.1's own turns.)
  // (s.ghost20: Windows' misreading of a DOS file took their colony and not the galaxy's word that the star is theirs, and that word says who defends, FUN_1018_0032: seen in a game of a DOS and a Windows PC, 25 Dec 2026)
  const keeper = planetOwner < 0 && s.owner >= 0 && s.ghost20 === s.owner && ownerIds.includes(s.owner) ? s.owner : planetOwner;
  const order = ownerIds.filter(o => o !== keeper).sort((a, b) => num20(G, G.players[a]) - num20(G, G.players[b]));
  for (let i = 0; i < order.length; i++) { const j = RI(G, 0, order.length - 1); [order[i], order[j]] = [order[j], order[i]]; }
  let holder = keeper >= 0 ? keeper : order.pop();
  for (const a of order.reverse()) {
    if (holder < 0 || !standing(holder)) { holder = a; continue; } // both sides died: the next one takes over
    if (isAllied(G, a, holder) || !hasShips(a)) continue;
    const ships = (o) => army[o].reduce((x, e) => x + e.n, 0);
    const pre = hooks && hooks.duel ? { A: a, D: holder, nA: ships(a), nD: ships(holder), pop0: planet && holder === planetOwner && planet.hp > 0 ? planet.hp : 0, d0: debris } : null;
    holder = fight(a, holder);
    if (pre) hooks.duel(Object.assign(pre, { winner: holder, debris: debris - pre.d0, rounds: lastRounds, army, planetOwner, bid: lastRec.id }));
  }
  // losses
  const lost = {}, survivors = {};
  for (const o of ownerIds) for (const e of army[o]) {
    let gone = e.n0 - e.n;
    lost[o] = (lost[o] || 0) + gone; survivors[o] = (survivors[o] || 0) + e.n;
    for (const m of e.members) { const x = Math.min(gone, m.n); m.f.ships[m.k] -= x; gone -= x; }
  }
  for (const f of present) {
    for (const k in f.ships) if (f.ships[k] <= 0) delete f.ships[k];
    if (f.colonists) { let c = 0; for (const d of fleetDesigns(G, f)) if (d.type === 'colony') c += f.ships[d.id]; f.colonists = Math.min(f.colonists, c * 10); }
    if (fleetCount(f) === 0 && G.fleets.includes(f)) G.fleets.splice(G.fleets.indexOf(f), 1);
  }
  let planetDied = false;
  if (planet) {
    if (planet.hp <= 0) { const q = G.players[planetOwner]; (hooks && hooks.lose ? hooks.lose : removeColony)(G, q, s); planetDied = true; }
    else setPopU(s, planet.hp);
  }
  // FUN_1018_260b: the metal of every ship destroyed (a fifth each) goes to
  // a winning colony owner, or falls on the star (told to the winner only)
  if (debris > 0 && !(hooks && hooks.duel)) {
    if (holder >= 0 && s.owner === holder) { G.players[holder].metal += debris; msg(G, holder, `You have recovered ${num(G, debris)} metal from the battle at ${s.name}.`, { icon: 'm9046', star: sid, quiet: true }); }
    else { s.metal += debris; if (holder >= 0) msg(G, holder, `${num(G, debris)} metal has fallen onto ${s.name} from your recent battle.`, { icon: 'm9046', star: sid, quiet: true }); }
  }
  if (!perDuel) {
    const alive = new Set(); for (const o of ownerIds) for (const e of army[o]) for (const i of e.alive.slice(0, e.n)) alive.add(i);
    rec.survivors = survivors; rec.lost = lost; rec.pop1 = s.pop; rec.planetDied = planetDied; rec.end = rec.start.map((_, i) => alive.has(i) ? 1 : 0);
    G.battles.push(rec);
  }
  G.stat.battles++; if (planetDied) G.stat.captures++;
  // the engine's record of the battle: the one replay, or (one a duel) the last duel's
  return { ownerIds, survivors, lost, planetOwner, planetDied, startPop, rec: perDuel ? lastRec : rec };
}

// CONFIRMED (FUN_1100_0000 RND, FUN_1000_13e9 rand, FUN_1000_13d6 srand of WINHO.EXE): the C library's generator, a 32-bit state x 0x15a4e35 + 1 whose high
// word's low 15 bits are the draw, taken modulo the range. DoOneBattle (FUN_1018_0976) seeds it from the battle record's +0xae, 16 bits, so a review is the same fight.
function borland(seed) {
  let st = seed & 0xffff;
  const f = (a, b) => { st = (Math.imul(st, 0x15a4e35) + 1) | 0; return a + ((st >>> 16) & 0x7fff) % (b - a + 1); };
  f.sky = []; for (let i = 0; i < 35; i++) { const x = f(10, 435); f.sky.push([x, f(45, 290)]); } // (FUN_1018_3e23, before the first shot: the battle window's 35 stars, drawn or not)
  return f;
}
// CONFIRMED (23 Dec 2026, the English Amiga 2.1, FUN_00126c7c, FUN_00126cc4, FUN_00128ac6): the Amiga's generator is another, a 32-bit
// state x 0x41c64e6d + 0x3039, the draw the state plus itself shifted right 15, taken modulo the range unsigned (divu); DoOneBattle
// (FUN_0011ef16 @11ef38) seeds it with the record's +0xae whole (a long on the Amiga, @11ed74), then draws the 35 stars' places
// (FUN_0012182a) as Windows does. (js/gamefile20.js fights an Amiga game file's battles again with it.)
function amigaRnd(seed) {
  let st = seed >>> 0;
  const f = (a, b) => { st = (Math.imul(st, 0x41c64e6d) + 0x3039) >>> 0; return a + ((st + (st >>> 15)) >>> 0) % ((b - a + 1) >>> 0); };
  f.sky = []; for (let i = 0; i < 35; i++) { const x = f(10, 435); f.sky.push([x, f(45, 290)]); }
  return f;
}
// CONFIRMED (rand @60180, RND @12290, DoOneBattle @d07d0, CalcBattleStars @d435a of Mac 1.2F; 2.0.1's the same): the Mac's: x 0x41c64e6d + 0x3039, the seed all 32 bits, the stars' down-coordinate 35 to 290
function macRand(seed) {
  let st = seed | 0;
  const f = (a, b) => { st = (Math.imul(st, 0x41c64e6d) + 0x3039) | 0; return a + ((st >>> 16) & 0x7fff) % (b - a + 1); };
  f.sky = []; for (let i = 0; i < 35; i++) { const x = f(10, 435); f.sky.push([x, f(35, 290)]); }
  return f;
}
// A duel fought again from where it started (R.re, kept by battle for rs.battleRefight), with the group limit lim, on a copy:
// the game is not touched. The Amiga's review does this (DoOneBattle @11dc84 with its record: RND seeded from the record's
// +0xae, @11dca6, the limit the screen's), so a review can differ from the real duel (js/rules-amiga.js reviewBattle).
function refightDuel(G, R, lim) {
  const X = R.re, sid = R.star, s0 = G.stars[sid];
  const g = Object.create(G);
  const s = Object.assign({}, s0, { owner: X.php > 0 ? X.D : -1 });
  setPopU(s, X.php > 0 ? X.php : 0);
  g.stars = G.stars.slice(); g.stars[sid] = s;
  g.players = G.players.map(p => Object.assign({}, p, { tech: Object.assign({}, p.tech) }));
  if (X.php > 0) g.players[X.D].tech.weapons = X.pW;
  g.fleets = [0, 1].map(k => ({ id: -1 - k, owner: k ? X.D : X.A, star: sid, to: null, fuel: 0, ships: Object.fromEntries(X.ships[k].map(([d, n]) => [d, n])) }));
  g.battles = []; g.stat = { battles: 0, captures: 0 }; g.nextId = G.nextId; g.rs = X.rs;
  const r = battle(g, sid, { duel: () => {}, lose: () => {}, refight: { rs: X.rs, seed: X.seed, gen: X.gen, mac: X.mac, ships: X.ships, A: X.A, D: X.D, lim } });
  if (r) { r.id = R.id; r.duel = R.duel; r.year = R.year; r.refought = true; }
  return r;
}

// rs.reviewOld: a battle older than the last 60 kept with every shot (js/engine.js G.oldDuels), fought again from its record, as the programs' Review does. 5.0.5's, inherited, threw
// on this family's records. The Amiga's review is fought with 4 groups, but with the patch as the turn's duel was (js/rules-amiga.js reviewBattle). 3.0.1 and 4.0.5 have their own.
function reviewOld20(G, id) {
  const r = (G.oldDuels || []).find(x => x.id === id && x.re && x.re.ships); if (!r) return null;
  return refightDuel(G, r, E.rules(G).battleRefight && !E.fixed(G, 'battleGroups') ? 4 : r.re.lim != null ? r.re.lim : 5);
}

// ---------- what a player learns from a battle (FUN_1018_260b) ----------
// CONFIRMED (FUN_1018_260b, Mac 1.2's MakeResultMessages @d2828, the same
// routine): each player's knowledge of a star holds the year of the last
// battle seen there and four strength estimates the computer players use
// (knowledge record +0x16, +0x1a, +0x1e, +0x22, and +0x2a the planet's
// population):
//   e16: the enemy force to beat there; e1a: what it shows to stars within
//   10 ly; e1e: the threat to your own colony; e22: what it shows to your
//   colonies within reach; pop: the planet's population.
// The strengths are the computers' attack ratings (rs.shipPower).
function x12(G, p, sid) { const k = E.know(G, p, sid); return k.x12 || (k.x12 = { by: 0, e16: 0, e1a: 0, e1e: 0, e22: 0, pop: 0 }); }

// ---------- the end of the turn: refuelling, exploring, colonizing ----------
// (No longer used: 2.0 and Mac 1.2 both use pass2_20 below.)
// CONFIRMED (FUN_1040_2fa8; Mac 1.2's ColonizeAndExplore @a3556 is the same):
// at the end of every turn, for every player, each fleet at one of its
// colonies is refuelled and its colony ships take on colonists; then every
// fleet at a star looks at it again (FUN_1040_34e9) and, if the star isn't
// the player's and the fleet carries colonists, founds a colony there
// (FUN_1040_3645). So a colony ship founds a colony at the end of any turn it
// sits at a free star with colonists aboard, not only when it arrives (the
// engine's colonizing on arrival is turned off with canColonize). Battles are
// fought to the end before this, so a star with your fleet left is never
// someone else's colony.
function refuel(G) {
  const rs = E.rules(G);
  for (const p of G.players) {
    const mine = G.fleets.filter(f => f.owner === p.id && f.star != null && f.to == null && fleetCount(f) > 0);
    for (const f of mine) {
      if (G.stars[f.star].owner !== p.id) continue;
      f.fuel = fleetMaxRange(G, f);
      let c = 0; for (const d of fleetDesigns(G, f)) if (d.type === 'colony') c += f.ships[d.id];
      f.colonists = c * 10;
    }
    for (const f of mine) {
      if (!G.fleets.includes(f)) continue;
      const s = G.stars[f.star];
      observe(G, p, s.id);
      if (s.owner < 0 && (f.colonists || 0) > 0 && fleetDesigns(G, f).some(d => d.type === 'colony')) {
        G.stat.colonized++;
        rs.settle(G, p, s, f);
        observe(G, p, s.id);
        msg(G, p.id, rs.colonizedText ? rs.colonizedText(G, p, f, s) : `You have colonized ${s.name}.`, { icon: 'm9031', sound: 7018, star: s.id });
      }
    }
  }
}
// CONFIRMED (FUN_10c0_0c50 -> FUN_1020_1a2d): the exploring sound goes by the
// star's quality 0..20: 6000 at 15 or more, 6002 from 1 to 14, 6001 at 0. The
// quality is 0 when the gravity ratio is over 2.56, else
// (max(23, 100 - g(g+1)) x max(40, 100 - t(t+1))) / 527 + 2 with g = ratio/10 -
// 10 and t = temperature gap / 33 °F, +1 (to 20 at most) for more than 10,000
// metal. (5.0.5 also gives 0 when the ratio is over 2 and the gap over 50 °F.)
function starQuality(p, s) {
  const { gR, dT } = hab(p, s);
  let q = 0;
  if (gR <= 256) {
    const gi = trunc(gR / 10) - 10, ti = trunc(dT / 330);
    q = trunc(Math.max(23, 100 - gi * (gi + 1)) * Math.max(40, 100 - ti * (ti + 1)) / 527) + 2;
  }
  if (s.metal > 10000) q = Math.min(20, q + 1);
  return q;
}
function exploreQuality(G, p, s) { const q = starQuality(p, s); return q >= 15 ? 'good' : q > 0 ? 'mediocre' : 'bad'; }
// CONFIRMED (FUN_1040_31c3): 2.0 sorts planets by one line only, gravity more
// than 2.56 times home's (or under 1/2.56): such a planet never pays. There is
// no "barely habitable" band as in 5.0.5.
function planetClass(G, gs) { return gs > 2.56 || gs < 1 / 2.56 ? 'inhospitable' : 'good'; }

// ---------- the end of the game (FUN_1040_3bd4, FUN_1040_3fa6, FUN_1050_09e3) ----------
// CONFIRMED: at the end of each turn a player with no colonies (budget slots
// only for Savings and Technology) is marked as dying (state 5), colony ships
// or not, and every player is told "%s has just been eliminated from the
// game." (strings 726-727, FUN_1050_09e3); if they still have none at the end
// of the next turn they are out for good, and a colony founded in between
// brings them back (state 1) (FUN_1040_3bd4). A player already out for good comes back the same way: every state of 4 and up becomes 1 when
// the player has a colony again (CONFIRMED in Windows FUN_1040_3bd4 and Mac 2.0.1's DoGameEndStuff @a3b08, which EndTurn calls for every player each turn
// with no test of the state before it: state 5 is dying, the year less 10 is out), so `!p.alive` reviving below is the original's, not a slip.
// The state word is a HUMAN's Auto Play mode (1 = he plays, 2 = the computer plays when he is slow, 3 = the computer plays all his turns; ChangeAutoPlay
// @1014f2 and doAutoPlayDialog @12243c in Mac 2.0.1), and 4 and up means out: it is not a human-or-computer flag. Who is a computer is the player's INDEX
// (below the header's +6 word, the number of computers: EndTurn @a0280, FUN_1040_0038 @1040:02bb), and a computer's word is 1 from New Game on (FUN_1030_1299
// sets every slot to 1). So a revived computer stays a computer, in the original too, and no turn waits for a human nobody plays. From 2010 on, with more than one
// player, the only player who is neither out nor dying wins (FUN_1040_3fa6;
// strings 728-729). Nothing removes an out player's fleets: they still fight,
// and a computer's still move (FUN_1040_0038 runs the computer turn for every
// computer slot, @1040:02bb).
function checkElimination(G) {
  const humans = E.humans(G);
  for (const p of G.players) {
    if (!p.alive) { if (!G.over && colonies(G, p.id).length) { p.alive = true; p.dying = false; delete p.outYear; } continue; }
    if (colonies(G, p.id).length) { if (p.dying) delete p.outYear; p.dying = false; continue; }
    if (!p.dying) {
      p.dying = true; p.outYear = G.year + 10; // (the galaxy's year in the turn his last colony goes: the turn after keeps it as his state, DoGameEndStuff, 2.0.1 @a3b08)
      for (const q of humans) {
        if (q === p) msg(G, q.id, 'You have just been eliminated from the game.', { icon: 'p3040', sound: 7020, big: 'p3040' });
        else msg(G, q.id, `${p.name} has just been eliminated from the game.`, { icon: 'm9036', sound: 7020 });
      }
    } else { p.alive = false; p.dying = false; if (p.outYear == null) p.outYear = G.year; }
  }
  if (!G.over && G.wonFile == null && !E.rules(G).noWinner && G.year + 10 > 2009 && G.players.length > 1) { // (rs.noWinner: the Mac 1.0 reconstruction, which names no winner)
    const standing = G.players.filter(p => p.alive && !p.dying);
    if (standing.length === 1) {
      G.over = true; G.winner = standing[0].id;
      for (const q of humans) {
        if (q.id === G.winner) msg(G, q.id, 'Congratulations! You have just won the game.', { icon: 'p3030', sound: 7021, big: 'p3030' });
        else msg(G, q.id, `${G.players[G.winner].name} has just won the game.`, { icon: 'p3040', sound: 7020, big: 'p3040' });
      }
    }
  }
  // every human is out: the original plays on, and so does the remake (js/engine.js playOn); an online game or the AI rules' ends here
  if (!G.over && !G.players.some(p => p.human && p.alive)) { G.over = true; G.winner = -2; }
  for (const q of G.players) { sync20(G, q); flushExplores20(G, q); } // the turn's last reports (log20)
}

// ---------- colony order (FUN_1040_3645) ----------
// CONFIRMED (FUN_1040_3645 @1040:3705; Mac 1.2's ColonizeStar @a3d84, its
// BlockMove @a3e3c): a new colony's budget slot is put in front of all the
// others, which move up one. The computer players go through the slots in
// that order, so the newest colony comes first and the home planet last.
function colOrder(G, p) {
  const own = (p.colOrder || []).filter((sid, i, a) => G.stars[sid].owner === p.id && a.indexOf(sid) === i);
  for (const s of colonies(G, p.id)) if (!own.includes(s.id)) own.push(s.id);
  return own;
}

// ---------- names (FUN_1040_4028, FUN_1020_4711, FUN_1050_1ec9) ----------
// CONFIRMED (FUN_1040_4028): computers are named at random, without repeats
// and never with a human's name, from string ids 112-131 (men) or 224-243
// (women). (2.0 also adds the humans' names to a names file on disk and
// draws from it; that file isn't kept.)
const MALE_NAMES = ['Alex', 'Bert', 'Carl', 'John', 'Ed', 'Frank', 'Gary', 'Howard', 'Bob', 'Joe', 'Kirk', 'Larry', 'Paul', 'Nick', 'Dave', 'Peter', 'Ralph', 'Sam', 'Tim', 'Walter'];
const FEMALE_NAMES = ['Andrea', 'Beth', 'Christie', 'Mary', 'Leslie', 'Laura', 'Natalie', 'Heather', 'Imelda', 'Jennifer', 'Kathy', 'Louise', 'Melissa', 'Nancy', 'Elizabeth', 'Patricia', 'Sue', 'Barbara', 'Wendy', 'Anne'];
// CONFIRMED (FUN_1050_1ec9 @1050:1fd5): a computer is a woman half the time
// (gender = random(0, 1) x 500)
const FEMALE_COMPUTERS = 0.5;
// CONFIRMED (FUN_1020_4711, with the tables at DS:0x242 = string ids 336,
// 304, 288, 256 and DS:0x24a = 14, 23, 15, 18 names): a new design, the
// computers' and the starting ones, is named from its class's list
const SHIP_NAMES = {
  scout: ['Needle', 'Explorer', 'Looker', 'Columbus', 'Magellan', 'Intrepid', 'Wanderer', 'Rudolph', 'Eagle', 'Sparrow', 'Ranger', 'Whisper', 'Weasel', 'Enterprise'],
  fighter: ['Killer', 'Destroyer', 'Demon', 'Hurricane', 'Typhoon', 'Slasher', 'Patton', 'Stingray', 'Blaster', 'Conan', 'Serpent', 'Dragon', 'Tornado', 'Wraith', 'Storm', 'Dagger', 'Sword', 'Lance', 'Arrow', 'Constitution', 'Reliant', 'Panther', 'Nightmare'],
  colony: ['Spreader', 'Mother', 'Expander', 'Nina', 'Pinta', 'Santa Maria', 'Stork', 'Freedom', 'Kon Tiki', 'Minnow', 'Taurus', 'Minerva', 'Egg', 'Peaceful', 'Hardy'],
  satellite: ['Defender', 'Stopper', 'Protector', 'Eye', 'Armor', 'Shield', 'Peach', 'Caltrop', 'Washington', 'Gabriel', 'Sun Dog', 'Mercy', 'Vision', 'Apple', 'Pebble', 'Rock', 'Stone', 'Berry'],
};
// CONFIRMED (FUN_1020_4711; 1.2's and Mac 2.0.1's GiveTypeCoolName @9457e):
// up to 100 tries at a random name from the class's list that no design has;
// after 100 tries the last one is kept. (Players can rename designs.) 2.0's
// list also holds the names humans gave their own designs, kept in the names
// file by FUN_10e8_0f64 (Mac AddNewTypeNameToPrefs); the remake keeps no
// names file, so it is the built-in list.
// (In a game in another language, rs.languages, the draw is from the
// version's own list and its names, E.ownName; the name is then put in the
// game's language, so the game plays the same.)
function designName(G, p, type, left) { // (left: the name behind the list of types, js/ai-12.js maintainShipTypes)
  // (with the names humans gave this class in earlier games: the names file, rs.namesFile)
  const names = E.namesFile(G, (E.ownRules(G).shipNames || SHIP_NAMES)[type] || ['Ship'], 'ships', type);
  const used = new Set(p.designs.filter(d => !d.scrapped).map(d => E.ownName(G, d.name, 'ships'))); if (left) used.add(E.ownName(G, left, 'ships'));
  let n = names[0];
  for (let i = 0; i < 100; i++) { n = names[RI(G, 1, names.length) - 1]; if (!used.has(n)) break; }
  return E.gameName(G, n, 'ships');
}

// ---------- messages ----------
// CONFIRMED (FUN_1030_1299 @1030:14c9): every player's message list starts
// with reports 1000 and 1001, strings 672-673 (FUN_10c0_0b3b gives them the
// credit pictures 3115 and 3116)
const WELCOME = [
  ['Spaceward Ho! Version 2.0.1 by Peter Commons.', { icon: 'm9004', sound: 11111 }],
  ['Artwork by Howard Vives.', { icon: 'm9024' }],
];

// =====================================================================
// 2.0's turn, routine by routine (WINHO.EXE, read in docs/coverage-20.md).
// 1.2 (js/rules-12.js) has the same routines, read in its own code, and
// plays this turn too (docs/12-findings.md).
// =====================================================================

// ---------- shares, per mille (every pass-1 and pass-2 routine) ----------
// CONFIRMED (FUN_1040_0925 @1040:0960-09fe, 0aea @0b4f-0b8e and @0c3b-0c87,
// 1479 @15f5-164a, 1b11 @1b9f-1bdb, 27ee @2869-28d3): a share of an amount
// is worked out as trunc(M x pm / 1000) while M is under $2,000,000, and
// as trunc(M / 1000) x pm above. Nothing divides by the total of the bars:
// the shares are used as they stand (the computers' add up to a little
// more than 1,000, FUN_1020_35f9 rounds each one up).
const share20 = (M, pm) => !(pm > 0) ? 0 : M < 2000000 ? trunc(M * pm / 1000) : trunc(M / 1000) * pm;
const pmOf = (x) => Math.round((x || 0) * 1000);
const keyPm = (p, k) => pmOf(k === 'sav' ? p.budget.savings : k === 'tech' ? p.budget.tech : p.budget.col[k]);
const setKeyPm = (p, k, v) => { const f = v / 1000; if (k === 'sav') p.budget.savings = f; else if (k === 'tech') p.budget.tech = f; else p.budget.col[k] = f; };
// the budget slots in 2.0's order (player +0xec0, 0x30 bytes each): set up
// as Savings, Technology, home (FUN_1030_1299 @1030:19b2-1b32); a new colony's
// slot goes in front (FUN_1040_3645 @1040:3722); a lost one is taken out
// (FUN_1040_38c0). The computers, the budget window and every loop of the
// turn go through them in this order.
function slots20(G, p) {
  if (!p.slots20) {
    const cols = colOrder(G, p), home = cols.length ? cols[cols.length - 1] : null;
    p.slots20 = cols.slice(0, -1).concat(['sav', 'tech']).concat(home != null ? [home] : []);
  }
  for (const s of colonies(G, p.id)) if (!p.slots20.includes(s.id)) p.slots20.unshift(s.id);
  return p.slots20;
}
// the budget's rows, as the program keeps them ('sav', 'tech' or a star), and a row dragged by its name to another's place (FollowStarNameClick,
// 1.2F @c2388, 2.0.1 @c23f0): the rows between move up or down one, and the turn goes through them in the new order
const budgetSlots20 = (G, p) => slots20(G, p).filter(k => typeof k !== 'number' || G.stars[k].owner === p.id);
function moveSlot20(G, p, from, to) {
  const L = budgetSlots20(G, p); to = Math.max(0, Math.min(L.length - 1, to));
  if (from === to || !(from >= 0 && from < L.length)) return false;
  L.splice(to, 0, L.splice(from, 1)[0]); p.slots20 = L; p.colOrder = L.filter(k => typeof k === 'number');
  return true;
}
const colIds20 = (G, p) => slots20(G, p).filter(k => typeof k === 'number' && G.stars[k].owner === p.id);
const colOrder20 = (G, p) => colIds20(G, p);
function shareOf20(G, p) {
  const M0 = Math.max(0, p.savings);
  return (k) => share20(M0, keyPm(p, k));
}
// a colony's money: its share, less its loss if it loses money
function colonyMoney20(G, p, s, share) {
  const inc = s.oInc || 0;
  return share(s.id) + (inc < 0 ? inc : 0);
}

// ---------- a colony's bars: terraform, mine, ships, per mille ----------
// CONFIRMED (FUN_1040_0aea, FUN_1040_269d, FUN_1010_04a7): each colony has
// three bars; a finished part is set to -1 and stays -1: no routine sets it
// back, the planet window won't let it be dragged (FUN_1010_04a7 beeps on a
// bar below 0) and the computers leave it alone (FUN_1020_35f9 @1020:385b).
// The remake keeps them as s.bars = [T, X, S]; s.terra and s.ship (the
// panel's sliders) are kept in step, and a change there is read back.
function setBars20(s, T, X, S) {
  s.bars = [T, X, S];
  s.ship = clamp(S, 0, 1000) / 1000;
  const t = Math.max(0, T), x = Math.max(0, X);
  if (t + x > 0) s.terra = t / (t + x);
  else if (T === -1 && X !== -1) s.terra = 0;
  else if (X === -1 && T !== -1) s.terra = 1;
  s._bsig = s.terra + '|' + s.ship;
  return s.bars;
}
function bars20(s) {
  if (s.bars && s._bsig === s.terra + '|' + s.ship) return s.bars;
  // moved on the planet panel: the other bars share what the moved one
  // leaves, as 2.0's drag does (FUN_1010_060a); a finished part stays -1
  const td = !!s.bars && s.bars[0] === -1, xd = !!s.bars && s.bars[1] === -1;
  let S = clamp(Math.round((s.ship || 0) * 1000), 0, 1000), T, X;
  const rest = 1000 - S, tf = s.terra == null ? 0.5 : s.terra;
  if (td && xd) { T = -1; X = -1; S = 1000; }
  else if (td) { T = -1; X = rest; }
  else if (xd) { X = -1; T = rest; }
  else { T = Math.round(rest * tf); X = rest - T; }
  return setBars20(s, T, X, S);
}
// CONFIRMED (Mac 1.2F and 2.0.1 DoVBarClick @c0446, 3.0.1 @d0582, 4.0.5 @5060c;
// WINHO.EXE FUN_1010_060a): dragging one of a row of bars per mille (a colony's
// Terraform, Mine and Ships; the research bars), one step: the bar goes to v
// (0-1,000), d = v - its share, and the others that are not finished (-1) make
// up the change out of unlocktot = 1,000 - its share (not their own total):
// when unlocktot is 0 and d < 0 each gets max(1, trunc(-d / n)) (it reads 1
// below 2); when d > unlocktot each above 0 goes to 0; else each loses
// trunc(d x its share / unlocktot). The dragged bar is then 1,000 less the
// others above 0 (not below 0). n should be the number of others not finished,
// but the code never sets its count back to 0: on the Mac 1.2F, 2.0.1 and
// 3.0.1 it starts from whatever the stack held, in 4.0.5 from 0 at the click,
// in WINHO.EXE from 0 when the program starts, and it grows by n at every step.
// It is read only in the first branch, whose bars are all equal (each gets the
// same), and the next step shares them in proportion: they stay equal and the
// dragged bar goes where the pointer is, whatever the count was. The remake
// takes n (the one step it changes is gone at the next). Returns whether a
// share changed.
function vbarStep(b, i, v) {
  const was = b.join(), d = v - b[i];
  let U = 1000 - b[i]; if (U < 0) U = 0; // ("unlocktot < 0!", VDebugStr)
  const others = b.map((x, k) => k !== i && x >= 0 ? k : -1).filter(k => k >= 0), n = others.length;
  if (U === 0 && d < 0) others.forEach(k => { const q = trunc(-d / n); b[k] = q < 2 ? 1 : q; });
  else if (U < d && d > 0) others.forEach(k => { if (b[k] > 0) b[k] = 0; });
  else if (U !== 0) others.forEach(k => { b[k] -= trunc(d * b[k] / U); });
  let T = 0; b.forEach((x, k) => { if (k !== i && x > 0) T += x; });
  b[i] = 1000 - T > 0 ? 1000 - T : 0;
  return b.join() !== was;
}
// a drag on bar i of a row (a share per mille, -1 finished, which beeps and
// is left alone) to v: one step (WINHO.EXE, a step at each mouse move), or with
// poll (the Mac's loop, which goes round while the button is down whether the
// mouse moves or not) steps until nothing changes
function vbarDrag(b, i, v, poll) {
  if (b[i] < 0) return b;
  v = clamp(Math.trunc(v), 0, 1000);
  if (!poll) { if (v !== b[i]) vbarStep(b, i, v); return b; } // (nothing when the bar is already there: FUN_1010_060a @071b, the Amiga's FUN_001126a0)
  for (let k = 0; k < 100 && vbarStep(b, i, v); k++);
  return b;
}
// a colony's bar dragged (the planet window: bar 0 Terraform, 1 Mine, 2 Ships):
// returns the three as they now are. WINHO.EXE (FUN_1010_060a) and the Amiga
// (2.1, FUN_001126a0: the same sharing, its count never set back either) take
// one step at each mouse move; rs.vbarPoll (the Mac rulesets) as many as its
// loop does.
function dragColonyBar20(G, p, s, i, v) {
  const b = bars20(s).slice();
  vbarDrag(b, i, v, !!E.rules(G).vbarPoll);
  return setBars20(s, b[0], b[1], b[2]).slice();
}
// a research bar dragged (the Technology window: DoVBarClick kind 2, the same
// sharing as a colony's bars, above; Windows 4.0.5's FUN_0045a5d6 too, which
// goes round while the button is down as the Mac's does): the shares per
// mille as they stand (the panel keeps them as fractions of 1: x 1,000), a
// step or, with rs.vbarPoll, as many as the loop takes; kept as fractions
function dragTechV(G, p, key, pm) {
  const L = E.TECHS.filter(k => !(k === 'radical' && E.feature(G, 'noRadical')));
  const i = L.indexOf(key); if (i < 0) return;
  const tot = L.reduce((a, k) => a + (p.talloc[k] || 0), 0), sc = tot > 2 ? 1 : 1000;
  const b = L.map(k => Math.round((p.talloc[k] || 0) * sc));
  vbarDrag(b, i, pm, !!E.rules(G).vbarPoll);
  L.forEach((k, j) => { p.talloc[k] = b[j] / 1000; });
}
// the colony's class (slot +0x12): 0 paying, 1 losing, 2 losing with a
// gravity ratio over 2.56 (FUN_1040_27ee @1040:2f55-2f96, FUN_1040_3645)
const cls20 = (p, s) => s.cls20 != null ? s.cls20 : (s.oInc || 0) >= 0 ? 0 : hab(p, s).gR > 256 ? 2 : 1;

// ---------- pass 1 (FUN_1040_0038 @1040:02de-038b) ----------
// For each player in turn: the computer plans (FUN_1020_0000), then
// scrapping (FUN_1040_0fca: marked fleets and ship types, scrapMarked20), the
// losing colonies (0925), terraforming and mining (0aea), shipbuilding
// (1479), research (1b11), the fleets move (23ed, with every route checked
// first, 25ce) and the bars are restored (269d). Every loop goes through the
// budget slots in order. 2.0 runs this for every player, out or not
// (economyForAll).
function economy20(G, p) {
  // CONFIRMED (FUN_1040_0038 @1040:02af): report 1010 to every player
  msg(G, p.id, `The game has been updated to the year ${G.year + 10}.`, { icon: 'm9024', sound: 2000, quiet: true });
  if (!p.human && told20(G, p) && p.inbox.length > 1) p.inbox.unshift(p.inbox.pop()); // (the remake's computers have scrapped as they planned, js/ai-12.js: those reports come after it)
  // (EndTurn, 1.2F @a02bc-a02d8: the record's figures are kept after the computer has planned and before ScrapFleetsAndTypes; the remake's computer has
  // scrapped by now, so its metal comes off the figure kept, and is counted as this turn's gain, +0x14)
  if (p.c0 && p.scrapGot) p.c0.metal -= p.scrapGot;
  scrapMarked20(G, p); // FUN_1040_0fca: the ship types marked last turn
  sync20(G, p); flushScraps20(G, p); // report-list bookkeeping (log20), for the meteor report's name
  const share = shareOf20(G, p);
  p.oRefund = 0; p.gain20 = p.scrapGot || 0; delete p.scrapGot;
  // CONFIRMED (FUN_1040_0925 @1040:0925-0ae9): a losing colony whose share
  // won't cover its loss loses people, pop x share / loss - 100; with none
  // left it is abandoned (FUN_1040_38c0). The "no growth" flag is cleared.
  for (const sid of colIds20(G, p)) {
    const s = G.stars[sid];
    s.oStarve = false;
    const inc = s.oInc || 0, sh = share(sid);
    if (inc >= 0 || sh + inc >= 0) continue;
    // (the product is 32 bits in every program, so a big colony far in debt wraps round: KillUnsupportedStars, 1.2F @a0960 and 2.0.1 @a0954, DOS a000:4d33, Windows 1040:0925, the Amiga's before FUN_0011b886. Played in 2.0.1, 24 Dec 2026:
    // 274,000 people, $52,378 for a loss of $92,379 left 15,776. 1.0 has no program to say, and is left without it. 3.0.1 and 4.0.5 have turns of their own.)
    const all = popU(s) * sh, u = Math.max(0, trunc((E.fixed(G, 'starve32') || E.rules(G).id === '10' ? all : all | 0) / -inc) - 100);
    setPopU(s, u);
    if (u === 0) { msg(G, p.id, `You have abandoned ${s.name}.`, { icon: 'm9036', star: s.id }); removeColony20(G, p, s); }
    else { msg(G, p.id, `Your colony at ${s.name} is not receiving sufficient funds to support itself.`, { icon: 'm9020', sound: 3002, star: s.id }); }
  }
  for (const sid of colIds20(G, p)) terraMine20(G, p, G.stars[sid], colonyMoney20(G, p, G.stars[sid], share));
  // CONFIRMED (FUN_1040_1479 @1040:15db-164a): the Ship bar's share of the colony's money
  for (const sid of colIds20(G, p)) {
    const s = G.stars[sid], M = colonyMoney20(G, p, s, share), B = bars20(s);
    shipyard(G, p, s, M, M > 0 && B[2] > 0 ? share20(M, B[2]) : 0);
  }
  // CONFIRMED (FUN_1040_1b11): research from the Technology slot's share
  const T = share('tech');
  if (T <= 0) msg(G, p.id, 'You are not spending any money on technology research.', { icon: 'm9011', quiet: true }); // every turn
  research20(G, p, T);
  for (const sid of colIds20(G, p)) restoreBars20(G, p, G.stars[sid]);
}
// CONFIRMED (FUN_1040_0aea @1040:0aea-0fc9; 1.2's TerraformMineStars @a0a9e
// is the same): a bar above 0 is spent, whether the planet still needs it
// or not (a planet already at your temperature is "completely terraformed"
// again and its money refunded):
// - terraforming: warns when more than $50 goes into a class-2 colony; the
//   first $5,000 ever goes into the planet; then the temperature moves
//   isqrt(money / 2) tenths of a degree toward yours; a step bigger than
//   the gap sets it to yours, refunds 2 x (step - gap)^2 and sets the bar to -1;
// - mining: 15 x isqrt(money) metal; more than the planet has (not equal)
//   takes what is left, refunds ((excess^2 + 224) / 225) and sets the bar to -1;
//   "You should probably abandon it" when the gravity ratio is over 2.56.
function terraMine20(G, p, s, M) {
  if (M <= 0) return;
  let [T, X, S] = bars20(s);
  const h = hab(p, s);
  if (T > 0) {
    let t = share20(M, T);
    if (t > 50 && cls20(p, s) === 2) msg(G, p.id, `Warning: you are terraforming ${s.name}, a planet that will never become profitable.`, { icon: 'm9013', star: s.id });
    s.oSink = s.oSink || 0;
    if (s.oSink < 5000) { const x = Math.min(5000 - s.oSink, t); s.oSink += x; t -= x; }
    const step = isqrt(trunc(t / 2)), gap = h.dT;
    if (step > gap) {
      p.oRefund += 2 * (step - gap) * (step - gap);
      s.t = p.homeT; T = -1;
      msg(G, p.id, `You have completely terraformed ${s.name}.`, { icon: 'm9017', star: s.id });
    } else s.t += (s.t < p.homeT ? 1 : -1) * step / 10;
  }
  if (X > 0) {
    let got = isqrt(share20(M, X)) * 15;
    const have = Math.max(0, Math.floor(s.metal));
    if (got > have) {
      const ex = got - have;
      p.oRefund += trunc((ex * ex + 224) / 225);
      got = have; X = -1;
      msg(G, p.id, h.gR > GRL(G) ? `${s.name} has run out of metal. You should probably abandon it.` : `${s.name} has run out of metal.`, { icon: 'm9001', star: s.id });
    }
    s.metal -= got; p.metal += got; p.gain20 = (p.gain20 || 0) + got; // (gain20: the record's +0x14, mined or recovered this turn; no routine reads it, js/ho2-write.js writes it)
  }
  setBars20(s, T, X, S);
}
// CONFIRMED (FUN_1040_269d @1040:269d-27ed; 1.2's RestoreStarsBars @a24e2):
// every turn, for every colony, the bars above 0 are scaled up to fill
// 1,000 (each += bar x (1000 - total) / total), so a finished part's share
// goes to the others. With none above 0: both finished -> Ship 1,000;
// mining finished on a class-2 colony -> Ship 1,000, Terraform 0;
// terraforming finished -> Mine 500, Ship 500; otherwise Terraform 500,
// Ship 500.
function restoreBars20(G, p, s) {
  let [T, X, S] = bars20(s);
  const tot = Math.max(0, T) + Math.max(0, X) + Math.max(0, S);
  if (tot === 0) {
    if (T === -1 && X === -1) S = 1000;
    else if (X === -1 && cls20(p, s) === 2) { S = 1000; T = 0; }
    else { if (T === -1) X = 500; else T = 500; S = 500; }
  } else {
    if (T > 0) T += trunc(T * (1000 - tot) / tot);
    if (X > 0) X += trunc(X * (1000 - tot) / tot);
    if (S > 0) S += trunc(S * (1000 - tot) / tot);
  }
  setBars20(s, T, X, S);
}
// CONFIRMED (FUN_1040_1b11): as research() but each technology's money is
// its per-mille share of the Technology money, the share as it stands
// (player +0x36..+0x3e x T / 1000, or T / 1000 x the share from $2,000,000):
// no sum and no rescaling, so the computers' shares, which their research
// shift (ai-12.js) can leave at 999 or 998 in all, spend just that. (The
// remake rescaled them to 1,000 until 24 Dec 2026, as 3.0.1's rules once
// did.) The panel keeps the shares as fractions of 1 once a bar is dragged,
// per mille before (dragTechV's sc)
function research20(G, p, T) {
  let tot = 0; for (const k of TECH5) tot += p.talloc[k] || 0;
  for (const k of TECH5) {
    // (each share is taken as it stands, whether or not the five make 1,000: SpendTechMoney @a1af0-a1b3c, 23 Dec 2026; shares of 1 are the remake's own older games')
    const pm = tot > 2 ? (p.talloc[k] || 0) : Math.round((p.talloc[k] || 0) * 1000);
    const X = share20(T, pm);
    let pts = trunc(isqrt(trunc(X / DIV[k])) * RI(G, 60, 140) / 100);
    while (pts > 0) {
      const L = trunc(p.tprog[k] / 100), frac = 100 - p.tprog[k] % 100, cost = levelCost(k, L);
      if (cost <= 0) { p.tprog[k] += frac; continue; }
      const need = trunc(frac * cost / 100);
      if (pts > need) { p.tprog[k] += frac; pts -= need; }
      else { p.tprog[k] += trunc(pts * 100 / cost); pts = 0; }
    }
    const lvl = trunc(p.tprog[k] / 100);
    if (lvl > p.tech[k]) {
      p.tech[k] = lvl;
      msg(G, p.id, `Your ${TECHLABEL[k]} Technology has reached level ${lvl}.`, { icon: TECHICON[k], sound: 2000, tech: k });
    }
  }
}

// ---------- routes (FUN_1040_25ce, FUN_1068_03a9, FUN_1068_0a94) ----------
// CONFIRMED (FUN_1040_25ce, called for every fleet before it moves by
// FUN_1040_23ed @1040:2454 and after the end-of-turn refuelling by
// FUN_1040_2fa8 @1040:310f; 1.2's CheckFleetDestination @a23d2): a fleet at a
// star whose next stop isn't its destination has its route planned again
// from where it is (FUN_1068_03a9 with the Range of its design); with no
// route it stops there: "Your %s can no longer reach %s." (report 1023,
// string 695).
function route20(G, f, tgt) {
  const r = route(G, f, tgt);
  if (r && r.length) f.routeTo = tgt;
  return r;
}
// (Before the moves each fleet's is looked at as its own turn to leave comes, so report 1023 stands among the others' arrivals: rs.leaving, js/engine.js
// turnStep, asked only with fleetsNewestFirst, which 3.0.1 and 4.0.5 don't have. f.lost20: a computer's fleet sent by a colony's route it can't fly, js/ai-12.js.)
function leaving20(G, f) {
  const p = G.players[f.owner]; if (!p) return;
  if (f.lost20 != null && !f.sat) { const to = f.lost20; // (on a satellite it is Windows' scrambled mark from a DOS file, js/ho2-save.js, not a star, and stays)
    delete f.lost20; if (f.star != null && f.dest == null) msg(G, p.id, `Your ${E.fleetLabel(G, f)} can no longer reach ${G.stars[to].name}.`, { icon: 'm9038', star: f.star }); }
  replan20(G, p, [f]);
}
function replan20(G, p, which) {
  for (const f of which || G.fleets) {
    if (f.owner !== p.id || f.star == null || f.to != null || f.routeTo == null) continue;
    const stops = (f.dest != null ? [f.dest] : []).concat(f.path || []);
    const fin = stops[stops.length - 1];
    if (!stops.length || f.dest === fin || fin !== f.routeTo) continue; // (a fleet just come to a stop has no next one yet (+0xc is -1, MoveShips), so its last leg is planned again too)
    const r = route(G, f, fin);
    if (!r || !r.length) {
      msg(G, p.id, `Your ${E.fleetLabel(G, f)} can no longer reach ${G.stars[fin].name}.`, { icon: 'm9038', star: f.star });
      f.dest = null; f.path = null; f.routeTo = null;
    } else { f.dest = null; f.path = r; }
  }
}
// CONFIRMED (FUN_1040_23ed @1040:23ed-24a5; Mac 2.0.1 MoveShips @a20e2, 1.2
// MoveShips @a20ee): a leg's fuel is spent when the fleet arrives, not when it
// leaves. The route routine (FUN_1068_0a94, GiveFleetPath @110d56) keeps the
// leg's length in the fleet (+0xe), and the turn the fleet reaches the star
// adds it to the fuel used (+4) and clears it; in flight the fleet's fuel used
// is still what it was at the last star. (3.0.1, MoveShips @a26ac, and 4.0.5,
// FUN_004357fc and the Mac's MoveShips @c272e, do the same: rules-301, -405.)
// The engine takes the fuel as a fleet leaves (departures), so departs20 gives
// it back and keeps it in f.legFuel, and legFuelArrives takes it on arrival.
// Nothing in the turn or the computers reads the fuel of a fleet in flight, so
// only what a fleet in flight shows as its fuel changes.
function departs20(G, f) {
  const d = legDist20(G, f);
  if (d <= f.fuel + 1e-9) { f.fuel += d; f.legFuel = d; } // within its fuel: it leaves (the engine takes d back)
  return true;
}
// CONFIRMED (GoAttack @9252c, the Mac's 2.0.1 the same, the Amiga's @114fd4; GiveFleetPath @110d56; seen in the running 1.2F, 23 Dec 2026): a computer
// player's fighters go by the route worked out from the colony the attack was planned from, wherever they are. A route of one leg is flown as it stands,
// with that colony's distance (time and fuel), so f.leg20 = { to, d } (js/ai-12.js goAttack) says what it is; one with stops is planned again from the
// fleet's own star as it leaves (CheckFleetDestination @a23d2), as orderMove plans it.
function legDist20(G, f) {
  if (f.leg20 && f.leg20.to === f.dest) return f.leg20.d;
  return starDist(G, f.star, f.dest);
}
function legFuelArrives(f) { delete f.leg20; if (f.legFuel != null) { f.fuel -= f.legFuel; delete f.legFuel; } }
// CONFIRMED (FUN_1040_23ed @1040:24a5-25a2): the messages are written as the
// fleet moves (pass 1, before any battle), from the player's own record of
// the star: at a stop on a route "… has stopped at %s on the way to %s."
// (1025); at the destination "Your fleet of %s has arrived at %s." (1024)
// only if the record says the star is explored and is the player's colony,
// or nobody's and the fleet is not of Colony Ships.
function fleetArrives20(G, f) {
  legFuelArrives(f);
  const p = G.players[f.owner];
  if (!p || !told20(G, p) || f.star == null) return true;
  const s = G.stars[f.star], k = E.know(G, p, s.id), label = E.fleetLabel(G, f);
  if (f.path && f.path.length) msg(G, p.id, E.report(25, label, s.name, G.stars[f.path[f.path.length - 1]].name), { icon: 'm9038', star: s.id, quiet: true });
  else if (k.explored) {
    const owner = k.owner == null ? -1 : k.owner;
    if (owner === p.id || (owner < 0 && !fleetDesigns(G, f).some(d => d.type === 'colony')))
      msg(G, p.id, `Your fleet of ${label} has arrived at ${s.name}.`, { icon: 'm9038', star: s.id, quiet: true });
  }
  return true;
}

// ---------- battles: a pair of reports a duel (FUN_1018_0032, FUN_1018_260b) ----------
// CONFIRMED (FUN_1018_0032 @1018:0032-0772): each duel at a star is a battle
// of its own (its own replay record, FUN_1050_2bf3) and FUN_1018_260b (1.2's
// MakeResultMessages @d2828, the same routine) runs after each one, for the
// attacker (record +0) and then the defender (+2):
// - the attacker: won -> 1033 and the debris falls onto the planet (1052);
//   lost -> 1034;
// - the defender: won -> at its own colony the debris goes to its metal
//   (1051), elsewhere onto the planet (1052); the report is 1035 when it has
//   no ships left there, else 1033; lost -> 1009 when it had no ships there,
//   else 1034, and its colony is gone (star owner -1, @1018:309c);
// - when both sides died the debris is lost;
// - the one that lost now knows whose star it is (view +0x26): the other side's, a colony with no ships there too, or nobody's when both died in a
//   duel of more than one round (1.2F @d2828, 2.0.1 @d285e, Windows @1018:260b); its Info Date stays. The winner's own look comes after (ExploreStar);
// - each side's battle estimates (x12) are written as below; a defender
//   computer puts more of its metal into defence.
// The lost colony's slot is taken out in pass 2 (FUN_1040_27ee @1040:29e3).
// CONFIRMED (FUN_10c0_0c50, jump table @10c0:0cc6; 1.2's PlayAnnounceSound
// @130f08): reports 1033-1035 play no sound at all (entries 0x21-0x23 jump
// past the call), 1009 "destroyed your colony" plays 2001. Each report points
// at its own duel's replay (battle: bid) and says whether the player won
// (won: auto play stops on it).
// CONFIRMED (FUN_1018_260b): what each report keeps in its record's spare
// bytes (+8, the first word: see log20 below): 1033 and 1034 your ships lost
// (@1018:2ab8, 2752, 2dfb, 3137), 1035 and 1009 the attacker's player number
// (@1018:3174, 2dd0); 1051 and 1052 nothing (@1018:2b12, 31ce, 3229).
function battle20(G, sid) {
  const s = G.stars[sid], year = G.year + 10, rs = E.rules(G);
  const name = (o) => G.players[o].name;
  const power = (army, o, t) => (army[o] || []).reduce((a, e) => a + (t == null || e.d.type === t ? e.n * rs.shipPower(G, e.d) : 0), 0);
  const duel = (x) => {
    const { A, D: Df, winner: w, army, rounds, pop0 } = x;
    const surv = (o) => (army[o] || []).reduce((a, e) => a + e.n, 0);
    const W = pop0 > 0 ? G.players[Df].tech.weapons : 0, pp = pop0 > 0 ? planetPower(pop0, W) : 0;
    let debris = x.debris;
    const whose = (o, other) => { E.know(G, G.players[o], sid).owner = w < 0 && rounds > 1 ? -1 : other; };
    { // the attacker
      const k = x12(G, G.players[A], sid); k.by = year;
      if (w === A) {
        msg(G, A, `You won a battle at ${s.name}. You lost ${x.nA - surv(A)} of your ships. ${name(Df)} lost ${x.nD}.`, { icon: 'p3000', star: sid, battle: x.bid, won: true });
        if (debris) { msg(G, A, `${num(G, debris)} metal has fallen onto ${s.name} from your recent battle.`, { icon: 'm9046', star: sid, quiet: true }); s.metal += debris; debris = 0; }
        k.e16 = 0; k.e1a = 0; k.e1e = 0; k.e22 = 0; k.pop = 0;
      } else {
        msg(G, A, `You lost a battle at ${s.name}. You lost ${x.nA} of your ships. ${name(Df)} lost ${x.nD - (w === Df ? surv(Df) : 0)}.`, { icon: 'm9025', star: sid, battle: x.bid, won: false });
        whose(A, Df);
        const ws = w === Df ? Df : -1, fs = ws < 0 ? 0 : power(army, ws, 'fighter') + power(army, ws, 'scout');
        k.pop = pop0;
        k.e16 = (ws < 0 ? 0 : power(army, ws)) + pp + 1;
        if (RI(G, 1, 2) === 1 && pop0 > 0) k.e16 -= fs - 1;
        k.e1a = RI(G, 1, 2) === 1 ? 0 : (ws < 0 ? 0 : power(army, ws, 'satellite')) + pp;
        k.e1e = 0; k.e22 = fs;
      }
    }
    { // the defender
      const q = G.players[Df], k = x12(G, q, sid); k.by = year;
      // (FUN_1018_260b, the Amiga's @11f53e: a person's too, whose character counts once the computer plays for them; one not drawn yet, js/ai-12.js makeAI, gets it then)
      if (pop0 > 0) { if (q.ai && q.ai.v12) metalDef20(q.ai, w !== Df); else if (q.human) (q.def20 = q.def20 || []).push(w !== Df ? 1 : 0); }
      k.pop = 0;
      const colony = s.owner === Df && s.ghost20 !== Df;
      if (w === Df) {
        if (surv(Df) < 1) msg(G, Df, `${s.name} successfully defended itself against an enemy attack from ${name(A)}.`, { star: sid, battle: x.bid, won: true, lost: x.nD }); // (lost: the satellites, a word of the report's record nothing prints)
        else msg(G, Df, `You won a battle at ${s.name}. You lost ${x.nD - surv(Df)} of your ships. ${name(A)} lost ${x.nA}.`, { icon: 'p3000', star: sid, battle: x.bid, won: true });
        if (colony) { q.metal += debris; q.gain20 = (q.gain20 || 0) + debris; msg(G, Df, `You have recovered ${num(G, debris)} metal from the battle at ${s.name}.`, { icon: 'm9046', star: sid, quiet: true }); debris = 0; }
        else if (debris) { msg(G, Df, `${num(G, debris)} metal has fallen onto ${s.name} from your recent battle.`, { icon: 'm9046', star: sid, quiet: true }); s.metal += debris; debris = 0; }
        k.e16 = 0; k.e1a = 0; k.e22 = 0;
        if (pop0 < 1) k.e1e = 0;
        else {
          const e = power(army, Df) - power(army, Df, 'fighter'), r = RI(G, 1, 5); // (what is left but the fighters; 23 Dec 2026)
          if (r < 3 && rounds > 1) k.e1e = e;
          else if (r < 5) k.e1e = trunc(e / 10);
        }
      } else {
        if (x.nD === 0) msg(G, Df, `${name(A)} destroyed your colony at ${s.name}.`, { icon: 'm9036', sound: 2001, star: sid, battle: x.bid, won: false });
        else msg(G, Df, `You lost a battle at ${s.name}. You lost ${x.nD} of your ships. ${name(A)} lost ${x.nA - (w === A ? surv(A) : 0)}.`, { icon: 'm9025', star: sid, battle: x.bid, won: false });
        whose(Df, A);
        if (s.owner >= 0 && s.ghost20 === s.owner) { s.owner = -1; delete s.ghost20; } // (@1018:309c: whoever defended and lost, the galaxy says nobody's)
        const ws = w === A ? A : -1, all = ws < 0 ? 0 : power(army, ws);
        k.e16 = all + 1;
        if (pop0 < 1) {
          k.e1a = RI(G, 1, 2) === 1 ? 0 : (ws < 0 ? 0 : power(army, ws, 'satellite'));
          k.e1e = 0; k.e22 = ws < 0 ? 0 : power(army, ws, 'fighter') + power(army, ws, 'scout');
        } else {
          k.e1a = RI(G, 1, 2) === 1 ? 0 : all;
          k.e1e = 0; k.e22 = all;
        }
      }
    }
  };
  // a colony lost in a duel: the star is nobody's at once; its slot goes in pass 2
  const lose = (G2, q, st) => { st.owner = -1; st.pop = 0; st.queue = []; st.yard = 0; st.yardMetal = 0; };
  const res = battle(G, sid, { duel, lose });
  if (res) res.reported = res.knows = true;
  return res;
}

// ---------- each player's report list, and the meteor report's stale name ----------
// CONFIRMED (FUN_10c0_0e20 @10c0:0e20-0ec7): every report is a 0x31-byte
// record in the player's record (+0x4d4, count at +0x4d2): the code (+0),
// a word (+2), two more (+4, +6) and 0x29 spare bytes (+8) copied only when
// the caller passes them. The list is never cleared (this turn's reports are
// found from its "updated to the year" report, FUN_10c0_14bd); it starts with
// the two credits (FUN_1030_1299 @1030:14c2-14d0, count 2) in a record
// allocated zeroed (FUN_10c8_04f9: GlobalAlloc flags 0x42). When a report
// arrives with 50 in the list, the count drops to 40 and records 10-49 move
// down to 0-39 (@10c0:0e31-0e5e); records 40-49 keep their bytes. So the
// k-th report a player gets (k = 1, 2, …, after the credits) goes into a
// record never written before while k <= 48, and from then on into the
// record that report k - 10 was written to; a report that passes no spare
// bytes keeps what was there.
// CONFIRMED (FUN_10c0_0784 case 1009 @10c0:09b9-09d5): "%s destroyed your
// colony at %s." names the player whose number is the first spare word (+8):
// the name at game header +0x16 + 16 x number (the 1,562-byte header,
// FUN_1030_0000 @1030:000c). The meteor report (FUN_1040_27ee @1040:2ab3-2ac8)
// passes none, so it names whatever the first spare word of the report ten
// back held (or, if that one passed none either, of the one ten before it,
// and so on): player 0 within the first 48 reports. What each report puts
// there (the callers of FUN_10c0_0e20, docs/coverage-20.md):
// - a fleet's label (FUN_1068_0b69: "one %s …", "%d %s …", or the design's
//   name for none), so its first two letters: 1016 a fleet scrapped
//   (@1040:116c-11bb), 1019 ships built (@1040:1939-1956), 1023 can't reach
//   (@1040:2651-267d), 1024 arrived, 1025 stopped (@1040:250e-258e);
// - 1017 a design scrapped: the design's name (@1040:13b2-13cd);
// - 1031 explored: the star's gravity x 100 / your home's (@1040:3551-3584);
// - 1033, 1034 your ships lost, 1035 and 1009 the attacker (FUN_1018_260b);
// - every other report (and the chat reports, @1040:05ed-061f, 0681-0690):
//   none.
// A number of 20 or more (letters make big numbers) points past the names
// into the rest of the header, or past its end, where 2.0 itself would stop
// with a General Protection Fault; the remake then prints no name.
// (Mac 2.0.1, js/rules-mac20.js, keeps the same list: AddNewMessage @130fba)
const log20On = (G) => E.rules(G).id === 'dos' || E.rules(G).id === 'mac20' || E.rules(G).id === 'amiga' || E.rules(G).id === 'amiga21'; // 1.2 prints a blank report instead (rules-12.js)
// who has a list of reports: AddNewMessage (Mac 2.0.1 @130fba, 1.2 @131052) takes any player's record, and the computers' lists in the programs' files grow as a person's do
const told20 = (G, p) => p.human || !!E.rules(G).computerReports;
function log20(p) { return p.log20 || (p.log20 = { n: 0, w: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], t: null, i: 0, defer: [], pend: [] }); }
// a report goes into the list; spare: its first spare word, or null for none.
// Returns the word the record held before (what a report with none shows).
function addLog20(L, spare) {
  const k = ++L.n, j = k % 10;
  const old = k <= 48 ? (L.pre && L.pre[k]) || 0 : L.w[j]; // (pre: what an original's saved game holds there, js/ho2-save.js)
  L.w[j] = spare == null ? old : spare & 0xffff;
  return old;
}
const word2 = (t) => { t = String(t || ''); return (t.charCodeAt(0) & 0xff) | ((t.length > 1 ? t.charCodeAt(1) & 0xff : 0) << 8); };
const labelWord20 = (n, name) => word2(n === 1 ? 'one' : n < 1 ? name : String(n) + ' ');
const countOf = (t) => t === 'one' ? 1 : parseInt(t, 10);
// (a player's number in the program: a game from an original's file, js/ho2-save.js, may have the people in other places)
// the metal kept for defence (+0x4b0) after a battle at a colony: 70 at least if it was lost, 40 at least, then 10 more up to +0x4ae
function metalDef20(ai, lost) {
  if (lost && ai.metalDef < 70) ai.metalDef = 70;
  if (ai.metalDef < 40) ai.metalDef = 40;
  ai.metalDef = Math.min(ai.metalDef + 10, ai.colDef);
}
const num20 = (G, p) => G.order20 ? G.order20[p.id] : p.id, numbered20 = (G, i) => G.players[G.order20 ? G.order20.indexOf(i) : i];
const playerNamed = (G, t) => { let q = null; for (const x of G.players) if (t.startsWith(x.name) && (!q || x.name.length > q.name.length)) q = x; return q; };
// which of 2.0's reports a message of the remake is, and its first spare
// word: undefined (not one of 2.0's), null (none), a number, or
// { explore: number } (sent in 2.0's pass 2, FUN_1040_2fa8)
function spare20(G, p, m) {
  const t = String(m.text || ''); let r;
  if (m.chat) return null;
  if ((r = /^Built (one|\d+) /.exec(t))) return labelWord20(countOf(r[1]));
  if ((r = /^Your fleet of (one|\d+) .* has (arrived at|stopped at) /.exec(t))) return labelWord20(countOf(r[1]));
  if ((r = /^Your (one|\d+) .* can no longer reach /.exec(t))) return labelWord20(countOf(r[1]));
  if (/^You have explored /.test(t) && m.star != null) {
    return { explore: Math.floor(G.stars[m.star].g * 100 / p.homeG + 1e-9) };
  }
  if ((r = /^You (won|lost) a battle at .*\. You lost (\d+) of your ships\./.exec(t))) return +r[2];
  if ((r = / successfully defended itself against an enemy attack from (.*)\.$/.exec(t))) { const q = playerNamed(G, r[1]); return q ? num20(G, q) : 0; }
  if ((r = /^(.*) destroyed your colony at /.exec(t))) { const q = playerNamed(G, r[1]); return q ? num20(G, q) : 0; }
  if (/^(The game has been updated to the year|You have abandoned|Your colony at .* is not receiving sufficient funds|Warning: you are terraforming|You have completely terraformed|You have ships queued at|You are spending money on shipbuilding|You are not spending any money on technology|You have colonized|Oh no! |You have recovered |You have just been eliminated|Congratulations! You have just won)/.test(t)) return null;
  if (/ has run out of metal\.| Technology has reached level | metal has fallen onto | population growth rate has slowed\.| has just become a profitable colony\.|It’s a baby boom!| has just been eliminated from the game\.| has just won the game\./.test(t)) return null;
  return undefined;
}
// count the player's messages so far this turn into its list; explore
// reports wait for 2.0's pass 2 when defer is set (the remake sends them as
// the fleets arrive)
function sync20(G, p, defer) {
  if (!told20(G, p) || !log20On(G)) return;
  const L = log20(p), box = p.inbox || [];
  if (L.t !== G.turn) { L.t = G.turn; L.i = 0; }
  for (; L.i < box.length; L.i++) {
    const m = box[L.i], w = spare20(G, p, m);
    if (w === undefined) continue;
    if (w && w.explore != null) { if (defer) L.defer.push({ star: m.star, w: w.explore }); else addLog20(L, w.explore); continue; }
    addLog20(L, w);
  }
}
function flushExplores20(G, p, sid) {
  if (!told20(G, p) || !log20On(G)) return;
  const L = log20(p);
  L.defer = L.defer.filter(x => { if (sid != null && x.star !== sid) return true; addLog20(L, x.w); return false; });
}
// CONFIRMED (FUN_1040_0fca @1040:0fca-11bb, 13a4-13cd): 2.0 scraps at the
// start of the next turn (after the "updated to the year" report), with
// report 1016 for each marked fleet, in fleet-list order (newest first), then
// 1017 for each marked design. The computers mark and are scrapped within
// their own plan (js/ai-12.js scraps at once); a human's marks are carried
// out at that point of the turn (scrapMarked20). The reports are kept in
// this list until then.
function scrapped20(G, p, f, d) {
  if (!p || !told20(G, p) || !log20On(G)) return;
  const L = log20(p);
  if (f) L.pend.push({ f: f.id, w: labelWord20(fleetCount(f), (fleetDesigns(G, f)[0] || {}).name) });
  else if (d) L.pend.push({ d: p.designs.indexOf(d), w: word2(d.name) });
}
// CONFIRMED (LISTSHIPTYPESDLGPROC's WM_COMMAND, @10e8:0a23-0a96: the "Scrap
// This Type" check box, item 400 of dialog 31, sets design +0x26 to 1 minus
// itself and ticks the box to match; Mac 2.0.1 ListShipTypes @11116e and 1.2
// @110fc0, DITL 6000 item 17 "Scrap This Type" / "Modèle à recycler"; Amiga
// FUN_00122412, the toggle gadget's state): Ship Types only marks a type, and
// a second click takes the mark off, until End Turn. Nothing reads the mark
// before the turn: the build window still queues a marked type
// (BUILDSHIPSDLGPROC @10e8:1bf9, Mac AddTypeToQueue @113094, Amiga @121612:
// rs.queueMarked), and it still counts toward the 20 designs (10e8:1538).
// `how`: 'command' toggles; left out or true marks; false unmarks.
// CONFIRMED (FUN_10f0_0000, the Ships menu's item 0x196; Mac 2.0.1 and 1.2
// ScrapCurrentFleet @112848 / @1128ce): Scrap Current Fleet sets the
// selected fleet's +8 to 1 minus itself, redraws the fleet box and the menus,
// and plays no sound; the item then reads "Don't Scrap Current Fleet"
// (strings 0x168 / 0x169, FUN_1090_0388; Mac STR# 1010.9-10, SetMenuItems).
// The fleet panel shows "Fleet to be scrapped for metal." in place of where
// the fleet is or is going (FUN_1088_230b @string 1a2c; Mac
// DrawSelectedFleetInfo @c504c). Nothing else reads the mark before the
// turn: the fleet can still be given orders (Mac FollowPathDrag @c69ba and
// GiveFleetPath don't look at it; 3.0.1 added the "scrap heap" alert), and is
// scrapped before it moves. There is no purchase to undo (ships are built at
// the turn). `how` as for flagScrapDesign20.
function flagScrap20(G, f, how) {
  f.scrap301 = how === 'command' ? !f.scrap301 : how !== false;
  return f.scrap301;
}
function flagScrapDesign20(G, p, d, how) {
  d.scrap301 = how === 'command' ? !d.scrap301 : how !== false;
  return d.scrap301;
}
// CONFIRMED (FUN_1040_0fca @1040:105a-1478, called in the player's first
// pass right after the computer's plan, @1040:02de; Mac 2.0.1
// ScrapFleetsAndTypes @a0df6 from EndTurn @a02e0, 1.2 @a0e02, Amiga
// FUN_0011aa10 from FUN_00119f18): every fleet of a marked type is scrapped
// where it is (3/4 of its metal to a human; over someone else's star the
// metal stays on that star; in hyperspace it falls on the next star), then
// the type leaves every queue (in shipyard: what was paid toward it is lost
// when it was first in line) and the list, with report 1017: its name, its
// ships, and the metal that came back to you (only fleets at your own stars
// add to it, @1040:1102-1136: rs.scrapTypeOwnMetal). Before support,
// shipbuilding and moves, so the ships don't move or fight first.
// Marked fleets first, in the fleet list's order (newest first), each with
// report 1016: "Your fleet of %s at %s has been scrapped for %s metal.", its
// metal only when it came back to you (@1040:1175-11a6: times the star's
// owner being you). In hyperspace the fleet's star is -1, and 2.0 reads
// "star -1", the 0x21 bytes before the star list (limbo20, below).
function scrapMarked20(G, p) {
  for (const f of G.fleets.filter(x => x.owner === p.id && x.scrap301).reverse()) scrapTold20(G, p, f);
  for (const d of p.designs) if (d.scrap301 && !d.scrapped) { E.scrapDesign(G, p.id, d.id); d.scrap301 = false; }
}
// one fleet scrapped, and its report 1016
function scrapTold20(G, p, f) {
  const rs = E.rules(G);
  const at = f.star != null && f.to == null ? f.star : null, label = E.fleetLabel(G, f);
  // the patch (fix 'scrapLimbo'): "hyperspace" (3.0.1's word), no metal back
  const L = at != null ? { name: G.stars[at].name, own: G.stars[at].owner === p.id }
    : E.fixed(G, 'scrapLimbo') ? { name: 'hyperspace', own: false } : (rs.limbo || limbo20)(G, p);
  const m = E.scrapFleet(G, f);
  msg(G, p.id, `Your fleet of ${label} at ${L.name} has been scrapped for ${num(G, L.own ? Math.floor(m) : 0)} metal.`, { icon: 'm9014', star: at, quiet: true });
}
// CONFIRMED (FUN_1040_0fca @1040:117b-11bb, the report @10c0:0784 case 0x3f8;
// DOSHO.EXE the same): a fleet in hyperspace has star -1 (fleet +0xa), and
// report 1016 takes "star -1" as any other. The galaxy block (0x2062) is a
// 0x3a-byte header and then the 0x21-byte stars: a star's owner at +0x3e and
// its name at +0x52 from the block plus 0x21 x its number. Star -1's owner is
// the header's word at +0x1d and its name the bytes from +0x31. The header's
// +0xe..+0x35 are the 20 player slots' home stars (FUN_1030_03ba sets them to
// 0..19 for a Random galaxy, FUN_1030_0c97 picks them for the other shapes,
// for all 20 slots), little-endian words below 190. So the name starts at the
// high byte of slot 17's home star, always 0: an empty name ("at  has been",
// two spaces). The owner word is the high byte of slot 7's (0) and the low
// byte of slot 8's, i.e. 256 x slot 8's home star, which is a player's number
// only when slot 8's home is star 0, and then only player 0's: only then is
// the metal shown. (The metal itself is scrapped as always: a meteor shower
// at the fleet's next star.) Nothing here is random: the remake writes the
// same. The Amiga reads the same header big-endian (FUN_0011aa10, report
// FUN_0010dc66): an empty name too, the owner slot 7's home star.
const homeSlot20 = (G, i) => G.homes20 && G.homes20[i] != null ? G.homes20[i] : G.players[i] ? G.players[i].homeStar : i;
function limbo20(G, p) {
  return { name: '', own: num20(G, p) === 0 && homeSlot20(G, 8) === 0 };
}
// Mac 2.0.1 and 1.2 (ScrapFleetsAndTypes @a0f76-a0fb4 / @a0f82-a0fc0,
// GetReportString's case 1016 @13082e / @130838): the same header, 0x22-byte
// stars, big-endian: star -1's owner is slot 7's home star (+0x1c), and its
// name, a C string from +0x31 (the star's Pascal name at +0x52, read from
// +0x53), is the low byte of slot 17's home star followed by slot 18's high
// byte (0): one character, the Mac Roman letter of that star's number (none
// for star 0). The report window is Geneva 9 (CreateReportWin @130162);
// codes below 32 have no letter, and the remake shows the missing-character
// box for them. The metal is shown when slot 7's home star's number is the
// player's.
// Mac Roman 0x80-0xbf (star numbers go up to 189)
const MAC_HIGH = 'ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø';
const macChar = (c) => c === 0 ? '' : c < 32 || c === 127 ? '□' : c < 127 ? String.fromCharCode(c) : MAC_HIGH[c - 128];
function limboMac20(G, p) {
  return { name: macChar(homeSlot20(G, 17) & 0xff), own: homeSlot20(G, 7) === num20(G, p) };
}
// The Amiga (js/rules-amiga.js; FUN_0011aa10 @11ab40-11ab82, report case
// 0x10 in FUN_0010dc66: star x 0x22 + galaxy + 0x52, a C string): the Mac's
// big-endian header, but the name read from +0x30, the high byte of slot 17's
// home star, so always empty; the owner slot 7's home star (+0x1c)
function limboAmiga20(G, p) {
  return { name: '', own: homeSlot20(G, 7) === num20(G, p) };
}
function flushScraps20(G, p) {
  if (!told20(G, p) || !log20On(G)) return;
  const L = log20(p), fs = L.pend.filter(x => x.f != null).sort((a, b) => b.f - a.f), ds = L.pend.filter(x => x.d != null).sort((a, b) => a.d - b.d);
  for (const x of fs.concat(ds)) addLog20(L, x.w);
  L.pend = [];
}
// the name report 1009 prints for a stale word (FUN_10c0_0784 @10c0:09b9)
function staleName20(G, w) {
  const i = w & 0xfff; // (0x16 + 16 x w) & 0xffff lands on name i when i < 20
  if (i < 20) { const q = numbered20(G, i); return q ? q.name : ''; }
  return '';
}

// ---------- Send Message (SENDMESSAGEDLGPROC @1070:1396; Mac 2.0.1 SendMessage @120f42) ----------
// CONFIRMED (strings 176-210; Mac STR# 3000-3002 and SendMessage, the same
// window): "Send Message To Who?" the other players; "Saying What?" I Like,
// I Don't Like, I Own; "About What?" Planet or Player (I Own: Planet only,
// SetCellsToObjTypes); "Which One?" your colonies for I Own
// (SetCellsToOwnedStars), the nearby stars for a planet (the selected one
// first, SetCellsToNearbyStars), the other players for a player. The codes:
// 0x40c / 0x40d a planet liked / not, 0x40e / 0x40f a player, 0x410 owned.
// At most ten a turn (string 160). Reported in pass 2 (FUN_1040_0038
// @1040:05d4-0690), after each player's income and colonizing: to the
// receiver "%s sends a message saying he likes %s." (reports 1036-1040, she:
// 1041-1045), to the sender "You sent a message to %s saying you like %s."
// (1046-1050); an "I own" about a star the sender does own marks it as the
// sender's on the receiver's map (@1040:062f-0668).
function canned20() {
  // (FUN_10c0_0784 @10c0:0a1f: a message about the player who reads it says "you")
  const name = (G, m, r) => m.code === 0x40e || m.code === 0x40f ? (r != null && m.a === r && E.rules(G).id === 'dos' ? 'you' : (G.players[m.a] || {}).name || '') : (G.stars[m.a] || {}).name || '';
  const verb = ['likes', 'doesn’t like', 'likes', 'doesn’t like', 'owns'], you = ['like', 'don’t like', 'like', 'don’t like', 'own'];
  const planet = [['Planet', 'nearby'], ['Player', 'players']];
  return {
    style: 'steps', title: 'Send Message', prompts: ['Send Message To Who?', 'Saying What?'],
    actions: [{ label: 'I Like', parts: [['About What?', 'about', planet], ['Which One?', 'which']] },
      { label: 'I Don’t Like', parts: [['About What?', 'about', planet], ['Which One?', 'which']] },
      { label: 'I Own', parts: [['About What?', 'about', [['Planet', 'owned']]], ['Which One?', 'which']] }],
    to: (G, pid) => E.cannedList(G, pid, 'players'),
    list: (G, pid, kind, sel) => E.cannedList(G, pid, kind, sel),
    make: (G, from, to, i, v) => ({ to, a: v[1], code: i === 2 ? 0x410 : 0x40c + i + (v[0] === 1 ? 2 : 0) }),
    said: (G, m) => { const p = G.players[m.from]; return `${p.name} sends a message saying ${p.female ? 'she' : 'he'} ${verb[m.code - 0x40c]} ${name(G, m, m.to)}.`; },
    told: (G, m) => `You sent a message to ${G.players[m.to].name} saying you ${you[m.code - 0x40c]} ${name(G, m)}.`,
    news: (G, m) => ({ code: m.code, subject: m.a }),
    effect: (G, m, q) => { if (m.code === 0x410 && G.stars[m.a] && G.stars[m.a].owner === m.from) E.know(G, q, m.a).owner = m.from; },
  };
}

// ---------- pass 2 (FUN_1040_0038 @1040:04c3-06d5) ----------
// For each player in turn: savings, interest, lost colonies, meteors,
// growth and income (FUN_1040_27ee), then refuelling, exploring, colonizing
// and routes (FUN_1040_2fa8); the pool is then kept between $0 and
// $999,999,999. 2.0 runs it for every player, out or not.
function pass2_20(G) {
  for (const p of G.players) {
    const told = holdExplores20(G, p);
    income20(G, p);
    colonize20(G, p, told);
    p.savings = clamp(p.savings, 0, MONEY_MAX);
    E.deliverCanned(G, p.id, G.players.map((_, i) => numbered20(G, i))); // the messages (Send Message, above), the senders in the program's order of players (an opened game's, G.order20): DOS 2.0's own turn, 24 Dec 2026
  }
  E.clearCanned(G);
}
// CONFIRMED (FUN_1040_27ee): the kept money is the Savings slot's share;
// with the refunds it earns 10 x isqrt of itself (@1040:2946-2995); then for
// each colony slot in order: a colony lost in a battle (or left with no
// people) is taken out (FUN_1040_38c0); ships scrapped in hyperspace fall
// as a meteor shower, 50 people (units) a unit of metal, report 1053, and a
// colony left with no one gets report 1009 and is taken out; growth as in
// 5.0.5 (always, the "no growth" flag being cleared); income; profit and
// baby-boom reports; the colony's class (0 paying, 1 losing, 2 losing with
// a gravity ratio over 2.56).
function income20(G, p) {
  sync20(G, p, true);
  const share = shareOf20(G, p);
  const saved = share('sav') + (p.oRefund || 0);
  const interest = E.rules(G).noInterest ? 0 : 10 * isqrt(saved); // (rs.noInterest: the Mac 1.0 reconstruction)
  let M = saved + interest, gross = 0, net = 0;
  p.oRefund = 0; p.oKept = 0;
  for (const sid of slots20(G, p).slice()) {
    if (typeof sid !== 'number') continue;
    const s = G.stars[sid];
    if (s.owner !== p.id || !(s.pop > 0)) { removeColony20(G, p, s); continue; }
    const m = G.meteors && G.meteors[sid];
    if (m > 0) {
      const kill = Math.min(popU(s), m * 50);
      setPopU(s, popU(s) - kill);
      msg(G, p.id, `Oh no! ${num(G, kill)} people were killed when a heavy meteor shower hit ${s.name}.`, { icon: 'm9021', star: s.id });
      if (popU(s) <= 0) {
        // report 1009, "%s destroyed your colony at %s.", with no player
        // given: the name is the one left in the record (log20, above)
        let who = '';
        if (told20(G, p) && log20On(G)) { sync20(G, p, true); who = (E.rules(G).staleName || staleName20)(G, addLog20(log20(p), null)); }
        // the patch (fix 'meteorReport'): the report names the meteor shower
        if (E.fixed(G, 'meteorReport')) who = 'A meteor shower';
        msg(G, p.id, `${who} destroyed your colony at ${s.name}.`, { icon: 'm9036', sound: 2001, star: s.id });
        if (told20(G, p) && log20On(G)) log20(p).i = p.inbox.length;
        removeColony20(G, p, s); continue;
      }
    }
    const before = s.oInc == null ? -7501 : s.oInc;
    const mx = O.maxPopU(p, s);
    let u = popU(s), add;
    if (u >= mx) add = trunc(mx / 1000) + RI(G, 0, trunc(mx / 10000));
    else if (before <= -7500) add = Math.min(trunc(mx / 1000), 2 * u) + RI(G, 0, 5);
    else if (E.rules(G).growthOnce) {
      // rs.growthOnce (the Amiga, ComputeIncomeAndPopulation @11bef0-11bf2e): RND(0, max / 100), then RND(0, 5), and the
      // smaller sum, without drawing again (js/rules-amiga.js)
      const r2 = RI(G, 0, trunc(mx / 100)), r1 = RI(G, 0, 5);
      add = Math.min(trunc(mx / 20) + r2, 2 * u + r1);
      if (u + add >= mx) msg(G, p.id, `${s.name}’s population growth rate has slowed.`, { icon: 'm9030', star: s.id, quiet: true });
    } else {
      const r1 = RI(G, 0, 5), r2 = RI(G, 0, trunc(mx / 100)), base = trunc(mx / 20);
      add = base + r2 < 2 * u + r1 ? base + RI(G, 0, trunc(mx / 100)) : 2 * u + RI(G, 0, 5);
      if (u + add >= mx) msg(G, p.id, `${s.name}’s population growth rate has slowed.`, { icon: 'm9030', star: s.id, quiet: true });
    }
    u += add; setPopU(s, u);
    const h = hab(p, s), inc = incomeU(u, h.H, IDIV(G), WLN(G));
    s.oInc = inc;
    if (inc > 0) { M += inc; gross += inc; }
    net += inc;
    if (before < 0 && inc >= 0) { s.everProfit = true; msg(G, p.id, `${s.name} has just become a profitable colony.`, { icon: 'm9000', sound: 2000, star: s.id }); }
    if (before <= -7500 && inc > -7500) msg(G, p.id, `It’s a baby boom! The population at ${s.name} has started growing quickly.`, { icon: 'm9023', star: s.id });
    s.cls20 = inc >= 0 ? 0 : h.gR > GRL(G) ? 2 : 1;
  }
  p.savings = M;
  p.oInterest = interest; p.oInc = gross;
  p.lastGross = gross; p.lastIncome = net; p.lastInterest = interest; p.lastNet = net + interest;
}
// CONFIRMED (FUN_1040_2fa8 @1040:2fa8-3152): each of the player's fleets at
// one of its colonies is refuelled, and a fleet of Colony Ships there takes
// on colonists; then each fleet at a star (in the player's fleet list,
// newest first) explores it (FUN_1040_34e9) and, if the star isn't the
// player's and the fleet has colonists, founds a colony (FUN_1040_3645);
// a fleet with a destination has its route checked (FUN_1040_25ce); then
// every colony is explored again.
// (ExploreStar's "You have explored %s ..." is written here, after the income's reports and among "You have colonized", star by star as the fleets are gone through:
// ColonizeAndExplore @a3556, seen in 1.2F, 23 Dec 2026. The engine writes it as a fleet arrives, so holdExplores20 takes it out and tellExplored20 puts it back.)
function holdExplores20(G, p) {
  if (!told20(G, p)) return [];
  const box = p.inbox || [], L = log20On(G) ? log20(p) : null, held = [], seen = L && L.t === G.turn ? L.i : 0;
  for (let i = 0; i < box.length; i++) if (box[i].explore != null && box[i].star != null) held.push({ m: box[i], counted: i < seen });
  if (held.length) { p.inbox = box.filter(m => !held.some(h => h.m === m)); if (seen) L.i = seen - held.filter(h => h.counted).length; }
  return held;
}
function tellExplored20(G, p, held, sid) {
  for (const h of held.filter(x => sid == null || x.m.star === sid)) {
    held.splice(held.indexOf(h), 1); sync20(G, p, true); p.inbox.push(h.m);
    if (h.counted) { flushExplores20(G, p, h.m.star); if (log20On(G)) log20(p).i = p.inbox.length; } else sync20(G, p);
  }
}
function colonize20(G, p, told = []) {
  const mine = () => G.fleets.filter(f => f.owner === p.id && f.star != null && f.to == null);
  for (const f of mine()) {
    if (G.stars[f.star].owner !== p.id) continue;
    f.fuel = fleetMaxRange(G, f);
    let c = 0; for (const d of fleetDesigns(G, f)) if (d.type === 'colony') c += f.ships[d.id];
    if (c > 0) f.colonists = c * 10;
  }
  for (const f of mine().reverse()) {
    if (!G.fleets.includes(f)) continue;
    if (fleetCount(f) === 0) { G.fleets.splice(G.fleets.indexOf(f), 1); continue; }
    const s = G.stars[f.star];
    tellExplored20(G, p, told, s.id);
    if (!E.know(G, p, s.id).explored) E.exploreMsg(G, p, s); // (ExploreStar, Mac 2.0.1 @a32d8, tells of any star not looked at before: ships put there in a changed file)
    sync20(G, p, true); flushExplores20(G, p, s.id); // 2.0 reports 1031 here (FUN_1040_34e9)
    observe(G, p, s.id);
    if (s.owner !== p.id && s.owner < 0 && (f.colonists || 0) > 0 && fleetDesigns(G, f).some(d => d.type === 'colony')) {
      G.stat.colonized++;
      settle20(G, p, s, f);
      observe(G, p, s.id);
    }
  }
  tellExplored20(G, p, told); sync20(G, p, true); flushExplores20(G, p);
  replan20(G, p);
  for (const sid of colIds20(G, p)) observe(G, p, sid);
  sync20(G, p);
}
// CONFIRMED (FUN_1040_3645 @1040:3645-38bf): "You have colonized %s." (1032);
// the new slot goes in front of the others; 10 colonists a ship of the
// fleet; income -7501; bars Terraform 900 / Mine 100 (class 1), or
// Mine 1,000 when the gravity ratio is over 2.56 (class 2); with more than
// $20,000 in the pool the slot is given 15,000,000 / pool per mille
// (FUN_1010_16f2), taken from the others (FUN_1010_179a).
function settle20(G, p, s, f) {
  const own = E.rules(G).colonizedText; // (a ruleset's own words, said once the colony is settled: the Mac 1.0 reconstruction's)
  if (!own) msg(G, p.id, `You have colonized ${s.name}.`, { icon: 'm9031', sound: 7018, star: s.id });
  const n = f.colonists || 10;
  f.colonists = 0;
  s.owner = p.id; setPopU(s, n); s.everProfit = false; s._warned = false;
  s.oInc = -7501; s.oSink = 0; s.oStarve = false; s.oNew = false;
  s.queue = []; s.yard = 0; s.yardMetal = 0;
  const L = slots20(G, p), i = L.indexOf(s.id);
  if (i >= 0) L.splice(i, 1);
  L.unshift(s.id);
  (p.colOrder || (p.colOrder = [])).unshift(s.id);
  p.budget.col[s.id] = 0;
  if (hab(p, s).gR > 256) { s.cls20 = 2; setBars20(s, 0, 1000, 0); } else { s.cls20 = 1; setBars20(s, 900, 100, 0); }
  if (p.savings > 20000) (E.rules(G).giveShare || giveShare20)(G, p, s.id, trunc(15000000 / p.savings));
  if (own) msg(G, p.id, own(G, p, f, s), { icon: 'm9031', sound: 7018, star: s.id });
}
// CONFIRMED (FUN_1010_218e @1010:218e-2264): the least share a losing
// colony needs, per mille: ceil(loss x 1000 / pool) when the pool is $1,000
// or more and bigger than the loss; otherwise 0
function minShare20(G, p, k) {
  if (typeof k !== 'number') return 0;
  const s = G.stars[k], inc = s.oInc || 0, M0 = p.savings;
  if (inc >= 0 || M0 < 1000 || -inc >= M0) return 0;
  return trunc((-inc * 1000 + M0 - 1) / M0);
}
// CONFIRMED (FUN_1010_179a @1010:179a-1ce6; 1.2's DetermineNewLevels
// @c1470, number for number): the slot's share moves by delta per mille and
// the others make room, each between its least (mins) and most (maxs) share:
// - delta > 0 (@1010:17de-1946): round after round, each other slot not yet
//   at its least gives up ceil(left x its share / their total), kept within
//   0..1,000, stopping at its least share (it is then left out); with their
//   total 0, nothing more is taken;
// - delta < 0 (@1010:195d-1ae9): round after round, each other slot not yet
//   at its most takes ceil(left x its share / their total), stopping at its
//   most; with their total 0, each gets 1 (taken from the moved slot) first;
// ("left" is what was left at the start of the round; the rounds go on while
// something is left and some slot was in the last round's total)
// then the slot gets delta, and if the total is outside 990..1010 the others
// are moved one per mille at a time (from the first slot round, at most 1,000
// steps) to make 1,000: up only below their most and (unless every other
// slot is at 0) above 0, down only above their least; then again without
// those bounds (0..1,000).
function redistribute20(G, p, sid, delta, mins, maxs) {
  const L = slots20(G, p).filter(k => typeof k !== 'number' || G.stars[k].owner === p.id);
  const idx = L.indexOf(sid); if (idx < 0) return;
  const v = L.map(k => keyPm(p, k)), mn = L.map(k => mins(k)), mx = L.map(k => maxs(k)), frozen = L.map(() => false);
  let free = L.length - 1;
  if (delta > 0) {
    let rem = delta;
    while (rem > 0 && free > 0) {
      let sum = 0; free = 0;
      for (let i = 0; i < L.length; i++) if (i !== idx && !frozen[i]) { sum += v[i]; free++; }
      if (sum === 0) break;
      const r0 = rem;
      for (let i = 0; i < L.length; i++) {
        if (i === idx || frozen[i]) continue;
        const nv = clamp(v[i] - trunc((r0 * v[i] + sum - 1) / sum), 0, 1000);
        if (nv > mn[i]) { rem -= v[i] - nv; v[i] = nv; }
        else { rem -= v[i] - mn[i]; v[i] = mn[i]; frozen[i] = true; }
      }
    }
  } else if (delta < 0) {
    let rem = -delta;
    while (rem > 0 && free > 0) {
      let sum = 0; free = 0;
      for (let i = 0; i < L.length; i++) if (i !== idx && !frozen[i]) { sum += v[i]; free++; }
      if (sum === 0) {
        for (let i = 0; i < L.length; i++) if (i !== idx && !frozen[i]) { v[i] = 1; sum++; }
        v[idx] -= sum;
      }
      const r0 = rem;
      for (let i = 0; i < L.length; i++) {
        if (i === idx || frozen[i]) continue;
        const nv = v[i] + trunc((r0 * v[i] + sum - 1) / sum);
        if (nv < mx[i]) { rem -= nv - v[i]; v[i] = nv; }
        else { rem -= mx[i] - v[i]; v[i] = mx[i]; frozen[i] = true; }
      }
    }
  }
  v[idx] += delta;
  let tot = v.reduce((a, x) => a + x, 0);
  const allZero = !v.some((x, i) => i !== idx && x > 0);
  const fix = (bounded) => {
    for (let i = 0, it = 0; tot !== 1000 && it < 1000; it++) {
      if (i !== idx) {
        if (tot < 1000 && v[i] < (bounded ? mx[i] : 1000) && (!bounded || allZero || v[i] > 0)) { v[i]++; tot++; }
        if (tot > 1000 && v[i] > (bounded ? mn[i] : 0)) { v[i]--; tot--; }
      }
      if (++i === L.length) i = 0;
    }
  };
  if (tot < 990 || tot > 1010) fix(true);
  if (tot < 990 || tot > 1010) fix(false);
  L.forEach((k, i) => setKeyPm(p, k, v[i]));
}
// CONFIRMED (FUN_1010_16f2 @1010:16f2-1799; 1.2's GiveBarPercent @c139c): a
// slot is given pm per mille (outside 0..1,000: 0), the others within their
// least share (FUN_1010_218e) and 1,000
function giveShare20(G, p, sid, pm) {
  if (pm < 0 || pm > 1000) pm = 0;
  redistribute20(G, p, sid, pm - keyPm(p, sid), (k) => minShare20(G, p, k), () => 1000);
}
// CONFIRMED (the budget window: FUN_1010_1303 @1010:1303-1557 starts a drag
// on a bar by setting every slot's least share to 0 and most to 1,000;
// FUN_1010_155c @1010:155c-16e5 reads the new share from the mouse, 0 to
// 1,000, and moves the slot by the difference with FUN_1010_179a): dragging a
// bar moves the others in proportion, with no floor but 0. 1.2 is the same
// (DoHBarClick @c1002: floors 0 and ceilings 1,000 at @c1212-c121a, then
// DetermineNewLevels @c1470 at each step, @c1324). 2.0 and 1.2 do it at every
// step of the drag, from where the last step left the shares, and so do the
// remake's bars (rs.dragShare, since 14 Dec 2026).
function dragShare20(G, p, key, pm) {
  const k = key === 'savings' ? 'sav' : key === 'tech' ? 'tech' : +key;
  pm = clamp(pm, 0, 1000);
  const d = pm - keyPm(p, k);
  if (d !== 0) redistribute20(G, p, k, d, () => 0, () => 1000);
}
// The Amiga's bars (js/rules-amiga.js; CONFIRMED, 13 Dec 2026, in the
// German Amiga 2.0: FUN_001124d2, which GiveBarPercent @112412 and the drag
// FUN_0011233a call; FUN_00112488 finds the slots whose star is -2, Savings,
// and -1, Technology, as CreatePlayer @110780 sets them up): a bar's share
// moves by delta per mille and Savings alone makes up the difference. More
// for a bar: as much as Savings has, at most, comes out of Savings; less:
// Savings gets it back. Savings' own bar trades with Technology the same way.
// No least or most share is looked at (GiveBarPercent works out the losing
// colonies' least shares, @112448-11246e, and FUN_001124d2 never reads them).
function tradeAmiga(p, k, delta) {
  const other = k === 'sav' ? 'tech' : 'sav';
  if (delta > 0) delta = Math.min(delta, keyPm(p, other));
  setKeyPm(p, k, keyPm(p, k) + delta);
  setKeyPm(p, other, keyPm(p, other) - delta);
}
// GiveBarPercent @112412: outside 0..1,000 the share asked for is 0 (as Windows')
function giveShareAmiga(G, p, sid, pm) {
  if (pm < 0 || pm > 1000) pm = 0;
  const d = pm - keyPm(p, sid);
  if (d !== 0) tradeAmiga(p, sid, d);
}
// the drag FUN_0011233a: the share under the pointer (0 to 1,000, the linear or
// log scale), less the bar's, at each step; with one bar making up the
// difference, where the drag ends decides it, as rs.dragShare is called
function dragShareAmiga(G, p, key, pm) {
  const k = key === 'savings' ? 'sav' : key === 'tech' ? 'tech' : +key;
  const d = clamp(pm, 0, 1000) - keyPm(p, k);
  if (d !== 0) tradeAmiga(p, k, d);
}
// CONFIRMED (FUN_1040_38c0 @1040:38c0-3a2a; 1.2's DecolonizeStar @a3fd4):
// a colony given up: the player's fleets of Colony Ships at the star are
// loaded with colonists, the colony's share goes to the Savings slot, the
// slot is taken out, and the star is nobody's, to the player too.
function removeColony20(G, p, s) {
  for (const f of G.fleets) {
    if (f.owner !== p.id || f.star !== s.id || f.to != null) continue;
    let c = 0; for (const d of fleetDesigns(G, f)) if (d.type === 'colony') c += f.ships[d.id];
    if (c > 0) f.colonists = c * 10;
  }
  const L = slots20(G, p), i = L.indexOf(s.id);
  if (p.budget.col[s.id] != null) { p.budget.savings = (keyPm(p, 'sav') + keyPm(p, s.id)) / 1000; delete p.budget.col[s.id]; }
  if (i >= 0) L.splice(i, 1);
  // (and in the player's own record of the star, where it is still the player's: 1.2's @a3fd4, 2.0.1's @a36d6 and Windows 2.0's all clear +0x26; so the
  // panel says nobody's, uninhabited. Until 23 Dec 2026 it kept the player's name)
  const k = p.know && p.know[s.id]; if (k && k.owner === p.id) { k.owner = -1; k.pop = 0; }
  if (s.owner === p.id) { s.owner = -1; s.pop = 0; }
  if (s.owner < 0) { s.queue = []; s.yard = 0; s.yardMetal = 0; delete s.bars; delete s._bsig; delete s.cls20; }
}

// ---------- the ship queue and fleets ----------
// CONFIRMED (BUILDSHIPSDLGPROC's remove handler FUN_10e8_17af @10e8:181a-182c,
// add handler FUN_10e8_16e4, OK @10e8:21b7-21e8 writing the window's copy
// back to the slot's part-payment +0x18/+0x1c): taking one ship off a slot
// of several keeps what was paid; taking the first slot's last ship out
// empties the slot and zeroes what was paid toward it, money and metal, so
// it is lost. A design already in a slot gets the new ships; a new one takes
// the first empty slot (queueMergeAny).
function yardRefund20(G, p, s) {
  if (s.queue && s.queue.length && s.queue[0].did === s.yardDid) return;
  s.yard = 0; s.yardMetal = 0;
}
// CONFIRMED (FUN_1068_0000: a fleet record holds one design and a count):
// fleets of the same design can be put together, nothing else
function canMerge20(G, a, b) {
  const da = Object.keys(a.ships), db = Object.keys(b.ships);
  return da.length === 1 && db.length === 1 && da[0] === db[0];
}
// CONFIRMED (ORGFLEETSDLGPROC: its set-up @10e8:2a06-2ae6 and OK handler
// @10e8:2dd5-2f12): Organize Ships deals the ships of one design at a star
// into piles. On OK every fleet of that design at the star, in list order,
// takes the next pile and has its orders cleared (next stop, destination,
// route) and its fuel used set to the average of the fuel those fleets had
// used: their total over their number, counted up to 11 (so from 12 fleets
// on it is over 11); a fleet left without a pile is removed; each extra
// pile is a new fleet (FUN_1068_0000), which for Colony Ships is loaded with
// colonists. (The smallest fuel used is worked out too, @10e8:2a9b, and
// never used.) This is the Windows port's own dialog: Mac 2.0.1's
// OrganizeFleets @1137e6 gives every fleet the least fuel used and leaves
// the orders alone, as 1.2 does (docs/dos-findings.md, "Mac 2.0.1 differs").
function organized20(G, f, merged, nf, orders) {
  const did = Object.keys(f.ships)[0]; if (did == null || f.star == null) return;
  const R = fleetMaxRange(G, f);
  const same = G.fleets.filter(x => x.owner === f.owner && x.star === f.star && x.to == null && Object.keys(x.ships).length === 1 && Object.keys(x.ships)[0] === did);
  // the fleets as they were when the window opened
  const usedOf = (fuel) => Math.max(0, R - fuel);
  const before = [];
  for (const x of same) {
    if (x === nf) continue;
    if (x === f && merged && orders && orders.fuel) { before.push(usedOf(orders.fuel.a)); before.push(usedOf(orders.fuel.b)); }
    else before.push(usedOf(x.fuel));
  }
  if (merged && !(orders && orders.fuel)) before.push(usedOf(merged.fuel));
  // the patch (fix 'orgFuelCount'): the average over every fleet, not at most 11
  const avg = before.length ? trunc(before.reduce((a, x) => a + x, 0) / (E.fixed(G, 'orgFuelCount') ? before.length : Math.min(before.length, (E.rules(G).orgPiles || 12) - 1))) : 0;
  for (const x of same) { x.fuel = R - avg; x.dest = null; x.path = null; x.routeTo = null; }
  const d = getDesign(G, f.owner, +did);
  if (d && d.type === 'colony') {
    if (nf) nf.colonists = 10 * fleetCount(nf);
    if (merged) { // the record kept is the first in 2.0's list: the newer fleet
      const fLoaded = (f.colonists || 0) - (merged.colonists || 0) > 0, mLoaded = (merged.colonists || 0) > 0;
      f.colonists = (merged.id > f.id ? mLoaded : fLoaded) ? 10 * fleetCount(f) : 0;
    } else if (nf) f.colonists = (f.colonists || 0) > 0 ? 10 * fleetCount(f) : 0;
  }
}

// ---------- the unofficial patch (docs/fixes.md, "2.0") ----------
// 2.0's obvious bugs, fixed only when the player turns the patch on at New
// Game (G.opts.patch; engine.js fixed). Each is the smallest change that does
// what the code evidently meant. The rules ask E.fixed(G, id) where they are.
// CalcOneGroup's 21st group (battle, tooMany above): 1.2, Mac 2.0.1 and the Amiga take this too (rules-12, rules-mac20, rules-amiga)
const GROUPS21 = { id: 'groups21', title: 'A colony defended by all 20 designs is fought for',
  text: 'A battle held 20 groups of ships, and the colony counted as one, so a colony defended by ships of all 20 of its owner’s designs made 21: the program then gave that side up, and it lost its ships and the colony without a shot being fired. The patch gives the colony a place of its own, so the battle is fought.' };
const FIXES20 = [
  // (Jake, 24 Dec 2026, for every version whose saved game goes on by itself: PollNextTurn, 2.0.1's @100eaa; js/skins/classic/ui.js resumeAuto. 3.0.1 and the Mac's 4.0.5 have the same fix in lists of their own)
  { id: 'autoOpens', title: 'A game saved on Auto Play waits for you',
    text: 'A game saved while Auto Play was on started playing again as soon as you opened it, once its reports had gone by. The patch opens the Auto Play window first, as you left it: OK plays on, or you can choose to play your own turns.' },
  { id: 'meteorReport', title: 'The meteor report names the meteor shower',
    text: 'A colony wiped out by a meteor shower was reported as “… destroyed your colony”, naming whoever a report ten messages earlier happened to leave behind (where 2.0 itself could crash). The patch reports “A meteor shower destroyed your colony at …”.' },
  { id: 'orgFuelCount', title: 'Organize Ships averages the fuel over every fleet',
    text: 'Organize Ships gives every fleet of the design the average fuel used, but counted at most 11 fleets, so with 12 the average came out too high. The patch divides by the real number of fleets.' },
  { id: 'attack16', title: 'The computers’ attack rating no longer wraps round',
    text: 'The computers worked out a design’s strength in 16 bits, so from about Weapons 4 the sum wrapped round and they misjudged their own warships. The patch works it out in 32 bits, as 1.2 and 3.0.1 do.' },
  { id: 'colonyBars32', title: 'The computers’ colony bars no longer overflow',
    text: 'When a computer gave a colony more than $2,147,483 for one part, the sum overflowed and the colony’s bars came out wrong. The patch works them out without overflowing.' },
  { id: 'starve32', title: 'A big colony in debt keeps the people it can pay for',
    text: 'A colony that got only part of the money it was losing should have kept that part of its people. The program multiplied the people by the money in 32 bits, so with many people and much money the sum overflowed and the colony could lose far too many, or be abandoned. The patch works it out without overflowing.' },
  GROUPS21,
  // (Jake, 25 Dec 2026: the Macs' 18000 ticks taken as milliseconds / 16; the Amiga, whose list is this one: js/rules-amiga.js)
  { id: 'okFive', title: 'A battle’s result waits the full five minutes',
    text: 'With Auto Play off, a battle’s result takes OK by itself after five minutes on the Mac. The DOS and Windows programs count the same number on a slightly faster clock, so theirs goes after 4 minutes 48 seconds. The patch waits five minutes.' },
  { id: 'lastName', only: 'dos', title: 'The last name of every list comes up too',
    text: 'The computers draw their names, and their ships’ names, from lists, but the DOS and Windows programs count one too few, so the last of each never comes up: no Walter, no Anne, and no Enterprise, Nightmare, Hardy or Berry. The patch draws from the whole list, as the Mac versions do.' },
  { id: 'dosFile', only: 'dos', title: 'Windows reads a DOS file right to its end',
    text: 'Windows 2.0 opens a game saved by DOS 2.0, but unscrambles each record a little too far, so its last bytes come out wrong: a player whose budget list is exactly full can lose their home world, satellites can go missing from Ship Power, and the last star’s name can end in odd signs. The patch reads the file as DOS wrote it. It matters only when a DOS game is opened in the Windows 3.1 look, which asks which way you want it.' }, // (js/ho2-write.js asWindows)
  { id: 'stuckBars', only: 'dos', title: 'Windows greys out a slider that can’t move',
    text: 'In the Create New Ship Type window, a level with only one choice, as a satellite’s Range and Speed, still had a slider that looked ready to use and did nothing. The Macs blank such a slider by themselves, but Windows has to be told to, and the program never told it. The patch greys out the slider and its words, as Windows 3.1 draws them. It shows in the Windows 3.1 look.' }, // (Jake, 2 Jan 2027; js/skins/dos/win31/dialogs.js newShip)
  { id: 'scrapRange', title: 'Old fighters sent home are routed with their own Range',
    text: 'When the computers sent old fighters home, the program passed the fleet’s place in a list where the route finder wants its Range. It made no difference to play (the colony is always within reach), and the remake already routes these fleets by their own Range; it is listed so the patch covers every slip found.' },
  { id: 'scrapLimbo', title: 'A fleet scrapped in hyperspace is reported in hyperspace',
    text: 'A fleet marked for scrapping while it was in hyperspace was reported “at” the star before the first one, which is part of the galaxy’s header: an empty name, and no metal (unless your fleet was the first player’s and the ninth home slot was the first star). The patch reports it “at hyperspace” with no metal, as 3.0.1 does.' },
  { id: 'deBattleLines', title: 'The German battle window’s two no-information lines are the right way round',
    text: 'In the German version the battle window’s lines “You have no information.” and “You were destroyed immediately.” (strings 74 and 75) are swapped. The patch puts each in its place; it matters only when the game is played in German.' },
  { id: 'deFleetCase', title: 'A German one-ship fleet after “von” reads “einem”',
    text: 'The German version names a one-ship fleet with “Ein” wherever it stands, so its reports read “Die Flotte von Ein Spatz (1/1) Späher erreicht Hamal.” The patch writes “von einem Spatz (1/1) Späher”; a report that opens with the fleet keeps “Ein”. It matters only when the game is played in German.' },
  { id: 'amigaTenths', title: 'The Amiga’s °C readings show real tenths',
    text: 'The Amiga writes its temperatures in °C (the star panel, the explored-stars list and the exploring report) with a tenths digit that is only the whole degrees’ last digit again: 22 °C reads “22.2°C” and 37 °C reads “37.7°C”. The patch writes the real tenths. It matters only in the Amiga skin.' },
  { id: 'amigaChatNames', title: 'The Amiga English’s “You send a message” reports name the recipient',
    text: 'In the Amiga’s English, the five reports of a message you send (“You send a message saying you like …”) lost the recipient and fill their one blank with the recipient’s name, so you seem to like the player you wrote to. The patch shows 2.0’s sentence, with both names. It matters only in the Amiga skin, in English.' },
  { id: 'amigaEndTurnEn', title: 'The Amiga English’s End Turn button is the German one',
    text: 'The Amiga game was only ever released in German, and its End Turn button, “Zug Ende / Amiga+Z”, is the one the English edition (2.1, which its author put out much later) shows too, as its pictures are the German disk’s. The patch shows an English button, “Do Turn / Amiga+Z”, with the word the Amiga English’s own menu uses for the command. It matters only in the Amiga skin, in English.' },
  { id: 'amigaSkipBattle', title: 'The Amiga’s Skip Battle works while a shot is being drawn',
    text: 'In the Amiga’s battle window, Skip Battle is only heard between one shot’s animation and the next: a click while the laser or an explosion is drawn is lost, so skipping to the end takes clicking again and again until one lands in a gap (Jake, 22 Nov 2026). The patch takes the click whenever it comes. It matters only in the Amiga look.' },
  { id: 'yesNoKeys', title: 'The Yes and No boxes take the language’s own letters',
    text: 'The DOS program answers a Yes/No box with the keys Y and N in every language, the German too, whose buttons say Ja and Nein. The patch also takes the first letters of Yes and No in the language you play in: O and N in French, J and N in German, E and H in Turkish, S and N in Spanish. It matters only in the DOS skin.' },
  { id: 'manualTypos', title: 'The printed manual that Help opens has its two typos corrected',
    text: 'The printed manual that Help opens has two typos: “Reed, Write, Create, Erase, Modify” on page 3 (the attributes of the shared directory on a NetWare network; it means “Read”) and “too fit on the screen” on page 48. In a game with the patch on, Help shows them corrected, each with a dotted underline that holds the printed word; the scanned PDF is the book as printed. It matters only for Help.' },
].concat(E.TRANSLATIONS_FIX); // (the Turkish 2.0's and Mac 2.0.1's corrections: js/languages.js turkish20)

// ---------- set-up (FUN_1030_1299 @1030:19ae-1b32) ----------
// CONFIRMED: the budget slots are Savings (0), Technology (150) and the home
// colony (850); the home colony's bars are Terraform -1 (finished), Mine
// 200, Ship 800, and its class 0
function afterSetup20(G) {
  afterSetup(G);
  for (const p of G.players) {
    const home = G.stars[p.homeStar];
    p.slots20 = ['sav', 'tech', home.id];
    setBars20(home, -1, 200, 800); home.cls20 = 0;
  }
}

// ---------- the budget panel ----------
function projected20(G, p) {
  return { gross: p.oInc, income: (p.oInc || 0) + (p.oInterest || 0) /* (as projected, above) */, interest: p.oInterest || 0, net: Math.max(0, p.savings), dip: 0 };
}
function underfunded20(G, p) {
  const share = shareOf20(G, p);
  return colonies(G, p.id).filter(s => (s.oInc || 0) < 0 && colonyMoney20(G, p, s, share) < 0);
}
// ---------- Fix Spending (the Galaxy menu's command) ----------
// CONFIRMED (FUN_1010_1f55 starts it, FUN_1010_1ce7 is each step, FUN_1010_1f6b
// a slot's most share, FUN_1010_218e its least; Mac 2.0.1 FixSpendingBars
// @c2018, FixNextSpendingBar @c1b48, ComputeMaxPercent @c2046, ComputeMinPercent
// @c22b2; 1.2 the same routines at @c1fb0, @c1b48, @c1fde, @c224a, instruction
// for instruction): the command sets the step to -1 and takes one step; each
// step goes on from the slot after the last one it looked at (the budget
// slots in order, Savings and Technology too), stops at the first colony with
// a problem, fixes it and puts one line in the message bubble:
// - a share above its most + 1 per mille (the most: ComputeMaxPercent) is cut
//   to the most + 1, the rest going to Savings: "You were overspending at %s.
//   The problem has been fixed.";
// - a share under its least (ComputeMinPercent: a losing colony's loss over the
//   pool, rounded up, minshare20) is raised to it from Savings: "You were
//   underspending at %s. The problem has been fixed."; when the share is 0, or
//   Savings has less than the difference, nothing moves: "You are abandoning
//   %s." (Mac: "You’re abandoning %s.");
// - with no problem in any slot on the first step: "You have no spending
//   problems.".
// Clicking the bubble takes the next step (the map window's click handler,
// Mac @c60bc); after the last slot the bubble goes back to the reports
// (InvalRgn) and the step is 0x7fff, so clicking does nothing more.
// A slot's most (ComputeMaxPercent): Savings and Technology 1,000; a colony
// needs its loss, plus, with Terraform above 0, 2 x the temperature gap
// (tenths of a degree, the player's +0x28 less the star's +0x3a) squared,
// plus, with Mine above 0, (metal left^2 + 224) / 225 (the money mining
// would take to empty the planet), plus, with Ship above 0 and the first
// queue slot holding ships, each queue slot's count x its design's price (the
// prototype's while none of it has been built, design +0x60) less what was
// paid toward the first ship (slot +0x18), all in 32 bits; when that is less
// than the pool (compared unsigned, so a negative need counts as huge) and
// the pool isn't 0, the most is ceil(need x 1000 / pool) (in floating point:
// the Mac rounds the need to single precision first), else 1,000.
const FIX_LINES20 = ['You have no spending problems.', 'You were overspending at %s. The problem has been fixed.',
  'You were underspending at %s. The problem has been fixed.', 'You are abandoning %s.']; // WINHO.EXE's own lines
function maxShare20(G, p, k, single) {
  if (typeof k !== 'number') return 1000;
  const s = G.stars[k], [T, X, S] = bars20(s);
  let need = (s.oInc || 0) < 0 ? -s.oInc : 0;
  if (T > 0) { const d = hab(p, s).dT; need = (need + Math.imul(d, d) * 2) | 0; }
  if (X > 0) { const m = Math.max(0, Math.floor(s.metal)); need = (need + trunc(((Math.imul(m, m) + 224) | 0) / 225)) | 0; }
  const q = s.queue || [];
  if (S > 0 && q.length && q[0].n > 0) {
    for (const it of q.slice(0, QUEUE_SLOTS)) {
      if (!(it.n > 0)) continue;
      const d = getDesign(G, p.id, it.did); if (!d) continue;
      const c = designCost(G, d);
      need = (need + Math.imul(it.n, d.built > 0 ? c.money : c.protoTotal)) | 0;
    }
    need = (need - (s.yard || 0)) | 0;
  }
  const pool = Math.max(0, p.savings);
  if (!((need >>> 0) < pool && pool !== 0)) return 1000;
  const x = single ? Math.fround(need) : need;
  return trunc((x * 1000 + pool - 1) / pool);
}
// one step (FUN_1010_1ce7): { text: the bubble's line, or null when the
// bubble goes back to the reports; cur: where the next step goes on from }
function fixSpending20(G, p, cur) {
  const F = E.rules(G).fixSpending, lines = F.lines;
  const L = slots20(G, p).filter(k => typeof k !== 'number' || G.stars[k].owner === p.id), n = L.length;
  const from = cur;
  const say = (i, k) => lines[i].replace('%s', typeof k === 'number' ? G.stars[k].name : '');
  while (cur >= -1 && cur < n) {
    cur++;
    if (from === -1 && cur === n) return { text: lines[0], cur: n - 1 };
    if (cur < 0 || cur >= n) return { text: null, cur: 0x7fff };
    const k = L[cur], v = keyPm(p, k), lo = minShare20(G, p, k), hi = maxShare20(G, p, k, !!F.single) + 1;
    if (hi < v) { setKeyPm(p, k, hi); setKeyPm(p, 'sav', keyPm(p, 'sav') + v - hi); return { text: say(1, k), cur }; }
    if (lo > v) {
      if (v <= 0 || keyPm(p, 'sav') < lo - v) return { text: say(3, k), cur };
      setKeyPm(p, 'sav', keyPm(p, 'sav') - (lo - v)); setKeyPm(p, k, lo);
      return { text: say(2, k), cur };
    }
  }
  return { text: null, cur };
}

// the computers' hooks (js/ai-12.js): whether a colony is still being
// terraformed is its Terraform bar not being -1 (FUN_1020_03e7 @1020:0445,
// 0b51 @0b95 and @0c55, 12d1 @150d); and ResolveSpending's bars
// (FUN_1020_35f9 @1020:3829-3996): with no terraforming or mining money,
// Terraform and Mine 0 and Ship 1,000; else each is its money over the
// colony's total, per mille rounded up; a bar at -1 is left as it is.
// The product is worked out in 32 bits (the long multiply FUN_1000_10f0 of
// the part's money by 1,000, @1020:38da, 3930, 3974), the colony's total - 1
// added and the signed long divide FUN_1000_11ac taken, and the result kept
// as a word (@1020:38fc, 3952, 3996): a part over $2,147,483 wraps, as in
// Mac 1.2 (ResolveSpending @93378).
const terraLeft20 = (G, p, s) => bars20(s)[0] !== -1;
function setColonyBars20(G, s, t, m, f) {
  let [T, X] = bars20(s), S;
  if (t + m === 0) { if (T >= 0) T = 0; if (X >= 0) X = 0; S = 1000; }
  else {
    const rest = t + m + f, pm = E.fixed(G, 'colonyBars32') ? (v) => trunc((v * 1000 + rest - 1) / rest) // the patch: no overflow
      : (v) => (trunc(((Math.imul(v, 1000) + rest - 1) | 0) / rest) << 16) >> 16;
    if (T >= 0) T = pm(t);
    if (X >= 0) X = pm(m);
    S = pm(f);
  }
  setBars20(s, T, X, S);
}

// The versions 1.2's ruleset used to keep. No longer used: 1.2 now plays
// 2.0's turn above (js/rules-12.js, docs/12-findings.md).
const base12 = {
  afterSetup, route, refuel, afterMovement, colOrder, disposable, projected, underfunded,
  economyForAll: false, terraLeft: null, setColonyBars: null, aiYear: null,
};

// CONFIRMED (Mac 2.0.1 DrawAllGroups @d207c, DrawOneGroup @d214e,
// MakeFleetDescription @110e28, ReviewBattle @d271c, STR# 1030; the DOS
// program's strings 64-75 and formats "%0.15Fs (%d/%d) %0.11Fs"; 1.2 @d214e,
// 3.0.1 @e274e, Mac 4.0.5 @6226c, Windows 4.0.5 strings 1081-1089 and
// "%s (%d/%d) %s" @0x59c48c): the battle window is headed "Summary of
// battle" and "at %s in %d:", with "Round %d" while it runs, and ends with
// "Congratulations!" "You won the battle!" or "Unfortunately," "you lost the
// battle…" ("..." on DOS and Windows). The two sides' groups are two columns,
// the record's first side and the second (the attacker and the defender of
// the duel), a group a row 53 pixels high: one ship picture, a bar of the
// damage done to its next ship beside it (120 pixels at most), and its words
// under it, cut with "…" to 120 pixels (the Mac):
//   "N Name (W/S) Classs", "one Name (W/S) Class" (MakeFleetDescription; the
//   design's own Weapons and Shields; DOS cuts the name to 15 letters and the
//   class to 11), "N dead Name (W/S) Class" for one ship lost and "N dead Name
//   (W/S) Classs" for more (STR# 1030.1-2) when the group is gone;
//   a colony its people, or "N dead" when it is wiped out (people killed).
// No owner's name or luck is drawn (the remake heads each column with its
// side's name). 1.2F's words are French ("%d %.*ss %.*s (%d/%d)", "%.*s
// détruit(s)", "%s morts"): given in English as 2.0.1's, as the remake
// gives 1.2's other French lines.
// opt.words: the window's words in another language (js/languages.js, the
// German DOS 2.0's); left out, the English ones
const WORDS20 = {
  head: (star, year) => ['Summary of battle', `at ${star} in ${year}:`],
  won: ['Congratulations!', 'You won the battle!'], lost: ['Unfortunately,', 'you lost the battle'],
  cls: (type, n) => (E.TYPES[type] || { name: '' }).name + (n > 1 ? 's' : ''),
  one: 'one ', dead: (n0, desc) => `${n0} dead ${desc}${n0 === 1 ? '' : 's'}`, deadPeople: (x) => `${x} dead`,
};
// A ship group's words, MakeFleetDescription's: (d, n, mine) => text, cut at `cap` characters (the battle window's lines: 39);
// the fleet reports and rows of 3.0.1 use the same function (rs.fleetDesc, js/languages.js say.fleet: 40, the Pascal string's cap)
function describe20(opt, cap) {
  const W = opt.words || WORDS20;
  const cut = (s, n) => n ? String(s).slice(0, n) : String(s);
  return (d, n, mine) => {
    const t = d.type === 'decoy' && !mine ? 'fighter' : d.type;
    const cls = W === WORDS20 ? cut((E.TYPES[t] || { name: '' }).name, opt.cls) + (n > 1 ? 's' : '') : cut(W.cls(t, n), opt.cls), nm = cut(d.name, opt.name), ws = `(${d.W}/${d.S})`;
    // (W.desc: a language's own order, 1.2F's "1 Eclaireur Sonde (1/1)")
    if (W.desc) return W.desc(nm, ws, cls, n).slice(0, cap);
    return (n < 1 ? `${nm} ${ws} ${cls}` : n === 1 ? `${W.one}${nm} ${ws} ${cls}` : `${n} ${nm} ${ws} ${cls}`).slice(0, cap);
  };
}
// CONFIRMED (DOS FUN_a000_dab3; Mac 2.0.1 MakeFleetDescription @110e28): the reports of a fleet or of ships built (Built %s at %s,
// a fleet arrived, stopped, waiting to refuel, lost in a wormhole, scrapped; BuildNewShips, MoveShips, CheckFleetDestination,
// ScrapFleetsAndTypes) and the fleet rows name the ships as the battle window does: "one Weasel (1/1) Scout", "3 Weasel (1/1)
// Scouts", cut at 40 characters. DOS cuts the name at 15 and the class at 11 ("%0.15Fs", "%0.11Fs"); the Mac's Pascal strings are
// whole (js/rules-mac20.js). The rules write it in English; a language's say.fleet (js/languages.js) puts it in its own words.
function fleetDesc20At(opt) {
  const desc = describe20(opt, Infinity);
  const shipsDesc = (G, d, n) => { const lang = G && G.opts && G.opts.lang, t = desc(d, n, true); return !lang || lang === 'en' ? t.slice(0, 40) : t; };
  return { shipsDesc, fleetDesc: (G, f, d, n) => shipsDesc(G, d, n) };
}
const FLEET20 = fleetDesc20At({ name: 15, cls: 11 });
function battlePanel20(opt) {
  const W = opt.words || WORDS20;
  const desc = describe20(opt, 39);
  const pop = (G, x) => { const t = (E.rules(G).fmtNum || fmt)(E.popNum(G, x)); return W.num ? W.num(t) : t; };
  return E.makeBattlePanel({
    cols: opt.cols || 'sides', shade: !!opt.shade, pics: (n) => Math.min(n, 1), nameUp: opt.nameUp,
    head: (G, b) => W.head(G.stars[b.star].name, b.year),
    end: (G, b, won) => won ? W.won.slice() : [W.lost[0], W.lost[1] + opt.dots],
    // (W.deadCount: the description is given the count lost, 3.0.1F's DrawOneGroup, not 0)
    ship: (G, d, n, n0, mine) => n < 1 ? W.dead(n0, desc(d, W.deadCount ? n0 : 0, mine)) : desc(d, n, mine),
    planet: (G, x, x0) => x <= 0.0005 ? W.deadPeople(pop(G, x0)) : pop(G, x),
  });
}
const BATTLE_PANEL_DOS = battlePanel20({ name: 15, cls: 11, dots: '...', cols: 'mac', shade: true }), BATTLE_PANEL_MAC = battlePanel20({ dots: '…', cols: 'mac', shade: true }), BATTLE_PANEL_WIN = battlePanel20({ dots: '...', cols: 'mac', shade: true });

const LOGIN20 = {
  ask: (G, people) => G.year < 2001 || people > 1, name: 15, password: 8, fold: 'case', blank: true,
  wrong: 'Sorry, but that is not the correct password for %s.\nPlease try again.', empty: 'Please enter your name and an optional password in the spaces provided.', // (empty: only a skin whose OK isn't dimmed says it)
  unknown: (G) => ({ say: [G.year > 2000 ? 'Sorry, but the name you just typed in doesn’t match any of those in the game.  And since the game has progressed past the year 2000, it’s too late to join...\nMaybe you typed your name in wrong?'
    : 'Nobody in this game has that name. (In the original one more person could join now; here the people are chosen in the New Game window.)'] }),
};
E.registerRules('dos', Object.assign({}, O, {
  // the step to a report of the end (won, eliminated) opens its boxes first, over the report before, then draws the bubble and plays its sound: WINHO FUN_10c0_116b
  // (FUN_10c0_12de before FUN_10c0_0f08, FUN_10c0_0c50), Amiga 0x10f736, GoToNextAnnouncement of Mac 1.2F @131406, 2.0.1 @13135e, 3.0.1 @161bc8, 4.0.5 @152184 (seen in 1.2F, 20 Dec 2026)
  boxBeforeReport: true,
  // the auto play commands of 2.0 (DOS and Windows: Options > Auto Play…; Mac 2.0.1: doAutoPlayDialog @12243c), kept by 2.0.1, 3.0.1 and
  // 4.0.5, which are made from these rules: Auto Play, and no Play One Turn (none of their menus has it)
  autoPlayOwn: { auto: true, turn: false },
  // Auto Play kept in the game as the player's state, going on by itself (js/skins/classic/ui.js autoIdle): the rulesets named here and no other, however they
  // inherit. 3.0.1's PollNextTurn @12112c, ChangeAutoPlay @1217ea and IdleTheHo @18107c are 2.0.1's; 1.0 and 1.2 have no Auto Play; 4.0.5 has its own
  // (CheckOnAutoplay @14114a, "until something interesting happens") and keeps the remake's
  autoStates: ['dos', 'mac20', 'amiga', '301'],
  // A battle's result takes OK by itself (js/skins/classic/ui.js). CONFIRMED: 18000 of a clock in milliseconds / 16 (Windows FUN_1018_0976; DOS FUN_9000_0cd5 and its
  // other battle windows, whose clock 2e9e:000d goes up 55 a timer tick), so 288 seconds. 3.0.1 and 4.0.x have their own (300), and so have 1.2, Mac 2.0.1 and the Amiga
  okAfter: { secs: 288, patched: 300 }, // (patched: by the patch's okFive)
  // CONFIRMED (DOS: the budget window's drawing FUN_9000_0cd5 and click
  // FUN_9000_1554, which switches the scale, the setup's +0x2a 0 by default
  // FUN_3000_b405; Mac 2.0.1 InitHLogBarAmts
  // @c07be, DrawHBarControl @c091e, DoHBarClick @c1002, 'Stup' 1000 "Default
  // Setup" +0x2a = 0): the budget bars are linear, 1,000 × x / 77 per mille,
  // unless the setup's +0x2a is set, which a click on the strip above the bars
  // switches (DoHBarClick, a click above the bars: 1 − the value, and the bars redrawn):
  // then they are drawn and dragged on the log scale (engine BAR_SCALES.log),
  // the grid at 100 ... 1,000 per mille on it. The Technology bars are always
  // on the log scale (DoVBarClick @c0446 and DrawVBarControl with 2, from the
  // research window; DOS FUN_9000_0604 with 2); a colony's own bars (DoVBarClick
  // with 1) are linear. No budget bar is ever locked: 2.0 has no finished or
  // evacuating colony to lock (its finished parts pass their share on).
  // CONFIRMED (DoHBarClick: Mac 1.2F and 2.0.1 @c1002, x - 45 of the pane, trunc(x * 1000 / 77) or the table's entry x): the budget bars' drag goes by whole pixels of a 77-pixel bar (HO.barDragPm). 3.0.1
  // (@d18a0) and 4.0.5 (@514e2) do the same by their own code, and take this from here; so does Windows 4.0.5 (FUN_0045c02c) (26 Dec 2026).
  barPixels: 77,
  barScale: { budget: 'linear', tech: 'log', toggle: true },
  // no grid through the bars: ten ticks 2 pixels high on the rule of the heading strip, at 77k/10 pixels (linear) or on the log table
  // (the switch moves them); DOS FUN_9000_0cd5, Windows 3.1 FUN_1010_0a7a, Mac 2.0.1 DrawHBarControl @c091e
  barGrid: { n: 10, tick: 2, line: false, above: true },
  battlePanel: BATTLE_PANEL_DOS, battlePanelMac: BATTLE_PANEL_MAC, battlePanelWin: BATTLE_PANEL_WIN,
  // CONFIRMED (WINHO.EXE's number formats "%ld,%.3ld", "%ld,%.3ld,%.3d",
  // "%ld,%.3ldK"; Mac 2.0.1 and 1.2 LongToNiceString @1244a): every number in
  // a report or window is "1,234", "1,234,567", and from ten million "12,345K"
  // (engine niceNum); a sum is "$" and that, "$-1,234" when negative (the sign
  // is part of the figure: sprintf("$%s", nice), engine moneyNice). Not 5.0.5's (rules-original).
  popUnits: 1000, // (what the panels print: the stored number, 500,000 for a Normal home; see rules-original.js popUnits)
  fmtNum: E.niceNum, fmtMoney: E.moneyNice,
  // CONFIRMED (Mac 1.2 DrawIncomeRect @c3f70, Mac 2.0.1 EndTurn @a02c8-a0552, WINHO.EXE FUN_1088_16e1 and FUN_1040_0038; the strings 384-393):
  // the budget window beside Reserve Metal, Total Money and Total Income writes how each changed in the turn just processed, "(up $7K)"
  // or "(down 889)". When a player's first pass begins the record keeps Total Money (+0), the metal (+0x10) and the Total Income shown
  // (+8, the profitable colonies' income, plus +0x1c, the interest) in +4, +0x18 and +0xc; when the second pass has done with the player
  // (the money kept within $0 and $999,999,999) each is replaced by the figure now less the kept one. Start: all three 0, so the first
  // year reads "(up $0)", "(up $0)" and "(up 0)" (CreatePlayer @1030:1299 clears +4, +0x18; +0xc, +0x1c start 0).
  changes: { money: true, read: (G, p) => ({ metal: p.metal, money: p.savings, income: (p.oInc || 0) + (p.oInterest || 0) }), line: (G, which, v) => E.changeNice(which, v, (n) => G ? E.num(G, n) : E.niceNum(n)) }, // (1.2F's separator is a space here too: the running program, 23 Dec 2026)
  // CONFIRMED (WINHO.EXE COMPAREPLAYERSDLGPROC @1070:0745 and the dialog 10 of its resources; Mac 2.0.1 ComparePlayers @1208d4, DLOG/DITL 6050): the
  // Compare Players window, from 2010 (Galaxy menu, Ctrl+Y). Its nine rows are Income (the Total Income, +8 and the interest +0x1c), Metal (+0x10),
  // Planets (the colonies), Ships (CalcShipPower: the strength of every fleet) and the five technologies (the progress / 100); the table is saved
  // when each player's second pass ends (FUN_1040_0038; -1 for a player who is out). Your own colony's picture is the icon on every row (the icon
  // number in the galaxy's record + 1000), at the row's column and the place its figure ranks (HO.compareInfo). In 2000 the title says "Sorry, no
  // comparisons until the year 2010." and no chart is drawn; the same when you have won ("You won the game in %d.", the galaxy +0xe being you) or are
  // out (state 4 or 5: "You were eliminated in %d.", the galaxy's year for state 5, else the year kept). Show Skills lists every player's skill and the
  // computers' intelligence (dialog 16). Dialog 10 in dialog units of the System font (2 pixels each way): 267 x 159, the chart at (38, 17) 215 x 112
  // with its axes on the item's left and bottom edges, the labels outside.
  compare: { stored: true, won: true, own: true, style: 'win', units: [2, 2],
    layout: { w: 267, h: 159, title: [13, 4, 233, 8], chart: [38, 17, 215, 112], skills: [130, 139, 52, 14], ok: [205, 139, 52, 14] },
    texts: { none: 'Sorry, no comparisons until the year 2010.', won: 'You won the game in %d.', out: 'You were eliminated in %d.', ranks: 'Your rankings among the %d remaining players in %d:' },
    skillsLayout: { w: 226, h: 170, title: [15, 3, 135, 8], list: [15, 16, 195, 129], label: [16, 150, 75, 8], iq: [93, 150, 28, 8], ok: [155, 150, 53, 14] },
    values: (G, p) => [(p.oInc || 0) + (p.oInterest || 0), p.metal, E.colonies(G, p.id).length, E.shipStrength(G, p), p.tech.range, p.tech.speed, p.tech.weapons, p.tech.shields, p.tech.mini] },
  label: 'DOS 2.0 (1993)',
  // the New Game window's Version and Edition menus (engine.js editions):
  // the Windows 3.1 program, WINHO.EXE, is a 2.0.1 build (its credits,
  // string 672), and the DOS game a port of it
  family: '2.0', edition: { version: '2.0.1', name: 'DOS and Windows 3.1', platform: 'DOS and Windows 3.1', year: 1993 }, skins: ['dos'],
  // CONFIRMED: 2.0 has no command to give up a colony. FUN_1040_38c0, which
  // gives one up, is called only by the turn: a colony its share can't keep
  // (FUN_1040_0925 @1040:0ab5) and one lost or emptied (FUN_1040_27ee
  // @1040:29fa). Only leaving it unfunded does it ("Let 'em die", box 5060).
  // So there is no Evacuate button, even with modern conveniences on (a rule).
  evacuateCommand: false,
  dragShare: dragShare20,                 // the budget window's drag (FUN_1010_1303, 155c, 179a)
  amigaBars: { give: giveShareAmiga, drag: dragShareAmiga }, // the Amiga's (js/rules-amiga.js)
  // the Galaxy menu's Fix Spending (above): its lines, and whether the need is rounded to single precision (the Mac's SANE)
  fixSpending: { lines: FIX_LINES20, single: false, next: fixSpending20 },
  // ships scrapped in hyperspace: only the shower (meteors, above); no report of their own but a marked fleet's 1016 ("was dismantled while in
  // hyperspace" is 5.0.x's: the 2.0 programs haven't the string, and the running 1.2F sent nothing, 23 Dec 2026)
  scrapInSpace: (G, f, metal) => { G.meteors = G.meteors || {}; G.meteors[f.to] = (G.meteors[f.to] || 0) + trunc(metal); },
  scrapped: scrapped20,                   // the report list (log20): 2.0 reports scrapping next turn
  flagScrapDesign: flagScrapDesign20,     // Ship Types' "Scrap This Type" marks the type for the turn (above)
  flagScrap: flagScrap20,                 // Scrap Current Fleet marks the fleet for the turn (above)
  scrapMarkedMoves: true,                 // a marked fleet can still be given orders (no "scrap heap" alert)
  scrapSound: false,                      // no sound when marking
  queueMarked: true,                      // a marked type can still be queued (it leaves the queue with the type)
  limbo: limbo20,                         // report 1016's "star -1" for a fleet in hyperspace (above)
  limboAmiga: limboAmiga20,               // the Amiga's read (rules-amiga: limbo)
  limboMac: limboMac20,                   // the same read by Mac 2.0.1 and 1.2 (rules-mac20, rules-12: limbo)
  scrapTypeOwnMetal: true,                // report 1017 counts only the metal that came back to you
  // CONFIRMED (HO.PRS, report 1017: "Your `%Fs' ship type has been scrapped. %d of this type scrapped for %Fs metal."): 2.0's
  // own words, its quotes a backtick and an apostrophe; until 7 Dec 2026 the remake gave it 5.0.5's "dismantled" (report 21)
  scrapTypeReport: (name, n, m) => `Your \`${name}' ship type has been scrapped. ${n} of this type scrapped for ${m} metal.`,
  scrapWords: { type: ['Scrap This Type', 'Scrap This Type'], typeCheck: true, fleet: ['Scrap Current Fleet', 'Don\'t Scrap Current Fleet'], marked: 'Fleet to be scrapped for metal.' }, // dialog 31 item 400, a check box; strings 0x168-0x169; the panel's line (string at 1a2c)
  hints: false, // this game had no between-turn tips (4.0.5 and 5.0.5 do)
  // CONFIRMED (FUN_1040_269d): a finished terraforming or mining part's share
  // goes to the colony's other bars (the planet panel says so)
  finishedPartWasted: false,
  // the New Game window lists rulesets by year, then version (engine.js ruleOptions)
  version: '2.0', platform: 'DOS and Windows 3.1', year: 1993,
  // 2.0's own computer players (js/ai-12.js: FUN_1020_0000 is the routine
  // Mac 1.2 calls DoComputerTurn; see docs/dos-findings.md)
  ai: 'dos',
  maxDesigns: 20,                         // CONFIRMED (10e8:1538, box3280; the computers too, FUN_1020_4019)
  maxPlayers: 20,                         // CONFIRMED: 20 player slots (FUN_1030_0c97, FUN_1040_4028)
  maxHumans: 20, outfits: 20, // (outfits: i2000-i2019, a woman's i2500-i2519; Mac 2.0.1 the same)
  // CONFIRMED (13 Dec 2026), the 5 family's deal: the outfits 0-19 in order (game +0x2d2; Windows FUN_1030_0000, Mac 2.0.1 CreateGalaxy
  // @e0004), then for each of the n players a swap with place RND(0, n - 1) (Windows FUN_1040_4028 @1040:4802, RND's low 0 in DX:AX;
  // Mac 2.0.1 DoGameSolidificationStuff @a40d8). The same in 1.2 (CreateGalaxy @e0004, DoGameSolidificationStuff @a4dd4), 3.0.1
  // (CreateGalaxy @f0004, DoGameSolidificationStuff @a78c0, byte +0x2f4) and 4.0.5 (Windows FUN_0043c9ea, Mac @d2432, byte +0x318),
  // which take it from here; Mac 1.0 takes 1.2's (no program).
  outfitsOfSlots: true,
  // CONFIRMED (AddNewMessage: DOS @140356 of the decompile, Windows FUN_10c0_0e20, Mac 2.0.1 @130fba: the player's +0x4d2 count; at 50
  // the oldest 10 go, never emptied between turns; Mac 2.0.1's UpdateReportWin draws from the scroll bar's value, as 1.2's): 1.2's 50
  reportHistory: 50,
                         // CONFIRMED (FUN_9000_d820 sets the game file's most people to 20, FUN_a000_b744 joins below it; Mac 2.0.1: CreateGalaxy @e00ce, CreateNewPlayer @101d10)
  queueSlots: QUEUE_SLOTS,                // CONFIRMED (FUN_1040_1479): three (design, count) slots per colony
  queueMergeAny: true,                    // CONFIRMED (FUN_10e8_16e4): a design already queued gets the new ships
  // CONFIRMED: "Sorry, you can only send ten messages per turn." (string 160); each
  // player's outgoing messages are kept in ten 8-byte entries (0x50 bytes, FUN_1040_0038 @1040:039d)
  chatLimit: 10,
  // "Please Identify Yourself:" (RegisterOrCreatePlayer, Windows FUN_1050_1d08, DOS the same; tried in both programs, 24 Dec 2026): asked when a galaxy is made, and when one
  // is opened in the year 2000 or with more than one person in it. 15 letters of a name, 8 of a password (FUN_b000_53a0; Windows' name field takes what fits in it). Capitals
  // don't count, accents do (ANSIUPPER, FUN_1050_1dde); a computer's name is refused as a wrong password is. A name not in the game: from 2001 on it is too late
  // (FUN_1050_1ec9); before, one more person joins, which the remake can't (its people are New Game's). OK is dim without a name, and after an alert both fields are empty.
  // (only 'dos' has it: LOGIN20, below, is put on it apart, so that a ruleset built on this one doesn't ask before it says so for itself)
  cannedChat: canned20(),                 // the Send Message window (below)
  plainTechMessages: true,                // "Your Range Technology has reached level N."
  battleEverywhere: true,                 // CONFIRMED (FUN_1040_23ed, 0aea): every fleet and colony marks its star
  // CONFIRMED (FUN_1040_23ed): no notice to a colony's owner when someone else's fleet arrives
  features: { arrivalNotices: false, waypoints: true, chat: true, buildQueue: true, singleTypeFleets: true, skills: true, noRadical: true },
  canBuild: (G, p, type) => TYPES4.includes(type),
  starNames: STAR_NAMES, maleNames: MALE_NAMES, femaleNames: FEMALE_NAMES, femaleComputers: FEMALE_COMPUTERS, shipNames: SHIP_NAMES,
  // CONFIRMED (NAMESTARDLGPROC @1070:1c4f, opened by clicking the winner's
  // report, FUN_10c0_12de; Mac NameAStar @121f20, MarkStarNamed; string
  // 3340): the winner names a star, at most 7 letters, not one there is
  // already; the name goes into the names file, and every later galaxy draws
  // its star names from the 190 and the names file, no repeats (FUN_1030_1049).
  // CONFIRMED (WINHO.EXE dialog 19): the window's own words. The remake's
  // names file: the skin's localStorage, passed to HO.newGame as
  // opts.starNamesKept.
  nameAStar: { when: 'win', text: 'You won the game, so you get to name a star.', keep: 0, use: 'pool', max: 7,
    rule: 'Star names must be 4 to 7 characters long.', label: 'New Star Name:', hint: '(If you\'d rather not name a star, click "OK" with the name blank.)',
    taken: 'Sorry, there’s already a star named ‘%s’.  Please pick another name.' },
  // CONFIRMED (WINHO.EXE FUN_10c0_12de, its jump table @10c0:13a2: report
  // 0x41f, "You have just been eliminated from the game.", @10c0:1392 opens
  // alert 5050, type 32513: "Unfortunately, you have been eliminated from the
  // game..." and one button, "&Oh Well..."; DOSHO.EXE the same report opens
  // its box 5050 (FUN_b717_1743, unpacked), "YouLostDlgBox": "Unfortunately, /
  // you have been / eliminated from / the game..." on four lines, with the
  // lost picture (d5050). The DOS box's button isn't among its words: OK,
  // as its other boxes (LIKELY). The report comes when the player is marked
  // as dying (checkElimination above), so the window can come before a
  // colony founded in time brings the player back. The Windows 3.1 look
  // (the skin's win31) shows the Windows alert
  // CONFIRMED (the win report's alert 5040 in WINHO.EXE, "Congratulations!
  // You have conquered the galaxy!" and one button, OK; DOSHO.EXE's box
  // "YouWonDlgBox", its strings in the unpacked image: "Congratulations!" /
  // "You have conquered" / "the galaxy!" on three lines with the won picture
  // (d5040); its button, as the lost box's, OK (LIKELY). Then Name a Star
  youWon: { text: 'Congratulations!\nYou have conquered\nthe galaxy!', ok: 'OK', title: '', align: 'center',
    looks: { win31: { text: 'Congratulations! You have conquered the galaxy!' } } },
  youLost: { text: 'Unfortunately,\nyou have been\neliminated from\nthe game...', ok: 'OK', title: '', align: 'center',
    looks: { win31: { text: 'Unfortunately, you have been eliminated from the game...', ok: 'Oh Well...' } } },
  // CONFIRMED (FUN_1040_4028, FUN_10e8_0f64, FUN_1020_4711; Mac 2.0.1
  // GetPrefNamesResource @12c2a, DoGameSolidificationStuff @a40d8,
  // AddNewTypeNameToPrefs @11202a, GiveTypeCoolName @9457e; 1.2 the same,
  // @12c5a, @a49d6, @112028): the names file. Its lists (STR# 1999 men, 2000
  // women, 2001+ each class's design names) start as the program's own; in
  // 2000, after the computers are named, each human's name is added to the
  // men's or women's list, and the name of each type a human creates to its
  // class's list, unless Munger finds it there or the list holds 255; the
  // computers draw their names and design names from these lists. The
  // remake's names file: the skin's localStorage, opts.namesKept
  // (engine namesFile, namesFileAdd).
  // The PC programs' own way, DOS's and Windows' alike (24 Dec 2026, from their machine code and DOS 2.0's own turns; rs.namesFile.pc, taken by the
  // ruleset 'dos' alone: Mac 1.2F, 2.0.1, 3.0.1 and the 4.0.5s keep the Macs' above, and the Amiga has its own):
  // - the draw is RND(1, the version's names + the file's - 1) (Windows @1040:4148, @1040:4520 and in FUN_1020_4711; DOS overlay 9 @46ef), so the last of the
  //   version's own names is never drawn: Walter, Anne, Enterprise, Nightmare, Hardy, Berry;
  // - a name is "there already" when it is a whole name, letter case apart (ANSIUPPER and LSTRCMP), of the file or of the strings looked at, which begin
  //   one too early: 111-130 and 223-242, so not Walter or Anne; and for a design, whatever its class, the scouts' (335 + class on, as many as the class has:
  //   @10e8:1060). So a person's fighter "Killer" goes into the file, and comes up twice as often;
  // - the file holds 236 people's names a list (0xec), 256 designs' a class (0x100).
  namesFile: { max: 255, pc: { id: 'dos',
    own: (kind, type) => { const at = ['scout', 'fighter', 'colony', 'satellite'].indexOf(type);
      return kind === 'ships' ? SHIP_NAMES.scout.slice(Math.max(0, at - 1), Math.max(0, at - 1 + (at ? SHIP_NAMES[type].length : 13))) : (kind === 'women' ? FEMALE_NAMES : MALE_NAMES).slice(0, -1); },
    listed: (name, list) => list.some(n => String(n).toUpperCase() === name.toUpperCase()),
    full: (kind, n) => n >= (kind === 'ships' ? 256 : 236) } },
  // CONFIRMED (WINHO.EXE's Options menu, items 304-307; dialogs 8 BATTLESPEED
  // and 26 POLLSPEED; Mac 2.0.1's DITL 4040 and 4060, CNTL 4040 (10 to 60
  // ticks a shot) and 4060 (1 to 15 seconds), Stup 1000's defaults: 30
  // ticks, fully animated, 8 seconds, event messages and battles shown):
  // the preferences. Not fully animated, each pile shoots as a group with
  // no explosions (the manual); Review Announced Battles plays a battle as
  // its report is shown, and only matters with Show Event Messages, which
  // steps through the reports at the start of a turn (unchecked, they are
  // only in the Report Window). The polling time is for players on other
  // machines: kept, but nothing in the remake polls.
  options: {
    // The bar is 4 to 60 (Windows 10a0:0444, DOS file 0x71f14: the same call; the Macs' @120c8c and @1226a0) and 16 when the prefs are made (+0x4c: 1118:0578, 3000:b5e9), in units of 16 ms: both
    // programs shift their millisecond clock right by 4 (1018:0d92; DOS's own clock, 2e9e:000d, goes up 55 a BIOS tick). It stood at 10 to 60 and 30 60ths, 1.2's, so a shot took twice the program's
    // time. shot: a unit, in 60ths. Mac 2.0.1 (30 60ths), 3.0.1 and 4.0.5 (10 60ths, their own values) set shot 1; the Amiga keeps its own setting and its pace (26 Dec 2026)
    battleSpeed: { min: 4, max: 60, def: 16, shot: 0.96, menu: 'Set Battle Speed…', title: 'Battle Speed:', fast: 'Fast', slow: 'Slow', full: 'Fully Animated Battles' },
    poll: { min: 1, max: 15, def: 8, menu: 'Set Polling Time…', title: 'Polling Time:', fast: 'Fast', slow: 'Slow', unit: 'Seconds',
      note: 'A fast polling time will let you know about turn updates more quickly but may slow down the computer.' },
    // (reviewDefault: on when the prefs are made: Mac 2.0.1's 'Stup' 1000 +0x44 = 1, Windows' and DOS's prefs [0x22] = 1; 1.2, 3.0.1 and 4.0.5 say the same for themselves, the Amiga's skin too. It stood off here until 26 Dec 2026)
    reviewDefault: true,
    showMessages: 'Show Event Messages', reviewBattles: 'Review Announced Battles', reports: 'Report Window',
  },
  // CONFIRMED (LISTSTARSDLGPROC @1070:05fa, FUN_1070_0033; dialog 17; strings
  // 144-147; Mac ListExploredStars @120004, InitStarsList @120136): the
  // stars the player's record has explored or seen owned, nobody's first by
  // quality (FUN_1020_1a2d, best first), then other players' by name and
  // then by quality, then your own by name, each sort a swap sort; a row is
  // the name, the climate ("No Climate Info." when not explored), the metal
  // and Own, Explored or Enemy. Go To Star selects and centres the star.
  // How the original draws a row (docs/dos-findings.md, "The explored-stars lists"): layout 'text', a line of text in a fixed-pitch
  // font, each part padded with spaces to where the next begins: the Windows 3.1 game's FUN_1070_0033 pads the name to 8 letters
  // (FUN_1070_0000), the temperature to 18, the gravity to 28, the metal to 37 ("No Climate Info." too), then Own, Explored or
  // Enemy; DOSHO.EXE's the same with 11, 23, 32 and 42. The Mac games' lists (layout 'mac') are columns of pixels (rules-12.js).
  exploredList: { title: 'List of All Explored Stars:', go: 'Go To Star', noClimate: 'No Climate Info.', own: 'Own', free: 'Explored', enemy: 'Enemy',
    quality: (p, k) => starQuality(p, k), layout: 'text', cols: { win: [8, 18, 28, 37], dos: [11, 23, 32, 42] } },
  welcome: WELCOME,
  bubbleMore: { en: "--more--", de: "--mehr--" }, // CONFIRMED (the DOS pool: "--more--" in the English DOSHO.EXE, "--mehr--" in the German one; the report bubble shows it while more reports follow)
  SKILLS, WPNRAT, setupPlayer, defaultDesigns, afterSetup: afterSetup20, computerSetup, makeGalaxy, distance, SHAPES,
  designCost, designLimits, designMin, aiSpec, paysPrototype, fleetFor, route: route20,
  borrowLimit: () => 0,                   // CONFIRMED: no borrowing in 2.0 (money is clamped at 0)
  // the turn: pass 1 for every player (economy20), the fleets move, the
  // battles, then pass 2 for every player (pass2_20, run in the refuel slot)
  economy: economy20, economyForAll: true, afterMovement: null, refuel: pass2_20,
  disposable, projected: projected20, underfunded: underfunded20, minShare: minShare20, keyPm, settle, battle: battle20, randomEvents,
  fleetArrives: fleetArrives20, arrivalSays: () => false, // the arrival messages are fleetArrives20's
  // a battle leaves the star's record alone but for its own fields; ExploreStar (@a3b4c) brings it up to date in pass 2 for every colony and fleet still there, and
  // reports a star it had no year for, a battle just won there or not. A holder whose colony dies between the two keeps the old year (seen in 1.2F, 23 Dec 2026)
  exploresAfterBattle: true,
  departs: departs20, legDist: legDist20, legFuelArrives,     // a leg's fuel spent on arrival (above)
  planetIncome, incomeU, research, yardProgress, yardRefund: yardRefund20,
  canMerge: canMerge20, organized: organized20, fleetList: fleetList20, budgetSlots: budgetSlots20, moveSlot: moveSlot20, fleetsNewestFirst: true, leaving: leaving20, scrapWhole: true,
  canColonize: () => false, exploreQuality, planetClass, checkElimination,
  observe: null,                          // 2.0 keeps no 5.0.5-style enemy strength (x12 instead)
  outComputersPlay: true,                 // CONFIRMED (FUN_1040_0038 @1040:02bb): out computers still play
  designName, colOrder: colOrder20, shipPower, planetPower, x12, popU,
  terraLeft: terraLeft20, setColonyBars: setColonyBars20,
  // a colony's three bars per mille (-1 finished) and a drag on one (the planet window's DoVBarClick, above)
  colonyBars3: (G, p, s) => bars20(s).slice(), dragColonyBar: dragColonyBar20, vbarStep, vbarDrag,
  // a research bar dragged (DoVBarClick kind 2)
  dragTech: dragTechV,
  // CONFIRMED (FUN_1020_35f9 @1020:3709-3774, the compare at 1020:3721-372c):
  // a slot given more than $2,000,000 gets ceil(money / trunc(total / 1000))
  // per mille (two signed long divides, FUN_1000_11ac), the others
  // ceil(money x 1000 / total), as Mac 1.2's ResolveSpending (js/ai-12.js)
  aiBigShares: true,
  // CONFIRMED (FUN_1040_0038 @1040:01a8): the year is moved on before the computers plan
  aiYear: (G) => G.year + 10,
  // internals, for the Mac 1.2 ruleset built on this one (js/rules-12.js)
  scrapTold20, shareOf, colonyMoney, shipyard, removeColony, isqrt, wpn, battleOnly: battle, base12, bars20, setBars20,
  // the battle window in another language (js/languages.js)
  battlePanel20, describe20, fleetDesc20At, refightDuel, metalDef20, macRand, findRoute: route,
  duelSeed: 'pc', // (battle, above; each ruleset built on this one says for itself)
  reviewOld: reviewOld20,
  // the fleets' words in the reports and rows (MakeFleetDescription, above)
  fleetDesc: FLEET20.fleetDesc, shipsDesc: FLEET20.shipsDesc,
  // not in 2.0 (CONFIRMED: no text or code for them)
  difficulty: undefined, masterPoints: undefined,
  // the unofficial 2.0.1 patch (engine.js fixed; docs/fixes.md): each fix is
  // asked for by its id where the rule is, and is off unless G.opts.patch
  fixes: FIXES20,
  patchVersion: '2.0.1.1', // the program calls itself 2.0.1 in its credits, so the patch is 2.0.1.1
}));
// (not enumerable: the rulesets made from a copy of this one, 1.2, 1.0, 2.0.1 and the Amiga, don't get it; 3.0.1 and 4.0.5 have their own)
Object.defineProperty(E.RULESETS.dos, 'login', { value: LOGIN20, enumerable: false });
// the computers' reports are kept too, for the saved file (told20, above). 1.2 (and 1.0 from it), 2.0.1 and the Amiga say so themselves; 3.0.1 and 4.0.5 don't
// have it: their writers put the reports a computer answers into its list (js/ho3-save.js, js/ho4-save.js)
Object.defineProperty(E.RULESETS.dos, 'computerReports', { value: true, enumerable: false });
// a scrapped type's name left behind the list (js/engine.js leaveName): the same, each ruleset says so itself. 3.0.1 and 4.0.5 don't get it: they keep p.oldNames in their own
// newDesign and scrapping (js/rules-301.js, js/rules-405.js). The Amiga's programs do the same (FUN_0011aa10, FUN_00116724): js/rules-amiga.js has it too
Object.defineProperty(E.RULESETS.dos, 'leftNames', { value: true, enumerable: false });
})(this);
