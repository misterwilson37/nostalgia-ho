#!/usr/bin/env node
// iOS's and Android's Saved Games list and the game in play share the browser's store: each game is there once, and none is lost (js/skins/classic/ui.js storeGame; the private repo's CROSSOVER 35, 25 Dec 2026).
//   NODE_PATH=$(npm root -g) node tools/saved-once.js [ios android]      (Firefox: tools/other-browser.js)
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), PORT = +(process.env.PORT || 8765);
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900));
  const b = await chromium.launch(), names = process.argv.slice(2); let bad = 0;
  const ready = async (p) => { await p.waitForFunction(() => window.HOAPI && window.HO && !document.querySelector('#titlescreen').classList.contains('loading')); await p.waitForTimeout(300); };
  // in the page: a game of its own id and note; what the store holds (each game: how many times its note is there, and the note its row opens with)
  const LIB = () => { window.mk = (rules, id, note, pad) => { const G = HO.newGame({ seed: id, rules, size: 'small', computers: 2, humans: [{ name: 'Ann' }] }); G.gameId = id; G.note9 = note; if (pad) G.pad9 = 'p'.repeat(pad); return HO.save(G); };
    window.times = (note) => { let n = 0; for (let i = 0; i < localStorage.length; i++) n += localStorage.getItem(localStorage.key(i)).split(note).length - 1; return n; };
    window.wait = (ms) => new Promise(r => setTimeout(r, ms)); };
  for (const rules of names.length ? names : ['ios', 'android']) {
    const errs = [], c = await b.newContext({ viewport: { width: 1200, height: 800 } }), p = await c.newPage(), no = []; p.on('pageerror', e => errs.push(String(e)));
    const is = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) no.push(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`); };
    const list = () => p.evaluate((r) => HOAPI.savedGames(r).map(x => [x.id, HO.load(x.data).note9, x.year]), rules), times = (...n) => p.evaluate((n) => n.map(x => times(x)), n);
    try {
      await p.goto(`http://127.0.0.1:${PORT}/?skin=${rules}`); await ready(p); await p.evaluate(LIB);
      // a store as the page wrote it until today: the game in play twice, another in the list; Continue opens it, and the first save leaves it once
      await p.evaluate((r) => { const a = mk(r, 1, 'NOTEA'), z = mk(r, 2, 'NOTEB'); localStorage.setItem('ho5.save', a); localStorage.setItem('ho5.games.' + r, JSON.stringify([{ id: 1, galaxy: 'A', player: 'Ann', year: 2000, when: 1, data: a }, { id: 2, galaxy: 'B', player: 'Ann', year: 2000, when: 1, data: z }])); }, rules);
      is('the old store', await list(), [[1, 'NOTEA', 2000], [2, 'NOTEB', 2000]]);
      await p.evaluate(async () => { HOAPI.continueChecked(); await wait(700); HOAPI.save(); }); is('after a save', await list(), [[1, 'NOTEA', 2000], [2, 'NOTEB', 2000]]); is('each kept once', await times('NOTEA', 'NOTEB'), [1, 1]);
      // played on, then the other opened from the list, then back
      await p.evaluate(async (r) => { HOAPI.G.note9 = 'NOTEA2'; HOAPI.save(); HOAPI.openGameText(HOAPI.savedGames(r).find(x => x.id === 2).data); await wait(700); }, rules);
      is('the other open', await p.evaluate(() => HOAPI.G.note9), 'NOTEB'); is('both kept', (await list()).map(x => x[1]).sort(), ['NOTEA2', 'NOTEB']); is('once each', await times('NOTEA2', 'NOTEB'), [1, 1]);
      await p.reload(); await ready(p); await p.evaluate(LIB); await p.evaluate(async (r) => { HOAPI.openGameText(HOAPI.savedGames(r).find(x => x.id === 1).data); await wait(700); HOAPI.save(); }, rules); is('back again', await p.evaluate(() => HOAPI.G.note9), 'NOTEA2'); is('both still', (await list()).map(x => x[1]).sort(), ['NOTEA2', 'NOTEB']);
      // a game of a version with no list, an online game's copy apart: the app's own game goes to its row
      await p.evaluate(async () => { HOAPI.openGameText(mk('405', 3, 'NOTEC')); await wait(700); HOAPI.save(); }); is('4.0.5 in play', await p.evaluate(() => HOAPI.G.note9), 'NOTEC'); is('the list then', (await list()).map(x => x[1]).sort(), ['NOTEA2', 'NOTEB']); is('once each, with 4.0.5', await times('NOTEA2', 'NOTEB', 'NOTEC'), [1, 1, 1]);
      await p.evaluate(async (r) => { HOAPI.openGameText(HOAPI.savedGames(r).find(x => x.id === 1).data); await wait(700); HOAPI.save(); }, rules);
      // two tabs, each its own game, saving by turns: both kept
      const q = await c.newPage(); q.on('pageerror', e => errs.push(String(e))); await q.goto(`http://127.0.0.1:${PORT}/?skin=${rules}`); await ready(q); await q.evaluate(LIB); await q.evaluate(async (r) => { HOAPI.openGameText(HOAPI.savedGames(r).find(x => x.id === 2).data); await wait(700); }, rules);
      for (const [t, n] of [[p, 'NOTEA3'], [q, 'NOTEB3'], [p, 'NOTEA4'], [q, 'NOTEB4'], [p, 'NOTEA5']]) { await t.evaluate((n) => { HOAPI.G.note9 = n; HOAPI.save(); }, n); await p.waitForTimeout(120); } is('two tabs', (await list()).map(x => x[1]).sort(), ['NOTEA5', 'NOTEB4']); await q.close();
      // a copy (Save), and a game deleted from the list
      await p.evaluate((r) => { HOAPI.saveCopy(); HOAPI.G.note9 = 'NOTEA6'; HOAPI.save(); }, rules); is('a copy beside it', (await list()).map(x => x[1]).sort(), ['NOTEA5', 'NOTEA6', 'NOTEB4']);
      // full: another game that can't go in is refused, and everything is as it was; and what fitted when each game was twice still fits
      const full = await p.evaluate(async (r) => { for (const s of ['x'.repeat(100000), 'x'.repeat(300)]) try { for (let i = 0; ; i++) localStorage.setItem('fill' + s.length + '.' + i, s); } catch (e) { } const snap = () => JSON.stringify(Object.keys(localStorage).filter(k => /^ho5\.(save|games)/.test(k) && k !== 'ho5.save.when').sort().map(k => [k, localStorage.getItem(k).replace(/"when":\d+/g, '')])), was = snap(); const ok = HOAPI.openGameText(mk(r, 4, 'NOTED', 90000)); await wait(200);
        const same = snap() === was, swap = HOAPI.openGameText(HOAPI.savedGames(r).find(x => x.id === 2).data); await wait(700); return [ok, same, swap, HOAPI.G.note9]; }, rules);
      is('a full store', full, [false, true, true, 'NOTEB4']); is('after it', (await list()).map(x => x[1]).sort(), ['NOTEA5', 'NOTEA6', 'NOTEB4']); if (errs.length) no.push(errs.join(' ').slice(0, 300));
    } catch (e) { no.push(String(e).split('\n')[0].slice(0, 260)); }
    console.log(no.length ? `FAIL ${rules}\n     ${no.join('\n     ')}` : 'ok   ' + rules); bad += no.length; await c.close();
  }
  await b.close(); sv.kill(); process.exit(bad ? 1 : 0);
})();
