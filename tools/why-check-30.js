#!/usr/bin/env node
// "Why?" on the reports of Mac 3.0.1 and 4.0.5 and Windows 4.0.5 (js/why.js why30) against the rules themselves:  node tools/why-check-30.js [301|mac405|405] [games]
// Random games of a player with random losing colonies, savings and debts: before each turn, what js/why.js says of each warning (it will come back, or it won't) is set against the reports the turn then gives;
// then "Abandon it" and the advice for terraforming are taken on a copy, and the warning must be gone; and "you will never profit there" is tried at the perfect temperature. Prints how often each was tried.
'use strict';
const path = require('path'), fs = require('fs'), J = path.join(__dirname, '../js/'), HO = require(J + 'engine.js'); Object.assign(HO.DATA, require(J + 'data.js')); globalThis.HO = HO;
for (const f of fs.readdirSync(J)) if (/^(rules|ai)-.*\.js$/.test(f)) require(J + f);
require(J + 'why.js');
const RULES = process.argv[2] || '301', N = +(process.argv[3] || 60), F = { money: String, num: String, grav: String, tr: (w) => w }, T = {}, bad = [], tally = (k) => { T[k] = (T[k] || 0) + 1; };
let seed = 11; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, copy = (G) => JSON.parse(JSON.stringify(G)), trunc = Math.trunc;
const S405 = RULES !== '301', STAR = { starve: (n) => `Your colony at ${n} is not receiving sufficient funds to support itself.`, used: (n) => `Warning!${S405 ? '  ' : ' '}Ship money is being used to support ${n}.`, terra: (n) => `Warning: you are terraforming ${n}, a planet that will never become profitable.` };
const ALL = S405 ? { borrow: 'Uh-oh!  Having to borrow more ship money to pay all your interest!', warming: 'You don\'t have enough money!  You\'re neglecting your planets!  Global  warming is taking place.', tech: 'You are not spending any money on technology research.' }
  : { borrow: 'Uh-oh! Having to borrow more ship money to pay all your interest!', warming: 'You don’t have enough money! You’re neglecting your planets! Global warming is taking place!', tech: 'You are not spending any money on technology research.' };
const turn = (G) => { HO.endTurn(G); return G.players[0].inbox.map(m => m.text); };
for (let g = 0; g < N; g++) {
  const G = HO.newGame({ rules: RULES, computers: 1, humans: [{ name: 'Ann' }], seed: 1000 + g, size: 'small' }), p = G.players[0], rs = HO.rules(G);
  for (const s of G.stars.filter(s => s.owner < 0).slice(0, 5)) {
    s.owner = 0; s.pop = 5 + rnd() * 60; if (rnd() < 0.5) s.g = p.homeG * (3 + rnd()); HO.know(G, p, s.id).owner = 0; p.budget.col[s.id] = 0; const L = rs.slots301(G, p); if (!L.includes(s.id)) L.push(s.id); s.oInc = rs.planetIncome(G, p, s);
  }
  for (let t = 0; t < 12 && !G.over && p.alive; t++) {
    const mine = HO.colonies(G, 0); if (!mine.length) break; const r = rnd();
    p.oInc = trunc(rnd() * 25000); p.tm = rnd() < 0.8 ? p.oInc : trunc(p.oInc / 4); if (p.lim405 != null) p.lim405 = -5 * p.oInc; p.savings = r < 0.3 ? trunc(rnd() * 60000) : r < 0.6 ? trunc(rnd() * 3000) : trunc(-6 * p.oInc * rnd()) - (rnd() < 0.4 ? 200000 : 0); p.oInterest = rs.interestOn ? rs.interestOn(p, p.savings) : trunc(p.savings * 0.15);
    for (const s of mine) { s.oInc = -trunc(rnd() * 9000) + (rnd() < 0.3 ? 9000 : 0); rs.setBars(s, trunc(rnd() * 1000), 0); if (rnd() < 0.7) { const [a] = rs.bars(s); rs.setBars(s, a, 1000 - a); } p.budget.col[s.id] = trunc(rnd() * 150) / 1000; }
    p.budget.tech = trunc(rnd() * 200) / 1000;
    const was = copy(G), said = [];
    for (const s of mine) for (const k in STAR) said.push([k, s, STAR[k](s.name)]); for (const k in ALL) said.push([k, null, ALL[k]]);
    for (const x of said) x.push(HOWHY(G, p, { text: x[2], star: x[1] ? x[1].id : null }, F));
    const got = turn(G);
    for (const [k, s, text, y] of said) {
      if (!y) { if (k !== 'tech') bad.push('nothing said: ' + k); continue; }
      const came = got.includes(text); tally(`${k}: ${y.over ? 'won’t come' : 'will come'}`); if (came === !!y.over) bad.push(`${k}: said ${y.over ? 'not' : 'yes'}, and it ${came ? 'came' : 'didn’t'} (game ${g} turn ${t}${s ? ', ' + s.name : ''})`);
      if (s && k === 'starve' && y.over && y.say.some(l => /^Next turn nobody/.test(l[0]))) { tally('nobody will be left'); if (!got.includes(`You have abandoned ${s.name}.`)) bad.push(`said nobody left (game ${g} turn ${t})`); }
      if (y.over) continue;
      for (const [w, a, b] of y.can) {
        const H = copy(was), q = H.players[0], z = s && H.stars[s.id];
        if (/^Abandon it/.test(w)) rs.evacuate(H, q, z.id); else if (/^Move its slider/.test(w)) rs.setBars(z, 0, 1000); else if (/^Drag its bar down/.test(w)) rs.dragShare(H, q, z.id, 0); else continue;
        tally('advice: ' + w.slice(0, 30)); if (turn(H).includes(text)) bad.push(`${k}: “${w}” did not stop it (game ${g} turn ${t}, ${s.name})`);
      }
      if (k === 'terra') { const H = copy(was), q = H.players[0], z = H.stars[s.id]; z.t = q.homeT; tally('never profitable, at the perfect temperature'); const mx = HO.maxPop(H, q, z); for (let u = mx / 40; u <= mx * 1.001; u += mx / 40) { z.pop = u; if (rs.planetIncome(H, q, z) > 0) { bad.push(`${s.name} would make money there (game ${g})`); break; } } }
    }
  }
}
for (const k of Object.keys(T).sort()) console.log(String(T[k]).padStart(6), k); for (const b of bad.slice(0, 20)) console.log('WRONG', b); console.log(bad.length ? `${bad.length} wrong` : `ok (${RULES})`); process.exit(bad.length ? 1 : 0);
