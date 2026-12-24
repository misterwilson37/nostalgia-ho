// "Please Identify Yourself" as the originals ask it (askWho, js/skins/classic/ui.js; rs.login, js/rules-301.js and js/rules-405.js), in a browser:
//   node tools/login-check.js [folder for screenshots]
// For each skin below: a game of two people is opened, with a wrong password, a name nobody has, no name, a computer's name, and the right ones (the
// second person joins with a first password); a person who has ended the turn looks and changes something, which must not be kept; both end the turn and
// the box comes back; Cancel gives up. With modern conveniences on nobody is asked, and the page is darkened behind a window; without them it isn't.
// Then New Game: the name and password go into the game, and Preferences changes the password.
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), O = process.argv[2], PORT = 8773; let bad = 0;
const SKINS = [['mac3', '301'], ['mac3c', '301'], ['mac4', 'mac405'], ['mac4c', 'mac405'], ['w95', '405'], ['classic', '301']].filter(x => !process.env.ONLY || process.env.ONLY === x[0]);
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900));
  const b = await chromium.launch();
  const box = () => { const f = LBOX(); return f ? f.querySelector('input').value : null; };
  const said = () => { const f = LSAY().pop(); return f ? f.innerText.replace(/\s+/g, ' ') : ''; };
  const run = async (skin, rules) => {
    const log = [], ok = (name, v, more) => { if (!v) { bad++; log.push('  FAIL ' + name + (more == null ? '' : ': ' + JSON.stringify(more))); } }, fold = rules !== '405', L = rules === '301';
    const ctx = await b.newContext({ viewport: { width: 1280, height: 960 } }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.HOASK = true; // (the box with a name and a password; the alerts over it)
      window.LBOX = () => [...document.querySelectorAll('.yp301,.w95layer,.loginbox')].filter(f => f.querySelectorAll('input:not([type=radio])').length === 2).pop(); window.LSAY = () => [...document.querySelectorAll('.scrim')].filter(s => s.querySelectorAll('input').length !== 2); });
    const w = (ms) => p.waitForTimeout(ms), shot = (n) => O && p.screenshot({ path: `${O}/${n}-${skin}.png` }), ready = () => p.waitForFunction(() => window.HOAPI && document.querySelector('#titlescreen') && !document.querySelector('#titlescreen').classList.contains('loading'), null, { timeout: 30000 });
    const type = async (n, q) => { await p.evaluate(({ n, q }) => { const f = LBOX(), [a, c] = f.querySelectorAll('input'); a.value = n; c.value = q; c.focus(); }, { n, q }); await p.keyboard.press('Enter'); await w(500); };
    const open = async (modern) => { await p.evaluate(({ rules, modern }) => { const G = HO.newGame({ rules, computers: 3, humans: [{ name: 'Ann' }, { name: 'Bénard' }], seed: 7, size: 'small' }); G.opts.modern = modern; if (!modern) G.players[0].pw = 'x1';
      localStorage.setItem('ho5.save', HO.save(G)); localStorage.setItem('ho5.login', 'Ann'); localStorage.setItem('ho5.name', 'Ann'); }, { rules, modern }); await p.reload(); await ready(); await p.evaluate(() => HOAPI.continueChecked()); await w(1200); };
    const dim = () => p.evaluate(() => { HOAPI.closeModal(); HOAPI.openAbout(); return new Promise(r => setTimeout(() => { const c = getComputedStyle(document.querySelector('.scrim')).backgroundColor; HOAPI.closeModal(); r(c); }, 60)); });
    await p.goto(`http://127.0.0.1:${PORT}/?skin=${skin}`); await ready();
    await open(false); ok('asked on opening', await p.evaluate(box) === 'Ann'); await shot('open');
    for (const [k, n, q, re] of [['wrong', 'Ann', 'zz', /not the correct password for .?Ann/], ['none', '', '', /Please enter your name and an optional password/], ['computer', null, '', /not the correct password/], ['unknown', 'Zork', '', L ? /Nobody in this game has that name/ : /take over for a computer player/]]) {
      await type(n == null ? await p.evaluate(() => HOAPI.G.players.find(q => !q.human).name) : n, q); const t = await p.evaluate(said); ok(k, re.test(t), t); await shot(k);
      if (k === 'unknown' && !L) { await p.evaluate(() => { const s = LSAY().pop(); [...s.querySelectorAll('button')].find(x => x.innerText.trim() === 'OK').click(); }); await w(300); const u = await p.evaluate(said); ok('take over', /another human player must be connected/.test(u), u); }
      await p.keyboard.press('Enter'); await w(250); }
    await type('BENARD', 'joshua'); if (L) { const t = await p.evaluate(said); ok('Joshua', /Professor Falkein/.test(t), t); await shot('joshua'); } else if (!fold) ok('capitals count on Windows', /take over/.test(await p.evaluate(said)));
    if (L || !fold) { await p.keyboard.press('Enter'); await w(300); } if (!fold) { await p.evaluate(() => { LSAY().forEach(s => s.remove()); }); await type('Bénard', 'joshua'); }
    await w(600); const st = () => p.evaluate(() => [HOAPI.me().name, HOAPI.G.players[1].pw, HOAPI.G.done || [], HOAPI.G.year]); let s = await st(); ok('the second joins', s[0] === 'Bénard' && s[1] === 'joshua', s); ok('not darkened', await dim() === 'rgba(0, 0, 0, 0)');
    await p.evaluate(() => HOAPI.doEndTurn(true)); await w(600); ok('asked at the turn’s end', await p.evaluate(box) != null); await type('Bénard', 'joshua'); await w(500); s = await st(); ok('looks again', s[0] === 'Bénard' && s[2].length === 1, s);
    await p.evaluate(() => { document.querySelectorAll('.scrim').forEach(s => s.remove()); HOAPI.me().tech.range = 99; HOAPI.save(); HOAPI.doEndTurn(true); }); await w(500); ok('nothing kept', await p.evaluate(() => HOAPI.G.players[1].tech.range) !== 99);
    await type('Ann', 'x1'); await w(400); await p.evaluate(() => HOAPI.doEndTurn(true)); await w(1400); s = await st(); ok('the year is played', s[3] === 2010, s); ok('and asked again', await p.evaluate(box) === 'Ann');
    await p.keyboard.press('Escape'); await w(400); ok('Cancel gives up', await p.evaluate(box) == null && await p.evaluate(() => !document.querySelector('#titlescreen').hidden));
    await open(true); ok('modern: not asked', await p.evaluate(box) == null && await p.evaluate(() => /Pass the computer/.test(document.querySelector('#handover').innerText))); await p.evaluate(() => document.querySelector('#handover button').click()); await w(700); ok('modern: darkened', /0\.55/.test(await dim())); await shot('modern');
    // New Game
    await p.evaluate(() => { localStorage.clear(); }); await p.reload(); await ready(); await p.evaluate(() => HOAPI.newGameDialog()); await w(600);
    await p.evaluate((rules) => { const f = document.querySelector('form.newgame'), r = f.elements.rules; r.value = rules; r.dispatchEvent(new Event('change', { bubbles: true })); f.elements.name.value = 'Zed'; const c = [...document.querySelectorAll('.cg20 button, .w95dlg button, .w95dlg .pb')].filter(b => b.innerText.trim() === 'Create' && b.offsetParent).pop(); if (c) c.click(); else f.requestSubmit(); }, rules); await w(900);
    await p.waitForFunction(box, null, { timeout: 15000 }).catch(() => {}); await w(200); const type1 = await p.evaluate(box); ok('New Game asks', type1 != null, type1); if (type1 != null) await type('Zed', 'sesame');
    for (let i = 0; i < 3 && !await p.evaluate(() => !!HOAPI.G); i++) { await p.evaluate(() => { const f = [...document.querySelectorAll('.yp301,.w95layer')].pop(), x = f && [...f.querySelectorAll('button')].filter(x => /Join|Alone/.test(x.innerText)).pop(); if (x) x.click(); }); await w(600); }
    await w(900); s = await p.evaluate(() => HOAPI.G && [HOAPI.G.rules, HOAPI.me().name, HOAPI.me().pw, !document.querySelector('#handover:not([hidden])')]); ok('New Game', JSON.stringify(s) === JSON.stringify([rules, 'Zed', 'sesame', true]), s);
    if (skin !== 'classic' && s) { await p.evaluate(() => { HOAPI.closeModal(); }); await p.locator('#menubar').getByText('Options', { exact: true }).first().click(); await w(200); await p.evaluate(() => { const m = [...document.querySelectorAll('button,[role=menuitem]')].filter(b => /^Preferences/.test(b.textContent.trim())).pop(); if (m) m.click(); }); await w(400);
      const v = await p.evaluate(() => { const i = document.querySelector('.scrim input[aria-label="Your Password"]'); return i && [i.value, i.disabled]; }); ok('Preferences', v && v[0] === 'sesame' && !v[1], v); await shot('prefs');
      const change = async (t) => { await p.evaluate((x) => { document.querySelector('.scrim input[aria-label="Your Password"]').value = x; [...document.querySelectorAll('.scrim button')].filter(x => x.innerText.trim() === 'OK').pop().click(); }, t); await w(300); return p.evaluate(() => HOAPI.me().pw); };
      if (v) { s = await change('new'); ok('a new password', s === (rules === '301' ? 'sesame' : 'new'), s); /* (3.0.1's OK throws it away; its patch keeps it) */
        if (rules === '301') { await p.evaluate(() => { HOAPI.G.opts.patch = true; }); await p.locator('#menubar').getByText('Options', { exact: true }).first().click(); await w(200); await p.evaluate(() => { [...document.querySelectorAll('button,[role=menuitem]')].filter(b => /^Preferences/.test(b.textContent.trim())).pop().click(); }); await w(400); s = await change('new'); ok('a new password, patched', s === 'new', s); } } }
    ok('no errors', !errs.length, errs); console.log(log.length ? 'FAIL' : 'ok  ', skin, rules); if (log.length) console.log(log.join('\n')); await ctx.close();
  };
  try { for (let i = 0; i < SKINS.length; i += 3) await Promise.all(SKINS.slice(i, i + 3).map(([s, r]) => run(s, r).catch(e => { bad++; console.log('FAIL', s, r, e.message.slice(0, 400)); }))); } finally { await b.close(); sv.kill(); }
  process.exit(bad ? 1 : 0);
})();
