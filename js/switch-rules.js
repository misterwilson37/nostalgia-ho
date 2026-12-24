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
    { id: '2.0', rules: ['10', '12', 'mac20', 'dos', 'amiga'], stop: null, adopt: adopt20 }, // ('dos' is Windows 2.0's rules too; 3.0.1 has Radical, alliances, gifts and novas, so it stays by itself)
    { id: '4.0.5', rules: ['mac405', '405'], stop: null, adopt: adopt405 },
    { id: '5', rules: ['original', 'palm', 'ios', 'android'], stop: stop5, adopt: adopt5 }, // (4.0.5 has the same ships, but no stances for fleets, so it is kept apart)
  ];

  // 1.0, 1.2, 2.0.1, DOS and Windows 2.0, Amiga 2.0: one record of the game in all of them (js/rules-dos.js, which the others are built on)
  function adopt20(G, from, to) {
    // the places the next reports go to, which 2.0 names a meteor's victor from (rules-dos log20): 1.0 and 1.2 don't, so nothing is in them
    const logs = (id) => id !== '10' && id !== '12';
    for (const p of G.players) {
      if (!logs(to)) delete p.log20;
      else if (!logs(from) && p.human) p.log20 = { n: Math.min(48, (p.reportLog || []).length + (p.inbox || []).length), w: Array(10).fill(0), t: G.turn, i: (p.inbox || []).length, defer: [], pend: [] };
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
  // 90 stars (rs.maxStars). Only the Palm hasn't the 5,000 fixed dice: the place in them is put by for the way back, and a game from the Palm begins them as a new game does
  function stop5(G, to) {
    const n = E.RULESETS[to].maxStars;
    return n && G.stars.length > n ? ['It takes %d stars at most.', n] : null;
  }
  function adopt5(G, from, to) {
    if (to === 'palm') { if (G.die5 != null) { G.die5Was = G.die5; delete G.die5; } }
    else if (G.die5 == null) { G.die5 = G.die5Was != null ? G.die5Was : (G.rs >>> 0) % 5000; delete G.die5Was; }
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
    return g ? g.rules.filter(id => id !== G.rules && E.RULESETS[id]).map(id => ({ id, why: limits(G, id) || (g.stop && g.stop(G, id)) || null })) : [];
  }
  function switchRules(G, to) {
    const x = switchable(G).find(v => v.id === to); if (!x || x.why) throw new Error('this game can’t be played by the rules ' + to);
    const from = G.rules, was = E.ownRules(G), rs = E.RULESETS[to], lang = (G.opts.lang || E.ownLanguage(was));
    E.hoNamesOff(G); // (Full Hoedown's extra names are the version's own)
    G.rules = to; G.opts.rules = to;
    if (lang === E.ownLanguage(rs) || !E.languages(rs).includes(lang)) delete G.opts.lang; else G.opts.lang = lang; // (the words stay in the language they were in: 1.2F's own is French, the others' English)
    E.hoNamesOn(G);
    // Compare Players' figures, worked out at each turn's end by the versions that have the window
    if (!rs.compare) delete G.cmp;
    else if (rs.compare.stored && !G.cmp && G.year > 2000) { G.cmp = {}; for (const p of G.players) G.cmp[p.id] = p.alive && !p.dying ? rs.compare.values(G, p) : Array(9).fill(-1); }
    const g = groupOf(to); if (g.adopt) g.adopt(G, from, to);
    (G.rulesWere = G.rulesWere || []).push([G.year, from]); // (what it was played by, and until when)
    return G;
  }
  const API = { GROUPS, groupOf, switchable, switchRules };
  E.switching = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
