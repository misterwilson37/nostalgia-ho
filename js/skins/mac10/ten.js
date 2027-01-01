// Spaceward Ho! web remake — the Mac 1.0 skin's own parts (see js/skins/mac10/ui.js, which loads this before js/skins/mac12/ui.js).
//
// Everything here is drawn from the 1990 manual's figures (printed at about 1.67 times the Mac's pixels: Geneva 9 star names and menu
// items of 16 measure so). Page numbers are the manual's. What the manual doesn't show stays 1.2's (docs/mac10-skin.md).
// mac12/ui.js calls HOMAC10_BUILD with its drawing tools (K) and puts what it returns in place of its own hooks.
(function () {
'use strict';
const DIR = 'assets/skins/mac10/sprites/';
const PIC = {};
// (tools/skins/mac10_icons.py: read from the 300 dpi scans pixel for pixel; bad1-bad9 the bad guys, the manual's first)
for (const n of ['colony', 'explored', 'unexplored', 'red', 'nova', 'wreck'].concat([...Array(19).keys()].flatMap(i => ['bad' + (i + 1), 'gal' + (i + 1)]))) for (const s of ['', '-sel']) { const im = new Image(); im.src = DIR + 'm10' + n + s + '.png'; PIC[n + s] = im; }
{ const im = new Image(); im.src = DIR + 'm10fleet.png'; PIC.fleet = im; }
// the ships (tools/skins/mac10_ships.py: the remake's own, in the manual's manner; 1.0's manual shows none)
for (const n of ['scout', 'fighter', 'colony', 'satellite', 'tanker', 'dread', 'bio', 'decoy']) { const im = new Image(); im.src = DIR + 'm10ship-' + n + '.png'; PIC['ship-' + n] = im; }
{ const im = new Image(); im.src = DIR + 'm10halo.png'; PIC.halo = im; }
const COVER = new Image(); COVER.src = DIR + 'cover.png';
// which windows are closed (a window's close box, the Windows menu), kept for the next game as the program kept them ("Spaceward Ho!
// automatically saves your window configuration when you quit and restores it the next time you play", p. 6)
const WINS = ['budget', 'planet', 'tech', 'report', 'help'];
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const closed = new Set((store.get('ho5.mac10.closed') || '').split(',').filter(Boolean));
let hideAll = false; // (Hide Floating Windows, ⌘W: every window but the map, until chosen again)
const saveClosed = () => store.set('ho5.mac10.closed', [...closed].join(','));
const shown = (k) => !hideAll && !closed.has(k);
let SOME = false; // the Budget Window's "all" / "some" (p. 15)
let BTOP = 0, FTOP = 0; // the Budget Window's and the Planet Window's fleet list's scroll
let HELP = 'This is the help window. Move the mouse on top of something to learn about it.'; // (p. 7, as the figure has it)

// where the manual came from (js/ui-text.js has it in every language)
const SOURCE = 'Its manual was provided by PC Games Vault (pcgamesvault.com).';
window.HOMAC10_BUILD = (K) => {
  const { A, G, H } = K;
  // 1.0 was English only: its own windows and dialogs show in an English game; in another language the 1.2 skin's (its French, 1.2F's own
  // words; the others, the remake's), as the 1.2 skin keeps its windows to 1.2's languages. The map's pictures and the menus are 1.0's in every
  // language (the menus' words through js/ui-text.js)
  // (every language since 26 Dec 2026, Crossover 48: the words through js/ui-text.js, L10 below and loc() inside K.raw and K.qdCanvas; until then
  // German, Turkish and Spanish got the 1.2 look's windows, and French 1.0's English)
  const en = () => true;
  const L10 = (t, ...x) => A().tl(t, ...x);
  const ME = () => A().ME;
  const redraw = () => { const a = A(); if (a && a.G) { a.renderPanel(); a.draw(); } };
  const nice = (n) => K.nice(n);
  const money = (n) => (n < 0 ? '-$' : '$') + nice(Math.abs(n));

  // ---------- the Star Map (pp. 8-11) ----------
  // Four kinds of star, each a 32 x 32 icon (tools/skins/mac10_icons.py): yours ("the planets that look like good guys": the cowboy hat), one
  // explored and nobody's, one never seen ("?"), and an enemy's ("Any planet you lose a battle at becomes an enemy planet ... Enemy planets look
  // like a wide variety of bad guys"). 1.0 took ten players, so nine rivals at most, and each has its own bad guy: the first rival the manual's
  // bandit in Jake's bowler, the second the manual's bandit as printed, the rest the remake's own (tools/skins/mac10_icons.py); a star where a
  // battle was seen and whose owner isn't known, the first. A selected star "looks funny": all of it inverted inside its outline, its name in
  // bold (Nasl, p. 9). A dot at its top right when a fleet is there (Adhara, p. 10); a circle round it when it has satellites (p. 8).
  // (the look arrives as the skin's picture number, the DOS game's scheme that 1.2 uses: 1000-1003 and 1100, 1500-1603 yours, 1004-1006 and
  // 1010-1011 explored, 1007 and 1008 never seen, 1009 a battle seen there, 2000 on someone else's)
  const kind = (look) => {
    const b = String(look.base || ''), n = +(/(\d{4})$/.exec(b) || [])[1];
    if (b === 'unknown' || b === 'soon' || n === 1007 || n === 1008) return 'unexplored';
    if (n >= 2000) return badOf((n - 2000) % 500, n >= 2500);
    if (look.hat && look.hat.startsWith('bad')) { const [fc, fm] = look.hat.slice(3).split('_'); return badOf(+fc, fm === '1'); }
    if (b === 'battle' || n === 1009) return 'bad1';
    if (look.hat || (n >= 1000 && n <= 1003) || (n >= 1100 && n < 1200) || (n >= 1500 && n < 1700)) return 'colony';
    return 'explored';
  };
  // a rival's bad guy by its place among the rivals (slot order), from its face number: the manual's bandit first; 1.0's ten players need
  // nine, later rulesets' twenty nineteen; a woman rival (later rulesets have them) a bad gal (tools/skins/mac10_icons.py)
  function badFor(o) { const g = G(), i = g.players.filter(p => p.id !== ME()).indexOf(o); return (o.female ? 'gal' : 'bad') + ((Math.max(0, i) % 19) + 1); }
  function badOf(face, female) {
    const g = G(), rivals = g ? g.players.filter(p => p.id !== ME()) : [];
    let i = rivals.findIndex(p => (p.face || 0) % 20 === face % 20 && !!p.female === !!female); if (i < 0) i = rivals.findIndex(p => (p.face || 0) % 20 === face % 20);
    return (female ? 'gal' : 'bad') + ((Math.max(0, i) % 19) + 1);
  }
  function drawStar(cx, i) {
    if (!K.own()) return false;
    const a = A(), g = i.G, s = i.s, u = i.view.s / 2, zi = K.zoomIdx(i.view.s);
    const look = a.starLook ? a.starLook(s.id) : i.look;
    // the smallest zoom: a dot ("A lot of detail is lost when you zoom out all the way", p. 37), as 1.2's
    if (zi === 0) { cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(i.x, i.y, 2.5, 0, Math.PI * 2); cx.fill(); return 'all'; }
    let k = kind(look || {});
    // (the rival as this player knows the star's owner)
    // a later ruleset's nova (1.0 had none: tools/skins/mac10_icons.py): turning red (10-209), going nova this turn, the wreck after
    { const kn = H().know(g, a.me(), s.id), nv = (s.owner === ME() ? s : kn || {}).nova || 0;
      if (nv >= 10 && nv < 210) k = 'red'; else if (nv >= 210) k = nv >= g.year ? 'nova' : 'wreck'; }
    if (/^(bad|gal)/.test(k)) { const kn = H().know(g, a.me(), s.id), o = kn && kn.owner >= 0 && kn.owner !== ME() ? g.players[kn.owner] : null; if (o) k = badFor(o); }
    const d = u >= 17 ? 32 * Math.max(1, u / 17) : 16, im = PIC[k + (i.sel ? '-sel' : '')];
    cx.save(); cx.imageSmoothingEnabled = false;
    if (im && im.complete && im.naturalWidth) cx.drawImage(im, Math.round(i.x - d / 2), Math.round(i.y - d / 2), d, d);
    const f = d / 32;
    // satellites: a circle round it
    if (g.fleets.some(fl => fl.star === s.id && fl.sat && fl.to == null && (fl.owner === i.ME || s.owner === i.ME))) {
      cx.strokeStyle = '#fff'; cx.lineWidth = 1; cx.beginPath(); cx.arc(Math.round(i.x) + 0.5, Math.round(i.y) + 0.5, 14.5 * f + 2, 0, Math.PI * 2); cx.stroke();
    }
    // a fleet there (yours; or anyone's at your colony)
    // (measured on Adhara: its top left 16 right of the planet's middle, 20 above it)
    if (g.fleets.some(fl => fl.star === s.id && fl.to == null && !fl.sat && (fl.owner === i.ME || s.owner === i.ME)) && PIC.fleet.complete) cx.drawImage(PIC.fleet, Math.round(i.x + 16 * f), Math.round(i.y - 20 * f), 5 * Math.max(1, f), 5 * Math.max(1, f));
    // its name under it, white Geneva 9, from the second zoom on (1.2's rule)
    // (the name's baseline 14 under the picture, which is 23 high: the middle + 25 at the largest zoom, Mizar and Nasl on p. 9; bold when selected)
    cx.font = i.sel ? K.G9B : K.G9; cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic';
    if (zi === 1) cx.letterSpacing = '-1px';
    cx.fillText(s.name, Math.round(i.x), Math.round(i.y + (u >= 17 ? 25 * f : 14)));
    cx.letterSpacing = '0px'; cx.restore();
    return 'all';
  }
  // what the Help Window says of a star under the pointer: the manual's own sentences for each kind (pp. 8-11)
  const STAR_HELP = {
    colony: 'This is a planet where you have established a colony. Your colonies are the planets that look like good guys.',
    explored: 'This is a planet that you’ve explored recently, but have not established a colony at.',
    unexplored: 'This is a planet that you’ve never been to, or that you haven’t been to for a long time.',
    enemy: 'Any planet you lose a battle at becomes an enemy planet.',
  };

  // ---------- the windows ----------
  // a windoid: 1.2's title bar (11 rows dotted round a close box, no title: the figures on pp. 7-18 have the same) over its body; the close box
  // closes it (the Windows menu opens it again)
  // The bars without a mouse (the remake's own, as the 3.0.1 looks' keyBars301 in js/skins/mac12/ui.js; nothing to see but the ring round the
  // one that has the keyboard; 25 Dec 2026, CROSSOVER 38): a slider over each bar a window's canvas lists in its data-bars, which a screen
  // reader speaks. An arrow presses the bar a twentieth of its length further on and lets go there, so the window's own drag code sets it,
  // by the program's rule for a drag, and the game is saved and drawn afresh; the bar keeps the keyboard. page(d): Page Up and Down, where
  // more bars than show (the Budget Window's colonies).
  function keys10(c, id, page) {
    const L = JSON.parse(c.dataset.bars || '[]'); if (!L.length) return c;
    const W = +c.dataset.w, H1 = +c.dataset.h, a = A(), wrap = a.el('div', { class: 'kw10' }, c);
    const back = (i) => requestAnimationFrame(() => { const all = document.querySelectorAll(`[data-kbar10^="${id}:"]`), n = document.querySelector(`[data-kbar10="${id}:${i}"]`) || all[all.length - 1]; if (n) n.focus({ preventScroll: true }); });
    L.forEach((b, i) => {
      const pct = Math.round(b.frac * 100), n = a.el('div', { class: 'kb10', role: 'slider', tabindex: 0, 'data-kbar10': id + ':' + i, 'aria-label': b.label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct, 'aria-valuetext': pct + '%', 'aria-orientation': b.vert ? 'vertical' : 'horizontal',
        style: `left:${100 * (b.x - 2) / W}%;top:${100 * (b.y - 2) / H1}%;width:${100 * (b.w + 4) / W}%;height:${100 * (b.h + 4) / H1}%` });
      n.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const d = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05 }[e.key], pg = { PageDown: 1, PageUp: -1 }[e.key];
        if (pg && page) { e.preventDefault(); e.stopPropagation(); page(pg); a.renderPanel(); back(i); return; }
        if (d == null) return;
        e.preventDefault(); e.stopPropagation();
        const f = Math.max(0, Math.min(1, b.frac + d)), cv = wrap.querySelector('canvas') || c, r = cv.getBoundingClientRect();
        // (the Budget Window's bars start a pixel right of its axis, from which it measures; the vertical bars measure from the top, floored)
        const h = b.vert ? b.x + b.w / 2 : b.x - 1 + f * b.w, v = b.vert ? b.y + b.h * (1 - f) + 0.01 : b.y + b.h / 2;
        const at = { clientX: r.left + h * r.width / W, clientY: r.top + v * r.height / H1, bubbles: true, button: 0, buttons: 1, isPrimary: true, pointerId: 1 };
        cv.dispatchEvent(new PointerEvent('pointerdown', at)); window.dispatchEvent(new PointerEvent('pointerup', Object.assign({}, at, { buttons: 0 })));
        back(i);
      });
      wrap.append(n);
    });
    return wrap;
  }
  function windoid(key, w, body, label) {
    const a = A(), tb = K.titleBar12(w);
    tb.addEventListener('click', (e) => { const r = tb.getBoundingClientRect(), x = (e.clientX - r.left) * w / r.width; if (x >= 5 && x <= 16) { closed.add(key); saveClosed(); redraw(); } });
    const box = a.el('section', { class: 'box win10 w10-' + key, style: `width:${w}px`, 'aria-label': label }, tb, body);
    box.hidden = !shown(key);
    if (a.winDrag) a.winDrag(box, tb, 'mac1.0.' + key); // (1.0's windows floated where the player put them, docs/mac10-skin.md: moved by the title bar and kept there; classic ui.js winDrag)
    return box;
  }

  // The Budget Window (pp. 13-15; the figure is 283 x 128): on the left "Current Year : 2020", "Current Resources :" with Money and Metal,
  // "Income Last Turn :" with ΔMoney and ΔMetal; "(done)" after the year once you have ended a turn in a game of several humans. On the right
  // the bars from 150: the heading "0", "all" (or "some") and "100", a rule under it, a row of 16 a slot from 19 (Savings, the colonies, Tech),
  // the name right-aligned at 146, the bar 11 high from the row's 3rd pixel, 100 pixels for 100%; a colony losing money has the black line at what
  // keeps it alive (p. 24); the scroll bar at the right edge. A click or a drag on a bar sets it, the others making room in proportion; a click
  // on a star's name selects it and brings the map to it, a double click opens its Planet Window; a click on "all" / "some" shows only what
  // you spend money on, or must (p. 15).
  let PB = {}; // (the panel's budget entries, B.ents, from the last drawing)
  function budget10() {
    const a = A(), g = G(), p = a.me(), rs = H().rules(g), Wd = 283, HT = 117, x0 = 150, L = 100;
    const q = K.qdCanvas(Wd, HT, 'Budget Window');
    const humans = g.players.filter(pl => pl.human).length, done = humans > 1 && (g.done || []).includes(ME());
    q.text(L10('Current Year : %s', g.year) + (done ? ' ' + L10('(done)') : ''), 4, 14, K.G9, { max: 140 });
    q.text('Current Resources:', 4, 29, K.G9, { max: 140 });
    q.text(L10('Money : %s', money(p.savings)), 9, 38, K.G9, { max: 136 });
    q.text(L10('Metal:  %s', nice(p.metal)), 9, 47, K.G9, { max: 136 });
    q.text('Income Last Turn:', 4, 65, K.G9, { max: 140 });
    const chg = p.chg || {};
    q.text(L10('ΔMoney : %s', money(chg.money || 0)), 9, 74, K.G9, { max: 136 });
    q.text(L10('ΔMetal:  %s', nice(chg.metal || 0)), 9, 83, K.G9, { max: 136 });
    // (a later ruleset's interest, 2.0 on: the remake's own line; 1.0 paid none)
    if (!H().rules(g).noInterest && p.lastInterest) q.text(L10('Interest:  %s', money(p.lastInterest)), 9, 98, K.G9, { max: 136 });
    // the bars
    q.text('0', x0 + 1, 12); q.text(SOME ? 'some' : 'all', 0, 12, K.G9, { center: x0 + L / 2 }); q.text('100', 0, 12, K.G9, { right: x0 + L });
    q.hline(x0, 265, 16); q.vline(x0, 16, HT);
    const ents = PB.ents || [];
    const cols = ents.filter(e => e.star != null), home = p.homeStar;
    const homeFirst = cols.filter(e => e.star === home).concat(cols.filter(e => e.star !== home));
    let slots = ents.filter(e => e.key === 'savings').concat(homeFirst, ents.filter(e => e.key === 'tech'));
    const losing = (st) => !!(st && (st.oInc != null ? st.oInc : H().planetIncome(g, p, st)) < 0);
    if (SOME) slots = slots.filter(e => e.key === 'savings' || e.key === 'tech' || e.get() > 0.0005 || losing(g.stars[e.star]));
    const rows = Math.trunc((HT - 19) / 16);
    BTOP = Math.max(0, Math.min(BTOP, slots.length - rows));
    const x = q.x, tb = [];
    slots.slice(BTOP, BTOP + rows).forEach((e, r) => {
      const y = 19 + 16 * r, pm = Math.round(e.get() * 1000), len = Math.min(L, Math.round(pm * L / 1000)), st = e.star != null ? g.stars[e.star] : null;
      x.fillStyle = '#000'; x.fillRect(x0 + 1, y + 3, len, 11);
      if (st && losing(st)) { const mn = rs.minShare ? rs.minShare(g, p, st.id) : 0; q.vline(x0 + 1 + Math.min(L, Math.round(mn * L / 1000)), y + 3, y + 16); }
      const name = e.key === 'savings' ? 'Savings' : e.key === 'tech' ? 'Tech' : st.name;
      q.text(name, 0, y + 13, K.G9, { right: 146 });
      tb.push({ x: x0 + 1, y: y + 3, w: L, h: 11, vert: false, frac: len / L, label: name });
    });
    K.drawBar(x, 265, 0, true, HT, 16, { on: true, value: BTOP, max: Math.max(0, slots.length - rows) });
    q.c.dataset.help = 'budget';
    q.c.dataset.bars = JSON.stringify(tb); q.c.dataset.w = String(Wd); q.c.dataset.h = String(HT); // (where the bars are, in the window's pixels: tools/real-play.js)
    q.c.style.touchAction = 'none';
    q.c.addEventListener('dblclick', (ev) => { const pt = q.at(ev); if (pt.h >= x0 || pt.v < 16) return; const e = slots[BTOP + Math.floor((pt.v - 19) / 16)]; if (e && e.star != null) { closed.delete('planet'); hideAll = false; saveClosed(); a.UI.sel = e.star; redraw(); } });
    q.c.addEventListener('pointerdown', (ev) => {
      const pt = q.at(ev), v = pt.v;
      if (pt.h >= 265) { if (v < 16) BTOP--; else if (v >= HT - 16) BTOP++; else BTOP += v < HT / 2 ? -rows : rows; a.renderPanel(); return; }
      if (v < 16) { if (pt.h >= x0 + 30 && pt.h < x0 + 70) { SOME = !SOME; BTOP = 0; a.renderPanel(); } return; }
      if (pt.h < x0 - 60) return;
      const e = slots[BTOP + Math.floor((v - 19) / 16)]; if (!e) return;
      if (pt.h < x0) { if (e.key === 'tech') { closed.delete('tech'); hideAll = false; saveClosed(); a.renderPanel(); } else if (e.star != null) { a.UI.sel = e.star; if (a.centerOn) a.centerOn(e.star); redraw(); } return; }
      ev.preventDefault();
      const lk = rs.barLocked ? rs.barLocked(g, p, e.key) : null; if (lk) { a.beep(); return; }
      // (each move from the shares as the last move left them, as 1.2's DoHBarClick does)
      const set = (e2) => {
        const f = Math.max(0, Math.min(1, (q.at(e2).h - x0) / L)), pm = H().barDragPm(g, H().BAR_SCALES.linear, f); // (in the bar's whole pixels, rs.barPixels: Crossover 45)
        if (rs.dragShare) { const b = p.budget; const r = rs.dragShare(g, p, e.key, pm); if (r) { if (r.tech != null) b.tech = r.tech / 1000; if (r.savings != null) b.savings = r.savings / 1000; for (const k in r.col || {}) b.col[k] = r.col[k] / 1000; } }
        else e.set(pm / 1000);
        const c = budgetBox(); box.replaceWith(c); box = c;
      };
      const up = (e2) => { window.removeEventListener('pointermove', set); window.removeEventListener('pointerup', up); set(e2); a.save(); a.renderPanel(); };
      window.addEventListener('pointermove', set); window.addEventListener('pointerup', up); set(ev);
    });
    K.wheel12(q.c, (n) => { BTOP += n; a.renderPanel(); }, () => slots.length > rows);
    let box = q.c;
    return q.c;
  }
  const budgetBox = () => budget10();

  // The Planet Window (pp. 16-17; the figure is 247 x 113): the star's name and its place "(20,14)", "Income: $20,370" under them; the bars
  // Trrfmg, Mining and Ships (1.2's DrawVBarControl: 18 wide, 9 apart, 50 high, the axis at 31 with "100" and "0" beside it, the names under
  // them, the middle one a row lower); on the right Population, Temperature, Gravity and "Metal Est." with their figures right-aligned at
  // 242; under them a list box (137..242, 47..101) of the fleets here, with its scroll bar. A star not yours shows what you know of it.
  function planet10() {
    const a = A(), g = G(), p = a.me(), s = a.UI.sel != null ? g.stars[a.UI.sel] : null, Wd = 247, HT = 105;
    const q = K.qdCanvas(Wd, HT, s ? s.name : 'Planet Window');
    q.c.dataset.w = String(Wd); q.c.dataset.h = String(HT);
    q.c.dataset.help = 'planet';
    if (!s) return q.c;
    const k = H().know(g, p, s.id), mineS = s.owner === ME();
    q.text(s.name, 3, 12); q.text(`(${Math.round(s.x)},${Math.round(s.y)})`, 54, 12);
    // (a name squeezed only as far as its figure needs: Turkish "Tahmini metâl:" had lost its space in 62 pixels; 1 Jan 2027, Crossover 79)
    const R = (lbl, val, v) => { q.text(lbl, 138, v, K.G9, { max: Math.max(62, 242 - 138 - q.width(val, K.G9) - 4) }); q.text(val, 0, v, K.G9, { right: 242 }); };
    if (mineS || k.explored) {
      const src = mineS ? s : k;
      if (mineS) q.text(L10('Income: %s', money(Math.round(H().planetIncome(g, p, s)))), 33, 23, K.G9, { max: 100 });
      R('Population:', nice(H().popNum(g, mineS ? s.pop : (k.pop || 0))), 12);
      const t = H().seenT ? H().seenT(p, src) : src.temp;
      R('Temperature:', a.degF ? a.degF(t) : `${(+t).toFixed(1)}°F`, 22);
      R('Gravity:', `${(+src.g).toFixed(2)}G`, 31);
      R('Metal Est.:', nice(Math.round(src.metal || 0)), 41);
    } else q.text('Unexplored.', 138, 12);
    if (mineS) {
      const vals = K.colonyBars(s, p), names = ['Trrfmg', 'Mining', 'Ships'];
      const lin = (v) => Math.trunc(50 * v / 1000);
      // (no ticks on the axis in the figure: those vbars draws are painted out)
      const draw = () => { q.rect(0, 26, 136, 105, '#fff'); K.vbars(q, 31, 29, K.colonyBars(s, p), 2, names, lin); q.rect(29, 29, 31, 79, '#fff'); q.text('100', 10, 34); q.text('0', 21, 80); };
      draw();
      q.c.dataset.bars = JSON.stringify(K.colonyBars(s, p).map((v, i) => ({ x: 40 + 27 * i, y: 29, w: 18, h: 50, vert: true, frac: Math.max(0, v) / 1000, label: names[i] })).filter((b, i) => K.colonyBars(s, p)[i] >= 0));
      q.c.dataset.w = String(Wd); q.c.dataset.h = String(HT);
      const rsC = H().rules(g); K.dragBars(q, 31, 29, () => K.colonyBars(s, p), 2, (v, end) => { if (v) { if (!rsC.dragColonyBar) K.setColonyBars(s, v); draw(); } if (end) { a.save(); a.renderPanel(); } }, (px) => px * 20, null, rsC.dragColonyBar ? (i, v) => rsC.dragColonyBar(g, p, s, i, v) : null);
      q.c.addEventListener('dblclick', () => a.openBuild(s.id));
    }
    // the fleets here: a list box, a row of 12 a fleet, the selected one inverted, each "Fleet 1", "Fleet 2" as the Organize Fleets dialog
    // names them (p. 23)
    const here = a.fleetOrder ? a.fleetOrder(g.fleets.filter(f => f.star === s.id && f.to == null && f.owner === ME())) : [];
    const rows = 4;
    FTOP = Math.max(0, Math.min(FTOP, here.length - rows));
    q.x.strokeStyle = '#000'; q.x.lineWidth = 1; q.x.strokeRect(137.5, 47.5, 105, 54);
    here.slice(FTOP, FTOP + rows).forEach((f, i) => {
      const top = 49 + 12 * i, t = `Fleet ${FTOP + i + 1}`;
      q.x.save(); q.x.beginPath(); q.x.rect(138, top, 88, 12); q.x.clip(); q.text(t, 140, top + 10); q.x.restore();
      if (f.id === a.UI.selFleet) { q.x.globalCompositeOperation = 'difference'; q.rect(138, top, 226, top + 12, '#fff'); q.x.globalCompositeOperation = 'source-over'; }
    });
    K.drawBar(q.x, 226, 47, true, 55, 16, { on: true, value: FTOP, max: Math.max(0, here.length - rows) });
    q.c.addEventListener('click', (ev) => {
      const pt = q.at(ev); if (pt.h < 137 || pt.v < 47 || pt.v > 101) return;
      if (pt.h >= 226) { FTOP += pt.v < 74 ? -1 : 1; a.renderPanel(); return; }
      const f = here[FTOP + Math.floor((pt.v - 49) / 12)]; if (f) { a.UI.selFleet = f.id; redraw(); }
    });
    K.wheel12(q.c, (n) => { FTOP += n; a.renderPanel(); }, () => here.length > rows);
    return q.c;
  }

  // The Fleet Window (p. 7 names it; no figure shows it, and no copy of 1.0 survives: the remake's own guess, Jake 16 Dec 2026, "All of Mac 1.0
  // is a guess ... You are welcome to guess on those, too"). What it held: 2.0's manual, "Changes From Version 1", says "We incorporated the
  // planet, budget, and fleet windows into the map window and moved them to the left", so its successor is 1.2's and 2.0's fleet pane; and the
  // Planet Window already lists the fleets here by name (p. 17), so this window shows the one selected there: its name, then 1.2's lines for it
  // (DrawSelectedFleetInfo: where it is or where it goes, "Fuel: %d/%d", "Speed: %d", "Scrap: %s" or "Full" / "Empty"), and a list box of its
  // ships, a row of 12 a design as in the Planet Window, with 1.2's words for them. 247 wide, as the Planet Window it sits under.
  let SHTOP = 0;
  function fleet10() {
    const a = A(), g = G(), Wd = 247, HT = 96, q = K.qdCanvas(Wd, HT, 'Fleet Window');
    q.c.dataset.help = 'fleets';
    const f = K.selFleet(), r12 = (H().RULESETS || {})['12'];
    if (!f || !r12) return q.c;
    const view = Object.assign(Object.create(g), { opts: Object.assign({}, g.opts, { lang: 'en' }) });
    const here = f.star != null && f.to == null && a.fleetOrder ? a.fleetOrder(g.fleets.filter(x => x.star === f.star && x.to == null && x.owner === ME())) : [];
    const i = here.indexOf(f);
    q.text(i >= 0 ? `Fleet ${i + 1}` : (f.name || 'Fleet'), 3, 12);
    const L = r12.fleetInfo(view, f), m = /^(.*?:) (.*)$/.exec(L[0] || '');
    if (m && !/ via /.test(L[0])) { q.text(m[1], 3, 24); q.text(m[2], 70, 24); } else q.text(L[0] || '', 3, 24);
    if (L[1]) q.text(L[1], 3, 35); if (L[2]) q.text(L[2], 70, 35); if (L[3]) q.text(L[3], 125, 35);
    const ships = Object.keys(f.ships).filter(k => f.ships[k] > 0).map(k => [H().getDesign(g, f.owner, +k), f.ships[k]]).filter(x => x[0]);
    const rows = 4;
    SHTOP = Math.max(0, Math.min(SHTOP, ships.length - rows));
    q.x.strokeStyle = '#000'; q.x.lineWidth = 1; q.x.strokeRect(3.5, 39.5, 239, 54);
    ships.slice(SHTOP, SHTOP + rows).forEach(([d, n], j) => {
      const top = 41 + 12 * j; q.x.save(); q.x.beginPath(); q.x.rect(4, top, 222, 12); q.x.clip(); q.text(r12.shipsText(view, d, n), 6, top + 10); q.x.restore();
    });
    K.drawBar(q.x, 226, 39, true, 55, 16, { on: true, value: SHTOP, max: Math.max(0, ships.length - rows) });
    q.c.addEventListener('click', (ev) => { const pt = q.at(ev); if (pt.h >= 226 && pt.v >= 39) { SHTOP += pt.v < 66 ? -1 : 1; a.renderPanel(); } });
    K.wheel12(q.c, (n) => { SHTOP += n; a.renderPanel(); }, () => ships.length > rows);
    return q.c;
  }

  // The Tech Spending Window (p. 18; the figure is 245 x 93): "Tech Spending", "100" beside the axis; "Current Levels:" and the five
  // levels (Range, Speed, Weapons, Defense, Mini: 1.0 says Defense where 1.2 says Shields) a row of 10 from 35; the bars from the axis at 96,
  // their foot at 57, "0" beside it, the names under them, every other one a row lower.
  function tech10() {
    const a = A(), g = G(), p = a.me(), Wd = 245, HT = 82, sc = H().barScale(g, 'tech');
    // (a later ruleset's Radical research, 5.0.5's and the Palm's: a sixth bar, 14 wide with 8 before it so the six fit, as the 1.2 skin does;
    // no level for it. The remake's own in 1.0's window: 1.0 had five technologies)
    const rad = !H().feature(g, 'noRadical') && H().TECHS.includes('radical');
    const keys = ['range', 'speed', 'weapons', 'shields', 'mini'].concat(rad ? ['radical'] : []), names = ['Range', 'Speed', 'Weapons', 'Defense', 'Mini'].concat(rad ? ['Radical'] : []);
    const geo = rad ? { b: 14, g: 8 } : null, step = rad ? 22 : 27, bx = rad ? 104 : 105, bw = rad ? 14 : 18;
    const q = K.qdCanvas(Wd, HT, 'Tech Spending Window');
    q.c.dataset.w = String(Wd); q.c.dataset.h = String(HT);
    q.c.dataset.help = 'tech';
    const toPix = (v) => Math.trunc(50 * sc.toX(v)), fromPix = (px) => sc.toValue(px / 50);
    const vals = () => { const t = keys.reduce((s, k) => s + (p.talloc[k] || 0), 0) || 1; return keys.map(k => Math.round(1000 * (p.talloc[k] || 0) / t)); };
    const draw = () => {
      q.rect(0, 0, Wd, HT, '#fff');
      // (in another language 1.2's shorter words for the title, 1.2F's and DOS 2.0's)
      q.text(K.lang() === 'en' ? 'Tech Spending' : L10('Tech  Spending'), 3, 12, K.G9, { max: 72 }); q.text('100', 0, 13, K.G9, { right: 93 }); q.text('0', 0, 58, K.G9, { right: 93 });
      q.text('Current Levels:', 3, 25, K.G9, { max: 88 });
      keys.slice(0, 5).forEach((k, i) => { q.text(names[i], 7, 35 + 10 * i); q.text(String(p.tech[k]), 58, 35 + 10 * i); });
      K.vbars(q, 96, 7, vals(), 2, names, toPix, geo); q.rect(94, 7, 96, 57, '#fff'); // (no ticks, as the figure)
    };
    draw();
    q.c.dataset.bars = JSON.stringify(vals().map((v, i) => ({ x: bx + step * i, y: 7, w: bw, h: 50, vert: true, frac: toPix(v) / 50, label: names[i] })));
    q.c.dataset.w = String(Wd); q.c.dataset.h = String(HT);
    K.dragBars(q, 96, 7, vals, 2, (v, end) => { if (v) draw(); if (end) { a.save(); a.renderPanel(); } }, fromPix, geo, (i, v) => { a.dragTech(p, keys[i], v); return vals(); }); // (DoVBarClick kind 2: rs.dragTech)
    return q.c;
  }

  // The Report Window (p. 12; the figure is 352 x 117): plain text, Geneva 9, a line of 12; each turn's reports between "Report for new
  // turn starting in 2020." and "End of report for 2020.", a blank line between reports and two before a new turn; its scroll bar and grow
  // box at the right. "Using the mouse, select the name of a planet or fleet": a click on a report goes to what it is about.
  const REP = { key: '', top: null };
  function report10() {
    const a = A(), g = G(), p = a.me(), rs = H().rules(g), el = a.el;
    const old = rs.reportHistory ? (p.reportLog || []) : [], ms = old.concat(p.inbox || []);
    const ul = el('ul', { 'aria-label': 'Report Window' });
    let yr = null;
    const line = (t, o) => { const li = el('li', o || null); li.append(document.createTextNode(t)); li.setAttribute('translate', 'no'); ul.append(li); return li; };
    ms.forEach((m) => {
      const y = m.year != null ? m.year : g.year;
      if (y !== yr) { if (yr != null) { line(L10('End of report for %s.', yr)); line(''); line(''); } line(L10('Report for new turn starting in %s.', y)); line(''); yr = y; }
      // ("Using the mouse, select the name of a planet or fleet. Spaceward Ho! will automatically select that star or fleet and open the star
      // and/or fleet window if they aren't already open", p. 12: the star chosen and its Planet Window opened, then the report's own action)
      const li = el('li', { class: 'click', tabindex: 0, onclick: () => { if (m.star != null && g.stars[m.star]) { a.UI.sel = m.star; if (closed.has('planet') || hideAll) { closed.delete('planet'); hideAll = false; saveClosed(); } redraw(); } a.reportAction(m); } }); li.append(a.degText(H().say(g, m.text)));
      // ("Why?" after a puzzling report, a modern convenience: js/why.js; the reports pass by unseen into this window, so it is here; Crossover 46)
      const why = a.whyOf ? a.whyOf(m) : null;
      if (why) li.append(' ', el('button', { type: 'button', class: 'whyb why10', onclick: (e) => { e.stopPropagation(); a.showWhy(why); } }, L10('Why?')));
      ul.append(li); line('');
    });
    // the battles reviewed this turn, as text (pp. 31, 40: below)
    for (const t of battleTexts(g)) { if (t.year !== yr) { if (yr != null) { line(L10('End of report for %s.', yr)); line(''); line(''); } line(L10('Report for new turn starting in %s.', t.year)); line(''); yr = t.year; }
      t.lines.forEach((x, i) => { const li = line(x, i ? null : { class: 'click', tabindex: 0, onclick: () => { if (g.stars[t.star]) { a.UI.sel = t.star; redraw(); } } }); if (!i) li.style.fontWeight = 'bold'; }); line(''); }
    if (yr != null) line(L10('End of report for %s.', yr));
    const bc = el('canvas', { class: 'cv12' }), bar = el('div', { class: 'rbar10', 'aria-hidden': 'true' }, bc);
    const grow = K.qdCanvas(16, 16, ''); grow.c.classList.add('grow10'); grow.c.setAttribute('aria-hidden', 'true');
    grow.rect(0, 0, 16, 16, '#000'); grow.rect(1, 1, 15, 15, '#fff'); grow.x.strokeStyle = '#000'; grow.x.strokeRect(3.5, 3.5, 6, 6); grow.rect(6, 6, 12, 12, '#fff'); grow.x.strokeRect(5.5, 5.5, 7, 7);
    const body = el('div', { class: 'rep10', style: 'height:106px' }, ul, bar, grow.c);
    const paint = () => {
      const max = Math.max(0, Math.ceil((ul.scrollHeight - ul.clientHeight) / 12)), v = Math.min(max, Math.round(ul.scrollTop / 12));
      const L = 91, k = Math.max(2, Math.ceil(K.MACS.s * (window.devicePixelRatio || 1)));
      bc.width = 16 * k; bc.height = L * k; bc.style.width = '16px'; bc.style.height = L + 'px';
      const x = bc.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = '#fff'; x.fillRect(0, 0, 16, L);
      K.drawBar(x, 0, 0, true, L, 16, { on: true, value: v, max });
    };
    bar.addEventListener('pointerdown', (e) => { const r = bc.getBoundingClientRect(), y = (e.clientY - r.top) * 91 / r.height; ul.scrollTop += y < 16 ? -12 : y > 75 ? 12 : y < 45 ? -ul.clientHeight : ul.clientHeight; paint(); });
    ul.addEventListener('scroll', () => { REP.top = ul.scrollTop; paint(); });
    K.wheel12(ul, (n) => { ul.scrollTop += 12 * n; paint(); }, () => ul.scrollHeight > ul.clientHeight);
    const key = g.turn + ':' + ms.length;
    setTimeout(() => { if (REP.key === key && REP.top != null) ul.scrollTop = REP.top; else ul.scrollTop = ul.scrollHeight; REP.key = key; paint(); }, 0);
    return body;
  }

  // Battles as text (pp. 31, 40): "You can review the battles graphically or just as a report by checking or unchecking 'Graphic Battles' in
  // the 'Options' menu. Non-graphic battles will appear as text in the Report Window"; "A full text report of the battle will always be put
  // in the Report Window whenever you review a battle"; "If you lose a battle, you don't get a report about the last round of the battle,
  // since your ships were destroyed before they could send in a final report" (p. 31). No example of 1.0's text survives: the words are the
  // remake's, read from the battle's record round by round (Jake, 3 Dec 2026: an interpretation of the manual, as the whole of 1.0 is).
  const BTXT = new WeakMap();
  const battleTexts = (g) => (g && BTXT.get(g)) || [];
  const graphic = () => { const P = A().Prefs; return !P || P.m10graphic !== false; };
  function battleText10(b) {
    const g = G(), me = ME(), who = (o) => (o === me ? 'you' : g.players[o] ? g.players[o].name : '?'), cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
    const poss = (o) => (o === me ? 'Your' : `${who(o)}’s`);
    const unit = (i, low) => { const u = b.start[i], d = u && H().getDesign(g, u.o, u.did), t = `${poss(u ? u.o : -1)} ${d ? d.name : 'ship'}`; return low && u && u.o === me ? 'your' + t.slice(4) : t; };
    const s = g.stars[b.star], L = [`The battle at ${s ? s.name : '?'} in ${b.year}:`];
    const lost = b.sides.includes(me) && b.survivors && !b.survivors[me];
    const rounds = lost ? b.rounds.slice(0, -1) : b.rounds; // (p. 31: no report of the round you were wiped out in)
    if (lost && !rounds.length) L.push(H().rules(g).battleLines ? H().rules(g).battleLines.destroyed : 'You were destroyed immediately.');
    rounds.forEach((evs, ri) => {
      const shots = new Map(); let ph = 0; const kills = [];
      for (const ev of evs) { const o = ev.si >= 0 ? b.start[ev.si].o : b.planetOwner; shots.set(o, (shots.get(o) || 0) + 1); if (ev.p) ph++; else if (ev.k) kills.push(`${ev.si >= 0 ? unit(ev.si) : `${poss(b.planetOwner)} planet`} destroyed ${unit(ev.ti, true)}.`); }
      const sh = [...shots].map(([o, n]) => `${who(o)} fired ${n} shot${n === 1 ? '' : 's'}`).join(', ');
      L.push(`Round ${ri + 1}: ${sh ? cap(sh) : 'No shots'}.` + (ph ? ` ${ph} shot${ph === 1 ? '' : 's'} hit the planet.` : ''), ...kills);
      if (ph && b.popR && b.popR[ri] != null) L.push(`The population of ${s.name} is now ${nice(H().popNum(g, b.popR[ri]))}.`);
    });
    L.push(cap(b.sides.map(o => `${who(o)} lost ${b.lost && b.lost[o] || 0}`).join('; ')) + '.' + (b.planetDied && !lost ? ` The colony on ${s.name} was wiped out.` : ''));
    const list = BTXT.get(g) || []; list.push({ year: g.year, star: b.star, lines: L }); BTXT.set(g, list);
  }

  // Graphic battles (pp. 30-31, 40): 1.0 drew its battles, but the manual shows none ("Graphic battles are not meant to show realistically how
  // the battle went -- just what happened. Showing animated ship-to-ship combat would be neat, but it's not really what this game is all
  // about", p. 31). So this one is the remake's own (Jake, 17 Dec 2026: "It's all imagined, so you have free rein"), in the manner of 1.0's
  // dialogs: the double frame, "Battle at Sol in 2040" in Chicago at the top as "Ship Building Queue For Albireo" is, the fight on the
  // Star Map's black, a line of Geneva under it saying what each shot did, Skip and Done. Each side under its star's picture (yours the cowboy
  // hat, a rival's his bad guy) and its owner's name; each group a row of its ships' pictures (tools/skins/mac10_ships.py), four at most, the
  // other side's facing left, with the design's name and how many are left. A shot is a dotted line from the shooter to the target, the target
  // flashes, a ship destroyed bursts and is gone; a side with nothing left is crossed out. As the text (battleText10, p. 31): a battle you lost
  // stops before its last round ("your ships were destroyed before they could send in a final report"), and lost in its first, you see
  // nothing of the other side ("you'll have no idea how many enemy ships were there -- just that there were enough to annihilate you").
  // The pace is the remake's battle speed (1.2's: a shot every half second at the middle setting; every shot, or a group's last of its turn).
  function battle10(b, k) {
    const a = A(), g = G(), el = a.el, me = ME(), rs = H().rules(g), s = g.stars[b.star];
    const W = 442, FH = 232, TICK = 1000 / 60, VB = k && k.verBattle ? k.verBattle() : { f: 1, full: true }, SPEED = Math.max(4, Math.round(30 * VB.f));
    const viewer = b.sides.includes(me) ? me : b.sides[0];
    const foe = (o) => o !== viewer && !H().isAllied(g, o, viewer);
    const who = (o) => (o === me ? 'you' : g.players[o] ? g.players[o].name : '?'), poss = (o) => (o === me ? 'your' : `${who(o)}’s`), cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
    const design = (i) => { const u = b.start[i]; return (u && H().getDesign(g, u.o, u.did)) || { type: u ? u.t : 'fighter', name: u && H().TYPES && H().TYPES[u.t] ? H().TYPES[u.t].name : 'ship' }; };
    const unitName = (i) => `${poss(b.start[i] ? b.start[i].o : -1)} ${design(i).name}`;
    // the groups: the record's own (b.grp: the fight's, the colony's first), else one a design; the viewer's side on the left
    let lists;
    if (b.grp) lists = b.grp.map(L => L.map(x => (x === -1 ? { planet: true, units: [] } : { units: x.slice() })));
    else {
      lists = [[], []];
      if (b.planetOwner >= 0) lists[foe(b.planetOwner) ? 1 : 0].push({ planet: true, units: [] });
      const by = new Map(); b.start.forEach((u, i) => { const key = u.o + ':' + u.did; if (!by.has(key)) { by.set(key, { units: [] }); lists[foe(u.o) ? 1 : 0].push(by.get(key)); } by.get(key).units.push(i); });
    }
    const ownerOf = (L) => { const x = L.find(y => !y.planet && y.units.length); return x ? b.start[x.units[0]].o : L.some(y => y.planet) ? b.planetOwner : null; };
    if (lists.length === 2 && ownerOf(lists[0]) != null && foe(ownerOf(lists[0])) && !(ownerOf(lists[1]) != null && foe(ownerOf(lists[1])))) lists.reverse();
    // (five rows a side at full size; more, half-size rows of 20, nine at most: past that the last row gathers the rest, "7 more groups")
    const MAXR = 9, gather = (L) => (L.length <= MAXR ? L : L.slice(0, MAXR - 1).concat([{ more: L.length - MAXR + 1, units: L.slice(MAXR - 1).flatMap(y => y.units), planet: false }]));
    const cols = [0, 1].map(ci => gather((lists[ci] || []).slice().sort((p, q) => (q.planet ? 1 : 0) - (p.planet ? 1 : 0))).map((x, row) => Object.assign(x, { ci, row, o: x.planet ? b.planetOwner : b.start[x.units[0]].o })));
    const owners = cols.map(L => (L.length ? L[0].o : null));
    const where = new Map(), planetCell = cols.flat().find(x => x.planet);
    cols.flat().forEach(x => x.units.forEach(i => where.set(i, x)));
    // what the viewer knows (p. 31)
    const lost = b.sides.includes(me) && b.survivors && !b.survivors[me];
    const rounds = lost ? b.rounds.slice(0, -1) : b.rounds;
    const blind = lost && b.rounds.length === 1;
    // the state as the shots go
    const alive = b.start.map(() => true); let pop = b.pop0;
    const apply = (ev) => { if (ev.p) { if (ev.php != null) pop = ev.php / 1000; } else if (ev.k) alive[ev.ti] = false; };
    // the dialog
    const field = K.qdCanvas(W, FH, 'Battle'); field.c.style.cssText = K.at20([30, 14, 30 + FH, 14 + W]);
    const roundEl = label('', [8, 330, 24, 456]); roundEl.style.textAlign = 'right';
    const line = K.raw('span', '', { class: 'dt20', style: K.at20([266, 16, 292, 456]) + ';white-space:normal;overflow:hidden;line-height:12px;font:' + K.G9 });
    line.setAttribute('aria-live', 'polite');
    let stop = false, skip = false;
    const skipB = button('Skip', [301, 290, 320, 350], () => { skip = true; });
    const box = K.dlog20(470, 332, label(`Battle at ${s ? s.name : '?'} in ${b.year}`, [8, 16, 24, 320]), roundEl, field.c, line, skipB,
      button('Done', [301, 381, 320, 441], () => a.closeModal(), { def: true }));
    a.modal('', box, { cls: 'mac12 dl20w mac10dlg', label: `Battle at ${s ? s.name : '?'}`, onClose: () => { stop = true; } });
    // Its keys (Crossover 65 and 66, 30 Dec 2026): no 1.0 program survives, so the Mac's own rule, as 1.2F's code has it (TIMEDOKMODALFILTER): Return and
    // Enter press the outlined Done once the battle is over, Escape and Return do nothing while it plays (the page's own Escape had shut the window before the result, and Return pressed Skip, where the window put the keyboard);
    // once it is over Escape closes it, as every window of the page. With modern conveniences: Escape, Space and Return skip, and Space, Return or a tap on
    // the battle closes the finished one; nothing counts in the half second after the result comes, and a held key counts once.
    let overAt = 0;
    const over = () => skipB.disabled, easy = () => !!(a.modern && a.modern()), late = () => performance.now() - overAt >= 500;
    const doneB = [...box.querySelectorAll('button')].find(x => x.textContent === 'Done');
    const keys = (e) => {
      if (!box.isConnected) { removeEventListener('keydown', keys, true); return; }
      const top = [...document.querySelectorAll('.scrim')].pop(); if (!top || !top.contains(box) || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const ret = e.key === 'Enter', esc = e.key === 'Escape', sp = e.key === ' '; if (!ret && !esc && !sp) return;
      if (esc && over()) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.repeat) return;
      if (!over()) { if (easy()) skip = true; return; }
      if ((ret || easy()) && (!easy() || late())) doneB.click();
    };
    addEventListener('keydown', keys, true);
    field.c.addEventListener('click', () => { if (!easy()) return; if (!over()) skip = true; else if (late()) doneB.click(); });
    const say = (t) => { line.textContent = t; };
    // the drawing
    const x = field.x; x.imageSmoothingEnabled = false;
    const pic = (n) => { const im = PIC[n]; return im && im.complete && im.naturalWidth ? im : null; };
    const faceOf = (o) => (o === me ? 'colony' : o != null && g.players[o] ? badFor(g.players[o]) : 'unexplored');
    const n0 = Math.max(1, ...cols.map(L => L.length)), RH = n0 <= 5 ? 36 : 20, IS = n0 <= 5 ? 32 : 16;
    // (each side's words at its outer edge, its ships between them and the middle, the front one nearest the other side: the shots cross the open middle)
    const WD = 100, STEP = IS === 32 ? 28 : 14, MAXI = 3;
    const iconAt = (gr, j) => { const x0 = gr.ci ? W - 8 - WD - IS - STEP * (MAXI - 1) + STEP * j : 8 + WD + STEP * (MAXI - 1) - STEP * j; return { x: x0, y: 44 + RH * gr.row + Math.floor((RH - IS) / 2) }; };
    const draw1 = (im, p, flip, d) => { const z = d || IS; if (!im) return; if (!flip) { x.drawImage(im, p.x, p.y, z, z); return; } x.save(); x.translate(p.x + z, p.y); x.scale(-1, 1); x.drawImage(im, 0, 0, z, z); x.restore(); };
    const gray = (() => { const c = document.createElement('canvas'); c.width = 2; c.height = 2; const q = c.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 1, 1); q.fillRect(1, 1, 1, 1); return x.createPattern(c, 'repeat'); })();
    const T = (t, h, v, o) => field.text(t, h, v, K.G9, Object.assign({ color: '#fff' }, o || {}));
    const left = (gr) => (gr.planet ? (pop > 0.0005 ? 1 : 0) : gr.units.filter(i => alive[i]).length);
    function paint() {
      field.c.dataset.t = '';
      x.fillStyle = '#000'; x.fillRect(0, 0, W, FH);
      [0, 1].forEach(ci => {
        const o = owners[ci]; if (o == null) return;
        const hx = ci ? W - 40 : 8;
        draw1(pic(faceOf(o)), { x: hx, y: 4 }, false, 32);
        const nm = o === me ? 'You' : g.players[o].name; if (ci) T(nm, 0, 22, { right: W - 46 }); else T(nm, 46, 22);
        const gone = !cols[ci].some(gr => left(gr));
        if (gone && !(blind && ci && foe(o))) { x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(hx + 1, 5); x.lineTo(hx + 31, 35); x.moveTo(hx + 1, 35); x.lineTo(hx + 31, 5); x.stroke(); }
      });
      x.fillStyle = '#fff'; x.fillRect(8, 40, W - 16, 1);
      cols.forEach((L, ci) => {
        if (blind && ci === 1) { // (p. 31: "you'll have no idea how many enemy ships were there")
          draw1(pic('unexplored'), iconAt({ ci, row: 0 }, 0), false);
          T('Enough to annihilate you.', 0, 44 + Math.floor(RH / 2) + 4, { right: W - 8 - IS - 8 }); return;
        }
        L.forEach(gr => {
          const n = left(gr), N = gr.planet ? 1 : gr.units.length, flip = ci === 1;
          const im = pic(gr.planet ? faceOf(gr.o) : 'ship-' + (design(gr.units[0]).type || 'fighter')) || pic('ship-fighter');
          const shown = Math.max(1, Math.min(MAXI, n || 1));
          if (!gr.more) for (let j = shown - 1; j >= 0; j--) draw1(im, iconAt(gr, j), flip && !gr.planet);
          if (!n && !gr.more) { const p0 = iconAt(gr, 0); x.fillStyle = gray; x.fillRect(p0.x, p0.y, IS, IS); }
          const words = gr.more ? [`${gr.more} more groups`, `${n} of ${N} ships`] : gr.planet ? [s ? s.name : '', `${nice(H().popNum(g, pop))} people`] : [design(gr.units[0]).name, n ? `${n} of ${N}` : 'destroyed'];
          const base = 44 + RH * gr.row + Math.floor(RH / 2), fit = (t) => { let u = t; while (u.length > 1 && field.width(u, K.G9) > (IS === 32 ? WD - 4 : WD + 36)) u = u.slice(0, -1); return u === t ? t : u.slice(0, -1) + '…'; };
          const put = (t, v) => (ci ? T(fit(t), 0, v, { right: W - 8 }) : T(fit(t), 8, v));
          if (IS === 32) words.forEach((t, i) => put(t, base + 12 * i - 2)); else put(words.join(', '), base + 4);
        });
      });
    }
    const front = (gr) => iconAt(gr, 0);
    const mid = (gr) => { const p = front(gr); return { x: p.x + (gr.ci ? 0 : IS), y: p.y + IS / 2 }; };
    const wait = (ms) => new Promise(res => { const t1 = performance.now() + ms, f = () => (stop || skip || performance.now() >= t1 ? res() : setTimeout(f, Math.min(TICK, t1 - performance.now()))); f(); });
    async function shot(ev, sGr, tGr, kill) {
      const p = mid(sGr), q = mid(tGr), t0 = front(tGr);
      paint(); x.save(); x.strokeStyle = '#fff'; x.lineWidth = 1; x.setLineDash([2, 2]); x.beginPath(); x.moveTo(p.x, p.y + 0.5); x.lineTo(q.x, q.y + 0.5); x.stroke(); x.restore();
      await wait(SPEED * TICK / 3); if (stop || skip) return;
      a.Sound.play(kill ? 3003 : ev.snd || 3000);
      x.globalCompositeOperation = 'difference'; x.fillStyle = '#fff'; x.fillRect(t0.x, t0.y, IS, IS); x.globalCompositeOperation = 'source-over'; // (the target flashes)
      await wait(SPEED * TICK / 3); if (stop || skip) return;
      if (kill) { paint(); const c0 = { x: t0.x + IS / 2, y: t0.y + IS / 2 }; x.fillStyle = '#000'; x.fillRect(t0.x, t0.y, IS, IS); x.strokeStyle = '#fff'; x.lineWidth = 1; x.beginPath();
        for (let r = 0; r < 8; r++) { const an = r * Math.PI / 4, r0 = IS / 8, r1 = IS / 2 - 1; x.moveTo(Math.round(c0.x + r0 * Math.cos(an)) + 0.5, Math.round(c0.y + r0 * Math.sin(an)) + 0.5); x.lineTo(Math.round(c0.x + r1 * Math.cos(an)) + 0.5, Math.round(c0.y + r1 * Math.sin(an)) + 0.5); }
        x.stroke(); await wait(SPEED * TICK / 3); }
    }
    const shotText = (ev, r) => {
      const by = ev.si >= 0 ? cap(unitName(ev.si)) : `The planet ${s ? s.name : ''}`, at = ev.p ? `${s ? s.name : 'the planet'}` : unitName(ev.ti);
      return `Round ${r + 1}: ${by} ${ev.p ? (ev.php === 0 ? 'wiped out the colony on' : 'fired on') : ev.k ? 'destroyed' : 'hit'} ${at}.`;
    };
    const summary = () => cap(b.sides.map(o => `${who(o)} lost ${(b.lost && b.lost[o]) || 0}`).join('; ')) + '.' + (b.planetDied ? ` The colony on ${s ? s.name : '?'} was wiped out.` : '');
    paint();
    (async () => {
      if (blind) { say(rs.battleLines && rs.battleLines.destroyed ? rs.battleLines.destroyed : 'You were destroyed immediately.'); skip = true; }
      for (let r = 0; r < rounds.length && !stop && !skip; r++) {
        roundEl.textContent = `Round ${r + 1}`;
        const R = []; for (const E of rounds[r]) { for (const p of E.pre || []) R.push(Object.assign({ a: E.a, t: E.t, q: 1 }, p)); R.push(E); }
        for (let e = 0; e < R.length && !stop && !skip;) {
          let n = 1; // (not fully animated: a group's last shot of its turn, the others counted, as 1.2's)
          if (!VB.full) while (R[e + n] && R[e + n].si === R[e].si && R[e + n].a === R[e].a && !R[e + n - 1].k) n++;
          for (let j = 0; j < n - 1; j++) apply(R[e + j]);
          const ev = R[e + n - 1], sGr = ev.si >= 0 ? where.get(ev.si) : planetCell, tGr = ev.p ? planetCell : where.get(ev.ti);
          if (ev.q || !sGr || !tGr) apply(ev);
          else { const kill = ev.p ? ev.php === 0 : !!ev.k; await shot(ev, sGr, tGr, kill); apply(ev); say(shotText(ev, r)); paint(); await wait(SPEED * TICK / 3); }
          e += n;
        }
      }
      if (stop) return;
      // the end: every shot counted (Skip), or the last round left out of a battle you lost (p. 31)
      for (const R of rounds) for (const ev of R) { for (const p of ev.pre || []) apply(p); apply(ev); }
      if (b.popR && b.popR.length) pop = b.popR[Math.max(0, rounds.length - 1)];
      if (lost) { b.start.forEach((u, i) => { if (u.o === me) alive[i] = false; }); if (b.planetOwner === me) pop = 0; }
      roundEl.textContent = rounds.length ? `Round ${rounds.length}` : '';
      paint();
      say(lost && !blind ? 'Your ships were destroyed before they could send in a final report. ' + summary() : blind ? line.textContent : summary());
      skipB.disabled = true; overAt = performance.now(); a.battleOver(); // (rs.okAfter's clock starts: js/skins/classic/ui.js)
    })();
    return true;
  }

  // The Help Window (p. 7; the figure is 174 x 67): what the pointer is over, in a few lines
  let helpEl = null;
  function help10() { helpEl = A().el('div', { class: 'help10', style: 'height:56px', 'aria-live': 'polite' }); helpEl.textContent = L10(HELP); return helpEl; }
  const setHelp = (t) => { if (!t || t === HELP) return; HELP = t; if (helpEl) helpEl.textContent = L10(t); };
  document.addEventListener('pointerover', (e) => {
    if (!document.documentElement.classList.contains('mac10lay')) return;
    const t = e.target.closest && e.target.closest('[data-help]'); if (!t) return;
    const h = (window.HOHELP || {})[t.dataset.help]; if (h) setHelp(h[0]);
  });
  document.addEventListener('pointermove', (e) => { // a star on the map: what kind it is (pp. 8-11)
    const a = A(); if (!a || !a.G || !document.documentElement.classList.contains('mac10lay') || !e.target.closest || !e.target.closest('#map')) return;
    const h = a.UI.hover; if (h == null || !a.starLook) return;
    { const k = kind(a.starLook(h) || {}); setHelp(STAR_HELP[/^(bad|gal)/.test(k) ? 'enemy' : k]); }
  });

  function panel10(panel, B) {
    const a = A(), el = a.el, de = document.documentElement;
    PB = B;
    de.classList.add('mac10lay'); de.classList.toggle('mac10help', shown('help'));
    panel.innerHTML = '';
    panel.append(windoid('budget', 283, keys10(budget10(), 'budget', (d) => { BTOP += d * 6; }), 'Budget Window'), windoid('planet', 247, keys10(planet10(), 'planet'), 'Planet Window'), windoid('fleet', 247, fleet10(), 'Fleet Window'), windoid('tech', 245, keys10(tech10(), 'tech'), 'Tech Spending Window'), windoid('help', 174, help10(), 'Help Window'));
    let low = document.getElementById('low10');
    if (!low) { low = el('div', { id: 'low10' }); const m = document.getElementById('main'); if (m) m.append(low); }
    low.innerHTML = '';
    low.append(windoid('report', 352, report10(), 'Report Window'));
    // the map window's title: "Joe:Milky Way", your name and the galaxy's (p. 9)
    const t = document.getElementById('title'), g = G(); if (t && g) t.textContent = `${a.me().name}:${g.opts.galaxy || 'Milky Way'}`;
    requestAnimationFrame(K.measureMac);
  }

  // ---------- the dialogs (pp. 21, 23, 37) ----------
  // Items placed as the figures measure them (the dialog's outer frame at 0, 0; rects [top, left, bottom, right]); lists and buttons in
  // Chicago 12, a list row of 16; a list's scroll bar 16 wide at its right.
  const CH = K.SYS12;
  // a list box drawn on a canvas: rows [{ cols: [[text, x], ...], dim }], the chosen row inverted; click picks, double click acts
  function list10(r, rows, st, o) {
    const w = r[3] - r[1], h = r[2] - r[0], n = Math.floor((h - 2) / 16), q = K.qdCanvas(w, h, o.label || '');
    q.c.style.cssText = K.at20(r);
    st.top = Math.max(0, Math.min(st.top || 0, rows.length - n));
    q.x.strokeStyle = '#000'; q.x.strokeRect(0.5, 0.5, w - 1, h - 1);
    // (the whole column moves, so the rows stay lined up)
    let shift = 0;
    for (const row of rows) { const R = row.cols.find(c => c[2]); if (!R) continue; const stop = R[1] - q.width(R[0], CH) - 4; row.cols.forEach(([txt, x, right], j) => { if (!right && j > 0 && x < stop) shift = Math.max(shift, x + q.width(txt, CH) - stop); }); }
    rows.slice(st.top, st.top + n).forEach((row, i) => {
      const t = 1 + 16 * i;
      // (a column that would run into the right-aligned one after it ends 4 pixels before it, below: Build's "$217751(D)" over "0%", Jake 31 Dec 2026; the figure's
      // own "$95053(D)", p. 21, fits where it is, and nothing shows how 1.0 drew a wider one)
      row.cols.forEach(([txt, x, right], j) => { if (!right && j > 0) x = Math.max(1, x - shift); q.x.save(); q.x.beginPath(); q.x.rect(1, t, w - 18, 16); q.x.clip(); q.text(txt, right ? 0 : x, t + 12, CH, right ? { right: x } : null); q.x.restore(); });
      if (st.top + i === st.pick) { q.x.globalCompositeOperation = 'difference'; q.rect(1, t, w - 17, t + 16, '#fff'); q.x.globalCompositeOperation = 'source-over'; }
    });
    K.drawBar(q.x, w - 16, 0, true, h, 16, { on: true, value: st.top, max: Math.max(0, rows.length - n) });
    q.c.dataset.t = rows.map(x => x.cols.map(c => c[0]).join(' ')).join('\n');
    q.c.addEventListener('click', (ev) => { const pt = q.at(ev); if (pt.h >= w - 16) { st.top += pt.v < 16 ? -1 : pt.v >= h - 16 ? 1 : pt.v < h / 2 ? -n : n; o.redraw(); } });
    // each row an option over the drawing (as 1.2's Build window: a reader, the keyboard and the test tools have something to click); a click
    // chooses it, a double click acts (1.2's dbl12: a double tap on a touch screen too)
    const lb = A().el('div', { role: 'listbox', 'aria-label': o.label || '', style: K.at20([r[0] + 1, r[1] + 1, r[2] - 1, r[3] - 16]) });
    const pick = (i) => { st.pick = i; if (o.pick) o.pick(i); o.redraw(); };
    rows.slice(st.top, st.top + n).forEach((row, k) => {
      const i = st.top + k;
      lb.append(A().el('div', { class: 'li', role: 'option', tabindex: 0, 'aria-selected': i === st.pick ? 'true' : 'false', 'aria-label': row.cols.map(c => c[0]).join(' '),
        style: `position:absolute;left:0;right:0;top:${16 * k}px;height:16px;cursor:default`,
        onclick: K.dbl12('l10' + (o.label || '') + i, () => pick(i), () => { pick(i); if (o.dbl) o.dbl(i); }),
        onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); pick(i); if (o.dbl) o.dbl(i); } } }));
    });
    const wrap = A().el('div', { style: 'display:contents' }, q.c, lb);
    K.wheel12(q.c, (k) => { st.top += k; o.redraw(); }, () => rows.length > n);
    return wrap;
  }
  const button = (t, r, fn, o) => { const b = K.put20(A().el('button', { type: 'button', class: 'ok20' + (o && o.def ? ' def20' : ''), onclick: fn }, K.raw('span', t)), r); b.style.zIndex = '2'; if (o && o.off) b.disabled = true; return b; }; // (over the items' layer, whatever their order)
  const label = (t, r, bold) => { const n = K.txt20(t, r); n.style.overflow = 'visible'; n.style.whiteSpace = 'nowrap'; if (bold) n.style.fontWeight = 'normal'; return n; };

  // Ship Building Queue For <star> (p. 21; the figure is 465 x 305): "Loop Queue" at the top right; "Type", "Cost" and "% Done" over the
  // queue, a row a ship, its cost "$2746(P)", or "$95053(D)" for the first of a type never built ("It costs more to build the first one of a
  // new ship type", p. 30), "0%" on the first; "Avail. Types" over the types; Delete, Add, Done (the default) and Cancel. Add queues the type
  // chosen on the right, Delete takes the ship chosen on the left off. The ruleset's own queue holds: 1.2's has three slots, so a fourth
  // type beeps. Loop Queue is the ruleset's: no ruleset the remake has loops a queue, so it is dimmed.
  const BQ = { q: { top: 0, pick: -1 }, t: { top: 0, pick: -1 } };
  function build10(sid) {
    const a = A(), el = a.el, g = G(), p = a.me(), s = g.stars[sid];
    if (!s || s.owner !== ME() || !H().feature(g, 'buildQueue')) return false;
    const before = JSON.stringify(s.queue || []), loop0 = !!s.loopQueue;
    const ds = p.designs.filter(d => !d.scrapped);
    BQ.q.pick = -1; BQ.t.pick = ds.length ? 0 : -1; // (the first type chosen when it opens, so Add works at once: the figure has one chosen; which one 1.0 chose first isn't known)
    const box = el('div', { style: 'position:absolute;left:0;top:0;width:465px;height:305px' });
    const draw = () => {
      box.innerHTML = '';
      const rows = [], seen = new Set(), Q = s.queue || [];
      Q.forEach((it, slot) => {
        const d = H().getDesign(g, ME(), it.did); if (!d) return;
        for (let k = 0; k < it.n; k++) {
          const c = H().designCost(g, d), dev = d.built === 0 && !d.free && !seen.has(d.id); seen.add(d.id);
          const cost = `$${Math.round(dev ? (c.protoTotal != null ? c.protoTotal : c.money) : c.money)}(${dev ? 'D' : 'P'})`;
          const yp = rows.length === 0 && H().rules(g).yardProgress ? H().rules(g).yardProgress(g, p, s) : null;
          rows.push({ slot, cols: [[d.name, 7], [cost, 136], ...(rows.length === 0 ? [[`${yp ? Math.max(0, Math.min(100, Math.round(yp.pct))) : 0}%`, 226, true]] : [])] });
        }
      });
      box.append(
        label(L10('Ship Building Queue For  %s', s.name), [21, 32, 37, 280]),
        label('Type', [61, 32, 77, 90]), label('Cost', [61, 165, 77, 210]), label('% Done', [61, 226, 77, 280]), label('Avail. Types', [61, 305, 77, 420]),
        list10([77, 29, 229, 274], rows, BQ.q, { label: 'Queue', redraw: draw }),
        list10([77, 303, 228, 436], ds.map(d => ({ cols: [[d.name, 7]] })), BQ.t, { label: 'Avail. Types', redraw: draw, dbl: () => add() }),
      );
      // (Loop Queue works where the ruleset loops a queue: rs.loopQueue, the 1.0 reconstruction; dimmed elsewhere)
      const loops = !!H().rules(g).loopQueue, lq = el('input', { type: 'checkbox', disabled: loops ? null : 'disabled', onchange: (e) => { s.loopQueue = e.target.checked; } });
      lq.checked = loops && !!s.loopQueue;
      const cb = el('label', { style: K.at20([22, 306, 38, 420]) + ';display:flex;align-items:center;gap:4px;white-space:nowrap' }, lq, K.raw('span', 'Loop Queue'));
      box.append(cb);
      box.append(button('Delete', [246, 69, 265, 128], () => { const r = rows[BQ.q.pick]; if (!r) return; H().unqueueShip(g, ME(), sid, r.slot); BQ.q.pick = -1; draw(); }, { off: !rows[BQ.q.pick] }));
      box.append(button('Add', [246, 173, 265, 231], () => add(), { off: !ds[BQ.t.pick] })); // (dimmed until a type is chosen, as Delete is in the figure)
    };
    const add = () => { const d = ds[BQ.t.pick]; if (!d) { a.beep(); return; } if (d.scrap301 || !H().canBuildType(g, p, d.type) || !H().queueShips(g, ME(), sid, d.id, 1)) a.beep(); draw(); };
    draw();
    // (Done and Cancel first: a dialog's items 1 and 2, the default button and Cancel, as a Mac DITL orders them)
    const dl = K.dlog20(465, 305,
      button('Done', [261, 276, 280, 334], () => { a.closeModal(); a.save(); a.renderPanel(); }, { def: true }),
      button('Cancel', [261, 356, 281, 415], () => { s.queue = JSON.parse(before); s.loopQueue = loop0; a.closeModal(); a.renderPanel(); }), box);
    a.modal('', dl, { cls: 'mac12 dl20w mac10dlg', label: L10('Ship Building Queue For  %s', s.name).replace(/  +/g, ' ') });
    return true;
  }

  // Organize Fleets (p. 23; the figure is 431 x 281, "works a lot like the Font/DA Mover"): two lists of the ships in a fleet, a line a type
  // and its count, each under a pop-up of the fleets at the star ("Fleet 1", "Fleet 2"); between them ">> 1 >>" and ">> 10 >>", which move
  // one or ten of the type chosen across (the arrows point from the side chosen); New under each list starts an empty fleet there, Delete
  // drops it while it is still empty (dimmed otherwise, as in the figure); Done. What may join what is the ruleset's (HO.canMerge: 1.2's fleets
  // hold one design), and a move it refuses beeps.
  function organize10(f0) {
    const a = A(), el = a.el, g = G(), sid = f0 && f0.star; if (sid == null) return false;
    const fleets = () => (a.fleetOrder ? a.fleetOrder(g.fleets.filter(f => f.star === sid && f.to == null && f.owner === ME() && !f.sat)) : []);
    const side = [{ f: f0.id, st: { top: 0, pick: -1 }, empty: false }, { f: null, st: { top: 0, pick: -1 }, empty: false }];
    { const o = fleets().find(f => f.id !== f0.id); if (o) side[1].f = o.id; else side[1].empty = true; }
    let from = 0;
    const box = el('div', { style: 'position:absolute;left:0;top:0;width:431px;height:281px' });
    const fleetOf = (i) => g.fleets.find(f => f.id === side[i].f) || null;
    const lines = (f) => (f ? H().fleetDesigns(g, f).map(d => ({ did: d.id, cols: [[d.name, 7], [String(f.ships[d.id]), 147, true]] })) : []);
    const move = (n) => {
      const src = fleetOf(from), dstI = 1 - from, L = lines(src), ln = L[side[from].st.pick];
      if (!src || !ln) { a.beep(); return; }
      const nf = H().splitFleet(g, src, { [ln.did]: n });
      const dst = fleetOf(dstI);
      if (dst) { if (H().canMerge && !H().canMerge(g, dst, nf)) { H().mergeFleets(g, src, nf); a.beep(); draw(); return; } H().mergeFleets(g, dst, nf); }
      else { side[dstI].f = nf.id; side[dstI].empty = false; }
      if (!H().fleetCount(src)) { g.fleets.splice(g.fleets.indexOf(src), 1); side[from].f = null; side[from].empty = true; if (a.UI.selFleet === src.id) a.UI.selFleet = null; }
      draw();
    };
    const draw = () => {
      box.innerHTML = '';
      const fl = fleets();
      [0, 1].forEach((i) => {
        const L = i ? 249 : 14, sel = el('select', { 'aria-label': 'Fleet', style: K.at20([18, L + 13, 37, L + 113]) + ';font:' + CH });
        fl.forEach((f, k) => { if (f.id === side[1 - i].f) return; sel.append(el('option', { value: String(f.id) }, `Fleet ${k + 1}`)); });
        if (side[i].empty || side[i].f == null) sel.append(el('option', { value: '' }, `Fleet ${fl.length + 1}`));
        sel.value = side[i].f == null ? '' : String(side[i].f);
        sel.addEventListener('change', () => { side[i].f = sel.value ? +sel.value : null; side[i].empty = !sel.value; side[i].st.pick = -1; draw(); });
        box.append(sel, list10([50, L, 201, L + 163], lines(fleetOf(i)), side[i].st, { label: 'Ships', redraw: draw, pick: () => { from = i; side[1 - i].st.pick = -1; } }));
        box.append(button('New', [207, L + 46, 226, L + 106], () => { side[i].f = null; side[i].empty = true; side[i].st.pick = -1; draw(); }));
        box.append(button('Delete', [231, L + 46, 250, L + 106], () => { side[i].empty = false; const o = fleets().find(f => f.id !== side[1 - i].f); side[i].f = o ? o.id : null; draw(); }, { off: !(side[i].empty && side[i].f == null) }));
      });
      const arr = from === 0 ? ['>> 1 >>', '>> 10 >>'] : ['<< 1 <<', '<< 10 <<'];
      box.append(button(arr[0], [76, 183, 95, 243], () => move(1)), button(arr[1], [115, 183, 134, 243], () => move(10)));
    };
    draw();
    const dl = K.dlog20(431, 281, button('Done', [238, 183, 257, 248], () => { a.closeModal(); a.save(); redraw(); }, { def: true }), box);
    a.modal('', dl, { cls: 'mac12 dl20w mac10dlg', label: 'Organize Fleets' });
    return true;
  }

  // Compare Players (p. 37; the figure is 460 x 281): "Item" and "Rank" over a box of lines, "Your Range tech is 6." with "2nd (tied)",
  // the five technologies, "You have 1 star.", "Your income is $20,686.", "Your ship power is 103.", then the turn's time limit and "There
  // are currently 5 players in the game." (players out, whose income is 0, not counted: p. 36); Done.
  const ORD = (n) => (n === 1 ? L10('1st') : L10('%d' + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'), n));
  function compare10() {
    const a = A(), el = a.el, g = G(), me = a.me(), live = g.players.filter(p => p.alive && !p.surrendered);
    if (!H().rules(g).shipPower) return false; // ("ship power" is a ruleset's own measure: one without it keeps its own Compare window)
    const rank = (f) => { const v = f(me), above = live.filter(p => f(p) > v).length, tie = live.filter(p => p !== me && f(p) === v).length; return tie ? L10('%s (tied)', ORD(above + 1)) : ORD(above + 1); };
    const inc = (p) => Math.round(H().projected(g, p).income), pow = (p) => Math.round(H().shipStrength(g, p)), nst = (p) => H().colonies(g, p.id).length;
    const T = [['Range', 'range'], ['Speed', 'speed'], ['Weapons', 'weapons'], ['Defense', 'shields'], ['Mini', 'mini']];
    const rows = T.map(([w, k]) => ({ cols: [[L10(`Your ${w} tech is %s.`, me.tech[k]), 7], [rank(p => p.tech[k]), 211]] }));
    const n = nst(me);
    rows.push({ cols: [[n === 1 ? L10('You have 1 star.') : L10('You have %s stars.', n), 7], [rank(nst), 211]] });
    rows.push({ cols: [[L10('Your income is %s.', money(inc(me))), 7], [rank(inc), 211]] });
    rows.push({ cols: [[L10('Your ship power is %s.', nice(pow(me))), 7], [rank(pow), 211]] });
    rows.push({ cols: [[L10('There is no turn time limit.'), 7]] });
    rows.push({ cols: [[L10('There are currently %s players in the game.', live.length), 7]] });
    const st = { top: 0, pick: -1 }, box = el('div', { style: 'position:absolute;left:0;top:0;width:460px;height:281px' });
    const draw = () => { box.innerHTML = ''; box.append(label('Item', [8, 18, 24, 80]), label('Rank', [8, 211, 24, 280]), list10([24, 14, 219, 424], rows, st, { label: 'Compare Players', redraw: draw, pick: () => { st.pick = -1; } })); };
    draw();
    const dl = K.dlog20(460, 281, button('Done', [238, 345, 257, 405], () => a.closeModal(), { def: true }), box);
    a.modal('', dl, { cls: 'mac12 dl20w mac10dlg', label: 'Compare Players' });
    return true;
  }
  // Create New Galaxy (the 1.0 manual, p. 34; the figure is 501 x 299 with its frame): over the remake's New Game form when the 1.0 rules
  // are chosen, its fields the form's own (people, computers, js/rules-10.js's stars, map style, speed and skill). "Max # of Human Players",
  // "# of Computer Players" and "Number of Stars" each with its figure, its least, a scroll bar and its most; Map Style, Game Speed, Comp.
  // Skill and Turn Length as radio buttons; Create (the default) and Cancel. Turn Length's timed choices are dimmed: the remake has no
  // clock to keep them (2.0 dropped them too: "we couldn't adjust for people with different clock settings", 2.0 p. 69). The remake's own
  // choices (version, skin, language ...) under "More…", as the 2.0.1 skin's.
  function createGalaxy10(f) {
    const a = A(), el = a.el, win = f.closest('.win'); if (!win || f.querySelector('.cg10')) return;
    const field = (n) => f.querySelector(`[name="${n}"]`), fire = (n) => { n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); };
    const parts = [label('Create New Galaxy', [8, 87, 24, 260])];
    const bar = (title, top, name, min, max, get, set) => {
      const v = K.raw('span', String(get()), { class: 'dt20', style: K.at20([top + 1, 180, top + 17, 214]) + ';text-align:right' });
      const sl = el('input', { type: 'range', min, max, value: get(), style: K.at20([top, 270, top + 16, 371]), 'aria-label': title,
        oninput: (e) => { set(e.target.value); v.textContent = e.target.value; } });
      parts.push(label(title, [top + 1, 21, top + 17, 175]), v, label(String(min), [top + 1, 240, top + 17, 262]), sl, label(String(max), [top + 1, 385, top + 17, 420]));
      return sl;
    };
    const hum = field('humans'), comp = field('computers'), stars = field('t_stars');
    bar('Max # of Human Players:', 33, 'humans', 1, 10, () => (hum ? hum.value : 1), (x) => { if (hum) { hum.value = String(Math.min(x, Math.max(...[...hum.options].filter(o => !o.hidden).map(o => +o.value || 0)))); fire(hum); } });
    bar('# of Computer Players:', 65, 'computers', 0, 10, () => (comp && /^\d+$/.test(comp.value) ? comp.value : 4), (x) => { if (comp) { comp.value = String(x); fire(comp); } });
    bar('Number of Stars:', 95, 't_stars', 32, 109, () => (stars ? stars.value : 60), (x) => { if (stars) { stars.value = String(x); fire(stars); } });
    const radios = (title, top, name, opts) => {
      const s = field(name); parts.push(label(title, [top, 21, top + 16, 130]));
      opts.forEach(([v, t, x, off]) => {
        const r = el('input', { type: 'radio', name: 'cg10_' + name, value: v, disabled: off ? 'disabled' : null, style: K.at20([top + 2, x, top + 14, x + 12]) + ';margin:0', 'aria-label': t,
          onchange: () => { if (s) { s.value = v; fire(s); } } });
        if (s ? s.value === v : v === 'never') r.checked = true;
        parts.push(r, label(t, [top, x + 16, top + 16, x + 100]));
      });
    };
    radios('Map Style:', 145, 't_shape', [['spiral', 'Spiral', 126], ['circle', 'Circle', 226], ['random', 'Random', 326]]);
    radios('Game Speed:', 167, 't_speed', [['normal', 'Normal', 126], ['fast', 'Fast', 226]]);
    radios('Comp. Skill:', 190, 't_iq', [['dumb', 'Dumb', 126], ['average', 'Average', 226], ['smart', 'Smart', 326]]);
    radios('Turn Length:', 219, 'cg10_turn', [['10m', '10 Mins.', 115, true], ['24h', '24 Hours', 194, true], ['24w', '24 Hrs./Wkdys.', 277, true], ['never', 'Never', 403]]);
    let opened = false;
    const more = el('button', { type: 'button', class: 'ok20', style: 'position:absolute;left:13px;top:251px;min-width:0;padding:0 6px;height:20px;z-index:2', title: 'The remake’s own choices: version, skin, language and more', onclick: () => { opened = !opened; dress(); } }, K.raw('span', 'More…'));
    const box = K.dlog20(487, 285,
      button('Create', [249, 191, 268, 255], () => f.requestSubmit(), { def: true }),
      button('Cancel', [251, 298, 268, 359], () => a.closeModal()), more,
      el('div', { style: 'position:absolute;inset:0' }, ...parts));
    const holder = el('div', { class: 'cg20 cg10' }, box);
    const rest = [...f.childNodes]; f.prepend(holder); K.fit20(holder, box);
    const rs = field('rules'), dress = () => { const on = !rs || rs.value === '10'; box.style.display = on ? '' : 'none'; holder.style.display = on ? '' : 'none'; win.classList.toggle('mac10dlg', on && !opened); const mb = f.querySelector('.ngmore'); if (mb && opened) mb.open = true;
      for (const n of rest) if (n.style) n.style.display = on && !opened ? 'none' : ''; };
    if (rs) rs.addEventListener('change', dress); dress();
  }
  // Create New Ship Type (pp. 24, 28-29; no figure): "You just move the scroll bars around to set the qualities of the new ship. The rightmost
  // side of the scroll bar is always whatever your current Tech level is." No classes to choose: "A Colony Ship is any ship that has
  // 'Colony Ship' checked"; a satellite is a ship whose "Speed or their Range is zero. Probably both"; a scout "any ship whose name begins with
  // the word 'Scout'" (p. 29); the rest are fighters. The layout is the remake's (in the manner of 1.0's other dialogs: Chicago 12, the
  // scroll bars of Create New Galaxy), as is the line saying what the ship will be. The qualities are 1.0's words (Defense: the Tech Spending
  // Window, p. 18). The design is then the ruleset's: a satellite or a scout takes that kind's limits (Jake, 3 Dec 2026: an interpretation).
  function createType10() {
    const a = A(), el = a.el, g = G(), p = a.me();
    if (p.designs.filter(d => !d.scrapped).length >= (H().rules(g).maxDesigns || 20)) { if (a.beep) a.beep(); return; }
    const Q = [['R', 'Range:'], ['V', 'Speed:'], ['W', 'Weapons:'], ['S', 'Defense:'], ['M', 'Mini:']];
    const top = { R: p.tech.range, V: p.tech.speed, W: p.tech.weapons, S: p.tech.shields, M: p.tech.mini };
    const st = { R: Math.min(3, top.R), V: Math.min(1, top.V), W: Math.min(1, top.W), S: Math.min(1, top.S), M: 0, colony: false, name: '' };
    const kind = () => (st.colony ? 'colony' : (!st.R || !st.V) ? 'satellite' : /^scout/i.test(st.name) ? 'scout' : 'fighter');
    const spec = () => { const t = kind(), L = H().designLimits(g, p, t), o = { type: t, name: st.name };
      for (const [k] of Q) { const mn = H().designMin(g, k, t); o[k] = Math.max(mn, Math.min(Math.max(mn, L[k] || mn), st[k])); } return o; };
    const parts = [label('Create New Ship Type', [8, 105, 24, 300])];
    const name = el('input', { type: 'text', maxlength: 15, 'aria-label': 'Name', style: K.at20([36, 75, 54, 240]) + ';font:' + CH + ';box-sizing:border-box;border:1px solid #000;padding:0 2px',
      oninput: () => { st.name = name.value.trim(); show(); }, onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); create(); } } });
    name.setAttribute('translate', 'no'); parts.push(label('Name:', [37, 21, 53, 70]), name);
    const vals = {};
    Q.forEach(([k, t], i) => {
      const y = 66 + 24 * i, v = K.raw('span', '', { class: 'dt20', style: K.at20([y + 1, 100, y + 17, 134]) + ';text-align:right' });
      const sl = el('input', { type: 'range', min: 0, max: top[k], value: st[k], style: K.at20([y, 170, y + 16, 300]), 'aria-label': t.slice(0, -1),
        oninput: (e) => { st[k] = +e.target.value; show(); } });
      parts.push(label(t, [y + 1, 21, y + 17, 95]), v, label('0', [y + 1, 150, y + 17, 166]), sl, label(String(top[k]), [y + 1, 306, y + 17, 330])); vals[k] = v;
    });
    const cb = el('input', { type: 'checkbox', style: 'margin:0', 'aria-label': 'Colony Ship', onchange: (e) => { st.colony = e.target.checked; show(); } });
    parts.push(el('label', { style: K.at20([188, 21, 204, 160]) + ';display:flex;align-items:center;gap:4px;white-space:nowrap;font:' + CH }, cb, K.raw('span', 'Colony Ship')));
    const what = K.raw('span', '', { class: 'dt20', style: K.at20([212, 21, 228, 330]) + ';white-space:nowrap' }), cost = K.raw('span', '', { class: 'dt20', style: K.at20([230, 21, 246, 330]) + ';white-space:nowrap' });
    parts.push(what, cost);
    const KIND = { colony: 'a Colony Ship', satellite: 'a Satellite (no Speed or no Range)', scout: 'a Scout (its name begins with “Scout”)', fighter: 'a Fighter' };
    const show = () => {
      for (const [k] of Q) vals[k].textContent = String(st[k]);
      const o = spec(), c = H().designCost(g, o);
      what.textContent = 'This will be ' + KIND[o.type] + '.';
      cost.textContent = `Cost: $${nice(c.protoTotal != null ? c.protoTotal : c.money)}(D)  $${nice(c.money)}(P)  ${nice(c.metal)} Metal`;
    };
    const create = () => {
      const o = spec(); if (!o.name) o.name = H().designName(g, p, o.type);
      H().findOrCreateDesign(g, p, o); a.closeModal(); a.save(); a.renderPanel();
    };
    const box = K.dlog20(350, 290,
      button('Create', [258, 254, 277, 318], create, { def: true }),
      button('Cancel', [260, 176, 277, 237], () => a.closeModal()),
      el('div', { style: 'position:absolute;inset:0' }, ...parts));
    box.classList.add('ct10');
    show();
    a.modal('', box, { cls: 'mac12 dl20w', label: 'Create New Ship Type' });
    setTimeout(() => name.focus(), 0);
  }
  const battleWindow0 = window.HOMAC12 && window.HOMAC12.battleWindow;
  const window0 = window.HOMAC12 && window.HOMAC12.window, panel0 = window.HOMAC12 && window.HOMAC12.panel, youWon0 = window.HOMAC12 && window.HOMAC12.youWonLayout;
  function windows10(name, ...x) {
    if (G() && en()) {
      if (name === 'build' && build10(x[0])) return true;
      if (name === 'compare' && compare10()) return true;
      if ((name === 'split' || name === 'group' || name === 'organize') && G()) { const f = name === 'split' ? x[0] : (K.selFleet() && K.selFleet().star === x[0] ? K.selFleet() : G().fleets.find(f => f.owner === ME() && f.star === x[0] && f.to == null && !f.sat)); if (f && organize10(f)) return true; }
    }
    return window0 ? window0(name, ...x) : false;
  }

  // ---------- the alerts (pp. 38-40) ----------
  // An alert in 1.0's dialog frame (pp. 21-37): the words in Chicago, OK the default button. "Announce Events: Will inform you with dialogs
  // about the most important events (besides battles) that occurred during turn update, like technology advances, new planets, and things
  // like that" (p. 39): with it on, those reports come as these alerts, the rest only in the Report Window (1.0 had no report bubble: 1.2's).
  // You Won and You Lost (later rulesets: 1.0 named no winner) come the same way. The alert's size and its lack of an icon are the remake's.
  function alert10(text, done) {
    const a = A(), el = a.el, W = 340;
    const p = el('p', { style: `position:absolute;left:14px;top:12px;width:${W - 28}px;margin:0;font:15px/16px 'Mac Chicago 12', Chicago, sans-serif;color:#000;white-space:normal` });
    p.append(a.degText(text)); p.setAttribute('translate', 'no');
    const lines = Math.max(1, Math.ceil(text.length / 38)), Hh = 12 + 16 * lines + 46;
    const ok = button('OK', [Hh - 32, W - 80, Hh - 13, W - 22], () => { a.closeModal(); if (done) done(); }, { def: true });
    const dl = K.dlog20(W, Hh, ok, p); dl.setAttribute('data-plain', ''); // (words and buttons alone: Space answers it with modern conveniences, spaceBox below)
    a.modal('', dl, { cls: 'mac12 dl20w mac10dlg', label: text.slice(0, 60) });
    setTimeout(() => ok.focus(), 0);
    return true;
  }
  // The question at End Turn when colonies are left short (Spending Warnings, p. 38: "Warns you when you end your turn if you're not spending
  // enough money to support some of your planets"; the manual shows neither its words nor its box). The same alert, with 1.2's two buttons
  // (ALRT 5060: "Let 'em Die", the default, at the right, "Cancel" 12 to its left, 79 and 77 wide), and the words the rules give (1.0's rules take
  // 1.2's, rs.alertWords.spend). Until 26 Dec 2026 it came in the remake's "Are you sure?" box (Crossover 51). Return lets them die, Escape cancels.
  function ask10(text, yes, labels) {
    const a = A(), el = a.el, W = 340, [y, n] = labels;
    const p = el('p', { style: `position:absolute;left:14px;top:12px;width:${W - 28}px;margin:0;font:15px/16px 'Mac Chicago 12', Chicago, sans-serif;color:#000;white-space:normal` });
    p.append(a.degText(text)); p.setAttribute('translate', 'no');
    const lines = Math.max(1, Math.ceil(text.length / 38)), Hh = 12 + 16 * lines + 46;
    const go = button(y, [Hh - 32, W - 101, Hh - 12, W - 22], () => { a.closeModal(); yes(); }, { def: true });
    const no = button(n, [Hh - 32, W - 190, Hh - 12, W - 113], () => a.closeModal());
    // (the remake's "Why?", a modern convenience: js/why.js, at the bottom left, clear of the buttons; Crossover 46)
    const why = a.whyAsk ? a.whyAsk(y, n) : null;
    const wb = why ? button(L10('Why?'), [Hh - 32, 14, Hh - 12, 74], () => a.showWhy(why, () => { if (wb.isConnected) wb.focus(); })) : null;
    const dl = K.dlog20(W, Hh, ...(wb ? [wb] : []), no, go, p); dl.setAttribute('data-plain', '');
    a.modal('', dl, { cls: 'mac12 dl20w mac10dlg', label: text.slice(0, 60) });
    setTimeout(() => go.focus(), 0);
    return true;
  }
  // Return or Enter with the keyboard on the page, not on the box (a click outside it): the outlined button, as the Mac's Dialog Manager presses it (and the
  // Enter that Space sends, Crossover 70)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.defaultPrevented || e.target !== document.body) return;
    const top = [...document.querySelectorAll('.scrim')].pop(), d = top && top.querySelector('[data-plain]'); if (!d) return;
    const b = d.querySelector('button.def20'); if (b) { e.preventDefault(); b.click(); }
  });
  // About Spaceward Ho! 1.0…: no copy of 1.0 survives, so its own About box is unknown (the manual names none). This one is the remake's: it says
  // how this version was made and opens the manual it was made from (Jake, 7 Dec 2026). The alerts' box and Chicago 12, as alert10.
  function about10() {
    const a = A(), el = a.el, W = 420, F = "font:15px/17px 'Mac Chicago 12', Chicago, sans-serif;color:#000";
    const M = (window.HOMANUALS || {})['10'], man = M && M.en ? M.en[0] : 'assets/manuals/1.0/index.html';
    const link = (href, t) => { const x = el('a', { href, target: '_blank', rel: 'noopener', style: 'color:#000;text-decoration:underline' }); x.textContent = t; return x; };
    const para = (gap, ...kids) => { const q = el('p', { style: `margin:${gap}px 0 0;${F};white-space:normal` }); q.append(...kids); q.setAttribute('translate', 'no'); return q; };
    const T = (t) => document.createTextNode(t);
    const text = el('div', { style: `position:relative;padding:14px 18px 56px;width:${W}px;box-sizing:border-box` },
      para(0, el('b', null, 'Spaceward Ho! 1.0')),
      para(0, T('Delta Tao Software, 1990. By Peter Commons and Joe Williams.')),
      para(14, T('No copy of the 1.0 program is known to survive. This version was rebuilt from its manual, the only part of it left: every window is redrawn to match the manual\u2019s screen shots, and the rules are Mac 1.2\u2019s (read from its code) with every difference the 1.0 manual states and every change the 2.0 manual lists in \u201cChanges From Version 1.\u201d Where neither manual says, it does what 1.2 does.')),
      para(14, T('Both manuals come from PC Games Vault (pcgamesvault.com); Jake Wilson scanned them at 300 dpi.')),
      para(14, link(man, 'Read the 1.0 manual'), T('  \u2022  '), link('assets/manuals/1.0.pdf', 'The scanned manual (PDF)')));
    const ok = button('OK', [0, 0, 20, 62], () => a.closeModal(), { def: true });
    ok.style.top = 'auto'; ok.style.left = 'auto'; ok.style.right = '24px'; ok.style.bottom = '14px';
    const box = K.dlog20(W, 0, text, ok); box.style.height = 'auto';
    a.modal('', box, { cls: 'mac12 dl20w mac10dlg', label: 'About Spaceward Ho! 1.0' });
    setTimeout(() => ok.focus(), 0);
  }
  const important = (m) => !!(m.tech || m.big || /colonized|new colony|eliminated|won the game|has just become a profitable colony|destroyed your colony|supernova|has gone nova/i.test(String(m.text || '')));
  const afterMsg0 = window.HOMAC12 && window.HOMAC12.afterMsg;
  const alert0 = window.HOMAC12 && window.HOMAC12.alert;
  function afterMsg10(box, ctx) {
    if (afterMsg0) afterMsg0(box, ctx);
    const on = K.own() && en() && document.documentElement.classList.contains('mac10lay');
    const card = box && box.querySelector('.card:not(.end):not(.waiting)'), m = ctx && ctx.inbox && ctx.inbox[ctx.idx];
    // (the message area takes no room and no clicks while a report is passed by: html.mac10lay #msg.m10wait)
    if (box) box.classList.toggle('m10wait', !!(on && card && m));
    if (!on || !card || !m || card.dataset.m10) return;
    card.dataset.m10 = '1';
    const next = () => { if (card.isConnected) card.click(); };
    const go = () => { if (important(m) && !m.battle) alert10(H().say(G(), m.text), next); else next(); };
    // (a battle this report announces opens first, with Always Review Battles on: wait for it to close)
    const wait = () => { if (document.querySelector('.scrim')) setTimeout(wait, 150); else go(); };
    setTimeout(wait, 60);
  }

  // ---------- the menus ----------
  // 1.0's Windows menu (p. 7) and Options menu (p. 38) as the figures have them; Ships and Galaxy hold the commands the manual names
  // (Build Ships..., Organize Fleets..., Create New Ship Type, List Ship Types..., Scrap Current Fleet; Review Battle at this Star,
  // Compare Players..., Zoom in and out), in an order the manual doesn't give. File and Edit are 1.2's.
  const it = K.it, P = () => A().Prefs, noGame = K.noGame;
  const toggleWin = (k) => () => { if (closed.has(k) || hideAll) { closed.delete(k); hideAll = false; } else closed.add(k); saveClosed(); A().renderPanel(); };
  function menu10() {
    const M = K.menuLayout12();
    M.Ships = [
      it(() => (K.mine() ? 'Build Ships…' : 'Build Ships…'), () => { if (K.mine()) A().openBuild(K.selStar().id); }, { ghost: () => noGame() || !K.mine(), key: 'B' }),
      it('Organize Fleets…', () => { const f = K.selFleet(); if (f && f.star != null && f.to == null) organize10(f); }, { ghost: () => noGame() || !(K.selFleet() && K.selFleet().star != null) }),
      '-',
      it('Create New Ship Type', () => (en() ? createType10() : K.createType()), { ghost: noGame, key: 'K' }),
      it('List Ship Types…', () => A().openScrapTypes(), { ghost: () => noGame() || !A().me().designs.some(d => !d.scrapped) }),
      it(() => (K.selFleet() && K.selFleet().scrap301 ? 'Don’t Scrap Current Fleet' : 'Scrap Current Fleet'), () => { const f = K.selFleet(); if (f) A().toggleScrapFleet(f); }, { ghost: () => noGame() || !K.selFleet() }),
    ];
    M.Galaxy = [
      it('Review Battle at this Star', () => { const b = K.lastBattle(); if (b) A().openBattle(b.id); }, { ghost: () => noGame() || !K.lastBattle(), key: 'R' }),
      it('Compare Players…', () => A().openCompare(), { ghost: noGame }),
      '-',
      it('Zoom In', () => { const m = A().map(); A().zoomAt(m.w / 2, m.h / 2, 1.3); }, { ghost: () => noGame() || K.atZoom(-1), key: '=' }),
      it('Zoom Out', () => { const m = A().map(); A().zoomAt(m.w / 2, m.h / 2, 1 / 1.3); }, { ghost: () => noGame() || K.atZoom(0), key: '-' }),
    ];
    M.Options = [
      // (both dimmed in the figure: they are for a game of several Macs; "I'll Update Turns" ticked)
      it('Turn Always Done', () => {}, { ghost: () => true }),
      it('I’ll Update Turns', () => {}, { ghost: () => true, checked: () => true }),
      '-',
      it('Show Report Window', () => { P().m10report = P().m10report === false; A().savePrefs(); }, { ghost: noGame, checked: () => P().m10report !== false }),
      // ("Warns you when you end your turn if you're not spending enough money to support some of your planets", p. 38: the End Turn
      // question, js/skins/classic/ui.js doEndTurn; the Report Window's notes on spending, p. 12, come whatever it says)
      it('Spending Warnings', () => { const g = G(); g.opts.underfundWarnings = g.opts.underfundWarnings === false; A().save(); }, { ghost: noGame, checked: () => !!G() && G().opts.underfundWarnings !== false }),
      it('Always Review Battles', () => { P().review = !A().prefReview(); A().savePrefs(); }, { ghost: noGame, checked: () => A().prefReview() }),
      it('Announce Events', () => { P().showMsgs = P().showMsgs === false; A().savePrefs(); }, { ghost: noGame, checked: () => P().showMsgs !== false }),
      '-',
      // (pp. 31, 40: off, a battle reviewed is only the text in the Report Window; on, the battle window too)
      it('Graphic Battles', () => { P().m10graphic = !graphic(); A().savePrefs(); }, { ghost: () => noGame() || !en(), checked: () => !en() || graphic() }),
      // (a ruleset's own choice where it has one: the 1.0 reconstruction's opts.scouts10; elsewhere what the ruleset does, dimmed)
      it('Scouts in New Fleets', () => { const g = G(); g.opts.scouts10 = g.opts.scouts10 === false; A().save(); }, { ghost: () => noGame() || !H().rules(G()).reconstructed, checked: () => !G() || G().opts.scouts10 !== false }),
      // ("Automatically spend enough money on newly colonized stars", p. 40: the rules' share for a new colony, rules-dos's, which the 1.2
      // rules and the 1.0 reconstruction share; off, a new colony gets nothing until you give it some. Dimmed with the rulesets that don't)
      it('Spend On New Stars', () => { const p = A().me(); p.noSpendNew = !p.noSpendNew; A().save(); }, { ghost: () => noGame() || !H().rules(G()).reconstructed, checked: () => !G() || !A().me().noSpendNew }),
      '-',
      it('Sound', () => { A().Sound.on = !A().Sound.on; A().savePrefs(); }, { ghost: noGame, checked: () => A().Sound.on }),
    ];
    const W = (label, k) => it(label, toggleWin(k), { ghost: noGame, checked: () => shown(k) });
    delete M.Window; // (1.0 calls it Windows, and it comes before Ships: p. 7, "Windows  Ships  Galaxy  Op...")
    M.Windows = [
      W('Budget Window', 'budget'), W('Planet Window', 'planet'),
      W('Fleet Window', 'fleet'),
      W('Tech Spending Window', 'tech'), W('Report Window', 'report'), W('Help Window', 'help'),
      '-',
      it('Hide Floating Windows', () => { hideAll = !hideAll; A().renderPanel(); }, { ghost: noGame, key: 'W' }),
    ];
    // a later ruleset's items, where the 1.2 skin puts them and shown only when the ruleset has them: the fleet orders (battle stance,
    // arrive late) at the foot of Ships, Evacuate at the foot of Galaxy, the preferences at the foot of Options (K.menuLayout12's own)
    const M12 = K.menuLayout12();
    M.Ships.push(...M12.Ships.slice(9)); M.Galaxy.push(M12.Galaxy[6]); M.Options.push(...M12.Options.slice(6));
    return { File: M.File, Edit: M.Edit, Windows: M.Windows, Ships: M.Ships, Galaxy: M.Galaxy, Options: M.Options };
  }

  // The players' faces in the later rulesets' windows (Players, Give, Send Message, Surrender, the players' pane ...): the 1.2 skin draws them
  // from the DOS game's icons (dos:i / dos:s 1000 you, 2000 + face another, + 500 a woman). In this skin each is the player's own picture
  // from the map: you the cowboy hat, a rival his bad guy or her bad gal (badOf: by the rival's place, as the map). The table's entries
  // answer with 1.0's picture while a game is open, and with the DOS one otherwise (a later page may set them: the setter keeps it).
  let facesIn = false;
  function installFaces() {
    const a = A(); if (facesIn || !a || !a.IMG) return; facesIn = true;
    const ready = (im) => im && im.complete && im.naturalWidth;
    const hook = (key, pick) => {
      let orig = a.IMG[key];
      Object.defineProperty(a.IMG, key, { configurable: true, enumerable: true, set(v) { orig = v; }, get() { const im = G() && K.own() ? PIC[pick()] : null; return ready(im) ? im : orig; } });
    };
    for (const k of ['i', 's']) {
      hook(`dos:${k}1000`, () => 'colony'); hook(`dos:${k}1500`, () => 'colony');
      for (let f = 0; f < 20; f++) { hook(`dos:${k}${2000 + f}`, () => badOf(f, false)); hook(`dos:${k}${2500 + f}`, () => badOf(f, true)); }
    }
  }

  // Name a Star (later rulesets: 1.0 named no winner, and had no ranks): 1.2's dialog (DLOG 4050) in 1.0's frame, the remake's own layout in
  // the manner of the manual's dialogs (Jake, 17 Dec 2026: free rein): the cowboy planet where 1.2 had its picture, the ruleset's words in
  // Chicago, the field, Cancel and OK (the default). The form and what it does are the page's own (openNameStar).
  const nameStar0 = window.HOMAC12 && window.HOMAC12.nameStarLayout;
  function nameStar10(f, o) {
    const a = A(), el = a.el, NS = o.NS, im = PIC.colony;
    const decline = f.querySelector('button[type=button]');
    f.innerHTML = ''; f.classList.add('dl20'); f.setAttribute('style', 'position:relative;width:340px;height:196px');
    const CH12 = "15px/16px 'Mac Chicago 12', Chicago, sans-serif", p = (t, font) => (t ? K.raw('p', t, { style: 'margin:0;white-space:normal;font:' + (font || CH12) }) : null);
    o.inp.setAttribute('style', "width:150px;height:20px;box-sizing:border-box;padding:0 3px;border:1px solid #000;border-radius:0;background:#fff;color:#000;font:" + CH12 + ';outline:none');
    o.err.setAttribute('style', 'margin:0;min-height:12px;font:' + K.G9);
    // (the words flow down a column, as a ruleset gives one to four of them)
    f.append(el('img', { src: im ? im.src : '', alt: '', style: K.at20([14, 16, 46, 48]) + ';image-rendering:pixelated;background:#000' }),
      el('div', { style: K.at20([12, 70, 160, 330]) + ';display:flex;flex-direction:column;gap:6px' }, ...[p(NS.text), p(NS.rule, K.G9), p(NS.hint, K.G9), p(NS.label || 'New Star Name:'), o.inp, o.err].filter(Boolean)));
    if (decline) { decline.className = 'ok20'; decline.setAttribute('style', K.at20([164, 160, 183, 230]) + ';min-width:0;padding:0'); decline.textContent = ''; decline.append(K.raw('span', NS.cancel || 'Cancel')); f.append(decline); }
    f.append(el('button', { type: 'submit', class: 'ok20 def20', style: K.at20([164, 252, 183, 322]) + ';min-width:0;padding:0' }, K.raw('span', NS.ok || 'OK')));
    return 'mac12 dl20w mac10dlg';
  }

  // Armageddon and supernovas (3.0.1 on; 1.0 had neither): only 3.0.1's and 4.0.5's own skins draw them (DoArmageddonGraphic, DoSupernovaGraphic).
  // Here, the remake's own, as a black-and-white Mac of 1990 might: "Oh No! It's armageddon!" shakes the screen (two pixels each way, six ticks
  // a step, twice round, as 4.0.5's shake), and a star gone supernova inverts the whole screen and back, twice (the Mac's own flash, InvertRect
  // over the screen). The map then shows the star's nova and its wreck (drawStar). Not with reduced motion asked for.
  function beforeCard10(m, again) {
    if (!K.own() || !G() || !document.documentElement.classList.contains('mac10lay')) return false;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const t = String(m.text || ''), de = document.documentElement, main = document.getElementById('main');
    const arm = /^Oh No!/.test(t) && /armageddon/i.test(t), nova = /caused half of the stars to supernova|has just gone supernova/i.test(t);
    if (!arm && !nova) return false;
    const steps = arm ? [[2, 2], [2, 0], [0, 2], [0, 0], [2, 2], [2, 0], [0, 2], [0, 0]] : [1, 0, 1, 0];
    let i = 0;
    const tick = () => {
      if (i >= steps.length) { if (main) main.style.transform = ''; de.style.filter = ''; again(); return; }
      const st = steps[i++];
      if (arm) { if (main) main.style.transform = `translate(${st[0] * (K.MACS.s || 1)}px, ${st[1] * (K.MACS.s || 1)}px)`; }
      else de.style.filter = st ? 'invert(1)' : '';
      setTimeout(tick, 100);
    };
    tick();
    return true;
  }

  // "Show Report Window": the Report Window opens at the beginning of each turn, even if you had closed it (p. 12)
  const afterTurn0 = window.HOMAC12 && window.HOMAC12.afterTurn;
  return {
    drawStar,
    // "If you double click on the star name, or the star itself in the Star Map, you will open up its Planet Window" (p. 15); 1.2 opens Build
    // Ships there. (English only, as the windows: in another language the 1.2 skin's)
    starDbl(s) { if (!en() || !K.own()) return false; A().UI.sel = s; if (closed.has('planet') || hideAll) { closed.delete('planet'); hideAll = false; saveClosed(); } redraw(); return true; },
    window: windows10,
    afterMsg: afterMsg10,
    // ("Why?", a modern convenience: js/why.js; the Budget Window draws a losing colony's least share as its black line, p. 24; Fix Spending is in the
    // Galaxy menu with modern conveniences on, menus below; Crossover 46)
    why: () => ({ line: true }),
    // (Space answers an alert or question as Return does, a modern convenience: js/skins/classic/ui.js, Crossover 70. Return presses the outlined button
    // wherever the keyboard is, the Mac's own rule, above)
    spaceBox: () => { const top = [...document.querySelectorAll('.scrim')].pop(), d = top && top.querySelector('[data-plain]'); return d && !d.querySelector('input, select, textarea') ? d : null; },
    showMsgsPref: true, // (Announce Events off: the reports go only to the Report Window, as the page does for a version with that option)
    quietNext: true, // (no "next message" click: 1.0's reports went by unseen, into the Report Window)
    // the colonies-left-short question in the alert above, whatever rules are played (as 1.2's and 2.0.1's looks ask it in ALRT 5060); Full Hoedown's
    // jokes (theirs) keep the plain box. English only, as this look's other windows
    alert(kind, text, yes, theirs) {
      if (kind !== 'underfunded' || theirs || !K.own() || !en() || !G()) return alert0 ? alert0(kind, text, yes, theirs) : false;
      // (a ruleset with no words of its own for it, DOS 2.0's for one: 1.2's, as 1.2's and 2.0.1's looks put ALRT 5060's in their box)
      const own0 = (H().rules(G()).alertWords || {}).spend, r12 = H().rulesById && H().rulesById('12'), w = (own0 && own0.en) || (r12 && r12.alertWords && r12.alertWords.spend && r12.alertWords.spend.en);
      return w ? ask10(w[0], yes, [w[1], w[2]]) : (alert0 ? alert0(kind, text, yes, theirs) : false);
    },
    youWonLayout(kind, Y, done) { if (K.own() && en() && G()) return alert10(Y.text, done); const f = window.HOMAC12 && youWon0; return f ? f(kind, Y, done) : false; },
    // an ally's star (a later ruleset's alliances; 1.0 had none): a white ring over the picture, the remake's own (tools/skins/mac10_icons.py)
    allyAt: ({ x, y, view }) => (view.s / 2 >= 17 ? { x: Math.round(x - 14), y: Math.round(y - 21), w: 28, h: 8, small: false } : null),
    allyPic: () => (PIC.halo.complete && PIC.halo.naturalWidth ? PIC.halo : null),
    // the commands 1.2 has and 1.0 hasn't (Set Battle Speed, List All Fleets, List All Explored Stars, Fix Spending) stay reachable with
    // modern conveniences on (1.2 skin's menus12 puts the remake's own in the Ho! menu, the game's in Options)
    menus(M, ho) {
      K.menus12(M, ho);
      // (the Ho! menu's first item: 1.0's own About box in place of 1.2's, about10)
      if (ho[0] && /^About Spaceward Ho!/.test(String(ho[0][0]))) ho[0] = ['About Spaceward Ho! 1.0…', about10];
      const M12 = K.menuLayout12();
      // (1.0 had none of them: modern conveniences only, at the foot of Options with the page's other game commands: layoutMenus, leftoverMenu)
      const gate = (x) => (window.HOAPI.leftoverGate ? window.HOAPI.leftoverGate(null, x, null, true) : x);
      M.Galaxy.push(...[M12.Options[0], M12.Ships[3], M12.Galaxy[0], M12.Galaxy[5]].map(gate));
    },
    // three zooms, not 1.2's four: 2.0 "added a zoom level between medium and far" (the 2.0 manual, p. 69, "Changes From Version 1"), so
    // 1.0 had 1.2's far (6), medium (12) and near (17), without the 9 (the remake's closer ones with modern conveniences, as in 1.2)
    zoomTo(s0, f) {
      if (!K.own()) return Math.max(12, Math.min(140, s0 * f));
      const Z = K.zooms().filter(z => Math.abs(z - 18) > 0.5), near = (v) => Z.reduce((b, z, j) => (Math.abs(Math.log(z / v)) < Math.abs(Math.log(Z[b] / v)) ? j : b), 0);
      const cur = near(s0); let j = near(s0 * f); if (j === cur && Math.abs(Math.log(f)) >= 0.13) j = cur + (f > 1 ? 1 : -1);
      return Z[Math.max(0, Math.min(Z.length - 1, j))];
    },
    // a battle reviewed: its text in the Report Window always, the battle window only with Graphic Battles on (pp. 31, 40)
    battleWindow(b, k) {
      if (en() && G()) { battleText10(b); if (closed.has('report') || hideAll) { closed.delete('report'); hideAll = false; saveClosed(); } if (!graphic()) { REP.key = ''; A().renderPanel(); return true; } A().renderPanel(); return battle10(b, k); }
      return battleWindow0 ? battleWindow0(b, k) : false;
    },
    mapBg: '#000', bgStars: false,
    nameStarLayout(f, o) { if (en() && G()) return nameStar10(f, o); return nameStar0 ? nameStar0(f, o) : false; },
    beforeCard: beforeCard10,
    // the ships' pictures wherever a list or window shows one (List Ship Types, Build, the fleets): 1.0's manual shows none, so these are the
    // remake's own in its manner (tools/skins/mac10_ships.py), one a kind, in every language as the map's pictures are
    shipPic(d) { const im = PIC['ship-' + d.type] || PIC['ship-fighter']; if (!im) return null; const c = document.createElement('canvas'); c.width = 32; c.height = 32; const go = () => c.getContext('2d').drawImage(im, 0, 0); if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go); return c; },
    // End Turn: the manual names no way to end a turn, and its Star Map figure (p. 9) has a star where 1.2's button sits, so 1.0 has none
    // (File > End Turn ends it). The 1.0.1 patch (fix endTurnButton, js/rules-10.js) gives it 1.2's button: the same picture, place and
    // click (Jake, 3 Dec 2026). 1.2's is invisible on a Mac Plus (a colour picture System 6's QuickDraw can't draw: endTurnUnseenOn,
    // docs/12-findings.md), which is 1.2's own fault; 1.0.1's shows in every look.
    endTurnShown: () => !G() || H().rules(G()).id !== '10' || H().fixed(G(), 'endTurnButton'),
    endTurnUnseenOn: null,
    panel(panel, B) { installFaces(); if (en()) return panel10(panel, B || {}); const low = document.getElementById('low10'); if (low) low.remove(); document.documentElement.classList.remove('mac10lay', 'mac10help'); if (panel0) panel0(panel, B); },
    afterTurn: (go) => { const a = A(); if (a && a.Prefs && a.Prefs.m10report !== false && closed.has('report')) { closed.delete('report'); saveClosed(); } return afterTurn0 ? afterTurn0(go) : go(); },
    leftoverMenu: 'Options',
    get menuLayout() { return menu10(); },
    menuLayoutNow() { return menu10(); },
    // the title: the manual's cover (the cowboy planet), as 1.0's own start-up picture isn't known
    title(frame, IMG, Sound) {
      if (!COVER.complete || !COVER.naturalWidth) return false;
      frame.width = COVER.naturalWidth; frame.height = COVER.naturalHeight;
      frame.getContext('2d').drawImage(COVER, 0, 0);
      Sound.play(2000);
      return true;
    },
    page(doc) {
      const c = doc.querySelector('#titlescreen .credit');
      if (c) c.textContent = 'In the look of Spaceward Ho! 1.0 for the Macintosh (Delta Tao Software, 1990: written by Peter Commons), redrawn from its manual, the only part of it known to survive. The picture is the manual’s cover.';
      // (Jake, 26 Nov 2026: the manual came from PC Games Vault, as the Mac 2.0.1 disks did; credited wherever its figures or words are used)
      if (c && !doc.querySelector('#titlescreen .credit-src')) { const t = doc.createElement('p'); t.className = 'credit credit-src'; t.textContent = SOURCE; c.after(t); }
      const l = doc.querySelector('#menubar .logo'); if (l) l.textContent = 'Ho! 1.0';
      // The start-up dialog: "When Spaceward Ho! starts, you'll be given a dialog which lets you start a new game or resume a saved one.
      // Select 'New Game.'" (p. 6). No figure shows it and no copy of 1.0 survives, so the rest is the remake's guess (Jake 16 Dec 2026: "All
      // of Mac 1.0 is a guess ... You are welcome to guess on those, too"), after 2.0's start-up window (DLOG 1201: the splash in the dialog
      // frame, its buttons under it, js/skins/mac2/ui.js): the manual's cover there, and its two buttons, "New Game" (the manual's word) and
      // "Open Game" (2.0's; 1.0's word for resuming isn't known), inside the frame with the remake's own beside them
      const sp = doc.querySelector('#titlescreen .tsplash'), b = doc.querySelector('#titlescreen .tbtns'), w = sp && sp.querySelector('.wbody');
      if (sp) sp.classList.add('start10');
      const n = doc.querySelector('#tnew'), o = doc.querySelector('#tcont');
      if (n) n.textContent = 'New Game';
      if (o && n) { o.textContent = 'Open Game'; n.before(o); }
      const im = doc.querySelector('#timport'); if (im) im.textContent = 'Import a Game…';
      if (b && w) w.append(b);
    },
    // a new game in this skin: English, 1.0's only language, unless the player picks another
    newGame(f) { if (f) setTimeout(() => createGalaxy10(f), 0); const s = f && f.querySelector('select[name=lang]'); if (s && !s.dataset.m10 && [...s.options].some(o => o.value === 'en')) { s.value = 'en'; s.dataset.m10 = '1'; s.dispatchEvent(new Event('change', { bubbles: true })); } },
  };
};
})();
