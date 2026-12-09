#!/usr/bin/env node
// The translation notice ("About the translations"; js/ui-text-notice.js, js/skins/classic/ui.js): in a clean browser per language and skin,
//   NODE_PATH=$(npm root -g) node tools/translation-notice.js [skin ...] [--port=8000]
// checks that it shows by itself at the title screen once (the paragraphs the switch asks for, in the language; the second only for fr, de, tr),
// that "Not now" closes it, that a reload does not show it again, that the Ho menu has "Translation notes…" in a game outside English and not in
// English, that it opens the window, and that its button opens a new issue titled [translation][code] with the label and both-language prompts.
// (the page does not show it by itself under automation: navigator.webdriver is set to false here so that it does)
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const PORT = (process.argv.find(a => a.startsWith('--port=')) || '--port=8000').slice(7), SKINS = process.argv.slice(2).filter(a => !a.startsWith('--')), LANGS = ['fr', 'de', 'tr', 'es'];
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', PORT], { cwd: process.cwd(), stdio: 'ignore' }); await sleep(800);
  const b = await chromium.launch(); let bad = 0;
  const fail = (m) => { bad++; console.log('  FAIL ' + m); };
  for (const skin of SKINS.length ? SKINS : ['classic', 'mac12']) {
    for (const lang of ['en', ...LANGS]) {
      const ctx = await b.newContext({ viewport: { width: 1100, height: 760 } });
      await ctx.addInitScript((l) => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); try { if (!localStorage.getItem('ho5.language') && l !== 'en') { localStorage.setItem('ho5.language', l); localStorage.setItem('ho5.language.at', String(Date.now())); } } catch (e) {} }, lang);
      const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
      await p.goto(`http://localhost:${PORT}/?skin=${skin}`); await p.waitForSelector('#tnew', { state: 'visible' }); await sleep(1900);
      const shown = await p.evaluate(() => { const n = document.querySelector('.shellnote'); return n ? { t: n.querySelector('h2').textContent, ps: [...n.querySelectorAll('p')].map(x => x.textContent), btns: [...n.querySelectorAll('.shellnote-ok')].map(x => x.textContent) } : null; });
      const D = lang === 'en' ? null : await p.evaluate((l) => ({ ...HOTRN.text[l], rev: HOTRN.reviewed[l] }), lang);
      if (lang === 'en') { if (shown) fail(`${skin} en: the notice showed in English`); }
      else if (!shown) fail(`${skin} ${lang}: no notice at the title screen`);
      else {
        const want = [D.first[D.rev ? 1 : 0], ...(D.second ? [D.second] : []), D.third];
        if (JSON.stringify(shown.ps) !== JSON.stringify(want)) fail(`${skin} ${lang}: paragraphs differ from js/ui-text-notice.js: ${JSON.stringify(shown.ps).slice(0, 120)}`);
        if (shown.ps.length !== (lang === 'es' ? 2 : 3)) fail(`${skin} ${lang}: ${shown.ps.length} paragraphs`);
        const tr = await p.evaluate(() => [HOUI.t('About the translations'), HOUI.t('Not now'), HOUI.t('Send a translation note')]);
        if (shown.t !== tr[0] || shown.btns[0] !== tr[1] || shown.btns[1] !== tr[2]) fail(`${skin} ${lang}: title or buttons not in the language: ${JSON.stringify([shown.t, shown.btns])}`);
        if (tr[0] === 'About the translations') fail(`${skin} ${lang}: title is English`);
        await p.click('.shellnote .shellnote-ok.quiet'); await sleep(200);
        if (await p.$('.shellnote')) fail(`${skin} ${lang}: Not now left the notice open`);
        await p.reload(); await p.waitForSelector('#tnew', { state: 'visible' }); await sleep(1900);
        if (await p.$('.shellnote')) fail(`${skin} ${lang}: the notice showed again after a reload`);
      }
      // a game: the menu item
      await p.click('#tnew'); await sleep(700);
      await p.evaluate((l) => { const s = document.querySelector('form.newgame select[name=language]'); if (s) { s.value = l; s.dispatchEvent(new Event('change', { bubbles: true })); } }, lang);
      await p.evaluate(() => document.querySelector('form.newgame button[type=submit]').click()); await sleep(1500);
      for (let i = 0; i < 4; i++) { await p.evaluate(() => { const x = [...document.querySelectorAll('.scrim button, .win button')].find(x => x.offsetParent && /^(ok|enter|start|tamam|aceptar|valider|weiter|ok, ok)/i.test(x.textContent.trim())); x && x.click(); }); await sleep(400); }
      await sleep(1200); const gameNote = await p.$('.shellnote'); if (gameNote) { await p.click('.shellnote .shellnote-ok.quiet'); await sleep(150); }
      const inGame = await p.evaluate(() => !!(window.HOAPI && HOAPI.G)); if (!inGame) { fail(`${skin} ${lang}: no game started`); await ctx.close(); continue; }
      const gl = await p.evaluate(() => HOUI.lang); // (a version with no French, such as Mac 1.0, Cozy and Gemini, plays in English whatever the title screen's language: no item there)
      const RE = /translation notes|notes de traduction|übersetzungshinweise|çeviri notları|notas de traducción/i;
      let has = false; const nb = await p.$$eval('#menubar .mbtn, #menubar .logo', (l) => l.length);
      for (let k = 0; k < nb && !has; k++) { // (the skin's menus: the Ho! one is the logo, or, where the look has none, the last one's end)
        const ok = await p.evaluate((k) => { const x = document.querySelectorAll('#menubar .mbtn, #menubar .logo')[k]; if (!x) return false; x.click(); return true; }, k); if (!ok) continue; await sleep(250);
        const items = await p.evaluate(() => [...document.querySelectorAll('.dropdown.open [role=menuitem]')].map(x => x.textContent.trim()));
        has = items.some(t => RE.test(t)); if (!has) await p.evaluate(() => document.body.click());
      }
      if (gl === 'en' && has) fail(`${skin} ${lang}: "Translation notes…" is in the Ho menu`);
      if (gl !== 'en' && !has) fail(`${skin} ${lang}: no "Translation notes…" in any menu`);
      if (gl !== 'en' && has) {
        await p.evaluate(() => { const x = [...document.querySelectorAll('.dropdown.open [role=menuitem]')].find(t => /translation notes|notes de traduction|übersetzungshinweise|çeviri notları|notas de traducción/i.test(t.textContent)); x.click(); }); await sleep(300);
        if (!await p.$('.shellnote')) fail(`${skin} ${lang}: the menu item opened no window`);
        else {
          const popup = p.waitForEvent('popup', { timeout: 3000 }).catch(() => null);
          await p.click('.shellnote .shellnote-ok:last-child'); const pu = await popup;
          if (!pu) fail(`${skin} ${lang}: the button opened no new tab`); const url = await p.evaluate(() => HOAPI.translationUrl()); // (the new tab's own address is not readable: noopener and no network)
          const u = new URL(url), q = u.searchParams;
          if (q.get('title') !== `[translation][${lang}] `) fail(`${skin} ${lang}: issue title ${JSON.stringify(q.get('title'))}`);
          if (q.get('labels') !== 'translation') fail(`${skin} ${lang}: issue label ${q.get('labels')}`);
          const body = q.get('body') || ''; if (!body.includes('The text you suggest') || !body.includes(D.ask[2]) || !body.includes(`Interface language: ${lang}`)) fail(`${skin} ${lang}: issue body lacks the prompts in both languages`);
          if (pu) await pu.close();
        }
      }
      if (errs.length) fail(`${skin} ${lang}: page errors ${errs.join('; ').slice(0, 160)}`);
      console.log(`${bad ? '' : 'ok   '}${skin} ${lang}`); await ctx.close();
    }
  }
  await b.close(); srv.kill(); console.log(bad ? `${bad} problem(s)` : 'ok'); process.exit(bad ? 1 : 0);
})();
