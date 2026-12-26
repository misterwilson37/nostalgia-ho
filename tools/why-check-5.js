#!/usr/bin/env node
// "Why?" on the reports of 5.0.x, the Palm, iOS and Android (js/why.js why50) against the rules themselves:  node tools/why-check-5.js [original|palm|ios|android ...] [--games=40]
// Random games of a player with random losing colonies, savings and debts, with the patch and without. Before each turn, what js/why.js says of each warning (it will come back, or it won't) is set against the reports the turn then gives;
// each piece of advice that promises to end it is taken on a copy; "In about %s turns" is played out with other dice; Dip Into Savings must leave money for the bars that there wasn't. Prints how often each was tried.
'use strict';
const path = require('path'), fs = require('fs'), J = path.join(__dirname, '../js/'), HO = require(J + 'engine.js'); Object.assign(HO.DATA, require(J + 'data.js')); globalThis.HO = HO;
for (const f of fs.readdirSync(J)) if (/^(rules|ai)-.*\.js$/.test(f)) require(J + f);
require(J + 'why.js');
const args = process.argv.slice(2), N = +((args.find(a => /^--games=/.test(a)) || '').split('=')[1] || 40), LIST = args.filter(a => !/^--/.test(a)), F = { money: String, num: String, grav: String, tr: (w) => w, evac: ['Evacuate Planet', 'Galaxy'], dip: ['Dip Into Savings…', 'Galaxy'] };
let failed = 0; const copy = (G) => JSON.parse(JSON.stringify(G)), trunc = Math.trunc;
for (const RULES of LIST.length ? LIST : ['original', 'palm', 'ios', 'android']) {
  let seed = 11; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, T = {}, bad = [], tally = (k) => { T[k] = (T[k] || 0) + 1; };
  const STAR = { starve: (n) => `Your colony at ${n} is not receiving sufficient funds to support itself.`, used: (n) => `Warning! Savings is being used to support ${n}.`, terra: (n) => `Warning: you are terraforming ${n}, a planet that will never become profitable.` };
  const ALL = { borrow: 'Uh-oh! Having to borrow more to pay all your interest!', warming: null, tech: 'You are not spending any money on technology research.' }, seen = new Set();
  const turn = (G) => { HO.endTurn(G); return G.players[0].inbox.map(m => ({ t: String(m.text), star: m.star })); }, has = (L, text, s) => L.some(m => m.t === text && (!s || m.star === s.id)); // (two stars may have one name)
  for (let g = 0; g < N; g++) {
    const G = HO.newGame({ rules: RULES, computers: 1, humans: [{ name: 'Ann' }], seed: 1000 + g, size: 'small', fixes: g % 2 === 1 }), p = G.players[0], rs = HO.rules(G);
    for (const s of G.stars.filter(s => s.owner < 0).slice(0, 5)) { s.owner = 0; s.pop = rnd() < 0.4 ? 1 : 5 + rnd() * 60; if (rnd() < 0.5) s.g = p.homeG * (3 + rnd()); HO.know(G, p, s.id).owner = 0; p.budget.col[s.id] = 0; const L = rs.slots301(G, p); if (!L.includes(s.id)) L.push(s.id); s.oInc = rs.planetIncome(G, p, s); }
    for (let t = 0; t < 12 && !G.over && p.alive; t++) {
      const mine = HO.colonies(G, 0); if (!mine.length) break; const r = rnd(), real = t % 3 === 2; // (every third turn as the rules left it, but for the money kept)
      if (!real) { p.oInc = trunc(rnd() * 25000); p.lim505 = -5 * p.oInc; p.tm = rnd() < 0.8 ? p.oInc : trunc(p.oInc / 4); }
      p.dip = 0; p.savings = r < 0.3 ? trunc(rnd() * 400000) : r < 0.6 ? trunc(rnd() * 3000) : trunc(-6 * p.oInc * rnd()) - (rnd() < 0.4 ? 200000 : 0); p.oInterest = rs.interestOn(p, p.savings);
      for (const s of mine) { if (!real) s.oInc = -trunc(rnd() * 9000) + (rnd() < 0.3 ? 9000 : 0); const a = trunc(rnd() * 1000), [A, B] = rs.bars(s); rs.setBars(s, A < 0 ? A : a, B < 0 ? B : 1000 - a); p.budget.col[s.id] = trunc(rnd() * 150) / 1000; }
      p.budget.tech = trunc(rnd() * 200) / 1000;
      const was = copy(G), said = [], q0 = copy(G); { const w = q0.players[0]; w.inbox = []; rs.payNow(q0, w); for (const m of w.inbox) if (/neglecting your/.test(m.text)) ALL.warming = String(m.text); }
      for (const s of mine) for (const k in STAR) said.push([k, s, STAR[k](s.name)]); for (const k in ALL) if (ALL[k]) said.push([k, null, ALL[k]]);
      for (const x of said) x.push(HOWHY(G, p, { text: x[2], star: x[1] ? x[1].id : null }, F));
      const got = turn(G); for (const { t: x, star } of got) { const m = { text: x, star }; const y = HOWHY(G, p, m, F); if (y) seen.add(x.replace(/(at|support|terraforming) [^.,]+/, '$1 …').replace(/^.* has run out/, '… has run out')); }
      for (const [k, s, text, y] of said) {
        if (!y) { if (k !== 'tech') bad.push('nothing said: ' + k); continue; }
        const came = has(got, text, s); tally(`${k}: ${y.over ? 'won’t come' : 'will come'}`); if (came === !!y.over) bad.push(`${k}: said ${y.over ? 'not' : 'yes'}, and it ${came ? 'came' : 'didn’t'} (game ${g} turn ${t}${s ? ', ' + s.name : ''})`);
        if (k === 'starve' && y.over && y.say.some(l => /^Next turn nobody/.test(l[0]))) { tally('nobody will be left'); if (!has(got, `You have evacuated ${s.name}.`)) bad.push(`said nobody left (game ${g} turn ${t})`); }
        if (y.over) continue;
        for (const [w, a] of y.can) {
          const H = copy(was), q = H.players[0], z = s && H.stars[s.id];
          if (/^Or wait/.test(w)) { // played with ten other dice: the turn it ends, against what was said
            const n = +a || 1, W = []; for (let d = 0; d < 10; d++) { const X = copy(was), x = X.players[0]; if (X.die5 != null) X.die5 = (X.die5 + 311 * (d + 1)) % 5000; let i = 0; for (; i < 60; i++) { x.inbox = []; rs.payNow(X, x); if (!x.inbox.some(m => /Savings is being used|not receiving/.test(m.text)) && x.tm > 0) break; rs.growNow(X, x); } W.push(i); }
            W.sort((e, f) => e - f); tally('wait'); if (n < W[0] - 2 || n > W[9] + 2) bad.push(`said about ${n} turns, it took ${W[0]} to ${W[9]} (game ${g} turn ${t})`); continue;
          }
          if (/^Choose/.test(w)) { rs.dipSet(H, q, 30); q.inbox = []; rs.payNow(H, q); rs.growNow(H, q); const X = copy(was), x = X.players[0]; rs.payNow(X, x); rs.growNow(X, x); tally('dip'); if (!(q.tm > x.tm)) bad.push(`the dip gave nothing (game ${g} turn ${t})`); continue; }
          if (/^Evacuate it/.test(w)) rs.evacuate(H, q, z.id); else if (/^Move its slider/.test(w)) rs.setBars(z, 0, 1000); else if (/^Drag its bar down/.test(w)) rs.dragShare(H, q, z.id, 0); else continue;
          tally('advice: ' + w.slice(0, 30)); if (has(turn(H), text, s)) bad.push(`${k}: “${w}” did not stop it (game ${g} turn ${t}, ${s.name})`);
        }
        if (k === 'terra') { const H = copy(was), q = H.players[0], z = H.stars[s.id]; z.t = q.homeT; tally('never profitable, at the perfect temperature'); const mx = HO.maxPop(H, q, z); for (let u = mx / 40; u <= mx * 1.001; u += mx / 40) { z.pop = u; if (rs.planetIncome(H, q, z) > 0) { bad.push(`${s.name} would make money there (game ${g})`); break; } } }
      }
    }
  }
  console.log(`== ${RULES}`); for (const k of Object.keys(T).sort()) console.log(String(T[k]).padStart(6), k); for (const x of [...seen].sort()) console.log('       explained: ' + x); for (const b of bad.slice(0, 12)) console.log('WRONG', b); console.log(bad.length ? `${bad.length} wrong` : `ok (${RULES})`); if (bad.length) failed = 1;
}
process.exit(failed);
