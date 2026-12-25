#!/usr/bin/env node
// 5.0.5's chat strip (js/skins/mac5/screen.js, "the chat strip") in an online game of three people, each in a browser of their own, against the
// Firebase emulators and so under firestore.rules (docs/online.md, "Testing", says how to start them):
//   NODE_PATH=$(npm root -g) node tools/chat-check.js [--url=http://127.0.0.1:8801/] [--emulator=8811,8810] [--shots=<dir>]
// Checks: a line for everyone; one for a single player, and that the third gets nothing of it; allies (greyed with none; with a pact, only they see
// it); the masked oath; Return with an empty field; the typed letter that takes the keyboard; the lines after a reload; that chat
// changes no game (every browser's digest the same); the host's "End turn for…"; and that a player who leaves takes their lines away. Prints "chat ok" or each failure.
// --mixed: instead, each in a look of their own (5.0.5's, the iOS app's, the classic page on a phone: js/chat.js's plain panel in the last two): lines both ways, the private one, the
// unread count, a reload, and that no game is changed.
// --four: instead, a Mac 4.0.5 game in the Mac 4.0.5's, Windows 4.0.5's and 5.0.5's looks, each with its own chat: a line to everyone, 240 characters, an empty line, each look's sound for
// "LOL", a shut window opened by a line, and the lines, with no sound, after a reload; the lobby's chat before it, and the last twenty lines alone for somebody who opens the game later.
// (--old-rules: the emulator has firestore.rules from before the lobby's chat: the lobby's line can't be sent, and the rest works)
const { chromium } = require('playwright');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const URL0 = arg('url', 'http://127.0.0.1:8801/'), EM = arg('emulator', '8811,8810'), SHOTS = arg('shots', '');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const until = async (fn, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const r = await fn(); if (r) return r; await sleep(150); } return null; };
let n = 0; const fails = [], errs = [];
const check = (ok, what, more) => { n++; if (!ok) fails.push(what + (more === undefined ? '' : ': ' + JSON.stringify(more))); };
(async () => {
  const b = await chromium.launch(), P = [];
  const FOUR = process.argv.includes('--four'), MIXED = process.argv.includes('--mixed'), LOOKS = FOUR ? ['mac5', 'mac4c', 'w95'] : MIXED ? ['mac5', 'ios', 'classic'] : ['mac5', 'mac5', 'mac5'];
  const at = (q, i) => `${URL0}?emulator=${EM}&skin=${LOOKS[i || 0]}${q || ''}`;
  await Promise.all(['Ann', 'Bert', 'Cleo'].map(async (name, i) => {
    const ctx = await b.newContext(MIXED && i === 2 ? { viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true } : { viewport: { width: 1024, height: 768 } }), pg = await ctx.newPage(); pg.setDefaultTimeout(20000); await ctx.addInitScript(() => { try { if (!localStorage.getItem('ho5.prefs')) localStorage.setItem('ho5.prefs', '{"chatShiftNote":false}'); } catch (e) {} }); // (the Macs' note about the Shift shortcuts: tools/shift-keys.js --chat)
    pg.on('pageerror', e => errs.push(name + ' ' + e.message));
    P[i] = { name, pg };
    await pg.goto(at('', i)); await pg.waitForSelector('#tnew', { state: 'visible' }); await pg.click('#tacct'); await pg.waitForSelector('.cloudform');
    await pg.click('.cloudform button:text-is("Play as a guest")'); await sleep(1500); await pg.keyboard.press('Escape');
  }));
  const [A, B, C] = P.map(p => p.pg);
  await A.click('#tnew'); const f = A.locator('form.newgame'); await f.waitFor({ state: 'attached' });
  await f.locator('select[name=rules]').selectOption(FOUR ? 'mac405' : 'original', { force: true }); await f.locator('input[name=name]').fill('Ann');
  await f.locator('select[name=computers]').selectOption('1', { force: true }).catch(() => {});
  await f.locator('select[name=humans]').selectOption('3', { force: true });
  await A.click('form.newgame button:text-is("Play online…")'); await A.waitForSelector('.lobby .lobbycode .code');
  const code = (await A.textContent('.lobby .lobbycode .code')).trim();
  // the lobby's chat (4.0.5's alone): Ann's first line is there for those who join after it, and each line says who joined when
  const LC = '.lobbychat', OLD = process.argv.includes('--old-rules'), lread = (pg) => pg.evaluate(() => [...document.querySelectorAll('.lobbychat .lc-log > div:not(.lc-none)')].map(d => d.textContent)), lsay = async (pg, t) => { await pg.fill(LC + ' input', t); await pg.press(LC + ' input', 'Enter'); };
  check(!!await A.$(LC) === FOUR, 'chat in the lobby, or none'); if (FOUR) { await lsay(A, 'anybody there?'); if (OLD) { await sleep(1200); check(await A.inputValue(LC + ' input') === 'anybody there?', 'under the rules from before, the line stays in the field'); await A.fill(LC + ' input', ''); } }
  for (const p of P.slice(1)) {
    await p.pg.goto(at('&join=' + code, P.indexOf(p))); await p.pg.waitForSelector('form.newgame input[name=code]'); await p.pg.fill('form.newgame input[name=name]', p.name);
    await p.pg.click('form.newgame button:text-is("Join")'); await p.pg.waitForSelector('.lobby .lobbylist');
  }
  await until(async () => (await A.$$('.lobby .lobbylist li:not(.sub)')).length === 3);
  if (FOUR && !OLD) {
    await lsay(C, 'ready'); await until(async () => (await lread(B)).length === 2); await C.fill(LC + ' input', 'half ty'); await lsay(B, 'LOL'); const all = 'Player #1: anybody there?|Player #3: ready|Player #2: LOL';
    for (const p of P) check(await until(async () => (await lread(p.pg)).join('|') === all), p.name + ' reads the lobby’s lines', await lread(p.pg)); check(await C.inputValue(LC + ' input') === 'half ty', 'what is being typed stays');
    if (SHOTS) await C.screenshot({ path: SHOTS + '/lobby.png' });
  }
  const PRE = FOUR && !OLD ? 3 : 0;
  await A.click('.lobby button:text-is("Start the game")');
  if (FOUR) {
    const F = ['#m5chat .m5cin', '#chat301 .cin', '#w95chat .cin'], LG = ['#m5chat .m5cpane > div:not(.end)', '#chat301 .clog > div', '#w95chat .clog > div'], PG = [A, B, C];
    for (const i of [0, 1, 2]) { check(await PG[i].waitForSelector(F[i]).catch(() => null) && !await PG[i].$('#hochat'), P[i].name + ' has their look’s own chat alone'); await PG[i].evaluate(() => { window.SND = []; const s = HOAPI.Sound, o = s.play.bind(s); s.play = (k) => { if (Array.isArray(k)) window.SND.push(k.find(x => HOAPI.A.snd[x])); return o(k); }; }); }
    const read = (i) => PG[i].evaluate((q) => [...document.querySelectorAll(q)].map(d => d.textContent), LG[i]), gets = (i, t) => until(async () => (await read(i)).slice(-1)[0] === t), say = async (i, t) => { await PG[i].fill(F[i], t); await PG[i].press(F[i], 'Enter'); };
    if (PRE) for (const i of [0, 1, 2]) check(await until(async () => (await read(i)).join('|') === 'Player #1: anybody there?|Player #3: ready|Player #2: LOL'), P[i].name + ' still has the lobby’s lines in the game', await read(i));
    await say(0, 'Howdy LOL'); check(await gets(0, 'You: Howdy LOL'), 'Ann reads her own', await read(0)); for (const i of [1, 2]) check(await gets(i, 'Ann: Howdy LOL'), P[i].name + ' reads it', await read(i));
    const snd = await Promise.all(PG.map(pg => pg.evaluate(() => window.SND.join()))); check(snd.join('|') === '7025|m7006|goodmmm', 'each look’s own laugh', snd);
    await C.click('#w95chat .x'); check(!await C.isVisible('#w95chat'), 'Cleo’s window is shut'); await say(1, 'z'.repeat(240)); check(await gets(0, 'Bert: ' + 'z'.repeat(240)), '240 characters', await read(0)); check(await until(() => C.isVisible('#w95chat')), 'a line opens it again');
    for (let k = 0; k < 40 && (await read(1)).length < PRE + 3; k++) { await B.focus(F[1]); await B.keyboard.press('Enter'); await sleep(250); } check(await until(async () => /^Bert:\s+$/.test((await read(0)).slice(-1)[0])), 'an empty line', await read(0));
    if (SHOTS) for (const p of P) await p.pg.screenshot({ path: `${SHOTS}/four-${p.name}.png` });
    const d = await Promise.all(PG.map(pg => pg.evaluate(() => HOONLINE_VIEW().digest))); check(d[0] && d.every(x => x === d[0]), 'the same game in every browser', d);
    const was = (await read(1)).length; await B.evaluate(() => HOAPI.save()); await B.reload(); await B.waitForSelector('#tnew', { state: 'attached' }); await sleep(1500); await B.evaluate(() => HOAPI.continueChecked()); check(await until(async () => (await read(1)).length === was), 'the lines after a reload', await read(1));
    // only the last twenty for somebody who opens the game now; those who were there keep them all
    for (let k = 0; k < 20; k++) { await A.evaluate((k) => HOCHAT.send('n' + k), k); if (k % 5 === 4) await sleep(150); } check(await until(async () => (await read(2)).length === was + 20), 'every line for those who are there', (await read(2)).length);
    await A.reload(); await A.waitForSelector('#tnew', { state: 'attached' }); await sleep(1500); await A.evaluate(() => HOAPI.continueChecked()); check(await until(async () => { const L = await read(0); return L.length === 20 && L[0] === 'You: n0'; }), 'the last twenty after a reload', await read(0));
    const f = await C.evaluate(() => HOCHAT.forFile().length + ' ' + ('chat405' in HOAPI.G)); check(f === '20 false', 'a file would have the last twenty, the online game itself none', f);
    for (const e of errs) fails.push('page error: ' + e); console.log(fails.length ? fails.join('\n') : `chat ok: ${n} checks`); await b.close(); process.exit(fails.length ? 1 : 0);
  }
  if (MIXED) {
    for (const p of P) { check(await p.pg.waitForFunction(() => window.HOAPI && HOAPI.G && HOAPI.G.online && HOCHAT.on()).catch(() => null), p.name + '’s game has chat'); }
    const read = (pg) => pg.evaluate(() => HOCHAT.lines().map(l => HOCHAT.shown(l))), gets = (pg, t) => until(async () => (await read(pg)).slice(-1)[0] === t);
    const open = async (pg) => { if (!await pg.evaluate(() => document.querySelector('#hochat').classList.contains('open'))) await pg.locator('#hochat .hc-head').click(); };
    const write = async (pg, to, t) => { await open(pg); await pg.selectOption('#hochat select', to); await pg.fill('#hochat input', t); await pg.press('#hochat input', 'Enter'); };
    check(await A.$('#m5chat') && !await A.$('#hochat'), 'the 5.0.5 look has its strip alone'); for (const pg of [B, C]) check(await pg.waitForSelector('#hochat').catch(() => null), 'the panel is there');
    const digest = (pg) => pg.evaluate(() => HO.save(HOAPI.G).replace(/"played505":[\d.]+/, '')), before = await Promise.all([A, B, C].map(digest));
    await A.fill('#m5chat .m5cin', 'Want to team up?'); await A.press('#m5chat .m5cin', 'Enter');
    for (const pg of [B, C]) check(await gets(pg, 'Ann (to everyone): Want to team up?'), 'the other looks get the 5.0.5 look’s line', await read(pg));
    check(await until(() => B.evaluate(() => document.querySelector('#hochat .hc-new').textContent === '1')), 'one unread line counted'); if (SHOTS) await B.screenshot({ path: SHOTS + '/mixed-ios-shut.png' });
    await write(B, '-4', 'thanks, sure'); check(await gets(A, 'Bert (to everyone): thanks, sure') && await gets(C, 'Bert (to everyone): thanks, sure'), 'the iOS look’s line reaches the others');
    check(await B.evaluate(() => document.querySelector('#hochat .hc-new').hidden), 'and none unread once open');
    const ann = String(await C.evaluate(() => HOAPI.G.players.find(p => p.name === 'Ann').id)); await write(C, ann, 'psst'); check(await gets(A, 'Cleo (to Ann): psst'), 'the phone’s private line reaches Ann'); await sleep(900);
    check((await read(B)).length === 2, 'and not Bert', await read(B)); check(await until(() => A.evaluate(() => /Cleo \(to Ann\): psst$/.test([...document.querySelectorAll('#m5chat .m5cpane > div:not(.end)')].pop().textContent))), 'and stands in Ann’s strip');
    if (SHOTS) for (const p of P) await p.pg.screenshot({ path: `${SHOTS}/mixed-${p.name}.png` });
    check(JSON.stringify(await Promise.all([A, B, C].map(digest))) === JSON.stringify(before), 'chat changes no game');
    await C.reload(); await C.waitForFunction(() => window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')); await C.click('#tcont').catch(() => {});
    check(await until(async () => (await read(C).catch(() => [])).length === 3), 'the lines are there after a reload', await read(C).catch(() => null)); check(await C.evaluate(() => document.querySelector('#hochat .hc-new').hidden).catch(() => false), 'and not counted as new');
    for (const e of errs) fails.push('page error: ' + e); console.log(fails.length ? fails.join('\n') : `chat ok: ${n} checks`); await b.close(); process.exit(fails.length ? 1 : 0);
  }
  const lines = (pg) => pg.evaluate(() => [...document.querySelectorAll('#m5chat .m5cpane > div:not(.end)')].map(d => d.textContent));
  const last = (pg, t) => until(async () => (await lines(pg)).slice(-1)[0] === t);
  const say = async (pg, to, text) => { await pg.selectOption('#m5cto', to); await pg.fill('#m5chat .m5cin', text); await pg.press('#m5chat .m5cin', 'Enter'); };
  for (const p of P) check(await p.pg.waitForSelector('#m5chat').catch(() => null), p.name + ' has the strip');
  for (const p of P) await p.pg.evaluate(() => { window.SND = []; const s = HOAPI.Sound, o = s.play.bind(s); s.play = (k) => { window.SND.push(+k); return o(k); }; });
  const names = await A.evaluate(() => HOAPI.G.players.map(p => p.name)), seat = (x) => String(names.indexOf(x));
  const menu = () => A.evaluate(() => [...document.querySelectorAll('#m5cto option')].map(o => (o.disabled ? '-' : '') + o.text));
  check(JSON.stringify(await menu()) === JSON.stringify(['Everyone', '-Allies', '-Best Buddies', ...names.map(x => (x === 'Ann' ? '-' : '') + x)]), 'the pop-up', await menu());
  // everyone, begun by a letter typed at the map
  await A.evaluate(() => document.activeElement && document.activeElement.blur()); await A.keyboard.type('howdy, partners'); await A.keyboard.press('Enter');
  check(await last(A, 'You (to everyone): howdy, partners'), 'Ann reads her own line', await lines(A));
  for (const pg of [B, C]) check(await last(pg, 'Ann (to everyone): howdy, partners'), 'the others read it', await lines(pg));
  await A.press('#m5chat .m5cin', 'Enter'); await say(B, '-4', 'Damn, sorry');
  check(await last(A, 'Bert (to everyone): &*%!, sorry'), 'an oath is written over, an empty line isn’t sent', await lines(A));
  check((await A.evaluate(() => window.SND.slice(-2))).join() === '5000,5001', 'the sounds: a message, an oath', await A.evaluate(() => window.SND));
  // one player, then something for everyone, so that the third has had time to get it
  await say(A, seat('Bert'), 'between us'); check(await last(B, 'Ann (to Bert): between us'), 'Bert reads a line for him alone', await lines(B));
  await say(A, '-4', 'thanks'); check(await last(C, 'Ann (to everyone): thanks'), 'Cleo reads the next', await lines(C));
  check(!(await lines(C)).some(l => /between us/.test(l)), 'Cleo doesn’t get the private line', await lines(C));
  // allies: a pact in every page's game, as a played turn leaves it
  for (const p of P) await p.pg.evaluate(([x, y]) => { const G = HOAPI.G; G.players[x].allies = [y]; G.players[y].allies = [x]; HOAPI.draw(); }, [+seat('Ann'), +seat('Cleo')]);
  check((await menu())[1] === 'Allies', 'Allies is lit with a pact', await menu());
  await say(A, '-3', 'psst'); check(await last(C, 'Ann (to allies): psst'), 'the ally reads it', await lines(C));
  await say(A, '-4', 'done'); await last(B, 'Ann (to everyone): done'); check(!(await lines(B)).some(l => /psst/.test(l)), 'the other doesn’t', await lines(B));
  const d = await Promise.all(P.map(p => p.pg.evaluate(() => HOONLINE_VIEW().digest))); check(d[0] && d.every(x => x === d[0]), 'the same game in every browser', d);
  if (SHOTS) for (const p of P) await p.pg.screenshot({ path: `${SHOTS}/chat-${p.name}.png` });
  // a reload: the lines are there again
  const before = await lines(C); await C.evaluate(() => HOAPI.save()); await C.reload(); await C.waitForSelector('#tnew', { state: 'attached' }); await sleep(1500); await C.evaluate(() => HOAPI.continueChecked()); // (the skin's own Open…)
  check(await until(async () => JSON.stringify(await lines(C)) === JSON.stringify(before)), 'the lines after a reload', [before, await lines(C)]);
  // the waiting card's button can be clicked (it lay under the map's scroll bar until 24 Dec 2026)
  for (const pg of [A, B]) {
    await pg.evaluate(() => document.activeElement && document.activeElement.blur());
    for (let k = 0; k < 40 && !(await pg.$('#msg .clock')); k++) { await pg.keyboard.press('Space'); await sleep(100); }
    await pg.evaluate(() => HOAPI.doEndTurn(true)); await sleep(1200);
  }
  for (let k = 0; k < 15 && !(await A.$('#msg .card.waiting')); k++) { await A.keyboard.press('Space'); await sleep(100); }
  check(await A.click('#msg .card.waiting button:text-is("End turn for…")', { timeout: 4000, trial: true }).then(() => 1, () => 0), 'the host can click "End turn for…"');
  // Bert leaves: his lines go
  await B.evaluate(() => HOCLOUD.games.leave(HOONLINE_VIEW().id, true));
  check(await until(async () => !(await lines(A)).some(l => /^Bert/.test(l))), 'Bert leaves and his lines go', await lines(A));
  check(!errs.length, 'no page errors', errs);
  await b.close();
  console.log(fails.length ? fails.join('\n') + `\n${fails.length} of ${n} failed` : `chat ok: ${n} checks`); process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.log(fails.join('\n')); console.log(e.message, errs); process.exit(1); });
