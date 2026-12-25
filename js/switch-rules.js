/* Nostalgia Ho! - playing a game on under another version's rules.
 * A saved game always opens in its own rules. It may go on in another version's only when that version has the same things in it
 * (ship types, technologies, alliances, novas and the like: a game with a Tanker can't go where there are none); Jake, 24 Dec 2026,
 * docs/briefs/saved-games.md, "Playing a saved game under another version's rules". It is the remake's own, a modern convenience:
 * no original did it.
 *
 * GROUPS is the whole table. To add a group, add a line (leave the others alone):
 *   id     its name in the docs
 *   rules  the rulesets a game may go between, in the order the window lists them
 *   stop   (G, to) => why this game can't go to that ruleset, [words, ...what fills them] (the words in js/ui-text.js), or null.
 *          The limits every version has (players, people, build lines) are asked first, by limits() below
 *   adopt  (G, from, to): what the new rules need that the old ones didn't keep, and what they mustn't find. G.rules is already the
 *          new one. Nothing the player can see may change: switching there and back gives the same game (tools/switch-check.js)
 */
(function (root) {
  'use strict';
  const E = root.HO || require('./engine.js');
  const GROUPS = [
    { id: '2.0', rules: ['10', '12', 'mac20', 'dos', 'amiga', 'amiga21'], stop: null, adopt: adopt20 }, // ('dos' is Windows 2.0's rules too; 3.0.1 has Radical, alliances, gifts and novas, so it stays by itself)
    { id: '4.0.5', rules: ['mac405', '405'], stop: null, adopt: adopt405 },
    { id: '5', rules: ['original', 'palm', 'ios', 'android'], stop: stop5, adopt: adopt5 }, // (4.0.5 has the same ships, but no stances for fleets: BRIDGES, below)
  ];

  // 1.0, 1.2, 2.0.1, DOS and Windows 2.0, Amiga 2.0: one record of the game in all of them (js/rules-dos.js, which the others are built on)
  function adopt20(G, from, to) {
    // the places the next reports go to, which 2.0 names a meteor's victor from (rules-dos log20): 1.0 and 1.2 don't, so nothing is in them
    const logs = (id) => id !== '10' && id !== '12';
    for (const p of G.players) {
      if (!logs(to)) delete p.log20;
      else if (!logs(from)) p.log20 = { n: Math.min(48, (p.reportLog || []).length + (p.inbox || []).length), w: Array(10).fill(0), t: G.turn - 1, i: (p.inbox || []).length, defer: [], pend: [] };
    }
    if (to === '10') { G.opts.fast10 = !!G.opts.fast10; if (G.opts.scouts10 == null) G.opts.scouts10 = true; } // (1.0's two options of its own, as its New Game window has them)
  }

  // Mac and Windows 4.0.5: one record of the game (js/rules-mac405.js is built on js/rules-405.js). What only the Mac keeps stays where it is, for the way back: the
  // year of its joke about the monitor (p.colorJoke; a game from Windows has none, and engine.js draws one without the game's dice) and G.rsA, its second row of dice,
  // begun when it is first asked for. A game of Mac 4.0.1's (G.v401, its own few rules) is played by 4.0.5's while it is Windows', and by 4.0.1's again back on the Mac
  function adopt405(G, from, to) {
    if (to === '405' && G.v401) { delete G.v401; G.was401 = true; }
    if (to === 'mac405' && G.was401) { delete G.was401; G.v401 = true; }
  }

  // 5.0.5, Palm, iOS, Android: one program, and one record of the game (js/rules-original.js, which the others are built on). The Palm's galaxies stop at
  // 90 stars (rs.maxStars). All four read the same 5,000 fixed dice (the Palm's are its resource RAND 1000); a Palm game begun in the remake before 24 Dec 2026 has no place in them, and gets one as a new game does
  function stop5(G, to) {
    const n = E.RULESETS[to].maxStars;
    return n && G.stars.length > n ? ['It takes %d stars at most.', n] : null;
  }
  function adopt5(G, from, to) {
    if (G.die5 == null) { G.die5 = G.die5Was != null ? G.die5Was : (G.rs >>> 0) % 5000; delete G.die5Was; }
  }

  // 4.0.5 (Mac or Windows) and 5.0.5 (Jake, 24 Dec 2026): two groups with the same ships, and a way across for each, with what it costs. 5.0.5 is built on 4.0.5: a player's record, a computer's character, what is known of a star,
  // the budget and the ship types are the same figures in both files (js/ho4-save.js, js/ho5-save.js), so they go across by name. What only one side has: a ship type's Battle Attitude and Delayed Arrival in a fleet, fleets of
  // several types (kept with each fleet for the way back), three Radical programs (research, save, borrow) and the 5,000 dice, all 5.0.5's; 4.0.5's Statistics. A battle fought before can be looked at as long as it is kept, but not written into the other's file
  const FOUR = ['mac405', '405'], FIVE = ['original'], BRIDGES = [{ from: FOUR, to: FIVE, stop: stopUp, adopt: up }, { from: FIVE, to: FOUR, stop: stopDown, adopt: down }];
  const bridge = (id) => BRIDGES.find(b => b.from.includes(id));
  const CARDS5 = [8, 9, 10]; // (5.0.5's cards 4.0.5 lacks: js/rules-original.js RADICAL; the others follow in the same order)
  const live = (p) => p.designs.filter(d => !d.scrapped), waiting = (G) => G.players.some(p => (p.outbox || []).length) ? ['Messages are waiting to be sent. End the turn first.'] : null; // (each has its own codes for them)
  function stopUp(G, to) {
    const n = E.RULESETS[to].maxDesigns; return waiting(G) || (n && G.players.some(p => live(p).length > n) ? ['A player can have only %d types of ship there.', n] : null);
  }
  function stopDown(G) { return waiting(G); }
  const drop = (o, keys) => { for (const k of keys) delete o[k]; };
  // what both ways need: the file the game came from is the other's, its reports are no longer in it, and a battle's record for the file waits for the way back
  function leave(G, was, now) {
    delete G.file20; delete G.order20;
    for (const p of G.players) for (const m of (p.inbox || []).concat(p.reportLog || [])) delete m.r20;
    for (const b of (G.oldDuels || []).concat(G.battles || [])) { if (b.re) { b['re' + was] = b.re; delete b.re; } if (b['re' + now]) { b.re = b['re' + now]; delete b['re' + now]; } }
  }
  const pacts = (G) => Object.fromEntries(G.players.map(p => [p.id, { allies: (p.allies || []).slice(), buddies: (p.buddies || []).slice() }]));
  // o.stance: how the people's own ships are to fight from here on: 'normal', 'offensive', 'defensive', or 'random', each type in each fleet by itself (o.rnd: a number from 0 up to 1; never the game's dice). The computers' stay
  // normal, as 5.0.5's own leave them. Nobody's arrive late
  // 'kept': as they were when the game was last played by 5.0.5's rules (f.was5, which the way down leaves on each fleet: 4.0.5's rules never look at it; Jake, 24 Dec 2026), and normal for the ships it says nothing of
  // what the computers still have to answer (their last reports): 5.0.5's number for a message is 4.0.5's and one more (0x40e to 0x41d; docs/405-findings.md, js/ho5-save.js SAID), and so is a battle won's. The rest of a computer's old reports
  // nobody sees or reads again: without them (p.told301) each version's file gets these alone (js/ho4-save.js reportsFor, js/ho5-save.js eventRec)
  function events(G, d) {
    for (const p of G.players) {
      if (p.human) continue; delete p.told301;
      if (p.ai && p.ai.ev) p.ai.ev = p.ai.ev.filter(e => e && (e.level != null || e.code === 0x3f3 || e.code === (d > 0 ? 0x40b : 0x40c))).map(e => e.level != null || e.code === 0x3f3 ? e : d > 0 ? { code: 0x40c, other: e.other, theirLoss: e.otherLost } : { code: 0x40b, other: e.other, otherLost: e.theirLoss });
      if (p.news) p.news = p.news.map(n => {
        if (n.type !== 'chat' || !n.code) return n; if (d > 0) return Object.assign({}, n, { code: n.code + 1 });
        const from = G.players[n.from], x = Object.assign({}, n, { code: n.code - 1 }), says = (a) => E.report(n.code - 999, from.name, a);
        // (whom it likes or hates, the star; and the number 4.0.5's own computers put in the others)
        if (n.code === 0x411 || n.code === 0x412) { const q = n.subject == null ? G.players.find(q => says(q.name) === n.text) : n.subject === G.players.length ? p : G.players[n.subject]; if (!q) return null; x.subject = q.id; }
        if ([0x40f, 0x410, 0x413, 0x416].includes(n.code) && n.star == null) { const s = G.stars.find(s => says(s.name) === n.text); if (!s) return null; x.star = s.id; }
        if (!from.human && [0x414, 0x415].includes(n.code)) x.subject = x.b = n.from; if (!from.human && n.code === 0x417) x.subject = p.id; if (!from.human && (n.code === 0x418 || n.code === 0x419)) x.subject = x.b = p.id;
        return x;
      }).filter(Boolean);
    }
  }
  const STANCES = { normal: 0, defensive: 2, offensive: 4 };
  const bitsOf = (f, id) => f.dstance && f.dstance[id] != null ? f.dstance[id] : (f.delayed ? 1 : 0) | (f.stance === 'defensive' ? 2 : f.stance === 'offensive' ? 4 : 0);
  const remembers = (G) => G.fleets.some(f => f.was5 && f.was5.st != null && G.players[f.owner].human);
  // the fleets that were one in 5.0.5 are one again, those still side by side: at the same star with the same orders, or on the same way and there in the same year
  function rejoin(G) {
    const speed = (f) => Math.max(1, Math.min(...Object.keys(f.ships).map(id => E.getDesign(G, f.owner, +id).V))), range = (f) => Math.min(...Object.keys(f.ships).map(id => E.getDesign(G, f.owner, +id).R));
    const eta = (f) => f.to != null ? Math.ceil((f.dist - f.prog) / speed(f)) : 0, by = new Map(), key = (f) => JSON.stringify([f.owner, f.was5.id, f.star, f.from, f.to, eta(f), f.dest, f.path, f.routeTo, !!f.newThisTurn]);
    for (const f of G.fleets.slice()) {
      if (!f.was5 || !f.was5.of) continue; const k = key(f), a = by.get(k); if (!a) { by.set(k, f); continue; }
      const used = Math.max(range(a) - a.fuel, range(f) - f.fuel), slow = f.to != null && speed(f) < speed(a) ? f.prog : a.prog, people = (a.colonists || 0) + (f.colonists || 0);
      for (const id in f.ships) a.ships[id] = (a.ships[id] || 0) + f.ships[id];
      Object.assign(a, { fuel: Math.max(0, range(a) - used), sat: !!(a.sat && f.sat), name: f.was5.name ?? a.name }, f.to != null ? { prog: slow } : null); if (people) a.colonists = people;
      if (f.was5.st != null) a.was5.st = Object.assign({}, a.was5.st, f.was5.st); G.fleets.splice(G.fleets.indexOf(f), 1);
    }
  }
  const nextOf = (f) => f.to != null ? f.to : f.dest != null ? f.dest : (f.path || [])[0], finOf = (f) => f.routeTo != null ? f.routeTo : (f.path || []).slice(-1)[0];
  function up(G, from, to, o) {
    leave(G, 4, 5); events(G, 1);
    for (const s of G.stars) if (s.at5) { if (Math.round(s.at5[0] / 10) * 10 === s.x10 && Math.round(s.at5[1] / 10) * 10 === s.y10) Object.assign(s, { x10: s.at5[0], y10: s.at5[1], x: s.at5[0] / 20, y: s.at5[1] / 20 }); delete s.at5; }
    if (from === 'mac405' && G.v401) { delete G.v401; G.was401 = true; }
    G.pactCur505 = G.pactCur405 || pacts(G); G.pactPrev505 = JSON.parse(JSON.stringify(G.pactCur505)); G.armMask505 = G.armMask301 || {}; G.armPrev505 = {}; G.allyWarn505 = !!G.allyWarn; G.step505 = G.turn - 1;
    drop(G, ['step405', 'bw301', 'big301', 'arr301', 'present301', 'armPrev301', 'armMask301', 'armFired301', 'novaNow301', 'scrapOver301', 'outNow405', 'pactPrev405', 'pactCur405', 'pact405', 'allyWarn', 'no405']);
    adopt5(G); const dice = G.die5, was = G.opts5; G.opts4 = { size: G.opts.size, density: G.opts.density }; if (was) { Object.assign(G.opts, was); delete G.opts5; }
    const rnd = (o && o.rnd) || Math.random, one = STANCES[o && o.stance] || 0;
    for (const p of G.players) {
      p.net505 = p.net301 ?? p.lastNet ?? 0; p.lim505 = p.lim405; p.refund505 = 0; p.mile505 = {}; for (let k = 0; k < 5; k++) if ((p.popMiles || 0) >> k & 1) p.mile505[1 << k] = true;
      p.hand505 = G.year >= 2010; p.deck = p.cards5 || []; delete p.cards5; for (let i = 0; i < 17; i++) if ((p.hand405 || 0) >> i & 1) p.deck.push(i < 8 ? i : i + 3); p.deck.sort((a, b) => a - b); // (dealt in 2010 by both)
      if (!p.alive) { p.outNoted505 = p.out405 !== 1; p.outYear505 = p.out405 || p.outYear || 1; }
      drop(p, ['net301', 'lim405', 'popMiles', 'hand405', 'out405', 'fleetOrder', 'knows405']);
      const A = E.aiOf(G), a = p.ai; if (!a || !a.att) p.ai = A.person(G, p, G.players.length); else { delete a.v405; delete a.built; Object.assign(a, { v505: true, auto: !!p.human, colOrder: [], budPrev: [] }); for (let q = 0; q < 16; q++) if (a.att[q] == null) a.att[q] = 0; if (p.human) a.iq = 3; }
      for (const id in p.know) { const k = p.know[id], x = k.x301; if (!x) continue; k.est = { by: x.by, e16: x.e16, e1a: x.e1a, e1e: x.e1e, e22: x.e22 }; if (x.by >= 2000) { if (k.by5 !== x.by) k.big505 = x.by; k.by505 = x.by; } delete k.by5; if (k.owner >= 0 && k.owner !== p.id) k.pop = (x.pop || 0) / 1000; delete k.x301; } // (big505: a battle with no number in the file)
    }
    G.die5 = dice;
    for (const f of G.fleets) { const w = f.was5 && f.was5.way; if (w && w[0] === nextOf(f) && w[1][w[1].length - 1] === finOf(f)) f.path = w[1].slice(); }
    rejoin(G);
    for (const f of G.fleets) {
      delete f.left301; const was = (f.was5 && f.was5.st) || {}, own = G.players[f.owner].human, how = (o && o.stance) || (remembers(G) ? 'kept' : 'normal');
      for (const id in f.ships) { const v = !own || how === 'kept' ? was[id] || 0 : how === 'random' ? [0, 2, 4][Math.min(2, Math.floor(rnd() * 3))] : one; if (v) (f.dstance = f.dstance || {})[id] = v; }
    }
    for (const f of G.fleets) delete f.was5;
  }
  function down(G, from, to) {
    leave(G, 5, 4); events(G, -1);
    // (5.0.5 puts a star to a tenth of a light year, 4.0.5 to a whole one, in its file as in its distances: the tenths wait for the way back)
    for (const s of G.stars) if (s.x10 % 10 || s.y10 % 10) { s.at5 = [s.x10, s.y10]; s.x10 = Math.round(s.x10 / 10) * 10; s.y10 = Math.round(s.y10 / 10) * 10; s.x = s.x10 / 20; s.y = s.y10 / 20; }
    if (to === 'mac405' && G.was401) { delete G.was401; G.v401 = true; }
    const held = G.pactCur505 || pacts(G); G.pactCur405 = held; G.pact405 = JSON.parse(JSON.stringify(held)); G.armMask301 = G.armMask505 || {}; G.armPrev301 = {}; G.allyWarn = !!G.allyWarn505; if (G.die5 != null) G.die5Was = G.die5;
    drop(G, ['die5', 'seed5', 'rsClock', 'step505', 'no505', 'scrapOver505', 'big505', 'battleAt505', 'arrivals505', 'visit505', 'surr505', 'armFired505', 'armFizzled505', 'miracle505', 'thrown505', 'armPrev505', 'armMask505', 'pactPrev505', 'pactCur505', 'allyWarn505', 'bstage505', 'dust505']);
    // (4.0.5 has five sizes and two densities by name; 5.0.5's are numbers. The galaxy itself stays; the numbers wait for the way back)
    G.opts5 = { size: G.opts.size, density: G.opts.density }; const z = G.opts.size, d = G.opts.density; if (G.opts4) { Object.assign(G.opts, G.opts4); delete G.opts4; } else { if (typeof z === 'number') G.opts.size = z < 38 ? 'small' : z < 63 ? 'medium' : z < 88 ? 'large' : 'huge'; if (d !== 'sparse' && d !== 'dense') G.opts.density = d === 'normal' || d > 40 ? 'sparse' : 'dense'; }
    if (G.W == null && G.x212) G.W = G.H = G.x212 / 2;
    const AI = E.aiOf(G), rs = G.rs;
    for (const p of G.players) {
      p.net301 = p.net505 ?? p.lastNet ?? 0; p.lim405 = p.lim505; p.popMiles = 0; for (let k = 0; k < 5; k++) if ((p.mile505 || {})[1 << k]) p.popMiles |= 1 << k;
      p.hand405 = 0; for (const i of p.deck || []) if (!CARDS5.includes(i)) p.hand405 |= 1 << (i < 8 ? i : i - 3); const only5 = (p.deck || []).filter(i => CARDS5.includes(i)); if (only5.length) p.cards5 = only5; p.deck = []; // (they wait for the way back)
      p.out405 = p.alive ? 0 : p.outYear505 || 1; if (!p.alive) p.outYear = p.out405 > 1 ? p.out405 : G.year; p.skill = p.skill || p.start; if (!p.st405) p.st405 = { g: 0, k: 0, ek: 0, b: 0, d: 0, ed: 0 }; // (its Statistics count from here)
      p.colOrder = p.colOrder || (p.slots301 || []).filter(k => typeof k === 'number'); p.fleetOrder = []; // (both lists add what is missing: js/rules-405.js colOrder, fleetList)
      drop(p, ['net505', 'lim505', 'refund505', 'hand505', 'mile505', 'outNoted505', 'outYear505']);
      const a = p.ai, feel = a && a.att || {}; delete p.ai; const n = AI.autoplayAI(G, p); p.ai = a ? Object.assign(n, a, { v405: true, iq: p.human ? 0 : a.iq, att: {} }) : n; if (a) { for (const q of G.players) n.att[q.id] = feel[q.id] || 0; drop(p.ai, ['v505', 'auto', 'colOrder', 'budPrev']); if ((p.spentThisTurn || []).length) p.ai.built = p.spentThisTurn.length; }
      for (const id in p.know) { const k = p.know[id], e = k.est || {}, by = k.by505 || e.by || 0; k.x301 = { by, e16: e.e16 || 0, e1a: e.e1a || 0, e1e: e.e1e || 0, e22: e.e22 || 0, pop: k.owner >= 0 && k.owner !== p.id ? Math.round((k.pop || 0) * 1000) : 0 }; if (by) k.x301.no = -8; if (!k.explored && by >= 2000) k.battleOnly = true; if (by) k.by5 = by; drop(k, ['est', 'by505']); } // (big505 and enemyStr stay for the way back)
    }
    G.rs = rs;
    for (const s of G.stars) { if (s.nova > 0 && s.nova < 110) s.nova = 110; } // (4.0.5's red stars begin at 110; both go at 210)
    // a fleet of several types: one of each, over the same way and there in the same year
    const L = [];
    for (const f of G.fleets) {
      const ds = Object.keys(f.ships).filter(id => f.ships[id] > 0).map(id => E.getDesign(G, f.owner, +id)); if (!ds.length) continue;
      const V = Math.max(1, Math.min(...ds.map(d => d.V))), used = Math.min(...ds.map(d => d.R)) - f.fuel, left = f.to != null ? Math.ceil((f.dist - f.prog) / V) : 0; let people = f.colonists || 0;
      const st = Object.fromEntries(ds.map(d => [d.id, bitsOf(f, d.id)]).filter(([, v]) => v)), id5 = f.id, name5 = f.name;
      drop(f, ['dstance', 'arrived505', 'stance', 'colonists']); f.delayed = false;
      ds.forEach((d, i) => {
        const sat = d.type === 'satellite', v = Math.max(1, d.V), n = f.ships[d.id], g = Object.assign(JSON.parse(JSON.stringify(f)), { id: i ? G.nextId++ : f.id, ships: { [d.id]: n }, name: d.name, sat, fuel: sat ? 0 : Math.max(0, d.R - used) });
        const was = Object.assign(ds.length > 1 ? { of: ds.length, id: id5, name: name5 } : {}, st[d.id] ? { st: { [d.id]: st[d.id] } } : null); if (Object.keys(was).length) g.was5 = was;
        if (d.type === 'colony') { g.colonists = Math.min(people, 10 * n); people -= g.colonists; }
        if (f.to != null && v !== V) g.prog = Math.max(0, (Math.ceil(f.dist / v) - left) * v);
        L.push(g);
      });
    }
    G.fleets = L;
    // a way of several stars: 4.0.5's measure and its fuel find another (its file keeps only the next star and the last: js/ho4-save.js beyond). 5.0.5's waits for the way back
    for (const f of L) {
      const next = nextOf(f), fin = finOf(f); if (next == null || fin == null || next === fin || !(f.path || []).length) continue;
      const R = Math.max(...Object.keys(f.ships).map(id => E.getDesign(G, f.owner, +id).R)), way = E.RULESETS[to].path301(G, f.owner, next, fin, R, R) || [fin], old = f.path; if (String(way) === String(old)) continue;
      f.was5 = Object.assign(f.was5 || {}, { way: [next, old] }); f.path = way;
    }
  }

  const groupOf = (id) => GROUPS.find(g => g.rules.includes(id)) || null;
  // what every version has a limit of: how many play, how many of them people, and how many lines a planet's build queue has
  function limits(G, to) {
    const rs = E.RULESETS[to], patch = !!G.opts.patch, H = E.maxHumans(rs, patch) || 8, all = E.maxPlayers(rs, patch), people = G.players.filter(p => p.human).length;
    if (G.players.length > all) return ['It takes %d players at most.', all];
    if (people > H) return ['It takes %d people at most.', H];
    const s = rs.queueSlots && G.stars.find(s => (s.queue || []).length > rs.queueSlots);
    if (s) return ['A planet can build only %d kinds of ship there.', rs.queueSlots];
    return null;
  }
  // the versions this game could go on in: [{ id, why }], why: null, or what is in the way. Empty: the game stays where it is
  function switchable(G) {
    const g = G && !G.online && !G.over && groupOf(G.rules);
    if (!g) return [];
    const X = g.rules.filter(id => id !== G.rules && E.RULESETS[id]).map(id => ({ id, why: limits(G, id) || (g.stop && g.stop(G, id)) || null })), b = bridge(G.rules);
    if (b) for (const id of b.to) if (E.RULESETS[id]) X.push({ id, why: limits(G, id) || b.stop(G, id) || null, across: b.to === FIVE ? 'up' : 'down' }); // (across: 'up', the people's stances are asked for; 'down', what is lost is told first)
    return X;
  }
  // o: what the player chose on the way up to 5.0.5 ({ stance }, above)
  function switchRules(G, to, o) {
    const x = switchable(G).find(v => v.id === to); if (!x || x.why) throw new Error('this game can’t be played by the rules ' + to);
    const from = G.rules, was = E.ownRules(G), rs = E.RULESETS[to], lang = (G.opts.lang || E.ownLanguage(was));
    E.hoNamesOff(G); // (Full Hoedown's extra names are the version's own)
    G.rules = to; G.opts.rules = to;
    if (lang === E.ownLanguage(rs) || !E.languages(rs).includes(lang)) delete G.opts.lang; else G.opts.lang = lang; // (the words stay in the language they were in: 1.2F's own is French, the others' English)
    E.hoNamesOn(G);
    // Compare Players' figures, worked out at each turn's end by the versions that have the window
    if (!rs.compare) delete G.cmp;
    else if (rs.compare.stored && !G.cmp && G.year > 2000) { G.cmp = {}; for (const p of G.players) G.cmp[p.id] = p.alive && !p.dying ? rs.compare.values(G, p) : Array(9).fill(-1); }
    const g = groupOf(to), b = bridge(from); if (b && b.to.includes(to)) b.adopt(G, from, to, o); else if (g.adopt) g.adopt(G, from, to);
    // (Auto Play goes on by itself only in the rules that keep it, js/skins/classic/ui.js autoIdle: 1.0 and 1.2 have none, so it waits for the way back)
    const keeps = (id) => (E.RULESETS[id].autoStates || []).includes(id);
    for (const p of G.players) if (p.human && keeps(from) && !keeps(to) && (p.auto || p.autoMark)) { p.autoWas = p.auto ? 3 : 2; p.auto = false; delete p.autoMark; } else if (p.human && keeps(to) && p.autoWas) { if (p.autoWas === 3) p.auto = true; else p.autoMark = true; delete p.autoWas; }
    (G.rulesWere = G.rulesWere || []).push([G.year, from]); // (what it was played by, and until when)
    return G;
  }
  const API = { GROUPS, BRIDGES, remembers, groupOf, switchable, switchRules };
  E.switching = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
