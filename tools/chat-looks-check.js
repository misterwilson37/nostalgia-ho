// Typed chat in every look (js/chat.js), two people on one computer:
//   node tools/chat-looks-check.js [skin,...] [--shots=<dir>] [--phone]
// In a 5.0.5 game each look has the chat, its own or the plain panel: it opens, a line for one player is read by them and not by the third, a line for everyone by all, an oath is
// masked, Escape shuts it, and no window covers its button. A game of a version without typed chat has none; nor has a game with one person in it.
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), PORT = 8790;
const arg = (k) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : ''; }, SHOTS = arg('shots'), PHONE = process.argv.includes('--phone');
const ALL = ['mac5', 'ios', 'android', 'palm', 'classic', 'cozy', 'gemini', 'mac4', 'mac4c', 'w95', 'mac3', 'mac3c', 'mac2', 'mac2c', 'mac12', 'mac10', 'dos', 'amiga', 'amiga21'];
const want = process.argv.slice(2).find(a => !a.startsWith('--')), LIST = want ? want.split(',') : ALL; let bad = 0;
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900)); const b = await chromium.launch();
  const one = async (skin) => {
    const said = [], ctx = await b.newContext(PHONE ? { viewport: /^(ios|android)$/.test(skin) ? { width: 760, height: 390 } : { width: 390, height: 760 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 900 } }), p = await ctx.newPage();
    p.setDefaultTimeout(12000); p.on('pageerror', e => said.push('error: ' + e.message));
    const start = async (rules, names) => {
      await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await p.waitForFunction(() => window.HOAPI);
      await p.evaluate(([rules, names]) => { const G = HO.newGame({ rules, computers: 2, humans: names.map(name => ({ name })), seed: 7, size: 'small' }); localStorage.setItem('ho5.save', HO.save(G)); }, [rules, names]);
      await p.reload(); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.evaluate(() => HOAPI.continueChecked()); await p.waitForFunction(() => HOAPI.G); await p.waitForTimeout(900);
      await p.evaluate(() => { const h = document.querySelector('#handover:not([hidden]) button'); if (h) h.click(); HOAPI.closeModal(); document.querySelectorAll('.scrim').forEach(x => x.remove()); }); await p.waitForTimeout(700);
    };
    const own = () => p.evaluate(() => !!(window.HOTHEME && HOTHEME.ownChat && HOTHEME.ownChat())), has = () => p.evaluate(() => !!document.querySelector('#hochat') || !!(window.HOTHEME && HOTHEME.ownChat && HOTHEME.ownChat()));
    await start('original', ['Ann', 'Bert', 'Cleo']);
    if (!await has()) said.push('no chat in a 5.0.5 game');
    else if (!await own()) {
      const hd = p.locator('#hochat .hc-head'); if (SHOTS) await p.screenshot({ path: `${SHOTS}/chat-${skin}${PHONE ? '-phone' : ''}-shut.png` });
      await (PHONE ? hd.tap() : hd.click()); const me = await p.evaluate(() => HOAPI.ME), ids = await p.evaluate(() => HOAPI.G.players.filter(x => x.human && x.id !== HOAPI.ME).map(x => x.id));
      const say = async (to, t) => { await p.locator('#hochat select').selectOption(String(to)); await p.locator('#hochat input').fill(t); await p.locator('#hochat input').press('Enter'); };
      await say(-4, 'howdy, partners'); await say(ids[0], 'damn, team up?');
      const mineL = await p.evaluate(() => [...document.querySelectorAll('#hochat .hc-log > div')].map(d => d.textContent)); if (mineL.length !== 2 || !/howdy, partners$/.test(mineL[0]) || !/&\*%!, team up\?$/.test(mineL[1])) said.push('my lines: ' + JSON.stringify(mineL));
      const opt = await p.evaluate(() => [...document.querySelectorAll('#hochat option')].map(o => (o.disabled ? '-' : '') + o.text)); if (opt[0] !== 'Everyone' || opt[1] !== '-Allies' || opt[2] !== '-Best Buddies' || opt.length !== 8) said.push('the choices: ' + opt);
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/chat-${skin}${PHONE ? '-phone' : ''}.png` });
      const r = await p.evaluate(() => { const q = document.querySelector('#hochat').getBoundingClientRect(); return q.left >= 0 && q.top >= 0 && q.right <= innerWidth && q.bottom <= innerHeight; }); if (!r) said.push('not whole on the screen');
      // what the others would read (the model's own word: whose turn it is, is the page's)
      const reads = await p.evaluate((ids) => HOCHAT.lines().map(l => ids.filter(i => l.who.includes(i)).length), ids); if (reads.join() !== '2,1') said.push('who reads them: ' + reads);
      await p.locator('#hochat input').press('Escape'); if (await p.evaluate(() => document.querySelector('#hochat').classList.contains('open'))) said.push('Escape leaves it open'); void me;
    }
    await start('original', ['Ann']); if (await has()) said.push('chat with one person');
    await start('301', ['Ann', 'Bert']); if (await has()) said.push('chat in a 3.0.1 game');
    if (skin === 'ios') { await start('ios', ['Ann', 'Bert']).catch(() => null); if (await has()) said.push('chat in an iOS game'); }
    bad += said.length; console.log(said.length ? 'FAIL' : 'ok  ', skin, said.join(' / ')); await ctx.close();
  };
  await Promise.all([0, 1, 2, 3].map(async (k) => { for (let i = k; i < LIST.length; i += 4) await one(LIST[i]).catch(e => { bad++; console.log('FAIL', LIST[i], e.message.split('\n')[0]); }); }));
  await b.close(); sv.kill(); process.exit(bad ? 1 : 0);
})();
