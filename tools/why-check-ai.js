#!/usr/bin/env node
// "Why?" on the reports of Claude's and Gemini's rules (js/why.js whyAI) against the rules themselves:  node tools/why-check-ai.js [claude|gemini ...] [--games=60]
// Random games of a player with random colonies, savings and debts. After each turn, what js/why.js says of each warning in it (it will come back, or it won't) is set against the next turn's reports;
// the advice is taken on a copy, "In about %s turns" is played out, and a planet said never to pay is tried full of people at the perfect temperature. Prints how often each was tried.
'use strict';
const path = require('path'), fs = require('fs'), J = path.join(__dirname, '../js/'), HO = require(J + 'engine.js'); Object.assign(HO.DATA, require(J + 'data.js')); globalThis.HO = HO;
for (const f of fs.readdirSync(J)) if (/^(rules|ai)-.*\.js$/.test(f)) require(J + f);
require(J + 'why.js');
const args = process.argv.slice(2), N = +((args.find(a => /^--games=/.test(a)) || '').split('=')[1] || 60), LIST = args.filter(a => !/^--/.test(a)), F = { money: String, num: String, grav: String, tr: (w) => w }, copy = (G) => JSON.parse(JSON.stringify(G));
const KIND = { short: /^After supporting your colonies you were .* short/, unpaid: /^Your income doesn’t cover/, deep: /^You’re past your credit limit/, walk: /^Your unpaid crews/, debt: /^Your debt has passed/, bank: /^BANKRUPTCY!/, terra: /^You’re terraforming .* never turn a profit/, spent: /has no metal left, and it’ll never/ };
let failed = 0;
for (const RULES of LIST.length ? LIST : ['claude', 'gemini']) {
  let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, T = {}, bad = [], tally = (k) => { T[k] = (T[k] || 0) + 1; };
  const turn = (G) => { HO.endTurn(G); return G.players[0].inbox.map(m => String(m.text)); };
  for (let g = 0; g < N; g++) {
    const G = HO.newGame({ rules: RULES, computers: 1, humans: [{ name: 'Ann' }], seed: 500 + g, size: 'small', patch: RULES === 'gemini' && g % 2 === 1 }), p = G.players[0], rs = HO.rules(G); G.opts.luck = false;
    for (const s of G.stars.filter(s => s.owner < 0).slice(0, 6)) { s.owner = 0; s.pop = rnd() * 30; if (rnd() < 0.5) s.g = p.homeG * (2.6 + rnd()); s.t = p.homeT + 60 * rnd() - 30; s.terra = rnd(); s.metal = rnd() < 0.3 ? 5 : s.metal; HO.know(G, p, s.id).owner = 0; p.budget.col[s.id] = 0.1; }
    for (let t = 0; t < 14 && !G.over && p.alive; t++) {
      if (t % 3 === 0) { const inc = Math.max(20000, rs.projected(G, p).gross || rs.projected(G, p).income), r = rnd(); p.savings = r < 0.4 ? rnd() * 60000 : -inc * (rnd() * 8); if (rnd() < 0.05) p.savings = -6.5e6; if (rnd() < 0.5) for (const s of HO.colonies(G, 0)) if (rnd() < 0.6) s.pop *= rnd(); }
      const got = turn(G), box = p.inbox.map(m => ({ text: m.text, star: m.star })), was = copy(G), after = turn(copy(G));
      for (const m of box) for (const k in KIND) if (KIND[k].test(m.text)) {
        const y = HOWHY(G, p, m, F); if (!y) { bad.push(`nothing said: ${k}`); continue; }
        if (k === 'terra' || k === 'spent') { tally(k); const H = copy(was), z = H.stars[m.star]; z.t = H.players[0].homeT; z.pop = rs.maxPop(H, H.players[0], z); if (rs.planetIncome(H, H.players[0], z) > 0) bad.push(`${k}: it would pay`); continue; }
        if (k === 'debt') { tally(k); continue; }
        const kinds = k === 'bank' ? ['bank'] : ['short', 'unpaid', 'deep'], came = kinds.find(c => after.some(x => KIND[c].test(x))) || null;
        const said = y.over ? null : k === 'bank' ? 'bank' : y.say.some(l => /^You owe more than/.test(l[0])) ? 'deep' : y.say.some(l => /and you have no savings/.test(l[0])) ? 'unpaid' : 'short';
        tally(`${k}${G.opts.patch ? ', patched' : ''}: next turn ${said || 'nothing'}`); if (said !== came) bad.push(`${k}: said ${said}, and it was ${came} (game ${g} turn ${t})`);
        for (const [w, a] of y.can) {
          const H = copy(was), q = H.players[0];
          if (/^Ask another/.test(w)) { const Z = copy(was), z = Z.players[0]; for (const c in q.budget.col) q.budget.col[c] = 0; q.budget.tech = 0; q.budget.savings = 1; z.savings = 0; for (const c of HO.colonies(Z, 0)) if (rs.planetIncome(Z, z, c) < 0) HO.evacuate(Z, 0, c.id); tally('advice: money from another player'); if (!turn(H).some(x => KIND[k].test(x))) bad.push(`all to Savings would have stopped it (game ${g} turn ${t})`); if (turn(Z).some(x => KIND[k].test(x))) bad.push(`the debt paid and the losing colonies gone did not stop it (game ${g} turn ${t})`); }
          if (/^Evacuate colonies/.test(w)) { const n0 = rs.projected(H, q).net; for (const s of HO.colonies(H, 0)) if (rs.planetIncome(H, q, s) < 0) HO.evacuate(H, 0, s.id); tally('advice: evacuate'); if (!(rs.projected(H, q).net > n0)) bad.push(`evacuating gave nothing (game ${g} turn ${t})`); }
          if (/^Or wait/.test(w)) { let n = 0, war = false; for (; n < 60; n++) { const L = turn(H); war = war || L.some(x => /destroyed your colony/.test(x)); if (!L.some(x => kinds.some(c => KIND[c].test(x)))) break; } if (war) continue; /* (an enemy took a colony: another sum) */ tally('advice: wait'); const n1 = +a || 1; if (Math.abs(n - n1) > 2 + n1 * 0.2) bad.push(`said ${n1} turns, it took ${n} (game ${g} turn ${t})`); }
        }
      }
    }
  }
  console.log(`== ${RULES}`); for (const k of Object.keys(T).sort()) console.log(String(T[k]).padStart(6), k); for (const b of [...new Set(bad)].slice(0, 12)) console.log('WRONG', b); console.log(bad.length ? `${bad.length} wrong` : `ok (${RULES})`); if (bad.length) failed = 1;
}
process.exit(failed);
