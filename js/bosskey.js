// Spaceward Ho! web remake — the boss key, for every look (Jake, 9 Dec 2026; docs/archive/brief-boss-key.md, docs/hoedown.md).
// DOS 2.0's program has one: F10 turns the screen to a DOS prompt until a key is pressed (the DOS skin's own, always on: bossKey in js/skins/dos/ui.js).
// With Full Hoedown on, F10 in every other skin shows a plain desktop of the system the look is, with one dull spreadsheet open ("nothing to see here"),
// until a key, a click or a tap. The screens are the remake's own dress for the joke, not a release's. Phones have no F10: the Ho! menu has "Boss key" with
// Hoedown on. DOM and CSS only: no system bitmaps, no logos, system font stacks. HOBOSS.show(os?) shows one (the test tools pass an OS look's id).
(function (root) {
'use strict';
const FAM = { system6: 'mac', system7: 'mac', system75: 'mac', macos8: 'mac', macos9: 'mac', macosx: 'aqua', win95: 'win95', win31: 'win31', workbench: 'wb', palmos: 'palm',
  ios6: 'phone', ios10: 'phone', android4: 'phone', fireos: 'phone', android5: 'phone', dos: 'dos' };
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

// Generic glyphs, drawn here (24 x 24, a line each): nobody's icons, no files.
const GL = {
  Mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6.5L20.5 7"/>',
  Notes: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
  Clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2.5"/>',
  Calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M12 14h2M16 14h1M8 17h2M12 17h2"/>',
  Files: '<path d="M3 7a2 2 0 012-2h4l2 2.5h8a2 2 0 012 2V18a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
  Settings: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
  Camera: '<path d="M4 8h3l1.6-2.5h6.8L17 8h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z"/><circle cx="12" cy="13" r="3.6"/>',
  Maps: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0113 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  Photos: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M3.5 17l5-5 4 4 3-3 5 5"/>',
  Music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  Weather: '<path d="M7 18h10a4 4 0 00.5-8A5.5 5.5 0 006.8 9.6 4.2 4.2 0 007 18z"/>',
  Contacts: '<circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',
  Disk: '<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M6.5 14h6"/><circle cx="17" cy="14" r=".9"/>',
  Trash: '<path d="M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l1 14h9l1-14M10 10v7M14 10v7"/>',
  Edit: '<path d="M4 20l1-4L16.5 4.5l3 3L8 19z"/><path d="M14.5 6.5l3 3"/>',
  View: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  Help: '<circle cx="12" cy="12" r="9"/><path d="M9.3 9.5a2.8 2.8 0 015.3 1c0 2-2.6 2.2-2.6 4M12 17.5v.2"/>',
  Window: '<rect x="3" y="4.5" width="18" height="15" rx="1.5"/><path d="M3 9h18"/>',
  Phone: '<path d="M6 3.5h3l1.5 4-2 1.3a11 11 0 006.7 6.7l1.3-2 4 1.5v3a2 2 0 01-2 2C10.5 20 4 13.5 4 5.5a2 2 0 012-2z"/>',
  Web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
};
const glyph = (name) => { const e = root.document.createElement('i'); e.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (GL[name] || GL.Files) + '</svg>'; return e; };
const icons = (labels, cls) => labels.map(l => h('div', 'bk-ic ' + (cls || ''), null, [glyph(l), h('span', null, tl(l))]));
const win = (title, extra) => h('div', 'bk-win', null, [h('div', 'bk-title', null, [h('b', 'bk-g1'), h('b', 'bk-g2'), h('b', 'bk-g3'), h('span', null, title)]), h('div', 'bk-body', null, [sheet()]), extra]);
const bar = (names) => h('div', 'bk-menu', null, names.map(n => h('span', null, tl(n))));
function build(os) {
  const f = famOf(os), box = h('div', 'bk bk-' + f + ' bk-os-' + os);
  if (f === 'dos') { box.textContent = 'C:\\>'; return box; }
  const title = tl('Q3 budget');
  if (f === 'mac') box.append(bar(['File', 'Edit', 'View']), h('div', 'bk-desk', null, [win(title), h('div', 'bk-disk', null, [glyph('Disk'), h('span', null, tl('Disk'))]), h('div', 'bk-trash', null, [glyph('Trash'), h('span', null, tl('Trash'))])]));
  else if (f === 'aqua') box.append(bar(['File', 'Edit', 'View']), h('div', 'bk-desk', null, [win(title)]), h('div', 'bk-dock', null, ['Files', 'Mail', 'Web', 'Calendar', 'Music', 'Settings'].map(glyph)));
  else if (f === 'win95') box.append(h('div', 'bk-desk', null, [win(title), ...icons(['Files', 'Trash'], 'bk-left')]), h('div', 'bk-task', null, [h('button', 'bk-start', tl('Start')), h('span', 'bk-tsk', title), h('span', 'bk-clock', '9:41')]));
  else if (f === 'win31') box.append(h('div', 'bk-desk', null, [h('div', 'bk-win bk-grp', null, [h('div', 'bk-title', null, [h('span', null, tl('Files'))]), h('div', 'bk-body bk-icons', null, icons(['Files', 'Edit', 'View', 'Help', 'Window', 'Trash']))]), win(title)]));
  else if (f === 'wb') box.append(h('div', 'bk-menu', null, [h('span', null, tl('Window')), h('span', null, tl('Files')), h('span', null, tl('View'))]), h('div', 'bk-desk', null, [win(title), h('div', 'bk-disk', null, [glyph('Disk'), h('span', null, tl('Disk'))])]));
  else if (f === 'palm') box.append(h('div', 'bk-lcd', null, [h('div', 'bk-menu', null, [h('span', null, tl('Files')), h('span', null, '▾')]), h('div', 'bk-grid', null, icons(['Mail', 'Notes', 'Clock', 'Calendar', 'Files', 'Settings']))]));
  else if (f === 'phone') box.append(h('div', 'bk-status', null, [h('span', null, '9:41'), h('span', null, '▮▮▮')]), h('div', 'bk-grid', null, icons(['Mail', 'Notes', 'Clock', 'Calendar', 'Files', 'Settings', 'Camera', 'Maps', 'Photos', 'Music', 'Weather', 'Contacts'])), h('div', 'bk-dockp', null, ['Phone', 'Mail', 'Web', 'Music'].map(glyph)));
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
