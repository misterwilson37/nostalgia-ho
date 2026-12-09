#!/usr/bin/env node
// The AI homage note (js/homage.js) in every language: for each language, opens the note for each AI-made ruleset and skin (HOHOMAGE.show) and checks that nothing is left
// in English or as a bare %s, and that the English one is the English sentence. Run: NODE_PATH=$(npm root -g) node tools/homage-lang.js [--port=8000]
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const PORT = (process.argv.find(a => a.startsWith('--port=')) || '--port=8000').slice(7), CASES = [['rules', 'claude'], ['rules', 'gemini'], ['skins', 'cozy'], ['skins', 'gemini'], ['skins', 'classic']];
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', PORT], { cwd: process.cwd(), stdio: 'ignore' }); await sleep(800);
  const b = await chromium.launch(); let bad = 0; const fail = (m) => { bad++; console.log('  FAIL ' + m); };
  const seen = {};
  for (const lang of ['en', 'fr', 'de', 'tr', 'es']) {
    const ctx = await b.newContext({ viewport: { width: 1000, height: 700 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`http://localhost:${PORT}/?skin=classic`); await p.waitForSelector('#tnew', { state: 'visible' }); await sleep(400);
    for (const [kind, id] of CASES) {
      const got = await p.evaluate(([l, k, i]) => { HOUI.set(l); document.querySelectorAll('.homage').forEach(n => n.remove()); HOHOMAGE.show(k, i); const n = document.querySelector('.homage');
        if (!n) return null; const r = { title: n.querySelector('.wtitle span').textContent, ps: [...n.querySelectorAll('.wbody p')].map(x => x.textContent), chk: n.querySelector('label.chk').textContent.trim(), ok: n.querySelector('.wbody button').textContent, aria: n.querySelector('.win').getAttribute('aria-label') };
        n.remove(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); return r; }, [lang, kind, id]);
      if (!got) { fail(`${lang} ${kind} ${id}: no note`); continue; }
      const all = [got.title, ...got.ps, got.chk, got.ok, got.aria];
      if (all.some(t => /%[sd]/.test(t))) fail(`${lang} ${kind} ${id}: a %s left: ${all.find(t => /%[sd]/.test(t)).slice(0, 80)}`);
      const key = kind + id; if (lang === 'en') seen[key] = all;
      else all.forEach((t, i) => { if (t === seen[key][i] && !/^(Claude|Gemini)/.test(t)) fail(`${lang} ${kind} ${id}: part ${i} is in English: ${t.slice(0, 70)}`); });
      if (lang === 'en' && !got.ps[0].startsWith(id === 'classic' ? 'This was Claude' : kind === 'rules' ? 'This isn’t one of the original programs' : 'You’ve chosen')) fail(`en ${kind} ${id}: not the English sentence`);
    }
    if (errs.length) fail(`${lang}: page errors ${errs.join('; ').slice(0, 160)}`);
    console.log(`${bad ? '' : 'ok   '}${lang}`); await ctx.close();
  }
  await b.close(); srv.kill(); console.log(bad ? `${bad} problem(s)` : 'ok'); process.exit(bad ? 1 : 0);
})();
