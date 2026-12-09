// Spaceward Ho! web remake — the "homage" splash.
//
// Some versions in the remake aren't restorations of the originals: they're
// AI remakes. Before the original developer gave his blessing to bring the
// real Spaceward Ho! back, the remake's author asked AIs to rebuild the game
// from the manual alone, and to dress it in new skins, so it could be played
// at all. This file shows a short "play at your own risk" note whenever a
// player picks one of those rulesets or skins.
//
// It's self-contained, so the skins need no changes:
// - Rulesets: it watches the New Game window's Rules menu (any skin built on
//   the classic skin has one: form.newgame select[name=rules]). The note
//   shows when the window opens with such a ruleset already chosen, and
//   whenever the menu is set to one.
// - Skins: picking a skin reloads the page (HOSKINS.preview / switchTo in
//   js/skins.js). This file notes the pick before the reload and shows the
//   note once the new skin has loaded.
// The note uses the classic window's markup (.scrim .win .wtitle .wbody), so
// every skin dresses it in its own look. A "don't show this again" box
// remembers the choice (localStorage "ho5.homage.hide.<kind>.<id>").
//
// To add another homage, add an entry to RULES or SKINS below.
(function (root) {
'use strict';
const doc = root.document;
if (!doc) return;

const COMMON = 'This isn’t one of the original programs. Before the original developer gave his blessing to bring the real Spaceward Ho! back, the remake’s author asked AIs to rebuild the game from the Spaceward Ho! 5 manual alone, so it could be played at all while the originals weren’t available.';
const RULES = {
  claude: { name: 'Claude’s rules', by: 'Anthropic’s Claude' },
  gemini: { name: 'Gemini’s rules', by: 'Google’s Gemini' },
};
const SKINS = {
  cozy: { name: 'the Cozy western skin', by: 'Anthropic’s Claude', what: 'the 5.0.5 art, upscaled, in a western dress over the classic layout' },
  gemini: { name: 'the Tactical console skin', by: 'Google’s Gemini', what: 'a dark, vector-drawn tactical console over the classic layout' },
  // (the remake's first layout, once labelled 5.0.5: its own words, Jake's, 6 Dec 2026)
  classic: { name: 'the Classic layout', lines: [
    'This was Claude’s first attempt at making 5.0.5, without any screenshots of the original game to go by: the layout is the remake’s own, not 5.0.5’s.',
    'It’s an homage, not one of the original programs’ looks, so enjoy it at your own risk. For 5.0.5 as it looked, choose “5.0.5 (Mac OS 9 and X, 2003)”.',
  ] },
};
// (every string goes through HOUI.t: the rows are in js/ui-text.js; the names, "by" and "what" fill the %s of a sentence, each in the language first)
const tr = (s, ...a) => { let i = 0; return root.HOUI && root.HOUI.t ? root.HOUI.t(s, ...a) : s.replace(/%s/g, () => a[i++]); };
function text(kind, e) {
  if (kind === 'rules') return [
    tr(COMMON),
    tr('You’ve chosen %s, an AI remake by %s. It was written from the manual’s descriptions, with guesses for everything the manual doesn’t say: the numbers, the computer players, even the jokes.', tr(e.name), tr(e.by)),
    tr('It’s an homage, not a replacement, so play it at your own risk: it has been tested to play through to the end, but how much fun it is hasn’t been fully judged. For the real thing, choose one of the original versions.'),
  ];
  if (e.lines) return e.lines.map((l) => tr(l));
  return [
    tr('You’ve chosen %s, an AI-made look by %s: %s.', tr(e.name), tr(e.by), tr(e.what)),
    tr('It’s an homage, not one of the original programs’ looks, so enjoy it at your own risk. For the originals, choose one of the other skins.'),
  ];
}

const hidden = (kind, id) => { try { return root.localStorage.getItem(`ho5.homage.hide.${kind}.${id}`) === '1'; } catch (e) { return false; } };
const hide = (kind, id) => { try { root.localStorage.setItem(`ho5.homage.hide.${kind}.${id}`, '1'); } catch (e) {} };
let open = null;

function show(kind, id) {
  const e = (kind === 'rules' ? RULES : SKINS)[id];
  if (!e || hidden(kind, id) || open) return false;
  const mk = (tag, cls, txt) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const back = mk('div', 'scrim homage');
  back.style.zIndex = '1000';
  const win = mk('div', 'win mid');
  win.setAttribute('role', 'dialog'); win.setAttribute('aria-modal', 'true'); win.setAttribute('aria-label', tr('About this version'));
  const bar = mk('div', 'wtitle');
  const x = mk('button', 'close'); x.setAttribute('aria-label', tr('Close'));
  bar.append(x, mk('span', null, tr('An AI homage, not the original')));
  const body = mk('div', 'wbody');
  body.style.maxWidth = '34em';
  for (const t of text(kind, e)) body.append(mk('p', null, t));
  const lab = mk('label', 'chk');
  const box = mk('input'); box.type = 'checkbox';
  lab.append(box, mk('span', null, ' ' + tr('Don’t show this again for %s', tr(e.name))));
  const ok = mk('button', null, tr('Got it'));
  const row = mk('div'); row.style.cssText = 'display:flex;gap:12px;align-items:center;justify-content:space-between;margin-top:10px;flex-wrap:wrap';
  row.append(lab, ok);
  body.append(row);
  win.append(bar, body); back.append(win);
  const close = () => {
    if (box.checked) hide(kind, id);
    back.remove(); doc.removeEventListener('keydown', key, true); open = null;
  };
  // Escape closes this note, and only this note (not the window under it)
  const key = (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); ev.preventDefault(); close(); } };
  x.onclick = close; ok.onclick = close;
  back.addEventListener('click', (ev) => { if (ev.target === back) close(); });
  doc.addEventListener('keydown', key, true);
  doc.body.append(back);
  open = back;
  ok.focus();
  return true;
}

// rulesets: the New Game window's Rules menu
const RULESEL = 'form.newgame select[name=rules]';
doc.addEventListener('change', (ev) => { if (ev.target && ev.target.matches && ev.target.matches(RULESEL)) show('rules', ev.target.value); });
const seen = new WeakSet();
function watch() {
  new MutationObserver(() => {
    const s = doc.querySelector(RULESEL);
    if (s && !seen.has(s)) { seen.add(s); setTimeout(() => { if (s.isConnected) show('rules', s.value); }, 0); }
  }).observe(doc.body, { childList: true, subtree: true });
}

// skins: note the pick before the page reloads into it, then show it there
const PICK = 'ho5.homage.skin';
const S = root.HOSKINS;
if (S) {
  for (const fn of ['preview', 'switchTo']) {
    const f0 = S[fn];
    if (typeof f0 !== 'function') continue;
    S[fn] = function (id) { try { if (SKINS[id] && id !== S.current) root.sessionStorage.setItem(PICK, id); } catch (e) {} return f0.apply(this, arguments); };
  }
}
function afterLoad() {
  watch();
  let id = null;
  try { id = root.sessionStorage.getItem(PICK); root.sessionStorage.removeItem(PICK); } catch (e) {}
  if (id && S && id === S.current) setTimeout(() => show('skins', id), 400);
}
if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', afterLoad); else afterLoad();

root.HOHOMAGE = { show, RULES, SKINS };
})(this);
