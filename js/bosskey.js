// Spaceward Ho! web remake — the boss key, for every look (Jake, 9 Dec 2026; docs/archive/brief-boss-key.md, docs/hoedown.md).
// DOS 2.0's program has one: F10 turns the screen to a DOS prompt until a key is pressed (the DOS skin's own, always on: bossKey in js/skins/dos/ui.js).
// With Full Hoedown on, F10 in every other skin shows a plain desktop of the system the look is, with one dull spreadsheet open ("nothing to see here"),
// until a key, a click or a tap. The screens are the remake's own dress for the joke, not a release's. Phones have no F10: the Ho! menu has "Boss key" with
// Hoedown on. DOM and CSS only: no system bitmaps, no logos, system font stacks. HOBOSS.show(os?) shows one (the test tools pass an OS look's id).
(function (root) {
'use strict';
const FAM = { system6: 'mac', system7: 'mac', system75: 'mac', macos8: 'mac', macos9: 'mac', macosx: 'aqua', win95: 'win95', win31: 'win31', workbench: 'wb', palmos: 'palm',
  ios6: 'phone', ios10: 'phone', android4: 'phone', fireos: 'phone', dos: 'dos' };
const famOf = (os) => FAM[os] || 'browser';
const tl = (s) => (root.HOAPI && root.HOAPI.tl ? root.HOAPI.tl(s) : s);
const h = (tag, cls, text, kids) => { const e = root.document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; for (const k of kids || []) if (k) e.append(k); return e; };
const ROWS = [['Facilities', 41200, 39850], ['Training', 12000, 13480], ['Travel', 18500, 16210], ['Supplies', 7400, 7955], ['Printing', 3100, 2760]];
const num = (n) => n.toLocaleString('en-US');
function sheet() { // (the one dull document, in the game's language: the words through tl, the numbers the same in every language)
  const t = h('table', 'bk-sheet'), th = h('tr'); t.append(h('caption', null, tl('Q3 budget')));
  for (const w of ['Department', 'Planned', 'Actual', 'Variance']) th.append(h('th', null, tl(w))); t.append(th);
  let a = 0, b = 0;
  for (const [n, p, c] of ROWS) { a += p; b += c; const r = h('tr'); r.append(h('td', null, tl(n)), h('td', 'n', num(p)), h('td', 'n', num(c)), h('td', 'n', num(p - c))); t.append(r); }
  const r = h('tr', 'tot'); r.append(h('td', null, tl('Total')), h('td', 'n', num(a)), h('td', 'n', num(b)), h('td', 'n', num(a - b))); t.append(r);
  return t;
}
const icons = (labels, cls) => labels.map(l => h('div', 'bk-ic ' + (cls || ''), null, [h('i'), h('span', null, tl(l))]));
const win = (title, extra) => h('div', 'bk-win', null, [h('div', 'bk-title', null, [h('b', 'bk-g1'), h('b', 'bk-g2'), h('b', 'bk-g3'), h('span', null, title)]), h('div', 'bk-body', null, [sheet()]), extra]);
const bar = (names) => h('div', 'bk-menu', null, names.map(n => h('span', null, tl(n))));
function build(os) {
  const f = famOf(os), box = h('div', 'bk bk-' + f + ' bk-os-' + os);
  if (f === 'dos') { box.textContent = 'C:\\>'; return box; }
  const title = tl('Q3 budget');
  if (f === 'mac') box.append(bar(['File', 'Edit', 'View']), h('div', 'bk-desk', null, [win(title), h('div', 'bk-disk', null, [h('i'), h('span', null, tl('Disk'))]), h('div', 'bk-trash', null, [h('i'), h('span', null, tl('Trash'))])]));
  else if (f === 'aqua') box.append(bar(['File', 'Edit', 'View']), h('div', 'bk-desk', null, [win(title)]), h('div', 'bk-dock', null, [1, 2, 3, 4, 5, 6].map(() => h('i'))));
  else if (f === 'win95') box.append(h('div', 'bk-desk', null, [win(title), ...icons(['Files', 'Trash'], 'bk-left')]), h('div', 'bk-task', null, [h('button', 'bk-start', tl('Start')), h('span', 'bk-tsk', title), h('span', 'bk-clock', '9:41')]));
  else if (f === 'win31') box.append(h('div', 'bk-desk', null, [h('div', 'bk-win bk-grp', null, [h('div', 'bk-title', null, [h('span', null, tl('Files'))]), h('div', 'bk-body bk-icons', null, icons(['Files', 'Edit', 'View', 'Help', 'Window', 'Trash']))]), win(title)]));
  else if (f === 'wb') box.append(h('div', 'bk-menu', null, [h('span', null, tl('Window')), h('span', null, tl('Files')), h('span', null, tl('View'))]), h('div', 'bk-desk', null, [win(title), h('div', 'bk-disk', null, [h('i'), h('span', null, tl('Disk'))])]));
  else if (f === 'palm') box.append(h('div', 'bk-lcd', null, [h('div', 'bk-menu', null, [h('span', null, tl('Files')), h('span', null, '▾')]), h('div', 'bk-grid', null, icons(['Mail', 'Notes', 'Clock', 'Calendar', 'Files', 'Settings']))]));
  else if (f === 'phone') box.append(h('div', 'bk-status', null, [h('span', null, '9:41'), h('span', null, '▮▮▮')]), h('div', 'bk-grid', null, icons(['Mail', 'Notes', 'Clock', 'Calendar', 'Files', 'Settings', 'Camera', 'Maps', 'Photos', 'Music', 'Weather', 'Contacts'])), h('div', 'bk-dockp', null, [1, 2, 3, 4].map(() => h('i'))));
  else box.append(h('div', 'bk-tabs', null, [h('span', 'bk-tab', title)]), h('div', 'bk-tools', null, [h('b', null, '‹'), h('b', null, '›'), h('b', null, '⟳'), h('span', 'bk-url', 'intranet.example/budget')]), h('div', 'bk-page', null, [h('h1', null, title), sheet()]));
  return box;
}
let up = null;
function show(os) {
  if (up) return;
  const doc = root.document, was = doc.activeElement;
  const o = os || (root.HOSKINS && root.HOSKINS.os) || (doc.documentElement.dataset.os) || 'dos';
  up = h('div', 'bk-screen'); up.tabIndex = -1; up.setAttribute('role', 'dialog'); up.setAttribute('aria-label', tl('Q3 budget')); up.setAttribute('translate', 'no');
  up.append(build(o)); up.dataset.os = o; up.dataset.fam = famOf(o);
  const back = (ev) => { if (ev.type === 'keydown' && (ev.repeat || /^(Shift|Control|Alt|Meta)$/.test(ev.key))) return; ev.preventDefault(); ev.stopPropagation(); hide(); if (was && was.isConnected && was.focus) was.focus(); };
  up._back = back;
  setTimeout(() => { if (up) doc.addEventListener('keydown', back, true); }, 0);
  up.addEventListener('pointerdown', back);
  doc.body.append(up); up.focus();
}
function hide() { if (!up) return; root.document.removeEventListener('keydown', up._back, true); up.remove(); up = null; }
const on = () => !!(root.HOAPI && root.HOAPI.G && root.HO && root.HO.hoedown(root.HOAPI.G));
root.addEventListener('keydown', (e) => { // (the window, in the bubbling phase: the DOS skin's own F10 has taken the key, and says so, when it is the DOS look's)
  if (e.key !== 'F10' || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || up || !on()) return;
  e.preventDefault(); e.stopPropagation(); show();
});
root.HOBOSS = { show, hide, on, famOf, get up() { return !!up; } };
})(window);
