// Spaceward Ho! web remake — the Mac 3.0.1 skin's pictures and hooks (see js/skins.js; the skin's entry is js/skins/mac3/ui.js,
// which loads js/skins/mac12/ui.js first for the main screen's arrangement, then this file)
//
// Spaceward Ho! 3.0.1 for the Macintosh (Delta Tao, 1993) in black and
// white, the way it looked on a Mac Plus or SE. Its icons and ship
// pictures have the same numbers as the DOS 2.0 game's colour ones (the
// DOS version was made from the Mac game), so this skin is the DOS skin
// (js/skins/dos/ui.js) pointed at the 3.0.1 pictures and sounds
// (tools/extract/mac3.py), with a few changes: ship parts are 40x40
// pictures p2600-p2926, and the title, End Turn button, selection rings
// and won/lost pictures are 3.0.1's own.
//
// The colour skin (js/skins/mac3c) is this one with the pictures from
// 3.0's "Ho! 3.0 Color Picts" file (assets/skins/mac3c, same names). The
// Mac 4.0.5 skins (js/skins/mac4, mac4c) are this one with window.HOMAC4,
// which replaces whichever of these hooks it has; the Mac 2.0.1 skins
// (js/skins/mac2, mac2c) the same with window.HOMAC2.
(function () {
'use strict';
const P = 'dos:'; // the DOS skin's name for its pictures
const colour = !!window.HOMAC3_COLOUR;
// js/skins/mac12: 1.2 (1992), the same program two years earlier, with the
// DOS game's set of icons and the big ship pictures as well
const v12 = window.HOMAC_VERSION === '1.2';
// js/skins/mac2: 2.0.1 (1992), between the two, with 1.2's icons and big ship pictures
const v2 = !!window.HOMAC2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
// Stand-ins (tools/skins/fill_art.py, window.HOFILL in js/skins/dos/ui.js):
// a picture this version hasn't got, from the nearest later version that
// has it. fillNames is HOFILL.names (needed before that file has loaded).
const fillNames = (name) => ['mac12', 'mac2', 'mac2c', 'mac3', 'mac3c', 'mac4', 'mac4c', 'w95', 'classic'].map(v => 'fill/' + v + '-' + name);
const fillPic = (IMG, name) => window.HOFILL.pic(IMG, name);
const images = {
  debris: fillNames('debris'), nova18: fillNames('nova18'), // stand-ins: only 5.0.5 has these
  p3030: 'p3530', p3040: 'p3540', // won, eliminated
  white0_0: 'i1000', white0_1: 'i1500', // you, in the Players window
};
for (let n = 0; n < 20; n++) { images['bad' + n + '_0'] = 'i' + (2000 + n); images['bad' + n + '_1'] = 'i' + (2500 + n); }
window.HOTHEME_OVER = {
  dir: v12 ? 'assets/skins/mac12/' : colour ? 'assets/skins/mac3c/' : 'assets/skins/mac3/',
  // its sounds: SOUNDS.mac3 (SOUNDS.mac12, mac3c) in js/skins.js
  images,
  battlePlanet: P + 'i1004', // a plain planet
  // Planets on the map, as 3.0.1 picks them (SetPlanetTypesForStar @a4fbc
  // in the decompile, docs/301-findings.md). r = the planet's gravity over
  // your home's, either way round (at most 2.00 good, up to 2.56 poor).
  //   yours (+500 if you're a woman): making money 1000 (1100, and 1600 for
  //     a woman, on 25 December); losing money: r <= 2: 1001, r <= 2.56:
  //     1012 (1013 under 100 metal), else 1002 (1003)
  //   explored, nobody's: r <= 2: 1004, r <= 2.56: 1010 (1011), else 1005 (1006)
  //   1007 unexplored, 1008 one of your fleets is on its way, 1009 a battle
  //   was seen there; someone else's: 2000 + face (+500 a woman); a star
  //   turning red or gone nova: 1020
  starLook(look, { G, p, s, k }) {
    const b = look.base;
    const L = (n) => ({ base: P + 'i' + n, scale: 1.45 });
    if (/^nova/.test(b)) return L(1020);
    // a star you haven't explored but know the owner of (a message, a battle) shows the owner's face, before the battle and unexplored
    // pictures (SetPlanetTypesForStar @a4fbc)
    const o = k && !k.explored && k.owner != null && k.owner !== p.id && !/^nova/.test(b) && G.players[k.owner];
    if (o) return L((o.female ? 2500 : 2000) + (o.face || 0) % 20);
    if (b === 'unknown') return L(1007);
    if (b === 'soon') return L(1008);
    if (b === 'battle') return L(1009);
    if (look.hat && look.hat.startsWith('bad')) {
      const [n, f] = look.hat.slice(3).split('_');
      return L((f === '1' ? 2500 : 2000) + (+n % 20));
    }
    const src = look.hat ? s : k;
    if (!src || (!look.hat && !k.explored)) return L(1007);
    const r = Math.max(src.g, p.homeG) / Math.max(0.01, Math.min(src.g, p.homeG));
    const band = r <= 2 ? 0 : r <= 2.56 ? 1 : 2, rich = src.metal >= 100;
    if (look.hat) { // yours
      const d = new Date(), xmas = d.getMonth() === 11 && d.getDate() === 25;
      if (HO.planetIncome(G, p, s) >= 0) return L(xmas ? (p.female ? 1600 : 1100) : p.female ? 1500 : 1000);
      return L((p.female ? 500 : 0) + [1001, rich ? 1012 : 1013, rich ? 1002 : 1003][band]);
    }
    return L([1004, rich ? 1010 : 1011, rich ? 1005 : 1006][band]);
  },
  select: P + 'p502', selectSmall: P + 'p503',
  endTurnKey: '⌘T',
  // 1.2's black-on-white ship pictures are drawn on a white battle screen
  battleBg: v12 ? '#fff' : undefined,
  // 3.0.1 on picks its own report pictures (messageLook below); only the 2.0
  // skins (1.2, 2.0.1) take later versions' for reports they never had
  cascadeReports: v12 || v2,
  // "End Turn ⌘T"; 1.2's own says "Fin Tour" (p5500), which a French game shows; the English one (endturn, 3.0.1's) any other language
  endTurnPic: P + (v12 ? 'endturn-en' : 'p5500'), // (1.2: 1.2F's lined button with the English words, drawn: tools/skins/endturn_langs.py)
  // 1.2F's End Turn button (PICT 5500, 5501) is a direct-colour picture (DirectBitsRect) that only 32-bit QuickDraw draws: on a
  // Mac Plus it is invisible, and a click on its place still ends the turn (DrawGalaxyMap @c31d6, ClickInGalaxyMap @c5f5e; Jake's
  // System 6 game, docs/12-findings.md). In the System 6 look the remake does the same; the patch (fix endTurnSeen) shows it.
  endTurnUnseenOn: v12 ? ['system6'] : null,
  // 3.0.1 (and its colour skin): the other languages' buttons. French: the French 3.0.1's own, "Fin Tour" (PICT 5500, the same
  // picture as 1.2F's: tools/extract/mac3_fr.py) in black and white; its colour file's End Turn (PICT 5000) is the English one, so
  // the colour skin shows "End Turn" in French and the patch (fix endTurnFr) a "Fin Tour" drawn in its lettering (p5500-fr-patch).
  // German, Turkish and Spanish never had a 3.0.1: drawn in its lettering (tools/skins/endturn_langs.py)
  // (1.2 and the Mac 1.0 look's patched button, 15 Dec 2026: the same picture as 3.0.1's English, so the same three drawings, copied as endturn-<l>)
  endTurnPics: v12 ? { fr: P + 'p5500', de: P + 'endturn-de', tr: P + 'endturn-tr', es: P + 'endturn-es' } : {
    de: P + 'p5500-de', tr: P + 'p5500-tr', es: P + 'p5500-es',
    get fr() {
      if (!colour) return P + 'p5500-fr-clean'; // drawn without the striped key line (Jake's call, 15 Dec 2026; it looked odd beside the English); the French 3.0.1's own, striped, is p5500-fr
      const a = window.HOTHEME && window.HOTHEME.api;
      return window.HO.fixed(a && a.G, 'endTurnFr') ? P + 'p5500-fr-patch' : undefined;
    },
  },
  // Ship pictures: engine, hull and nose side by side, as in the DOS game,
  // but 40x40 parts (2600 + the DOS part number less 100), shown twice the size.
  shipPic(d, IMG) {
    const big = v12 || v2; // 1.2 and 2.0.1 have the 81x76 parts (2100 + n) too
    const part = (n) => IMG[P + 'p' + ((big ? 2100 : 2600) + n)];
    const w = big ? 81 : 80, h = big ? 76 : 80;
    const fill = (n) => { const k = fillNames('p' + n).map(x => P + x).find(x => IMG[x]); return k ? IMG[k] : null; }; // (stand-ins only: these are 4.0.5's numbers, and 2.0.1's and 3.0.1's p2758 is a globe)
    // Dreadnoughts and Biologicals (4.0's): one 120x40 picture, twice the size
    const bg = () => part(0) && part(0).width ? window.HOFILL.partBg(part(0)) : null; // the skin's ship background
    if (d.type === 'dread' || d.type === 'bio') {
      const im = fill(d.type === 'dread' ? 2263 : 2261);
      return im && im.width ? window.HOFILL.wholeShip(im, h, bg()) : null;
    }
    let parts, body = null; // body: a 40x40 middle part (4.0's Tanker's), drawn twice the size
    if (d.type === 'tanker') {
      body = fill(2758);
      if (!body || !body.width) return null;
      parts = [part(clamp(d.R + d.V - 8, 0, 23)), body, part(250 + clamp(d.W - 1, 0, 29))];
    } else if (d.type === 'satellite') parts = [part(301 + clamp(d.W - 1, 0, 25))];
    else if (d.type === 'scout' || d.type === 'fighter' || d.type === 'decoy' || d.type === 'colony') { // a Decoy looks like a Fighter
      // (the hidden designs: 1.2's and 2.0.1's at weapons and shields 12 with range 9-11, and 15 with 12-14; 3.0.1's DrawShipPicture @1346ea at 10 with range 10 up, and 13 with 13 up: 25 Dec 2026)
      const hid = (n, lo, hi) => d.type !== 'colony' && d.W === n && d.S === n && d.R >= lo && d.R <= hi;
      if (big ? hid(12, 9, 11) : hid(10, 10, Infinity)) parts = [part(151), part(152), part(153)];
      else if (big ? hid(15, 12, 14) : hid(13, 13, Infinity)) parts = [part(154), part(155), part(156)];
      else parts = [part(clamp(d.R + d.V - 8, 0, 23)), d.type === 'colony' ? part(150) : part(99 + clamp(d.S - 1, 0, 25)), part(250 + clamp(d.W - 1, 0, 29))];
    } else return null;
    if (parts.some(im => !im || !im.width)) return null;
    const c = document.createElement('canvas'); c.width = parts.length * w; c.height = h;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    if (body && bg()) { x.fillStyle = bg(); x.fillRect(0, 0, c.width, c.height); } // (the body's surroundings may be see-through)
    parts.forEach((im, i) => im === body ? x.drawImage(im, i * w + (w - 80) / 2, (h - 80) / 2, 80, 80) : x.drawImage(im, i * w, 0, w, h));
    return c;
  },
  // Report pictures, as 3.0.1 picks them (GetIconID @161216: by report
  // template, STR# 1000), matched here by the text; the sound and anything
  // not listed are the DOS skin's choice. 3161 (the scroll) is for chat.
  // The sound (PlayAnnounceSound @16156e, by the report's number: js/ho3-save.js soundOf; it was the DOS game's until 25 Dec 2026). The report the bubble opens with has none:
  // InitAnnouncements @161828 only puts the bubble at the year's report, and PlayAnnounceSound's one caller is GoToNextAnnouncement @161bc8
  messageLook(m, cur, ctx) {
    const look = Object.assign({}, window.HOTHEME.base.messageLook(m, cur, ctx)), S = window.HO3SAVE, code = S && window.HO.rules(ctx.G).id === '301' ? S.codeOf(m.text) : null;
    if (code != null) { const s = S.soundOf(code); look.sound = s === 'explore' ? (m.explore === 'good' ? 6000 : m.explore === 'mediocre' ? 6002 : 6001) : s; if (s === null) look.silent = true; }
    if (ctx.first) { look.sound = null; look.silent = true; }
    const n = window.HOFILL.look301(m, String(m.text || '')), me = ctx.G.players[ctx.ME];
    if (n === 'own') return Object.assign({}, look, { icon: P + 'i' + (me.female ? 1500 : 1000) });
    if (n) return Object.assign({}, look, { icon: P + 'i' + n });
    return look;
  },
  // the title screen: 1.2's credits picture; 3.0.1's start-up window (DLOG 1201, colour 1200: the same as 2.0.1's, dialogs-301.tsv):
  // the splash (PICT 1003, colour 1002, which the colour skin has as p1003: "Version 3.0" / "3.0" and the cowboy on the space shark,
  // Jake's captures 003 and 009) over Open Game, New Game and Quit; the licensee's plate under it (PICT 4010) is drawn by the
  // program and isn't in the resources. 3.0.1's About box has the credits picture (p1001)
  title(frame, IMG, Sound) {
    const t = IMG[P + (window.HOMAC301 ? 'p1003' : 'p1001')];
    if (!t || !t.width) return false;
    frame.width = t.width; frame.height = t.height;
    frame.getContext('2d').drawImage(t, 0, 0);
    Sound.play(v12 ? 2000 : 10000); // "Move 'em out!" (1.2 hasn't got it)
    return true;
  },
  page(doc) {
    if (v12) {
      const c = doc.querySelector('#titlescreen .credit');
      if (c) c.textContent = 'With the art and sounds of Spaceward Ho! 1.2 for the Macintosh, French edition (Delta Tao Software and Upgrade Editions, Paris, 1992): programming by Peter Commons, pictures by Howard Vives. The title picture says so in French.';
      const l = doc.querySelector('#menubar .logo'); if (l) l.textContent = 'Ho! 1.2';
      return;
    }
    const c = doc.querySelector('#titlescreen .credit');
    if (c) c.textContent = 'With the art and sounds of Spaceward Ho! 3.0.1 for the Macintosh (Delta Tao, 1993): written by Peter Commons, art by Howard Vives and Bob Van de walle, sounds by Mark Madeley.';
    const l = doc.querySelector('#menubar .logo'); if (l) l.textContent = 'Ho! 3.0.1';
    if (!window.HOMAC301) return;
    // the start-up window's buttons (DITL 1200 / 1201): Open Game, New Game, inside the window under the splash (as the 2.0.1 skin's)
    const n = doc.querySelector('#tnew'), o = doc.querySelector('#tcont');
    if (n) n.textContent = 'New Game';
    if (o && n) { o.textContent = 'Open Game'; n.before(o); }
    const im = doc.querySelector('#timport'); if (im) im.textContent = 'Import a Game…';
    const b = doc.querySelector('#titlescreen .tbtns'), w = doc.querySelector('#titlescreen .tsplash .wbody');
    if (b && w) w.append(b);
  },
};
if (v12) { delete window.HOTHEME_OVER.starLook; delete window.HOTHEME_OVER.messageLook; if (window.HOMAC12) Object.assign(window.HOTHEME_OVER, window.HOMAC12); } // 1.2 has only the DOS game's icons (and stand-ins: js/skins/dos)
// js/skins/mac2 (2.0.1, 1992): 1.2's icons, which are the DOS game's, so the DOS
// skin's planets and report pictures, and 2.0's own pictures, sounds and hooks
if (v2) { delete window.HOTHEME_OVER.starLook; delete window.HOTHEME_OVER.messageLook; if (window.HOMAC12) Object.assign(window.HOTHEME_OVER, window.HOMAC12); Object.assign(window.HOTHEME_OVER, window.HOMAC2); } // (mac12/ui.js has loaded first: 2.0.1's windows are 1.2's, with what 2.0.1 added)
// js/skins/mac3 (3.0.1): the main screen's arrangement and the windows 3.0.1 shares with 2.0.1 (js/skins/mac12/ui.js, HOMAC301)
if (window.HOMAC301) Object.assign(window.HOTHEME_OVER, window.HOMAC301);
// js/skins/mac4 (4.0.5, 1996): this skin with 4.0's own pictures, sounds and hooks
if (window.HOMAC4) Object.assign(window.HOTHEME_OVER, window.HOMAC4);
if (!window.HOSKINS_INLINE) document.write('<script src="js/skins/dos/ui.js' + (window.HO_BUILD || '') + '"><\/script>');
})();
