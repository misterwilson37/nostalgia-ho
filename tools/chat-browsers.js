#!/usr/bin/env node
// Typed chat between browsers: one online game, Ann in Chromium, Bert in Firefox, Cleo in WebKit (Safari's engine, as WebKitGTK builds it: not Safari itself), against the Firebase emulators (docs/online.md, "Testing").
//   NODE_PATH=$(npm root -g) GECKO=<geckodriver> FIREFOX=<firefox> DISPLAY=:<an Xvfb> node tools/chat-browsers.js [--rules=mac405|original] [--looks=mac2,mac12,dos] [--url=…] [--emulator=8811,8810] [--shots=<dir>] [--port=4460]
// WebKit: Ubuntu's webkit2gtk-driver (WebKitWebDriver, MiniBrowser). Keys and clicks are real ones. Checks: a line from each reaches the other two; accents and a character outside the BMP; the unread count; a private line (5.0.5's
// games) not seen by the third; the lines after a reload; no page error; chat changes no game.
// WebKit gets the page from a server in here that turns Firestore's long polling on for it alone (--plain: not). Without it, in WebKitGTK 2.52 against the emulator, a write waits 45 seconds and joining stands at
// "Joining…" (25 Dec 2026; Firefox and Chromium don't). Whether real Safari against the real Firestore does the same is not known.
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const URL0 = arg('url', 'http://127.0.0.1:8801/'), EM = arg('emulator', '8811,8810'), SHOTS = arg('shots', ''), RULES = arg('rules', 'mac405'), LOOKS = arg('looks', 'mac2,mac12,dos').split(','), PORT = +arg('port', 4460), OWN = RULES === 'original';
const sleep = (ms) => new Promise(r => setTimeout(r, ms)), until = async (fn, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const r = await fn().catch(() => null); if (r) return r; await sleep(150); } return null; };
let n = 0, over = false; const fails = [], kids = []; const check = (ok, what, more) => { n++; if (!ok) fails.push(what + (more === undefined ? '' : ': ' + JSON.stringify(more))); };
const ERRS = "window.ERRS=window.ERRS||[];if(!window.ERRON){window.ERRON=1;addEventListener('error',e=>ERRS.push(e.message));addEventListener('unhandledrejection',e=>ERRS.push(String(e.reason)));}";
// a page driven by WebDriver, or by Playwright: go, run (a function's source with arguments), press (a click), type (text into a field), enter, shot
async function driven(bin, port, caps) {
  const kid = spawn(bin, [`--port=${port}`], { stdio: process.env.LOG ? ['ignore', 'pipe', 'pipe'] : 'ignore' }); kids.push(kid); if (process.env.LOG) { const f = fs.createWriteStream(`${process.env.LOG}-${port}.log`); kid.stdout.pipe(f); kid.stderr.pipe(f); } kid.on('exit', (c, s) => { if (!over) fails.push(`${bin} ended by itself: ${c} ${s}`); }); const base = `http://127.0.0.1:${port}`;
  const ask = async (m, p, b) => { const r = await fetch(base + p, { method: m, body: b === undefined ? undefined : JSON.stringify(b), headers: { 'Content-Type': 'application/json' } }).catch((e) => { throw new Error(`${bin} ${m} ${p.slice(-20)} ${JSON.stringify(b || '').slice(0, 160)}: ${e.message} ${(e.cause && e.cause.code) || ''}`); }), j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j.value).slice(0, 300)); return j.value; };
  await until(() => ask('GET', '/status')); const s = await ask('POST', '/session', { capabilities: { alwaysMatch: caps } }), at = '/session/' + s.sessionId, find = async (q) => Object.values(await ask('POST', at + '/element', { using: 'css selector', value: q }))[0];
  await ask('POST', at + '/window/rect', { width: 1100, height: 860 }).catch(() => {});
  return { what: `${s.capabilities.browserName} ${s.capabilities.browserVersion}`, go: (u) => ask('POST', at + '/url', { url: u }), run: (f, ...a) => ask('POST', at + '/execute/sync', { script: `return (${f}).apply(null, arguments)`, args: a }), press: async (q) => ask('POST', `${at}/element/${await find(q)}/click`, {}),
    type: async (q, t) => ask('POST', `${at}/element/${await find(q)}/value`, { text: t }), enter: async (q) => ask('POST', `${at}/element/${await find(q)}/value`, { text: '\uE007' }), shot: async (f) => fs.writeFileSync(f, Buffer.from(await ask('GET', at + '/screenshot'), 'base64')), end: () => ask('DELETE', at).catch(() => {}) };
}
async function played() {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1100, height: 800 } })).newPage(); p.setDefaultTimeout(10000);
  return { what: 'chromium ' + b.version(), go: (u) => p.goto(u), run: (f, ...a) => p.evaluate(([f, a]) => (0, eval)(`(${f})`)(...a), [String(f), a]), press: (q) => p.click(q), type: async (q, t) => { await p.focus(q); await p.keyboard.type(t); }, enter: (q) => p.press(q, 'Enter'), shot: (f) => p.screenshot({ path: f }), end: () => b.close() };
}
const tap = (re) => `() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent && ${re}.test(x.textContent.trim()))[0]; if (b) b.click(); return !!b; }`;
const setTo = (pg, q, v) => pg.run((q, v) => { const e = document.querySelector(q); if (!e) return false; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return true; }, q, v);
const LONG = !process.argv.includes('--plain'), ROOT = path.join(__dirname, '..'), KIND = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const forced = require('http').createServer((q, r) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT + path.sep)) return r.writeHead(403).end(); fs.readFile(f, (e, d) => { if (e) return r.writeHead(404).end();
  r.writeHead(200, { 'Content-Type': KIND[path.extname(f)] || 'application/octet-stream' }); r.write(d); r.end(/firebase\.js$/.test(f) ? '\n;window.HOFB = Object.assign({}, window.HOFB, { initializeFirestore: (F => (a, o) => F.initializeFirestore(a, Object.assign({}, o, { experimentalForceLongPolling: true })))(window.HOFB) });' : ''); }); });
(async () => {
  if (LONG) await new Promise(r => forced.listen(PORT + 1000, '127.0.0.1', r));
  const P = await Promise.all([played(), driven(process.env.GECKO || 'geckodriver', PORT, { browserName: 'firefox', 'moz:firefoxOptions': Object.assign({ args: ['-headless'] }, process.env.FIREFOX ? { binary: process.env.FIREFOX } : {}) }),
    driven('WebKitWebDriver', PORT + 1, { browserName: 'MiniBrowser', 'webkitgtk:browserOptions': { binary: process.env.WEBKIT || '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', args: ['--automation'] } })]);
  const N = ['Ann', 'Bert', 'Cleo'], at = (i, q) => `${i === 2 && LONG ? `http://127.0.0.1:${PORT + 1000}/` : URL0}?emulator=${EM}&skin=${LOOKS[i]}${q || ''}`, who = (i) => `${N[i]} (${P[i].what}, ${LOOKS[i]})`; console.log(N.map((x, i) => who(i)).join('; '));
  await Promise.all(P.map(async (p, i) => {
    await p.go(at(i)); await until(() => p.run(() => { const a = document.querySelector('#tacct'); return !!(window.HOAPI && a && a.offsetParent && !document.querySelector('#titlescreen').classList.contains('loading')); })); await p.run(`() => {${ERRS}}`);
    await p.run(() => document.querySelector('#tacct').click()); check(await until(() => p.run(tap('/^Play as a guest$/'))), who(i) + ' signs in as a guest'); await sleep(2000); await p.run(() => HOAPI.closeModal());
  }));
  const [A] = P; await A.run(() => document.querySelector('#tnew').click()); await until(() => A.run(() => !!document.querySelector('form.newgame select[name=humans]')));
  await setTo(A, 'form.newgame select[name=rules]', RULES); for (const [k, v] of [['input[name=name]', 'Ann'], ['select[name=computers]', '1'], ['select[name=humans]', '3']]) await setTo(A, 'form.newgame ' + k, v);
  await until(() => A.run(tap('/^Play online…$/'))); const code = await until(() => A.run(() => { const c = document.querySelector('.lobby .lobbycode .code'); return c && c.textContent.trim(); })); check(code, 'a lobby'); if (!code) throw new Error('no lobby');
  for (const i of [1, 2]) { await P[i].go(at(i, '&join=' + code)); await until(() => P[i].run(() => !!document.querySelector('form.newgame input[name=code]'))); await P[i].run(`() => {${ERRS}}`); await setTo(P[i], 'form.newgame input[name=name]', N[i]); await until(() => P[i].run(tap('/^Join$/'))); const ok = await until(() => P[i].run(() => !!document.querySelector('.lobby .lobbylist'))); check(ok, who(i) + ' joins'); if (!ok) { if (SHOTS) await P[i].shot(`${SHOTS}/no-lobby-${i}.png`); throw new Error('on its page: ' + await P[i].run(() => JSON.stringify([window.ERRS, [...document.querySelectorAll('.scrim, .modal, .toast, form.newgame')].map(x => x.innerText.slice(0, 300))]))); } }
  await until(() => A.run(() => document.querySelectorAll('.lobby .lobbylist li:not(.sub)').length === 3)); await A.run(tap('/^Start the game$/'));
  for (const i of [0, 1, 2]) check(await until(() => P[i].run(() => !!(window.HOAPI && HOAPI.G && HOAPI.G.online && HOCHAT.on() && document.querySelector('#hochat'))), 25000), who(i) + ' has the chat in the game');
  const IN = '#hochat input', read = (i) => P[i].run(() => HOCHAT.lines().map(l => HOCHAT.shown(l))), drawn = (i) => P[i].run(() => document.querySelector('#hochat').innerText), digest = (i) => P[i].run(() => HOONLINE_VIEW().digest), to = OWN ? ' (to everyone)' : '';
  const is = (i, t) => until(async () => (await read(i)).slice(-1)[0] === t), isOpen = (i) => P[i].run(() => document.querySelector('#hochat').classList.contains('open')), before = await Promise.all([0, 1, 2].map(digest));
  const open = async (i) => { if (await isOpen(i)) return; try { await P[i].press('#hochat .hc-head'); } catch (e) { fails.push(`${who(i)}: the button can’t be clicked: ${e.message.split('\n')[0].slice(0, 200)}`); await P[i].run(() => document.querySelector('#hochat .hc-head').click()); } check(await until(() => isOpen(i), 3000), who(i) + ' opens the chat'); };
  const say = async (i, t) => { await open(i); await P[i].type(IN, t); await P[i].enter(IN); };
  if (SHOTS) for (const i of [0, 1, 2]) await P[i].shot(`${SHOTS}/${RULES}-${i}-${LOOKS[i]}-shut.png`);
  const T = ['Howdy from the ranch', 'yee-haw 🤠 & <b>no</b>', 'Ça va? Größe, ñandú'];
  for (const i of [0, 1, 2]) {
    const j = [0, 1, 2].filter(k => k !== i); await say(i, T[i]); check(await is(i, `You${to}: ${T[i]}`), who(i) + ' reads the line just written', await read(i));
    for (const k of j) check(await is(k, `${N[i]}${to}: ${T[i]}`), `${who(k)} reads ${N[i]}’s line`, await read(k)); if (i === 0) for (const k of j) check(await until(() => P[k].run(() => document.querySelector('#hochat .hc-new').textContent === '1')), who(k) + ' has one unread', await drawn(k));
  }
  for (const i of [0, 1, 2]) { const d = await drawn(i); check(T.every(t => d.includes(t)), who(i) + ' shows every line', d); check(await P[i].run(() => document.activeElement === document.querySelector('#hochat input')), who(i) + ' keeps the keyboard in the field'); }
  if (SHOTS) for (const i of [0, 1, 2]) await P[i].shot(`${SHOTS}/${RULES}-${i}-${LOOKS[i]}.png`);
  if (OWN) { const bert = await P[2].run(() => String(HOAPI.G.players.find(p => p.name === 'Bert').id)); await setTo(P[2], '#hochat select', bert); await say(2, 'psst'); check(await is(1, 'Cleo (to Bert): psst'), 'the private line reaches Bert', await read(1)); await say(1, 'done'); await is(0, 'Bert (to everyone): done'); check(!(await read(0)).some(l => /psst/.test(l)), 'and not Ann', await read(0)); }
  check(JSON.stringify(await Promise.all([0, 1, 2].map(digest))) === JSON.stringify(before) && before.every(x => x && x === before[0]), 'the same game in every browser, before and after', before);
  for (const i of [0, 1, 2]) for (const e of await P[i].run(() => window.ERRS || [])) fails.push(`${who(i)}: page error: ${e}`);
  const was = await Promise.all([0, 1, 2].map(read)); await Promise.all([1, 2].map(async (i) => { await P[i].run(() => { HOAPI.save(); }); await P[i].go(at(i)); await until(() => P[i].run(() => !!(window.HOAPI && !document.querySelector('#titlescreen').classList.contains('loading')))); await sleep(1500); await P[i].run(() => { HOAPI.continueChecked(); }); check(await until(async () => JSON.stringify(await read(i)) === JSON.stringify(was[i])), who(i) + ' has the lines after a reload', await read(i).catch(e => e.message)); }));
  over = true; for (const p of P) await p.end();
})().catch((e) => { fails.push(e.message); }).then(() => { over = true; for (const k of kids) k.kill(); console.log(fails.length ? fails.join('\n') + `\n${fails.length} failed of ${n}` : `chat between browsers ok: ${n} checks`); process.exit(fails.length ? 1 : 0); });
