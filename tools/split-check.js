#!/usr/bin/env node
// Splitting and joining satellite fleets, as Organize Ships / Aufteilen der Schiffe do in the 2.0s (OrganizeFleets takes every fleet of the design at the
// star, satellites too: FUN_001229ea in the Amiga's 2.0, ORGFLEETSDLGPROC in Windows'): a fleet split off a satellite fleet is a satellite fleet, no ship
// is lost, and the game goes through a save and two turns with the fleets as they were left.   node tools/split-check.js
'use strict';
const HO = require('../js/engine.js'), fs = require('fs'), path = require('path'); Object.assign(HO.DATA, require('../js/data.js'));
for (const f of fs.readdirSync(path.join(__dirname, '../js'))) if (/^(rules|ai)-.*\.js$|^languages\.js$/.test(f)) require('../js/' + f);
let bad = 0; const no = (what) => { bad++; console.log('BAD  ' + what); };
for (const rules of ['12', 'mac20', 'dos', 'amiga', '301', '405', 'mac405'].filter(r => HO.RULESETS[r])) {
  let G = HO.newGame({ seed: 4, rules, size: 'small', computers: 1, iq: 'average', humans: [{ name: 'Ann' }] });
  const me = G.players.find(p => p.human).id, home = G.stars.find(s => s.owner === me).id, d = G.players[me].designs.find(x => x.type === 'satellite');
  if (!d) { console.log(`--   ${rules}: no satellite design to begin with`); continue; }
  const f = HO.newFleet(G, me, home, true); f.ships[d.id] = 5;
  const sats = (g) => g.fleets.filter(x => x.owner === me && x.star === home && x.ships[d.id]), sizes = (g) => sats(g).map(HO.fleetCount).sort().join(' ');
  const a = HO.splitFleet(G, f, { [d.id]: 2 }), b = HO.splitFleet(G, f, { [d.id]: 1 });
  if (!a || !b || sizes(G) !== '1 2 2') no(`${rules}: 5 split into ${sizes(G)}, not 1 2 2`);
  if (sats(G).some(x => !x.sat)) no(`${rules}: a fleet split off a satellite fleet isn't a satellite fleet`);
  HO.mergeFleets(G, f, b); if (sizes(G) !== '2 3' || sats(G).some(x => !x.sat)) no(`${rules}: joined again: ${sizes(G)}, not 2 3`);
  G = HO.load(HO.save(G)); for (let i = 0; i < 2; i++) HO.endTurn(G);
  const then = /^(301|405|mac405)$/.test(rules) ? '5' : '2 3'; // (3.0.1 and 4.0.5 join a star's satellites of one design as the ships move: MoveShips, docs/405-findings.md, "Moves")
  if (sizes(G) !== then || sats(G).some(x => !x.sat)) no(`${rules}: after a save and two turns: ${sizes(G)}, not ${then}`);
  if (sats(G).some(x => HO.orderMove(G, x, (home + 1) % G.stars.length))) no(`${rules}: a satellite fleet took a flight order`);
  console.log(`     ${rules}: done`);
}
console.log(bad ? `${bad} wrong` : 'split check: ok'); process.exit(bad ? 1 : 0);
