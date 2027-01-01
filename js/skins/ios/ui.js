// Spaceward Ho! web remake — the iOS skin (see js/skins.js)
//
// The art, sounds and look of Spaceward Ho! 1.2.9 for iPhone and iPad (Ariton
// Technologies, 2012; this build 2017) on top of the classic skin's page: this
// file says which of the app's pictures go where (window.HOTHEME, read by
// js/skins/classic/ui.js), then loads the classic skin. The pictures and
// sounds come from the app bundle (tools/extract/ios.py, assets/skins/ios/);
// almost all of them are Retina (@2x, -hd) pictures, drawn here at half their
// size. Where each is used was read from the app's code (docs/ios-findings.md,
// "Art and sound"); what wasn't read is marked as a guess. The app is
// landscape only, the map filling the screen with a sidebar of buttons at the
// right; the page keeps the classic layout with the panel moved to the right
// (style.css). A finger gets the app's gestures in every skin (ui.js, "touch").
(function () {
'use strict';
// -[ArmageddonAnimate init] 0x1000a6838 (0.8 s), startWithTarget: 0x1000a6874 (the layer's position kept), update: 0x1000a6958: each time trunc(13 x t) changes the layer is put at its
// first position + (arc4random % 5 - 2.5, arc4random % 5 - 2.5), so about 13 jumps of up to 2.5 points in 0.8 s; nothing puts it back, so it stays where the last jump left it.
let shaking = false;
function shakeMap(a) {
  if (shaking || !a.UI || !a.UI.view) return;
  shaking = true;
  const v = a.UI.view, o = { x: v.ox, y: v.oy }, t0 = performance.now();
  let cur = 0;
  const step = () => {
    const t = Math.min(1, (performance.now() - t0) / 800), n = Math.trunc(t * 13);
    if (n !== cur) { cur = n; v.ox = o.x + (Math.floor(Math.random() * 5) - 2.5) * SCREEN.u; v.oy = o.y + (Math.floor(Math.random() * 5) - 2.5) * SCREEN.u; a.draw(); }
    if (t < 1) requestAnimationFrame(step); else shaking = false;
  };
  requestAnimationFrame(step);
}
// A line of Arial in the app is what UIFont gives the system Arial (CCLabelTTF's contentSize is read from the label at run time; the app has no font file and no constant for it):
// the font's own table (hhea ascender 1854 + descender 434 + line gap 67, over 2048 units) = 1.1499 of the size; the device's value is not in the app, so this is the font's, not a reading of the program.
const ARIAL_LINE = 2355 / 2048;
const P = 'ios:';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const trunc = Math.trunc;

const images = {
  p3030: 'Game_You_Won', p3040: 'Game_You_Lost', // the end of the game
  haloAlly: 'halo1', // an ally's colony (StarNode's halo)
  haloBuddy: 'halo2', // a best buddy's (the cyan one)
  dotdot: 'fleet_dots_dotdot', // StarNode's "..." for more than three fleets
};
// StarNode's satellite ovals (initWithStar:at: 0x10001a4d8): three pairs, each a back (added before the planet) and a front (after the hat), at (4, 0), scale 0.5; drawOneFleetWithPlayer 0x10001b8ec shows pair i for the satellite row i (0 to 2)
for (let i = 0; i < 3; i++) { images['satOval' + i] = 'fleet_sat_oval_' + i; images['satOvalBack' + i] = 'fleet_sat_oval_back_' + i; }
// the report pictures: 5.0.5's message pictures 9000-9050 redrawn at 80 x 80
// (+[MessageNode reportIcon:] builds "report_icon-%ld")
for (let n = 0; n <= 50; n++) images['m' + (9000 + n)] = 'report_icon-' + n;
// hats: your colonies by how they pay (the classic skin's rows: paying, then
// losing money on a good, a semi-habitable and a hostile planet) are
// player_<row>_<m|f>; another player's, enemy_<hat>_<m|f> (16 hats; the patch's 17th to 20th
// are new colours of them, tools/extract/outfits.py)
for (let row = 0; row < 4; row++) for (const f of [0, 1]) images['white' + row + '_' + f] = `player_${row}_${f ? 'f' : 'm'}`;
for (let n = 0; n < 20; n++) for (const f of [0, 1]) images['bad' + n + '_' + f] = `enemy_${n}_${f ? 'f' : 'm'}`;
for (let n = -1; n <= 8; n++) images['spgood' + n] = 'special_good_' + n; // the holiday hats (HatNode specialGoodStar)
// fleet markers: fleet_dots_<self|self_unfueld|self_old|others>_<class>_<count>,
// the classic skin's four sets of your own (plain, not fully fuelled, old,
// both) and everyone else's; the app has no "old and unfuelled" set, so that
// one is the old set (a guess)
const DOT_SET = ['self', 'self_unfueld', 'self_old', 'self_old', 'others'];
for (let set = 0; set < 5; set++) for (let t = 0; t < 7; t++) for (let b = 0; b < 4; b++) images[`dot${set}_${t}_${b}`] = `fleet_dots_${DOT_SET[set]}_${t}_${b}`;

// The planet (-[PlanetNode update:temp:metal:] 0x100090e58, read in the
// disassembly for the format strings' arguments): "planet_%d%@", one of seven
// planets by its gravity against your home's (the 5.0.5 sizes: 252, 201,
// 126, 76, 51, 39 per cent), with "_mined" below 100 metal. T is 720 + its
// temperature less your home's, in tenths (StarNode updateFor:withStar:
// withGame: 0x10001af5c). Over 770 the hot cover at min(100, (T - 770) / 30)
// x 1.5 / 255 opacity; under 650 "ice_cover%d" with T / 130, held to 0-4
// (so the coldest planets have ice_cover0); with 100 metal or more
// "boulder_0%d", 5 less one for each of 1,000, 2,500, 5,000 and 10,000
// reached (100-999 boulder_05, 10,000 or more boulder_01). Each cover is scaled
// by the planet class's constant, as the app does (planetPic). Drawn at
// 120 pixels (the 240 pixel Retina art at half size).
const SIZE = 120;
const cache = {};
function row(p, g) {
  const pct = trunc(Math.round(g * 100) * 100 / Math.max(1, Math.round(p.homeG * 100)));
  return [252, 201, 126, 76, 51, 39].filter(v => pct < v).length;
}
// The supernova, as the app times it. The turn a star blows, the map runs
// SupernovaAnimate on it (-[MapLayer ...] 0x10000e4ec, the stars whose nova
// year, +0x14, is this year): a CCActionInterval of frames x delay of
// +[SupernovaAnimate animation] (0x1000a6664: "supernova0.png" to
// "supernova19.png", 20 frames, setDelay: 0.15, the float at 0x1000d64b8),
// so 3 seconds; update: shows frame min(trunc(20 t), 19) (0x1000a64e0) by
// -[StarNode supernova:]; stop (0x1000a6354) marks the star blown
// (superNovaState:withState:) and calls supernova: nil, which shows
// supernovaed and the star dust at opacity 255 and hides the name. Before it
// the star still shows supernova_going3 (its +0x14 is the year, over 90).
// After that, each turn (-[StarNode updateFor:withStar:withGame:]
// 0x10001af5c): while the star's dust (+0x12) is 1 or more, supernovaed and
// stardust at opacity min(255, trunc(255 x dust / 20)); at 0 neither, an
// empty place. The nova sets dust to 20 (0x100030c30) and every turn takes 1
// off (0x1000323c0, LIKELY after it, so 19 the nova's turn); a big battle
// sets it back to 20 (0x1000211f4, not built: the remake keeps no dust for
// battles). Drawn: stardust under the special.
const novaStart = {}, novaPics = {};
let novaTimer = 0;
// When the explosion runs (-[MessageNode doReportAction:game:] 0x1000137cc, called by -[TurnMessageLayer updateMessageState] 0x10001cde0 as a report comes up, and by the reports list's
// tap): report 0x46f ("The armageddon device has caused half of the stars to supernova!") runs -[MapLayer displaySupernova:] for the stars whose nova year is its year, 0x43b
// (one star's supernova) for that one's; until then such a star still shows supernova_going3. Jake's iOS shots 345-360 (the red planets while he read the year's reports, the
// Armageddon report up in 360) and 361-377 (the explosion just after). With the app's rulesets; others keep the explosion as the turn opens.
const novaGo = new Set();
function novaReleased(G, s, n) { return !/^(ios|android)$/.test(G.rules || '') || novaGo.has('y:' + n) || novaGo.has('s:' + s.id + ':' + n); }
function novaRelease(a, m) {
  const G = a && a.G; if (!G || !m || !a.msgReportNo) return;
  const id = a.msgReportNo(m);
  if (id === 0x46f) novaGo.add('y:' + G.year); else if (id === 0x43b && m.star != null) novaGo.add('s:' + m.star + ':' + G.year); else return;
  try { a.draw(); } catch (e) {}
}
function novaLook(G, p, s, k, IMG, redraw) {
  const n = ((s.owner === p.id ? s : k) || {}).nova || 0;
  if (n < 210) return null;
  // (age in turns: the nova sets 20 (0x100030c30) and the same call, later, takes 1 off (0x1000323c0), so 19 the nova's turn; the dust loses 1 a turn; until 29 Nov 2026 it was counted in years, so with 10 years a turn the rings were gone after two turns. Jake's shots 378-379)
  const age = Math.max(0, Math.round((G.year - n) / Math.max(1, (G.opts && G.opts.yearsPerTurn) || 10))), dust = 19 - age;
  const im = (x) => IMG[P + x], ok = (x) => x && x.complete !== false && x.width;
  if (age === 0 && !novaReleased(G, s, n)) return { base: P + 'supernova_going3' }; // (waiting for its report)
  if (age === 0) {
    const key = (G.opts && G.opts.seed) + ':' + s.id + ':' + n;
    const now = (typeof performance !== 'undefined' ? performance : Date).now();
    if (novaStart[key] == null) { novaStart[key] = now; const ap = A(); if (ap && ap.UI && ap.G === G && G.players[ap.ME] && G.players[ap.ME].alive !== false) ap.UI.sel = null; } // (-[MapLayer displaySupernova:] 0x10000e368: then selectPlanet: -1 zoom: YES, while you are in the game)
    const t = (now - novaStart[key]) / 1000;
    if (t < 3) {
      if (redraw && !novaTimer) novaTimer = setTimeout(() => { novaTimer = 0; redraw(); }, 150 - ((t * 1000) % 150) + 1);
      const f = 'supernova' + Math.min(19, Math.trunc(t / 0.15));
      return ok(im(f)) ? { base: P + f } : null;
    }
  }
  const ck = 'nova:' + Math.max(0, dust) + ':' + (age === 0);
  if (novaPics[ck]) return { base: P + 'supernovaed', pic: novaPics[ck] };
  const sp = im('supernovaed'), du = im('stardust');
  if (!ok(sp)) return null;
  const c = document.createElement('canvas'); c.width = sp.width; c.height = sp.height;
  if (dust < 1) return { base: P + 'supernovaed', pic: (novaPics[ck] = c) }; // nothing left
  const x = c.getContext('2d');
  if (ok(du)) { x.globalAlpha = age === 0 ? 1 : Math.min(255, Math.trunc(255 * dust / 20)) / 255; x.drawImage(du, 0, 0, c.width, c.height); x.globalAlpha = 1; }
  x.drawImage(sp, 0, 0, c.width, c.height);
  return { base: P + 'supernovaed', pic: (novaPics[ck] = c) };
}
// The star dust a big battle leaves (CONFIRMED, the turn's star loop 0x1000323a4-0x1000323e0 and
// -[StarNode updateFor:withStar:withGame:] 0x10001b078): each step the star's dust (+0x12) loses 1,
// and a star with the big-battle flag (sub_100021108, 0x1000211f4) is set to 20; while it is 1 or
// more (and the star isn't in its explosion) the stardust picture is drawn at opacity
// min(255, 255 x dust / 20), on any star. rs.starDust: the rules note the step (G.dust505[star]).
// Drawn over the planet (the order wasn't read); shown where the player has explored (the remake's choice).
const dustPics = {};
function dusted(r, look, { G, p, s, k, IMG }) {
  const by = G.dust505 && G.dust505[s.id];
  if (by == null || !r || /^nova/.test(look.base) || !(s.owner === p.id || (k && k.explored))) return r;
  const dust = 20 - Math.max(0, Math.round((G.year - by) / 10));
  const du = IMG[P + 'stardust'], bi = r.pic || IMG[r.base];
  if (dust < 1 || !du || !du.width || !bi || !bi.width) return r;
  const a = Math.min(255, Math.trunc(255 * dust / 20)), ck = r.base + ':' + a + ':' + (r.pic ? 'p' + (r.pic.__id || (r.pic.__id = ++dustId)) : '');
  if (!dustPics[ck]) {
    const c = document.createElement('canvas'); c.width = bi.width; c.height = bi.height; const x = c.getContext('2d');
    x.drawImage(bi, 0, 0); x.globalAlpha = a / 255; x.drawImage(du, 0, 0, c.width, c.height); x.globalAlpha = 1;
    dustPics[ck] = c;
  }
  return Object.assign({}, r, { pic: dustPics[ck] });
}
let dustId = 0;
function planetPic(IMG, p, src) {
  const r = row(p, src.g), mined = src.metal < 100;
  const T = Math.round(src.t * 10) - Math.round(p.homeT * 10) + 720;
  const hot = T > 770 ? Math.min(100, trunc((T - 770) / 30)) * 1.5 / 255 : 0;
  const ice = T < 650 ? clamp(trunc(T / 130), 0, 4) : -1;
  const rock = mined ? 0 : 5 - [1000, 2500, 5000, 10000].filter(v => src.metal >= v).length;
  const key = [r, mined, Math.round(hot * 100), ice, rock].join(':');
  if (cache[key]) return cache[key];
  const base = IMG[P + `planet_${r}${mined ? '_mined' : ''}`];
  if (!base || !base.width) return null;
  const c = document.createElement('canvas'); c.width = c.height = SIZE;
  const x = c.getContext('2d');
  x.drawImage(base, 0, 0, SIZE, SIZE);
  // each cover is a sprite centred in the planet's 40 point box: the ice and the boulders at the core's scale x the class's constant (0.99, 0.93, 0.876, 0.831, 0.77, 0.73 for classes 1 to 6: pool 0x1000d6408 ... 0x1000d63e0; class 0, the 252 per cent and over, the core's scale alone),
  // the hot cover at the constant itself (0x1000d63d8 ... 0x1000d63c4, the same figures) and, for class 0 only, at the core's scale 1/3 (the code's default case leaves the core's scale in the register): drawn about the middle, not cut to the planet
  const KC = [1, 0.99, 0.93, 0.876, 0.831, 0.77, 0.73], over = (im, alpha, k) => {
    if (!im || !im.width) return;
    const z = SIZE * k;
    x.globalAlpha = alpha; x.drawImage(im, (SIZE - z) / 2, (SIZE - z) / 2, z, z); x.globalAlpha = 1;
  };
  if (rock) over(IMG[P + 'boulder_0' + rock], 1, KC[r]);
  if (hot) over(IMG[P + 'hot_cover'], hot, r ? KC[r] : 1 / 3);
  if (ice >= 0) over(IMG[P + 'ice_cover' + ice], 1, KC[r]);
  return (cache[key] = c);
}

// Ships: the app's ship sheet is 5.0.5's ship sheet (PICT 11000) redrawn at
// twice the size and cut into parts (ship-engine-n, ship-middle-n,
// ship-weapon-n, ship-satellite-n, the colony, tanker and dreadnought bodies
// and the special designs), so a ship is put together as the classic skin
// builds it (FUN_100ad750), every distance doubled.
const SPECIAL = { bio: ['bio-1', 'bio-2', 'bio-3'], dread: ['dreadnought-1', 'dreadnought-2'], fighter: ['fighter-1', 'fighter-2'], satellite: ['satellite-1', 'satellite-2', 'satellite-3', 'satellite-4'] };
function special(d) {
  const { R, V, W, S, M } = d, t = d.type;
  if (t === 'bio') return SPECIAL.bio[W < 7 ? 0 : (W > 12 && W < 16) ? 1 : 2];
  if (t === 'scout' && W === 1) return 'scout-1';
  if (t === 'dread' && W > 30) return SPECIAL.dread[0];
  if (t === 'dread' && W === 8 && R > 10 && R < 14 && M > 1) return SPECIAL.dread[1];
  if ((t === 'fighter' || t === 'decoy') && W < 9 && V > 5) return SPECIAL.fighter[0];
  if ((t === 'fighter' || t === 'decoy') && W === 12 && S < 11) return SPECIAL.fighter[1];
  if (t === 'satellite' && W === 5 && S > 3 && S < 7) return SPECIAL.satellite[0];
  if (t === 'satellite' && W === 15 && S > 13 && S < 17) return SPECIAL.satellite[1];
  if (t === 'satellite' && W < 9 && S > 9 && S < 15) return SPECIAL.satellite[2];
  if (t === 'satellite' && S < 5 && W > 15 && W < 21) return SPECIAL.satellite[3];
  return null;
}
function shipPic(d, IMG, rusty) {
  const im = (n) => IMG[P + n];
  const part = (k, v) => im(`ship-${k}-${clamp(v, 0, 29)}`);
  const ops = []; // [picture, x, y] around the ship's centre, in Retina pixels
  const sp = special(d);
  if (sp) { const p = im('ship-special-' + sp); if (!p || !p.width) return null; ops.push([p, -trunc(p.width / 2), -trunc(p.height / 2)]); }
  else if (d.type === 'satellite') ops.push([part('satellite', d.W - 1), -40, -40]);
  else {
    const eng = part('engine', (d.R || 0) + (d.V || 0) - 8), nose = part('weapon', d.W - 1);
    if (d.type === 'dread') {
      // -[ShipNode buildDreadnought] 0x1000183e0 (the parts' centres in points, y up, about the middle's: weapons (72, -28), (72, 25), (85, -3), engines (-71, -25), (-71, 28), (-84, 0); then updateContentSize: 211 x 88 moves every child by half of it): in these
      // Retina pixels (y down) the 80-pixel parts' top lefts are
      ops.push([im('ship-dreadnaught-middle'), -131, -88]);
      for (const [x, y] of [[104, 16], [104, -90], [130, -34]]) ops.push([nose, x, y]);
      for (const [x, y] of [[-182, 10], [-182, -96], [-208, -40]]) ops.push([eng, x, y]);
    } else {
      const body = d.type === 'colony' ? [im('ship-colony-middle'), -70, -56] : d.type === 'tanker' ? [im('ship-tanker-middle'), -65, -44] : [part('middle', d.S - 1), -40, -40];
      const l = body[1], r = body[1] + (body[0] ? body[0].width : 80);
      ops.push(body, [nose, r, -40], [eng, l - 80, -40]);
    }
  }
  if (ops.some(o => !o[0] || !o[0].width)) return null;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [p, x, y] of ops) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + p.width); y1 = Math.max(y1, y + p.height); }
  // half size: the Retina parts on a canvas half as big
  const c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) / 2); c.height = Math.ceil((y1 - y0) / 2);
  const cx = c.getContext('2d');
  for (const [p, x, y] of ops) {
    if (!rusty || !im('ship-rust')) { cx.drawImage(p, (x - x0) / 2, (y - y0) / 2, p.width / 2, p.height / 2); continue; }
    // a design far behind its owner's research: the rust laid over each part (as 5.0.5's sheet)
    const t = document.createElement('canvas'); t.width = p.width; t.height = p.height;
    const tx = t.getContext('2d'); tx.drawImage(p, 0, 0);
    tx.globalCompositeOperation = 'source-atop'; tx.drawImage(im('ship-rust'), 0, 0);
    cx.drawImage(t, (x - x0) / 2, (y - y0) / 2, p.width / 2, p.height / 2);
  }
  return c;
}


// ---------------------------------------------------------------------------
// The main screen (docs/ios-findings.md, "Main screen"; -[MainGameScene init]
// 0x10000c734, -[PlanetInfoLayer init] 0x1000b2a64 and updateData 0x1000b2df4,
// -[IncomeLayer init] 0x100008e00, -[TurnMessageLayer init] 0x10001c4e8,
// +[BarMenuItem calculate] 0x1000104ec, -[MapLayer setBoundsForSidebar]
// 0x10000db54). The app draws it in points of the device's own screen: this
// builds it in the same points (CSS --u pixels to the point), the map filling
// the window, the app's button column at the right (an iPhone) or row at the
// bottom left (an iPad), the HUD strip at the top, the totals box in the
// sidebar at the left, the report bar at the bottom left and End Turn with its
// gear at the bottom right. What the app opens from them in a screen of its
// own and the remake hasn't rebuilt yet opens the remake's window.
// u: CSS pixels to a point, the zoom included (u0 x the Interface size); u0: the same at 100%, what the window alone makes it; winW, winH: the LAYOUT's screen in points,
// vw / u0, the same at every Interface size (the sidebar, a row, a dialog are shares of it); the window itself in points is realW(), realH() (it shrinks as the interface grows)
const SCREEN = { pad: false, u: 1, u0: 1, winW: 568, winH: 320, W: 255, row: 20, font: 14, gap: 4 };
const realW = () => Math.max(1, window.innerWidth) / SCREEN.u, realH = () => Math.max(1, window.innerHeight) / SCREEN.u;
// the screen a dialog is laid out in: the layout's, but never more than the window (a zoom past 100% would make it overflow)
const dlgW = () => Math.min(SCREEN.winW, realW()), dlgH = () => Math.min(SCREEN.winH, realH());
const HOIOS = window.HOIOS = { sideOpen: () => false, side: () => {} };
let sideWanted = null; // the sidebar's state: the iPad opens it at the start (toggleInfo), the iPhone doesn't
// the viewer's interface size, kept in localStorage (a per-viewer convenience: every read and write guarded); in effect only with the game's modern conveniences on
const SIZE_KEY = 'ho5.ios.size', SIZES = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.15, 1.3, 1.5];
function sizeStored() { try { const v = parseFloat(localStorage.getItem(SIZE_KEY)); if (v >= 0.4 && v <= 2) return v; } catch (e) {} return 1; }
function sizeF() { const a = window.HOAPI; return a && a.G && a.G.opts && a.G.opts.modern ? sizeStored() : 1; }
function sizeSet(v) { try { if (v === 1) localStorage.removeItem(SIZE_KEY); else localStorage.setItem(SIZE_KEY, String(v)); } catch (e) {} sizeApply(); }
let sizeShown = 1;
function sizeApply() { const f = sizeF(); if (f === sizeShown) return; sizeShown = f; screenSize(); window.dispatchEvent(new Event('resize')); const a = window.HOAPI; if (a && a.G) { try { a.renderPanel(); a.draw(); } catch (e) {} } }
function screenSize() {
  const vw = Math.max(1, window.innerWidth), vh = Math.max(1, window.innerHeight);
  // +[GraphicDefines setup]: the idiom picks the iPad's numbers or the iPhone's; a window has no idiom, so a
  // window whose short side is 600 CSS pixels or more is the iPad (the Android skin's approximation too)
  // (the Android skin, on a touch screen, asks the app's own question instead: js/skins/android/ui.js HODEVICE)
  const dev = window.HODEVICE ? window.HODEVICE() : null;
  const pad = dev ? dev.pad : Math.min(vw, vh) >= 600, portrait = vh > vw * 1.1;
  // (an iPhone lays itself out on its screen in points, and a phone's CSS pixel is a point: Jake's iPhone shots, 1334 x 750 at 2x, are 667 x 375
  // points with the buttons 43 points across. So a landscape phone window is the screen in points, one point a CSS pixel, as every iPhone was;
  // only a window smaller than the first iPhone's 480 x 320 is scaled down to it. It was min(vh / 320, vw / 480), which drew an iPhone 6's
  // screen 1.17 x the app's: checked 16 Dec 2026)
  const u0 = dev && dev.pad ? dev.u0 : pad ? Math.max(0.6, Math.min(vh / 768, vw / 800)) : portrait ? vw / 360 : Math.min(1, vh / 320, vw / 480);
  // The interface size (modern conveniences, remake option): the app lays its windows out in proportion to the screen in points (the sidebar 0.3 of its width, a row 0.08 of that, a dialog 0.8), so a bigger
  // window only made the whole interface bigger. The size is a true zoom: the layout keeps the screen in points the window makes at 100% (winW, winH: so every point size, and the shares of the screen, are
  // what they are at 100%) and the point itself is F of its size (u = u0 x F, --pt), so everything drawn in points (the pictures, the borders, the buttons, the type, the dialogs) is F of what it was together; the map keeps the window.
  // A phone's right-hand stack (the graphs button, the four round buttons, the End Turn row: 44 + 4 x 44 + 44 points, and 6 spare) is as tall as the window allows, so past what fits it would run over itself:
  // the interface grows no further than the window's height lets it (never below 100%, where nothing changes)
  const F = Math.min(sizeF(), pad ? Infinity : Math.max(1, vh / (u0 * 270))), u = u0 * F, winW = vw / u0, winH = vh / u0;
  // +[BarMenuItem calculate] 0x1000104ec (the disassembly: frintp = round up, frintm = round down; the decompile's (int) casts are wrong):
  // the sidebar is ceil(winW x 0.3 iPad / 0.45 iPhone), at least 220; a row ceil(W x 0.08); the label column ceil(W x 0.45);
  // the type floor(row x 0.7); the bars start at labelW + 8 + 1 (barOffset: spacing is the constant 8)
  const W = Math.max(220, Math.ceil(Math.fround(winW * (pad ? 0.3 : 0.45)))), row = Math.ceil(Math.fround(W * 0.08));
  Object.assign(SCREEN, { pad, u, u0, winW, winH, W, row, font: Math.floor(Math.fround(row * 0.7)), labelW: Math.ceil(Math.fround(W * 0.45)), gap: pad ? 8 : 4 });
  const de = document.documentElement, st = de.style;
  // the HUD strip's top: -[MainGameScene init] puts PlanetInfoLayer's top (anchor (0.5, 1)) 3 points down, and -[PlanetInfoLayer updateData] 0x1000b2df4 has CCNode's alignChildrenHorizontallyWithPadding:
  // 0x10001717c make the layer as high as its tallest visible child (the HUD sprites are hidden then: a label, the slider at 19 x 0.8 being lower) before it draws the sprites from the layer's
  // bottom, hudHeight (font + 4) high; so the strip's top is 3 + the label's height - hudHeight. The label's height is Arial's ascent and descent (2288/2048 em) rounded up: 19 for the
  // iPhone's 17, which puts the frame 1 point down as Jake's IMG_0010 and 0013 have it (16 Dec 2026; the remake had it at 3).
  st.setProperty('--hudtop', String(3 + Math.ceil(SCREEN.font * 2288 / 2048) - (SCREEN.font + 4)));
  st.setProperty('--kb', String(dev && dev.pad ? dev.kb : 1)); st.setProperty('--dpx', (1 / (window.devicePixelRatio || 1)) + 'px'); // (a device pixel: GL line widths are in pixels) // (the Android app's kButtonsScale: js/skins/android/ui.js)
  st.setProperty('--u', u + 'px'); st.setProperty('--zf', String(F)); /* (--zf: the Interface size in effect, for what CSS draws in pixels rather than points) */ st.setProperty('--ww', String(winW)); st.setProperty('--wh', String(winH)); st.setProperty('--W', W); st.setProperty('--row', row);
  st.setProperty('--fs', String(SCREEN.font)); st.setProperty('--more', pad ? '24' : '18'); st.setProperty('--mfs', String(Math.floor(Math.fround(row * 3 / 6)) - 1)); st.setProperty('--labw', String(SCREEN.labelW)); { const g = barGeom(); st.setProperty('--bo', String(g.barOffset)); st.setProperty('--bw', String(g.mw)); } st.setProperty('--gap', String(SCREEN.gap));
  de.classList.toggle('ios-pad', pad); de.classList.toggle('ios-phone', !pad);
  sideLayout();
  for (const p of document.querySelectorAll('#msg .card:not(.year) .mtext p')) fitMsgText(p);
}
const UIEl = (tag, cls, attrs, ...kids) => {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const k in attrs || {}) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  for (const c of kids) if (c != null) e.append(c);
  return e;
};
const A = () => window.HOAPI;
// The Fleets dialog of a ruleset that is not the app's is a copy of the star box's list (cloneNode), and a copy keeps none of its controls' handlers: the
// selected fleet's Stay here, Split…, Plan route…, stance, late arrival and Scrap did nothing there (found 12 Dec 2026 by tools/real-play.js on a pad: Plan
// route… started no route). Each copied control works its original, in the same place in the star box: a button presses it, a menu or a tick sets it
function wireCopy(src, copy) {
  const S = [...src.querySelectorAll('button, select, input')], C = [...copy.querySelectorAll('button, select, input')];
  C.forEach((c, i) => {
    const o = S[i]; if (!o || o.tagName !== c.tagName) return;
    if (c.tagName === 'BUTTON') { c.addEventListener('click', (e) => { e.stopPropagation(); o.click(); }); return; }
    c.addEventListener('click', (e) => e.stopPropagation());
    c.addEventListener('change', () => { if (c.type === 'checkbox') o.checked = c.checked; else o.value = c.value; o.dispatchEvent(new Event('change', { bubbles: true })); });
  });
}
let siEl, siTmEl, gnEl, gnCv, pbEl, fdEl, fdList, fleetsOpen = false, hudEl, hudRow, hudL, hudR, colEl, turnEl, gearBtn, tmEl, tmFill, tmThumb, sideBtn, gearOpen = false;
function sideOpen() { return document.documentElement.classList.contains('ios-side'); }
// -[MainGameScene toggleNodes:] 0x10000bf5c: one container at a time. An iPad has the one (CombinedInfoContainer: totals, technology, budget bars and players);
// an iPhone's buttons show IPhoneCombinedInfoContainer (totals and technology), StarsListContainer (the budget bars: the colonies),
// PlayerListContainer; pressing the one that shows closes it.
let cont = 'info';
const CBTN = { dollar: 'info', news: 'history', planet: 'stars', enemy: 'players' };
function setCont(name) {
  // (the iPad's two containers: the combined one the dollar button shows and the history the news button does; each button closes the one it shows)
  if (sideOpen() && cont === name) { setSide(false); return; }
  cont = name; document.documentElement.dataset.iosc = name; setSide(true);
  const a = A(); if (name === 'history' && a && a.G) { a.renderPanel(); const pan = document.getElementById('panel'); if (pan) requestAnimationFrame(() => { pan.scrollTop = pan.scrollHeight; }); } // (the history list is built while it shows, and opens at its newest end)
}
function colButtons(open) { for (const b of document.querySelectorAll('.ios-col .ios-btn')) { const c = CBTN[b.dataset.ios]; b.classList.toggle('on', !!open && !!c && c === cont); b.setAttribute('aria-pressed', open && c === cont ? 'true' : 'false'); } }
function sideLayout() {
  // -[MapLayer setBoundsForSidebar] 0x10000db54: the map's pan rectangle starts at the sidebar's width + 8 (iPad) or + 4 (iPhone)
  // (a80 x 10 from the top and bottom); the page keeps the map beside the sidebar when there is room for it
  const de = document.documentElement, room = realW() - SCREEN.W - SCREEN.gap >= 300; // (in the window's own points: a smaller interface leaves more room)
  de.style.setProperty('--mapx', (sideOpen() && room ? (SCREEN.W + SCREEN.gap) * SCREEN.u : 0) + 'px');
}
// the pan rectangle in the map canvas's pixels (see HOTHEME.clampView)
function panRect(mapW, mapH, side) {
  const u = SCREEN.u, m = 10 * SCREEN.gap * SCREEN.u0, mapx = parseFloat(document.documentElement.style.getPropertyValue('--mapx')) || 0, open = side == null ? sideOpen() : side;
  return { x0: open ? (SCREEN.W + SCREEN.gap) * u - mapx : m, x1: mapW - m, y0: m, y1: mapH - m };
}
function panMinScale(G, mapW, mapH) { const r = panRect(mapW, mapH, true); return Math.max(1e-6, Math.max((r.x1 - r.x0) / G.W, (r.y1 - r.y0) / G.H)); }
function setSide(open, quiet) {
  const de = document.documentElement;
  de.classList.toggle('ios-side', !!open);
  colButtons(open);
  sideLayout();
  if (!quiet && A() && A().G && A().fit) setTimeout(() => A().fit(), 220); // the map refits beside the sidebar (setBoundsForSidebar)
}
HOIOS.sideOpen = sideOpen; HOIOS.side = (o) => setSide(o);
// The app's halo1 and halo2 are the Mac's 46 x 17 rings doubled, square dots and all, beside hats drawn anew at 250. With the patch (`smoothHalo`; always under other versions' rules, as `playerLines`): the same ring (92 x 34, 12 thick at the
// sides, 6 above and below, their own colours) with a smooth edge (Jake, 30 Dec 2026)
const SMOOTH = ['#ffe306', '#16ffd7'].map(c => { const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="368" height="136" viewBox="0 0 92 34"><ellipse cx="46" cy="17" rx="46" ry="17" fill="${c}" mask="url(#m)"/><mask id="m"><path fill="#fff" d="M0 0h92v34H0z"/><ellipse cx="46" cy="17" rx="34" ry="11"/></mask></svg>`); im.alt = ''; im.draggable = false; return im; });
const lookFixed = (G, id) => !/^(ios|android)$/.test(G.rules || '') || HO.fixed(G, id);
const haloPic = (buddy) => { const a = A(), im = SMOOTH[buddy ? 1 : 0]; return a && a.G && lookFixed(a.G, 'smoothHalo') && im.complete && im.naturalWidth ? im : null; };
function pic(name, cls) { const im = new Image(); im.src = HOTHEME.dir + 'sprites/' + name + '.png'; im.alt = ''; im.draggable = false; if (cls) im.className = cls; return im; }
function buildColumn(app) {
  const go = (fn) => () => { const a = A(); if (!a || !a.G) return; try { fn(a); } catch (e) { console.error(e); } };
  for (const o of app.querySelectorAll('.ios-col, .ios-graph')) o.remove();
  // -[MainGameScene init]: the column's items in order, each a CCMenuItemToggle of button-<name>.png (the second state tinted 0x7d7d7d)
  const items = [
    ['dollar', 'Information', () => setCont('info')],                  // toggleInfo: the totals and bars sidebar
    ['news', 'Reports', () => setCont('history')],                    // toggleHistory: the message history container (MessageHistoryNode)
    ['planet', 'Stars', () => setCont('stars')],                       // toggleStars (iPhone): StarsListContainer, the colonies' budget bars
    ['enemy', 'Players', () => setCont('players')],                    // togglePlayers (iPhone): PlayerListContainer
  ].filter(i => !SCREEN.pad || i[0] === 'dollar' || i[0] === 'news');
  // the iPad's menu has the first two only (-[MainGameScene init]): its stars (the colonies' bars, PlayerPlanetsLayer) and players
  // (PlayerListLayer) lists are in its combined container (-[CombinedInfoContainer initWithWidth:height:button:] 0x1000b0e44), the sidebar
  colEl = UIEl('div', 'ios-col', { role: 'toolbar', 'aria-label': 'Main buttons' });
  for (const [n, name, fn] of items) {
    const b = UIEl('button', 'ios-btn', { type: 'button', 'data-ios': n, 'aria-label': name, title: name }, pic('button-' + n));
    b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
    if (n === 'dollar') sideBtn = b;
    colEl.append(b);
  }
  // -[MainGameScene init]: an iPhone has button-graph at the top right (it opens the history graphs: HistoryGraphDialogLayer); an iPad a window shade
  // (graphs-window-shade, 200 x 24) at the top right that rolls a GraphNode (200 x 100, the fill 0xe1cccccc, the line 0xffd63c39) down from under it, open at the start
  if (!SCREEN.pad) {
    const graph = UIEl('button', 'ios-btn ios-graph', { type: 'button', 'aria-label': 'Graphs', title: 'Graphs' }, pic('button-graph'));
    graph.addEventListener('click', go(a => openGraphs()));
    app.append(colEl, graph);
  } else {
    const shade = UIEl('button', 'ios-shade ios-graph', { type: 'button', 'aria-label': 'Graphs', title: 'Graphs', 'aria-pressed': 'true' }, pic('graphs-window-shade'));
    gnEl = UIEl('div', 'ios-gnode', { role: 'img', 'aria-label': 'History graphs' }, gnCv = UIEl('canvas', null, { width: 200, height: 100 }));
    shade.addEventListener('click', (e) => { e.stopPropagation(); const open = gnEl.classList.toggle('shut') === false; shade.setAttribute('aria-pressed', open ? 'true' : 'false'); shade.firstChild.src = HOTHEME.dir + 'sprites/graphs-window-shade' + (open ? '' : '-selected') + '.png'; });
    // A touch on the open graph goes first to a fleet's row or a planet's round button under it: cocos2d gives a touch by priority, whatever is drawn on top, and the menus have
    // -128 (CCMenu globalMenuPriority 0x100149110; CCMenuAdvanced initWithItems: 0x10001e684), the fleets' box -127 (registerWithTouchDispatcher 0x1000c3794), the graph 0 (-[GraphNode makeVisible] 0x1000b86d0)
    let below = null; const under = (e) => document.elementsFromPoint(e.clientX, e.clientY).find(x => x.closest('.ios-fd, .ios-pb button')) || null;
    gnEl.addEventListener('pointerdown', (e) => {
      below = under(e); if (!below) return; e.stopPropagation();
      below.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary, button: e.button, buttons: e.buttons, clientX: e.clientX, clientY: e.clientY }));
    });
    gnEl.addEventListener('click', (e) => { const b = below; below = null; if (!b) return; e.stopImmediatePropagation(); if (b.isConnected && under(e) === b) b.click(); });
    gnEl.addEventListener('click', go(a => openGraphs()));
    app.append(colEl, shade, gnEl);
  }
}
// what each button of the column does here (the app's toggles, the remake's windows for the screens not yet rebuilt)
function buildScreen(doc) {
  const app = doc.getElementById('app'); if (!app) return;
  a1Watch(); // (the android skin's lines over windows, A1: idle unless that skin, its rules, unpatched, and a window open)
  const go = (fn) => () => { const a = A(); if (!a || !a.G) return; try { fn(a); } catch (e) { console.error(e); } };
  buildColumn(app);
  // -[PlanetInfoLayer init]: the HUD strip: HUD-left and HUD-right (CCSpriteScale9, caps 8 and 5), the labels between
  hudL = UIEl('div', 'ios-hl'); hudR = UIEl('div', 'ios-hr'); hudRow = UIEl('div', 'ios-hrow');
  tmFill = UIEl('div', 'ios-tmL'); tmThumb = UIEl('div', 'ios-tmT');
  tmEl = UIEl('div', 'ios-tm', { role: 'slider', 'aria-label': 'Terraform and mine', 'aria-valuemin': '0', 'aria-valuemax': '100' }, tmFill, tmThumb);
  hudEl = UIEl('div', 'ios-hud', { 'aria-live': 'polite' }, hudL, hudR, hudRow);
  hudEl.hidden = true;
  tmDrag(tmEl);
  siEl = UIEl('div', 'ios-si', { hidden: '', 'aria-live': 'polite' });
  siTmEl = UIEl('div', 'ios-sitm', { role: 'slider', 'aria-label': 'Terraform and mine', 'aria-orientation': 'vertical', 'aria-valuemin': '0', 'aria-valuemax': '100' }, UIEl('div', 'ios-tmL'), UIEl('div', 'ios-tmT'));
  tmDrag(siTmEl, true);
  // -[TurnMessageLayer init]: End Turn (the report bar's own place is #msg) and, beside it, the gear (additional menus)
  gearBtn = UIEl('button', 'ios-btn ios-gear', { type: 'button', 'aria-label': 'Menu', 'aria-haspopup': 'true', title: 'Menu' }, pic('button-gear'));
  gearBtn.addEventListener('click', (e) => { e.stopPropagation(); setGear(!gearOpen); });
  turnEl = UIEl('div', 'ios-turn', null, gearBtn);
  // -[PlanetButtons setupButtons] 0x1000c3928: round buttons around the selected star (add, move, organize); -[FleetMovementDialog init] (an iPhone's list of fleets)
  pbEl = UIEl('div', 'ios-pb', { hidden: '' });
  for (const [n, name, fn] of [['move', 'Fleets', () => setFleets(!fleetsOpen)], ['organize', 'Organize fleets', go(a => a.openOrganize(a.UI.sel))], ['add', 'Build ships', go(a => a.openBuild(a.UI.sel))]]) {
    const b = UIEl('button', 'ios-pbb ios-pb-' + n, { type: 'button', 'aria-label': name, title: name }, pic('button-' + n));
    b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
    pbEl.append(b);
  }
  fdEl = UIEl('div', 'ios-fd', { hidden: '', role: 'dialog', 'aria-label': 'Fleets' }, UIEl('div', 'ios-fdbg'), UIEl('div', 'ios-fdt', null, 'Fleets'), fdList = UIEl('div', 'ios-fdl'));
  // The app's Fleets list (FleetMovementMenu, a CCInertialMenu) slides only by a finger, or the mouse taken as one, after 30 points (the page's List); the
  // app had no wheel. Jake, 12 Dec 2026, from his recordings of the original on a Mac: a click and drag slides it, the wheel and a touchpad don't. So the
  // wheel (a touchpad's two-finger scroll is the wheel too) scrolls it only with the modern conveniences (MODERN_TEXT)
  fdList.addEventListener('wheel', (e) => { const a = A(); if (!(a && a.modern && a.modern())) e.preventDefault(); }, { passive: false });
  const fdx = UIEl('button', 'ios-fdx', { type: 'button', 'aria-label': 'Close' }, pic('button-x'));
  fdx.addEventListener('click', (e) => { e.stopPropagation(); setFleets(false); });
  fdEl.append(fdx);
  const pan = doc.getElementById('panel'); if (pan) { const rc = () => requestAnimationFrame(() => { recolor(pan.querySelector('.ios-bars-tech')); recolor(pan.querySelector('.ios-bars-budget')); }); pan.addEventListener('pointermove', rc); pan.addEventListener('pointerup', rc); pan.addEventListener('keyup', rc); }
  amEl = UIEl('div', 'ios-am', { hidden: '', role: 'menu', 'aria-label': 'Menu' });
  // The map's own children draw under the sidebar (MainGameScene init 0x10000c734 adds the map at z 0 first, toggleNodes: adds the containers at
  // z 0 after it): the star information, the planet buttons, the satellite menu and an iPad's fleets node (MapLayer init 0x10000d50c adds them
  // all). An iPhone's fleets dialog is the scene's own, at z 6 (toggleFleetMovement 0x10000d074), over the sidebar: it stays in .ios-ui.
  const mapUi = UIEl('div', 'ios-mapui', null, siEl, pbEl);
  app.append(mapUi); mapUi.id = 'ios-mapui';
  const ui = UIEl('div', 'ios-ui', null, hudEl, fdEl, turnEl, amEl);
  app.append(ui); ui.id = 'ios-ui';
  // the page's own menus ("Top menus…") open upward from their bar: a long one ran off the top of the window.
  // Each dropdown is kept inside the window (scrolling when it is taller than it) whenever it opens.
  { const mb = doc.getElementById('menubar');
    const fit = (dd) => { dd.style.maxHeight = ''; dd.style.overflowY = ''; dd.style.transform = ''; if (!dd.classList.contains('open')) return; const vh = window.innerHeight; dd.style.maxHeight = (document.documentElement.classList.contains('ios-homenu') ? vh - 8 : Math.max(80, mb.getBoundingClientRect().top - 4)) + 'px'; dd.style.overflowY = 'auto'; const r = dd.getBoundingClientRect(); const dy = r.top < 4 ? 4 - r.top : r.bottom > vh - 4 ? (vh - 4) - r.bottom : 0; if (dy) dd.style.transform = 'translateY(' + dy + 'px)'; };
    if (mb) new MutationObserver((ms) => { for (const m of ms) if (m.target.classList && m.target.classList.contains('dropdown')) { fit(m.target); if (!m.target.classList.contains('open') && m.target.parentElement.classList.contains('homenu') && document.documentElement.classList.contains('ios-homenu')) setGear(false); } }).observe(mb, { subtree: true, attributes: true, attributeFilter: ['class'] }); }
  doc.addEventListener('click', (e) => { if (gearOpen && !e.target.closest('#menubar') && !e.target.closest('.ios-gear') && !e.target.closest('.ios-am')) setGear(false); else if (!gearOpen && document.documentElement.classList.contains('ios-menus') && !e.target.closest('#menubar') && !e.target.closest('.ios-gear') && !e.target.closest('.ios-amx')) { document.documentElement.classList.remove('ios-menus'); if (gearBtn) gearBtn.classList.remove('on'); } });
  // End Turn is the classic page's clock; it sits left of the gear (-[TurnMessageLayer init]: the menu's items in a row, padding a80)
  const msg = doc.getElementById('msg'); if (msg) app.append(msg);
}
// -[MainGameScene toggleFleetMovement] 0x10000d074: the move button adds or removes the dialog (an iPhone's: the iPad has no move button)
function setFleets(o) { fleetsOpen = !!o; if (fdEl) fdEl.hidden = !fleetsOpen || SCREEN.pad || !pbShown; document.documentElement.classList.toggle('ios-fleets', fleetsOpen); }
// -[PlanetButtons updatePlanet:where:] 0x1000c3c6c: add shows for your own colony, move and organize while you have a fleet at the star; all hide while a
// fleet is dragged (fleetDragging:). -[MapLayer setScale:] 0x10000e590: the buttons' scale is the planet's on-screen scale (the page's planetTarget: 2, or 3 on an iPad,
// when zoomed in); they sit at the star (container 46 x 46 about the star: add's corner at (+23, +23), move's right edge at (-23, +23), organize's middle at (0, +35)).
let pbShown = false;
// -[SatelliteMenu updateSelected] 0x1000a2b50, setScale: 0x1000a3118, draw 0x1000a3010, ccTouchBegan: 0x1000a3288, satelliteSelected: 0x1000a31bc, colorSatellite:menuItem: 0x1000a2f98 and -[SatelliteMenuItem selected] 0x100016c00,
// setScrapped: 0x100016dc0, FUN_100016cd8 (read in the decompile, floats.py and the assembly; y up): for the selected star, a menu of your satellites there (an item for each: its name, Arial 16, white; red 0xdd0806 when
// marked to be scrapped), the items 5 apart in a column (the first at the top, left-aligned), anchored (1, 1) at the star's place + (-40, 30) x the planets' scale, over a black quad (alpha 0xaf of 255) the size of the menu. A touch on an item
// (zoomed to 1.1, white at alpha 50 of 255 behind it: MenuLabelBackgroundColor draw 0x10009647c, set to 0x32ffffff by updateSelected) held for half a second turns it red with the Scrap Fleet sound (index 18; again: white); on release over it, when the touch lasted over half a second, the satellite's scrap mark flips for real (a short tap does nothing).
let satEl = null, satKey = '';
function satMenu(a, s, x, y, k, ku) { // (k: its size's planet scale, ku: the unit of the place it hangs at about the planet)
  const ui = document.getElementById('ios-mapui'); // (the map's child: under the sidebar)
  const sats = s && a.G.players[a.ME] && a.G.players[a.ME].alive !== false ? a.G.fleets.filter(f => f.owner === a.ME && f.star === s.id && f.sat && HO.fleetCount(f) > 0) : [];
  if (!sats.length || !ui) { if (satEl) satEl.hidden = true; return; }
  if (!satEl) { satEl = UIEl('div', 'ios-sat', { role: 'menu', 'aria-label': 'Satellites' }); ui.append(satEl); }
  const nameOf = (f) => { const p = a.G.players[a.ME], id = Object.keys(f.ships || {}).find(i => f.ships[i] > 0), d = p.designs.find(q => String(q.id) === String(id)); return d ? d.name : 'Satellite'; };
  const key = sats.map(f => f.id + ':' + (f.scrap301 ? 1 : 0) + ':' + nameOf(f)).join('|') + '@' + s.id;
  satEl.hidden = false;
  satEl.style.setProperty('--pt', (k * SCREEN.u / SCREEN.u0) + 'px'); // (the menu hangs by its corner at the planet's scale; its size is the Interface size on that)
  satEl.style.left = (x - 40 * ku) + 'px'; satEl.style.top = (y - 30 * ku) + 'px';
  if (key === satKey) return;
  satKey = key; satEl.replaceChildren();
  let t0 = 0;
  satEl.onpointerdown = () => { t0 = Date.now(); };
  for (const f of sats) {
    const it = UIEl('button', 'ios-sati', { type: 'button', role: 'menuitem' }); it.textContent = nameOf(f); it.classList.toggle('red', !!f.scrap301);
    let timer = 0;
    it.addEventListener('pointerdown', (e) => { e.stopPropagation(); it.classList.add('dn'); clearTimeout(timer); timer = setTimeout(() => { it.classList.toggle('red'); if (it.classList.contains('red')) a.Sound.play(TAP_FILE[18]); }, 500); });
    const up = (e, ok) => { it.classList.remove('dn'); clearTimeout(timer); if (ok && Date.now() - t0 > 500) { HO.rules(a.G).flagScrap(a.G, f, 'command'); a.save(); satKey = ''; a.draw(); } };
    it.addEventListener('pointerup', (e) => { e.stopPropagation(); up(e, true); });
    it.addEventListener('pointerleave', (e) => up(e, false)); it.addEventListener('pointercancel', (e) => up(e, false));
    satEl.append(it);
  }
}
// The selected star's ring (-[MapLayer updateSelectedStar] 0x10000fac4, read in the assembly): its scale starts at 0 and a CCRepeatForever of ScaleTo 1.0 in 0.4 s, a 0.2 s pause, ScaleTo 0.2 in 0.7 s runs on it
// (restarted at each selection); the classic page draws the ring at this factor of its size, redrawn every 40 ms while a star is selected.
let ringSel = null, ringT0 = 0;
function ringScale() {
  const a = A(), sel = a && a.UI ? a.UI.sel : null, now = performance.now();
  if (ringSel !== sel) { ringSel = sel; ringT0 = now; }
  let t = (now - ringT0) / 1000; const first = t < 0.4;
  if (first) return t / 0.4;
  t = (t - 0.4) % 1.3;
  if (t < 0.2) return 1;
  if (t < 0.9) return 1 - 0.8 * ((t - 0.2) / 0.7);
  return 0.2 + 0.8 * ((t - 0.9) / 0.4);
}
// The star's name (-[StarNode initWithStar:at:] 0x10001a4d8, selectedStar:num: 0x10001ae04; the numbers with floats.py): a CCLabelTTF, Arial 18 (24 on an iPad: GraphicDefines a18) scaled 0.6, white, at (0, -28) of the
// star's node, so centred 28 x the planets' scale under the star; the selected star's is green (0x00ff00) on an iPhone and hidden on an iPad (its info box holds the name); a blown star's name is hidden (supernova:).
// The panels over the map (the star information, the graphs, the HUD strip, the Fleets dialog) are translucent (opacity 195, 0xb4), so a name under one showed through it, as large as the panel's own text on a big
// window. With a ruleset that is not iOS's or Android's, or with the patch's 'hudOverNames' (rs.fixes, docs/fixes.md), the names are cut where such a panel is, so the panel hides them (the layers' order is
// the app's: the map's StarNodes under the HUD's layers).
let hudRc = [], hudRcT = 0;
function hudRects(cv) {
  const now = performance.now();
  if (now - hudRcT > 30) {
    hudRcT = now; hudRc = [];
    for (const e of document.querySelectorAll('.ios-si:not([hidden]), .ios-gnode:not(.shut), .ios-shade, .ios-hud:not([hidden]), .ios-fd:not([hidden]), .ios-sat:not([hidden])')) { const r = e.getBoundingClientRect(); if (r.width > 1 && r.height > 1) hudRc.push(r); }
  }
  return hudRc;
}
function starName(cx, o) {
  const v = window.HOVIEW && window.HOVIEW(), k = v && v.target; if (!k) return true;
  if (/^supernovaed/.test(String(o.look && o.look.base || '').replace(P, ''))) return true;
  if (o.sel && SCREEN.pad) return true;
  cx.save();
  { const a = A(), G = a && a.G, cvs = document.getElementById('map');
    if (G && cvs && v.mapW && (!/^(ios|android)$/.test(G.rules || '') || HO.fixed(G, 'hudOverNames'))) {
      const rc = hudRects(cvs), cr = cvs.getBoundingClientRect(), f = v.mapW / (cr.width || 1);
      if (rc.length) { cx.beginPath(); cx.rect(-1e5, -1e5, 2e5, 2e5); for (const r of rc) cx.rect((r.left - cr.left) * f, (r.top - cr.top) * f, r.width * f, r.height * f); cx.clip('evenodd'); }
    }
  }
  cx.font = `${BGD().a18 * 0.6 * k * sizeF()}px Arial, Helvetica, sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = o.sel ? '#00ff00' : '#ffffff';
  cx.fillText(o.s.name, o.x, o.y + 28 * k); cx.restore();
  return true;
}
// -[PlayerPlanetsLayer selectAndScrollTo:] 0x10000ba74 and onEnter 0x10000bce0 (read in the decompile and floats.py): the bar of the selected colony is highlighted and the list is moved (CCMoveTo, CCEaseSineInOut, 0.33 s)
// so that bar is in the middle of the layer; done at the game's start (onEnter: the player's own star) and when a bar is touched. The remake's list is the sidebar's scroller.
let scrolledTo = null;
function scrollToBar(row, star) {
  if (scrolledTo === star) return; scrolledTo = star;
  const pan = document.getElementById('panel'); if (!pan || pan.scrollHeight <= pan.clientHeight + 2) return;
  const y0 = pan.scrollTop, r = row.getBoundingClientRect(), pr = pan.getBoundingClientRect(), to = Math.max(0, y0 + (r.top + r.height / 2) - (pr.top + pr.height / 2)), t0 = performance.now();
  const step = (now) => { const f = Math.min(1, (now - t0) / 330); pan.scrollTop = y0 + (to - y0) * (0.5 - Math.cos(Math.PI * f) / 2); if (f < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function placeButtons() {
  const a = A(); if (!a || !a.G || !pbEl || !window.HOVIEW) return;
  const v = window.HOVIEW(), sel = a.UI.sel, cv = document.getElementById('map');
  const s = sel != null ? a.G.stars[sel] : null;
  if (!s || !cv || a.G.over || v.path || !v.view) { if (satEl) satEl.hidden = true; pbEl.hidden = true; pbShown = false; if (fdEl) fdEl.hidden = true; return; }
  const own = s.owner === a.ME && a.G.players[a.ME].alive !== false;
  const ships = a.G.fleets.some(f => f.owner === a.ME && f.star === sel && f.to == null);
  const r = cv.getBoundingClientRect(), x = r.left + v.view.ox + s.x * v.view.s, y = r.top + v.view.oy + (a.G.H - s.y) * v.view.s;
  // -[MapLayer setScale:] 0x10000e590: the box's scale is the planet scale times the map's, i.e. the planets' on-screen scale (HOVIEW().target:
  // 2.0 iPhone / 3.0 iPad zoomed in, a line from 0.2 / 0.6 below), the box 46 points a side about the star (map points are CSS pixels here)
  const k = (v.target || 1) / SCREEN.u, pad = SCREEN.pad;
  satMenu(a, s, x, y, v.target || 1, v.unit || v.target || 1);
  const show = (cls, on) => { const b = pbEl.querySelector('.ios-pb-' + cls); if (b) b.hidden = !on || (cls === 'move' && pad); };
  show('add', own); show('move', ships); show('organize', ships);
  pbShown = own || ships;
  pbEl.hidden = !pbShown;
  { // the buttons hang above and beside the planet; a colony near an edge of the window would have them off the screen, out of reach: the cluster slides back in, only then
    const pu = v.unit || v.target || 1, pk = v.target || 1, sz = 26.4 * pk * (SCREEN.u / SCREEN.u0), moveOn = ships && !pad;
    const minX = moveOn ? x - 23 * pu - sz : x - sz / 2, maxX = x + (own ? 23 * pu + sz : sz / 2), minY = y - (ships ? 35 * pu : 23 * pu) - sz, m = 6;
    const dx = minX < m ? m - minX : maxX > innerWidth - m ? innerWidth - m - maxX : 0, dy = minY < m ? m - minY : 0;
    pbEl.style.setProperty('--pdx', dx + 'px'); pbEl.style.setProperty('--pdy', dy + 'px');
  }
  pbEl.style.setProperty('--px', x + 'px'); pbEl.style.setProperty('--py', y + 'px'); pbEl.style.setProperty('--pk', (k * SCREEN.u) + 'px'); pbEl.style.setProperty('--pu', (v.unit || v.target || 1) + 'px'); // (--pk: the buttons' size; --pu: where they sit about the planet, the page's unit of it: HOVIEW().unit)
  if (fdEl) { const host = document.getElementById(pad ? 'ios-mapui' : 'ios-ui'); if (host && fdEl.parentNode !== host) host.append(fdEl); } // (an iPad's node is the map's, an iPhone's dialog the scene's)
  if (fdEl) fdEl.hidden = pad ? !fleetNode(x, y, v.target || 1, v.unit || v.target || 1) : (!fleetsOpen || !pbShown);
}
// An iPad's fleets list is the map's own FleetMovementPlanetNode (showPlanetNode is the iPad flag: -[MapLayer init] 0x10000d50c adds it, an iPhone has the move button's dialog): a FleetMovementDialog anchored (0, 1) at the star's
// place + (40, 20) x its scale, which is the planets' scale but not above 1.5 on the screen (-[MapLayer setScale:] 0x10000e590); updateData: 0x1000cb2fc makes it visible when the menu has rows and sizes it
// min(menu width + 2 a80, 120) x min(menu height + 2 a80, 250) (0x1000cb3b8-0x1000cb404); the dialog's menu sits in the boundary rect (a80, a80, width + 1, height - 2 a80 - (the close button's height x its scale + 4)): setContentSize: 0x1000c3618.
function fleetNode(x, y, target, unit) {
  const rows = fdList && fdList.querySelector('.frow'); fdEl.classList.toggle('ios-fdnode', !!rows);
  if (!rows) { fdEl.style.cssText = ''; return false; }
  const nk = Math.min(target, 1.5 * SCREEN.u0), nko = Math.min(unit, 1.5 * SCREEN.u0), nz = nk * (SCREEN.u / SCREEN.u0), gap = SCREEN.gap, fl = fdList.firstElementChild; // (nk: the planets' scale, at most 1.5 of the unzoomed point, where the node sits; nz: its own size, the Interface size on that)
  fdEl.hidden = false; fdEl.style.setProperty('--pt', nz + 'px'); fdEl.style.left = (x + 40 * nko) + 'px'; fdEl.style.top = (y - 20 * nko) + 'px';
  const menuH = fl ? fl.getBoundingClientRect().height / nz : 0;
  fdEl.style.width = (Math.min(100 + 2 * gap, 120) * nz) + 'px'; fdEl.style.height = (Math.min(menuH + 2 * gap, 250) * nz) + 'px';
  return true;
}
// The gear (-[TurnMessageLayer init]'s additionalMenu, AdditionalMenu 0x100093824): a navy bordered list of CCMenuItemFonts (Arial 24 on an iPhone, 28 on an iPad, white),
// in this order: Dip Into Savings (Misc Strings 116), Auto Play (118), Armageddon (117), Give Money/Metal (115), Scrap Ship Types (114, enabled while the player has a ship type:
// updateMenus 0x100093ec0), Main Menu (120), Preferences (122). An iPhone's are a grid of rows of 1, 2, 1, 1 and 2 items with 10 points between; an iPad's one column 8 apart,
// the box the column and 4 x a80 by 2 x a80 more; an iPad's sits at (winW - 44, 44 + 2 a80) anchored (1, 0), an iPhone's anchored (0, 0.5) at the middle of the screen. A tap
// hides it (makeHidden: scale in y to 0 in 0.1 s) and does the item: the screens are the app's (AutoPlayLayer, GiveDialogLayer, DipIntoSavingsDialogLayer, ArmageddonLayer,
// ScrapShipTypesLayer, PreferencesLayer) where the remake has built them as such, else the remake's own windows; Main Menu saves the game and goes to the title.
let amEl;
const AM_ITEMS = [
  ['Dip Into Savings', 'dip', (a) => a.openDip(), (a) => HO.feature(a.G, 'dip')],
  ['Auto Play', 'auto', (a) => a.openAutoPlay(), (a) => !a.autoPlayOwn || a.autoPlayOwn('auto')], // (dimmed for a ruleset whose version had none: 1.2, 1.0)
  ['Armageddon', 'arm', (a) => a.toggleArmageddon(), (a) => HO.feature(a.G, 'armageddon')],
  ['Give Money/Metal', 'give', (a) => a.openGive(), (a) => HO.feature(a.G, 'gifts')],
  ['Scrap Ship Types', 'scrap', (a) => a.openScrapTypes(), (a) => a.me().designs.some(d => !d.scrapped)],
  ['Main Menu', 'main', (a) => { slideBack = true; a.quitToTitle(); }, () => true], // (-[AdditionalMenu mainMenu] 0x10009450c: saves, then WelcomeScene fromScene:forward: NO, the slide back, CCTransitionSlideInL)
  ['Preferences', 'prefs', (a) => a.openPrefs(), () => true],
];
const AM_NAMES = { fr: { dip: "Puiser dans l'épargne", auto: 'Auto Play', arm: 'Armageddon', give: "Donner de l'argent / métal", scrap: 'Types de vaisseaux à recycler', main: 'Menu principal', prefs: 'Préférences' },
  tr: { dip: 'Tasarruftan Harca', auto: 'Otomatik Oyna', arm: 'Armageddon (en büyük savaş)', give: 'Para/Metal Ver', scrap: 'Çöpe Atılacak Gemiler', main: 'Esas Program', prefs: 'Tercihler' } };
function buildAdditionalMenu() {
  const a = A(), G = a && a.G;
  if (!amEl) return;
  amEl.replaceChildren();
  if (!G) return;
  const L = AM_NAMES[uiLang()], rows = SCREEN.pad ? AM_ITEMS.map(i => [i]) : [[0], [1, 2], [3], [4], [5, 6]].map(r => r.map(k => AM_ITEMS[k]));
  for (const r of rows) {
    const row = UIEl('div', 'ios-amr' + (r.length === 2 ? ' two' : ''));
    for (const [name, key, fn, ok] of r) {
      const on = !!ok(a), b = UIEl('button', 'ios-ami' + (on ? '' : ' off'), { type: 'button', 'aria-disabled': on ? null : 'true' }, UIEl('span', null, L ? { translate: 'no' } : null, L ? L[key] : name));
      b.addEventListener('click', (e) => { e.stopPropagation(); if (!on) return; setGear(false); const x = A(); if (x && x.G && (!x.G.over || key === 'main' || key === 'prefs')) try { fn(x); } catch (er) { console.error(er); } });
      row.append(b);
    }
    amEl.append(row);
  }
  amEl.classList.toggle('xtra', !/^(ios|android)$/.test(G.rules || ''));
  // a ruleset the app has no screen for keeps the page's menus in one more item: that version's own commands, which its game can't do without (named "Top menus…" until Jake, 1 Jan 2027)
  if (!/^(ios|android)$/.test(G.rules || '')) {
    const b = UIEl('button', 'ios-ami ios-amx', { type: 'button' }, 'Top menus…'); b.setAttribute('translate', 'yes');
    b.addEventListener('click', (e) => { e.stopPropagation(); setGear(false); document.documentElement.classList.add('ios-menus'); gearOpen = true; if (gearBtn) gearBtn.classList.add('on'); });
    amEl.append(UIEl('div', 'ios-amr', null, b));
  }
  // the remake's Ho! menu (about, skin, modern conveniences, any version's auto play...), which is in every look: one more item, not the app's. (Until 30 Dec 2026 only its "Auto play, any version…"
  // stood here and the rest could not be reached in this look; found by Jake)
  if (hoLogo()) {
    const b = UIEl('button', 'ios-ami ios-amho', { type: 'button' }, 'Ho! menu…'); b.setAttribute('translate', 'yes');
    b.addEventListener('click', (e) => { e.stopPropagation(); setGear(false); openHoMenu(); });
    amEl.append(UIEl('div', 'ios-amr', null, b));
  }
}
// Spaceward Ho! 5's menu keys (MENU 129-136, js/skins/mac5/screen.js) with a keyboard, which the apps, made for touch, had none of: Shift, Ctrl or Cmd + the key, as in every look that has keys
// (js/skins/classic/ui.js shiftItem, whose conditions these are; Shift+T is its own). With modern conveniences on only (Jake, 30 Dec 2026). E is 5's Evacuate Planet; A, Abandon Planet's key in 3.0.1 and 4.0.5,
// is free in 5's game menus and does it too. Not here: I (the planet's box, which these looks can't hide), Y (the lobby).
let PMENUS = null;
const pageCmd = (m, k) => (a) => { const it = ((PMENUS || {})[m] || [])[typeof k === 'number' ? k : ((PMENUS || {})[m] || []).findIndex(x => x[0] === k)]; if (!it) return; const f = it[2], g = it[4];
  if (f && !(typeof f === 'function' ? f() : HO.feature(a.G, f)) || g && g()) return; it[1](); };
const evac5 = (a) => { const s = a.UI.sel != null ? a.G.stars[a.UI.sel] : null; if (s && s.owner === a.ME && s.pop > 0 && !a.G.over) a.evacuateClick(s.id); };
const KEYS5 = { KeyN: pageCmd('Game', 'New game…'), KeyO: (a) => a.openSavedGames(), KeyW: (a) => a.quitToTitle(), KeyQ: (a) => a.quitToTitle(), KeyS: (a) => { if (!a.G.online && a.saveCopy()) a.save(true); },
  KeyB: pageCmd('Ships', 'Build ships at selected colony…'), KeyD: pageCmd('Ships', 3), KeyG: pageCmd('Ships', 4), KeyL: pageCmd('Galaxy', 'List explored stars…'), KeyU: pageCmd('Game', 'Auto-play this turn'),
  KeyR: (a) => { const bs = a.UI.sel != null ? a.lastBattles(a.UI.sel) : []; if (bs.length) a.openBattle(bs[bs.length - 1].id); else a.openBattleList(); }, KeyE: evac5, KeyA: evac5,
  Digit1: () => setCont('history'), Digit2: () => { if (gdEl) closeGraphs(); else openGraphs(); }, Equal: pageCmd('View', 'Zoom in'), Minus: pageCmd('View', 'Zoom out') };
window.addEventListener('keydown', (e) => {
  const a = A(), fn = KEYS5[e.code]; if (!fn || !a || !a.G || !a.G.opts || !a.G.opts.modern || !document.documentElement.classList.contains('skin-ios') || e.defaultPrevented || e.altKey || e.repeat || e.isComposing) return;
  if ((e.shiftKey && !a.Prefs.shiftKeys) || !(e.shiftKey ? !e.ctrlKey && !e.metaKey : e.ctrlKey !== e.metaKey)) return;
  const t = e.target; if (t && (t.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName))) return;
  if (a.UI.modal || a.UI.screen || (document.querySelector('.scrim, .ios-gscrim, #handover:not([hidden]), #titlescreen:not([hidden])') && !(gdEl && e.code === 'Digit2'))) return;
  e.preventDefault(); if (gearOpen) setGear(false); fn(a);
});
function openSize() {
  const a = A(), cur = sizeStored(), vals = SIZES.includes(cur) ? SIZES : SIZES.concat(cur).sort((x, y) => x - y);
  const sel = UIEl('select', '', { 'aria-label': 'Interface size' }, ...vals.map(v => UIEl('option', '', { value: String(v), selected: v === cur ? 'selected' : null }, `${Math.round(v * 100)}%`)));
  sel.addEventListener('change', () => sizeSet(parseFloat(sel.value)));
  a.modal('Interface size', UIEl('div', 'prefs', null, UIEl('label', 'tempchoice', null, UIEl('span', null, null, 'Interface size'), ' ', sel)), { cls: 'small' });
}
const hoLogo = () => document.querySelector('#menubar .menu > .logo');
// the page's own Ho! menu, by itself where the gear's menu was; it goes when it closes (buildScreen's watch on the dropdowns)
function openHoMenu() {
  const l = hoLogo(); if (!l) return; l.parentElement.classList.add('homenu'); document.documentElement.classList.add('ios-menus', 'ios-homenu'); gearOpen = true; if (gearBtn) gearBtn.classList.add('on');
  if (!l.nextElementSibling.classList.contains('open')) l.click();
}
function setGear(o) {
  if (document.documentElement.classList.contains('ios-homenu')) { document.documentElement.classList.remove('ios-homenu'); const d = document.querySelector('#menubar .homenu > .dropdown.open'); if (d) { d.classList.remove('open'); d.previousElementSibling.setAttribute('aria-expanded', 'false'); } }
  gearOpen = !!o; document.documentElement.classList.remove('ios-menus');
  if (gearOpen) buildAdditionalMenu();
  // -[AdditionalMenu makeHidden] 0x1000945e8: a scale to 0 in y over 0.1 s, then hidden
  if (amEl) {
    clearTimeout(amEl._t); amEl.classList.toggle('open', gearOpen);
    if (gearOpen) { amEl.classList.remove('closing'); amEl.hidden = false; }
    else if (!amEl.hidden && !amEl.classList.contains('closing')) { amEl.classList.add('closing'); amEl._t = setTimeout(() => { amEl.hidden = true; amEl.classList.remove('closing'); }, 100); }
  }
  if (gearBtn) gearBtn.classList.toggle('on', gearOpen);
}
// The terraform / mine slider (CCSliderDeluxe "tmb1": slider-tmb1-left and -right, the thumb; the delegate -[PlanetInfoLayer
// valueChanged:tag:] 0x1000b38d0 sets the colony's share)
// valueChanged:tag: sets the colony's Mine (+4) to trunc(the value x 1,000) and Terraform (+2) to 1,000 less that, and updateData sets the
// slider to Mine / 1,000: the value is the mining share, the blue left part (slider-tmb1-left) mining and the green right terraforming,
// as 5.0.5's colours have them. (Until 14 Dec 2026 the remake set the terraforming share from the left, the slider the wrong way round.)
let tmStar = null;
const tmMine = (s) => { const rs = HO.rules(A().G); if (rs.bars) { const b = rs.bars(s); return b[1] < 0 ? 0 : b[0] < 0 ? 1000 : b[1]; } return 1000 - Math.round(1000 * (s.terra == null ? 0.5 : s.terra)); };
// shouldDrawTMBar:player: the slider is there when neither bar is -1 (finished), read from the ruleset's bars where it keeps them
const tmBoth = (s, p) => { const rs = HO.rules(A().G); if (rs.bars) { const b = rs.bars(s); return b[0] >= 0 && b[1] >= 0; } return Math.abs(HO.seenT(p, s) - 72) > 0.5 && s.metal > 0; };
const tmSet = (s, m) => { const rs = HO.rules(A().G); if (rs.setBars) rs.setBars(s, 1000 - m, m); else s.terra = (1000 - m) / 1000; };
function tmDrag(el, vertical) {
  const set = (e) => {
    const a = A(); if (!a || !a.G || tmStar == null) return;
    // (the iPad's StarInfoLayer slider is turned 90 degrees, its left end at the top)
    const r = el.getBoundingClientRect(), v = clamp(vertical ? (e.clientY - r.top) / Math.max(1, r.height) : (e.clientX - r.left) / Math.max(1, r.width), 0, 1);
    const s = a.G.stars[tmStar]; if (!s || s.owner !== a.ME) return;
    tmSet(s, Math.trunc(v * 1000)); hud(); starInfo();
  };
  el.addEventListener('pointerdown', (e) => { e.stopPropagation(); el.setPointerCapture(e.pointerId); el._drag = true; set(e); });
  el.addEventListener('pointermove', (e) => { if (el._drag) set(e); });
  const end = () => { if (el._drag) { el._drag = false; const a = A(); if (a) { a.save(); a.renderPanel(); } } };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('keydown', (e) => {
    const a = A(); if (!a || !a.G || tmStar == null) return; const s = a.G.stars[tmStar]; if (!s || s.owner !== a.ME) return;
    const d = e.key === 'ArrowLeft' ? -50 : e.key === 'ArrowRight' ? 50 : 0; if (!d) return;
    e.preventDefault(); tmSet(s, clamp(tmMine(s) + d, 0, 1000)); hud(); starInfo(); a.save(); if (el.isConnected) el.focus({ preventScroll: true }); // (the box is made afresh around it, which takes the keyboard off it)
  });
  el.tabIndex = 0;
}
// -[PlanetInfoLayer updateData] 0x1000b2df4: the selected star's figures in a row of green labels
function hudLabels(a) {
  const G = a.G, p = a.me(), sel = a.UI.sel; if (sel == null) return null;
  const s = G.stars[sel], k = HO.know(G, p, sel);
  const word = (en) => en; // (the page's interface translator writes them in the game's language: ui-text.js '%s Pop', '%s Metal', 'Unexplored', 'No One')
  const out = [];
  // the figures: under 100,000 in full, from there in the short form (vtable +0xe0 and +0xe8, FUN_10003cd4c and FUN_10003cfec)
  const sh = HO.rules(G).interestShort, big = (n, dollar) => n < 100000 ? (dollar ? a.money(n) : a.fmt(n)) : (dollar ? '$' : '') + (sh ? sh(n) : a.fmt(n));
  if (s.owner === a.ME) {
    const gs = 72 + (s.t - p.homeT);
    out.push(big(HO.planetIncome(G, p, s), true), big(HO.popNum(G, s.pop)) + ' ' + word('Pop'), a.degF(gs), a.gravF(s.g, p.homeG), a.fmt(s.metal) + ' ' + word('Metal'));
    return { labels: out, tm: sel };
  }
  if (!k.explored) return { labels: [word('Unexplored')], tm: null };
  const owner = k.owner >= 0 ? G.players[k.owner].name : word('No One');
  const stale = k.owner < 0 || !(k.seen >= G.turn) || !k.pop;
  if (stale) out.push(String(2000 + Math.max(0, k.seen) * 10), owner);
  else out.push(owner, big(HO.popNum(G, k.pop)) + ' ' + word('Pop'));
  out.push(a.degF(72 + (k.t - p.homeT)), a.gravF(k.g, p.homeG), a.fmt(k.metal) + ' ' + word('Metal'));
  return { labels: out, tm: null };
}
// The iPad's star information (-[StarInfoLayer init] 0x1000188c0, updateData 0x100019480, setScale: 0x1000193e8, addLabel:offset:tag: 0x100019134; the iPhone has the HUD strip above): a
// panel on the map beside the selected star, starinfo_tm (120 x 75 points, with the terraform / mine slider) or starinfo_without_tm (101 x 75) at opacity 195, scaled by the planets' scale
// but at most 2 (MapLayer setScale: 0x10000e590). Its top is 10 units under the star, the star 1 unit right of the anchor, the anchor (0.8, 1) when the star has fleets at it (the iPad's
// fleets list is at its right), else (0.5, 1). The green Arial labels: the name (24 x 0.4, centred, 60 up); a caption right-aligned to 5 left of the middle and its value left-aligned from 5
// right of it (18 x 0.5), the rows at 50 (Income / Info), 40 (Population, or the owner), 30 (temperature), 20 (gravity), 10 (metal): the tags shown depend on what the player knows (updateData).
// Unexplored: the name and Misc string 42 (18 x 0.667 at 60, wrapped in 200). Yours: income, population, temperature, gravity, metal, and the slider (shouldDrawTMBar:player:); known and
// inhabited this turn: the owner (at 50), population, temperature, gravity, metal; else the year of the report, the owner (or Misc 43), temperature, gravity, metal.
const SI = { tm: [120, 75], plain: [101, 75], rows: { income: [50, 0x1a], info: [50, 0x2d], pop: [40, 0xb], owner: [40, 0x2c], temp: [30, 0xe], grav: [20, 0x2e], metal: [10, 0x17] } };
function starInfoData(a) {
  const G = a.G, p = a.me(), sel = a.UI.sel; if (sel == null) return null;
  const s = G.stars[sel], k = HO.know(G, p, sel);
  const sh = HO.rules(G).interestShort, big = (n, dollar) => n < 100000 ? (dollar ? a.money(n) : a.fmt(n)) : (dollar ? '$' : '') + (sh ? sh(n) : a.fmt(n));
  if (s.owner === a.ME) {
    const gs = 72 + (s.t - p.homeT), both = tmBoth(s, p);
    return { name: s.name, tm: both ? sel : null, v: { income: big(HO.planetIncome(G, p, s), true), pop: big(HO.popNum(G, s.pop)), temp: a.degF(gs), grav: a.gravF(s.g, p.homeG), metal: a.fmt(s.metal) } };
  }
  if (!k.explored) return { name: s.name, none: true, v: {} };
  const owner = k.owner >= 0 ? G.players[k.owner].name : miscS(43);
  const stale = k.owner < 0 || !(k.seen >= G.turn) || !k.pop;
  const v = { temp: a.degF(72 + (k.t - p.homeT)), grav: a.gravF(k.g, p.homeG), metal: a.fmt(k.metal) };
  if (stale) { v.info = String(2000 + Math.max(0, k.seen) * 10); v.owner = owner; } else { v.owner = owner; v.pop = big(HO.popNum(G, k.pop)); }
  return { name: s.name, tm: null, v, ownerRow: stale ? 40 : 50 };
}
let siKey = '';
function starInfo() {
  const a = A(); if (!siEl) return;
  const d = a && a.G && SCREEN.pad && !a.G.over && window.HOVIEW ? starInfoData(a) : null, vw = d && window.HOVIEW();
  if (!d || !vw || !vw.view || vw.path) { siEl.hidden = true; tmStar = SCREEN.pad ? null : tmStar; return; }
  const cv = document.getElementById('map'), sel = a.UI.sel, st = a.G.stars[sel]; if (!cv) { siEl.hidden = true; return; }
  const r = cv.getBoundingClientRect(), x = r.left + vw.view.ox + st.x * vw.view.s, y = r.top + vw.view.oy + (a.G.H - st.y) * vw.view.s;
  const u = Math.min(vw.target || 1, 2 * SCREEN.u0) * (SCREEN.u / SCREEN.u0); // (the planets' scale, at most 2 of the unzoomed point, then the Interface size)
  const seen = a.G.fleets.some(f => f.star === sel && f.to == null && !f.sat && (f.owner === a.ME || st.owner === a.ME || a.G.fleets.some(g => g.owner === a.ME && g.star === sel && g.to == null)));
  const W = d.tm != null ? SI.tm[0] : SI.plain[0], H = SI.tm[1], ax = seen ? 0.8 : 0.5;
  const key = JSON.stringify([d, tmMine(st), a.G.over]);
  if (key !== siKey || siEl.hidden) {
    siKey = key; siEl.replaceChildren();
    const put = (node, x0, y0, w, h, cls) => { node.className = [node.className, cls, 'ios-sic'].filter(Boolean).join(' '); /* (adds to the label's own classes: replacing them, as until 29 Nov 2026, lost ios-sil / ios-sicap / ios-sival, so the captions were left-aligned and the type too big) */ node.style.cssText += `;left:calc(${x0} * var(--sk));bottom:calc(${y0} * var(--sk));width:calc(${w} * var(--sk));height:calc(${h} * var(--sk))`; siEl.append(node); return node; };
    const bg = pic(d.tm != null ? 'starinfo_tm' : 'starinfo_without_tm'); bg.style.cssText = 'opacity:' + (0xc3 / 255); put(bg, 0, 0, W, H, 'ios-sibg');
    const own = !!(window.HOLANG && window.HOLANG.ios && window.HOLANG.ios[uiLang()]), tn = own ? { translate: 'no' } : null; // (the app's own words where it has the language; else the page's translation)
    const name = UIEl('span', 'ios-sil ios-sinm', { translate: 'no' }, d.name); put(name, W / 2 - 40, 60, 80, 11.2, '');
    if (d.none) {
      const t = UIEl('span', 'ios-sil ios-sino', tn, miscS(0x2a)); put(t, W / 2 - 8 - 66.7, 60 - 333, 133.4, 333, '');
    } else {
      const rowsToShow = d.v.income != null ? ['income', 'pop', 'temp', 'grav', 'metal'] : ['info' in d.v ? 'info' : null, 'pop' in d.v ? 'pop' : null, 'owner', 'temp', 'grav', 'metal'].filter(Boolean);
      for (const key2 of rowsToShow) {
        const [y0, id] = SI.rows[key2], yy = key2 === 'owner' ? d.ownerRow : y0;
        put(UIEl('span', 'ios-sil ios-sicap', tn, miscS(id)), W / 2 - 5 - 42.5, yy, 42.5, 10, '');
        put(UIEl('span', 'ios-sil ios-sival', { translate: 'no' }, d.v[key2]), W / 2 + 5, yy, 42.5, 10, '');
      }
      if (d.tm != null) siEl.append(siTmEl);
    }
    siEl.dataset.tm = d.tm != null ? '1' : '';
  }
  if (d.tm != null) { const v = tmMine(st) / 1000; siTmEl.style.setProperty('--v', v); siTmEl.setAttribute('aria-valuenow', String(Math.round(v * 100))); tmStar = d.tm; } else if (SCREEN.pad) tmStar = null;
  siEl.hidden = false;
  siEl.style.setProperty('--sk', u + 'px'); siEl.style.setProperty('--sa', SCREEN.pad ? '8' : '4');
  siEl.style.width = (W * u) + 'px'; siEl.style.height = (H * u) + 'px';
  siEl.style.left = (x - u - ax * W * u) + 'px'; siEl.style.top = (y + 10 * u) + 'px';
}
let hudKey = '';
function hud() {
  const a = A(); if (!a || !a.G || !hudEl) return;
  if (SCREEN.pad) { hudEl.hidden = true; hudKey = ''; return; } // (-[MainGameScene init]: the HUD strip, PlanetInfoLayer, is an iPhone's; an iPad has StarInfoLayer, starInfo below)
  const r = hudLabels(a);
  if (!r) { hudEl.hidden = true; hudKey = ''; return; }
  const key = JSON.stringify([r, r.tm != null && tmMine(a.G.stars[r.tm])]);
  if (key === hudKey && !hudEl.hidden) return;
  hudKey = key;
  hudRow.replaceChildren();
  for (const t of r.labels) hudRow.append(UIEl('span', 'ios-hl-t', null, t));
  tmStar = null;
  if (r.tm != null) {
    const s = a.G.stars[r.tm], p = a.me();
    // the bar is drawn only where the colony has both terraforming and mining to do (StarInfoLayer shouldDrawTMBar:player:)
    if (tmBoth(s, p)) {
      tmStar = r.tm; const v = tmMine(s) / 1000;
      tmEl.style.setProperty('--v', v); tmEl.setAttribute('aria-valuenow', String(Math.round(v * 100)));
      hudRow.append(tmEl);
    }
  }
  hudEl.hidden = false;
  // a window narrower than the strip (a portrait phone) shrinks it to fit
  hudEl.style.setProperty('--hudk', '1');
  const wdt = hudEl.offsetWidth; hudEl.style.setProperty('--hudk', String(wdt > window.innerWidth - 8 ? Math.max(0.4, (window.innerWidth - 8) / wdt) : 1));
}
// ---- the bars: -[HoBarLayer initWithWidth:height:inertial:] 0x100009a74, -[BarMenuItem initWithTarget:selector:] 0x1000106c4 and the rest ----
// A layer W wide on a BackgroundBorderNode; the items (a row high, 1 point between) from the top; in each the name right-aligned at labelW, the bar
// sprite (tech_bar_white, half the row high) from barOffset = labelW + 8 + 1, its length on the log scale (getHPercBarAmt: over mBarWidth = W - barOffset - a80
// pixels), the value text over the start of the bar; vertical lines (0, 0, 170), 1 point, at barOffset - 1 and at the values 100 ... 1000 (HoBarLayer draw).
// Colours: the technology bars' hue = ((-15 v - 1) mod 65536) / 65535 (v per mille; TechLayer getBarColor:), Tech's ((-20 v - 1) ...), Savings blends
// (255, 133, 18) to (255, 85, 0) by v, a colony's by its state (PlayerPlanetsLayer getBarColor:withVal: 0x10000b644): terraforming done (0, 0, 212); mined
// out (31, 183, 20) or, when its gravity is over 2.56 times home's, (221, 8, 6); both to do, blue blended with that by the shares; names by
// getBarStringColor: 0x10000b560: Savings and Tech (226, 226, 226) (Savings (221, 8, 6) while dipping), a colony losing money (221, 8, 6) or, far from home's
// gravity, (124, 115, 0), one earning (31, 183, 212), one being evacuated (125, 125, 125).
function hsb(h, sat, br) {
  const i = Math.floor(h * 6) % 6, f = h * 6 - Math.floor(h * 6), q = br * (1 - sat), r = br * (1 - f * sat), t = br * (1 - (1 - f) * sat);
  const [R, G, B] = [[br, t, q], [r, br, q], [q, br, t], [q, r, br], [t, q, br], [br, q, r]][i];
  return [R, G, B].map(x => Math.floor(x * 255));
}
const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
const GRAYN = [226, 226, 226];
function barGeom() { const barOffset = SCREEN.labelW + 8 + 1, mw = trunc(SCREEN.W - barOffset - SCREEN.gap); return { barOffset, mw }; }
function hpercTable(mw) { const t = []; for (let i = 0; i < mw; i++) t.push(trunc((Math.exp(i * 77 / mw / 32.11 + 2.302) - 10) * 10)); t[mw] = 1000; return t; }
function hperc(t, mw, v) { for (let i = 1; i <= mw; i++) if (t[i] > v) return i - 1; return mw; }
function placeGrid(box) {
  if (!box) return;
  for (const o of box.querySelectorAll('.ios-gl')) o.remove();
  const { barOffset, mw } = barGeom(), tb = hpercTable(mw), xs = [barOffset - 1];
  for (let v = 100; v <= 1000; v += 100) xs.push(barOffset + hperc(tb, mw, v));
  for (const x of xs) box.append(UIEl('i', 'ios-gl', { style: `left:calc(${x} * var(--pt))` }));
}
function colonyRatio(G, p, s) { const a = Math.round(s.g * 100), b = Math.round(p.homeG * 100), lo = Math.min(a, b), hi = Math.max(a, b); return lo ? trunc(hi * 100 / lo) : 0; }
// -[HoBarLayer whichBarTouched:bar:] 0x10000a33c / -[BarMenuItem isTouched:begin:] 0x100010ec0: a touch that begins is tried on each bar in turn, and the first whose box
// (the bar item's rectangle, 20 points wider) holds it takes it, at its offset along the bar. The page's bars take a touch only on the track, so a touch in the 20 points
// beyond the bar (or on the name) is handed to the track of that row as a pointer down at the same place; the track then sets the value and keeps the drag.
let barsHitOn = false;
function barsHit() {
  if (barsHitOn) return; barsHitOn = true;
  document.addEventListener('pointerdown', (ev) => {
    if (ev.defaultPrevented || ev.button > 0 || !document.documentElement.classList.contains('skin-ios')) return;
    const t = ev.target; if (!t || !t.closest || t.closest('.track,button,a,input,select,textarea,dialog,[role=dialog],.ios-gscrim,.ios-evac')) return;
    const pt = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pt')) || 1;
    for (const box of document.querySelectorAll('.ios-bars')) {
      const b = box.getBoundingClientRect(); if (ev.clientY < b.top || ev.clientY > b.bottom) continue;
      for (const row of box.querySelectorAll('.barrow')) {
        const r = row.getBoundingClientRect(), tr = row.querySelector('.track'); if (!tr || !r.width) continue;
        const tb = tr.getBoundingClientRect(), right = tb.right + 20 * pt;
        if (ev.clientX >= r.left && ev.clientX <= right && ev.clientY >= r.top && ev.clientY <= r.bottom) {
          tr.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: ev.pointerId, pointerType: ev.pointerType, isPrimary: ev.isPrimary, button: 0, buttons: ev.buttons, clientX: ev.clientX, clientY: ev.clientY }));
          return;
        }
      }
    }
  }, true);
}
function styleBars(box, kind, parts) {
  barsHit();
  const a = A(), G = a && a.G; if (!box || !G) return;
  box.classList.add('ios-bars', 'ios-bars-' + kind);
  const hd = box.querySelector('h3'); if (hd && !hd.classList.contains('scaleflip')) hd.remove();
  const rows = [...box.querySelectorAll('.barrow')], p = a.me();
  rows.forEach((row, j) => {
    for (const o of row.querySelectorAll('.bval, .grid')) o.remove();
    const tr = row.querySelector('.track'), fl = row.querySelector('.fill'), lab = row.querySelector('.blabel');
    row._k = kind === 'tech' ? { kind: 'tech' } : (() => { const e = parts.ents && parts.ents[j]; return e ? { kind: e.key === 'tech' ? 'btech' : e.key === 'savings' ? 'sav' : 'col', star: e.star } : { kind: 'col' }; })();
    row.style.setProperty('--ord', kind === 'budget' && row._k.kind === 'btech' ? 1 : kind === 'budget' && row._k.kind === 'sav' ? 0 : 2 + j);
    // the name's colour (getBarStringColor:)
    let nc = GRAYN;
    if (row._k.kind === 'sav') nc = row.querySelector('.locktext') ? [221, 8, 6] : GRAYN;
    else if (row._k.kind === 'col' && row._k.star != null) {
      const s = G.stars[row._k.star], ev = HO.rules(G).evacuateToggle && HO.rules(G).evacuateToggle.marked(G, s.id);
      nc = ev ? [125, 125, 125] : HO.planetIncome(G, p, s) < 0 ? (colonyRatio(G, p, s) <= 256 ? [221, 8, 6] : [124, 115, 0]) : [31, 183, 212];
    }
    if (lab) lab.style.color = rgb(nc);
    // -[PlayerPlanetsLayer updateSelectedStar] 0x10000b890 highlights the bar of the colony on the selected star (-[BarMenuItem setHighlighted:] 0x100010d7c):
    // -[BarMenuItem draw] 0x100010c50 draws a 1 point line in the name's colour under the name (at 1 point from the bottom of the row, as wide as the name),
    // and button-evacuate (88 pixels at scale 0.7, left at a80, centred on the row) joins the row: its block calls +[AdditionalMenu tryEvacuateCurrentSelectedPlanet]
    if (row._k.kind === 'col' && row._k.star != null && a.UI.sel === row._k.star && G.stars[row._k.star].owner === a.ME) {
      if (lab) { const t = lab.textContent; lab.textContent = ''; lab.append(UIEl('span', 'nm', null, t)); lab.classList.add('hi'); }
      scrollToBar(row, row._k.star);
      if (a.evacuateHere && a.evacuateHere(G.stars[row._k.star])) {
        const b = UIEl('button', 'ios-evac', { type: 'button', 'aria-label': 'Evacuate', title: 'Evacuate' }, pic('button-evacuate'));
        b.addEventListener('click', (e) => { e.stopPropagation(); const x = A(); if (x && x.G && x.UI.sel === row._k.star) x.evacuateClick(row._k.star); });
        row.append(b);
      }
    }
    const lt = row.querySelector('.locktext'); if (lt) lt.style.color = rgb(nc);
    if (tr) { tr.querySelectorAll('.grid').forEach(o => o.remove()); }
  });
  recolor(box);
}
// the bars' colours from their present values (the page keeps a share, a fraction of 1, in track._v)
function recolor(box) {
  const a = A(), G = a && a.G; if (!box || !G) return;
  const p = a.me();
  for (const row of box.querySelectorAll('.barrow')) {
    const tr = row.querySelector('.track'), fl = row.querySelector('.fill'), k = row._k; if (!tr || !fl || !k) continue;
    const v = Math.max(0, Math.min(1000, Math.round((tr._v || 0) * 1000)));
    let c;
    if (k.kind === 'tech') c = hsb((((-15 * v - 1) & 0xffff)) / 65535, 1, 1);
    else if (k.kind === 'btech') c = hsb((((-20 * v - 1) & 0xffff)) / 65535, 1, 1);
    else if (k.kind === 'sav') c = [255, trunc((85 * v + 133 * (1000 - v)) / 1000), trunc((18 * (1000 - v)) / 1000)];
    else {
      const s = G.stars[k.star], terraOK = Math.abs(HO.seenT(p, s) - 72) > 0.5, mineOK = s.metal > 0;
      const X = colonyRatio(G, p, s) <= 256 ? [31, 183, 20] : [221, 8, 6], tm = Math.round((s.terra == null ? 0.5 : s.terra) * 1000);
      if (!terraOK) c = [0, 0, 212]; else if (!mineOK) c = X;
      else c = [0, 1, 2].map(i => trunc(([0, 0, 212][i] * (1000 - tm) + X[i] * tm) / 1000));
    }
    fl.style.background = rgb(c);
  }
}
// The players list (PlayerListLayer / PlayerListContainer; the rows are PlayerMenuItem, the toggle PlayerMenuItemToggle). CONFIRMED, read in the disassembly.
// -[PlayerListLayer updateData] 0x10009d7c0 puts the players in order: those still in by their savings (player +0x40), the richest first, then those who are out
// by the time they went out (+0x3c), the latest first (an exchange sort, i before j, swapping when the first is smaller); a row is 1.5 x the bar row high and
// the list as wide as the container, a white BackgroundBorderNode (0xffffffff, the blue line). -[PlayerMenuItem update] 0x1000a2224 draws a row, in points from
// its left and bottom (H = 1.5 rows): the hat (GraphicsHoMap smallPlayerHat:) at (14, H/2), the "eliminated" sprite over it when the player is out; the
// name, black Arial of the bar's type size, left at (26, H/2) in a box W/3 wide (labelFitToSize shrinks the type a point at a time, to 6, till it fits);
// a second line, black Arial ceil(0.8 x the type), in a box 0.6 W wide centred on (W/3 + 64, H/4 - 4): for a computer "%@ %lu IQ" (the home system's
// System Names word, the game's IQ), for a human, once he is your best buddy or the year is 2000 or later, "%@ %lu IQ %@" with "%ld.%2.2ldG %@" (his home
// gravity against yours and his home temperature against yours, the temperature unit by the preference), before that the word alone; the happy or sad face
// (player_list_happy / _sad) at (W/3 + 84, H/2); and the pact word, black Arial 0.9 x the type, centred at (0.75 W, H/2), Misc Strings 175-183 by the item's
// toggle number (below), nothing for toggles 1 and 11.
// +[PlayerMenuItemToggle menuWithWidth:...] 0x10009dda0 builds each row as a CCMenuItemToggle whose items are PlayerMenuItems of one toggle number each, by
// the game's masks (FUN_10003a0ec allied, FUN_10003a148 best buddies: both sides' bit; the game's masks are the players' as they stood when the last turn
// began, so a pact asked for this turn shows from the next: the remake's G.pactPrev) and the player's own (+0x1114 allies, +0x1116 best buddies, which
// the pact lists hold here): you, or a player who is out: [1], [11] (no word); best buddies: [2 "Buddies", 3 "Only Ally"]; allied: [4 "Buddy!" if he asks
// for it too else 5 "Buddy?", 6 "Allies", 7 "Declare War"]; not allied: [8 "Ally!" if he asks for it else 9 "Ally?", 10 "Enemy"]; the item showing is
// "Buddies"/"Buddy"/"Ally" when your own bit is set (the first), "Allies" (the second) when only your alliance is, else the last. A tap steps to the next
// item (cocos2d) and -[PlayerMenuItemToggle toggle] 0x10009e34c sets or clears your bit for that item (below). The locked "Buddies" alone (the
// game's option 0x10, humans start allied) is never set by the iOS New Game.
// -[PlayerMenuItem update] 0x1000a2224 draws the happy face for a player who asks for a pact (best buddy, else alliance) you have not asked for back, the
// sad one when you ask and he does not (updateData).
const START_ORDER = ['outpost', 'barren', 'backward', 'normal', 'advanced', 'thriving', 'abundant'];
const APPWORDS = { // the app's own lists (fr.lproj / tr.lproj objectdictionary.plist): Misc Strings 175-183, System Names
  fr: { pact: { 2: 'Copains', 3: 'Tout Allié', 4: 'Copain!', 5: 'Copain?', 6: 'Alliés', 7: 'Déclarer la guerre', 8: 'Allié!', 9: 'Allié?', 10: 'Ennemi' }, sys: ['Avant-poste', 'Stérile', 'Arriéré', 'Normal', 'Avancé', 'Prospère', 'Abondant'] },
  tr: { pact: { 2: 'Arkadaşlar', 3: 'Sadece Müttefik', 4: 'Arkadaş!', 5: 'Arkadaş?', 6: 'Müttefikler', 7: 'Savaş İlan Et', 8: 'Müttefik!', 9: 'Müttefik?', 10: 'Düşman' }, sys: ['Nöbet Bölge', 'Verimsiz', 'Geri Kalmış', 'Normal', 'Gelişmiş', 'İlerleyen', 'Bol'] },
};
const PACTWORD = { 2: 'Buddies', 3: 'Only Ally', 4: 'Buddy!', 5: 'Buddy?', 6: 'Allies', 7: 'Declare War', 8: 'Ally!', 9: 'Ally?', 10: 'Enemy' };
const SYSWORD = ['Outpost', 'Barren', 'Backward', 'Normal', 'Advanced', 'Thriving', 'Abundant'];
const uiLang = () => (window.HOUI && window.HOUI.lang) || 'en';
// a label's words: the app's own French or Turkish (left as they are), else English for the page's translator (ui-text.js)
function appWord(kind, i) {
  const l = APPWORDS[uiLang()];
  if (l) return { text: kind === 'pact' ? l.pact[i] : l.sys[i], no: true };
  return { text: kind === 'pact' ? PACTWORD[i] : SYSWORD[i], no: false };
}
// the player's home system (player +0x2d, 1-7, the System Names index + 1): the start the player chose, a computer's the one its setup gave it
function homeLevel(G, p) {
  const o = G.opts || {}, rs = HO.rules(G), hum = G.players.filter(q => q.human).length;
  let st;
  if (p.human) st = o.start;
  else { const cs = rs.computerSetup ? rs.computerSetup(G, o, p.id - hum, G.players.length - hum) : null; st = cs ? cs.start : o.cstart; }
  const i = START_ORDER.indexOf(st);
  return i < 0 ? 0 : i + 1;
}
// the order (-[PlayerListLayer updateData]): the exchange sort, alive by income (player +0x40, the remake's lastGross: the figure the handover adds to savings), then those out by when they went out
function listOrder(G) {
  const ids = G.players.map(p => p.id), out = (p) => (p.alive ? 0 : (p.outYear505 || p.outYear || 1));
  for (let i = 0; i < ids.length - 1; i++) for (let j = i + 1; j < ids.length; j++) {
    const A = G.players[ids[i]], B = G.players[ids[j]], a = out(A), b = out(B);
    const swap = a === 0 ? (b === 0 && (A.lastGross || 0) < (B.lastGross || 0)) : (b === 0 || a < b);
    if (swap) { const t = ids[i]; ids[i] = ids[j]; ids[j] = t; }
  }
  return ids;
}
// the pacts as the game holds them (the masks at the last turn's start: G.pactPrev; a ruleset that keeps none has them as they stand)
function pactMasks(G) {
  const prev = G.pactPrev, has = (a, b, k) => prev ? !!(prev[a] && prev[a][k] && prev[a][k].includes(b)) : false;
  const allied = (a, b) => a === b || (prev ? has(a, b, 'allies') && has(b, a, 'allies') : HO.isAllied(G, a, b));
  const buddy = (a, b) => a === b || (allied(a, b) && (prev ? has(a, b, 'buddies') && has(b, a, 'buddies') : HO.isBuddy(G, a, b)));
  return { allied, buddy };
}
// the row's toggle: { items: [toggle numbers], cur }; (me, other) for the signed-in player and a row's player
function pactToggle(G, me, p, pm, buddies) {
  if (p.id === me.id || !p.alive) return { items: [p.id === me.id ? 1 : 11], cur: 0 };
  const has = (q, k, x) => (q[k] || []).includes(x);
  const myAlly = has(me, 'allies', p.id), myBud = has(me, 'buddies', p.id), hisAlly = has(p, 'allies', me.id), hisBud = has(p, 'buddies', me.id);
  if (pm.buddy(me.id, p.id)) return { items: [2, 3], cur: myBud ? 0 : 1 };
  if (pm.allied(me.id, p.id)) return buddies ? { items: [hisBud ? 4 : 5, 6, 7], cur: myBud ? 0 : myAlly ? 1 : 2 } : { items: [6, 7], cur: myAlly ? 0 : 1 };
  return { items: [hisAlly ? 8 : 9, 10], cur: myAlly ? 0 : 1 };
}
// -[PlayerMenuItemToggle toggle] 0x10009e34c: idx is the item the tap stepped to
function pactToggled(G, me, p, pm, buddies, idx) {
  const has = (q, k, x) => (q[k] || []).includes(x);
  const set = (k, on) => { const l = (me[k] || []).filter(x => x !== p.id); if (on) l.push(p.id); me[k] = l; };
  const myAlly = has(me, 'allies', p.id), myBud = has(me, 'buddies', p.id);
  if (p.id === me.id) return;
  if (pm.buddy(me.id, p.id)) { if (idx === 1) { if (myBud) set('buddies', false); } else if (idx === 0) { if (!myBud) set('buddies', true); } return; }
  if (pm.allied(me.id, p.id)) {
    if (!buddies) { if (idx === 1 && myAlly) set('allies', false); else if (idx === 0 && !myAlly) set('allies', true); return; }
    // (the app: Allies, a tap, Declare War, a tap, Buddy?: the first takes the alliance back and the second does not give it again, so asking to be best buddies ended it at End Turn. The patch, `buddyKeepsAlly`, gives it)
    if (idx === 0) { if (!myBud) set('buddies', true); if (!myAlly && lookFixed(G, 'buddyKeepsAlly')) set('allies', true); }
    else if (idx === 2) { if (myAlly) set('allies', false); }
    else if (idx === 1) { if (myBud) set('buddies', false); else if (!myAlly) set('allies', true); }
    return;
  }
  if (idx === 0) { if (!myAlly) set('allies', true); } else if (idx === 1 && myAlly) set('allies', false);
}
// labelFitToSize (+[CCLabelTTF labelFitToSizeWithString:dimensions:alignment:fontName:fontSize:] 0x100017864): the type a point smaller until the text is as narrow as the box, to 6
let fitCx = null;
function fitSize(text, size, w) {
  if (!fitCx) { try { fitCx = document.createElement('canvas').getContext('2d'); } catch (e) { return size; } }
  const fam = getComputedStyle(document.documentElement).getPropertyValue('--appfont') || 'Arial, Helvetica, sans-serif';
  for (;;) { fitCx.font = `${size}px ${fam}`; if (fitCx.measureText(text).width <= w || size <= 6) return size; size -= 1; }
}
// The totals box under another version's rules, whose words are longer than the app's ("Reserve Metal:" for "Metal:") and ran off the window's left edge (Jake, 1 Jan 2027): the names and the
// figures go right by what is missing, and only when a row has no room for that is the type smaller. The app's own rules in English keep its places.
function fitIncome(box) {
  const a = A(), G = a && a.G; if (!box || !box.isConnected || !G || (/^(ios|android)$/.test(G.rules || '') && (!G.opts.lang || G.opts.lang === 'en'))) return;
  const cs = getComputedStyle(document.documentElement), W = parseFloat(cs.getPropertyValue('--W')), pt = box.offsetWidth / W; if (!W || !pt) return;
  box.style.removeProperty('--insh'); box.style.removeProperty('--inf');
  const R = [...box.querySelectorAll('.ios-inrow')].map(r => [...r.children].map(c => c.offsetWidth / pt)); if (!R.length) return;
  const edge = 0.27 * W; let f = 1, sh = 0;
  for (; f > 0.5; f -= 0.04) { sh = Math.max(0, Math.max(...R.map(r => r[0])) * f + 7 - edge); if (R.every(r => edge + sh + 5 + r[1] * f + (r[2] ? 8 + r[2] * f : 0) <= W - 5)) break; }
  if (sh > 0) box.style.setProperty('--insh', String(Math.ceil(sh))); if (f < 1) box.style.setProperty('--inf', f.toFixed(2));
}
// End Turn in a language that needs three lines ("Fin du Tour", "Fin del turno"): smaller, so the button holds it (1 Jan 2027)
const endSeen = new ResizeObserver((L) => { for (const e of L) { const t = e.target, b = t.parentElement; if (!t.isConnected) { endSeen.unobserve(t); continue; } if (!b || !b.clientHeight) continue; t.style.fontSize = ''; const h = t.offsetHeight, w = t.scrollWidth; if (h > b.clientHeight || w > b.clientWidth) t.style.fontSize = Math.floor(100 * Math.min(1, b.clientHeight * 0.96 / h, b.clientWidth * 0.96 / w)) + '%'; } });
const endSeenOn = (b) => { const t = b && b.querySelector('.ios-endt'); if (t && !t._seen) { t._seen = true; endSeen.observe(t); } };
const incomeSeen = new ResizeObserver((L) => { for (const e of L) fitIncome(e.target); });
try { document.fonts.addEventListener('loadingdone', () => fitIncome(document.querySelector('#panel .ios-income'))); } catch (e) { /* (no font events: the next redraw) */ }
function textW(text, size) {
  if (!fitCx) { try { fitCx = document.createElement('canvas').getContext('2d'); } catch (e) { return text.length * size * 0.5; } }
  const fam = getComputedStyle(document.documentElement).getPropertyValue('--appfont') || 'Arial, Helvetica, sans-serif';
  fitCx.font = `${size}px ${fam}`; return fitCx.measureText(text).width;
}
// UIKit's word wrap (sizeWithFont:constrainedToSize: with the word-wrap line break mode): the words as far as they fit, a word wider than the box broken by letters
function wrapLines(text, size, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const t = line ? line + ' ' + word : word;
      if (textW(t, size) <= maxW) { line = t; continue; }
      if (line) { out.push(line); line = ''; }
      if (textW(word, size) <= maxW) { line = word; continue; }
      let c = '';
      for (const ch of word) { if (c && textW(c + ch, size) > maxW) { out.push(c); c = ''; } c += ch; }
      line = c;
    }
    out.push(line);
  }
  return out;
}
// The panel is drawn afresh by every order (a tap on a pact, a bar), but in the app only the lists' items change: each list stays where it was scrolled to
// (Jake, 30 Dec 2026: agreeing to an alliance threw the players list back to its top). Another game's lists start at the top.
const LISTS = { players: '.ios-pbox', budget: '.ios-bud' }, listAt = {}; let listGame = null;
function keepScroll(box, G) {
  const g = G ? [G.rules, G.seed, G.name].join() : null; if (g !== listGame) { listGame = g; for (const k in listAt) delete listAt[k]; }
  for (const k in LISTS) { const e = box.querySelector(LISTS[k]); if (!e) continue; if (listAt[k] && e.clientHeight) e.scrollTop = listAt[k]; e.addEventListener('scroll', () => { if (e.isConnected && e.clientHeight) listAt[k] = e.scrollTop; }, { passive: true }); }
}
// The app holds an iPad's players list to a quarter of the screen (playersList), with the room under the budget bars left empty. With modern conveniences on the list takes that room, as far as it has
// players to show; the bars come first, and the list is never shorter than the app's (Jake, 30 Dec 2026)
function listRoom(box, appRules) {
  const a = A(), G = a && a.G, pb = box.querySelector('.ios-pbox.scroll'), bud = box.querySelector('.ios-bud'); if (!SCREEN.pad || !pb || !bud || !(G.opts && G.opts.modern)) return;
  if (!appRules) { // (another version's rules: the panel is a plain column, so the room is what lies under its last box)
    const top = box.getBoundingClientRect().top, end = Math.max(...[...box.children].map(c => c.getBoundingClientRect()).filter(q => q.height).map(q => q.bottom)) + box.scrollTop, room = (box.clientHeight - (end - top)) / SCREEN.u; if (!(room > 0)) return;
    const H = SCREEN.row * 1.5, full = G.players.length * H + 8, h0 = parseFloat(getComputedStyle(pb).height) / SCREEN.u, h = h0 + room;
    if (h >= full) { pb.style.height = ''; pb.classList.remove('scroll'); } else { const n = Math.floor((h + H / 3) / H) * H - H / 3; if (n > h0) pb.style.height = `calc(${n} * var(--pt))`; }
    return;
  }
  const b0 = bud.getBoundingClientRect(); let end = b0.top; for (const r of bud.querySelectorAll('.barrow, .note, p')) { const q = r.getBoundingClientRect(); if (q.height && q.bottom > end) end = q.bottom; }
  const room = b0.bottom - end - SCREEN.row * SCREEN.u * 0.5; if (!(room > 0) || bud.scrollHeight > bud.clientHeight + 1) return;
  const H = SCREEN.row * 1.5, full = G.players.length * H + 8, h0 = parseFloat(getComputedStyle(pb).height) / SCREEN.u, h = Math.min(full, h0 + room / SCREEN.u);
  if (h >= full) { pb.style.height = ''; pb.classList.remove('scroll'); } else { const n = Math.floor((h + H / 3) / H) * H - H / 3; if (n > h0) pb.style.height = `calc(${n} * var(--pt))`; } // (whole rows less a third, as the app's)
}
function playersList() {
  const a = A(), G = a && a.G, list = UIEl('section', 'ios-plist', { 'aria-label': 'Players', 'data-c': 'players' });
  if (!G) return list;
  const me = G.players[a.ME], pacts = HO.feature(G, 'alliances'), buddies = pacts && HO.rules(G).bestBuddies !== false, pm = pactMasks(G);
  const Wd = SCREEN.W, H = SCREEN.row * 1.5, fs = SCREEN.font, iqSize = Math.ceil(Math.fround(fs * 0.8)), iq = G.opts && typeof G.opts.iqNum === 'number' ? G.opts.iqNum : null;
  const pt = (n) => `calc(${n} * var(--pt))`;
  const sys = SYSWORD.map((_, i) => appWord('sys', i)), box = UIEl('div', 'ios-pbox');
  list.append(box);
  // -[PlayerListLayer initWithWidth:anchorPoint:position:] 0x10009d410: the list is n rows + 8 high; an iPad's, when that is over a quarter of the screen's
  // height, is the whole rows that fit in that quarter less a third of a row, and scrolls
  { const full = G.players.length * H + 8, lim = SCREEN.winH * 0.25;
    if (SCREEN.pad && full > lim) { box.style.height = pt(Math.floor(Math.fround(lim / H)) * H - H / 3); box.classList.add('scroll'); } }
  const tidy = lookFixed(G, 'playerLines'), top0 = (H - (fs + iqSize) * 1.15) / 2; if (tidy) list.classList.add('tidy'); // (the patch: the second line under the name, not centred at W / 3 + 64)
  for (const id of listOrder(G)) {
    const p = G.players[id], out = !p.alive, tg = pacts ? pactToggle(G, me, p, pm, buddies) : { items: [p.id === me.id ? 1 : 11], cur: 0 };
    const row = UIEl('div', 'ios-prow', null);
    const hat = pic(hatName(p), 'ios-phat');
    row.append(hat);
    if (out) row.append(pic('player_list_eliminated', 'ios-phat ios-pelim'));
    // the name
    const nm = UIEl('span', 'ios-pl ios-pname', { translate: 'no' }, p.name);
    nm.style.fontSize = pt(fitSize(p.name, fs, Wd / 3)); nm.style.top = pt(tidy ? top0 : H / 2 - (fs + 4) / 2); row.append(nm);
    // the second line
    const lv = homeLevel(G, p), word = lv ? sys[lv - 1] : null;
    const hum = p.human;
    let line = null;
    if (!hum) line = iq != null ? [word, `${iq} IQ`] : [word];
    else if (pm.buddy(me.id, p.id) || G.year >= 2000) {
      const g = HO.gravText(G, p.homeG, me.homeG), t = a.degF ? a.degF(72 + (p.homeT - me.homeT)) : '';
      line = iq != null ? [word, `${iq} IQ`, `${g} ${t}`] : [word, `${g} ${t}`];
    } else line = [word];
    if (line && line.some(x => x != null && x !== '')) {
      const el = UIEl('span', 'ios-pl ios-piq', null);
      const parts = line.filter(x => x != null && x !== '');
      let size = iqSize;
      const flat = parts.map(x => (typeof x === 'string' ? x : x.text)).join(' ');
      size = fitSize(flat, iqSize, Wd * 0.6);
      parts.forEach((x, i) => { if (i) el.append(' '); if (typeof x === 'string') el.append(UIEl('span', null, { translate: 'no' }, x)); else el.append(UIEl('span', null, x.no ? { translate: 'no' } : null, x.text)); }); // ("%lu IQ" and the figures are the app's literals, not in its string lists)
      el.style.fontSize = pt(size); el.style.top = pt(tidy ? top0 + fs * 1.15 : H * 0.75 + 4 - (iqSize + 4) / 2); row.append(el);
    }
    else if (tidy) nm.style.top = pt(H / 2 - (fs + 4) / 2);
    // the faces
    if (pacts && !out && p.id !== me.id) {
      const has = (q, k, x) => (q[k] || []).includes(x);
      const hisB = has(p, 'buddies', me.id), hisA = has(p, 'allies', me.id), myB = has(me, 'buddies', p.id), myA = has(me, 'allies', p.id);
      const happy = (hisB && !myB) || (hisA && !myA), sad = (!hisB && myB) || (!hisA && myA);
      if (happy) row.append(pic('player_list_happy', 'ios-phat ios-pface'));
      if (sad) row.append(pic('player_list_sad', 'ios-phat ios-pface'));
    }
    // the pact word and the toggle
    const num = tg.items[tg.cur];
    if (num >= 2) {
      const w = appWord('pact', num), bt = UIEl('button', 'ios-pact', { type: 'button', title: p.name }, UIEl('span', null, w.no ? { translate: 'no' } : null, w.text));
      bt.style.fontSize = pt(fs * 0.9);
      if (tg.items.length > 1) bt.addEventListener('click', (e) => { e.stopPropagation(); const x = A(); if (!x || !x.G || document.getElementById('autostop')) return; /* MenuDisabledDuringAutoplay 0x1000aa33c: the list's menu refuses touches while auto play runs (Prefs +8); only PlayerListLayer 0x10009d410 makes one */ pactToggled(G, me, p, pm, buddies, (tg.cur + 1) % tg.items.length); x.save(); x.renderPanel(); });
      else bt.classList.add('lone');
      row.append(bt);
    }
    box.append(row);
  }
  // the remake's Players window (Players and history): the apps have none, so with their rulesets it is a modern convenience (Jake's rule: what the original
  // lacked goes under modern conveniences); other rulesets keep it (29 Nov 2026: it showed under the iPad list in every iOS game, not in Jake's shots)
  if (!/^(ios|android)$/.test(G.rules || '') || (G.opts && G.opts.modern)) {
    const more = UIEl('button', 'ios-pmore', { type: 'button' }, 'Players and history…');
    more.addEventListener('click', () => { const x = A(); if (x && x.G) x.openPlayers(); });
    list.append(more);
  }
  return list;
}
// The news screen (HistoryContainer / MessageHistoryNode: a CCInertialMenu of MessageNodes, one for each report the player has been sent, 80 at most): the
// navy bordered container's list, the newest first from the top (alignItemsVerticallyWithPadding: 0, bottom to top, the first report at the bottom, the list held
// to the top of its rectangle 2 points in), each item the width of the container and as tall as its report needs: a non end-turn MessageNode (update: 0x100013064) sizes
// itself to max(text + 2 a80, picture + 2 a80), the picture 30 from the left with its top a80 down, the text from x 60 (the width less 64 wide), no message_bar behind it;
// a year report is only its digits (29 x 1.5 high); a tap does the report's action (-[MessageNode doReportAction:game:]: select the star, review a battle...).
function historySection() {
  const a = A(), G = a && a.G, sec = UIEl('section', 'ios-hist', { 'data-c': 'history', 'aria-label': 'Reports' });
  if (!G || !(sideOpen() && cont === 'history')) return sec;
  const me = a.me(), ms = (HO.rules(G).reportHistory ? (me.reportLog || []) : []).concat(me.inbox || []);
  const H = SCREEN.row * 3, s0 = Math.floor(Math.fround(H / 6)), gap = SCREEN.gap;
  const pt = (n) => `calc(${n} * var(--pt))`;
  const list = UIEl('div', 'ios-hlist');
  // oldest at the top, the newest at the bottom: the items in the order the player's reports are kept (updateData 0x1000931fc, alignItemsVerticallyWithPadding:), and the list
  // opened at its end (setCont below); Jake's iOS shots 235 and 379: the years go up down the list (2620, then 2630) and its last report sits at the bottom, the first ones cut off
  for (let i = 0; i < ms.length; i++) {
    const m = ms[i], txt = a.degText(HO.say(G, m.text)), ym = /^Year (\d+):?$/.exec(String(m.text || '')), lv = /^Your (?:Range|Speed|Weapons|Shield|Miniaturization) Technology has reached level (\d+)\.$/.exec(String(m.text || ''));
    const it = UIEl('div', 'ios-hitem', { role: 'button', tabindex: '0' });
    if (ym) {
      it.style.height = pt(29 * 1.5);
      const dg = UIEl('span', 'ios-digits ios-hdigits', { 'aria-hidden': 'true' });
      for (const ch of ym[1]) dg.append(UIEl('i', null, { style: `--d:${ch}` }));
      it.append(dg);
    } else {
      const lines = wrapLines(txt, s0, SCREEN.W - 64), wid = Math.max(1, ...lines.map(l => textW(l, s0))), th = lines.length * s0 * ARIAL_LINE;
      const rp = reportPicture(m), ic = rp ? null : a.msgIconEl(m), hasIcon = !!(ic && ic.src);
      it.style.height = pt(Math.max(th + 2 * gap, (hasIcon ? 40 : 0) + 2 * gap)); // (a planet or a hat does not count in the height: only the report icon is the size the node takes)
      if (hasIcon) { ic.className = 'ricon'; it.append(ic); }
      if (rp) { rp.el.classList.add('ios-hrpic'); it.append(rp.el); }
      if (lv) it.append(UIEl('span', 'ios-lvl ios-hlvl', { 'aria-hidden': 'true' }, lv[1]));
      const p = UIEl('p', null, null, txt);
      p.style.width = pt(Math.ceil(wid) + 1); p.style.height = pt(th); p.style.fontSize = pt(s0 - 1); p.style.lineHeight = pt((s0 - 1) * ARIAL_LINE);
      it.append(p);
    }
    const act = () => { const x = A(); if (x && x.G) { x.reportAction(m); } };
    it.addEventListener('click', (e) => { e.stopPropagation(); act(); });
    it.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    list.append(it);
  }
  sec.append(list);
  if (!ms.length) list.append(UIEl('p', 'ios-hnone', null, 'No reports this turn.'));
  return sec;
}
// the sidebar (-[IncomeLayer init]: the totals box W x 2.5 rows, three labels a line apart, the figure beside the label, the change at the right)
function sidebar(box, parts) {
  const info = parts.info, rows = [];
  if (info) for (const kv of info.querySelectorAll('.kv')) {
    const lab = kv.firstChild && kv.firstChild.textContent, b = kv.lastChild, chg = b && b.querySelector('.chg');
    let val = '', change = chg ? chg.textContent : '';
    if (b) { const c = b.cloneNode(true); const cc = c.querySelector('.chg'); if (cc) cc.remove(); val = c.textContent.trim(); }
    const m = /^(.*?)\s*(\([^()]*:[^()]*\))$/.exec(val); if (m) { val = m[1]; change = m[2]; } // the savings line carries the interest ("(Int: $11K)")
    // (a ruleset that keeps the interest on a line of its own: the app's box has three lines, so it goes where the app has it, not over the metal)
    const sav = rows.find(r => r.getAttribute('data-help') === 'savings') || rows[0]; // (1.2 and 2.0 have the metal first)
    if (kv.getAttribute('data-help') === 'interest' && m) { if (sav) sav.lastChild.textContent = change; continue; } // (3.0.1's and Mac 4.0.5's line is the whole "(Int: $4K)")
    if (kv.getAttribute('data-help') === 'interest' && sav) { const sh = HO.RULESETS.ios.interestShort, n = parseInt(val.replace(/[^\d-]/g, ''), 10); sav.lastChild.textContent = /Int: /.test(val) ? val : `(Int: $${sh && !isNaN(n) ? sh(n) : val})`; continue; }
    rows.push(UIEl('div', 'ios-inrow' + (kv.classList.contains('neg') ? ' neg' : ''), { 'data-help': kv.getAttribute('data-help') }, UIEl('span', 'l', null, lab), UIEl('span', 'v', null, val), UIEl('span', 'c', null, change)));
  }
  const income = UIEl('section', 'ios-income', null, ...rows); incomeSeen.disconnect(); incomeSeen.observe(income); // (fitted once it is laid out, the page's translator done with it, and when the panel opens)
  // the app's sidebar has no star box (the star's figures are the HUD strip, its commands the round buttons): its fleets go in the dialog.
  // A ruleset that is not iOS's or Android's has features the app had no screen for (the build queue, merging, battle reviews): its box stays below the bars.
  const G = A() && A().G, appRules = !!G && /^(ios|android)$/.test(G.rules || '');
  // Another ruleset keeps its star box (with what it adds: inbound fleets, merging, plan route), and the app's fleet dialog is made as well from a copy of its list (the remake's own addition,
  // docs/remake-controls.md "Fleets dialog": the fleets are sent by dragging a row out of the dialog onto a star, which only the app's dialog does; the page's pointer handlers read the rows' data-fleet).
  const fl0 = parts.planet && parts.planet.querySelector('.fleets'), fl = appRules ? fl0 : fl0 && fl0.cloneNode(true);
  if (fdList) { fdList.replaceChildren(); if (fl) { const h = fl.querySelector('h4'); if (h) h.remove(); fleetItems(fl); if (!appRules) for (const r of fl.querySelectorAll('.frow')) { r.setAttribute('data-fleetrow', 'remake'); r.addEventListener('click', () => { const x = A(); if (x && x.UI) { x.UI.selFleet = +r.dataset.fleet; x.renderPanel(); x.draw(); } }); } if (!appRules) wireCopy(fl0, fl); fdList.append(fl); } }
  // CombinedInfoContainer 0x1000b0e44: the totals, the technology bars (TechLayer), the budget bars (PlayerPlanetsLayer), the players
  styleBars(parts.tech, 'tech', parts); styleBars(parts.budget, 'budget', parts);
  income.dataset.c = 'info'; parts.tech.dataset.c = 'info'; parts.budget.dataset.c = 'stars';
  parts.budget.classList.add('ios-bud'); // (the iPad's PlayerPlanetsLayer takes the height the others leave: style.css, 'the iPad's combined container')
  if (parts.planet && !appRules) parts.planet.dataset.c = 'stars';
  box.replaceChildren(income, parts.tech, parts.budget, ...(parts.planet && !appRules ? [parts.planet] : []));
  box.classList.toggle('ios-combined', !!appRules); // (the app's own layout of the container, style.css: only with what it held; another ruleset's star box follows the bars as before)
  for (const r of parts.budget.querySelectorAll('.blabel')) { const row = r.closest('.barrow'); if (row && row._k && row._k.star != null) { r.style.cursor = 'pointer'; r.onclick = () => { const a = A(); if (a && a.G) { a.UI.sel = row._k.star; a.centerOn(row._k.star); a.renderPanel(); a.draw(); } }; } } // PlayerPlanetsLayer pressed: selects the star and scrolls the map to it
  placeGrid(parts.tech); placeGrid(parts.budget);
  box.append(playersList(), historySection());
  listRoom(box, !!appRules); keepScroll(box, G);
  hud();
}
// -[TurnMessageLayer init] 0x10001c4e8: End Turn (button-empty, "End Turn" 18) and the gear are one menu at the bottom right and stay there while the
// report bar (MessageNode, the layer's messageMenuItem) shows at the bottom left; the remake's page draws a report OR the clock in #msg, so while a
// report shows the skin keeps an End Turn button of its own (it calls the same doEndTurn). -[MessageNode update:] 0x100013064: the bar is
// BarMenuItem width x 3 rows; the picture's middle is 30 across and its top at 0.75 x (height - a80); the text starts at 60, vertically centred, its
// type floor(height / 6) - 1; "more..." (Misc 30, 0.6 x 24) at the bottom right while more reports follow (-[TurnMessageLayer updateMessageState]
// 0x10001cde0: shown while the current one is not the last).
// The history graphs (HistoryGraphNode refreshData 0x1000ab658; the iPad's shade is a GraphNode 200 x 100, the iPhone's button-graph and a tap on the shade open a
// HistoryGraphDialogLayer): ten series from the player's history records (a record each turn: the year, then 0 income, 1 metal, 2 savings, 3 ships, 4 rank in 100, and
// 5-9 how far ahead of the others in each of the five technologies, in 100), each a line of its own colour; series 0-3 are scaled to a maximum that starts at 100,000, 100,000,
// 1,000,000 and 10,000 and grows by as much until the largest record fits, 4-9 to 100. Drawn in a rectangle inside margins (a small graph: left 0, right 0, bottom 20, top 2; a big
// one, over 200 wide: 70, 20, 75, 10); white axes along the bottom (and, big, the left), the ticks and the scale as the code draws them; the small graph's years run over 1,000
// from the first record (then the last 100 turns), the big one's over every record. The icons beneath are the series' pictures; a big one's are buttons that show and hide a series
// (kept in the preferences for both graphs; only the first series shows at first). A small graph is on a 0xe1cccccc fill (204, 204, 204 at 225) with no line; with fewer than two
// records "No Graph Information Available" (Misc Strings 47) is written in white in the middle.
const GCOL = [[0, 170, 40], [255, 255, 255], [105, 250, 105], [137, 22, 185], [212, 212, 87], [0, 0, 230], [250, 152, 0], [255, 0, 255], [0, 250, 250], [250, 0, 0]];
const GMAX0 = [100000, 100000, 1000000, 10000, 100], GSTEP = [100000, 100000, 1000000, 10000, 0];
function graphFlags() { try { const f = JSON.parse(localStorage.getItem('ho.ios.graphs')); if (Array.isArray(f) && f.length === 10) return f; } catch (e) {} return [true, false, true, false, false, false, false, true, true, false]; } // (CPrefs defaults 0x10003dbd8: bytes +0x1fc, +0x1fe, +0x203, +0x204 set; saved with the preferences by -[HistoryGraphNode toggleIcons:] through CPrefsPhone's save, 'ho.prefs')
function setGraphFlags(f) { try { localStorage.setItem('ho.ios.graphs', JSON.stringify(f)); } catch (e) {} }
// the hats of the players who are out, a big graph's (-[HistoryGraphNode initWithBackground:...] 0x1000aa444 makes one per player, GraphicsHoMap smallPlayerHat: with the eliminated sprite its child at (0, 0), tag 0x32 + the
// player, hidden; -[HistoryGraphNode refreshData] 0x1000ab658 shows those whose player went out (player +0x3c, the year), the earliest first, at x = the year's place on the years' axis, y = ten under the graph's top less
// k (graph height / (players - 1)) for the k-th, or half the height for a one-player game; a hat is 20 points (40 pixels at 2 x); it hangs under the lines and the axes (added first, same z))
const hatImgs = {};
function hatImg(name, redraw) { let im = hatImgs[name]; if (!im) { im = hatImgs[name] = new Image(); im.onload = () => { if (redraw) redraw(); }; im.src = HOTHEME.dir + 'sprites/' + name + '.png'; } return im.complete && im.naturalWidth ? im : null; }
function hatName(p) { const a = A(); return 'player_list_' + (a && p.id === a.ME ? 16 : p.face >= 16 ? p.face + 1 : p.face) + '_' + (p.female ? 'f' : 'm'); } // (+[GraphicsHoMap smallPlayerHat:] 0x100008734: the current player's is hat 16, another's his hat byte +0x95; "f" when his +0x2c is 0; the patch's 17th to 20th outfits, past 16 = yours, are player_list_17-20)
// the legend's tint: -[HistoryGraphNode updateMiniIcons] 0x1000ac788 / createMiniIcon: 0x1000ab1b4: a series that shows (selected index 1) has setColor (199, 199, 199) (bytes +0xf of the table at 0x1001495f8), one that does not (index 0) (255, 255, 255): both items are the same picture 0990N
function tinted(im, k) { const t = document.createElement('canvas'); t.width = im.width; t.height = im.height; const x = t.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${k},${k},${k})`; x.fillRect(0, 0, t.width, t.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); return t; }
function graphVals(h) { const x = h.hx || {}; return [h.inc, x.met, x.sav, x.pw != null ? x.pw : h.ships, x.rk].concat(x.tr || [null, null, null, null, null]); }
function paintGraph(cv, w, h, big, redraw, linesOnly) { // (linesOnly: the lines alone, for the android skin's lines over windows, A1)
  const a = A(); if (!cv || !a || !a.G) return;
  const dpr = Math.max(1, Math.min(3, (window.devicePixelRatio || 1) * SCREEN.u)), c = cv.getContext('2d');
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  c.setTransform(dpr, 0, 0, -dpr, 0, h * dpr); // y runs up, as cocos2d's
  const rec = (a.me().hist || []).filter(r => r), flags = graphFlags();
  const L = big ? 70 : 0, R = big ? 20 : 0, B = big ? 75 : 20, T = big ? 10 : 2, gW = w - R - L, gH = h - B - T, x0 = L, y0 = B;
  const fam = getComputedStyle(document.documentElement).getPropertyValue('--appfont') || 'Arial, Helvetica, sans-serif';
  const text = (t, x, y, size, col, ax, ay) => { if (linesOnly) return; // (x, y in the node's y-up points; ax, ay the anchor)
    c.save(); c.translate(x, y); c.scale(1, -1); c.font = `${size}px ${fam}`; c.fillStyle = col; c.textAlign = ax === 1 ? 'right' : ax === 0.5 ? 'center' : 'left'; c.textBaseline = ay === 0.5 ? 'middle' : 'alphabetic'; c.fillText(t, 0, ay === 0.5 ? 0 : 0); c.restore();
  };
  const line = (x1, y1, x2, y2) => { c.moveTo(x1, y1); c.lineTo(x2, y2); };
  c.clearRect(0, 0, w, h);
  if (!big && !linesOnly) { c.fillStyle = 'rgba(204,204,204,0.882)'; c.fillRect(0, 0, w, h); }
  if (big && !linesOnly && rec.length >= 2) { // the hats (under the axes and the lines)
    const xMin = rec[0].y, xMax = rec[rec.length - 1].y + 10, sc = Math.trunc(gW * 100 / (xMax - xMin)), G = a.G, n = G.players.length;
    const out = []; // (player, year), the earliest first; a later one with the same year after
    for (const p of G.players) { if (p.alive) continue; const yr = p.outYear505 || p.outYear || 1; let i = 0; while (i < out.length && !(yr < out[i][1])) i++; out.splice(i, 0, [p, yr]); }
    out.forEach(([p, yr], k) => {
      const hx = Math.trunc(x0 + Math.trunc((yr - xMin) * sc / 100)), hy = Math.trunc(y0 + gH - 10 - (n === 1 ? gH * 0.5 : k * (gH / (n - 1)))), im = hatImg(hatName(p), redraw), el = hatImg('player_list_eliminated', redraw);
      if (!im) return;
      c.save(); c.translate(hx, hy); c.scale(1, -1); c.drawImage(im, -10, -10, 20, 20); c.restore();
      if (el) { c.save(); c.translate(hx - 10, hy - 10); c.scale(1, -1); c.drawImage(el, -10, -10, 20, 20); c.restore(); }
    });
  }
  c.lineWidth = 1; c.strokeStyle = '#fff';
  c.beginPath();
  for (let k = 1; k <= 10; k++) { const y = gH / 10 * k, len = (k % 2 ? 1 : 3) + (big ? 2 : 0); line(0, y, len, y); }
  for (let k = 1; k <= 10; k++) { const x = gW / 10 * k; line(x, 0, x, big ? 3 : 1); }
  c.stroke();
  c.beginPath(); if (big) line(x0, y0, x0, y0 + gH); line(x0, y0, x0 + gW, y0); c.stroke();
  if (rec.length < 2) { text('No Graph Information Available', w / 2, h / 2, SCREEN.pad ? 12 : 10, '#fff', 0.5, 0.5); return; }
  const first = rec[0].y, last = rec[rec.length - 1].y;
  let xMin = first, xMax = last + 10;
  if (!big) { if (xMax - xMin > 1000) xMin = last - 990; else xMax = xMin + 1000; }
  const sc = Math.trunc(gW * 100 / (big ? xMax - xMin : 1000)), px = (yr) => Math.trunc(x0 + Math.trunc((yr - xMin) * sc / 100));
  const max = GMAX0.slice();
  for (const r of rec) { const v = graphVals(r); for (let s = 0; s < 4; s++) while (v[s] != null && max[s] < v[s]) max[s] += GSTEP[s]; }
  const money = (n, d) => (d ? '$' : '') + (HO.rules(A().G).interestShort ? HO.rules(A().G).interestShort(n) : A().fmt(n));
  if (big) {
    text(String(xMin), px(xMin), y0 - 12, 16, '#fff', 0.5, 0.5); text(String(xMax), x0 + gW, y0 - 12, 16, '#fff', 0.5, 0.5);
    for (let s = 0; s < 4; s++) if (flags[s]) text(money(max[s], s === 0 || s === 2), x0 - 5, y0 + gH - 50 - s * 22, 12, rgb(GCOL[s]), 1, 0.5);
  }
  for (let s = 0; s < 10; s++) {
    if (!flags[s]) continue;
    c.strokeStyle = rgb(GCOL[s]); c.beginPath();
    let prev = null;
    for (const r of rec) {
      if (r.y < xMin || r.y > xMax) continue;
      const v = graphVals(r)[s]; if (v == null) { prev = null; continue; }
      const x = px(r.y), y = Math.trunc(y0 + Math.trunc((s < 5 ? gH / max[s] * v : v * gH / 100)));
      if (prev) line(prev[0], prev[1], x, y); prev = [x, y];
    }
    c.stroke();
  }
  if (!big && !linesOnly) { // the legend: the series' pictures (0990N, 32 x 14) scaled to (20 - 0.4) / 32, from (2, 2) edge to edge; the ones that show are tinted (199, 199, 199), the others are as drawn
    const k = (20 - 0.4) / 32;
    for (let s = 0; s < 10; s++) {
      const im = A().IMG && A().IMG[P + '0990' + s]; if (!im || !im.width) { if (redraw) setTimeout(redraw, 300); continue; }
      c.save(); c.translate(2 + s * 32 * k, 2); c.scale(1, -1); c.drawImage(flags[s] ? tinted(im, 199) : im, 0, -14 * k, 32 * k, 14 * k); c.restore();
    }
  }
}
function drawGraph() { if (gnCv && !gnEl.classList.contains('shut')) paintGraph(gnCv, 200, 100, false, drawGraph); }
// -[HistoryGraphDialogLayer initDialog] 0x1000b89a0 on -[DialogLayerSprite init] 0x1000bc294 (read in the disassembly): the dialog is a layer anchored at the middle of the screen, 480 x 320 on an iPhone, min(winW, 620) x min(winH, 400) on an iPad, scaled by
// min(winW / its width, winH / its height) (an iPad's: 0.8 of each); its background is dialog-background.png as a nine-patch (capInsets 40, 40, 325, 239: 40 points all round of a 405 x 319 picture); the graph is a big HistoryGraphNode
// (width - 2 a88) x (height - a88) (a88 6 on an iPhone, 8 on an iPad) at (a88, 0), the ten series' buttons in it (anchor (0.5, 0), at (width / 2, 4), scale 0.9, 5 apart on an iPad, 1 on an iPhone); the mini close button (button-x, scale 0.5,
// 44 points) has its top left at (12, height - 14); a touch that begins and ends outside the dialog closes it (-[DialogLayerSprite ccTouchBegan:withEvent:] 0x1000bce5c, ccTouchEnded: 0x1000bcf0c), one that begins inside does not
let gdEl = null;
function closeGraphs() { if (gdEl) { gdEl.remove(); gdEl = null; } }
function openGraphs() {
  const a = A(); if (!a || !a.G) return;
  if (gdEl) { closeGraphs(); return; }
  const pad = SCREEN.pad, a88 = pad ? 8 : 6, cw = pad ? Math.min(dlgW(), 620) : 480, ch = pad ? Math.min(dlgH(), 400) : 320;
  const k = pad ? Math.min(dlgW() * 0.8 / cw, dlgH() * 0.8 / ch) : Math.min(dlgW() / cw, dlgH() / ch);
  const gw = cw - 2 * a88, gh = ch - a88;
  const cv = UIEl('canvas', 'ios-gcv'), bar = UIEl('div', 'ios-gbar');
  const flags = graphFlags();
  const paint = () => paintGraph(cv, gw, gh, true, paint);
  for (let s = 0; s < 10; s++) {
    const b = UIEl('button', 'ios-gic', { type: 'button', 'aria-pressed': flags[s] ? 'true' : 'false', 'aria-label': 'Series ' + (s + 1) }, pic('icon' + s + (flags[s] ? '-selected' : '-not-selected')));
    b.addEventListener('click', () => { const f = graphFlags(); f[s] = !f[s]; setGraphFlags(f); b.setAttribute('aria-pressed', f[s] ? 'true' : 'false'); b.firstChild.src = HOTHEME.dir + 'sprites/icon' + s + (f[s] ? '-selected' : '-not-selected') + '.png'; paint(); drawGraph(); });
    bar.append(b);
  }
  const x = UIEl('button', 'ios-gx', { type: 'button', 'aria-label': 'Close' }, pic('button-x'));
  x.addEventListener('click', closeGraphs);
  const graph = UIEl('div', 'ios-ggraph', { style: `left:calc(${a88} * var(--pt));bottom:0;width:calc(${gw} * var(--pt));height:calc(${gh} * var(--pt))` }, cv, bar);
  const dlg = UIEl('div', 'ios-gdlg', { role: 'dialog', 'aria-label': 'Graphs', style: `width:calc(${cw} * var(--pt));height:calc(${ch} * var(--pt));transform:translate(-50%,-50%) scale(${k})` }, dialogBg(), graph, x);
  let began = false; // (the layer swallows every touch: this is it)
  gdEl = UIEl('div', 'ios-gscrim', null, dlg);
  gdEl.addEventListener('pointerdown', (e) => { began = e.target === gdEl; e.stopPropagation(); });
  gdEl.addEventListener('pointerup', (e) => { if (began && e.target === gdEl) closeGraphs(); began = false; e.stopPropagation(); });
  gdEl.addEventListener('click', (e) => e.stopPropagation());
  document.getElementById('app').append(gdEl);
  paint(); setTimeout(paint, 300);
  document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape' && gdEl) { closeGraphs(); e.preventDefault(); } if (!gdEl) document.removeEventListener('keydown', esc); });
}
// The report's picture by its number (-[MessageNode update:] 0x100013064, FUN_100038788: the table from report number to picture is the page's own 5.0.5 table but for two: 1033 and 1034 ("You have explored ..." and
// "... has explored ...") are drawn as a PlanetNode, a 40 x 40 box with the planet (planet_N scaled 1/3 over its temperature and metal: -[PlanetNode update:temp:metal:] 0x100090e58, the page's planetPic) from the star's figures
// ((msg + 8) the gravity kind, its temperature less your home's + 720, its metal); and 1037 (a battle lost) is the HatNode of the player the report names (guy:game: 0x100091928: the enemy hat frame of his hat and sex, 50 points wide, and
// halo1 (allied) or halo2 (best buddy) at (0, 17) over it when he is allied with the player), or report_icon-25 when it names no one. The planet's top and the picture's top are at the same place (30, 0.75 x (height - a80) up),
// the hat's middle is there.
function reportPicture(m) {
  const a = A(); if (!a || !a.G || !m || !a.msgReportNo) return null;
  const G = a.G, no = a.msgReportNo(m), me = a.me();
  if ((no === 1033 || no === 1034) && m.star != null) {
    const k = HO.know(G, me, m.star), src = k && k.g != null ? k : null; if (!src) return null;
    const c = planetPic(a.IMG, me, src); if (!c) return null;
    const el = document.createElement('canvas'); el.width = c.width; el.height = c.height; el.getContext('2d').drawImage(c, 0, 0);
    el.className = 'ios-rpic ios-rplanet'; return { el, kind: 'planet' };
  }
  if (no === 1037 && m.who != null && G.players[m.who]) {
    const q = G.players[m.who], box = UIEl('span', 'ios-rpic ios-rhat');
    box.append(pic(`enemy_${q.face || 0}_${q.female ? 'f' : 'm'}`, 'h'));
    if (HO.isAllied(G, a.ME, q.id)) { const bud = HO.isBuddy(G, a.ME, q.id), sm = haloPic(bud), im = pic(bud ? 'halo2' : 'halo1', 'o'); if (sm) im.src = sm.src; box.append(im); } // (FUN_10003a0ec: allied, FUN_10003a148: best buddies)
    return { el: box, kind: 'hat' };
  }
  return null;
}

// -[FleetMenuItem initWithTarget:selector:] 0x1000c3f70 and updateData:player:isMe:star:fleetNumber: 0x1000c40e0 (the arguments of its formats read in the disassembly), listed by
// -[FleetMovementMenu updateSelected] 0x1000c8ed0: a row is the fleet's strongest pile as a ShipNode scaled to the row's width / 210 (the Fleets dialog's menu is 100 wide), the
// name (Arial 32 at the scale that fits the row: matchParentWidth: 0x100016e28, at most 1) and "Fuel: %d" (Arial 18 at 0.5), centred, nothing between them, the rows 8 (2 a80) apart.
// The name is the fleet's strongest pile (the record's power x its count; the first on a tie) as FUN_100035be4 words it: "1 Sco (4/2)" for one ship, "5 Fig (3/3)s" for more
// (the class's name cut to three letters, the weapons and the shields), a "+" after it when the fleet has more than one pile; the colour is red when the fleet is marked to be
// scrapped, else with no orders white (yellow when it was bought this turn), with orders (31, 183, 20) when it holds a Colony Ship and (187, 255, 255) when not (the bytes at
// 0x100149601 and 0x100149637). "Fuel" is the least range of its piles less the fuel used (FUN_100035580 less FUN_100035634: +0x7a).
const FLEET_CLASS = ['Scout', 'Dreadnought', 'Fighter', 'Tanker', 'Colony Ship', 'Satellite', 'Biological', 'Decoy'];
function fleetPiles(G, f) {
  const piles = Object.keys(f.ships).map(k => ({ d: HO.getDesign(G, f.owner, +k), n: f.ships[k] })).filter(x => x.d && x.n > 0);
  if (!piles.length) return null;
  const pw = (x) => HO.designCost(G, x.d).att * x.n;
  let best = piles[0]; for (const x of piles) if (pw(x) > pw(best)) best = x;
  return { piles, best };
}
// the ship dragged out of the fleets list (-[FleetMovementMenu initWithItems:vaList:] 0x1000c8e28: a ShipNode at scale 0.4, updated with the pressed row's strongest pile at ccTouchBegan 0x1000c9808;
// updateFleetPath: 0x1000c90d0 puts its middle at the finger's x and its height x 0.4 above the finger)
function dragShip(f) {
  const a = A(), G = a && a.G, P = G && fleetPiles(G, f), cv = P && a.IMG && HOTHEME.shipPic(P.best.d, a.IMG);
  if (!cv) return null;
  cv.className = 'touchdrag'; cv.style.width = (cv.width * 0.4 * SCREEN.u) + 'px'; cv.style.height = (cv.height * 0.4 * SCREEN.u) + 'px'; cv.style.filter = 'none';
  return cv;
}
function fleetItem(G, f, a) {
  const P = fleetPiles(G, f); if (!P) return null;
  const { piles, best } = P;
  const cls = rtr(FLEET_CLASS[Math.max(0, ['scout', 'dread', 'fighter', 'tanker', 'colony', 'satellite', 'bio', 'decoy'].indexOf(best.d.type))]).slice(0, 3);
  let name = best.n === 1 ? `1 ${cls} (${best.d.W}/${best.d.S})` : `${best.n} ${cls} (${best.d.W}/${best.d.S})s`;
  if (piles.length > 1) name += '+';
  const mine = f.owner === a.ME;
  let color = '#fff';
  if (mine && f.scrap301) color = 'rgb(255,0,0)';
  else if (mine && f.dest != null) color = piles.some(x => x.d.type === 'colony') ? 'rgb(31,183,20)' : 'rgb(187,255,255)';
  else if (mine && f.newThisTurn) color = 'rgb(255,255,0)';
  const W = 100, cv = a.IMG && HOTHEME.shipPic(best.d, a.IMG), ks = W / 210;
  const box = UIEl('div', 'ios-fi');
  if (cv) { cv.className = 'ios-fis'; cv.style.width = `calc(${cv.width * ks} * var(--pt))`; cv.style.height = `calc(${cv.height * ks} * var(--pt))`; box.append(cv); }
  const sc = Math.min(1, W / Math.max(1, textW(name, 32)));
  const nl = UIEl('span', 'ios-fin', { style: `font-size:calc(${32 * sc} * var(--pt));color:${color}` }); nl.textContent = name; nl.setAttribute('translate', 'no');
  const fl = UIEl('span', 'ios-fif', { style: 'font-size:calc(9 * var(--pt))' }); fl.textContent = `Fuel: ${HO.plainNum(f.fuel)}`; fl.setAttribute('translate', 'yes');
  box.append(nl, fl);
  return box;
}
function fleetItems(box) {
  const a = A(), G = a && a.G; if (!G || !box) return;
  for (const r of [...box.querySelectorAll('.frow')]) {
    const f = G.fleets.find(x => String(x.id) === r.getAttribute('data-fleet'));
    if (!f || f.sat || r.getAttribute('data-inbound')) { r.remove(); continue; } // (the app's list is the fleets at the star; satellites have their own menu)
    // FUN_100035dd4 / FUN_100035fa8: your own fleets, then those of a player who is allied with you both ways (FUN_10003a0ec) and is also your best buddy both ways (FUN_10003a148) or whose fleet is at a star you saw this year (the record's year, +0, against CGame +0x28): rs.seesFleet
    if (!a.seesFleet(f)) { r.remove(); continue; }
    const it = fleetItem(G, f, a); if (!it) continue;
    for (const c of [...r.children]) if (!c.classList.contains('facts')) c.remove();
    r.prepend(it); r.classList.add('ios-frow');
  }
}
// the report bar's text (update: 0x100013064 at 0x10001345c): a label from x 60, its box the size the text takes constrained to the bar's width less 64 (60 and 4)
// and its height, measured at type floor(height / 6) and drawn a point smaller, left aligned, wrapped by words, its middle on the bar's. Refitted whenever
// the screen's size in points changes (a resize, or the interface size of modern conveniences), so the text keeps the bar's scale.
function fitMsgText(p) {
  if (!p) return;
  const H = SCREEN.row * 3, s0 = Math.floor(Math.fround(H / 6)), lines = wrapLines(p.textContent, s0, SCREEN.W - 64);
  const wid = Math.max(1, ...lines.map(l => textW(l, s0)));
  p.style.width = `calc(${Math.ceil(wid) + 1} * var(--pt))`; p.style.height = `calc(${lines.length * s0 * ARIAL_LINE} * var(--pt))`;
  p.style.fontSize = `calc(${s0 - 1} * var(--pt))`; p.style.lineHeight = `calc(${(s0 - 1) * ARIAL_LINE} * var(--pt))`;
}
// -[MessageNode doReportAction:game:] 0x1000137cc, report 0x466 ("Your Radical researchers are hard at work on another discovery!"): as the report comes up
// (-[TurnMessageLayer updateMessageState]) and when it is picked in the reports list, it opens Radical Research (+[RadicalResearchLayer radicalResearch]) when
// the hand holds four programs (isResearchAvailable 0x1000a337c), auto play is off (app state +8) and the player's turn is not ended (player +8: FUN_100039cc4
// answers a second end of turn with 0x1394). The remake had no such opening, only its own "Radical projects…" button on the report (9 Dec 2026).
function radicalAction(a, m, id, once) {
  const G = a && a.G; if (!G || G.over || id !== 0x466 || !/^(ios|android)$/.test(G.rules || '')) return;
  if (once) { if (m._radical) return; m._radical = true; }
  const RH = HO.rules(G).radicalHand; if (!RH || RH.cards(G, a.me()).length < 4) return;
  if (document.getElementById('autostop')) return; // (auto play running: the STOP button shows)
  setTimeout(() => { if (!document.querySelector('.ios-gscrim')) openRadicalIOS(); }, 50);
}
// Android 1.2.8's lines over windows (Jake's A1; docs/issues-505-android.md): on the Fire every window is opaque, but the lines the program
// draws as lines (not its pictures or words) come out on top of it: the sidebar's frames (BackgroundBorderNode), the bars' grid lines
// (HoBarLayer draw, (0, 0, 170)), the graph's lines (GraphNode draw: its fill and legend stay under) and the fleets' paths on the map
// (shots 181405, 181415, 181425, 182211 and every battle window). iOS 1.2.9 draws its windows cleanly above them (Jake's iOS shots), so this is the
// port's, kept as released; the patch (windowsOnTop, js/rules-android.js) draws the windows cleanly. The remake draws those lines again on a
// layer above the windows while one is open, with the android rules and skin.
let a1Cv = null, a1Timer = 0;
function a1Wanted() {
  const a = A(), G = a && a.G;
  return !!G && document.documentElement.classList.contains('skin-android') && G.rules === 'android' && !HO.fixed(G, 'windowsOnTop')
    && !!document.querySelector('.ios-gscrim, #app .scrim, body > .scrim');
}
function a1Paint() {
  const want = a1Wanted();
  if (!want) { if (a1Cv) { a1Cv.remove(); a1Cv = null; } return; }
  const dpr = window.devicePixelRatio || 1, W = window.innerWidth, H = window.innerHeight;
  if (!a1Cv) { a1Cv = document.createElement('canvas'); a1Cv.className = 'and-a1'; a1Cv.setAttribute('aria-hidden', 'true'); a1Cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:95;pointer-events:none'; document.body.append(a1Cv); }
  if (a1Cv.width !== Math.round(W * dpr) || a1Cv.height !== Math.round(H * dpr)) { a1Cv.width = Math.round(W * dpr); a1Cv.height = Math.round(H * dpr); }
  const c = a1Cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  const pn = document.getElementById('panel');
  if (pn && getComputedStyle(pn).visibility !== 'hidden') {
    const pr = pn.getBoundingClientRect();
    c.save(); c.beginPath(); c.rect(pr.left, pr.top, pr.width, pr.height); c.clip();
    for (const b of pn.querySelectorAll('.box, .ios-income, .ios-pbox, .ios-hist')) { // the frames: the containers' rims (their first inset box-shadow, its colour and width)
      const r = b.getBoundingClientRect(), m = /^(rgba?\([^)]*\)) 0px 0px 0px ([\d.]+)px inset/.exec(getComputedStyle(b).boxShadow || '');
      if (!m || r.width < 2 || r.height < 2) continue;
      const w = +m[2]; c.strokeStyle = m[1]; c.lineWidth = w; c.strokeRect(r.left + w / 2, r.top + w / 2, r.width - w, r.height - w);
    }
    c.fillStyle = '#0000aa';
    for (const g of pn.querySelectorAll('.ios-gl')) { const r = g.getBoundingClientRect(); if (r.width > 0 && r.height > 0) c.fillRect(r.left, r.top, r.width, r.height); }
    c.restore();
  }
  if (gnCv && gnEl && !gnEl.classList.contains('shut')) { // the graph's lines
    const r = gnCv.getBoundingClientRect();
    if (r.width > 1) { const t = document.createElement('canvas'); paintGraph(t, 200, 100, false, null, true); c.drawImage(t, r.left, r.top, r.width, r.height); }
  }
  const mp = document.getElementById('map'), a = A();
  if (mp && a && a.appFleetPaths && mp.width) { // the paths, drawn as the map draws them
    const t = document.createElement('canvas'); t.width = mp.width; t.height = mp.height;
    const tc = t.getContext('2d'), mc = mp.getContext('2d'); tc.setTransform(mc.getTransform());
    a.appFleetPaths(tc);
    const r = mp.getBoundingClientRect(); c.drawImage(t, r.left, r.top, r.width, r.height);
  }
}
function a1Watch() { if (!a1Timer) a1Timer = setInterval(() => { try { a1Paint(); } catch (e) { console.error(e); } }, 150); }
function afterMsg(box, ctx) {
  { const a = A(), m = ctx && ctx.inbox && ctx.inbox[ctx.idx]; if (m) { novaRelease(a, m); radicalAction(a, m, a && a.msgReportNo ? a.msgReportNo(m) : null, true); } } // (a report coming up: its action, as updateMessageState runs it)
  sizeApply(); // (a game just started or loaded: its modern conveniences decide the interface size before anything is measured)
  const clock = box.querySelector('.clock'), card = box.querySelector('.card');
  box.classList.toggle('ios-clockbox', !!clock && !card);
  if (clock) { const f = clock.querySelector('.face'); if (f) f.remove(); }
  const lbl = clock && !clock.querySelector('.ios-endt') ? (clock.textContent || '').trim() : null;
  if (clock && !clock.classList.contains('pic')) { clock.textContent = ''; clock.append(UIEl('span', 'ios-endt', null, clock.id === 'autostop' ? 'STOP' : 'End Turn')); clock.setAttribute('translate', 'yes'); }
  endSeenOn(clock);
  if (turnEl) {
    const old = turnEl.querySelector('.ios-end'); if (old) old.remove();
    const a = A();
    if (card && !card.classList.contains('end') && !card.classList.contains('waiting') && !card.classList.contains('hand') && a && a.G && !a.G.over) {
      const b = UIEl('button', 'ios-end', { type: 'button', 'aria-label': 'End turn' }, UIEl('span', 'ios-endt', null, 'End Turn'));
      b.addEventListener('click', (e) => { e.stopPropagation(); const x = A(); if (x && x.G) x.doEndTurn(); });
      turnEl.insertBefore(b, gearBtn); endSeenOn(b);
    }
    if (box.parentNode !== turnEl) turnEl.prepend(box); // the message bar is the first item of the bottom right menu: [bar] [End Turn] [gear] (-[TurnMessageLayer init])
  }
  if (card) {
    const m = ctx && ctx.inbox && ctx.inbox[ctx.idx], ym = m && /^Year (\d+):?$/.exec(String(m.text || ''));
    card.classList.remove('year');
    if (ym) {
      // report 1012 "Year %d:" has no picture (FUN_100038788) and no text: -[MessageNode addDigits:] 0x100012f44 puts the year in a CCLabelAtlas of digits_atlas.png
      // (26 x 29 points a digit, from '0'), centred on the bar (-[MessageNode update:] 0x100013064 at 0x100013418)
      card.classList.add('year');
      const dg = UIEl('span', 'ios-digits', { 'aria-hidden': 'true' });
      for (const ch of ym[1]) dg.append(UIEl('i', null, { style: `--d:${ch}` }));
      card.append(dg);
    } else {
      // the five technology reports (1003-1007, "Your Range Technology has reached level %d." ...): the level in red Arial 30, centred at x 30, its top at the
      // picture's middle (update: 0x100013064 at 0x100013318: setColor 0xff, anchor (0.5, 1), the picture's top less half its height)
      const lv = m && /^Your (?:Range|Speed|Weapons|Shield|Miniaturization) Technology has reached level (\d+)\.$/.exec(String(m.text || ''));
      if (lv) card.append(UIEl('span', 'ios-lvl', { 'aria-hidden': 'true' }, lv[1]));
      // the text (update: 0x100013064 at 0x10001345c): a label from x 60, its box the size the text takes constrained to the bar's width less 64 (60 and 4)
      // and its height, measured at type floor(height / 6) and drawn a point smaller, left aligned, wrapped by words, its middle on the bar's
      fitMsgText(card.querySelector('.mtext p'));
    }
    { const old = card.querySelector('.icon, .bigicon, .jpg'), rp = m && reportPicture(m); if (rp) { if (old) old.remove(); card.append(rp.el); } }
    const cnt = card.querySelector('.count');
    if (cnt) { cnt.textContent = ctx && ctx.inbox && ctx.idx + 1 < ctx.inbox.length ? 'more...' : ''; cnt.setAttribute('translate', 'yes'); }
  }
  hud(); drawGraph();
}

// A colony's hat (-[HatNode updateMyPlayer:star:] 0x100091bc8, read in the disassembly; the page's own hat by pay and planet class is not the app's):
// q is the star's quality for the player (FUN_10003bf18, 0 to 20, -1 for one not explored): its gravity's ratio to his home's (the larger over the smaller, in per cent, over 256 is 0) and
// its temperature's distance from his home's (tenths of a degree; over 200 per cent with 500 or more is 0) give a x b / 527 + 2 where a = 100 - (ratio / 10 - 10) x (ratio / 10 - 9) (at least 23)
// and b = 100 - (distance / 330 + 1) x (distance / 330) (at least 40), one more (to 20) when the star holds over 10,000 metal. The hat is player_<row>_<m|f>: row 0 for a star not explored
// or q 16 and over, 1 for q 6 to 15, 2 for q 2 to 5, and for q 0 and 1 row 3 unless the colony pays (its income over 0) and then 2. A colony marked for evacuation has its hat tinted
// (125, 125, 125). On a good star (q 16 or more) the hat is special_good_<n> on certain days (specialGoodStar 0x100091db0: the device's date)
function starQuality(p, k) {
  if (!k || !k.explored || k.g == null) return -1;
  const g = Math.round(k.g * 100), hg = Math.round(p.homeG * 100), t = Math.round(k.t * 10), ht = Math.round(p.homeT * 10);
  const hi = Math.max(g, hg), lo = Math.min(g, hg), ratio = lo !== 0 ? trunc(hi * 100 / lo) : 0, dT = Math.abs(ht - t);
  let q = 0;
  if (ratio <= 256 && (ratio < 201 || dT < 501)) {
    let a = 100 - (trunc(ratio / 10) - 10) * (trunc(ratio / 10) - 9); if (!(a > 22)) a = 23;
    let b = 100 - (trunc(dT / 330) + 1) * (trunc(dT / 330)); if (!(b > 39)) b = 40;
    q = trunc(b * a / 527) + 2;
  }
  return (k.metal || 0) < 10001 ? q : Math.min(q + 1, 20);
}
function specialDay(d) {
  const wd = d.getDay() + 1, m = d.getMonth() + 1, day = d.getDate(), y = d.getFullYear();
  if (wd === 5 && m === 11 && day >= 22 && day <= 28) return -1; // Thanksgiving
  if (m === 9 && day === 22) return 6;
  if (m === 7 && day === 9) return 7;
  if (m === 11 && day === 15) return 5;
  if (m === 12 && day === 25) return 1;
  if (m === 10 && day === 31) return 0;
  if (m === 3 && day === 17) return 3;
  if (m === 7 && day === 29) return 8;
  const on = (list) => list.some(([mm, dd, yy]) => m === mm && day === dd && y === yy);
  if (on([[4, 8, 2012], [3, 31, 2013], [4, 20, 2014], [4, 5, 2015], [3, 27, 2016], [4, 16, 2017], [4, 1, 2018], [4, 21, 2019], [4, 12, 2020], [4, 4, 2021], [4, 17, 2022]])) return 2; // Easter
  if (on([[12, 16, 2014], [12, 8, 2012], [11, 27, 2013], [12, 6, 2015], [12, 24, 2016], [12, 12, 2017], [12, 2, 2018], [12, 22, 2019], [12, 10, 2020]])) return 4; // Hanukkah
  return null;
}
function colonyHat(look, c) {
  const { G, p, s } = c;
  if (!look.hat || s.owner !== p.id || !/^white\d_\d$/.test(look.hat)) return look;
  const q = starQuality(p, c.k || HO.know(G, p, s.id)), f = p.female ? 1 : 0;
  let row = 0, sp = null;
  if (q === -1) row = 0;
  else if (q >= 16) { row = 0; sp = specialDay(new Date()); }
  else { row = q < 6 ? 2 : 1; if (q <= 1 && !((s.oInc || 0) > 0)) row = 3; }
  return Object.assign({}, look, { hat: sp != null ? 'spgood' + sp : 'white' + row + '_' + f, hatTint: s.abandon301 ? 125 : 0 });
}
// ---------------------------------------------------------------------------
// The Build flow (docs/ios-findings.md, "Build flow"; BuildShipsDialog 0x1000b3b58, ShipClassMenu 0x1000b447c, ShipMenuItem 0x100011c4c,
// BuildSingleShipDialog 0x1000b4d60, on DialogLayerSprite 0x1000bc294; the numbers are from the disassembly with
// tools/floats.py in the private repo, GraphicDefines +[setup] 0x100008548 for the iPhone's and iPad's). It draws in the dialog's own points
// (y up, as cocos2d does): put() places a node by its anchor point.
const BGD = () => SCREEN.pad ? { a80: 8, a88: 8, f: 18, fi: 20, a18: 24, a30: 28, a38: 12, a58: 24 } : { a80: 4, a88: 6, f: 14, fi: 18, a18: 18, a30: 24, a38: 10, a58: 16 }; // GraphicDefines 0x100148a80, a88, 1001489e8, 1001489f0
const bpt = (v) => `calc(${v} * var(--pt))`;
function put(e, x, y, ax, ay) {
  e.style.position = 'absolute'; e.style.left = bpt(x); e.style.bottom = bpt(y);
  e.style.transform = `translate(${-(ax || 0) * 100}%, ${(ay || 0) * 100}%)`;
  return e;
}
const BFONT = (size, extra) => `font:${bpt(size)}/${ARIAL_LINE} var(--appfont,Arial,Helvetica,sans-serif);${extra || ''}`;
// -[DialogLayerSprite init] 0x1000bc294: 480 x 320 on an iPhone, an iPad's min(winW, 620) x min(winH, 400); scaled by min(winW / w, winH / h) (an iPad's 0.8 of each)
function dlgGeom() {
  const W = dlgW(), H = dlgH();
  if (!SCREEN.pad) return { cw: 480, ch: 320, k: Math.min(W / 480, H / 320) };
  const cw = Math.min(W, 620), ch = Math.min(H, 400);
  return { cw, ch, k: Math.min(W * 0.8 / cw, H * 0.8 / ch) };
}
// The dialogs' background, dialog-background.png as the app's nine-patch (CCScale9Sprite, 40 points all round of a 405 x 319-point picture: 80 of its 810 x 638 pixels), drawn on a canvas
// in device pixels with every piece's edges on whole pixels. (29 Nov 2026: as a CSS border-image Chromium left hairlines where the nine pieces meet at a fractional size, across every
// dialog; Jake's iOS shots have none.) It redraws when the window changes size, while it is on the page.
let dlgBgImg = null;
function dialogBg() {
  const bg = UIEl('div', 'ios-gbg ios-gbg9'), cv = UIEl('canvas', null, { 'aria-hidden': 'true' }); bg.append(cv);
  if (!dlgBgImg) { dlgBgImg = new Image(); dlgBgImg.src = HOTHEME.dir + 'sprites/dialog-background.png'; }
  const draw = () => {
    if (!bg.isConnected) { window.removeEventListener('resize', later); return; }
    const im = dlgBgImg; if (!im.complete || !im.naturalWidth) { im.addEventListener('load', draw, { once: true }); return; }
    const r = bg.getBoundingClientRect(), dpr = window.devicePixelRatio || 1, w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const x = cv.getContext('2d'), sw = im.naturalWidth, sh = im.naturalHeight, c = 80 * sw / 810; // (the cap, in the picture's pixels)
    const pt = w / Math.max(1, bg.offsetWidth) * (parseFloat(getComputedStyle(bg).getPropertyValue('--pt')) || 1), d = Math.round(40 * pt); // (40 points, in the canvas's pixels)
    const sx = [0, c, sw - c, sw], sy = [0, c, sh - c, sh], dx = [0, Math.min(d, w / 2), Math.max(w - d, w / 2), w].map(Math.round), dy = [0, Math.min(d, h / 2), Math.max(h - d, h / 2), h].map(Math.round);
    x.clearRect(0, 0, w, h); x.imageSmoothingEnabled = true;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const ww = dx[i + 1] - dx[i], hh = dy[j + 1] - dy[j]; if (ww > 0 && hh > 0) x.drawImage(im, sx[i], sy[j], sx[i + 1] - sx[i], sy[j + 1] - sy[j], dx[i], dy[j], ww, hh); }
  };
  const later = () => requestAnimationFrame(draw);
  window.addEventListener('resize', later); requestAnimationFrame(() => requestAnimationFrame(draw));
  return bg;
}
// the layer: scrim (swallows touches; a touch that begins and ends outside the dialog is a cancel: ccTouchBegan/Ended 0x1000bce5c, 0x1000bcf0c), nine-patch, content
function dialogLayer(cw, ch, k, label, onCancel) {
  const bg = dialogBg();
  const dlg = UIEl('div', 'ios-gdlg ios-bdlg', { role: 'dialog', 'aria-label': label, style: `width:${bpt(cw)};height:${bpt(ch)};transform:translate(-50%,-50%) scale(${k})` }, bg);
  const scrim = UIEl('div', 'ios-gscrim', null, dlg);
  // a question opened from one of the page's windows (Account saves: Delete) is above it, not behind: the page's window is a child of the body at z-index 50, and #app, where the dialogs go, is one layer under it
  if (document.querySelector('.scrim .win')) { scrim.style.zIndex = '95'; queueMicrotask(() => { if (scrim.isConnected && scrim.parentElement !== document.body) document.body.append(scrim); }); }
  let began = false;
  scrim.addEventListener('pointerdown', (e) => { began = e.target === scrim; e.stopPropagation(); });
  scrim.addEventListener('pointerup', (e) => { if (began && e.target === scrim && onCancel) onCancel(); began = false; e.stopPropagation(); });
  scrim.addEventListener('click', (e) => e.stopPropagation());
  return { scrim, dlg };
}
// Escape on a keyboard: a tap outside the top app dialog, whatever that does there (DialogLayerSprite ccTouchBegan / ccTouchEnded 0x1000bce5c,
// 0x1000bcf0c: a touch that begins and ends outside closes it, doClose: YES, as its cross; where nothing outside closes it, nothing). The app had no
// keyboard and was left by tapping away; Escape is a keyboard's way of doing the same (Jake, 14 Dec 2026: "not a convenience, just a function of
// having a keyboard"), so it is always on, not a modern convenience. Until then the Build screens ignored Escape unless modern conveniences were on
// (js/skins/classic/ui.js ESC_CLOSE). A dialog that takes Escape itself (appDialog, the help) has stopped it before this; Android's Back (js/skins/
// android/ui.js) and the classic skin's modern Escape act first, on the document, and mark it done; this listens last, on the window.
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.defaultPrevented) return;
  const top = [...document.querySelectorAll('.scrim, .ios-gscrim')].pop();
  if (!top || !top.classList.contains('ios-gscrim')) return;
  e.preventDefault();
  const o = { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, pointerType: 'mouse' };
  top.dispatchEvent(new PointerEvent('pointerdown', o)); top.dispatchEvent(new PointerEvent('pointerup', o));
});
function bLabel(text, size, x, y, ax, ay, color) {
  const e = UIEl('span', 'ios-bt'); e.textContent = text; e.style.fontSize = bpt(size); if (color) e.style.color = color;
  return put(e, x, y, ax, ay);
}
// +[Button buttonWithText:size:fontName:fontSize:block:] 0x1000b9d10: button-text.png as a nine-patch (capInsets 5, 5, 34, 5 of 44 x 15 points), the label white, the type
// shrunk (minimum 6) until the text fits the width less 16
function textButton(text, w, h, size, fn) {
  let s = size; while (s > 6 && textW(text, s) > w - 16) s -= 1;
  const b = UIEl('button', 'ios-bbtn', { type: 'button', style: `width:${bpt(w)};height:${bpt(h)};font-size:${bpt(s)}` });
  b.textContent = text; b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
  return b;
}
// CCSliderDeluxe (0x1000aef50..0x1000afb7c): 19 points high, slider-m5 (left and right scale9 pieces of 216 x 19, the thumb 28.5 x 29); the thumb runs from 14.25
// to width - 11.25; a touch anywhere on it puts the thumb at the finger (clamped), a drag follows; the value is the fraction
function ccSlider(width, onFrac) {
  const L = UIEl('i', 'ios-sll'), R = UIEl('i', 'ios-slr'), T = UIEl('i', 'ios-slt');
  const el = UIEl('div', 'ios-sl', { style: `width:${bpt(width)}` }, L, R, T);
  const mn = 14.25, mx = width - 11.25;
  const api = { el, width, set(f0) { // -[CCSliderDeluxe setValue:] 0x1000af4e8 (a NaN, the 0 / 0 of a slider with nothing to choose, is kept: the thumb has no place)
    const f = f0 !== f0 ? NaN : f0 > 0 ? Math.min(1, f0) : 0;
    const x = mn + (f === f ? f : 0) * (mx - mn);
    L.style.width = bpt(x); R.style.width = bpt(width - x); T.style.left = bpt(x); T.classList.toggle('nan', f !== f);
    api.f = f;
  }, f: 0 };
  const at = (e) => { const r = el.getBoundingClientRect(), pts = (e.clientX - r.left) / (r.width / width); return Math.min(Math.max(pts, mn), mx); };
  let down = false;
  const move = (e) => { const x = at(e), f = (x - mn) / (mx - mn); api.set(f); onFrac(f); };
  el.addEventListener('pointerdown', (e) => { if (el.classList.contains('off')) return; down = true; el.setPointerCapture(e.pointerId); T.classList.add('sel'); move(e); e.stopPropagation(); });
  el.addEventListener('pointermove', (e) => { if (down) move(e); });
  const up = () => { down = false; T.classList.remove('sel'); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  api.set(0);
  return api;
}
// SliderArray (0x1000afb98): [left arrow] [slider] [right arrow] [label] 4 apart, the label the value or its word; value min..max
// (valueChanged:tag: 0x1000b03b0 truncates min + (max - min) x fraction), setValue: clamps and moves the thumb to it
function sliderArray(o) {
  const gd = BGD(), pad = o.pad != null ? o.pad : gd.a80, fz = o.font || gd.f, lw = o.lw != null ? o.lw : textW('000', fz); // (the label is made with "000", cf_000 in initWithStrings:withWidth:arrows:withBlock:, so its place is three digits wide and the value is centred in it; Jake's shot 020)
  const arrows = o.arrows !== false;
  const sl = ccSlider(o.width, (f) => { let v = Math.trunc(S.min + (S.max - S.min) * f); v = Math.min(Math.max(v, S.min), S.max); S.value = v; S.show(); o.change && o.change(); });
  const lab = UIEl('span', 'ios-bt ios-bsl'); lab.style.fontSize = bpt(fz);
  const total = (arrows ? 24 : 0) + o.width + lw + pad * (arrows ? 3 : 1);
  const el = UIEl('div', 'ios-sla', { style: `width:${bpt(total)};height:${bpt(19)}` });
  let x = 0;
  const addAt = (n, w, h, cls) => { n.style.position = 'absolute'; n.style.left = bpt(x); n.style.top = '50%'; n.style.transform = 'translateY(-50%)'; el.append(n); x += w + pad; return n; };
  let la = null, ra = null;
  if (arrows) {
    la = UIEl('button', 'ios-sla-b', { type: 'button', 'aria-label': 'Less' }, pic('arrow-left')); addAt(la, 12, 18);
  }
  addAt(sl.el, o.width, 19);
  if (arrows) { ra = UIEl('button', 'ios-sla-b', { type: 'button', 'aria-label': 'More' }, pic('arrow-right')); addAt(ra, 12, 18); }
  lab.style.position = 'absolute'; lab.style.left = bpt(x + lw / 2); lab.style.top = '50%'; lab.style.transform = 'translate(-50%,-50%)'; el.append(lab);
  const S = { el, total, raC: arrows ? 12 + pad + o.width + pad + 6 : 0, min: 0, max: 0, value: 0, sl, lab, la, ra, words: o.words || null,
    // updateStrings: 0x1000b01dc (the word for the value, else the number; the display format, "Total %@", filled with it)
    fmt: o.fmt || null,
    show() { const w = S.words && S.value < S.words.length ? S.words[S.value] : String(S.value); lab.textContent = S.fmt ? S.fmt.replace('%@', w) : w; },
    // setStrings: 0x1000b04c8 (the words are the values: 0 to count - 1), setStringValue: 0x1000b05e8 (the place of the number's text, else 0), getStringValue: 0x1000b0674 (the number of the word)
    setStrings(a) { S.words = a; S.min = 0; S.max = a.length - 1; },
    setStringValue(n) { const i = S.words.indexOf(String(n)); S.setValue(i < 0 ? 0 : i); },
    getStringValue() { return S.value < S.words.length ? (parseInt(S.words[S.value], 10) || 0) : 0; },
    labelAt(x) { lab.style.left = bpt(x); },
    // -[SliderArray setValue:] 0x1000b0568 and updateSlider 0x1000b0314
    setValue(v) { S.value = Math.min(Math.max(v, S.min), S.max); S.show(); sl.set((S.value - S.min) / (S.max - S.min)); },
    maxed() { return S.value === S.max; },
    enable(on) { const d = on ? '' : 'hidden'; sl.el.style.visibility = d; if (la) la.style.visibility = d; if (ra) ra.style.visibility = d; }, // enableTech:enabled: 0x1000b73d0
  };
  if (la) la.addEventListener('click', (e) => { e.stopPropagation(); if (S.value !== 0) { S.setValue(S.value - 1); o.change && o.change(); } }); // FUN_1000aff64
  if (ra) ra.addEventListener('click', (e) => { e.stopPropagation(); S.setValue(S.value + 1); o.change && o.change(); }); // FUN_1000b0030
  if (o.words) S.setStrings(o.words);
  S.setValue(0);
  return S;
}

const ShipClass = ['scout', 'dread', 'fighter', 'tanker', 'colony', 'satellite', 'bio', 'decoy'];
const classOf = (t) => ShipClass.indexOf(t);
const CLASS_NAMES = ['Scout', 'Dreadnought', 'Fighter', 'Tanker', 'Colony Ship', 'Satellite', 'Biological', 'Decoy']; // Ship Class Names 0-6 (the decoy is the remake's own)
const bnum = (n, dollar) => { const a = A(), sh = HO.rules(a.G).interestShort; return n < 100000 && n > -100000 ? (dollar ? a.money(n) : a.fmt(n)) : (n < 0 ? '-' : '') + (dollar ? '$' : '') + (sh ? sh(Math.abs(n)) : a.fmt(Math.abs(n))); };
const designsOf = (p) => p.designs.filter(d => !d.scrapped);
function aliveOf(G, me, d) { let n = 0; for (const f of G.fleets) if (f.owner === me && f.ships && f.ships[d.id]) n += f.ships[d.id]; return n; }
function pushScrim(scrim) { document.getElementById('app').append(scrim); }
let buildFlow = null;
function closeBuildFlow() { if (buildFlow) { for (const s of buildFlow.scrims.slice().reverse()) s.remove(); buildFlow = null; } }

// -[BuildShipsDialog initDialog] 0x1000b3b58: the layer takes the whole screen (an iPhone) or 0.9 of the width by the height the most ships of one class need
// at 100 points each (within 0.5 and 0.9 of the screen's: DAT_1000cef58 is 0.9, read in the binary 9 Dec 2026; it had been taken as 0.8. The Fire's shot 181556:
// the box 1146 of 1280 pixels wide); the mini close button; the star's PlanetNode at (120, height - 25) and its name 24 further (4 + 20) at
// 16 points; a ShipClassMenu column for each class (six, seven with a Biological), (width - 8 a80) / columns wide and height - 50 high, in a node at (4 a80, 0)
function openBuildFlow(sid) {
  const a = A(), G = a.G, p = a.me(), s = G.stars[sid];
  closeBuildFlow();
  const { cw, ch, k } = dlgGeom(), gd = BGD();
  const classes = [0, 1, 2, 3, 4, 5]; if (designsOf(p).some(d => d.type === 'bio')) classes.push(6); // hasBiological 0x1000b3ad8
  if (designsOf(p).some(d => d.type === 'decoy') || (HO.canBuildType(G, p, 'decoy') && p.hasDecoy)) classes.push(7); // (the remake's own column for a ruleset's decoy: iOS has none)
  let W, H, K = k;
  if (!SCREEN.pad) { W = Math.trunc(dlgW() / k); H = Math.trunc(dlgH() / k); }
  else {
    const counts = {}; let most = 0; for (const d of designsOf(p)) { counts[d.type] = (counts[d.type] || 0) + 1; most = Math.max(most, counts[d.type]); } // maxCountSingleType 0x1000b4098
    const hh = most * 100 * k < dlgH() * 0.5 ? dlgH() * 0.5 : Math.min(most * 100 * k, dlgH() * 0.9);
    W = Math.trunc(dlgW() * 0.9 / k); H = Math.trunc(hh / k);
  }
  const L = dialogLayer(W, H, K, 'Build ships', closeBuildFlow);
  const flow = buildFlow = { scrims: [L.scrim], sid, dlg: L.dlg, W, H, cols: {}, shown: 0, single: null };
  const x = UIEl('button', 'ios-gx', { type: 'button', 'aria-label': 'Close' }, pic('button-x')); // enableMiniCloseButton
  x.addEventListener('click', (e) => { e.stopPropagation(); closeBuildFlow(); });
  L.dlg.append(x);
  const pc = a.IMG && planetPic(a.IMG, p, s), pcv = UIEl('canvas', 'ios-bplanet');
  if (pc) { pcv.width = pc.width; pcv.height = pc.height; pcv.getContext('2d').drawImage(pc, 0, 0); }
  L.dlg.append(put(pcv, 120, H - 25, 0.5, 0.5));
  L.dlg.append(bLabel(s.name, 16, gd.a80 + 20 + 120, H - 25, 0, 0.5, '#fff'));
  if (HO.feature(G, 'buildQueue')) { // DOS 2.0, 1.2 and Mac 2.0.1 queue ships and pay for them over the turns: THE REMAKE'S OWN use of the app's Build screen; the colony's queue is told in the top right
    L.dlg.classList.add('ios-remake'); L.dlg.setAttribute('data-remake', 'queue'); L.scrim.setAttribute('data-remake', 'queue');
    const q = (s.queue || []).map(it => { const d = HO.getDesign(G, a.ME, it.did); return d ? `${it.n} ${d.name}` : ''; }).filter(Boolean).join(', ');
    const ql = bLabel((q ? rtr('Queued:') + ' ' + q : rtr('Nothing queued.')), 12, W - 12 - 28, H - 25, 1, 0.5, '#fff'); ql.style.maxWidth = bpt(W - 330); ql.style.overflow = 'hidden'; ql.style.textOverflow = 'ellipsis'; L.dlg.append(ql);
  }
  const colW = (W + gd.a80 * -8) / classes.length, colH = H - 50;
  classes.forEach((c, i) => {
    const col = UIEl('div', 'ios-bcol' + (i && i < classes.length - 1 ? ' bord' : ''), { style: `left:${bpt(gd.a80 * 4 + i * colW)};width:${bpt(colW)};height:${bpt(colH)}` });
    const bw = Math.trunc(colW) - gd.a80, bh = gd.f * 2, bsz = SCREEN.pad ? gd.f : gd.f - 4;
    const t = textButton(CLASS_NAMES[c], bw, bh, bsz, () => openSingleShip(flow, c, -1)); // designNewShip: the title button
    put(t, colW / 2, colH - gd.a88, 0.5, 1);
    col.style.setProperty('--bl', bpt(colH - bh)); // ShipClassMenu draw 0x1000b49f8: the inner columns' edges, 1 point, 0x393cd6, up to the title button's top less its height
    const menu = UIEl('div', 'ios-bmenu', { style: `width:${bpt(colW)};height:${bpt(colH - (bh + gd.a88 * 2))}` });
    const inner = UIEl('div', 'ios-bmin', { style: `gap:${bpt(gd.a88)}` }); menu.append(inner);
    col.append(menu, t); L.dlg.append(col);
    flow.cols[c] = inner;
  });
  pushScrim(L.scrim);
  updateShipTypes(flow);
  return true;
}
// -[BuildShipsDialog updateShipTypes:] 0x1000b4164 and -[ShipClassMenu addShip:index:] 0x1000b4884: every type of the player's in its class's column, the first at the bottom
// (alignItemsVerticallyWithPadding:bottomToTop: with a88 between); a type added since scales in over 0.4 s
function updateShipTypes(flow) {
  const a = A(), p = a.me(), gd = BGD(), ds = designsOf(p);
  for (const c in flow.cols) flow.cols[c].textContent = '';
  const colW = (flow.W + gd.a80 * -8) / Object.keys(flow.cols).length;
  const grew = flow.shown && ds.length > flow.shown;
  ds.forEach((d, i) => {
    const inner = flow.cols[classOf(d.type)]; if (!inner) return;
    const name = `${d.name} (${d.W}/${d.S})`, maxW = colW - gd.a80;
    const cv = a.IMG && HOTHEME.shipPic(d, a.IMG), sw = cv ? cv.width : 0, lw = textW(name, gd.f);
    const ss = sw && maxW <= sw ? maxW / sw : 1, ls = maxW <= lw ? maxW / lw : 1; // -[ShipMenuItem setMaxWidth:] 0x100011e80
    const it = UIEl('button', 'ios-bitem', { type: 'button', style: `width:${bpt(Math.max(sw * ss, lw * ls))}` });
    if (cv) { cv.classList.add('ios-bship'); cv.style.width = bpt(cv.width * ss); cv.style.height = bpt(cv.height * ss); it.append(cv); }
    const lb = UIEl('span', 'ios-bt ios-bin'); lb.textContent = name; lb.style.fontSize = bpt(gd.f * ls); it.append(lb);
    it.addEventListener('click', (e) => { e.stopPropagation(); openSingleShip(flow, classOf(d.type), i); }); // shipSelected: -> setShip:
    inner.append(it);
    if (grew && i === ds.length - 1) it.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 400 });
  });
  flow.shown = ds.length;
  // (addShip:index: 0x1000b4884 ends with setPosition: (0, 0): a column taller than its box shows its foot, the oldest. The patch, `newestShips` (Jake, 30 Dec 2026): its top, the newest)
  if (lookFixed(a.G, 'newestShips')) for (const c in flow.cols) { const m = flow.cols[c].parentElement; m.scrollTop = -m.scrollHeight; }
}

// -[BuildSingleShipDialog initDialog] 0x1000b4d60, layout 0x1000b5e14
// The app's strings (its own lists, in the game's language: fr.lproj / tr.lproj): Misc Strings are read by index (FUN_10008e4c8: objectAtIndex), Alert Strings and sprintf
// Templates by number less one (FUN_10008ecfc and the strings object's +0x60 method: objectAtIndex n - 1)
const IOSTR = (list, i) => { const L = window.HOLANG && window.HOLANG.ios, l = L && (L[uiLang()] || L.en), t = l && (l[list] || (L.en || {})[list]); return t && t[i] != null ? t[i] : ''; };
const miscS = (i) => IOSTR('Misc Strings', i), alertS = (n) => IOSTR('Alert Strings', n - 1), tmplS = (n) => IOSTR('sprintf Templates', n - 1);
const fillT = (t, ...v) => t.replace(/%(?:l|h)?[dus@]/g, () => String(v.shift())).replace(/%%/g, '%');
// +[DialogLayerSprite message:closeButton:cancelButton:] 0x1000bc9dc and DialogLayerSprite init 0x1000bc294 (FUN_10008ecb0 calls it with the check button on and the cross off): a dialog (dlgGeom), the message
// (addMessage: 0x1000bcad0: Arial 18, 24 on an iPad, centred, in a box (width - 4 a80) x (height - 8 a80) about the dialog's middle, so the text's top is 4 a80 under the top), the check and
// cancel buttons in a menu aligned horizontally (a80 apart) at (width - 4 a80, 4 a80), anchored right bottom (enableCloseButton:cancelButton: 0x1000bca44 hides one and leaves its place).
// A touch outside the dialog is its cancel (doCancel 0x1000bcda8 -> doClose: YES).
//   o.message  the message text (addMessage:), o.ok  the check's work (doClose: NO), o.build(dlg, cw, ch, gd)  the subclass's own nodes, o.cross / o.check  false hides that button
function appDialog(o) {
  const { cw, ch, k } = dlgGeom(), gd = BGD(), pad = SCREEN.pad;
  const L = dialogLayer(cw, ch, k, o.label || o.message || 'Dialog', () => L.close());
  // (the browser's Escape stands for Android's Back: the app has no keyboard. Return or Enter is the check, as it is OK in 5.0.5 and on the Palm: Jake, 30 Dec 2026; a field, or another button with the keyboard, keeps its own; a question with its own two words: the first, data-yn; no check showing: nothing)
  const esc = (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); L.close(); return; }
    if (e.key !== 'Enter' || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || !L.scrim.isConnected || [...document.querySelectorAll('.ios-gscrim')].pop() !== L.scrim) return;
    const t = document.activeElement; if (t && L.scrim.contains(t) && t !== L.bk && /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(t.tagName)) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; const own = L.dlg.querySelector('[data-yn="yes"]'); if (own) own.click(); else if (L.bk.offsetParent && getComputedStyle(L.bk).visibility !== 'hidden') L.bk.click();
  };
  L.close = () => { L.scrim.remove(); document.removeEventListener('keydown', esc, true); };
  if (!o.build && o.message) L.scrim.setAttribute('data-plain', ''); // (words alone: Space answers it too, spaceBox)
  document.addEventListener('keydown', esc, true);
  if (o.message != null) {
    const msg = UIEl('div', 'ios-omsg', { style: `width:${bpt(cw - gd.a80 * 4)};font-size:${bpt(pad ? 24 : 18)}` });
    msg.textContent = o.message;
    L.dlg.append(put(msg, cw / 2, ch - gd.a80 * 4, 0.5, 1));
    L.msg = msg;
  }
  const bx = UIEl('button', 'ios-bcancel', { type: 'button', 'aria-label': 'Cancel' }, pic('button-x')), bk = UIEl('button', 'ios-bcheck', { type: 'button', 'aria-label': 'OK' }, pic('button-check'));
  bx.addEventListener('click', (e) => { e.stopPropagation(); L.close(); });
  bk.addEventListener('click', (e) => { e.stopPropagation(); if (o.guard && o.guard() === false) return; L.close(); if (o.ok) o.ok(); });
  if (o.cross === false) bx.style.visibility = 'hidden';
  L.bx = bx; L.bk = bk; L.gd = gd; L.cw = cw; L.ch = ch;
  if (o.build) o.build(L.dlg, cw, ch, gd, L);
  L.dlg.append(put(UIEl('div', 'ios-bbtns', { style: `gap:${bpt(gd.a80)}` }, bx, bk), cw - gd.a80 * 4, gd.a80 * 4, 1, 0)); // (setContentSize: 0x1000bcd34-0x1000bcd48: d1 = 4 a80, d0 = width - d1, setPosition: (d0, d1); the decompile hides the y, read as a80 until 29 Nov 2026: Jake's shot 009 has the buttons 4 a80 up)
  pushScrim(L.scrim);
  return L;
}
// a message with the check button only (FUN_10008ecb0), or with the cross as well when it asks (message:closeButton:YES cancelButton:YES + setOkBlock:)
// The notice before a button opens an outside site (the remake's own: the app opens Facebook and Twitter at once, `facebook` 0x100007e54, `twitter` 0x100007eec): the app's own message dialog, the check to continue (it opens the site), the cross to cancel
function leaveNotice(site, url) {
  const msg = site === 'Facebook' ? 'You are leaving Spaceward Ho! for Facebook. Continue?' : site === 'Twitter' ? 'You are leaving Spaceward Ho! for Twitter. Continue?' : 'You are leaving Spaceward Ho! for another website. Continue?';
  const sc = appMessage(window.HOUI ? HOUI.tr(msg) : msg, () => { window.open(url, '_blank', 'noopener'); });
  sc.classList.add('ios-gtop'); document.body.append(sc); // (above the title page, which covers the game's window)
  return sc;
}
// The turn-your-device notice (the remake's own: the app forced landscape; a browser cannot, so on a phone held upright it asks, in the app's own message dialog, with a way to another version).
// Shown when a touch screen is narrow and taller than wide (an iPad and any desktop window never get it); gone when the device is turned (resize / orientation change).
const PORTRAIT_SKINS = ['palm', 'classic', 'cozy'];
let turnSc = null, turnDone = false;
function turnAsk(force) {
  const T = (x) => (window.HOUI ? HOUI.tr(x) : x);
  if (turnSc) return turnSc;
  const vw = window.innerWidth, vh = window.innerHeight, cw = 300, list = (window.HOSKINS && HOSKINS.list || []).filter(k => PORTRAIT_SKINS.includes(k.id)), ch = 110 + list.length * 44, k = Math.min(vw * 0.92 / cw, 1.5);
  const L = dialogLayer(cw, ch, k, T('Spaceward Ho! is played with the device held sideways. Please turn it, or choose another version of the game.'), null);
  const msg = UIEl('div', 'ios-omsg', { style: `width:${bpt(cw - 16)};font-size:${bpt(16)}` });
  msg.textContent = T(list.length ? 'Spaceward Ho! is played with the device held sideways. Please turn it, or choose another version of the game.' : 'Spaceward Ho! is played with the device held sideways. Please turn it.');
  L.dlg.append(put(msg, cw / 2, ch - 16, 0.5, 1));
  // (only the skins checked to work held upright on a phone, 390 x 844: Palm OS, Classic and Cozy, each with the map over the panels)
  list.forEach((sk, n) => {
    const b = textButton(sk.name, 200, 36, 16, () => { turnDone = true; turnOff(); const h = window.HOSKINS, a = A(); if (a && a.G) h.switchTo(sk.id); else h.preview(sk.id); });
    L.dlg.append(put(b, cw / 2, 12 + (list.length - 1 - n) * 44, 0.5, 0));
  });
  L.scrim.classList.add('ios-gtop', 'ios-rotate'); document.body.append(L.scrim); turnSc = L.scrim;
  if (force) turnSc.dataset.forced = '1';
  return turnSc;
}
function turnOff() { if (turnSc) { turnSc.remove(); turnSc = null; } }
function turnWatch() {
  const portrait = window.innerWidth < window.innerHeight && window.innerWidth <= 500 && !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  if (!portrait) { turnDone = false; if (turnSc && !turnSc.dataset.forced) turnOff(); return; }
  if (!turnDone) turnAsk(false);
}
// -[NewGameScene newGameOptions] 0x100013e80, layoutScreen 0x100015298, fromCreationInfo 0x100015dcc, updateCreationInfo 0x100015fa0, updateGalaxy 0x100016264, startGame: 0x100016524, animateGalaxy 0x100013bb0, addLabel / addSlider
// 0x1000167f0-0x1000169fc (read in the decompile, the numbers with tools/floats.py and the assembly; y up; a = a80 (4, 8 on an iPad), a90 = 0.5 (1 on an iPad), W x H the window): the app's own New Game screen, a dark
// 0x1e1e1e layer; it replaces the remake's New Game window in this skin, and the window's form stays the model (the screen sets its fields and Start submits it), so a ruleset's other options stay in it, reached by the
// button under the left column (the remake's own: the app has none of them, and it opens them in the app's dialog).
// Sizes: elementHeight E = (int)((H - 80 a90 - 3 a) / 19), largeElementHeight 1.6 E, spacing E; labels Arial E (Bad Guys and Difficulty 1.6 E), white. Menu: Back (Misc 140) and Start (144, the default), StarMenuItems of
// Arial 24 scaled to 1.5 x 1.6 E high, 3 a apart, anchored (1, 0) at (W - 3 a, 3 a). Android 1.2.8 (0x20e4bc): the font is E and the items are not scaled. Slider widths: 125 (200 on an iPad) for the computers, IQ and galaxy shape, 100 (180) the player's home system, 100 (200) the bad guys', 60 (100) years.
// Left: the galaxy cards (GalaxyPanel.png, 454 x 374 points, one for each of the seven shapes, anchor (0.5, 0) at (random 0-49, random 0-(a - 1)), turned by random 0-4.9 degrees (minus for the even ones), scaled to H / 2.6 high; the
// pile's box 1.2 times the first card, anchored (0, 1) at (W / 4 - a, H)): the shape's word (Arial 36) 36 under the card's top, and the galaxy (MiniGalaxy, a square of the rest of the card's height less a, in the card's middle) on the one
// in front; the shape slider (arrows, no word) anchored (0.5, 1) at (W / 4 + 2 a, H - the pile's height - 2 a). Right, from the top, each row E + spacing under the last: Density (Misc 152) at x = a + W / 2 and its slider (density_slider_small, scale a90)
// at 3 W / 4 - a; Size (151) and its slider (galaxy_size_slider); Years / Turn (148) and its SliderArray (10, 20, 30, 50); then LH + spacing lower "Bad Guys" (146) centred at 0.75 W + a; the computers ("Total %@", 1-8), the IQ ("IQ %@",
// 50-200 by 10), each with its word centred between its right arrow and the window's right edge; Best Buddies (149) with a two-word slider (On, Off; 50 wide, no arrows, 2 a apart) a label's width to its right; Their Home System (147)
// and, under it, the system names and "Based On I.Q.". Left, level with those last two: Your Home System (145) and its SliderArray (the seven system names, the word centred between its arrow and W / 2). At the bottom: "Difficulty: " (150)
// right-anchored at W / 3 and its number at W / 3 + 20, both 2 E high. Every slider changes only the creation info and the galaxy (updateGalaxy); the shape slider slides the new card out (0.2 s, a quarter of W sideways, 30 up, odd cards to
// the right), and back, then in front (animateGalaxy, FUN_100013db8). MiniGalaxy (CCParticleGalaxy, 0x1000b2060-0x1000b2388): one particle for each star of a galaxy made with the creation info, at the star's place
// ((m - size k) / 2 + k (x10 / 10) as the Saved Games item has it, m the square's side), 10 +- 3 points, white, alpha 1 to 0.8, living 4 +- 4 s and then taking the next star in a shuffled order, additive.
const NG_SHAPES = ['circle', 'spiral', 'cluster', 'ring', 'grid', 'random', 'hex'];
function newGameIOS(f) {
  const win = f.closest('.win'), scrim = win && win.closest('.scrim');
  const fld = (n) => f.querySelector(`[name="${n}"]`);
  if (!win || !scrim || !fld('o_iq') || !/^(ios|android)$/.test((fld('rules') || {}).value || '')) return;
  scrim.classList.add('ios-ngscrim');
  const gd = BGD(), a = gd.a80, pad = SCREEN.pad, W = SCREEN.winW, H = SCREEN.winH, a90 = pad ? 1 : 0.5;
  const E = trunc((H - 80 * a90 - a * 3) / 19), LH = E * 1.6, SP = E, step = E + SP;
  const tr = (x) => (window.HOUI ? HOUI.tr(x) : x), own = /^(fr|tr)$/.test(uiLang());
  const mt = (n) => (own ? miscS(n) : tr(miscS(n))), tm = (n) => (own ? tmplS(n) : tr(tmplS(n)));
  const sysW = (i) => i === 7 ? (uiLang() === 'fr' ? 'Basé sur le QI' : uiLang() === 'tr' ? 'Zekaya Dayanan' : tr('Based On I.Q.')) : (() => { const w = appWord('sys', i); return w.no ? w.text : tr(w.text); })();
  const SHAPE_L = { fr: ['Cercle', 'Spirale', 'Grappe', 'Anneau', 'Grille', 'Au hasard', 'Hexagonal'], tr: ['Daire', 'Spiral', 'Salkım', 'Halka', 'Kareleme', 'Random', 'Altı'] };
  const shapeW = (i) => SHAPE_L[uiLang()] ? SHAPE_L[uiLang()][i] : tr(['Circle', 'Spiral', 'Cluster', 'Ring', 'Grid', 'Random', 'Hex'][i]);
  const root = UIEl('div', 'hoscreen ios-sg ios-ng', { role: 'dialog', 'aria-modal': 'true', 'aria-label': tr('Create galaxy') });
  if (own) root.setAttribute('translate', 'no'); // (the app's own words in its own languages)
  const add = (e) => { root.append(e); return e; };
  const lab = (text, size, x, y, ax, ay) => add(bLabel(text, size, x, y, ax, ay, '#fff'));
  const fire = (n) => { n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); };
  const sw = pad ? 200 : 125, X0 = a + W / 2, X3 = 0.75 * W - a;
  const mk = (o) => sliderArray(Object.assign({ font: E, lw: textW('000', E) }, o));
  // ---- the sliders and the form ----
  const iq = fld('o_iq'), iqStep = +iq.step || 10, iqVals = []; for (let v = +iq.min || 50; v <= (+iq.max || 200); v += iqStep) iqVals.push(String(v));
  const YEARS = ['10', '20', '30', '50'], sysWords = [0, 1, 2, 3, 4, 5, 6].map(sysW), sysWords8 = [0, 1, 2, 3, 4, 5, 6, 7].map(sysW);
  const SYS = ['outpost', 'barren', 'backward', 'normal', 'advanced', 'thriving', 'abundant'];
  const sh = mk({ width: sw, words: NG_SHAPES.map(() => ''), lw: textW('', E), change: () => shapePicked() });
  const home = mk({ width: pad ? 180 : 100, words: sysWords, change: () => galaxyChanged() });
  const comp = mk({ width: sw, words: ['1', '2', '3', '4', '5', '6', '7', '8'], fmt: tm(0x1c), change: () => galaxyChanged() });
  const iqS = mk({ width: sw, words: iqVals, fmt: tm(0x1d), change: () => galaxyChanged() });
  const yrs = mk({ width: pad ? 100 : 60, words: YEARS, change: () => galaxyChanged() });
  const their = mk({ width: pad ? 200 : 100, words: sysWords8, change: () => galaxyChanged() });
  const buddy = mk({ width: 50, arrows: false, pad: 2 * a, words: [mt(0x69), mt(0x68)], lw: textW(mt(0x69), E), change: () => galaxyChanged() });
  // CCSlider (size 234 x 38 points, density 234 x 19, the thumb 28.5 x 29; the thumb runs from 14.25 to the width less 14.25), scaled by a90
  const barSlider = (bg, bh, onFrac) => {
    const k = a90, el = UIEl('div', 'ios-ngbar', { style: `width:${bpt(234 * k)};height:${bpt(bh * k)}` }), im = pic(bg), th = pic('slider-m5-thumb');
    im.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; th.style.cssText = `position:absolute;top:50%;width:${bpt(28.5 * k)};height:${bpt(29 * k)};transform:translate(-50%,-50%)`;
    el.append(im, th);
    const api = { el, f: 0, set(v) { api.f = Math.min(1, Math.max(0, v)); th.style.left = bpt((14.25 + api.f * (234 - 28.5)) * k); } };
    const at = (e) => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / (r.width / 234); return Math.min(1, Math.max(0, (x - 14.25) / (234 - 28.5))); };
    let down = false;
    el.addEventListener('pointerdown', (e) => { down = true; el.setPointerCapture(e.pointerId); api.set(at(e)); onFrac(); e.stopPropagation(); });
    el.addEventListener('pointermove', (e) => { if (down) { api.set(at(e)); onFrac(); } });
    for (const ev of ['pointerup', 'pointercancel']) el.addEventListener(ev, () => { down = false; });
    api.set(0); return api;
  };
  const size = barSlider('galaxy_size_slider', 38, () => galaxyChanged()), dens = barSlider('density_slider_small', 19, () => galaxyChanged());
  // ---- the cards ----
  const CW = 454, CH = 374, cs = (H / 2.6) / CH, labH = Math.ceil(36 * ARIAL_LINE), mm = (CH - 36) - labH - a;
  const pile = add(UIEl('div', 'ios-ngpile'));
  const pw = CW * 1.2 * cs, ph = CH * 1.2 * cs;
  pile.style.cssText = `width:${bpt(pw)};height:${bpt(ph)}`; put(pile, W / 4 - a, H, 0, 1);
  const cards = [], base = [];
  for (let i = 0; i < 7; i++) {
    const px = Math.floor(Math.random() * 50), py = Math.floor(Math.random() * a), rot = (Math.floor(Math.random() * 50) / 10) * (i % 2 ? 1 : -1);
    const c = UIEl('div', 'ios-ngcard', { 'data-tag': String(i + 1) });
    c.style.cssText = `left:${bpt(px)};bottom:${bpt(py)};width:${bpt(CW)};height:${bpt(CH)}`;
    base[i] = `translateX(-50%) scale(${cs}) rotate(${rot}deg)`; c.style.transform = base[i];
    const im = pic('GalaxyPanel'); c.append(im);
    const l = bLabel(shapeW(i), 36, CW / 2, CH - 36, 0.5, 1, '#fff'); c.append(l);
    const cv = UIEl('canvas', 'ios-ngmini'); c.append(cv);
    cards.push({ c, cv, parts: [], i }); pile.append(c);
  }
  // MiniGalaxy
  let top = null;
  const upx = () => (root.getBoundingClientRect().width || W) / W;
  const fireImg = pic('fire');
  const drawMini = (cd) => {
    const cv = cd.cv, ppt = upx() * (window.devicePixelRatio || 1), wpx = Math.max(1, Math.round(CW * cs * ppt)), hpx = Math.max(1, Math.round(CH * cs * ppt));
    if (cv.width !== wpx || cv.height !== hpx) { cv.width = wpx; cv.height = hpx; }
    const x = cv.getContext('2d'), k = wpx / CW;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, wpx, hpx); x.setTransform(k, 0, 0, k, 0, 0); x.globalCompositeOperation = 'lighter';
    if (!fireImg.complete || !fireImg.naturalWidth) return;
    for (const p of cd.parts) { if (p.life <= 0) continue; const s = p.size / cs; x.globalAlpha = p.alpha; x.drawImage(fireImg, p.x - s / 2, CH - p.y - s / 2, s, s); }
  };
  const rnd = () => Math.random() * 2 - 1;
  const initParticle = (cd, p) => {
    const st = cd.stars; if (!st.length) { p.life = 0; return; }
    if (cd.number >= st.length) cd.number = 0;
    const s = st[cd.number++];
    p.x = (CW / 2 - mm / 2) + s[0]; p.y = (CH / 2 - mm / 2) + s[1];
    p.life = Math.max(0, 4 + 4 * rnd()); p.size = Math.max(0, 10 + 3 * rnd()); p.t = 0; p.alpha = 1; p.total = p.life;
  };
  const updateGalaxyOf = (cd) => { // -[MiniGalaxy updateGalaxy:extra:] 0x1000b2388
    let G = null;
    try {
      const nr = +fld('computers').value || 4;
      G = HO.newGame({ rules: fld('rules').value, seed: (Math.random() * 2 ** 31) | 0, name: 'You', galaxy: 'x', female: false, computers: nr, start: fld('start').value, iqNum: +fld('o_iq').value, cstart: fld('o_cstart').value,
        shape: NG_SHAPES[sh.value], size: +fld('o_size').value, density: +fld('o_density').value, buddies: !!fld('buddies').checked, yearsPerTurn: +fld('o_years').value, alliances: true, luck: true, novas: true, humans: null, hints: false });
    } catch (e) { G = null; }
    cd.stars = []; cd.parts = []; cd.number = 0;
    if (!G || !G.stars) return;
    const sz = Math.round(2 * G.W), k0 = mm / 93, k = k0 + ((mm / 245 - k0) * (sz - k0)) / 214;
    for (const st of G.stars) cd.stars.push([(mm - sz * k) * 0.5 + k * Math.trunc(Math.trunc(st.x10) / 10), (mm - sz * k) * 0.5 + k * Math.trunc(Math.trunc(st.y10) / 10)]);
    for (let i = cd.stars.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cd.stars[i], cd.stars[j]] = [cd.stars[j], cd.stars[i]]; }
    for (let i = 0; i < cd.stars.length; i++) { const p = {}; initParticle(cd, p); cd.parts.push(p); }
  };
  let last = 0;
  const frame = (now) => {
    if (!root.isConnected) return;
    const dt = Math.min(0.1, last ? (now - last) / 1000 : 0); last = now;
    if (top) {
      for (const p of top.parts) {
        p.life -= dt;
        if (p.life <= 0) initParticle(top, p); else p.alpha = 1 - 0.2 * (1 - p.life / p.total);
      }
      drawMini(top);
    }
    requestAnimationFrame(frame);
  };
  // ---- the form <-> the sliders ----
  const diff = f.querySelector('.rating b');
  const label0x11 = lab('0', LH, W / 3 + 20, 2 * E, 0, 0.5), label0x10 = lab(mt(150).replace(/\s+$/, ''), LH, W / 3, 2 * E, 1, 0.5);
  const push = () => { // updateCreationInfo 0x100015fa0
    const set = (n, v) => { const x = fld(n); if (x) x.value = String(v); };
    set('o_shape', NG_SHAPES[sh.value]); set('computers', comp.value + 1); set('o_iq', iqVals[iqS.value]); set('o_years', YEARS[yrs.value]);
    set('o_size', Math.trunc(size.f * 100)); set('o_density', Math.trunc(dens.f * 100));
    set('start', SYS[home.value]); set('o_cstart', their.value >= 7 ? 'iq' : SYS[their.value]);
    fld('buddies').checked = buddy.value === 0;
    fire(iq);
    label0x11.textContent = diff ? diff.textContent : '0';
  };
  const pull = () => { // fromCreationInfo 0x100015dcc
    sh.setValue(Math.max(0, NG_SHAPES.indexOf(fld('o_shape').value)));
    comp.setValue(Math.min(7, Math.max(0, (+fld('computers').value || 4) - 1)));
    iqS.setStringValue(fld('o_iq').value); yrs.setStringValue(fld('o_years').value);
    size.set((+fld('o_size').value || 0) / 100); dens.set((+fld('o_density').value || 0) / 100);
    home.setValue(Math.max(0, SYS.indexOf(fld('start').value))); their.setValue(fld('o_cstart').value === 'iq' ? 7 : Math.max(0, SYS.indexOf(fld('o_cstart').value)));
    buddy.setValue(fld('buddies').checked ? 0 : 1);
    label0x11.textContent = diff ? diff.textContent : '0';
  };
  const galaxyChanged = () => { push(); if (top) updateGalaxyOf(top); }; // updateGalaxy 0x100016264
  const bringUp = (cd) => { pile.append(cd.c); top = cd; }; // FUN_100013db8
  const shapePicked = () => { // animateGalaxy 0x100013bb0
    const cd = cards[sh.value]; if (cd === top && cd.c === pile.lastChild) { return; }
    push(); updateGalaxyOf(cd); top = cd;
    const dx = (((cd.i + 1) & 1) ? 1 : -1) * W * 0.25;
    const an = cd.c.animate([{ transform: base[cd.i] }, { transform: `translate(${bpt(dx)}, ${bpt(-30)}) ${base[cd.i]}`, offset: 0.5 }, { transform: base[cd.i] }], { duration: 400 });
    an.onfinish = () => bringUp(cd);
  };
  // ---- the layout (layoutScreen 0x100015298) ----
  const cardsH = ph, yShape = H - cardsH - 2 * a;
  add(put(sh.el, W / 4 + 2 * a - sh.total / 2, yShape, 0, 1));
  let y = H - E;
  lab(mt(152), E, X0, y, 0, 0.5); add(put(dens.el, X3, y, 0, 0.5));
  y -= step; lab(mt(151), E, X0, y, 0, 0.5); add(put(size.el, X3, y, 0, 0.5));
  y -= step; lab(mt(148), E, X0, y, 0, 0.5); add(put(yrs.el, X3, y, 0, 0.5));
  y -= LH + SP; lab(mt(146), LH, a + 0.75 * W, y, 0.5, 0.5);
  const wide = (S, xm, yy) => { add(put(S.el, X0, yy, 0, 0.5)); S.labelAt(S.raC + ((xm - S.raC - X0) * 0.5)); };
  y -= step; wide(comp, W, y);
  y -= step; wide(iqS, W, y);
  y -= step; { lab(mt(149), E, X0, y, 0, 0.5); const lw = textW(mt(149), E); add(put(buddy.el, a + X0 + lw, y, 0, 0.5)); }
  y -= step; lab(mt(147), E, X0, y, 0, 0.5); lab(mt(145), E, 3 * a, y, 0, 0.5);
  y -= step; wide(their, W, y);
  { add(put(home.el, 3 * a, y, 0, 0.5)); home.labelAt(home.raC + ((W * 0.5 - home.raC - 3 * a) * 0.5)); }
  // ---- the menu ----
  // (Android 1.2.8's newGameOptions, 0x20e4bc: the StarMenuItem font is the elementHeight, f2uiz(E), and the two items are not scaled; Fire shot 181006 agrees)
  const andr = document.documentElement.classList.contains('skin-android'), fsz = andr ? trunc(E) : 24, k = andr ? 1 : (LH * 1.5) / 80;
  const back = starItem(mt(140), false, fsz, () => { const x = win.querySelector('.close'); if (x) x.click(); }, k), start = starItem(mt(144), true, fsz, () => { if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true })); }, k);
  const menu = UIEl('div', 'ios-ngmenu'); menu.style.cssText = `display:flex;gap:${bpt(3 * a)};align-items:flex-end`; menu.append(back, start); add(put(menu, W - 3 * a, 3 * a, 1, 0)); // (y 3 a: the iOS assembly 0x10001414c-0x100014168 and Android's 0x20e808-0x20e85c; it was a, misread from the decompile, until 9 Dec 2026)
  // ---- the remake's own options (the app has none of them): the window's form in the app's dialog ----
  const body = win.querySelector('.wbody');
  const ownBtn = textButton(tr("The remake's own options"), Math.min(W / 3 - 4 * a, 24 * a), 4 * a, gd.a38, () => openOwn());
  add(put(ownBtn, 3 * a, a, 0, 0));
  const openOwn = () => {
    const mb = f.querySelector('.ngmore'); if (mb) mb.open = true; // (they are what was asked for)
    const L = appDialog({ message: null, label: tr("The remake's own options"), cross: false,
      build(dlg, cw, ch) { const sc = UIEl('div', 'ios-ngown'); sc.style.cssText = `position:absolute;left:${bpt(a * 2)};right:${bpt(a * 2)};top:${bpt(a * 2)};bottom:${bpt(a * 10)}`; sc.append(f); dlg.append(sc); } });
    // (the form's own Create galaxy starts the game from here too: the layer goes with it, as it stayed over the game until 20 Dec 2026)
    const gone = () => L.close();
    const close0 = L.close; L.close = () => { f.removeEventListener('submit', gone); body.append(f); close0(); pull(); };
    f.addEventListener('submit', gone);
    document.body.append(L.scrim); L.scrim.classList.add('ios-gtop');
  };
  // ---- start ----
  pull(); push();
  document.body.append(root);
  const m = cards[sh.value]; bringUp(m); updateGalaxyOf(m);
  requestAnimationFrame(frame);
  f.addEventListener('change', (e) => { if (!e.isTrusted) return; pull(); }); // (the remake's own window changed a field)
  const iv = setInterval(() => { if (!scrim.isConnected) { root.remove(); clearInterval(iv); } }, 200);
}
// -[RadicalResearchLayer initDialog] 0x1000a33ec, radioSelect: 0x1000a37f0, toggleResearch: 0x1000a3790, getSelected 0x1000a3920, doClose: 0x1000a3a60, isResearchAvailable 0x1000a337c and -[RadicalResearchMenuItem
// initWithIndex:isCancel:withMessage:withTarget:withSelector:] 0x1000a4628 (read in the decompile, floats.py and the assembly): shown when the hand holds four programs (the first four set bits of +0x1120). The message is Misc Strings 107, the check
// only; a vertical menu (anchored (0, 0) at (3.75 a80, 3.75 a80), 10 less on an iPhone; the padding 1.25 a88 on an iPad, none on an iPhone, the first item at the top) of an item for each of the four programs and a fifth, Misc 108 ("Don't Cancel
// Any Programs", the cancel item, picked at first). An item is 300 x 50: a picture (report_icon-10, picked report_icon-11; the cancel item's radical_on, picked radical_off) anchored (1, 0.5) at (12 a80 - 4, 25) (18 a80 - 4 on an iPad), its
// word (Arial 16, white, in a box 300 x 25) anchored (0, 0.5) at (12 a80 + 4, 25). A touch picks the item (the others unpicked) with sound 16; the check cancels the picked program (its bit is taken out of the hand) unless it is the fifth.
function openRadicalIOS() {
  const a = A(), G = a.G, RH = HO.rules(G).radicalHand; if (!RH) return false;
  const cards = RH.cards(G, a.me()).slice(0, 4), pad = SCREEN.pad;
  let sel = cards.length; const items = []; // (the cancel item, picked at first: the fifth when the hand holds four)
  const L = appDialog({ message: miscS(107), label: miscS(107), cross: false,
    ok: () => { if (sel < cards.length) { RH.discard(G, a.me(), cards[sel].id); a.save(); } },
    build(dlg, cw, ch, gd) {
      const a80 = gd.a80, padV = pad ? gd.a88 * 1.25 : 0, n = cards.length + 1, h = n * 50 + (n - 1) * padV;
      const menu = UIEl('div', 'ios-radm'); menu.style.cssText = `width:${bpt(300)};height:${bpt(h)}`;
      put(menu, a80 * 3.75, a80 * 3.75 - (pad ? 0 : 10), 0, 0);
      const bx = (pad ? 18 : 12) * a80;
      for (let i = 0; i <= cards.length; i++) {
        const cancel = i === cards.length, it = UIEl('div', 'ios-radi', { style: `top:${bpt(i * (50 + padV))};width:${bpt(300)};height:${bpt(50)}`, role: 'radio' });
        const im = pic(cancel ? 'radical_on' : 'report_icon-10'), imS = pic(cancel ? 'radical_off' : 'report_icon-11');
        // (the app's pictures at their size in points: the files are the @2x ones, 80 x 78, 80 x 80 and 68 x 68 pixels, so half that in points; unsized they were drawn at 80 CSS pixels whatever the scale, and overflowed a phone's 50 point rows)
        for (const [x, w, h] of [[im, cancel ? 34 : 40, cancel ? 34 : 39], [imS, cancel ? 34 : 40, cancel ? 34 : 40]]) { x.style.cssText = `position:absolute;right:${bpt(300 - (bx - 4))};top:50%;transform:translateY(-50%);width:${bpt(w)};height:${bpt(h)}`; it.append(x); }
        const word = UIEl('span', 'ios-bt', { style: `left:${bpt(bx + 4)};top:50%;transform:translateY(-50%);font-size:${bpt(16)};white-space:normal;width:${bpt(300)}` });
        word.textContent = cancel ? miscS(108) : HO.say(G, cards[i].text); it.append(word);
        const show = () => { const on = sel === i; imS.style.display = on ? '' : 'none'; im.style.display = on ? 'none' : ''; it.setAttribute('aria-checked', on ? 'true' : 'false'); };
        it.show = show; items.push(it);
        it.addEventListener('click', (e) => { e.stopPropagation(); sel = i; for (const x of items) x.show(); a.Sound.play(TAP_FILE[16]); });
        menu.append(it);
      }
      for (const x of items) x.show();
      dlg.append(menu);
    } });
  { const ck = L.dlg.querySelector('.ios-bcheck, .ios-gcheck'); if (ck) ck.dataset.timed = 1; } // (5.0.5's and 4.0.5's rules press it after their time: rs.okAfter)
  L.scrim.classList.add('ios-gtop'); document.body.append(L.scrim);
  return L;
}
// -[RankLevelDialogLayer initDialog] 0x1000b8b78 and doClose: 0x1000b90ec (read in the decompile, floats.py and the assembly): the message Misc Strings 73, the check and the cross; the rank's sentence (template 23 with the rank's
// name, Arial a58 = 16, 24 on an iPad) centred, its top 10 a80 under the top; Misc 74 centred under it; a text field (CCTextField 250 x 32, Arial a58, white; at most 11 letters) centred under that, over a border node (254 x 34, 0x5a1c18
// with a white border, 2 left and 1 under the field); the rank's picture (NN.jpg, 540 x 405) at a88 x 0.125 x 0.45 at (10, 10). The check: an empty name keeps none and closes; a name the game has already (alert) stays open; else it is kept.
function openRankIOS(i, then, h) {
  const R = HO.DATA.ranks[i], NS = h.NS, pad = SCREEN.pad;
  let inp = null, closed = false;
  const fin = () => { if (!closed) { closed = true; if (then) then(); } };
  const L = appDialog({ message: miscS(73), label: miscS(73),
    guard: () => { const n = inp.value.trim().slice(0, 11); if (n && h.taken(n)) { const sc = appMessage(NS.taken.replace('%s', n)); sc.classList.add('ios-gtop'); document.body.append(sc); inp.select(); return false; } if (n) h.keep(n); return true; },
    build(dlg, cw, ch, gd) {
      const fs = gd.a58, lh = Math.ceil(fs * ARIAL_LINE), a88 = gd.a88;
      const y1 = ch - gd.a80 * 10, y2 = y1 - lh, y3 = y2 - lh;
      dlg.append(bLabel(fillT(own0() ? tmplS(23) : tr0(tmplS(23)), R[0]), fs, cw / 2, y1, 0.5, 1, '#fff'), bLabel(own0() ? miscS(74).replace(/\s+$/, '') : tr0(miscS(74).replace(/\s+$/, '')), fs, cw / 2, y2, 0.5, 1, '#fff'));
      const bd = UIEl('div', 'ios-rkbd'); bd.style.cssText = `width:${bpt(254)};height:${bpt(34)}`; dlg.append(put(bd, cw / 2 - 125 - 2, y3 - 32 - 1, 0, 0));
      inp = UIEl('input', 'ios-rkin', { type: 'text', maxlength: '11', autocomplete: 'off', 'aria-label': tr0('Star name'), style: `width:${bpt(250)};height:${bpt(32)};font-size:${bpt(fs)}` });
      dlg.append(put(inp, cw / 2 - 125, y3 - 32, 0, 0));
      const im = UIEl('img', 'ios-rkpic', { src: h.jpg || '', alt: '' }), k = a88 * 0.125 * 0.45;
      im.style.cssText = `width:${bpt(540 * k)};height:${bpt(405 * k)}`; dlg.append(put(im, 10, 10, 0, 0));
    } });
  const close0 = L.close; L.close = () => { close0(); fin(); };
  L.scrim.classList.add('ios-gtop'); document.body.append(L.scrim);
  setTimeout(() => { if (inp) inp.focus(); }, 50);
  return true;
}
const own0 = () => /^(fr|tr)$/.test(uiLang());
const tr0 = (x) => (window.HOUI ? HOUI.tr(x) : x);
function appMessage(text, onOk) {
  const L = appDialog({ message: text, ok: onOk, cross: !!onOk });
  return L.scrim;
}
// a touch label: the text white, at (x, y) by its anchor, in the dialog's points (CCLabelTTF, Arial)
const dlabel = (text, size, x, y, ax, ay) => bLabel(text, size, x, y, ax, ay, '#fff');
// the app's number the way a CCLabelTTF is sized
const labelW = (text, size) => textW(String(text), size);
// -[DipIntoSavingsDialogLayer initDialog] 0x1000a7d74, valueChanged:tag: 0x1000a8438, doClose: 0x1000a8354 (layout read with tools/floats.py and the assembly): the message Misc Strings 78; Misc 79 and 80
// (Arial a58 = 16, 24 on an iPad) centred, their tops 10 a88 and 13.75 a88 under the top; Misc 81 (a38 = 10, 12) 18.75 a88 under the top; a CCSliderDeluxe 50 a88 wide (the slider:enableScale: is
// 300 on an iPhone) centred with its bottom 17.5 a88 up, set to percent / 30; the percent ("%ld%%", sprintf Template 27, Arial a18) centred 24 (a30) above its top; "0%", "15%", "30%" (a38) centred
// 2 a88 inside each end and 12 (2 a88) under its bottom. The slider's value is (int)(value x 30); the check keeps it (0 to 100) in the player (+0x5c); above 0 the Savings bar is given up (the ruleset's dipSet)
function openDipIOS() {
  const a = A(), G = a.G, p = a.me(), rs = HO.rules(G);
  let percent = p.dip || 0;
  const L = appDialog({ message: miscS(78), label: miscS(78),
    build(dlg, cw, ch, gd) {
      const q1 = dlabel(miscS(79), gd.a58, cw / 2, ch - gd.a88 * 10, 0.5, 1), q2 = dlabel(miscS(80), gd.a58, cw / 2, ch - gd.a88 * 13.75, 0.5, 1);
      const note = dlabel(miscS(81), gd.a38, cw / 2, ch - gd.a88 * 18.75, 0.5, 1);
      const sw = gd.a88 * 50, sy = gd.a88 * 17.5;
      const pctText = (v) => fillT(tmplS(27), v);
      const pl = dlabel(pctText(percent), gd.a18, cw / 2, sy + 19 + gd.a30, 0.5, 0.5);
      const sl = ccSlider(sw, (f) => { percent = Math.trunc(Math.fround(Math.fround(f) * 30)); pl.textContent = pctText(percent); });
      sl.set(percent / 30);
      dlg.append(q1, q2, note, put(sl.el, cw / 2, sy, 0.5, 0), pl);
      const inset = sw / 2 - gd.a88 * 2, ly = sy - gd.a88 * 2;
      dlg.append(dlabel(pctText(0), gd.a38, cw / 2 - inset, ly, 0.5, 0.5), dlabel(pctText(15), gd.a38, cw / 2, ly, 0.5, 0.5), dlabel(pctText(30), gd.a38, cw / 2 + inset, ly, 0.5, 0.5));
    },
    ok() {
      const v = percent > 100 ? 100 : percent < 0 ? 0 : percent;
      if ((p.dip || 0) !== v) { if (rs.dipSet) rs.dipSet(G, p, v); else p.dip = v; a.renderPanel(); a.draw(); a.save(); }
    } });
  return L;
}
// -[GiveDialogLayer initDialog] 0x1000a8678, +give 0x1000a8568, valueChanged:tag: 0x1000a9140, generatePlayerToggle 0x1000a92b4, doClose: 0x1000a8ff4 (the layout from tools/floats.py and the assembly; y up, a88 6 on an iPhone, 8 on an iPad):
// the message Misc Strings 75 with the check and the cross; label A (Misc 76, Arial 16) anchored (1, 0.5) at (18.75 a88, H - 12 a88) (centerTopInParent: the padding is of the top edge), the player toggle (a CCMenuItemToggle of
// CCMenuItemFonts, Arial, one for each other player who is out of the game no longer: tap for the next; it starts at the last one given to, else the first) centred at (27 a88, A's y); label B (Misc 77) 8 a88 under A and label C
// (Misc 23) 8 a88 under B, the same x; under each a CCSliderDeluxe (41.6 a88 wide, 19 high, anchored at its bottom left) at (25 a88, label y - 2 a88), with the value 0 (Arial a38) 2 a88 inside its left end and its most (the money formatted
// with its sign, the metal as a number) 2 a88 inside the right end, 2 a88 under it; and over its middle, a30 above its top, the amount (Arial a58, money at tag 1: the player's money x the slider's value as an int, metal at tag 2). The check
// gives (the app records the gift and takes the money and metal: it counts toward the three a turn even when empty), sound 8; with three gifts already made Alert Strings 6 is shown instead, with nobody to give to Alert Strings 7.
function openGiveIOS() {
  const a = A(), G = a.G, p = a.me(), out = (q) => !q.alive || q.surrendered;
  if ((p.giftsThisTurn || 0) >= 3) { appMessage(alertS(6)); return true; }
  const can = G.players.filter(q => q.id !== a.ME && !out(q));
  if (!can.length) { appMessage(alertS(7)); return true; }
  let pick = Math.max(0, can.findIndex(q => q.id === p.giveTo)), mAmt = 0, xAmt = 0;
  const have = Math.max(0, p.savings), hasM = Math.max(0, p.metal);
  const L = appDialog({ message: miscS(75), label: miscS(75),
    build(dlg, cw, ch, gd) {
      const a88 = gd.a88, yA = ch - 12 * a88, yB = yA - 8 * a88, yC = yB - 8 * a88, sw = a88 * 41.6, sx = a88 * 25, SH = 19;
      dlg.append(dlabel(miscS(76), 16, a88 * 18.75, yA, 1, 0.5), dlabel(miscS(77), 16, a88 * 18.75, yB, 1, 0.5), dlabel(miscS(23), 16, a88 * 18.75, yC, 1, 0.5));
      const tg = UIEl('button', 'ios-gtoggle', { type: 'button', translate: 'no', style: `font-size:${bpt(ccFontG === G ? 16 : gd.a30)}` }); tg.textContent = can[pick].name;
      tg.addEventListener('click', (e) => { e.stopPropagation(); pick = (pick + 1) % can.length; tg.textContent = can[pick].name; });
      dlg.append(put(tg, a88 * 27, yA, 0.5, 0.5));
      const row = (y, have0, tag, text, maxText, set) => {
        const sy = y - 2 * a88, lab = dlabel(text, gd.a58, sx + sw / 2, sy + SH + gd.a30, 0.5, 0.5);
        const sl = ccSlider(sw, (f) => { set(Math.trunc(Math.fround(Math.fround(have0) * Math.fround(f))), lab); }); sl.set(0);
        dlg.append(put(sl.el, sx, sy, 0, 0), lab, dlabel(text0(tag), gd.a38, sx + 2 * a88, sy - 2 * a88, 0.5, 0.5), dlabel(maxText, gd.a38, sx + sw - 2 * a88, sy - 2 * a88, 0.5, 0.5));
      };
      const text0 = (tag) => tag === 1 ? bnum(0, true) : '0';
      // (the most in full, Jake's iOS shot 012: "$257,180", "33,359"; bnum's short form, "$250K", was the remake's)
      row(yB, have, 1, bnum(0, true), a.money(have), (v, lab) => { mAmt = v; lab.textContent = bnum(v, true); });
      row(yC, hasM, 2, '0', a.fmt(hasM), (v, lab) => { xAmt = v; lab.textContent = bnum(v, false); });
    },
    ok() {
      const to = can[pick].id, r = HO.give(G, a.ME, to, mAmt, xAmt);
      if (r === 'ok') { p.giveTo = to; a.Sound.play(TAP_FILE[8]); a.renderPanel(); a.save(); }
    } });
  return true;
}
// -[ArmageddonLayer setup] 0x1000a4acc, toggleArmageddon 0x1000a4f30, doClose: 0x1000a4fcc, reallyArmageddon 0x1000a5230 / cancelArmageddon 0x1000a5274: the message Misc Strings 102; Misc 103 (Arial a58) in a
// box (width - 80) x (height - 200), left aligned, its top 8.75 a88 under the top, centred; a CCMenuItemToggle of armageddon_off / armageddon_on (110 points square, each item scaled 0.125 a88 = 0.75) in a menu
// at (6.25 a88, 8.75 a88) anchored at its bottom left; to its right (menu left + width + 5 a88) and centred on its height, Misc 104 "Off" / 105 "On" (Arial a18). Choosing the check with a changed choice asks
// first (a message with the check and the cross; the layer has closed): Alert Strings 4 for turning it on, 5 for turning it off (the check calls reallyArmageddon / cancelArmageddon: both set the player's
// flag, +0x1118, to the choice); with the choice unchanged nothing is asked
function openArmageddonIOS(own) { // (own: a ruleset other than the app's decides what the check does; see openArmageddonRemake)
  const a = A(), G = a.G;
  let wants = !!a.me().armageddon;
  const L = appDialog({ message: miscS(102), label: miscS(102),
    build(dlg, cw, ch, gd) {
      const desc = UIEl('div', 'ios-bt ios-bwrap', { style: `width:${bpt(cw - 80)};font-size:${bpt(gd.a58)};text-align:left` }); desc.textContent = miscS(103);
      dlg.append(put(desc, cw / 2, ch - gd.a88 * 8.75, 0.5, 1));
      const mx = gd.a88 * 6.25, my = gd.a88 * 8.75, sz = 110, ks = gd.a88 * 0.125;
      const img = UIEl('button', 'ios-bmi ios-barm', { type: 'button', 'aria-label': miscS(102), style: `width:${bpt(sz)};height:${bpt(sz)}` });
      const word = dlabel(miscS(wants ? 105 : 104), gd.a18, mx + sz + gd.a88 * 5, my + sz / 2, 0, 0.5);
      const show = () => { img.replaceChildren(pic(wants ? 'armageddon_on' : 'armageddon_off')); img.firstChild.style.cssText = `width:${bpt(sz * ks)};height:${bpt(sz * ks)}`; word.textContent = miscS(wants ? 105 : 104); };
      img.addEventListener('click', (e) => { e.stopPropagation(); wants = !wants; show(); });
      show();
      dlg.append(put(img, mx, my, 0, 0), word);
    },
    ok() {
      if (wants === !!a.me().armageddon) return;
      if (own) { own(wants); return; }
      const apply = () => { HO.setArmageddon(G, a.ME, wants); a.renderPanel(); a.draw(); a.save(); };
      appMessage(alertS(wants ? 4 : 5), apply);
    } });
  return L;
}
// -[ScrapShipTypesLayer initDialog] 0x1000a3b40, addShipMenu:player: 0x1000a3d8c, doClose: 0x1000a3e84, shipSelected: 0x1000a3e48; ScrapShipMenuItem init 0x1000a404c, draw 0x1000a4338: the message Misc Strings 106; a
// scrolling list (CCMenuAdvanced) from 10 a88 under the top to 10 a88 above the bottom, its items 15 apart from the top; each item scaled 0.8: the ship's picture (ShipNode) and, 4 further (a80) and centred
// on it, two Arial 16 lines 4 apart: the type's name and "Number in Existence: %d" (sprintf Template 26); a tap flips the item's scrapped mark, drawn as a red (221, 8, 6) cross over the item (GL lines one pixel
// wide from corner to corner). The check writes the marks to the ship types (the remake's mark: flagScrapDesign, kept to the end of the turn)
function openScrapIOS(own) { // (own: a ruleset other than the app's; see openScrapRemake)
  const a = A(), G = a.G, p = a.me(), rs = HO.rules(G);
  const types = p.designs.filter(d => !d.scrapped);
  const count = {}; for (const f of G.fleets) if (f.owner === a.ME) for (const k in f.ships) count[k] = (count[k] || 0) + f.ships[k];
  const want = new Map(types.map(d => [d.id, !!d.scrap301]));
  const L = appDialog({ message: miscS(106), label: miscS(106),
    build(dlg, cw, ch, gd) {
      const list = UIEl('div', 'ios-scl', { style: `top:${bpt(gd.a88 * 10)};bottom:${bpt(gd.a88 * 10)}` });
      for (const d of types) {
        const cv = a.IMG && HOTHEME.shipPic(d, a.IMG), sw = cv ? cv.width : 0, sh = cv ? cv.height : 0;
        // the type's words: FUN_1000358c8 (the type, no count, mine): "%s (%d/%d) %s", the name, Weapons / Shields and the class, cut to 39 (Jake's shot 013: "Stopper (2/2) Satellite"; the remake had the name alone)
        const t1 = `${d.name} (${d.W}/${d.S}) ${rtr(CLASS_NAMES[Math.max(0, classOf(d.type))])}`.slice(0, 39), t2 = fillT(tmplS(26), count[d.id] || 0), tw = Math.max(labelW(t1, 16), labelW(t2, 16));
        const w = sw + gd.a80 + tw, h = Math.max(sh, 16 * ARIAL_LINE * 2 + gd.a80);
        const item = UIEl('button', 'ios-scitem', { type: 'button', style: `width:${bpt(w * 0.8)};height:${bpt(h * 0.8)}` });
        const inner = UIEl('div', 'ios-scin', { style: `width:${bpt(w)};height:${bpt(h)};transform:scale(0.8)` });
        if (cv) { cv.style.cssText = `width:${bpt(sw)};height:${bpt(sh)};flex:none`; inner.append(cv); }
        const tx = UIEl('div', 'ios-sctx', { style: `margin-left:${bpt(gd.a80)}` }, UIEl('span', null, { translate: 'no' }), UIEl('span'));
        tx.children[0].textContent = t1; tx.children[1].textContent = t2; tx.style.gap = bpt(gd.a80);
        inner.append(tx);
        const cross = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        cross.setAttribute('class', 'ios-sccross'); cross.setAttribute('viewBox', `0 0 ${w} ${h}`); cross.setAttribute('preserveAspectRatio', 'none');
        cross.innerHTML = `<path d="M0 0L${w} ${h}M0 ${h}L${w} 0" stroke="rgb(221,8,6)" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"/>`;
        inner.append(cross);
        const mark = () => { item.classList.toggle('scrapped', want.get(d.id)); };
        item.addEventListener('click', (e) => { e.stopPropagation(); want.set(d.id, !want.get(d.id)); mark(); });
        mark();
        item.append(inner); list.append(item);
      }
      dlg.append(list);
    },
    ok() {
      if (own) { own(types.filter(d => want.get(d.id)), count); return; }
      for (const d of types) if (want.get(d.id) !== !!d.scrap301) rs.flagScrapDesign(G, p, d, 'command');
      a.renderPanel(); a.draw(); a.save();
    } });
  return L;
}
// ---------------------------------------------------------------------------
// REMAKE-ONLY CONTROLS (docs/archive/brief-restyle-ios.md; docs/ios-findings.md, "Remake-only controls to restyle").
// What a ruleset other than iOS and Android has and the iOS and Android apps never had, drawn as the app draws its dialogs: the DialogLayerSprite
// (`appDialog`), the check and cross, Arial in white, the name to tap (a CCMenuItemToggle), CCSliderDeluxe sliders, the scrolling list of the Scrap
// Ship Types screen. THEY ARE THE REMAKE'S OWN: the app has no original (the page marks each with `data-remake` and the class `ios-remake`).
// Never reached with the iOS or Android rules (`window()` checks): those keep the app's own screens as they are. The words are the ruleset's own
// (its giveWindow, cannedChat and windowWords), through the interface language table; the app's own words where a ruleset has none.
// ---------------------------------------------------------------------------
const rtr = (x) => (window.HOUI ? HOUI.tr(x) : x);
// the classic windows the skin dresses rather than rebuilds (a list of rows the page builds, in the page's own words and code): `window()` names the one about to open, the page's
// modal() calls `dress` with it (the hook is js/skins/classic/ui.js, modal()), and the CSS (.win.ios-remake) draws it in the app's dialog look
const DRESSED = ['temps'];
let dressNext = null;
function remakeOwn(L, key) { dressNext = null; L.dlg.classList.add('ios-remake'); L.dlg.setAttribute('data-remake', key); L.scrim.setAttribute('data-remake', key); return L; }
// a label that is kept inside the room it has (a ruleset's own words are longer than the app's "Recipient:")
// (one line while it fits; else it is wrapped in the room, right-aligned against the sliders, as the app's Give wraps nothing because its words are short)
function fitLabel(text, size, room, x, y, ax, ay) {
  if (textW(text, size) <= room) return dlabel(text, size, x, y, ax, ay);
  const e = UIEl('span', 'ios-bt ios-bwrap', { style: `width:${bpt(room)};font-size:${bpt(size)};text-align:right;color:#fff` }); e.textContent = text;
  return put(e, x, y, ax, ay);
}
// the name to tap: each tap goes to the next of the items (the app's player toggle, `generatePlayerToggle` 0x1000a92b4)
function nameToggle(gd, items, pick, onPick, size) {
  const tg = UIEl('button', 'ios-gtoggle', { type: 'button', translate: 'no', style: `font-size:${bpt(size || gd.a58)}` });
  const show = () => { tg.textContent = items[pick].name; };
  tg.addEventListener('click', (e) => { e.stopPropagation(); pick = (pick + 1) % items.length; show(); onPick(pick); });
  show();
  return tg;
}
// a list to choose one line from: the Scrap Ship Types list's scroller, a row outlined in the app's blue (0x393cd6, as Organize Fleets outlines) while chosen
function chooseList(gd, lines, pick, onPick, top, bottom, side) {
  const list = UIEl('div', 'ios-scl ios-rlist', { role: 'listbox', style: `top:${bpt(top)};bottom:${bpt(bottom)};left:${bpt(side)};right:${bpt(side)};gap:${bpt(gd.a80)}` });
  const rows = lines.map((t, i) => {
    const r = UIEl('button', 'ios-ritem', { type: 'button', role: 'option', style: `font-size:${bpt(gd.a58)}` }); r.textContent = t;
    r.addEventListener('click', (e) => { e.stopPropagation(); pick = i; mark(); onPick(i); });
    list.append(r); return r;
  });
  const mark = () => rows.forEach((r, i) => { r.classList.toggle('on', i === pick); r.setAttribute('aria-selected', i === pick ? 'true' : 'false'); });
  mark();
  return list;
}
// Give Money/Metal for a ruleset with its own give window (5.0.5, the Palm, 3.0.1, 4.0.5 and Mac 4.0.5's grid), or none (DOS 2.0, Claude, Gemini): the app's Give screen
// (openGiveIOS' layout) with the ruleset's limits (3 gifts a turn, the Palm's steps, who is listed and in what order) and words (rs.giveWindow). The classic window's amounts:
// the Palm moves in rs.giveWindow.steps and takes the whole stock at the top, the rest one unit at a time (the app's slider is a fraction of 10,000)
function openGiveRemake() {
  const a = A(), G = a.G, p = a.me(), rs = HO.rules(G), out = (q) => !q.alive || q.surrendered;
  const W = rs.giveWindow || { style: '505', title: 'Give money or metal', recipient: 'Give to', money: 'Money', metal: 'Metal' };
  const say = (x, d) => HO.say(G, x || d);
  if ((p.giftsThisTurn || 0) >= 3) { appMessage(say(W.limit || HO.DATA.alerts[5], 'Sorry, but you may only give 3 gifts per turn.')); return true; }
  const can = (W.order ? W.order(G) : G.players).filter(q => q.id !== a.ME && !out(q));
  if (!can.length) { appMessage(say(W.none || HO.DATA.alerts[6], 'Sorry, but there is no one else alive to give or send something to.')); return true; }
  let pick = Math.max(0, can.findIndex(q => q.id === (W.remember ? p[W.remember] : null))), mAmt = 0, xAmt = 0;
  const have = Math.max(0, p.savings), hasM = Math.max(0, p.metal), palm = W.style === 'palm';
  const range = (H) => palm ? W.steps : H, amtOf = (H, v) => palm ? (v >= W.steps ? H : v <= 0 ? 0 : Math.trunc(H / W.steps) * v) : v;
  const title = rtr(W.title || miscS(75)), who = rtr(W.recipient || W.to); // (3.0.1's and 4.0.5's window has no title and calls the recipient's list "Give Stuff To:": the app's own title stands in)
  const L = appDialog({ message: title, label: title,
    build(dlg, cw, ch, gd) {
      const a88 = gd.a88, yA = ch - 12 * a88, yB = yA - 8 * a88, yC = yB - 8 * a88, sw = a88 * 41.6, sx = a88 * 25, SH = 19, room = a88 * 18.75 - gd.a80;
      dlg.append(fitLabel(who, 16, room, a88 * 18.75, yA, 1, 0.5), fitLabel(rtr(W.money), 16, room, a88 * 18.75, yB, 1, 0.5), fitLabel(rtr(W.metal), 16, room, a88 * 18.75, yC, 1, 0.5));
      dlg.append(put(nameToggle(gd, can, pick, (i) => { pick = i; }), a88 * 27, yA, 0.5, 0.5));
      const row = (y, H, zero, maxText, set) => {
        const sy = y - 2 * a88, lab = dlabel(zero, gd.a58, sx + sw / 2, sy + SH + gd.a30, 0.5, 0.5);
        const sl = ccSlider(sw, (f) => set(amtOf(H, Math.round(Math.fround(f) * range(H))), lab)); sl.set(0);
        if (H <= 0) sl.el.classList.add('off');
        dlg.append(put(sl.el, sx, sy, 0, 0), lab, dlabel(zero, gd.a38, sx + 2 * a88, sy - 2 * a88, 0.5, 0.5), dlabel(maxText, gd.a38, sx + sw - 2 * a88, sy - 2 * a88, 0.5, 0.5));
      };
      row(yB, have, bnum(0, true), bnum(have, true), (v, lab) => { mAmt = v; lab.textContent = bnum(v, true); });
      row(yC, hasM, '0', bnum(hasM, false), (v, lab) => { xAmt = v; lab.textContent = bnum(v, false); });
    },
    ok() {
      if (W.style === 'grid' && !(mAmt > 0 || xAmt > 0)) return; // (that window with nothing to give just closes)
      const to = can[pick].id, r = HO.give(G, a.ME, to, mAmt, xAmt);
      if (r === 'limit') { appMessage(say(W.limit || HO.DATA.alerts[5], 'Sorry, but you may only give 3 gifts per turn.')); return; }
      if (r === 'ok') { if (W.remember) p[W.remember] = to; a.Sound.play(TAP_FILE[8]); a.renderPanel(); a.save(); }
    } });
  remakeOwn(L, 'give');
  return true;
}
// Send a message, for the rulesets whose window is a choice of who and what (rs.cannedChat style 'popup': 5.0.5 and the Palm) and those that have the plain eight lines
// (HO.sendChat). 2.0's, 3.0.1's and 4.0.5's columns of questions (style 'steps') stay the classic window's (listed in the HANDOFF).
function openChatRemake() {
  const a = A(), G = a.G, rs = HO.rules(G), C = rs.cannedChat, me = a.me();
  if (C && C.style !== 'popup') return openChatStepsRemake(C);
  const none = HO.DATA.alerts[6] || 'There is no one else to send something to.';
  let tos, lines, prompts, title;
  if (C) {
    tos = C.to(G, a.ME).filter(o => !o[2]).map(o => ({ id: o[0], name: o[1] })); lines = C.lines.slice(); prompts = C.prompts; title = C.title;
  } else {
    tos = a.others().map(q => ({ id: q.id, name: q.name })); lines = ['Thank You!', 'Sorry!', '#!$@*$&@•™!', 'I need money.', 'I need metal.', 'I like you.', 'I hate you.', 'Let’s be allies.']; prompts = ['Send to', 'Say']; title = 'Send a message';
  }
  if (!tos.length) { appMessage(HO.say(G, none)); return true; }
  let pick = Math.max(0, tos.findIndex(o => C && C.remember && o.id === me.chatTo)), say = 0;
  const L = appDialog({ message: rtr(title), label: rtr(title),
    build(dlg, cw, ch, gd) {
      const a88 = gd.a88, yA = ch - 12 * a88, yB = yA - 8 * a88, room = a88 * 18.75 - gd.a80;
      dlg.append(fitLabel(rtr(String(prompts[0]).replace('\n', ' ')), 16, room, a88 * 18.75, yA, 1, 0.5), put(nameToggle(gd, tos, pick, (i) => { pick = i; }), a88 * 27, yA, 0.5, 0.5));
      dlg.append(fitLabel(rtr(String(prompts[1]).replace('\n', ' ')), 16, room, a88 * 18.75, yB, 1, 0.5));
      dlg.append(chooseList(gd, lines.map(rtr), 0, (i) => { say = i; }, ch - yB + gd.a88 * 3, 44 + gd.a80 * 3, a88 * 21));
    },
    ok() {
      const to = tos[pick].id, r = C ? HO.sendCanned(G, a.ME, C.make(G, a.ME, to, say)) : HO.sendChat(G, a.ME, to, lines[say]);
      if (r === 'limit') { const n = typeof rs.chatLimit === 'function' ? rs.chatLimit(G) : rs.chatLimit; appMessage(n === 10 || n == null ? 'Sorry, you can only send ten messages per turn.' : `You have sent the ${n} messages you may send this turn.`); return; }
      if (C ? r !== 'ok' : false) return; // (a canned message that was not sent)
      if (C && C.remember) me.chatTo = to;
      a.Sound.play(TAP_FILE[8]); a.save();
    } });
  remakeOwn(L, 'chat');
  return true;
}
// Send Message of 2.0, 3.0.1 and 4.0.5 (rs.cannedChat 'steps'): the original filled columns one after another, to whom, saying what, then what the message needs (a star, a player, a line of
// text, or 2.0's "About What?" and "Which One?"). One scrolling page in the app's dialog: a name to tap for each choice, the lines in the chosen-row list, a text field in the Build screen's
// name box for a line of text; what the message still needs is asked as the chosen line changes. The check sends it (nothing is sent while a choice has nothing to choose from).
function openChatStepsRemake(C) {
  const a = A(), G = a.G, me = a.me(), tos = C.to(G, a.ME).filter(o => !o[2]).map(o => ({ id: o[0], name: o[1] }));
  if (!tos.length) { appMessage(HO.say(G, HO.DATA.alerts[6] || 'There is no one else to send something to.')); return true; }
  const title = rtr(C.title || 'Send a message'), val = (v) => /^\d+$/.test(String(v)) ? +v : v;
  let to = 0, say = 0, about = 0, vals = [], text = '';
  const L = appDialog({ message: title, label: title,
    build(dlg, cw, ch, gd) {
      const page = UIEl('div', 'ios-scl ios-rlist ios-rsteps', { style: `top:${bpt(ownTop({ title }, cw, gd))};bottom:${bpt(ownBottom(gd))};left:${bpt(gd.a88 * 3)};right:${bpt(gd.a88 * 3)};flex-direction:row;align-items:flex-start;gap:${bpt(gd.a80 * 4)}` }); // (two columns: to whom and saying what; what that needs beside them, in sight without scrolling: 1 Jan 2027)
      const left = UIEl('div', 'ios-rcol', { style: `flex:1 1 0;min-width:0;gap:${bpt(gd.a80)}` }), room = ch - ownTop({ title }, cw, gd) - ownBottom(gd) - gd.a58 * 4.2 - gd.a80 * 2;
      const label = (s) => { const e = UIEl('div', 'ios-bt ios-rlab', { style: `font-size:${bpt(gd.a58)}` }); e.textContent = rtr(String(s).replace('\n', ' ')); return e; };
      const rowOf = (s, node) => UIEl('div', 'ios-rcol', null, label(s), node);
      const toggle = (items, cur, set) => nameToggle(gd, items, cur, set, gd.a58);
      const parts = UIEl('div', 'ios-rcol', { style: 'flex:1 1 0;min-width:0' });
      const build = () => {
        parts.replaceChildren(); vals = [];
        let kind = null, aboutBox = null;
        for (const [prompt, k, opts] of C.actions[say].parts) {
          if (k === 'text') { const inp = UIEl('input', 'ios-rtext', { type: 'text', maxlength: String(opts || 24), autocomplete: 'off', spellcheck: 'false', 'aria-label': rtr(prompt), style: `font-size:${bpt(gd.a58)}` }); inp.addEventListener('input', () => { text = inp.value; }); text = ''; parts.append(rowOf(prompt, inp)); vals.push({ k, get: () => null }); }
          else if (k === 'about') { kind = opts; const items = opts.map((o, i) => ({ id: i, name: o[0] })); about = 0; parts.append(rowOf(prompt, toggle(items, 0, (i) => { about = i; refreshWhich(); }))); vals.push({ k, get: () => about }); }
          else if (k === 'which') { const holder = UIEl('span'); parts.append(rowOf(prompt, holder)); const slot = { k, holder, kind, pick: 0, items: [] }; vals.push({ k, slot, get: () => (slot.items[slot.pick] || {}).id }); aboutBox = slot; }
          else { const items = C.list(G, a.ME, k, a.UI.sel).map(o => ({ id: o[0], name: o[1] })); const slot = { pick: 0, items }; parts.append(rowOf(prompt, items.length ? toggle(items, 0, (i) => { slot.pick = i; }) : UIEl('span', 'ios-bt ios-rnone', null, '–'))); vals.push({ k, get: () => (items[slot.pick] || {}).id }); }
        }
        function refreshWhich() {
          const w = vals.find(x => x.k === 'which'); if (!w) return;
          const s = w.slot; s.items = C.list(G, a.ME, s.kind[about][1], a.UI.sel).map(o => ({ id: o[0], name: o[1] })); s.pick = 0;
          s.holder.replaceChildren(s.items.length ? toggle(s.items, 0, (i) => { s.pick = i; }) : UIEl('span', 'ios-bt ios-rnone', null, '–'));
        }
        refreshWhich();
      };
      left.append(rowOf(C.prompts[0], toggle(tos, 0, (i) => { to = i; })));
      left.append(rowOf(C.prompts[1], chooseList(gd, C.actions.map(x => rtr(x.label)), 0, (i) => { say = i; build(); }, 0, 0, 0)));
      left.lastChild.lastChild.style.cssText = `position:static;max-height:${bpt(room)};overflow-y:auto;display:flex;flex-direction:column;gap:${bpt(gd.a80)}`;
      page.append(left, parts); dlg.append(page); build();
    },
    ok() {
      const v = vals.map(x => x.k === 'text' ? null : val(x.get()));
      if (vals.some((x, i) => x.k !== 'text' && (v[i] === undefined || v[i] === ''))) { appMessage(HO.say(G, HO.DATA.alerts[6] || 'There is nothing to choose for that message.')); return; }
      if (vals.some(x => x.k === 'text')) v.text = text;
      const r = HO.sendCanned(G, a.ME, C.make(G, a.ME, val(tos[to].id), say, v));
      if (r === 'limit') { const n = typeof HO.rules(G).chatLimit === 'function' ? HO.rules(G).chatLimit(G) : HO.rules(G).chatLimit; appMessage(n === 10 || n == null ? 'Sorry, you can only send ten messages per turn.' : `You have sent the ${n} messages you may send this turn.`); return; }
      if (r === 'ok') { a.Sound.play(TAP_FILE[8]); a.save(); }
    } });
  remakeOwn(L, 'chat');
  return true;
}
// Surrender: 5.0.5's and the Palm's window (rs.windowWords.surrender: who to surrender to, or No One; the check the first time asks Alert 2 first; the cross while surrendering
// takes it back) and the other rulesets' (a name to tap, then the question). The commands are not the app's (its rules have none: surrenderCommand false).
function openSurrenderRemake() {
  const a = A(), G = a.G, p = a.me(), rs = HO.rules(G), W = a.winWords('surrender'), cur = p.surrenderTo, say = (i, d) => HO.say(G, HO.DATA.alerts[i] || d);
  const set = (to) => { HO.surrender(G, a.ME, to); a.save(); a.renderPanel(); };
  if (!W && cur != null) { appMessage(rtr('You are surrendering at the end of this turn. Take it back?'), () => { HO.surrender(G, a.ME, null); a.save(); }); return true; }
  const can = G.players.filter(q => q.id !== a.ME && q.alive && !q.surrendered);
  if (!W && !can.length) { appMessage(say(6, 'There is no one else to send something to.')); return true; }
  const noOne = W ? W.noOne : 'No one', items = can.map(q => ({ id: q.id, name: q.name })).concat([{ id: -1, name: rtr(noOne) }]);
  let pick = cur != null && cur !== -1 ? Math.max(0, items.findIndex(o => o.id === cur)) : items.length - 1;
  const text = W ? W.text : say(1, 'Do you really want to surrender?');
  const L = appDialog({ message: rtr(W ? W.title : 'Surrender'), label: rtr(W ? W.title : 'Surrender'), cross: true,
    build(dlg, cw, ch, gd) {
      const q = UIEl('div', 'ios-bt ios-bwrap', { style: `width:${bpt(cw - 80)};font-size:${bpt(gd.a58)};white-space:normal;text-align:center` }); q.textContent = rtr(text);
      dlg.append(put(q, cw / 2, ch - gd.a88 * 12, 0.5, 1));
      dlg.append(put(nameToggle(gd, items, pick, (i) => { pick = i; }, gd.a30), cw / 2, ch - gd.a88 * 30, 0.5, 0.5));
      if (!W) { const n = UIEl('div', 'ios-bt ios-bwrap', { style: `width:${bpt(cw - 80)};font-size:${bpt(gd.a38 + 2)};white-space:normal;text-align:center` }); n.textContent = rtr('Your fleets are dismantled. Whoever you surrender to gets your savings, your metal, and your planets.'); dlg.append(put(n, cw / 2, gd.a80 * 4 + 44, 0.5, 0)); }
    },
    ok() {
      const to = items[pick].id;
      if (W) { if (cur == null) appMessage(say(1, 'Do you really want to surrender?'), () => set(to)); else if (to !== cur) set(to); return; }
      if (to === -1) return; // (no one: nothing to do)
      set(to); a.toast(rtr('You will surrender at the end of this turn.'));
    } });
  if (W && cur != null) L.bx.addEventListener('click', (e) => { e.stopImmediatePropagation(); L.close(); set(null); a.toast(say(2, 'You are no longer surrendering to anyone.')); }, true); // (Cancel while surrendering takes it back)
  remakeOwn(L, 'surrender');
  return true;
}
// Fix Spending (rs.fixSpending: 1.2, 2.0, 3.0.1): the original put each step's line in the map window's bubble and a click on it took the next step. Here the line is the dialog's
// message, the check takes the next step (the bubble's click) and the cross leaves it (the classic window's Done)
function openFixRemake() {
  const a = A(), G = a.G, FS = HO.rules(G).fixSpending; if (!FS) return false;
  let cur = -1, L = null;
  const step = () => {
    const r = FS.next(G, a.me(), cur); cur = r.cur; a.renderPanel(); a.save();
    if (r.text == null) { if (L) L.close(); return; }
    if (L) L.msg.textContent = r.text.indexOf('{') >= 0 ? HO.trSuffixes(r.text) : r.text;
  };
  L = appDialog({ message: '', label: rtr('Fix Spending'), cross: true, guard() { step(); return false; } });
  remakeOwn(L, 'fixspending');
  step();
  return true;
}
// Dip Into Savings for a ruleset with the command (5.0.5, the Palm, 3.0.1, 4.0.5, Mac 4.0.5, DOS, Claude, Gemini): the app's Dip screen (openDipIOS' layout: the question, the slider
// with its three marks, the percent over it) on the ruleset's own range (rs.dipMax: 5.0.5's 30, else 0 to 100 in fives) and words (rs.windowWords.dip: its question, note and marks)
function openDipRemake() {
  const a = A(), G = a.G, p = a.me(), rs = HO.rules(G), W = a.winWords('dip'), max = rs.dipMax || 100, stp = rs.dipMax ? 1 : 5;
  let percent = p.dip || 0;
  const title = rtr(W ? W.title : miscS(78));
  const L = appDialog({ message: title, label: title,
    build(dlg, cw, ch, gd) {
      const q = UIEl('div', 'ios-bt ios-bwrap', { style: `width:${bpt(cw - 80)};font-size:${bpt(gd.a58)};text-align:center` }); q.textContent = rtr(W ? W.text : 'Each turn, move this share of your savings into the budget');
      const three = textW(q.textContent, gd.a58) > (cw - 80) * 1.9; // (a longer language's three lines: higher, and the note under them, not on them)
      dlg.append(put(q, cw / 2, ch - gd.a88 * (three ? 8.5 : 10), 0.5, 1));
      if (W && W.note) { const n = UIEl('div', 'ios-bt ios-bwrap', { style: `width:${bpt(cw - 80)};font-size:${bpt(gd.a38)};text-align:center` }); n.textContent = rtr(W.note); dlg.append(put(n, cw / 2, Math.min(ch - gd.a88 * 18.75, three ? ch - gd.a88 * 8.5 - gd.a58 * 3.6 : 1e9), 0.5, 1)); }
      const sw = gd.a88 * 50, sy = gd.a88 * 17.5, pctText = (v) => v + '%', pl = dlabel(pctText(percent), gd.a18, cw / 2, sy + 19 + gd.a30, 0.5, 0.5);
      const sl = ccSlider(sw, (f) => { percent = Math.min(max, Math.round(Math.fround(f) * max / stp) * stp); pl.textContent = pctText(percent); }); sl.set(percent / max);
      dlg.append(put(sl.el, cw / 2, sy, 0.5, 0), pl);
      const inset = sw / 2 - gd.a88 * 2, ly = sy - gd.a88 * 2, marks = W && W.marks && W.marks.length === 3 ? W.marks.map(rtr) : [pctText(0), pctText(Math.round(max / 2)), pctText(max)];
      if (parseFloat(marks[0]) > parseFloat(marks[2])) marks.reverse(); // (5.0.5's marks run from the top of its standing slider down; this one lies down, 0 at the left)
      dlg.append(dlabel(marks[0], gd.a38, cw / 2 - inset, ly, 0.5, 0.5), dlabel(marks[1], gd.a38, cw / 2, ly, 0.5, 0.5), dlabel(marks[2], gd.a38, cw / 2 + inset, ly, 0.5, 0.5));
    },
    ok() { const v = Math.max(0, Math.min(max, percent)); if (rs.dipSet) rs.dipSet(G, p, v); else p.dip = v; a.renderPanel(); a.draw(); a.save(); } });
  remakeOwn(L, 'dip');
  return true;
}
// The Armageddon device for a ruleset with it: the app's screen (the picture to tap, On / Off) and the check; turning it on asks the ruleset's own question or two (rs.armageddonAsk,
// Full Hoedown's, else Alert 3) in the app's message box, turning it off says the ruleset's "Whew!" (the classic window's order and words)
function openArmageddonRemake() {
  const a = A(), G = a.G, rs = HO.rules(G);
  const on = () => { HO.setArmageddon(G, a.ME, true); a.save(); a.toast(rtr('The armageddon device is on. It fires when every human player has turned theirs on.')); };
  const hq = rs.armageddonAsk || (HO.hoedown(G) && HO.ownRules(G).hoedown && HO.ownRules(G).hoedown.armageddon);
  const L = openArmageddonIOS((wants) => {
    if (!wants) { HO.setArmageddon(G, a.ME, false); a.toast(HO.say(G, HO.DATA.alerts[4] || 'Whew!')); a.save(); a.renderPanel(); return; }
    const btn = rs.armageddonButtons, ask = (n, yes) => { const i = Math.floor(Math.random() * hq[n].length); confirmRemake(HO.say(G, hq[n][i]), yes, btn && btn[n] && btn[n][i]); }; // (rs.armageddonButtons: the originals' own button words, as the classic window shows them)
    if (hq) ask(0, () => ask(1, on)); else appMessage(HO.say(G, HO.DATA.alerts[3] || 'Are you sure you want to destroy half the galaxy?'), on);
  });
  remakeOwn(L, 'armageddon');
  return true;
}
// Scrap Ship Types for a ruleset with the command: the app's screen (the list of types, a tap puts a red cross on one). A ruleset that marks types for the end of the turn
// (rs.flagScrapDesign: 5.0.5, 3.0.1, 4.0.5 ...) takes the marks as the app does; one that scraps at once (the Palm, Gemini, Claude) asks first, as the classic window's
// button does, and scraps the checked types and the ships of them
function openScrapRemake() {
  const a = A(), G = a.G, rs = HO.rules(G);
  const L = openScrapIOS(rs.flagScrapDesign ? (ds) => {
    for (const d of a.me().designs.filter(d => !d.scrapped)) if (!!ds.includes(d) !== !!d.scrap301) rs.flagScrapDesign(G, a.me(), d, 'command');
    a.renderPanel(); a.draw(); a.save();
  } : (ds, count) => {
    if (!ds.length) return;
    appMessage(rtr(ds.length === 1 ? 'Scrap this ship type and all its ships?' : 'Scrap these ship types and all their ships?'), () => {
      let m = 0; for (const d of ds) m += HO.scrapDesign(G, a.ME, d.id);
      a.Sound.play(7003); a.toast(`Scrapped ${ds.length} type${ds.length === 1 ? '' : 's'} for ${a.fmt(m)} metal.`);
      if (a.UI.selFleet != null && !G.fleets.some(f => f.id === a.UI.selFleet)) a.UI.selFleet = null;
      a.renderPanel(); a.draw(); a.save();
    });
  });
  remakeOwn(L, 'scraptypes');
  return true;
}
// Players (Players and history / Players and alliances; every ruleset with the window): the app's dialog with a row for each player: the hat as the app's players list draws it,
// the name, the colonies seen and the status in the classic window's words, and the app's pact button (`pactToggle` / `pactToggled`: the same control, the same words and the same
// data as the sidebar's players list, so the two always agree). The history graph is the app's own (the History button opens it). 3.0.1's first year dims the pact buttons
// (the Alliances command is dimmed: the window shows the players only).
function openPlayersRemake() {
  const a = A(), G = a.G, me = a.me(), pacts = HO.feature(G, 'alliances'), buddies = pacts && HO.rules(G).bestBuddies !== false, dim = a.menuDim('alliances');
  const title = rtr('Players');
  const L = appDialog({ message: title, label: title, cross: false,
    build(dlg, cw, ch, gd) {
      const list = UIEl('div', 'ios-scl ios-rlist ios-rplayers', { style: `top:${bpt(gd.a80 * 6 + (SCREEN.pad ? 24 : 18) * 1.15)};bottom:${bpt(44 + gd.a80 * 6)};left:${bpt(gd.a88 * 3)};right:${bpt(gd.a88 * 3)};gap:${bpt(gd.a80)}` });
      const status = (p) => {
        let s = p.surrendered ? 'Surrendered' : p.alive ? 'In the game' : 'Eliminated';
        if (pacts && p.id !== a.ME && p.alive) {
          const they = (p.allies || []).includes(a.ME), we = (me.allies || []).includes(p.id);
          if (HO.isBuddy(G, a.ME, p.id)) s = 'Your best buddy'; else if (HO.isAllied(G, a.ME, p.id)) s = 'Your ally'; else if (they) s = 'Offers to ally'; else if (we) s = 'You offered to ally';
        }
        return rtr(s);
      };
      const draw = () => {
        const pm = pactMasks(G); list.replaceChildren();
        for (const id of listOrder(G)) {
          const p = G.players[id], seen = p.human ? HO.colonies(G, a.ME).length : G.stars.filter(s => { const k = HO.know(G, me, s.id); return k.explored && k.owner === p.id; }).length;
          const row = UIEl('div', 'ios-ritem ios-rrow' + (p.alive ? '' : ' out'), { style: `font-size:${bpt(gd.a58)}` });
          row.append(pic(p.id === a.ME ? `player_0_${p.female ? 'f' : 'm'}` : `enemy_${p.face || 0}_${p.female ? 'f' : 'm'}`, 'ios-rhat')); // (the map's hats, drawn at 250: the list's, at 40 from the Mac's 16, were blocks at this size)
          const tx = UIEl('div', 'ios-rtx'); tx.append(UIEl('span', 'ios-rname', { translate: 'no' }, p.id === a.ME ? `${p.name} (${rtr('you')})` : p.name), UIEl('span', 'ios-rsub', { style: `font-size:${bpt(gd.a58 * 0.75)}` }, `${rtr('Colonies seen')}: ${seen} · ${status(p)}`));
          row.append(tx);
          if (pacts && !dim && p.alive && p.id !== a.ME) {
            const tg = pactToggle(G, me, p, pm, buddies), w = appWord('pact', tg.items[tg.cur]), words = tg.items.map(i => appWord('pact', i).text), wide = Math.max(...words.map(x => textW(x, 14))) + 24;
            const bt = textButton(w.text, Math.max(70, wide), 28, 14, () => { pactToggled(G, me, p, pm, buddies, (tg.cur + 1) % tg.items.length); a.save(); a.renderPanel(); draw(); });
            bt.classList.add('ios-bpl'); if (w.no) bt.setAttribute('translate', 'no'); row.append(bt);
          }
          list.append(row);
        }
      };
      draw(); dlg.append(list);
      dlg.append(put(textButton(rtr('History'), 90, 30, 14, () => { L.close(); openGraphs(); }), gd.a80 * 4, gd.a80 + 7, 0, 0));
    } });
  remakeOwn(L, 'players');
  return true;
}
// The remake's own question box: the app's message box with the check and the cross; a ruleset's own button words (labels: [go on, turn down], 3.0.1's Armageddon questions) are the app's text
// buttons in their place
function confirmRemake(text, yes, labels) {
  if (!labels) { const sc = appMessage(text, yes); sc.setAttribute('data-remake', 'confirm'); const d = sc.querySelector('.ios-gdlg'); if (d) d.classList.add('ios-remake'); A().markYesNo(sc, sc.querySelector('.ios-bcheck'), sc.querySelector('.ios-bcancel')); return sc; }
  const L = appDialog({ message: text, label: text, build(dlg, cw, ch, gd, L0) {
    L0.bx.style.display = L0.bk.style.display = 'none';
    const no = textButton(labels[1], 130, 34, 16, () => L0.close()), ok = textButton(labels[0], 130, 34, 16, () => { L0.close(); yes(); });
    dlg.append(put(no, cw / 2 - 140, gd.a80 * 4, 0, 0), put(ok, cw / 2 + 10, gd.a80 * 4, 0, 0));
    A().markYesNo(dlg, ok, no); // (the typed yes or no of modern conveniences: js/skins/classic/ui.js markYesNo)
  } });
  remakeOwn(L, 'confirm'); return L.scrim;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The remake's lists, rebuilt in the app's look (THE REMAKE'S OWN: the apps have none of them). One primitive, `listDialog`: the app's dialog with a head line (a touch on a head sorts, where the list
// sorts), the Scrap Ship Types list's scroller of rows (a row outlined in the app's blue while chosen), buttons of the app's text-button sprite at the bottom left and the check at the right.
// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The room a window of the remake's own has: under its title (which may take two lines) and over the check's top, so that neither covers a row (1 Jan 2027)
const ownTop = (o, cw, gd) => { const z = SCREEN.pad ? 24 : 18; return gd.a80 * 4 + Math.ceil(textW(o.title, z) / (cw - gd.a80 * 4)) * z * 1.2 + 2; };
const ownBottom = (gd) => gd.a80 * 5 + 44;
function listDialog(o) {
  const ctl = { rows: [], btn: {} };
  const L = appDialog({ message: o.title, label: o.title, cross: !!o.cross, ok: o.ok || null,
    build(dlg, cw, ch, gd, L0) {
      const side = gd.a88 * 3, noteH = o.note ? gd.a88 * 6 + (Math.ceil(textW(o.note, gd.a58 * 0.8) / (cw - 2 * gd.a88 * 3)) - 1) * gd.a58 : 0, top = Math.max(gd.a88 * 6.5 + noteH, ownTop(o, cw, gd)), headH = o.heads ? gd.a88 * 4 : 0, bottom = ownBottom(gd), fs = gd.a58 * (o.heads && o.heads.length > 4 ? 0.72 : 1), widths = o.widths || (o.heads || []).map(() => 1);
      const cell = (c, i, cls) => { const s = UIEl('span', 'ios-rcell ' + (cls || ''), { style: `flex:${widths[i] || 1}`, translate: o.data && o.data.includes(i) ? 'no' : null }); if (c && c.nodeType) s.append(c); else s.textContent = c == null ? '' : String(c); return s; };
      if (o.note) { const n = UIEl('div', 'ios-bt ios-bwrap ios-rnote', { style: `width:${bpt(cw - 2 * side)};font-size:${bpt(gd.a58 * 0.8)}` }); n.textContent = o.note; dlg.append(put(n, cw / 2, ch - gd.a88 * 7.5, 0.5, 1)); } // (under the title, which is a80 x 4 from the top in its own size)
      if (o.heads) {
        const room = cw - 2 * side - 4 - 6 * (o.heads.length - 1), sum = o.heads.reduce((n, h, i) => n + (widths[i] || 1), 0), hs = o.heads.reduce((z, h, i) => Math.min(z, z * (room * (widths[i] || 1) / sum) / (textW(h, z) + 1)), fs * 0.8); // (the heads on one line: as small as the longest needs)
        const hr = UIEl('div', 'ios-rtab ios-rhead', { style: `top:${bpt(top)};left:${bpt(side + 2)};right:${bpt(side + 2)};font-size:${bpt(hs)}` });
        o.heads.forEach((h, i) => { const s = cell(h, i, 'ios-rh' + (o.sortCol === i ? ' on' : '')); if (o.sort) { s.setAttribute('role', 'columnheader'); s.addEventListener('click', (e) => { e.stopPropagation(); o.sort(i); }); } hr.append(s); });
        dlg.append(hr);
      }
      const list = UIEl('div', 'ios-scl ios-rlist', { role: 'listbox', style: `top:${bpt(top + headH)};bottom:${bpt(bottom)};left:${bpt(side)};right:${bpt(side)};gap:${bpt(gd.a80)}` });
      let pick = -1;
      ctl.setRows = (rows) => {
        ctl.rows = rows; pick = -1; list.replaceChildren();
        rows.forEach((r, i) => {
          const e = UIEl('div', 'ios-ritem ios-rtab ' + (o.wrap ? 'wrap ' : '') + (r.cls || ''), { role: 'option', style: `font-size:${bpt(fs)}` });
          r.cells.forEach((c, j) => e.append(cell(c, j)));
          e.addEventListener('click', (ev) => { ev.stopPropagation(); if (o.select && pick !== i) { pick = i; [...list.children].forEach((x, j) => x.classList.toggle('on', j === i)); o.select(i, r); return; } if (r.tap) r.tap(i, r); }); // (a list that chooses: the first touch chooses, a second on the same row acts)
          list.append(e);
        });
        if (!rows.length && o.empty) { const n = UIEl('div', 'ios-bt ios-rnote', { style: `font-size:${bpt(fs)};position:static` }); n.textContent = o.empty; list.append(n); }
      };
      ctl.list = list; ctl.setRows(o.rows || []);
      dlg.append(list);
      let x = gd.a80 * 4;
      for (const b of o.buttons || []) { const w = Math.max(70, textW(b.label, 14) + 26), bt = textButton(b.label, w, 30, 14, () => { if (!bt.disabled) b.fn(ctl, L0); }); bt.disabled = !!b.disabled; ctl.btn[b.key || b.label] = bt; dlg.append(put(bt, x, gd.a80 + 7, 0, 0)); x += w + gd.a80 * 2; }
    } });
  remakeOwn(L, o.key);
  ctl.L = L; ctl.close = () => L.close();
  return ctl;
}
const rkey = (G) => /^(ios|android)$/.test((G && G.rules) || '');
// All Fleets (rs.windowWords.fleets: 5.0.5's title and its line): a tap on a fleet selects it and closes the list
function openFleetsRemake() {
  const a = A(), G = a.G, rs = HO.rules(G), W = a.winWords('fleets');
  const mine = a.fleetOrder(G.fleets.filter(f => f.owner === a.ME && !(rs.fleetListNoSatellites && f.sat)));
  const c = listDialog({ key: 'fleets', title: rtr(W ? W.title : 'All your fleets'), heads: ['Fleet', 'Where', 'Going to', 'Fuel'].map(rtr), widths: [3, 2.2, 2.2, 1.4], data: [0, 1, 2], note: W && W.note ? W.note : null, empty: rtr('You have no fleets.'),
    rows: mine.map(f => {
      const where = f.star != null ? G.stars[f.star].name : `${G.stars[f.from].name} → ${G.stars[f.to].name}`;
      const go = f.dest != null ? G.stars[f.dest].name + (f.path && f.path.length ? ' → …' : '') : f.to != null ? a.arrivesText(f, true) : '';
      return { cells: [rs.fleetDesc ? HO.fleetText(G, f) : HO.fleetWordsText(G, f) || HO.fleetText(G, f), where, f.scrap301 ? rtr('to be scrapped') : go, f.sat ? '' : `${Math.floor(f.fuel)}/${HO.fleetMaxRange(G, f)}`], cls: f.scrap301 ? 'scrap' : '',
        tap: () => { a.UI.selFleet = f.id; a.UI.sel = f.star != null ? f.star : f.to; c.close(); a.renderPanel(); a.draw(); } };
    }) });
  return true;
}
// Review battle: the battles you were in, newest first; a tap opens the report
function openBattlesRemake() {
  const a = A(), G = a.G, bs = G.battles.filter(b => b.sides.includes(a.ME)).reverse();
  const c = listDialog({ key: 'battles', title: rtr('Review battle'), heads: ['Star', 'Year', 'Against', 'Lost (you / them)'].map(rtr), widths: [2.6, 1, 2, 2.4], data: [0, 2],
    rows: bs.map(b => ({ cells: [G.stars[b.star].name + (b.duel != null ? ` (duel ${b.duel + 1})` : ''), String(b.year), b.sides.filter(o => o !== a.ME).map(o => G.players[o].name).join(', '), `${b.lost[a.ME] || 0} / ${b.sides.filter(o => o !== a.ME).reduce((n, o) => n + (b.lost[o] || 0), 0)}`], tap: () => { c.close(); a.openBattle(b.id); } })) });
  return true;
}
// The explored stars: 5.0.5's list (a head sorts; Star, Name, Quality, Temp, Gravity, Metal, Info Date), the Mac and DOS lists (rs.exploredList: a row to choose, Go To Star, and Sort By where the version has it), and
// the remake's own for the Palm and the iOS rules (no original). The order, the quality and the climate are the classic window's.
let exSort = null, exSort505 = { col: 'quality', dir: -1 };
function openStarsRemake() {
  const a = A(), G = a.G, R = HO.rules(G), L = R.exploredList, p = a.me(), go = (id) => { a.UI.sel = id; a.centerOn(id); a.renderPanel(); a.draw(); };
  const rec = (s) => s.owner === a.ME ? { explored: true, owner: a.ME, g: s.g, t: s.t, metal: s.metal, seen: G.turn } : HO.know(G, p, s.id);
  const seen = G.stars.filter(s => { const k = rec(s); return k.explored || k.owner >= 0; });
  const climate = (s) => { const k = rec(s); return k.explored ? { t: a.degF(72 + (k.t - p.homeT)), g: a.gravF(k.g, p.homeG), m: a.fmt(Math.max(0, k.metal || 0)) } : null; };
  if (!L) { // (the Palm and the iOS rules: no list in the originals)
    const ks = G.stars.map(s => ({ s, k: HO.know(G, p, s.id) })).filter(o => o.k.explored);
    let c0; c0 = listDialog({ key: 'stars', title: rtr('Explored stars'), heads: ['Star', 'Temp', 'Gravity', 'Metal', 'Owner', 'Population'].map(rtr), widths: [2, 1.4, 1.4, 1.4, 1.8, 1.6], data: [0, 4],
      rows: ks.map(({ s, k }) => { const src = s.owner === a.ME ? s : k; return { cells: [s.name, a.degF(72 + (src.t - p.homeT)), a.gravF(src.g, p.homeG), a.fmt(src.metal), s.owner === a.ME ? rtr('You') : k.owner >= 0 && G.players[k.owner] ? G.players[k.owner].name : '', src.pop ? a.fmt(HO.popNum(G, src.pop)) : ''], tap: () => { c0.close(); go(s.id); } }; }) });
    return true;
  }
  const ownerOf = (s) => rec(s).owner, q = (s) => { const k = rec(s); return k.explored ? L.quality(p, k) : 0; };
  const swapSort = (arr, before) => { for (let i = 0; i < arr.length - 1; i++) for (let j = i + 1; j < arr.length; j++) if (before(arr[j], arr[i])) { const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; };
  // (the order's quality of an unexplored star is -1, as the programs give it: js/skins/classic/ui.js exploredData; 22 Dec 2026)
  const byQ = (x, y) => (rec(x).explored ? q(x) : -1) > (rec(y).explored ? q(y) : -1), byName = (x, y) => x.name < y.name;
  const info = (s) => { const k = rec(s), yr = G.year - 10 * Math.max(0, G.turn - (k.seen != null ? k.seen : G.turn)); return k.seen == null || k.seen >= G.turn ? rtr('Current') : String(yr); };
  if (L.layout === '505') {
    const heads = [['star', 'Star'], ['name', 'Name'], ['quality', 'Quality'], ['temp', 'Temp'], ['gravity', 'Gravity'], ['metal', 'Metal'], ['info', 'Info Date']];
    const C = { quality: (s) => q(s), temp: (s) => (rec(s).explored ? rec(s).t - p.homeT : 1e9), gravity: (s) => (rec(s).explored ? rec(s).g : 1e9), metal: (s) => (rec(s).explored ? rec(s).metal || 0 : -1), name: (s) => s.name, info: (s) => (rec(s).seen != null ? rec(s).seen : G.turn) };
    let ctl;
    const rows = () => {
      const key = C[exSort505.col] || C.quality;
      return seen.filter(s => rec(s).explored).sort((x, y) => { const u = key(x), v = key(y); return (u < v ? -1 : u > v ? 1 : 0) * exSort505.dir || (x.name < y.name ? -1 : 1); }).map(s => {
        const c = climate(s), k = rec(s), look = a.starLook(s.id), im = look.pic || a.IMG[look.base], cv = UIEl('canvas', 'ios-rstar', { width: 40, height: 40, 'aria-hidden': 'true' });
        if (im) { const cx = cv.getContext('2d'); cx.drawImage(im, 4, 4, 32, 32); const hat = look.hat && a.IMG[look.hat]; if (hat) cx.drawImage(hat, 0, 0, 40, 40 * hat.height / hat.width); }
        return { cells: [cv, s.name, k.explored ? (L.quality(p, k) / 2).toFixed(1) : '', c ? c.t : '', c ? c.g : '', c ? c.m : '', info(s)], tap: () => { ctl.close(); go(s.id); } };
      });
    };
    const sortBy = (i) => { const id = heads[i][0]; if (id === 'star') return; exSort505 = exSort505.col === id ? { col: id, dir: -exSort505.dir } : { col: id, dir: id === 'name' || id === 'temp' || id === 'gravity' ? 1 : -1 }; ctl.setRows(rows()); };
    ctl = listDialog({ key: 'stars', title: rtr('Explored Stars'), heads: heads.map(h => rtr(h[1])), widths: [1, 2.2, 1.2, 1.2, 1.2, 1.2, 1.4], data: [1], sort: sortBy, sortCol: heads.findIndex(h => h[0] === exSort505.col), rows: rows() });
    return true;
  }
  // the Mac and DOS lists: its own order (free, other players', yours; or Sort By), a row to choose, Go To Star
  let mode = L.sortKeep && exSort != null && L.sortBy && exSort < L.sortBy.length ? exSort : L.sortDefault, pick = null, ctl;
  const order = () => {
    if (!L.sortBy) { const free = seen.filter(s => ownerOf(s) < 0), other = seen.filter(s => ownerOf(s) >= 0 && ownerOf(s) !== a.ME), mine = seen.filter(s => ownerOf(s) === a.ME); return swapSort(free, byQ).concat(swapSort(swapSort(other, byName), byQ), swapSort(mine, byName)); }
    const arr = swapSort(seen.filter(s => !s.nova), byName), ex = (s) => !!rec(s).explored;
    const val = [(s) => ex(s) ? Math.max(0, rec(s).metal || 0) : -1, (s) => ex(s) ? q(s) : -1, (s) => ex(s) ? Math.round(rec(s).g * 100) : 0x7fff, (s) => ownerOf(s) < 0 ? 0x15 : ownerOf(s)][mode];
    return swapSort(arr, mode === 2 || mode === 3 ? (x, y) => val(x) < val(y) : (x, y) => val(x) > val(y));
  };
  const status = (s) => { const o = ownerOf(s); return rtr(o === a.ME ? L.own : o < 0 ? L.free : L.enemy); };
  const rows = () => order().map(s => { const c = climate(s); return { cells: [s.name, c ? c.t : rtr(L.noClimate), c ? c.g : '', c ? c.m : '', status(s)], cls: c ? '' : 'noclimate', id: s.id }; });
  const data = rows();
  const wire = (rs) => rs.map((r, i) => Object.assign(r, { tap: () => { if (pick === r.id) { ctl.close(); go(r.id); } } }));
  const btns = [{ key: 'go', label: rtr(L.go), disabled: true, fn: () => { if (pick != null) { ctl.close(); go(pick); } } }];
  if (L.sortBy) btns.push({ key: 'sort', label: `${rtr(L.sortLabel)} ${rtr(L.sortBy[mode])}`, fn: (c) => { mode = (mode + 1) % L.sortBy.length; if (L.sortKeep) exSort = mode; pick = null; c.btn.go.disabled = true; c.btn.sort.firstChild ? 0 : 0; c.btn.sort.textContent = `${rtr(L.sortLabel)} ${rtr(L.sortBy[mode])}`; c.setRows(wire(rows())); } });
  ctl = listDialog({ key: 'stars', title: rtr(L.title.replace(/:$/, '')), heads: ['Star', 'Temp', 'Gravity', 'Metal', 'Owner'].map(rtr), widths: [2, 1.6, 1.3, 1.3, 1.6], data: [0], select: (i, r) => { pick = r.id; ctl.btn.go.disabled = false; }, tapTwice: true, buttons: btns, rows: wire(data) });
  return true;
}
// Rank history (5.0.5 and the Palm: master points): the ranks, each with its points and what it unlocks, your own starred; the Wins button swaps in your last thirty wins
function openRanksRemake() {
  const a = A(), pr = a.profile(), cur = a.rankOf(pr.points), R = HO.DATA.ranks || [];
  let wins = false;
  const ranks = () => R.map((r, i) => ({ cells: [(i <= cur ? '★ ' : '') + r[0], a.fmt(r[1]), r[2] || ''], cls: i === cur ? 'on' : '' }));
  const winRows = () => pr.games.slice(-30).reverse().map(g => ({ cells: [g.date, String(g.year), String(g.difficulty), a.fmt(g.points)] }));
  const c = listDialog({ key: 'ranks', title: rtr('Rank history'), note: `${R[cur][0]} · ${rtr('Total master points:')} ${a.fmt(pr.points)}`, heads: ['Rank', 'Points', 'Unlocks'].map(rtr), widths: [2.4, 1.2, 3], rows: ranks(),
    buttons: pr.games.length ? [{ key: 'wins', label: rtr('Wins'), fn: (cc) => { wins = !wins; cc.btn.wins.textContent = rtr(wins ? 'Ranks' : 'Wins'); cc.setRows(wins ? winRows() : ranks()); } }] : [] });
  return true;
}
// The Hall of Fame and the Hall of Shame of the versions that keep one (rs.hall: 3.0.1, 4.0.5), this computer's: Details opens the Summary, Play Again (3.0.1) starts the same galaxy. With online play
// ("Everyone", js/cloud.js) the classic window stays, dressed.
// The Edition button (14 Dec 2026, the classic window's Edition list): this game's edition (the version's own Hall), All editions (with an
// Edition column), or another edition with a Hall; each entry drawn by its own edition's Hall (its date, Details, Play Again).
function openHallRemake(kind, at, everyone0) {
  const a = A(), G = a.G, H = HO.rules(G).hall, shame = kind === 'shame', W = H.words || {}, cloud = a.hasCloud(), which = shame ? 'shame' : 'fame';
  const eds = a.hallRulesets(), ed = a.UI.hallRules === '*' || eds.includes(a.UI.hallRules) ? a.UI.hallRules : G.rules, all = ed === '*';
  const local = () => (ed === G.rules ? a.hallTables(G)[which] : a.hallLocal(ed, which));
  const title = (shame ? W.shame : W.fame) || (shame ? 'Hall of Shame' : 'Hall of Fame');
  let everyone = !!(everyone0 && cloud), list = everyone ? [] : local(), sel = Math.min(at | 0, Math.max(0, list.length - 1)), ctl;
  const cells = (e) => [e.name + (e.mine ? ' (' + rtr('you') + ')' : ''), a.hallDate(e), String(e.difficulty)].concat(all ? [e.rules ? a.hallEdition(e.rules) : ''] : []);
  const blank = all ? ['', '', ''] : ['', ''];
  const reopen = () => openHallRemake(kind, everyone ? 0 : sel, everyone);
  const fill = () => { // (this computer's: at once; everyone's: from the shared Hall, as the classic window loads it)
    ctl.btn.details.disabled = ctl.btn.again ? (ctl.btn.again.disabled = true) : true;
    if (!everyone) { list = local(); ctl.setRows(list.map(e => ({ cells: cells(e) }))); ctl.btn.details.disabled = !list.length; if (ctl.btn.again) ctl.btn.again.disabled = !list.length; return; }
    ctl.setRows([{ cells: [rtr('Loading the Hall everyone shares…')].concat(blank), cls: 'noclimate' }]);
    const order = a.UI.hallOrder === 'top' ? 'top' : 'new', key = (e) => order === 'top' ? (e.difficulty || 0) : (e.time || 0);
    Promise.all((all ? eds : [ed]).map(r => a.cloudHall(kind, order, r).then(L => L.map(e => Object.assign({ rules: r }, e))))).then(Ls => Ls.flat().sort((x, y) => key(y) - key(x)).slice(0, 25)).then((rows) => { list = rows; ctl.setRows(rows.length ? rows.map(e => ({ cells: cells(e) })) : [{ cells: [rtr('Nobody is in it yet.')].concat(blank), cls: 'noclimate' }]); ctl.btn.details.disabled = !rows.length; },
      (e) => { list = []; ctl.setRows([{ cells: [a.cloudError(e)].concat(blank), cls: 'noclimate' }]); });
  };
  const btns = [{ key: 'details', label: rtr('Details'), disabled: true, fn: (cc) => { if (!list[sel]) return; cc.close(); openHallSummaryRemake(list[sel], kind, reopen); } }];
  if (H.again) btns.push({ key: 'again', label: rtr(W.playAgain || 'Play Again'), disabled: true, fn: (cc) => { const e = !everyone && list[sel], A0 = e && a.hallOf(e), o = e && A0.again && A0.again(e); if (o) { cc.close(); a.playAgain(o); } } });
  if (eds.length > 1) { // (the next edition in the classic list's order: this game's, All editions, the others)
    const order = [G.rules, '*'].concat(eds.filter(r => r !== G.rules));
    btns.push({ key: 'edition', label: rtr('Edition'), fn: (cc) => { a.UI.hallRules = order[(order.indexOf(ed) + 1) % order.length]; cc.close(); openHallRemake(kind, 0, everyone); } });
  }
  if (cloud) { // (online: this computer's Hall, as the version kept it, or the one everyone shares, newest or best)
    btns.push({ key: 'where', label: rtr(everyone ? 'This computer' : 'Everyone'), fn: (cc) => { everyone = !everyone; sel = 0; cc.btn.where.textContent = rtr(everyone ? 'This computer' : 'Everyone'); if (cc.btn.order) cc.btn.order.style.display = everyone ? '' : 'none'; fill(); } });
    btns.push({ key: 'order', label: rtr(a.UI.hallOrder === 'top' ? 'Best' : 'Newest'), fn: (cc) => { a.UI.hallOrder = a.UI.hallOrder === 'top' ? 'new' : 'top'; cc.btn.order.textContent = rtr(a.UI.hallOrder === 'top' ? 'Best' : 'Newest'); fill(); } });
  }
  ctl = listDialog({ key: 'hall', title: rtr((shame ? W.shameTitle : W.fameTitle) || title), note: eds.length > 1 ? rtr('Edition') + ': ' + (all ? rtr('All editions') : a.hallEdition(ed)) : null,
    heads: (W.heads || ['Name', 'When', 'Difficulty']).concat(all ? ['Edition'] : []).map(rtr), widths: all ? [2.2, 1.8, 1.2, 2.4] : [2.4, 2.4, 1.4], data: [0], select: (i) => { sel = i; }, buttons: btns, rows: [] });
  if (ctl.btn.order) ctl.btn.order.style.display = everyone ? '' : 'none';
  fill(); if (!everyone && list.length) { ctl.btn.details.disabled = false; }
  return true;
}
// The Summary of Game Victory / Defeat (the classic window's rows, or the version's own: hall.summary); the check goes back to the Hall
function openHallSummaryRemake(e, kind, back) {
  const a = A(), G = a.G, H = a.hallOf ? a.hallOf(e) : HO.rules(G).hall, N = H.names, shame = kind === 'shame', W = H.words || {};
  const heading = (shame ? W.loss : W.win) || (shame ? 'Summary of Game Defeat' : 'Summary of Game Victory');
  const rows = H.summary ? H.summary(G, e, shame) : [[shame ? (H.loser ? H.loser(G) : 'Loser') : 'Winner:', e.name], ['Date:', a.hallDate(e)], ['Difficulty:', String(e.difficulty)], ['# Humans:', String(e.humans)], ['# of Computers:', String(e.computers)], ['# Allies:', String(e.allies)],
    ['Computer Intelligence:', N.iq[e.iq] || ''], ['Game Date:', String(e.year)], ['Galaxy Size:', [N.size[e.size], N.density[e.density], N.shape[e.shape]].filter(Boolean).join(', ')], ['Player Skill:', N.skill[e.skill] || ''], ['Armageddons:', String(e.armageddons)]];
  listDialog({ key: 'hallsummary', title: rtr(heading), widths: [3, 4], data: [1], ok: back, rows: rows.map(r => ({ cells: [rtr(r[0]), r.slice(1).join(' ')] })) });
  return true;
}
// The Master Point List (3.0.1, 4.0.5): the players who have won, their points and rank (the picture beside it is left out)
function openMasterRemake() {
  const a = A(), G = a.G, H = HO.rules(G).hall, L = a.hallTables(G).master.list;
  if (typeof H.rank !== 'function') return false; // (3.0.1 keeps no Master Point List)
  listDialog({ key: 'master', title: rtr('Master Points:'), heads: ['Name', 'Points', 'Rank'].map(rtr), widths: [3, 1.4, 3], data: [0], empty: rtr('Nobody yet.'), rows: L.map(r => ({ cells: [r.name, String(r.points), H.rank(r.points, G)] })) });
  return true;
}
// The Report Window (the page's: 5.0.5's, 4.0.5's ...; 1.2 keeps the last 50 of all the years, scrolled to this year's first): each report is a line, a touch does what the report offers (goes to the star, opens the battle)
function openReportsRemake() {
  const a = A(), G = a.G, me = a.me(), O = a.verOpts() || {}, hist = HO.rules(G).reportHistory, old = hist ? (me.reportLog || []) : [], ms = old.concat(me.inbox || []);
  const c = listDialog({ key: 'reports', title: rtr(O.reports || 'Reports'), wrap: true, widths: hist ? [0.6, 6] : [1], empty: rtr('No reports this turn.'),
    rows: ms.map(m => ({ cells: [hist ? a.msgIconEl(m) : null, a.degText(HO.say(G, m.text))].filter(x => x !== null), tap: () => { c.close(); a.reportAction(m); } })) });
  if (old.length && c.list.children[old.length]) c.list.children[old.length].scrollIntoView({ block: 'start' });
  return true;
}
// Force End Turn (hot seat, 3.0.1 and 4.0.5): the question in the app's message box; its two buttons say the version's words
function openForceEndRemake(text, yes) {
  confirmRemake(text.replace(/\n\n/g, ' '), yes, [rtr('Force End Turn'), rtr('Wait')]);
  return true;
}
// Temperatures: the unit shown everywhere (the originals' own, or °C or °F): the name to tap, the check keeps it
function openTemperaturesRemake() {
  const a = A(), words = [['', 'As the original'], ['C', '°C (Celsius)'], ['F', '°F (Fahrenheit)']], items = words.map(([v, w]) => ({ id: v, name: rtr(w) }));
  let pick = Math.max(0, words.findIndex(w => w[0] === (a.Prefs.temp || ''))), L0;
  const L = appDialog({ message: rtr('Temperatures'), label: rtr('Temperatures'), cross: true,
    build(dlg, cw, ch, gd) { dlg.append(fitLabel(rtr('Temperatures'), 16, gd.a88 * 18.75 - gd.a80, gd.a88 * 18.75, ch - gd.a88 * 12, 1, 0.5), put(nameToggle(gd, items, pick, (i) => { pick = i; }), gd.a88 * 18.75 + gd.a80 * 2, ch - gd.a88 * 12, 0, 0.5)); },
    ok() { a.Prefs.temp = words[pick][0] || null; a.savePrefs(); if (a.G) { a.renderPanel(); a.draw(); } } });
  remakeOwn(L, 'temps');
  return true;
}
// Group Fleets of 5.0.5 and the Palm (rs.organizeFleets '505', 'palm'): the app's Organize Fleets screen (the engine's splitFleet and mergeFleets, the ruleset's canMerge; the same piles, the same touches)
function openGroupRemake(sid) {
  const L = openOrganizeIOS(sid); if (!L) return false;
  remakeOwn(L, 'group'); return true;
}
// Auto Play: a ruleset with auto play settings (rs.autoPlaySettings: 5.0.5, the Palm, 3.0.1, 4.0.5, Mac 4.0.5) takes the app's screen; the others (1.2, 2.0, Claude, Gemini) the remake's own: a name to tap for who plays,
// a slider for how many turns, and what stops it (the classic form's choices)
function openAutoPlayRemake() {
  const a = A(), G = a.G, rs = HO.rules(G);
  if (rs.autoPlaySettings) { const L = openAutoPlayIOS(); remakeOwn(L, 'auto'); return true; }
  let mode = 0, turns = 20; const stop = { won: 1, lost: 1, news: 1 };
  const modes = [{ id: 0, name: rtr('Have the computer play for me') }, { id: 1, name: rtr('Just end my turns') }], onoff = [{ id: 1, name: rtr('On') }, { id: 0, name: rtr('Off') }];
  const L = appDialog({ message: rtr('Auto play'), label: rtr('Auto play'), cross: true,
    build(dlg, cw, ch, gd) {
      const page = UIEl('div', 'ios-scl ios-rlist ios-rsteps', { style: `top:${bpt(gd.a88 * 7)};bottom:${bpt(44 + gd.a80 * 3)};left:${bpt(gd.a88 * 3)};right:${bpt(gd.a88 * 3)};gap:${bpt(gd.a80 * 2)}` });
      const lab = (s) => { const e = UIEl('div', 'ios-bt ios-rlab', { style: `font-size:${bpt(gd.a58)}` }); e.textContent = rtr(s); return e; };
      const col = (s, node) => UIEl('div', 'ios-rcol', null, lab(s), node);
      const n = UIEl('span', 'ios-bt ios-rlab', { style: `font-size:${bpt(gd.a58)}` }); n.textContent = String(turns);
      const sw = gd.a88 * 40, box = UIEl('div', 'ios-rslot', { style: `position:relative;width:${bpt(sw)};height:${bpt(30)}` });
      const sl = ccSlider(sw, (f) => { turns = 1 + Math.round(Math.fround(f) * 99); n.textContent = String(turns); }); sl.set((turns - 1) / 99); box.append(put(sl.el, 0, 4, 0, 0));
      page.append(col('Play', nameToggle(gd, modes, 0, (i) => { mode = i; }, gd.a58)), col('For up to this many turns', UIEl('div', 'ios-rcol', null, box, n)));
      page.append(lab('Stop when something interesting happens'));
      for (const [k, s] of [['won', 'Battles I win'], ['lost', 'Battles I lose'], ['news', 'Colonies, tech levels and other news']]) page.append(col(s, nameToggle(gd, onoff, 0, (i) => { stop[k] = onoff[i].id; }, gd.a58)));
      dlg.append(page);
    },
    ok() { a.runAutoPlay({ turns, computer: mode === 0, won: !!stop.won, lost: !!stop.lost, news: !!stop.news }); } });
  remakeOwn(L, 'auto'); return true;
}
// Split fleet (every ruleset without Group Fleets): each kind of ship in the fleet with a slider of how many go into the new fleet, the app's sliders and the check
function openSplitRemake(f) {
  const a = A(), G = a.G, take = {}, ks = Object.keys(f.ships);
  const L = appDialog({ message: rtr('Split fleet'), label: rtr('Split fleet'), cross: true,
    build(dlg, cw, ch, gd) {
      const page = UIEl('div', 'ios-scl ios-rlist ios-rsteps', { style: `top:${bpt(gd.a88 * 7)};bottom:${bpt(44 + gd.a80 * 3)};left:${bpt(gd.a88 * 3)};right:${bpt(gd.a88 * 3)};gap:${bpt(gd.a80 * 2)}` });
      const note = UIEl('div', 'ios-bt ios-rlab', { style: `font-size:${bpt(gd.a58 * 0.85)}` }); note.textContent = rtr('Choose ships to move into a new fleet.'); page.append(note);
      for (const key of ks) {
        const d = HO.getDesign(G, f.owner, +key); take[key] = 0;
        const typed = a.modern(), n = typed ? UIEl('input', 'ios-bt ios-rlab', { type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: '5', 'aria-label': d.name, style: `font-size:${bpt(gd.a58)};width:3.2em;min-width:0;text-align:center;color:#fff;background:rgba(0,0,60,.6);border:1px solid #4fb8f2;border-radius:4px` }) : UIEl('span', 'ios-bt ios-rlab', { style: `font-size:${bpt(gd.a58)}` });
        const show = () => { if (typed) n.value = String(take[key]); else n.textContent = String(take[key]); }; show();
        const sw = gd.a88 * 30, box = UIEl('div', 'ios-rslot', { style: `position:relative;width:${bpt(sw)};height:${bpt(30)}` });
        const sl = ccSlider(sw, (v) => { take[key] = Math.round(Math.fround(v) * f.ships[key]); show(); }); sl.set(0);
        if (typed) { // (the number typed, a modern convenience, as in the page's own box: js/skins/classic/ui.js openSplit)
          n.addEventListener('focus', () => n.select()); n.addEventListener('blur', show);
          n.addEventListener('input', () => { const v = n.value.replace(/\D/g, ''); take[key] = Math.min(f.ships[key], +v || 0); if (v !== n.value || +v > f.ships[key]) n.value = v && String(take[key]); sl.set(take[key] / f.ships[key]); });
          n.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) L.bk.click(); } });
        } box.append(put(sl.el, 0, 4, 0, 0));
        const name = UIEl('span', 'ios-bt ios-rlab', { style: `font-size:${bpt(gd.a58)}`, translate: 'no' }); name.textContent = `${d.name} (${f.ships[key]})`;
        page.append(UIEl('div', 'ios-rrowsplit', null, a.shipImgEl(d, 22, f.owner), name, box, n));
      }
      dlg.append(page);
    },
    ok() { const nf = HO.splitFleet(G, f, take); if (nf) a.UI.selFleet = nf.id; a.renderPanel(); a.draw(); a.save(); } });
  remakeOwn(L, 'split'); return true;
}
// Show Skills (Compare Players' list of every player's skill and the computers' intelligence): the classic window's words, the languages' own names where a version has them
function openSkillsRemake() {
  const a = A(), G = a.G, L0 = window.HOLANG, lang = (G.opts && G.opts.lang) || HO.ownLanguage(HO.ownRules(G));
  const SKK = ['novice', 'beginner', 'normal', 'advanced', 'expert'], IQK = ['dumb', 'average', 'smart', 'diabolical'], SK = ['Novice', 'Beginner', 'Normal', 'Advanced', 'Expert'], IQ = ['Dumb', 'Average', 'Smart', 'Diabolical'];
  const off = L0 && lang === 'fr' && L0.mac301Fr ? { sk: L0.mac301Fr['1007'], iq: L0.mac301Fr['1009'] } : L0 && lang === 'de' && L0.dosDe && L0.dosDe.s ? { sk: [96, 97, 98, 99, 100].map(i => L0.dosDe.s[i]), iq: [16, 17, 18].map(i => L0.dosDe.s[i]) } : null;
  const skillName = (k) => { const i = SKK.indexOf(k) < 0 ? 2 : SKK.indexOf(k); return off && off.sk && off.sk[i] ? off.sk[i] : a.tl(SK[i]); };
  const iqi = Math.max(0, IQK.indexOf((G.opts && G.opts.iq) || 'average')), iq = off && off.iq && off.iq[iqi] ? off.iq[iqi] : a.tl(IQ[iqi]);
  listDialog({ key: 'skills', title: rtr('List of all players and their skill levels:'), note: `${a.tl('Computer Intelligence:')} ${iq}`, widths: [3, 2], data: [0, 1], ok: () => a.openCompare(), cross: true, rows: G.players.map(q => ({ cells: [q.name, skillName(q.skill)] })) });
  return true;
}
// Compare Players: the chart of how you rank in each of nine ways (Best, Average, Worst, one mark for each way: the app's graph series pictures), drawn as the page draws it, in the app's dialog; Show Skills
// is the remake's own list of the players' skills. Its title is the dialog's message; before the year it is allowed, or once you have won or are out, only the message
function openCompareRemake() {
  const a = A(), G = a.G, C = HO.rules(G).compare; if (!C) return false;
  const info = HO.compareInfo(G, a.ME), words = a.compareWords(), word = (i) => (words ? words[i] : a.tl(a.CMP_EN[i]));
  const title = info.kind === 'none' ? a.tl(C.texts.none) : info.kind === 'won' ? a.tl(C.texts.won, info.year) : info.kind === 'out' ? a.tl(C.texts.out, info.year) : a.tl(C.texts.ranks, info.n, info.year);
  const L = appDialog({ message: title, label: title, cross: false,
    build(dlg, cw, ch, gd, Lr) {
      dlg.append(put(textButton(rtr('Show Skills'), 120, 30, 14, () => { Lr.close(); a.openSkillsList(); }), gd.a80 * 4, gd.a80 + 7, 0, 0));
      if (info.kind !== 'ranks') return;
      const side = gd.a88 * 3, top = Math.max(gd.a88 * 8, ownTop({ title }, cw, gd)), bottom = ownBottom(gd), W = Math.round(cw - 2 * side), H = Math.round(ch - top - bottom), dpr = Math.max(1, window.devicePixelRatio || 1);
      const cv = UIEl('canvas', 'ios-rchart', { role: 'img', 'aria-label': title, style: `left:${bpt(side)};top:${bpt(top)};width:${bpt(W)};height:${bpt(H)}` });
      // canvas pixels: bpt() is the page's point in CSS pixels; the drawing is in CSS pixels
      const px = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) || 1, w = Math.round(W * px), h = Math.round(H * px); cv.width = w * dpr; cv.height = h * dpr;
      const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.imageSmoothingEnabled = false;
      const fs = Math.max(9, Math.round(11 * px * (SCREEN.pad ? 1.1 : 0.8))); x.strokeStyle = x.fillStyle = '#fff'; x.font = `${fs}px Arial, Helvetica, sans-serif`; x.lineWidth = 1;
      const x0 = Math.round(fs * 5), y0 = h - fs - 4, n = info.n, tp = 2, right = w - 2, unit = n >= 2 ? Math.trunc((y0 - tp - 32) / (n - 1)) : Math.trunc((y0 - tp) / 2) - 16, step = Math.trunc((right - x0) / 10);
      const line = (p, q, r, s) => { x.beginPath(); x.moveTo(p + 0.5, q + 0.5); x.lineTo(r + 0.5, s + 0.5); x.stroke(); };
      line(x0, tp, x0, y0); line(x0, y0, right, y0);
      const side2 = (y, s) => { line(x0 - 1, y, x0 + 1, y); x.textAlign = 'right'; x.fillText(s, x0 - 3, y + 4); };
      side2(tp + 16, word(9)); side2(Math.trunc((tp + y0) / 2), word(10)); side2(y0 - 16, word(11));
      x.textAlign = 'center';
      for (let i = 1; i < 10; i++) { const xx = x0 + step * i; line(xx, y0 - 1, xx, y0 + 1); x.fillText(word(i - 1), xx, y0 + fs); }
      for (let i = 0; i < 9; i++) {
        const ix = x0 + step * (i + 1) - 16, iy = tp + Math.trunc(unit * info.scores[i] / 10), im = window.HOTHEME && HOTHEME.skinPic ? HOTHEME.skinPic('i' + a.CMP_ICONS[i]) : null;
        if (im && im.complete && im.naturalWidth) x.drawImage(im, ix, iy, 32, 32); else x.strokeRect(ix + 8.5, iy + 8.5, 15, 15);
      }
      dlg.append(cv);
    } });
  remakeOwn(L, 'compare');
  return true;
}
// FUN_100038438 0x100038438 (read in full): report number -> Sounds item. The Sounds list (en.lproj/objectdictionary.plist, items 0-40, mapped to the files by NAME: tools/extract/ios.py SOUND_NUMBERS; item 39 is "Screeem!" = 8000, item 40 "New Turn" = 11111) has the files 2000, 2001, 3000-3003, 4000, 4001, 5000-5003, 6000-6002 (items 0-14), 7000-7007 (15-22),
// 7012-7027 (23-38), then 8000 (39): the evacuate marks (items 17 and 6 = 7002 and 4000), the drag tick (16 = 7001), the end turn "ahem" (15 = 7000) and the eliminated player's two sounds (item 1, 32) fix the order
const TAP_FILE = [2000, 2001, 3000, 3001, 3002, 3003, 4000, 4001, 5000, 5001, 5002, 5003, 6000, 6001, 6002, 7000, 7001, 7002, 7003, 7004, 7005, 7006, 7007, 7012, 7013, 7014, 7015, 7016, 7017, 7018, 7019, 7020, 7021, 7022, 7023, 7024, 7025, 7026, 7027, 8000];
const TAP_TABLE = (() => {
  const t = {}, set = (item, ...ids) => { for (const i of ids) t[i] = item; };
  set(0, 0x3eb, 0x3ec, 0x3ed, 0x3ee, 0x3ef, 0x3f0, 0x406, 0x43d, 0x450, 0x451, 0x45c, 0x45d, 0x45e, 0x45f, 0x460, 0x461, 0x462, 0x463, 0x464, 0x465, 0x469, 0x472);
  set(1, 0x3f3, 0x433, 0x434, 0x444, 0x44a, 0x452, 0x453, 0x46f);
  set(4, 0x3f5); set(0x1f, 0x3fd, 0x43e, 0x440, 0x442, 0x446, 0x448, 0x468, 0x46a, 0x46b, 0x46c, 0x474); set(0x18, 0x402, 0x403); set(0x1d, 0x40b);
  set(null, 0x40c, 0x40d, 0x40e, 0x47f);
  set(10, 0x417, 0x427); set(11, 0x418, 0x428); set(9, 0x419, 0x429, 0x47e); set(0x1b, 0x41d, 0x42d); set(5, 0x431, 0x438, 0x43c);
  set(0x20, 0x435, 0x436); set(0x1c, 0x443, 0x449); set(0x1a, 0x44c, 0x44d, 0x44e, 0x44f, 0x47b, 0x47c, 0x47d); set(0x27, 0x46d, 0x470); set(0x19, 0x471, 0x482, 0x485, 0x486); set(0x1e, 0x473);
  return t;
})();
let shownLast = null; const YEAR_REPORT = /^Year \d+:/;
function tapItem(id, m, a) {
  if (id in TAP_TABLE) return TAP_TABLE[id];
  if (id === 0x409 || id === 0x40a) { // FUN_10003befc: the star's quality for the player
    const p = a.me(), q = m.star != null ? starQuality(p, HO.know(a.G, p, m.star)) : -1;
    return q < 15 ? (q === 0 ? 13 : 14) : 12;
  }
  if (id === 0x432) { const who = a.G.players.find(q => String(m.text || '').startsWith(q.name + ' ')); return who && HO.isBuddy(a.G, a.ME, who.id) ? 1 : 0x20; }
  return 16;
}
// ---- the Saved Games scene (SavedGameScene init 0x10009aabc, BaseHoScene addTitleAndFadedBox: 0x100007238, SavedGameMenuItem initFromGame 0x100099cbc, StarMenuItem initFromString 0x100012a5c) ----
// Read in the disassembly (tools/floats.py and the instructions: Ghidra loses the arguments). H and W the window in points, s = H / 768, m = 4 s. addTitleAndFadedBox: a white strip
// (774 s wide, H - 2 m high, anchor (1, 0.5) at (W - m, H / 2)), a box 0xff1d0609 = (9, 6, 29) of 766 x 600 scaled by s (anchor (1, 0) at (W - 2 m, 2 m)), over its top the sprite blend_sprite
// (scaled by s, anchor (1, 0) at (W - 2 m, 580 s)), and the name sprite (spacewardho_name, scale min(1, 0.7 H / 600), anchor (0.5, 1) at ((W - 766 s) / 2, H - 2 a80)). Back (Misc 140, the
// default item with the hat) and Delete (141) are StarMenuItems in a menu anchored (1, 0) at (W - 10 a80, a80) with 20 a80 between; the title (142, Arial a48, black, anchor (0.5, 1)) at
// (W - strip / 2, H - 2 a80); under it the "too many" label (171, Arial a38, white; shown over 20 games); the list is a CCInertialMenu of the first 20 games (SavedGameData loadSavedGames),
// 10 ... a80 apart from the top, in the rectangle from the bottom of the menu + 4 a80 up to 2 a80 under that label, the strip's width. A StarMenuItem is the picture big_button (80 x 80) with
// its label (Arial a20: 14, 19) right of it (the item as wide as both and as high as the picture), the default one with bighat_button 5 left and 18 up of the picture's corner. A game's item
// is 75 a80 x (16 a80 on an iPhone, 13.75 a80) on a black BackgroundBorderNode: the mini galaxy (50 x 55 a80/4, left, vertically centred: NOT drawn here, MiniGalaxyNode, below), the
// year in digits_atlas (scale a80 / 8), and from x = 2.5 a80 + 12.5 a80 + the digits' width, four lines of Arial a50 (9; 16), white, fitted: sprintf Templates 32 "%u Player, %@ Home %@
// BB - difficulty: %u", 33 "Last Played: %@", 34 "Started: %@", 35 "Game over date: %u" (when the game is over); the dates by SORelativeDateTransformer ("3 days ago", the largest unit that
// is not 0: years, months, weeks, days, hours, minutes, seconds; "now"). Tapping a game opens it, in Delete mode (the Delete item) removes it at once (no question: deleteGame), and
// when the last is gone the welcome screen returns; touching the name sprite for over 3 seconds shows "Email" on each (showEmail): the app mails the file; the browser's is the export file
const REL_UNITS = { en: { ago: '%d %@ ago', future: 'in %d %@', now: 'now', u: [['year', 'years'], ['month', 'months'], ['week', 'weeks'], ['day', 'days'], ['hour', 'hours'], ['minute', 'minutes'], ['second', 'seconds']] },
  fr: { ago: 'il y a %d %@', future: 'dans %d %@', now: 'maintenant', u: [['an', 'ans'], ['mois', 'mois'], ['semaine', 'semaines'], ['jour', 'jours'], ['heure', 'heures'], ['minute', 'minutes'], ['seconde', 'secondes']] },
  de: { ago: 'vor %d %@', future: 'in %d %@', now: 'jetzt', u: [['Jahr', 'Jahren'], ['Monat', 'Monaten'], ['Woche', 'Wochen'], ['Tag', 'Tagen'], ['Stunde', 'Stunden'], ['Minute', 'Minuten'], ['Sekunde', 'Sekunden']] },
  es: { ago: 'hace %d %@', future: 'dentro de %d %@', now: 'ahora', u: [['año', 'años'], ['mes', 'meses'], ['semana', 'semanas'], ['día', 'días'], ['hora', 'horas'], ['minuto', 'minutos'], ['segundo', 'segundos']] } };
function relDate(then, now) { // -[SORelativeDateTransformer transformedValue:] 0x10009bde0 (the bundle has English and French only: Turkish shows English; German and Spanish are the remake's)
  const R = REL_UNITS[uiLang()] || REL_UNITS.en, neg = then > now, a = neg ? new Date(now) : new Date(then), b = neg ? new Date(then) : new Date(now);
  const c = [0, 0, 0, 0, 0, 0, 0]; // years, months, weeks, days, hours, minutes, seconds, as NSCalendar's components:fromDate:toDate:
  let t = new Date(a);
  const step = (f, add) => { let n = 0; for (;;) { const x = new Date(t); add(x, 1); if (x > b) break; t = x; n++; if (n > 100000) break; } return n; };
  c[0] = step(0, (d, n) => d.setFullYear(d.getFullYear() + n)); c[1] = step(0, (d, n) => d.setMonth(d.getMonth() + n));
  c[2] = step(0, (d, n) => d.setDate(d.getDate() + 7 * n)); c[3] = step(0, (d, n) => d.setDate(d.getDate() + n));
  c[4] = step(0, (d, n) => d.setHours(d.getHours() + n)); c[5] = step(0, (d, n) => d.setMinutes(d.getMinutes() + n)); c[6] = Math.floor((b - t) / 1000);
  for (let i = 0; i < 7; i++) if (c[i]) { const n = c[i]; return (neg ? R.future : R.ago).replace('%d', n).replace('%@', R.u[i][n > 1 ? 1 : 0]); }
  return R.now;
}
// BaseHoScene addTitleAndFadedBox: 0x100007238 (read in the disassembly): the white strip (774 s wide, H - 2 m high, anchor (1, 0.5) at (W - m, H / 2)), the dark box 0xff1d0609 = (9, 6, 29) of 766 s x (p3 + 20) s (anchor (1, 0) at (W - 2 m, 2 m)),
// the sprite blend_sprite (scale s, anchor (1, 0) at (W - 2 m, p3 s)) and the name sprite (scale min(1, 0.7 s 768 / 600), anchor (0.5, 1) at ((W - 766 s) / 2, H - 2 a80)); p3 is 580 for the Saved Games scene and 200 for the welcome scene
// +[BaseHoScene fromScene:forward:] 0x100007180: CCTransition SlideInR (forward) or SlideInL (back), 0.5 s (0x3f000000), the new scene sliding in over the old one with an ease-out of rate 2 (1 - (1 - t)^2; the style sheet's ios-slide-r / ios-slide-l)
let slideBack = false; // set where the app goes back to the Welcome scene (goBack), read when the Welcome scene is built
function sceneBase(root, p3, slide) {
  if (slide) { root.classList.add('ios-slide-' + slide); root.addEventListener('animationend', () => root.classList.remove('ios-slide-' + slide), { once: true }); }
  const gd = BGD(), a80 = gd.a80, W = SCREEN.winW, H = SCREEN.winH, s = H / 768, m = 4 * s, stripW = 774 * s;
  const add = (e) => { root.append(e); return e; };
  const box = (cls, l, b, w, h) => { const e = UIEl('div', cls); e.style.cssText = `position:absolute;left:${bpt(l)};bottom:${bpt(b)};width:${bpt(w)};height:${bpt(h)}`; return add(e); };
  box('ios-sgw', W - m - stripW, m, stripW, H - 2 * m);
  box('ios-sgd', W - 2 * m - 766 * s, 2 * m, 766 * s, (p3 + 20) * s);
  { const im = pic('blend_sprite'); im.style.cssText = `position:absolute;width:${bpt(766 * s)};height:${bpt(160 * s)};right:${bpt(2 * m)};bottom:${bpt(p3 * s)}`; add(im); }
  const nameS = Math.min(1, H * 0.7 / 600), hoName = pic('spacewardho_name');
  hoName.style.cssText = `width:${bpt(118 * nameS)};height:${bpt(592 * nameS)};touch-action:none`; hoName.className = 'ios-sgname';
  add(put(hoName, (W - 766 * s) / 2, H - 2 * a80, 0.5, 1));
  return { gd, a80, W, H, s, m, stripW, hoName };
}
// the picture at its own size in points (a sprite file is drawn at its size)
function picPt(name, cls, k = 1) { const im = pic(name, cls), f = () => { im.style.width = bpt(im.naturalWidth * k); im.style.height = bpt(im.naturalHeight * k); }; if (im.complete && im.naturalWidth) f(); else im.addEventListener('load', f); return im; }
const rulesNow = () => { let r = null; try { r = localStorage.getItem('ho5.rules'); } catch (e) {} return r && HO.RULESETS[r] ? r : (HO.defaultRules ? HO.defaultRules() : HO.newestRules()); };
// BaseHoScene's other parts (addTitleAndFadedBox 0x100007238, updateScore 0x100007b3c, facebook 0x100007e54, twitter 0x100007eec), every scene that has the strip:
// bottom of the area left of the strip, centred on it ((W - strip) / 2), a80 up: the buttons button_leaderboards and button_achievements (scale a68 = 1, a80 apart; pressed: the same picture at 0x7d7d7d), over them (2 a80 above) the rank node
// (hidden until the player has master points: Rank: %s and Master Points: %u, templates 24 and 25, Arial a38, 16 on an iPad, centred, a80 between), and top right of that area ((W - strip) - a80, H - a80, anchor (1, 1)) the
// facebook and twitter buttons (a80 apart, the highlighted picture when pressed): Facebook opens fb://profile/550108308395194 if the device can, else http://facebook.com/AritonGames; Twitter http://twitter.com/aritongames.
// The pictures are the bundle's -hd files (twitter-hd 108 px, button-leaderboards-hd 88 px): drawn at half their pixels in points, as a Retina device draws them (content scale 2) and as an iPad
// draws the plain ones (54 and 44 px; there are no -ipad files); Jake's IMG_0002 has Twitter's circle about 44 points across (its 54 has a margin) and the Game Center buttons 44 (until 16 Dec 2026 drawn at full pixels).
// The buttons call showLeaderboard and showAchievements of Game Center; a browser cannot sign in to it, so they open the remake's own lists, kept in the browser (and the points are the browser's). The Android build has no Game Center (its screens have no buttons or rank).
function sceneChrome(root, B) {
  const { a80, W, stripW } = B, pad = SCREEN.pad, rid = rulesNow(), RS = HO.RULESETS[rid] || {}, gcOn = !!((RS.screens || {}).gameCenterButtons && RS.gameCenter && RS.gameCenter.leaderboards.length);
  const press = (b, hl) => { b.addEventListener('pointerdown', () => b.classList.add('dn')); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => b.classList.remove('dn')); return b; };
  const btn = (n, label0, fn, hl) => { const label = window.HOUI ? HOUI.tr(label0) : label0, b = UIEl('button', 'ios-cc' + (hl ? ' hl' : ''), { type: 'button', 'aria-label': label, title: label }, picPt(n, null, 0.5)); if (hl) b.append(picPt(hl, null, 0.5)); b.addEventListener('click', (e) => { e.stopPropagation(); fn(); }); return press(b); };
  const gc = (word) => () => { const t = [...document.querySelectorAll('#titlescreen .tscreen')].find(x => x.textContent === word); if (t) t.click(); };
  if (gcOn) {
    const col = UIEl('div', 'ios-ccl'); col.style.cssText = `position:absolute;left:${bpt((W - stripW) / 2)};bottom:${bpt(a80)};transform:translateX(-50%);display:flex;flex-direction:column-reverse;align-items:center;gap:${bpt(2 * a80)}`;
    const row = UIEl('div', 'ios-ccr'); row.style.cssText = `display:flex;gap:${bpt(a80)}`;
    row.append(btn('button-leaderboards', 'Leaderboards', gc('Leaderboards')), btn('button-achievements', 'Achievements', gc('Achievements')));
    const rank = UIEl('div', 'ios-ccrank'); rank.style.cssText = `display:none;flex-direction:column;align-items:center;gap:${bpt(a80)};color:#fff;font-size:${bpt(pad ? 16 : BGD().a38)};line-height:${bpt(Math.ceil((pad ? 16 : BGD().a38) * ARIAL_LINE))};white-space:nowrap`;
    let pts = 0; try { pts = ((A() && A().gameCenterRec ? A().gameCenterRec(RS.gameCenter) : JSON.parse(localStorage.getItem(RS.gameCenter.key))) || {}).master_points | 0; } catch (e) {} // (the shared total of 5.0.5's family: js/skins/classic/ui.js joinRanks)
    if (pts) {
      const R = (HO.DATA.ranks || []).map(r => r[1]); let i = 0; while (i + 1 < R.length && pts >= R[i + 1]) i++;
      const t1 = UIEl('span'), t2 = UIEl('span'); t1.textContent = fillT(tmplS(24), (HO.DATA.ranks[i] || [''])[0]); t2.textContent = fillT(tmplS(25), pts);
      rank.append(t1, t2); rank.style.display = 'flex';
    }
    col.append(row, rank); root.append(col);
  }
  const sc = UIEl('div', 'ios-ccs'); sc.style.cssText = `position:absolute;right:${bpt(stripW + a80)};top:${bpt(a80)};display:flex;flex-direction:column;align-items:flex-end;gap:${bpt(a80)}`;
  // Twitter over Facebook: the menu is made [facebook, twitter] and laid out by the app's own alignChildrenVerticallyWithPadding:, which the decompile does not show; Jake's iOS shot 002 and
  // the Fire's title shot both have Twitter on top (29 Nov 2026; the remake had Facebook on top)
  sc.append(btn('twitter', 'Twitter', () => leaveNotice('Twitter', 'http://twitter.com/aritongames'), 'twitter-highlighted'), btn('facebook', 'Facebook', () => leaveNotice('Facebook', 'http://facebook.com/AritonGames'), 'facebook-highlighted'));
  root.append(sc);
}
// a StarMenuItem: the picture, the label at its right end
const starItem = (text, hat, size, onClick, scale) => {
  const sc = scale || 1, b = UIEl('button', 'ios-smi', { type: 'button' });
  b.style.cssText = `height:${bpt(80 * sc)}`;
  const g = pic('big_button'); g.style.cssText = `width:${bpt(80 * sc)};height:${bpt(80 * sc)}`; b.append(g);
  if (hat) { const h = pic('bighat_button'); h.style.cssText = `position:absolute;left:${bpt(-5 * sc)};bottom:${bpt(18 * sc)};width:${bpt(88 * sc)};height:${bpt(80 * sc)}`; b.append(h); }
  const t = UIEl('span', 'ios-smt', { style: `font-size:${bpt(size * sc)}` }); t.textContent = text; b.append(t);
  if (onClick) b.addEventListener('click', (e) => { e.stopPropagation(); onClick(); });
  return b;
};

// -[WelcomeScene init] 0x10001dad0 (read in the disassembly): the scene's base with p3 = 200 (sceneBase), the HoGuy sprite (hoguy_0-19, the first frame) at (W - strip / 2, 0.7 H) scaled 2 s x the content scale factor
// (CCDirector's: enableRetinaDisplay 0x100077a78, called at launch, sets 2 unless UIScreen's scale is 1, here the page's devicePixelRatio; the guy's scale is (H / 768) x 2 x it, read from the code), the StarMenuItems New Game (Misc 70, the default one, with the hat), Continue (71, disabled with no saved game: opacity 100 of 255) and Help (72), all
// at the scale that makes the first's width a quarter of the strip, spaced (strip - their widths) / 5 (also at both ends), in a menu anchored (0.5, 0) at (W - strip / 2, 100 s); the version label (Arial a38, white,
// "%@ (%@)" (FUN_10008efb4) with CFBundleShortVersionString and CFBundleVersion: 1.2.9 (811605); the Android build's own are 1.2.8 (811597)) anchored (1, 0) at (W - 3 a80, 3 a80); and the base scene's other parts (sceneChrome).
// The three buttons are the page's own #tnew, #tcont and #thelp (their handlers kept), put in the scene; the page's other controls (importing a game, the skin and language pickers, the account, the credits) are the
// remake's and sit in a panel behind a small "Remake options" button (the app has none of them).
function buildWelcome(ts) {
  let fr = ts.querySelector('.ios-frame');
  if (fr) { const tb = ts.querySelector('.tbtns'); if (tb) for (const id of ['thelp', 'tcont', 'tnew']) { const b = fr.querySelector('#' + id); if (b) tb.prepend(b); } fr.remove(); } // (the page's buttons go back before the scene is built again)
  const root = UIEl('div', 'ios-sg ios-welcome');
  const wslide = slideBack; slideBack = false;
  // The scene is built at the app's own window size (an iPad's 1024 x 768 or an iPhone's 568 x 320 points: the device the window would be) and shown FRAMED on the title page, scaled to fit,
  // beside the remake's credits and options; a game starting hides the title and the game's screen takes the whole window. The frame is the remake's (the app has none).
  // On a phone held sideways (the iPhone layout, landscape, too narrow for the credits beside it) the window is the device: the scene is built at its size and fills it, unframed, as the app's
  // does (Jake's iPhone shot IMG_0002, 667 x 375 points, 16 Dec 2026); the remake's options are below it, a scroll away.
  const full = !SCREEN.pad && window.innerWidth > window.innerHeight && window.innerWidth < 900;
  const dw = full ? window.innerWidth : SCREEN.pad ? 1024 : 568, dh = full ? window.innerHeight : SCREEN.pad ? 768 : 320, keep = [SCREEN.winW, SCREEN.winH];
  SCREEN.winW = dw; SCREEN.winH = dh;
  try { return buildWelcomeIn(ts, root, wslide, dw, dh, full); } finally { SCREEN.winW = keep[0]; SCREEN.winH = keep[1]; }
}
function buildWelcomeIn(ts, root, wslide, dw, dh, full) {
  // the items' font: -[WelcomeScene init] sets StarMenuItem's size to DAT_1001489e0 before making them, 24 on every device (+[GraphicDefines setup] sets it on neither; StarMenuItem's
  // default, setDefaultFontAndSize, is a20: 19, 14 on an iPhone, which the remake had here until 16 Dec 2026). Jake's IMG_0002: "New Game" 56 points wide, 24's sum gives 54.
  const B = sceneBase(root, 200, wslide ? 'l' : null), { gd, a80, W, H, s, stripW } = B, fsz = 24;
  root.style.cssText = `--pt:1px;position:absolute;left:0;top:0;width:${dw}px;height:${dh}px;transform-origin:0 0`;
  const guy = pic('hoguy_0', 'ios-wguy'); guy.style.cssText = 'position:absolute;pointer-events:none';
  const csf = (window.devicePixelRatio || 1) > 1 ? 2 : 1, gk = 2 * s * csf, setGuy = () => { guy.style.width = bpt(guy.naturalWidth / 2 * gk); guy.style.height = bpt(guy.naturalHeight / 2 * gk); };
  if (guy.complete && guy.naturalWidth) setGuy(); else guy.addEventListener('load', setGuy);
  root.append(put(guy, W - stripW / 2, 0.7 * H, 0.5, 0.5));
  const btns = [['tnew', 70, true], ['tcont', 71, false], ['thelp', 72, false]].map(([id, n, def]) => ({ b: document.getElementById(id), t: miscS(n), def })).filter(x => x.b);
  const wid = (x) => 80 + textW(x.t, fsz), k = (stripW / 4) / wid(btns[0]), sum = btns.reduce((a, x) => a + wid(x) * k, 0), gap = (stripW - sum) / 5;
  const menu = UIEl('div', 'ios-wmenu'); menu.style.cssText = `position:absolute;left:${bpt(W - stripW / 2)};bottom:${bpt(100 * s)};transform:translateX(-50%);display:flex;align-items:flex-start;gap:${bpt(gap)};padding:0 ${bpt(gap)}`;
  for (const x of btns) {
    x.b.textContent = x.t; x.b.className = 'ios-smb' + (x.def ? ' hat' : ''); x.b.removeAttribute('style');
    x.b.style.cssText = `--k:${k};--fs:${fsz};--big:url(${new URL(HOTHEME.dir + 'sprites/big_button.png', location.href).href});--hat:url(${new URL(HOTHEME.dir + 'sprites/bighat_button.png', location.href).href})`;
    menu.append(x.b);
  }
  root.append(menu);
  const ver = /android/.test(rulesNow()) ? '1.2.8 (811597)' : '1.2.9 (811605)', vl = UIEl('div', 'ios-wver'); vl.textContent = ver; /* FUN_10008efb4 (WelcomeScene init's caller): "%@ (%@)"; "Spaceward Ho: Version %@ (%@)" is the e-mail's (WelcomeScene email, SavedGameScene emailGame). Jake's shot 002: "1.2.9 (811605)" */
  vl.style.cssText = `font-size:${bpt(gd.a38)};color:#fff;white-space:nowrap`; root.append(put(vl, W - 3 * a80, 3 * a80, 1, 0));
  sceneChrome(root, B);
  const inner = UIEl('div', 'ios-fscr', null, root), fr = UIEl('div', 'ios-frame' + (full ? ' full' : SCREEN.pad ? ' pad' : ' phone'), null, inner);
  ts.classList.toggle('ios-wfull', !!full);
  const fit = () => {
    const vw = window.innerWidth, vh = window.innerHeight, wide = vw >= 900 && vw > vh * 1.05, bz = full ? 0 : SCREEN.pad ? 22 : 16;
    const k0 = full ? Math.min(vw / dw, vh / dh) : wide ? Math.min((vw - 96 - 380 - 2 * bz) / dw, (vh - 48 - 2 * bz) / dh) : (vw - 24 - 2 * bz) / dw, kk = Math.max(0.2, Math.min(k0, wide ? 2 : 1.6));
    ts.classList.toggle('ios-wide', wide);
    fr.style.setProperty('--bz', bz + 'px'); fr.style.setProperty('--fk', String(kk));
    inner.style.width = dw * kk + 'px'; inner.style.height = dh * kk + 'px'; root.style.transform = `scale(${kk})`;
  };
  fit();
  if (!ts._iosFit) { ts._iosFit = true; window.addEventListener('resize', () => { if (!ts.hidden && ts._iosFitFn) ts._iosFitFn(); }); }
  ts._iosFitFn = fit;
  ts.classList.add('ios-wel');
  ts.prepend(fr);
  return root.querySelector('.ios-wguy');
}
// -[MiniGalaxyNode updateGalaxy:extra:] 0x10001d6fc and draw 0x10001d938 (the Saved Games item's picture; MiniGalaxy / MiniGalaxyParticle, the particle classes, have no caller): content size 12.5 a80 x the item's height,
// anchor (0, 0.5) at (a80, height / 2); each star is a point at ((w - size k) / 2 + k (x10 / 10), (h - size k) / 2 + k (y10 / 10)) (the integer tenths, divided by 10 as integers; y up), size the game's short +0x222 (the galaxy's extent in the units of x10 / 10: a map unit is 2 of them, so 2 x G.W; the remake's reading of the field, not seen set) and k = w / 93 + (w / 245 - w / 93) x (size - w / 93) / 214 (the constants 93, 245 and 214, as the code has them); drawn white, smooth, GL point size 2.0 (device pixels)
function miniGalaxy(it, g, w, h, itemH, a80) {
  let G = null; try { G = HO.load(g.data); } catch (e) { return; }
  if (!G || !G.stars) return;
  const size = Math.round(2 * G.W), k0 = w / 93, k = k0 + ((w / 245 - k0) * (size - k0)) / 214;
  const dpr = window.devicePixelRatio || 1, cv = UIEl('canvas', 'ios-sgmg', { 'aria-hidden': 'true' });
  cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
  cv.style.cssText = `position:absolute;left:${bpt(a80)};bottom:${bpt((itemH - h) / 2)};width:${bpt(w)};height:${bpt(h)}`;
  const x = cv.getContext('2d'); x.fillStyle = '#fff';
  for (const st of G.stars) {
    const px = (w - size * k) * 0.5 + k * Math.trunc(Math.trunc(st.x10) / 10), py = (h - size * k) * 0.5 + k * Math.trunc(Math.trunc(st.y10) / 10);
    x.beginPath(); x.arc(px * dpr, (h - py) * dpr, 1, 0, 6.2832); x.fill(); // a 2 pixel point (the radius 1 pixel)
  }
  it.append(cv);
}
function openSavedIOS(c) {
  const root = UIEl('div', 'hoscreen ios-sg', { role: 'dialog', 'aria-modal': 'true', 'aria-label': miscS(142) });
  const B = sceneBase(root, 580, 'r'), { gd, a80, W, H, s, m, stripW, hoName } = B, pad = SCREEN.pad;
  const add = (e) => { root.append(e); return e; };
  const fsz = pad ? 19 : 14;
  const back = starItem(miscS(140), true, fsz, () => { close(); slideBack = true; c.back(); }); back.classList.add('sback');
  let delMode = false, emailMode = false;
  const del = starItem(miscS(141), false, fsz, () => { delMode = !delMode; emailMode = false; refresh(); });
  const menu = UIEl('div', 'ios-sgm'); menu.style.cssText = `position:absolute;right:${bpt(10 * a80)};bottom:${bpt(a80)};display:flex;gap:${bpt(20 * a80)};align-items:flex-end`;
  menu.append(back, del); add(menu);
  const menuH = 80;
  const title = UIEl('div', 'ios-sgt', { style: `font-size:${bpt(gd.a18 === 24 ? 48 : 24)}` }); title.textContent = miscS(142);
  const tx = W - stripW / 2, ty = H - 2 * a80, th = Math.ceil((pad ? 48 : 24) * ARIAL_LINE);
  add(put(title, tx, ty, 0.5, 1));
  const many = UIEl('div', 'ios-sgt ios-sgmany', { style: `font-size:${bpt(gd.a38)}` }); many.textContent = miscS(171);
  const lh = Math.ceil(gd.a38 * ARIAL_LINE), my = ty - th - 2 * a80 - lh / 2; // centerBelow:padding: 2 a80
  add(put(many, tx, my, 0.5, 0.5));
  const y0 = menuH + a80 * 4 + a80, rectH = Math.max(40, (my - lh) - y0 - 2 * a80);
  const list = UIEl('div', 'ios-sgl'); list.style.cssText = `position:absolute;left:${bpt(W - stripW)};bottom:${bpt(y0)};width:${bpt(stripW)};height:${bpt(rectH)};gap:${bpt(a80)}`; add(list);
  const itemH = (a80 > 4 ? 13.75 : 16) * a80, itemW = 75 * a80, now = Date.now();
  const sys = (i) => { const w = appWord('sys', i); return w.no ? w.text : (window.HOUI ? HOUI.tr(w.text) : w.text); };
  const T = (x) => (window.HOUI ? HOUI.tr(x) : x);
  const items = [];
  const games = c.list.slice(0, 20);
  const fit = (text, w, size) => { let z = size; while (z > 6 && textW(text, z) > w) z -= 1; return z; };
  const build = (g) => {
    const it = UIEl('div', 'ios-sgi'); it.style.cssText = `width:${bpt(itemW)};height:${bpt(itemH)}`; it.tabIndex = 0; it.setAttribute('role', 'button');
    it.append(UIEl('i', 'ios-sgb', null, UIEl('i')));
    const yr = UIEl('span', 'ios-sgy', { 'aria-hidden': 'true', style: `transform:translateY(50%) scale(${a80 / 8})` }), ys = String(g.year);
    for (const ch of ys) yr.append(UIEl('i', null, { style: `--d:${ch}` }));
    const mgw = 12.5 * a80, yx = a80 + mgw + a80, ylw = ys.length * 26 * a80 / 8;
    miniGalaxy(it, g, mgw, 13.75 * a80, itemH, a80);
    yr.style.cssText += `;left:${bpt(yx)};bottom:${bpt(itemH / 2)}`; it.append(yr);
    const X = 2.5 * a80 + mgw + ylw, tw = itemW - X, sz = pad ? 16 : 9;
    let info = null; try { const G = HO.load(g.data); info = { n: G.players.length, home: homeLevel(G, G.players.find(q => q.human) || G.players[0]), bb: !!(G.opts && G.opts.buddies), diff: HO.rules(G).difficulty ? HO.rules(G).difficulty(Object.assign({}, G.opts, { armageddons: G.armageddons || 0 })) : 0 }; } catch (e) { /* (a game this page cannot read) */ }
    const lines = [];
    if (info) lines.push(fillT(T(tmplS(32)), info.n, info.home ? sys(info.home - 1) : '', T(info.bb ? 'w/' : 'w/o'), info.diff));
    lines.push(fillT(T(tmplS(33)), relDate(g.when, now)), fillT(T(tmplS(34)), relDate(g.id, now)));
    if (g.over && g.year >= 2000) lines.push(fillT(T(tmplS(35)), g.year));
    let y = itemH - a80;
    lines.forEach((t, i) => {
      const z = i === 0 ? fit(t, tw, sz) : sz, e = UIEl('span', 'ios-sgline', { style: `font-size:${bpt(z)}` }); e.textContent = t;
      e.style.cssText += `;left:${bpt(X)};bottom:${bpt(y)};transform:translateY(100%)`; it.append(e);
      y -= (i === 0 ? sz + 2 : Math.ceil(sz * ARIAL_LINE)) + 2;
    });
    const sm = starItem('', false, fsz, null, 0.5); sm.className = 'ios-smi ios-sgx'; sm.style.cssText += `;position:absolute;right:${bpt(a80)};bottom:${bpt(itemH * 0.5)};transform:translateY(50%)`; sm.hidden = true; sm.tabIndex = -1; it.append(sm);
    const act = () => {
      if (delMode) { c.del(g); it.remove(); items.splice(items.findIndex(x => x.it === it), 1); if (!items.length) { close(); slideBack = true; c.back(); return; } many.hidden = c.count() < 21; return; }
      if (emailMode) { c.download(g); return; }
      close(); c.open(g);
    };
    it.addEventListener('click', act); it.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    items.push({ it, sm }); list.append(it);
  };
  games.forEach(build);
  many.hidden = c.count() < 21;
  const refresh = () => {
    for (const x of items) { x.sm.hidden = !(delMode || emailMode); const t = x.sm.querySelector('.ios-smt'); if (t) t.textContent = delMode ? miscS(141) : T('Email'); }
    del.classList.toggle('on', delMode);
  };
  // touching the name for over 3 seconds (ccTouchBegan / ccTouchEnded: touchInHoName)
  let t0 = 0;
  hoName.addEventListener('pointerdown', (e) => { t0 = Date.now(); e.preventDefault(); });
  hoName.addEventListener('pointerup', () => { if (t0 && Date.now() - t0 > 3000) { delMode = false; emailMode = true; refresh(); } t0 = 0; });
  const close = () => { c.close(); };
  sceneChrome(root, B);
  c.mount(root);
  return true;
}
// -[PreferencesLayer initDialog] 0x1000a6a4c, setupPreferenceXPosition:yPosition:label:tag:choiceLabel: 0x1000a7b3c, valueChanged:tag: 0x1000a799c, the toggles 0x1000a75dc-0x1000a7940, doClose: 0x1000a74c8
// (the numbers read in the assembly; H the dialog's height, y up). The message Misc 82. Eight rows, the first (Event Messages, 195) with its centre H - 60 (H - 90 on an iPad), each next 32.5 (19 + 2.25 a88) lower; a row is
// the title (Arial 14, anchored at its left, middle) at x 4 a88 (Messages, Battles, Hints and Best Buddies at 5.5 a88), a switch (a CCSliderDeluxe 10 a88 wide, anchored at its left) at x 24 a88, and the words of its
// state (Arial 14) 20 right of the switch. A switch is on at 50 or over of its 100 (the thumb is left where the finger lets go), the words follow (Show / Hide ...); Event Messages on Hide hides the switches and words
// of the four rows under it (the titles are plain labels no field holds, and stay). "Review Battle Speed:" (Misc 97, Arial 14) centred at (60 a88, the Hints row's y), the slider (28 a88 wide, scale 0.125 a88, anchored at its
// bottom middle) 6 a88 under that, Slow (98) and Fast (99) (Arial 11, anchored at their bottom middles) 20 under it, 30 inside the ends of its unscaled width; its value is 30 - delay, the delay (int)(30 - 30 x value).
// The check keeps all of it, the cross nothing. The remake's own options are in a separate window (a browser has no use for the others), reached by a small button under the dialog.
function openPrefsIOS(P) {
  const { D, W } = P, a = A();
  const pad = SCREEN.pad;
  const L = appDialog({ message: miscS(82), label: miscS(82),
    build(dlg, cw, ch, gd) {
      const a88 = gd.a88, rowsDef = [['show', 195, 186, 187, 0], ['important', 196, 188, 189, 1], ['review', 197, 190, 154, 1], ['hints', 198, 105, 104, 1], ['buddies', 149, 105, 104, 1], ['celsius', 14, 192, 191, 0], ['sound', 199, 105, 104, 0], ['male', 200, 193, 194, 0]];
      let y = ch - (pad ? 90 : 60); const pos = {}, under = [];
      for (const [k, t, on, off, ind] of rowsDef) {
        if (k !== 'show') y -= 19 + a88 * 2.25;
        pos[k] = y;
        const title = dlabel(miscS(t), 14, a88 * 4 + (ind ? a88 * 1.5 : 0), y, 0, 0.5);
        const words = dlabel('', 14, a88 * 24 + a88 * 10 + 20, y, 0, 0.5);
        const sw = ccSlider(a88 * 10, (f) => { D[k] = Math.fround(f * 100) >= 50; D_sync(); });
        sw.set(D[k] ? 1 : 0);
        dlg.append(title, put(sw.el, a88 * 24, y, 0, 0.5), words);
        if (ind) under.push(sw.el, words);
        const upd = () => { words.textContent = miscS(D[k] ? on : off); };
        sw.upd = upd; pos[k + '_sw'] = sw;
      }
      function D_sync() {
        for (const k of ['show', 'important', 'review', 'hints', 'buddies', 'celsius', 'sound', 'male']) pos[k + '_sw'].upd();
        for (const e of under) e.style.visibility = D.show ? '' : 'hidden';
      }
      D_sync();
      const hy = pos.hints, sx = a88 * 60, sw2 = a88 * 28;
      dlg.append(dlabel(miscS(97), 14, sx, hy, 0.5, 0.5));
      const sp = ccSlider(sw2, (f) => { const delay = Math.trunc(Math.fround(30 - Math.fround(Math.fround(f) * 30))); D.speed = 30 - delay; });
      sp.set(D.speed / 30);
      const spEl = put(sp.el, sx, hy - a88 * 6, 0.5, 0); spEl.style.transform += ` scale(${a88 * 0.125})`; spEl.style.transformOrigin = '50% 100%';
      dlg.append(spEl);
      dlg.append(dlabel(miscS(98), 11, sx - sw2 / 2 + 30, hy - a88 * 6 - 20, 0.5, 0), dlabel(miscS(99), 11, sx + sw2 / 2 - 30, hy - a88 * 6 - 20, 0.5, 0));
    },
    ok() { P.ok(); } });
  // the remake's own options (a browser's: sound effects of its own, modern conveniences, tips): not in the app, so a small plain button outside the dialog
  const ro = UIEl('button', 'ios-bmi ios-bremake', { type: 'button' }); ro.textContent = 'Remake options…'; ro.setAttribute('translate', 'yes');
  ro.addEventListener('click', (e) => { e.stopPropagation(); P.options(); });
  L.scrim.append(ro);
  return L;
}
// -[WebViewDialog initDialog] 0x1000b92b0, setupResource: 0x1000b94a8, webView:shouldStartLoadWithRequest:navigationType: 0x1000b9618, backButtonPressed 0x1000b9784 (WelcomeScene doHelp 0x10001e0e0 hands it
// help_index_iphone, or help_index on an iPad): a dialog as big as the screen (scale 1), the message "Spaceward Ho Help" (a literal, in English), the mini close button, and a UIWebView (black, not opaque) 24 points
// narrower than the dialog (12 each side), from 68 under the top to 28 above the bottom (the frame's height is the dialog's less 96, its centre 20 under the middle). Links: a page that is not a file (a web address,
// mail) is opened outside the app; "closeme.html" closes the help; the rest load in place. Back (backButtonPressed): on the index page it closes, else the web view goes back. The page is the help's own HTML
// (assets/skins/ios/help, help-fr, help-tr: the game's language), in a frame; the browser's own back button (Escape closes)
function openHelpIOS(url) {
  const gd = BGD(), { k } = dlgGeom(), cw = Math.trunc(dlgW() / k), ch = Math.trunc(dlgH() / k);
  if (!SCREEN.pad) url = url.replace(/help_index\.html$/, 'help_index_iphone.html');
  const L = dialogLayer(cw, ch, k, 'Spaceward Ho Help', () => {});
  const close = () => { fr.remove(); L.scrim.remove(); document.removeEventListener('keydown', esc, true); };
  const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  document.addEventListener('keydown', esc, true);
  const msg = UIEl('div', 'ios-omsg', { style: `width:${bpt(cw - gd.a80 * 4)};font-size:${bpt(SCREEN.pad ? 24 : 18)}` });
  msg.textContent = 'Spaceward Ho Help'; msg.setAttribute('translate', 'no');
  L.dlg.append(put(msg, cw / 2, ch - gd.a80 * 4, 0.5, 1));
  const x = UIEl('button', 'ios-gx', { type: 'button', 'aria-label': 'Close' }, pic('button-x'));
  x.addEventListener('click', (e) => { e.stopPropagation(); close(); });
  L.dlg.append(x);
  const fr = UIEl('iframe', 'ios-help', { src: url, title: 'Spaceward Ho Help', style: `left:${bpt(12)};top:${bpt(68)};width:${bpt(cw - 24)};height:${bpt(ch - 96)}` });
  L.dlg.append(fr);
  fr.addEventListener('load', () => {
    let d; try { d = fr.contentDocument; } catch (e) { return; }
    if (!d) return;
    // the German help with the unofficial patch on: the patch's German over its text too (HO.dePatchText: Schilder -> Schilde,
    // Weite -> Reichweite, as on the screen; 15 Dec 2026), so the help matches the patched game
    if (/\/help-de\//.test(url) && window.HOUI && HOUI.patch && window.HO && HO.dePatchText) {
      const w = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeValue = HO.dePatchText(n.nodeValue);
    }
    d.addEventListener('click', (e) => {
      const an = e.target.closest && e.target.closest('a[href]'); if (!an) return;
      const href = an.getAttribute('href');
      if (/closeme\.html$/.test(href)) { e.preventDefault(); close(); }
      else if (/^[a-z][a-z0-9+.-]*:/i.test(href) && !/^file:/i.test(href)) { e.preventDefault(); leaveNotice('', an.href); }
    });
  });
  pushScrim(L.scrim);
  return L;
}
// -[AutoPlayLayer initDialog] 0x100096584, valueChanged:tag: 0x100097aa0, showPlayOneTurn 0x100097ddc / showJustEndTurns 0x10009801c / showPlayForMe 0x10009822c, togglePlayOneTurn 0x1000978ec, toggleEndMyTurns
// 0x1000979fc, toggleAutoPlay 0x10009795c, doClose: 0x100097870 (positions read in the assembly; a88 = 6, 8 on an iPad; H the dialog's height; y up). The message Misc 118. The state slider (tag 3, 40 a88 wide) is centred at
// H - trunc(6.875 a88 + trunc(3.75 a88)) (63): up to 33 per cent of it is "Play One Turn" (Misc 119, or 184 "Already Played One Turn" when the computer has played this turn, when the check goes too), 34 to 67
// "Just End My Turns Only" (134), 68 and over "Computer Play For Me" (133); the state's label (Arial a18) hangs from 3.5 a88 under the slider, centred. The Friendly (124) - Aggressive (125) slider (tag 2, 30 a88 wide)
// at (W / 4, H - trunc(18 a88 + trunc(3.75 a88))) and the No Defense (126) - Dig In (127) slider (tag 1) at (3 W / 4, the same), the end words (Arial a38) hanging 10 under the sliders' bottoms from their ends; values
// (int)(value x 100), set from the preferences (aggressiveness +0x219, defensiveness +0x21a; first 50 and 50). The toggle (a CCMenuItemFont in Arial at 0.75 of the class's global font size: a30 from the gear's init, 16 once Organize Fleets was opened in this game) of "Do NOT
// Turn Off When Something Interesting Happens" (135) / "Do Turn Off ..." (136), centred at H - trunc(30 a88 + trunc(3.75 a88)), index from +0x21b (first 1). The seconds slider (tag 4, 15 a88 wide, value
// seconds / 10, seconds from +0x21e, first 4) at (27 a88, trunc(3.125 a88 + trunc(3.75 a88))) with "0" (128) and "10" (129) under its ends, "Click through the" (130) and "messages every" (131) right-aligned
// 10 left of it (7.5 and 3.75 above and below its middle), the number (Arial a18) 10 right of it and "seconds" (132, Arial 16) 10 further. Just End My Turns shows the toggle and the seconds; Computer Play For Me
// all. The check: Play One Turn has the computer plan this turn (the orders, the turn not ended); the others save the choices, set auto play on and start it (the computer plays, or only ends turns; the
// seconds between messages; the toggle's choice stops it on something interesting). The browser keeps the toggle and the seconds in 'ho.ios.auto'
let playedOne = null;
function readAuto() { try { const v = JSON.parse(localStorage.getItem('ho.ios.auto')); if (v && typeof v.every === 'number') return v; } catch (e) {} return { stop: 1, every: 4 }; }
function openAutoPlayIOS() {
  const a = A(), G = a.G, p = a.me(), rs = HO.rules(G), auto = readAuto();
  const cur = rs.autoPlaySettings ? rs.autoPlaySettings(G, p) : { aggr: 50, colDef: 50 };
  const V = { aggr: cur.aggr, def: cur.colDef, stop: auto.stop ? 1 : 0, secs: auto.every };
  let state = 1;
  const played = () => !!playedOne && playedOne.G === G && playedOne.turn === G.turn && playedOne.me === a.ME;
  const pct = (f) => Math.trunc(Math.fround(Math.fround(f) * 100));
  const L = appDialog({ message: miscS(118), label: miscS(118),
    build(dlg, cw, ch, gd, Lr) {
      const a88 = gd.a88, t375 = Math.trunc(a88 * 3.75), W = cw, H = ch;
      const yState = H - Math.trunc(a88 * 6.875 + t375), yDef = H - Math.trunc(a88 * 18 + t375), yStop = H - Math.trunc(a88 * 30 + t375), yRev = Math.trunc(a88 * 3.125 + t375);
      const sh = 19, els = {};
      const lab = (key, text, size, x, y, ax, ay) => { els[key] = dlabel(text, size, x, y, ax, ay); dlg.append(els[key]); return els[key]; };
      const stateSl = ccSlider(a88 * 40, (f) => { const v = pct(f); setState(v <= 33 ? 1 : v < 68 ? 2 : 3); });
      stateSl.set(0); dlg.append(put(stateSl.el, W / 2, yState, 0.5, 0.5));
      for (const [k, t] of [['p1', miscS(119)], ['pd', miscS(184)], ['je', miscS(134)], ['cp', miscS(133)]]) lab(k, t, gd.a18, W / 2, yState - a88 * 3.5, 0.5, 1);
      const offSl = ccSlider(a88 * 30, (f) => { V.aggr = pct(f); }), defSl = ccSlider(a88 * 30, (f) => { V.def = pct(f); });
      offSl.set(V.aggr / 100); defSl.set(V.def / 100);
      const ox = W * 0.25, dx = W * 0.25 * 3, ey = yDef - sh / 2 - 10, hw = a88 * 15;
      dlg.append(put(offSl.el, ox, yDef, 0.5, 0.5), put(defSl.el, dx, yDef, 0.5, 0.5));
      lab('fr', miscS(124), gd.a38, ox - hw, ey, 0, 1); lab('ag', miscS(125), gd.a38, ox + hw, ey, 1, 1);
      lab('nd', miscS(126), gd.a38, dx - hw, ey, 0, 1); lab('di', miscS(127), gd.a38, dx + hw, ey, 1, 1);
      const stop = UIEl('button', 'ios-bmi ios-bstop', { type: 'button', style: `font-size:${bpt((ccFontG === G ? 16 : gd.a30) * 0.75)}` });
      const stopText = () => { stop.textContent = miscS(V.stop ? 136 : 135); };
      stop.addEventListener('click', (e) => { e.stopPropagation(); V.stop = V.stop ? 0 : 1; stopText(); });
      stopText(); els.stop = stop; dlg.append(put(stop, W / 2, yStop, 0.5, 0.5));
      const rw = a88 * 15, rx = a88 * 27;
      const revSl = ccSlider(rw, (f) => { V.secs = Math.trunc(Math.fround(Math.fround(f) * 10)); num.textContent = String(V.secs); });
      revSl.set(V.secs / 10); dlg.append(put(revSl.el, rx, yRev, 0.5, 0.5)); els.rev = revSl.el;
      lab('z', miscS(128), gd.a38, rx - rw / 2, yRev - sh / 2 - 10, 0.5, 1); lab('t', miscS(129), gd.a38, rx + rw / 2, yRev - sh / 2 - 10, 0.5, 1);
      lab('ct', miscS(130), gd.a38, rx - rw / 2 - 10, yRev + a88 * 1.25, 1, 0.5); lab('me', miscS(131), gd.a38, rx - rw / 2 - 10, yRev - a88 * 0.625, 1, 0.5);
      const num = lab('n', String(V.secs), gd.a18, rx + rw / 2 + 10, yRev, 0, 0.5);
      lab('s', miscS(132), 16, rx + rw / 2 + 10 + labelW(String(V.secs), gd.a18) + 10, yRev, 0, 0.5);
      const gone = ['fr', 'ag', 'nd', 'di'];
      const all = { play: [offSl.el, defSl.el, ...gone.map(k => els[k]), stop, revSl.el, ...['z', 't', 'ct', 'me', 'n', 's'].map(k => els[k])] };
      const show = (list, on) => { for (const e of list) e.style.visibility = on ? '' : 'hidden'; };
      const end = [stop, revSl.el, ...['z', 't', 'ct', 'me', 'n', 's'].map(k => els[k])];
      function setState(s) {
        state = s;
        show([els.p1], s === 1 && !played()); show([els.pd], s === 1 && played()); show([els.je], s === 2); show([els.cp], s === 3);
        show([offSl.el, defSl.el, ...gone.map(k => els[k])], s === 3); show(end, s >= 2);
        Lr.bk.style.visibility = s === 1 && played() ? 'hidden' : '';
      }
      setState(1);
    },
    ok() {
      if (state === 1) { if (played()) return; HO.aiOf(G).turn(G, p); playedOne = { G, turn: G.turn, me: a.ME }; a.renderPanel(); a.draw(); a.save(); return; }
      try { localStorage.setItem('ho.ios.auto', JSON.stringify({ stop: V.stop, every: V.secs })); } catch (e) {}
      if (state === 3 && rs.autoPlaySettings) { rs.autoPlaySettings(G, p, { aggr: V.aggr, colDef: V.def }); a.save(); }
      a.runAutoPlay({ turns: Infinity, computer: state === 3, won: !!V.stop, lost: !!V.stop, news: !!V.stop, every: V.secs, stopButton: true });
    } });
  return L;
}
function openSingleShip(flow, cls, index) {
  const a = A(), G = a.G, p = a.me(), sid = flow.sid, gd = BGD(), queueMode = !!HO.feature(G, 'buildQueue') && !/^(ios|android)$/.test(G.rules || '');
  if (flow.single) { flow.single.remove(); flow.scrims = flow.scrims.filter(x => x !== flow.single); flow.single = null; }
  const { cw: W, ch: H, k } = dlgGeom();
  const close = () => { if (flow.single) { flow.single.remove(); flow.scrims = flow.scrims.filter(x => x !== flow.single); flow.single = null; } };
  const L = dialogLayer(W, H, k, 'Build', close), dlg = L.dlg;
  flow.single = L.scrim; flow.scrims.push(L.scrim);
  const hw = (W - 40) / 2, xc = hw / 2 + W / 2, step = SCREEN.pad ? gd.a80 * 4 : gd.a88 * 5, r = gd.a88 * 3;
  let selected = -1; // mSelected: the index into the player's types, -1 for a type not yet made
  let cur = { type: ShipClass[cls], R: 0, V: 0, W: 0, S: 0, M: 0 };
  const lv = () => ({ R: p.tech.range, V: p.tech.speed, W: p.tech.weapons, S: p.tech.shields, M: p.tech.mini });
  // the name: a BackgroundBorderNode 0x100093738 (fill 0xff5a1c18, a white border 2 points wide drawn 2 in) and a CCTextField (centred text, Arial 18) over it
  const nw = hw - 20, nameY = H - 16 - gd.a88;
  const nbg = UIEl('div', 'ios-bnbg', { style: `width:${bpt(nw)};height:${bpt(32)}` }, UIEl('i'));
  dlg.append(put(nbg, xc, nameY, 0.5, 1));
  const name = UIEl('input', 'ios-bname', { type: 'text', maxlength: '15', spellcheck: 'false', autocomplete: 'off', 'aria-label': 'Ship name', style: `width:${bpt(nw)};height:${bpt(32)};font-size:${bpt(gd.fi)}` });
  name.setAttribute('translate', 'no');
  dlg.append(put(name, xc, nameY - 5, 0.5, 1));
  let shipEl = null;
  const inSvc = bLabel('', gd.f, xc, nameY - 5 - 32 - 90, 0.5, 1, '#fff'); dlg.append(inSvc);
  // five technologies: the label at x 20, the SliderArray's right edge at width / 2 - 10, 30 apart (an iPad's 32)
  const labs = ['Range', 'Speed', 'Weapons', 'Shields', 'Mini'], maxLab = Math.max(...labs.map(t => textW(t, gd.f)));
  const dummy = 24 + 0 + textW('000', gd.f) + gd.a80 * 3; // (a SliderArray of width 0: the arrows, its "000" label, the gaps)
  const sw = hw - maxLab - dummy - 20;
  const T = labs.map((t, i) => {
    const y = H - 30 - i * step;
    dlg.append(bLabel(t, gd.f, 20, y, 0, 0.5, '#fff'));
    const S = sliderArray({ width: sw, change: () => techAdjusted() });
    S.min = (i === 0 || i === 4) ? 0 : 1; S.max = [p.tech.range, p.tech.speed, p.tech.weapons, p.tech.shields, p.tech.mini][i]; S.setValue(S.max); // adjustControlsForPlayer 0x1000b745c
    dlg.append(put(S.el, W / 2 - 10, y, 1, 0.5));
    return S;
  });
  // the costs: ValueWithLabel rows (the label at x 20 / width / 2, the value right at width / 2 - 10 / width - 20)
  const Y0 = nameY - 5 - 32 - 90 - step * 1.5, Y = [Y0, Y0 - r, Y0 - 2 * r, Y0 - 3 * r, Y0 - 4 * r, Y0 - 6 * r];
  const row = (text, col, y) => {
    const lx = col === 1 ? 20 : W / 2, vx = col === 1 ? W / 2 - 10 : W - 20;
    const lab = bLabel(text, gd.f, lx, y, 0, 0.5, '#fff'), val = bLabel('', gd.f, vx, y, 1, 0.5, '#fff');
    dlg.append(lab, val); return { lab, val, show(on) { lab.style.display = val.style.display = on ? '' : 'none'; } };
  };
  const dev = row(miscS(62), 1, Y[0]), pro = row(miscS(63), 1, Y[1]), tot = row(miscS(60), 2, Y[1]), met = row(miscS(64), 1, Y[2]), totM = row(miscS(61), 2, Y[2]),
    mon = row(miscS(24), 1, Y[3]), metL = row(miscS(23), 2, Y[3]);
  // Allow Debt: a two-word slider of 60 points, no arrows, at "No"
  const debtLab = bLabel(miscS(158), gd.f, 20, Y[4], 0, 0.5, '#fff'); dlg.append(debtLab);
  const debt = sliderArray({ width: 60, arrows: false, words: [miscS(159), miscS(160)], change: () => { updateDebt(); } }); debt.min = 0; debt.max = 1; debt.setValue(0);
  dlg.append(put(debt.el, W / 2 - 10, Y[4], 1, 0.5));
  // (Allow Debt is 5.0.5's, the Palm's and the apps' choice: rs.turn505, rs.allowDebt. Every other ruleset buys down to the borrowing limit, whatever the window, so there the row is
  // left out and the debt counted: a 3.0.1 game starts with no savings, and Build offered nothing on its first turn)
  if (!queueMode && !(HO.rules(G).turn505 || HO.rules(G).allowDebt)) { debt.setValue(1); debtLab.style.display = debt.el.style.display = 'none'; }
  if (queueMode) { debtLab.style.display = debt.el.style.display = 'none'; L.dlg.classList.add('ios-remake'); L.dlg.setAttribute('data-remake', 'queue'); } // (a queued ship is paid for over the turns: nothing to borrow now)
  const nl = bLabel(miscS(157), gd.f, 20, Y[5], 0, 0.5, '#fff'); dlg.append(nl);
  const bs = sliderArray({ width: (W - 40) / 2 * 0.5 * 1.25, change: () => updateCosts() });
  dlg.append(put(bs.el, gd.a80 + textW(miscS(157), gd.f) + 20, Y[5], 0, 0.5));
  // modern conveniences: the ruleset's limit on the ships built at a colony in a turn (one for each thousand people) is said when it is what holds the count back (the app only stops the slider)
  const popEl = UIEl('div', 'ios-bpop', { style: `width:${bpt(W * 0.4)};font-size:${bpt(Math.max(7, gd.f - 6))}` }); popEl.style.display = 'none'; dlg.append(put(popEl, W * 0.55, Y[4] - 8, 0, 0.5)); // (right of Allow Debt, which is empty: up to three lines in any language)
  const warnT = UIEl('div', 'ios-bwarnt'), warn = UIEl('div', 'ios-bwarn', { style: `width:${bpt(222.222)};font-size:${bpt(gd.f)}` }, warnT); dlg.append(put(warn, xc, nameY - 5 - 32 - 90 - 20, 0.5, 1)); warn.style.display = 'none';
  // the buttons: the cancel cross and the check, 4 apart, at (width - 4 a80, 4 a80), anchored right bottom (enableCloseButton:cancelButton: 0x1000bca44, setContentSize: 0x1000bcc94)
  const bx = UIEl('button', 'ios-bcancel', { type: 'button', 'aria-label': 'Cancel' }, pic('button-x')), bk = UIEl('button', 'ios-bcheck', { type: 'button', 'aria-label': 'Build' }, pic('button-check'));
  bx.addEventListener('click', (e) => { e.stopPropagation(); close(); });
  bk.addEventListener('click', (e) => { e.stopPropagation(); buildNow(); });
  const bm = UIEl('div', 'ios-bbtns', { style: `gap:${bpt(gd.a80)}` }, bx, bk); dlg.append(put(bm, W - gd.a80 * 4, gd.a80 * 4, 1, 0)); // (4 a80 up: setContentSize: 0x1000bcd34, as appDialog)

  // ---- the logic (BuildSingleShipDialog) ----
  const specOf = () => ({ type: cur.type, R: T[0].value, V: T[1].value, W: T[2].value, S: T[3].value, M: T[4].value });
  const shipRec = () => selected >= 0 ? designsOf(p)[selected] : null;
  // the record's costs (FUN_100037124): the first ship's whole price, the next ones', the metal
  function costs() {
    const d = shipRec(), spec = d || specOf(), c = HO.designCost(G, spec);
    const probe = d || Object.assign({}, spec, { built: 0, free: false, id: -1 });
    const first = HO.shipCostNow(G, p, probe);
    return { dev: first.money, pro: c.money, metal: c.metal, built: d ? d.built : 0, alive: d ? aliveOf(G, a.ME, d) : 0 };
  }
  function drawShip() {
    if (shipEl) shipEl.remove();
    const cv = a.IMG && HOTHEME.shipPic(shipRec() || specOf(), a.IMG);
    if (cv) { cv.className = 'ios-bshipc'; cv.style.width = bpt(cv.width); cv.style.height = bpt(cv.height); dlg.append(put(cv, xc, nameY - 5 - 32, 0.5, 1)); } // ShipNode ship, anchor (0.5, 1)
    shipEl = cv;
  }
  // -[BuildSingleShipDialog flashRed:] 0x1000b77f8: a CCTintTo to (255, 0, 0) over 1 s, then (255, 175, 175) over 0.2 s, for ever
  const flashing = new Map();
  function flash(r) {
    if (flashing.has(r.val)) return;
    const lead = r.val.animate([{ color: '#fff' }, { color: '#f00', offset: 1 / 1.2 }, { color: '#ffafaf' }], { duration: 1200, fill: 'forwards' });
    const anims = [lead]; flashing.set(r.val, anims);
    lead.onfinish = () => { if (flashing.get(r.val) === anims) anims.push(r.val.animate([{ color: '#ffafaf' }, { color: '#f00', offset: 1 / 1.2 }, { color: '#ffafaf' }], { duration: 1200, iterations: Infinity })); };
  }
  function calm(r) { const an = flashing.get(r.val); if (an) { an.forEach(x => x.cancel()); flashing.delete(r.val); } r.val.style.color = '#fff'; }
  // -[BuildSingleShipDialog determineCapacity] 0x1000b6a08
  function determineCapacity() {
    const c = costs(), d = shipRec();
    if (queueMode) { // the queue takes any number (99 here) while its slots allow: rs.queueSlots (a kind of ship each), rs.queueMergeAny (1.2, 2.0: a design already queued takes more), rs.queueMarked
      const rs = HO.rules(G), sq = G.stars[sid].queue || [], inQ = d && (rs.queueMergeAny ? sq.some(q => q.did === d.id) : sq.length && sq[sq.length - 1].did === d.id);
      const n = (rs.queueSlots && sq.length >= rs.queueSlots && !inQ) || (d && d.scrap301 && !rs.queueMarked) ? 0 : 99;
      bs.max = n; bs.min = 0; let v = bs.value; v = v <= n ? ((n < 1 || v !== 0) ? v : 1) : n; bs.setValue(v);
      bk.style.visibility = bs.value === 0 ? 'hidden' : ''; calm(met); calm(pro); calm(dev); return c;
    }
    let avail = p.savings; if (debt.value) avail = p.savings - HO.borrowLimit(G, p);
    let first = 0;
    if (c.built === 0) { avail -= c.dev; first = avail > 0 ? 1 : 0; avail = Math.max(0, avail); }
    const money = c.pro !== 0 ? Math.trunc(avail / c.pro) + first : first;
    const metalN = c.metal === 0 ? 9999 : Math.trunc(p.metal / c.metal);
    let n = Math.max(0, Math.min(money, metalN));
    const lim = n, room = colonyRoom(); n = Math.min(n, room);
    { const yl = G.opts && G.opts.modern ? HO.yardLeft(G, p, G.stars[sid]) : null, show = !!yl && yl.left <= lim;
      popEl.style.display = show ? '' : 'none';
      if (show) { const t = HOUI.t('Population limit: a colony builds one ship a turn for each thousand people. This colony: %s thousand, %s bought this turn, %s more allowed.', yl.limit, yl.built, yl.left); popEl.textContent = HOUI.t('Population limit: %s thousand people, %s bought this turn, %s more allowed.', yl.limit, yl.built, yl.left); popEl.dataset.tiptext = t; } }
    if (d && d.scrap301) n = 0;
    bs.max = n; bs.min = 0;
    let v = bs.value;
    if (v <= n) v = (n < 1 || v !== 0) ? v : 1; else v = n;
    bs.setValue(v);
    if (bs.value === 0) {
      bk.style.visibility = 'hidden';
      if (metalN !== 0) calm(met); else flash(met);
      if (money === 0) { flash(pro); flash(dev); } else { calm(pro); calm(dev); }
    } else { bk.style.visibility = ''; calm(met); calm(pro); calm(dev); }
    return c;
  }
  // how many more ships the colony can take (the colony record's [0xc] less [0x10]): the ruleset's yardRoom, counted by trying
  function colonyRoom() {
    const rs = HO.rules(G), st = G.stars[sid];
    if (!rs.yardRoom) return 9999;
    const probe = Object.assign({}, specOf(), { id: -1, built: 1, free: false });
    const mark = p.spentThisTurn.length; let n = 0;
    while (n < 9999 && rs.yardRoom(G, p, st, probe)) { p.spentThisTurn.push({ did: -1, sid, money: 0, metal: 0 }); n++; }
    p.spentThisTurn.length = mark;
    return n;
  }
  // -[BuildSingleShipDialog updateCosts] 0x1000b6704
  function updateCosts() {
    const c = costs(), n = bs.value, spec = shipRec() || specOf();
    const money = n < 1 ? 0 : c.built === 0 ? c.dev + c.pro * (n - 1) : c.pro * n, metal = c.metal * Math.max(0, n);
    const many = n >= 10 && (cur.type === 'scout' || cur.type === 'tanker');
    bs.lab.style.color = many ? '#f00' : '#fff';
    warn.style.display = many ? '' : 'none';
    if (many) warnT.textContent = HO.say(G, HO.DATA.alerts[cur.type === 'scout' ? 35 : 36]);
    // (in full: the strings object's +0xe0 with the dollar flag, as the totals box writes savings; Jake's shot 020: "$359,249", "52,848"; bnum's short form was the remake's)
    const A_ = A(); tot.val.textContent = A_.money(money); totM.val.textContent = A_.fmt(metal);
    mon.val.textContent = A_.money(p.savings - (queueMode ? 0 : money)); metL.val.textContent = A_.fmt(p.metal - (queueMode ? 0 : metal));
  }
  function updateDebt() { determineCapacity(); updateCosts(); }
  // -[BuildSingleShipDialog updateExtraShipData] 0x1000b64b8
  function updateExtra() {
    const c = costs();
    dev.val.textContent = bnum(c.dev, true); dev.show(c.built === 0);
    pro.val.textContent = bnum(c.pro, true); met.val.textContent = bnum(c.metal, false);
    inSvc.textContent = `${a.fmt(c.alive)}/${a.fmt(c.built)} ${(window.HOUI ? HOUI.tr(miscS(66)) : miscS(66))}`; // ("%s/%s %s" with Misc Strings 66)
    determineCapacity(); updateCosts();
  }
  function fromControls() { const sp = specOf(); Object.assign(cur, sp); cur.name = name.value; drawShip(); }
  // -[BuildSingleShipDialog adjustControlsFor:] 0x1000b70f4: first each slider whose thumb is off the left end is shown and the others hidden (enableTech:enabled: on the
  // CCSliderDeluxe's 0-1 value), then the limits from the player's levels: range up to the level (+3 for a scout, -1 for a tanker), speed (-1 for a tanker), weapons and
  // shields (-1 for a scout), minimum 1 but for the range (0) and the mini; a slider that was at its top, or above the new top (the range: or 0) goes to it; a satellite
  // has no range or speed (0, hidden); a biological has none of the five
  function adjustFor(c) {
    cur.type = ShipClass[c];
    if (c === 7) { // (the remake's decoy: the ruleset's own limits)
      const Lm = HO.designLimits(G, p, 'decoy'); [Lm.R, Lm.V, Lm.W, Lm.S, Lm.M].forEach((mx, i) => { T[i].max = mx; T[i].setValue(mx); T[i].enable(true); }); return;
    }
    T.forEach((S) => S.enable(S.sl.f > 0));
    const lvl = lv();
    let m = lvl.R + (c === 0 ? 3 : c === 3 ? -1 : 0), was = T[0].maxed(); T[0].max = m;
    if (c === 5) { T[0].setValue(0); T[0].enable(false); }
    else if (was || T[0].value > m || T[0].value === 0) T[0].setValue(m);
    m = lvl.V - (c === 3 ? 1 : 0); was = T[1].maxed(); T[1].max = m; T[1].min = 1;
    if (c === 5 || was || T[1].value > m) T[1].setValue(m);
    if (c === 5) T[1].enable(false); // (enableTech:1 enabled:NO for a satellite, 0x1000b70f4; Jake's shot 020: Speed's 2 without its slider)
    [2, 3].forEach((i) => { const mm = (i === 2 ? lvl.W : lvl.S) - (c === 0 ? 1 : 0), w = T[i].maxed(); T[i].max = mm; T[i].min = 1; if (w || T[i].value > mm) T[i].setValue(mm); });
    if (c === 6) T.forEach(S => S.enable(false));
  }
  function autoName(c) { return HO.designName(G, p, ShipClass[c]); }
  // -[BuildSingleShipDialog handleTechAdjusted] 0x1000b6408
  function matching() { const ds = designsOf(p), sp = specOf(); return ds.findIndex(d => d.type === sp.type && d.R === sp.R && d.V === sp.V && d.W === sp.W && d.S === sp.S && d.M === sp.M); }
  function techAdjusted() {
    const was = selected;
    fromControls(); selected = matching(); updateExtra();
    if (selected !== was) {
      if (selected >= 0) setShip(selected);
      else if (was >= 0) { name.value = autoName(classOf(cur.type)); fromControls(); }
    }
  }
  // -[BuildSingleShipDialog setShip:] 0x1000b6d98
  function setShip(i) {
    const ds = designsOf(p), d = ds[i]; if (!d) return;
    selected = i; adjustFor(classOf(d.type));
    [d.R, d.V, d.W, d.S, d.M].forEach((v, j) => T[j].setValue(v));
    if (name.value !== d.name) name.value = d.name;
    updateExtra(); fromControls();
  }
  // -[BuildSingleShipDialog setShipClass:] 0x1000b6ef4
  function setClass(c) {
    if (c === 6) { const ds = designsOf(p); for (let i = ds.length - 1; i >= 0; i--) if (ds[i].type === 'bio') return setShip(i); c = 0; }
    selected = -1; adjustFor(c); name.value = autoName(c); techAdjusted();
  }
  // -[BuildSingleShipDialog textFieldDidReturn:] 0x1000b795c: a new name takes (15 letters); an empty one puts the old back
  const commit = () => {
    const d = shipRec();
    if (!name.value.trim()) { name.value = d ? d.name : cur.name || autoName(classOf(cur.type)); return; }
    name.value = name.value.slice(0, 15);
    if (d) { d.name = name.value; updateShipTypes(flow); a.save(); }
    cur.name = name.value;
  };
  name.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { name.blur(); } });
  name.addEventListener('change', commit); name.addEventListener('blur', commit);
  // -[BuildSingleShipDialog buildShips] 0x1000b7630
  function buildNow() {
    const n = bs.value;
    if (n < 1) return;
    let d = shipRec();
    if (!d) {
      if (designsOf(p).length >= (HO.rules(G).maxDesigns || 24)) { appMessage(HO.say(G, HO.DATA.alerts[15])); return; } // Alert Strings 16: buildShips 0x1000b7630 shows it (FUN_10008ecb0: +[DialogLayerSprite message:closeButton:cancelButton:] with the check button) and returns, the dialog staying
      const sp = specOf(); sp.name = (name.value || '').trim().slice(0, 15) || autoName(classOf(sp.type));
      d = HO.findOrCreateDesign(G, p, sp);
    }
    if (queueMode) { // queued, not bought: DOS 2.0's yard pays for them from the colony's shipbuilding share
      if (!HO.queueShips(G, a.ME, sid, d.id, n)) { appMessage(rtr(`${G.stars[sid].name}’s queue is full: it holds ${HO.rules(G).queueSlots} kinds of ship.`)); return; }
      a.Sound.play(7006); close(); a.save(); a.renderPanel(); a.draw(); updateShipTypes(flow); return;
    }
    HO.buildShips(G, a.ME, sid, d.id, n); // (the whole order at once: -[BuildSingleShipDialog buildShips] tries every ship, rules-original buildFailed505)
    close(); a.save(); a.renderPanel(); a.draw(); updateShipTypes(flow);
  }
  pushScrim(L.scrim);
  if (index >= 0) setShip(index); else setClass(cls);
  return true;
}


// -[OrganizeFleetsLayer initDialog] 0x1000bfe20 and the routines it calls (addCurrentShipInfo 0x1000bffd0, addLeftRight 0x1000c0440, addExtraButtons 0x1000c0520, updateData: 0x1000c0f38,
// updateFleetContainerPosition 0x1000c0d0c, moveContainer: 0x1000c0e00), on DialogLayerSprite (480 x 320 on an iPhone; an iPad's 0.8 x 0.7 of the screen, scale 1): the message
// (Arial 18, centred, its top 16 under the top), a column for each fleet of yours at the star but the Satellites (84 wide on an iPhone, 160 on an iPad; a column's rectangle at
// x 2 a80 + n (width + 2 a80), y 95 (iPad 115), height - 137 (iPad - 190), the contents hanging from its top, bottom-up: the fleet's name "Fleet n" (n its number in your fleets) or "Scrapped"
// (Arial 16), "Fuel: n" (Arial 9), one ShipMenuItem for each of its piles); the Scrap / Group / Split / New Fleet buttons (90 x 30, scale 0.85) 16 up from the bottom, the selected pile's
// "Selected Ship:  Delayed Arrival" and "Attitude" buttons 56 up (80 on an iPad), hidden until a pile is selected; the arrows at the top right (more than four columns) slide the row by one
// column's width in 0.2 s. The rules are the page's own (the engine's split and merge), as the earlier notes read them.
function plainButton(text, w, h, size, fn) {
  const b = UIEl('button', 'ios-bbtn ios-bpl', { type: 'button', style: `width:${bpt(w)};height:${bpt(h)};font-size:${bpt(size)}` });
  b.textContent = text; b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
  return b;
}
let ccFontG = null; // +[CCMenuItemFont setFontSize:] is one global: the gear's init (-[AdditionalMenu init] 0x100093824) sets a30 (24, 28 on an iPad) when the game's screen is built; opening Organize Fleets (addExtraButtons / updateData 0x1000c0520: 16) changes it for good
function openOrganizeIOS(sid) {
  const a = A(), G = a.G, gd = BGD(), pad = SCREEN.pad;
  ccFontG = G;
  closeBuildFlow(); closeGraphs();
  let W, H, k = 1;
  if (!pad) ({ cw: W, ch: H, k } = dlgGeom()); else { W = dlgW() * 0.8; H = dlgH() * 0.7; }
  const nodeW = pad ? 160 : 84, pitch = nodeW + gd.a80 * 2, ry = pad ? 115 : 95, rh = H - (pad ? 190 : 137), top = ry + rh;
  const S = { sel: null, first: 0, empties: [], scrapping: false, nextEmpty: 1 };
  const allBio = (f) => { const ds = HO.fleetDesigns(G, f); return ds.length > 0 && ds.every(d => d.type === 'bio'); };
  const fleets = () => a.fleetOrder(G.fleets.filter(f => f.owner === a.ME && f.star === sid && f.to == null && !f.sat && HO.fleetCount(f) > 0));
  const cols = () => [...fleets().map(f => ({ key: 'f' + f.id, f })), ...S.empties.map(e => ({ key: 'e' + e, empty: e }))];
  const selFleet = () => S.sel && G.fleets.find(f => f.id === S.sel.fid && f.ships[S.sel.did] > 0);
  const canTake = (c) => { // OrganizerFleetFleetsContainer startWith:ship:block: 0x1000a5478
    const f = selFleet(); if (!f) return false;
    if (c.empty) return true;
    if (c.f === f) return false;
    return (HO.getDesign(G, f.owner, S.sel.did).type === 'bio') === allBio(c.f);
  };
  const L = dialogLayer(W, H, k, 'Organize fleets', () => closeIt()), dlg = L.dlg; dlg.style.overflow = 'hidden'; // visit 0x1000c0c30: glScissor to the layer's box
  const closeIt = () => { if (S.unwatch) S.unwatch(); L.scrim.remove(); org = null; S.empties = []; a.renderPanel(); a.draw(); a.save(); };
  let org = { scrim: L.scrim };
  const done = (keyToShow) => {
    S.sel = null; S.scrapping = false;
    if (keyToShow) { const i = cols().findIndex(c => c.key === keyToShow); if (i >= 0 && (i < S.first || i >= S.first + 4)) S.first = i; } // (updateData: 0x1000c0f38: a column that is off the screen becomes the first one showing, then kept within the last four)
    a.save(); a.renderPanel(); a.draw(); render();
  };
  const move = (c) => { // move:from:to: 0x1000c27e0: the whole pile; the engine's split and merge give the fleet that takes it the fuel, "bought" and colonists rules
    const f = selFleet(); if (!f || !canTake(c)) return;
    const nf = HO.splitFleet(G, f, { [S.sel.did]: f.ships[S.sel.did] }); if (!nf) return;
    if (c.f) HO.mergeFleets(G, c.f, nf); else S.empties = S.empties.filter(e => e !== c.empty);
    done(c.f ? 'f' + c.f.id : 'f' + nf.id);
  };
  const group = () => { // groupClick 0x1000c1a84
    const fl = fleets(), pick = selFleet();
    for (const bio of [false, true]) {
      const same = fl.filter(f => allBio(f) === bio), tgt = pick && allBio(pick) === bio ? pick : same[0];
      for (const f of same) if (f !== tgt && G.fleets.includes(f) && G.fleets.includes(tgt) && HO.canMerge(G, tgt, f)) HO.mergeFleets(G, tgt, f);
    }
    S.empties = []; done();
  };
  const split = () => { // splitClick 0x1000c1e4c
    const f = selFleet(); if (!f) return;
    const n = f.ships[S.sel.did]; let nf = null;
    if (n > 1) nf = HO.splitFleet(G, f, { [S.sel.did]: n >> 1 });
    else for (const kk of Object.keys(f.ships).filter(x => f.ships[x] > 0).slice(1)) nf = HO.splitFleet(G, f, { [kk]: f.ships[kk] }) || nf;
    done(nf && 'f' + nf.id);
  };
  const newFleet = () => { // newFleetClick 0x1000c232c
    const f = selFleet();
    if (f) { const nf = HO.splitFleet(G, f, { [S.sel.did]: f.ships[S.sel.did] }); done(nf && 'f' + nf.id); return; }
    const e = S.nextEmpty++; S.empties.push(e); done('e' + e);
  };
  const scrapAt = (c) => { // scrapFleet: 0x1000c17e0
    if (!c.f) return;
    const was = !!c.f.scrap301; HO.rules(G).flagScrap(G, c.f, 'command');
    if (!was) a.Sound.play(7003);
    if (!G.fleets.includes(c.f)) a.toast('Purchase undone.');
    done();
  };
  const stanceOf = (f, did) => f.dstance && f.dstance[did] != null ? f.dstance[did] : (f.delayed ? 1 : 0) | (f.stance === 'defensive' ? 2 : f.stance === 'offensive' ? 4 : 0);
  const setStance = (bits) => { const f = selFleet(); if (!f) return; f.dstance = Object.assign({}, f.dstance, { [S.sel.did]: bits }); a.save(); render(); };
  const tapCol = (c) => { if (S.scrapping) { scrapAt(c); return; } if (S.sel && canTake(c)) move(c); };
  const x = UIEl('button', 'ios-gx', { type: 'button', 'aria-label': 'Close' }, pic('button-x')); x.addEventListener('click', (e) => { e.stopPropagation(); closeIt(); });
  const msg = UIEl('div', 'ios-omsg', { style: `width:${bpt(W - gd.a80 * 4)};font-size:${bpt(pad ? 24 : 18)}` });
  const cont = UIEl('div', 'ios-oc'), adj = UIEl('div', 'ios-oadj'), info = UIEl('div', 'ios-oinfo'), btns = UIEl('div', 'ios-obtns', { style: `gap:${bpt(gd.a80 * 2)};transform:translateX(-50%) scale(${pad ? 1 : 0.85})` });
  dlg.append(cont, x, put(msg, W / 2, H - gd.a80 * 4, 0.5, 1), adj, info, btns);
  // RepeatingSpriteMenuItem (0x100011af0 selected: every 0.1 s a total of the time held grows; update: 0x100011bb4: while it is over 0.15 s the item is activated again and 0.15 s taken off; unselected: stops):
  // the arrows repeat while held, and the lift activates once more (CCMenu ccTouchEnded: activates the item)
  { let rep = null;
    const stop = () => { if (rep) { clearInterval(rep.t); rep = null; } };
    adj.addEventListener('pointerdown', (e) => { const b = e.target.closest('.ios-oad'); if (!b) return; e.preventDefault(); stop(); const dir = b.dataset.dir; rep = { dir, total: 0, t: setInterval(() => { rep.total += 0.1; while (rep.total > 0.15) { rep.total -= 0.15; if (adj._fns[dir]) adj._fns[dir](); } }, 100) }; });
    const up = (e) => { if (!rep) return; const dir = rep.dir; stop(); if (e.type === 'pointerup') { const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest && el.closest('.ios-oad'); if (b && b.dataset.dir === dir && adj._fns[dir]) adj._fns[dir](); } };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); S.unwatch = () => { stop(); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
    adj.addEventListener('pointerleave', stop); }
  const render = () => {
    const all = cols();
    if (S.sel && !selFleet()) S.sel = null;
    S.first = Math.max(0, Math.min(S.first, all.length - 4));
    msg.textContent = S.scrapping ? 'Fleets will be scrapped at turn end' : 'Tap the ship you wish to move';
    cont.textContent = ''; cont.style.transform = `translateX(${bpt(-S.first * nodeW)})`;
    const mine = G.fleets.filter(f => f.owner === a.ME);
    all.forEach((c, i) => {
      const target = S.scrapping ? !!c.f : S.sel ? canTake(c) : false;
      const col = UIEl('div', 'ios-ocol' + (target ? ' t' : ''), { style: `left:${bpt(gd.a80 * 2 + i * pitch)};bottom:${bpt(ry)};width:${bpt(nodeW)};height:${bpt(rh)}` });
      const stack = UIEl('div', 'ios-ostack', { style: `gap:${bpt(gd.a80)};width:${bpt(nodeW)}` });
      const nm = UIEl('span', 'ios-bt ios-on'); nm.style.fontSize = bpt(16);
      nm.textContent = c.f ? (c.f.scrap301 && a.marksScrap() ? 'Scrapped' : `Fleet ${Math.max(0, mine.indexOf(c.f))}`) : `Fleet ${mine.length + all.slice(0, i).filter(z => z.empty).length}`; // the sprintf template 37, "Fleet %d", with the fleet's number
      stack.append(nm);
      if (c.f) {
        const fu = UIEl('span', 'ios-bt ios-on'); fu.style.fontSize = bpt(9); fu.textContent = `Fuel: ${HO.plainNum(c.f.fuel)}`; stack.append(fu);
        for (const key of Object.keys(c.f.ships)) {
          const n = c.f.ships[key]; if (!(n > 0)) continue;
          const d = HO.getDesign(G, c.f.owner, +key), on = S.sel && S.sel.fid === c.f.id && S.sel.did === +key;
          const text = fleetPileText(d, n), cv = a.IMG && HOTHEME.shipPic(d, a.IMG), sw = cv ? cv.width : 0, lw = textW(text, gd.f);
          const ss = sw && nodeW <= sw ? nodeW / sw : 1, ls = nodeW <= lw ? nodeW / lw : 1;
          const it = UIEl('button', 'ios-bitem' + (on ? ' act' : ''), { type: 'button', 'aria-pressed': on ? 'true' : 'false', style: `width:${bpt(Math.max(sw * ss, lw * ls))}` });
          if (cv) { cv.classList.add('ios-bship'); cv.style.width = bpt(cv.width * ss); cv.style.height = bpt(cv.height * ss); it.append(cv); }
          const lb = UIEl('span', 'ios-bt ios-bin'); lb.textContent = text; lb.style.fontSize = bpt(gd.f * ls); lb.setAttribute('translate', 'no'); it.append(lb);
          if (on) it.animate([{ opacity: 1 }, { opacity: 80 / 255, offset: 0.5 }, { opacity: 1 }], { duration: 600, iterations: Infinity }); // ShipMenuItem highlight 0x100012354: CCFadeTo 0.3 s to 80 and back
          it.addEventListener('click', (e) => {
            e.stopPropagation();
            if (S.scrapping) { scrapAt(c); return; }
            if (S.sel && S.sel.fid !== c.f.id) { tapCol(c); return; }
            S.sel = on ? null : { fid: c.f.id, did: +key }; render();
          });
          stack.append(it);
        }
      }
      col.append(stack);
      // CCMenuAdvanced ccTouchMoved: 0x10001f7cc: a drag of 30 points or more slides a menu taller than its rectangle (setPosition: 0x10001f3c4 keeps its top at the rectangle's top or higher, its bottom at the rectangle's bottom or lower)
      let slid = 0;
      if (!S.sel) {
        let d2 = null;
        col.addEventListener('pointerdown', (e) => { d2 = { y: e.clientY, len: 0, last: e.clientY, slid: false }; });
        col.addEventListener('pointermove', (e) => { if (!d2) return; const s = dlg.getBoundingClientRect().width / W; d2.len += Math.abs(e.clientY - d2.last) / s; d2.last = e.clientY; if (d2.len >= 30) { d2.slid = true; slid = Math.max(0, Math.min(slid + (d2.y - e.clientY) / s, Math.max(0, stack.getBoundingClientRect().height / s - rh))); d2.y = e.clientY; stack.style.transform = `translateY(${bpt(-slid)})`; } });
        col.addEventListener('pointerup', () => { d2 = null; });
        col.addEventListener('click', (e) => { if (S.scrapping) tapCol(c); });
      } else if (target) {
        // OrganizerFleetFleetsContainer (a swallowing targeted delegate while a pile is chosen): ccTouchBegan: 0x1000a5e08 takes a touch that begins in a column that can take the pile and outlines it red;
        // ccTouchMoved: updateSelectedFleet: 0x1000a5e80 follows the finger (a column under it, or none); ccTouchEnded: calls the block with the one under the finger: move:from:to: 0x1000c27e0 (nothing for none)
        col.addEventListener('pointerdown', (e) => {
          e.preventDefault(); try { col.setPointerCapture(e.pointerId); } catch (er) {} col.classList.add('press');
          const cs = [...cont.querySelectorAll('.ios-ocol.t')], at = (ev) => cs.find(z => { const r = z.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX < r.right && ev.clientY >= r.top && ev.clientY < r.bottom; });
          const mv = (ev) => { const z = at(ev); for (const o of cs) o.classList.toggle('press', o === z); };
          const up = (ev) => { col.removeEventListener('pointermove', mv); col.removeEventListener('pointerup', up); col.removeEventListener('pointercancel', up); const z = at(ev); for (const o of cs) o.classList.remove('press'); if (z && z._c) tapCol(z._c); };
          col.addEventListener('pointermove', mv); col.addEventListener('pointerup', up); col.addEventListener('pointercancel', up);
        });
        col._c = c;
      }
      cont.append(col);
    });
    // MenuAdjusters (0x100011868): adjuster_left and adjuster_right, 4 apart, scale 0.7 (items 0.5 on an iPhone, 1 on an iPad), top right with 2 a80
    adj.textContent = ''; adj.style.display = all.length > 4 ? '' : 'none';
    const mk = (nm, fn, dis) => { const b = UIEl('button', 'ios-oad', { type: 'button', 'aria-label': nm === 'left' ? 'Earlier fleets' : 'Later fleets', style: `width:${bpt(34 * (pad ? 1 : 0.5) * 0.7)};height:${bpt(34 * (pad ? 1 : 0.5) * 0.7)}` }, pic('adjuster_' + nm)); b.dataset.dir = nm; b.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); }); adj._fns = adj._fns || {}; adj._fns[nm] = fn; return b; };
    adj.style.right = bpt(gd.a80 * 2); adj.style.top = bpt(gd.a80 * 2); adj.style.gap = bpt(gd.a80 * 0.7);
    adj.append(mk('left', () => { if (S.first > 0) { S.first--; render(); } }), mk('right', () => { if (S.first < all.length - 4) { S.first++; render(); } }));
    // the selected pile's settings (addCurrentShipInfo 0x1000bffd0, updateCurrentShipInfo 0x1000c090c)
    const f = selFleet(); info.textContent = ''; info.style.display = f ? '' : 'none';
    info.style.bottom = bpt(pad ? 80 : 56); info.style.transform = `translateX(-50%) scale(${pad ? 1 : 0.85})`; info.style.gap = bpt(gd.a80);
    if (f) {
      const bits = stanceOf(f, S.sel.did), att = bits & 4 ? 'Aggressive' : bits & 2 ? 'Defensive' : 'Normal';
      const l1 = UIEl('span', 'ios-bt ios-oil'), l2 = UIEl('span', 'ios-bt ios-oil'); l1.textContent = 'Selected Ship:  Delayed Arrival'; l2.textContent = 'Attitude'; l1.style.fontSize = bpt(gd.f); l2.style.fontSize = bpt(gd.f);
      info.append(l1, plainButton(bits & 1 ? 'Yes' : 'No', 90, 30, gd.f, () => setStance(bits ^ 1)), l2, plainButton(att, 90, 30, gd.f, () => setStance(bits & 4 ? (bits & ~4) | 2 : bits & 2 ? bits & ~2 : bits | 4)));
    }
    btns.textContent = '';
    if (a.marksScrap()) btns.append(plainButton('Scrap', 90, 30, 16, () => { S.scrapping = !S.scrapping; S.sel = null; render(); }));
    btns.append(plainButton('Group', 90, 30, 16, group), plainButton('Split', 90, 30, 16, split), plainButton('New Fleet', 90, 30, 16, newFleet));
    btns.style.bottom = bpt(gd.a80 * 4);
  };
  // UIPinchGestureRecognizer (pinching: 0x1000c2ae0): spread to Split, pinch to Group
  const pins = new Map(); let d0 = 0, d1 = 0;
  L.scrim.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') return; pins.set(e.pointerId, [e.clientX, e.clientY]); if (pins.size === 2) { const [p, q] = [...pins.values()]; d0 = d1 = Math.hypot(p[0] - q[0], p[1] - q[1]); } });
  L.scrim.addEventListener('pointermove', (e) => { if (!pins.has(e.pointerId)) return; pins.set(e.pointerId, [e.clientX, e.clientY]); if (pins.size === 2) { const [p, q] = [...pins.values()]; d1 = Math.hypot(p[0] - q[0], p[1] - q[1]); } });
  const pinEnd = (e) => { if (!pins.has(e.pointerId)) return; const two = pins.size === 2; pins.delete(e.pointerId); if (!two || !d0) return; const r = d1 / d0; d0 = 0; if (r > 1.1) split(); else if (r < 0.9) group(); };
  L.scrim.addEventListener('pointerup', pinEnd); L.scrim.addEventListener('pointercancel', pinEnd);
  pushScrim(L.scrim);
  render();
  return L;
}
// ---------------------------------------------------------------------------
// The battle screen (BattleStageLayer 0x1000949b4-0x100096238, BattleShipNode 0x10009c18c-0x10009ccfc, and the rule core's CBattleStagePhone / CBattleStage, whose
// routines in the zeroed page 0x10008d000 were read from the Android build, the same program: CBattleStagePhone::DrawGroup 0x251a4c, FinishDrawing 0x251b8c,
// IsSpecialShip 0x251be0, DrawShot 0x251e0c, BattleWait 0x251d4c, ReviewPhoneBattle 0x251978; CBattleStage::DoOneBattle 0x22702c, CalculateGroups 0x228528,
// CreateGroupsForPlayer 0x229300, CreateOneGroup 0x229544, CalcShipPileDimensions 0x229774, GetNumDrawnShips 0x229718, HaveGroupShoot 0x228970).
// A DialogLayerSprite (the Build dialog's: 480 x 320 on an iPhone, an iPad's width x 1.2 and height min(groups + 32 a80, 0.9 of the screen's)), the mini close button (while the
// shots go it skips to the end, afterwards it closes), the heading (Arial 16, 4 a80 under the top), "Round %d" (Arial 16, 2 a80 over the bottom), the explosion sprite (added
// first, so under the groups), and the groups: a plain node centred 64 under the top when its height + a80 is no more than (the layer's height - 20) less 85 (an iPad's 100),
// else a CCLayerPanZoom viewport (a80, 20, width - 2 a80, height - 85) the groups scroll in. Each BattleShipNode is 0.4 of the groups' width wide, the ShipNode on top,
// the label (Arial 16, scaled to the width) a80 under it, the hat and the dead-ship sprite at the ship's middle, the luck icon at the node's outer edge; its top is the record's
// short at +0x30 under the groups' top, the viewer's side (and his allies) anchored (0, 1) at x 2 a80, the others (1, 1) at the width less 2 a80 with the ship mirrored.
// The groups' places: a column keeps one running y: each player (the viewer, then his allies in the list's order; on the other side the first player with a colony, then the
// rest) adds 5 when y is over 0, his colony (if any) is a group 62 x 62 that takes 72 + 20, then each of his ship types from the last, the offensive, defensive, then plain group of
// it, takes the pile's height + 32 (the ShipNode's own height when it is a special picture, else 40 (dreadnought 100, tanker 44, colony ship 56) + 2n - 2 for the n = round(count^0.68)
// (1 to 30) pictures the group would have drawn), and the groups' height is the taller column's.
const BATTLE_PILE = { dread: 100, tanker: 44, colony: 56 };
const battleDrawn = (c) => c < 2 ? 1 : clamp(Math.trunc(Math.pow(c, 0.68) + 0.5), 1, 30);
let battleWin = null;
function closeBattleIOS() { if (battleWin) { battleWin.closed = true; clearTimeout(battleWin.timer); battleWin.scrim.remove(); battleWin = null; } }
function openBattleIOS(b, k) {
  const a = A(), G = a.G, rs = HO.rules(G), ME = a.ME, gd = BGD(), tl = k.tl, Prefs = a.Prefs;
  closeBuildFlow(); closeGraphs(); closeBattleIOS();
  const viewer = b.sides.includes(ME) ? ME : (b.sides.find(o => HO.isAllied(G, ME, o)) ?? b.sides[0]); // DoOneBattle 0x22702c: you, else the first of your allies, else the first
  const alive = b.start.map(() => true), hurt = []; let seq = 0, pop = b.pop0, over = false;
  const state = () => ({ alive, hurt, pop, over, won: false });
  const aliveEnd = b.start.map(() => true); let popEnd = b.pop0;
  b.rounds.forEach((r, i) => { for (const ev of r) if (ev.k && !ev.p) aliveEnd[ev.ti] = false; if (b.popR && b.popR[i] != null) popEnd = b.popR[i]; });
  const surv = (o) => b.start.some((u, i) => u.o === o && aliveEnd[i]) || (b.planetOwner === o && popEnd > 0.0005); // the mask at +0x1c of the record
  const nRounds = b.rounds.filter(r => r.length).length;
  const hideMode = nRounds === 1 && !surv(viewer); // DoOneBattle 0x227154 (no shots) and DrawGroup (the other side is not drawn)
  const friend = (o) => o === viewer || HO.isAllied(G, o, viewer);
  let P = rs.battlePanel(G, b, state(), viewer);
  // the groups, in the rule core's order, each with its running y
  const flat = [], cols = [[], []], totals = [0, 0], key = (g) => g.planet ? 'p' + g.o : 'u' + g.units[0];
  let dreadIn = false;
  const shipOf = (g) => g.planet ? null : HO.getDesign(G, g.o, g.did);
  const picOf = (g) => { const d = shipOf(g); return d && a.IMG ? HOTHEME.shipPic(d, a.IMG) : null; };
  P.cols.forEach((col, ci) => {
    // CalculateGroups 0x228528: the viewer first, then his allies in the order of the records, which DoBattleStage 0x226804 makes by player number (a loop over the participants' mask, upward); on the other side the first with a colony, then the rest by player number
    const sideOf = (o) => ci === 0 ? (o === viewer ? -1 : o) : (o === b.planetOwner && b.pop0 > 0 ? -1 : o);
    const ord = col.slice().sort((p, q) => sideOf(p.o) - sideOf(q.o) || (q.planet ? 1 : 0) - (p.planet ? 1 : 0) || (q.did - p.did) || ('odn'.indexOf(P0st(p)) - 'odn'.indexOf(P0st(q))));
    let y = 0, last = null;
    for (const g of ord) {
      if (g.o !== last) { if (y >= 1) y += 5; last = g.o; }
      g.y = y; g.key = key(g); g.side = ci; g.pic = picOf(g);
      const d = shipOf(g);
      if (d && d.type === 'dread') dreadIn = true;
      if (g.planet) y += 92;
      else { const base = d && g.pic && special(d) ? g.pic.height : (BATTLE_PILE[d && d.type] || 40); y += base + 2 * battleDrawn(g.n0) - 2 + 32; }
      cols[ci].push(g); flat.push(g);
    }
    totals[ci] = y;
  });
  function P0st(g) { const u = b.start[g.units[0]]; return u && u.st || 'n'; }
  const total = Math.max(totals[0], totals[1]);
  const tagOf = new Map(); flat.forEach((g, i) => { g.tag = i; for (const u of g.units) tagOf.set(u, i); });
  // the layer
  let cw, ch, kk;
  const dg = dlgGeom(); kk = dg.k;
  if (!SCREEN.pad) { cw = 480; ch = 320; } else { cw = dg.cw * 1.2; ch = Math.min(total + gd.a80 * 32, dlgH() * 0.9); }
  // scale 1: -[BattleStageLayer setup:] widens the layer, then setScale: 1.0 (0x3f800000), undoing the dialogs' 0.8 of the screen (Jake's iOS shots 016-318: the window 744 points
  // wide, Arial 16; it was drawn x1.28 at 1024 x 768); smaller only where a window is smaller than the app's screens (the remake's)
  kk = Math.min(1, dlgW() / cw, dlgH() / ch);
  // Android 1.2.8's -[BattleStageLayer setup:] 0x232630 has no setScale: (iOS 1.2.9, built after it, added setScale: 1.0), so the window keeps the dialogs' scale, 1.5 on
  // Jake's Fire (shot 181843: the window 1.2 x the Dip window's width), and its height, capped at 0.9 of the screen before that scale, can run off the screen (issue A2,
  // docs/issues-505-android.md); the patch (rs.fixes 'battleScale') draws it at iOS 1.2.9's scale. Only the Android skin with the Android rules: elsewhere there is no Android original to match.
  { const G = a.G; if (document.documentElement.classList.contains('skin-android') && G && G.rules === 'android' && !HO.fixed(G, 'battleScale')) kk = dg.k; }
  const finishNow = () => { if (S.done) closeBattleIOS(); else { S.skip = true; } };
  const L = dialogLayer(cw, ch, kk, 'Battle', finishNow);
  const S = battleWin = { scrim: L.scrim, closed: false, skip: false, done: false, timer: 0 };
  const dlg = L.dlg;
  // (modern conveniences, Jake, 30 Dec 2026: Space, Return or a tap anywhere skips to the result, and then closes it; a drag of the groups is no tap, nor is anything in the half second after the end comes)
  const easyOn = () => !!(a.G && a.G.opts && a.G.opts.modern), easy = () => { if (!S.done || performance.now() - S.at > 500) finishNow(); };
  let downAt = null; L.scrim.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; }, true);
  L.scrim.addEventListener('click', (e) => { if (!easyOn() || e.target.closest('button')) return; e.stopPropagation(); if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 8) easy(); }, true);
  const easyKey = (e) => { if (S.closed) { window.removeEventListener('keydown', easyKey, true); return; } if (!easyOn() || (e.key !== ' ' && e.key !== 'Enter') || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) easy(); };
  window.addEventListener('keydown', easyKey, true);
  if (SCREEN.pad && a.markInferred && !document.documentElement.classList.contains('skin-android')) a.markInferred(dlg, 'ios-ipad-battle'); // (the iPad's branch of BattleStageLayer was read, never seen running on iOS: the "i"; Android's tablet branch is seen in Jake's Fire shots 181843-184122)
  const x = UIEl('button', 'ios-gx', { type: 'button', 'aria-label': 'Close' }, pic('button-x'));
  x.addEventListener('click', (e) => { e.stopPropagation(); finishNow(); });
  dlg.append(x);
  const LH = (size) => size * ARIAL_LINE;
  const desc = bLabel(tl(P.head[0] || ''), 16, cw / 2, ch - 4 * gd.a80, 0.5, 1, '#fff');
  const roundL = bLabel('', 16, cw / 2, 2 * gd.a80, 0.5, 0, '#fff');
  const expl = UIEl('div', 'ios-bexp'); expl.style.cssText = `position:absolute;display:none;width:${bpt(200)};height:${bpt(60)};background:url("${HOTHEME.dir}sprites/HoExplosions.png") 0 0 / ${bpt(400)} ${bpt(300)} no-repeat`;
  dlg.append(desc, roundL, expl);
  // the groups' parent
  const Wg = cw - 2 * gd.a80, pan = total + gd.a80 > (ch - 20) - (SCREEN.pad ? 100 : 85);
  const nodeW = Wg * 0.4;
  const holder = UIEl('div', 'ios-bgroups'), box = UIEl('div', 'ios-bgbox');
  let vh = 0, off = 0, ch2 = total + (pan ? gd.a80 : 0);
  holder.style.cssText = `position:absolute;left:${bpt(gd.a80)};width:${bpt(Wg)}`;
  box.style.cssText = `position:absolute;left:0;top:0;width:${bpt(Wg)};height:${bpt(ch2)}`;
  if (pan) { vh = ch - (SCREEN.pad ? 100 : 85); holder.style.bottom = bpt(20); holder.style.height = bpt(vh); holder.style.overflow = 'hidden'; }
  else { holder.style.top = bpt(64); holder.style.height = bpt(total); }
  holder.append(box); dlg.append(holder);
  const setOff = (v) => { off = clamp(v, Math.min(0, vh - ch2), 0); box.style.top = bpt(off); };
  if (pan) { // CCLayerPanZoom (targeted, no rubber band): a drag or the wheel moves the groups
    let drag = null;
    holder.addEventListener('pointerdown', (e) => { drag = { y: e.clientY, off }; holder.setPointerCapture(e.pointerId); });
    holder.addEventListener('pointermove', (e) => { if (drag) { const s = dlg.getBoundingClientRect().width / cw; setOff(drag.off + (e.clientY - drag.y) / s); } });
    holder.addEventListener('pointerup', () => { drag = null; }); holder.addEventListener('pointercancel', () => { drag = null; });
    holder.addEventListener('wheel', (e) => { e.preventDefault(); const s = dlg.getBoundingClientRect().width / cw; setOff(off - e.deltaY / s); }, { passive: false });
  }
  // BattleShipNode update:player:myPlayer: 0x10009c3f0
  for (const g of flat) {
    const n = UIEl('div', 'ios-bsn'), shipH = g.planet ? 62 : g.pic ? g.pic.height : 40, shipW = g.planet ? 62 : g.pic ? g.pic.width : 120;
    n.style.cssText = `position:absolute;top:${bpt(g.y)};width:${bpt(nodeW)};height:${bpt(gd.a80 + shipH + LH(16))};left:${bpt(g.side === 0 ? 2 * gd.a80 : Wg - 2 * gd.a80 - nodeW)}`;
    const cv = document.createElement('canvas'); cv.width = Math.ceil(shipW); cv.height = Math.ceil(shipH);
    cv.style.cssText = `position:absolute;top:0;left:${bpt((nodeW - shipW) / 2)};width:${bpt(shipW)};height:${bpt(shipH)}${g.side ? ';transform:scaleX(-1)' : ''}`;
    const lab = UIEl('span', 'ios-bt'); lab.style.cssText = `position:absolute;white-space:nowrap;top:${bpt(shipH + gd.a80)};left:50%;transform-origin:50% 0;font-size:${bpt(16)}`;
    const q = G.players[g.o] || {}, hn = g.o === viewer ? `player_0_${q.female ? 'f' : 'm'}` : `enemy_${q.face || 0}_${q.female ? 'f' : 'm'}`; // HatNode updateMyPlayer:star: (star -1: row 0) / update:game:halo: (no halo)
    const hat = pic(hn); hat.style.cssText = `position:absolute;width:${bpt(50)};height:${bpt(50)};left:${bpt(nodeW / 2 - 25)};top:${bpt(shipH / 2 - 25)}`;
    const dead = pic('deadship'); dead.style.cssText = `position:absolute;width:${bpt(50)};height:${bpt(50)};left:${bpt(nodeW / 2 - 25)};top:${bpt(shipH / 2 - 25)};display:none`;
    n.append(cv, lab, hat, dead);
    const lk = b.luck ? (b.luck[g.o] | 0) : 0;
    if (lk) { const ic = pic('report_icon-' + (lk > 0 ? 17 : 18)); ic.style.cssText = `position:absolute;width:${bpt(40)};height:${bpt(39)};top:${bpt(shipH / 2 - 19.5)};${g.side === 0 ? 'left:0' : 'right:0'}`; n.append(ic); }
    g.el = { n, cv, lab, dead }; box.append(n);
  }
  const paint = (g, r) => { // the ShipNode: the parts, and over them the damage bar when the group's front ship is hurt
    const c = g.el.cv, cx = c.getContext('2d'); cx.clearRect(0, 0, c.width, c.height);
    if (g.planet) { const im = a.IMG[HOTHEME.battlePlanet]; if (im) cx.drawImage(im, 0, 0, c.width, c.height); }
    else if (g.pic) { cx.drawImage(g.pic, 0, 0); if (r.dmg > 0) HOTHEME.battleDamage(cx, r.dmg, { x: c.width / 2, y: c.height / 2 }, c.width, c.height, false); }
    else { cx.fillStyle = '#888'; cx.fillRect(0, c.height / 2 - 8, c.width, 16); }
    const text = tl(r.text), lw = textW(text, 16), sc = lw > nodeW ? nodeW / lw : 1;
    g.el.lab.textContent = text; g.el.lab.style.transform = `translateX(-50%) scale(${sc})`;
    g.el.dead.style.display = r.n === 0 ? '' : 'none';
    g.el.n.style.display = hideMode && !friend(g.o) ? 'none' : '';
  };
  const refresh = () => { P = rs.battlePanel(G, b, state(), viewer); const by = new Map(); for (const col of P.cols) for (const r of col) by.set(key(r), r); for (const g of flat) { const r = by.get(g.key); if (r) paint(g, r); } };
  // shots
  const lz = document.createElement('canvas'); lz.width = cw * 2; lz.height = ch * 2; lz.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  dlg.append(lz);
  const centre = (tag) => {
    const g = flat[tag]; if (!g) return { x: cw / 2, y: ch / 2 };
    const r = g.el.cv.getBoundingClientRect(), d = dlg.getBoundingClientRect(), s = d.width / cw;
    return { x: (r.left + r.width / 2 - d.left) / s, y: (r.top + r.height / 2 - d.top) / s };
  };
  const wEff = (ev) => { // the record's +0xc: the ship's weapons level + the side's luck (+1 offensive, -2 defensive), 1 at least; the colour is its hue (fireShot: (w - 1) x 4000 of 65535)
    const u = ev.si >= 0 ? b.start[ev.si] : null, d = u ? HO.getDesign(G, u.o, u.did) : null;
    // a colony's shot (CreateGroupsForPlayer 0x229300): the record's +0x14, the owner's Weapons level (DoBattleStage 0x226b2c copies it from the player), and the side's luck, 1 at least: the ruleset keeps it (rec.pw)
    const w = !u && b.pw != null ? b.pw : Math.max(1, ((d && d.W) || 1) + (b.luck ? (b.luck[u ? u.o : b.planetOwner] | 0) : 0) + (u && u.st === 'o' ? 1 : u && u.st === 'd' ? -2 : 0));
    return hsb((((w - 1) * 4000) % 65535) / 65535, 1, 1);
  };
  let beam = null;
  // fireShot: 0x100095aec makes +[CCMotionStreak streakWithFade: 0.4 minSeg: 1 width: CSF x 6 length: 5 image: laser.png color: the hue] and moves it to the target in speed / 60 s (CCMoveTo). update: 0x100058b2c
  // adds a point (CCRibbon addPointAt:width: 0x100062c84) whenever the node has moved more than minSeg from the last one; CCRibbonSegment draw 0x1000638a8 draws a triangle strip of the points, the strip's
  // texture is laser.png across its width, the vertex colour the ribbon's colour with the alpha 255 - 255 x age / fade (a point is dropped once its age passes the fade), blended SRC_ALPHA, ONE_MINUS_SRC_ALPHA
  // (0x302, 0x303: CCRibbon init). The width is in pixels (the page's canvas is 2 pixels to the point: CSF 2).
  const laserTex = (() => { const im = new Image(); im.src = HOTHEME.dir + 'sprites/laser.png'; return im; })();
  const laser = (p0, p1, dur, col) => {
    const cx = lz.getContext('2d'), t0 = performance.now(), pts = [], my = beam = {}, FADE = 0.4, MINSEG = 1, WIDTH = 12, K = 2;
    let last = null, tint = null;
    const tinted = () => { if (tint || !laserTex.complete || !laserTex.naturalWidth) return tint; const c = document.createElement('canvas'); c.width = laserTex.naturalWidth; c.height = laserTex.naturalHeight; const x = c.getContext('2d'); x.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(laserTex, 0, 0); return (tint = c); };
    const tick = () => {
      if (S.closed || beam !== my) return;
      const t = (performance.now() - t0) / 1000, f = dur > 0 ? Math.min(1, t / dur) : 1;
      const cur = { x: (p0.x + (p1.x - p0.x) * f) * K, y: (p0.y + (p1.y - p0.y) * f) * K, t };
      if (!last) { last = cur; } else if (Math.hypot(cur.x - last.x, cur.y - last.y) > MINSEG * K) { pts.push({ a: last, b: cur }); last = cur; }
      cx.clearRect(0, 0, lz.width, lz.height);
      const tx = tinted();
      for (let i = pts.length - 1; i >= 0; i--) {
        const { a, b } = pts[i], fa = 1 - (t - a.t) / FADE, fb = 1 - (t - b.t) / FADE;
        if (fa <= 0 && fb <= 0) { pts.splice(0, i + 1); break; }
        if (!tx) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d;
        cx.save(); cx.globalAlpha = Math.max(0, Math.min(1, (fa + fb) / 2));
        cx.setTransform(nx * WIDTH / tx.width, ny * WIDTH / tx.width, dx / tx.height, dy / tx.height, a.x - nx * WIDTH / 2, a.y - ny * WIDTH / 2);
        cx.drawImage(tx, 0, 0); cx.restore();
      }
      if (t < dur + FADE + 0.1) requestAnimationFrame(tick); else cx.clearRect(0, 0, lz.width, lz.height);
    };
    tick();
  };
  const speedTicks = () => Math.max(0, 30 - (Prefs.reviewSpeed != null ? Prefs.reviewSpeed : rs.prefsWindow ? rs.prefsWindow.def : 10)); // Preferences +0x220 (default 20); the slider is (30 - it) / 30
  const explode = (tag, sp) => { // explosion: 0x100095e80: ten 200 x 60 frames, speed / 300 s each, then hidden
    const c = centre(tag); expl.style.left = bpt(c.x); expl.style.bottom = bpt(ch - c.y); expl.style.transform = 'translate(-50%, 50%)'; expl.style.display = '';
    let i = 0; const step = () => { if (S.closed) return; if (i >= 10) { expl.style.display = 'none'; return; } expl.style.backgroundPosition = `${bpt(i >= 5 ? -200 : 0)} ${bpt(-(i % 5) * 60)}`; i++; setTimeout(step, Math.max(0, sp / 300 * 1000)); };
    step();
  };
  // HaveGroupShoot 0x228970 plays one Sounds item per volley (the event that carries `sn`: 5 a ship or the group gone, 4 hard, 3 medium, 2 soft; the items' files are TAP_FILE's, by the list's names); the rulesets
  // whose events carry none (the others) keep the classic page's pick
  const snRec = b.rounds && b.rounds.some(r => r.some(e => e.sn != null));
  const play = (ev, kill) => { if (snRec) { if (ev.sn != null) a.Sound.play(TAP_FILE[ev.sn]); return; } if (kill) a.Sound.play(k.shotSnd(ev, 3003)); else if (ev.p) a.Sound.play(k.shotSnd(ev, 3002)); else a.Sound.play(k.shotSnd(ev, 3000)); };
  let r = 0, e = 0;
  const apply = (ev) => {
    if (ev.p) { if (ev.php != null) pop = ev.php / 1000; return; }
    const f = ev.f != null ? ev.f : ev.hf; if (f != null) hurt[ev.ti] = { n: ++seq, f };
    if (ev.k) alive[ev.ti] = false;
  };
  const afterReview = () => { // 0x100095770 (the strings are Misc Strings 53-58: you / your best buddy won, lost, or has no information)
    over = true; S.done = true; S.at = performance.now(); if (a.battleOver) a.battleOver(); refresh();
    const me = viewer === ME, won = surv(viewer), oneRound = dreadIn || nRounds === 1; // the record's +0x1a: one round, or a dreadnought group made by CreateOneGroup
    const text = miscS(won ? (me ? 53 : 56) : oneRound ? (me ? 55 : 58) : (me ? 54 : 57)); // (the app's own list, in the game's language)
    const t = tl(text), avail = cw - 2 * gd.a80, tw = textW(t, 16), size = tw > avail ? 16 * avail / tw : 16, top = ch - 4 * gd.a80 - LH(16) - gd.a80;
    dlg.append(bLabel(t, size, cw / 2, top, 0.5, 1, '#fff'));
    const ic = pic('report_icon-' + (won ? 36 : 37)); ic.style.cssText = `position:absolute;width:${bpt(40)};height:${bpt(39)};left:${bpt(cw / 2 - 20)};top:${bpt(ch - top + gd.a80 + LH(size) - 0)}`;
    ic.style.top = bpt(ch - top + LH(size) + gd.a80); dlg.append(ic);
  };
  const next = () => {
    if (S.closed) return;
    if (r >= b.rounds.length) { afterReview(); return; }
    const rd = b.rounds[r];
    if (e === 0 && rd.length) roundL.textContent = tl('Round %s', r + 1);
    if (e >= rd.length) { if (b.popR && b.popR[r] != null) pop = b.popR[r]; r++; e = 0; refresh(); next(); return; }
    // (HaveGroupShoot 0x100021f64, Android 0x228970: a group's turn is one shot, one sound and one redrawing of every group, after its last shot or when the target group is gone,
    // the event that carries `sn`; the shots before it only add up. An explosion when that last shot killed (sound 5), a colony's too; the groups are drawn again after it)
    const evs = [rd[e++]]; if (snRec) while (evs[evs.length - 1].sn == null && e < rd.length) evs.push(rd[e++]);
    const ev = evs[evs.length - 1], all = () => { for (const v of evs) apply(v); };
    if (S.skip || hideMode || (snRec && ev.sn == null)) { all(); next(); return; } // (no `sn` before the round's end: a record cut at 80 shots a round)
    const sp = speedTicks(), from = centre(ev.si < 0 ? flat.findIndex(g => g.planet && g.o === b.planetOwner) : tagOf.get(ev.si)), toTag = ev.p ? flat.findIndex(g => g.planet && g.o === b.planetOwner) : tagOf.get(ev.ti), to = centre(toTag);
    laser(from, to, sp / 60, wEff(ev));
    S.timer = setTimeout(() => { // DrawShot sleeps speed / 300 x 12 s; then the target is redrawn, a kill explodes (sound 5, Ship Dead)
      if (S.closed) return;
      const boom = snRec ? ev.sn === 5 : ev.k;
      play(ev, ev.k); if (!boom) { all(); refresh(); } else explode(toTag, sp);
      S.timer = setTimeout(() => { if (S.closed) return; if (boom) { all(); refresh(); } next(); }, boom ? sp * 40 : 0); // (FUN_10008e01c 0x10008e01c: after an explosion the game's thread sleeps delay / 300 x 12 s too)
    }, sp * 40);
  };
  pushScrim(L.scrim);
  refresh();
  S.timer = setTimeout(next, 300);
  return true;
}
// FUN_100035be4: "1 Sco (4/2)", "5 Fig (3/3)s" (see fleetItem)
function fleetPileText(d, n) { const cls = rtr(FLEET_CLASS[Math.max(0, ['scout', 'dread', 'fighter', 'tanker', 'colony', 'satellite', 'bio', 'decoy'].indexOf(d.type))]).slice(0, 3); return n === 1 ? `1 ${cls} (${d.W}/${d.S})` : `${n} ${cls} (${d.W}/${d.S})s`; }

// The fleets' dots as shapes (the patch, rs.fixes 'vectorDots'; always with a ruleset that is not iOS's or Android's). The app's dots are 22 x 22 pixel pictures, which a large window
// shows as blocks. Each class is one simple shape: the Scout a diamond with a hollow, the Dreadnought a square, the Fighter a diamond, the Tanker an oval, the Colony Ship a circle, the
// Satellite a ring, the Biological a fish (head to the left, a fin above and below, a forked tail), drawn in the bounding box of the sprite of that fleet's size and set, and filled with the
// colours of that sprite, row by row, as a vertical gradient: so the sets keep their colours (yours blue; not fully fuelled, a navy line and a dull lower part; old, paler; the others' purple to
// magenta). DOT_GEO, from the sprites by tools/skins/dot_shapes.py: { <set>_<class>_<size>: b: [x0, y0, x1, y1] in the picture's pixels, g: [[0..1, colour], ...], th: a ring's thickness }.
const DOT_GEO = {"others_0_0":{"b":[6,6,16,16],"g":[[0.1,"#0000ff"],[0.3,"#5600ff"],[0.5,"#4200ff"],[0.7,"#fc88ff"],[0.9,"#0000ff"]]},"others_0_1":{"b":[6,6,16,16],"g":[[0.1,"#0000ff"],[0.3,"#5600ff"],[0.5,"#4200ff"],[0.7,"#f458ff"],[0.9,"#0000ff"]]},"others_0_2":{"b":[6,6,16,16],"g":[[0.1,"#0000ff"],[0.3,"#5600ff"],[0.5,"#4200ff"],[0.7,"#f458ff"],[0.9,"#0000ff"]]},"others_0_3":{"b":[6,6,16,16],"g":[[0.1,"#0000ff"],[0.3,"#5600ff"],[0.5,"#4200ff"],[0.7,"#f458ff"],[0.9,"#0000ff"]]},"others_1_0":{"b":[2,2,20,20],"g":[[0.056,"#7030de"],[0.167,"#9816d6"],[0.278,"#a521ed"],[0.389,"#ae3dd6"],[0.5,"#e068e2"],[0.611,"#ffa0ff"],[0.722,"#e168e2"],[0.833,"#ffa1ff"],[0.944,"#77a6ff"]]},"others_1_1":{"b":[0,0,22,22],"g":[[0.045,"#4400ff"],[0.136,"#8b22de"],[0.227,"#582ded"],[0.318,"#8a22de"],[0.409,"#961bf0"],[0.5,"#9f41de"],[0.591,"#d975e8"],[0.682,"#f1a7ff"],[0.773,"#d976e8"],[0.864,"#f1a7ff"],[0.955,"#77a6ff"]]},"others_1_2":{"b":[0,0,22,22],"g":[[0.045,"#4400ff"],[0.136,"#8b22de"],[0.227,"#582ded"],[0.318,"#8a22de"],[0.409,"#961bf0"],[0.5,"#9f41de"],[0.591,"#d975e8"],[0.682,"#f1a7ff"],[0.773,"#d976e8"],[0.864,"#f1a7ff"],[0.955,"#77a6ff"]]},"others_1_3":{"b":[0,0,22,22],"g":[[0.045,"#4400ff"],[0.136,"#8b22de"],[0.227,"#582ded"],[0.318,"#8a22de"],[0.409,"#961bf0"],[0.5,"#9f41de"],[0.591,"#d975e8"],[0.682,"#f1a7ff"],[0.773,"#d976e8"],[0.864,"#f1a7ff"],[0.955,"#77a6ff"]]},"others_2_0":{"b":[6,6,16,16],"g":[[0.1,"#0000ff"],[0.3,"#5600ff"],[0.5,"#5300ff"],[0.7,"#f458ff"],[0.9,"#0000ff"]]},"others_2_1":{"b":[4,4,18,18],"g":[[0.071,"#0000ff"],[0.214,"#891aff"],[0.357,"#7200ff"],[0.5,"#7913ff"],[0.643,"#ba35ff"],[0.786,"#ffb0ff"],[0.929,"#ff4cff"]]},"others_2_2":{"b":[2,2,20,20],"g":[[0.056,"#1100ff"],[0.167,"#6e00ff"],[0.278,"#6a0dff"],[0.389,"#7000ff"],[0.5,"#5911ff"],[0.611,"#6804e4"],[0.722,"#ff8fff"],[0.833,"#eb66ff"],[0.944,"#1100ff"]]},"others_2_3":{"b":[0,0,22,22],"g":[[0.045,"#1100ff"],[0.136,"#7c00ff"],[0.227,"#6b19ff"],[0.318,"#4f05ff"],[0.409,"#5608ff"],[0.5,"#7b18ff"],[0.591,"#6211ef"],[0.682,"#ab2eff"],[0.773,"#cf96ff"],[0.864,"#882eff"],[0.955,"#1100ff"]]},"others_3_0":{"b":[2,6,20,16],"g":[[0.1,"#5500ff"],[0.3,"#5a37ff"],[0.5,"#901acb"],[0.7,"#bba2ff"],[0.9,"#77a7ff"]]},"others_3_1":{"b":[0,6,22,16],"g":[[0.1,"#5500ff"],[0.3,"#8f1de1"],[0.5,"#961ed6"],[0.7,"#d975e8"],[0.9,"#77a7ff"]]},"others_3_2":{"b":[0,6,22,16],"g":[[0.1,"#5500ff"],[0.3,"#8f1de1"],[0.5,"#961ed6"],[0.7,"#d975e8"],[0.9,"#77a7ff"]]},"others_3_3":{"b":[0,6,22,16],"g":[[0.1,"#5500ff"],[0.3,"#8f1de1"],[0.5,"#961ed6"],[0.7,"#d975e8"],[0.9,"#77a7ff"]]},"others_4_0":{"b":[2,2,20,20],"g":[[0.056,"#5500ff"],[0.167,"#5a37ff"],[0.278,"#770cff"],[0.389,"#802bd8"],[0.5,"#901bcb"],[0.611,"#d575e5"],[0.722,"#ffc0ff"],[0.833,"#bba0ff"],[0.944,"#77a7ff"]]},"others_4_1":{"b":[0,0,22,22],"g":[[0.045,"#4000ff"],[0.136,"#5900ff"],[0.227,"#5d0dff"],[0.318,"#582ded"],[0.409,"#8715e1"],[0.5,"#9e1de5"],[0.591,"#d975e8"],[0.682,"#e6a7ff"],[0.773,"#ffb2ff"],[0.955,"#77a6ff"]]},"others_4_2":{"b":[0,0,22,22],"g":[[0.045,"#4000ff"],[0.136,"#5900ff"],[0.227,"#5d0dff"],[0.318,"#551aed"],[0.409,"#961bf0"],[0.5,"#9d1de5"],[0.591,"#d975e8"],[0.682,"#e6a7ff"],[0.773,"#ffb2ff"],[0.955,"#77a6ff"]]},"others_4_3":{"b":[0,0,22,22],"g":[[0.045,"#4000ff"],[0.136,"#5900ff"],[0.227,"#5d0dff"],[0.318,"#551aed"],[0.409,"#961bf0"],[0.5,"#9d1de5"],[0.591,"#d975e8"],[0.682,"#e6a7ff"],[0.773,"#ffb2ff"],[0.955,"#77a6ff"]]},"others_5_0":{"b":[4,4,18,18],"g":[[0.071,"#3337ff"],[0.214,"#1100ff"],[0.357,"#1100ff"],[0.5,"#77a6ff"],[0.643,"#1100ff"],[0.786,"#4453ff"],[0.929,"#556eff"]],"th":1.65},"others_5_1":{"b":[4,4,18,18],"g":[[0.071,"#1100ff"],[0.214,"#4f03ff"],[0.357,"#6002ff"],[0.5,"#af31ff"],[0.643,"#5e7dff"],[0.786,"#4e63ff"],[0.929,"#8807ff"]],"th":3.35},"others_5_2":{"b":[2,2,20,20],"g":[[0.056,"#4000ff"],[0.167,"#5900ff"],[0.278,"#6d1cff"],[0.389,"#833ce1"],[0.5,"#a978ff"],[0.611,"#a884ff"],[0.722,"#cf82d0"],[0.944,"#77a6ff"]],"th":3.18},"others_5_3":{"b":[0,0,22,22],"g":[[0.045,"#4000ff"],[0.136,"#5900ff"],[0.227,"#4e00ff"],[0.318,"#4c2cff"],[0.409,"#7523ff"],[0.5,"#8927e1"],[0.591,"#a05ec5"],[0.682,"#d29aff"],[0.773,"#ffaeff"],[0.955,"#77a6ff"]],"th":3.26},"others_6_0":{"b":[4,4,18,16],"g":[[0.083,"#7700ff"],[0.25,"#7829ff"],[0.417,"#4818ff"],[0.583,"#a495ff"],[0.75,"#99b6ff"],[0.917,"#ffe1ff"]]},"others_6_1":{"b":[4,4,18,18],"g":[[0.071,"#6200ff"],[0.214,"#5721ff"],[0.357,"#5b37ff"],[0.5,"#7a1c7a"],[0.643,"#af6ce3"],[0.786,"#d2a7ff"],[0.929,"#77a8ff"]]},"others_6_2":{"b":[2,2,20,20],"g":[[0.056,"#3d00ff"],[0.167,"#6c18ff"],[0.278,"#6a38ff"],[0.389,"#5646de"],[0.5,"#841dda"],[0.611,"#c96bf0"],[0.722,"#eeaaff"],[0.833,"#77a7ff"],[0.944,"#77a6ff"]]},"others_6_3":{"b":[0,0,22,22],"g":[[0.045,"#4b00ff"],[0.136,"#5d00ff"],[0.227,"#7b14ff"],[0.318,"#5a30ff"],[0.409,"#613ae7"],[0.5,"#9028de"],[0.591,"#bd58e8"],[0.682,"#e09fff"],[0.864,"#77a6ff"],[0.955,"#77a7ff"]]},"self_0_0":{"b":[6,6,16,16],"g":[[0.1,"#0855d0"],[0.3,"#2676ff"],[0.5,"#1c6ae7"],[0.7,"#76c4ff"],[0.9,"#0851d4"]]},"self_0_1":{"b":[6,6,16,16],"g":[[0.1,"#0855d0"],[0.3,"#2676ff"],[0.5,"#1c6ae7"],[0.7,"#63b2ff"],[0.9,"#0855d4"]]},"self_0_2":{"b":[6,6,16,16],"g":[[0.1,"#0855d0"],[0.3,"#2676ff"],[0.5,"#1c6ae7"],[0.7,"#63b2ff"],[0.9,"#0855d4"]]},"self_0_3":{"b":[6,6,16,16],"g":[[0.1,"#0855d0"],[0.3,"#2676ff"],[0.5,"#1c6ae7"],[0.7,"#63b2ff"],[0.9,"#0855d4"]]},"self_1_0":{"b":[2,2,20,20],"g":[[0.056,"#5190e2"],[0.167,"#568ed0"],[0.278,"#5688cc"],[0.389,"#64a6dc"],[0.5,"#80b8f2"],[0.611,"#8fccfb"],[0.722,"#81b8f2"],[0.833,"#8fccfb"],[0.944,"#40bdfd"]]},"self_1_1":{"b":[0,0,22,22],"g":[[0.045,"#226ae6"],[0.136,"#4c8bcf"],[0.227,"#418bdd"],[0.318,"#4c8bcf"],[0.409,"#4e7fc7"],[0.5,"#58a3df"],[0.591,"#7abcf4"],[0.682,"#88cefc"],[0.773,"#7abcf4"],[0.864,"#88cefc"],[0.955,"#42bcfc"]]},"self_1_2":{"b":[0,0,22,22],"g":[[0.045,"#226ae6"],[0.136,"#4c8bcf"],[0.227,"#418bdd"],[0.318,"#4c8bcf"],[0.409,"#4e7fc7"],[0.5,"#58a3df"],[0.591,"#7abcf4"],[0.682,"#88cefc"],[0.773,"#7abcf4"],[0.864,"#88cefc"],[0.955,"#42bcfc"]]},"self_1_3":{"b":[0,0,22,22],"g":[[0.045,"#226ae6"],[0.136,"#4c8bcf"],[0.227,"#418bdd"],[0.318,"#4c8bcf"],[0.409,"#4e7fc7"],[0.5,"#58a3df"],[0.591,"#7abcf4"],[0.682,"#88cefc"],[0.773,"#7abcf4"],[0.864,"#88cefc"],[0.955,"#42bcfc"]]},"self_2_0":{"b":[6,6,16,16],"g":[[0.1,"#0855d0"],[0.3,"#2676ff"],[0.5,"#236ddf"],[0.7,"#63b2ff"],[0.9,"#0855d9"]]},"self_2_1":{"b":[4,4,18,18],"g":[[0.071,"#0044aa"],[0.214,"#3988ff"],[0.357,"#3079f1"],[0.5,"#3480f5"],[0.643,"#529fff"],[0.786,"#82d2ff"],[0.929,"#66aeff"]]},"self_2_2":{"b":[2,2,20,20],"g":[[0.056,"#115eff"],[0.167,"#3c8bff"],[0.278,"#2c7fff"],[0.389,"#3078ec"],[0.5,"#2a7bff"],[0.611,"#4895ff"],[0.722,"#79c6ff"],[0.833,"#6db8fb"],[0.944,"#115eff"]]},"self_2_3":{"b":[0,0,22,22],"g":[[0.045,"#1160ff"],[0.136,"#3484ff"],[0.227,"#3282ff"],[0.318,"#2575ff"],[0.409,"#2874f8"],[0.5,"#3681f2"],[0.591,"#3d8cff"],[0.682,"#59a3fe"],[0.773,"#77c7ff"],[0.864,"#408aff"],[0.955,"#0f60ff"]]},"self_3_0":{"b":[2,6,20,16],"g":[[0.1,"#2870dd"],[0.3,"#2e92e8"],[0.5,"#5488ce"],[0.7,"#8ce2fe"],[0.9,"#33ccff"]]},"self_3_1":{"b":[0,6,22,16],"g":[[0.1,"#4f80d6"],[0.3,"#5083ca"],[0.5,"#578dd0"],[0.7,"#7abcf4"],[0.9,"#44b9fc"]]},"self_3_2":{"b":[0,6,22,16],"g":[[0.1,"#4f80d6"],[0.3,"#5083ca"],[0.5,"#578dd0"],[0.7,"#7abcf4"],[0.9,"#44b9fc"]]},"self_3_3":{"b":[0,6,22,16],"g":[[0.1,"#4f80d6"],[0.3,"#5083ca"],[0.5,"#578dd0"],[0.7,"#7abcf4"],[0.9,"#44b9fc"]]},"self_4_0":{"b":[2,2,20,20],"g":[[0.056,"#4f80d6"],[0.167,"#2e92e8"],[0.278,"#4c80c3"],[0.389,"#4b86cd"],[0.5,"#5489cc"],[0.611,"#7bbff5"],[0.722,"#96d6fc"],[0.833,"#8ce2ff"],[0.944,"#33ccff"]]},"self_4_1":{"b":[0,0,22,22],"g":[[0.045,"#2061d6"],[0.136,"#2e72d1"],[0.227,"#2c80dd"],[0.318,"#418add"],[0.409,"#4a7ec7"],[0.5,"#538ace"],[0.591,"#7abbf4"],[0.682,"#80cefc"],[0.773,"#93d4fa"],[0.864,"#a6e0fd"],[0.955,"#44bafc"]]},"self_4_2":{"b":[0,0,22,22],"g":[[0.045,"#2061d6"],[0.136,"#2e72d1"],[0.227,"#2c80dd"],[0.318,"#4083d8"],[0.409,"#4d7fc7"],[0.5,"#5389ce"],[0.591,"#79bcf4"],[0.682,"#81cefc"],[0.773,"#92d4fa"],[0.864,"#a6e1fd"],[0.955,"#44b9fc"]]},"self_4_3":{"b":[0,0,22,22],"g":[[0.045,"#2061d6"],[0.136,"#2e72d1"],[0.227,"#2c80dd"],[0.318,"#4083d8"],[0.409,"#4d7fc7"],[0.5,"#5389ce"],[0.591,"#79bcf4"],[0.682,"#81cefc"],[0.773,"#92d4fa"],[0.864,"#a6e1fd"],[0.955,"#44b9fc"]]},"self_5_0":{"b":[4,4,18,18],"g":[[0.071,"#1c85ff"],[0.214,"#115eff"],[0.357,"#115eff"],[0.5,"#33ccff"],[0.643,"#1162ff"],[0.786,"#2297ff"],[0.929,"#28a9ff"]],"th":1.65},"self_5_1":{"b":[4,4,18,18],"g":[[0.071,"#1160ff"],[0.214,"#2472ff"],[0.357,"#2877ff"],[0.5,"#45a6ff"],[0.643,"#2ab1ff"],[0.786,"#25a2ff"],[0.929,"#3687ff"]],"th":3.35},"self_5_2":{"b":[2,2,20,20],"g":[[0.056,"#2061d6"],[0.167,"#2e72d1"],[0.278,"#2f7eca"],[0.389,"#5697eb"],[0.5,"#5aa6e6"],[0.611,"#5fa8e4"],[0.722,"#7bbff2"],[0.833,"#a6e1fd"],[0.944,"#44b9fc"]],"th":4.54},"self_5_3":{"b":[0,0,22,22],"g":[[0.045,"#2061d6"],[0.136,"#2e72d1"],[0.227,"#2573dd"],[0.318,"#3e7de3"],[0.409,"#3d69bf"],[0.5,"#4c85d0"],[0.591,"#5bb9f1"],[0.682,"#64c8ff"],[0.773,"#83c9fb"],[0.864,"#a5e0fd"],[0.955,"#44bafc"]],"th":4.32},"self_6_0":{"b":[4,4,18,16],"g":[[0.083,"#315eb2"],[0.25,"#328ce2"],[0.417,"#216ed4"],[0.583,"#51b2fb"],[0.75,"#54d2ff"],[0.917,"#b7e1ff"]]},"self_6_1":{"b":[4,4,18,18],"g":[[0.071,"#2a6abc"],[0.214,"#278ae0"],[0.357,"#2f8ddd"],[0.5,"#69a6e0"],[0.643,"#6cb3ec"],[0.786,"#6dc1fe"],[0.929,"#33ccff"]]},"self_6_2":{"b":[2,2,20,20],"g":[[0.056,"#1f59cc"],[0.167,"#338ad4"],[0.278,"#328cdb"],[0.389,"#52a8e0"],[0.5,"#4787cb"],[0.611,"#72b3ef"],[0.722,"#8acffb"],[0.833,"#44bafc"],[0.944,"#32cdff"]]},"self_6_3":{"b":[0,0,22,22],"g":[[0.045,"#2461cc"],[0.136,"#3070cd"],[0.227,"#378cd1"],[0.318,"#2e88d9"],[0.409,"#559de0"],[0.5,"#5998d4"],[0.591,"#6faaf0"],[0.682,"#82c6f6"],[0.773,"#a6e0fd"],[0.864,"#44b9fc"],[0.955,"#32cdff"]]},"self_old_0_0":{"b":[6,6,16,16],"g":[[0.1,"#1a6ed9"],[0.3,"#4580e3"],[0.5,"#2e82ea"],[0.7,"#8bc5e3"],[0.9,"#1e6edd"]]},"self_old_0_1":{"b":[6,6,16,16],"g":[[0.1,"#1a6ed9"],[0.3,"#457ee3"],[0.5,"#3778d4"],[0.7,"#6ec5ff"],[0.9,"#1a6edd"]]},"self_old_0_2":{"b":[6,6,16,16],"g":[[0.1,"#484484"],[0.3,"#4480e3"],[0.5,"#446cbf"],[0.7,"#7eb7e3"],[0.9,"#484488"]]},"self_old_0_3":{"b":[6,6,16,16],"g":[[0.1,"#1a6ed9"],[0.3,"#368eff"],[0.5,"#2e82ea"],[0.7,"#6ec5ff"],[0.9,"#1a6edd"]]},"self_old_1_0":{"b":[2,2,20,20],"g":[[0.056,"#5ca7e6"],[0.167,"#6d99c1"],[0.278,"#6b95bf"],[0.389,"#7aaecc"],[0.5,"#91c0e1"],[0.611,"#a0d1e6"],[0.722,"#91c0e2"],[0.833,"#a0d0e6"],[0.944,"#57c5eb"]]},"self_old_1_1":{"b":[0,0,22,22],"g":[[0.045,"#3f76cd"],[0.136,"#6199c4"],[0.227,"#5a95cb"],[0.318,"#6694bb"],[0.409,"#668bb6"],[0.5,"#6dadd2"],[0.591,"#8ec1e0"],[0.682,"#9bd0e2"],[0.773,"#8ec1df"],[0.864,"#97d5eb"],[0.955,"#5ac2e7"]]},"self_old_1_2":{"b":[0,0,22,22],"g":[[0.045,"#3184ea"],[0.136,"#6695bc"],[0.227,"#5b95ca"],[0.318,"#6199c4"],[0.409,"#628fbe"],[0.5,"#71a9c9"],[0.591,"#8ec1df"],[0.682,"#97d5eb"],[0.773,"#8ac5e8"],[0.864,"#9bd1e2"],[0.955,"#5ac1e7"]]},"self_old_1_3":{"b":[0,0,22,22],"g":[[0.045,"#466ebf"],[0.136,"#6695bb"],[0.227,"#5a95ca"],[0.318,"#629ac4"],[0.409,"#658ab7"],[0.5,"#71aac9"],[0.591,"#8ec1df"],[0.682,"#96d5eb"],[0.773,"#8ec2e0"],[0.864,"#9cd0e3"],[0.955,"#5ac2e7"]]},"self_old_2_0":{"b":[6,6,16,16],"g":[[0.1,"#484484"],[0.3,"#4480e3"],[0.5,"#4674c1"],[0.7,"#7db7e3"],[0.9,"#484488"]]},"self_old_2_1":{"b":[4,4,18,18],"g":[[0.071,"#403359"],[0.214,"#5690e3"],[0.357,"#5080d0"],[0.5,"#508bde"],[0.643,"#64abef"],[0.786,"#99d2e3"],[0.929,"#6ebfff"]]},"self_old_2_2":{"b":[2,2,20,20],"g":[[0.056,"#4c4caa"],[0.167,"#5993e3"],[0.278,"#4f85dd"],[0.389,"#4b84d6"],[0.5,"#4882e3"],[0.611,"#619de7"],[0.722,"#91c5dd"],[0.833,"#84bce1"],[0.944,"#514caa"]]},"self_old_2_3":{"b":[0,0,22,22],"g":[[0.045,"#646cd4"],[0.136,"#6295ea"],[0.227,"#5e8ee3"],[0.318,"#4b85ea"],[0.409,"#4c81e0"],[0.5,"#528ddc"],[0.591,"#5b9bef"],[0.682,"#7aadea"],[0.773,"#95d2f1"],[0.864,"#6c99ea"],[0.955,"#4c84ff"]]},"self_old_3_0":{"b":[0,6,22,16],"g":[[0.1,"#aec1db"],[0.3,"#8abfe3"],[0.5,"#84a6c4"],[0.7,"#bde9e8"],[0.9,"#b2e6e7"]]},"self_old_3_1":{"b":[0,6,22,16],"g":[[0.1,"#95a9cd"],[0.3,"#698eba"],[0.5,"#6d97bf"],[0.7,"#8ec1df"],[0.9,"#8ecee6"]]},"self_old_3_2":{"b":[0,6,22,16],"g":[[0.1,"#90abce"],[0.3,"#688eb9"],[0.5,"#6e97bf"],[0.7,"#8ac6e7"],[0.9,"#87cee6"]]},"self_old_3_3":{"b":[0,6,22,16],"g":[[0.1,"#8fafd9"],[0.3,"#698fb9"],[0.5,"#699bc7"],[0.7,"#8dc1df"],[0.9,"#88d4f2"]]},"self_old_4_0":{"b":[2,2,20,20],"g":[[0.056,"#6874c1"],[0.167,"#3e89d5"],[0.278,"#6377af"],[0.389,"#627aba"],[0.5,"#6e82be"],[0.611,"#96c2f2"],[0.722,"#c4e8fb"],[0.833,"#96e2ff"],[0.944,"#56ddff"]]},"self_old_4_1":{"b":[0,0,22,22],"g":[[0.045,"#2947b8"],[0.136,"#3c5bb2"],[0.227,"#376ec4"],[0.318,"#547dc8"],[0.409,"#6374b5"],[0.5,"#6d83bf"],[0.591,"#96c1f1"],[0.682,"#a7ddfb"],[0.773,"#c1e1f9"],[0.864,"#c4d8fb"],[0.955,"#57c4fc"]]},"self_old_4_2":{"b":[0,0,22,22],"g":[[0.045,"#2947b8"],[0.136,"#3c5bb2"],[0.227,"#376ec4"],[0.318,"#5376c3"],[0.409,"#6675b6"],[0.5,"#6d82bf"],[0.591,"#96c1f1"],[0.682,"#a7ddfb"],[0.773,"#c1e1f9"],[0.864,"#c4d8fb"],[0.955,"#57c4fc"]]},"self_old_4_3":{"b":[0,0,22,22],"g":[[0.045,"#2947b8"],[0.136,"#3c5bb2"],[0.227,"#376ec4"],[0.318,"#5376c3"],[0.409,"#6675b6"],[0.5,"#6d82bf"],[0.591,"#96c1f1"],[0.682,"#a7ddfb"],[0.773,"#c1e1f9"],[0.864,"#c4d8fb"],[0.955,"#57c4fc"]]},"self_old_5_0":{"b":[4,4,18,18],"g":[[0.071,"#2c99ff"],[0.214,"#2277ff"],[0.357,"#2277ff"],[0.5,"#55c8d4"],[0.643,"#2277ff"],[0.786,"#31aaff"],[0.929,"#45ade3"]],"th":1.65},"self_old_5_1":{"b":[4,4,18,18],"g":[[0.071,"#3069e3"],[0.214,"#3c81ee"],[0.357,"#4384ea"],[0.5,"#68a6d4"],[0.643,"#44b9ea"],[0.786,"#3dacee"],[0.929,"#558ee3"]],"th":3.35},"self_old_5_2":{"b":[2,2,20,20],"g":[[0.056,"#3872ca"],[0.167,"#4484cb"],[0.278,"#4590c2"],[0.389,"#62acee"],[0.5,"#6eaed2"],[0.611,"#80a8bd"],[0.722,"#89c7e6"],[0.833,"#b4dde6"],[0.944,"#58c2ed"]],"th":4.54},"self_old_5_3":{"b":[0,0,22,22],"g":[[0.045,"#3872ca"],[0.136,"#4484cb"],[0.227,"#3c84d3"],[0.318,"#4a94e6"],[0.409,"#5679b0"],[0.5,"#6e87ad"],[0.591,"#72bfde"],[0.682,"#6ed9ff"],[0.773,"#8fd1ee"],[0.864,"#aee3f2"],[0.955,"#58c4ec"]],"th":4.32},"self_old_6_0":{"b":[4,4,18,16],"g":[[0.083,"#407bbb"],[0.25,"#4b97d1"],[0.417,"#3d7ac0"],[0.583,"#6cb7e1"],[0.75,"#60e1ff"],[0.917,"#bbeeff"]]},"self_old_6_1":{"b":[4,4,18,18],"g":[[0.071,"#4876a9"],[0.214,"#3f97d4"],[0.357,"#4c96c8"],[0.5,"#82a9c9"],[0.643,"#7dbee1"],[0.786,"#80c8ea"],[0.929,"#57c8d4"]]},"self_old_6_2":{"b":[2,2,20,20],"g":[[0.056,"#3d66b5"],[0.167,"#4b98c8"],[0.278,"#4e96c7"],[0.389,"#67afcf"],[0.5,"#638fb5"],[0.611,"#86bbdf"],[0.722,"#9bd3e6"],[0.833,"#62bbdb"],[0.944,"#4ecfe3"]]},"self_old_6_3":{"b":[0,0,22,22],"g":[[0.045,"#3e71bd"],[0.136,"#4882c5"],[0.227,"#5491bb"],[0.318,"#4895c8"],[0.409,"#6ea3cb"],[0.5,"#70a0c3"],[0.591,"#80b4e3"],[0.682,"#92cde7"],[0.773,"#b4dce6"],[0.864,"#58c3ed"],[0.955,"#4ecfe3"]]},"self_unfueld_0_0":{"b":[6,6,16,16],"g":[[0.1,"#22aafb"],[0.3,"#33bcff"],[0.5,"#000077"],[0.7,"#a4b5c6"],[0.9,"#5966aa"]]},"self_unfueld_0_1":{"b":[6,6,16,16],"g":[[0.1,"#22aafb"],[0.3,"#33bcff"],[0.5,"#000077"],[0.7,"#99abc6"],[0.9,"#5966aa"]]},"self_unfueld_0_2":{"b":[6,6,16,16],"g":[[0.1,"#22aafb"],[0.3,"#33bcff"],[0.5,"#000077"],[0.7,"#99abc6"],[0.9,"#5966aa"]]},"self_unfueld_0_3":{"b":[6,6,16,16],"g":[[0.1,"#22aafb"],[0.3,"#33bcff"],[0.5,"#000077"],[0.7,"#99abc6"],[0.9,"#5966aa"]]},"self_unfueld_1_0":{"b":[2,2,20,20],"g":[[0.056,"#47c8fc"],[0.167,"#4cc8f9"],[0.278,"#4bc5f5"],[0.389,"#52d3fb"],[0.5,"#000077"],[0.611,"#b5bac4"],[0.722,"#abacbe"],[0.833,"#b5bbc4"],[0.944,"#81b0c5"]]},"self_unfueld_1_1":{"b":[0,0,22,22],"g":[[0.045,"#2fb5fd"],[0.136,"#47c7f7"],[0.227,"#40c6fa"],[0.318,"#46c6f7"],[0.409,"#47c1f3"],[0.5,"#000077"],[0.591,"#a7b0c0"],[0.682,"#b0bbc4"],[0.773,"#a7b0c0"],[0.864,"#b0bcc4"],[0.955,"#82afc5"]]},"self_unfueld_1_2":{"b":[0,0,22,22],"g":[[0.045,"#2fb5fd"],[0.136,"#47c7f7"],[0.227,"#40c6fa"],[0.318,"#46c6f7"],[0.409,"#47c1f3"],[0.5,"#000077"],[0.591,"#a7b0c0"],[0.682,"#b0bbc4"],[0.773,"#a7b0c0"],[0.864,"#b0bcc4"],[0.955,"#82afc5"]]},"self_unfueld_1_3":{"b":[0,0,22,22],"g":[[0.045,"#2fb5fd"],[0.136,"#47c7f7"],[0.227,"#40c6fa"],[0.318,"#46c6f7"],[0.409,"#47c1f3"],[0.5,"#000077"],[0.591,"#a7b0c0"],[0.682,"#b0bbc4"],[0.773,"#a7b0c0"],[0.864,"#b0bcc4"],[0.955,"#82afc5"]]},"self_unfueld_2_0":{"b":[6,6,16,16],"g":[[0.1,"#22aafb"],[0.3,"#33bcff"],[0.5,"#000077"],[0.7,"#99abc6"],[0.9,"#5966aa"]]},"self_unfueld_2_1":{"b":[4,4,18,18],"g":[[0.071,"#22a2e6"],[0.214,"#3dc5ff"],[0.357,"#37befc"],[0.5,"#000077"],[0.643,"#8c9cc7"],[0.786,"#abbfc6"],[0.929,"#99aac8"]]},"self_unfueld_2_2":{"b":[2,2,20,20],"g":[[0.056,"#26aeff"],[0.167,"#3ec6ff"],[0.278,"#36c0ff"],[0.389,"#38bdfa"],[0.5,"#000077"],[0.611,"#8597c7"],[0.722,"#a7b7c7"],[0.833,"#9fb0c4"],[0.944,"#6277c8"]]},"self_unfueld_2_3":{"b":[0,0,22,22],"g":[[0.045,"#6abfff"],[0.136,"#5acaff"],[0.227,"#4fc8ff"],[0.318,"#42c0ff"],[0.409,"#40befd"],[0.5,"#000077"],[0.591,"#8b99cc"],[0.682,"#a2accd"],[0.773,"#bbc7d0"],[0.864,"#a0a7d4"],[0.955,"#9fa2e3"]]},"self_unfueld_3_0":{"b":[0,6,22,16],"g":[[0.1,"#71e1fe"],[0.3,"#5dddfc"],[0.5,"#000077"],[0.7,"#cfd1c6"],[0.9,"#c5cec7"]]},"self_unfueld_3_1":{"b":[0,6,22,16],"g":[[0.1,"#60d3fb"],[0.3,"#49c2f5"],[0.5,"#000077"],[0.7,"#a7b0c0"],[0.9,"#a6bcc5"]]},"self_unfueld_3_2":{"b":[0,6,22,16],"g":[[0.1,"#60d3fb"],[0.3,"#49c2f5"],[0.5,"#000077"],[0.7,"#a7b0c0"],[0.9,"#a6bcc5"]]},"self_unfueld_3_3":{"b":[0,6,22,16],"g":[[0.1,"#60d3fb"],[0.3,"#49c2f5"],[0.5,"#000077"],[0.7,"#a7b0c0"],[0.9,"#a6bcc5"]]},"self_unfueld_4_0":{"b":[2,2,20,20],"g":[[0.056,"#5b8bd5"],[0.167,"#379cdc"],[0.278,"#578fcc"],[0.389,"#5690d0"],[0.5,"#000077"],[0.611,"#a8b1c0"],[0.722,"#b9c1c4"],[0.833,"#b4cac7"],[0.944,"#77bbc6"]]},"self_unfueld_4_1":{"b":[0,0,22,22],"g":[[0.045,"#2561c7"],[0.136,"#3370c2"],[0.227,"#3182d3"],[0.318,"#498fd6"],[0.409,"#578ccf"],[0.5,"#000077"],[0.591,"#a7afc0"],[0.682,"#abbcc4"],[0.773,"#b8bfc3"],[0.864,"#c3c9c5"],[0.955,"#85adc5"]]},"self_unfueld_4_2":{"b":[0,0,22,22],"g":[[0.045,"#2561c7"],[0.136,"#3370c2"],[0.227,"#3182d3"],[0.318,"#498bd3"],[0.409,"#588dcf"],[0.5,"#000077"],[0.591,"#a7afc0"],[0.682,"#aabcc4"],[0.773,"#b8bfc4"],[0.864,"#c3c8c5"],[0.955,"#84aec4"]]},"self_unfueld_4_3":{"b":[0,0,22,22],"g":[[0.045,"#2561c7"],[0.136,"#3370c2"],[0.227,"#3182d3"],[0.318,"#498bd3"],[0.409,"#588dcf"],[0.5,"#000077"],[0.591,"#a7afc0"],[0.682,"#aabcc4"],[0.773,"#b8bfc4"],[0.864,"#c3c8c5"],[0.955,"#84aec4"]]},"self_unfueld_5_0":{"b":[4,4,18,18],"g":[[0.071,"#2dc2ff"],[0.214,"#26aeff"],[0.357,"#26aeff"],[0.5,"#37eaff"],[0.643,"#33a6ff"],[0.786,"#3ecaff"],[0.929,"#41d6ff"]],"th":1.65},"self_unfueld_5_1":{"b":[4,4,18,18],"g":[[0.071,"#28b0ff"],[0.214,"#31b9ff"],[0.357,"#34bcff"],[0.5,"#42d4ff"],[0.643,"#43dcff"],[0.786,"#40d1ff"],[0.929,"#4cc1ff"]],"th":3.35},"self_unfueld_5_2":{"b":[2,2,20,20],"g":[[0.056,"#2fb1f6"],[0.167,"#37baf5"],[0.278,"#36c1f4"],[0.389,"#4bcbfe"],[0.5,"#4bd4f6"],[0.611,"#67d7f3"],[0.722,"#78e5ff"],[0.833,"#95f1ff"],[0.944,"#54e2ff"]],"th":4.54},"self_unfueld_5_3":{"b":[0,0,22,22],"g":[[0.045,"#2fb1f6"],[0.136,"#37baf5"],[0.227,"#32bafa"],[0.318,"#3fc0fa"],[0.409,"#3eb6ed"],[0.5,"#000077"],[0.591,"#66dfff"],[0.682,"#6bedff"],[0.773,"#7decff"],[0.864,"#95f1ff"],[0.955,"#54e2ff"]],"th":4.32},"self_unfueld_6_0":{"b":[4,4,18,16],"g":[[0.083,"#37b0ec"],[0.25,"#37c8fa"],[0.417,"#30b8f3"],[0.583,"#000077"],[0.75,"#8cbfc7"],[0.917,"#d0c8c8"]]},"self_unfueld_6_1":{"b":[4,4,18,18],"g":[[0.071,"#36b7f2"],[0.214,"#31c6fb"],[0.357,"#37c7f8"],[0.5,"#000077"],[0.643,"#9da9ba"],[0.786,"#9eb4c6"],[0.929,"#77bbc6"]]},"self_unfueld_6_2":{"b":[2,2,20,20],"g":[[0.056,"#2dabf2"],[0.167,"#3ac6fb"],[0.278,"#38c8f7"],[0.389,"#49d5fb"],[0.5,"#000077"],[0.611,"#a1a9bc"],[0.722,"#b2bcc4"],[0.833,"#83adc5"],[0.944,"#77bbc6"]]},"self_unfueld_6_3":{"b":[0,0,22,22],"g":[[0.045,"#30b0f4"],[0.136,"#38b9f4"],[0.227,"#3bc7fa"],[0.318,"#36c6f8"],[0.409,"#4acffa"],[0.5,"#000077"],[0.591,"#a0a4bd"],[0.682,"#acb6c0"],[0.773,"#c4c8c5"],[0.864,"#84adc5"],[0.955,"#77bbc6"]]}};
function dotPath(cls, d) {
  const [x0, y0, x1, y1] = d.b, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, p = new Path2D();
  const diamond = () => { p.moveTo(cx, y0); p.lineTo(x1, cy); p.lineTo(cx, y1); p.lineTo(x0, cy); p.closePath(); };
  const ell = (rx, ry) => { p.moveTo(cx + rx, cy); p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); };
  const U = (u) => x0 + u * w, V = (v) => y0 + v * h;
  switch (cls) {
    case 0: diamond(); p.moveTo(cx + 1.1, cy); p.arc(cx, cy, 1.1, 0, Math.PI * 2, true); break; // a diamond with a hollow
    case 1: p.rect(x0, y0, w, h); break;                                                          // a square
    case 2: diamond(); break;                                                                     // a diamond
    case 3: case 4: ell(w / 2, h / 2); break;                                                     // an oval, a circle
    case 5: { const t = d.th || 2; ell(w / 2, h / 2); p.moveTo(cx + w / 2 - t, cy); p.ellipse(cx, cy, w / 2 - t, h / 2 - t, 0, 0, Math.PI * 2, true); break; } // a ring
    case 6:                                                                                       // a fish; its three parts are wound the same way, or the non-zero rule would cancel where they overlap
      p.moveTo(U(0.02), V(0.50)); p.bezierCurveTo(U(0.10), V(0.22), U(0.36), V(0.18), U(0.62), V(0.36)); p.lineTo(U(0.80), V(0.40)); p.lineTo(U(1.0), V(0.12)); p.lineTo(U(0.92), V(0.52)); p.lineTo(U(1.0), V(0.92)); p.lineTo(U(0.80), V(0.62));
      p.lineTo(U(0.62), V(0.68)); p.bezierCurveTo(U(0.36), V(0.84), U(0.10), V(0.78), U(0.02), V(0.50)); p.closePath();
      p.moveTo(U(0.24), V(0.36)); p.lineTo(U(0.46), V(0.0)); p.lineTo(U(0.64), V(0.44)); p.closePath();
      p.moveTo(U(0.60), V(0.58)); p.lineTo(U(0.44), V(1.0)); p.lineTo(U(0.28), V(0.62)); p.closePath(); break;
  }
  return p;
}
// draws the dot of the picture im (a fleet_dots_<set>_<class>_<size> sprite) with the top left of its 22 x 22 box at (x, y), s canvas pixels to a picture pixel; false for any other picture
function dotShape(ctx, im, x, y, s) {
  if (/fleet_dots_dotdot\.png/.test(im && im.src || '')) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#1fb7d4'; for (const x0 of [2, 10, 18]) ctx.fillRect(x0, 2, 4, 4); ctx.restore(); return true; } // (the "..." of more fleets: three 4 x 4 squares of one colour in a 24 x 8 picture)
  const m = /fleet_dots_(.+_(\d)_\d)\.png/.exec(im && im.src || ''), d = m && DOT_GEO[m[1]]; if (!d) return false;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = ctx.createLinearGradient(0, d.b[1], 0, d.b[3]); for (const [pos, c] of d.g) g.addColorStop(Math.min(1, Math.max(0, pos)), c);
  ctx.fillStyle = g; ctx.fill(dotPath(+m[2], d), +m[2] === 6 ? 'nonzero' : 'evenodd');
  if (+m[2] === 6) { const [x0, y0, x1, y1] = d.b, w = x1 - x0, h = y1 - y0; ctx.fillStyle = d.g.reduce((a, b) => (parseInt(b[1].slice(1), 16) < parseInt(a[1].slice(1), 16) ? b : a))[1]; ctx.beginPath(); ctx.arc(x0 + 0.20 * w, y0 + 0.44 * h, Math.max(0.9, 0.06 * w), 0, Math.PI * 2); ctx.fill(); } // the fish's eye
  ctx.restore(); return true;
}
window.HOTHEME = {
  dir: 'assets/skins/ios/', haloPic, ask: (t, yes) => { const sc = appMessage(t, yes); A().markYesNo(sc, sc.querySelector('.ios-bcheck'), sc.querySelector('.ios-bcancel')); return true; },
  prefix: P,
  // its sounds are 5.0.5's recordings as MP3s: SOUNDS.ios in js/skins.js
  images,
  select: P + 'ring', // the green ring round the selected star
  selectScale: ringScale,
  mapName: starName,
  interfaceSize: { values: SIZES, get: sizeStored, set: sizeSet }, // the remake's option under modern conveniences (remakeOptions in js/skins/classic/ui.js)
  // (the Interface size in the Ho! menu too: in Preferences it is behind a small button; Jake looked for it, 30 Dec 2026. The window stays open while the sizes are tried)
  // (Export and Import are in the page's Game menu, which these looks hide: Jake, 30 Dec 2026)
  // (Players and history isn't in these looks' Ho! menu: the app's own players list and graphs are on the screen; under another version's rules it stands in the Galaxy menu, unless that has Players and alliances: Jake, 1 Jan 2027)
  menus: (menus, ho) => { PMENUS = menus; if (menus.Galaxy) menus.Galaxy.unshift(['Players and history', () => A().G && A().openPlayers(), () => !!(A() && A().G) && !HO.feature(A().G, 'alliances')]); { const own = () => document.documentElement.classList.contains('skin-ios'), a = () => A(), k = ho.findIndex(x => x[0] === 'Players and history'); ho.splice(k < 0 ? 0 : k, k < 0 ? 0 : 1, ['Export this game…', () => a().exportGame(), () => own() && !!(a() && a().G)], ['Import a game…', () => a().importGame(), own]); } const i = ho.findIndex(x => typeof x[0] === 'string' && /^Auto play, any version/.test(x[0])); ho.splice(i < 0 ? ho.length : i, 0, ['Interface size…', openSize, () => { const a = A(); return !!(a && a.G && a.G.opts && a.G.opts.modern); }]); },
  dragShip, // the ship carried out of the fleets list
  flingLists: true, // the app's lists are CCInertialMenus (the saved games, the news, the players, the stars' bars, the fleets: InertialScroller touchEnded 0x1000a9c0c): the classic page's fling (js/skins/classic/ui.js List) carries each on
  fleetPath: 'ios', // a dragged fleet's route line (js/skins/classic/ui.js iosFleetPath)
  vectorDot: dotShape, // the fleets' dots as shapes (the patch 'vectorDots', js/skins/classic/ui.js drawDotsApp)
  satOvals: { x: 4, scale: 0.5 }, // the satellites' ovals (fleet_sat_oval_N, fleet_sat_oval_back_N: StarNode initWithStar:at: 0x10001a4d8, drawOneFleetWithPlayer 0x10001b8ec)
  battlePlanet: P + 'ship-planet',
  battleBg: null,
  endTurnKey: null,
  // +[SimpleServer endTurn] 0x10008ff3c: Sounds item 15 (7000) only while Auto Play is on, item 22 (7007) when it stops itself; a turn of your own ends in silence. (The app has no hot seat and no online play: there the page's own)
  why: () => ({ nofix: true }), // ("Why?" on a report, js/why.js; the app has no menus to name)
  barPoints: () => barGeom().mw, // (the bars' length in points on this screen, mBarWidth: a drag goes by whole ones, rs.barPixels)
  turnSound: (kind, o) => (kind === 'stopped' ? 7007 : o.auto ? 7000 : o.people > 1 ? 11111 : 0),
  wonQuiet: true, // (+[EndGameLayer youWon] 0x10009cd18 plays none: the report's own is the one)
  quietNext: true, // -[TurnMessageLayer clickMessage] plays no sound of its own: the next report's is the one heard
  // Stars (-[StarNode updateFor:withStar:withGame:] 0x10001af5c): an
  // unexplored star is planet-question, or planet-x when no owner is known
  // and a battle was seen there, or planet-exclamation when it is the end of
  // one of your fleets' routes (the last star of its path); a star turning
  // red (its nova count, star +0x14, not 0) is supernova_going1 under 71,
  // going2 under 91, else going3; a star gone supernova shows supernovaed
  // (-[StarNode supernova:] 0x10001ac78) after the explosion (novaLook
  // below). Planets: planetPic.
  starLook(look, c) { const l2 = colonyHat(look, c), r = dusted(HOTHEME.starLook0(l2, c), l2, c); if (l2.hatTint && r) r.hatTint = l2.hatTint; return r; },
  starLook0(look, { G, p, s, k, IMG, redraw }) {
    const b = look.base, B = (n) => ({ base: P + n, hat: look.hat });
    if (b === 'unknown' || b === 'soon') {
      const end = (f) => f.path && f.path.length ? f.path[f.path.length - 1] : f.dest != null ? f.dest : f.to;
      return B(G.fleets.some(f => f.owner === p.id && end(f) === s.id) ? 'planet-exclamation' : 'planet-question');
    }
    if (b === 'battle') return B('planet-x');
    if (/^nova\d$/.test(b)) { const n = ((s.owner === p.id ? s : k) || {}).nova || 0; return B(n < 71 ? 'supernova_going1' : n < 91 ? 'supernova_going2' : 'supernova_going3'); }
    if (b === 'nova12' || b === 'nova18') return novaLook(G, p, s, k, IMG, redraw) || B(b === 'nova12' ? 'supernova10' : 'supernovaed');
    const src = look.hat && s.owner === p.id ? s : k;
    if (!src || src.g == null) return look;
    const pic = planetPic(IMG, p, src);
    return pic ? { base: look.base, pic, hat: look.hat } : look;
  },
  // -[ShipNode setDamage:] 0x1000179f4 and init 0x1000186a8: the sprite tech_bar_white tinted red (255, 0, 0) at opacity 60 of 255, anchored (1, 0.5) at (width, height / 2), its x scaled to the damage
  // fraction of the node's width and its y to the node's height, drawn over the ship's parts (draw 0x100017980: only when the damage is over 0); BattleShipNode's dead-ship sprite (deadship, 100 x 100 px) over the ship's middle
  battleDamage(cx, dmg, at, w, h, mirror) {
    const im = A().IMG[P + 'tech_bar_white']; if (!im || !im.width) return;
    const bw = w * Math.min(1, dmg), t = document.createElement('canvas'); t.width = Math.max(1, Math.ceil(bw)); t.height = Math.max(1, Math.ceil(h));
    const tx = t.getContext('2d'); tx.drawImage(im, 0, 0, t.width, t.height); tx.globalCompositeOperation = 'multiply'; tx.fillStyle = '#f00'; tx.fillRect(0, 0, t.width, t.height);
    tx.globalCompositeOperation = 'destination-in'; tx.drawImage(im, 0, 0, t.width, t.height);
    cx.save(); cx.globalAlpha = 60 / 255; cx.drawImage(t, mirror ? at.x - w / 2 : at.x + w / 2 - bw, at.y - h / 2, bw, h); cx.restore();
  },
  battleDead(cx, at) { const im = A().IMG[P + 'deadship']; if (im && im.width) cx.drawImage(im, at.x - im.width / 4, at.y - im.height / 4, im.width / 2, im.height / 2); },
  shipPic(d, IMG) { return shipPic(d, IMG, false); }, // (the app's ShipNode has no rust: ship-rust is in the sheet but no code names it)
  battleWindowAlways: true, // (with modern conveniences on too: the remake's plain window came up in its place until 27 Dec 2026, Crossover 58)
  battleWindow(b, k) { return openBattleIOS(b, k); }, // the Battle screen (BattleStageLayer; openBattleIOS)
  // the app's own windows in this skin: Build (BuildShipsDialog, ShipClassMenu, ShipMenuItem, BuildSingleShipDialog); a ruleset whose ships are queued (DOS 2.0) keeps the remake's window
  window(name, ...x) {
    if (DRESSED.includes(name)) { const a1 = A(); if (a1 && a1.G && !/^(ios|android)$/.test(a1.G.rules || '')) { dressNext = name; setTimeout(() => { dressNext = null; }, 0); } } // (a classic window the skin dresses: `dress` below tags the window that opens next)
    if (name === 'radical') { const a0 = A(); if (!(a0 && a0.G)) return false; const Lr = openRadicalIOS(); if (!Lr) return false; if (!/^(ios|android)$/.test(a0.G.rules || '')) remakeOwn(Lr, 'radical'); return true; } // (the app's own screen for the iOS rules; the remake's own use of it for another ruleset with a radical hand)
    if (name === 'rank') return !!(/^(ios|android)$/.test((A().G || {}).rules || '') && (x[2] || {}).NS && openRankIOS(x[0], x[1], x[2]));
    if (name === 'turn') { turnAsk(true); return true; }
    if (name === 'saved') return /^(ios|android)$/.test((x[0] || {}).id || '') ? openSavedIOS(x[0]) : false; // (from the title: no game yet)
    const a = A(); if (!a || !a.G) return false;
    if (name === 'build') { const s = a.G.stars[x[0]]; if (!s || s.owner !== a.ME) return false; return openBuildFlow(x[0]); }
    const appRules = /^(ios|android)$/.test(a.G.rules || '');
    if (appRules && name === 'dip') { openDipIOS(); return true; }
    if (appRules && name === 'give') return openGiveIOS();
    if (!appRules && name === 'players') return openPlayersRemake();
    if (!appRules && name === 'fleets') return openFleetsRemake();
    if (!appRules && name === 'battles') return openBattlesRemake();
    if (!appRules && name === 'stars') return openStarsRemake();
    if (!appRules && name === 'ranks') return openRanksRemake();
    if (!appRules && name === 'hall') return openHallRemake(x[0], x[1], x[2]);
    if (!appRules && name === 'master') return openMasterRemake();
    if (!appRules && name === 'group') return x[0] != null && openGroupRemake(x[0]);
    if (!appRules && name === 'auto') return openAutoPlayRemake();
    if (!appRules && name === 'split') return openSplitRemake(x[0]);
    if (!appRules && name === 'skills') return openSkillsRemake();
    if (!appRules && name === 'compare') return openCompareRemake();
    if (!appRules && name === 'reports') return openReportsRemake();
    if (!appRules && name === 'forceend') return openForceEndRemake(x[0], x[1]);
    if (!appRules && name === 'temps' && A().G) return openTemperaturesRemake();
    if (!appRules && name === 'give') return openGiveRemake(); // (the remake-only controls: a ruleset's own give, message, surrender and fix spending in the app's look; docs/archive/brief-restyle-ios.md)
    if (!appRules && name === 'chat') return openChatRemake();
    if (!appRules && name === 'surrender') return openSurrenderRemake();
    if (!appRules && name === 'fixspending') return openFixRemake();
    if (!appRules && name === 'dip') return openDipRemake();
    if (!appRules && name === 'armageddon') return openArmageddonRemake();
    if (!appRules && name === 'types') return openScrapRemake();
    if (appRules && name === 'leave') { leaveNotice(x[0] || '', 'about:blank'); return true; }
    if (appRules && name === 'auto') { openAutoPlayIOS(); return true; }
    if (appRules && name === 'armageddon') { openArmageddonIOS(); return true; }
    if (appRules && name === 'types') { openScrapIOS(); return true; }
    if (appRules && name === 'help') { openHelpIOS(x[0]); return true; }
    if (appRules && name === 'prefs') { openPrefsIOS(x[0]); return true; }
    if (name === 'organize') { if (x[0] == null || HO.rules(a.G).organizeFleets !== 'ios') return false; return openOrganizeIOS(x[0]); }
    return false;
  },
  // the report-tap sounds (-[MessageNode doReportAction:game:] 0x1000137cc calls FUN_100038438 with the report's number, its first short): the Sounds item (the app's list, "%@.wav") by report number;
  // reports 1036-1038 and 1151 (0x40c-0x40e, 0x47f) are silent; the explored reports (0x409, 0x40a) by the star's quality (0 bad, under 15 mediocre, else good); 0x432 (a player eliminated) by whether he
  // was your best buddy. A number the table doesn't name plays item 16 "Next Message"
  radicalByReport(G) { return /^(ios|android)$/.test((G && G.rules) || ''); }, // (radicalAction: the report opens Radical Research itself)
  // The bubble runs the same action for every report it shows, the one it opens with too (-[TurnMessageLayer updateMessageState] 0x10001cde0, Android 0x2bc370, 25 Dec 2026): so each sounds, once. "Year 2010:" (0x3f4) is
  // too short for the page's matcher to number: item 16, as every report the table doesn't name
  messageLook: (m, l, ctx) => { const again = ctx && ctx.moved === false && shownLast === m; if (ctx && 'moved' in ctx) shownLast = m; return { icon: l.icon, sound: YEAR_REPORT.test(m.text || '') ? 7001 : l.sound, silent: again }; },
  reportTap(m, id, ctx) {
    if (id == null && YEAR_REPORT.test(m.text || '')) id = 0x3f4;
    const a = A(); if (!a || !a.G || !/^(ios|android)$/.test(a.G.rules || '') || id == null) return;
    novaRelease(a, m); // (the reports list's tap runs the report's action too)
    radicalAction(a, m, id, false);
    if (id === 0x46d) shakeMap(a); // -[MessageNode doReportAction:game:] 0x1000137cc: the Armageddon report runs -[MapLayer displayArmageddon]
    const item = tapItem(id, m, a);
    if (item != null) a.Sound.play(TAP_FILE[item]);
  },
  // the app's message box for a question (+[DialogLayerSprite message:closeButton:cancelButton:] with setOkBlock:): the Evacuate question, with the check and the cross
  // the page's tag for a window it opens next (see DRESSED)
  // Compare Players' rows have icons of the originals' own (the Mac's i3110 ...), which this skin does not load (the chart drew boxes). THE REMAKE'S OWN choice: the app's graph series pictures, the
  // same rows the app's graph legend names (income, metal, ships and the five technologies: icon0, 1, 3, 5-9) and the planet for Planets (js/skins/classic/ui.js skinPic asks the theme for a name it lacks)
  skinPic(name) {
    const a = A(), IMG = a && a.IMG, m = /^[ib](\d+)$/.exec(name); if (!IMG || !m || !a.G || /^(ios|android)$/.test(a.G.rules || '')) return null;
    const map = { 3110: 'icon0-selected', 3162: 'icon1-selected', 3150: 'planet_0', 4011: 'icon3-selected', 3100: 'icon5-selected', 3101: 'icon6-selected', 3102: 'icon7-selected', 3103: 'icon8-selected', 3104: 'icon9-selected' }, im = IMG[P + map[m[1]]];
    return im && im.complete && im.naturalWidth ? im : null;
  },
  // (windows the app has no screen for are dressed too, in every ruleset: the account's, the points', 2.0's and 3.0.1's Auto Play)
  dress(win, title) { const own = /^(Account|Account saves|Your points|Auto Play)$/.test(title || ''); if (!dressNext && !own) return; win.classList.add('ios-remake'); win.setAttribute('data-remake', 'dressed:' + (dressNext || String(title).toLowerCase().replace(/\s+/g, ''))); dressNext = null; },
  // the remake's own plain "Are you sure?" box for a ruleset the app has no question for: the app's message box with the check and the cross (the button words of a ruleset's own alert are not shown)
  spaceBox() { const s = [...document.querySelectorAll('.ios-gscrim')].pop(); return s && (s.hasAttribute('data-plain') || s.querySelector('[data-yn="yes"]')) ? s : null; }, // (Space answers it as Return does: js/skins/classic/ui.js)
  confirm(text, yes, labels) {
    const a = A(); if (!a || !a.G || /^(ios|android)$/.test(a.G.rules || '') || typeof text !== 'string') return false;
    confirmRemake(text, yes, labels); return true;
  },
  // You won / You lost (+[EndGameLayer youWon] 0x10009cd18 / youLost, setup: 0x10009cd90): an ordinary DialogLayerSprite with the check only (enableCloseButton:YES cancelButton:NO, the
  // cross's place kept), the message (addMessage:) and Game_You_Won / Game_You_Lost centred in it (centerInParent; the pictures are 2x: 149 points). Jake's iOS shot 341. With the
  // app's rulesets only; until 29 Nov 2026 the iOS skin showed the page's small window here.
  youWonLayout(kind, Y, done) {
    const a = A(); if (!a || !a.G || !/^(ios|android)$/.test(a.G.rules || '')) return false;
    let closed = false; const fin = () => { if (closed) return; closed = true; if (done) done(); };
    const L = appDialog({ message: Y.text, label: Y.text, cross: false, ok: fin,
      build(dlg, cw, ch) { const im = pic(kind === 'won' ? 'Game_You_Won' : 'Game_You_Lost'); const f = () => { im.style.width = bpt(im.naturalWidth / 2); im.style.height = bpt(im.naturalHeight / 2); }; if (im.complete && im.naturalWidth) f(); else im.addEventListener('load', f); dlg.append(put(im, cw / 2, ch / 2, 0.5, 0.5)); } });
    const close0 = L.close; L.close = () => { close0(); fin(); };
    return true;
  },
  alert(kind, text, yes) {
    const a = A(); if ((kind !== 'evacuate' && kind !== 'hope') || !a || !a.G || !/^(ios|android)$/.test(a.G.rules || '')) return false;
    appMessage(text, yes); return true;
  },
  // the title: the app's welcome screen, its name down the side and the
  // cowboy planet (hoguy_0-19) twirling his six-gun
  title(frame, IMG, Sound) {
    const guyOk = IMG[P + 'hoguy_0'] && IMG[P + 'hoguy_0'].width;
    if (!guyOk || !IMG[P + 'spacewardho_name'] || !IMG[P + 'spacewardho_name'].width) return false;
    const ts = document.getElementById('titlescreen'); if (!ts) return false;
    const gen = frame._gen = (frame._gen || 0) + 1, guy = buildWelcome(ts);
    // -[HoGuy update:] 0x1000112f8 (decoded as written): scheduled every frame; nextTime counts down by the frame time and a state change happens when it goes below 0. Rand(a, b) is the
    // game object's routine at vtable +0x30 (inclusive), the sounds are Sounds items 0x21, 0x22, 0x23 (7022, 7023, 7024: vtable +0x20); onEnter 0x1000111bc: state 1, frame 0, goingUp 1, nothing tapped yet.
    const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), snd = (n) => Sound.play(TAP_FILE[n]);
    const g = { state: 1, tapsToGo: 0, frame: 0, alreadyTapped: 0, goingUp: 1, tapUp: 0, twirlUp: 0, loopsToGo: 0, next: 0 };
    const show = () => { guy.src = HOTHEME.dir + 'sprites/hoguy_' + g.frame + '.png'; };
    const wait = () => { g.next = R(60, 90) / 60; };
    const update = (dt) => {
      g.next -= dt;
      if (g.next >= 0) return;
      const slow = () => { g.next = 0.1; };
      switch (g.state) {
        case 1:
          if (!g.alreadyTapped && R(1, 3) !== 3) { g.alreadyTapped = 1; g.state = 2; g.tapsToGo = R(8, 12); g.tapUp = 1; g.next += 1.0; g.frame = 18; }
          else { g.state = 3; g.next = 0.1; g.frame = 1; }
          break;
        case 2:
          if (g.tapUp) { if (++g.frame === 20) { g.frame = 19; g.tapUp = 0; snd(35); } slow(); }
          else if (--g.frame !== 17) slow();
          else if (--g.tapsToGo === 0) { g.state = 1; g.frame = 18; g.next = R(90, 120) / 60; }
          else { g.tapUp = 1; g.frame = 19; g.next = 0.6; }
          break;
        case 3: if (++g.frame === 4) { g.state = 4; wait(); } else slow(); break;
        case 4: g.state = 5; g.next = 0.1; g.frame = 5; break;
        case 5: if (++g.frame === 8) { g.state = 6; wait(); } else slow(); break;
        case 6: g.state = 7; snd(34); g.twirlUp = R(0, 1); g.frame = g.twirlUp ? 9 : 16; g.loopsToGo = R(1, 4); slow(); break;
        case 7: {
          let reset = 0;
          if (!g.twirlUp) { if (--g.frame === 8) { if (g.loopsToGo) { snd(34); g.loopsToGo--; g.frame = 17; } else reset = 1; } }
          else if (++g.frame === 17) { if (!g.loopsToGo) reset = 1; else { snd(34); g.loopsToGo--; g.frame = 8; } }
          if (!reset) slow();
          else if (g.goingUp) { g.goingUp = 0; g.state = 6; wait(); }
          else { g.state = 8; g.frame = 8; wait(); }
          break;
        }
        case 8: {
          const f = g.frame--;
          if (f === 5) { snd(33); g.next = R(15, 30) / 60; }
          else if (f !== 1) slow();
          else { g.state = 1; g.alreadyTapped = 0; g.goingUp = 1; wait(); }
          break;
        }
      }
    };
    let last = 0;
    const tick = (now) => {
      if (!ts || ts.hidden || frame._gen !== gen) { if (frame._ho) frame._ho.pause(); return; }
      update(last ? Math.min(0.1, (now - last) / 1000) : 0); last = now; show();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    // onEnterTransitionDidFinish 0x10001e008: ho.mp3 once (not looped) when Sound (Preferences +0x217) is on
    setTimeout(() => { if (Sound.music && !ts.hidden && frame._gen === gen) { try { const a = frame._ho || (frame._ho = new Audio(HOTHEME.dir + 'sounds/ho.mp3')); a.currentTime = 0; a.play().catch(() => {}); } catch (e) {} } }, 900);
    return true;
  },
  // -[MapLayer init] 0x10000d50c (read with floats.py and the decompile): the map's content size is the galaxy's extent (CGame short +0x222) x 40 points each way, a CCLayerPanZoom in mode 0 with maxScale 1.5 (2.0 on an iPad)
  // and minScale = the scale that makes the content cover the bounds (the larger of bounds / content in each direction), rubberEffectRatio 0: the map never leaves its bounds (the screen without the sidebar). The
  // remake's view.s is pixels for one of its map units, which is 2 x 40 points x the scale (the extent counts the other map unit, 0.5 of this one: G.W = extent / 2, taken so, not seen set).
  zoomTo(s, f) { const k = 80 * SCREEN.u0, a = A(), G = a && a.G, m = a && a.map && a.map(); const lo = G && m ? panMinScale(G, m.w, m.h) : 12; return Math.max(lo, Math.min(k * (SCREEN.pad ? 2 : 1.5) * (G && G.opts && G.opts.modern ? 2 : 1), s * f)); }, // (modern conveniences: twice as close as the app's limit, the remake's)
  // the classic page's planets' scale (planetTarget, -[MapLayer setScale:] 0x10000e590) on the app's own scales: a map point is 80 x the scale of the page's galaxy unit (as above), the smallest scale is
  // minScale (the galaxy covering the pan rectangle), and the result is in pixels to a planet point (u0 of them to a point at 100%: the map keeps the window at every Interface size)
  // the map is black: -[MapLayer init] 0x10000d50c and -[MainGameScene init] add no picture behind the stars (Jake's iOS and Android shots); the page's own star field is off
  bgStars: false, mapBg: '#000', // (black, not the page's #04030c, which the canvas still painted: Jake's iPhone shots are 0, 0, 0; 16 Dec 2026)
  mapUnit: 80, pointPx: () => SCREEN.u0, minViewScale: (G, mapW, mapH) => panMinScale(G, mapW, mapH),
  // -[MapLayer onEnter] 0x10000ff44: the layer's scale is set to 0.5 (0.7 on an iPad: 0x1000cef8c) and zoomTo: follows, in 0.2 s (0x1000cef84), putting the star in the middle: myPlayerState's star, or
  // when none is selected (0xffff) the first entry of the player's colony list (player +0x1140, records of 0x1c at +0x1150, the star at +0x18) whose star is below 0xfffe (Savings and
  // Technology are not), the list the bars show; an empty list: no zoom. (Corrected 9 Dec 2026: an earlier note read the fallback as the first fleet's star.)
  // Nothing is selected as a game starts or loads: -[SimpleServer createGame:withExtra:] and loadGame: call reset 0x10008fd18, whose resetPlayerStates 0x10008fb84 makes each
  // CPlayerState anew (FUN_10008f140: the star 0xffff); -[MainGameScene onEnter] posts selectPlanet:zoom: with that -1 and PlayerPlanetsLayer highlights no bar. Only a tap
  // (StarNode handleSingleTap, the map's clickedAtPoint, a bar's pressed) or a report with a star (doReportAction) selects one. So an Abundant game opens on the second
  // colony, the first in its list, unselected. (Jake's shot 005, six seconds after Start, has it selected: a tap; no code path selects it.)
  openingSel: () => null, colonyList: true,
  // The galaxy's 0 is at the bottom: a star is at (4 x its x, 4 x its y) of a map whose y goes up (+[StarNode point:] 0x10001a4b0, Android 0x22f2fc; cocos2d's).
  // Seen beside the running app on one file, 24 Dec 2026: until then the remake's map was the app's upside down
  mapUp: true,
  // revealRect:duration: 0x1000a1a80 stops the layer's move action and runs a CCMoveTo of the given duration (0.2 s): the view slides from where it stands (the scale is set at once).
  // Settled (ninth pass). The layer's position when onEnter runs: -[MapLayer init] 0x10000d50c sets the anchor (0.5, 0.5) and the position winSize / 2, so the galaxy's middle is at the window's middle (the start here).
  // -[MapLayer zoomTo:withDuration:] 0x10000e0dc, read from the instructions (fcmp / fccmp chain 0x10000e29c-0x10000e2c0): X = (star.x - anchor.x x contentSize.w) x scale, Y likewise, the star's offset from the galaxy's middle in pixels; the move is SKIPPED when
  // pan.x - pos.x <= X <= pan.x + pan.w - pos.x and pan.y - pos.y <= Y <= pan.y + pan.h - pos.y (the star already shows in the pan rectangle), and revealRect (50 x 50 at the star) runs otherwise. An earlier note read this the other way round.
  fitView(v, { G, ME, mapW, mapH, sel, redraw }) {
    const p = G.players[ME], R = HO.rules(G), L = p ? (R.colSlots ? R.colSlots(G, p) : []).concat(HO.colonies(G, ME).map(s => s.id)).filter(k => G.stars[k] && G.stars[k].owner === ME) : [], id = sel != null ? sel : L.length ? L[0] : null, st = id != null ? G.stars[id] : null; // myPlayerState's star, else the colony list's first
    v.s = 80 * SCREEN.u0 * (SCREEN.pad ? 0.7 : 0.5);
    const r = panRect(mapW, mapH), from = { s: v.s, ox: (mapW - G.W * v.s) / 2, oy: (mapH - G.H * v.s) / 2 }; HOTHEME.clampView(from, { G, mapW, mapH });
    const to = { s: from.s, ox: st ? (r.x0 + r.x1) / 2 - st.x * from.s : 0, oy: st ? (r.y0 + r.y1) / 2 - (G.H - st.y) * from.s : 0 };
    HOTHEME.clampView(to, { G, mapW, mapH });
    const sx = st ? from.ox + st.x * from.s : 0, sy = st ? from.oy + (G.H - st.y) * from.s : 0, showing = st && sx >= r.x0 && sx <= r.x1 && sy >= r.y0 && sy <= r.y1; // the star's place in the view as it starts
    v.s = from.s;
    if (!st || showing) { Object.assign(v, from); return; }
    if (!redraw) { Object.assign(v, to); return; }
    v.ox = from.ox; v.oy = from.oy;
    const t0 = performance.now();
    const step = (now) => { const u = Math.min(1, (now - t0) / 200); v.ox = from.ox + (to.ox - from.ox) * u; v.oy = from.oy + (to.oy - from.oy) * u; redraw(); if (u < 1 && v.s === to.s) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  },
  // The pan rectangle (-[MapLayer setBoundsForSidebar] 0x10000db54, setBoundsWithoutSidebar 0x10000dbec): with the sidebar it starts at the sidebar's width + a80 and is winW - (that) - 10 a80 wide, 10 a80 from the top and
  // the bottom; without it, 10 a80 from every edge. The galaxy covers the rectangle and is kept inside it (the map's picture fills the window, so margins of 10 a80 show beyond the galaxy's edge).
  // minScale (set once in init 0x10000d50c, from the sidebar's rectangle) is the larger of rectangle / content in each direction; a galaxy smaller than the rectangle is centred in it (0x10000dbec).
  clampView(v, { G, mapW, mapH }) {
    const r = panRect(mapW, mapH), hi = 80 * SCREEN.u0 * (SCREEN.pad ? 2 : 1.5);
    v.s = Math.max(panMinScale(G, mapW, mapH), Math.min(hi, v.s));
    const ax = (lo, hi2, size, o) => size <= hi2 - lo ? (lo + hi2 - size) / 2 : Math.min(lo, Math.max(hi2 - size, o));
    v.ox = ax(r.x0, r.x1, G.W * v.s, v.ox); v.oy = ax(r.y0, r.y1, G.H * v.s, v.oy);
  },
  newGame: newGameIOS,
  panel: sidebar, afterMsg,
  afterDraw: () => { hud(); starInfo(); placeButtons(); },
  // the orders of your fleets as the app draws them (green or cyan, a dash a turn) and its dots at a star (StarNode drawOneFleet:
  // 0x10001b8ec: non-satellites at (35, 15 - 14 row) up to three rows, "..." at (30, -27); satellites at (-25, 13 - 14 row), dots 22 apart)
  appPaths: true, reportSelects: true, mouseAsTouch: true, // a mouse does what a finger does (the app has no other way)
  dotLayout: { x: 35, y0: 15, dy: -14, step: 22, satX: -25, satY0: 13, dotX: 30, dotY: -27 },
  page(doc) {
    screenSize(); buildScreen(doc);
    window.addEventListener('resize', () => { const was = SCREEN.pad; screenSize(); hudKey = ''; { const a = A(); if (SCREEN.pad && a && a.G && a.renderPanel) try { a.renderPanel(); } catch (e) {} } hud(); if (was !== SCREEN.pad) buildColumn(doc.getElementById('app')); });
    // -[AppDelegate applicationWillResignActive:] 0x100006ef0: the director pauses and the game is saved (saveGame); a page going to the background is the same moment
    document.addEventListener('visibilitychange', () => { const a = A(); if (document.visibilityState === 'hidden' && a && a.G && !a.G.over) { try { a.save(); } catch (e) {} } });
    setInterval(() => { const a = A(); if (a && a.G && !a.G.over && a.UI && a.UI.sel != null && !document.hidden && document.documentElement.classList.contains('skin-ios')) a.draw(); if (document.documentElement.classList.contains('skin-ios')) sizeApply(); }, 40);
    window.addEventListener('resize', turnWatch); window.addEventListener('orientationchange', turnWatch); turnWatch();
    setSide(sideWanted != null ? sideWanted : SCREEN.pad, true);
    const c = doc.querySelector('#titlescreen .credit');
    if (c) c.textContent = 'With the art and sounds of Spaceward Ho! 1.2.9 for iPhone and iPad (Ariton Technologies, 2017). Art by Howard Vives and Bob Van de walle.';
    const l = doc.querySelector('#menubar .logo'); if (l) l.textContent = 'Ho!';
    doc.documentElement.classList.add('skin-ios');
  },
};
// a skin built on this one (js/skins/android/ui.js) adjusts the theme here
if (window.HOTHEME_VARIANT) window.HOTHEME_VARIANT(window.HOTHEME);
if (!window.HOSKINS_INLINE) document.write('<script src="js/skins/classic/ui.js' + (window.HO_BUILD || '') + '"><\/script>');
})();
