#!/usr/bin/env node
// A long online game of three people: Ann and Bert in Chromium, Cleo in Firefox, each in another look, against the Firebase emulators (docs/online.md, "Testing").
//   NODE_PATH=$(npm root -g) GECKO=<geckodriver> FIREFOX=<firefox> node tools/online-long.js [--rules=405|original|mac405|...] [--looks=classic,w95,mac4c] [--turns=60] [--reload=30] [--computers=3] [--port=4470] [--shots=<dir>]
// Each turn everybody moves: some bars by real keys, the rest by Auto-play this turn (HOAPI.playOneTurn). At --reload Bert's page (and five turns on Cleo's, in Firefox) is loaded again after a bar has been
// moved and before the turn is sent, and Continue goes on from there. After every turn: the same turn and the same digest on every page, and each page's own playing of the orders gives the same game (`checks`).
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const URL0 = arg('url', 'http://127.0.0.1:8801/'), EM = arg('emulator', '8811,8810'), SHOTS = arg('shots', ''), RULES = arg('rules', '405'), LOOKS = arg('looks', 'classic,w95,mac4c').split(','), TURNS = +arg('turns', 60), RELOAD = +arg('reload', 30), COMP = arg('computers', '3'), PORT = +arg('port', 4470);
const sleep = (ms) => new Promise(r => setTimeout(r, ms)), until = async (fn, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const r = await fn().catch(() => null); if (r) return r; await sleep(80); } return null; };
let n = 0; const fails = [], kids = [], check = (ok, what) => { n++; if (!ok) { fails.push(what); console.log('FAIL', what); } return ok; };
const ERRS = "window.ERRS=window.ERRS||[];if(!window.ERRON){window.ERRON=1;addEventListener('error',e=>ERRS.push(e.message));addEventListener('unhandledrejection',e=>ERRS.push(String(e.reason)));}";
async function firefox(port) {
  const kid = spawn(process.env.GECKO || 'geckodriver', [`--port=${port}`], { stdio: 'ignore' }); kids.push(kid); const base = `http://127.0.0.1:${port}`;
  const ask = async (m, p, b) => { const r = await fetch(base + p, { method: m, body: b === undefined ? undefined : JSON.stringify(b), headers: { 'Content-Type': 'application/json' } }), j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j.value).slice(0, 300)); return j.value; };
  await until(() => ask('GET', '/status')); const s = await ask('POST', '/session', { capabilities: { alwaysMatch: { browserName: 'firefox', 'moz:firefoxOptions': Object.assign({ args: ['-headless'] }, process.env.FIREFOX ? { binary: process.env.FIREFOX } : {}) } } }), at = '/session/' + s.sessionId;
  const KEY = { ArrowRight: '\uE014', ArrowLeft: '\uE012' };
  return { what: 'Firefox ' + s.capabilities.browserVersion, go: (u) => ask('POST', at + '/url', { url: u }), run: (f, ...a) => ask('POST', at + '/execute/sync', { script: `return (${f}).apply(null, arguments)`, args: a }),
    key: (k) => ask('POST', at + '/actions', { actions: [{ type: 'key', id: 'k', actions: [{ type: 'keyDown', value: KEY[k] }, { type: 'keyUp', value: KEY[k] }] }] }), shot: async (f) => fs.writeFileSync(f, Buffer.from(await ask('GET', at + '/screenshot'), 'base64')), end: () => ask('DELETE', at).catch(() => {}) };
}
async function chrome(b) {
  const p = await (await b.newContext({ viewport: { width: 1200, height: 860 } })).newPage(); p.setDefaultTimeout(20000);
  return { what: 'Chromium ' + b.version(), go: (u) => p.goto(u), run: (f, ...a) => p.evaluate(([f, a]) => (0, eval)(`(${f})`)(...a), [String(f), a]), key: (k) => p.keyboard.press(k), shot: (f) => p.screenshot({ path: f }), end: async () => {} };
}
const tap = (re) => `() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent && ${re}.test(x.textContent.trim()))[0]; if (b) b.click(); return !!b; }`;
const setTo = (pg, q, v) => pg.run((q, v) => { const e = document.querySelector(q); if (!e) return false; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return true; }, q, v);
(async () => {
  const b = await chromium.launch(), P = await Promise.all([chrome(b), chrome(b), firefox(PORT)]), N = ['Ann', 'Bert', 'Cleo'], who = (i) => `${N[i]} (${P[i].what}, ${LOOKS[i]})`, at = (i, q) => `${URL0}?emulator=${EM}&skin=${LOOKS[i]}${q || ''}`;
  console.log(`${RULES}: ${N.map((x, i) => who(i)).join('; ')}`);
  const view = (i) => P[i].run(() => window.HOONLINE_VIEW && HOONLINE_VIEW()), ready = (i) => until(() => P[i].run(() => { const a = document.querySelector('#tacct'); return !!(window.HOAPI && a && !document.querySelector('#titlescreen').classList.contains('loading')); }));
  await Promise.all(P.map(async (p, i) => { await p.go(at(i)); await ready(i); await p.run(`() => {${ERRS}}`); await p.run(() => document.querySelector('#tacct').click()); check(await until(() => p.run(tap('/^Play as a guest$/'))), who(i) + ' signs in as a guest'); await sleep(1500); await p.run(() => HOAPI.closeModal()); }));
  await P[0].run(() => document.querySelector('#tnew').click()); await until(() => P[0].run(() => !!document.querySelector('form.newgame select[name=humans]')));
  await setTo(P[0], 'form.newgame select[name=rules]', RULES); for (const [k, v] of [['input[name=name]', 'Ann'], ['select[name=computers]', COMP], ['select[name=humans]', '3']]) await setTo(P[0], 'form.newgame ' + k, v);
  await until(() => P[0].run(tap('/^Play online…$/'))); const code = await until(() => P[0].run(() => { const c = document.querySelector('.lobby .lobbycode .code'); return c && c.textContent.trim(); })); if (!check(code, 'a lobby')) throw new Error('no lobby');
  for (const i of [1, 2]) { await P[i].go(at(i, '&join=' + code)); await until(() => P[i].run(() => !!document.querySelector('form.newgame input[name=code]'))); await P[i].run(`() => {${ERRS}}`); await setTo(P[i], 'form.newgame input[name=name]', N[i]); await until(() => P[i].run(tap('/^Join$/'))); if (!check(await until(() => P[i].run(() => !!document.querySelector('.lobby .lobbylist'))), who(i) + ' joins')) throw new Error('not joined'); }
  await until(() => P[0].run(() => document.querySelectorAll('.lobby .lobbylist li:not(.sub)').length === 3)); await P[0].run(tap('/^Start the game$/'));
  // the turn's windows shut; a spending bar moved by keys: its value before and after
  const still = [], shut = (i) => P[i].run(() => { try { HOAPI.closeModal(); } catch (e) {} document.querySelectorAll('.scrim').forEach(x => x.remove()); });
  const bar = async (i, t) => { const f = await P[i].run((t) => { const G = HOAPI.G, me = HOAPI.ME, h = G.stars.find(s => s.owner === me); if (h) { HOAPI.UI.sel = h.id; HOAPI.UI.selFleet = null; HOAPI.renderPanel(); } const q = [...document.querySelectorAll('[role=slider]')].filter(x => !x.closest('.scrim') && x.tabIndex >= 0 && x.getClientRects().length && x.getAttribute('aria-disabled') !== 'true' && !G.stars.some(z => z.owner === me && z.name === x.getAttribute('aria-label') && G.players[me].budget.col[z.id] === 0)), e = q[t % Math.max(1, q.length)]; // (not a colony at nothing: one with nothing left to terraform or mine takes no money)
      if (!e) return null; e.focus(); return [JSON.stringify([G.players[me].talloc, G.players[me].budget, G.stars.map(x => x.terra)]), `${e.getAttribute('aria-label')} at ${e.getAttribute('aria-valuenow')} of ${e.getAttribute('aria-valuemax')}`, +e.getAttribute('aria-valuenow') >= 90 ? 'ArrowLeft' : 'ArrowRight']; }, t);
    if (!f) { still.push(`${N[i]}, turn ${t}: no bar`); return false; } await P[i].key(f[2]); await P[i].key(f[2]); const ok = await P[i].run((f) => { const m = HOAPI.G.players[HOAPI.ME]; return JSON.stringify([m.talloc, m.budget, HOAPI.G.stars.map(x => x.terra)]) !== f; }, f[0]); if (!ok) still.push(`${N[i]}, turn ${t}: ${f[1]} by ${f[2]}, ${await P[i].run(() => `${document.activeElement.getAttribute('aria-label')} at ${document.activeElement.getAttribute('aria-valuenow')}; technology ${JSON.stringify(HOAPI.G.players[HOAPI.ME].talloc)}, budget ${JSON.stringify(HOAPI.G.players[HOAPI.ME].budget)}`)}`); return ok; };
  let moved = 0, tried = 0, t = 0, battles = 0; const t0 = Date.now();
  if (!check(await until(async () => { const v = await Promise.all([0, 1, 2].map(view)); return v.every(x => x && x.status === 'playing' && x.turn === 0 && x.digest === v[0].digest); }, 30000), 'every page starts from the same game')) throw new Error(JSON.stringify(await Promise.all([0, 1, 2].map(view))).slice(0, 600));
  for (; t < TURNS; t++) {
    const v = await view(0); if (v.over || await P[0].run(() => HOAPI.G.over)) break;
    await Promise.all([0, 1, 2].map(async (i) => {
      if (!await until(() => view(i).then(v => v.turn === t && v.status === 'playing'))) return check(false, `${who(i)} isn't at turn ${t}`);
      await shut(i); if (t % 5 === i || (i && t === RELOAD + 5 * (i - 1))) { tried++; if (await bar(i, t)) moved++; }
      if (i && t === RELOAD + 5 * (i - 1)) {
        const was = await P[i].run(() => { const m = HOAPI.G.players[HOAPI.ME]; return JSON.stringify([m.talloc, m.budget]); }); await sleep(400); await P[i].go(at(i)); await ready(i); await P[i].run(`() => {${ERRS}}`); await until(() => P[i].run(() => { const c = document.querySelector('#tcont'); return !!c && !c.hidden; })); await P[i].run(() => document.querySelector('#tcont').click());
        check(await until(() => view(i).then(v => v && v.turn === t && v.status === 'playing')), `${who(i)} goes on after the reload, turn ${t}`); check(await P[i].run(() => { const m = HOAPI.G.players[HOAPI.ME]; return JSON.stringify([m.talloc, m.budget]); }) === was, `${who(i)}: the bar moved before the reload is where it was`); await shut(i);
      }
      await P[i].run(() => { HOAPI.playOneTurn(); }); if (!await until(() => view(i).then(v => v.turn > t || v.sent))) check(false, `${who(i)}: turn ${t} not sent`);
    }));
    const vs = await until(async () => { const v = await Promise.all([0, 1, 2].map(view)); return v.every(x => x.turn === t + 1 && x.checks.some(c => c.turn === t + 1)) ? v : null; }, 45000);
    if (!check(vs, `turn ${t} played on every page`)) { for (const i of [0, 1, 2]) { const v = await view(i); console.log('   ', who(i), JSON.stringify({ turn: v.turn, status: v.status, waiting: v.waiting, sent: v.sent, checks: v.checks.slice(-2) })); if (SHOTS) await P[i].shot(`${SHOTS}/long-${RULES}-${i}.png`); } break; }
    check(vs.every(v => v.digest === vs[0].digest), `turn ${t}: the same game on every page`); const c = vs.map(v => v.checks.find(c => c.turn === t + 1)); check(c.every(c => c.ok && (c.mine || c.replayed)), `turn ${t}: each page's own playing of the orders: ${JSON.stringify(c)}`); battles = vs[0].battles;
    if (fails.length > 6) break;
  }
  const end = await Promise.all([0, 1, 2].map(view)); check(end.every(v => v.digest === end[0].digest), 'the same game on every page at the end'); check(end.every(v => (v.self || []).every(s => s.ok || s.news)), 'each turn\'s orders give the page\'s own game: ' + JSON.stringify(end.map(v => v.self.filter(s => !s.ok && !s.news)))); check(battles > 0, 'battles were fought'); check(moved === tried, `the bars moved by keys: ${moved} of ${tried}; ${still.join(' | ')}`);
  for (const i of [0, 1, 2]) { for (const e of await P[i].run(() => window.ERRS || [])) fails.push(`${who(i)}: page error: ${e}`); if (SHOTS) await P[i].shot(`${SHOTS}/long-${RULES}-${i}.png`); }
  console.log(`${RULES}: ${t} turns, ${battles} battles, ${moved} bars by keys, ${Math.round((Date.now() - t0) / 100 / Math.max(1, t)) / 10} s a turn; digests ${end.map(v => v.digest.slice(0, 8)).join(' ')}${await P[0].run(() => HOAPI.G.over ? '; the game is over' : '')}`);
  for (const p of P) await p.end(); await b.close();
})().catch((e) => { fails.push(e.message); }).then(() => { for (const k of kids) k.kill(); console.log(fails.length ? fails.join('\n').slice(0, 3000) + `\n${fails.length} failed of ${n}` : `long online game ok: ${n} checks`); process.exit(fails.length ? 1 : 0); });
