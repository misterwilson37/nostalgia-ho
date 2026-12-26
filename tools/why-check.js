#!/usr/bin/env node
// "Why?" on a report (js/why.js) against the rules themselves:  node tools/why-check.js [rules] [games]
// Random games with random spending: before each turn, what js/why.js says of each of your colonies for each warning (it will come back, or it won't) is set against the reports the turn then gives.
// Then each piece of advice about a bar is taken on a copy of the game, and the warning must be gone. Prints how often each was tried.
'use strict';
const path = require('path'), HO = require(path.join(__dirname, '../js/engine.js')); Object.assign(HO.DATA, require(path.join(__dirname, '../js/data.js'))); globalThis.HO = HO;
require(path.join(__dirname, '../js/why.js'));
const RULES = process.argv[2] || '12', N = +(process.argv[3] || 30), F = { money: String, num: String, grav: String, tr: (w) => w, line: true };
const KINDS = { noShips: (n) => `You are spending money on shipbuilding at ${n} but have no ships queued.`, noMoney: (n) => `You have ships queued at ${n} but have no money allocated for shipbuilding.`,
  starve: (n) => `Your colony at ${n} is not receiving sufficient funds to support itself.`, terra: (n) => `Warning: you are terraforming ${n}, a planet that will never become profitable.` };
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, copy = (G) => JSON.parse(JSON.stringify(G)), T = {}, bad = [];
const turn = (G) => { HO.endTurn(G); return G.players[0].inbox.map(m => m.text); };
for (let g = 0; g < N; g++) {
  const G = HO.newGame({ name: 'Ann', seed: 1000 + g, computers: 1, rules: RULES, size: 'small', density: 'dense', shape: 'circle', iq: 'average', start: 'normal', cstart: 'normal', overspendWarnings: true }), p = G.players[0], rs = HO.rules(G);
  // (a few planets to look after, the nearest ones: a turn's play is not what is tested)
  for (const s of G.stars.filter(s => s.owner < 0).slice(0, 5)) { s.owner = 0; s.pop = 5 + rnd() * 60; s.oInc = -trunc(rnd() * 9000); s.queue = []; s.cls20 = rnd() < 0.4 ? 2 : 1; s.g = p.homeG * (s.cls20 === 2 ? 3 : 1.2); rs.colonyBars3(G, p, s); }
  for (let t = 0; t < 25 && !G.over && p.alive; t++) {
    const mine = HO.colonies(G, 0); if (!mine.length) break;
    if (p.savings < 20000) p.savings = 20000 + trunc(rnd() * 80000);
    const w = mine.map(() => rnd() < 0.15 ? 0 : rnd()), all = w.reduce((a, b) => a + b, 0) + 1; mine.forEach((s, i) => { p.budget.col[s.id] = Math.round(1000 * w[i] / all) / 1000; }); p.budget.tech = 0.2 / all; p.budget.savings = Math.max(0, 1 - p.budget.tech - mine.reduce((a, s) => a + p.budget.col[s.id], 0));
    for (const s of mine) { if (rnd() < 0.3) s.queue = rnd() < 0.5 ? [] : [{ did: p.designs[0].id, n: 1 + trunc(rnd() * 3) }]; if (rnd() < 0.2) s.bars = [[-1, -1, 1000], [500, 0, 500], [-1, 1000, 0], [600, 400, 0]][trunc(rnd() * 4)].map((v, i) => i === 1 && s.metal <= 0 && v >= 0 ? 0 : v); }
    const said = []; for (const s of mine) for (const k in KINDS) { const y = HOWHY(G, p, { text: KINDS[k](s.name), star: s.id }, F); if (!y) { bad.push('nothing said: ' + k); continue; } said.push([s, k, y]); }
    const was = copy(G);
    for (const [s, k, y] of said) if (!y.over) for (const [words] of y.can) { // the advice, on a copy
      const H = copy(was), q = H.players[0], z = H.stars[s.id], lo = rs.minShare(H, q, z.id), to = (v) => { q.budget.col[z.id] = v / 1000; };
      if (/^Drag its bar down to the line/.test(words)) to(lo); else if (/^Drag its bar down to nothing/.test(words)) to(0); else if (/^Drag its bar up to the line/.test(words)) to(lo);
      else if (/^Drag its Ship bar down/.test(words)) rs.dragColonyBar(H, q, z, 2, 0); else if (/^Drag its Terra bar down/.test(words)) rs.dragColonyBar(H, q, z, 0, 0); else if (/^Choose /.test(words)) { for (let c = -1, r; (r = rs.fixSpending.next(H, q, c)).text != null; c = r.cur) if (r.cur >= 40) break; }
      else if (/^Drag its Ship bar all/.test(words)) rs.dragColonyBar(H, q, z, 2, 1000); else if (k === 'terra' && /^Queue/.test(words)) continue; else if (/^Queue some/.test(words)) z.queue = [{ did: q.designs[0].id, n: 1 }]; else if (/^Take the ships/.test(words)) z.queue = []; else if (/^Turn off/.test(words)) H.opts.overspendWarnings = false; else continue;
      const n = words.slice(0, 34); T['advice: ' + n] = (T['advice: ' + n] || 0) + 1; if (turn(H).includes(KINDS[k](z.name))) bad.push(`${k}: “${n}” did not stop it (game ${g} turn ${t}, ${z.name})`);
    }
    const short = HO.rules(G).underfunded(G, p); if (short.length) { // the End Turn question: who will be left, and what saves them
      const y = HOWHYASK(G, p, short, Object.assign({}, F, { yes: 'Y', no: 'N' })), H = copy(was), Z = copy(was), q = Z.players[0]; const log = turn(H); T['question asked'] = (T['question asked'] || 0) + 1;
      if (y.can.length > 1) { for (let c = -1, r, i = 0; i++ < 60 && (r = rs.fixSpending.next(Z, q, c)).text != null; c = r.cur); T['question: Fix Spending'] = (T['question: Fix Spending'] || 0) + 1; if (rs.underfunded(Z, q).length) bad.push(`the question's Fix Spending left some short (game ${g} turn ${t})`); }
      y.say.filter(l => l.length > 3).forEach((l, i) => { const s = short[i], h = H.stars[s.id], gone = log.includes(`You have abandoned ${s.name}.`), k = `question: ${l[4] ? 'people left' : 'abandoned'}`; T[k] = (T[k] || 0) + 1;
        if (!l[4] !== gone) bad.push(`${k}, but ${gone ? 'abandoned' : 'not'} (game ${g} turn ${t}, ${s.name})`); else if (l[4] && !log.some(x => /attack|battle/i.test(x) && x.includes(s.name)) /* (bombed the same turn: nobody can say) */ && h.owner === 0 && Math.abs(h.pop * 1000 - l[4]) > 0.006 * HO.maxPop(H, H.players[0], h) * 1000 + 0.05 * l[4] + 10) bad.push(`people: said ${l[4]}, were ${Math.round(h.pop * 1000)} (${s.name}, had ${Math.round(s.pop * 1000)}, most ${HO.maxPop(G, p, s)}, income ${s.oInc})`); }); }
    const names = said.map(x => x[0].name), got = turn(G);
    said.forEach(([s, k, y], i) => { const came = got.includes(KINDS[k](names[i])), key = `${k}: ${y.over ? 'won’t come' : 'will come'}`; T[key] = (T[key] || 0) + 1; if (came === !!y.over && !(!came && got.includes(`You have abandoned ${names[i]}.`))) bad.push(`${key}, but it ${came ? 'came' : 'didn’t'} (game ${g} turn ${t}, ${names[i]})`); });
  }
}
function trunc(x) { return Math.trunc(x); }
for (const k of Object.keys(T).sort()) console.log(String(T[k]).padStart(6), k);
console.log(bad.length ? `FAIL ${bad.length}\n  ` + [...new Set(bad)].slice(0, 14).join('\n  ') : 'all ok'); process.exit(bad.length ? 1 : 0);
