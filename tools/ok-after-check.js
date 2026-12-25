// The windows that take OK by themselves (rs.okAfter), in a browser, with its clock wound on:
//   node tools/ok-after-check.js [folder for screenshots]  (ONLY=<ruleset>: that one)
// With Auto Play off, a battle's result, and in 4.0.x the radical cards, You Won and You Lost, are still up 14 seconds before the ruleset's limit and gone 10 after it (300 seconds; 288 in DOS and Windows 2.0,
// 30 on the Amiga; 300 in the three with the unofficial patch, okFive). 5.0.5: 600 from the window's opening, Build Ships and Organize Fleets too; the iOS app's rules: none.
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), O = process.argv[2], PORT = 8783; let bad = 0;
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await chromium.launch();
  const one = async ([skin, rules, takes, patch]) => {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 960 } })).newPage(), said = []; p.on('pageerror', e => said.push(e.message));
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI);
    await p.evaluate(([rules, patch]) => { const G = HO.newGame({ rules, patch: !!patch, computers: 5, humans: [{ name: 'Ann' }], seed: 7, size: 'small' }), q = G.players.find(x => x.human); for (let i = 0; i < 60 && !G.battles.some(x => x.sides.includes(q.id)); i++) { q.auto = true; HO.endTurn(G); } q.auto = false; localStorage.setItem('ho5.save', HO.save(G)); localStorage.setItem('ho5.name', 'Ann'); }, [rules, patch]);
    await p.clock.install(); await p.reload(); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.evaluate(() => HOAPI.continueChecked()); await p.waitForTimeout(700);
    const up = () => p.evaluate(() => !!document.querySelector('.scrim, .ios-gscrim, .palmformhit[role="dialog"]')), shut = () => p.evaluate(() => { HOAPI.closeModal(); document.querySelectorAll('.scrim, .ios-gscrim').forEach(x => x.remove()); });
    const kinds = { battle: () => { const g = HOAPI.G; HOAPI.openBattle(g.battles.find(x => x.sides.includes(HOAPI.ME)).id); } };
    if (rules === '405' || rules === 'mac405') Object.assign(kinds, { radical: () => { const g = HOAPI.G, me = HOAPI.me(), R = HO.rules(g).radicalHand; me.radHand = null; HOAPI.openRadicalHand(); }, won: () => HOAPI.openYouWon(), lost: () => HOAPI.openYouLost() });
    if (rules === 'original') Object.assign(kinds, { radical: () => { const g = HOAPI.G, me = HOAPI.me(); me.radHand = null; HOAPI.openRadicalHand(); }, won: () => HOAPI.openYouWon(), lost: () => HOAPI.openYouLost(),
      build: () => HOAPI.openBuild(HOAPI.G.stars.find(x => x.owner === HOAPI.ME).id), organize: () => { const g = HOAPI.G; HOAPI.openOrganize((g.stars.find(x => x.owner === HOAPI.ME && g.fleets.some(f => f.owner === HOAPI.ME && f.star === x.id)) || g.stars.find(x => x.owner === HOAPI.ME)).id); } });
    for (const [k, f] of Object.entries(kinds)) {
      await shut(); await p.evaluate(f); await p.waitForTimeout(300); if (!await up()) { said.push(k + ': did not open'); continue; }
      if (k === 'battle') { await p.waitForFunction(() => HOAPI.UI.battleEnd && HOAPI.UI.battleEnd.win && HOAPI.UI.battleEnd.win.isConnected, null, { timeout: 40000 }); }
      if (O) await p.screenshot({ path: `${O}/ok-${skin}-${rules}-${k}.png` });
      await p.clock.fastForward(((takes || 300) - 14) * 1000); await p.waitForTimeout(900); const a = await up(); await p.clock.fastForward(24000); await p.waitForTimeout(900); const z = await up();
      if (!a) said.push(k + ': gone before its time'); if (z === !!takes) said.push(k + (takes ? ': still up after its time' : ': gone after five minutes'));
    }
    bad += said.length; console.log(said.length ? 'FAIL' : 'ok  ', skin, rules + (patch ? ' (patch)' : ''), Object.keys(kinds).join(' '), said.join(' / ')); await p.close();
  };
  const all = [['mac3', '301', 300], ['mac3c', '301', 300], ['mac4c', 'mac405', 300], ['w95', '405', 300], ['w95', 'mac405', 300], ['classic', '405', 300], ['classic', '301', 300], ['classic', 'original', 600], ['mac5', 'original', 600], ['ios', 'original', 600], ['w95', 'original', 600], ['palm', 'original', 600], ['ios', 'ios', false], ['mac12', '12', 300], ['mac2', 'mac20', 300], ['dos', 'dos', 288], ['amiga', 'amiga', 30], ['mac10', '10', 300], ['classic', 'dos', 288], ['dos', 'dos', 300, true], ['amiga', 'amiga', 300, true]];
  if (process.env.SKINS) all.splice(0, all.length, ...all.filter(x => process.env.SKINS.split(',').includes(x[0]))); if (process.env.ONLY) all.splice(0, all.length, ...all.filter(x => x[1] === process.env.ONLY));
  await Promise.all([0, 1, 2].map(async (k) => { for (let i = k; i < all.length; i += 3) await one(all[i]).catch(e => { bad++; console.log('FAIL', all[i].join(' '), e.message.split('\n')[0]); }); }));
  await b.close(); sv.kill(); process.exit(bad ? 1 : 0);
})();
