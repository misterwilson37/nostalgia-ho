// The windows that take OK by themselves after five minutes (rs.okAfter: 3.0.1, 4.0.x), in a browser, with its clock wound on:
//   node tools/ok-after-check.js [folder for screenshots]
// With Auto Play off, a battle's result, and in 4.0.x the radical cards, You Won and You Lost, are still up after 4 min 50 s and gone after 5 min 10 s; the 5.0.5's and 1.2's battle stays
// (their code has no such limit).
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), O = process.argv[2], PORT = 8783; let bad = 0;
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await chromium.launch();
  const one = async ([skin, rules, takes]) => {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 960 } })).newPage(), said = []; p.on('pageerror', e => said.push(e.message));
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI);
    await p.evaluate((rules) => { const G = HO.newGame({ rules, computers: 5, humans: [{ name: 'Ann' }], seed: 7, size: 'small' }), q = G.players.find(x => x.human); for (let i = 0; i < 60 && !G.battles.some(x => x.sides.includes(q.id)); i++) { q.auto = true; HO.endTurn(G); } q.auto = false; localStorage.setItem('ho5.save', HO.save(G)); localStorage.setItem('ho5.name', 'Ann'); }, rules);
    await p.clock.install(); await p.reload(); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.evaluate(() => HOAPI.continueChecked()); await p.waitForTimeout(700);
    const up = () => p.evaluate(() => !!document.querySelector('.scrim')), shut = () => p.evaluate(() => { HOAPI.closeModal(); document.querySelectorAll('.scrim').forEach(x => x.remove()); });
    const kinds = { battle: () => { const g = HOAPI.G; HOAPI.openBattle(g.battles.find(x => x.sides.includes(HOAPI.ME)).id); } };
    if (rules === '405' || rules === 'mac405') Object.assign(kinds, { radical: () => { const g = HOAPI.G, me = HOAPI.me(), R = HO.rules(g).radicalHand; me.radHand = null; HOAPI.openRadicalHand(); }, won: () => HOAPI.openYouWon(), lost: () => HOAPI.openYouLost() });
    for (const [k, f] of Object.entries(kinds)) {
      await shut(); await p.evaluate(f); await p.waitForTimeout(300); if (!await up()) { said.push(k + ': did not open'); continue; }
      if (k === 'battle') { await p.waitForFunction(() => HOAPI.UI.battleEnd && HOAPI.UI.battleEnd.win === HOAPI.UI.modal, null, { timeout: 90000 }); }
      if (O) await p.screenshot({ path: `${O}/ok-${skin}-${rules}-${k}.png` });
      await p.clock.fastForward(286000); await p.waitForTimeout(900); const a = await up(); await p.clock.fastForward(24000); await p.waitForTimeout(900); const z = await up();
      if (!a) said.push(k + ': gone before five minutes'); if (z === takes) said.push(k + (takes ? ': still up after five minutes' : ': gone after five minutes'));
    }
    bad += said.length; console.log(said.length ? 'FAIL' : 'ok  ', skin, rules, Object.keys(kinds).join(' '), said.join(' / ')); await p.close();
  };
  const all = [['mac3', '301', true], ['mac3c', '301', true], ['mac4c', 'mac405', true], ['w95', '405', true], ['w95', 'mac405', true], ['classic', '405', true], ['classic', '301', true], ['classic', 'original', false], ['mac12', '12', false]];
  await Promise.all([0, 1, 2].map(async (k) => { for (let i = k; i < all.length; i += 3) await one(all[i]).catch(e => { bad++; console.log('FAIL', all[i].join(' '), e.message.split('\n')[0]); }); }));
  await b.close(); sv.kill(); process.exit(bad ? 1 : 0);
})();
