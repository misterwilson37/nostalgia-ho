// Typed chat in every look (js/chat.js), two people on one computer:
//   node tools/chat-looks-check.js [skin,...] [--shots=<dir>] [--phone]
// In a 5.0.5 game each look has the chat, its own or the plain panel: it opens, a line for one player is read by them and not by the third, a line for everyone by all, an oath is
// masked, Escape shuts it, and no window covers its button. The Chat Window of mac4, mac4c, mac3, mac3c and w95 (docs/405-chat.md): it takes the keys (w95: once clicked), the choices of a
// 5.0.5 game work, its close box shuts it and a line opens it again; it is sized by its corner, and keeps its size and 4.0.5's last twenty lines over a reload. A 4.0.5 game (Windows', the Mac's) has chat in every look: no choices, 239 or 240 characters sent (Windows' with its length before it, "ï"), empty lines too. A game of a version without typed chat has none; nor has a game with one person in it.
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
      await p.evaluate(([rules, names]) => { const G = HO.newGame({ rules, computers: 2, humans: names.map(name => ({ name })), seed: 7, size: 'small' }); localStorage.setItem('ho5.save', HO.save(G)); localStorage.setItem('ho5.prefs', JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('ho5.prefs') || '{}'), { chatShiftNote: false }))); }, [rules, names]); // (the note about the Shift shortcuts: tools/shift-keys.js --chat)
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
    const WIN = skin === 'w95' ? '#w95chat' : '#chat301', win = async (rules) => {
      const f = p.locator(WIN + ' .cin'); if (!await f.count()) { if (/^(mac[34]c?|w95)$/.test(skin) && !PHONE) said.push(rules + ': no Chat Window'); return; }
      const shown = () => p.evaluate((q) => { const w = document.querySelector(q); return !!w && !w.hidden && w.getClientRects().length > 0; }, WIN), L = () => p.evaluate((q) => [...document.querySelectorAll(q + ' .clog > div')].map(d => d.textContent), WIN);
      const r = await p.evaluate((q) => { const b = document.querySelector(q).getBoundingClientRect(); return b.left >= 0 && b.top >= 0 && b.right <= innerWidth + 2 && b.bottom <= innerHeight + 2; }, WIN); if (!r) said.push(rules + ': the window is not whole on the page');
      if (skin === 'w95') await f.click(); await p.keyboard.type('Howdy'); if (await f.inputValue() !== 'Howdy') said.push(rules + ': the typed letters went elsewhere: ' + await f.inputValue());
      await p.keyboard.press('Enter'); const four = rules !== 'original', me = four ? 'You: ' : 'You (to everyone): ', l1 = await L(); if (l1.join('|') !== me + 'Howdy') said.push(rules + ': the line: ' + l1);
      if (four) { await f.fill(''); for (let i = 0; i < 9 && (await L()).length < 2; i++) { await f.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(60); } if (!/^You:\s+$/.test((await L())[1])) said.push(rules + ': no empty line sent'); }
      await f.fill('x'.repeat(300)); await f.focus(); await p.keyboard.press('Enter'); const n = (await p.evaluate(() => HOCHAT.lines().pop().text)).length, max = { original: 191, 405: 239, mac405: 240 }[rules]; if (n > max || four && n !== max) said.push(`${rules}: ${n} characters sent, not ${max}`);
      const ch = p.locator(WIN + ' .cto'); if (await ch.isVisible() === four) said.push(rules + ': "Send To:" ' + (four ? 'shows' : 'is missing'));
      if (!four) { const id = await p.evaluate(() => HOAPI.G.players.find(x => x.human && x.id !== HOAPI.ME).id); await ch.selectOption(String(id)); await f.fill('only you'); await f.focus(); await p.keyboard.press('Enter'); const w = await p.evaluate(() => HOCHAT.lines().pop().who.length); if (w !== 2) said.push('a private line read by ' + w); }
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/chat-${skin}-${rules}.png` });
      if (skin === 'w95') await p.click(WIN + ' .x'); else { const c = await p.locator(WIN + ' canvas.wd75').boundingBox(); await p.mouse.click(c.x + c.width * 10 / 250, c.y + c.height / 2); }
      if (await shown()) said.push(rules + ': its close box leaves it open'); await p.evaluate(() => HOCHAT.send('back')); await p.waitForTimeout(80); if (!await shown()) said.push(rules + ': a line does not open it again');
      // its size: larger by its corner, kept by the page, and 4.0.5's lines (the last twenty) with the game
      const w95 = skin === 'w95', size = () => p.evaluate((q) => { const w = document.querySelector(q), r = w.getBoundingClientRect(); return { x: r.right, y: r.bottom, w: w.offsetWidth, h: w.offsetHeight, l: w.querySelector('.clog').offsetHeight, k: r.width / w.offsetWidth, tx: r.left + r.width / 2, ty: r.top + 6 }; }, WIN);
      const drag = async (x, y, dx, dy) => { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx, y + dy, { steps: 3 }); await p.mouse.up(); await p.waitForTimeout(100); }, d = w95 ? 2 : 7; let s = await size(); const s0 = s;
      await drag(s.tx, s.ty, -140, -260); s = await size(); await drag(s.x - d, s.y - d, 50 * s.k, 64 * s.k); s = await size(); if (s.w !== s0.w + 50 || (w95 ? s.h !== s0.h + 64 : (s.h - 44) % 12 || s.h <= s0.h) || s.l <= s0.l) said.push(rules + ': dragged by its corner: ' + JSON.stringify([s0, s]));
      await drag(s.x - d, s.y - d, -800, -800); const m = await size(); if (m.w + 'x' + m.h !== (w95 ? '112x27' : '252x92')) said.push(rules + ': the smallest: ' + m.w + 'x' + m.h);
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/chat-${skin}-${rules}-least.png` });
      for (let i = 0; i < 22; i++) await p.evaluate((i) => HOCHAT.send('more ' + i), i); await p.evaluate(() => HOAPI.save()); await p.reload(); await p.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await p.evaluate(() => HOAPI.continueChecked()); await p.waitForFunction(() => HOAPI.G); await p.waitForTimeout(900);
      const kept = await p.evaluate(() => HOCHAT.lines().length + ' ' + (HOCHAT.lines().length ? HOCHAT.lines()[0].text : '')); if (kept !== (four ? '20 more 2' : '0 ')) said.push(rules + ': after a reload: ' + kept);
      await p.evaluate(() => { const h = document.querySelector('#handover:not([hidden]) button'); if (h) h.click(); HOAPI.closeModal(); document.querySelectorAll('.scrim').forEach(x => x.remove()); }); await p.waitForTimeout(300); const a = await size(); if (a.w !== m.w || a.h !== m.h) said.push(rules + ': its size is not kept');
      await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (/^ho5\.(chatwin|winpos|win\.w95)/.test(k)) localStorage.removeItem(k); });
    };
    await win('original');
    for (const rules of ['405', 'mac405']) {
      await start(rules, ['Ann', 'Bert', 'Cleo']); if (!await has()) { said.push('no chat in a ' + rules + ' game'); continue; }
      if (await own()) { await win(rules); continue; }
      await p.evaluate(() => { HOCHAT.setTo(1); HOCHAT.send('y'.repeat(300)); }); const l = await p.evaluate(() => { const x = HOCHAT.lines().pop(); return [HOCHAT.choices().length, x.who.length, x.text.length, HOCHAT.shown(x).slice(0, 6)].join(); }); if (l !== `0,3,${rules === '405' ? 239 : 240},You: ${rules === '405' ? 'ï' : 'y'}`) said.push(rules + ': ' + l);
    }
    await start('original', ['Ann']); if (await has()) said.push('chat with one person');
    await start('301', ['Ann', 'Bert']); if (await has()) said.push('chat in a 3.0.1 game');
    if (skin === 'ios') { await start('ios', ['Ann', 'Bert']).catch(() => null); if (await has()) said.push('chat in an iOS game'); }
    bad += said.length; console.log(said.length ? 'FAIL' : 'ok  ', skin, said.join(' / ')); await ctx.close();
  };
  await Promise.all([0, 1, 2, 3].map(async (k) => { for (let i = k; i < LIST.length; i += 4) await one(LIST[i]).catch(e => { bad++; console.log('FAIL', LIST[i], e.message.split('\n')[0]); }); }));
  await b.close(); sv.kill(); process.exit(bad ? 1 : 0);
})();
