// Spaceward Ho! web remake — the classic skin (see js/skins.js)
(function () {
'use strict';
// the classic skin's page
const PAGE = `
<div id="app">
  <nav id="menubar" aria-label="Menus" aria-keyshortcuts="F2"><button class="mbtn logo" aria-haspopup="true" aria-label="Ho menu: this version, skin, sounds and modern conveniences">Ho!</button><span id="title"></span></nav>
  <div id="main">
    <aside id="panel" aria-label="Budget, technology and planet"></aside>
    <div id="mapwrap"><canvas id="map" role="img" aria-label="Star map" aria-describedby="mapsum"></canvas><div id="msg" aria-live="polite"></div></div>
  </div>
</div>
<div id="titlescreen" hidden>
  <div class="tcard">
    <h1>Spaceward Ho!</h1>
    <p class="ver">Version 5.1 (Alpha)</p>
    <p class="by">by Peter Commons &amp; Joe Williams · Delta Tao Software</p>
    <div class="win tsplash"><div class="wtitle"><span id="tname">Spaceward Ho!</span></div>
      <div class="wbody"><canvas id="tframe" width="304" height="200" role="img" aria-label="The Spaceward Ho! title picture"></canvas></div></div>
    <div class="tbtns"><button id="tnew">New game</button><button id="tcont" hidden>Continue</button><button id="timport" class="quiet">Import a game…</button><button id="thelp" class="quiet">How to play</button></div>
    <label class="tskin" hidden><span>Skin</span> <select id="tskin"></select></label>
    <label class="tskin tos" hidden><span>OS look</span> <select id="tos"></select></label>
    <label class="tskin tlang" hidden><span>Language</span> <select id="tlang"></select></label>
    <p class="credit">Art by Howard Vives and Bob Van de walle.</p>
    <p class="madeby">Updated and adapted for the web by Jake Wilson, with an abundance of help from Claude (Anthropic).</p>
    <p class="madeby legal"><a href="privacy.html" target="_blank" rel="noopener">Privacy and terms</a></p>
  </div>
</div>
`;
// Assets: the single-file build (tools/bundle.py) embeds them as window.ASSETS;
// otherwise they are fetched by name from assets/ (see assets/manifest.json).
const A = window.ASSETS || { img: {}, snd: {}, jpg: [], theme: 'assets/theme.mp3' };
// Another skin can reuse this one by setting window.HOTHEME before loading
// it (see js/skins/dos/ui.js): its own art and sounds come from T.dir, and
// a few hooks let it draw planets, ships, the selection and the title its
// own way. Anything it leaves out looks and sounds as here.
const T = window.HOTHEME || { why: () => ({ line: false, dip: ['Dip into savings…', 'Galaxy'] }) }; // (why: the Classic layout's "Why?", js/why.js; Cozy's and Gemini's are the same)
// Safari's engine as Linux has it (WebKitGTK) drops rows of a pixel font's dots where unsmoothed letters (-webkit-font-smoothing: none, the old systems' looks) are enlarged by a fraction; smoothed, they are whole. A Mac's
// Safari draws them right (Jake, 25 Dec 2026) and keeps the setting. (Crossover 52)
if (/Linux/.test(navigator.userAgent) && /AppleWebKit/.test(navigator.userAgent) && !/Chrom|Android/.test(navigator.userAgent)) { const st = document.createElement('style'); st.textContent = ':is(html, #a#a#a), :is(html, #a#a#a) * { -webkit-font-smoothing: antialiased !important; }'; document.head.append(st); }
function loadManifest(done) {
  const fin = () => { Object.assign(BASE_SND, A.snd); loadTheme(() => useSounds(soundsWanted(), done)); };
  if (window.ASSETS) return fin();
  fetch('assets/manifest.json').then(r => r.json()).then(m => {
    for (const k of m.sprites) A.img[k] = 'assets/sprites/' + k + '.png';
    for (const k of m.sounds) A.snd[k] = 'assets/sounds/' + k + '.mp3';
    for (let i = 1; i <= m.explore; i++) A.jpg.push('assets/explore/' + String(i).padStart(2, '0') + '.jpg');
    fin();
  }).catch(() => {
    $('#titlescreen').hidden = true;
    document.body.append(el('p', { class: 'warn' }, 'Could not load assets/manifest.json. Open this game from a web server (for example GitHub Pages), not straight from a file.'));
  });
}
// The theme's pictures are added as T.prefix + name, and T.images shows
// one of its pictures in place of one of ours: a name, or a list of names
// of which the first the theme has wins. T.explore(i), likewise, names the
// theme's pictures for rank picture i (assets/explore). (Its sounds are a
// sound set: see useSounds.)
function loadTheme(done) {
  if (!T.dir) return done();
  const use = (sk) => {
    const pick = (v) => [].concat(v).find(n => sk.img[n]);
    for (const k in sk.img) A.img[T.prefix + k] = sk.img[k];
    for (const k in T.images || {}) { const n = pick(T.images[k]); if (n) A.img[k] = sk.img[n]; }
    if (T.explore) A.jpg = A.jpg.map((u, i) => { const n = pick(T.explore(i)); return n ? sk.img[n] : u; });
    done();
  };
  if (A.skin) return use(A.skin); // single-file build
  fetch(T.dir + 'manifest.json').then(r => r.json()).then(m => {
    const sk = { img: {} };
    for (const k of m.sprites) sk.img[k] = T.dir + 'sprites/' + k + '.png';
    use(sk);
  }).catch(() => done());
}
// ---------- sound sets ----------
// Sounds belong to the skin (js/skins.js, SOUNDS): a game plays only the
// sounds of its skin's original, and an event that original had no sound
// for is silent. "Choose sounds" (New Game, or the Ho menu mid-game) puts
// another original's set, or 'none', in G.opts.sounds (and remembers it in
// localStorage "ho5.sounds" for the next New Game).
const BASE_SND = {}; // the 5.0.5 sounds (assets/sounds), the "classic" set
const skinSoundsId = () => {
  if (!window.HOSKINS) return 'classic';
  const k = HOSKINS.list.find(x => x.id === HOSKINS.current);
  return (k ? k.sounds : 'classic') || 'none';
};
// the Macs' colour-monitor joke looks for a black-and-white screen: a
// black-and-white skin is one (engine.js endTurn, rs.colorMonitorBW)
HO.screenBW = () => !!(window.HOSKINS && HOSKINS.bw);
const soundsWanted = () => (G && G.opts && G.opts.sounds) || skinSoundsId();
// true when the game plays its skin's own sounds (a skin's messageLook
// names its own sounds; with another set the message's own sound is used)
const ownSounds = () => { const w = soundsWanted(), o = skinSoundsId(), s = window.HOSKINS && HOSKINS.soundSet(o); return w === o || !!(s && s.same === w); };
function useSounds(id, done) {
  done = done || (() => {});
  if (Sound.set === id) return done();
  Sound.set = id; Sound.cache = {};
  const set = !window.HOSKINS ? (id === 'none' ? null : { dir: null }) : HOSKINS.soundSet(id);
  if (!set) { A.snd = {}; return done(); }
  if (!set.dir) { A.snd = Object.assign({}, BASE_SND); return done(); }
  // the set's own files, by their own numbers (or names), then its map
  const use = (files) => {
    const snd = Object.assign({}, files);
    for (const n in set.map || {}) { const f = set.map[n]; if (f != null && files[f]) snd[n] = files[f]; else delete snd[n]; }
    if (Sound.set === id) A.snd = snd;
    done();
  };
  A.snd = {}; // silent while the set loads, never another set's sounds
  const own = window.HOSKINS && HOSKINS.soundSet(skinSoundsId());
  if (A.skin && own && (id === own.id || id === own.same)) return use(A.skin.snd || {}); // single-file build
  fetch(set.dir + 'manifest.json').then(r => r.json()).then(m => {
    const files = {}, ext = m.soundFormat || 'wav'; // a set's files are .wav unless its manifest says (iOS: "mp3")
    for (const k of m.sounds || []) files[k] = set.dir + 'sounds/' + k + '.' + ext;
    use(files);
  }).catch(() => use({})); // never fall back on another set's sounds
}
const applySounds = () => useSounds(soundsWanted());
const $ = (s, el) => (el || document).querySelector(s);
// The remake's own words in the chosen language (js/ui-lang.js): every string
// el() is given, and the words a skin writes into the page, are put in
// HOUI's language, keeping their English; tl() for text drawn on a canvas.
const UIL = window.HOUI || { t: (s, ...a) => { let i = 0; return s.replace(/%(?:\d+\$)?[sd]/g, () => String(a[i++])); }, tr: (s) => s, text: (d, s) => d.createTextNode(s), en: (n) => n.textContent, set: () => false, pref: { get: () => null, at: () => 0, set: () => false }, onChange() {}, lang: 'en' };
const tl = (s, ...a) => (a.length ? UIL.t(s, ...a) : UIL.tr(s));
const TL_ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];
// the minus sign: U+2212, but the Mac and DOS pixel fonts (js/os/pixel-fonts.css, system7.css) have no such glyph, so under those looks a hyphen, as the originals drew
const MINUS = () => /\bos-(system6|system7|system75|dos|win31|win95|palmos)\b/.test(document.documentElement.className) ? '-' : '\u2212';
const el = (tag, attrs, ...kids) => {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    if (k === 'class') e.className = attrs[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), guard(attrs[k])); // an exception: the bug report window
    else if (k === 'html') e.innerHTML = attrs[k];
    else if (TL_ATTRS.includes(k) && typeof attrs[k] === 'string') { const v = attrs[k], w = UIL.tr(v); e.setAttribute(k, w); if (w !== v) (e.hoA || (e.hoA = {}))[k] = [v, w]; }
    else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k]);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : UIL.text(document, String(c)));
  return e;
};
// numbers and sums as the game's version writes them (rs.fmtNum, rs.fmtMoney:
// 5.0.5's "12,345K" and "$12.345M", 1.2 to 4.0.5's "12,345K"); left out, in full
const fmt = (n) => { const f = G && HO.rules(G).fmtNum; return f ? f(n) : Math.round(n).toLocaleString('en-US'); };
// (the sign is the version's and language's: HO.currency(G), "€" in the French of iOS, Android, 5.0.5 and the Palm)
const curSign = () => HO.currency(G);
// (HO.sumText puts the sign where the language does: after the figure in the patched French)
const money = (n) => { const f = G && HO.rules(G).fmtMoney; return HO.sumText(G, f ? f(n, curSign()) : (n < 0 ? '-' : '') + curSign() + fmt(Math.abs(n))); };
// a panel's figure (rs.shortMoney, the Palm): in full inside the screen's
// range ([lo, hi)), else the version's compact form
const panelFig = (key, n, sign) => { const S = G && HO.rules(G).shortMoney, r = S && S.full[key]; return r && !(n >= r[0] && n < r[1]) ? HO.sumText(G, S.fn(n, sign ? curSign() : false)) : sign ? money(n) : fmt(n); };

// ---------- images ----------
const IMG = {};
let imgPending = 0;
function loadImages(done) {
  const keys = Object.keys(A.img);
  imgPending = keys.length;
  for (const k of keys) {
    const im = new Image();
    im.onload = () => { if (--imgPending === 0) done(); };
    // One that doesn't come (a dropped connection) gets a clear pixel in its place: drawImage throws on a broken picture, and the whole map stopped there at every draw.
    // A canvas, so what asks "complete && naturalWidth" still takes its own way round (tools/broken-picture-check.js; 25 Dec 2026)
    im.onerror = () => { const c = document.createElement('canvas'); c.width = c.height = 1; IMG[k] = c; if (--imgPending === 0) done(); };
    im.src = A.img[k];
    IMG[k] = im;
  }
}

// ---------- sound ----------
const Sound = {
  on: true, music: false, cache: {}, theme: null, set: undefined,
  play(id) {
    if (Array.isArray(id)) id = id.find(k => A.snd[k]); // (a list, 4.0.5's chat: the first the set has)
    if (!this.on || id == null || !A.snd[id]) return;
    try {
      let a = this.cache[id];
      if (!a) a = this.cache[id] = new Audio(A.snd[id]);
      const b = a.paused ? a : a.cloneNode();
      b.currentTime = 0; b.volume = 0.8;
      b.play().catch(() => {});
    } catch (e) {}
  },
  startTheme() {
    if (!this.music) return;
    if (!this.theme) { this.theme = new Audio(A.theme); this.theme.loop = true; this.theme.volume = 0.5; }
    this.theme.play().catch(() => {});
  },
  stopTheme() { if (this.theme) this.theme.pause(); },
};
// preferences (the original's Preferences window: Celsius, only important messages, review battles, hints)
const Prefs = { celsius: false, temp: null, important: false, review: null, hints: true, autoRoute: true, tips: true,
  // the version's own preferences (rs.options, 1.2 and 2.0): battle speed in
  // ticks a shot (null: the version's default), fully animated battles,
  // event messages shown, the polling time in seconds (null: the default)
  battleSpeed: null, fullAnim: true, showMsgs: true, poll: null,
  // 5.0.5's Auto Play window's own settings (openAutoPlay505)
  auto505: null,
  // 5.0.5's Preferences window (rs.prefsWindow, prefs505): stars best buddies
  // explore, battle review speed 0-30 (null: 15), vocalized chat keywords
  buddyStars: true, reviewSpeed: null, vocal: true,
  // the Palm's Preferences form (rs.prefsWindow style 'palm', prefsPalm): money
  // in euros, Jump To History, Auto-Zoom, Disable Auto-Off (kept, nothing yet
  // to act on)
  // (euroSign: null until the player chooses; HO.prefs.euro follows it, HO.currency)
  // (autoSecs: the Auto Play window's seconds, which the programs keep in their preferences: 3.0.1's 'Stup' +0x42, 4.0.5's +0x52; null: 2, until it is set)
  autoSecs: null, euroSign: null, jumpHistory: true, autoZoom: false, autoOff: false,
  // the note about the browser's own shortcuts (shellNote, below): off once the player ticks "Don't show this again"
  shortcutNote: true,
  // "Shift shortcuts are off while the Chat Window is open", once a visit; false = "Don't show this again"
  chatShiftNote: true,
  chatLine: true, // (5.0.5's chat strip, where people share one computer: js/skins/mac5/screen.js)
  // Shift + a command's key runs the command (the Ho! menu's "Shift + key runs commands"); off, a Shifted letter only picks a star where letters do
  shiftKeys: true };
try { const s = JSON.parse(localStorage.getItem('ho5.prefs') || '{}'); if (s.sound === false) Sound.on = false; if (s.music) Sound.music = true; for (const k in Prefs) if (s[k] != null) Prefs[k] = s[k];
  // (before the three-way choice there was one box, "Temperatures in Celsius": a player who ticked it chose °C)
  if (s.temp === undefined && s.celsius) { Prefs.temp = 'C'; Prefs.celsius = false; } } catch (e) {}
if (Prefs.temp !== 'C' && Prefs.temp !== 'F') Prefs.temp = null;
HO.prefs.euro = Prefs.euroSign;
// Review Battles: what was chosen, else the version's own default (iOS: on;
// rs.prefsWindow.defaults), else off
// (rs.options.reviewDefault: 1.2's 'Stup' 1000 +0x46, Voir batailles on)
function prefReview() { const PW = G && HO.rules(G).prefsWindow, O = G && HO.rules(G).options; return Prefs.review != null ? !!Prefs.review : !!((PW && PW.defaults && PW.defaults.review) || (O && O.reviewDefault)); }
// the first turn's shares a version keeps for the next game (rs.sharesToKeep: 5.0.5, the Palm, iOS and Android keep them in their
// preferences at the year 2000's End Turn), one record per ruleset, merged as the programs write only some of the fields
function keptShares(rules) { try { return JSON.parse(localStorage.getItem('ho5.keptShares.' + rules) || 'null') || undefined; } catch (e) { return undefined; } }
function keepShares() {
  const rs = G && HO.rules(G), k = rs && rs.sharesToKeep ? rs.sharesToKeep(G, me()) : null; if (!k) return;
  try { localStorage.setItem('ho5.keptShares.' + G.rules, JSON.stringify(Object.assign({}, keptShares(G.rules) || {}, k))); } catch (e) {}
}
function savePrefs() { try { localStorage.setItem('ho5.prefs', JSON.stringify(Object.assign({ sound: Sound.on, music: Sound.music }, Prefs))); } catch (e) {} }
// Temperatures. The player's choice (Prefs.temp: null "As the original", 'C' or 'F'; the Ho menu's
// Temperatures…, and the Preferences windows) is HO.tempPref, which HO.say, the panels and the lists follow
// (docs/roadmap.md 4h). "As the original": rs.celsius, the version showed temperatures in °C, to a tenth (1.2,
// the French edition); otherwise the version's own Preferences window (5.0.5, the Palm, iOS and Android:
// "Temp in °C not °F", Prefs.celsius) says, °F by default.
const rsCelsius = () => !!(G && HO.rules(G).celsius);
const tempPref = () => (Prefs.temp === 'C' || Prefs.temp === 'F' ? Prefs.temp : null);
HO.tempPref = tempPref;
// the unit the panels and the reports use (HO.reportTemp): the player's choice, else the version's own Celsius box if ticked, else as released
const tempUnit = () => tempPref() || (Prefs.celsius ? 'C' : null);
HO.tempUnit = tempUnit;
const toC = (f) => rsCelsius() ? HO.celsiusOf(G, f) : Math.round((f - 32) * 5 / 9);
// The planet panel's and the list's temperature: "As the original" is each version's own format (HO.panelTemp, HO.panelFormat:
// "72.0°F" with its tenth, °C where the original showed °C there, a comma in German, iOS's "º"), also with a choice of unit
const degF = (f) => {
  const u = tempPref(), t = HO.panelTemp(G, f, tempUnit()); // (the version's own Celsius box speaks while "As the original")
  if (t != null) return t;
  if (u === 'F') return Math.round(f) + '°';
  if (u === 'C') return HO.celsiusOf(G, f) + '°C'; // (the AI homages)
  return Prefs.celsius ? toC(f) + '°C' : Math.round(f) + '°';
};
// the gravity as the panel prints it (HO.gravText: truncated, "1.00G", a comma where the language had one)
const gravF = (g, homeG) => HO.gravText(G, g, homeG);
// (a degree already in °C, as a translation writes it, stays as it is; with a choice, HO.say has done it)
const degText = (t) => tempPref() || HO.panelFormat(G) ? t : Prefs.celsius || rsCelsius() ? t.replace(/(-?\d+)°(?!C)(F)?/g, (m, n) => toC(+n) + '°C') : t;
// a version's own Celsius box (its Preferences window): ticked, unless the player's choice says otherwise
const ownCelsius = () => tempPref() ? tempPref() === 'C' : !!Prefs.celsius;
// the box changed: the version's own setting speaks again
// (was: the box as the window opened; the choice may have been changed in the window since)
const setOwnCelsius = (v, was) => { if (v !== was) { Prefs.celsius = v; Prefs.temp = null; } };
// the text nodes under a node, with a temperature the player chose °C for (a tip from the manual: "72°")
const tempDom = (root) => { if (tempPref() !== 'C') return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) n.data = HO.tempStatic(G, n.data); };
// rs.options: the version's own Options menu preferences (1.2, 2.0)
const verOpts = () => (G && HO.rules(G).options) || null;
const optVal = (O, k) => { const v = Prefs[k]; return v != null && v >= O.min && v <= O.max ? v : O.def; };
// the battle's pace from the version's battle speed (rs.options.battleSpeed:
// ticks a shot, the remake's pace at the default) and fully animated
// battles (off: each pile shoots as a group, no explosions)
function verBattle() {
  const BS = (verOpts() || {}).battleSpeed, PW = G && HO.rules(G).prefsWindow;
  // 5.0.5's Battle Review Speed (0 Slow to 30 Fast, the version's first setting the remake's pace):
  // each step is a quarter of an octave
  if (PW && PW.range && !BS) { const v = Prefs.reviewSpeed != null ? Prefs.reviewSpeed : PW.def; return { f: Math.pow(2, (PW.def - v) / 7.5), full: true }; }
  // (ticks: the time a shot takes, in 60ths of a second, where the version's own is known: the battle windows' own pace)
  return BS ? { f: optVal(BS, 'battleSpeed') / BS.def, ticks: BS.shot ? optVal(BS, 'battleSpeed') * BS.shot : 0, full: Prefs.fullAnim !== false } : { f: 1, full: true };
}

// ---------- state ----------
let G = null;            // game
// "Modern conveniences" (a New Game option, also in Preferences): helpers the
// original games didn't have. Off, the game plays as the originals did.
const modern = () => !!(G && G.opts && G.opts.modern);
// a battle window's own state (its animation stopped, and which run of it is current): the page's, kept off the game's battle record so it is
// never saved with the game nor in an online game's shared state (it had been b._stop and b._gen on the record: 14 Dec 2026)
const BVIEW = new WeakMap();
const bview = (b) => { let v = BVIEW.get(b); if (!v) BVIEW.set(b, v = { stop: false, gen: 0 }); return v; };
// Evacuate (give up a colony) is a rule: rs.evacuateCommand says whether the
// version had the command. true or left out: the planet panel's Evacuate
// button and the map menu's "Evacuate planet…" show; false (1.2 and 2.0 had
// no such command): they never show, modern conveniences or not.
const evacuateShown = () => HO.rules(G).evacuateCommand !== false;
// rs.evacuateToggle: the command marks the colony and the ruleset gives it up
// at End Turn (5.0.5: "Evacuate Planet" / "Don't Evacuate Planet",
// FUN_10060fac). { words: [mark, unmark], marked(G, sid), ask(G, player, sid) }:
// ask gives null (no question), { text } (a yes/no question) or { text,
// notice: true } (said, then done). Sounds 7002 on, 4000 off. Without it, the
// remake's own confirmation and an immediate HO.evacuate.
function evacuateClick(sid, tog) {
  if (turnLock('evacuate')) return;
  const t = tog || HO.rules(G).evacuateToggle, s = G.stars[sid];
  // 3.0.1's and 4.0.5's "Hope" and "Ship" jokes (rs.evacuateJoke) in place of the remake's question
  // (and with Full Hoedown's "Every version's jokes", the Kansas joke the other versions have: HO.hoedownEvacuate)
  const hj = !t && ((HO.rules(G).evacuateJoke && HO.rules(G).evacuateJoke(G, s)) || HO.hoedownEvacuate(G, s));
  if (!t) return confirmBox(hj ? HO.say(G, hj) : `Evacuate ${s.name}? Your colonists will leave; satellites stay.`, () => { HO.evacuate(G, ME, sid); Sound.play(7002); renderPanel(); draw(); save(); });
  const on = !t.marked(G, sid);
  const go = () => { HO.evacuate(G, ME, sid); Sound.play(on ? 7002 : 4000); renderPanel(); draw(); save(); };
  const a = on ? t.ask(G, me(), sid) : null;
  // (a.notice: a skin's own message box first, T.notice(text, then), else a toast)
  if (!a) go(); else if (a.notice) { if (!(T.notice && T.notice(HO.say(G, a.text), go))) { toast(HO.say(G, a.text)); go(); } } else confirmBox(HO.say(G, a.text), go, a.kind || 'evacuate'); // (a.kind: a question with its own window in a skin, T.alert(kind, ...))
}
const evacuateLabel = (sid, plain) => { const t = HO.rules(G).evacuateToggle; return t ? t.words[t.marked(G, sid) ? 1 : 0] : plain; };
const evacuateHere = (s) => evacuateShown() && (HO.rules(G).evacuateToggle || s.id !== me().homeStar || HO.colonies(G, ME).length > 1);
// whose turn it is (several humans can share one computer: hot seat)
let ME = 0;
const me = () => G.players[ME];
const UI = {
  sel: null,             // selected star id
  selFleet: null,        // selected fleet id
  view: { s: 40, ox: 0, oy: 0 },
  inbox: [], msgIdx: 0,
  drag: null, hover: null,
  ruler: null,           // a finger's distance ruler from the selected star (touch)
  dots: [],              // hit areas for fleet dots
  bug: null, bugSeen: {}, // the bug report window (showBug), and how often each error came up
};

// ---------- ship pictures ----------
// Built the way the original builds them (FUN_100ad750 / FUN_100af8e0), from
// the ship sheet (PICT 11000, assets/sprites/ships.png). The sheet has four
// rows of 30 parts, 41 pixels apart: engines (picked by Range + Speed - 8),
// hulls (Shields), weapon noses (Weapons) and satellite orbs (Weapons).
// Tankers, colony ships and dreadnoughts swap the hull for a body of their
// own; a few designs get a whole picture of their own instead. Ships face
// right. Rectangles are [x1, y1, x2, y2] on the sheet.
const SHIP_CODE = { scout: 0, dread: 1, fighter: 2, decoy: 2, tanker: 3, colony: 4, satellite: 5, bio: 6 };
function specialShip(t, d) {
  const { R, V, W, S, M } = d;
  if (t === 6) return W < 7 ? [0, 320, 120, 360] : (W > 12 && W < 16) ? [692, 279, 892, 339] : [692, 165, 876, 221];
  if (t === 0 && W === 1) return [270, 236, 366, 289];
  if (t === 1 && W > 30) return [481, 165, 691, 255];
  if (t === 1 && W === 8 && R > 10 && R < 14 && M > 1) return [270, 165, 480, 235];
  if (t === 2 && W < 9 && V > 5) return [692, 222, 890, 278];
  if (t === 2 && W === 12 && S < 11) return [69, 254, 269, 314];
  if (t === 5 && W === 5 && S > 3 && S < 7) return [120, 320, 160, 360];
  if (t === 5 && W === 15 && S > 13 && S < 17) return [161, 320, 201, 360];
  if (t === 5 && W < 9 && S > 9 && S < 15) return [202, 320, 242, 360];
  if (t === 5 && S < 5 && W > 15 && W < 21) return [243, 320, 283, 360];
  return null;
}
function shipParts(d) {
  const t = SHIP_CODE[d.type] != null ? SHIP_CODE[d.type] : 2;
  const col = (v) => 41 * Math.max(0, Math.min(29, v)) + 1;
  const part = (v, y) => [col(v), y, col(v) + 40, y + 40];
  const ops = []; // [source rect, destination rect around the ship's centre]
  const sp = specialShip(t, d);
  if (sp) {
    const w = sp[2] - sp[0], h = sp[3] - sp[1], x = -Math.trunc(w / 2), y = -Math.trunc(h / 2);
    ops.push([sp, [x, y, x + w, y + h]]);
  } else if (t === 5) ops.push([part(d.W - 1, 124), [-20, -20, 20, 20]]);
  else {
    const eng = part((d.R || 0) + (d.V || 0) - 8, 1), nose = part(d.W - 1, 83);
    if (t === 1) {
      ops.push([[138, 165, 269, 253], [-65, -44, 66, 44]]);
      for (const r of [[52, -42, 92, -2], [52, 11, 92, 51], [65, -17, 105, 23]]) ops.push([nose, r]);
      for (const r of [[-91, -45, -51, -5], [-91, 8, -51, 48], [-104, -20, -64, 20]]) ops.push([eng, r]);
    } else {
      const body = t === 4 ? [[67, 165, 137, 221], [-35, -28, 35, 28]]
        : t === 3 ? [[1, 165, 66, 209], [-32, -22, 33, 22]]
        : [part(d.S - 1, 42), [-20, -20, 20, 20]];
      const [l, r] = [body[1][0], body[1][2]];
      ops.push(body, [nose, [r, -20, r + 40, 20]], [eng, [l - 40, -20, l, 20]]);
    }
  }
  return { t, ops };
}
const shipCache = {};
function shipPic(d, owner) {
  const p = G && G.players[owner == null ? 0 : owner];
  // a design whose weapons and shields are both more than 3 levels behind
  // its owner's research is drawn rusty (design flag +0xd, FUN_10074c10)
  const RR = HO.rules(G).rusty, rusty = RR ? d.type !== 'bio' && RR(G, p, d) : !!(p && p.tech && d.type !== 'bio' && p.tech.weapons - d.W > 3 && p.tech.shields - d.S > 3);
  // the Palm patch (fix 'palmPictures') draws the parts the Palm game lacked
  const palmFix = !!(G && HO.fixed(G, 'palmPictures'));
  const key = [d.type, d.R, d.V, d.W, d.S, d.M, rusty].join(':') + (palmFix ? ':fix' : '');
  if (shipCache[key]) return shipCache[key];
  // 1.2's and 2.0's two hidden special ships (Weapons 12, Shields 12, Range
  // 9-11: the shark; Weapons and Shields 15, Range 12-14: the skull), which
  // 3.0.1 on dropped: with those rules, a later skin shows the originals
  // (tools/skins/fill_art.py SPECIALS: the skin's own stand-in, else this
  // skin's, 120x40). The 1.2 and 2.0 skins draw their own (their shipPic).
  const sp = ['12', 'dos', 'mac20', 'amiga', 'amiga21'].includes(G && G.rules) && d.type !== 'colony' &&
    (d.W === 12 && d.S === 12 && d.R > 8 && d.R < 12 ? 'special20a' : d.W === 15 && d.S === 15 && d.R > 11 && d.R < 15 ? 'special20b' : null);
  const spPic = (pre) => { const k = ['mac2', 'mac2c'].map(v => pre + 'fill/' + v + '-' + sp).find(n => IMG[n] && IMG[n].width); return k && IMG[k]; };
  const spIm = sp && spPic(T.prefix || '');
  if (spIm) { const c = document.createElement('canvas'); c.width = spIm.width; c.height = spIm.height; c.getContext('2d').drawImage(spIm, 0, 0); return (shipCache[key] = c); }
  if (T.shipPic) { const t = T.shipPic(d, IMG, rusty, palmFix); if (t) return (shipCache[key] = t); }
  const spBase = sp && spPic('');
  if (spBase) { const c = document.createElement('canvas'); c.width = spBase.width; c.height = spBase.height; c.getContext('2d').drawImage(spBase, 0, 0); return (shipCache[key] = c); }
  const { ops } = shipParts(d);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [, r] of ops) { x0 = Math.min(x0, r[0]); y0 = Math.min(y0, r[1]); x1 = Math.max(x1, r[2]); y1 = Math.max(y1, r[3]); }
  const c = document.createElement('canvas');
  c.width = x1 - x0; c.height = y1 - y0;
  const x = c.getContext('2d'), sh = IMG.ships;
  for (const [s, r] of ops) {
    const w = s[2] - s[0], h = s[3] - s[1];
    if (!rusty) { x.drawImage(sh, s[0], s[1], w, h, r[0] - x0, r[1] - y0, r[2] - r[0], r[3] - r[1]); continue; }
    const t = document.createElement('canvas'); t.width = w; t.height = h;
    const tx = t.getContext('2d');
    tx.drawImage(sh, s[0], s[1], w, h, 0, 0, w, h);
    tx.globalCompositeOperation = 'source-atop';
    tx.drawImage(sh, 904, 169, w, h, 0, 0, w, h);
    x.drawImage(t, 0, 0, w, h, r[0] - x0, r[1] - y0, r[2] - r[0], r[3] - r[1]);
  }
  shipCache[key] = c;
  return c;
}
// what the original draws for the planet itself in a battle
function planetBattlePic() {
  if (shipCache.planet) return shipCache.planet;
  if (T.battlePlanet && IMG[T.battlePlanet]) return (shipCache.planet = IMG[T.battlePlanet]);
  const c = document.createElement('canvas'); c.width = 62; c.height = 62;
  c.getContext('2d').drawImage(IMG.ships, 1, 222, 62, 62, 0, 0, 62, 62);
  return (shipCache.planet = c);
}
// A canvas shown as an <img> (its data URL); where the browser refuses to read the canvas back (Firefox: "The operation is insecure", for a
// canvas it counts as tainted by a picture from another address, as on some preview hosts), a copy of the canvas itself, which shows the same.
function canvasPic(c, alt) {
  try { const i = new Image(); i.src = c.toDataURL(); i.alt = alt || ''; return i; } catch (e) {
    const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0);
    if (alt) { k.setAttribute('role', 'img'); k.setAttribute('aria-label', alt); } else k.setAttribute('aria-hidden', 'true');
    return k;
  }
}
function shipImgEl(d, h, owner) {
  const i = canvasPic(shipPic(d, owner), HO.TYPES[d.type].name); i.style.height = (h || 28) + 'px'; i.className = 'shippic';
  return i;
}

// ---------- star appearance ----------
// novas (Original rules): 10..209 = turning red (nova0-4); a star that has
// gone supernova shows the explosion the turn it happens, then its wreck.
function novaLook(k) {
  const n = k.nova || 0;
  if (n >= 10 && n < 210) return 'nova' + Math.min(4, Math.floor((n - 10) / 40));
  if (n >= 210) return n >= G.year ? 'nova12' : 'nova18';
  return null;
}
function starLook(sid) {
  const look = ourStarLook(sid);
  return (T.starLook && T.starLook(look, { G, p: me(), s: G.stars[sid], k: HO.know(G, me(), sid), IMG, redraw: draw })) || look;
}
function ourStarLook(sid) {
  const p = me(), s = G.stars[sid], k = HO.know(G, p, sid);
  const nv = novaLook(s.owner === ME ? s : k);
  if (nv) return { base: nv };
  if (s.owner === ME) return { base: planetSprite(p, s, s.metal), pic: planetPic(p, s, s.metal), hat: hatFor(p, s) };
  if (!k.explored) {
    // rs.sensedOwner (5.0.5, the Palm and iOS): a star known only from a battle has the battle's picture while nobody is known to own it, else the "?" or "!" with its owner's hat
    const sensed = HO.rules(G).sensedOwner, foe = sensed && k.owner >= 0 && k.owner !== ME && G.players[k.owner];
    if (sensed ? k.by505 && !(k.owner >= 0) : k.battleOnly) return { base: 'battle' };
    // rs.comingFinal: the picture is on the star a fleet is bound for in the end, not on the stops on its way (SetPlanetTypesForStar, fleet +0x14: Mac 3.0.1 @a4fbc, Mac 4.0.5 @d020a, where one marked for scrapping doesn't count)
    const fin = HO.rules(G).comingFinal, coming = G.fleets.some(f => f.owner === ME && (fin && f.path && f.path.length ? f.path[f.path.length - 1] === sid : f.to === sid || f.dest === sid) && !(fin === 'live' && f.scrap301));
    return Object.assign({ base: coming ? 'soon' : 'unknown' }, foe ? { hat: 'bad' + foe.face + '_' + (foe.female ? 1 : 0) } : null);
  }
  const look = { base: planetSprite(p, k, k.metal), pic: planetPic(p, k, k.metal) };
  if (k.owner >= 0 && k.owner !== ME && G.players[k.owner]) { const o = G.players[k.owner]; look.hat = 'bad' + o.face + '_' + (o.female ? 1 : 0); }
  return look;
}
// The original (FUN_10090170) picks one of seven planet sizes from the
// planet's gravity as a percentage of your home gravity, uses the reddish
// "Mined" picture once fewer than 100 units of metal are left, and lays the
// metal, heat and ice pictures over it, each cut to the planet's shape.
function planetRow(p, g) {
  const pct = Math.trunc(Math.round(g * 100) * 100 / Math.max(1, Math.round(p.homeG * 100)));
  return [252, 201, 126, 76, 51, 39].filter(v => pct < v).length;
}
function planetSprite(p, s, metal) { return (metal < 100 ? 'mined' : 'planet') + planetRow(p, s.g); }
const planetCache = {};
function planetPic(p, s, metal) {
  const row = planetRow(p, s.g);
  const T = Math.round(s.t * 10) - Math.round(p.homeT * 10) + 720; // 72.0 = just right
  const heat = T > 770 ? Math.min(100, Math.trunc((T - 770) / 30)) : 0;
  const cap = T < 650 ? Math.min(20, Math.trunc((650 - T) / 150)) + row : 0;
  const ml = metal < 100 ? -1 : [1000, 2500, 5000, 10000].filter(v => metal >= v).length;
  const key = [row, ml, heat, cap].join(':');
  if (planetCache[key]) return planetCache[key];
  const c = document.createElement('canvas'); c.width = c.height = 40;
  const x = c.getContext('2d');
  x.drawImage(IMG[(ml < 0 ? 'mined' : 'planet') + row], 0, 0, 40, 40);
  const masked = (fn) => { // draw through the planet-shaped mask
    const t = document.createElement('canvas'); t.width = t.height = 40;
    const tx = t.getContext('2d'); fn(tx);
    tx.globalAlpha = 1; tx.globalCompositeOperation = 'destination-in'; tx.drawImage(IMG['pmask' + row], 0, 0);
    x.drawImage(t, 0, 0);
  };
  if (heat) masked(tx => { tx.globalAlpha = heat / 100; tx.drawImage(IMG.hot, 0, 0); });
  if (cap) masked(tx => { // polar caps grow from the top and bottom as it gets colder
    tx.drawImage(IMG.icecap, 0, 0, 40, 20, 0, cap - 20, 40, 20);
    tx.drawImage(IMG.icecap, 0, 20, 40, 20, 0, 40 - cap, 40, 20);
  });
  if (ml >= 0) masked(tx => tx.drawImage(IMG['metal' + ml], 0, 0, 40, 40));
  return (planetCache[key] = c);
}
function hatFor(p, s) {
  const prof = HO.planetIncome(G, p, s) >= 0;
  const cls = HO.planetClass(G, HO.seenG(p, s));
  const row = prof ? 0 : cls === 'good' ? 1 : cls === 'semi' ? 2 : 3;
  return 'white' + row + '_' + (p.female ? 1 : 0);
}

// ---------- map ----------
let cv, cx, mapW = 0, mapH = 0, dpr = 1;
const bgStars = [];
// A skin may draw the map in pixels of its own (T.mapPixel(): [w, h], the
// CSS pixels one map pixel takes; the Amiga skin's tall pixels): mapW, mapH,
// the view and every pointer position are then in those pixels.
const mapPx = () => (T.mapPixel && T.mapPixel()) || [1, 1];
const ox = (e) => e.offsetX / mapPx()[0], oy = (e) => e.offsetY / mapPx()[1];
// the map's type (T.mapFont(px): a skin's own font for its names and labels)
const mapFont = (n, fam) => (T.mapFont && T.mapFont(n)) || `${n}px ${fam || 'Geneva, Verdana, sans-serif'}`;
const noMousePan = () => !!(T.modernPan && T.modernPan() && !modern());
const mapCx = () => cx;
function setupMap() {
  cv = $('#map'); cx = cv.getContext('2d');
  for (let i = 0; i < 260; i++) bgStars.push({ x: Math.random(), y: Math.random(), b: Math.random() });
  new ResizeObserver(resize).observe(cv.parentElement);
  // a finger (pointerType 'touch') gets iOS 1.2.9's gestures (Touch.map*,
  // below); a mouse and a pen keep these, so a hybrid laptop has both
  // (a finger that lands on one of your fleets' dots drags the fleet as the mouse does: the dots are drawn to be dragged, and the iOS model has
  // no other way to send one from the map; real-play's send-fleet at phone-l and pad, failing since 16 Nov in every skin on this code. Not in
  // the iOS skin, whose own move button and fleet dialog are the app's)
  // (and where a skin's fleets have no dots and are dragged from their star, T.starDrag with T.starFleet: 3.0.1's and 4.0.5's own rules, a
  // finger on a star with a fleet of yours to move drags it as the mouse does; elsewhere the finger pans. A double tap there is still the
  // touch model's Build. real-play's send-fleet for mac3c/301 at phone-l, failing until 21 Dec 2026)
  const fingerFleet = new Map();
  const fingerStar = (e) => { if (!G || G.over || !T.starDrag || !T.starFleet || document.documentElement.classList.contains('skin-ios') || Touch.pts.size || UI.route) return false;
    const s = starAt(ox(e), oy(e)); return s != null && T.starFleet(s) != null; };
  const fingerDot = (e) => { if (!G || G.over || document.documentElement.classList.contains('skin-ios') || Touch.pts.size) return false; const px = ox(e), py = oy(e);
    if (UI.route && pickStar(px, py) != null) return false; // (planning a route, the star is the next stop: see onDown)
    return (UI.dots || []).some(d => d.mine && !d.sat && !d.transit && px >= d.x - 8 && px <= d.x + d.w + 8 && py >= d.y - 8 && py <= d.y + d.h + 8); };
  cv.addEventListener('pointerdown', guard((e) => { endGlide(); if (T.mouseAsTouch && e.pointerType === 'mouse' && e.button !== 0) return; if (isTouch(e) && (fingerDot(e) || fingerStar(e))) { fingerFleet.set(e.pointerId, fingerDot(e) ? 'dot' : 'star'); onDown(e, 8); return; } isTouch(e) ? Touch.mapDown(e) : onDown(e); })); // guard(): an exception shows the bug report window
  cv.addEventListener('pointermove', guard((e) => fingerFleet.has(e.pointerId) ? onMove(e) : isTouch(e) ? Touch.mapMove(e) : onMove(e)));
  cv.addEventListener('pointerup', guard((e) => { const fk = fingerFleet.get(e.pointerId), fd = UI.drag;
    if (fingerFleet.delete(e.pointerId)) { onUp(e); if (fk === 'star' && fd && !fd.moved && tapCount(ox(e), oy(e), 'map') === 2) starDoubleTap(starAt(ox(e), oy(e))); return; } isTouch(e) ? Touch.mapUp(e) : onUp(e); }));
  cv.addEventListener('pointercancel', guard((e) => { if (fingerFleet.delete(e.pointerId)) { UI.drag = null; draw(); return; } if (isTouch(e)) Touch.mapCancel(e); else { UI.drag = null; draw(); } }));
  cv.addEventListener('dblclick', guard((e) => { if (lastPointer !== 'touch') onDbl(e); })); // iOS: a double tap on the map does nothing
  cv.addEventListener('contextmenu', guard((e) => { if (!G) return; e.preventDefault(); if (lastPointer === 'touch') return; const s = starAt(ox(e), oy(e));
    // (T.mapContextMenu(x, y, star): a skin's own contextual menu for the map; true: shown)
    if (T.mapContextMenu && T.mapContextMenu(e.clientX, e.clientY, s)) return; if (s != null) starMenu(s, e.clientX, e.clientY); }));
  // T.modernPan(): the skin's map is scrolled by its scroll bars (the Mac 1.2 / 2.0.1 skins); dragging it with a mouse and zooming by the wheel are then
  // modern conveniences (1.2, 1992, had neither), a finger always drags (and pinches)
  cv.addEventListener('wheel', guard((e) => { e.preventDefault(); if (noMousePan()) return; wheelZoom(e); }), { passive: false });
  resize();
}
// The wheel's zoom. A trackpad (a MacBook's) sends dozens of small wheel events for one swipe, and a pinch on it comes as wheel events
// with ctrlKey; one event a step made the zoom far too quick to control (Jake, 18 Nov 2026). So the deltas are added up: a skin with
// zoom levels of its own (steppedZoom: the Mac and Amiga skins, the DOS skin's frame) steps one level when they pass WHEEL.STEP, then waits for the swipe to
// end (a pause of WHEEL.GAP ms) or WHEEL.HOLD ms before the next step, so a trackpad's coasting doesn't run through every level; any
// other skin zooms smoothly by the delta's size. (deltaMode 1 is lines, as Firefox's mouse wheel sends; 2 is pages.)
// (stepped: T.zoomTo keeps the scale for a 1% zoom either way; iOS's and the DOS skin's unframed zoomTo are smooth, only bounded)
const steppedZoom = (s0) => !!T.zoomTo && T.zoomTo(s0, 1.01) === s0 && T.zoomTo(s0, 0.99) === s0;
const WHEEL = { STEP: 40, GAP: 220, HOLD: 900, K: 0.0025, PINCH: 4 };
const wheelSt = { acc: 0, t: 0, stepT: 0, locked: false };
function wheelZoom(e) {
  const now = performance.now(), gap = now - wheelSt.t;
  wheelSt.t = now;
  let d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
  if (e.ctrlKey) d *= WHEEL.PINCH;
  if (!d) return;
  // (free zoom: a notched wheel steps as before; anything smoother (a trackpad, a pinch on it, a free-spinning wheel) zooms by its delta.
  // A notch: lines or pages (Firefox), Chrome's and Safari's multiples of 120 in wheelDeltaY, or a whole jump of 50 pixels or more; once smooth events come, the next
  // half second counts as smooth too, so a fast trackpad swipe that happens to send a round number doesn't jump a level)
  if (freeOn()) {
    const notch = !e.ctrlKey && (e.deltaMode !== 0 || (!!e.wheelDeltaY && Math.abs(e.wheelDeltaY) % 120 === 0) || (Math.abs(e.deltaY) >= 50 && Number.isInteger(e.deltaY)));
    if (!notch || now - (wheelSt.smoothT || 0) < 500) { wheelSt.smoothT = now; zoomAt(ox(e), oy(e), Math.exp(-Math.max(-150, Math.min(150, d)) * WHEEL.K), { free: true }); return; }
  }
  if (!steppedZoom((ZG.to || UI.view).s)) { zoomAt(ox(e), oy(e), Math.exp(-Math.max(-150, Math.min(150, d)) * WHEEL.K)); return; }
  if (wheelSt.locked) {
    if (gap < WHEEL.GAP && now - wheelSt.stepT < WHEEL.HOLD) return;
    wheelSt.locked = false; wheelSt.acc = 0;
  }
  if (gap > WHEEL.GAP || Math.sign(d) !== Math.sign(wheelSt.acc)) wheelSt.acc = 0;
  wheelSt.acc += d;
  if (Math.abs(wheelSt.acc) < WHEEL.STEP) return;
  zoomAt(ox(e), oy(e), wheelSt.acc < 0 ? 1.15 : 1 / 1.15);
  wheelSt.acc = 0; wheelSt.stepT = now; wheelSt.locked = true;
}
// The wheel over a pane's or a window's own list (a modern convenience: Jake, 22 Nov 2026, "modern conveniences should activate scrolling on all
// windows that have it and aren't using it for zoom"). The originals had no wheel: their lists scroll by their scroll bars' arrows, track and
// thumb alone, and a list the skin draws itself (a canvas with a drawn bar, a box whose browser bar is hidden) keeps that with the setting off.
// With it on, the wheel steps the list as its bar's arrow does. wheelRows(e): the whole rows a wheel event moves, one a mouse wheel's notch
// (Chrome's 100 pixels, Firefox's 3 lines; a faster spin more), while a trackpad's many small deltas are added up, a row each WHEEL_ROW.PX
// pixels of them, the sum forgotten after a pause or a turn the other way (as the zoom's, above). Kept for each list (its element).
const WHEEL_ROW = { NOTCH: 50, PX: 40, GAP: 220 };
const wheelAcc = new WeakMap();
function wheelRows(e, key) {
  const k = key || e.currentTarget || document, now = performance.now();
  let st = wheelAcc.get(k); if (!st) wheelAcc.set(k, st = { acc: 0, t: 0 });
  const gap = now - st.t, d = e.deltaY; st.t = now;
  if (!d) return 0;
  if (e.deltaMode === 1) { st.acc = 0; return Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / 3)); } // (lines)
  if (e.deltaMode === 2) { st.acc = 0; return Math.sign(d) * 4; } // (pages)
  if (Math.abs(d) >= WHEEL_ROW.NOTCH) { st.acc = 0; return Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / 100)); }
  if (gap > WHEEL_ROW.GAP || Math.sign(d) !== Math.sign(st.acc)) st.acc = 0;
  st.acc += d; const n = Math.trunc(st.acc / WHEEL_ROW.PX); st.acc -= n * WHEEL_ROW.PX; return n;
}
// wheelList(el, step, can): with modern conveniences on, the wheel over el calls step(rows, event) (rows: + down, - up) while can() (there is more
// than fits); off, the event is left alone, as before.
function wheelList(el, step, can) {
  el.addEventListener('wheel', guard((e) => { if (!modern() || e.ctrlKey || (can && !can())) return; e.preventDefault(); const n = wheelRows(e, el); if (n) step(n, e); }), { passive: false });
  return el;
}
// wheelBox(box): the same for a box of HTML rows the skin scrolls with a bar of its own and the browser can't (overflow hidden: the Amiga's
// lists): it moves by the wheel's own pixels, as the browser moves a box it scrolls itself, and the box's 'scroll' event moves its bar.
function wheelBox(box) {
  box.addEventListener('wheel', guard((e) => {
    if (!modern() || e.ctrlKey || box.scrollHeight <= box.clientHeight + 1) return;
    e.preventDefault(); box.scrollTop += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? box.clientHeight : 1);
  }), { passive: false });
  return box;
}
// (Firefox, 18 Nov: a press on a report card's or End Turn's picture that moved a pixel started dragging the picture, and the click was
// lost; CSS can't stop that in Firefox, so the drag is cancelled here, over the map, its report card and the panes)
document.addEventListener('dragstart', (e) => { if (e.target && e.target.closest && e.target.closest('#mapwrap, #panel, .p301x')) e.preventDefault(); });
function resize() {
  if (!cv) return; // (a skin that fits its screen to the panel can ask before the map is set up; the map's own ResizeObserver asks again)
  const r = cv.parentElement.getBoundingClientRect();
  dpr = window.devicePixelRatio || 1;
  const [kx, ky] = mapPx();
  // T.mapInset(): [right, bottom] CSS pixels of the map's box that the skin keeps for itself (the Mac skins' scroll bars)
  const ins = (T.mapInset && T.mapInset()) || [0, 0], rw = Math.max(1, r.width - ins[0]), rh = Math.max(1, r.height - ins[1]);
  mapW = rw / kx; mapH = rh / ky;
  cv.width = Math.round(rw * dpr); cv.height = Math.round(rh * dpr);
  cv.style.width = rw + 'px'; cv.style.height = rh + 'px';
  if (G && !UI.fitted) fit();
  // (fitted while the map's box was still being laid out, and the view not touched since: fitted again to the box it has now; a w95 game
  // begun from the title at a phone's size opened at a fifth of the zoom, the galaxy a speck: real-play's send-fleet at phone-l)
  else if (G && UI.fitMap && UI.view === UI.fitMap.view && UI.view.s === UI.fitMap.s && UI.view.ox === UI.fitMap.ox && UI.view.oy === UI.fitMap.oy && (Math.abs(mapW - UI.fitMap.w) > 1 || Math.abs(mapH - UI.fitMap.h) > 1)) fit();
  draw();
}
// the star selected as a game starts or is loaded: your home; T.openingSel: a skin's own (the iOS app's none)
// (2.0's family: SetupPlayerWindows, 1.2F @10080a, 2.0.1 @100814, Windows FUN_1050_0acc: the first colony in the budget's list, the newest; your home if you have none)
function openingSel() { return T.openingSel ? T.openingSel(G, ME) : firstColony(me()); }
function firstColony(p) {
  const i = (p.slots20 || []).find(k => typeof k === 'number' && G.stars[k] && G.stars[k].owner === p.id);
  return i != null ? i : G.stars[p.homeStar].owner === p.id ? p.homeStar : (HO.colonies(G, p.id)[0] || G.stars[p.homeStar]).id;
}
function fit() {
  if (!G || !mapW) return;
  const pad = 30;
  // (Jake, 20 Nov 2026: every version opens at its program's own zoom and zooms in only when that leaves dead space a galaxy could fill:
  // for the 5.0.5 family that waits on 5.0.5's own opening zoom, docs/archive/brief-opening-zoom.md; this is still the remake's whole-galaxy fit)
  const s = Math.min((mapW - pad * 2) / G.W, (mapH - pad * 2 - 30) / G.H);
  UI.view = { s, ox: (mapW - G.W * s) / 2, oy: (mapH - 30 - G.H * s) / 2 + 4 };
  // T.fitView(view, ctx): a skin's own first view (the Amiga's zoom, on your home)
  if (T.fitView) T.fitView(UI.view, { G, ME, mapW, mapH, sel: UI.sel, redraw: draw });
  UI.fitted = true;
  UI.fitMap = { view: UI.view, s: UI.view.s, ox: UI.view.ox, oy: UI.view.oy, w: mapW, h: mapH }; // (what resize compares)
}
// right-click on a star: the commands that apply to it (5.0.5 had a
// contextual menu in the map window; its items are the menu-bar commands)
function starMenu(sid, px, py) {
  closeStarMenu();
  const s = G.stars[sid], mine = s.owner === ME;
  UI.sel = sid; renderPanel(); draw();
  const items = [];
  if (mine && !G.over) items.push([HO.feature(G, 'buildQueue') ? 'Queue ships…' : 'Build ships…', () => openBuild(sid)]);
  const fl = fleetOrder(G.fleets.filter(f => f.owner === ME && f.star === sid && f.to == null && !f.sat));
  if (fl.length) items.push(['Select a fleet here', () => { UI.selFleet = fl[0].id; renderPanel(); draw(); }]);
  for (const bt of lastBattles(sid)) items.push([`Review ${battleName(bt)}`, () => openBattle(bt.id)]);
  if (mine && !G.over && evacuateHere(s))
    items.push([evacuateLabel(sid, 'Evacuate planet…'), () => evacuateClick(sid)]);
  items.push(['Centre the map here', () => { const x = sx(s.x), y = sy(s.y); UI.view.ox += mapW / 2 - x; UI.view.oy += mapH / 2 - y; draw(); }]);
  const m = el('div', { class: 'dropdown open starmenu', role: 'menu', id: 'starmenu' },
    el('div', { class: 'mhead' }, s.name), ...items.map(([t, fn]) => el('button', { role: 'menuitem', onclick: () => { closeStarMenu(); fn(); } }, t)));
  document.body.append(m);
  const r = m.getBoundingClientRect();
  m.style.left = Math.min(px, window.innerWidth - r.width - 6) + 'px';
  m.style.top = Math.min(py, window.innerHeight - r.height - 6) + 'px';
  const first = m.querySelector('button'); if (first) first.focus();
  setTimeout(() => document.addEventListener('pointerdown', closeStarMenuOutside), 0);
}
function closeStarMenuOutside(e) { if (!e.target.closest('#starmenu')) closeStarMenu(); }
function closeStarMenu() { const m = $('#starmenu'); if (m) m.remove(); document.removeEventListener('pointerdown', closeStarMenuOutside); }
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeStarMenu(); });
// bring a star to the middle of the map (zooming in a little if the map is far out)
function centerOn(sid) {
  const s = G.stars[sid]; if (!s || !UI.view) return;
  if (T.centerOnStar && T.centerOnStar(UI.view, sid, { G, mapW, mapH, free: freeOn() })) return; // (a skin with scroll bars: CenterOnStar's own rule)
  const x = sx(s.x), y = sy(s.y);
  if (x > mapW * 0.2 && x < mapW * 0.8 && y > mapH * 0.2 && y < mapH * 0.8) return; // already in view
  UI.view.ox += mapW / 2 - x; UI.view.oy += mapH / 2 - y;
}
// T.zoomTo(s, f): a skin's own zoom levels (the Amiga's four): the scale
// that a zoom by f from s gives (a pinch passes its whole factor so far)
// Smooth zoom (a modern convenience): with modern conveniences on, a zoom glides to its new scale in GLIDE_MS instead of
// jumping; the skin's own zoom levels stay its levels (only the way between two is animated), the point under the pointer (or the map's
// middle, from a menu or key) stays put, and a zoom asked for during a glide goes on from where that glide was heading. Off when the
// system asks for reduced motion; a click or touch on the map ends it at once where it was going.
const GLIDE_MS = 180, ZG = { raf: 0, to: null };
// (a modern convenience since 2 Dec 2026 (Jake: "I like the glide. Make it official"): on with them, nothing else to ask for)
const glideOn = () => modern() && T.smoothZoom !== false && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
// Free zoom (a modern convenience, with the glide): a trackpad's scroll or pinch, a smooth-scrolling wheel and a pinch
// on a touch screen zoom by as much as they move, to any scale between the skin's furthest and closest levels, not only its levels; a
// notched wheel, the menu and the keys still step through the levels (with the glide). A skin that settles the view to its levels and
// cells (T.syncView: the Mac 1.2-4.0.5 skins, the DOS frame) leaves a scale between levels as it is (ctx.free).
const freeOn = () => modern();
function levelRange(s) { // the skin's furthest and closest scales, found by zooming out and in as far as its T.zoomTo goes
  if (!T.zoomTo) return [12, 140];
  let lo = s, hi = s;
  for (let i = 0; i < 40; i++) { const n = T.zoomTo(lo, 1e-3); if (!(n < lo)) break; lo = n; }
  for (let i = 0; i < 40; i++) { const n = T.zoomTo(hi, 1e3); if (!(n > hi)) break; hi = n; }
  return [lo, hi];
}
function stopGlide() { if (ZG.raf) cancelAnimationFrame(ZG.raf); ZG.raf = 0; ZG.to = null; }
// (a click or touch on the map during a glide: the zoom ends where it was going, at once, so a skin's levels stay its levels)
function endGlide() { const to = ZG.to, told = ZG.told; if (!to) return; stopGlide(); Object.assign(UI.view, to); if (!told && T.zoomed) T.zoomed({ px: mapW / 2, py: mapH / 2, mapW, mapH, sel: UI.sel, menu: false }); draw(); }
function zoomAt(px, py, f, opt) {
  if (opt && opt.free && freeOn()) {
    endGlide();
    const v = UI.view, [lo, hi] = levelRange(v.s), ns = Math.max(lo, Math.min(hi, v.s * f));
    if (ns === v.s) return;
    const wx = (px - v.ox) / v.s, wy = (py - v.oy) / v.s;
    v.s = ns; v.ox = px - wx * ns; v.oy = py - wy * ns;
    if (!T.syncView) clampView();
    if (T.zoomed) T.zoomed({ px, py, mapW, mapH, sel: UI.sel, menu: false });
    draw(); return;
  }
  const v = UI.view, base = ZG.to || v;
  const ns = T.zoomTo ? T.zoomTo(base.s, f) : Math.max(12, Math.min(140, base.s * f));
  let wx = (px - base.ox) / base.s, wy = (py - base.oy) / base.s;
  const to = { s: ns, ox: px - wx * ns, oy: py - wy * ns };
  // (T.zoomView(to, ctx): where a skin's program leaves the map after a zoom)
  if (T.zoomView) { T.zoomView(to, { from: base, G, mapW, mapH, sel: UI.sel, menu: px === mapW / 2 && py === mapH / 2 }); wx = (px - to.ox) / to.s; wy = (py - to.oy) / to.s; }
  const tell = () => { if (T.zoomed) T.zoomed({ px, py, mapW, mapH, sel: UI.sel, menu: px === mapW / 2 && py === mapH / 2 }); };
  if (!glideOn()) { stopGlide(); Object.assign(v, to); tell(); draw(); return; }
  // (a skin that settles the view its own way, T.syncView (the Mac skins' whole cells, Zoom In's centring on the selected star): the glide
  // goes to where that settles, worked out now; while it runs the view isn't settled, and at its end it is already where it settles)
  let told = false;
  if (T.syncView) { tell(); told = true; T.syncView(to, { G, mapW, mapH, sel: UI.sel, live: false }); wx = (px - to.ox) / to.s; wy = (py - to.oy) / to.s; }
  if (to.s === v.s && to.ox === v.ox && to.oy === v.oy) { stopGlide(); if (!told) tell(); draw(); return; }
  // (the glide: the scale on a log scale, and the galaxy's point under (px, py) moved from where it is now to where it ends up)
  const s0 = v.s, a0x = (px - v.ox) / v.s, a0y = (py - v.oy) / v.s, t0 = performance.now();
  if (ZG.raf) cancelAnimationFrame(ZG.raf);
  ZG.to = to; ZG.told = told;
  const step = (now) => {
    if (UI.view !== v) { stopGlide(); return; }
    const k = Math.max(0, Math.min(1, (now - t0) / GLIDE_MS)), e = 1 - Math.pow(1 - k, 3); // (a frame's time is its start, which can be before the call)
    if (k >= 1) { ZG.raf = 0; ZG.to = null; Object.assign(v, to); if (!told) tell(); draw(); return; }
    const sc = Math.exp(Math.log(s0) + (Math.log(to.s) - Math.log(s0)) * e), ax = a0x + (wx - a0x) * e, ay = a0y + (wy - a0y) * e;
    v.s = sc; v.ox = px - ax * sc; v.oy = py - ay * sc; draw();
    ZG.raf = requestAnimationFrame(step);
  };
  ZG.raf = requestAnimationFrame(step);
}
// (T.mapSnap(offset, distance): a skin whose program keeps its map in whole pixels rounds as it did)
const sx = (x) => T.mapSnap ? T.mapSnap(UI.view.ox, x * UI.view.s) : UI.view.ox + x * UI.view.s;
// T.mapUp: the skin's map has its galaxy's 0 at the bottom (the iOS and Android apps')
const sy = (v) => { const y = T.mapUp && G ? G.H - v : v; return T.mapSnap ? T.mapSnap(UI.view.oy, y * UI.view.s) : UI.view.oy + y * UI.view.s; };
function planetPx() { return T.planetPx ? T.planetPx(UI.view.s) : Math.max(18, Math.min(52, UI.view.s * 0.9)); }
function starAt(px, py) {
  if (T.mapClickOff && T.mapClickOff()) return null; // (T.mapClickOff(): the map takes no clicks now; Mac 3.0.1's 2000 view)
  if (T.starAt) { const k = T.starAt(px, py); if (k !== undefined) return k; } // (T.starAt(px, py): a skin's own pick, a star's id or null; undefined: this one)
  const r = planetPx() * 0.6;
  let best = null, bd = 1e9;
  for (const s of G.stars) { const d = Math.hypot(sx(s.x) - px, sy(s.y) - py); if (d < r && d < bd) { bd = d; best = s.id; } }
  return best;
}
function dotAt(px, py, slop = 2) { // (slop: how far outside the dot still counts; a finger's 8)
  // (a dot right under the pointer first, then the slop: the Palm's markers are 8 pixels apart, and a finger's slop round one reached the
  // next, so a drag took the fleet below the one touched)
  for (const k of slop > 0 ? [0, slop] : [slop]) for (let i = UI.dots.length - 1; i >= 0; i--) { const d = UI.dots[i]; if (px >= d.x - k && px <= d.x + d.w + k && py >= d.y - k && py <= d.y + d.h + k) return d; }
  return null;
}
function countBucket(n) { return n <= 1 ? 0 : n <= 10 ? 1 : n <= 30 ? 2 : 3; }

// Whether a way of several legs has heads at both ends in 1.2F, 2.0.1, DOS and Windows 2.0 (DeterminePath @1105ae, the same code in both Macs; FUN_1068_03a9 @1068:089f-0911): the star is yours; or the last leg is
// within half the Range and the last stop is yours, for which the programs ask the wrong star: the one whose number is the stop's place in the list of stops they tried (the start, then your colonies in the
// budget's order). Seen in the running 2.0.1 too, 26 Dec 2026. d: T.dragRoute's
function legsBack20(d) {
  const L = d.legs, end = G.stars[L[L.length - 1].s], stop = L[L.length - 2].s, f = UI.drag && G.fleets.find(q => q.id === UI.drag.fleet);
  if (!end || !f) return d.back; if (end.owner === ME) return true;
  if (L[L.length - 1].dist > Math.trunc(HO.fleetMaxRange(G, f) / 2)) return false;
  const p = me(), row = HO.rules(G).slots ? HO.rules(G).slots(G, p) : p.slots20 || [], list = [L[0].s].concat(row.filter(k => typeof k === 'number' && k !== L[0].s && k !== end.id));
  const q = G.stars[list.indexOf(stop)]; return !!q && q.owner === ME;
}
// T.afterDraw(): a skin follows the view (the Amiga's scroll bars)
function draw() {
  draw0();
  if (T.afterDraw) T.afterDraw();
  if (window.HOCHAT) HOCHAT.sync();
  // (5.0.5's and the phones' looks draw the planet's box on the map by themselves, afterwards: the asterisk goes back)
  if (!markLate && G && UI.sel != null && starNamed(G.stars[UI.sel])) markLate = setTimeout(() => { markLate = 0; if (!document.querySelector('.starby')) markPanelStar(); }, 250);
}
let markLate = 0;
function draw0() {
  if (!cx) return;
  // T.syncView(view, ctx): a skin that scrolls the map its own way (the Mac skins: whole cells, between the scroll bars' limits) settles the view first
  if (T.syncView && G && UI.view && !ZG.raf) T.syncView(UI.view, { G, mapW, mapH, sel: UI.sel, free: freeOn(), live: !!(UI.drag && UI.drag.pan && UI.drag.moved) || !!Touch.mode || !!Touch.fling });
  cx.setTransform(dpr * mapPx()[0], 0, 0, dpr * mapPx()[1], 0, 0);
  cx.fillStyle = T.mapBg || '#04030c'; cx.fillRect(0, 0, mapW, mapH);
  if (T.bgStars !== false) for (const b of bgStars) { cx.fillStyle = `rgba(200,210,255,${0.15 + b.b * 0.5})`; cx.fillRect(b.x * mapW, b.y * mapH, b.b > 0.9 ? 2 : 1, b.b > 0.9 ? 2 : 1); }
  if (!G) return;
  const ps = planetPx();
  // (T.mapSmooth(): a skin's own choice, true or false, for its pictures; null: smoothed below 40 pixels)
  { const sm = T.mapSmooth ? T.mapSmooth() : null; cx.imageSmoothingEnabled = sm != null ? sm : ps < 40; }
  UI.dots = [];
  // T.mapUnder(cx, info): a skin's own drawing under the stars (the Mac 3.0.1 skin: its map in 2000, the stars' blinking points)
  if (T.mapUnder) T.mapUnder(cx, { mapW, mapH, view: UI.view, G, ME, sx, sy, IMG });
  const drawRoutes = () => {
  // T.fleetPaths(cx, info): a skin's own lines for the fleets' orders (the Mac 3.0.1 skin: DrawFleetPaths)
  if (T.fleetPaths) T.fleetPaths(cx, { sx, sy, G, ME, view: UI.view });
  // routes of my fleets
  if (T.appPaths) appFleetPaths();
  for (const f of T.routes === false || T.appPaths || (T.routesDragOnly && !modern()) ? [] : G.fleets) { // (T.routes false: the Amiga draws a route only while it is dragged)
    if (f.owner !== ME) continue;
    // (the looks whose program draws a route only while it is dragged: the orders being changed don't stay under the new line. Jake, 26 Dec 2026)
    if (T.routesDragOnly && UI.drag && UI.drag.fleet === f.id && UI.drag.moved) continue;
    if (f.to != null) {
      const a = G.stars[f.from], b = G.stars[f.to];
      drawRoute(a, b, HO.fleetSpeed(G, f), '#7fd0ff', f.prog / f.dist);
    } else if (f.dest != null) {
      drawRoute(G.stars[f.star], G.stars[f.dest], HO.fleetSpeed(G, f), '#ffe066', 0, f.fuel >= 2 * HO.starDist(G, f.star, f.dest));
    }
    // later legs of a multi-star route
    if (f.path && f.path.length) {
      let a = G.stars[f.to != null ? f.to : f.dest != null ? f.dest : f.star];
      for (const sid of f.path) { const b = G.stars[sid]; drawRoute(a, b, HO.fleetSpeed(G, f), 'rgba(255,224,102,0.55)', 0); a = b; }
    }
  }
  if (UI.route) {
    const f = G.fleets.find(x => x.id === UI.route.fleet);
    if (f) { let a = G.stars[f.star]; for (const sid of UI.route.stops) { const b = G.stars[sid]; drawRoute(a, b, HO.fleetSpeed(G, f), '#ffffff', 0); a = b; } }
  }
  };
  if (!T.routesOver) drawRoutes(); // (T.routesOver: the Mac skins paint a route over the stars, as StarLine's PaintRgn does)
  // a finger dragged from the selected star: a distance ruler (iOS StarNode)
  if (UI.ruler && T.fleetPath === 'ios' && G.stars[UI.ruler.from] && G.stars[UI.ruler.to]) iosLegs(G.stars[UI.ruler.from], [UI.ruler.to], true, null); // (the app's ruler is the route line: StarNode ccTouchMoved: -> updateFleetPath:fleet: -1)
  else if (UI.ruler && G.stars[UI.ruler.from] && G.stars[UI.ruler.to]) {
    const a = G.stars[UI.ruler.from], b = G.stars[UI.ruler.to], x2 = sx(b.x), y2 = sy(b.y);
    cx.save(); cx.strokeStyle = '#bfe8ff'; cx.lineWidth = 2; cx.setLineDash([6, 5]);
    cx.beginPath(); cx.moveTo(sx(a.x), sy(a.y)); cx.lineTo(x2, y2); cx.stroke(); cx.setLineDash([]);
    const label = tl('%s: %s away', b.name, HO.plainNum(HO.starDist(G, a.id, b.id)));
    cx.font = mapFont(12); cx.textAlign = 'left';
    const tw = cx.measureText(label).width;
    cx.fillStyle = 'rgba(0,0,0,0.7)'; cx.fillRect(x2 + 12, y2 - 24, tw + 10, 18);
    cx.fillStyle = '#bfe8ff'; cx.fillText(label, x2 + 17, y2 - 11); cx.restore();
  }
  // stars
  for (const s of G.stars) {
    const x = sx(s.x), y = sy(s.y);
    if (x < -60 || y < -60 || x > mapW + 60 || y > mapH + 60) continue;
    const look = starLook(s.id);
    // T.drawStar(cx, info): a skin draws the star, its selection and its
    // name its own way (true: done); the rings, hats and fleets follow
    const ms = starMarked(s), own = T.drawStar && T.drawStar(cx, { s: ms, x, y, ps, look, sel: UI.sel === s.id, IMG, view: UI.view, G, ME });
    const selPic = !own && T.select && (ps < 24 && T.selectSmall ? IMG[T.selectSmall] : IMG[T.select]);
    if (UI.sel === s.id && selPic) { const r = ps * 0.85 * (T.selectScale ? Math.max(0.001, T.selectScale()) : 1); cx.drawImage(selPic, x - r, y - r, r * 2, r * 2); }
    else if (!own && UI.sel === s.id) {
      const g = cx.createRadialGradient(x, y, ps * 0.3, x, y, ps * 0.95);
      g.addColorStop(0, 'rgba(255,240,170,0.75)'); g.addColorStop(1, 'rgba(255,200,80,0)');
      cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, ps * 0.95, 0, Math.PI * 2); cx.fill();
    }
    const sats = G.fleets.filter(f => f.star === s.id && f.sat && (T.satOwn ? f.owner === ME : seesFleet(f))); // (T.satOwn: the program rings a planet for your own satellites alone)
    // T.satOvals: the app's ovals, pair i for the star's satellite row i (three at most): the back one behind the planet, the front one over its hat
    const ovN = T.satOvals && own !== 'all' ? Math.min(3, sats.length) : 0, ovals = (front) => { const t = markUnit(); for (let i = 0; i < ovN; i++) { const o = IMG['satOval' + (front ? '' : 'Back') + i]; if (!o) continue; const w = o.width / 2 * T.satOvals.scale * t, h = o.height / 2 * T.satOvals.scale * t; cx.drawImage(o, x + T.satOvals.x * t - w / 2, y - h / 2, w, h); } };
    ovals(false);
    const im = !own && (look.pic || IMG[look.base]);
    if (im) { const z = ps * (look.scale || 1), o = T.picOff ? T.picOff(UI.view) : 0; cx.drawImage(im, x - z / 2 + o, y - z / 2 + o, z, z); } // (T.picOff: a skin whose picture isn't quite centred)
    // satellites ring
    if (sats.length && own !== 'all' && !T.satOvals && !T.starSigns && !(own && T.ownRings)) { // (T.ownRings: drawStar drew them)
      cx.strokeStyle = T.satRing || (sats.some(f => f.owner === ME) ? 'rgba(120,230,255,0.9)' : 'rgba(255,120,200,0.9)');
      cx.lineWidth = 1.5; cx.beginPath(); cx.ellipse(x, y, ps * 0.62, ps * 0.62, 0, 0, Math.PI * 2); cx.stroke();
    }
    if (own !== 'all' && look.hat && T.drawHat && T.drawHat(cx, { s, x, y, look, view: UI.view, G, ME })) { /* a skin's own hat, its halo with it */ }
    else if (own !== 'all' && look.hat && IMG[look.hat]) { const h = ps * 1.18; if (look.hatTint) cx.filter = `brightness(${look.hatTint / 255})`; cx.drawImage(IMG[look.hat], x - h / 2, y - h * 0.62, h, h * (IMG[look.hat].height / IMG[look.hat].width)); if (look.hatTint) cx.filter = 'none'; } // (look.hatTint: a skin's own, the hat's colour as a share of white)
    ovals(true);
    // (T.starSigns(cx, info): a skin's own signs for your fleets and satellites at a star, on its picture, ps wide; it draws no ring of the page's)
    if (T.starSigns && own !== 'all') T.starSigns(cx, { s, x, y, ps: ps * (look.scale || 1), view: UI.view, fleets: G.fleets.filter(f => f.star === s.id && f.to == null && f.owner === ME) });
    // an ally's planet: a halo over it, yellow (haloAlly) or, for a best
    // buddy, cyan (haloBuddy). GUESS: where 5.0.5 puts it isn't decompiled;
    // this is where the halos sit in 3.0.1's and 4.0's ally pictures (p506,
    // the top of the 56x51 selection-ring cell) and the Windows 4.0.5's
    // (b175's yellow and cyan rows): above the planet, over its hat.
    // T.allyPic(IMG, small): a skin's own picture, laid over the planet as
    // the selection ring is.
    if (s.owner >= 0 && s.owner !== ME && HO.feature(G, 'alliances') && HO.isAllied(G, ME, s.owner) && HO.know(G, me(), s.id).explored) {
      // (T.allyAt({ x, y, view }): where a skin that draws its own stars puts
      // it, { x, y, w, h, small }, or null for none)
      const box = T.allyAt ? T.allyAt({ x, y, view: UI.view }) : { x: x - ps * 0.85, y: y - ps * 0.85, w: ps * 1.7, h: ps * 1.7, small: ps < 24 };
      const ap = box && T.allyPic && T.allyPic(IMG, box.small);
      // (T.haloPic(buddy): a skin's own drawing of it, or null: js/skins/ios, a smooth one)
      const halo = (T.haloPic && T.haloPic(HO.isBuddy(G, ME, s.owner))) || (HO.isBuddy(G, ME, s.owner) && IMG.haloBuddy) || IMG.haloAlly;
      if (ap && ap.width) cx.drawImage(ap, box.x, box.y, box.w, box.h);
      else if (halo && !(T.allyAt && !box)) cx.drawImage(halo, x - ps * 0.6, y - ps * 0.85, ps * 1.2, ps * 0.46);
    }
    // name
    // (T.mapNames(scale): a skin's own rule for when the names show; 1.2: from its second zoom on)
    // (T.mapName(cx, info): a skin's own star name, drawn or not by itself; true: done)
    if (own !== 'all' && !own && T.mapName && T.mapName(cx, { s: ms, x, y, ps, look, sel: UI.sel === s.id, ME })) { /* the skin drew it */ }
    else if (own !== 'all' && !own && (T.mapNames ? T.mapNames(UI.view.s) : UI.view.s > 18)) {
      cx.font = mapFont(Math.max(9, Math.min(12, UI.view.s / 3.6)));
      cx.textAlign = 'center'; cx.fillStyle = s.owner === ME ? '#fff6d0' : '#9aa3c7';
      // (T.mapNameStyle(cx, scale): a skin's own lettering for the names; 1.2's condensed face at its second zoom)
      if (T.mapNameStyle) T.mapNameStyle(cx, UI.view.s);
      cx.fillText(ms.name, x, y + ps / 2 + 11);
      cx.letterSpacing = '0px';
    }
    drawDots(s, x, y, ps);
  }
  if (T.routesOver && T.routesDragOnly) drawRoutes(); // (the looks whose lines for orders are the modern convenience's: the ships under way stand on their lines, not under them. 2 Jan 2027)
  // in-transit dots
  for (const f of T.dotLayout || T.transitDots === false ? [] : G.fleets) { // (the app has no dot for a fleet on the way; T.transitDots false: a skin draws them itself)
    if (f.owner !== ME || f.to == null) continue;
    const a = G.stars[f.from], b = G.stars[f.to], t = Math.min(1, f.prog / f.dist);
    const x = sx(a.x + (b.x - a.x) * t), y = sy(a.y + (b.y - a.y) * t);
    const w = 14, box = drawMarkers(f, x - w / 2, y - w / 2, w, 1);
    UI.dots.push({ x: box.x, y: y - w / 2, w: box.w, h: w, f: f.id, transit: true });
  }
  if (T.routesOver && !T.routesDragOnly) drawRoutes();
  // dragging (a skin with T.fleetPath 'ios' draws iOS's route line instead,
  // over a star, and for a finger over empty space nothing: iosFleetPath)
  const iosPath = T.fleetPath === 'ios' && UI.drag && UI.drag.fleet != null && UI.drag.moved && (UI.hover != null || UI.drag.touch);
  if (iosPath) iosFleetPath(G.fleets.find(f => f.id === UI.drag.fleet), UI.hover);
  else if (UI.drag && UI.drag.from != null && UI.drag.moved && T.dragRoute) {
    // (a drag from a star with no fleet of yours to move, T.starDrag: the line to the star under the pointer, grey, with its distance)
    const a = G.stars[UI.drag.from], tgt = UI.hover != null ? UI.hover : UI.drag.last;
    const inReach = tgt != null && tgt !== UI.drag.from;
    T.dragRoute(cx, { x1: sx(a.x), y1: sy(a.y), x2: inReach ? sx(G.stars[tgt].x) : UI.drag.x, y2: inReach ? sy(G.stars[tgt].y) : UI.drag.y, ok: false, turns: null, dist: inReach ? Math.round(HO.starDist(G, UI.drag.from, tgt)) : null, round: false, star: inReach, legs: null });
  }
  else if (UI.drag && UI.drag.fleet != null && UI.drag.moved) {
    const f = G.fleets.find(f => f.id === UI.drag.fleet);
    const a = G.stars[f.star];
    // (T.dragKeep(): over empty space the line stays on the last star the pointer was over, as 3.0.1's and 4.0.5's FollowPathDrag keep it)
    const tgt = UI.hover != null ? UI.hover : T.dragKeep && T.dragKeep() ? UI.drag.last : null;
    let x2 = UI.drag.x, y2 = UI.drag.y;
    let ok = true, round = false;
    if (tgt != null && tgt !== f.star) {
      x2 = sx(G.stars[tgt].x); y2 = sy(G.stars[tgt].y);
      const d = HO.starDist(G, f.star, tgt); ok = d <= f.fuel + 1e-9; round = 2 * d <= f.fuel + 1e-9;
    }
    // the way the drop would take when it is too far to go straight: the ruleset's own (rs.route, as HO.orderMove takes it, modern conveniences or not; a copy, as route() marks the fleet), else the remake's (autoRoute)
    const RS = HO.rules(G);
    const wayTo = () => { if (ok || f.sat || tgt == null || tgt === f.star) return null; const w = RS.route ? RS.route(G, Object.assign({}, f), tgt) : null; return w && w.length ? w : modern() && HO.feature(G, 'waypoints') ? findRoute(f, tgt) : null; };
    const way = wayTo();
    // T.dragRoute(cx, { x1, y1, x2, y2, ok, turns }): a skin's own line for a fleet being dragged
    // (the Amiga's double white line, its turns and its open chevrons)
    if (T.dragRoute) {
      const inReach = tgt != null && tgt !== f.star;
      // (a ruleset that routes a fleet through its colonies, rs.route: the line follows that route while dragging and is drawn as reachable,
      // as 3.0.1's FollowPathDrag @15118e does, calling DeterminePath for each new star; a copy of the fleet, as route() marks the fleet)
      let legs = null;
      const mine = inReach && G.stars[tgt].owner === ME;
      if (way) { ok = true; legs = [[sx(a.x), sy(a.y), f.star]].concat(way.map(i => [sx(G.stars[i].x), sy(G.stars[i].y), i])); }
      // (back: DeterminePath's second flag, +0x62: the fleet can come back, or the star is yours; of a longer way, its last leg within half the Range)
      const back = inReach && ok && (mine || (legs ? 2 * Math.round(HO.starDist(G, legs[legs.length - 2][2], tgt)) <= HO.fleetMaxRange(G, f) : round));
      if (T.dragRoute(cx, { x1: sx(a.x), y1: sy(a.y), x2, y2, ok: inReach && ok, turns: inReach ? Math.ceil(HO.starDist(G, f.star, tgt) / HO.fleetSpeed(G, f) - 1e-9) : null, dist: inReach ? Math.round(HO.starDist(G, f.star, tgt)) : null, round: inReach && ok && round, back, star: inReach, legs: legs && legs.map((L, i) => i ? { x: L[0], y: L[1], s: L[2], dist: Math.round(HO.starDist(G, legs[i - 1][2], L[2])), turns: Math.ceil(HO.starDist(G, legs[i - 1][2], L[2]) / HO.fleetSpeed(G, f) - 1e-9) } : { x: L[0], y: L[1], s: L[2] }) }) !== false) return;
    }
    cx.save();
    // too far, but a route through your colonies exists (modern): show it
    const route = way;
    if (route) {
      let p0 = a;
      for (const sid of route) { const b = G.stars[sid]; cx.strokeStyle = '#ffe066'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(sx(p0.x), sy(p0.y)); cx.lineTo(sx(b.x), sy(b.y)); cx.stroke(); arrowHead(sx(p0.x), sy(p0.y), sx(b.x), sy(b.y), '#ffe066'); p0 = b; }
      for (const sid of route.slice(0, -1)) { const b = G.stars[sid]; cx.strokeStyle = '#ffe066'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(sx(b.x), sy(b.y), planetPx() * 0.6, 0, Math.PI * 2); cx.stroke(); }
    }
    // a finger's drag: red when the fleet hasn't the fuel (iOS, FleetMovementMenu updateFleetPath:)
    cx.strokeStyle = ok ? '#ffe066' : UI.drag.touch ? '#e8402a' : '#8a8a8a'; cx.lineWidth = 2;
    if (!ok && !UI.drag.touch) cx.setLineDash([4, 5]);
    if (!route) { cx.beginPath(); cx.moveTo(sx(a.x), sy(a.y)); cx.lineTo(x2, y2); cx.stroke(); }
    cx.setLineDash([]);
    if (ok && tgt != null) { arrowHead(sx(a.x), sy(a.y), x2, y2, '#ffe066'); if (round) arrowHead(x2, y2, sx(a.x), sy(a.y), '#ffe066'); }
    if (tgt != null && tgt !== f.star) {
      const d = HO.starDist(G, f.star, tgt);
      const turns = Math.ceil(d / HO.fleetSpeed(G, f) - 1e-9);
      const via = way;
      const label = ok ? tl(turns === 1 ? '%s away · %s turn' : '%s away · %s turns', HO.plainNum(d), turns) : via ? tl(via.length === 2 ? 'Too far to fly straight: will go via %s stop' : 'Too far to fly straight: will go via %s stops', via.length - 1) : tl('Too far: %s away, fuel %s', HO.plainNum(d), HO.plainNum(f.fuel));
      cx.font = mapFont(12); cx.textAlign = 'left';
      const tw = cx.measureText(label).width;
      cx.fillStyle = 'rgba(0,0,0,0.7)'; cx.fillRect(x2 + 12, y2 - 24, tw + 10, 18);
      cx.fillStyle = ok ? '#ffe066' : '#ccc'; cx.fillText(label, x2 + 17, y2 - 11);
    }
    cx.restore();
  }
}
// iOS's line while a fleet is dragged (-[FleetMovementMenu updateFleetPath:]
// 0x1000c90d0, -[MapLayer updateFleetPath:fleet:] 0x10000f190, drawFleetPaths
// 0x10000e93c): the route finder's route (0x100036674, DeterminePath, flag 7:
// the ruleset's rs.route, else straight there within the fuel, else the
// remake's own route with modern conveniences) to the star under the finger,
// leg by leg, 2 points wide, white when the route can be flown, else one red
// leg straight there (0xff0000ff: "the red fleet line"); each leg labelled
// with its length in light years (addDistanceLabelWithFrom:withTo:
// withDistance: 0x10000f538: "%d" in white on the dark "supernovaed" disc at
// 220/255, to the side of the leg's middle). Over the fleet's own star or
// empty space there is none (the fleet's orders are drawn). Two remake
// choices: the route finder's "under 3 light years" (no line on iOS) is
// drawn as one white leg.
function iosFleetPath(f, tgt) {
  UI.lastPath = null;
  if (!f || tgt == null || tgt === f.star || f.star == null) return;
  const rs = HO.rules(G);
  let path = null, ok = true;
  if (HO.starDist(G, f.star, tgt) <= f.fuel + 1e-9) path = [tgt];
  else {
    path = rs.route ? rs.route(G, f, tgt) : null;
    // (the way the drop then takes, autoRoute; until 30 Dec 2026 the line was red here and the drop went)
    if (!(path && path.length) && modern() && HO.feature(G, 'waypoints') && !f.sat) path = findRoute(f, tgt);
    if (!path || !path.length) { path = [tgt]; ok = false; }
  }
  iosLegs(G.stars[f.star], path, ok, ok && f.star !== UI.sel ? dotStart(f, -1, [sx(G.stars[f.star].x), sy(G.stars[f.star].y)], mapK()) : null);
  UI.lastPath = { fleet: f.id, to: tgt, stops: path.slice(), ok }; // for the test tools (HOVIEW)
}
// the legs of a route, 2 wide, white (red when it can't be flown), each labelled (the route's start: a star, the first leg's start moved when given)
function iosLegs(a, path, ok, start) {
  cx.save();
  cx.lineWidth = 2; cx.strokeStyle = ok ? '#ffffff' : '#ff0000';
  const legs = [];
  for (const sid of path) {
    const b = G.stars[sid];
    cx.beginPath(); cx.moveTo(start ? start[0] : sx(a.x), start ? start[1] : sy(a.y)); cx.lineTo(sx(b.x), sy(b.y)); cx.stroke();
    legs.push([a, b, start]); a = b; start = null;
  }
  // the label: Arial 16 and its disc (the 80-point supernovaed picture, 220/255) at the planets' scale (planetTarget()), the label's
  // middle at the leg's middle + (10, -10) or (-22, -10) (the map's units, k pixels each; cocos2d's y runs up), the disc 2 units right and below it
  const disc = IMG[(T.prefix || '') + 'supernovaed'], k = mapK(), tg = planetTarget();
  cx.font = mapFont(16 * tg, 'Arial, Helvetica, sans-serif'); cx.textAlign = 'center'; cx.textBaseline = 'middle';
  for (const [p, q, st] of legs) {
    const x1 = st ? st[0] : sx(p.x), y1 = st ? st[1] : sy(p.y), x2 = sx(q.x), y2 = sy(q.y);
    const lx = (x1 + x2) / 2 + ((x2 - x1) * (y2 - y1) <= 0 ? 10 : -22) * k, ly = (y1 + y2) / 2 + 10 * k;
    cx.globalAlpha = 220 / 255;
    const dw = (disc && disc.width ? disc.width / 2 : 40) * tg;
    if (disc && disc.width) cx.drawImage(disc, lx + 2 * k - dw / 2, ly + 2 * k - dw / 2, dw, dw);
    else { cx.fillStyle = '#000'; cx.beginPath(); cx.arc(lx + 2 * k, ly + 2 * k, dw / 4, 0, Math.PI * 2); cx.fill(); }
    cx.globalAlpha = 1; cx.fillStyle = '#fff';
    cx.fillText(String(Math.round(HO.starDist(G, p.id, q.id))), lx, ly);
  }
  cx.restore();
}
function visibleTo(sid) {
  if (G.stars[sid].owner === ME) return true;
  return G.fleets.some(f => f.owner === ME && f.star === sid && f.to == null);
}
// (rs.seesFleet(G, me, f): a version's own rule for whose fleets at a star show)
function seesFleet(f) { const own = HO.rules(G).seesFleet; return f.owner === ME || (own ? own(G, ME, f) : visibleTo(f.star)); }
// Fleet markers (FUN_10091640): one small square per design in the fleet,
// side by side; the picture's column is the ship type and its row the
// number of ships (1, 2-10, 11-30, 31+). Your own markers come in four
// sets: plain, striped (the fleet is not fully fuelled, or a colony ship is
// empty), faded (that design's weapons are more than 3 levels behind
// yours) and both; everyone else's are pink.
function fleetMarkers(f) {
  const p = G.players[f.owner], mine = f.owner === ME;
  const low = !f.sat && f.fuel < HO.fleetMaxRange(G, f) - 1e-9;
  const keep = !HO.rules(G).colonyShipUsedUp;
  const out = [];
  for (const k of Object.keys(f.ships)) {
    const n = f.ships[k], d = HO.getDesign(G, f.owner, +k);
    if (!d || !(n > 0)) continue;
    let set = 4;
    if (mine) {
      set = 0;
      if (low || (keep && d.type === 'colony' && !(f.colonists > 0))) set += 1;
      if (p.tech && d.W + 3 < p.tech.weapons) set += 2;
    }
    out.push(IMG['dot' + set + '_' + HO.TYPES[d.type].dot + '_' + countBucket(n)]);
  }
  return out;
}
function drawMarkers(f, dx, dy, w, dir) {
  if (T.marker) { // the theme draws one picture per fleet
    const k = T.marker(f, f.owner === ME), im = k && IMG[k];
    if (im) cx.drawImage(im, dx, dy, w, w);
    return { x: dx, w: im ? w : 0 };
  }
  const ims = fleetMarkers(f), n = Math.max(1, ims.length), span = n * w + (n - 1) * 2;
  const left = dir < 0 ? dx + w - span : dx;
  cx.fillStyle = f.owner === ME ? '#f4f7ff' : '#ffe3f1'; // (no yellow box for the selected fleet: no original drew one, Jake 19 Nov; the fleet pane shows which is selected)
  cx.beginPath(); cx.roundRect(left - 2, dy - 2, span + 4, w + 4, 3); cx.fill();
  ims.forEach((im, i) => { if (im) cx.drawImage(im, dir < 0 ? dx - i * (w + 2) : dx + i * (w + 2), dy, w, w); });
  return { x: left, w: span };
}
function drawDots(s, x, y, ps) {
  const here = G.fleets.filter(f => f.star === s.id && f.to == null && seesFleet(f));
  if (!here.length) return;
  // (T.drawFleets(cx, info): a skin draws the fleets at a star itself, labels and all, and returns their hit boxes ({ x, y, w, h, f, star, mine, sat }):
  // 5.0.5's FUN_10090f40 in the mac5 skin; null: the page draws them)
  if (T.drawFleets) { const boxes = T.drawFleets(cx, { s, x, y, ps, here, ME, sel: UI.sel === s.id, selFleet: UI.selFleet, view: UI.view }); if (boxes) { for (const b of boxes) UI.dots.push(b); return; } }
  if (T.dotLayout) return drawDotsApp(s, x, y, here);
  const w = Math.max(13, Math.min(18, ps * 0.36));
  let ri = 0, li = 0;
  for (const f of here) {
    const mine = f.owner === ME;
    if (T.marker && !T.marker(f, mine)) continue; // the theme doesn't show this fleet
    // T.markerAt(f, info): a skin places the marker itself ({x, y, w}; hidden:
    // only where a drag can pick it up; null: none), without the extras
    if (T.markerAt) {
      const m = T.markerAt(f, { s, x, y, ps, mine, view: UI.view });
      if (!m) continue;
      const im = !m.hidden && IMG[T.marker(f, mine)];
      if (im) cx.drawImage(im, m.x, m.y, m.w, m.w);
      UI.dots.push({ x: m.x, y: m.y, w: m.w, h: m.w, f: f.id, star: s.id, mine, sat: f.sat });
      continue;
    }
    let dx, dy, dir = 1;
    if (f.sat) { dx = x - ps / 2 - w - 1; dy = y - ps / 2 + li * (w + 2); li++; dir = -1; }
    else { dx = x + ps / 2 + 1; dy = y - ps / 2 + ri * (w + 2); ri++; }
    const box = drawMarkers(f, dx, dy, w, dir);
    UI.dots.push({ x: box.x, y: dy, w: box.w, h: w, f: f.id, star: s.id, mine, sat: f.sat });
  }
}
// The app's fleet dots at a star (T.dotLayout; -[StarNode drawFleetsAtStar:] 0x10001b6c8, drawOneFleetWithPlayer:
// 0x10001b8ec, drawFleetDotsWithPlayer: 0x10001b9c8, drawFleetDotDotDotWithIndex: 0x10001b53c, and FUN_100035fa8 for
// their order): your own fleets first (in the fleet list's order), then the other players' that you see, by player; the
// ones that are not satellites (the first three) in a column right of the star, each at (L.x, L.y0 + L.dy x row) in the
// star's own units (the planets' scale, planetTarget(), makes them points), the satellites' in a column at its left
// (L.satX, L.satY0); one dot picture per design, L.step apart, running outward; a "..." (fleet_dots_dotdot) at
// (L.dotX, L.dotY) when either has more than three. On a tablet the selected star's own fleets are in the fleet
// dialog (FleetMovementPlanetNode), not drawn: only the "..." and only for satellites.
function drawDotsApp(s, x, y, here) {
  const L = T.dotLayout, t = markUnit(), ts = dotUnit(), rank = (f) => (f.owner === ME ? -1 : f.owner); // (t: where, ts: how big)
  const order = here.map((f, i) => [f, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(a => a[0]);
  const sats = order.filter(f => f.sat), norm = order.filter(f => !f.sat);
  const hide = isTablet() && UI.sel === s.id;
  // the dots are 22-pixel pictures drawn at 11 x the planets' scale: smoothed (the app's textures are filtered, GL_LINEAR by cocos2d's default), not the page's nearest-neighbour step for big planets
  cx.save(); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high';
  const one = (f, i, sat) => {
    const ims = fleetMarkers(f).filter(Boolean);
    let ox = x + (sat ? L.satX : L.x) * t; const oy = y - ((sat ? L.satY0 : L.y0) + L.dy * i) * t;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const im of ims) {
      const w = im.width / 2 * ts, h = im.height / 2 * ts;
      if (!(vectorsOn() && T.vectorDot(cx, im, ox - w / 2, oy - h / 2, w / im.width))) cx.drawImage(im, ox - w / 2, oy - h / 2, w, h); // (the same box either way: what a tap picks does not move)
      x0 = Math.min(x0, ox - w / 2); x1 = Math.max(x1, ox + w / 2); y0 = Math.min(y0, oy - h / 2); y1 = Math.max(y1, oy + h / 2);
      ox += (sat ? -L.step : L.step) * t;
    }
    if (ims.length) UI.dots.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, f: f.id, star: s.id, mine: f.owner === ME, sat: f.sat });
  };
  sats.slice(0, 3).forEach((f, i) => one(f, i, true));
  if (!hide) norm.slice(0, 3).forEach((f, i) => one(f, i, false));
  const more = hide ? sats.length > 3 : sats.length > 3 || norm.length > 3, dd = IMG.dotdot;
  if (more && dd) { const w = dd.width / 2 * ts, h = dd.height / 2 * ts; if (!(vectorsOn() && T.vectorDot(cx, dd, x + L.dotX * t - w / 2, y - L.dotY * t - h / 2, w / dd.width))) cx.drawImage(dd, x + L.dotX * t - w / 2, y - L.dotY * t - h / 2, w, h); }
  cx.restore();
}
// The orders of your fleets (T.appPaths; -[MapLayer updateFleetPaths] 0x10000ee58, doFleetRec:fleet:paths: 0x10000ebc8,
// addDashedVertices:from:to:travelTime:travelLeft:numSolids: 0x10000f77c, drawFleetPaths 0x10000e93c): for each of your
// fleets with ships, orders and no scrap mark, a dashed line from where its dots are (the star, moved by
// calcFleetInitialStarOffset 0x10000eb5c to the fleet's dot, unless the star is the selected one) to each star of its
// orders in turn, 2 wide, one dash per turn of each leg (the turns of the leg's length at the fleet's speed), a dash
// from its slot's start 4 map units in to 4 map units short of its end, the first and last slot without that gap at the
// leg's ends; for a fleet on the way only the dashes of the turns left. Green (31, 183, 20) when the fleet has a colony
// ship, else cyan (187, 255, 255). The map's units are T.mapUnit (40, the app skins 80) to a galaxy unit (mapK() pixels to one).
// -[MapLayer calcFleetInitialStarOffset:fleet:current:player:] 0x10000eb5c: a line starts at the fleet's dot, not the star: (35, 15 - 14 row)
// map units from it (cocos2d's y up), the row counting your earlier fleets at the star that are not satellites, at most 3 (30, -27 then);
// from the selected star it starts at the star's middle
// (the patch, rs.fixes 'routeFromDot': the app gives the offset in map units but draws the dots in the star's own units, the planets' scale, so with the planets scaled the line starts beside the star
// and not at the dot; the patch scales the offset by the planets' on-screen scale as the dots are)
function dotStart(f, fi, a, k) {
  if (HO.fixed(G, 'routeFromDot')) k = markUnit();
  const idx = Math.min(3, G.fleets.slice(0, fi < 0 ? G.fleets.indexOf(f) : fi).filter(g => g.owner === ME && g.star === f.star && g.to == null && !g.sat).length);
  return [a[0] + (idx === 3 ? 30 : 35) * k, a[1] - (15 - 14 * idx) * k];
}
const PATH_GREEN = 'rgb(31,183,20)', PATH_CYAN = 'rgb(187,255,255)';
function appFleetPaths(c) { // (c: another canvas's context with the map's transform; the android skin's lines over windows, A1)
  const cx = c || mapCx(), k = mapK(), pt = (a) => [sx(a.x), sy(a.y)];
  const sel = UI.sel;
  cx.save(); cx.lineWidth = 2; cx.lineCap = 'butt';
  G.fleets.forEach((f, fi) => {
    if (f.owner !== ME || f.scrap301 || f.sat) return;
    const stops = f.to != null ? [f.to].concat(f.path || []) : f.dest != null ? [f.dest].concat(f.path || []) : null;
    if (!stops) return;
    if (!Object.values(f.ships || {}).some(n => n > 0)) return;
    const colony = HO.fleetDesigns(G, f).some(d => d.type === 'colony');
    cx.strokeStyle = colony ? PATH_GREEN : PATH_CYAN;
    const speed = HO.fleetSpeed(G, f) || 1;
    let from = f.to != null ? G.stars[f.from] : G.stars[f.star], a = pt(from);
    if (f.to == null && f.star !== sel) a = dotStart(f, fi, a, k);
    let prev = from;
    stops.forEach((sid, i) => {
      const to = G.stars[sid], b = pt(to);
      const d = HO.starDist(G, prev.id, sid), T = Math.max(1, Math.ceil(d / speed - 1e-9));
      let left = T;
      if (i === 0 && f.to != null) left = Math.max(0, Math.min(T, Math.ceil((f.dist - f.prog) / speed - 1e-9)));
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) / k, g = (len | 0) ? Math.trunc(40000 / (len | 0)) / 10000 : 0;
      cx.beginPath();
      for (let j = T - left; j < T; j++) {
        const f0 = j / T + (j >= 1 ? g : 0), f1 = (j + 1) / T - (j < T - 1 ? g : 0);
        cx.moveTo(a[0] + (b[0] - a[0]) * f0, a[1] + (b[1] - a[1]) * f0); cx.lineTo(a[0] + (b[0] - a[0]) * f1, a[1] + (b[1] - a[1]) * f1);
      }
      cx.stroke();
      a = b; prev = to;
    });
  });
  cx.restore();
}
function drawRoute(a, b, speed, color, frac, round) {
  const x1 = sx(a.x), y1 = sy(a.y), x2 = sx(b.x), y2 = sy(b.y);
  // (T.routeLine(cx, { x1, y1, x2, y2, round, color, turns }): a skin's own line for a fleet's orders; true: drawn)
  if (T.routeLine && T.routeLine(cx, { x1, y1, x2, y2, round: !!round, color, turns: a.id != null && b.id != null && speed ? Math.ceil(HO.starDist(G, a.id, b.id) / speed - 1e-9) : null, dist: a.id != null && b.id != null ? Math.round(HO.starDist(G, a.id, b.id)) : null })) return;
  cx.strokeStyle = color; cx.lineWidth = 1.6; cx.globalAlpha = 0.85;
  cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.stroke();
  arrowHead(x1, y1, x2, y2, color);
  if (round) arrowHead(x2, y2, x1, y1, color);
  // turn ticks (trip length in the ruleset's own distance units)
  const d = a.id != null && b.id != null ? HO.starDist(G, a.id, b.id) : Math.hypot(b.x - a.x, b.y - a.y);
  for (let t = speed; t < d - 1e-6; t += speed) {
    const fx = x1 + (x2 - x1) * t / d, fy = y1 + (y2 - y1) * t / d;
    cx.fillStyle = color; cx.beginPath(); cx.arc(fx, fy, 2.4, 0, Math.PI * 2); cx.fill();
  }
  cx.globalAlpha = 1;
}
function arrowHead(x1, y1, x2, y2, color) {
  const a = Math.atan2(y2 - y1, x2 - x1), back = planetPx() * 0.55, L = 9;
  const tx = x2 - Math.cos(a) * back, ty = y2 - Math.sin(a) * back;
  cx.fillStyle = color; cx.beginPath(); cx.moveTo(tx, ty);
  cx.lineTo(tx - Math.cos(a - 0.45) * L, ty - Math.sin(a - 0.45) * L);
  cx.lineTo(tx - Math.cos(a + 0.45) * L, ty - Math.sin(a + 0.45) * L); cx.closePath(); cx.fill();
}

// ---------- pointer ----------
function onDown(e, slop) {
  if (!G || (T.mapClickOff && T.mapClickOff())) return;
  cv.setPointerCapture(e.pointerId);
  const px = ox(e), py = oy(e);
  // While a route is planned (Plan route…) a press on a star is for its next stop, whatever fleet's marker lies over it or beside it, and whatever drag a skin starts from a star: they took
  // the press, and no stop was added (tools/route-tap-check.js; 25 Dec 2026)
  if (UI.route && starAt(px, py) != null) { UI.drag = { pan: true, x: px, y: py, sx: px, sy: py, ox: UI.view.ox, oy: UI.view.oy, moved: false }; return; }
  const dot = dotAt(px, py, slop);
  if (dot && dot.mine && !dot.sat && !dot.transit && !G.over) {
    UI.drag = { fleet: dot.f, x: px, y: py, sx: px, sy: py, moved: false, t: performance.now() };
    UI.selFleet = dot.f; UI.sel = dot.star; renderPanel(); draw();
    return;
  }
  if (dot) { UI.selFleet = dot.f; const f = G.fleets.find(f => f.id === dot.f); if (f && f.star != null) UI.sel = f.star; renderPanel(); draw(); return; }
  // (T.cmdDrag(e): a skin's own drag of the selected star's fleet from a ⌘-click on another star, { fleet } or null; T.starDrag(s): a press on a
  // star picks it and starts a drag from it: { fleet, sel }, the fleet to move (null: a line only) and the fleet to select; false: not this way)
  const cd = !G.over && T.cmdDrag ? T.cmdDrag(e, starAt(px, py)) : null;
  if (cd) { UI.drag = { fleet: cd.fleet, x: px, y: py, sx: px, sy: py, moved: true, t: performance.now(), cmd: true, last: starAt(px, py) }; UI.hover = starAt(px, py); draw(); return; }
  const s0 = !G.over && T.starDrag ? starAt(px, py) : null, sd = s0 != null ? T.starDrag(s0) : false;
  if (sd) {
    UI.drag = sd.fleet != null ? { fleet: sd.fleet, x: px, y: py, sx: px, sy: py, moved: false, t: performance.now() } : { from: s0, x: px, y: py, sx: px, sy: py, moved: false, t: performance.now() };
    UI.sel = s0; UI.selFleet = sd.sel; renderPanel(); draw(); return;
  }
  UI.drag = { pan: true, x: px, y: py, sx: px, sy: py, ox: UI.view.ox, oy: UI.view.oy, moved: false };
}
function onMove(e) {
  if (!G) return;
  const px = ox(e), py = oy(e);
  const d = UI.drag;
  if (!d) { const s = starAt(px, py); cv.style.cursor = dotAt(px, py) ? 'grab' : s != null ? 'pointer' : 'default'; const by = s != null && starNamed(G.stars[s]) ? starByText(G.stars[s]) : ''; if (cv.title !== by) cv.title = by; return; }
  if (Math.hypot(px - d.sx, py - d.sy) > 4 && !(d.pan && noMousePan())) d.moved = true; // (a click that wobbles still selects)
  d.x = px; d.y = py;
  if (d.pan) { if (d.moved) { UI.view.ox = d.ox + (px - d.sx); UI.view.oy = d.oy + (py - d.sy); draw(); } return; }
  const h = starAt(px, py);
  if (h != null) d.last = h;
  if (h !== UI.hover) { UI.hover = h; if (d.fleet != null) dragTick(d.fleet, h); }
  if (T.dragMove) T.dragMove(d); // (a skin whose map scrolls when a drag comes to its edge: DOS and Windows 2.0)
  draw();
}
// rs.dragTick (iOS 1.2.5 and later, Android; -[FleetMovementMenu updateFleetPath:] 0x1000c90d0): each
// new star the dragged fleet is over, other than its own, plays Sounds item 16, "Next Message" (7001)
function dragTick(fid, s) {
  const k = HO.rules(G).dragTick, f = G.fleets.find(x => x.id === fid);
  if (k && s != null && f && s !== f.star) Sound.play(k);
}
function onUp(e) {
  const d = UI.drag; UI.drag = null;
  if (!G || !d) return;
  const px = ox(e), py = oy(e);
  if (d.pan) {
    if (!d.moved && UI.route) { routeStop(starAt(px, py)); return; }
    if (!d.moved) {
      const s = starAt(px, py);
      // (T.emptyMapClick(): a click on no star; true: the skin answered it and the selection stays: DOS 2.0's click, docs/dos20-findings.md item 3)
      if (s == null && T.emptyMapClick && T.emptyMapClick()) return;
      UI.sel = s; UI.selFleet = null; renderPanel(); draw();
    }
    else if (T.syncView) draw(); // (a skin that scrolls in whole cells settles the view now)
    return;
  }
  if (d.from != null) { UI.hover = null; draw(); return; } // (the line from a star with no fleet to move: let go, nothing)
  const f = G.fleets.find(f => f.id === d.fleet);
  if (!f) return;
  const tgt = starAt(px, py);
  // (T.dropFleet(f, star, { moved, ms, cmd }): a skin's own ending of the drag, true when done)
  if (T.dropFleet && T.dropFleet(f, tgt, { moved: d.moved, ms: performance.now() - d.t, cmd: !!d.cmd })) { UI.hover = null; draw(); renderPanel(); save(); return; }
  if (!d.moved) {
    if (performance.now() - d.t > 700 && f.dest != null) { HO.cancelMove(G, f); Sound.play(4000); }
    draw(); renderPanel(); return;
  }
  if (scrapBlocks(f) && tgt != null && tgt !== f.star) { toast(scrapWords('heap')); HO.cancelMove(G, f); Sound.play(4000); } // (FollowPathDrag @1516d8-151702: the alert, no path, sound 4000)
  else if (tgt == null || tgt === f.star) { if (f.dest != null) { HO.cancelMove(G, f); Sound.play(4000); } }
  else if (turnLock('route')) { draw(); renderPanel(); return; }
  else if (HO.orderMove(G, f, tgt)) {
    Sound.play(4001);
    emptyColonyAlert(f, tgt);
  }
  else if (autoRoute(f, tgt)) { Sound.play(4001); emptyShipNote(f); }
  else if (ownFuelAlert()) {}
  else { rangeBeep(); if (HO.rules(G).fuelAlert === '505') fuelAlert(HO.say(G, HO.DATA.alerts[29]), 'ho5.fuelAlert505'); else if (!(T.outOfRangeAlert && T.outOfRangeAlert(f, tgt))) toast(outOfRange(f, tgt)); } // (T.outOfRangeAlert: a skin's own box, the Amiga's "Hm? Quo vadis?")
  UI.hover = null; draw(); renderPanel(); save();
}
// Plan route…: a clicked (or tapped) star is the next stop
function routeStop(s) {
  const f = G.fleets.find(x => x.id === UI.route.fleet);
  if (s == null || !f) return;
  const prev = UI.route.stops.length ? UI.route.stops[UI.route.stops.length - 1] : f.star;
  if (s !== prev) { if (HO.starDist(G, prev, s) <= HO.fleetMaxRange(G, f)) UI.route.stops.push(s); else toast(`${G.stars[s].name} is too far for one hop.`); }
  renderRouteBar(); draw();
}
function onDbl(e) {
  if (!G) return;
  const s = starAt(ox(e), oy(e));
  if (s == null) return;
  if (T.starDbl && T.starDbl(s)) return; // (a skin's own: the Mac 1.0 skin opens the star's Planet Window, its manual p. 15)
  if (G.stars[s].owner === ME) openBuild(s);
  else { const b = [...G.battles].reverse().find(b => b.star === s && b.sides.includes(ME)); if (b) openBattle(b.id); }
}

// ---------- touch: iOS 1.2.9's gestures, in every skin ----------
// Whenever a finger is used (a pointer event's pointerType 'touch'), the map,
// the fleet lists, the budget bars and the scrolling lists do what the iOS
// game (Spaceward Ho! 1.2.9 for iPhone and iPad, 2017) does with a finger,
// whatever the skin; a mouse and a pen keep the remake's own behaviour, so a
// hybrid laptop has both. Every number is the iOS game's (docs/ios-findings.md,
// "Touch controls"); distances are in points, a CSS pixel here. A gesture
// whose command the ruleset hasn't got is skipped (the satellite's long hold
// needs rs.flagScrap). The long press that explains a control (hover help,
// below) is kept, and given up when the finger moves.
// T.mouseAsTouch (the iOS and Android skins): a mouse (its main button) does what a finger does, the same drags, throws and holds; the wheel still zooms
const isTouch = (e) => !!e && (e.pointerType === 'touch' || (e.pointerType === 'mouse' && !!T.mouseAsTouch && (e.type !== 'pointerdown' || e.button === 0)));
let lastPointer = 'mouse'; // the last pointer pressed anywhere: a double click or a context menu made by a finger is ignored
document.addEventListener('pointerdown', (e) => { lastPointer = isTouch(e) ? 'touch' : (e.pointerType || 'mouse'); }, true);
// a mouse drag on a list or a fleet is not a text selection
document.addEventListener('selectstart', (e) => { if (T.mouseAsTouch && (List.t && List.t.mode || Touch.mode)) e.preventDefault(); }, true);
const TOUCH = {
  TAP: 15,          // a lift after less than this much movement is a tap (CCLayerPanZoom maxTouchDistanceToClick)
  FAR: 5,           // a step from the selected star longer than this is a drag ("moved far", StarNode); here also the whole way
  SLIDE: 30,        // a list follows the finger once it has moved this far (CCMenuAdvanced minimumTouchLengthToSlide)
  HOLD: 500,        // the satellite's long hold, and the selected star's single tap waits this long to deselect (ms)
  DOUBLE: 400, DOUBLE_AT: 30, // two taps this quick and this close are a double tap (iOS's tapCount is UIKit's own, not the game's: the remake's choice)
  KEEP: 6, RECENT: 200, THROW: 0.5, THROW_MS: 3000, // the throw (InertialScroller): last 6 touches, those of the last 0.2 s, speed x 0.5, over 3 s
  PICK: 2200, PICK_MAX: 32768, // a tap picks the nearest star with squared distance <= planetScale x 2,200 and < 32,768 (pickStar:, map units)
};
// the iOS fuel alert (Alert String 30), once (the app state's bit at +0x298)
const FUEL_ALERT = 'Sorry, but that fleet doesn’t have enough fuel to reach the selected destination. You can tell this because of the red fleet line.';
// map scale 1.0 is 40 points to a galaxy unit (the map's content is the
// galaxy's extent x 40 points); a phone zooms to 1.5, a tablet to 2.0 (the
// iPad flag), and out only to the scale that shows the whole galaxy
// iOS's iPad flag is the device's idiom (+[GraphicDefines setup]:
// userInterfaceIdiom == pad); a browser can't ask, so a screen whose short
// side is 600 points or more counts as a tablet (every iPad has 768 or more,
// every iPhone 430 or less: the remake's choice of line between them)
// (the Android skin on a touch screen asks the app's own question: js/skins/android/ui.js HODEVICE)
const isTablet = () => { const d = window.HODEVICE ? window.HODEVICE() : null; return d ? d.pad : Math.min(window.innerWidth, window.innerHeight) >= 600; };
// The planets' scale (-[MapLayer setScale:] 0x10000e590): zoomed in past 1.0 (iPhone) or
// 1.7 (iPad), or 0.1 past the smallest scale if that is larger, a planet is
// drawn 2.0 (iPhone) or 3.0 (iPad) times its map size whatever the zoom;
// below that, from 0.2 (0.6) at the smallest scale up to it, in a line. A
// planet's scale is this over the map's. What a tap picks and the selected
// star's square grow and shrink with it.
// The map's scale 1.0 is T.mapUnit points to one of the page's galaxy units (mapK(): UI.view.s / T.mapUnit pixels to a map point). A skin built
// on the app's map (iOS, Android: T.mapUnit 80, the app's extent being twice the page's units) also gives the app's smallest scale
// (T.minViewScale: CCLayerPanZoom's minScale, the galaxy covering the pan rectangle, in UI.view.s's pixels) and its pixels to a point (T.pointPx):
// the formula then runs on the app's own scales and the result is pixels to a planet point. (29 Nov 2026: with the 40 and the page's fitScale()
// it ran on twice the app's scale and from the wrong smallest one, so an iPad's planets and star names opened at 2.15 where Jake's iOS shot 005
// has 0.74 (a planet 29.6 points, "Vega" 10.7) on his Mac's 1431 x 1073-point screen; the app's numbers give 0.74 there.) Other skins keep 40.
const mapK = () => UI.view.s / (T.mapUnit || 40);
function planetTarget() {
  const pad = isTablet(), px = T.pointPx ? T.pointPx() : 1, unit = (T.mapUnit || 40) * px;
  const low = T.minViewScale && G && mapW ? T.minViewScale(G, mapW, mapH) : fitScale();
  const s = UI.view.s / unit, lo = Math.min(low, UI.view.s) / unit;
  let thr = pad ? 1.7 : 1.0;
  if (lo >= thr) thr = lo + 0.1;
  return px * (s >= thr ? (pad ? 3 : 2) : (pad ? 0.6 : 0.2) + (pad ? 2.4 : 1.8) / (thr - lo) * (s - lo));
}
// What hangs off a planet (the satellite ovals, the fleets' dots, the orders line's start, the round buttons' places) is laid out in the app's points of the
// StarNode, which the planets' scale (planetTarget()) multiplies: 40 points of planet, so about 120 pixels at 3. This page draws the planet itself at planetPx(),
// 52 pixels at most, so with the app's units those things sit far from it (the satellites' ovals three and a half times its width, the dots 105 pixels away).
// The patch (rs.fixes 'planetUnits'; always with a ruleset that is not iOS's or Android's, which have no app original to match) lays them out in the planet's own
// units, planetPx() / 40 a point. markUnit() is the unit of their places and pictures; dotUnit() the unit of a dot's picture, which is never drawn smaller than
// its own 22 pixels (11 points: at the page's pixel size a smaller dot is mush).
const unitsOn = () => !!G && (!/^(ios|android)$/.test(G.rules || '') || HO.fixed(G, 'planetUnits'));
const markUnit = () => unitsOn() ? planetPx() / 40 : planetTarget();
// the fleets' dots drawn as shapes, not as the app's 22 x 22 pixel pictures (rs.fixes 'vectorDots', the skin's T.vectorDot; always with a ruleset that is not iOS's or Android's)
const vectorsOn = () => !!T.vectorDot && !!G && (!/^(ios|android)$/.test(G.rules || '') || HO.fixed(G, 'vectorDots'));
const dotUnit = () => unitsOn() ? Math.max(planetPx() / 40, 2) : planetTarget();
const fitScale = () => G && mapW ? Math.min((mapW - 60) / G.W, (mapH - 90) / G.H) : UI.view.s;
const zoomRange = () => { const lo = Math.min(fitScale(), UI.view.s), hi = Math.max(40 * (isTablet() ? 2 : 1.5), lo); return [lo, hi]; };
// no rubber band: the galaxy (with the fit's margin) never leaves the map:
// when it is wider than the map it covers it, else it stays inside it
function clampView() {
  if (!G) return;
  if (T.clampView) { T.clampView(UI.view, { G, mapW, mapH }); return; } // a skin's own pan rectangle (the iOS app's)
  const v = UI.view, ax = (o, len, view) => len <= view ? Math.min(Math.max(o, 0), view - len) : Math.min(0, Math.max(o, view - len));
  v.ox = ax(v.ox - 30, G.W * v.s + 60, mapW) + 30;
  v.oy = ax(v.oy - 30, G.H * v.s + 60, mapH) + 30;
}
// the star a tap picks (-[MapLayer pickStar:]): the nearest whose squared
// distance in map units (40 to a galaxy unit at scale 1.0) is at most the
// planets' scale x 2,200 and under 32,768, not one gone supernova; on the
// screen that is sqrt(2,200 x planetTarget() x map scale) points
function pickStar(px, py) {
  const k = mapK(), t = planetTarget();
  const r = Math.min(Math.sqrt(TOUCH.PICK * t / k), Math.sqrt(TOUCH.PICK_MAX)) * k;
  let best = null, bd = r * r;
  for (const s of G.stars) {
    const b = ourStarLook(s.id).base; if (b === 'nova12' || b === 'nova18') continue;
    const d = (sx(s.x) - px) ** 2 + (sy(s.y) - py) ** 2;
    if (d <= bd) { bd = d; best = s.id; }
  }
  return best;
}
// only the selected star takes touches of its own: an 80 x 80 square about
// it (StarNode ourTouch:, -40 to +40 in the star's own units, which the
// planets' scale sizes), so 40 x planetTarget() points each way; where the
// galaxy is crowded, a touch nearer another star is the map's (the remake's
// choice: a far-out map would otherwise hide the selected star's
// neighbours under its square)
function onSelected(px, py) {
  if (!G || UI.sel == null || !G.stars[UI.sel]) return false;
  const s = G.stars[UI.sel], h = 40 * planetTarget();
  if (Math.abs(sx(s.x) - px) > h || Math.abs(sy(s.y) - py) > h) return false;
  const n = pickStar(px, py);
  return n == null || n === UI.sel;
}
// the double-tap count, as iOS's tapCount: a tap soon after another, near it
function tapCount(x, y, where) {
  const now = performance.now(), l = Touch.lastTap;
  const n = l && l.where === where && now - l.t < TOUCH.DOUBLE && Math.hypot(x - l.x, y - l.y) < TOUCH.DOUBLE_AT ? l.n + 1 : 1;
  Touch.lastTap = { x, y, t: now, n, where };
  return n;
}
// Double tap on the selected star (-[MapLayer showBuildShips]): Build Ships
// at your colony; elsewhere, the replay of a battle you were in there
function starDoubleTap(sid) {
  if (sid == null) return;
  if (T.starDbl && T.starDbl(sid)) return; // (a skin's own, as onDbl's)
  if (G.stars[sid].owner === ME && !G.over) { openBuild(sid); return; }
  const b = [...G.battles].reverse().find(b => b.star === sid && b.sides.includes(ME));
  if (b) openBattle(b.id);
}
const Touch = {
  pts: new Map(), mode: null, lastTap: null, fling: 0, deselect: 0,
  stopFling() { if (this.fling) cancelAnimationFrame(this.fling); this.fling = 0; },
  // the map (CCLayerPanZoom in "sheet" mode: one finger pans, two pinch)
  mapDown(e) {
    if (!G) return;
    this.stopFling(); tipHide();
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    const x = ox(e), y = oy(e);
    this.pts.set(e.pointerId, { x, y });
    if (this.pts.size === 2) { // a pinch is never a tap
      const [a, b] = [...this.pts.values()], v = UI.view, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      this.mode = 'pinch'; this.d0 = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)); this.s0 = v.s;
      this.wx = (mx - v.ox) / v.s; this.wy = (my - v.oy) / v.s;
      if (UI.ruler) { UI.ruler = null; draw(); }
      return;
    }
    if (this.pts.size > 2) return;
    this.dist = 0; this.last = { x, y }; this.hist = [{ x, y, t: performance.now() }];
    if (!UI.route && onSelected(x, y)) { // StarNode ccTouchBegan: cancels a pending single tap
      clearTimeout(this.deselect); this.mode = 'star'; this.far = false; this.rulerTo = null;
    } else this.mode = 'pan';
  },
  mapMove(e) {
    if (!G || !this.pts.has(e.pointerId)) return;
    const x = ox(e), y = oy(e), p = this.pts.get(e.pointerId);
    p.x = x; p.y = y;
    if (this.mode === 'pinch') {
      if (this.pts.size < 2) return;
      const [a, b] = [...this.pts.values()], v = UI.view, [lo, hi] = zoomRange();
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const pf = Math.hypot(a.x - b.x, a.y - b.y) / this.d0;
      // (a skin's own zoom levels: a level for each 0.35 of the pinch's log, about a 40% spread, so the levels don't flicker under the fingers)
      v.s = freeOn() ? (() => { const [l2, h2] = levelRange(this.s0); return Math.max(l2, Math.min(h2, this.s0 * pf)); })() : steppedZoom(this.s0) ? (Math.abs(Math.log(pf)) < 0.35 ? this.s0 : T.zoomTo(this.s0, Math.exp(Math.trunc(Math.log(pf) / 0.35) * 0.35))) : T.zoomTo ? T.zoomTo(this.s0, pf) : Math.max(lo, Math.min(hi, this.s0 * pf));
      v.ox = mx - this.wx * v.s; v.oy = my - this.wy * v.s; // about the fingers' midpoint, panning with it
      clampView(); draw(); return;
    }
    const dx = x - this.last.x, dy = y - this.last.y, step = Math.hypot(dx, dy);
    this.last = { x, y }; this.dist += step;
    if (this.mode === 'pan') {
      UI.view.ox += dx; UI.view.oy += dy; clampView();
      this.hist.push({ x, y, t: performance.now() }); if (this.hist.length > TOUCH.KEEP) this.hist.shift();
      draw();
    } else if (this.mode === 'star') { // the map stays; a ruler to the star under the finger
      if (step > TOUCH.FAR || Math.hypot(x - this.hist[0].x, y - this.hist[0].y) > TOUCH.FAR) this.far = true; // (a slow drag too: the remake's)
      if (!this.far) return;
      const s = pickStar(x, y);
      if (s !== this.rulerTo) { this.rulerTo = s; UI.ruler = s != null && s !== UI.sel ? { from: UI.sel, to: s } : null; draw(); }
    }
  },
  mapUp(e) {
    if (!G || !this.pts.has(e.pointerId)) return;
    const x = ox(e), y = oy(e), mode = this.mode;
    this.pts.delete(e.pointerId);
    if (mode === 'pinch') { // the finger left goes on panning, never a tap
      this.lastTap = null;
      if (this.pts.size === 1) { const r = [...this.pts.values()][0]; this.mode = 'pan'; this.dist = Infinity; this.last = { x: r.x, y: r.y }; this.hist = [{ x: r.x, y: r.y, t: performance.now() }]; }
      else if (!this.pts.size) this.mode = null;
      return;
    }
    if (this.pts.size) return;
    this.mode = null;
    if (mode === 'pan') {
      if (this.dist < TOUCH.TAP) this.mapTap(x, y, tapCount(x, y, 'map'));
      else { this.lastTap = null; this.throw(); if (!this.fling && T.syncView) draw(); } // a touch that moved breaks a run of taps (UIKit's tapCount)
    } else if (mode === 'star') {
      if (UI.ruler) { UI.ruler = null; draw(); }
      if (this.far) { this.lastTap = null; return; }
      if (tapCount(x, y, 'map') === 2) { clearTimeout(this.deselect); starDoubleTap(UI.sel); return; }
      const sid = UI.sel; // a single tap deselects the star after 0.5 s, unless a second tap comes first
      this.deselect = setTimeout(guard(() => { if (G && UI.sel === sid) { UI.sel = null; UI.selFleet = null; renderPanel(); draw(); } }), TOUCH.HOLD);
    }
  },
  mapCancel(e) { this.pts.delete(e.pointerId); if (!this.pts.size) this.mode = null; if (UI.ruler) { UI.ruler = null; draw(); } },
  // a tap (-[MapLayer layerPanZoom:clickedAtPoint:tapCount:]): a star near it
  // becomes the selected one and the map doesn't move; a tap away from the
  // stars, or a double tap, does nothing
  mapTap(x, y, n) {
    if (UI.route) { routeStop(pickStar(x, y)); return; } // Plan route…: the remake's own, by tap as by click
    if (n === 2) return;
    const s = pickStar(x, y);
    if (s == null) { if (T.emptyMapClick) T.emptyMapClick(); return; } // (a skin's answer to a click on no star: the tap gives the same)
    clearTimeout(this.deselect);
    UI.sel = s; UI.selFleet = null; renderPanel(); draw();
  },
  // the throw (InertialScroller touchEnded:node:)
  throw() {
    const now = performance.now(), h = this.hist.filter(p => now - p.t <= TOUCH.RECENT);
    if (h.length < 2) return;
    const a = h[0], b = h[h.length - 1], d = Math.hypot(b.x - a.x, b.y - a.y);
    if (d <= 5) return;
    const dt = (b.t - a.t) / 1000, k = dt > 0 ? TOUCH.THROW / dt : 5;
    const cw = G.W * UI.view.s / 2, ch = G.H * UI.view.s / 2;
    const mx = Math.max(-cw, Math.min(cw, (b.x - a.x) * k)), my = Math.max(-ch, Math.min(ch, (b.y - a.y) * k));
    const t0 = performance.now();
    let done = 0;
    const step = () => {
      if (!G) { this.fling = 0; return; }
      const t = Math.min(1, (performance.now() - t0) / TOUCH.THROW_MS), f = t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); // CCEaseExponentialOut
      UI.view.ox += mx * (f - done); UI.view.oy += my * (f - done); done = f;
      clampView(); draw();
      this.fling = t < 1 ? requestAnimationFrame(step) : 0;
      if (!this.fling && T.syncView) draw();
    };
    this.fling = requestAnimationFrame(step);
  },
};
// The planet panel's lists, the windows' lists and the menus (CCMenuAdvanced,
// CCScrollLayer): a finger on an item doesn't scroll at once; once it has
// moved 30 points the list follows it (and the item isn't chosen), and keeps
// going a little when let go. In the fleets at a star, a fleet of yours dragged
// out of the list is picked up and dropped on a star to send it
// (FleetMovementMenu); a double tap on the list opens the fleet's Split (the
// remake's Organize Fleets); holding one of your satellites for 0.5 s marks it
// for scrapping or unmarks it (SatelliteMenu), with a ruleset that marks.
const SLIDERS = '#panel, .wbody, .dropdown, .lb, .starmenu, .ios-sgl, .ios-fdl';
const List = { t: null };
document.addEventListener('pointerdown', guard((e) => {
  if (!isTouch(e) || !e.isPrimary) return;
  List.stopSpin();
  const box = e.target.closest && e.target.closest(SLIDERS);
  if (!box || e.target.closest('.track, input[type=range], input[type=text], input[type=number], input:not([type]), textarea, select')) { List.t = null; return; }
  const row = e.target.closest('.frow'), f = row && G && G.fleets.find(x => x.id === +row.dataset.fleet);
  const t = List.t = { x: e.clientX, y: e.clientY, box, scroller: scrollerOf(e.target), mode: null, hist: [], row, f: null, sat: null, fleets: row && row.closest('.fleets') };
  if (f && f.owner === ME && !G.over && !row.dataset.inbound) {
    if (!f.sat) t.f = f;
    else if (marksScrap()) t.hold = setTimeout(guard(() => { if (List.t === t && !t.mode) { t.mode = 'held'; toggleScrapFleet(f); } }), TOUCH.HOLD);
  }
}));
document.addEventListener('pointermove', guard((e) => {
  const t = List.t;
  if (!isTouch(e) || !t || !e.isPrimary) return;
  const dx = e.clientX - t.x, dy = e.clientY - t.y;
  if (Math.hypot(dx, dy) > 10) { clearTimeout(Tip.timer); clearTimeout(t.hold); }
  if (t.mode === 'drag') { List.dragTo(e.clientX, e.clientY); return; }
  if (t.mode === 'held') return;
  if ((!t.mode || t.mode === 'slide') && t.f && t.fleets) { // out of the fleet list (sliding it or not): picked up
    const r = t.fleets.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { List.pickUp(t, e.clientX, e.clientY); return; }
  }
  if (!t.mode && Math.hypot(dx, dy) >= TOUCH.SLIDE && t.scroller) { t.mode = 'slide'; t.y0 = e.clientY; t.x0 = e.clientX; t.st = t.scroller.scrollTop; t.sl = t.scroller.scrollLeft; tipHide(); }
  if (t.mode === 'slide') {
    t.scroller.scrollTop = t.st - (e.clientY - t.y0);
    if (t.scroller.scrollWidth > t.scroller.clientWidth) t.scroller.scrollLeft = t.sl - (e.clientX - t.x0);
    t.hist.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (t.hist.length > TOUCH.KEEP) t.hist.shift();
  }
}));
const listEnd = guard((e) => {
  const t = List.t;
  if (!isTouch(e) || !t || !e.isPrimary) return;
  List.t = null; clearTimeout(t.hold);
  if (t.mode === 'drag') { List.drop(e.type === 'pointerup' ? e : null); List.noClick(); return; }
  if (t.mode === 'held') { List.noClick(); return; }
  if (t.mode === 'slide') { List.noClick(); if (e.type === 'pointerup') { if (t.fleets || T.flingLists) List.fling(t); else List.spin(t); } return; }
  // a double tap on the fleets at a star (tapCount 2 in FleetMovementMenu):
  // Organize Fleets (+[OrganizeFleetsLayer dialog]) with a ruleset that has
  // it, else that fleet's Split
  if (e.type === 'pointerup' && t.fleets && tapCount(e.clientX, e.clientY, 'fleets') === 2) {
    const at = document.elementFromPoint(e.clientX, e.clientY), row = at && at.closest('.frow');
    const f = row && G && G.fleets.find(x => x.id === +row.dataset.fleet);
    const sid = f ? f.star : UI.sel;
    if (organizeStyle() && sid != null && !(row && row.dataset.inbound)) { List.noClick(); openOrganize(sid); }
    else if (f && f.owner === ME && !f.sat && !G.over && !row.dataset.inbound && HO.fleetCount(f) > 1) { List.noClick(); openSplit(f); }
  }
});
document.addEventListener('pointerup', listEnd);
document.addEventListener('pointercancel', listEnd);
// after a slide, a drag or a hold, the lift chooses nothing
document.addEventListener('click', (e) => { if (List.quiet && performance.now() - List.quiet < 400) { e.stopPropagation(); e.preventDefault(); List.quiet = 0; } }, true);
Object.assign(List, {
  noClick() { this.quiet = performance.now(); },
  // the throw after a slide (CCScrollLayer: half the last step's speed, x 0.95 every 0.02 s)
  spin(t) {
    const now = performance.now(), h = t.hist.filter(p => now - p.t <= TOUCH.RECENT);
    if (h.length < 2) return;
    let v = (h[h.length - 1].y - h[0].y) / Math.max(1, h[h.length - 1].t - h[0].t) * 20 / 2; // points per 0.02 s tick
    const sc = t.scroller, tick = () => { sc.scrollTop -= v; v *= 0.95; if (Math.abs(v) > 0.3) this.spinT = setTimeout(tick, 20); };
    this.spinT = setTimeout(tick, 20);
  },
  // the fleet list's own throw (FleetMovementMenu is a CCInertialMenu, whose
  // InertialScroller is the map's: the touches of the last 0.2 s, if they
  // cover more than 5 points, carry the list on by half their speed, at most
  // half its length, easing out over 3 s; a new touch stops it)
  fling(t) {
    const now = performance.now(), h = t.hist.filter(p => now - p.t <= TOUCH.RECENT);
    if (h.length < 2) return;
    let path = 0; for (let i = 1; i < h.length; i++) path += Math.hypot(h[i].x - h[i - 1].x, h[i].y - h[i - 1].y);
    if (path <= 5) return;
    const a = h[0], b = h[h.length - 1], dt = (b.t - a.t) / 1000, k = dt > 0 ? TOUCH.THROW / dt : 5;
    const sc = t.scroller, half = sc.scrollHeight / 2, my = Math.max(-half, Math.min(half, -(b.y - a.y) * k));
    const y0 = sc.scrollTop, t0 = performance.now();
    const step = () => {
      const u = Math.min(1, (performance.now() - t0) / TOUCH.THROW_MS), f = u >= 1 ? 1 : 1 - Math.pow(2, -10 * u); // CCEaseExponentialOut
      sc.scrollTop = y0 + my * f;
      this.flingT = u < 1 ? requestAnimationFrame(step) : 0;
    };
    this.flingT = requestAnimationFrame(step);
  },
  stopSpin() { clearTimeout(this.spinT); if (this.flingT) cancelAnimationFrame(this.flingT); this.flingT = 0; },
  // picked up (-[FleetMovementMenu ccTouchMoved:withEvent:]): the ship
  // follows the finger, drawn above it so the finger doesn't hide it
  pickUp(t, x, y) {
    t.mode = 'drag'; tipHide();
    const d = HO.fleetDesigns(G, t.f)[0];
    t.sprite = (T.dragShip && T.dragShip(t.f)) || (d ? shipImgEl(d, 30, t.f.owner) : el('span'));
    t.sprite.classList.add('touchdrag');
    document.body.append(t.sprite);
    UI.selFleet = t.f.id; UI.sel = t.f.star;
    UI.drag = { fleet: t.f.id, x: 0, y: 0, moved: true, touch: true };
    // fleetDraggingChanged: 1: the planet's buttons hide (PlanetButtons
    // fleetDragging: 0x1000c3e10), and on an iPad the star's information
    // (StarInfoLayer fleetDragging: 0x10001a000, only with the iPad flag)
    document.documentElement.classList.add('fleetdrag');
    document.documentElement.classList.toggle('fleetdrag-pad', isTablet());
    this.dragTo(x, y);
  },
  // the route to the star under the finger, with the "Next Message" sound for
  // every new star other than the fleet's own (updateFleetPath:)
  dragTo(x, y) {
    const t = this.t; if (!t || !UI.drag) return;
    t.sprite.style.left = x + 'px'; t.sprite.style.top = (T.dragShip ? y - 1.5 * (t.sprite.offsetHeight || 30) : y - (t.sprite.offsetHeight || 30) - 8) + 'px'; // (the app's ship: its middle one height above the finger)
    const r = cv.getBoundingClientRect(), px = (x - r.left) / mapPx()[0], py = (y - r.top) / mapPx()[1];
    const inMap = px >= 0 && py >= 0 && px <= mapW && py <= mapH;
    const s = inMap ? pickStar(px, py) : null;
    UI.drag.x = px; UI.drag.y = py;
    if (s !== UI.hover) { UI.hover = s; dragTick(t.f.id, s); }
    draw();
  },
  // dropped (-[FleetMovementMenu ccTouchEnded:withEvent:], moveFleet): on a
  // star, the fleet is sent there; back on its own star, it stays; over empty
  // space, nothing
  drop(e) {
    const t = this.t || {}, f = UI.drag && G && G.fleets.find(x => x.id === UI.drag.fleet), tgt = e ? UI.hover : null;
    document.querySelectorAll('.touchdrag').forEach(n => n.remove());
    document.documentElement.classList.remove('fleetdrag', 'fleetdrag-pad'); // fleetDraggingChanged: 0
    UI.drag = null; UI.hover = null;
    if (f && tgt != null) {
      if (scrapBlocks(f) && tgt !== f.star) { toast(scrapWords('heap')); HO.cancelMove(G, f); Sound.play(4000); }
      else if (tgt === f.star) { if (f.dest != null) { HO.cancelMove(G, f); Sound.play(4000); } }
      else if (turnLock('route')) {}
      else if (HO.orderMove(G, f, tgt)) { Sound.play(4001); emptyColonyAlert(f, tgt); }
      else if (autoRoute(f, tgt)) { Sound.play(4001); emptyShipNote(f); }
      else if (ownFuelAlert()) {} // (the ruleset's own alert, as the mouse's drag: Crossover 59)
      else { rangeBeep(); if (!(T.outOfRangeAlert && T.outOfRangeAlert(f, tgt))) fuelAlert(); } // (a skin's own box, as the mouse's drag has it)
      save();
    }
    renderPanel(); draw();
  },
});
List.t = null;
// rs.fuelAlert '505' (FUN_1008c5f0: Alert String 30, shown once, then the drag just gives no orders;
// the preference bit 1 at +0x290): the mouse drag shows it the first time and says nothing after
// (T.quietRange(): the program says nothing as it refuses a drag, 3.0.1's and 4.0.5's FollowPathDrag)
// (1.2: ALRT 3330 the first time in a session, FollowPathDrag's flag at A5-0x34a; no sound). True: the ruleset has its own words, whether or not they show this time
function ownFuelAlert() {
  const aw = alertWords('fuel'); if (!aw) return false;
  if (!UI.fuelOnce) { UI.fuelOnce = true; alertOver(aw, (G.opts && G.opts.lang) || HO.ownLanguage(HO.ownRules(G))); }
  return true;
}
// (1.2's FollowPathDrag @c69d6: an empty colony ship sent away from your colony to a star not yours: ALRT 3300)
function emptyColonyAlert(f, tgt) {
  emptyShipNote(f);
  const aw = alertWords('emptyColony'), from = G.stars[f.star];
  if (aw && from && from.owner === ME && G.stars[tgt].owner !== ME && !(f.colonists > 0) && HO.fleetDesigns(G, f).some(d => d.type === 'colony')) alertOver(aw, (G.opts && G.opts.lang) || HO.ownLanguage(HO.ownRules(G)));
}
// (the 5 group's patch, `emptyColony`: the same words 3.0.1 and 4.0.5 have, and how to fill the ship here; not for a trip that calls at a colony of yours, nor from one being evacuated.)
function emptyShipNote(f) {
  if (!HO.fixed(G, 'emptyColony') || f.dest == null || f.colonists > 0 || !HO.fleetHas(G, f, 'colony') || [f.dest, ...(f.path || [])].some(i => G.stars[i].owner === ME)) return;
  const s = G.stars[f.star], own = s.owner === ME; if (own && s.abandon301) return;
  let stays = own; if (own) { const H = JSON.parse(JSON.stringify(G)), q = H.players[ME]; q.inbox = []; HO.rules(H).payNow(H, q); stays = H.stars[s.id].owner === ME; }
  const t = ['There are no colonists aboard that colony ship.'].map(x => tl(x)).concat(!own ? (HO.colonies(G, ME).length ? [tl('Send the fleet to one of your colonies.')] : [])
    : stays ? [tl('To refill it, wait one turn or evacuate %s.', s.name)] : [tl('There isn’t enough money to support %s, so next turn nobody will be left there to come aboard.', s.name), tl('Evacuate %s now, and its people come aboard.', s.name)]);
  // (a question, so a mistake costs one click: Cancel, or the box put away, and the fleet stays; the order stands again only on OK. T.ask: a look's own question box; Jake, 31 Dec 2026)
  t.push(tl('Send it anyway?'));
  const dest = f.dest, path = f.path; HO.cancelMove(G, f);
  const send = () => { if (!G.fleets.includes(f) || f.star !== s.id) return; f.dest = dest; f.path = path; renderPanel(); draw(); save(); };
  if (!(T.ask && T.ask(t.join(' '), send))) confirmBox(t.join(' '), send);
}
function rangeBeep() { if (!(T.quietRange && T.quietRange())) Sound.play(7016); }
function fuelAlert(text, key) {
  key = key || 'ho5.fuelAlert';
  let seen = false; try { seen = localStorage.getItem(key) === '1'; localStorage.setItem(key, '1'); } catch (e) {}
  if (!seen && T.notice && T.notice(text || FUEL_ALERT)) return;
  if (!seen) modal('Not enough fuel', el('div', null, el('p', null, text || FUEL_ALERT), el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'OK'))), { cls: 'small alert' });
}
// the nearest box that scrolls (else the page)
function scrollerOf(n) {
  for (let e = n; e && e !== document.body; e = e.parentElement) {
    const st = getComputedStyle(e);
    if (/(auto|scroll)/.test(st.overflowY + st.overflowX) && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) return e;
  }
  return document.scrollingElement;
}

// ---------- left panel ----------
// A bar chart (budget, technology). Rule controls follow the ruleset, never
// the skin: opts.scale is the ruleset's scale for this kind of bar
// (HO.barScale: rs.barScale, engine BAR_SCALES), used for drawing it and for
// where a mouse, a pen or a finger puts it; opts.locked is the ruleset's
// rs.barLocked answer for it: its words, drawn in the bar's place, and
// whether it can be dragged (`free`), a click opening Dip Into Savings
// (`dip`) or doing nothing (`silent`) instead of the beep. A finger stays on
// the bar's row while it drags (HoBarLayer ccTouchMoved:, iOS).
// opts.vertical: the bar stands up (the Amiga's Technik Ausgaben), filled
// from the bottom, and the pointer's height sets it.
function bar(label, val, max, onSet, opts) {
  opts = opts || {};
  const sc = opts.scale || HO.BAR_SCALES.linear, lk = opts.locked || null, refuse = !!lk && !lk.free;
  const track = el('div', { class: 'track' + (lk ? ' locked' : '') + (opts.vertical ? ' vert' : ''), 'aria-orientation': opts.vertical ? 'vertical' : null, role: 'slider', tabindex: 0, 'data-key': opts.key != null ? String(opts.key) : null, 'aria-label': label, 'aria-valuenow': Math.round(val / max * 100), 'aria-disabled': refuse ? 'true' : null, title: lk && lk.text ? lk.text : null });
  const fill = el('div', { class: 'fill' + (opts.cls ? ' ' + opts.cls : '') });
  fill._vert = !!opts.vertical;
  track._v = max > 0 ? Math.min(1, val / max) : 0;
  setFill(fill, track._v, sc);
  track.append(fill);
  // 5.0.5's grid (FUN_1008aff0): ten lines at 100 ... 1,000 per mille on the bar's scale,
  // each a black tick 3 pixels long at the top, the rest of the line a faint blend
  // opts.grid is the ruleset's rs.barGrid: n lines, tick pixels long; line: faint through the bar;
  // above: the older versions' ticks sit on the heading strip's rule (2 pixels above the first bar), none through the bars;
  // color: the line drawn solid in that colour, tech: the technology bars too (the Palm's)
  if (opts.grid) { const g = opts.grid; for (let k = 1; k <= g.n; k++) track.append(el('i', { class: 'grid' + (g.line ? '' : ' tickonly') + (g.above ? ' above' : ''), style: `left:${barWidth(k / g.n, sc)};--tick:${g.tick}px` + (g.color ? `;background:${g.color}` : '') })); }
  if (lk && lk.text) track.append(el('span', { class: 'locktext' }, lk.text));
  const set = (ev, moved) => {
    const r = track.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, opts.vertical ? (r.bottom - ev.clientY) / r.height : (ev.clientX - r.left) / r.width));
    const bp = HO.rules(G).barPixels, whole = opts.act === 'budget' ? HO.rules(G).dragShare : opts.act === 'tech' && bp && typeof bp === 'object';
    // (5.0.5 and the Palm take a step each time the mouse or the pen goes to another of their pixels, across or down; a page's pointer moves in parts of one. The rounding makes a step more matter)
    if (whole && bp && typeof bp === 'object' && !bp.every) { const n = (bp.look && T.barPoints && T.barPoints()) || (opts.act === 'tech' ? bp.tech : bp.budget), at = Math.floor(x * n + 1e-6) + ' ' + Math.floor((ev.clientY - r.top) * n / (r.width || 1)); if (moved && at === track._px) return; track._px = at; }
    const f = whole ? HO.barDragPm(G, sc, x, opts.act, T.barPoints && T.barPoints()) / 1000 : sc.toValue(x) / 1000; // (in the program's own whole pixels: rs.barPixels)
    track._v = f; setFill(fill, f, sc);
    onSet(f, false);
  };
  // a locked bar refuses the drag: the version's beep (5.0.5 SysBeep, 3.0.1
  // and 4.0.5 PlaySound / MessageBeep), or Dip Into Savings, or nothing
  const refused = () => { if (lk.dip) openDip(); else if (!lk.silent) beep(); };
  track.addEventListener('pointerdown', guard((ev) => {
    if (opts.act && turnLock(opts.act)) return; // (online, after End Turn: rs.turnEnded)
    if (refuse) { refused(); return; }
    track.setPointerCapture(ev.pointerId); set(ev); track._drag = true;
  }));
  track.addEventListener('pointermove', guard((ev) => {
    if (!track._drag) return;
    if (isTouch(ev) && !opts.vertical) { const r = track.parentElement.getBoundingClientRect(), sl = document.documentElement.classList.contains('skin-ios') ? r.height : 0; if (ev.clientY < r.top - sl || ev.clientY > r.bottom + sl) return; } // the iOS box of a dragged bar is one bar height taller each way (BarMenuItem isTouched:begin: 0x100010ec0)
    set(ev, true);
  }));
  track.addEventListener('pointerup', guard((ev) => { if (!track._drag) return; track._drag = false; onSet(null, true); }));
  track.addEventListener('pointercancel', guard((ev) => { if (track._drag) { track._drag = false; onSet(null, true); } }));
  track.addEventListener('keydown', (ev) => {
    const up = ev.key === 'ArrowRight' || ev.key === 'ArrowUp';
    if (!up && ev.key !== 'ArrowLeft' && ev.key !== 'ArrowDown') return;
    ev.preventDefault();
    if (opts.act && turnLock(opts.act)) return;
    if (refuse) { refused(); return; }
    // a step of 5% of the bar's length, on its own scale
    const x = Math.max(0, Math.min(1, sc.toX((track._v || 0) * 1000) + (up ? 0.05 : -0.05)));
    const f = sc.toValue(x) / 1000;
    track._v = f; setFill(fill, f, sc); onSet(f, false); onSet(null, true);
  });
  return el('div', { class: 'barrow' + (opts.rowCls ? ' ' + opts.rowCls : ''), 'data-help': opts.help || null },
    el('span', { class: 'blabel', title: opts.title || label }, label),
    track,
    el('span', { class: 'bval' }, opts.right || ''));
}
// a share's length on the bar's scale (engine BAR_SCALES: the log scale's
// GetHPercBarAmt, or the share itself)
const barWidth = (f, sc) => (sc || HO.BAR_SCALES.linear).toX(f * 1000) * 100 + '%';
// a bar's fill: its width, or its height when the bar stands up
// (fill._px: a skin's own length in whole pixels, the program's rounding: the DOS skin's budget bars, js/skins/dos/ui.js panelDos;
// the Amiga skin's Technik Ausgaben, js/skins/amiga/ui.js techWin)
const setFill = (fill, f, sc) => { if (fill.parentElement && fill.parentElement.classList.contains('vert') || fill._vert) fill.style.height = fill._px ? fill._px(f, sc) : barWidth(f, sc); else fill.style.width = fill._px ? fill._px(f, sc) : barWidth(f, sc); };
// The budget bars' scale switch (rs.barScale.toggle: Mac 1.2 to 3.0.1, DOS
// 2.0): a click on the strip above the bars flips the setup's scale, kept
// with the player's other settings (the original kept it in its setup file),
// one for each ruleset.
const barPickKey = () => 'ho5.barScale.' + G.rules;
function barPick() { try { return localStorage.getItem(barPickKey()); } catch (e) { return null; } }
function flipBarScale() {
  const now = HO.barScale(G, 'budget', barPick()).id;
  try { localStorage.setItem(barPickKey(), now === 'log' ? 'linear' : 'log'); } catch (e) {}
  renderPanel();
}
// the system beep a locked bar gives (no sound file: a short square wave)
let beepCtx = null;
function beep() {
  if (!Sound.on) return;
  try {
    beepCtx = beepCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = beepCtx.createOscillator(), g = beepCtx.createGain();
    o.type = 'square'; o.frequency.value = 880; g.gain.value = 0.06;
    o.connect(g); g.connect(beepCtx.destination); o.start(); o.stop(beepCtx.currentTime + 0.12);
  } catch (e) {}
}
// proportional budget setter: entries [{key, get, set}]
function setShare(entries, idx, f) {
  // f is the new fraction (0..1) for entries[idx]; others scale to fill 1-f
  const others = entries.filter((_, i) => i !== idx);
  const otot = others.reduce((a, e) => a + e.get(), 0);
  entries[idx].set(f);
  for (const e of others) e.set(otot > 0 ? e.get() / otot * (1 - f) : (1 - f) / others.length);
}
// A ruleset may drag the budget bars its own way: rs.dragShare(G, player,
// slot, newPerMille), where slot is 'tech', 'savings' or a colony's star id
// and newPerMille the dragged bar's new share (0-1000, whole). It is called
// at every move of the drag with the shares as the last move left them, as
// every original's drag loop does (1.2 DoHBarClick @c1002, 2.0 FUN_1010_155c,
// 3.0.1 DoHBarClick @d18a0, 4.0.5 FUN_0045c6dc, 5.0.5 FUN_1008a7a0, the Palm
// FUN_00049496, iOS -[HoBarLayer handleTouch]; until 14 Dec 2026 the remake
// replayed every move from the shares as the drag began), and either returns the new shares in per mille,
// { tech, savings, col: { [starId]: pm } } (any left out stay as they are),
// or sets player.budget itself (shares as fractions of 1) and returns
// nothing. With it, the bars are not scaled to add up to exactly 1 (the
// rules keep whole per mille, and a total near 1,000 is left alone). 2.0:
// the others move in proportion, with a floor of 0 (FUN_1010_1303 sets every
// slot's least share to 0 for the drag; FUN_1010_179a); 1.2: the same
// (DoHBarClick @c1002). Only a new colony's first share uses the least-share
// floor, and not in a drag. Without it, the others are scaled in proportion.
function dragBudget(p, key, f) {
  const b = p.budget;
  const r = HO.rules(G).dragShare(G, p, key, Math.max(0, Math.min(1000, Math.round(f * 1000))));
  if (!r) return;
  if (r.tech != null) b.tech = r.tech / 1000;
  if (r.savings != null) b.savings = r.savings / 1000;
  for (const k in r.col || {}) b.col[k] = r.col[k] / 1000;
}
// A research bar dragged to a share (per mille), for the skins' own Tech Spending windows: the ruleset's own drag (rs.dragTech), or, for one without it (Claude's, Gemini's), the others in
// proportion, as in the panel (until 26 Dec 2026 those windows threw an error with such rules)
function dragTech(p, key, pm) {
  const own = HO.rules(G).dragTech; if (own) return own(G, p, key, pm);
  const ents = HO.TECHS.filter(k => !(k === 'radical' && HO.feature(G, 'noRadical'))).map(k => ({ key: k, get: () => p.talloc[k] || 0, set: (v) => { p.talloc[k] = v; } })), t = ents.reduce((a, e) => a + e.get(), 0) || 1;
  ents.forEach(e => e.set(e.get() / t)); setShare(ents, ents.findIndex(e => e.key === key), Math.max(0, Math.min(1, pm / 1000)));
}
function budgetEntries() {
  const p = me(), b = p.budget;
  const norm = () => { let t = b.tech + b.savings; for (const k in b.col) t += b.col[k]; return t || 1; };
  const n = HO.rules(G).dragShare ? 1 : norm();
  if (n !== 1) { b.tech /= n; b.savings /= n; for (const k in b.col) b.col[k] /= n; }
  const list = [
    { key: 'tech', label: 'Tech', get: () => b.tech, set: (v) => b.tech = v },
    { key: 'savings', label: 'Savings', get: () => b.savings, set: (v) => b.savings = v },
  ];
  // T.colonyList: a skin that lists the colonies in the game's own colony list (the ruleset's colSlots), as the iOS app's bars do; else by star
  const RSc = HO.rules(G), cl = T.colonyList && RSc.colSlots ? RSc.colSlots(G, p).filter(id => G.stars[id] && G.stars[id].owner === ME) : null;
  const cols = cl ? cl.map(id => G.stars[id]).concat(HO.colonies(G, ME).filter(s => !cl.includes(s.id))) : HO.colonies(G, ME);
  for (const s of cols) list.push({ key: s.id, label: s.name, star: s.id, get: () => b.col[s.id] || 0, set: (v) => b.col[s.id] = v });
  return list;
}
// The map for a screen reader (the remake's own, 25 Dec 2026, the private repo's CROSSOVER.md item 31): the map is a picture, so what it shows is said in words,
// in the interface's language, out of sight. #mapsum: how many planets there are and whose (read with the map); #mapsay: the planet or the fleet of yours just
// selected. Only what the player knows of it (HO.know) and the map or the panel shows: another player's fleets are not said. The reports are read out by #msg.
const SAID = { G: null, me: null, star: null, fleet: null };
function mapSay() {
  if (!G || !me()) return;
  const box = (id, a) => $('#' + id) || document.body.appendChild(el('div', Object.assign({ id, translate: 'no', style: 'position:absolute;left:0;top:0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap' }, a)));
  const sum = box('mapsum'), say = box('mapsay', { role: 'status' }), put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  if (document.querySelector('#handover:not([hidden])')) { put(sum, ''); put(say, ''); SAID.G = null; return; } // (two people at one page: nothing of the next one's before they come)
  const p = me(), S = G.stars, sensed = HO.rules(G).sensedOwner;
  // whose a planet is, as far as the map shows it (starLook): 'nova', 'me', a player's number, 'none', 'battle', 'unknown'
  const whose = (s) => { const k = HO.know(G, p, s.id); return novaLook(s.owner === ME ? s : k) ? 'nova' : s.owner === ME ? 'me' : (k.explored || sensed) && k.owner >= 0 && k.owner !== ME && G.players[k.owner] ? k.owner : k.explored ? 'none' : (sensed ? k.by505 : k.battleOnly) ? 'battle' : 'unknown'; };
  const w = S.map(whose), n = (f) => w.filter(f).length;
  put(sum, tl('Planets: %1$d. Yours: %2$d. Other players’: %3$d. Unexplored: %4$d.', S.length, n(x => x === 'me'), n(x => typeof x === 'number'), n(x => x === 'unknown' || x === 'battle')));
  const f = UI.selFleet != null && G.fleets.find(x => x.id === UI.selFleet && x.owner === ME), was = SAID.G === G && SAID.me === ME ? SAID : {}, out = [];
  if (UI.sel != null && S[UI.sel] && was.star !== UI.sel) {
    const s = S[UI.sel], k = HO.know(G, p, s.id), o = w[UI.sel], src = s.owner === ME ? s : k;
    out.push(o === 'nova' ? tl('%s. Gone nova.', s.name) : o === 'me' ? tl('%s. Yours.', s.name) : typeof o === 'number' ? tl('%1$s. Held by %2$s.', s.name, G.players[o].name) : o === 'none' ? tl('%s. Nobody’s.', s.name) : o === 'battle' ? tl('%s. Unexplored, but there has been a battle here.', s.name) : tl('%s. Unexplored.', s.name));
    if (o !== 'nova' && (o === 'me' || k.explored)) out.push(tl('Temperature %1$s, gravity %2$s, metal %3$s.', degF(72 + (src.t - p.homeT)), gravF(src.g, p.homeG), fmt(src.metal)));
    const here = G.fleets.filter(x => x.owner === ME && x.star === s.id && x.to == null && !x.sat).length; if (here) out.push(tl('Your fleets here: %d.', here));
  }
  if (f && was.fleet !== f.id) {
    out.push(tl('Fleet: %s.', Object.keys(f.ships).map(k => `${f.ships[k]} ${HO.getDesign(G, f.owner, +k).name}`).join(', ')));
    if (f.dest != null && S[f.dest]) out.push(tl('Going to %s.', S[f.dest].name));
  }
  if (out.length) put(say, out.join(' '));
  Object.assign(SAID, { G, me: ME, star: UI.sel, fleet: f ? f.id : null });
}
// A bar moved by the arrows keeps the keyboard, though the panel is drawn afresh under it: the bar with the same name (and key) in its place, in every look
// (25 Dec 2026, the private repo's CROSSOVER.md item 31).
function renderPanel() {
  const t = document.activeElement, bar0 = t && t.getAttribute && t.getAttribute('role') === 'slider' && !t.closest('.scrim') ? t : null;
  if (!bar0) { drawPanel(); markPanelStar(); return mapSay(); }
  const key = bar0.dataset.key, name = bar0.getAttribute('aria-label'), like = () => [...document.querySelectorAll('[role=slider]')].filter(x => !x.closest('.scrim') && x.dataset.key === key && (key != null || x.getAttribute('aria-label') === name));
  const i = like().indexOf(bar0);
  try { drawPanel(); markPanelStar(); mapSay(); } finally { if (!bar0.isConnected && (document.activeElement === document.body || !document.activeElement)) { const n = like()[Math.max(0, i)]; if (n) n.focus({ preventScroll: true }); } }
}
function drawPanel() {
  if (!G) return;
  syncLang();
  const p = me();
  const panel = $('#panel');
  const scroll = panel.scrollTop;
  panel.innerHTML = '';
  // (a version's own title line, rs.windowTitle[language]: 1.2's SetupPlayerWindows @10080a sprintf's STR# 4000.2, "%.*s en %.*s en %d")
  const WT = HO.rules(G).windowTitle, wt = WT && WT[(G.opts && G.opts.lang) || HO.ownLanguage(HO.ownRules(G))];
  $('#title').textContent = wt ? wt.replace('%s', () => p.name).replace('%s', () => G.opts.galaxy || (WT.galaxy || 'Milky Way')).replace('%d', () => G.year) + titleTag() : `${p.name} in ${galaxyIn()} in ${G.year}${titleTag()}`;
  // budget info
  const pr = HO.projected(G, p);
  const net = pr.net;
  // beside the totals, the change since last turn in the version's words (rs.changes, HO.totalChange: "(up $7K)", "(+ 1,234)"), after the figure
  const chg = (which) => { const c = HO.totalChange(G, p, which); return c ? [' ', el('span', { class: 'chg' }, HO.sumText(G, tl(c[0], c[1])))] : []; };
  // (rs.panelInfo: a version's own order and words for the three totals; 1.2's DrawIncomeRect draws the metal reserve first, then the
  // total money and the total income, each with its own label, STR# 1005.4, .2 and .3)
  const PI = HO.rules(G).panelInfo, piw = PI && PI.words && (PI.words[G.opts.lang || HO.ownLanguage(HO.ownRules(G)) || 'en'] || (T.allLangs && PI.words.en && Object.fromEntries(Object.entries(PI.words.en).map(([k, v]) => [k, tl(v)])))) || {};
  const IR = {}, ri = (k, label, ...rest) => { IR[k] = row(piw[k] || label, ...rest); return IR[k]; };
  const infoOrder = (PI && PI.order) || ['savings', 'income', 'interest', 'metal'];
  const infoRows = [
    // (5.0.5's income view, the Palm's and iOS's draw the interest "(Int: $12K)" on the Savings line, level with the bars' money: FUN_10098650,
    // FUN_00047f54, -[IncomeLayer updateData]; the changes on the Metal and Income lines)
    ri('savings', 'Savings', [HO.rules(G).interestShort ? HO.sumText(G, tl('%s (Int: $%s)', panelFig('savings', p.savings, true), HO.rules(G).interestShort(pr.interest))) : panelFig('savings', p.savings, true), ...chg('money')], p.savings < 0 ? 'neg' : '', 'savings'),
    ri('income', 'Income', [panelFig('income', pr.income, true), ...chg('income')], pr.income < 0 ? 'neg' : '', 'income'),
    pr.interest && !HO.rules(G).interestShort ? ri('interest', pr.interest > 0 ? 'Interest' : 'Interest owed', HO.rules(G).interestRow && !G.opts.lang ? HO.sumText(G, HO.rules(G).interestRow(pr.interest, curSign())) : money(pr.interest), pr.interest < 0 ? 'neg' : '', 'interest') : null,
    ri('metal', 'Metal', [panelFig('metal', p.metal, false), ...chg('metal')], '', 'metal'),
  ].filter(Boolean);
  panel.append(el('section', { class: 'box info' }, ...infoOrder.map(k => IR[k]).filter(Boolean)));
  // budget bars
  const ents = budgetEntries();
  const spendable = Math.max(0, net);
  // the scales are the ruleset's (rs.barScale); where it has the switch, a
  // click on the heading (the strip above the bars) flips the budget bars'
  const rsB = HO.rules(G), bsc = HO.barScale(G, 'budget', barPick()), tsc = HO.barScale(G, 'tech');
  const flip = rsB.barScale && rsB.barScale.toggle;
  const bb = el('section', { class: 'box' }, el('h3', flip ? { 'data-help': 'budget', class: 'scaleflip', role: 'button', tabindex: 0, title: bsc.id === 'log' ? 'Click to show the bars on a linear scale' : 'Click to show the bars on a logarithmic scale',
    onclick: flipBarScale, onkeydown: (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); flipBarScale(); } } } : { 'data-help': 'budget' }, 'Budget'));
  const own = HO.rules(G).dragShare;
  // a colony losing money has the row class "loss" (2.0.1 drew its bar 50% grey: js/skins/mac2)
  // (each row kept as made: a skin moves the rows out of this box into its own layout, so they are found here, not in bb)
  const brows = [];
  ents.forEach((e, i) => {
    const s = e.star != null ? G.stars[e.star] : null;
    const amt = e.get() * spendable;
    bb.append(brows[i] = bar(e.label, e.get(), 1, (f, end) => {
      if (f != null && own) dragBudget(p, e.key, f);
      else if (f != null) setShare(ents, i, f);
      if (f != null) { ents.forEach((x, j) => { const r = brows[j]; if (r) { r.querySelector('.track')._v = x.get(); setFill(r.querySelector('.fill'), x.get(), bsc); const v = r.querySelector('.bval'); if (v) v.textContent = money(x.get() * spendable); } }); } // (a skin's own bar rows may have no .bval: the iOS skin's)
      if (end) { renderPanel(); save(); }
    }, { key: 'b:' + e.key, act: 'budget', scale: bsc, grid: rsB.barGrid && T.barGrid !== false && (!rsB.barGrid.above || i === 0) ? rsB.barGrid : null, locked: rsB.barLocked ? rsB.barLocked(G, p, e.key) : null, right: money(amt), cls: e.key === 'tech' ? 'tech' : e.key === 'savings' ? 'sav' : 'col', rowCls: (s && UI.sel === s.id ? 'hl' : '') + (s && HO.planetIncome(G, p, s) < 0 ? ' loss' : ''), help: e.key === 'tech' ? 'tech' : e.key === 'savings' ? 'savingsBar' : 'colonyBar' }));
  });
  if (net <= 0) bb.append(el('p', { class: 'warn' }, 'After supporting your colonies and paying interest, there is nothing left to spend.'));
  panel.append(bb);
  // tech bars
  const tb = el('section', { class: 'box' }, el('h3', { 'data-help': 'tech' }, 'Technology'));
  const techSpend = spendable * p.budget.tech;
  const tents = HO.TECHS.filter(k => !(k === 'radical' && HO.feature(G, 'noRadical'))).map(k => ({ key: k, get: () => p.talloc[k], set: (v) => p.talloc[k] = v }));
  // rs.dragTech (every version: DoVBarClick kind 2, FUN_0045a5d6, FUN_1010_060a, FUN_1008a7a0): the shares are kept
  // as they stand (a total of 1,000 per mille is 1), not scaled to add up to 1 whatever happens
  const tdrag = HO.rules(G).dragTech;
  let tt = tents.reduce((a, e) => a + e.get(), 0) || 1; if (tdrag) tt = tt > 2 ? 1000 : 1; tents.forEach(e => e.set(e.get() / tt));
  const tnames = { range: 'Range', speed: 'Speed', weapons: 'Weapons', shields: 'Shields', mini: 'Mini', radical: 'Radical' };
  const trows = [];
  tents.forEach((e, i) => {
    const lvl = e.key === 'radical' ? '' : p.tech[e.key];
    // the level's name in the version's own characters (rs.msgText: iOS shows "ª" for "™", patch-aware)
    const nm0 = e.key !== 'radical' ? (HO.DATA.techNames[e.key] || [])[p.tech[e.key] - 1] : null, nm = nm0 && HO.rules(G).msgText ? HO.rules(G).msgText(G, nm0) : nm0;
    tb.append(trows[i] = bar(`${tnames[e.key]}${lvl !== '' ? ' ' + lvl : ''}`, e.get(), 1, (f, end) => {
      if (f != null && tdrag) tdrag(G, p, e.key, Math.max(0, Math.min(1000, Math.round(f * 1000)))); // each move from where the last left them (FUN_00049496)
      else if (f != null) setShare(tents, i, f);
      if (f != null) { tents.forEach((x, j) => { const r = trows[j]; if (r) { r.querySelector('.track')._v = x.get(); setFill(r.querySelector('.fill'), x.get(), tsc); } }); }
      if (end) { renderPanel(); save(); }
    }, { key: 't:' + e.key, act: 'tech', vertical: T.techBars === 'vertical', scale: tsc, grid: rsB.barGrid && rsB.barGrid.tech && T.barGrid !== false ? rsB.barGrid : null, right: money(e.get() * techSpend), cls: 'tbar', title: nm && !/^\d+$/.test(nm) ? nm : tnames[e.key], help: e.key }));
  });
  panel.append(tb);
  // planet
  const pb = UI.sel != null ? planetBox(UI.sel) : null;
  if (pb) panel.append(pb);
  fitBars(bb); fitBars(tb);
  // T.panel: a skin lays these out its own way (the Amiga's windows), its
  // controls being these same ones
  if (T.panel) T.panel(panel, { info: panel.querySelector('.box.info'), budget: bb, tech: tb, planet: pb, ents, tents });
  panel.scrollTop = scroll;
}
// Widen a box's bar labels and amounts to fit their text (long colony
// names, amounts in the hundreds of millions, a skin's wider type): the
// label column grows to at most 42% of the box (beyond that it ends in "…",
// with the whole name on hover), the amount column to the widest amount.
function fitBars(box) {
  const rows = box.querySelectorAll('.barrow');
  let lw = 0, vw = 0;
  rows.forEach(r => { lw = Math.max(lw, r.querySelector('.blabel').scrollWidth); vw = Math.max(vw, r.querySelector('.bval').scrollWidth); });
  if (!rows.length || !box.clientWidth) return;
  box.style.setProperty('--blabel', Math.min(Math.max(82, Math.ceil(lw) + 1), Math.floor(box.clientWidth * 0.42)) + 'px');
  box.style.setProperty('--bval', Math.max(70, Math.ceil(vw) + 1) + 'px');
}
function row(k, v, cls, help) { return el('div', { class: 'kv ' + (cls || ''), 'data-help': help || null }, el('span', null, k), el('b', null, v)); }
// a version's own words for the planet box (rs.planetInfo[language][key]; 1.2's STR# 1005, the English DOS 2.0's strings 396 and 403-405)
function PW(key, dflt) {
  const I = G && HO.rules(G).planetInfo;
  const L = (G.opts && G.opts.lang) || HO.ownLanguage(HO.ownRules(G)), w = I && I[L];
  if (I && !w && I.en && I.en[key] && T.allLangs) return tl(I.en[key]); // (a look whose own panes are in every language: the version's English in this one)
  return (w && w[key]) || dflt;
}
// the same as a text node the interface leaves alone when it is the version's own word (sp: a space after it, or before when before)
function PWn(key, dflt, sp, before) {
  const w = PW(key); if (!w) return before ? (sp || '') + dflt : dflt + (sp || '');
  return document.createTextNode(before ? (sp || '') + w : w + (sp || ''));
}
function planetBox(sid) {
  const p = me(), s = G.stars[sid], k = HO.know(G, p, sid);
  const look = starLook(sid);
  const box = el('section', { class: 'box planet' });
  const pic = el('div', { class: 'ppic' });
  pic.append(look.pic ? canvasPic(look.pic) : el('img', { src: A.img[look.base], alt: '' }));
  if (look.hat) pic.append(el('img', { src: A.img[look.hat], class: 'phat', alt: '', style: look.hatTint ? `filter:brightness(${look.hatTint / 255})` : null }));
  const ownerName = s.owner === ME ? 'You' : k.explored && k.owner >= 0 && k.owner !== ME ? G.players[k.owner].name : k.explored ? 'No one' : 'Unknown';
  box.append(el('div', { class: 'phead' }, pic, el('div', null, el('h3', null, s.name), (HO.rules(G).planetInfo && PW('pop')) ? null : el('div', { class: 'sub' }, ownerName + (k.explored && s.owner !== ME && k.seen >= 0 && k.seen < G.turn ? ` (seen ${2000 + k.seen * 10})` : '')))));
  // (rs.planetInfo, 1.2's DrawPlanetRect: "Contrôle:" the owner ("Néant" when nobody) and "Date info:" the year, as rows)
  const PI = HO.rules(G).planetInfo && PW('pop') ? HO.rules(G).planetInfo : null;
  if (PI && s.owner !== ME && k.explored) {
    box.append(row(PW('owner', 'Owner'), s.owner === ME ? p.name : k.owner >= 0 ? G.players[k.owner].name : PW('noOne', 'No One'), '', 'owner'),
      row(PW('infoDate', 'Info Date'), String(s.owner === ME ? G.year : 2000 + Math.max(0, k.seen) * 10), '', 'infodate'));
  }
  if (s.owner === ME || k.explored) {
    const src = s.owner === ME ? s : k;
    const gs = src.g / p.homeG, ts = 72 + (src.t - p.homeT);
    // (1.2's order, DrawPlanetRect: yours: Revenu, Pop, Temp, Gravité, Métal; another's: Contrôle, Date info, Pop, Temp, Gravité, Métal)
    const own12 = PI && s.owner === ME, inc0 = own12 ? (s.oInc != null ? s.oInc : s.id === p.homeStar && p.lastIncome != null ? p.lastIncome : HO.planetIncome(G, p, s)) : 0; // (DrawPlanetRect prints the colony's income as the last turn left it, its slot's +0xefa: $30 000 at home in 2000, Jake's shot010; the remake had this year's)
    if (own12) box.append(row(PW('income', 'Income'), panelFig('planetIncome', inc0, true), inc0 < 0 ? 'neg' : '', 'planetIncome'), row(PW('pop', 'Population'), fmt(HO.popNum(G, s.pop)), '', 'population'));
    else if (PI) box.append(row(PW('pop', 'Population'), PW(k.owner >= 0 ? 'popUnknown' : 'popNone', k.owner >= 0 ? 'Unknown' : 'Uninhabited'), '', 'population'));
    box.append(row(PW('temp', 'Temp'), degF(ts), '', 'temp'), row(PW('grav', 'Gravity'), gravF(src.g, p.homeG) + (PI ? '' : classNote(gs)), '', 'gravity'), row(PW('metal', 'Metal'), panelFig('planetMetal', src.metal, false), '', 'planetMetal'));
    if (s.owner === ME) {
      // (DOS and Windows 2.0 print the figure the last turn stored, the budget slot's +8: $30,000 at home in 2000, a DOS game of 23 Dec 2026; a sum made now gives 30,664)
      const inc = HO.rules(G).id === 'dos' && s.oInc != null ? s.oInc : HO.planetIncome(G, p, s);
      if (!own12) box.append(row(PW('pop', 'Population'), fmt(HO.popNum(G, s.pop)), '', 'population'));
      if (!(PI && T.ownPanel)) box.append(row('Max population', fmt(HO.popNum(G, HO.maxPop(G, p, s))), '', 'maxPop'));
      if (!own12) box.append(row('Income', panelFig('planetIncome', inc, true), inc < 0 ? 'neg' : '', 'planetIncome'));
      const terraOK = Math.abs(HO.seenT(p, s) - 72) > 0.5, metalOK = s.metal > 0;
      // in 2.0 and 1.2 a finished part's share is wasted, not passed on, so
      // the bar stays (as in 2.0's planet window) and a note says so
      const wasted = HO.rules(G).finishedPartWasted;
      if ((terraOK && metalOK) || (wasted && (terraOK || metalOK))) {
        // a balance, not an amount: the colony's money is split between
        // terraforming (left, green) and mining (right, rust). The handle
        // sits at the split; the more green, the more terraforming.
        const pct = () => Math.round(s.terra * 100);
        const lt = el('span', { class: 'tmv' }), rt = el('span', { class: 'tmv' });
        const inp = el('input', { type: 'range', min: 0, max: 100, value: pct(), 'aria-label': 'Split between terraforming and mining',
          oninput: (ev) => { if (turnLock('gauge')) { ev.target.value = pct(); return; } s.terra = ev.target.value / 100; show(); }, onchange: save });
        const waste = el('p', { class: 'note' });
        const show = () => {
          inp.style.setProperty('--split', pct() + '%'); lt.textContent = pct() + '%'; rt.textContent = (100 - pct()) + '%'; inp.setAttribute('aria-valuetext', `${pct()}% terraforming, ${100 - pct()}% mining`);
          // only when money is actually going to the finished part
          waste.textContent = !terraOK && pct() > 0 ? 'Fully terraformed: money on terraforming is wasted. Move the bar to Mine.'
            : !metalOK && pct() < 100 ? 'No metal left: money on mining is wasted. Move the bar to Terraform.' : '';
          waste.hidden = !waste.textContent;
        };
        show();
        box.append(el('div', { class: 'tm', 'data-help': 'terraMine' }, el('span', { class: 'tml' }, PWn('terra', 'Terraform', ' '), lt), inp, el('span', { class: 'tmr' }, rt, PWn('mine', 'Mine', ' ', true))));
        if (!(PI && T.ownPanel)) box.append(waste);
      } else if (PI && T.ownPanel) { /* (1.2 draws no note: the bars, or the queue) */ } else if (wasted) box.append(el('p', { class: 'note' }, 'Fully terraformed and mined out. Money spent here on terraforming or mining is wasted.'));
      else box.append(el('p', { class: 'note' }, !terraOK && !metalOK ? 'Fully terraformed and mined out. Its budget goes to savings.' : !terraOK ? 'Fully terraformed; its budget goes to mining.' : 'No metal left; its budget goes to terraforming.'));
      if (HO.feature(G, 'buildQueue')) box.append(yardBox(s));
      // (1.2 has no button here: Build Ships is a double click on the colony or the Ships menu's "Build Ships at …")
      if (!(PI && T.ownPanel)) box.append(el('div', { class: 'btns' },
        el('button', { onclick: () => openBuild(sid), 'data-help': 'build' }, HO.feature(G, 'buildQueue') ? 'Queue ships…' : 'Build ships…'),
        evacuateHere(s) ? el('button', { class: 'quiet', 'data-help': 'evacuate', onclick: () => evacuateClick(sid) }, evacuateLabel(sid, 'Evacuate')) : null,
        HO.rules(G).evacuateToggle && HO.rules(G).evacuateToggle.marked(G, sid) ? el('span', { class: 'note' }, 'Evacuating') : null));
    } else if (k.owner >= 0 && !PI && k.owner !== ME) {
      box.append(row('Population', k.pop ? '~' + fmt(HO.popNum(G, k.pop)) : '?'));
    }
  } else box.append(el('p', { class: 'note' }, PW('noInfo') ? PW('noInfo') : k.battleOnly ? 'Unexplored, but there has been a battle here.' : 'Unexplored. Send a ship to find out more.'));
  // fleets here
  // (T.ownPanel with rs.planetInfo, 1.2's RecalcFleetsAtNewStar @c6550: the box lists your own fleets at the star only, and the first is
  // the selected one when the selection is elsewhere)
  const own12 = !!(PI && T.ownPanel);
  const here = G.fleets.filter(f => f.star === sid && f.to == null && (f.owner === ME || (!own12 && seesFleet(f))));
  const inbound = own12 ? [] : G.fleets.filter(f => f.owner === ME && f.to === sid);
  // (not after Mac 2.0.1's Go To Fleet has made a fleet from elsewhere the star's: UI.away201, js/skins/mac12/ui.js fleetsStatus)
  const away201 = UI.away201 && UI.away201.star === sid && UI.away201.fleet === UI.selFleet;
  if (own12 && here.length && !here.some(f => f.id === UI.selFleet) && !away201) UI.selFleet = fleetOrder(here)[0].id;
  if (here.length || inbound.length) {
    const fl = el('div', { class: 'fleets' }, el('h4', null, 'Ships here'));
    for (const f of fleetOrder(here)) fl.append(fleetRow(f));
    for (const f of fleetOrder(inbound)) fl.append(fleetRow(f, true));
    box.append(fl);
    const mine = fleetOrder(here.filter(f => f.owner === ME && !f.sat));
    const mergeable = mine.some((a, i) => mine.some((b, j) => j > i && HO.canMerge(G, a, b)));
    if (mergeable && !T.ownPanel) box.append(el('div', { class: 'btns' }, el('button', { class: 'quiet', onclick: () => {
      // merge each fleet into the first one it may join (one ship type per fleet under the DOS rules)
      for (let i = 0; i < mine.length; i++) for (let j = i + 1; j < mine.length; j++)
        if (G.fleets.includes(mine[i]) && G.fleets.includes(mine[j]) && HO.canMerge(G, mine[i], mine[j])) HO.mergeFleets(G, mine[i], mine[j]);
      UI.selFleet = mine[0].id; renderPanel(); draw(); save(); } }, HO.feature(G, 'singleTypeFleets') ? 'Merge fleets of the same type' : 'Merge all fleets here'),
      organizeStyle() ? el('button', { class: 'quiet', onclick: () => openOrganize(sid) }, organizeName()) : null));
    else if (mine.length && organizeStyle() && !T.ownPanel) box.append(el('div', { class: 'btns' }, el('button', { class: 'quiet', onclick: () => openOrganize(sid) }, organizeName())));
  }
  else if (PI && PW('noFleets')) { const n = el('p', { class: 'note' }); n.append(document.createTextNode(PW('noFleets'))); n.setAttribute('translate', 'no'); box.append(n); }
  const bs = lastBattles(sid);
  if (PI && bs.length && PW('battleDate')) box.append(row(PW('battleDate'), String(bs[bs.length - 1].year), '', 'battle'));
  if (bs.length) box.append(el('div', { class: 'btns' }, ...bs.map(b => el('button', { class: 'quiet', onclick: () => openBattle(b.id) }, `Review ${battleName(b)}`))));
  return box;
}
// Scrapping by marks (rs.flagScrap(G, fleet, how), rs.flagScrapDesign(G,
// player, design, how): Mac 3.0.1). The Scrap commands put a mark on a fleet
// or a ship type, or take it off ('command'), and the ruleset scraps what is
// marked at End Turn. f.scrap301 / d.scrap301 is the mark: the fleet's row,
// the fleet list and the type lists show it (class "scrap", in each skin's
// style). A ruleset without the hooks scraps at once (HO.scrapFleet,
// HO.scrapDesign). The words are 3.0.1's: the Ships menu's "Scrap Current
// Fleet" / "Don't Scrap Current Fleet" (STR# 1010.9-10, SetMenuItems
// @f4878/@f488a) and the Ship Types window's "Scrap All" / "Don't Scrap"
// (SetButtonStates @132cca-132ce0).
const marksScrap = () => !!(G && HO.rules(G).flagScrap);
const marksScrapDesign = () => !!(G && HO.rules(G).flagScrapDesign);
const SCRAP_FLEET = ['Scrap Current Fleet', 'Don’t Scrap Current Fleet'];
const SCRAP_TYPE = ['Scrap All', 'Don’t Scrap'];
// (STR# 4001.22: FollowPathDrag @1516d8 gives a marked fleet no orders)
const SCRAP_HEAP = 'Sorry, but you have that fleet marked for the scrap heap. It’s not going anywhere!';
// rs.scrapWords: a ruleset's own words for these ({ fleet: [mark, unmark],
// type: [...], heap: the alert when a marked fleet is given orders }; 5.0.5:
// "Dismantle Current Fleet" / "Don't Dismantle Current Fleet", its Ships
// menu's string list; 4.0.5: "Scrap Current Fleet" both ways, and its own
// alert, string 518)
const scrapWords = (k) => (G && (HO.rules(G).scrapWords || {})[k]) || (k === 'type' ? SCRAP_TYPE : k === 'heap' ? SCRAP_HEAP : SCRAP_FLEET);
const MARKED_FLEET = 'Fleet to be scrapped for metal.'; // (STR# 4000.12, DrawSelectedFleetInfo @155826; rs.scrapWords.marked: a version's own)
const markedLine = () => (G && (HO.rules(G).scrapWords || {}).marked) || MARKED_FLEET;
// a fleet marked for scrapping can't be given orders (3.0.1's FollowPathDrag
// alert), unless the ruleset says it can (rs.scrapMarkedMoves: 2.0)
const scrapBlocks = (f) => !!(f && f.scrap301 && marksScrap() && !HO.rules(G).scrapMarkedMoves);
// Scrap Current Fleet (ScrapCurrentFleet @133a24): sound 7003 when the mark
// was off; a fleet bought this turn is given back instead (it is gone)
// (rs.scrapSound false: 2.0 marks in silence, FUN_10f0_0000, Mac ScrapCurrentFleet)
function scrapFleetNow(f) { confirmBox(`Scrap this fleet for ${Math.round(HO.TYPES ? 75 : 75)}% of its metal?`, () => { const m = HO.scrapFleet(G, f); Sound.play(7003); toast(`Scrapped for ${fmt(m)} metal.`); UI.selFleet = null; renderPanel(); draw(); save(); }); }
function toggleScrapFleet(f) {
  if (turnLock('scrap')) return;
  if (!marksScrap()) return scrapFleetNow(f); // (a ruleset that scraps at once, Gemini's: a skin's own Scrap Current Fleet command calls this too)
  const was = !!f.scrap301;
  HO.rules(G).flagScrap(G, f, 'command');
  if (!was && HO.rules(G).scrapSound !== false) Sound.play(7003);
  if (!G.fleets.includes(f)) { UI.selFleet = null; toast('Purchase undone.'); }
  renderPanel(); draw(); save();
}
function curFleet() { const f = UI.selFleet != null && G.fleets.find(x => x.id === UI.selFleet); return f && f.owner === ME ? f : null; }
// rs.fleetList(G, player): the order a ruleset keeps a player's fleets in
// (3.0.1: by class, NewFleet @130004). Your fleets at a star (DrawFleetRect
// @1551a0), the fleet list and Next fleet follow it; others' come after, as
// they were.
function fleetOrder(list) {
  const rs = G && HO.rules(G);
  if (!rs || !rs.fleetList) return list;
  const at = new Map(rs.fleetList(G, me()).map((f, i) => [f.id, i]));
  const k = (f) => at.has(f.id) ? at.get(f.id) : Infinity;
  return list.slice().sort((a, b) => k(a) - k(b) || 0);
}
function classNote(gs) { const c = HO.planetClass(G, gs); return c === 'inhospitable' ? ' · never profitable' : c === 'semi' ? ' · barely habitable' : ''; }
// when a fleet in transit arrives: in the years the versions that wrote it say it so (3.0.1 "to arrive in 2150",
// 1.2F "Prévision: 2150", 4.0.5; rs.arrivalYear), else in turns, the remake's words (the other versions never said)
function arrivesText(f, short) {
  const turns = Math.ceil((f.dist - f.prog) / HO.fleetSpeed(G, f));
  if (HO.rules(G).arrivalYear) return short ? String(HO.arrivalYear(G, turns)) : `arriving in ${HO.arrivalYear(G, turns)}`;
  return short ? `${turns} turn(s)` : `arriving in ${turns} turn(s)`;
}
function fleetRow(f, inbound) {
  const mine = f.owner === ME;
  const p = G.players[f.owner];
  const ds = HO.fleetDesigns(G, f);
  const sel = UI.selFleet === f.id;
  const marked = mine && !!f.scrap301;
  const r = el('div', { class: 'frow' + (sel ? ' sel' : '') + (mine ? '' : ' enemy') + (marked ? ' scrap' : ''), 'data-fleet': f.id, 'data-inbound': inbound ? '1' : null, onclick: () => { UI.selFleet = f.id; renderPanel(); draw(); } });
  const pics = el('div', { class: 'fpics' });
  ds.slice(0, 3).forEach(d => pics.append(shipImgEl(d, 18)));
  // another player's fleet where the version words the row itself (rs.otherFleetRow: 3.0.1F's rows, which come out
  // empty because its program lacks the lines, RecalcFleetsAtNewStar; the patch's French fills them): that one line
  const orow = !mine && !inbound && HO.rules(G).otherFleetRow ? HO.rules(G).otherFleetRow(G, f) : null;
  if (orow != null) {
    if (orow) r.append(pics);
    r.append(el('div', { class: 'ftext' }, el('div', null, orow || '\u00a0')));
    return r;
  }
  r.append(pics);
  // (a version that describes its fleets with the design's name and stats, rs.fleetDesc: that description, in the game's language)
  const parts = HO.rules(G).fleetDesc && ds.length === 1 ? [HO.fleetText(G, f)] : Object.keys(f.ships).map(k => { const d = HO.getDesign(G, f.owner, +k); return `${f.ships[k]} ${f.ships[k] === 1 ? d.name : d.name}`; });
  let status = '';
  if (inbound) status = arrivesText(f);
  else if (!mine) status = p.name;
  else if (f.sat) status = 'satellites';
  else status = (f.dest != null ? `→ ${G.stars[f.dest].name}` : 'holding') + ` · fuel ${HO.plainNum(f.fuel)}/${HO.fleetMaxRange(G, f)} · speed ${HO.fleetSpeed(G, f)}`;
  if (marked) status = markedLine() + (inbound ? ` · ${status}` : '');
  // (rs.fleetInfo: 1.2 draws a fleet's row as its description alone, and the lines of DrawSelectedFleetInfo under the one selected)
  const info = HO.rules(G).fleetInfo && /^(en|fr)$/.test((G.opts && G.opts.lang) || HO.ownLanguage(HO.ownRules(G))) ? HO.rules(G).fleetInfo : null;
  if (info && mine) { r.append(el('div', { class: 'ftext' }, el('div', null, parts.join(', ')), ...(sel ? info(G, f).map(t => { const d = el('div', { class: 'sub' }); d.append(document.createTextNode(t)); d.setAttribute('translate', 'no'); return d; }) : []))); }
  else r.append(el('div', { class: 'ftext' }, el('div', null, parts.join(', ')), el('div', { class: 'sub' }, status)));
  // (3.0.1 scraps satellites as any other fleet: Scrap Current Fleet)
  if (sel && mine && !inbound && f.sat && marksScrap())
    r.append(el('div', { class: 'facts' }, el('button', { class: 'quiet', onclick: (e) => { e.stopPropagation(); toggleScrapFleet(f); } }, scrapWords('fleet')[marked ? 1 : 0])));
  if (sel && mine && !inbound && !f.sat) {
    const acts = el('div', { class: 'facts' });
    if (f.dest != null) acts.append(el('button', { class: 'quiet', onclick: (e) => { e.stopPropagation(); HO.cancelMove(G, f); Sound.play(4000); renderPanel(); draw(); } }, 'Stay here'));
    // (T.ownPanel, the Mac 1.2 skin: splitting is its Organize Fleets window, a route its drag, scrapping its Ships menu)
    if (HO.fleetCount(f) > 1 && !T.ownPanel) acts.append(el('button', { class: 'quiet', onclick: (e) => { e.stopPropagation(); openSplit(f); } }, 'Split…'));
    if (HO.feature(G, 'waypoints') && !T.ownPanel) acts.append(el('button', { class: 'quiet', 'data-help': 'route', onclick: (e) => { e.stopPropagation(); startRoute(f); } }, 'Plan route…'));
    if (HO.feature(G, 'stances')) acts.append(el('select', { 'aria-label': 'Battle stance', onclick: (e) => e.stopPropagation(), onchange: (e) => { f.stance = e.target.value; save(); } },
      ...[['normal', 'Normal'], ['offensive', 'Offensive'], ['defensive', 'Defensive']].map(([v, t]) => el('option', { value: v, selected: (f.stance || 'normal') === v ? 'selected' : false }, t))));
    if (HO.feature(G, 'lateArrival')) acts.append(el('label', { class: 'chk', onclick: (e) => e.stopPropagation() }, el('input', { type: 'checkbox', checked: f.delayed ? 'checked' : false, onchange: (e) => { f.delayed = e.target.checked; save(); } }), el('span', null, 'Arrive late')));
    if (marksScrap() && !T.ownPanel) acts.append(el('button', { class: 'quiet', onclick: (e) => { e.stopPropagation(); toggleScrapFleet(f); } }, scrapWords('fleet')[marked ? 1 : 0]));
    else acts.append(el('button', { class: 'quiet', onclick: (e) => { e.stopPropagation(); scrapFleetNow(f); } }, 'Scrap'));
    r.append(acts);
  }
  if (sel && mine && inbound && marksScrap()) // marked in hyperspace: its metal falls on the next star at End Turn
    r.append(el('div', { class: 'facts' }, el('button', { class: 'quiet', onclick: (e) => { e.stopPropagation(); toggleScrapFleet(f); } }, scrapWords('fleet')[marked ? 1 : 0])));
  else if (sel && mine && inbound && HO.rules(G).scrapInSpace) {
    r.append(el('div', { class: 'facts' }, el('button', { class: 'quiet', onclick: (e) => { e.stopPropagation(); confirmBox('Dismantle this fleet in hyperspace? Its metal will rain down on its destination as a meteor shower.', () => { HO.scrapFleet(G, f); Sound.play(7003); UI.selFleet = null; renderPanel(); draw(); save(); }); } }, 'Dismantle in hyperspace')));
  }
  if (mine && f.path && f.path.length && !(info && mine)) r.querySelector('.sub').append(' · then ' + f.path.map(x => G.stars[x].name).join(' → '));
  return r;
}
// multi-star route: click stars in order, then Done
function startRoute(f) {
  if (scrapBlocks(f)) { Sound.play(4000); toast(scrapWords('heap')); return; }
  UI.route = { fleet: f.id, stops: [] };
  toast('Click the stars to visit in order, then press Done.');
  renderRouteBar();
}
// Done: the stops chosen become the fleet's orders. End Turn does the same for a route still being planned (the remake's own Plan route is not the original's: that is Option-click on a Mac and
// ends with the click, so a plan left open when the turn ends is not dropped on the floor).
function finishRoute() {
  if (!UI.route) return;
  const f = G.fleets.find(x => x.id === UI.route.fleet);
  if (f && UI.route.stops.length && turnLock('route')) {}
  else if (f && UI.route.stops.length && HO.orderPath(G, f, UI.route.stops)) { Sound.play(4001); emptyShipNote(f); } else if (UI.route.stops.length) toast('The first stop is out of range.');
  UI.route = null; renderRouteBar(); renderPanel(); draw(); save();
}
function renderRouteBar() {
  let bar = $('#routebar');
  if (!UI.route) { if (bar) bar.remove(); return; }
  if (!bar) { bar = el('div', { id: 'routebar', class: 'card' }); $('#mapwrap').append(bar); }
  const f = G.fleets.find(x => x.id === UI.route.fleet);
  bar.innerHTML = '';
  bar.append(el('span', null, 'Route: ' + (UI.route.stops.length ? UI.route.stops.map(x => G.stars[x].name).join(' → ') : 'click stars…')),
    el('button', { onclick: () => finishRoute() }, 'Done'),
    el('button', { class: 'quiet', onclick: () => { UI.route = null; renderRouteBar(); draw(); } }, 'Cancel'));
}

// ---------- messages ----------
// Each report line in the original comes with its own picture and sound
// (HO.DATA.reportLook). A message whose text starts like one of those lines
// gets that line's picture and sound; longer lines are tried first so
// "has run out of metal. You should probably evacuate it." wins over
// "has run out of metal."
let LOOKS = null;
// A report in 1.2's or 2.0's words (their templates, HO.REPORTS20), which
// 5.0.5's templates don't match: the picture and sound 5.0.5 gives the same
// kind of report (its report number, i: 1000 + i), so a later skin shows
// its own picture for it. 2.0-only kinds (the build queue's warnings) take
// 5.0.5's money warning. The game's year has no picture in 5.0.5 either.
const MEANING20 = [
  [/^Spaceward Ho! Version [\d.]+ by /, 0], [/^Artwork by /, 2], [/^You have abandoned /, 9],
  [/ destroyed your colony at /, 11], [/^The game has been updated to the year /, 12],
  [/ has been scrapped for | ship type has been scrapped\./, 20], [/shipbuilding at |for shipbuilding/, 128],
  [/^Built .* at /, 156], [/ can no longer reach /, 156], [/^You have explored /, 33],
  [/^You lost a battle at /, 37], [/ successfully defended itself against an enemy attack from /, 36],
  [/^You have recovered .* metal from the battle at /, 71], [/^Congratulations! You have just won the game/, 78],
  [/ sends a message saying |^You sent a message to /, 54],
];
function meaning20(t) {
  const L = HO.DATA.reportLook || [];
  for (const [re, i] of MEANING20) if (re.test(t) && L[i]) return { i, look: L[i] };
  return null;
}
function originalLook(m) {
  if (!LOOKS) {
    const R = HO.DATA.reports || [], L = HO.DATA.reportLook || [];
    const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    LOOKS = R.map((t, i) => ({ i, len: t.length, look: L[i],
      re: new RegExp('^' + t.split(/(%(?:\.\*|\d*\.?\d*)?[sd]|%%)/).map((x, j) => j % 2 ? (x === '%%' ? '%' : '(.*?)') : esc(x)).join('')) }))
      .filter(o => o.look && o.len > 8).sort((a, b) => b.len - a.len);
  }
  const t = String(m.text || '').replace(/(\S) {2,}/g, '$1 '); // (4.0.5 puts three spaces after a sentence: "Congratulations, Jake!   Your population …")
  let hit = LOOKS.find(o => o.re.test(t)) || meaning20(t);
  if (!hit) return null;
  // ("You now have ... Technology (3).", 1142 to 1146, is only how 1003 to 1007 are worded: the report's number, so its picture and sound, are theirs, FUN_1009c240)
  if (hit.i >= 142 && hit.i <= 146) hit = { i: hit.i - 139, look: (HO.DATA.reportLook || [])[hit.i - 139] || hit.look };
  let [pic, snd] = hit.look;
  const id = 1000 + hit.i;
  if (snd === 'explore') snd = m.explore === 'good' ? 6000 : m.explore === 'mediocre' ? 6002 : 6001;
  if (snd === 'elim') { const who = G.players.find(q => t.startsWith(q.name + ' ')); snd = who && HO.isBuddy(G, ME, who.id) ? 2001 : 7021; }
  let icon;
  if (pic === 'tech') { const k = ['Range', 'Speed', 'Weapons', 'Shield', 'Miniaturization'].findIndex(n => t.includes(' ' + n + ' ')); icon = k >= 0 ? 'm' + (9039 + k) : m.icon; }
  else if (pic === 'face') icon = m.icon;
  else icon = pic >= 0 ? 'm' + (9000 + pic) : null;
  return { id, icon: icon && A.img[icon] ? icon : m.icon, sound: snd };
}
function showMessages() {
  // 3.0.1 and 4.0.5 (rs.winAgain 'window', CheckEndGame): a turn after the win, a winner who hasn't had the windows gets them before the reports
  if (G.wonHere && G.year > G.winYear && HO.rules(G).winAgain === 'window' && !UI.modal && UI.winWindows !== G && winPending()) { openWinWindows(showMessages); return; }
  UI.inbox = me().inbox.slice(); UI.msgIdx = 0;
  // Show Event Messages off (rs.options): the reports are only in the Report Window
  const O = verOpts(), PW = G && HO.rules(G).prefsWindow;
  if (((O && O.showMessages) || (PW && PW.show) || T.showMsgsPref) && Prefs.showMsgs === false) UI.msgIdx = UI.inbox.length;
  renderMsg();
}
// T.turnSound(kind, { auto, people, late }): the sound a turn's end makes in a version whose rule for it is known: a number, or 0 for none. kind: 'pass' (hot seat, to the next person), 'sent' (online, the
// orders gone), 'end' (the turn played), 'stopped' (Auto Play switched itself off); late: more than a second since End Turn. Else the page's own: 11111 at the first three
function turnSound(kind, auto) {
  const s = T.turnSound ? T.turnSound(kind, { auto: !!auto, people: G ? G.players.filter(p => p.human).length : 1, late: UI.endAt == null || Date.now() - UI.endAt > 1000 }) : kind === 'stopped' || auto ? 0 : 11111;
  if (s) Sound.play(s);
}
// T.afterMsg(box, ctx): a skin dresses the report card or the End Turn
// button after they are drawn (the Amiga's "--mehr--")
function renderMsg() {
  renderMsg0();
  if (T.afterMsg) T.afterMsg($('#msg'), { inbox: UI.inbox, idx: UI.msgIdx, G });
}
// Full Hoedown's colour-monitor joke (engine.js endTurn, colorJoke): when its card comes up on a black-and-white skin that has a colour
// one of the same version, the skin's own question box offers to turn the colour on there and then (Jake, 14 Dec 2026). The game is
// saved and goes on in the colour skin, in the same OS look. Without Full Hoedown the joke is only the report, as the Macs sent it.
const COLOR_SKIN = { mac2: 'mac2c', mac3: 'mac3c', mac4: 'mac4c' };
function colorOffer(m) {
  const to = window.HOSKINS && COLOR_SKIN[HOSKINS.current];
  if (!to || !HO.hoedown(G)) return;
  setTimeout(() => { if (G) confirmBox(m.text, () => { G.opts.os = HOSKINS.os; save(); HOSKINS.switchTo(to, HOSKINS.os); }, null, ['Color', 'Not now']); }, 0);
}
function renderMsg0() {
  const box = $('#msg');
  // T.battleBeforeCard (Mac 3.0.1: GoToNextAnnouncement @161bc8 calls DoMessageAction(report, 0) before it selects the star and draws
  // the bubble, and for a battle report, with Review Event Battles on, that is ReviewBattle): the battle first, then its card
  const m0 = UI.msgIdx < UI.inbox.length ? UI.inbox[UI.msgIdx] : null;
  if (m0 && T.battleBeforeCard && T.battleBeforeCard() && prefReview() && m0.battle && !m0._reviewed) {
    m0._reviewed = true; openBattle(m0.battle, true); // (the bubble before stays under it, as the program leaves it)
    const wait = setInterval(() => { if (!document.querySelector('.scrim')) { clearInterval(wait); if (G && UI.inbox[UI.msgIdx] === m0) renderMsg(); } }, 200);
    return;
  }
  // T.beforeCard(m, again): a skin's own action for a report before its card is drawn (Mac 4.0.5's DoMessageAction: the armageddon shake,
  // the supernova graphic); true when it has taken the turn, and it calls again() when it is done
  if (m0 && m0.colorJoke && !m0._offered) { m0._offered = true; colorOffer(m0); }
  if (m0 && T.beforeCard && !m0._acted) { m0._acted = true; if (T.beforeCard(m0, () => { if (G && UI.inbox[UI.msgIdx] === m0) renderMsg(); })) return; }
  box.innerHTML = '';
  // the reports are read and the win's windows haven't come (hot seat, where 5.0.5's report isn't sent): now
  if (UI.msgIdx >= UI.inbox.length && G.wonHere && !UI.modal && UI.winWindows !== G && winPending()) openWinWindows(renderMsg);
  // (only a game that ends at its win: online, and the AI rules'; every original plays on: js/engine.js playOn)
  if (G.over && UI.msgIdx >= UI.inbox.length) {
    box.append(el('div', { class: 'card end' }, el('img', { src: A.img[G.winner === ME ? 'p3030' : 'p3040'], alt: '' }),
      el('div', null, el('p', null, G.winner === ME ? 'You conquered the galaxy.' : 'The game is over.'),
        winPending() ? el('button', { onclick: () => openWinWindows(renderMsg) }, youWonWords() && !G.conqueredSeen ? 'You won…' : 'Name a star…') : null, ' ',
        el('button', { onclick: newGameDialog }, 'New game'), ' ',
        el('button', { class: 'quiet', onclick: () => openFeedback('game') }, 'Tell us how it went'))));
    maybeHallOffer();
    return;
  }
  if (UI.msgIdx < UI.inbox.length) {
    const m = UI.inbox[UI.msgIdx];
    // (rs.unimportant(G, m): the reports "only the most important" passes over, in a version whose list is known; the first is always shown, and the last may be passed over too)
    const UN = HO.rules(G).unimportant;
    if (Prefs.important && (UN ? UI.msgIdx > 0 && UN(G, m) : m.quiet && !m.battle && UI.msgIdx < UI.inbox.length - 1)) { UI.msgIdx++; return renderMsg(); }
    const look = originalLook(m);
    let sound = look ? look.sound : m.sound, icon = look ? look.icon : m.icon, hush = false; // (hush, a look's `silent`: no sound and no beep, the first report's in 1.2 and 2.0)
    if (T.messageLook) { const t = T.messageLook(m, { icon, sound }, { G, ME, starLook, first: UI.msgIdx === 0, moved: !!UI.msgMoved }); if (t) { icon = t.icon; if (ownSounds()) { sound = t.sound; hush = !!t.silent; } } } // (first: the report the bubble opens with; moved: it was turned to from the one before, not opened or drawn again)
    UI.msgMoved = false;
    // (rs.sysBeep: 1.2's PlayAnnounceSound @130f08 beeps (SysBeep) for every report without a sound of its own, but the credits and
    // the battle results, which are silent)
    const sysBeep = HO.rules(G).sysBeep || !!(T.sysBeep && T.sysBeep(G)); // (a skin may be the program's: Mac 2.0.1's PlayAnnounceSound beeps, its skins say so)
    const wl = HO.rules(G).welcome, credit = sysBeep && Array.isArray(wl) && wl.some(w => w[0] === m.text);
    const lostColony = sysBeep && HO.report20Kind && HO.report20Kind(m.text) === 1009; // (a colony destroyed, a battle too, is 2001, the bad news, in both tables)
    // (T.soundAfterBox, 5.0.5: the report's action runs before its sound, so a win's or a loss's is heard when its box has closed)
    const late = T.soundAfterBox && !hush && sound && !UI.modal && (winReport(m) && winPending() || lostReport(m) && !m.lostSeen) ? sound : 0;
    if (late) hush = true;
    if (hush || credit || (sysBeep && !lostColony && (m.battle || m.won != null))) { /* silent */ }
    else if (sysBeep && !(sound && A.snd[sound])) beep();
    else if (sound) Sound.play(sound);
    if (prefReview() && m.battle && !m._reviewed) { m._reviewed = true; setTimeout(() => openBattle(m.battle, true), 50); }
    // (rs.radicalHand.announce, 4.0.5: the radical card window opens as its report is announced, FUN_00470dec case 0x461)
    { const RH = HO.rules(G).radicalHand; if (RH && RH.announce && radicalReport(m) && !m._radical && !G.over && RH.cards(G, me()).length >= (RH.full || 1)) { m._radical = true; setTimeout(openRadicalHand, 50); } }
    const card = el('div', { class: 'card', tabindex: 0, role: 'button', 'aria-label': 'Next message' });
    const big = m.big || (m.jpg != null ? 'jpg' : null);
    if (m.jpg != null) card.append(el('img', { class: 'jpg', src: A.jpg[m.jpg], alt: '' }));
    else if (icon && A.img[icon]) card.append(el('img', { class: m.big ? 'bigicon' : 'icon', src: A.img[icon], alt: '' }));
    // in the game's language (engine.js say; the report is kept in the version's own words)
    const body = el('div', { class: 'mtext' }, el('p', null, degText(HO.say(G, m.text))));
    const extra = el('div', { class: 'mbtns' });
    if (m.battle) extra.append(el('button', { class: 'quiet', onclick: (e) => { e.stopPropagation(); openBattle(m.battle); } }, 'Review battle'));
    // the radical hand opens from its report (rs.radicalHand)
    // (T.radicalByReport: a skin whose report opens the window itself, as the iOS app's, js/skins/ios/ui.js radicalAction, has no button)
    if (radicalReport(m) && HO.rules(G).radicalHand && !G.over && !(T.radicalByReport && T.radicalByReport(G))) extra.append(el('button', { class: 'quiet', onclick: (e) => { e.stopPropagation(); openRadicalHand(); } }, 'Radical projects…'));
    // rs.messageEvacuate (the Palm's Message History): a message about one of your colonies has an Evacuate button
    const ME2 = HO.rules(G).messageEvacuate;
    if (ME2 && m.star != null && !G.over && G.stars[m.star].owner === ME) extra.append(el('button', { class: 'quiet', style: 'float:right', onclick: (e) => { e.stopPropagation(); evacuateClick(m.star, ME2); renderMsg(); } }, ME2.words[ME2.marked(G, m.star) ? 1 : 0]));
    // "Why?" (js/why.js), a modern convenience: on a report it can explain
    if (whyOf(m)) extra.append(el('button', { class: 'quiet whyb', onclick: (e) => { e.stopPropagation(); openWhy(m); } }, 'Why?'));
    // (rs.bubbleMore: 1.2's DrawAnnounceBubble writes "Suite…" (STR# 4000.22; Mac 2.0.1 "more…") only while more reports follow)
    const BM = HO.rules(G).bubbleMore, bm = BM && (BM[(G.opts && G.opts.lang) || HO.ownLanguage(HO.ownRules(G))] || (T.allLangs && BM.en ? tl(BM.en) : null));
    if (bm) { const c = el('div', { class: 'count' }); if (UI.msgIdx + 1 < UI.inbox.length) { c.append(document.createTextNode(bm)); c.setAttribute('translate', 'no'); } body.append(extra, c); }
    else body.append(extra, el('div', { class: 'count' }, `${UI.msgIdx + 1} of ${UI.inbox.length} · click to continue`));
    card.append(body);
    const next0 = () => { if (m.star != null) { UI.sel = m.star; renderPanel(); } UI.msgIdx++; UI.msgMoved = true; if (!(typeof T.quietNext === 'function' ? T.quietNext() : T.quietNext)) Sound.play(7001); renderMsg(); draw(); };
    // the winner's report has opened the version's win windows as it came up (below); a Next that finds them still pending opens them
    // (rs.boxBeforeReport: 1.2 to the Mac 4.0.5 open the win windows, and the You Lost one, as the step leaves the report before, over that
    // report's bubble, and show the winner's or the loser's report once they close)
    const nx = UI.inbox[UI.msgIdx + 1], early = () => HO.rules(G).boxBeforeReport && !UI.modal;
    const next = () => {
      if ((winReport(m) && winPending()) || (early() && winReport(nx) && winPending())) return openWinWindows(next0);
      if (early() && lostReport(nx) && !nx.lostSeen) { nx.lostSeen = true; save(); return openYouLost(next0); }
      next0();
    };
    card.addEventListener('click', guard(next));
    card.addEventListener('keydown', guard((e) => { if (e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (!document.querySelector(IN_FRONT)) next(); } })); // (a button on it that has the keyboard keeps its own)
    if (m.star != null) { UI.sel = m.star; if (modern()) centerOn(m.star); renderPanel(); draw(); }
    box.append(card);
    card.focus({ preventScroll: true });
    // the winner's report opens the version's You Won window as it comes up, then the rank window and Name a Star (rs.youWon)
    if (winReport(m) && winPending() && !UI.modal) openWinWindows(() => { if (late) Sound.play(late); if (card.isConnected) card.focus({ preventScroll: true }); });
    // the eliminated player's report opens the version's You Lost window as it comes up (rs.youLost)
    if (lostReport(m) && !m.lostSeen && !UI.modal) { m.lostSeen = true; save(); openYouLost(() => { if (late) Sound.play(late); if (card.isConnected) card.focus({ preventScroll: true }); }); }
    return;
  }
  // online: once this player's orders are in (or they have no turn), who the turn waits for
  if (G.online && (ONL.sent || !onlineCanMove()) && !G.over) { box.append(waitingCard()); maybeHallOffer(); return; }
  // T.endTurnShown(): false where the version's map has no End Turn button (the Mac 1.0 skin, unpatched); the menu's End Turn still ends it
  if (T.endTurnShown && !T.endTurnShown()) { maybeHallOffer(); return; }
  const endPic = (T.endTurnPics && window.HOUI && T.endTurnPics[HOUI.lang]) || T.endTurnPic; // (a picture in the game's language, where the original has one: T.endTurnPics)
  if (endPic && A.img[endPic]) { // the theme's own End Turn button picture
    const btn = el('button', { class: 'clock pic', onclick: doEndTurn, 'aria-label': 'End turn', 'aria-keyshortcuts': 'Shift+T', 'data-help': 'endTurn', 'data-key': END_KEY() }, el('img', { src: A.img[endPic], alt: '' }));
    // T.endTurnPicDown / T.endTurnPicsDown[lang]: the button's pressed face while the pointer holds it (DOS 2.0's d5001: FUN_2000_9b03 draws it on the press);
    // a language whose own up face has no pressed one keeps its up face
    const downPic = T.endTurnPics && window.HOUI && T.endTurnPics[HOUI.lang] ? (T.endTurnPicsDown || {})[HOUI.lang] : T.endTurnPicDown;
    if (downPic && A.img[downPic]) {
      const im = btn.firstChild, up = () => { im.src = A.img[endPic]; };
      btn.addEventListener('pointerdown', () => { im.src = A.img[downPic]; });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => btn.addEventListener(t, up));
    }
    // T.endTurnYear [x, y, w, h, picture width]: the picture's window where
    // the original writes the year (4.0: p5500's black window, the Windows
    // 4.0.5's clock); placed in percent, so it follows the picture's size
    const Y = T.endTurnYear;
    if (Y) {
      const im = IMG[endPic], H = (im && im.height) || Y[4];
      btn.append(el('span', { class: 'clockyear', 'aria-hidden': 'true', style: `left:${Y[0] / Y[4] * 100}%;top:${Y[1] / H * 100}%;width:${Y[2] / Y[4] * 100}%;height:${Y[3] / H * 100}%` }, String(G.year)));
    }
    // T.endTurnUnseenOn: the OS looks where the original's button drew nothing but still took the click (1.2F on a Mac Plus);
    // the patch's endTurnSeen shows it
    if (T.endTurnUnseenOn && T.endTurnUnseenOn.includes(osNow()) && !HO.fixed(G, 'endTurnSeen')) btn.classList.add('unseen');
    box.append(btn); clockTime(); maybeHallOffer();
    return;
  }
  const clock = el('button', { class: 'clock', onclick: doEndTurn, 'aria-label': 'End turn', 'aria-keyshortcuts': 'Shift+T', 'data-help': 'endTurn', 'data-key': END_KEY() },
    el('span', { class: 'face', html: '<svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#fffef6" stroke="#222" stroke-width="2.5"/><path d="M20 20V8M20 20l8 5" stroke="#222" stroke-width="3" stroke-linecap="round"/></svg>' }),
    el('span', null, 'End turn'));
  box.append(clock); clockTime(); maybeHallOffer();
}
// ---------- "Why?" on a report ----------
// What js/why.js says of it, from the numbers as they stand, with the DOS 2.0 manual's own words under it where they fit. A modern convenience (Jake, 26 Dec 2026).
const WHY_F = { money, num: fmt, grav: (g) => gravF(g, me().homeG), tr: (w) => tl(w) };
// (T.why: { line } in a look that has it, begun with 1.2's and 2.0.1's: line, that it draws a losing colony's least share in its bar)
const whyOf = (m) => (modern() && window.HOWHY && T.why && !G.over ? window.HOWHY(G, me(), m, Object.assign({}, WHY_F, T.why())) : null);
// (the End Turn question's: js/why.js ask12)
const whyAsk = (yes, no) => (modern() && window.HOWHYASK && T.why && HO.rules(G).underfunded ? window.HOWHYASK(G, me(), HO.rules(G).underfunded(G, me()), Object.assign({}, WHY_F, T.why(), { yes, no })) : null);
function openWhy(m) { const w = whyOf(m); if (w) showWhy(w); }
// back: what to do when the window goes (the question it was asked of comes back)
function showWhy(w, back) {
  const line = ([s, ...a]) => { const x = a.length ? tl(s, ...a) : tl(s); return x.indexOf('{') >= 0 ? HO.trSuffixes(x) : x; }, h = w.tip && ((window.HOHELP_RULES || {}).dos || {})[w.tip];
  const box = el('div', { class: 'whybox', translate: 'no' }, ...w.say.map(x => el('p', null, line(x))), w.can.length ? el('p', { class: 'whycan' }, w.head ? line(w.head) : tl(w.any ? 'Do any one of these:' : 'What you can do:')) : null, w.can.length ? el('ul', null, ...w.can.map(x => el('li', null, line(x)))) : null);
  modal('Why?', el('div', null, box, h ? el('blockquote', { class: 'whyman' }, el('p', null, h[0]), el('small', null, `Adapted from the ${manualFor('dos')[1]}: ${h[1]}`)) : null, el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'OK'))), { cls: 'small whywin', onClose: back || (() => {}) });
}
// ---------- ranks and master points ----------
// The original keeps a record of your wins. Each win in an Original-rules
// game earns master points from its difficulty (3 to the power of
// (difficulty - 30) / 10), and enough points raise your rank. The 25 rank
// pictures are assets/explore/01.jpg to 25.jpg.
function profile() {
  joinHallPoints(); points505(); rescale405(); aiPointsOut();
  try { return Object.assign({ points: 0, games: [] }, JSON.parse(localStorage.getItem('ho5.profile') || '{}')); } catch (e) { return { points: 0, games: [] }; }
}
// Once (Jake, 14 Dec 2026): the points the AI rules' wins had added to the shared total (awardEditionPoints scored them as 5.0.5
// would until then) are taken back out; those games are in the AI rules' own Hall now (aiHallRecord)
function aiPointsOut() {
  try {
    if (localStorage.getItem('ho5.aiPointsOut')) return;
    localStorage.setItem('ho5.aiPointsOut', '1');
    const pr = JSON.parse(localStorage.getItem('ho5.profile') || 'null'); if (!pr || !Array.isArray(pr.games)) return;
    const out = pr.games.filter(g => g && g.rules && HO.RULESETS[g.rules] && isAIRules(g.rules)); if (!out.length) return;
    pr.points = Math.max(0, (pr.points | 0) - out.reduce((a, g) => a + (g.points | 0), 0));
    pr.games = pr.games.filter(g => !out.includes(g));
    localStorage.setItem('ho5.profile', JSON.stringify(pr));
  } catch (e) {}
}
// One points total for every ranked edition (Jake, 3 Dec 2026): 4.0.5's Master Point List (Windows 95 and Mac, rs.hall.master)
// keeps a row for each name; the player's own row (the name in 'ho5.name') is the shared total, "ho5.profile", and each edition
// names the rank from its own table (5.0.5's 25 ranks, Windows 4.0.5's ten, Mac 4.0.5's eleven). Each win is still worked out by
// the edition it was played in: its own points for the difficulty and its own cap on what one win may add, applied to the shared
// total. Other names (hot seat) keep their own rows. Once, the points the player's rows had earned on their own are added to it.
const sharesHallPoints = (rs) => !!(rs && rs.hall && rs.hall.master !== false && rs.masterPoints && rs.addMasterPoints && rs.hall.sum);
function joinHallPoints() {
  try {
    if (localStorage.getItem('ho5.ranksJoined405')) return;
    localStorage.setItem('ho5.ranksJoined405', '1');
    const name = localStorage.getItem('ho5.name'); if (!name) return;
    let pr = {}; try { pr = JSON.parse(localStorage.getItem('ho5.profile') || '{}') || {}; } catch (e) {}
    pr = Object.assign({ points: 0, games: [] }, pr);
    const today = new Date().toISOString().slice(0, 10);
    for (const r of Object.keys(HO.RULESETS)) {
      if (!sharesHallPoints(HO.RULESETS[r])) continue;
      const T = JSON.parse(localStorage.getItem('ho5.hall.' + r) || '{}') || {}, L = (T.master || {}).list || [];
      const row = L.find(x => x && x.name === name), pts = row ? row.points | 0 : 0;
      if (pts > 0) { pr.points += pts; pr.games.push({ date: today, year: 0, difficulty: 0, points: pts, rules: r }); }
    }
    localStorage.setItem('ho5.profile', JSON.stringify(pr));
  } catch (e) {}
}
// A new name for the player (Jake, 3 Dec 2026: the Palm's Creation reset the rank when the name changed; the remake asks).
// how: 'keep' the points under the new name; 'switch' players: the points stay with the old name ("ho5.players", the names
// put aside), and the new name gets its own back (a name not played before: its rows in the Master Point Lists, else none);
// 'reset' the points, as the Palm did. With 'keep' and 'reset' the old name's rows in the Master Point Lists take the new name.
function renamePlayer(name, how) {
  try {
    const old = localStorage.getItem('ho5.name') || '';
    if (!name || name === old) return;
    let P = {}; try { P = JSON.parse(localStorage.getItem('ho5.players') || '{}') || {}; } catch (e) { P = {}; }
    let pr = profile();
    const lists = Object.keys(HO.RULESETS).filter(r => sharesHallPoints(HO.RULESETS[r])).map(r => {
      let T = {}; try { T = JSON.parse(localStorage.getItem('ho5.hall.' + r) || '{}') || {}; } catch (e) { T = {}; }
      return { r, T, H: HO.RULESETS[r].hall, L: (T.master || {}).list || [] };
    });
    if (how === 'switch') {
      if (old) P[old] = pr;
      pr = P[name] || { points: lists.reduce((a, x) => a + to505(HO.RULESETS[x.r], (x.L.find(r => r.name === name) || {}).points | 0), 0), games: [] };
      delete P[name];
    } else {
      for (const x of lists) {
        const M = x.T.master; if (!M || x.H.sum(M.list) !== (M.sum | 0)) continue;
        const i = M.list.findIndex(r => r.name === old); if (i < 0) continue;
        M.list = M.list.filter(r => r.name !== name); M.list.find(r => r.name === old).name = name; M.sum = x.H.sum(M.list);
        localStorage.setItem('ho5.hall.' + x.r, JSON.stringify(x.T));
      }
      delete P[name]; // (a name put aside before: this player's points are its now)
      if (how === 'reset') pr = { points: 0, games: [] };
    }
    localStorage.setItem('ho5.players', JSON.stringify(P));
    localStorage.setItem('ho5.profile', JSON.stringify(pr));
    localStorage.setItem('ho5.name', name);
  } catch (e) {}
}
// A skin's own name dialog (the Windows 95, DOS and Windows 3.1 looks' Please Identify Yourself) asks before it takes a name that is not the
// stored one and the player has points (as the Palm's Creation does, crName): Keep, Switch or Reset, then renamePlayer does it. ask(words,
// labels, pick) draws the question in the skin's own look and calls pick(i) with the label chosen (0 Keep, 1 Switch, 2 Reset; Cancel, 3, and
// Escape call nothing); go() carries on with the name. With no points, or the same name, it goes straight on.
// the New Game window's name before one is typed (Jake's rule): the signed-in account's display name, else the one this browser kept
// from it; never an e-mail address. None: empty, and the engine calls the player "You"
function accountName() {
  const ok = (n, u) => !!n && !/@/.test(n) && n !== 'Guest' && n !== 'Signed in' && (!u || n !== u.email);
  const C = window.HOCLOUD, u = C && C.user;
  if (u) return !u.anonymous && ok(u.name, u) ? u.name : '';
  let kept = ''; try { kept = localStorage.getItem('ho5.cloud.name') || ''; } catch (e) {}
  return !(C && C.known) && ok(kept) ? kept : '';
}
function renameChoice(name, ask, go) {
  let stored = ''; try { stored = localStorage.getItem('ho5.name') || ''; } catch (e) {}
  const pr = profile();
  if (!stored || !name || name === stored || !pr || !(pr.points > 0)) return go();
  const how = ['keep', 'switch', 'reset'];
  ask(tl('A new name: keep your points under it, switch players (each name keeps its own), or reset them?'), [tl('Keep'), tl('Switch'), tl('Reset'), tl('Cancel')], (i) => {
    if (!how[i]) return;
    renamePlayer(name, how[i]); go();
  });
}
// 4.0.5's points from the total, matched win for win (Jake, 3 Dec 2026: "anchor based on the scores, not the names"; then, of the
// ways to line the two ladders up, "option 2": by wins). The total is kept in 5.0.5's points; 4.0.5's ladders (Windows' ten ranks,
// the Mac's eleven) read it on 4.0.5's scale. The two editions' climbs are paired by wins at each one's hardest game: k wins of 4.0.5
// at its highest rating (winDifficulty 116: 19 Diabolical computers, Expert, Small, no time limit; 436,500 points) under its cap on a
// win (FUN_00497e58: 500 while under 500, then a third of the total) reach the same place as k wins of 5.0.5 at its highest (difficulty
// 140; 177,147 points) under its cap (FUN_10063a40: halfway past the next rank). Between two wins, a straight line; past the table,
// both climb by their whole win, so the line goes on at 177,147 to 436,500. 4.0.5's top, Ho! Champion (500,000 on Windows: 26 wins;
// 1,000,000 on the Mac: 28), meets 5.0.5's Shootist; 5.0.5's Antares Kid and Ho! Champion lie past 4.0.5's ladder
// (docs/points-scales.md). (The fit this replaced, 0.1175 x 4.0.5's ^ 0.905 over simulated careers, put 4.0.5's top at Ranger.)
const P405 = { old: { k: 0.1175, e: 0.905 }, t: null };
function climbs() {
  if (P405.t) return P405.t;
  const R4 = HO.RULESETS['405'], R5 = HO.RULESETS.original, w4 = R4.masterPoints(116), w5 = R5.masterPoints(140);
  const T4 = [0], T5 = [0];
  while (T5[T5.length - 1] < 2e8 && T5.length < 5000) { T4.push(R4.addMasterPoints(T4[T4.length - 1], w4)); T5.push(R5.addMasterPoints(T5[T5.length - 1], w5)); }
  return (P405.t = { T4, T5, w4, w5 });
}
function along(A, B, x, wa, wb) {
  if (!(x > 0)) return 0;
  const n = A.length - 1;
  if (x >= A[n]) return Math.round(B[n] + (x - A[n]) * wb / wa);
  let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (A[m] <= x) lo = m; else hi = m; }
  return Math.round(B[lo] + (x - A[lo]) * (B[hi] - B[lo]) / (A[hi] - A[lo]));
}
const to405 = (rs, p5) => { const c = climbs(); return along(c.T5, c.T4, p5, c.w5, c.w4); };
const to505 = (rs, p4) => { const c = climbs(); return along(c.T4, c.T5, p4, c.w4, c.w5); };
// (once: the 4.0.5 points the first migration below put on 5.0.5's scale by the fit, put there again by wins; a profile the first
// migration reaches now is converted by wins already and marked so)
function rescale405() {
  try {
    if (localStorage.getItem('ho5.points505w')) return;
    localStorage.setItem('ho5.points505w', '1');
    let pr = {}; try { pr = JSON.parse(localStorage.getItem('ho5.profile') || '{}') || {}; } catch (e) {}
    if (!pr.games || !pr.games.length) return;
    const by = {};
    for (const g of pr.games) if (g.scale === '405') (by[g.rules] = by[g.rules] || []).push(g);
    let changed = false;
    for (const r of Object.keys(by)) {
      const E = by[r], A = E.reduce((a, g) => a + (g.points | 0), 0); if (!A) continue;
      const T4 = Math.round((A / P405.old.k) ** (1 / P405.old.e)), B = to505(HO.RULESETS[r], T4); let left = B;
      E.forEach((g, i) => { const v = i === E.length - 1 ? left : Math.round(B * (g.points | 0) / A); left -= v; g.points = v; });
      pr.points = Math.max(0, (pr.points | 0) - A + B); changed = true;
    }
    if (changed) localStorage.setItem('ho5.profile', JSON.stringify(pr));
  } catch (e) {}
}
// (once: points kept before on 4.0.5's scale, the rows joined and the wins it scored itself, put on 5.0.5's)
function points505() {
  try {
    if (localStorage.getItem('ho5.points505')) return;
    localStorage.setItem('ho5.points505', '1'); localStorage.setItem('ho5.points505w', '1');
    let pr = {}; try { pr = JSON.parse(localStorage.getItem('ho5.profile') || '{}') || {}; } catch (e) {}
    if (!pr.games || !pr.games.length) return;
    for (const r of Object.keys(HO.RULESETS)) {
      const rs = HO.RULESETS[r]; if (!sharesHallPoints(rs)) continue;
      const E = pr.games.filter(g => g.rules === r && !g.scored), T4 = E.reduce((a, g) => a + (g.points | 0), 0); if (!T4) continue;
      const T5 = to505(rs, T4); let left = T5;
      E.forEach((g, i) => { const v = i === E.length - 1 ? left : Math.round(T5 * (g.points | 0) / T4); left -= v; g.points = v; g.scale = '405'; });
      pr.points = Math.max(0, (pr.points | 0) - T4 + T5);
    }
    localStorage.setItem('ho5.profile', JSON.stringify(pr));
  } catch (e) {}
}
// the player's row in a Master Point List, set to the shared total (a table whose checksum is already wrong is left for the
// ruleset to wipe, as 4.0.5 does)
function hallShare(T, rs) {
  const name = localStorage.getItem('ho5.name'), M = T.master, H = rs.hall;
  if (!name || H.sum(M.list) !== (M.sum | 0)) return T;
  const pts = to405(rs, profile().points | 0);
  let i = M.list.findIndex(r => r.name === name);
  if (i < 0) { if (!pts) return T; i = Math.min(M.list.length, 24); M.list[i] = { name, points: 0 }; }
  M.list[i].points = pts;
  M.list.sort((a, b) => b.points - a.points);
  M.sum = H.sum(M.list);
  return T;
}
function rankOf(points) { const R = HO.DATA.ranks || []; let i = 0; while (i + 1 < R.length && points >= R[i + 1][1]) i++; return i; }
// The rulesets with 5.0.5's ranks: a difficulty rating and master points,
// and no rank table of their own (rs.RANKS: 4.0.5's ten ranks, shown by its
// rs.hall below). Original (5.0.5) and Palm OS 5 (the same code); 1.2, 2.0,
// 3.0.1 and the Claude rules have no ranks.
const hasRanks = (g) => { const rs = HO.rules(g); return !!(rs.masterPoints && rs.difficulty && !rs.RANKS); };
// the Palm OS names a star at a new rank (rs.nameAStar.when 'rank', tFRM 2900)
const afterRank = (RS) => { const NS = RS.nameAStar; return NS && NS.when === 'rank' && !NS.inRank ? (then) => openNameStar(then) : null; };
function awardMasterPoints(byComputer) {
  if (!G || !G.over || G.mpDone || !hasRanks(G) || hotSeat()) return;
  G.mpDone = true;
  const won = G.winner === ME || (G.winners || []).includes(ME);
  // CONFIRMED (7 Dec 2026): 5.0.5 gives a win's points however the last turn was played. The win check (FUN_1007acf0) sends
  // the points report (0x436) to every winner, and the award (FUN_100b24c0) checks only the demo (FUN_100c1a80); neither
  // looks at Auto Play. Until then the remake gave none when the computer played your last turn; byComputer now only keeps the rank window from opening over Auto Play.
  if (!won) return;
  const RS = HO.rules(G);
  const d = RS.ratingOf ? RS.ratingOf(G) : RS.difficulty(Object.assign({}, G.opts, { armageddons: G.armageddons || 0, won: true, year: G.year }));
  const pr = profile(), before = rankOf(pr.points);
  // rs.addMasterPoints: a ruleset that caps what one win may add (5.0.5)
  const was = pr.points, id = G.opts.seed;
  // rs.scoredOnce: how many games won the program remembers by their number (5.0.5 FUN_1005e2b0 and FUN_100b24c0, the Palm FUN_00041348 and
  // FUN_000414a6: ten); one of them won again, from an earlier save, says its points again and adds none, and opens no rank window
  // (a demo's game, its file marked so, never adds any: the same two)
  const again = !!G.demo505 || RS.scoredOnce > 0 && pr.games.filter(g => g.rules === G.rules && g.id != null).slice(-RS.scoredOnce).some(g => g.id === id);
  const now = RS.addMasterPoints ? RS.addMasterPoints(was, RS.masterPoints(d), G.joinPoints) : was + RS.masterPoints(d), pts = now - was;
  if (!again) { pr.points = now; pr.games.push(Object.assign({ date: new Date().toISOString().slice(0, 10), year: G.year, difficulty: d, points: pts, rules: G.rules }, RS.scoredOnce ? { id } : null)); }
  try { localStorage.setItem('ho5.profile', JSON.stringify(pr)); } catch (e) {}
  const rep = { text: HO.report(79, d, fmt(pts)), icon: 'm9035', won: true }; // (0x436: its action opens the You Won window, FUN_10060580; the Palm's FUN_00041604)
  me().inbox.push(rep); G.wonReport = rep;
  const after = rankOf(pr.points);
  const named = afterRank(RS);
  // the rank window comes after the You Won window (5.0.5, FUN_10060580;
  // the Palm's Game Over form), which the winner's report opens (openWinWindows)
  if (after > before && youWonWords() && !G.conqueredSeen && !byComputer) { G.rankAfter = after; return; }
  if (after > before) setTimeout(() => showRank(after, named), 300);
}
// Points for every edition (Jake, 3 Dec 2026: "credit for playing any version … how many points they've earned in each game and at
// what levels"). The editions with no points of their own (Mac 1.0, 1.2 and 2.0.1, DOS 2.0.1, 3.0.1, the Claude and Gemini rules)
// score a win as 5.0.5 would: its difficulty for the game's settings, its points for that difficulty and its cap on one win, added
// to the same total (the remake's own scoring: none of them kept points). Each win in "ho5.profile" keeps its edition (rules), so
// the Points window adds them up edition by edition; the total is the one every edition with ranks names a rank from.
const ownScoring = (rs) => !!(rs && ((rs.masterPoints && rs.difficulty && !rs.RANKS) || rs.gameCenter));
// a win scored as 5.0.5 would (the settings as 5.0.5 reads them: an IQ named as the older editions name it, the middle of 5.0.5's
// band for it (FUN_1006f640: skill from (IQ - 50) x 2/3, under 25 Dumb, 50 Average, 75 Smart); computers that start as you do where
// the edition has no choice for theirs; a size by name on 5.0.5's slider), added to the total. Returns [difficulty, points].
// a game's difficulty as 5.0.5 would rate it (rs.difficulty of js/rules-original.js, on the game's options mapped onto 5.0.5's)
function diff505(g, o) {
  const O = HO.RULESETS.original, IQN = { dumb: 69, average: 106, smart: 144, diabolical: 181 }, SZ = { tiny: 10, small: 25, medium: 50, large: 75, xl: 88, 'x-large': 88, xlarge: 88, huge: 100, humongous: 100 };
  o = o || g.opts || {};
  return O.difficulty(Object.assign({}, o, { iqNum: typeof o.iqNum === 'number' ? o.iqNum : IQN[String(o.iq).toLowerCase()] ?? 100, cstart: o.cstart || o.start || 'normal',
    size: typeof o.size === 'number' ? o.size : SZ[String(o.size).toLowerCase()] ?? 50, armageddons: g.armageddons || 0, won: true, year: g.year }));
}
function score505(g) {
  const O = HO.RULESETS.original, o0 = g.opts || {};
  // (a 4.0.5 game: its skill as the 5.0.5 home system with the same money, income, metal and people (rules-405.js SKILLS against
  // rules-original.js's), the computers' start from their intelligence as 4.0.5 sets it (FUN_004768cc))
  const HOME = { novice: 'thriving', beginner: 'advanced', normal: 'normal', advanced: 'backward', expert: 'barren' }, C405 = { dumb: 'expert', average: 'advanced', smart: 'normal', diabolical: 'novice' };
  const o = sharesHallPoints(HO.rules(g)) ? Object.assign({}, o0, { start: HOME[o0.start] || 'normal', cstart: HOME[C405[String(o0.iq).toLowerCase()]] || 'normal' }) : o0;
  const d = diff505(g, o);
  const pr = profile(), was = pr.points;
  pr.points = O.addMasterPoints ? O.addMasterPoints(was, O.masterPoints(d), g.joinPoints) : was + O.masterPoints(d);
  const pts = pr.points - was;
  pr.games.push({ date: new Date().toISOString().slice(0, 10), year: g.year, difficulty: d, points: pts, rules: g.rules, scored: 'original' });
  try { localStorage.setItem('ho5.profile', JSON.stringify(pr)); } catch (e) {}
  return [d, pts];
}
function awardEditionPoints(byComputer) {
  if (!G || !G.over || G.epDone || hotSeat()) return;
  const RS = HO.rules(G), O = HO.RULESETS.original; if (isAIRules(G.rules) || ownScoring(RS) || sharesHallPoints(RS) || !O || !O.difficulty || !O.masterPoints) return; // (the AI rules: their own Hall, aiHallRecord, no points)
  G.epDone = true;
  const won = G.winner === ME || (G.winners || []).includes(ME);
  if (!won) return; // (as 5.0.5's: the points however the last turn was played, awardMasterPoints)
  const [d, pts] = score505(G);
  if (pts > 0) toast(tl('%s points for this win (scored as 5.0.5 would, difficulty %s).', fmt(pts), String(d)));
}
// The Points window (the Ho menu's "Your points…"): the total, then each edition's wins, points, highest difficulty and the rank
// the total holds there (an edition with ranks: its own table), then the last 30 wins with their editions.
function openPoints() {
  const pr = profile(), by = {}, tot = pr.points | 0;
  for (const g of pr.games) { const k = g.rules || ''; const b = by[k] = by[k] || { wins: 0, points: 0, top: 0, own: true }; b.wins++; b.points += g.points | 0; b.top = Math.max(b.top, g.difficulty | 0); if (g.scored) b.own = false; }
  const rankIn = (k) => { const rs = HO.RULESETS[k]; if (!rs) return '—';
    if (rs.RANKS && rs.hall && rs.hall.rank) return rs.hall.rank(sharesHallPoints(rs) ? to405(rs, tot) : tot, G && G.rules === k ? G : null);
    if ((rs.masterPoints && rs.difficulty) || rs.gameCenter) return (HO.DATA.ranks[rankOf(tot)] || [])[0] || '—';
    return '—'; };
  const yr = (k) => { const rs = HO.RULESETS[k], e = rs.edition || {}; return famKey(familyOf(k)) === 'remake' ? 9999 : +(e.year || rs.year) || 9000; };
  const ids = Object.keys(HO.RULESETS).filter(k => !HO.RULESETS[k].hidden && !isAIRules(k)).sort((a, b) => yr(a) - yr(b)); // (by year: the remake's own rules last)
  const row = (name, b, rank, note) => el('tr', null, el('td', null, name, note ? el('small', null, ' ' + note) : null), el('td', null, String(b ? b.wins : 0)), el('td', null, fmt(b ? b.points : 0)), el('td', null, b && b.top ? String(b.top) : '—'), el('td', { style: 'white-space: nowrap' }, rank));
  const body = el('div', { class: 'rank points' },
    el('h3', null, tl('Total points: %s', fmt(tot))),
    el('p', { class: 'sub' }, 'Every win earns points, in every edition, on 5.0.5’s scale. 5.0.5, the Palm, iOS and Android score a win their own way; the other editions, 4.0.5 too, are scored as 5.0.5 would. Each edition with ranks names your rank from the total; 4.0.5 reads it on its own scale, converted win for win: the same number of wins at each edition’s hardest game gives the same place on both.'),
    el('table', { class: 'ptable' }, el('tr', null, el('th', null, 'Edition'), el('th', null, 'Wins'), el('th', null, 'Points'), el('th', null, 'Highest difficulty'), el('th', null, 'Rank')),
      ...ids.map(k => row(editionLabel(k), by[k], rankIn(k), ownScoring(HO.RULESETS[k]) && !sharesHallPoints(HO.RULESETS[k]) ? '' : tl('(scored as 5.0.5)'))),
      ...(by[''] ? [row(tl('Edition not recorded'), by[''], '—')] : [])));
  if (pr.games.length) body.append(el('h4', null, 'Wins'), el('table', { class: 'ptable' }, el('tr', null, el('th', null, 'Date'), el('th', null, 'Edition'), el('th', null, 'Year'), el('th', null, 'Difficulty'), el('th', null, 'Points')),
    ...pr.games.slice(-30).reverse().map(g => el('tr', null, el('td', null, g.date), el('td', null, g.rules && HO.RULESETS[g.rules] ? editionLabel(g.rules) : '—'), el('td', null, g.year ? String(g.year) : '—'), el('td', null, g.difficulty ? String(g.difficulty) : '—'), el('td', null, fmt(g.points))))));
  modal('Your points', body, { cls: 'mid' });
}
// Game Center (rs.gameCenter, iOS 1.2.9): the app keeps master points and
// games won on Game Center leaderboards, with seven achievements. The remake
// keeps that record in the browser (localStorage, the ruleset's own key), and
// the ruleset says what a finished game earns (gameCenter.gameOver): once a
// game, when it ends for you (won, lost, or you were eliminated), the points
// report (79), a new rank's window, then the Name a Star window
// (rs.nameAStar) when the record asks for one; Cancel there stops the asking.
// The Game menu's "Game Center…" shows the record.
// One rank for 5.0.5's family (Jake, 3 Dec 2026): 5.0.5, the Palm, iOS and Android rank by the same master points (the same 25
// ranks, award and cap), so they share one total, "ho5.profile". The Game Center records (iOS, Android) keep their achievements and
// games won under their own keys and take their points from the shared total; a rank already reached in any of them is dated in
// the record, so it isn't announced again. Once, the points a record had earned on its own are added to the shared total.
function joinRanks() {
  try {
    if (localStorage.getItem('ho5.ranksJoined')) return;
    const pr = profile(), today = new Date().toISOString().slice(0, 10);
    for (const rs of Object.values(HO.RULESETS)) {
      const GC = rs && rs.gameCenter; if (!GC || !GC.key) continue;
      const r = JSON.parse(localStorage.getItem(GC.key) || 'null'), pts = r ? r.master_points | 0 : 0;
      if (pts > 0) { pr.points += pts; pr.games.push({ date: today, year: 0, difficulty: 0, points: pts, rules: Object.keys(HO.RULESETS).find(k => HO.RULESETS[k] === rs) }); }
    }
    localStorage.setItem('ho5.profile', JSON.stringify(pr)); localStorage.setItem('ho5.ranksJoined', '1');
  } catch (e) {}
}
function gameCenterRec(GC) {
  joinRanks();
  let r = null; try { r = JSON.parse(localStorage.getItem(GC.key) || 'null'); } catch (e) {}
  const pr = profile(); if (!r && !pr.points) return r;
  r = Object.assign(GC.blank(), r || {}); r.master_points = pr.points;
  const cur = rankOf(pr.points), R = HO.DATA.ranks || [], ranks = r.ranks = Object.assign({}, r.ranks);
  let sum = 0, k = 0; const when = (i) => { for (; k < pr.games.length && sum < R[i][1]; k++) sum += pr.games[k].points || 0; return (pr.games[k - 1] || {}).date || new Date().toISOString().slice(0, 10); };
  for (let i = 0; i <= cur; i++) if (!ranks[i]) ranks[i] = i ? when(i) : (pr.games[0] || {}).date || new Date().toISOString().slice(0, 10);
  return r;
}
function awardGameCenter() {
  const rs = G && HO.rules(G), GC = rs && rs.gameCenter;
  if (!GC || G.gcDone || hotSeat() || !(G.over || !me().alive)) return;
  G.gcDone = true;
  const won = !!G.over && (G.winners || [G.winner]).includes(ME);
  const d = won && rs.difficulty ? rs.difficulty(Object.assign({}, G.opts, { armageddons: G.armageddons || 0, won: true, year: G.year })) : 0;
  const r = GC.gameOver(gameCenterRec(GC), { gameId: String(G.opts.seed), won, difficulty: d, joined: G.joinPoints }, keptStars(G.rules).length);
  try { localStorage.setItem(GC.key, JSON.stringify(r.rec)); } catch (e) {}
  if (r.points) { const pr = profile(); pr.points = r.rec.master_points; pr.games.push({ date: new Date().toISOString().slice(0, 10), year: G.year, difficulty: d, points: r.points, rules: G.rules }); try { localStorage.setItem('ho5.profile', JSON.stringify(pr)); } catch (e) {} } // (the shared total)
  // (the report is 0x436: in iOS its action is +[EndGameLayer youWon] 0x10009cd18, the You Won dialog, as it comes up (Jake's iOS shot 341: the dialog over
  // the map, this report in the bar); so it is the win report here (big: the You Won picture), and the rank window waits for it: youWon, then doUpdateMPs)
  const winRep = won && youWonWords() && !G.conqueredSeen;
  if (r.points) { const rep = Object.assign({ text: HO.report(79, d, fmt(r.points)), icon: 'm9035' }, winRep ? { big: 'p3030' } : {}); me().inbox.push(rep); if (won) G.wonReport = rep; }
  const decline = () => { const rec = gameCenterRec(GC) || GC.blank(); rec.starsDeclined = true; try { localStorage.setItem(GC.key, JSON.stringify(rec)); } catch (e) {} };
  // (rs.nameAStar.inRank, iOS: the rank window asks for the name itself, after a new rank and, with none, while fewer stars are named than the rank
  // (-[EndGameLayer doUpdateMPs] 0x10009ce54, RankLevelDialogLayer); no Name a Star window follows it. Its cross is not yet kept as the decline (+0x373))
  const inRank = rs.nameAStar && rs.nameAStar.inRank;
  const name = r.askName && rs.nameAStar && !inRank ? () => openNameStar(null, decline) : null;
  if ((r.newRank || (inRank && r.askName)) && winRep && r.points) { G.rankAfter = r.rank; return; } // (openWinWindows shows it after You Won)
  if (r.newRank || (inRank && r.askName)) setTimeout(() => showRank(r.rank, name), 300);
  else if (name) setTimeout(name, 300);
}
function openGameCenter() {
  const GC = HO.RULESETS[rulesId()] && HO.RULESETS[rulesId()].gameCenter; if (!GC) return;
  if (GC.leaderboards.length && (screensOf(rulesId()) || {}).gameCenterButtons) return openGameCenterScreen('leaderboards');
  const rec = Object.assign(GC.blank(), gameCenterRec(GC) || {}), R = HO.DATA.ranks || [], cur = rankOf(rec.master_points);
  const body = el('div', { class: 'rank gamecenter' },
    A.jpg[cur] ? el('img', { src: A.jpg[cur], alt: '' }) : null, R[cur] ? el('h3', null, R[cur][0]) : null,
    GC.leaderboards.length ? el('h4', null, 'Leaderboards') : null, GC.leaderboards.length ? el('table', { class: 'ptable' }, ...GC.leaderboards.map(b => el('tr', null, el('td', null, b.title), el('td', null, fmt(rec[b.id] || 0))))) : null,
    GC.achievements.length ? el('h4', null, 'Achievements') : null, GC.achievements.length ? el('table', { class: 'ptable' }, ...GC.achievements.map(a => { const n = (rec.achievements || {})[a.id] || 0; return el('tr', { class: n >= a.goal ? 'me' : '' }, el('td', null, n >= a.goal ? '★ ' : null, a.title), el('td', null, a.goal > 1 ? `${fmt(n)} of ${fmt(a.goal)}` : n ? 'Done' : '')); })) : null,
    // no leaderboards (Android): just the points the app kept in its preferences file
    GC.leaderboards.length ? null : el('p', null, `Master points: ${fmt(rec.master_points)}`),
    el('p', { class: 'sub' }, GC.note || 'The app kept these on Game Center; here they stay in this browser.'));
  modal(GC.title || 'Game Center', body, { cls: 'mid' });
}
function showRank(i, then) {
  then = afterStar(then); // (a star named in it is asked about after it)
  const R = HO.DATA.ranks[i];
  // 5.0.5's rank window has the star-name field itself (rs.nameAStar.inRank,
  // FUN_1005e2b0, PPob 156): OK with a name keeps it, unless it is taken (the
  // alert, and the window stays); OK blank or Cancel names none. Its words:
  // NS.title, the ability or NS.allEarned, NS.cancel and NS.ok
  const NS = G && HO.rules(G).nameAStar, inRank = NS && NS.when === 'rank' && NS.inRank;
  // (a skin's own rank window, with the star field in it: T.window('rank', rank, then, helpers))
  if (NS && skinWindow('rank', i, then, { NS, jpg: A.jpg[i], taken: (n) => starTaken(NS, G.rules, n), keep: (n) => { keepStar(NS, G.rules, n); toast(UIL.t('“%s” will be among the stars of your next galaxies.', n)); } })) return;
  const body = el('div', { class: 'rank' },
    el('img', { src: A.jpg[i], alt: '' }),
    el('p', null, 'Congratulations! You have achieved the rank of:'), el('h3', null, R[0]));
  // the ability (STR# 6003.20), or NS.allEarned (5.0.5: pane 3, under the star's field)
  const ability = R[2] ? el('p', null, `You have earned the ability to ${R[2]}.`) : inRank && NS.allEarned ? el('p', null, NS.allEarned) : null;
  if (ability && !inRank) body.append(ability);
  if (inRank) {
    const inp = el('input', { name: 'star', maxlength: NS.max || 11, autocomplete: 'off', 'aria-label': 'Star name' }), err = el('p', { class: 'note', role: 'alert' });
    const ok = () => {
      const n = inp.value.trim().slice(0, NS.max || 11);
      if (n && starTaken(NS, G.rules, n)) { if (!(T.notice && T.notice(NS.taken.replace('%s', n), null, true))) { err.textContent = NS.taken.replace('%s', n); Sound.play(4000); } inp.select(); return; }
      if (n) { keepStar(NS, G.rules, n); toast(UIL.t('“%s” will be among the stars of your next galaxies.', n)); }
      closeModal(); if (then) then();
    };
    body.append(el('form', { class: 'newgame namestar', onsubmit: (e) => { e.preventDefault(); ok(); } }, el('p', null, NS.text), el('label', null, el('span', null, 'Star name'), inp), err, ability,
      el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: () => { closeModal(); if (then) then(); } }, NS.cancel || 'Cancel'), el('button', { type: 'submit' }, NS.ok || 'OK'))));
  } else body.append(el('div', { class: 'btns right' }, el('button', { onclick: () => { closeModal(); if (then) then(); } }, 'OK')));
  Sound.play(7021);
  modal(inRank && NS.title || 'New rank', body, { cls: 'mid' });
}
function openRanks() {
  if (skinWindow('ranks')) return; // (a skin's own Rank history: the 1.2 skin's list box)
  const pr = profile(), cur = rankOf(pr.points), R = HO.DATA.ranks || [];
  const body = el('div', { class: 'rank' },
    el('img', { src: A.jpg[cur], alt: '' }),
    el('h3', null, R[cur][0]), el('p', null, `Total master points: ${fmt(pr.points)}`),
    el('p', { class: 'sub' }, 'You earn master points by winning games with the 5.0.5, Palm OS 5, iOS, Android or 4.0.5 rules: one total for all of them, and each edition names your rank from its own table. The harder the game, the more points.'),
    el('table', { class: 'ptable' }, el('tr', null, el('th', null, 'Rank'), el('th', null, 'Points'), el('th', null, 'Unlocks')),
      ...R.map((r, i) => el('tr', { class: i === cur ? 'me' : '' }, el('td', null, i <= cur ? '★ ' : null, r[0]), el('td', null, fmt(r[1])), el('td', null, r[2] || '')))));
  if (pr.games.length) body.append(el('h4', null, 'Wins'), el('table', { class: 'ptable' }, el('tr', null, el('th', null, 'Date'), el('th', null, 'Year'), el('th', null, 'Difficulty'), el('th', null, 'Points')),
    ...pr.games.slice(-30).reverse().map(g => el('tr', null, el('td', null, g.date), el('td', null, g.year ? String(g.year) : '—'), el('td', null, g.difficulty ? String(g.difficulty) : '—'), el('td', null, fmt(g.points))))));
  modal('Rank history', body, { cls: 'mid' });
}
// ---------- the Hall of Fame, the Hall of Shame and the Master Point List ----------
// rs.hall (4.0.5): a ruleset's own record of games, kept in localStorage per
// ruleset ("ho5.hall.<rules>", the stand-in for 4.0.5's haloffam.ho; 5.0.5's
// rank history is "ho5.profile"). The ruleset makes each entry and keeps the
// tables (hall.entry(G, player, won), hall.record(tables, entry, won)), says
// who is out (hall.out), and gives the rank names, pictures and dates; this
// skin writes an entry once a game for each human who wins or is eliminated
// (G.hallDone, as 4.0.5's bit at game +0x160) and draws the three windows
// (the Game menu, in each skin's style; 4.0.5's Options menu).
const hasHall = (g) => !!(g && HO.rules(g).hall);
const hallKey = (g) => 'ho5.hall.' + g.rules;
// Every edition's Hall in one window (Jake, 18 Nov 2026): each entry keeps the ruleset and skin it was played in (e.rules, e.skin;
// older entries take their Hall's ruleset), and the window's Edition list shows this edition's (the version's own Hall, as it kept
// it), every edition's, or another one's. Each entry is drawn by its own edition's Hall (its date, Details and Play Again).
const hallRulesets = () => Object.keys(HO.RULESETS).filter(r => HO.RULESETS[r].hall && !HO.RULESETS[r].hidden);
function hallLocal(rules, kind) {
  const L = [];
  for (const r of rules === '*' ? hallRulesets() : [rules]) {
    let T = {}; try { T = JSON.parse(localStorage.getItem('ho5.hall.' + r) || '{}') || {}; } catch (e) { T = {}; }
    for (const e of T[kind] || []) L.push(Object.assign({}, e, { rules: e.rules || r }));
  }
  return rules === '*' ? L.sort((a, b) => (b.time || 0) - (a.time || 0)) : L;
}
const hallOf = (e) => (e && e.rules && e.rules !== G.rules && HO.RULESETS[e.rules] && HO.RULESETS[e.rules].hall) || HO.rules(G).hall;
// (another edition's entry: its date as that edition writes it, with this game's patch and language: 4.0.5's unpatched year is 126)
const hallDate = (e) => hallOf(e).date(e.time, e.rules && e.rules !== G.rules ? { rules: e.rules, opts: { patch: G.opts.patch, lang: G.opts.lang } } : G);
const hallEdition = (r) => { const rs = HO.RULESETS[r] || {}, v = (rs.edition || {}).version || rs.version; return v ? `${editionName(r)} ${v}` : editionName(r); };
function hallTables(g) {
  let T = {};
  try { T = JSON.parse(localStorage.getItem(hallKey(g)) || '{}') || {}; } catch (e) { T = {}; }
  T = { fame: T.fame || [], shame: T.shame || [], master: T.master || { list: [], sum: 0 } };
  const rs = HO.rules(g);
  return sharesHallPoints(rs) ? hallShare(T, rs) : T;
}
// the site's daily totals (js/cloud.js, API.count): a game begun, one finished (won, or you are out: once a game; an online one by its first seat), and each minute played: the page in sight and touched in the last three
function tally(what, g, n) { try { if (CLOUD && g) CLOUD.count(what, g.rules, n); } catch (e) {} }
function tallyEnd() {
  if (!G || G.tallied || !me() || (G.online && ME !== 0) || (!(G.over || HO.hasWon(G, ME)) && me().alive !== false)) return;
  G.tallied = true; tally('finished', G); // (kept with the game, like G.hallDone)
}
let touchedAt = 0; for (const t of ['pointerdown', 'pointermove', 'keydown', 'wheel']) addEventListener(t, () => { touchedAt = Date.now(); }, { capture: true, passive: true });
setInterval(() => { if (G && $('#titlescreen') && $('#titlescreen').hidden && document.visibilityState === 'visible' && Date.now() - touchedAt < 180000) tally('minutes', G, 1); }, 60000);
// Daily totals (admin), in the Ho! menu: the last 30 days, and the versions played in them
function openTotals(days) {
  days = days || 30; const box = el('div', { class: 'starbybox' }, el('p', { class: 'sub' }, 'Looking them up…'));
  const pick = el('select', { 'aria-label': 'Days', onchange: () => openTotals(+pick.value) }, ...[7, 30, 90, 365].map(n => el('option', { value: n, selected: n === days ? 'selected' : false }, tl('The last %s days', n))));
  modal('Daily totals (admin)', el('div', { class: 'namedstars totals' }, el('p', { class: 'sub' }, 'Numbers only: nobody knows whose games they are. Browsers that ask not to be tracked aren’t counted.'), el('p', null, pick), box,
    el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'OK'))), { cls: 'mid' });
  CLOUD.listTotals(days).then((L) => {
    if (!box.isConnected) return; box.innerHTML = ''; if (!L.length) { box.append(el('p', { class: 'sub' }, 'None yet.')); return; }
    const sum = (A) => A.reduce((t, x) => ({ started: t.started + x.started, finished: t.finished + x.finished, minutes: t.minutes + x.minutes }), { started: 0, finished: 0, minutes: 0 });
    const by = (k) => { const m = new Map(); for (const x of L) m.set(x[k], (m.get(x[k]) || []).concat(x)); return [...m]; }, hours = (n) => (n / 60).toLocaleString(document.documentElement.lang || 'en', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const name = (d) => new Date(d * 86400000).toLocaleDateString(document.documentElement.lang || 'en', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: days > 90 ? 'numeric' : undefined });
    const row = (a, t, tag) => el('tr', null, el(tag || 'td', { translate: 'no' }, a), ...[t.started, t.finished, hours(t.minutes)].map(v => el(tag || 'td', { class: 'num' }, String(v))));
    const table = (first, rows) => el('table', { class: 'ptable' }, el('thead', null, el('tr', null, ...[first, 'Started', 'Finished', 'Hours'].map((t, i) => el('th', i ? { class: 'num' } : null, t)))), el('tbody', null, ...rows));
    box.append(table('Day', [row(tl('Total'), sum(L), 'th'), ...by('day').sort((a, b) => b[0] - a[0]).map(([d, A]) => row(name(d), sum(A)))]), table('Version', by('rules').map(([r, A]) => [r, sum(A)]).sort((a, b) => b[1].started - a[1].started || b[1].minutes - a[1].minutes).map(([r, t]) => row(editionLabel(r), t))));
  }, (e) => { if (box.isConnected) { box.innerHTML = ''; box.append(el('p', { class: 'sub' }, CLOUD.errorText(e))); } });
}
function recordHall() {
  tallyEnd();
  if (!hasHall(G)) return;
  const H = HO.rules(G).hall, done = G.hallDone = G.hallDone || {};
  // (online: this computer's player only; each player's computer keeps its own)
  for (const p of G.online ? [me()] : HO.humans(G)) {
    // (again: 3.0.1's player number 16 and up, entered again every turn after the win, rs.winEveryTurn)
    const again = p === me() && G.hallAgain, won = (!!G.over || again) && HO.hasWon(G, p.id); if (p === me()) delete G.hallAgain;
    if (done[p.id] && !again) continue;
    if (!won && !H.out(G, p)) continue;
    const e = H.entry(G, p, won);
    if (again) e.year = G.winYear; // (AddToHall @144796 writes the win's year, +0xc)
    e.time = Math.floor(Date.now() / 1000);
    e.rules = G.rules; e.skin = (window.HOSKINS && HOSKINS.current) || null; // (the edition and skin it was played in; the shared Hall keeps the skin too, js/cloud.js postHall)
    // (a copy: hall.record keeps the entry it is given)
    const shared = Object.assign({}, e);
    let T = null;
    try { T = H.record(hallTables(G), e, won); localStorage.setItem(hallKey(G), JSON.stringify(T)); } catch (err) {}
    // (the player's win: scored as 5.0.5 would, into the shared total, and the player's row set to the total on this edition's
    // scale, hallShare; other names keep 4.0.5's own points)
    const RS = HO.rules(G);
    if (T && won && sharesHallPoints(RS) && p.name === localStorage.getItem('ho5.name') && HO.RULESETS.original) {
      const [d, pts] = score505(G);
      try { localStorage.setItem(hallKey(G), JSON.stringify(hallShare(T, RS))); } catch (err) {}
      if (pts > 0) toast(tl('%s points for this win (scored as 5.0.5 would, difficulty %s).', fmt(pts), String(d)));
    }
    done[p.id] = 1;
    // the shared Hall too, when signed in (else the offer, once the game's own windows are done)
    if (!again) cloudHall({ rules: G.rules, edition: editionLabel(G.rules), kind: won ? 'fame' : 'shame', entry: shared, name: p.name });
  }
}
// a list box: rows of cells laid out on the window's tab stops (--cols),
// one row selected; dbl: what a double click does
function hallListBox(rows, cols, sel, onSel, dbl) {
  const lb = el('div', { class: 'lb', role: 'listbox', tabindex: 0, style: `--cols: ${cols}` });
  const mark = () => lb.querySelectorAll('.lbrow').forEach((r, i) => { r.classList.toggle('sel', i === sel); r.setAttribute('aria-selected', i === sel ? 'true' : 'false'); });
  rows.forEach((cells, i) => {
    const r = el('div', { class: 'lbrow', role: 'option', onclick: () => { sel = i; mark(); if (onSel) onSel(i); } }, ...cells.map(c => el('span', null, c)));
    if (dbl) r.addEventListener('dblclick', () => dbl(i));
    lb.append(r);
  });
  lb.addEventListener('keydown', (e) => {
    if (!rows.length || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    e.preventDefault(); sel = Math.max(0, Math.min(rows.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); mark(); if (onSel) onSel(sel);
  });
  mark();
  return lb;
}
const hallHeads = (names, cols) => el('div', { class: 'lbhead', style: `--cols: ${cols}` }, ...names.map(n => el('span', null, n)));
// The Hall of Fame / Hall of Shame window (dialog 386, FUN_0046c8fe,
// FUN_0049883d): "Hall of Fame" or "Hall of Shame"; Name, When, Difficulty
// on the list's tab stops (92, 209); the first row selected; Details (dimmed
// with no entries) opens the Summary of the selected game.
// ---------- the AI rules' own Hall (Jake, 14 Dec 2026) ----------
// The rules the AIs rebuilt from the manual (the "AI homages" family: Claude's, Gemini's) keep a Hall of their own. Their games never
// go into the versions' Halls or the shared points total ("Your points…"); they are a curiosity beside the originals, not one of them.
// A human who wins goes into its Hall of Fame, one who loses or is out into its Hall of Shame, once a game, with the year it ended. Not
// rated: New Game says these rules have no rating, so the entry's difficulty is 0 (the shared Hall wants one) and it lists the newest. This computer keeps "ho5.hall.ai" (every AI ruleset's, each entry with its rules and skin); Everyone is the cloud's Hall
// of each AI ruleset (js/cloud.js keeps a Hall per ruleset), never mixed with the versions'. The window is the remake's own.
const isAIRules = (r) => famKey(familyOf(r)) === 'remake';
const aiHallRulesets = () => Object.keys(HO.RULESETS).filter(r => isAIRules(r) && !HO.RULESETS[r].hidden);
const aiGame = () => !!(G && isAIRules(G.rules));
function aiHallTables() {
  let T = {}; try { T = JSON.parse(localStorage.getItem('ho5.hall.ai') || '{}') || {}; } catch (e) { T = {}; }
  return { fame: T.fame || [], shame: T.shame || [] };
}
function aiHallRecord() {
  if (!aiGame()) return;
  const done = G.aiHallDone = G.aiHallDone || {};
  for (const p of G.online ? [me()] : HO.humans(G)) {
    if (done[p.id]) continue;
    const won = !!G.over && (G.winners || [G.winner]).includes(p.id);
    if (!won && !G.over && p.alive !== false) continue;
    done[p.id] = 1;
    const kind = won ? 'fame' : 'shame', humans = HO.humans(G).length;
    const e = { name: p.name, time: Math.floor(Date.now() / 1000), difficulty: 0, year: G.year, humans, computers: G.players.length - humans,
      armageddons: G.armageddons || 0, rules: G.rules, skin: (window.HOSKINS && HOSKINS.current) || null };
    const T = aiHallTables(); T[kind].unshift(e); T[kind] = T[kind].slice(0, 100);
    try { localStorage.setItem('ho5.hall.ai', JSON.stringify(T)); } catch (err) {}
    cloudHall({ rules: G.rules, edition: editionLabel(G.rules), kind, entry: Object.assign({}, e), name: p.name });
  }
}
function openAIHall(kind, everyone) {
  const which = kind === 'shame' ? 'shame' : 'fame', eds = aiHallRulesets();
  const ed = UI.aiHallRules === '*' || eds.includes(UI.aiHallRules) ? UI.aiHallRules : (aiGame() ? G.rules : '*'), all = ed === '*';
  everyone = !!(everyone && CLOUD);
  const title = which === 'shame' ? 'Hall of Shame' : 'Hall of Fame', cols = '92fr 100fr 60fr 110fr 80fr';
  const cells = (e) => [e.name + (e.mine ? ' (you)' : ''), new Date((e.time || 0) * 1000).toLocaleDateString(UIL.lang || 'en'), String(e.difficulty), e.rules && HO.RULESETS[e.rules] ? editionLabel(e.rules) : '', e.skin ? skinName(e.skin) : ''].map((c, i) => (i === 2 ? (e.year ? String(e.year) : '') : c));
  const box = el('div', { class: 'hbox' });
  const edSel = el('label', { class: 'hed' }, el('span', null, 'Edition'), ' ', el('select', { 'aria-label': 'Edition', onchange: (e) => { UI.aiHallRules = e.target.value; openAIHall(kind, everyone); } },
    el('option', { value: '*', selected: all ? 'selected' : false }, 'All AI rules'),
    ...eds.map(r => el('option', { value: r, selected: ed === r ? 'selected' : false }, editionLabel(r)))));
  const radio = (label, on, go) => el('label', { class: 'chk' }, el('input', { type: 'radio', name: 'hallwhere', checked: on ? 'checked' : false, onchange: go }), el('span', null, label));
  const where = CLOUD ? el('div', { class: 'hwhere', role: 'radiogroup', 'aria-label': 'Whose games' },
    radio('This computer', !everyone, () => openAIHall(kind, false)), radio('Everyone', everyone, () => openAIHall(kind, true))) : null;
  if (everyone) hallEveryone(kind, ed, cells, cols, box, 'new', () => {}, aiHallRulesets);
  else {
    const L = aiHallTables()[which].filter(e => all || e.rules === ed);
    box.append(hallListBox(L.map(cells), cols, 0, null, null));
    if (!L.length) box.append(el('p', { class: 'sub' }, 'Nobody is in it yet.'));
  }
  const body = el('div', { class: 'hall hall-list' },
    el('div', { class: 'htitle' }, title),
    el('p', { class: 'sub' }, 'The AI-made rules keep their own Hall: their games are kept apart from the original versions’.'),
    edSel, where, hallHeads(['Name', 'When', 'Game Date', 'Edition', 'Skin'], cols), box,
    el('div', { class: 'btns' }, el('button', { onclick: closeModal }, 'OK')));
  modal(title, body, { cls: 'mid hallwin' });
}
function openHall(kind, at, everyone) {
  if (aiGame()) { openAIHall(kind, everyone); return; } // (the AI rules' own Hall)
  if (!hasHall(G)) return;
  if (skinWindow('hall', kind, at, everyone)) return;
  const H = HO.rules(G).hall, W = H.words || {}, which = kind === 'shame' ? 'shame' : 'fame';
  // (the Edition list: this game's own by default, '*' every edition's)
  const eds = hallRulesets(), ed = UI.hallRules === '*' || eds.includes(UI.hallRules) ? UI.hallRules : G.rules, all = ed === '*';
  const local = hallLocal(ed, which);
  // hall.words (3.0.1): the version's own titles and heads; hall.again: Play Again's New Game options
  const title = (kind === 'shame' ? W.shame : W.fame) || (kind === 'shame' ? 'Hall of Shame' : 'Hall of Fame'), cols = all ? '92fr 117fr 71fr 110fr' : '92fr 117fr 71fr';
  everyone = !!(everyone && CLOUD);
  let list = everyone ? [] : local;
  let sel = Math.min(at | 0, Math.max(0, list.length - 1));
  const details = () => { const i = sel; if (list[i]) openHallSummary(list[i], kind, () => openHall(kind, everyone ? 0 : i, everyone)); };
  const detailsBtn = el('button', { class: 'quiet', disabled: !list.length, onclick: details }, 'Details');
  const again = H.again && !everyone && el('button', { class: 'quiet', disabled: !list.length, onclick: () => { const e = list[sel], A0 = hallOf(e); const o = e && A0.again && A0.again(e); if (o) closeModal(), playAgain(o); } }, W.playAgain || 'Play Again');
  const edSel = eds.length > 1 ? el('label', { class: 'hed' }, el('span', null, 'Edition'), ' ', el('select', { 'aria-label': 'Edition', onchange: (e) => { UI.hallRules = e.target.value; openHall(kind, 0, everyone); } },
    el('option', { value: G.rules, selected: ed === G.rules ? 'selected' : false }, editionLabel(G.rules)),
    el('option', { value: '*', selected: all ? 'selected' : false }, 'All editions'),
    ...eds.filter(r => r !== G.rules).map(r => el('option', { value: r, selected: ed === r ? 'selected' : false }, editionLabel(r))))) : null;
  // online (js/cloud.js): this computer's Hall, as the version kept it, or
  // the one everyone shares for the edition (newest or best 25)
  const radio = (label, on, go) => el('label', { class: 'chk' }, el('input', { type: 'radio', name: 'hallwhere', checked: on ? 'checked' : false, onchange: go }), el('span', null, label));
  const order = everyone ? el('select', { 'aria-label': 'Which games', onchange: (e) => { UI.hallOrder = e.target.value; openHall(kind, 0, true); } },
    el('option', { value: 'new', selected: UI.hallOrder !== 'top' ? 'selected' : false }, 'Newest'), el('option', { value: 'top', selected: UI.hallOrder === 'top' ? 'selected' : false }, 'Best (highest difficulty)')) : null;
  const where = CLOUD ? el('div', { class: 'hwhere', role: 'radiogroup', 'aria-label': 'Whose games' },
    radio('This computer', !everyone, () => openHall(kind, 0, false)), radio('Everyone', everyone, () => openHall(kind, 0, true)), order) : null;
  const box = el('div', { class: 'hbox' });
  const cells = (e) => [e.name + (e.mine ? ' (you)' : ''), hallDate(e), String(e.difficulty)].concat(all ? [e.rules ? hallEdition(e.rules) : ''] : []);
  if (everyone) hallEveryone(kind, ed, cells, cols, box, UI.hallOrder === 'top' ? 'top' : 'new', (L, i, open) => { list = L; sel = i | 0; detailsBtn.disabled = !L.length; if (open) details(); });
  else box.append(hallListBox(list.map(cells), cols, sel, (i) => { sel = i; }, (i) => { sel = i; details(); }));
  const body = el('div', { class: 'hall hall-list' },
    el('div', { class: 'htitle' }, title), edSel, where,
    hallHeads((W.heads || ['Name', 'When', 'Difficulty']).concat(all ? ['Edition'] : []), cols),
    box,
    el('div', { class: 'btns' }, detailsBtn, again, el('button', { onclick: closeModal }, 'OK')));
  modal((kind === 'shame' ? W.shameTitle : W.fameTitle) || title, body, { cls: 'mid hallwin' });
}
// Play Again (3.0.1, hall.again): the same galaxy, from its seed, with you as
// its one human; the rest as a new game from the New Game window
function playAgain(o) {
  save();
  G = HO.newGame(Object.assign({ name: me().name, female: me().female, hints: !!Prefs.hints, keptShares: keptShares(G.rules) }, o)); tally('started', G);
  newGameSort();
  G.joinPoints = profile().points; // (the master points one win may add are capped from these, as 5.0.5 notes them at the join: rs.addMasterPoints)
  closeModal(); hideTitle(); ME = 0;
  UI.sel = openingSel(); UI.selFleet = null; UI.fitted = false; fit();
  save(); renderPanel(); draw();
  useSounds(soundsWanted(), () => { Sound.play(128); showMessages(); });
}
// The Summary window (dialog 387, FUN_0046d1e8, FUN_00498b6a): "Summary of
// Game Victory" / "Summary of Game Defeat"; the Hall of Shame's "Winner:"
// reads "Loser" (no colon, as 4.0.5). The picture box (static 1194) is left
// empty: the summary never gives it a picture.
function openHallSummary(e, kind, back) {
  const H = hallOf(e), N = H.names, shame = kind === 'shame', W = H.words || {};
  const row = (label, ...vals) => [el('span', { class: 'hl' }, label), el('span', { class: 'hv' }, ...vals.map(v => el('span', null, v)))];
  const heading = (shame ? W.loss : W.win) || (shame ? 'Summary of Game Defeat' : 'Summary of Game Victory');
  const body = el('div', { class: 'hall hall-sum' },
    el('div', { class: 'htitle' }, heading),
    el('div', { class: 'hsum' },
      // hall.summary (3.0.1): the version's own rows, [label, ...values]
      H.summary ? el('div', { class: 'hgrid' }, ...H.summary(G, e, shame).flatMap(r => row(...r))) : el('div', { class: 'hgrid' },
        ...row(shame ? (H.loser ? H.loser(G) : 'Loser') : 'Winner:', e.name), ...row('Date:', hallDate(e)), ...row('Difficulty:', String(e.difficulty)),
        ...row('# Humans:', String(e.humans)), ...row('# of Computers:', String(e.computers)), ...row('# Allies:', String(e.allies)),
        ...row('Computer Intelligence:', N.iq[e.iq] || ''), ...row('Game Date:', String(e.year)),
        ...row('Galaxy Size:', N.size[e.size] || '', N.density[e.density] || '', N.shape[e.shape] || ''),
        ...row('Player Skill:', N.skill[e.skill] || ''), ...row('Armageddons:', String(e.armageddons))),
      el('div', { class: 'hpic', 'aria-hidden': 'true' })),
    el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'OK')));
  // closing it goes back to the list it was opened from
  modal(heading, body, { cls: 'small hallwin', onClose: back });
}
// The Master Point List (dialog 388, FUN_00482b89, FUN_00482f45): "Master
// Points:"; Name, Points, Rank on tab stops 6, 142, 278; points written
// plainly ("%d"); the picture goes by the top player's points, then by the
// selected player's (hall.picture: a bitmap number; 124 isn't in 4.0.5, so
// nothing is drawn for it).
function openMasterList() {
  if (!hasHall(G)) return;
  if (skinWindow('master')) return;
  const H = HO.rules(G).hall, L = hallTables(G).master.list, cols = '6fr 136fr 136fr 101fr';
  const pic = el('div', { class: 'hpic master' });
  const show = (pts) => {
    const n = H.picture(pts | 0), src = A.img[(T.prefix || '') + 'b' + n] || `assets/skins/w95/sprites/b${n}.png`;
    pic.innerHTML = '';
    const im = el('img', { src, alt: '' }); im.onerror = () => im.remove(); pic.append(im);
  };
  show(L.length ? L[0].points : 0);
  const body = el('div', { class: 'hall hall-master' },
    el('div', { class: 'htop' }, el('div', { class: 'htitle' }, 'Master Points:'), pic),
    hallHeads(['', 'Name', 'Points', 'Rank'], cols),
    hallListBox(L.map(r => ['', r.name, String(r.points), H.rank(r.points, G)]), cols, 0, (i) => show(L[i].points)),
    el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'OK')));
  modal('Master Point List', body, { cls: 'mid hallwin' });
}
function doEndTurn(confirmed) {
  if (looking()) { lookOver(); nextSeat(); return; } // (ended already: somebody else's turn)
  if (!G || (G.over && !HO.playOn(G))) return; // (a game saved at its win by an earlier version of the page goes on)
  if (turnLock('endTurn')) return; // (Windows 4.0.5's End Turn again: FUN_0046e5f5)
  if (UI.route) finishRoute();
  if (confirmed !== true && confirmed !== 'progress' && !(keepsAuto() && autoState() === 3) /* (GiveSpendingWarning @10299c: nothing to say while the computer plays) */ && HO.feature(G, 'buildQueue') && G.opts.underfundWarnings !== false) { // (off: the Mac 1.0 skin's Spending Warnings, its manual p. 38)
    const rs = HO.rules(G), starved = rs.underfunded ? rs.underfunded(G, me()) : HO.colonies(G, ME).filter(s => s.id !== me().homeStar && !(me().budget.col[s.id] > 0));
    // 1.2's ALRT 5060 (GiveSpendingWarning @102498): one question for all of them, its own words and buttons
    const aw = starved.length ? alertWords('spend') : null;
    // (with Full Hoedown's "Every version's jokes": a colony named Kansas, Hope or Ship asks its joke instead, with the same buttons: HO.hoedownLetEmDie)
    const lj = starved.length ? HO.hoedownLetEmDie(G, starved) : null;
    if (lj) { confirmBox(HO.say(G, lj), () => doEndTurn(true), 'underfunded', aw ? [aw[1], aw[2]] : null, true); return; }
    if (aw) { confirmBox(aw[0], () => doEndTurn(true), 'underfunded', [aw[1], aw[2]]); return; }
    if (starved.length && rs.underfunded) { confirmBox(`${starved.map(s => s.name).join(', ')} ${starved.length === 1 ? 'isn’t' : 'aren’t'} getting enough money to cover ${starved.length === 1 ? 'its' : 'their'} losses. Ending the turn will cost colonists, and a colony left with none is abandoned. Go ahead?`, () => doEndTurn(true), 'underfunded'); return; }
    if (starved.length) { confirmBox(`You aren’t spending any money on ${starved.map(s => s.name).join(', ')}. Ending the turn will abandon ${starved.length === 1 ? 'it' : 'them'}. Go ahead?`, () => doEndTurn(true), 'underfunded'); return; }
  }
  keepShares(); // (the first turn's shares, for the next game's New Game: rs.sharesToKeep)
  UI.endAt = Date.now();
  // the turn time limit: this turn's time banked or taken from the bank
  timeAtEnd(me());
  // online: the orders go; the turn is played when everyone's are in (online play, below)
  if (G.online) { onlineEndTurn(); return; }
  // T.turnProgress(G, go): a skin's own status window while the turn is worked out (1.2's DLOG 7000), then go on
  if (T.turnProgress && confirmed !== 'progress' && !hotSeatPending()) { T.turnProgress(G, () => doEndTurn('progress')); return; }
  // the game as it was: put back if the turn throws (playTurn)
  const before = HO.save(G);
  // hot seat: the turn goes to the next human; the year moves on after the last one
  if (hotSeat()) {
    G.done = G.done || [];
    if (!G.done.includes(ME)) G.done.push(ME);
    const next = seatOrder().find(p => !G.done.includes(p.id));
    if (next || !T.turnSound) turnSound('pass');
    if (next) { G.cur = next.id; save(true); handOver(next); return; }
    G.done = [];
  }
  if (!playTurn('End Turn', before)) return;
  wonEarlier(); awardMasterPoints(); awardEditionPoints(); awardGameCenter();
  recordHall(); aiHallRecord(); HO.playOn(G);
  if (!(T.quietTurnEnd && T.quietTurnEnd())) turnSound('end'); // (T.quietTurnEnd(): a program whose turn ends in silence, DOS 2.0's)
  for (const p of HO.humans(G)) addTurnNotes(p);
  if (hotSeat() && (seatOrder().length || !keepsAuto())) { const first = seatOrder()[0] || me(); G.cur = first.id; save(true); handOver(first); return; }
  save(true);
  openPlayer();
  // keep selection valid
  if (UI.selFleet != null && !G.fleets.some(f => f.id === UI.selFleet)) UI.selFleet = null;
  renderPanel(); draw();
  // T.afterTurn(go): a skin's own steps between the turn and its reports (3.0.1: the planets sorted), then go
  if (T.afterTurn) T.afterTurn(() => showMessages()); else showMessages();
}
// The turns after a win (rs.winAgain): 3.0.1 and 4.0.5 open the windows a winner hasn't had (showMessages); 5.0.5, the Palm and iOS tell him
// again with the win's report, whose action opens them; the 2.0 family says no more. 3.0.1 never marks player number 16 and up as
// done, so he is asked, and entered in the Hall, every turn (rs.winEveryTurn; the patch's starOnce).
function wonEarlier() {
  if (!G.wonHere || G.over) return;
  const rs = HO.rules(G), p = me();
  if (!rs.winAgain) { G.wonHere = false; return; }
  if (rs.winEveryTurn && HO.hasWon(G, ME) && rs.winEveryTurn(G, p)) { delete G.conqueredSeen; delete G.starNamed; G.hallAgain = true; }
  if (rs.winAgain === 'report' && p.alive && G.wonReport && winPending()) p.inbox.push(Object.assign({}, G.wonReport));
}
function addTurnNotes(p) {
  p.inbox = p.inbox || [];
  // rs.hintTexts: a version's own hints, one every turn picked by the system's
  // random numbers, not the game's (Palm OS: tSTL 6021.4-43, FUN_000500d4)
  const demo = G.demo505 && HO.rules(G).demoHints, ownHints = demo || HO.rules(G).hintTexts; // (5.0.5's demo has its own, always on)
  // one a 10-year step (report 500, sent on every step of the turn: 20, 30 or 50 years a turn give 2, 3 or 5)
  const steps = HO.feature(G, 'yearsPerTurn') ? Math.max(1, Math.round((G.opts.yearsPerTurn || 10) / 10)) : 1;
  const years = HO.rules(G).hintAfterYear ? p.inbox.map((m, i) => /^Year \d+:$/.test(m.text) ? i + 1 : 0).filter(Boolean).slice(-steps) : []; // (5.0.5: each step's right after its "Year", FUN_10072a10)
  if ((Prefs.hints || demo) && ownHints && ownHints.length) for (let i = steps - 1; i >= 0; i--) p.inbox.splice(years[i] || p.inbox.length, 0, { text: ownHints[Math.floor(Math.random() * ownHints.length)], icon: HO.rules(G).hintIcon || 'm9024', quiet: true, hint: true }); // (rs.hintIcon: report 500's own picture where it was read)
  else if (Prefs.hints && HO.rules(G).hints !== false && G.turn % 7 === 3 && (HO.DATA.hints || []).length) { const h = HO.DATA.hints; p.inbox.push({ text: h[G.turn % Math.min(h.length, 40)], icon: 'm9024', quiet: true }); }
  if (!p.inbox.length) p.inbox.push({ text: `Year ${G.year}. Nothing much happened.`, icon: 'm9024', quiet: true });
}
// ----- hot seat -----
// Several people can play on one computer: each takes their turn in
// order, and between turns a blank screen asks the next one to sit down,
// so nobody sees anyone else's planets. Humans who are out of the game
// get one last turn to read the news.
// (an online game's humans are each on their own computer: not hot seat)
// (hot seat: the turn is only worked out when the last human ends it)
function hotSeatPending() { if (!hotSeat()) return false; const done = (G.done || []).concat([ME]); return seatOrder().some(p => !done.includes(p.id)); }
function hotSeat() { return !!G && !G.online && HO.humans(G).length > 1; }
function seatOrder() {
  return HO.humans(G).filter(p => (p.alive && !p.auto && !p.autoMark) || (!p.alive && !p.sawEnd && (p.inbox || []).length));
}
// ---------- the turn time limit (rs.timeLimit, G.opts.timeLimit) ----------
// 4.0.5's and 5.0.5's: the player's time this turn (p.timeUsed) and bank
// (p.timeBank), in the version's units (4.0.5 seconds, 5.0.5 ticks), count
// while the player's map is up, at most a minute at a time; the version
// says what is banked at End Turn and when time is up, and then the open
// windows close and the turn ends as it stands. Off unless chosen.
function timeLimit() {
  if (!G || !G.opts || !(G.opts.timeLimit > 0)) return null;
  const T = HO.rules(G).timeLimit;
  return T && T.ids.includes(G.rules) ? Object.assign({}, T, { limit: G.opts.timeLimit, cap: (T.caps || {})[G.opts.timeLimit] || G.opts.timeLimit }) : null;
}
const pad2 = (n) => String(n).padStart(2, '0');
// the time left in all (this turn's, then the bank), as h:mm:ss or m:ss
function timeLeftText(T, p) {
  const s = Math.max(0, Math.ceil(T.left(T, p.timeUsed || 0, p.timeBank || 0) * T.unit)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h ? `${h}:${pad2(m)}:${pad2(s % 60)}` : `${m}:${pad2(s % 60)}`;
}
// (and it stops for good once somebody has won: 4.0.5 EndTurnButtonShowing @111944 and Windows FUN_00415220, 5.0.5 FUN_10066260)
const timeCounting = () => !!G && !G.over && G.wonFile == null && me() && me().human && me().alive && !(G.done || []).includes(ME) && !(G.online && (ONL.sent || !onlineCanMove())) && !($('#handover') && !$('#handover').hidden) && !$('#titlescreen:not([hidden])');
let timeLast = 0, timeSaved = 0;
function timeTick() {
  const now = Date.now(), dt = Math.min(60, Math.max(0, (now - (timeLast || now)) / 1000)); timeLast = now;
  const T = timeLimit(); if (!T || !timeCounting()) return;
  const p = me(), prev = p.timeUsed || 0, bank0 = p.timeBank || 0, left0 = T.left(T, prev, bank0);
  let used = prev + dt / T.unit, up = false;
  p.timeFlags = p.timeFlags || {};
  if (used > T.limit && prev <= T.limit && bank0 > 0 && !p.timeFlags.bonus) { p.timeFlags.bonus = true; Sound.play(T.sounds.bonus); }
  if (T.drain && used > T.limit) { p.timeBank = bank0 - (used - T.limit); used = T.limit; if (p.timeBank < 0) { p.timeBank = 0; up = true; } }
  p.timeUsed = used;
  if (left0 > T.warn && T.left(T, used, p.timeBank || 0) <= T.warn && !p.timeFlags.warn) { p.timeFlags.warn = true; Sound.play(T.sounds.timeUp); }
  clockTime();
  if (up || T.timeUp(T, used, p.timeBank || 0)) { closeModal(); toast(`${p.name}’s time is up.`); doEndTurn(true); return; }
  if (now - timeSaved > 10000) { timeSaved = now; save(); }
}
setInterval(timeTick, 1000);
// at End Turn: this turn's time goes to the bank (or comes out of it)
function timeAtEnd(p) {
  const T = timeLimit(); if (!T || !p) return;
  p.timeBank = T.bankAtEnd(T, p.timeUsed || 0, p.timeBank || 0);
  p.timeUsed = 0; p.timeFlags = {};
}
// the countdown on the End Turn button (4.0.5: its black window, T.endTurnYear)
function clockTime() {
  const T = timeLimit(), b = $('#msg .clock'); if (!T || !b) return;
  let t = b.querySelector('.timeleft');
  if (!t) { t = el('span', { class: 'timeleft' + (b.querySelector('.clockyear') ? ' inyear' : '') }); b.append(t); const y = b.querySelector('.clockyear'); if (y) y.style.visibility = 'hidden'; }
  const p = me(), over = (p.timeUsed || 0) >= T.limit;
  t.textContent = timeLeftText(T, p); t.classList.toggle('bonus', over);
  b.title = `${T.label}: ${t.textContent} left${over ? ' (bonus time)' : ''}`;
  const y = b.querySelector('.clockyear'); if (y) { t.style.cssText = y.style.cssText.replace(/visibility:[^;]*;?/, ''); }
}
// End Turn and Switch Players (rs.switchPlayers, Mac 4.0.5): ends this
// player's turn if it isn't ended, and passes the computer to the next
function switchPlayers() {
  if (!G || G.over || !hotSeat()) return;
  if (looking()) { lookOver(); nextSeat(); return; }
  if (!(G.done || []).includes(ME)) { doEndTurn(); return; }
  const next = seatOrder().find(p => !(G.done || []).includes(p.id));
  if (next) { G.cur = next.id; save(); handOver(next); }
}
// ----- who is playing: the originals' "Please Identify Yourself" (rs.login: js/rules-301.js, js/rules-405.js) -----
// The originals keep no order: whoever sits down gives a name and the password chosen on joining. rs.login.ask(G, people): whether the program asks
// now. With modern conveniences on, nobody is asked (handOver's "Pass the computer to..."). Never in an online game, whose players have their accounts.
// A player's password (p.pw) goes with the game and into the original's file; undefined: not joined yet, so the first one typed is taken, as on joining.
// (a browser run by a test tool isn't asked, unless the tool sets window.HOASK, as tools/login-check.js does)
const loginRules = () => (G && !G.online && !modern() && (!navigator.webdriver || window.HOASK) && HO.rules(G).login) || null;
const asksWho = () => { const L = loginRules(); return !!L && L.ask(G, HO.humans(G).length); };
const loginSame = (L, a, b) => { const f = (s) => { s = String(s == null ? '' : s); return L.fold === 'case' ? s.toUpperCase() : L.fold ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase() : s; }; return f(a) === f(b); };
// -> { p } who it is, or { say: paragraphs } what the program answers, or { ask, say }: a question first, then the answer to its OK
function identify(name, pw) {
  const L = loginRules(), cut = (s) => String(s).slice(0, L.name), P = G.players.filter(p => loginSame(L, name, p.name) || loginSame(L, name, cut(p.name))), H = P.filter(p => p.human);
  if (!name) return { say: [L.empty], empty: true };
  if (!P.length) return L.unknown(G);
  const p = H.find(p => p.pw != null && loginSame(L, pw, p.pw)) || H.find(p => p.pw == null);
  if (!p) return { say: [tl(L.wrong, name)] };
  const joined = p.pw == null; if (joined) p.pw = pw;
  return { p, joined };
}
function askWho(then) {
  closeModal(); clearInterval(UI.anim); syncLang(); $('#msg').innerHTML = '';
  let cover = $('#handover'); if (!cover) { cover = el('div', { id: 'handover' }); document.body.append(cover); }
  cover.innerHTML = ''; cover.hidden = false;
  const L = loginRules(), long = Math.max(0, ...HO.humans(G).map(p => p.name.length));
  let first = ''; try { first = localStorage.getItem('ho5.login') || localStorage.getItem('ho5.name') || ''; } catch (e) {}
  const o = { name: L.blank && HO.humans(G).some(p => p.pw != null) ? '' : /* (nobody has joined yet: the names New Game was given) */ first || HO.humans(G)[0].name, blank: !!L.blank, nameMax: Math.max(L.name, long), pwMax: L.password,
    // true: the box closes
    ok(name, pw) {
      name = String(name).trim(); if (!name && L.emptyCancels) { setTimeout(() => o.cancel(), 0); return true; }
      const r = identify(name, String(pw || ''));
      if (!r.p) { if (r.ask) loginAsk(r); else if (!(T.programAlert && T.programAlert(r.alert, null, r))) alertOver(r.say); return false; }
      try { localStorage.setItem('ho5.login', name); } catch (e) {}
      const go = () => { cover.hidden = true; save(); (then || ((p) => takeSeat(p.id)))(r.p); };
      const j = r.joined && L.joined && L.joined(G, r.p); // (3.0.1's password "Joshua")
      if (j) setTimeout(() => { const b = (T.programAlert && T.programAlert(j.alert)) || alertOver(j.say), wait = setInterval(() => { if (!b.isConnected) { clearInterval(wait); go(); } }, 50); }, 0); else setTimeout(go, 0);
      return true;
    },
    cancel() { quitToTitleNow(); } };
  if (T.identify && T.identify(o)) return;
  identifyBox(o);
}
// 4.0.5's "Would you like to take over for a computer player?": its two buttons, then the answer on one computer
function loginAsk(r) {
  const say = () => { if (!(T.programAlert && T.programAlert(null, null, { say: r.say }))) alertOver(r.say); };
  if (T.programAlert && T.programAlert(r.alert, [null, say], r)) return;
  const done = () => back.remove(), no = el('button', { class: 'quiet', onclick: done }, r.no), ok = el('button', { onclick: () => { done(); say(); } }, 'OK');
  const back = el('div', { class: 'scrim', onkeydown: (e) => { if (e.key === 'Escape') { e.stopPropagation(); done(); } } },
    el('div', { class: 'win small alert notitle', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': r.ask }, el('div', { class: 'wtitle' }), el('div', { class: 'wbody' }, el('p', null, r.ask), el('div', { class: 'btns right' }, no, ok))));
  document.body.append(back); ok.focus();
}
// 2.0's box is gone while an alert answers it, and comes back after it (seen in DOS and Windows; DoPasswordDlg closes its own on the Mac)
function afterAlert(back, again, box) { // (box: the part that goes, if not all of it)
  box = box || back;
  const over = () => [...document.querySelectorAll('.scrim')].some(s => s !== back && !back.contains(s));
  if (!over()) { again(); return; }
  box.style.visibility = 'hidden';
  const t = setInterval(() => { if (back.isConnected && over()) return; clearInterval(t); if (back.isConnected) { box.style.visibility = ''; again(); } }, 30);
}
// the box in a skin without the program's own (T.identify)
function identifyBox(o) {
  const name = el('input', { type: 'text', value: o.name, maxlength: o.nameMax, 'aria-label': 'Player Name:', spellcheck: 'false', autocomplete: 'off', translate: 'no' }), pw = el('input', { type: 'text', spellcheck: 'false', maxlength: o.pwMax, 'aria-label': 'Player Password:', autocomplete: 'off' });
  const ok = () => { if (o.ok(name.value, pw.value)) back.remove(); else { pw.value = ''; if (o.blank) name.value = ''; } };
  const back = el('div', { class: 'scrim loginbox', onkeydown: (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); back.remove(); o.cancel(); } if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); ok(); } } },
    el('div', { class: 'win small alert notitle', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Please Identify Yourself:' }, el('div', { class: 'wtitle' }),
      el('div', { class: 'wbody' }, el('p', null, 'Please Identify Yourself:'), el('label', null, el('span', null, 'Player Name:'), name), el('label', null, el('span', null, 'Player Password:'), pw),
        el('div', { class: 'btns right' }, el('button', { class: 'quiet', onclick: () => { back.remove(); o.cancel(); } }, 'Cancel'), el('button', { onclick: ok }, 'OK')))));
  document.body.append(back); name.focus(); name.select();
}
// Somebody who has ended the turn may sit down again and look, as in the originals ("Although you can look at information, no changes can be made until next
// turn"): the game is put back as it was when they leave.
const looking = () => !!(G && UI.look && UI.look.G === G);
function nextSeat() { const p = seatOrder().find(p => !(G.done || []).includes(p.id)) || me(); G.cur = p.id; save(); handOver(p); }
function lookOver() { if (!looking()) return; const j = UI.look.json; UI.look = null; G = HO.load(j); }
function handOver(p) {
  if (asksWho()) { askWho(); return; }
  closeModal(); clearInterval(UI.anim);
  syncLang();
  $('#msg').innerHTML = '';
  let cover = $('#handover');
  if (!cover) { cover = el('div', { id: 'handover', role: 'dialog', 'aria-modal': 'true' }); document.body.append(cover); }
  cover.innerHTML = '';
  cover.hidden = false;
  const go = el('button', { onclick: () => takeSeat(p.id) }, `I’m ${p.name}: start my turn`);
  cover.append(el('div', { class: 'card hand' },
    el('h2', null, G.over ? 'Game over' : `${G.year}: ${p.name}’s turn`),
    el('p', null, `Pass the computer to ${p.name}. Everyone else, no peeking!`), go));
  go.focus();
}
function takeSeat(id) {
  UI.look = (G.done || []).includes(id) ? { G, json: HO.save(G) } : null;
  ME = id; G.cur = id;
  const p = me();
  if (!p.alive) p.sawEnd = true;
  $('#handover').hidden = true;
  openPlayer();
  UI.sel = openingSel();
  UI.selFleet = null; UI.route = null; UI.fitted = false; fit();
  addTurnNotes(p);
  save(); renderPanel(); draw(); showMessages();
}

// ---------- dialogs ----------
function modal(title, content, opts) {
  opts = opts || {};
  closeModal();
  // (a window with no title bar, as the originals' alerts: opts.label names it)
  const win = el('div', { class: 'win ' + (opts.cls || '') + (title ? '' : ' notitle'), role: 'dialog', 'aria-modal': 'true', 'aria-label': title || opts.label || null },
    el('div', { class: 'wtitle' }, el('button', { class: 'close', 'aria-label': 'Close', onclick: closeModal }), el('span', null, title)),
    el('div', { class: 'wbody' }, content));
  if (T.dress) T.dress(win, title); // (a skin's tag for the window it just named through skinWindow(): the iOS skin's dressed windows)
  const back = el('div', { class: 'scrim', onclick: (e) => { if (e.target === back && !opts.sticky) closeModal(); } }, win);
  document.body.append(back);
  UI.modal = back; UI.onClose = opts.onClose;
  if (opts.inferred) markInferred(win, opts.inferred); // (a screen no capture has shown yet: the "i")
  // (a long window opens at its first line, not at the OK at its foot that has the keyboard: Crossover 81)
  const f = win.querySelector('button:not(.close), input, select'); if (f) f.focus({ preventScroll: f.tagName === 'BUTTON' });
  return win;
}
// A screen built from the original program's code (or from another edition of it) that no capture of a real game has shown yet carries a
// small "i": its words, on hover, say so (Jake, 2 Dec 2026). id names the screen in the master list, docs/missing-screenshots.md ("Screens
// marked i"); node tools/inferred-list.js prints the marks the code makes, to check against that list. On a window with a title bar the
// mark sits at the bar's right; on one without, at the window's top right. A skin with its own look for it passes T.inferredLook(mark).
const INFERRED_WORDS = 'Built from the original program’s code: no one has captured this screen from a real game yet.';
function markInferred(win, id) {
  if (!win || win.querySelector('[data-inferred]')) return null;
  const bar = !win.classList.contains('notitle') && win.querySelector('.wtitle'), host = bar || win;
  const m = el('span', { class: 'ho-inferred', 'data-inferred': id || '', title: tl(INFERRED_WORDS), 'aria-label': tl(INFERRED_WORDS), role: 'img' }, 'i');
  Object.assign(m.style, { position: 'absolute', right: bar ? '26px' : '4px', top: bar ? '50%' : '4px', transform: bar ? 'translateY(-50%)' : '', width: '12px', height: '12px',
    borderRadius: '50%', background: '#3d6fd6', color: '#fff', font: 'italic bold 9px/12px Georgia, serif', textAlign: 'center', cursor: 'help', zIndex: '5' });
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  if (T.inferredLook) T.inferredLook(m);
  host.append(m); return m;
}
// ----- a window moved by its title bar, where the original's could be (Jake, 16 Dec 2026) -----
// The Mac's own windows: the program's code drags any window with a title bar (1.2's HandleMouseDown, inDrag: DoDragWindow; 2.0.1, 3.0.1 and
// 4.0.5 the same; 5.0.5's floating windows and its movable-modal dialogs, WIND proc 5), never its DLOG boxes, which are procs 1, 2 and 3 in
// every version, with no title bar. winDrag(window, bar, key): a press on the bar that moves more than 3 pixels moves the window (a press
// that doesn't is still a click: the close box); the window then stands on its own, position: fixed (out of the panel that would cut it),
// above the map and below the menus and dialogs. Its place is kept by key, for the signed-in account, else this browser
// (localStorage "ho5.winpos.<uid or local>.<key>": [left, top] in screen pixels), and given again whenever the skin draws the window anew.
// The bar is kept on the screen, below the menu bar, as the Mac's DragWindow kept it on the desktop.
const winPosKey = (key) => 'ho5.winpos.' + ((cloudUser() && cloudUser().uid) || 'local') + '.' + key;
function winPlace(w, xy) {
  const bar = w._wdBar || w, mb = $('#menubar'), top0 = mb && mb.offsetParent !== null ? mb.getBoundingClientRect().bottom : 0;
  if (getComputedStyle(w).position === 'static') w.style.width = getComputedStyle(w).width; // (out of the panel's column: as wide as it was in it)
  Object.assign(w.style, { position: 'fixed', right: 'auto', bottom: 'auto', margin: '0', zIndex: '15', left: '0px', top: '0px' });
  const r0 = w.getBoundingClientRect(); w.style.left = '100px'; w.style.top = '100px';
  const r1 = w.getBoundingClientRect(), kx = (r1.left - r0.left) / 100 || 1, ky = (r1.top - r0.top) / 100 || 1; // (the window's zoom: left and top are in its own pixels)
  const b = bar.getBoundingClientRect(), bw = b.width, bh = b.height, bx = b.left - r1.left, by = b.top - r1.top;
  const x = Math.max(-bx - bw + 40, Math.min(innerWidth - bx - 40, xy[0])), y = Math.max(top0 - by, Math.min(innerHeight - by - Math.max(bh, 8), xy[1]));
  w.style.left = (r0.left * -1 + x) / kx + 'px'; w.style.top = (r0.top * -1 + y) / ky + 'px';
  return [x, y];
}
// a window that changes size stays where it is: from its first place too, which may hang from another edge (winKeep), and back there (winHome)
function winKeep(w, key) { const r = w.getBoundingClientRect(); keepSort(winPosKey(key), winPlace(w, [r.left, r.top]).map(Math.round)); }
function winHome(w, key) { try { localStorage.removeItem(winPosKey(key)); } catch (e) { /* not kept */ } if (w) for (const k of ['position', 'left', 'top', 'right', 'bottom', 'margin', 'width', 'zIndex']) w.style[k] = ''; }
function winDrag(w, bar, key) {
  if (!w || !bar || bar._wdOn) return w; // (a window whose bar is drawn anew, 4.0.5's windoids, binds the new one)
  bar._wdOn = true; w._wdBar = bar; bar.style.touchAction = 'none';
  const saved = !w._wdKept && key && keptSort(winPosKey(key), null); w._wdKept = true;
  const put = () => { if (!w.isConnected) return; if (!w.hidden) { winPlace(w, saved); return; } // (a window drawn hidden takes its place when it's first shown)
    const o = new MutationObserver(() => { if (!w.hidden) { o.disconnect(); requestAnimationFrame(() => winPlace(w, saved)); } }); o.observe(w, { attributes: true, attributeFilter: ['hidden'] }); };
  if (saved) requestAnimationFrame(put);
  bar.addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('.close, .m5close, button, input')) return;
    const r = w.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY; let moved = false, at = null;
    const mv = (ev) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) <= 3) return;
      moved = true; at = winPlace(w, [r.left + ev.clientX - x0, r.top + ev.clientY - y0]);
    };
    const up = () => {
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      if (!moved) return;
      const eat = (ev) => { ev.stopPropagation(); ev.preventDefault(); }; // (the move isn't a click on the bar: the click that follows this pointerup, if one does, is eaten)
      addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true), 0);
      if (key && at) keepSort(winPosKey(key), at.map(Math.round));
    };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  return w;
}
function closeModal() { if (UI.modal) { UI.modal.remove(); UI.modal = null; const c = UI.onClose; UI.onClose = null; if (c) c(); } }
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && UI.modal) closeModal(); });
// Modern conveniences (Jake, November 2026): Escape closes any window, in every skin. A skin's own window that ignores
// Escape (the iOS app's Build screens, which had no keyboard) is closed by its own close or Cancel button, so it tidies
// up as it would on a click. Nothing is done for a window with no such button (one that needs an answer, such as
// naming a star), or when the game is unpatched-style (modern conveniences off). Runs last (window, bubbling): a
// window that already handled Escape stopped it.
const ESC_CLOSE = '.close, .ios-gx, [data-esc-close], button.cancel, [aria-label="Close"]';
let escTop = null;
window.addEventListener('keydown', (e) => { escTop = e.key === 'Escape' ? [...document.querySelectorAll('.scrim, .ios-gscrim')].pop() || null : null; }, true); // (.ios-gscrim: the iOS app's own dialogs)
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !modern() || !escTop || !escTop.isConnected) return;
  const b = [...escTop.querySelectorAll(ESC_CLOSE)].filter(x => !x.disabled && x.offsetParent !== null).pop();
  if (b) { e.preventDefault(); b.click(); }
});
// labels: [item 1's, item 2's] of an alert with its own button words (3.0.1's Armageddon questions: item 1 goes on)
// a version's own alert box (rs.alertWords[key][lang]: the program's ALRT/DITL, by the game's language: [text, ...buttons], 1.2's)
function alertWords(key) {
  const A = G && HO.rules(G).alertWords, w = A && A[key];
  return w ? w[(G.opts && G.opts.lang) || HO.ownLanguage(HO.ownRules(G))] || (T.allLangs && w.en) || null : null; // (a look whose own windows are in every language puts the English into it itself)
}
function confirmBox(text, yes, kind, labels, own) {
  // a skin's own alert for a kind of question ('underfunded': the colonies left short at End Turn): T.alert(kind, text, yes, own)
  // (own: the text is the question's own words this time, not the remake's stand-in for the program's: Full Hoedown's Let 'em Die jokes)
  if (kind && T.alert && T.alert(kind, text, yes, own)) return;
  if (!kind && T.confirm && T.confirm(text, yes, labels)) return; // (a skin's own question box for the plain "Are you sure?")
  const no = el('button', { class: 'quiet', onclick: closeModal }, labels ? labels[1] : 'Cancel'), ok = el('button', { onclick: () => { closeModal(); yes(); } }, labels ? labels[0] : 'OK');
  const y = kind === 'underfunded' && !own ? whyAsk(tl(labels ? labels[0] : 'OK'), tl(labels ? labels[1] : 'Cancel')) : null, why = y ? el('button', { class: 'quiet whyb', onclick: () => showWhy(y, () => confirmBox(text, yes, kind, labels, own)) }, 'Why?') : null;
  const w = modal('Are you sure?', el('div', null, text.nodeType ? text : el('p', null, text), el('div', { class: 'btns right' }, why, no, ok)), { cls: 'small alert' });
  markYesNo(w, ok, no); if (kind === 'careful') w.setAttribute('data-careful', '');
  // (modern conveniences: the keyboard opens on OK, so Return and Space answer it as in the originals, but not where a slip would lose something for good; without them on Cancel, as before)
  if (G && modern() && kind !== 'careful') ok.focus(); else no.focus();
}
// ----- the keys of a Yes/No box (docs/archive/brief-dos-round2.md, 1) -----
// A box that asks a question is marked with markYesNo(box, yes button, no button[, letters]): the shared confirm box above, and each skin's own
// (the DOS look's alert box, the iOS app's message box, Mac 1.2's, the Amiga's, Android's Exit box ...).
// - letters (only a box that is the program's own Yes/No box: DOS 2.0's MsgBox, whose window procedures FUN_b000_36f9 and FUN_b000_3656 compare
//   the keys y and n whatever the language, the German build's Ja/Nein box too): Y and N press its buttons;
// - with the unofficial patch's fix 'yesNoKeys' (docs/fixes.md, 2.0): in such a box also the first letters of the remake's own Yes and No in the
//   page's language (js/ui-text.js: Oui/Non O and N, Ja/Nein J and N, Evet/Hayır E and H, Sí/No S and N);
// - with modern conveniences, in every marked box: the whole words typed, in any of the five languages (MODERN_TEXT).
// Not while a field of the box has the keyboard.
const ynNorm = (s) => String(s).toLowerCase().replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '');
const YN_WORDS = { yes: ['yes', 'oui', 'ja', 'evet', 'si'], no: ['no', 'non', 'nein', 'hayir'] };
function markYesNo(box, yesB, noB, letters) {
  if (!box || !yesB || !noB) return box;
  box.setAttribute('data-yesno', letters ? 'letters' : '1'); yesB.setAttribute('data-yn', 'yes'); noB.setAttribute('data-yn', 'no');
  return box;
}
function ynLetters(own) {
  const L = { yes: ['y'], no: ['n'] };
  if (G && HO.fixed(G, 'yesNoKeys')) { L.yes.push(ynNorm(tl('Yes'))[0]); L.no.push(ynNorm(tl('No'))[0]); }
  return own ? L : { yes: [], no: [] };
}
let ynBuf = '', ynAt = 0;
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || !e.key || e.key.length !== 1 || e.defaultPrevented) return;
  const box = [...document.querySelectorAll('[data-yesno]')].filter(b => b.isConnected && b.getClientRects().length).pop(); if (!box) return;
  const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
  const press = (w) => { const b = box.querySelector(`[data-yn="${w}"]`); if (!b || b.disabled) return false; e.preventDefault(); e.stopPropagation(); ynBuf = ''; b.click(); return true; };
  const k = ynNorm(e.key), L = ynLetters(box.getAttribute('data-yesno') === 'letters');
  if (L.yes.includes(k) && press('yes')) return;
  if (L.no.includes(k) && press('no')) return;
  if (!G || !modern()) return;
  const now = Date.now(); ynBuf = ((now - ynAt < 2000 ? ynBuf : '') + k).slice(-8); ynAt = now;
  for (const w of ['yes', 'no']) if (YN_WORDS[w].some(x => ynBuf.endsWith(x)) && press(w)) return;
}, true);
// an alert of the program's own over what is open (the New Game window stays), in the language it is written in (lang: a French
// edition's box is French whatever the page's language): its paragraphs and an OK
// an online order after End Turn (rs.turnEnded): the page has sent its orders
// and waits. Windows 4.0.5 (FUN_0042f455) counts the tries and shows string 525
// at the third; Mac 4.0.5 (GiveTurnEndedWarning) beeps the first two and shows
// STR# 6180 #25 at the third; 5.0.5 only beeps (SysBeep, player byte +4 set).
// act names the order; true means refused.
const TL = { n: 0 };
function turnLock(act) {
  if (!G || G.over || !(G.online ? ONL.sent : looking())) return false;
  const t = HO.rules(G).turnEnded;
  if (!t || !t.acts.includes(act)) return false;
  if (t.how === 'beep') { beep(); return true; }
  TL.n++;
  if (TL.n > 2) { TL.n = 0; alertOver([HO.say(G, t.text)]); } else if (t.how === 'beep2') beep();
  return true;
}
function alertOver(paras, lang) {
  if (T.alertBox) { const b = T.alertBox(paras, lang); if (b) return b; } // (a skin may draw an alert of its program at the program's rectangles: the Mac 2.0.1 skins)
  const done = () => { back.remove(); };
  const ok = el('button', { onclick: done }, 'OK');
  const back = el('div', { class: 'scrim', onclick: (e) => { if (e.target === back) done(); }, onkeydown: (e) => { if (e.key === 'Escape') { e.stopPropagation(); done(); } } },
    el('div', { class: 'win small alert notitle', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': paras[0], lang: lang || null },
      el('div', { class: 'wtitle' }, el('button', { class: 'close', 'aria-label': 'Close', onclick: done }), el('span', null, '')),
      el('div', { class: 'wbody' }, ...paras.map(t => el('p', { style: 'white-space: pre-line' }, t)), el('div', { class: 'btns right' }, ok))));
  document.body.append(back);
  ok.focus();
  return back;
}
// (5.0.5 begins a game with no name for its galaxy, and says "Peter in  in 2000": the running program, 24 Dec 2026; the other versions weren't tried)
const galaxyIn = () => G.opts.galaxy || (G.rules === 'original' && G.opts.galaxy === '' ? '' : 'Milky Way');
// one of the program's own one-button alerts: a skin's box (T.notice; keep: the window under it stays), else a toast
function programNote(t, keep) { if (!(T.notice && T.notice(t, null, keep))) toast(t); }
function toast(t) {
  const d = el('div', { class: 'toast', role: 'status' }, t);
  document.body.append(d); setTimeout(() => d.remove(), 3600);
}

// ----- something went wrong: the bug report window -----
// Every handler made with el() runs through guard(); End Turn and auto play
// catch their own (playTurn); anything else that escapes reaches the window's
// error event. Each shows this window in the skin's own look: an honest "this
// version's code didn't plan for it, or the remake got it wrong", a
// prefilled GitHub issue and the saved game to attach. window.HOBUGS keeps
// what was shown (the test tools read it; it is also written to the console
// as "[HO bug]").
const BUG_REPO = 'https://github.com/misterwilson37/nostalgia-ho';
window.HOBUGS = window.HOBUGS || [];
// the test tools open a battle's window by its record (tools/, scratch scripts)
window.HOBATTLE = (bid) => { if (G) openBattle(bid); };
// what the map shows, for the test tools (read only): its scale and offset,
// the selected star and fleet, a finger's ruler and drag
window.HOVIEW = () => ({ view: Object.assign({}, UI.view), sel: UI.sel, selFleet: UI.selFleet, ruler: UI.ruler && Object.assign({}, UI.ruler), drag: !!UI.drag, path: UI.drag && UI.lastPath ? Object.assign({}, UI.lastPath) : null, barScale: G ? { budget: HO.barScale(G, 'budget', barPick()).id, tech: HO.barScale(G, 'tech').id } : null, mapW, mapH, fit: fitScale(), zoom: zoomRange(), target: G && mapW ? planetTarget() : 1, unit: G && mapW ? markUnit() : 1, modal: !!UI.modal });
function guard(fn, where) {
  if (typeof fn !== 'function' || fn.hoGuarded) return fn;
  const g = function (...a) { try { return fn.apply(this, a); } catch (e) { showBug(e, where); } };
  g.hoGuarded = true;
  return g;
}
// the page's build (index.html's ho-build: the day and time it was stamped), and the line both kinds of report carry
const pageBuild = () => { const m = document.querySelector('meta[name="ho-build"]'); return (m && m.content) || '?'; };
const lookLine = (f) => `- Skin: ${f.skin} · OS look: ${f.os} · language ${(document.documentElement.lang || '?')} · window ${innerWidth} × ${innerHeight} at ${Math.round((window.devicePixelRatio || 1) * 100)}% · build ${pageBuild()}`;
function bugFacts() {
  const id = rulesId(), rs = HO.RULESETS[id];
  const ver = rs ? (rs.version ? `${rs.version} (${rs.platform}, ${rs.year})` : rs.label || id) : '(unknown)';
  const patch = G ? (patchOn() ? `on (${HO.patchVersion(HO.rules(G))})` : 'off') : '(no game)';
  return { id, ver, patch, skin: (window.HOSKINS && HOSKINS.current) || 'classic', os: osNow() || '(default)', year: G ? G.year : null, turn: G ? G.turn : null };
}
function bugReportUrl(e, where, f) {
  const msg = String((e && e.message) || e);
  const stack = String((e && e.stack) || '').split('\n').filter(l => l.trim() && !l.includes(msg)).slice(0, 8)
    .map(l => l.replace(location.origin, '').trim()).join('\n');
  const body = [
    '**What happened**', '', '(What were you doing when it happened?)', '',
    '**Error**', '', '```', `${where ? where + ': ' : ''}${msg}`, stack, '```', '',
    '**Game**', '',
    `- Rules: ${f.ver} — ruleset \`${f.id}\``,
    `- Patch: ${f.patch}`,
    G ? `- Modern conveniences: ${modern() ? 'on' : 'off'}` : null,
    lookLine(f),
    G ? `- Galaxy: ${G.stars.length} stars, ${G.players.length} players${G.online ? ', online' : ''}` : null,
    f.year != null ? `- Year: ${f.year} (turn ${f.turn})` : '- No game in progress',
    `- Browser: ${navigator.userAgent}`, '',
    '**Saved game**', '', '(If you downloaded the saved game, drag the file in here.)',
  ].filter(x => x != null).join('\n');
  const title = `[${f.id}] ${msg}`.slice(0, 120);
  return `${BUG_REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body.slice(0, 6000))}`;
}
// Feedback and suggestions: like a bug report, a new GitHub issue with the
// facts filled in, which the player finishes and sends (nothing is sent
// from here). kind: 'game' (offered when a game ends, won or lost) or 'idea'
// (the Ho menu's Suggestion box, any time).
function feedbackUrl(kind) {
  const f = bugFacts(), game = kind === 'game' && G && G.over;
  const won = game && (G.winners || [G.winner]).includes(ME);
  const facts = [
    `- Rules: ${f.ver} — ruleset \`${f.id}\``,
    `- Patch: ${f.patch}`,
    `- Modern conveniences: ${G ? (modern() ? 'on' : 'off') : '(no game)'}`,
    lookLine(f),
    G ? `- Galaxy: ${G.stars.length} stars, ${G.players.length} players; ${game ? (won ? 'won' : 'lost') : 'in'} ${G.year} (turn ${G.turn})` : '- No game in progress',
  ];
  const body = (game ? [
    '**How did the game go?**', '', '(Fun? Too easy, too hard? Anything that surprised you?)', '',
    '**Did anything play differently from how you remember it?**', '', '(Which version, and what did it do?)', '',
    '**Anything else?**', '', '',
  ] : [
    '**Your suggestion**', '', '(An idea, a wish, something you missed, something that felt off.)', '',
  ]).concat(['**Game**', '', ...facts, `- Browser: ${navigator.userAgent}`]).join('\n');
  const title = game ? `[feedback][${f.id}] ${won ? 'Won' : 'Lost'} in ${G.year}` : `[suggestion] `;
  return `${BUG_REPO}/issues/new?title=${encodeURIComponent(title)}&labels=${game ? 'feedback' : 'suggestion'}&body=${encodeURIComponent(body.slice(0, 6000))}`;
}
// a new GitHub issue for a better release date: what the remake says now,
// and room for the date and its source (a link, a scan, a box or disk date)
function releaseDateUrl(rs, id, now) {
  const body = ['**Version**', '', `${rs.label || id}${rs.version ? ` (${rs.version}, ${rs.platform})` : ''} — ruleset \`${id}\``, '',
    '**What the remake says now**', '', ...now.map(t => `> ${t}`), '',
    '**What you know, and where it comes from**', '', '(A date, and a link, a scan, a magazine issue, or a box or disk date.)', ''].join('\n');
  return `${BUG_REPO}/issues/new?title=${encodeURIComponent(`[release date] ${rs.label || id}`)}&labels=release-date&body=${encodeURIComponent(body.slice(0, 6000))}`;
}
// Sent from the game itself (Jake, 30 Dec 2026), no account needed: CLOUD.sendReport; GitHub stays as the other way. o: { kind, url (GitHub's), label, hint, title, facts, save (text), saveOn, saveFile, no, done }
function reportForm(o) {
  const say = el('textarea', { rows: 4, maxlength: 3000, 'aria-label': o.hint, placeholder: o.hint }), keep = o.save ? el('input', { type: 'checkbox', checked: o.saveOn ? 'checked' : false }) : null;
  const note = el('p', { class: 'sub', role: 'status' }), hub = () => { window.open(o.url, '_blank', 'noopener'); o.done(); };
  const go = el('button', { type: 'button', onclick: () => {
    if (o.need && !say.value.trim()) { say.focus(); return; }
    go.disabled = true; note.textContent = tl('Sending…');
    CLOUD.sendReport({ kind: o.kind, title: o.title(say.value.trim()), said: say.value.trim(), facts: o.facts, save: keep && keep.checked ? o.save : null }).then(() => { if (go.isConnected) o.done(); toast('Sent. Thank you!'); },
      (e) => { console.error('[HO report]', e); go.disabled = false; note.textContent = tl('It couldn’t be sent. Try again, or use GitHub.'); });
  } }, o.label);
  setTimeout(() => { if (say.isConnected) say.focus(); }, 60); // (not on GitHub's button)
  return el('div', { class: 'reportform' }, say, keep ? el('label', { class: 'chk' }, keep, el('span', null, 'Send my saved game too: it helps us see it happen')) : null,
    el('p', { class: 'sub' }, 'No account needed. It goes privately to the people who make this remake, who can’t write back.'), note,
    el('div', { class: 'btns right' },
      o.save && o.saveFile ? el('button', { type: 'button', class: 'quiet', onclick: () => downloadText(o.save, o.saveFile) }, 'Download the saved game') : null,
      el('button', { type: 'button', class: 'quiet', onclick: hub }, 'Use GitHub instead…'),
      el('button', { type: 'button', class: 'quiet', onclick: o.done }, o.no), CLOUD ? go : null));
}
// the facts of a GitHub report, without its questions
const reportFacts = (url) => { const b = new URL(url).searchParams.get('body') || ''; return b.replace(/^\((What were you|If you downloaded|Fun\?|Which version|An idea).*\)$/gm, '').replace(/^\*\*(What happened|Saved game|Your suggestion|How did the game go\?|Did anything play.*|Anything else\?)\*\*$/gm, '').replace(/\n{3,}/g, '\n\n').trim(); };
function openFeedback(kind) {
  const game = kind === 'game', url = feedbackUrl(kind), head = new URL(url).searchParams.get('title').trim(); let save = null;
  if (G) try { const g = JSON.parse(HO.save(G)); g.players.forEach(p => { delete p.pw; }); save = JSON.stringify(g); } catch (e) {}
  modal(game ? 'How did it go?' : 'Suggestion box/bug report', el('div', { class: 'about' },
    el('p', null, game ? 'Win or lose, we’d love to hear how the game went: what was fun, what wasn’t, and anything that didn’t play like the version you remember.'
      : 'Got an idea or a wish, or found something wrong? Tell us here.'),
    reportForm({ kind: game ? 'game' : 'idea', url, need: true, label: 'Send', hint: game ? 'How did it go?' : 'Your suggestion or bug report', title: (t) => (head + ' ' + t.split('\n')[0].slice(0, 80)).trim(), facts: reportFacts(url), save, saveOn: true, no: 'Not now', done: closeModal })), { cls: 'mid' });
}
function downloadBytes(bytes, name) {
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }));
  const a = el('a', { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function downloadText(text, name) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = el('a', { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
// o.save: the saved game to offer (default: the game as it is now);
// o.restored: End Turn was undone; o.keep: the label of the closing button
function showBug(e, where, o) {
  o = o || {};
  where = (e && e.hoWhere) || where || '';
  const msg = String((e && e.message) || e);
  console.error('[HO bug]', where ? where + ':' : '', e);
  window.HOBUGS.push({ where, message: msg });
  if (window.HOMISSED && window.HOMISSED.length) return; // (a file of the game's didn't arrive: index.html says so)
  if (UI.bug) return; // one window at a time
  // the same error over and over (drawn every frame, say): the window comes up three times at most
  const n = UI.bugSeen[msg] = (UI.bugSeen[msg] || 0) + 1;
  if (n > 3) { toast('The same thing went wrong again.'); return; }
  if (!document.body) { window.addEventListener('DOMContentLoaded', () => showBug(e, where, o)); return; }
  let f = null, saved = o.save;
  try { f = bugFacts(); } catch (x) { f = { id: (G && G.rules) || '?', ver: '(unknown)', patch: '?', skin: '?', year: G ? G.year : null, turn: G ? G.turn : null }; }
  if (saved == null && G) { try { saved = HO.save(G); } catch (x) {} }
  if (saved) try { const g = JSON.parse(saved); if (g.players.some(p => p.pw)) { g.players.forEach(p => { delete p.pw; }); saved = JSON.stringify(g); } } catch (x) {} // (the report is public: nobody's password goes with it)
  const url = bugReportUrl(e, where, f);
  const done = () => { UI.bug = null; closeModal(); };
  const file = `spaceward-ho-${f.id}-${f.year != null ? f.year : 'save'}.json`;
  const body = el('div', { class: 'about bugreport', 'data-nosnippet': '' }, // (not in a search engine's words about the site)
   
    el('p', null, 'Nice find! Something happened that this version’s code didn’t plan for, or that our remake got wrong. Want to send a bug report?'),
    o.restored ? el('p', null, 'The turn didn’t go through: your game is just as it was before you ended the turn.') : null,
    o.text ? el('p', null, o.text) : null,
    el('details', null, el('summary', null, 'What went wrong'),
      el('pre', { style: 'white-space: pre-wrap; font-size: 11px; max-height: 9em; overflow: auto; margin: 4px 0' }, `${where ? where + ': ' : ''}${msg}\nRules: ${f.ver} · patch ${f.patch} · skin ${f.skin}${f.year != null ? ` · ${f.year}` : ''}`)),
    reportForm({ kind: 'bug', url, label: 'Send bug report', hint: 'What were you doing when it happened?', title: () => new URL(url).searchParams.get('title'), facts: reportFacts(url), save: saved, saveOn: true, saveFile: file, no: o.keep || 'Keep playing', done }));
  modal('Something unexpected happened', body, { cls: 'mid', onClose: () => { UI.bug = null; } });
  UI.bug = UI.modal;
}
// what escapes everything else (a timer, a listener not made with el())
window.addEventListener('error', (ev) => {
  if (!ev.error && /^Script error\.?$|ResizeObserver loop/.test(ev.message || '')) return;
  if (autoplayRefused(ev.error || ev.message)) return;
  showBug(ev.error || ev.message, '');
});
// (a browser refusing to play a sound before the player has clicked anything, as a game started by a link (?rules=) does at once, is not a bug:
// Firefox reports it so even where the play() is caught. The sound simply waits for the first click.)
const autoplayRefused = (r) => !!r && (r.name === 'NotAllowedError' || /play method is not allowed|play\(\) failed because the user didn't interact|play\(\) request was interrupted/i.test(String(r.message || r)));
window.addEventListener('unhandledrejection', (ev) => { if (autoplayRefused(ev.reason)) { ev.preventDefault(); return; } showBug(ev.reason, ''); });
// End Turn (and auto play): the game saved just before is put back when the
// turn throws, so a turn is never half played
// (T.beforeTurn(G): a skin notes what it needs as the turn is played)
function playTurn(where, before) {
  keepPastPlayers();
  try { if (T.beforeTurn) T.beforeTurn(G); } catch (e) { /* a skin's note never stops a turn */ }
  // T.busy(on): a skin's busy pointer while the turn runs (the Amiga's W A I T)
  if (T.busy) try { T.busy(true); } catch (e) { /* (a skin's pointer never stops a turn) */ }
  try { HO.endTurn(G); if (T.busy) T.busy(false); return true; } catch (e) {
    if (T.busy) try { T.busy(false); } catch (x) { /* (as above) */ }
    G = HO.load(before); save();
    if (UI.selFleet != null && !G.fleets.some(f => f.id === UI.selFleet)) UI.selFleet = null;
    try { renderPanel(); draw(); renderMsg(); } catch (x) {}
    showBug(e, where, { save: before, restored: true });
    return false;
  }
}

// ----- build ships -----
// shipbuilding under the DOS 2.0 rules: part of a colony's money pays for
// the ships queued there, one at a time
function yardBox(s) {
  const p = me(), box = el('div', { class: 'yard' });
  // the bar is filled up to the share (--split), in each skin's bar colours
  const inp = el('input', { type: 'range', min: 0, max: 100, value: Math.round((s.ship || 0) * 100), 'aria-label': 'Share of this colony’s money for shipbuilding',
    oninput: (ev) => { s.ship = ev.target.value / 100; ev.target.style.setProperty('--split', ev.target.value + '%'); ev.target.nextSibling.textContent = ev.target.value + '%'; }, onchange: save });
  inp.style.setProperty('--split', Math.round((s.ship || 0) * 100) + '%');
  box.append(el('div', { class: 'tm' }, el('span', null, PWn('prod', 'Shipbuilding')), inp,
    el('span', null, Math.round((s.ship || 0) * 100) + '%')));
  const q = s.queue || [];
  // (rs.planetInfo: 1.2's "En cours:" and a line per queued design, MakeFleetDescription with its count, or "Néant.")
  if (PW('queued') && HO.rules(G).shipsText) {
    const lines = q.map(it => { const d = HO.getDesign(G, ME, it.did); return d ? HO.rules(G).shipsText(G, d, it.n) : null; }).filter(Boolean);
    box.append(el('div', { class: 'kv' }, el('span', null, PW('queued')), el('b')));
    for (const t of lines.length ? lines : [PW('none')]) { const e = el('p', { class: 'sub' }); e.append(document.createTextNode(t)); e.setAttribute('translate', 'no'); box.append(e); }
    return box;
  }
  if (q.length) {
    const pr = HO.rules(G).yardProgress(G, p, s);
    box.append(el('p', { class: 'sub' }, 'Queued: ' + q.map(it => { const d = HO.getDesign(G, ME, it.did); return d ? `${it.n} ${d.name}` : ''; }).join(', ') + (pr ? ` · first one ${pr.pct}% paid for` : '')));
  } else box.append(el('p', { class: 'sub' }, 'Nothing queued.'));
  return box;
}
// T.window(name, ...): a skin's own window in place of this one (true: shown);
// T.api.classic(name, fn, ...) opens this skin's anyway (the Amiga's
// Schiffsbau keeps the designer here)
let skipSkinWin = null;
function skinWindow(name, ...a) {
  if (skipSkinWin === name) { skipSkinWin = null; return false; }
  return !!(T.window && T.window(name, ...a));
}
function openBuild(sid) { openBuild0(sid); timedWin('build'); }
function openBuild0(sid) {
  if (skinWindow('build', sid)) return;
  const p = me(), s = G.stars[sid];
  const types = ['scout', 'fighter', 'colony', 'satellite', 'tanker', 'dread', 'bio', 'decoy'].filter(t => HO.canBuildType(G, p, t));
  const queue = HO.feature(G, 'buildQueue'); // DOS 2.0 rules: ships are queued and paid for over time
  const st = UI.build = UI.build || { type: 'fighter' };
  if (!types.includes(st.type)) st.type = 'fighter';
  const body = el('div', { class: 'build' });
  // ships bought in this window, by design: marking a type gives them back
  // (BuildDesignShips @1314d4-1315ac); rs.scrapTypeRefundOne: only one of
  // them (4.0.5's slip, FUN_0044fd03)
  // rs.manyShips (5.0.5 and the Palm: FUN_1005cf40, FUN_00043754): a purchase of
  // 10 or more Scouts or Tankers asks first (Alert Strings 36 and 37, any answer but
  // OK buys nothing); { at: 10, how: 'ask' }. iOS and Android
  // (-[BuildSingleShipDialog updateCosts] 0x2b2bb8, count >= 10): the same texts shown
  // in red in the window, { at: 10, how: 'warn' }. This window buys one ship a click,
  // so it asks at the click that takes a design's ships bought here to 10, once.
  const carry = UI.buildCarry && UI.buildCarry.sid === sid ? UI.buildCarry : null; UI.buildCarry = null;
  const session = carry ? carry.session : {}, asked = carry ? carry.asked : {};
  const MS = !queue && HO.rules(G).manyShips;
  const manyText = (d) => d.type === 'scout' ? HO.say(G, HO.DATA.alerts[35]) : d.type === 'tanker' ? HO.say(G, HO.DATA.alerts[36]) : null;
  const manyAsk = (d, go) => {
    if (MS && MS.how === 'ask' && manyText(d) && (session[d.id] || 0) + 1 >= MS.at && !asked[d.id]) {
      UI.buildCarry = { sid, session, asked };
      modal('Are you sure?', el('div', null, el('p', null, manyText(d)), el('div', { class: 'btns right' },
        el('button', { class: 'quiet', onclick: () => { closeModal(); openBuild(sid); } }, 'Cancel'),
        el('button', { onclick: () => { asked[d.id] = true; closeModal(); UI.buildCarry = { sid, session, asked }; go(); openBuild(sid); } }, 'OK'))), { cls: 'small alert' });
    } else go();
  };
  const marking = marksScrapDesign() && !queue;
  // rs.allowDebt (iOS 1.2.9, -[BuildSingleShipDialog determineCapacity]): an
  // "Allow Debt" switch, { label, words: [off, on], on: its setting when the
  // window opens }; off, buying stops while savings stay at $0 or more; on,
  // at the borrowing limit (the other versions always allow debt)
  const AD = !queue && HO.rules(G).allowDebt, debtSwitch = !!AD;
  if (debtSwitch) st.debt = !!AD.on;
  const floor = () => debtSwitch && !st.debt ? 0 : HO.borrowLimit(G, p);
  const affordable = (c) => p.savings - c.money >= floor() && p.metal >= c.metal;
  const render = () => {
    body.innerHTML = '';
    const left = el('div', { class: 'blist' });
    left.append(el('div', { class: 'money' }, `Savings ${HO.rules(G).buildSavingsPlain ? fmt(p.savings) : money(p.savings)} · Metal ${fmt(p.metal)}`));
    // (the Palm's is a plain check box, rs.allowDebt.box: tFRM 2100's control 0x709, FUN_0004248a)
    if (debtSwitch && AD.box) left.append(el('label', { class: 'chk' },
      el('input', { type: 'checkbox', checked: st.debt ? 'checked' : false, onchange: (e) => { st.debt = e.target.checked; render(); } }), el('span', null, AD.label || 'Allow Debt')));
    else if (debtSwitch) left.append(el('label', { class: 'chk switchrow' }, el('span', null, AD.label || 'Allow Debt'),
      el('input', { type: 'checkbox', class: 'switch', role: 'switch', 'aria-label': AD.label || 'Allow Debt', checked: st.debt ? 'checked' : false, onchange: (e) => { st.debt = e.target.checked; render(); } }),
      el('small', { class: 'switchword' }, (AD.words || ['No', 'Yes'])[st.debt ? 1 : 0])));
    // modern conveniences: a ruleset with a limit on the ships built at a colony in a turn (4.0.5, 5.0.5 and what is built on them: one for each thousand people) says so,
    // and the + says no instead of doing nothing (the games only beeped or stopped the slider)
    const yl = modern() && !queue ? HO.yardLeft(G, p, s) : null;
    if (yl) { const txt = tl('Population limit: a colony builds one ship a turn for each thousand people. This colony: %s thousand, %s bought this turn, %s more allowed.', yl.limit, yl.built, yl.left); left.append(el('p', { class: 'note', 'data-tiptext': txt }, txt)); }
    const designs = p.designs.filter(d => !d.scrapped && types.includes(d.type));
    const builtHere = (did) => queue ? (s.queue || []).filter(it => it.did === did).reduce((a, it) => a + it.n, 0) : p.spentThisTurn.filter(e => e.sid === sid && e.did === did).length;
    if (queue) left.append(el('p', { class: 'note' }, 'Ships you add here are queued. They are built as this colony’s shipbuilding money pays for them' + ((s.ship || 0) > 0 ? '.' : ' — give it a Shipbuilding share in the planet panel.')));
    for (const d of designs) {
      const c = HO.shipCostNow(G, p, d);
      const n = builtHere(d.id);
      const slots = HO.rules(G).queueSlots, sq = s.queue || [];
      const can = (!d.scrap301 || !!HO.rules(G).queueMarked) && (queue ? !(slots && sq.length >= slots && sq[sq.length - 1].did !== d.id) : affordable(c) && (!yl || yl.left > 0));
      left.append(el('div', { class: 'drow' + (d.scrap301 ? ' scrap' : '') },
        shipImgEl(d, 26),
        el('div', { class: 'dtext' }, el('b', null, d.name), el('div', { class: 'sub' }, `${HO.TYPES[d.type].name} · R${d.type === 'satellite' ? 0 : d.R} Sp${d.V} W${d.W} Sh${d.S} M${d.M}`),
          el('div', { class: 'sub' }, `${money(c.money)} · ${fmt(c.metal)} metal${c.proto ? ' (incl. prototype)' : ''}`),
          MS && MS.how === 'warn' && manyText(d) && (session[d.id] || 0) >= MS.at ? el('div', { class: 'sub manywarn', style: 'color:#d00' }, manyText(d)) : null),
        el('div', { class: 'pm' },
          marking ? el('button', { class: 'quiet', onclick: () => {
            // a type marked for scrapping: the ships of it bought in this window go back
            if (HO.rules(G).flagScrapDesign(G, p, d, 'command')) {
              if (HO.rules(G).scrapTypeRefundOne && !HO.fixed(G, 'scrapTypeRefund')) { if (session[d.id] > 0 && HO.unbuildShip(G, ME, sid, d.id)) session[d.id]--; }
              else for (; session[d.id] > 0; session[d.id]--) HO.unbuildShip(G, ME, sid, d.id);
            }
            render(); renderPanel(); draw(); save();
          } }, scrapWords('type')[d.scrap301 ? 1 : 0]) : null,
          el('button', { class: 'quiet', disabled: !n, 'aria-label': 'Remove one', onclick: () => { if (queue) { const i = (s.queue || []).map(it => it.did).lastIndexOf(d.id); if (i >= 0) HO.unqueueShip(G, ME, sid, i); } else if (HO.unbuildShip(G, ME, sid, d.id) && session[d.id] > 0) session[d.id]--; render(); renderPanel(); draw(); } }, MINUS()),
          el('span', { class: 'n' }, String(n)),
          el('button', { disabled: !can, 'aria-label': queue ? 'Queue one' : 'Build one', onclick: () => { manyAsk(d, () => { if (queue ? HO.queueShips(G, ME, sid, d.id, 1) : HO.buildShips(G, ME, sid, d.id, 1)) { Sound.play(7006); session[d.id] = (session[d.id] || 0) + 1; } render(); renderPanel(); draw(); }); } }, '+'))));
    }
    // designer
    const L = HO.designLimits(G, p, st.type);
    for (const k of ['R', 'V', 'W', 'S', 'M']) { const lo = HO.designMin(G, k, st.type); if (st[k] == null || st._t !== st.type) st[k] = L[k]; st[k] = Math.max(lo, Math.min(Math.max(lo, L[k] || lo), st[k])); }
    st._t = st.type;
    const spec = { type: st.type, R: st.type === 'satellite' ? 0 : st.R, V: st.V, W: st.W, S: st.S, M: st.M };
    // the names file (rs.namesFile): a human names a new type, or takes a suggestion
    const NF = HO.rules(G).namesFile;
    const c = HO.designCost(G, spec);
    const exists = p.designs.find(d => d.type === spec.type && d.R === spec.R && d.V === spec.V && d.W === spec.W && d.S === spec.S && d.M === spec.M);
    const right = el('div', { class: 'designer' }, el('h4', null, 'Design a new type'));
    const tsel = el('div', { class: 'types' });
    for (const t of types) tsel.append(el('button', { class: 'tbtn' + (st.type === t ? ' on' : ''), onclick: () => { st.type = t; render(); } }, HO.TYPES[t].name));
    right.append(tsel);
    const prev = el('div', { class: 'preview' }); prev.append(shipImgEl(spec, 48)); right.append(prev);
    const lab = { R: 'Range', V: 'Speed', W: 'Weapons', S: 'Shields', M: 'Mini' };
    for (const k of ['R', 'V', 'W', 'S', 'M']) {
      if (k === 'R' && st.type === 'satellite') continue;
      const min = HO.designMin(G, k, st.type), max = Math.max(min, L[k] || min);
      right.append(el('label', { class: 'slide' }, el('span', null, lab[k]),
        el('input', { type: 'range', min, max, value: st[k], disabled: max <= min, oninput: (e) => { st[k] = +e.target.value; render(); } }),
        el('b', null, `${st[k]}/${max}`)));
    }
    if (NF && !exists) {
      const inp = el('input', { maxlength: 15, value: st.name || '', 'aria-label': 'Ship type name', placeholder: 'a name of your own', oninput: (e) => { st.name = e.target.value.trim(); } });
      right.append(el('label', { class: 'dname' }, el('span', null, 'Name: '), inp, ' ',
        el('button', { type: 'button', class: 'quiet', onclick: () => { st.name = HO.designName(G, p, st.type); inp.value = st.name; } }, 'Name It For Me')));
    }
    right.append(el('p', { class: 'sub' }, `${money(c.money)} and ${fmt(c.metal)} metal each` + (exists && exists.built ? '' : `, plus ${money(c.proto)} to build the prototype`) + '.'));
    if (st.type === 'scout') right.append(el('p', { class: 'note' }, `Scouts get ${L.R - p.tech.range} extra range but weaker weapons and shields. Each scout flies alone.`));
    if (st.type === 'satellite') right.append(el('p', { class: 'note' }, `Satellites can’t move. They shoot ${HO.feature(G, 'buildQueue') ? 'once' : 'twice'} per round.`));
    if (st.type === 'colony') right.append(el('p', { class: 'note' }, 'Colony ships settle the first unowned planet they’re sent to.'));
    if (st.type === 'mini') {}
    // a type marked for scrapping can't be bought (SetButtonStates @132c44)
    const live = p.designs.find(d => !d.scrapped && d.type === spec.type && d.R === spec.R && d.V === spec.V && d.W === spec.W && d.S === spec.S && d.M === spec.M);
    right.append(el('div', { class: 'btns' }, el('button', { disabled: !!(live && live.scrap301), title: live && live.scrap301 ? `${live.name} is marked for scrapping.` : null, onclick: () => {
      const lim = HO.rules(G).maxDesigns;
      if (lim && !exists && HO.liveDesigns(p) >= lim) { programNote(HO.say(G, HO.DATA.alerts[15] || 'Your assembly lines are full.')); return; }
      if (NF && st.name) spec.name = st.name;
      const d = HO.findOrCreateDesign(G, p, spec);
      if (NF && !exists && spec.name) { keepName('ships', d.name, d.type); st.name = ''; }
      if (queue) { if (HO.queueShips(G, ME, sid, d.id, 1)) Sound.play(7006); else toast(`${s.name}’s queue is full: it holds ${HO.rules(G).queueSlots} kinds of ship.`); }
      else if (debtSwitch && !affordable(HO.shipCostNow(G, p, d))) toast(`Not enough money or metal. Turn on ${AD.label || 'Allow Debt'} to borrow.`);
      else manyAsk(d, () => { if (HO.buildShips(G, ME, sid, d.id, 1)) { Sound.play(7006); session[d.id] = (session[d.id] || 0) + 1; } else toast('Not enough money or metal.'); render(); renderPanel(); draw(); });
      render(); renderPanel(); draw();
    } }, queue ? (exists ? `Queue another ${exists.name}` : 'Create this type and queue one') : exists && exists.built ? `Build another ${exists.name}` : 'Build the prototype')));
    body.append(left, right);
  };
  render();
  modal(`${queue ? 'Queue' : 'Build'} ships at ${s.name}`, body, { cls: 'wide', onClose: () => save() });
}
function openSplit(f) {
  if (skinWindow('split', f)) return;
  const take = {};
  const body = el('div', null, el('p', { class: 'sub' }, 'Choose ships to move into a new fleet.'));
  for (const k in f.ships) {
    const d = HO.getDesign(G, f.owner, +k); take[k] = 0;
    // (modern conveniences: the number can be typed; Return splits; Jake, 31 Dec 2026)
    const typed = modern(), n = typed ? el('input', { class: 'splitn', type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: '5', value: '0', 'aria-label': `${d.name} (${f.ships[k]})`, style: 'width:4.5em;min-width:0;text-align:center;font-weight:bold',
      onfocus: (e) => e.target.select(), oninput: (e) => { const v = e.target.value.replace(/\D/g, ''); take[k] = Math.min(f.ships[k], +v || 0); if (v !== e.target.value || +v > f.ships[k]) e.target.value = v && String(take[k]); },
      onblur: () => show(), onkeydown: (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) go.click(); } } }) : el('b', null, '0');
    const show = () => { if (typed) n.value = String(take[k]); else n.textContent = take[k]; };
    body.append(el('div', { class: 'drow' }, shipImgEl(d, 22, f.owner), el('div', { class: 'dtext' }, `${d.name} (${f.ships[k]})`),
      el('div', { class: 'pm' }, el('button', { class: 'quiet', onclick: () => { take[k] = Math.max(0, take[k] - 1); show(); } }, MINUS()), n,
        el('button', { class: 'quiet', onclick: () => { take[k] = Math.min(f.ships[k], take[k] + 1); show(); } }, '+'))));
  }
  const go = el('button', { onclick: () => { const nf = HO.splitFleet(G, f, take); if (nf) UI.selFleet = nf.id; closeModal(); renderPanel(); draw(); save(); } }, 'Split fleet');
  body.append(el('div', { class: 'btns right' }, go));
  modal('Split fleet', body, { cls: 'small' });
}

// ----- Organize Fleets (iOS OrganizeFleetsLayer; 5.0.5's Group Fleets) -----
// A ruleset with rs.organizeFleets has the window ('ios': iOS 1.2.9's
// Organize Fleets; '505': 5.0.5's Group Fleets, LOrganizeFleetsDialog); the
// others keep Split… and "Merge all fleets here". What it does is the
// ruleset's (the engine's splitFleet and mergeFleets with rs.organized and
// rs.canMerge); only the controls differ. iOS (docs/ios-findings.md,
// "Organize Fleets"): your fleets at the star that hold ships, Satellites
// apart (updateData: 0x1000c0f38), side by side in columns, four showing,
// the arrows paging one column (moveContainer: 0x1000c0e00); in each the
// fleet's name ("Scrapped" when marked) and fuel, then a picture and count
// for each pile (one design's ships). Tap a pile (shipSelected:
// 0x1000c2714), then a fleet outlined as able to take it
// (OrganizerFleetFleetsContainer startWith:ship:block: 0x1000a5478: not an
// all-Biological fleet, unless the pile is Biological; an empty one takes
// anything): the whole pile goes there (move:from:to: 0x1000c27e0, count -1).
// The selected pile's Delayed Arrival and Attitude (0x1000c0a98,
// 0x1000c0b5c: Normal, Aggressive, Defensive in turn); Scrap (0x1000c2144:
// then tap a fleet to mark it, scrapFleet: 0x1000c17e0), Group (0x1000c1a84:
// every fleet into the selected pile's or the first, Biologicals apart),
// Split (0x1000c1e4c: half the selected pile, rounded down, to a new fleet;
// a pile of one: each other pile to a fleet of its own), New Fleet
// (0x1000c232c: the selected pile to a new fleet, else an empty column);
// pinching the window out splits, in groups (pinching: 0x1000c2ae0). 5.0.5's
// window (FUN_100a8400, FUN_100a8780, FUN_100aa240, FUN_100aa730) moves
// piles the same way with Group All and Split, and lets you move part of a
// pile (Option-drag asks how many, Option-Shift moves one: here a count).
function organizeStyle() { return !!G && !G.over && HO.rules(G).organizeFleets; }
// the window's name: iOS and the Palm's "Organize Fleets", 5.0.5's "Group Fleets"
const organizeName = () => (G && HO.rules(G).organizeWord) || (organizeStyle() === 'ios' || organizeStyle() === 'palm' ? 'Organize fleets…' : 'Group fleets…'); // (rs.organizeWord: the version's own name, 4.0.5's "Organize Ships…")
const pileStance = (f, did) => f.dstance && f.dstance[did] != null ? f.dstance[did] : (f.delayed ? 1 : 0) | (f.stance === 'defensive' ? 2 : f.stance === 'offensive' ? 4 : 0);
function openOrganize(sid) { openOrganize0(sid); timedWin('organize'); }
function openOrganize0(sid) {
  if (turnLock('organize')) return;
  const style = organizeStyle();
  if (!style || sid == null) return;
  if (style === 'ios' && skinWindow('organize', sid)) return;
  if (style !== 'ios' && skinWindow('group', sid)) return; // (a skin's tag for the Group / Organize Fleets window that opens next)
  const ios = style === 'ios';
  // the Palm (rs.pileMove): a whole pile at a time, to any other fleet or to
  // "Empty Fleet", always there at the end of the list
  const palm = style === 'palm';
  const W = { sel: null, first: 0, empties: palm ? [0] : [], scrapping: false, n: 0, pressed: null };
  let nextEmpty = 1;
  const allBio = (f) => { const ds = HO.fleetDesigns(G, f); return ds.length > 0 && ds.every(d => d.type === 'bio'); };
  const fleets = () => fleetOrder(G.fleets.filter(f => f.owner === ME && f.star === sid && f.to == null && !f.sat && HO.fleetCount(f) > 0));
  const cols = () => [...fleets().map(f => ({ key: 'f' + f.id, f })), ...W.empties.map(e => ({ key: 'e' + e, empty: e }))];
  const selFleet = () => W.sel && G.fleets.find(f => f.id === W.sel.fid && f.ships[W.sel.did] > 0);
  const canTake = (c) => {
    const f = selFleet(); if (!f) return false;
    if (c.empty) return true;
    if (c.f === f) return false;
    if (palm) return true;
    return (HO.getDesign(G, f.owner, W.sel.did).type === 'bio') === allBio(c.f);
  };
  const done = (keyToShow) => {
    W.sel = null; W.scrapping = false;
    if (keyToShow) { const i = cols().findIndex(c => c.key === keyToShow); if (i >= 0 && (i < W.first || i >= W.first + 4)) W.first = Math.max(0, i - 3); }
    save(); renderPanel(); draw(); render();
  };
  // a pile into a fleet (or an empty column): the engine's split and merge,
  // so the ruleset's rules apply (5.0.5: the fleet that takes it keeps its
  // orders, the larger fuel used, "bought this turn" only if both, the
  // colonists with the Colony Ships)
  const move = (c, n) => {
    const f = selFleet(); if (!f || !canTake(c)) return;
    if (palm) { const to = HO.rules(G).pileMove(G, f, W.sel.did, c.f || null); done(to && 'f' + to.id); return; }
    n = Math.max(1, Math.min(f.ships[W.sel.did], n || f.ships[W.sel.did]));
    const nf = HO.splitFleet(G, f, { [W.sel.did]: n });
    if (!nf) return;
    if (c.f) HO.mergeFleets(G, c.f, nf);
    else W.empties = W.empties.filter(e => e !== c.empty);
    done(c.f ? 'f' + c.f.id : 'f' + nf.id);
  };
  const group = () => {
    const fl = fleets(), pick = selFleet();
    for (const bio of [false, true]) {
      const same = fl.filter(f => allBio(f) === bio);
      const tgt = pick && allBio(pick) === bio ? pick : same[0];
      for (const f of same) if (f !== tgt && G.fleets.includes(f) && G.fleets.includes(tgt) && HO.canMerge(G, tgt, f)) HO.mergeFleets(G, tgt, f);
    }
    W.empties = palm ? [0] : [];
    done();
  };
  const split = () => {
    const f = selFleet(); if (!f) return;
    const n = f.ships[W.sel.did];
    let nf = null;
    if (n > 1) nf = HO.splitFleet(G, f, { [W.sel.did]: n >> 1 });
    else for (const k of Object.keys(f.ships).filter(k => f.ships[k] > 0).slice(1)) nf = HO.splitFleet(G, f, { [k]: f.ships[k] }) || nf;
    done(nf && 'f' + nf.id);
  };
  const newFleet = () => {
    const f = selFleet();
    if (f) { const nf = HO.splitFleet(G, f, { [W.sel.did]: f.ships[W.sel.did] }); done(nf && 'f' + nf.id); return; }
    const e = nextEmpty++; W.empties.push(e); done('e' + e);
  };
  const scrapAt = (c) => {
    if (!c.f) return;
    const was = !!c.f.scrap301;
    HO.rules(G).flagScrap(G, c.f, 'command');
    if (!was) Sound.play(7003);
    if (!G.fleets.includes(c.f)) toast('Purchase undone.');
    done();
  };
  const setStance = (bits) => {
    const f = selFleet(); if (!f) return;
    f.dstance = Object.assign({}, f.dstance, { [W.sel.did]: bits });
    save(); render();
  };
  const colW = () => isTablet() ? 160 : 84;
  const body = el('div', { class: 'organize' + (ios ? ' ios' : ' m505') });
  const tapCol = (c) => {
    if (W.scrapping) { scrapAt(c); return; }
    if (W.sel && canTake(c)) move(c, ios ? 0 : W.n);
  };
  const render = () => {
    if (!G) return;
    const all = cols();
    if (W.sel && !selFleet()) W.sel = null;
    W.first = Math.max(0, Math.min(W.first, all.length - 4));
    body.innerHTML = '';
    const msg = W.scrapping ? 'Fleets will be scrapped at turn end' : ios ? 'Tap the ship you wish to move' : 'Choose a pile of ships, then the fleet to move it to.';
    const left = el('button', { class: 'quiet orgarrow', 'aria-label': 'Earlier fleets', disabled: W.first > 0 ? false : 'disabled', onclick: () => { if (W.first > 0) { W.first--; render(); } } }, '◀');
    const right = el('button', { class: 'quiet orgarrow', 'aria-label': 'Later fleets', disabled: W.first < all.length - 4 ? false : 'disabled', onclick: () => { if (W.first < all.length - 4) { W.first++; render(); } } }, '▶');
    body.append(el('div', { class: 'orghead' }, el('p', { class: 'sub orgmsg' }, msg), all.length > 4 ? el('span', { class: 'orgarrows' }, left, right) : null));
    const strip = el('div', { class: 'orgstrip' });
    strip.style.setProperty('--colw', colW() + 'px');
    strip.style.transform = `translateX(${-W.first * (colW() + 8)}px)`;
    if (!all.length) body.append(el('p', { class: 'note' }, 'No fleets of yours here.'));
    for (const c of all) {
      const target = W.scrapping ? !!c.f : W.sel ? canTake(c) : false;
      const col = el('div', { class: 'orgcol' + (target ? ' target' : '') + (c.f && W.sel && W.sel.fid === c.f.id ? ' from' : ''), 'data-col': c.key });
      if (c.f) {
        col.append(el('div', { class: 'orgname' }, c.f.scrap301 && marksScrap() ? 'Scrapped' : c.f.name || 'Fleet'),
          el('div', { class: 'sub orgfuel' }, `Fuel: ${Math.floor(c.f.fuel)}`));
        for (const k of Object.keys(c.f.ships)) {
          const n = c.f.ships[k]; if (!(n > 0)) continue;
          const d = HO.getDesign(G, c.f.owner, +k), on = W.sel && W.sel.fid === c.f.id && W.sel.did === +k;
          col.append(el('button', { class: 'orgpile' + (on ? ' on' : ''), 'data-did': k, 'aria-pressed': on ? 'true' : 'false', title: d.name,
            onclick: (e) => {
              e.stopPropagation();
              if (W.scrapping) { scrapAt(c); return; }
              if (W.sel && W.sel.fid !== c.f.id) { tapCol(c); return; } // another fleet's pile: that fleet is the target
              W.sel = on ? null : { fid: c.f.id, did: +k }; W.n = n; render();
            } }, shipImgEl(d, isTablet() ? 26 : 18, c.f.owner), el('b', null, String(n))));
        }
      } else col.append(el('div', { class: 'orgname' }, palm ? 'Empty Fleet' : 'New fleet'), el('div', { class: 'sub orgfuel' }, 'empty'));
      col.addEventListener('click', guard(() => tapCol(c)));
      // a finger or button held on a target is drawn red (the container's
      // selected fleet); lifted off it, nothing happens
      col.addEventListener('pointerdown', () => { if (target) col.classList.add('press'); });
      col.addEventListener('pointerleave', () => col.classList.remove('press'));
      col.addEventListener('pointerup', () => col.classList.remove('press'));
      strip.append(col);
    }
    body.append(el('div', { class: 'orgview' }, strip));
    // the selected pile's Delayed Arrival and Attitude (5.0.5's window has
    // the same, per pile: fleet +0x58 + design)
    const f = selFleet();
    if (f) {
      const bits = pileStance(f, W.sel.did), att = bits & 4 ? 'Aggressive' : bits & 2 ? 'Defensive' : 'Normal';
      const info = el('div', { class: 'orginfo' },
        el('span', null, 'Selected Ship:  Delayed Arrival'),
        el('button', { class: 'quiet', onclick: () => setStance(bits ^ 1) }, bits & 1 ? 'Yes' : 'No'),
        el('span', null, 'Attitude'),
        el('button', { class: 'quiet', onclick: () => setStance(bits & 4 ? (bits & ~4) | 2 : bits & 2 ? bits & ~2 : bits | 4) }, att));
      if (!ios && !palm && f.ships[W.sel.did] > 1) {
        const max = f.ships[W.sel.did];
        info.append(el('label', { class: 'orgcount' }, 'Move ', el('input', { type: 'number', min: 1, max, value: W.n || max, 'aria-label': 'Ships to move',
          onchange: (e) => { W.n = Math.max(1, Math.min(max, Math.trunc(+e.target.value) || max)); } }), ` of ${max}`));
      }
      body.append(info);
    }
    const btns = el('div', { class: 'btns orgbtns' });
    if (ios && marksScrap()) btns.append(el('button', { class: W.scrapping ? 'on' : null, onclick: () => { W.scrapping = !W.scrapping; W.sel = null; render(); } }, 'Scrap'));
    btns.append(el('button', { onclick: group }, ios ? 'Group' : 'Group All'),
      el('button', { onclick: split, disabled: f ? false : 'disabled' }, 'Split'));
    if (ios) btns.append(el('button', { onclick: newFleet }, 'New Fleet'));
    body.append(btns);
  };
  // two fingers on the window: spread them to split, pinch them to group
  // (UIPinchGestureRecognizer: scale over 1 splits; here only past 10% either way)
  const pins = new Map(); let d0 = 0, d1 = 0;
  body.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') return; pins.set(e.pointerId, [e.clientX, e.clientY]); if (pins.size === 2) { const [a, b] = [...pins.values()]; d0 = d1 = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  body.addEventListener('pointermove', (e) => { if (!pins.has(e.pointerId)) return; pins.set(e.pointerId, [e.clientX, e.clientY]); if (pins.size === 2) { const [a, b] = [...pins.values()]; d1 = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  const pinEnd = guard((e) => {
    if (!pins.has(e.pointerId)) return;
    const two = pins.size === 2; pins.delete(e.pointerId);
    if (!two || !d0) return;
    const r = d1 / d0; d0 = 0;
    List.noClick();
    if (r > 1.1) split(); else if (r < 0.9) group();
  });
  body.addEventListener('pointerup', pinEnd); body.addEventListener('pointercancel', pinEnd);
  render();
  modal(HO.rules(G).organizeWord ? HO.rules(G).organizeWord.replace(/…$/, '') : ios || palm ? 'Organize Fleets' : 'Group Fleets', body, { cls: 'wide orgwin', onClose: () => { W.empties = []; renderPanel(); draw(); save(); } });
}

// ----- battle replay -----
// The replays of the latest battle you were in at a star. The remake keeps
// one replay per star a turn; a ruleset may keep one per duel instead (1.2
// and 2.0 did): several records for the star that year, each with a duel
// index (rec.duel = 0, 1, …), and each is offered.
function lastBattles(sid) {
  const last = [...G.battles].reverse().find(b => b.star === sid && b.sides.includes(ME));
  if (!last) return [];
  return G.battles.filter(b => b === last || (last.duel != null && b.duel != null && b.star === sid && b.year === last.year && b.sides.includes(ME)));
}
const battleName = (b) => b.duel != null ? `duel ${b.duel + 1} (${b.year})` : `battle (${b.year})`;
// modern: the battle as text, round by round
function battleReport(b) {
  const who = (o) => o === ME ? 'Your' : `${G.players[o].name}’s`;
  const unit = (i) => { const u = b.start[i], d = HO.getDesign(G, u.o, u.did); return `${who(u.o)} ${d ? d.name + ' (' + HO.TYPES[d.type].name + ')' : 'ship'}`; };
  const list = el('ol', { class: 'breport' });
  b.rounds.forEach((evs, ri) => {
    const shots = {}, kills = [];
    let planetHits = 0;
    for (const ev of evs) {
      const o = ev.si >= 0 ? b.start[ev.si].o : b.planetOwner;
      shots[o] = (shots[o] || 0) + 1;
      if (ev.p) planetHits++;
      else if (ev.k) kills.push(`${ev.si >= 0 ? unit(ev.si) : 'The planet'} destroyed ${unit(ev.ti).replace(/^Your/, 'your')}.`);
    }
    const sh = Object.keys(shots).map(o => `${+o === ME ? 'you' : G.players[o].name} fired ${shots[o]}`).join(', ');
    const pop = b.popR && b.popR[ri] != null ? ` The colony is down to ${fmt(HO.popNum(G, b.popR[ri]))} people.` : '';
    list.append(el('li', null, `${sh ? sh[0].toUpperCase() + sh.slice(1) : 'No shots'}.` + (planetHits ? ` ${planetHits} shot${planetHits === 1 ? '' : 's'} hit the planet.${pop}` : ''), ...kills.map(k => el('div', { class: 'kill' }, k))));
  });
  const sum = b.sides.map(o => `${o === ME ? 'You' : G.players[o].name} lost ${b.lost[o] || 0}`).join('; ') + '.';
  return el('details', { class: 'breport-box' }, el('summary', null, `Written report (${b.rounds.length} round${b.rounds.length === 1 ? '' : 's'}): ${sum}`), list);
}
// the battle window's last line: the rounds, each side's losses, the colony
function battleOver(b, sides) {
  const n = b.rounds.length;
  return tl(n === 1 ? 'Battle over after %s round.' : 'Battle over after %s rounds.', n) + ' ' +
    sides.map(o => o === ME ? tl('You lost %s', b.lost[o] || 0) : tl('%s lost %s', G.players[o].name, b.lost[o] || 0)).join('; ') + '.' + (b.planetDied ? ' ' + tl('The colony was wiped out.') : '');
}
// the shots shown at once: one, or (not fully animated, verBattle) the
// shooting pile's run of shots
function pileShots(round, e, VB) {
  const evs = [round[e]];
  if (!VB.full) while (round[e + evs.length] && round[e + evs.length].si === round[e].si) evs.push(round[e + evs.length]);
  return evs;
}
// the sound of a shot: a version that picks it by the damage (rs.battleSounds: 1.2's HaveGroupShoot @d1746, snd 3000 / 3001 / 3002 by
// 10 x damage / the ship's hit points, 3002 for a hit on a colony and 3003 when it is wiped out; the rules put it in the event as snd)
// plays that; the others keep the remake's own scheme
function shotSnd(ev, dflt) { return HO.rules(G).battleSounds && ev.snd ? ev.snd : dflt; }
function openBattle(bid, live) { openBattle0(bid, live); timedWin('battle'); }
function openBattle0(bid, live) { // (live: announced in the turn's reports, not reviewed from a menu; a skin's own window may draw the two apart)
  const rs = HO.rules(G), gone = rs.battleGone; let b = G.battles.find(x => x.id === bid) || (bid < 0 && rs.battleNumbered ? rs.battleNumbered(G, -1 - bid) : rs.reviewOld ? rs.reviewOld(G, bid) : null);
  if (!b && gone) { alertOver([gone]); return; }
  if (!b) { const aw = alertWords('battleGone'); if (aw) alertOver(aw, (G.opts && G.opts.lang) || HO.ownLanguage(HO.ownRules(G))); else toast('The record of that battle is no longer available.'); return; }
  if (HO.rules(G).battleShown) HO.rules(G).battleShown(G); // (the Amiga: a shown battle sets its group limit, rules-amiga battleGroups)
  if (HO.rules(G).reviewBattle) b = HO.rules(G).reviewBattle(G, b); // (the Amiga: the review fights the duel again, rules-amiga)
  if (HO.rules(G).battlePanel) { openBattlePanel(b, live); return; }
  const c = el('canvas', { class: 'bcv', width: 760, height: 380 });
  const status = el('p', { class: 'sub' }, '');
  const body = el('div', null, c, status);
  // modern: a written account of the battle (the remake's own speed control is gone: Jake, 18 Nov 2026)
  const VB = verBattle();
  if (modern()) {
    body.append(battleReport(b));
  }
  bview(b).stop = false;
  modal(`Battle at ${G.stars[b.star].name}, ${b.year}` + (b.duel != null ? `, duel ${b.duel + 1}` : ''), body, { cls: 'wide', onClose: () => { bview(b).stop = true; } });
  const x = c.getContext('2d');
  // layout: sides spread horizontally
  const sides = b.sides;
  const cols = sides.length;
  const pos = [];
  const counts = {};
  b.start.forEach((u, i) => { counts[u.o] = (counts[u.o] || 0) + 1; });
  const idx = {};
  b.start.forEach((u, i) => {
    const si = sides.indexOf(u.o), n = counts[u.o];
    idx[u.o] = (idx[u.o] || 0) + 1;
    const k = idx[u.o] - 1;
    const per = Math.ceil(Math.sqrt(n * 1.6));
    const colW = 760 / cols;
    const cw = Math.min(64, (colW - 30) / Math.max(1, Math.ceil(n / per)));
    const ch = Math.min(40, 300 / per);
    const gx = Math.floor(k / per), gy = k % per;
    const mirror = si % 2 === 1;
    const bx = si * colW + 20 + (mirror ? (colW - 40 - gx * cw - cw) : gx * cw);
    pos.push({ x: bx, y: 50 + gy * ch, w: cw, h: ch, mirror });
  });
  const alive = b.start.map(() => true);
  const planetSide = b.planetOwner >= 0 ? sides.indexOf(b.planetOwner) : -1;
  const pl = { x: planetSide >= 0 ? planetSide * (760 / cols) + (760 / cols) / 2 : -1, y: 330 };
  let pop = b.pop0;
  const drawAll = (shot) => {
    x.fillStyle = T.battleBg || '#04030c'; x.fillRect(0, 0, 760, 380); // a theme may draw battles on its own colour
    for (let i = 0; i < 70; i++) { x.fillStyle = T.battleBg ? 'rgba(0,0,0,.25)' : 'rgba(200,210,255,.35)'; x.fillRect((i * 97) % 760, (i * 53) % 380, 1, 1); }
    sides.forEach((o, si) => {
      const pp = G.players[o];
      x.fillStyle = T.battleBg ? '#000' : o === ME ? '#fff2c0' : '#ffb3d9'; x.font = '13px Geneva, Verdana, sans-serif'; x.textAlign = 'center';
      x.fillText(o === ME ? tl('You') : pp.name, si * (760 / cols) + (760 / cols) / 2, 24);
    });
    if (pl.x >= 0) {
      const s = G.stars[b.star]; const p = me();
      x.globalAlpha = pop > 0.01 ? 1 : 0.3;
      x.drawImage(planetBattlePic(), pl.x - 24, pl.y - 24, 48, 48);
      x.globalAlpha = 1;
      x.fillStyle = T.battleBg ? '#000' : '#ccc'; x.font = '11px Geneva, Verdana, sans-serif'; x.fillText(tl('pop %s', fmt(HO.popNum(G, pop))), pl.x, pl.y + 36);
    }
    b.start.forEach((u, i) => {
      if (!alive[i]) return;
      const d = HO.getDesign(G, u.o, u.did) || { type: u.t, R: 1, V: 1, W: 1, S: 1 };
      const im = shipPic(d, u.o); const P = pos[i];
      const sc = Math.min(P.w / im.width, P.h / im.height) * 0.92;
      x.save(); x.translate(P.x + P.w / 2, P.y + P.h / 2); if (P.mirror) x.scale(-1, 1);
      x.drawImage(im, -im.width * sc / 2, -im.height * sc / 2, im.width * sc, im.height * sc); x.restore();
    });
    for (const sh of [].concat(shot || [])) {
      x.strokeStyle = T.battleBg ? '#000' : sh.a === 0 ? '#ffe066' : '#ff6fb5'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(sh.x1, sh.y1); x.lineTo(sh.x2, sh.y2); x.stroke();
    }
  };
  const center = (i) => i < 0 ? { x: pl.x, y: pl.y } : { x: pos[i].x + pos[i].w / 2, y: pos[i].y + pos[i].h / 2 };
  let r = 0, e = 0, overAt = 0;
  const step = () => {
    if (bview(b).stop) return;
    if (r >= b.rounds.length) {
      if (overAt) return; overAt = performance.now();
      drawAll();
      const mine = (b.survivors[0] || 0);
      status.textContent = battleOver(b, sides);
      return;
    }
    const ev = b.rounds[r][e];
    if (!ev) { r++; e = 0; if (b.popR) pop = b.popR[r - 1]; status.textContent = tl('Round %s', r + 1); setTimeout(step, 160 * VB.f); return; }
    const evs = pileShots(b.rounds[r], e, VB);
    const shots = evs.map((ev, j) => {
      const a = center(ev.si), q = e + j;
      let t;
      if (ev.p) { t = { x: pl.x, y: pl.y }; if (!j) Sound.play(shotSnd(ev, 3000)); }
      else { t = center(ev.ti); if (ev.k) { alive[ev.ti] = false; if (!j) Sound.play(shotSnd(ev, q % 3 === 0 ? 3003 : 3002)); } else if (!j && (HO.rules(G).battleSounds || q % 4 === 0)) Sound.play(shotSnd(ev, 3000 + (q % 2))); }
      return { x1: a.x, y1: a.y, x2: t.x, y2: t.y, a: ev.a };
    });
    drawAll(shots);
    if (VB.full && ev.k && !ev.p) { const P = pos[ev.ti]; x.drawImage(IMG.debris, 0, 0, 288, 138, P.x - 6, P.y - 4, P.w + 12, P.h + 8); }
    e += evs.length;
    setTimeout(step, Math.max(18, 110 - b.rounds[r].length * 2) * VB.f);
  };
  // skip to the end: apply every remaining shot at once
  const finish = () => {
    for (; r < b.rounds.length; r++, e = 0) {
      for (; e < b.rounds[r].length; e++) { const ev = b.rounds[r][e]; if (ev.k && !ev.p) alive[ev.ti] = false; }
      if (b.popR) pop = b.popR[r];
    }
    step();
  };
  status.textContent = tl('Round %s', 1);
  drawAll(); setTimeout(step, 400);
  battleEasy(body, { finish, overAt: () => overAt });
}

// The battle window of a ruleset that describes its panel (rs.battlePanel,
// engine makeBattlePanel): each side's groups of ships as the version showed
// them, a picture (5.0.5: a pile) with the group's words under it, updated as
// ships die; the version's own heading and closing lines. The skin styles it
// (T.battleBg: its own background, black words; T.battleFont). The modern
// conveniences' written account is kept.
// Modern conveniences (Jake, 30 Dec 2026), the page's own battle windows: Space, Return or a tap anywhere on the battle skips to its result, then closes it, but not in the half second after the result comes. Escape in the middle
// shows the result too, before it closes anything. (A look with its own battle window, or its own Skip button, has its own.) o: { finish(): the rest at once, overAt(): when the result came, 0 before }
function battleEasy(body, o) {
  const W0 = UI.modal; if (!W0 || !W0.contains(body)) return;
  const late = () => performance.now() - o.overAt() > 500, easy = () => { if (!o.overAt()) o.finish(); else if (late()) closeModal(); };
  body.addEventListener('click', (e) => { if (modern() && !e.target.closest('button, a, summary, details')) easy(); });
  const keys = (e) => {
    if (UI.modal !== W0) { removeEventListener('keydown', keys, true); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.isComposing) return;
    const go = modern() && (e.key === ' ' || e.key === 'Enter') && !(e.target.closest && e.target.closest('.wbody button, .wbody a, .wbody summary')), esc = e.key === 'Escape' && !(o.overAt() && late());
    if (!go && !esc) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && (go || !o.overAt())) easy();
  };
  addEventListener('keydown', keys, true);
}
function openBattlePanel(b, live) {
  // (T.battleGaps(): a skin's own pauses, ms, between rounds and between shots; the remake's 160 and 110 less 2 a shot, at least 18, else)
  const GAPS = T.battleGaps ? T.battleGaps() : null;
  // a skin's own battle window, drawn as its version draws it (T.battleWindow: the Mac 1.2 skin's, DoOneBattle @d07d0)
  // (T.battleWindowAlways: a skin whose program's own window stays with modern conveniences on: the Mac skins to 4.0.5, Windows 95, the Palm)
  if (T.battleWindow && (!modern() || T.battleWindowAlways)) { T.battleWindow(b, { verBattle, shotSnd, tl, live: !!live }); return; }
  const rs = HO.rules(G), viewer = b.sides.includes(ME) ? ME : b.sides[0];
  const alive = b.start.map(() => true), hurt = [];
  let seq = 0;
  let pop = b.pop0, over = false, overAt = 0;
  const state = () => {
    const foe = (o) => o !== viewer && !HO.isAllied(G, o, viewer);
    const live = (pred) => b.start.some((u, i) => alive[i] && pred(u.o));
    const won = (live(o => !foe(o)) || (b.planetOwner >= 0 && !foe(b.planetOwner) && pop > 0.0005)) && !live(foe) && !(b.planetOwner >= 0 && foe(b.planetOwner) && pop > 0.0005);
    return { alive, hurt, pop, over, won };
  };
  let P = rs.battlePanel(G, b, state(), ME);
  // layout: two columns, two groups a row in each; a cell is 180 wide
  // (5.0.5, P.layout 'pile505': each column one stack, pile505Layout)
  const dark = !!T.battleBg;
  const headH = 12 + P.head.length * 18 + (P.owner ? 0 : rs.battleFaces ? 40 : 18);
  const L = P.layout === 'pile505' ? pile505Layout(P) : null;
  const W = L ? L.W : 760, CW = 180, RH = 70;
  const rows = Math.max(1, ...P.cols.map(c => Math.ceil(c.length / 2)));
  const H = L ? L.H + 24 : headH + rows * RH + 44;
  const c = el('canvas', { class: 'bcv', width: W, height: H });
  const status = el('p', { class: 'sub' }, '');
  const body = el('div', null, c, status);
  const VB = verBattle();
  if (modern()) {
    body.append(battleReport(b));
  }
  // (rs.battleFaces, 1.2's DLOG 7010: no title, one button, "Skip", which ends the shooting, and closes the window once it is over)
  if (rs.battleFaces && !modern()) body.append(el('div', { class: 'btns right' }, el('button', { onclick: () => { if (over) closeModal(); else finish(); } }, 'Skip')));
  bview(b).stop = false;
  modal(rs.battleFaces ? '' : `Battle at ${G.stars[b.star].name}, ${b.year}` + (b.duel != null ? `, duel ${b.duel + 1}` : ''), body, { cls: 'wide', label: 'Summary of battle', onClose: () => { bview(b).stop = true; } });
  const x = c.getContext('2d');
  const font = T.battleFont || 'Geneva, Verdana, sans-serif', ink = dark ? '#000' : '#e8e8f0', sub = dark ? '#000' : '#b9bdd6';
  // each group's cell; each ship's place is its group's
  // (T.battleUnseen(b, viewer): 5.0.5, a side wiped out in the first round sees neither the others' groups nor a shot, only its own explosions: js/skins/mac5)
  const seer = b.sides.includes(ME) ? ME : b.sides.find(o => HO.isAllied(G, o, ME)) ?? b.sides[0], unseen = !!(T.battleUnseen && T.battleUnseen(b, seer)), hid = (o) => unseen && o !== seer && !HO.isAllied(G, o, seer);
  const cellOf = (ci, k) => L ? L.at[ci][k] : ({ x: ci * (W / 2) + (k % 2) * CW + CW / 2 + (ci ? 20 : 0), y: headH + Math.floor(k / 2) * RH + 24 });
  const where = new Map(); let planetAt = null;
  P.cols.forEach((col, ci) => col.forEach((g, k) => { const at = cellOf(ci, k); g.units.forEach(i => where.set(i, at)); if (g.planet) planetAt = at; }));
  const cut = (t, w) => { if (x.measureText(t).width <= w) return t; while (t.length > 1 && x.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; };
  const drawAll = (shot) => {
    P = rs.battlePanel(G, b, state(), ME);
    x.fillStyle = T.battleBg || '#04030c'; x.fillRect(0, 0, W, H);
    if (!dark) for (let i = 0; i < 70; i++) { x.fillStyle = 'rgba(200,210,255,.35)'; x.fillRect((i * 97) % W, (i * 53) % H, 1, 1); }
    x.textAlign = 'center'; x.fillStyle = ink;
    P.head.forEach((t, i) => { x.font = (i ? '' : 'bold ') + '13px ' + font; x.fillText(tl(t), W / 2, 20 + i * 18); });
    if (!P.owner && rs.battleFaces) { // 1.2's DoOneBattle @d07d0: each side's face (32 x 32) and name over its column; at the end a big X
      // (DrawX @d27de, pen 2 x 2) over the face of each side that has nothing left
      x.font = '12px ' + font; x.fillStyle = ink;
      const st = state(), sides = [P.leftSide ?? b.sides[0], b.sides.find(o => o !== (P.leftSide ?? b.sides[0]))];
      sides.forEach((o, ci) => {
        if (o == null) return;
        const pl = G.players[o] || {}, im = IMG[o === ME ? 'white0_0' : 'bad' + (pl.face || 0) + '_0'], cx = ci * (W / 2) + W / 4 + (ci ? 20 : 0);
        if (im && im.complete && im.naturalWidth) x.drawImage(im, cx - 16 - 60, headH - 34, 32, 32);
        x.textAlign = 'left'; x.fillText(pl.name || '', cx - 40, headH - 14); x.textAlign = 'center';
        const left = b.start.some((u, i) => st.alive[i] && u.o === o) || (b.planetOwner === o && st.pop > 0.0005);
        if (st.over && !left) { x.strokeStyle = ink; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - 76, headH - 34); x.lineTo(cx - 44, headH - 2); x.moveTo(cx - 76, headH - 2); x.lineTo(cx - 44, headH - 34); x.stroke(); x.lineWidth = 1; }
      });
    } else if (!P.owner) { // the remake's own: each column headed with its side's name (the version drew none)
      x.font = '12px ' + font; x.fillStyle = sub;
      [P.leftSide ?? b.sides[0], b.sides.find(o => o !== (P.leftSide ?? b.sides[0]))].forEach((o, ci) => { if (o == null) return; x.fillText(o === ME ? tl('You') : (G.players[o] || {}).name || '', ci * (W / 2) + W / 4 + (ci ? 20 : 0), headH - 6 - (P.nameUp | 0)); });
    }
    if (!L) { x.strokeStyle = dark ? '#000' : 'rgba(200,210,255,.25)'; x.beginPath(); x.moveTo(W / 2 + 10, headH - 2); x.lineTo(W / 2 + 10, H - 40); x.stroke(); }
    P.cols.forEach((col, ci) => col.forEach((g, k) => {
      const at = cellOf(ci, k); if (hid(g.o)) return;
      if (L) { drawGroup505(x, g, at, ci, font); return; }
      if (g.planet) {
        x.globalAlpha = g.n ? 1 : 0.3; x.drawImage(planetBattlePic(), at.x - 20, at.y - 20, 40, 40); x.globalAlpha = 1;
      } else {
        const d = HO.getDesign(G, g.o, g.did) || { type: 'fighter', R: 1, V: 1, W: 1, S: 1 }, im = shipPic(d, g.o);
        const n = g.n ? Math.max(1, g.pics || 1) : 1, sc = Math.min(56 / im.width, 36 / im.height);
        x.globalAlpha = g.n ? 1 : 0.3;
        for (let j = 0; j < n; j++) { // 5.0.5's pile: a V, each ship 2 points from the last
          const o = j - Math.floor(n / 2), px = at.x - 2 * Math.abs(o), py = at.y + 2 * o;
          x.save(); x.translate(px, py); if (ci) x.scale(-1, 1); x.drawImage(im, -im.width * sc / 2, -im.height * sc / 2, im.width * sc, im.height * sc); x.restore();
        }
        x.globalAlpha = 1;
        // (a skin's own damage bar and dead-ship picture over the ship: iOS's ShipNode setDamage: and the deadship sprite)
        if (T.battleDamage && g.dmg > 0) T.battleDamage(x, g.dmg, at, im.width * sc, im.height * sc, !!ci);
        if (T.battleDead && !g.n) T.battleDead(x, at);
        if (g.shade && g.shade[1] > g.shade[0]) { // 1.2 to 4.0.5: the cell's damage shading (a gray PaintRect in patOr)
          x.fillStyle = 'rgba(128,128,128,.55)'; x.fillRect(at.x - 30 + 60 * g.shade[0], at.y - 20, 60 * (g.shade[1] - g.shade[0]), 40);
        }
      }
      if (P.owner && g.owner) { // the owner's name over the group (5.0.5: a black pill; the Palm: "+name" for good luck)
        x.font = '10px ' + font; const t = cut(g.owner, CW - 20), w = x.measureText(t).width + 8;
        if (P.owner === 'pill') { x.fillStyle = '#000'; roundRect(x, at.x - w / 2, at.y + 10, w, 12, 6); x.fill(); x.fillStyle = '#fff'; x.fillText(t, at.x, at.y + 19); }
        else { x.fillStyle = ink; x.fillText(t, at.x, at.y - 22); }
      }
      const lim = g.luck && P.owner === 'pill' && IMG[g.luck > 0 ? 'm9017' : 'm9018']; // 'pill': 5.0.5's panel (iOS keeps the marks)
      if (lim && lim.complete && lim.naturalWidth) { // 5.0.5's PICT 9017 (a rainbow) or 9018 (a storm), 40 x 40, beside the group
        x.drawImage(lim, at.x + 22, at.y - 20, 40, 40);
      } else if (g.luck) { // the good-luck / bad-luck picture (iOS icons 17/18; where the skin has no picture): a mark
        x.fillStyle = g.luck > 0 ? '#3c9a3c' : '#c03a3a'; x.beginPath(); x.arc(at.x + 40, at.y - 8, 7, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#fff'; x.font = 'bold 11px ' + font; x.fillText(g.luck > 0 ? '+' : '−', at.x + 40, at.y - 4);
      }
      x.font = '11px ' + font; x.fillStyle = ink;
      x.fillText(cut(tl(g.text), CW - 6), at.x, at.y + (P.owner === 'pill' ? 36 : 32));
    }));
    if (P.end) { x.font = 'bold 13px ' + font; x.fillStyle = ink; x.fillText(P.end.map(e => tl(e)).join(' '), W / 2, H - 14); }
    for (const sh of [].concat(shot || [])) {
      // T.battleShot(ctx, shot, info): a skin draws the shot its version's way (js/skins/mac5: 5.0.5's bar and burst); true: done
      if (T.battleShot && T.battleShot(x, sh, { IMG, viewer, b })) continue;
      x.strokeStyle = dark ? '#000' : sh.a === viewer ? '#ffe066' : '#ff6fb5'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(sh.x1, sh.y1); x.lineTo(sh.x2, sh.y2); x.stroke();
      // (rs.battleFaces: 1.2's DrawExplosion @d40f8: a hit puts one of the small explosion icons, ics# 12000-12003, at a random place on
      // the target; a colony wiped out (snd 3003) a burst of circles)
      if (rs.battleFaces) {
        const im = IMG[(T.prefix || '') + 's' + (12000 + ((sh.x2 * 7 + sh.y2 * 13 + (sh.q || 0)) & 3))];
        const ox = (((sh.q || 0) * 37) % 21) - 10, oy = (((sh.q || 0) * 53) % 21) - 10;
        if (im && im.complete && im.naturalWidth) x.drawImage(im, sh.x2 - 8 + ox, sh.y2 - 8 + oy, 16, 16);
        if (sh.snd === 3003) { x.lineWidth = 1; for (let r = 6; r <= 30; r += 6) { x.beginPath(); x.arc(sh.x2, sh.y2, r, 0, Math.PI * 2); x.stroke(); } }
      }
    }
  };
  const center = (i) => i < 0 ? (planetAt || { x: W / 2, y: H / 2 }) : (where.get(i) || { x: W / 2, y: H / 2 });
  // (the 5 group, HaveGroupShoot: 5.0.5's FUN_1007fe30: a group's turn is one shot, one sound (3000 + 0 to 3) and one redrawing of every group, after its last shot or when the target
  // group is gone: the event that carries `sn` (2 to 5); the shots before it only add up. A burst when that last shot killed, a colony's too, and the groups drawn again after it)
  const volleys = b.rounds.some(q => q.some(v => v.sn != null)), dmgOf = (ev) => (ev.f != null ? ev.f : ev.hf);
  const land = (ev) => { if (ev.p) { if (ev.php != null) pop = ev.php / 1000; return; } if (dmgOf(ev) != null) hurt[ev.ti] = { n: ++seq, f: dmgOf(ev) }; if (ev.k) alive[ev.ti] = false; };
  let r = 0, e = 0;
  const step = () => {
    if (bview(b).stop) return;
    if (r >= b.rounds.length) {
      if (over) return; // (the shooting's own timer, after a skip)
      over = true; overAt = performance.now(); battleDone(); drawAll();
      status.textContent = rs.battleFaces ? '' : battleOver(b, b.sides);
      return;
    }
    const ev = b.rounds[r][e];
    if (!ev) { r++; e = 0; if (b.popR) pop = b.popR[r - 1]; status.textContent = tl('Round %s', r + 1); setTimeout(step, (GAPS ? GAPS.round : 160) * VB.f); return; }
    let evs = pileShots(b.rounds[r], e, VB), n = evs.length, lands = null;
    if (volleys) {
      const rd = b.rounds[r]; lands = [ev]; while (lands[lands.length - 1].sn == null && e + lands.length < rd.length) lands.push(rd[e + lands.length]);
      n = lands.length; evs = lands.slice(-1);
      if (evs[0].sn == null) { lands.forEach(land); e += n; step(); return; } // (a record cut at 80 shots a round)
    }
    const boom = volleys && evs[0].sn === 5, kill = volleys ? boom : ev.k && !ev.p;
    let t;
    const shots = evs.map((ev, j) => {
      const a = center(ev.si), q = e + j;
      if (volleys) t = center(ev.p ? -1 : ev.ti);
      else if (ev.p) { t = center(-1); if (ev.php != null) pop = ev.php / 1000; if (!j) Sound.play(shotSnd(ev, 3000)); }
      else { t = center(ev.ti); if (ev.f != null) hurt[ev.ti] = { n: ++seq, f: ev.f }; if (ev.k) { alive[ev.ti] = false; if (!j) Sound.play(shotSnd(ev, q % 3 === 0 ? 3003 : 3002)); } else if (!j && (HO.rules(G).battleSounds || q % 4 === 0)) Sound.play(shotSnd(ev, 3000 + (q % 2))); }
      // (5.0.5, pile505: each end at its group's inner edge, FUN_100aea64)
      const edge = (c) => (c && c.hw != null ? c.x + (c.col ? -c.hw : c.hw) : c.x);
      return { x1: edge(a), y1: a.y, x2: edge(t), y2: t.y, a: ev.a, snd: ev.snd, q, si: ev.si };
    });
    const gen0 = bview(b).gen;
    const rest = () => {
      if (bview(b).stop || bview(b).gen !== gen0) return; // (skipped while a skin's flight was on its way)
      if (volleys) { Sound.play(2998 + evs[0].sn); if (!boom) lands.forEach(land); }
      drawAll(unseen ? [] : shots);
      const next = () => { if (bview(b).stop || bview(b).gen !== gen0) return; if (boom) { lands.forEach(land); drawAll(); } e += n; setTimeout(step, (GAPS ? GAPS.shot : volleys ? 220 : Math.max(18, 110 - b.rounds[r].length * 2)) * VB.f); };
      // (T.battleKill(ctx, target, { IMG, b, then, VB, alive }): 'wait' when the skin animates the death itself and calls then)
      if (T.battleKill && kill && !hid(evs[0].p ? b.planetOwner : b.start[evs[0].ti].o)) { if (T.battleKill(x, t, { IMG, b, then: next, VB, live: () => !bview(b).stop && bview(b).gen === gen0 }) === 'wait') return; }
      else if (VB.full && kill && !unseen) x.drawImage(IMG.debris, 0, 0, 288, 138, t.x - 30, t.y - 18, 60, 36);
      next();
    };
    // T.battleFlight(ctx, shots, draw, then, VB): a skin animates the shots on their way first (js/skins/mac5: 5.0.5's five steps) and calls then; true: it will
    if (!unseen && T.battleFlight && T.battleFlight(x, shots, (sh) => drawAll(sh), rest, VB)) return;
    rest();
  };
  const finish = () => {
    bview(b).gen++;
    for (; r < b.rounds.length; r++, e = 0) {
      for (; e < b.rounds[r].length; e++) land(b.rounds[r][e]);
      if (b.popR) pop = b.popR[r];
    }
    step();
  };
  status.textContent = tl('Round %s', 1);
  // T.battleSkip(skip, isOver): a skin's own Skip / OK button (js/skins/mac5: PPob 141's): skip shows the rest at once, or closes it once over
  if (T.battleSkip) T.battleSkip(() => { if (over) closeModal(); else finish(); }, () => over, b);
  drawAll(); setTimeout(step, 400);
  if (!T.battleSkip) battleEasy(body, { finish, overAt: () => overAt });
}
// 5.0.5's battle window (FUN_1007f560, FUN_1007f7f0, FUN_1007f9f0 lay the
// groups out; FUN_100ac8c0 and FUN_100aceb0 draw one). Each column is one
// stack from the top, its x 145 (the viewer's side) or 465 (the others,
// mirrored), each group's x moved 9 right when offensive and 9 left when
// defensive; a side's groups follow 5 below the last side's, a colony takes
// 84 + 12, a pile its height (as it started) + 24, its centre 75 below its
// top (95 for a dreadnought). A pile (pile505Size, FUN_1007fcb0): the
// picture's size (a dreadnought 211 x 100, a tanker 145 x 44, a colony ship
// 150 x 56, a satellite 40 x 40, else 120 x 40, where the PICT has none) and
// 2 more each way for each picture after the first.
const PILE505_BOX = { dread: [211, 100], tanker: [145, 44], colony: [150, 56], satellite: [40, 40] };
function pile505Pic(g) {
  if (g.planet) return { im: planetBattlePic(), w: 62, h: 62 };
  const d = HO.getDesign(G, g.o, g.did) || { type: g.type || 'fighter', R: 1, V: 1, W: 1, S: 1 }, im = shipPic(d, g.o);
  const [bw, bh] = PILE505_BOX[d.type] || [120, 40], sc = Math.min(1, bw / im.width, bh / im.height);
  return { im, w: Math.round(im.width * sc), h: Math.round(im.height * sc) };
}
const pile505Size = (w, h, k) => ({ w: w + Math.floor(k / 2) * 2, h: h + (k - 1) * 2 });
function pile505Layout(P) { // the window's own coordinates: a column's first group at 0, its centre at 75
  const at = [[], []]; let H = 140;
  P.cols.forEach((col, ci) => {
    let y = 0, last = null;
    col.forEach((g, k) => {
      if (g.o !== last && y > 0) y += 5;
      last = g.o;
      const x0 = ci ? 465 : 145, dx = g.st === 'o' ? 9 : g.st === 'd' ? -9 : 0;
      at[ci][k] = { x: x0 + dx, y: y + (g.type === 'dread' ? 95 : 75), col: ci };
      // (hw: half the pile's width, the union of its pictures (FUN_100aceb0), from which FUN_100aea64 fires: the left column's right edge, the right's left)
      if (g.planet) { y += 84 + 12; at[ci][k].hw = 31; }
      else { const p = pile505Pic(g), sz = pile505Size(p.w, p.h, g.pics0 || 1); y += sz.h + 24; at[ci][k].hw = Math.trunc(sz.w / 2); }
    });
    H = Math.max(H, y + 75);
  });
  return { W: 610, H, at };
}
// one group (FUN_100ac8c0, FUN_100aceb0): the pile, n pictures, the i-th
// 2(n/2 - |i - n/2|) right and 2(i - n/2) down of the first's place, each
// drawn over the last; the last shaded (qd.gray, patOr) over its right
// damage-fraction (all of it when the group is gone); the whole mirrored in
// the right column and centred on the group's place. Over it the owner's
// face (50 x 50) and name (a black pill, white Geneva 9, 11 to 23 below the
// centre); the side's luck, PICT 9017/9018, 132 left of the centre (right
// column: 82 right), 20 above; the words in a black pill 51 wider each side
// than the words, from 2 to 16 below the pile, whose height the window works
// out from the picture count put through the n^0.68 rule twice (FUN_1007fcb0
// called with the count FUN_1007fc20 already made), so a big pile's pill
// sits on its last pictures.
function drawGroup505(x, g, at, ci, font) {
  const p = pile505Pic(g), n = g.planet ? 1 : Math.max(1, g.pics || 1), k2 = Math.floor(n / 2), sz = pile505Size(p.w, p.h, n);
  const c = document.createElement('canvas'); c.width = sz.w; c.height = sz.h;
  const cx = c.getContext('2d');
  for (let j = 0; j < n; j++) {
    const d = j - k2, px = 2 * k2 - 2 * Math.abs(d), py = 2 * (d + k2);
    cx.drawImage(p.im, px, py, p.w, p.h);
    if (j === n - 1 && g.dmg > 0) {
      const sw = Math.trunc(p.w * Math.min(1, g.dmg)), t = document.createElement('canvas'); t.width = t.height = 2;
      const tx = t.getContext('2d'); tx.fillStyle = '#000'; tx.fillRect(0, 0, 1, 1); tx.fillRect(1, 1, 1, 1);
      cx.fillStyle = cx.createPattern(t, 'repeat'); cx.fillRect(px + p.w - sw, py, sw, p.h);
    }
  }
  const l = at.x - Math.trunc(sz.w / 2), tp = at.y - Math.trunc(sz.h / 2);
  x.save(); if (ci) { x.translate(l * 2 + sz.w, 0); x.scale(-1, 1); } x.drawImage(c, l, tp); x.restore();
  const P = G.players[g.o], fk = P && (P.human ? 'white0_' : 'bad' + P.face + '_') + (P && P.female ? 1 : 0), fim = fk && IMG[fk];
  if (fim && fim.complete && fim.naturalWidth) { x.globalAlpha = g.n ? 1 : 0.4; x.drawImage(fim, at.x - 25, at.y - 25, 50, 50); x.globalAlpha = 1; }
  x.font = '9px ' + font; x.textAlign = 'left';
  if (g.owner) {
    const t = g.owner, w = x.measureText(t).width, pl = at.x - w / 2 - 3;
    x.fillStyle = '#000'; roundRect(x, pl, at.y + 11, w + 6, 12, 4); x.fill(); x.fillStyle = '#fff'; x.fillText(t, pl + 3, at.y + 20);
  }
  const lim = g.luck && IMG[g.luck > 0 ? 'm9017' : 'm9018'];
  if (lim && lim.complete && lim.naturalWidth) x.drawImage(lim, ci ? at.x + 82 : at.x - 132, at.y - 20, 40, 40);
  const lh = g.planet ? sz.h : pile505Size(p.w, p.h, g.pics ? Math.max(1, Math.min(30, Math.trunc(0.5 + Math.pow(n, 0.68)))) : 1).h;
  const t = tl(g.text), w = x.measureText(t).width, y0 = at.y + Math.trunc(lh / 2);
  x.fillStyle = '#000'; roundRect(x, at.x - w / 2 - 51, y0 + 2, w + 102, 14, 2.5); x.fill();
  x.fillStyle = '#fff'; x.fillText(t, at.x - w / 2, y0 + 11);
  x.textAlign = 'center';
}
function roundRect(x, l, t, w, h, r) { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); }

// ----- players -----
function openPlayers() {
  if (skinWindow('players')) return;
  const rows = G.players.map(p => ({ p, sc: HO.score(G, p) })).sort((a, b) => b.sc - a.sc);
  const pacts = HO.feature(G, 'alliances');
  // rs.bestBuddies false: the version had alliances but no best buddies (3.0.1)
  const buddies = pacts && HO.rules(G).bestBuddies !== false;
  const t = el('table', { class: 'ptable' }, el('thead', null, el('tr', null, el('th', null, ''), el('th', null, 'Player'), el('th', null, 'Colonies seen'), el('th', null, 'Status'),
    pacts ? el('th', null, 'Ally') : null, buddies ? el('th', null, 'Best buddy') : null)));
  const tb = el('tbody');
  const mine = me();
  for (const { p } of rows) {
    const face = p.human ? 'white0_' + (p.female ? 1 : 0) : 'bad' + p.face + '_' + (p.female ? 1 : 0);
    const seen = p.human ? HO.colonies(G, ME).length : G.stars.filter(s => { const k = HO.know(G, me(), s.id); return k.explored && k.owner === p.id; }).length;
    let status = p.surrendered ? 'Surrendered' : p.alive ? 'In the game' : 'Eliminated';
    if (pacts && p.id !== 0 && p.alive) {
      const they = (p.allies || []).includes(0), we = (mine.allies || []).includes(p.id);
      if (HO.isBuddy(G, ME, p.id)) status = 'Your best buddy';
      else if (HO.isAllied(G, ME, p.id)) status = 'Your ally' + (buddies && (p.buddies || []).includes(ME) ? ' (offers best buddies)' : '');
      else if (they) status = 'Offers to ally';
      else if (we) status = 'You offered to ally';
    }
    // (3.0.1's first year: the Alliances command is dimmed, so the pact boxes stay as they are; Compare Players is this window without them)
    const chk = (kind, on) => el('input', { type: 'checkbox', checked: on ? 'checked' : false, disabled: menuDim('alliances') ? 'disabled' : false, 'aria-label': (kind === 'ally' ? 'Ally with ' : 'Best buddies with ') + p.name,
      onchange: (e) => { if (turnLock('alliances')) { e.target.checked = !e.target.checked; return; } HO.setPact(G, ME, p.id, kind, e.target.checked); save();
        // (the window is drawn afresh and stays where it was, the keyboard too: Jake, 30 Dec 2026)
        const S = (w) => [...w.querySelectorAll('*')].concat(w), was = S(UI.modal).filter(x => x.scrollTop > 0).map(x => [x.className, x.scrollTop]), lab = e.target.getAttribute('aria-label');
        closeModal(); openPlayers(); if (!UI.modal) return;
        const again = [...UI.modal.querySelectorAll('input')].find(x => x.getAttribute('aria-label') === lab); if (again) again.focus({ preventScroll: true });
        for (const [c, y] of was) { const x = S(UI.modal).find(q => q.className === c); if (x) x.scrollTop = y; } } });
    tb.append(el('tr', { class: p.alive ? '' : 'dead' }, el('td', null, el('img', { src: A.img[face], alt: '', class: 'face' })), el('td', null, p.human ? p.name + ' (you)' : p.name), el('td', null, String(seen)), el('td', null, status),
      pacts ? el('td', null, p.id === ME || !p.alive ? '' : chk('ally', (mine.allies || []).includes(p.id))) : null,
      buddies ? el('td', null, p.id === ME || !p.alive ? '' : chk('buddy', (mine.buddies || []).includes(p.id))) : null));
  }
  t.append(tb);
  const h = me().hist;
  const g = el('canvas', { width: 520, height: 160, class: 'graph' });
  const note = pacts ? el('p', { class: 'sub' }, buddies ? 'An alliance or best-buddy pact starts when both sides tick it. Allies don’t fight each other, refuel at each other’s colonies, and win together if every survivor is allied. Best buddies also share what they explore.'
    : 'An alliance starts when both sides tick it. Allies don’t fight each other, refuel at each other’s colonies, and win together if every survivor is allied.') : null;
  const body = el('div', null, t, note, el('h4', null, 'Your history'), g, el('p', { class: 'sub' }, 'Gold: total population. Blue: income. Green: tech.'));
  modal('Players', body, { cls: 'mid' });
  const x = g.getContext('2d');
  x.fillStyle = '#0b0a1a'; x.fillRect(0, 0, 520, 160);
  const plot = (key, color) => {
    if (h.length < 2) return;
    const max = Math.max(...h.map(e => e[key]), 1);
    x.strokeStyle = color; x.lineWidth = 2; x.beginPath();
    h.forEach((e, i) => { const px = 10 + i / (h.length - 1) * 500, py = 150 - e[key] / max * 135; i ? x.lineTo(px, py) : x.moveTo(px, py); });
    x.stroke();
  };
  plot('pop', '#ffd166'); plot('inc', '#7fd0ff'); plot('tech', '#7be37b');
}
// ----- Compare Players (rs.compare: 2.0, Mac 2.0.1, 3.0.1, 4.0.5) -----
// The version's own window: the dialog's items where its resource puts them (rs.compare.layout, in dialog units times rs.compare.units: ComparePlayers'
// DLOG/DITL 6050, Windows dialogs 10 and 352), the chart drawn as the originals' item procedures draw it (js/engine.js HO.compareInfo says where each row's
// icon goes). Windows 3.1's chart (style 'win') has its axes on the edges of its item and the labels outside; the Mac's and Windows 95's (style 'mac') 50
// pixels in from the left and 14 from the bottom, with the labels inside.
const CMP_EN = ['Income', 'Metal', 'Planets', 'Ships', 'Range', 'Speed', 'Weapons', 'Shields', 'Mini', 'Best', 'Average', 'Worst'];
const CMP_ICONS = [3110, 3162, 3150, 4011, 3100, 3101, 3102, 3103, 3104];
// the rows' and the axis' words, in the official wording where the game's language has it (French: 3.0.1F's STR# 1008, for every version that has the window;
// German: DOS 2.0's strings 80 to 91), else the table's
function compareWords() {
  const L = window.HOLANG, lang = (G.opts && G.opts.lang) || HO.ownLanguage(HO.ownRules(G));
  if (L && lang === 'fr' && L.mac301Fr && L.mac301Fr['1008'] && L.mac301Fr['1008'].length >= 12) return L.mac301Fr['1008'];
  if (L && lang === 'de' && L.dosDe && L.dosDe.s) { const a = []; for (let i = 80; i <= 91; i++) a.push(L.dosDe.s[i]); if (a.every(Boolean)) return a; }
  return null;
}
// a dialog's items placed in pixels: items [[rect in dialog units, node], ...]
function origDialog(w, h, units, items, cls) {
  const box = el('div', { class: 'origdlg ' + (cls || ''), style: `width:${Math.round(w * units[0])}px;height:${Math.round(h * units[1])}px` });
  for (const [r, node] of items) {
    node.style.left = Math.round(r[0] * units[0]) + 'px'; node.style.top = Math.round(r[1] * units[1]) + 'px';
    node.style.width = Math.round(r[2] * units[0]) + 'px'; node.style.height = Math.round(r[3] * units[1]) + 'px';
    box.append(node);
  }
  return box;
}
const skinPic = (name) => { const k = (T.prefix || '') + name; return IMG[k] && IMG[k].complete && IMG[k].naturalWidth ? IMG[k] : (T.skinPic ? T.skinPic(name) : null); }; // (a skin's own picture for a name it does not load: Compare Players' row icons)
function openCompare() {
  if (skinWindow('compare')) return;
  const C = G && HO.rules(G).compare;
  if (!C) return;
  const me0 = me(), info = HO.compareInfo(G, ME), L = C.layout, U = C.units, words = compareWords();
  const word = (i) => (words ? words[i] : tl(CMP_EN[i]));
  const title = info.kind === 'none' ? tl(C.texts.none) : info.kind === 'won' ? tl(C.texts.won, info.year) : info.kind === 'out' ? tl(C.texts.out, info.year) : tl(C.texts.ranks, info.n, info.year);
  const W = Math.round(L.w * U[0]), H = Math.round(L.h * U[1]);
  const skills = el('button', { type: 'button', onclick: () => { closeModal(); openSkills(); } }, tl('Show Skills'));
  const ok = el('button', { type: 'button', class: 'default', onclick: closeModal }, tl('OK'));
  const cv = el('canvas', { class: 'cmpchart', 'aria-label': title, role: 'img' });
  const box = origDialog(L.w, L.h, U, [[L.title, el('div', { class: 'cmptitle' }, title)], [L.ok, ok], [L.skills, skills]], 'cmpwin'); // (OK is item 1, the one Return takes)
  box.prepend(cv);
  const win = modal('', box, { cls: 'compare', label: tl('Compare Players…') });
  if (info.kind !== 'ranks') return;
  // the chart, as the item procedure draws it (Mac @140b54, @120b0a; Windows @1070:09ad, FUN_00454afc)
  const dpr = Math.max(1, window.devicePixelRatio || 1), cs = getComputedStyle(win);
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const x = cv.getContext('2d');
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.imageSmoothingEnabled = false;
  const fg = cs.color || '#000', fam = cs.fontFamily || 'sans-serif', px = C.style === 'mac' ? 9 : 11;
  x.strokeStyle = x.fillStyle = fg; x.font = (C.style === 'mac' && T.chartFont) || `${px}px ${fam}`; x.lineWidth = 1; // (a skin's own face for the chart's words: the Mac skins' bitmap Geneva 9)
  const c = L.chart; let left = Math.round(c[0] * U[0]), top = Math.round(c[1] * U[1]), right = Math.round((c[0] + c[2]) * U[0]), bottom = Math.round((c[1] + c[3]) * U[1]);
  if (C.deflate) { left += C.deflate[0]; right -= C.deflate[0]; top += C.deflate[1]; bottom -= C.deflate[1]; }
  const mac = C.style === 'mac', x0 = mac ? left + 50 : left, y0 = mac ? bottom - 14 : bottom, n = info.n;
  const unit = n >= 2 ? Math.trunc((y0 - top - 32) / (n - 1)) : Math.trunc((y0 - top) / 2) - 16, step = Math.trunc((right - x0) / 10);
  // (the Macs' LineTo draws both its ends: whole pixels, the running 2.0.1, 26 Dec 2026)
  const line = (a, b, c2, d) => { if (mac) { x.fillRect(a, b, c2 - a + 1, d - b + 1); return; } x.beginPath(); x.moveTo(a + 0.5, b + 0.5); x.lineTo(c2 + 0.5, d + 0.5); x.stroke(); };
  line(x0, top, x0, y0); line(x0, y0, right, y0);
  // the axis: Best 16 below the top, Average halfway, Worst 16 above the bottom; each a 2-pixel tick and its word to the left
  const side = (y, t) => { line(x0 - 1, y, x0 + 1, y); x.textAlign = 'right'; x.fillText(t, x0 - 3, y + 4, x0 - left - 4); }; // (the widths: a word of another language, longer than its place, is drawn narrower)
  side(top + 16, word(9)); side(Math.trunc((top + y0) / 2), word(10)); side(y0 - 16, word(11));
  // the rows along the bottom, each under a tick, then the icons
  x.textAlign = 'center';
  for (let k = 1; k < 10; k++) { const xx = x0 + step * k; line(xx, y0 - 1, xx, y0 + 1); const t = word(k - 1), tw = Math.min(step - 2, Math.round(x.measureText(t).width)); if (mac) x.textAlign = 'left'; x.fillText(t, mac ? xx - Math.trunc(tw / 2) : xx, y0 + (mac ? 10 : 12), step - 2); }
  const icon = (k) => skinPic('i' + CMP_ICONS[k]) || skinPic('b' + CMP_ICONS[k]), own = C.own || CMP_ICONS.some((_, k) => !icon(k)); // (a look without all nine pictures, 1.2's or 2.0's, shows the player's own planet in every column, as 2.0's window does: three columns were empty squares until 1 Jan 2027)
  for (let k = 0; k < 9; k++) {
    const ix = x0 + step * (k + 1) - 16, iy = top + Math.trunc(unit * info.scores[k] / 10);
    const im = own ? (IMG['white0_' + (me0.female ? 1 : 0)] || skinPic(me0.female ? 'i1500' : 'i1000')) : icon(k);
    if (im && im.complete && im.naturalWidth) x.drawImage(im, ix, iy, 32, 32);
    else x.strokeRect(ix + 8.5, iy + 8.5, 15, 15);
  }
}
// Show Skills: every player's skill level, and the computers' intelligence (ListPlayerSkills @122164: InitSkillsList; Windows dialogs 16 and 353)
// the players and their skills in the version's order, and the computers' intelligence, in the game's words (a look's own window takes them from here too)
function skillList() {
  const C = HO.rules(G).compare;
  const SKK = ['novice', 'beginner', 'normal', 'advanced', 'expert'], IQK = ['dumb', 'average', 'smart', 'diabolical'];
  const SK = ['Novice', 'Beginner', 'Normal', 'Advanced', 'Expert'], IQ = ['Dumb', 'Average', 'Smart', 'Diabolical'];
  // the official names where the game's language has them: 3.0.1F's STR# 1007 and 1009 (French), DOS 2.0's strings 96 to 100 and 16 to 18 (German)
  const L = window.HOLANG, lang = (G.opts && G.opts.lang) || HO.ownLanguage(HO.ownRules(G));
  const off = L && lang === 'fr' && L.mac301Fr ? { sk: L.mac301Fr['1007'], iq: L.mac301Fr['1009'] }
    : L && lang === 'de' && L.dosDe && L.dosDe.s ? { sk: [96, 97, 98, 99, 100].map(i => L.dosDe.s[i]), iq: [16, 17, 18].map(i => L.dosDe.s[i]) } : null;
  const skillName = (k) => { const i = SKK.indexOf(k) < 0 ? 2 : SKK.indexOf(k); return off && off.sk && off.sk[i] ? off.sk[i] : tl(SK[i]); };
  const iqi = Math.max(0, IQK.indexOf((G.opts && G.opts.iq) || 'average')), iq = off && off.iq && off.iq[iqi] ? off.iq[iqi] : tl(IQ[iqi]);
  let rows = C.order ? C.order(G) : G.players; // (C.order: Windows 4.0.5's, the players' own order with the computers first, FUN_00456202)
  // (C.seats: row galaxy +0x2d2[i] (Mac 2.0.1's InitSkillsList; the running program, 26 Dec 2026), +0x2f4 (3.0.1's @1427e6), +0x318 (Mac 4.0.5's @1027c8), the number of the player's picture)
  if (C.seats) rows = G.players.slice().sort((x, y) => (x.face == null ? 99 : x.face) - (y.face == null ? 99 : y.face) || x.id - y.id);
  return { rows: rows.map(q => [q.name, skillName(q.skill)]), iq };
}
function openSkills() {
  const C = G && HO.rules(G).compare;
  if (!C) return;
  if (skinWindow('skills')) return;
  const { rows, iq } = skillList();
  const list = el('div', { class: 'skillist', role: 'list' }, ...rows.map(([n, k]) => el('div', { class: 'skillrow', role: 'listitem' }, el('span', { translate: 'no' }, n), el('span', { translate: 'no' }, k))));
  const S = C.skillsLayout, U = C.units;
  const box = origDialog(S.w, S.h, U, [[S.title, el('div', { class: 'cmptitle' }, tl('List of all players and their skill levels:'))], [S.list, list],
    [S.label, el('div', { class: 'cmptitle' }, tl('Computer Intelligence:'))], [S.iq, el('div', { class: 'cmptitle', translate: 'no' }, iq)],
    [S.ok, el('button', { type: 'button', class: 'default', onclick: closeModal }, tl('OK'))]], 'cmpwin skills');
  modal('', box, { cls: 'compare', label: tl('List of all players and their skill levels:') });
}
const others = () => G.players.filter(p => p.id !== 0 && p.alive && !p.surrendered);
function playerSelect(name) { return el('select', { name }, ...others().map(p => el('option', { value: p.id }, p.name))); }
// the version's own Give window (rs.giveWindow; js/engine.js give, which
// online play records): 'style' '505' (5.0.5's PPob 154: the Recipient
// popup, every player with yourself and those out greyed, and two standing
// sliders from 0 to what you have, any whole amount), 'palm' (tFRM 2500: the
// others in a popup, sliders lying down of 1,000 steps, each a thousandth of
// what you have, rounded down), 'ios' (GiveDialogLayer: a name that a tap
// steps on, sliders lying down of fractions, the check mark and the X),
// 'grid' (3.0.1 and 4.0.5: "Give Stuff To:" over a list of the others'
// icons, 5 a row, and two number fields put back between 0 and what you have
// as they are typed; both 0 gives nothing). W.remember: the player field
// that keeps the last one given to ('chatTo', which 5.0.5's Send Message
// shares; 'giveTo'); W.order: the list's order. Without rs.giveWindow (the
// remake's own rules), number fields.
function giveSlider(max, label, onval, o) {
  o = o || {};
  const s = el('input', { type: 'range', min: 0, max: Math.max(0, max), step: 1, value: 0, 'aria-label': label, disabled: max > 0 ? false : 'disabled', class: o.vertical ? 'vert' : null });
  const set = (v) => { s.value = String(Math.max(0, Math.min(max, v))); onval(+s.value); };
  // keys: an arrow moves a hundredth of the way, Page Up / Down a tenth,
  // Home / End to the ends (the originals' sliders took only the mouse)
  s.addEventListener('keydown', (e) => {
    const k = e.key, step = Math.max(1, Math.round(max / 100)), v = +s.value;
    const to = k === 'ArrowUp' || k === 'ArrowRight' ? v + step : k === 'ArrowDown' || k === 'ArrowLeft' ? v - step
      : k === 'PageUp' ? v + step * 10 : k === 'PageDown' ? v - step * 10 : k === 'Home' ? 0 : k === 'End' ? max : null;
    if (to == null) return;
    e.preventDefault(); set(to);
  });
  s.addEventListener('input', () => onval(+s.value));
  return s;
}
function openGive() {
  if (turnLock('give')) return;
  if (menuDim('give')) return;
  if (skinWindow('give')) return; // (a skin's own: the 1.2 skin's, which also does the gift limit and the nobody-to-give-to cases)
  const W = G && HO.rules(G).giveWindow;
  if (W) { openGiveWindow(W); return; }
  if (!others().length) { programNote(HO.say(G, HO.DATA.alerts[6] || 'There is no one else to give anything to.')); return; }
  const f = el('form', { class: 'newgame', onsubmit: (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f).entries());
    const r = HO.give(G, ME, +d.to, +d.money || 0, +d.metal || 0);
    if (r === 'limit') programNote(HO.say(G, HO.DATA.alerts[5] || 'Sorry, but you may only give 3 gifts per turn.'));
    else if (r === 'short') toast('You don’t have that much to give.');
    else if (r === 'ok') { Sound.play(5000); closeModal(); renderPanel(); save(); }
  } });
  f.append(el('label', null, el('span', null, 'Give to'), playerSelect('to')),
    el('label', null, el('span', null, `Money (you have ${money(Math.max(0, me().savings))})`), el('input', { name: 'money', type: 'number', min: 0, step: 1000, value: 0 })),
    el('label', null, el('span', null, `Metal (you have ${fmt(me().metal)})`), el('input', { name: 'metal', type: 'number', min: 0, step: 100, value: 0 })),
    el('p', { class: 'sub' }, 'Gifts arrive at the end of the turn. You can give three a turn.'),
    el('div', { class: 'btns right' }, el('button', { type: 'submit' }, 'Give')));
  modal('Give money or metal', f, { cls: 'mid' });
}
function openGiveWindow(W) {
  const p = me(), out = (q) => !q.alive || q.surrendered;
  if ((p.giftsThisTurn || 0) >= 3) { programNote(HO.say(G, W.limit || HO.DATA.alerts[5] || 'Sorry, but you may only give 3 gifts per turn.')); return; }
  const order = W.order ? W.order(G) : G.players;
  const can = order.filter(q => q.id !== ME && !out(q));
  const noOne = W.none || HO.DATA.alerts[6] || 'Sorry, but there is no one else alive to give or send something to.';
  if (W.style !== 'grid' && !can.length) { programNote(HO.say(G, noOne)); return; }
  const last = W.remember ? p[W.remember] : null;
  const first = can.some(q => q.id === last) ? last : can.length ? can[0].id : null;
  const have = Math.max(0, p.savings), hasM = Math.max(0, p.metal);
  const give = (to, m, x) => {
    const r = HO.give(G, ME, to, m, x);
    if (r === 'limit') { programNote(HO.say(G, W.limit || HO.DATA.alerts[5])); return; }
    if (r !== 'ok') return;
    if (W.remember) p[W.remember] = to;
    Sound.play(5000); closeModal(); renderPanel(); save();
  };
  const cancel = el('button', { type: 'button', class: 'quiet', onclick: closeModal }, W.cancel || 'Cancel');
  if (W.style === 'grid') {
    // the list: cols x rows cells, the others' icons and names, the empty
    // cells left blank (a click there picks nothing)
    let pick = first;
    const n = (W.cols || 5) * (W.rows || 4), cells = [];
    const face = (q) => A.img[q.human ? 'white0_' + (q.female ? 1 : 0) : 'bad' + q.face + '_' + (q.female ? 1 : 0)];
    const mark = () => { for (const c of cells) if (c.dataset.pid) { const on = +c.dataset.pid === pick; c.classList.toggle('on', on); c.setAttribute('aria-checked', on ? 'true' : 'false'); c.tabIndex = on || (pick == null && c === cells[0]) ? 0 : -1; } };
    const grid = el('div', { class: 'givegrid', role: 'radiogroup', 'aria-label': W.to, style: `--cols:${W.cols || 5};--cell:${W.cell || 45}px` });
    for (let i = 0; i < n; i++) {
      const q = can[i];
      const c = q ? el('div', { class: 'givecell', role: 'radio', tabindex: -1, 'data-pid': q.id, onclick: () => { pick = q.id; mark(); } },
        face(q) ? el('img', { src: face(q), alt: '' }) : null, el('span', { translate: 'no' }, q.name)) : el('span', { class: 'givecell empty' });
      cells.push(c); grid.append(c);
    }
    grid.addEventListener('keydown', (e) => {
      const live = cells.filter(c => c.dataset.pid), i = live.findIndex(c => +c.dataset.pid === pick), cols = W.cols || 5;
      const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols, ' ': 0, Enter: 0 }[e.key];
      if (d == null || !live.length) return;
      e.preventDefault();
      const at = live.indexOf(document.activeElement), j = d === 0 ? Math.max(0, at) : Math.max(0, Math.min(live.length - 1, (i < 0 ? 0 : i) + d));
      pick = +live[j].dataset.pid; mark(); live[j].focus();
    });
    mark();
    // the fields: each change puts the number back between 0 and what you have
    const field = (name, max) => {
      const f = el('input', { type: 'text', inputmode: 'numeric', name, value: '0', 'aria-label': name === 'money' ? W.money : W.metal, autocomplete: 'off', size: 9 });
      f.addEventListener('input', () => { const t = f.value.trim(), v = Math.max(0, Math.min(max, parseInt(t, 10) || 0)); if (t !== String(v)) f.value = String(v); });
      return f;
    };
    const fm = field('money', have), fx = field('metal', hasM);
    const f = el('form', { class: 'origwin give-grid', onsubmit: (e) => {
      e.preventDefault();
      const m = +fm.value || 0, x = +fx.value || 0;
      if (!(m > 0 || x > 0) || pick == null) { closeModal(); return; } // nothing to give: the window just closes
      give(pick, m, x);
    } }, el('div', { class: 'givecols' },
      el('div', null, el('p', { class: 'gtitle' }, W.to), grid),
      el('div', { class: 'givef' }, el('label', null, el('span', null, W.money), fm), el('label', null, el('span', null, W.metal), fx),
        el('div', { class: 'btns col' }, cancel, el('button', { type: 'submit' }, W.ok)))));
    modal('', f, { cls: 'mid', label: W.ok });
    fm.focus(); fm.select();
    return;
  }
  // the recipient: 5.0.5's and the Palm's popup, iOS's name to tap
  let toPick = first;
  let who;
  if (W.style === 'ios') {
    const btn = el('button', { type: 'button', class: 'givetoggle', translate: 'no', onclick: () => { const i = can.findIndex(q => q.id === toPick); toPick = can[(i + 1) % can.length].id; btn.textContent = G.players[toPick].name; } }, G.players[toPick].name);
    who = el('div', { class: 'giverow' }, el('span', null, W.recipient), btn);
  } else {
    const list = W.style === '505' ? G.players : can;
    const sel = el('select', { name: 'to', 'aria-label': W.recipient, translate: 'no', onchange: () => { toPick = +sel.value; } },
      ...list.map(q => el('option', { value: q.id, disabled: q.id === ME || out(q) ? 'disabled' : false, selected: q.id === first ? 'selected' : false }, q.name)));
    who = el('label', { class: 'giverow' }, el('span', null, W.recipient), sel);
  }
  // the amounts
  let mAmt = 0, xAmt = 0;
  const amtOf = W.style === 'palm' ? (H, v) => v >= W.steps ? H : v <= 0 ? 0 : Math.trunc(H / W.steps) * v
    : W.style === 'ios' ? (H, v) => Math.trunc(Math.fround(Math.fround(H) * Math.fround(v / 10000))) : (H, v) => v;
  const range = W.style === 'palm' ? () => W.steps : W.style === 'ios' ? () => 10000 : (H) => H;
  const moneyText = (n) => W.style === 'ios' ? money(n) : HO.sumText(G, curSign() + fmt(n));
  const mOut = el('output', null, W.style === '505' ? fmt(0) : moneyText(0)), xOut = el('output', null, fmt(0));
  const ms = giveSlider(have > 0 ? range(have) : 0, W.money, (v) => { mAmt = amtOf(have, v); mOut.textContent = W.style === '505' ? fmt(mAmt) : moneyText(mAmt); }, { vertical: W.style === '505' });
  const xs = giveSlider(hasM > 0 ? range(hasM) : 0, W.metal, (v) => { xAmt = amtOf(hasM, v); xOut.textContent = fmt(xAmt); }, { vertical: W.style === '505' });
  const okBtn = W.okPic && A.img[(T.prefix || '') + W.okPic], noBtn = W.cancelPic && A.img[(T.prefix || '') + W.cancelPic];
  const pb = (img, text, attrs) => el('button', Object.assign({ class: img ? 'picbtn' : null, 'aria-label': img ? text : null }, attrs), img ? el('img', { src: img, alt: '' }) : text);
  const btns = el('div', { class: 'btns right' }, pb(noBtn, W.cancel || 'Cancel', { type: 'button', class: noBtn ? 'picbtn' : 'quiet', onclick: closeModal }), pb(okBtn, W.ok, { type: 'submit' }));
  let body;
  if (W.style === '505') {
    // two columns: "Money: $" and the amount over the slider, its most at the
    // top and 0 at the foot, the 11 tick marks beside it
    const ticks = () => el('div', { class: 'giveticks', 'aria-hidden': 'true' }, ...Array.from({ length: W.ticks || 11 }, () => el('i')));
    const col = (label, dollar, out, s, top) => el('div', { class: 'givecol' },
      el('div', { class: 'giveamt' }, el('span', null, label), dollar ? el('span', null, curSign()) : null, out),
      el('div', { class: 'givesl' }, s, ticks(), el('div', { class: 'giveends' }, el('span', null, top), el('span', null, '0'))));
    body = el('div', null, who, el('div', { class: 'givecols' }, col(W.money, true, mOut, ms, HO.sumText(G, curSign() + fmt(p.savings))), col(W.metal, false, xOut, xs, fmt(p.metal))));
  } else {
    // a label and the amount, the slider lying down, its ends under it
    const row = (label, out, s, lo, hi) => el('div', { class: 'giverow2' }, el('div', { class: 'giveamt' }, el('span', null, label), out), s,
      el('div', { class: 'giveends' }, el('span', null, lo), el('span', null, hi)));
    body = el('div', null, who, row(W.money, mOut, ms, moneyText(0), moneyText(have)), row(W.metal, xOut, xs, fmt(0), fmt(hasM)));
  }
  const f = el('form', { class: 'origwin give' + W.style, onsubmit: (e) => { e.preventDefault(); if (toPick != null) give(toPick, mAmt, xAmt); } }, body, btns);
  modal(W.title, f, { cls: 'small' });
}
// the version's own Send Message window (rs.cannedChat, js/engine.js
// sendCanned): 'popup' (5.0.5, the Palm) two menus, To Whom and Say What;
// 'steps' (2.0, 3.0.1, 4.0.5) the columns filled one after another, here a
// menu each: to whom, saying what, then what the message needs (a star, a
// player, a line of text, or 2.0's "About What?" and "Which One?")
function chatLimitToast() {
  // rs.chatLimit, a number or (G) => one (5.0.5: 3, its Send Message greyed out once three are sent)
  const L = HO.rules(G).chatLimit, n = typeof L === 'function' ? L(G) : L;
  const lim = n === 10 ? 'Sorry, you can only send ten messages per turn.' : `You have sent the ${n} messages you may send this turn.`;
  if (!(n === 10 && T.plainAlert && T.plainAlert(tl(lim)))) toast(lim); // (a skin's own box for it: DOS 2.0's MsgBox, Jake's capture image0190)
}
function openCanned(C) {
  const send = (m) => {
    const r = HO.sendCanned(G, ME, m);
    if (r === 'limit') { chatLimitToast(); return; }
    if (r !== 'ok') return;
    Sound.play(5000); closeModal(); save();
  };
  const sel = (name, opts, cur) => el('select', { name, 'aria-label': name }, ...opts.map(o => el('option', { value: String(o[0]), disabled: o[2] ? 'disabled' : false, selected: String(o[0]) === String(cur) ? 'selected' : false }, o[1])));
  const val = (v) => /^\d+$/.test(v) ? +v : v;
  const tos = C.to(G, ME), ok = tos.filter(o => !o[2]);
  if (!ok.length) { programNote(HO.say(G, HO.DATA.alerts[6] || 'There is no one else to send something to.')); return; }
  const f = el('form', { class: 'newgame' });
  if (C.style === 'popup') {
    const cur = C.remember && ok.some(o => o[0] === me().chatTo) ? me().chatTo : ok[0][0];
    const to = sel('to', tos, cur), say = sel('say', C.lines.map((l, i) => [i, l]), 0);
    f.addEventListener('submit', guard((e) => {
      e.preventDefault();
      const t = val(to.value);
      if (C.remember) me().chatTo = t;
      send(C.make(G, ME, t, +say.value));
    }));
    f.append(el('label', null, el('span', null, C.prompts[0]), to), el('label', null, el('span', null, C.prompts[1]), say),
      el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: closeModal }, C.buttons[0]), el('button', { type: 'submit' }, C.buttons[1])));
    modal(C.title, f, { cls: 'mid' });
    return;
  }
  const to = sel('to', tos, ok[0][0]), say = sel('say', C.actions.map((a, i) => [i, a.label]), 0), more = el('div');
  let parts = [];
  const build = () => {
    more.textContent = ''; parts = [];
    let kind = null;
    for (const [prompt, k, opts] of C.actions[+say.value].parts) {
      let c;
      if (k === 'text') c = el('input', { name: prompt, maxlength: opts || 24, 'aria-label': prompt });
      else if (k === 'about') { c = sel(prompt, opts.map((o, i) => [i, o[0]]), 0); c.addEventListener('change', guard(() => build2())); kind = opts; }
      else c = sel(prompt, C.list(G, ME, k === 'which' ? kind[0][1] : k, UI.sel), null);
      c.dataset.kind = k;
      parts.push(c);
      more.append(el('label', null, el('span', null, prompt.replace('\n', ' ')), c));
    }
  };
  // 2.0's "Which One?" follows its "About What?"
  const build2 = () => {
    const a = parts.find(x => x.dataset.kind === 'about'), w = parts.find(x => x.dataset.kind === 'which');
    if (!a || !w) return;
    const opts = C.actions[+say.value].parts.find(x => x[1] === 'about')[2];
    const n = sel(w.name, C.list(G, ME, opts[+a.value][1], UI.sel), null); n.dataset.kind = 'which';
    w.replaceWith(n); parts[parts.indexOf(w)] = n;
  };
  say.addEventListener('change', guard(() => { build(); build2(); }));
  build(); build2();
  f.addEventListener('submit', guard((e) => {
    e.preventDefault();
    const v = parts.map(x => x.dataset.kind === 'text' ? null : val(x.value));
    if (parts.some(x => x.dataset.kind !== 'text' && x.value === '')) return;
    const t = parts.find(x => x.dataset.kind === 'text');
    if (t) v.text = t.value;
    send(C.make(G, ME, val(to.value), +say.value, v));
  }));
  f.append(el('label', null, el('span', null, C.prompts[0].replace('\n', ' ')), to), el('label', null, el('span', null, C.prompts[1]), say), more,
    el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: closeModal }, 'Cancel'), el('button', { type: 'submit' }, 'Send')));
  modal(C.title, f, { cls: 'mid' });
}
function openChat() {
  if (turnLock('message')) return;
  if (menuDim('chat')) return;
  if (skinWindow('chat')) return;
  if (HO.rules(G).cannedChat) { openCanned(HO.rules(G).cannedChat); return; }
  if (!others().length) { programNote(HO.say(G, HO.DATA.alerts[6] || 'There is no one else to send something to.')); return; }
  const lines = ['Thank You!', 'Sorry!', '#!$@*$&@•™!', 'I need money.', 'I need metal.', 'I like you.', 'I hate you.', 'Let’s be allies.'];
  const f = el('form', { class: 'newgame', onsubmit: (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f).entries());
    const text = (d.custom || '').trim() || d.line;
    if (HO.sendChat(G, ME, +d.to, text) === 'limit') { chatLimitToast(); return; }
    Sound.play(5000); closeModal(); save();
  } });
  f.append(el('label', null, el('span', null, 'Send to'), playerSelect('to')),
    el('label', null, el('span', null, 'Say'), el('select', { name: 'line' }, ...lines.map(l => el('option', { value: l }, l)))),
    el('label', null, el('span', null, 'Or type your own'), el('input', { name: 'custom', maxlength: 80 })),
    el('div', { class: 'btns right' }, el('button', { type: 'submit' }, 'Send')));
  modal('Send a message', f, { cls: 'mid' });
}
// Fix Spending (rs.fixSpending: 1.2, 2.0, 3.0.1; the Galaxy menu): the
// original put each step's line in the map window's message bubble, and a
// click on the bubble took the next step, until the last slot, when the
// bubble went back to the reports. Here the line is a small window's: Next
// is the click on the bubble, Done leaves the bubble. The budget bars move
// with each step (rules-dos fixSpending20, rules-301 fixSpending301).
function openFixSpending() {
  const FS = HO.rules(G).fixSpending; if (!FS) return;
  if (skinWindow('fixspending')) return; // (a skin's own: the iOS skin's, in the app's dialog)
  let cur = -1;
  const line = el('p', { class: 'fixline', role: 'status' });
  const next = el('button', { onclick: () => step() }, 'Next');
  const step = () => {
    const r = FS.next(G, me(), cur); cur = r.cur;
    renderPanel(); save();
    if (r.text == null) { closeModal(); return; }
    // (the patch's Turkish writes its case endings as tokens, fitted once the star is filled in, as HO.say does)
    line.textContent = r.text.indexOf('{') >= 0 ? HO.trSuffixes(r.text) : r.text;
  };
  modal('Fix Spending', el('div', null, line, el('div', { class: 'btns right' }, el('button', { class: 'quiet', onclick: closeModal }, 'Done'), next)), { cls: 'small' });
  step();
  if (UI.modal) next.focus();
}
// the version's own words for a window (rs.windowWords, 5.0.5: its PPobs)
const winWords = (k) => (G && (HO.rules(G).windowWords || {})[k]) || null;
function openDip() {
  if (turnLock('dip')) return;
  if (skinWindow('dip')) return;
  const p = me();
  // 5.0.5's Dip Into Savings (PPob 157): the question, a slider standing up,
  // 30% at the top, the note, Cancel and OK
  const W = winWords('dip');
  if (W) {
    const max = HO.rules(G).dipMax || 100;
    const out = el('b', null, (p.dip || 0) + '%');
    const f = el('form', { class: 'origwin dip505', onsubmit: (e) => { e.preventDefault(); const v = +new FormData(f).get('dip'); const rs = HO.rules(G); if (rs.dipSet) rs.dipSet(G, p, v); else p.dip = v; closeModal(); renderPanel(); save(); } },
      el('div', { class: 'dipbox' }, el('p', null, W.text),
        el('div', { class: 'dipslider' }, el('input', { name: 'dip', type: 'range', min: 0, max, step: 1, value: p.dip || 0, 'aria-label': W.title, oninput: (e) => { out.textContent = e.target.value + '%'; } }),
          el('div', { class: 'dipmarks' }, ...W.marks.map(m => el('span', null, m))))),
      el('p', { class: 'note' }, W.note, ' ', out),
      el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: closeModal }, W.cancel), el('button', { type: 'submit' }, W.ok)));
    modal(W.title, f, { cls: 'small' });
    return;
  }
  const f = el('form', { class: 'newgame', onsubmit: (e) => { e.preventDefault(); const v = +new FormData(f).get('dip'); const rs = HO.rules(G); if (rs.dipSet) rs.dipSet(G, p, v); else p.dip = v; closeModal(); renderPanel(); save(); } });
  const out = el('b', null, (p.dip || 0) + '%');
  f.append(el('label', null, el('span', null, 'Each turn, move this share of your savings into the budget'),
    el('input', { name: 'dip', type: 'range', min: 0, max: HO.rules(G).dipMax || 100, step: HO.rules(G).dipMax ? 1 : 5, value: p.dip || 0, oninput: (e) => { out.textContent = e.target.value + '%'; } }), out),
    el('div', { class: 'btns right' }, el('button', { type: 'submit' }, 'OK')));
  modal('Dip into savings', f, { cls: 'small' });
}
function openSurrender() {
  if (turnLock('surrender')) return;
  if (menuDim('surrender')) return;
  if (skinWindow('surrender')) return;
  const p = me();
  // 5.0.5's Surrender (PPob 147, FUN_1005d5a0): every player in the menu,
  // yourself and those out greyed, then "No One"; picked: the one you are
  // surrendering to, else "No One". OK the first time asks Alert 2; Cancel
  // while surrendering takes it back (Alert 3)
  const W = winWords('surrender');
  if (W) {
    const cur = p.surrenderTo;
    const sel = el('select', { name: 'to', 'aria-label': W.text }, ...G.players.map(q => el('option', { value: q.id, disabled: q.id === ME || !q.alive || q.surrendered ? 'disabled' : false, selected: cur === q.id ? 'selected' : false }, q.name)),
      el('option', { disabled: 'disabled' }, '-'), el('option', { value: -1, selected: cur == null || cur === -1 ? 'selected' : false }, W.noOne));
    const set = (to) => { HO.surrender(G, ME, to); save(); renderPanel(); };
    const f = el('form', { class: 'newgame', onsubmit: (e) => {
      e.preventDefault();
      const to = +sel.value;
      closeModal();
      if (cur == null) confirmBox(HO.say(G, HO.DATA.alerts[1] || 'Do you really want to surrender?'), () => set(to));
      else if (to !== cur) set(to);
    } }, el('p', null, W.text), sel,
    el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: () => {
      closeModal();
      if (cur != null) { set(null); programNote(HO.say(G, HO.DATA.alerts[2] || 'You are no longer surrendering to anyone.')); } // (engine surrender reports it too)
    } }, W.cancel), el('button', { type: 'submit' }, W.ok)));
    modal(W.title, f, { cls: 'small' });
    return;
  }
  if (p.surrenderTo != null) { confirmBox('You are surrendering at the end of this turn. Take it back?', () => { HO.surrender(G, ME, null); save(); }); return; }
  const sel = el('select', { name: 'to' }, ...others().map(q => el('option', { value: q.id }, q.name)), el('option', { value: -1 }, 'No one'));
  const f = el('form', { class: 'newgame', onsubmit: (e) => { e.preventDefault(); HO.surrender(G, ME, +sel.value); closeModal(); save(); toast('You will surrender at the end of this turn.'); } });
  f.append(el('p', null, HO.say(G, HO.DATA.alerts[1] || 'Do you really want to surrender?')),
    el('label', null, el('span', null, 'Surrender to'), sel),
    el('p', { class: 'sub' }, 'Your fleets are dismantled. Whoever you surrender to gets your savings, your metal, and your planets.'),
    el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: closeModal }, 'Cancel'), el('button', { type: 'submit' }, 'Surrender')));
  modal('Surrender', f, { cls: 'mid' });
}
function toggleArmageddon() {
  if (turnLock('armageddon')) return;
  if (skinWindow('armageddon')) return;
  const p = me();
  if (p.armageddon) { HO.setArmageddon(G, ME, false); programNote(HO.say(G, HO.DATA.alerts[4] || 'Whew!')); save(); return; }
  // 4.0.5's two questions, each drawn from its list (rs.armageddonAsk); with
  // Full Hoedown, the later versions ask them too (rs.hoedown.armageddon)
  const hq = HO.rules(G).armageddonAsk || (HO.hoedown(G) && HO.ownRules(G).hoedown.armageddon);
  // (rs.armageddonButtons: the DITLs' own button words, the same index as the question; item 1 goes on, item 2 turns it down)
  const pick = (L) => Math.floor(Math.random() * L.length), btn = HO.rules(G).armageddonButtons;
  const ask = (n, yes) => { const i = pick(hq[n]); confirmBox(HO.say(G, hq[n][i]), yes, null, btn && btn[n] && btn[n][i]); };
  const on = () => { HO.setArmageddon(G, ME, true); save(); toast('The armageddon device is on. It fires when every human player has turned theirs on.'); };
  if (hq) return ask(0, () => ask(1, on));
  confirmBox(HO.say(G, HO.DATA.alerts[3] || 'Are you sure you want to destroy half the galaxy?'), () => { HO.setArmageddon(G, ME, true); save(); toast('The armageddon device is on. It fires when every human player has turned theirs on.'); });
}

function table(head, rows) {
  return el('table', { class: 'ptable list' }, el('thead', null, el('tr', null, ...head.map(h => el('th', null, h)))), el('tbody', null, ...rows));
}
function openFleetList() {
  if (skinWindow('fleets')) return;
  // (1.2's InitFleetsList @1123a0 skips every fleet whose design is class 3, a satellite, in all three of its passes)
  const mine = fleetOrder(G.fleets.filter(f => f.owner === ME && !(HO.rules(G).fleetListNoSatellites && f.sat)));
  const rows = mine.map(f => {
    const where = f.star != null ? G.stars[f.star].name : `${G.stars[f.from].name} → ${G.stars[f.to].name}`;
    const go = f.dest != null ? G.stars[f.dest].name + (f.path && f.path.length ? ' → …' : '') : f.to != null ? arrivesText(f, true) : '';
    return el('tr', { class: 'click' + (f.scrap301 ? ' scrap' : ''), title: f.scrap301 ? markedLine() : null, onclick: () => { UI.selFleet = f.id; UI.sel = f.star != null ? f.star : f.to; closeModal(); renderPanel(); draw(); } },
      el('td', null, HO.rules(G).fleetDesc ? HO.fleetText(G, f) : HO.fleetWordsText(G, f) || HO.fleetText(G, f)), el('td', null, where), el('td', null, f.scrap301 ? 'to be scrapped' : go), el('td', null, f.sat ? '' : `${Math.floor(f.fuel)}/${HO.fleetMaxRange(G, f)}`));
  });
  // 5.0.5's List All Fleets (PPob 166): its title and its line under the list
  const W = winWords('fleets');
  const list = mine.length ? table(['Fleet', 'Where', 'Going to', 'Fuel'], rows) : el('p', null, 'You have no fleets.');
  modal(W ? W.title : 'All your fleets', W ? el('div', null, list, el('p', { class: 'note' }, W.note)) : list, { cls: 'mid' });
}
function openScrapTypes() {
  if (skinWindow('types')) return;
  const p = me();
  const count = {}; for (const f of G.fleets) if (f.owner === ME) for (const k in f.ships) count[k] = (count[k] || 0) + f.ships[k];
  const live = p.designs.filter(d => !d.scrapped);
  if (marksScrapDesign()) {
    // marks, as the Ship Types window's "Scrap All" / "Don't Scrap": a
    // marked type and every ship of it are scrapped at End Turn
    // (rs.scrapWords.typeCheck: 2.0's is a check box, "Scrap This Type",
    // dialog 31 item 400 / DITL 6000 item 17)
    const flip = (d) => { HO.rules(G).flagScrapDesign(G, p, d, 'command'); save(); closeModal(); openScrapTypes(); };
    const check = !!(HO.rules(G).scrapWords || {}).typeCheck;
    // (1.2 and the 2.0 programs' own window, List Ship Types, also says what a type costs and its levels; this table stands for it where a look has no drawn one, 1.2's and 2.0.1's in German, Spanish and Turkish. Jake, 26 Dec 2026)
    const money = (d) => { if (!check) return []; const c = HO.designCost(G, d); return ['$' + fmt(c.protoTotal != null ? c.protoTotal : c.money + (c.proto || 0)), '$' + fmt(c.money), fmt(c.metal)].map(t => el('td', null, t)); };
    const levels = (d) => check ? el('div', { class: 'sub', style: 'margin:0' }, ...[['Range', d.R], ['Speed', d.V], ['Weapons', d.W], ['Shields', d.S], ['Mini', d.M]].map(([w, n]) => el('span', { style: 'display:inline-block;margin-right:.7em' }, el('span', null, w), ' ' + n))) : null;
    const rows = live.map(d => el('tr', { class: d.scrap301 ? 'scrap' : null },
      el('td', null, shipImgEl(d, 18), ' ', d.name, check ? el('div', { class: 'sub', style: 'margin:0' }, HO.TYPES[d.type].name) : null, levels(d)), check ? null : el('td', null, HO.TYPES[d.type].name), ...money(d), el('td', null, String(count[d.id] || 0)),
      el('td', null, check ? el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: d.scrap301 ? 'checked' : false, onchange: () => flip(d) }), el('span', null, scrapWords('type')[0]))
        : el('button', { class: 'quiet', onclick: () => flip(d) }, scrapWords('type')[d.scrap301 ? 1 : 0]))));
    // 5.0.5's Scrap Ship Types (PPob 165): its title and its two lines
    const W = winWords('scrapTypes');
    modal(W ? W.title : 'Scrap ship types', el('div', null, ...(W ? W.lines.map(t => el('p', { class: 'sub' }, t)) : [el('p', { class: 'sub' }, `A type marked here is scrapped at the end of the turn, with every ship of it, and frees an assembly line${HO.rules(G).maxDesigns ? ` (you can have ${HO.rules(G).maxDesigns})` : ''}. Until then you can take the mark off.`)]),
      table(['Type', ...(check ? ['Development Cost', 'Production Cost', 'Metal Cost'] : ['Class']), 'Ships', ''], rows)), { cls: 'mid' });
    return;
  }
  const picked = new Set();
  const go = el('button', { disabled: true }, 'Scrap checked types…');
  const update = () => { go.disabled = !picked.size; go.textContent = picked.size > 1 ? `Scrap ${picked.size} types…` : 'Scrap checked types…'; };
  const rows = live.map(d => el('tr', null,
    el('td', null, el('input', { type: 'checkbox', 'aria-label': 'Scrap ' + d.name, onchange: (e) => { if (e.target.checked) picked.add(d.id); else picked.delete(d.id); update(); } })),
    el('td', null, shipImgEl(d, 18), ' ', d.name), el('td', null, HO.TYPES[d.type].name), el('td', null, String(count[d.id] || 0))));
  // one confirmation listing every type and how many ships go with it
  go.addEventListener('click', () => {
    const ds = live.filter(d => picked.has(d.id));
    const list = el('ul', null, ...ds.map(d => el('li', null, `${d.name} (${HO.TYPES[d.type].name}): ${count[d.id] || 0} ship${count[d.id] === 1 ? '' : 's'}`)));
    const ships = ds.reduce((a, d) => a + (count[d.id] || 0), 0);
    confirmBox(el('div', null, el('p', null, `Scrap ${ds.length === 1 ? 'this ship type' : `these ${ds.length} ship types`} and all ${ships} existing ship${ships === 1 ? '' : 's'} of ${ds.length === 1 ? 'it' : 'them'}?`), list), () => {
      let m = 0; for (const d of ds) m += HO.scrapDesign(G, ME, d.id);
      Sound.play(7003); toast(`Scrapped ${ds.length} type${ds.length === 1 ? '' : 's'} for ${fmt(m)} metal.`);
      if (UI.selFleet != null && !G.fleets.some(f => f.id === UI.selFleet)) UI.selFleet = null;
      renderPanel(); draw(); save();
    });
  });
  modal('Scrap ship types', el('div', null, el('p', { class: 'sub' }, `Retiring a type frees an assembly line${HO.rules(G).maxDesigns ? ` (you can have ${HO.rules(G).maxDesigns})` : ''} and scraps every ship of that type. Check the types to retire.`),
    table(['', 'Type', 'Class', 'Ships'], rows), el('div', { class: 'btns right' }, go)), { cls: 'mid' });
}
function openBattleList() {
  const bs = G.battles.filter(b => b.sides.includes(ME)).reverse();
  if (!bs.length) { toast('No battles yet.'); return; }
  const rows = bs.map(b => el('tr', { class: 'click', onclick: () => { closeModal(); openBattle(b.id); } }, el('td', null, G.stars[b.star].name + (b.duel != null ? ` (duel ${b.duel + 1})` : '')), el('td', null, String(b.year)),
    el('td', null, b.sides.filter(o => o !== ME).map(o => G.players[o].name).join(', ')), el('td', null, `${b.lost[ME] || 0} / ${b.sides.filter(o => o !== ME).reduce((a, o) => a + (b.lost[o] || 0), 0)}`)));
  if (skinWindow('battles')) return;
  modal('Review battle', table(['Star', 'Year', 'Against', 'Lost (you / them)'], rows), { cls: 'mid' });
}
function openStarList() {
  if (skinWindow('stars')) return;
  if (HO.rules(G).exploredList) return openExploredList();
  // (the Palm, iOS and Android had no such list: the remake's own, in the order of every original's rows, temperature before gravity)
  const p = me();
  const ks = G.stars.map(s => ({ s, k: HO.know(G, p, s.id) })).filter(o => o.k.explored);
  const rows = ks.map(({ s, k }) => {
    const src = s.owner === ME ? s : k;
    const owner = s.owner === ME ? 'You' : k.owner >= 0 && G.players[k.owner] ? G.players[k.owner].name : '';
    return el('tr', { class: 'click', onclick: () => { UI.sel = s.id; closeModal(); renderPanel(); draw(); } }, el('td', null, s.name), el('td', null, degF(72 + (src.t - p.homeT))),
      el('td', null, gravF(src.g, p.homeG)), el('td', null, fmt(src.metal)), el('td', null, owner), el('td', null, src.pop ? fmt(HO.popNum(G, src.pop)) : ''));
  });
  modal('Explored stars', table(['Star', 'Temp', 'Gravity', 'Metal', 'Owner', 'Population'], rows), { cls: 'mid' });
}
// The version's own Explored Planets window (rs.exploredList; 1.2, 2.0, 3.0.1, 4.0.5: ListExploredStars, LISTSTARSDLGPROC; 5.0.5's
// LExplStarsDataBrowser). The stars your record has explored or seen owned; the order is the version's (below); a row is as the
// version drew it (docs/dos-findings.md, "The explored-stars lists"):
// - layout 'mac' (the Mac games, and the Windows 4.0.5 whose rows are the same records): five fields in columns of pixels, 100, 75, 75,
//   75 and 75, each text left-aligned and cut at its column: name, temperature, gravity, metal, Own / Explored / Enemy; a star with no
//   climate has "No Climate Info." over the middle three (150 + 35 + 40 wide); no headings, the window's line says what the list is;
// - layout 'text' (the Windows 3.1 and DOS 2.0): a line of text in a fixed-pitch font, each part padded with spaces to a column
//   (rs.exploredList.cols: where the temperature, gravity, metal and Own / Explored / Enemy begin), no headings;
// - layout '505': a Data Browser with headings, Star (the picture), Name, Quality, Temp, Gravity, Metal and Info Date, which a click on
//   a heading sorts by.
// Order: 1.2 and 2.0 (rs.exploredList.quality only): the stars nobody owns by quality, the other players' by name and then quality, yours
// by name (the originals' swap sorts); 3.0.1 and 4.0.5 (sortBy): all by name, then swap-sorted by the Sort By menu (Metal, Quality, Gravity
// or Owner), Quality when the window opens.
// (the sort is kept in the preferences, as the originals keep it: 4.0.5's Sort By in its prefs, Mac +0x8e from 'Stup' 1000 = 2, Quality;
// Windows +0xc2, set to 1, Quality from 0, by the new game's set-up; 5.0.5's Data Browser property and order in prefs +0x2c0 / +0x2c4,
// 0x2712 Quality, 2 decreasing, at first (FUN_100bbde0 sets them, FUN_100bba70 saves them). Read 16 Dec 2026.)
const keptSort = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const keepSort = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* not kept */ } };
let exploredSort = keptSort('ho5.exploredSort', null); // (the Sort By choice)
let exploredSort505 = keptSort('ho5.exploredSort505', { col: 'quality', dir: -1 });
// (Windows 4.0.5's new game sets the Sort By back to Quality, +0xc2 = 1 (the New Game set-up, FUN_00409170, read 16 Dec 2026); the Mac's
// keeps it: rs.exploredList.sortReset)
function newGameSort() { const L = HO.rules(G).exploredList; if (L && L.sortReset) { exploredSort = L.sortDefault; keepSort('ho5.exploredSort', exploredSort); } }
// what the explored-stars windows show: the stars the player knows, the originals' order (without a Sort By menu: the unowned by quality, other players' by name
// and then by quality, the player's own by name, each a swap sort), each star's climate and status, and (exploredText) a row as one line of fixed-pitch text
function exploredData() {
  const R = HO.rules(G), L = R.exploredList, p = me();
  const rec = (s) => s.owner === ME ? { explored: true, owner: ME, g: s.g, t: s.t, metal: s.metal, seen: G.turn } : HO.know(G, p, s.id);
  // (and a star where you only lost a battle: every program tests the battle's year, +$10, beside the record's own: InitStarsList 1.2F, 2.0.1 @120136, 3.0.1 @140192, 4.0.5
  // @1001a2, Windows' FUN_1070_0033 and FUN_004540a8, the Amiga's FUN_00123294; left out until 26 Dec 2026)
  const seen = G.stars.filter(s => { const k = rec(s); return k.explored || k.owner >= 0 || k.battleOnly; });
  const ownerOf = (s) => rec(s).owner;
  const q = (s) => { const k = rec(s); return k.explored ? L.quality(p, k) : 0; };
  // the original's sort: for each place, swap in any later one that should go first
  const swapSort = (a, before) => { for (let i = 0; i < a.length - 1; i++) for (let j = i + 1; j < a.length; j++) if (before(a[j], a[i])) { const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  // (in the order, an unexplored star's quality is -1, as every one of these programs gives it: 1.2F's, 2.0.1's, 3.0.1's and 4.0.5's
  // DetermineStarQuality, Windows' FUN_1020_1a2d, the Amiga's FUN_0011468c, an information date under 2000; so another player's star
  // seen owned but never explored goes after one explored and worth nothing. 22 Dec 2026)
  const qOrder = (s) => (rec(s).explored ? q(s) : -1);
  const byQ = (x, y) => qOrder(x) > qOrder(y), byName = (x, y) => x.name < y.name;
  const plain = () => { const free = seen.filter(s => ownerOf(s) < 0), other = seen.filter(s => ownerOf(s) >= 0 && ownerOf(s) !== ME), mine = seen.filter(s => ownerOf(s) === ME);
    return swapSort(free, byQ).concat(swapSort(swapSort(other, byName), byQ), swapSort(mine, byName)); };
  const climate = (s) => { const k = rec(s); return k.explored ? { t: degF(72 + (k.t - p.homeT)), g: gravF(k.g, p.homeG), m: fmt(Math.max(0, k.metal || 0)) } : null; };
  const status = (s) => { const o = ownerOf(s); return o === ME ? L.own : o < 0 ? L.free : L.enemy; };
  return { R, L, p, rec, seen, ownerOf, q, swapSort, byQ, byName, plain, climate, status };
}
// the rows of the original's text list (layout 'text': rules-dos.js exploredList): each part padded with spaces to the next column (cols: [name, temperature, gravity, metal])
function exploredText(cols) {
  const X = exploredData(), padTo = (t, n) => t + ' '.repeat(Math.max(0, n - t.length));
  return X.plain().map(s => { const c = X.climate(s); let line = padTo(s.name, cols[0]);
    if (c) line = padTo(padTo(padTo(line + c.t, cols[1]) + c.g, cols[2]) + c.m, cols[3]); else line = padTo(line + tl(X.L.noClimate), cols[3]);
    return { id: s.id, line: line + tl(X.status(s)) }; });
}
function openExploredList() {
  const { L, p, rec, seen, ownerOf, q, swapSort, byName, plain, climate, status } = exploredData();
  exploredSort = keptSort('ho5.exploredSort', exploredSort); // (the choice as saved: a skin's own window (w95 starsDialog) keeps it there too)
  let mode = L.sortKeep && exploredSort != null && L.sortBy && exploredSort < L.sortBy.length ? exploredSort : L.sortDefault; // (3.0.1 sets Quality at each opening; 4.0.5 keeps the choice)
  const order = () => {
    if (!L.sortBy) return plain();
    // (3.0.1's InitStarsList @140192, 4.0.5's FUN_004540a8: not the stars gone nova; by name, then by the menu's choice, the unexplored last)
    const a = swapSort(seen.filter(s => !s.nova), byName), ex = (s) => !!rec(s).explored;
    const val = [(s) => ex(s) ? Math.max(0, rec(s).metal || 0) : -1, (s) => ex(s) ? q(s) : -1, (s) => ex(s) ? Math.round(rec(s).g * 100) : 0x7fff, (s) => ownerOf(s) < 0 ? 0x15 : ownerOf(s)][mode];
    return swapSort(a, mode === 2 || mode === 3 ? (x, y) => val(x) < val(y) : (x, y) => val(x) > val(y));
  };
  let list = order();
  let pick = null;
  const rowsBox = el('div', { class: 'exlist ex' + (L.layout || 'mac'), role: 'listbox', 'aria-label': L.title.replace(/:$/, '') });
  const dosSkin = window.HOSKINS && HOSKINS.current === 'dos';
  const cols = L.layout === 'text' && L.cols ? (dosSkin ? L.cols.dos : L.cols.win) : null;
  const padTo = (t, n) => t + ' '.repeat(Math.max(0, n - t.length));
  const info = (s) => { // 5.0.5's Info Date: the year of your information, or Current
    const k = rec(s), yr = G.year - 10 * Math.max(0, G.turn - (k.seen != null ? k.seen : G.turn));
    return k.seen == null || k.seen >= G.turn ? 'Current' : String(yr);
  };
  const go = el('button', { disabled: true, onclick: () => { if (pick == null) return; closeModal(); UI.sel = pick; centerOn(pick); renderPanel(); draw(); } }, L.go);
  const select = (s, tr) => { pick = s.id; go.disabled = false; for (const r of rowsBox.querySelectorAll('.exrow')) r.classList.toggle('sel', r === tr); };
  const draw505 = () => {
    const C = { quality: (s) => q(s), temp: (s) => (rec(s).explored ? rec(s).t - p.homeT : 1e9), gravity: (s) => (rec(s).explored ? rec(s).g : 1e9), metal: (s) => (rec(s).explored ? rec(s).metal || 0 : -1),
      name: (s) => s.name, info: (s) => (rec(s).seen != null ? rec(s).seen : G.turn) };
    const key = C[exploredSort505.col] || C.quality;
    // (FUN_100bbf50 adds only the stars with a record from 2000 on)
    list = seen.filter(s => rec(s).explored).sort((x, y) => { const a = key(x), b = key(y); return (a < b ? -1 : a > b ? 1 : 0) * exploredSort505.dir || (x.name < y.name ? -1 : 1); });
    rowsBox.replaceChildren();
    const heads = [['star', 'Star'], ['name', 'Name'], ['quality', 'Quality'], ['temp', 'Temp'], ['gravity', 'Gravity'], ['metal', 'Metal'], ['info', 'Info Date']];
    const sortBy = (id) => { exploredSort505 = exploredSort505.col === id ? { col: id, dir: -exploredSort505.dir } : { col: id, dir: id === 'name' || id === 'temp' || id === 'gravity' ? 1 : -1 }; keepSort('ho5.exploredSort505', exploredSort505); draw505(); };
    rowsBox.append(el('div', { class: 'exrow exhead', role: 'row' }, ...heads.map(([id, t]) => el('div', { class: 'exh' + (exploredSort505.col === id ? ' on' : ''), role: 'columnheader', tabindex: id === 'star' ? null : 0,
      'aria-sort': exploredSort505.col === id ? (exploredSort505.dir > 0 ? 'ascending' : 'descending') : null,
      onclick: id === 'star' ? null : () => sortBy(id), onkeydown: id === 'star' ? null : (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sortBy(id); } } },
      el('span', null, t), exploredSort505.col === id ? el('span', { class: 'arrow', 'aria-hidden': 'true' }, exploredSort505.dir > 0 ? '\u25b2' : '\u25bc') : null))));
    for (const s of list) {
      const c = climate(s), k = rec(s), look = starLook(s.id), im = look.pic || IMG[look.base];
      const cv = el('canvas', { class: 'exstar', width: 40, height: 40, 'aria-hidden': 'true' });
      if (im) { const cx = cv.getContext('2d'); cx.drawImage(im, 4, 4, 32, 32); const hat = look.hat && IMG[look.hat]; if (hat) cx.drawImage(hat, 0, 0, 40, 40 * hat.height / hat.width); }
      rowsBox.append(el('div', { class: 'exrow', role: 'option', tabindex: 0, onclick: () => { UI.sel = s.id; closeModal(); renderPanel(); draw(); } },
        el('span', { class: 'exc star' }, cv), el('span', { class: 'exc' }, s.name), el('span', { class: 'exc' }, k.explored ? (L.quality(p, k) / 2).toFixed(1) : ''), el('span', { class: 'exc' }, c ? c.t : ''),
        el('span', { class: 'exc' }, c ? c.g : ''), el('span', { class: 'exc' }, c ? c.m : ''), el('span', { class: 'exc' }, info(s))));
    }
  };
  const draw1 = () => {
    if (L.layout === '505') return draw505();
    rowsBox.replaceChildren();
    for (const s of list) {
      const c = climate(s), tr = el('div', { class: 'exrow' + (c ? '' : ' noclimate'), role: 'option', tabindex: 0, onclick: () => select(s, tr), ondblclick: () => { select(s, tr); go.click(); } });
      if (cols) {
        let line = padTo(s.name, cols[0]);
        if (c) line = padTo(padTo(padTo(line + c.t, cols[1]) + c.g, cols[2]) + c.m, cols[3]); else line = padTo(line + tl(L.noClimate), cols[3]); // (a line of one piece of text: its words are said in the language here)
        tr.append(el('span', { class: 'exline' }, line + tl(status(s))));
      } else {
        // (L.icon: the star's picture first, as 3.0.1's rows; L.status false: no Own / Explored / Enemy column)
        if (L.icon) { const look = starLook(s.id), im = look.pic || IMG[look.base], cv = el('canvas', { class: 'exicon', width: 32, height: 32, 'aria-hidden': 'true' }); if (im) cv.getContext('2d').drawImage(im, 0, 0, 32, 32); tr.append(cv); tr.classList.add('icon'); }
        tr.append(el('span', null, s.name), c ? el('span', null, c.t) : el('span', { class: 'exnone' }, L.noClimate), ...(c ? [el('span', null, c.g), el('span', null, c.m)] : [el('span'), el('span')]));
        if (L.status !== false) tr.append(el('span', null, status(s)));
      }
      rowsBox.append(tr);
    }
  };
  draw1();
  const sortBox = L.sortBy ? el('label', { class: 'exsort' }, el('span', null, L.sortLabel),
    el('select', { onchange: (e) => { mode = +e.target.value; if (L.sortKeep) { exploredSort = mode; keepSort('ho5.exploredSort', mode); } list = order(); pick = null; go.disabled = true; draw1(); } }, ...L.sortBy.map((t, i) => el('option', { value: i, selected: i === mode ? 'selected' : false }, t)))) : null;
  if (L.layout === '505') {
    modal('Explored Stars', el('div', null, rowsBox, el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'OK'))), { cls: 'mid' });
    return;
  }
  // L.dlg: the window's own rectangles (a DITL: Mac 2.0.1's 6040, 486 x 296: the heading, the list, Go To Star, OK), as Compare Players is laid out
  if (L.dlg && (!sortBox || L.dlg.sort)) {
    const D = L.dlg, ok = el('button', { type: 'button', class: 'default', onclick: closeModal }, 'OK');
    rowsBox.classList.add('xlistbox');
    const box = origDialog(D.w, D.h, [1, 1], [[D.title, el('div', { class: 'cmptitle' }, L.title)], [D.list, rowsBox], ...(sortBox ? [[D.sort, sortBox]] : []), [D.go, go], [D.ok, ok]], 'cmpwin xlist');
    modal('', box, { cls: 'compare', label: L.title.replace(/:$/, '') });
    return;
  }
  modal(L.title.replace(/:$/, ''), el('div', null, el('p', { class: 'sub' }, L.title), rowsBox,
    el('div', { class: 'btns right' }, ...(sortBox ? [sortBox] : []), go, el('button', { onclick: closeModal }, 'OK'))), { cls: 'mid' });
}
// Which auto play commands the game's ruleset had in its original (rs.autoPlayOwn: auto = Auto Play…, turn = Play One Turn); a ruleset that
// says nothing (Claude, Gemini: the remake's own) keeps both. Jake, 5 Dec 2026: only the versions that had auto play have it; the others reach
// it only through the Ho! menu's picker, a modern convenience (openAutoPlayPicker).
function autoPlayOwn(k) { const o = G && HO.rules(G).autoPlayOwn; return !G || !o || o[k] !== false; }
// the computer plays this one turn for you (the Game menu's "Auto-play this
// turn"; iOS's Play One Turn)
// CONFIRMED (22 Dec 2026; 5.0.5 FUN_10066bb0, menu 5041; the Palm FUN_0002d14a, menu 0x4ba, seen on the emulator; iOS -[SimpleServer
// computerPlayMyTurn]): Play One Turn For Me has the computer plan this player's turn, the orders Auto Play would give, and does NOT end
// it: the orders stand, to look at, change and end. Once a turn (5.0.5 +0x11e, Palm +0x6c, iOS computerDidThisTurn, each cleared when the
// turn ends): asked again, 5.0.5 and iOS do nothing and the Palm says so (T.onePlanned); the Palm shows " Calculating Turn…" for the
// 2 seconds (T.calculating), and its Auto Play skips the plan in a turn already planned (plannedNow). The remake's own auto play style,
// and a version without the command, end the turn (own). (Until 22 Dec 2026 the remake ended the turn in every version.)
const PLANNED = new WeakMap();
const plannedNow = () => !!(G && (PLANNED.get(G) || {})[G.players.indexOf(me())] === G.year);
function playOneTurn(own) {
  if (!G || G.over) return false;
  // online: the computers' code plays this player's turn here, as their orders (recorded), and End Turn sends them
  if (G.online) { if (ONL.sent || !onlineCanMove()) return false; HO.aiOf(G).turn(G, me()); renderPanel(); draw(); doEndTurn(true); return true; }
  const ao = HO.rules(G).autoPlayOwn;
  if (own === true || !(ao && ao.turn)) { const p = me(), was = p.auto; p.auto = true; doEndTurn(); p.auto = !!was; return true; }
  if (plannedNow()) { if (T.onePlanned) T.onePlanned(); return false; }
  const m = PLANNED.get(G) || {}; m[G.players.indexOf(me())] = G.year; PLANNED.set(G, m);
  if (T.calculating) T.calculating();
  HO.aiOf(G).turn(G, me()); save(); renderPanel(); draw();
  return true;
}
// Auto Play: keep ending turns until something interesting happens
function openAutoPlay() {
  if (AUTORUN) { AUTOWAS = AUTORUN; AUTORUN.stopped = true; autoOver(AUTORUN); setTimeout(() => { AUTOWAS = null; }, 0); } // (the window takes over from the run it was opened in, and shows it: autoNow)
  if (keepsAuto() || HO.rules(G).autoOpens) { if (!skinWindow('autoplay')) openAutoPlayKept(); return; }
  if (skinWindow('auto') || skinWindow('autoplay')) return; // (a skin's own: the iOS skin's 'auto', the 1.2 skin's 'autoplay')
  if (HO.rules(G).autoPlayWindow === 'ios') return openAutoPlayIOS();
  if (HO.rules(G).autoPlayWindow === '505') return openAutoPlay505();
  const f = el('form', { class: 'newgame', onsubmit: (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f).entries());
    if (sl) sl.apply();
    closeModal(); runAutoPlay({ turns: +d.turns || 10, computer: d.mode === 'computer', won: !!d.won, lost: !!d.lost, news: !!d.news });
  } });
  let sl = null; // the Palm OS: the auto play settings on this form (autoPlayWhere)
  f.append(el('label', null, el('span', null, 'Play'), el('select', { name: 'mode' }, el('option', { value: 'computer' }, 'Have the computer play for me'), el('option', { value: 'end' }, 'Just end my turns'))),
    el('label', null, el('span', null, 'For up to this many turns'), el('input', { name: 'turns', type: 'number', min: 1, max: 500, value: 20 })),
    el('fieldset', { class: 'opts' }, el('legend', null, 'Stop when something interesting happens'),
      el('label', { class: 'chk' }, el('input', { type: 'checkbox', name: 'won', checked: 'checked' }), el('span', null, 'Battles I win')),
      el('label', { class: 'chk' }, el('input', { type: 'checkbox', name: 'lost', checked: 'checked' }), el('span', null, 'Battles I lose')),
      el('label', { class: 'chk' }, el('input', { type: 'checkbox', name: 'news', checked: 'checked' }), el('span', null, 'Colonies, tech levels and other news'))),
    ...(autoPlayWhere() === 'autoplay' ? [(sl = autoPlaySliders()).box] : []),
    el('div', { class: 'btns right' }, ...(autoPlayWhere() === 'config' ? [el('button', { type: 'button', class: 'quiet', onclick: () => { closeModal(); openAutoPlaySettings(openAutoPlay); } }, 'Config…')] : []),
      el('button', { type: 'submit' }, 'Start')));
  modal('Auto play', f, { cls: 'mid' });
}
// A battle report says whether you won in m.won (set by engine.js
// battleNews, or by a ruleset that writes its own reports: won: true or
// false). Older reports and rulesets marked a win only by its sound, 7027;
// both are read for now.
const isBattleNews = (m) => m.battle != null || m.won != null;
const wonBattle = (m) => m.won === true || (m.won == null && m.sound === 7027);
// iOS 1.2.9's Auto Play window (rs.autoPlayWindow 'ios', AutoPlayLayer;
// Misc Strings 130-136): Computer Play For Me or Just End My Turns Only, Do or
// Do NOT Turn Off When Something Interesting Happens, and Click through the
// messages every 0-10 seconds; it plays until its STOP button (138). "Play
// One Turn" is the Game menu's own item. (The window's defaults are the
// remake's guess.)
function openAutoPlayIOS() {
  const D = HO.rules(G).autoPlayDefaults || { stop: true, every: 4 };
  const secs = el('b', null, String(D.every || 0));
  let sl = null; // the auto play settings, when the ruleset keeps them on this window
  const f = el('form', { class: 'newgame autoplay-ios', onsubmit: (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f).entries()), stop = !!d.stop;
    if (sl) sl.apply();
    closeModal(); runAutoPlay({ turns: Infinity, computer: d.mode === 'computer', won: stop, lost: stop, news: stop, every: +d.every || 0, stopButton: true });
  } });
  f.append(el('label', null, el('span', null, 'Play'), el('select', { name: 'mode' }, el('option', { value: 'computer' }, 'Computer Play For Me'), el('option', { value: 'end' }, 'Just End My Turns Only'))),
    el('label', { class: 'chk switchrow' }, el('span', null, 'Turn Off When Something Interesting Happens'), el('input', { type: 'checkbox', class: 'switch', role: 'switch', name: 'stop', checked: D.stop !== false ? 'checked' : false })),
    el('label', null, el('span', null, 'Click through the messages every'),
      el('span', { class: 'slider' }, el('input', { type: 'range', name: 'every', min: 0, max: 10, value: D.every || 0, oninput: (e) => { secs.textContent = e.target.value; } }), el('output', null, secs, ' seconds'))),
    ...(autoPlayWhere() === 'autoplay' ? [(sl = autoPlaySliders()).box] : []),
    el('div', { class: 'btns right' }, ...(autoPlayWhere() === 'config' ? [el('button', { type: 'button', class: 'quiet', onclick: () => { closeModal(); openAutoPlaySettings(openAutoPlay); } }, 'Config…')] : []),
      // Play One Turn: the computer plans this turn for you (playOneTurn: in the versions that had it, it does not end the turn)
      el('button', { type: 'button', class: 'quiet', onclick: () => { if (sl) sl.apply(); closeModal(); playOneTurn(); } }, 'Play One Turn'),
      el('button', { type: 'submit' }, 'Start')));
  modal('Auto Play', f, { cls: 'mid' });
}
// a version that keeps the choice in the saved game (2.0, 3.0.1, the Mac's 4.0.5), in a look with no such window of its own: their three choices, in 2.0's words
function openAutoPlayKept() {
  const now = autoNow() || 'own', secs = el('b', null, String(Prefs.autoSecs != null ? Prefs.autoSecs : 2));
  const radio = (value, text) => el('label', { class: 'chk' }, el('input', { type: 'radio', name: 'mode', value, checked: value === now ? 'checked' : false }), el('span', null, text));
  const f = el('form', { class: 'newgame', onsubmit: (e) => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(f).entries());
    Prefs.autoSecs = +d.every; savePrefs(); closeModal();
    if (d.mode === 'computer' || d.mode === 'done') runAutoPlay({ turns: Infinity, computer: d.mode === 'computer', won: false, lost: false, news: false, every: +d.every }); else setAutoState(1);
  } });
  f.append(el('fieldset', { class: 'opts' }, radio('computer', 'Have computer play for me.'), radio('done', 'Just mark me done every turn.'), radio('own', "I'll play my own turns, thank you.")),
    el('label', null, el('span', null, 'Under auto play, event messages disappear after:'),
      el('span', { class: 'slider' }, el('input', { type: 'range', name: 'every', min: 0, max: 15, value: +secs.textContent, 'aria-label': 'Seconds', oninput: (e) => { secs.textContent = e.target.value; } }), el('output', null, secs, ' ', 'Seconds'))),
    el('div', { class: 'btns right' }, autoPlayWhere() === 'config' ? el('button', { type: 'button', class: 'quiet', onclick: () => { closeModal(); openAutoPlaySettings(openAutoPlay); } }, 'Config…') : null, el('button', { type: 'submit' }, 'OK')));
  modal('Auto Play', f, { cls: 'mid' });
}
// 5.0.5's Auto Play window (rs.autoPlayWindow '505'; FUN_1005ec40, PPob 159,
// docs/505-windows.md): the "Auto Play" check box over the rest; "Have
// Computer Play For Me" with the Friendly-Aggressive and No Defense-Dig In
// sliders under it (enabled only when it is picked), "Just End My Turns";
// "Turn Off When Something Interesting Happens" ("Battles, colonizations,
// tech level changes, etc."); "Click through messages every:" 0-10 Seconds;
// Cancel and OK. Its first settings are the preferences' (rs.autoPlayDefaults:
// FUN_10072490); the remake keeps the window's in this browser (Prefs.auto505).
function openAutoPlay505() {
  const D = Object.assign({ on: true, computer: true }, HO.rules(G).autoPlayDefaults || { stop: true, every: 4 }, Prefs.auto505 || {});
  const sl = autoPlaySliders();
  const secs = el('b', null, String(D.every));
  const radio = (value, text) => el('label', { class: 'chk' }, el('input', { type: 'radio', name: 'mode', value, checked: (value === 'computer') === !!D.computer ? 'checked' : false }), el('span', null, text));
  const f = el('form', { class: 'origwin autoplay505', onsubmit: (e) => {
    e.preventDefault();
    for (const i of f.querySelectorAll('input:disabled')) i.disabled = false; // (a dimmed choice is kept all the same)
    const d = Object.fromEntries(new FormData(f).entries());
    const o = { on: !!d.on, computer: d.mode === 'computer', stop: !!d.stop, every: +d.every || 0 };
    Prefs.auto505 = o; savePrefs();
    sl.apply();
    closeModal();
    if (o.on) runAutoPlay({ turns: Infinity, computer: o.computer, won: o.stop, lost: o.stop, news: o.stop, every: o.every, stopButton: true });
  } });
  // the box over the group dims all of it (a check box group); "Just End My Turns" leaves the sliders as they are: what FUN_1005ec40 switches with it is an
  // empty view, 1007 (the running 5.0.5, 24 Dec 2026). The box is ticked only while auto play runs (preferences +4), and this window isn't open then.
  const palm = G.rules === 'palm' || !!document.querySelector('html.palmscr'); // (the Palm's own form is worked through this one, as it was)
  const sync = () => { const on = f.querySelector('input[name=on]').checked, c = f.querySelector('input[name=mode]:checked');
    if (palm) { for (const i of sl.box.querySelectorAll('input')) i.disabled = !c || c.value !== 'computer'; return; }
    f.classList.toggle('apoff', !on); for (const i of f.querySelectorAll('fieldset input:not([name=on])')) i.disabled = !on; };
  f.append(el('fieldset', { class: 'opts' }, el('legend', null, el('label', { class: 'chk' }, el('input', { type: 'checkbox', name: 'on', checked: palm && D.on ? 'checked' : false }), el('span', null, 'Auto Play'))),
    radio('computer', 'Have Computer Play For Me'), sl.box, radio('end', 'Just End My Turns'), el('hr'),
    el('label', { class: 'chk' }, el('input', { type: 'checkbox', name: 'stop', checked: D.stop !== false ? 'checked' : false }), el('span', null, 'Turn Off When Something Interesting Happens')),
    el('p', { class: 'note' }, 'Battles, colonizations, tech level changes, etc.'),
    el('label', null, el('span', null, 'Click through messages every:'),
      el('span', { class: 'slider' }, el('input', { type: 'range', name: 'every', min: 0, max: 10, value: D.every, 'aria-label': 'Seconds', oninput: (e) => { secs.textContent = e.target.value; } }), el('output', null, secs, ' ', 'Seconds')))),
    el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: closeModal }, 'Cancel'), el('button', { type: 'submit' }, 'OK')));
  f.addEventListener('change', sync);
  sync();
  modal('Auto Play', f, { cls: 'mid' });
}
// ---------- Auto play, any version (the Ho! menu, a modern convenience; Jake, 5 Dec 2026) ----------
// Each version's own way of auto play, for any game: its choices, when it stops, how long a message stays, its settings. What it runs is the
// remake's auto play (runAutoPlay) with the computer player of THIS game's ruleset: another version's computer reads its own rules' state, so it
// can't play here. The window's "How the versions differ…" compares them in the game (openAutoPlayCompare; docs/autoplay-versions.md has the same, with sources).
//   modes: computer (the computer plays your turns), end (your turns are ended as they are), until (4.0.5: ended until something interesting
//   happens); stop: 'none' (2.0, 3.0.1: it runs until a window is opened or STOP), 'mode' (4.0.5: its third choice), 'switch' (5.0.5, Palm,
//   iOS: one check box), 'three' (the remake's: battles won, battles lost, other news); secs: [min, max, first] of the message slider.
const AP_STYLES = [
  { id: '20', name: '2.0 (DOS, Windows 3.1, Mac 2.0.1)', modes: [['computer', 'Have computer play for me.'], ['end', 'Just mark me done every turn.']], stop: 'none', secs: [0, 15, 2], secsWords: 'Under auto play, event messages disappear after:' },
  { id: '301', name: '3.0.1 (Mac)', modes: [['computer', 'Have computer play for me.'], ['end', 'Just mark me done every turn.']], stop: 'none', secs: [0, 15, 2], secsWords: 'Under auto play, event messages disappear after:', config: true },
  { id: '405', name: '4.0.5 (Windows 95, Mac)', modes: [['computer', 'Have computer play for me.'], ['end', 'Just mark me done every turn.'], ['until', 'Mark me done until something interesting happens.']], stop: 'mode', secs: [0, 10, 2], secsWords: 'Under auto play, event messages disappear after:', config: true },
  { id: '505', name: '5.0.5 and Palm', modes: [['computer', 'Have Computer Play For Me'], ['end', 'Just End My Turns']], stop: 'switch', stopWords: 'Turn Off When Something Interesting Happens', secs: [0, 10, 4], secsWords: 'Click through messages every:', config: true, oneTurn: true },
  { id: 'ios', name: 'iOS and Android', modes: [['computer', 'Computer Play For Me'], ['end', 'Just End My Turns Only']], stop: 'switch', stopWords: 'Turn Off When Something Interesting Happens', secs: [0, 10, 4], secsWords: 'Click through messages every:', config: true, oneTurn: true },
  { id: 'remake', name: 'The remake’s own', modes: [['computer', 'Have the computer play for me'], ['end', 'Just end my turns']], stop: 'three', turns: true, config: true, oneTurn: true },
];
// the style a game's ruleset had (its own version's), else the remake's
const AP_OF = { original: '505', palm: '505', ios: 'ios', android: 'ios', '405': '405', mac405: '405', '301': '301', dos: '20', mac20: '20', amiga: '20', amiga21: '20' };
function openAutoPlayPicker(styleId) {
  if (!G || G.over) return;
  const own = AP_OF[G.rules] || 'remake';
  let st = AP_STYLES.find(x => x.id === (styleId || Prefs.autoPick || own)) || AP_STYLES[AP_STYLES.length - 1];
  const sel = el('select', { name: 'style', 'aria-label': 'Auto play the way of:' }, ...AP_STYLES.map(x => el('option', { value: x.id, selected: x.id === st.id ? 'selected' : false }, x.name)));
  let rows = []; // (the window's rows sit in the form itself, as every newgame form's do, so each skin's form layout applies)
  const body = { append: (...n) => rows.push(...n) };
  const f = el('form', { class: 'newgame autopick', onsubmit: (e) => {
    e.preventDefault();
    if (hotSeat() || G.online) { toast('Auto play is for one-player games.'); return; }
    const d = Object.fromEntries(new FormData(f).entries()), mode = d.mode || 'computer';
    Prefs.autoPick = st.id; savePrefs(); closeModal();
    const stop = st.stop === 'switch' ? !!d.stop : st.stop === 'mode' ? mode === 'until' : false;
    runAutoPlay({ turns: st.turns ? Math.max(1, +d.turns || 20) : Infinity, computer: mode === 'computer', every: st.secs ? +d.every || 0 : 0, stopButton: true,
      won: st.stop === 'three' ? !!d.won : stop, lost: st.stop === 'three' ? !!d.lost : stop, news: st.stop === 'three' ? !!d.news : stop });
  } });
  const draw = () => {
    rows.forEach(n => n.remove()); rows = [];
    body.append(el('fieldset', { class: 'opts' }, el('legend', null, 'Play'), ...st.modes.map(([v, w], i) => el('label', { class: 'chk' }, el('input', { type: 'radio', name: 'mode', value: v, checked: i === 0 ? 'checked' : false }), el('span', null, w)))));
    if (st.turns) body.append(el('label', null, el('span', null, 'For up to this many turns'), el('input', { name: 'turns', type: 'number', min: 1, max: 500, value: 20 })));
    if (st.stop === 'switch') body.append(el('label', { class: 'chk' }, el('input', { type: 'checkbox', name: 'stop', checked: 'checked' }), el('span', null, st.stopWords)));
    if (st.stop === 'three') body.append(el('fieldset', { class: 'opts' }, el('legend', null, 'Stop when something interesting happens'),
      ...[['won', 'Battles I win'], ['lost', 'Battles I lose'], ['news', 'Colonies, tech levels and other news']].map(([n, w]) => el('label', { class: 'chk' }, el('input', { type: 'checkbox', name: n, checked: 'checked' }), el('span', null, w)))));
    if (st.secs) {
      const [lo, hi, v0] = st.secs, out = el('b', null, String(v0));
      body.append(el('label', null, el('span', null, st.secsWords), el('span', { class: 'slider' }, el('input', { type: 'range', name: 'every', min: lo, max: hi, value: v0, 'aria-label': 'Seconds', oninput: (e) => { out.textContent = e.target.value; } }), el('output', null, out, ' ', 'Seconds'))));
    }
    body.append(el('p', { class: 'note' }, 'The computer that plays is this game’s own; the version picked sets how auto play runs.'));
    btns.before(...rows); btns.innerHTML = '';
    btns.append(el('button', { type: 'button', class: 'quiet', onclick: () => { const id = st.id; closeModal(); openAutoPlayCompare(() => openAutoPlayPicker(id)); } }, 'How the versions differ…'));
    if (st.config && autoPlayWhere() != null) btns.append(el('button', { type: 'button', class: 'quiet', onclick: () => { const id = st.id; closeModal(); openAutoPlaySettings(() => openAutoPlayPicker(id)); } }, 'Config…'));
    if (st.oneTurn) btns.append(el('button', { type: 'button', class: 'quiet', onclick: () => { Prefs.autoPick = st.id; savePrefs(); closeModal(); playOneTurn(st.id === 'remake'); } }, 'Play One Turn'));
    btns.append(el('button', { type: 'button', class: 'quiet', onclick: closeModal }, 'Cancel'), el('button', { type: 'submit' }, 'Start'));
  };
  const btns = el('div', { class: 'btns right' });
  sel.addEventListener('change', () => { st = AP_STYLES.find(x => x.id === sel.value) || st; draw(); });
  f.append(el('label', null, el('span', null, 'Auto play the way of:'), sel), btns);
  draw();
  modal('Auto play, any version', f, { cls: 'mid' });
}
// The versions' auto play side by side, in the game (the picker's "How the versions differ…"; Jake, 5 Dec 2026: readable in the game, from the
// picker). One section a version, so it reads at a phone's width too; the choices are AP_STYLES' own words. docs/autoplay-versions.md says
// the same for the repository, with the sources.
const AP_COMPARE = [
  { name: '1.0 and 1.2 (Mac)', none: true },
  { id: '20', where: 'Options > Auto Play', stops: 'Not on its own: it runs until a window is opened.', msgs: 'Stay up 0 to 15 seconds (2 at first).', settings: 'None.', one: 'No' },
  { id: '301', where: 'Options > Auto Play', stops: 'Not on its own: it runs until a window is opened.', msgs: 'Stay up 0 to 15 seconds (2 at first).', settings: 'Config…: Friendly to Aggressive (0 to 10) and No Defense to Dig In (0 to 100).', one: 'No' },
  { id: '405', where: 'Options > Auto Play', stops: 'Only with its third choice, which ends your turns.', msgs: 'Stay up 0 to 15 seconds on the Mac (2 at first); the remake’s Windows 95 window goes to 10.', settings: 'Config…, as 3.0.1. On OK, Windows keeps the old defence value for metal; the Mac uses the new one.', one: 'No' },
  { id: '505', where: 'Auto Play… and Play One Turn For Me (the Palm: its own menu)', stops: 'One check box, on at first: "Turn Off When Something Interesting Happens".', msgs: 'Clicked through every 0 to 10 seconds (4 at first).', settings: 'Two sliders, 0 to 100 (50 and 50 at first); aggressiveness is a tenth of the first, so 50 is 5 on the older scale.', one: 'Yes' },
  { id: 'ios', where: 'The gear > Auto Play', stops: 'One check box, on at first: "Turn Off When Something Interesting Happens".', msgs: 'Clicked through every 0 to 10 seconds (4 at first).', settings: 'Two sliders, 0 to 100 (50 and 50 at first); aggressiveness is a tenth of the first, so 50 is 5 on the older scale.', one: 'Yes, and a STOP button' },
  { id: 'remake', where: 'This remake’s Auto play window (no version had it)', stops: 'Three check boxes: battles you win, battles you lose, other news. Up to a number of turns you choose (1 to 500).', msgs: 'Shown when it stops.', settings: 'The game’s ruleset’s, if it has them.', one: 'Yes' },
];
function openAutoPlayCompare(back) {
  const line = (k, v) => el('p', null, el('b', null, k + ':'), ' ', v); // (el translates each text: the labels' rows carry their colons, French's space before)
  const list = el('div', { class: 'help apcompare', style: 'max-height:min(52vh,460px);overflow:auto;padding-right:6px' }); // (the list scrolls; the title and Back stay)
  const body = list;
  body.append(el('p', null, 'Whatever version you pick, the computer that plays your turns is this game’s own. The version sets the choices, what stops auto play, how long messages stay, and the settings.'),
    el('p', null, 'Without modern conveniences, a game has its own version’s auto play, in whatever look it is played; a version that had none has none.'));
  for (const c of AP_COMPARE) {
    const st = c.id ? AP_STYLES.find(x => x.id === c.id) : null;
    body.append(el('h4', { style: 'font-weight:bold;margin:14px 0 4px' }, st ? st.name : c.name));
    if (c.none) { body.append(el('p', null, 'No auto play: their menus have none.')); continue; }
    body.append(line('Where', c.where), el('p', null, el('b', null, 'Choices:'), ' ', ...st.modes.flatMap((m, i) => i ? [' / ', m[1]] : [m[1]])),
      line('Stops', c.stops), line('Messages', c.msgs), line('Settings', c.settings), line('Play One Turn', c.one));
  }
  modal('How the versions differ', el('div', null, list, el('div', { class: 'btns right' }, el('button', { type: 'button', onclick: () => { closeModal(); if (back) back(); } }, back ? 'Back' : 'OK'))), { cls: 'mid' });
}
// ---------- Auto Play as 2.0 and 3.0.1 keep it (rs.autoStates) ----------
// A player's state is kept in the game (Mac 2.0.1 ChangeAutoPlay @1014f2, the header's +0x282; DOS, Windows, the Amiga and 3.0.1 the same): 3 "Have
// computer play for me" (p.auto), 2 "Just mark me done every turn" (p.autoMark), 1 his own turns. With it on, the game goes on by itself, from the moment it
// is open: every Polling Time (PollNextTurn @100eaa: never in 2000) the turn ends if every message has been read or Show Event Messages is off, and each
// message turns by itself after the window's seconds (IdleTheHo @150c3a). An open window holds it up, and it goes on after it; a battle's window closes itself
// after the same seconds (DoOneBattle @d07d0). It stops when "I'll play my own turns, thank you." is chosen.
const keepsAuto = () => !!G && !G.online && (HO.rules(G).autoStates || []).includes(HO.rules(G).id);
function autoState(p) { p = p || (G && me()); return !p || !p.human || !p.alive || p.surrendered ? 1 : p.auto ? 3 : p.autoMark ? 2 : 1; }
function setAutoState(n) {
  const p = me(); p.auto = n === 3; if (n === 2) p.autoMark = true; else delete p.autoMark;
  AUTO.msg = null; save();
}
const AUTO = { poll: Date.now(), msg: null, at: 0, turn: null, sent: 0 };
// the battle window on the screen has shown its last shot (each skin's own says so)
function battleDone() { UI.battleEnd = { win: topWin(), at: Date.now() }; }
function autoIdle() {
  const now = Date.now(), secs = (Prefs.autoSecs != null ? Prefs.autoSecs : 2) * 1000, due = now - AUTO.poll >= (Prefs.poll != null ? Prefs.poll : ((HO.rules(G).options || {}).poll || {}).def || 8) * 1000;
  if (due) AUTO.poll = now;
  if (AUTO.ask || autoState() === 1 || looking() || (G.over && !HO.playOn(G))) return;
  if (UI.modal) { const e = UI.battleEnd; if (e && e.win === UI.modal && now - e.at >= secs) closeModal(); return; }
  if (document.querySelector('.scrim, #handover:not([hidden]), #titlescreen:not([hidden])')) return;
  if (UI.inbox && UI.msgIdx < UI.inbox.length) {
    const m = UI.inbox[UI.msgIdx];
    if (AUTO.msg !== m) { AUTO.msg = m; AUTO.at = now; if (secs) return; }
    if (now - AUTO.at >= secs) { AUTO.msg = null; UI.msgIdx++; renderMsg(); draw(); }
    return;
  }
  if (!due || G.year === 2000 || (AUTO.turn === G.turn && now - AUTO.sent < 10000)) return; // (a turn already sent: its status window is still up)
  AUTO.turn = G.turn; AUTO.sent = now; doEndTurn(true);
}
setInterval(() => { if (keepsAuto() && me()) autoIdle(); }, 200);
// The run going on (one at a time), for the other rulesets. The Mac's 4.0.5 has "the computer plays" in the saved game (rs.autoOpens): save() writes it while the run
// lasts, a window open only holds it up, and only the Auto Play window ends it. o.resume: a game opened with it on, its reports paged first.
let AUTORUN = null, AUTOWAS = null;
const autoKept = (o) => G && !G.online && !hotSeat() && o.turns === Infinity && HO.rules(G).autoOpens ? HO.rules(G).autoOpens : null;
// what the Auto Play window opens on: 'computer', 'done', 'until' (4.0.5's third) or null, one's own turns
const autoNow = () => { const o = AUTOWAS || AUTORUN; return o ? (o.computer ? 'computer' : o.won ? 'until' : 'done') : { 3: 'computer', 2: 'done' }[autoState()] || null; };
function autoOver(o) { if (AUTORUN !== o) return; AUTORUN = null; if (G && !o.stopped) AUTO.last = { game: G, turn: G.turn, secs: o.every }; if (o.kept && G) save(); }
// Windows that take OK by themselves (rs.okAfter: 1.2 to 4.0.x; DOS and Windows 2.0 288 seconds, the Amiga 30, or 300 by the patch's okFive: their rulesets). TIMEDOKMODALFILTER (3.0.1 @1104fa, 4.0.5 @a05fa) presses OK 18000 ticks, five minutes, after a battle's
// result is shown (3.0.1 @e0aee, 4.0.5 @6094e, Windows FUN_00422339), whatever is clicked meanwhile; in 4.0.x also the radical cards ([data-timed]; @1529e2, FUN_00471587) and
// You Won / You Lost ([data-ends]; SimpleOKDialog @17209e, FUN_00470dec). With Auto Play on it is the Auto Play seconds instead: autoIdle and runAutoPlay do the first two.
// 5.0.5 (w.opened; docs/status-505.md, item 44): ten minutes from the window's opening, or under Auto Play its own seconds, 0 counting as 1; Build Ships (Cancel) and Organize
// Fleets (Done) as well (w.windows). A battle's OK can't be pressed before it shows, so one longer than that shuts as it ends (FUN_10015470).
let OKWAIT = null, TIMEDWIN = null;
const topWin = () => { const w = document.querySelectorAll('.scrim, .ios-gscrim, .palmformhit[role="dialog"]'); return UI.modal || w[w.length - 1] || null; };
// (kind: 'build', 'organize', 'battle'; a window drawn afresh in the place of one of its kind goes on by that one's clock)
function timedWin(kind) { const now = Date.now(), t = TIMEDWIN, win = topWin(); TIMEDWIN = win ? { kind, win, at: t && t.kind === kind && now - t.seen < 700 ? t.at : now, seen: now } : null; }
setInterval(() => {
  const w = G && HO.rules(G).okAfter, e = UI.battleEnd, end = w && w.ends && document.querySelector('.scrim [data-ends], .palmformclose[data-ends]'), top = topWin(), now = Date.now();
  const tw = TIMEDWIN && TIMEDWIN.win === top && w && w.opened ? TIMEDWIN : null; if (tw) tw.seen = now;
  const what = !w ? null : end || document.querySelector('.scrim [data-timed], .ios-gscrim [data-timed], .palmformclose[data-timed]') || (e && top && e.win === top ? e : tw && (w.windows || []).includes(tw.kind) ? tw : null);
  if (!what) { OKWAIT = null; return; }
  if (!OKWAIT || OKWAIT.what !== what) OKWAIT = { what, at: what === tw || (what === e && tw) ? tw.at : what === e ? e.at : now };
  const L = AUTO.last, on = AUTORUN || autoState() !== 1; if (on && !end && !w.opened) return;
  let secs = on ? (w.opened && AUTORUN ? AUTORUN.every || 0 : Prefs.autoSecs != null ? Prefs.autoSecs : 2) : end && L && L.game === G && L.turn === G.turn ? L.secs : w.patched && HO.fixed(G, 'okFive') ? w.patched : w.secs;
  if (w.opened) secs = Math.max(1, secs);
  if (now - OKWAIT.at < secs * 1000) return;
  OKWAIT = null;
  if (what === e || what === tw) { if (UI.modal) closeModal(); else { const x = top.querySelector('.ios-gx, .ios-bcancel, .palmformclose'); if (x) x.click(); } TIMEDWIN = null; } else if (what.tagName === 'FORM') what.requestSubmit(); else what.click();
}, 500);
function runAutoPlay(o) {
  if (keepsAuto()) {
    if (!o.stopButton && o.turns > 1000 && !o.won && !o.lost && !o.news) { if (o.every != null) Prefs.autoSecs = o.every; setAutoState(o.computer ? 3 : 2); return; }
    if (autoState() !== 1) setAutoState(1); // (another version's way, from the picker)
  }
  let n = 0;
  if (AUTORUN) AUTORUN.stopped = true;
  AUTORUN = o; o.kept = !!autoKept(o); const game = G, holds = HO.rules(G).autoTimed && !G.online && !hotSeat();
  // rs.autoTimed (4.0.x; 3.0.1 when it is run another version's way): a window holds the run up, and a battle's result (battleDone; 3.0.1 @e0aee, 4.0.x @6094e, FUN_00422339) or the radical cards (@1529e2, FUN_00471587) take OK
  // by themselves after the Auto Play seconds (else five minutes: TIMEDOKMODALFILTER). [data-timed]: the cards' OK.
  let seen = null, since = 0;
  const held = (f) => {
    if (!holds || o.stopped || G !== game || G.over || !UI.modal) return false;
    if ((HO.rules(G).okAfter || {}).opened) { setTimeout(f, 100); return true; } // (5.0.5: the clock above shuts it)
    const t = UI.modal.querySelector('[data-timed]'), e = UI.battleEnd; if (t !== seen) { seen = t; since = Date.now(); }
    if (t && Date.now() - since >= o.every * 1000) { seen = null; if (t.tagName === 'FORM') t.requestSubmit(); else t.click(); } else if (!t && e && e.win === UI.modal && Date.now() - e.at >= o.every * 1000) closeModal();
    setTimeout(f, 100); return true;
  };
  // the STOP button (iOS), over the map while auto play runs
  const stopBtn = o.stopButton ? el('button', { id: 'autostop', class: 'clock', onclick: () => { o.stopped = true; stopBtn.remove(); } }, 'STOP') : null;
  if (stopBtn) $('#mapwrap').append(stopBtn);
  o.halt = () => { o.stopped = true; if (stopBtn) stopBtn.remove(); }; // (as the STOP button)
  const finish = () => { if (stopBtn) stopBtn.remove(); autoOver(o); };
  // click through this turn's messages, one every o.every seconds, then go on
  // rs.autoEnds (4.0.5): { win: 'plays' | 'waits', lost: 'plays' | 'stops' }, what the end of the game does to a run without a limit; a version without it stops at any end.
  // 'waits': once anybody has won, the reports are the player's to turn, and the turn ends by itself when they are read
  const ends = holds && o.turns === Infinity ? HO.rules(G).autoEnds : null, waits = () => !!ends && ends.win === 'waits' && G.wonFile != null;
  const clickThrough = (next) => {
    showMessages();
    let was = false; // (a window was up: the report behind it has its own time after it)
    const tick = () => {
      if (held(tick)) { was = true; return; }
      if (was && !o.stopped && G === game) { was = false; setTimeout(tick, o.every * 1000); return; }
      if (o.stopped || G !== game || UI.modal) { finish(); return; }
      if (UI.msgIdx >= UI.inbox.length) { next(); return; }
      if (waits()) { setTimeout(tick, 100); return; }
      UI.msgIdx++; UI.msgMoved = true; renderMsg(); draw();
      setTimeout(tick, o.every * 1000);
    };
    setTimeout(tick, o.every * 1000);
  };
  const step = () => {
    if (held(step)) return;
    if (o.stopped || G !== game) { finish(); if (G) renderMsg(); return; }
    if (!G || G.over || n++ >= o.turns || UI.modal) { finish(); renderMsg(); return; }
    const before = HO.save(G);
    me().auto = o.computer && !plannedNow(); // (a turn Play One Turn For Me already planned is not planned again: the Palm's +0x6c)
    if (!playTurn('Auto play', before)) { finish(); return; }
    me().auto = false; const ended = G.over && !(G.outOver && !G.winners && G.winner < 0); // (every human out stops it once)
    wonEarlier(); awardMasterPoints(o.computer); awardEditionPoints(o.computer); awardGameCenter(); recordHall(); aiHallRecord(); HO.playOn(G); save();
    renderPanel(); draw();
    // (rs.autoStops(G, m, box): the reports that stop it, in a version whose list is known; else a battle's, or any news)
    const AS = HO.rules(G).autoStops && (o.news === o.won && o.news === o.lost) ? HO.rules(G).autoStops : null;
    const stop = me().inbox.some(m => AS ? AS(G, m, o.news) : (o.won && isBattleNews(m) && wonBattle(m)) || (o.lost && isBattleNews(m) && !wonBattle(m)) || (o.news && !m.quiet && !isBattleNews(m) && !m.chat));
    $('#title').textContent = `${me().name} in ${galaxyIn()} in ${G.year}${titleTag()} (auto play)`;
    if (AS && stop) turnSound('stopped'); else turnSound('end', true);
    // (4.0.5's game isn't over at the person's own end: the report that tells it is what switches the run off, FUN_00470dec)
    const lost = !!ends && me().inbox.some(lostReport), goesOn = ends && (ended || lost) && !o.news && !G.over && (!lost || ends.lost === 'plays');
    if (stop || ((ended || lost) && !goesOn)) { finish(); showMessages(); return; }
    if (o.every > 0 || goesOn || waits()) { clickThrough(step); return; }
    setTimeout(step, 120);
  };
  if (o.resume) clickThrough(step); else step();
}
// rs.autoAway (iOS, Android): leaving the app switches Auto Play off; the patch (fix 'autoAway') leaves it on
document.addEventListener('visibilitychange', () => { if (document.hidden && AUTORUN && AUTORUN.halt && G && HO.rules(G).autoAway && !HO.fixed(G, 'autoAway')) AUTORUN.halt(); });
// A game opened with Auto Play on in it: 2.0's and 3.0.1's go on by themselves (autoIdle, above), and the Mac's 4.0.5 pages its reports and plays on (seen in 3.0.1 and
// 4.0.5, 24 Dec 2026). The patch (fix 'autoOpens': 2.0 on every system, 3.0.1, Mac 4.0.5) asks first, with the version's own window: nothing goes on while it is open
function resumeAuto() {
  if (keepsAuto()) {
    if (autoState() === 1 || !HO.fixed(G, 'autoOpens') || looking() || G.over) return;
    // (the window has the choice; until it is answered, and if it is closed without an answer, nothing plays by itself: as the Mac's 4.0.5, below)
    const game = G, ask = () => { if (G !== game) { AUTO.ask = false; return; } if (document.querySelector('#handover:not([hidden])')) { setTimeout(ask, 200); return; } AUTO.ask = false; if (autoState() === 1) return;
      openAutoPlay(); const p = me(); p.auto = false; delete p.autoMark; const kept = () => { if (G !== game || autoState() !== 1) return; if (UI.modal) setTimeout(kept, 200); else save(); }; kept(); };
    AUTO.ask = true; ask(); return;
  }
  if (G.over || G.online || hotSeat() || looking() || !me().alive || !HO.rules(G).autoOpens || !HO.rules(G).autoOpens(G, me())) return;
  if (HO.fixed(G, 'autoOpens')) {
    openAutoPlay(); me().auto = false;
    const game = G, kept = () => { if (G !== game || AUTORUN) return; if (UI.modal) setTimeout(kept, 200); else save(); }; kept(); return; // (the saved game keeps it until the window is answered)
  }
  me().auto = false; runAutoPlay({ turns: Infinity, computer: true, every: Prefs.autoSecs != null ? Prefs.autoSecs : 2, resume: true });
}
// ---------- the originals' own windows (each where its ruleset says so) ----------
// The auto play settings (rs.autoPlaySettings, rs.autoPlayRange): two
// sliders, Friendly to Aggressive (aggressiveness, in the version's units:
// rs.autoPlayRange.aggr) and Dig In to No Defense (the share of colonies
// defended, 100 to 0). 4.0.5: the Auto Play window's Config… (DITL 4020,
// DoConfigAutoPlayDialog, FUN_00404c4e); 5.0.5: Preferences (FUN_1005ec40);
// Palm OS: on the Auto Play form itself (tFRM 1700, FUN_000713be).
const autoPlayWhere = () => { const rs = G && HO.rules(G); return rs && rs.autoPlaySettings ? ((rs.autoPlayRange || {}).where || 'config') : null; };
function autoPlaySliders() {
  const rs = HO.rules(G), cur = rs.autoPlaySettings(G, me()) || { aggr: 0, colDef: 50 };
  const [lo, hi] = (rs.autoPlayRange || {}).aggr || [0, 10];
  const row = (name, label, left, right, min, max, val, show) => {
    const out = el('b', { class: 'apval' }, show(val));
    const inp = el('input', { type: 'range', name, min, max, value: val, 'aria-label': label, oninput: (e) => { out.textContent = show(+e.target.value); } });
    return el('div', { class: 'aprow' }, el('span', { class: 'aplabel' }, label, ' ', out),
      el('div', { class: 'apslider' }, el('span', null, left), inp, el('span', null, right)));
  };
  // Dig In at the left: the slider runs from 100% of colonies defended to
  // none (3.0.1, rs.autoPlayRange.digRight: No Defense at the left)
  const R = !!(rs.autoPlayRange || {}).digRight;
  const box = el('div', { class: 'apsettings' },
    row('aggr', 'Aggressiveness', 'Friendly', 'Aggressive', lo, hi, cur.aggr, (v) => String(v)),
    R ? row('dig', 'Colonies defended', 'No Defense', 'Dig In', 0, 100, cur.colDef, (v) => v + '%')
      : row('dig', 'Colonies defended', 'Dig In', 'No Defense', 0, 100, 100 - cur.colDef, (v) => (100 - v) + '%'));
  const apply = () => {
    const a = +box.querySelector('input[name=aggr]').value, d = +box.querySelector('input[name=dig]').value;
    rs.autoPlaySettings(G, me(), { aggr: a, colDef: R ? d : 100 - d }); save();
  };
  return { box, apply };
}
function openAutoPlaySettings(back) {
  if (!G || autoPlayWhere() == null) return;
  const s = autoPlaySliders();
  const f = el('form', { class: 'newgame', onsubmit: (e) => { e.preventDefault(); s.apply(); closeModal(); if (back) back(); } },
    el('p', { class: 'sub' }, (HO.rules(G).autoPlayRange || {}).title || 'How the computer plays your turns for you.'), s.box,
    el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: () => { closeModal(); if (back) back(); } }, 'Cancel'), el('button', { type: 'submit' }, 'OK')));
  modal('Auto Play Settings', f, { cls: 'small' });
}
// The radical hand (rs.radicalHand): 4.0.5's radical card window
// (FUN_00471587) and 5.0.5's Radical Research window (FUN_1005f280; Palm
// tFRM 3000). It lists the hand; picking one throws it out of the hand, and
// the next discovery deals the hand full again. rs.radicalHand.full: the
// window opens only with that many (5.0.5: four; with fewer it closes at once).
const radicalReport = (m) => /hard at work on another discovery/.test(String(m.text || ''));
function openRadicalHand() {
  const RH = G && HO.rules(G).radicalHand; if (!RH || G.over) return;
  const cards = RH.cards(G, me());
  if (!cards.length || (RH.full && cards.length < RH.full)) { toast(cards.length ? 'Your radical researchers have fewer than four projects: none can be cancelled.' : 'Your radical researchers have no projects yet.'); return; }
  if (skinWindow('radical')) return; // (a skin's own: the 1.2 skin's list box)
  const W = RH.words;
  if (!W) {
    let sel = -1;
    const go = el('button', { disabled: true, onclick: () => { if (sel < 0) return; RH.discard(G, me(), cards[sel].id); save(); closeModal(); Sound.play(7002); toast('That project has been cancelled.'); } }, 'Cancel Project');
    const body = el('div', { class: 'hall radhand' },
      el('p', { class: 'htitle' }, 'Your radical researchers are working on these projects. You may cancel one; another takes its place after the next discovery.'),
      hallListBox(cards.map(c => [HO.say(G, c.text)]), '1fr', sel, (i) => { sel = i; go.disabled = false; }),
      el('div', { class: 'btns right' }, go, el('button', { onclick: closeModal }, 'OK')));
    modal('Radical Research', body, { cls: 'mid' });
    return;
  }
  // the version's own window (rs.radicalHand.words): W.prompt above the four
  // programs, each a choice beside its picture (W.pic); W.keep, a last choice
  // that cancels nothing, picked at first (5.0.5, the Palm, iOS); without it
  // nothing is picked until one is clicked (4.0.5). OK cancels the program
  // picked.
  const name = 'radpick';
  const row = (value, text, pic) => el('label', { class: 'radrow' + (pic ? '' : ' keep') },
    el('input', { type: 'radio', name, value, checked: W.keep && value === 'keep' ? 'checked' : false, onchange: () => Sound.play(7001) }),
    pic && A.img[pic] ? el('img', { class: 'radpic', src: A.img[pic], alt: '' }) : null, el('span', null, text));
  const f = el('form', { class: 'radhand radwin', 'data-timed': 1, onsubmit: (e) => {
    e.preventDefault();
    const v = (f.querySelector(`input[name=${name}]:checked`) || {}).value;
    closeModal();
    if (v == null || v === 'keep') return;
    RH.discard(G, me(), cards[+v].id); save(); Sound.play(7002);
  } },
  W.prompt ? el('p', null, W.prompt) : null,
  ...cards.map((c, i) => row(String(i), HO.say(G, c.text), W.pic)),
  W.keep ? row('keep', W.keep, null) : null,
  el('div', { class: 'btns right' }, el('button', { type: 'submit' }, W.ok || 'OK')));
  // rs.radicalHand.timeout (4.0.5, Windows and Mac): after 5 minutes the
  // window answers OK as it stands (the program picked is cancelled, none
  // picked cancels nothing)
  let timer = null;
  const win = modal(W.title || '', f, { cls: 'mid', label: 'Radical Research', onClose: () => { clearTimeout(timer); } });
  if (RH.timeout) timer = setTimeout(() => { if (UI.modal && UI.modal.contains(f)) f.requestSubmit(); }, RH.timeout * 1000);
}
// Winning (rs.youWon, rs.nameAStar): clicking the winner's report opens
// the "Congratulations! You have conquered the galaxy!" window with the won
// picture (4.0.5; 5.0.5, with the rank window after it)
// (dialog 377), then Name a Star (dialog 378; 2.0's NAMESTARDLGPROC, 1.2's
// and 3.0.1's NameAStar). The Palm OS names a star at a new rank (tFRM 2900).
// The names are kept in this browser for the version (localStorage
// "ho5.stars.<rules>", the original's names file or preferences) and passed
// to later games (opts.starNamesKept), where the ruleset uses them.
const starsKey = (id) => 'ho5.stars.' + id;
function keptStars(id) { try { const v = JSON.parse(localStorage.getItem(starsKey(id)) || '[]'); return Array.isArray(v) ? v.filter(n => typeof n === 'string') : []; } catch (e) { return []; } }
// With "Use names other players have added" (signed in), the stars other
// winners of the version named (sharedStars) come after this browser's own,
// and the version's own cap still holds (NS.keep: 4.0.5's list of four): the
// player's own names first, the shared ones in the places left. The list the
// game is made with is kept in it (opts.starNamesKept), so a seed and that
// list always make the same galaxy; only names change, as they did when an
// original's preferences file grew.
const keptStarsOpt = (id) => {
  const NS = (HO.RULESETS[id] || {}).nameAStar; if (!NS) return {};
  let k = keptStars(id);
  const sh = sharedStars(id, NS, k);
  if (sh.length) { k = k.concat(sh); if (NS.keep) k = k.slice(0, NS.keep); }
  const by = {}; for (const n of k) { const b = starByAny(namePool(id), n); if (b) by[n.toLowerCase()] = b; }
  return k.length ? Object.assign({ starNamesKept: k }, Object.keys(by).length ? { starNamesBy: by } : {}) : {};
};
// The names file (rs.namesFile, 1.2 and 2.0): the names humans gave
// themselves and their ship types, kept in this browser for the version
// (localStorage "ho5.names.<rules>", the original's preferences file) and
// passed to later games (opts.namesKept), where the computers draw from them
const namesKey = (id) => 'ho5.names.' + id;
function keptNames(id) { try { const v = JSON.parse(localStorage.getItem(namesKey(id)) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
// (with the shared names, signed in: each added after this browser's own
// through namesFileAdd, so the file's own rules hold: 255 names a list at
// most, none already in it, a name inside another counting)
const keptNamesOpt = (id) => {
  const rs = HO.RULESETS[id]; if (!rs || !rs.namesFile) return {};
  const k = keptNames(id), sh = sharedNamesFor(id);
  if (sh) {
    for (const kind of ['men', 'women']) for (const n of sh[kind] || []) HO.namesFileAdd(rs, k, kind, n);
    for (const c of Object.keys(HO.TYPES)) for (const n of sh['ships-' + c] || []) HO.namesFileAdd(rs, k, 'ships', n, c);
  }
  return Object.keys(k).length ? { namesKept: k } : {};
};
// add a name to the file (engine namesFileAdd); in a game, its own copy too,
// as the original's computers read the file as it changes (not in an online
// game: its options are everyone's, and change only at New Game). A name
// the file takes goes to the shared pool too, when signed in.
function keepName(kind, name, type) {
  if (!G || !HO.rules(G).namesFile) return;
  const id = G.rules, rs = HO.ownRules(G), k = keptNames(id);
  if (HO.namesFileAdd(rs, k, kind, name, type)) {
    try { localStorage.setItem(namesKey(id), JSON.stringify(k)); } catch (e) {}
    shareName(id, kind === 'ships' ? 'ships-' + type : kind, name);
  }
  if (G.online) return;
  G.opts.namesKept = G.opts.namesKept || {};
  HO.namesFileAdd(rs, G.opts.namesKept, kind, name, type);
}
// The past players (rs.pastPlayers, the Preferences' +0x2fc / +0x310 of the Palm and 5.0.5): kept in this browser for the version ("ho5.past.<rules>")
// at End Turn in 2000, passed to later games (opts.pastPlayers), where the computers draw from them first
const pastKey = (id) => 'ho5.past.' + id;
function pastPlayersOf(id) { try { const v = JSON.parse(localStorage.getItem(pastKey(id)) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
const pastOpt = (id) => { const rs = HO.RULESETS[id]; if (!rs || !rs.pastPlayers) return {}; const k = pastPlayersOf(id); return (k.men && k.men.length) || (k.women && k.women.length) ? { pastPlayers: k } : {}; };
function keepPastPlayers() {
  if (!G || G.online || !HO.rules(G).pastPlayers || G.year !== 2000) return;
  const id = G.rules, k = pastPlayersOf(id), up = (x) => String(x).toUpperCase();
  for (const p of G.players) {
    if (!p || !p.name) continue;
    const kind = p.female ? 'women' : 'men', own = kind === 'women' ? HO.DATA.femaleNames : HO.DATA.maleNames, L = (k[kind] = k[kind] || []);
    // (rs.pastPlayers.listed(name, list): a version's own test for a name in its list of names (5.0.5's Munger); else the Palm's, the whole name, letter case aside)
    const PP = HO.rules(G).pastPlayers, listed = PP && PP.listed ? PP.listed(p.name, own) : own.some(n => up(n) === up(p.name));
    if (!listed && !L.some(n => up(n) === up(p.name))) L.push(p.name);
  }
  try { localStorage.setItem(pastKey(id), JSON.stringify(k)); } catch (e) {}
}
// ----- shared names (js/cloud.js, names/{pool}/{kind}) -----
// The pool is the version ('1.2' … '5': its editions share one), the remake's
// own rules each their own (the Claude rules' names never meet the
// originals'); the kinds are the ones the version keeps: 'stars' (Name a
// Star), 'men', 'women' and 'ships-<class>' (the names file). Signed out, or
// with the preference off, nothing is fetched or merged.
const namePool = (id) => { const f = famKey(familyOf(id)); return f === 'remake' ? id : f; };
const nameKinds = (id) => { const rs = HO.RULESETS[id] || {}; return [...(rs.nameAStar ? ['stars'] : []), ...(rs.namesFile ? ['men', 'women', ...Object.keys(HO.TYPES).map(c => 'ships-' + c)] : [])]; };
const sharedOn = () => !!(CLOUD && cloudUser() && CLOUD.useSharedNames());
// the pool as fetched (at most once a day, cached in this browser), or null
const sharedNamesFor = (id) => (sharedOn() && nameKinds(id).length ? CLOUD.cachedNames(namePool(id)) : null);
// fetch it now (the New Game window, for the chosen edition: ready by Create galaxy)
function fetchSharedNames(id) { if (sharedOn() && nameKinds(id).length) CLOUD.sharedNames(namePool(id), nameKinds(id)); }
let nameSent = Promise.resolve(); // (the last name on its way to the pool: who named it can only follow it there)
function shareName(id, kind, name) { if (CLOUD && cloudUser() && nameKinds(id).includes(kind)) nameSent = CLOUD.postName(namePool(id), kind, name).catch(() => null); }
// the shared stars a version may use: its own length limits, none it would
// call taken (starTaken's matching, without a game), none this browser keeps
function sharedStars(id, NS, kept) {
  const sh = sharedNamesFor(id), L = (sh && sh.stars) || [];
  if (!L.length) return [];
  const base = HO.RULESETS[id].starNames || HO.DATA.starNames || [], lc = (x) => String(x).toLowerCase(), have = new Set(kept.map(lc));
  const munger = NS.match === 'munger' || NS.match === '505';
  return L.filter((n) => {
    if (n.length > (NS.max || 7) || n.length < (NS.min || 1) || have.has(lc(n))) return false;
    if (munger ? base.some(x => String(x).includes(n)) : base.some(x => lc(x) === lc(n))) return false;
    have.add(lc(n)); return true;
  });
}
// (G.wonHere: the win's turn is told and the game goes on, HO.playOn; false for a win an original's file brought, or once nothing is due)
const iWon = () => !!G && (G.over || !!G.wonHere) && HO.hasWon(G, ME);
// (the win's points, m9035 with won, are 5.0.5's report read from its file; a battle's won: true is only for Auto Play. It had counted here too, so in the winning turn the first
// battle won brought the You Won window up, and the battle opened over it: seen against the Amiga 2.1, 25 Dec 2026)
const winReport = (m) => m && (m.big === 'p3030' || (m.won === true && m.icon === 'm9035' && m.battle == null)) && iWon();
// what this player has had of the win's windows (at one computer, each winner his own)
const winSeen = (k) => G[k] === true || !!(G[k] && G[k][ME]);
const seeWin = (k) => { G[k] = hotSeat() || (G[k] && G[k] !== true) ? Object.assign({}, G[k] === true ? null : G[k], { [ME]: 1 }) : true; };
const winPending = () => { const rs = HO.rules(G); return iWon() && ((youWonWords() && !winSeen('conqueredSeen')) || (rs.nameAStar && rs.nameAStar.when === 'win' && !winSeen('starNamed'))); };
function openWinWindows(done) {
  const rs = HO.rules(G);
  UI.winWindows = G; // (open: renderMsg doesn't open them again)
  if (youWonWords() && !winSeen('conqueredSeen')) {
    seeWin('conqueredSeen'); save();
    openYouWon(() => openWinWindows(done));
    return;
  }
  // a new rank's window, kept for after the You Won window
  if (G.rankAfter != null) { const r = G.rankAfter; delete G.rankAfter; save(); const go = () => openWinWindows(done), star = afterRank(rs); showRank(r, star ? () => star(go) : go); return; }
  if (rs.nameAStar && rs.nameAStar.when === 'win' && !winSeen('starNamed')) { openNameStar(() => { seeWin('starNamed'); save(); UI.winWindows = null; if (done) done(); }); return; }
  UI.winWindows = null;
  if (done) done();
}
// Losing (rs.youLost): the player's own "You have just been eliminated from
// the game." opens the version's You Lost window as the report comes up
// (5.0.5: LHoMessageView FUN_1009bbc0 runs the report's action, FUN_10060580,
// PPob 151; 4.0.5, 3.0.1, 2.0 and 1.2: DoMessageAction's alert 5050; the
// Palm's Game Over form; iOS's EndGameLayer youLost), once a report
// (m.lostSeen), and again when it is clicked in the Report Window, as the
// originals' message lists did. In hot seat the report, and so the window,
// is the eliminated player's, on their last turn to read the news
// (seatOrder); online, on their own page. rs.youLost: { text, ok, title,
// align, pic (the skin's picture, p3040 unless said), okPic (a picture for
// the button: iOS's check mark), looks: { <OS look>: words } (Windows 3.1's
// alert for DOS 2.0's box), bw: words on a black-and-white screen (1.2F's
// ALRT 5051) }. A skin whose original had none would say T.youLost = false;
// every version has one (Jake, 23 Nov 2026: the Amiga's too, T.youWonLayout 'lost').
function youLostWords() {
  if (!G || T.youLost === false) return null;
  let Y = HO.rules(G).youLost;
  if (!Y) return null;
  const os = document.documentElement.dataset.os;
  if (Y.looks && Y.looks[os]) Y = Object.assign({}, Y, Y.looks[os]);
  if (Y.bw && HO.screenBW()) Y = Object.assign({}, Y, Y.bw);
  return Y;
}
const LOST_REPORT = 'You have just been eliminated from the game.';
const lostReport = (m) => !!(m && m.big === 'p3040' && m.text === LOST_REPORT && youLostWords());
// You Won (rs.youWon, the same shape as rs.youLost; the window each version
// opens as the winner's report comes up: 5.0.5's PPob 150, 4.0.5's dialog 377
// and DLOG 5040, 3.0.1's, 2.0.1's and 1.2's ALRT 5040, 2.0's alert and
// DOSHO box, the Palm's Game Over form, iOS's EndGameLayer youWon), then the
// rank window and Name a Star (openWinWindows). The Amiga draws its own
// (T.youWonLayout: the alert with the portrait, Jake's captures).
function youWonWords() {
  if (!G || T.youWon === false) return null;
  let Y = HO.rules(G).youWon;
  if (!Y) return null;
  const os = document.documentElement.dataset.os;
  if (Y.looks && Y.looks[os]) Y = Object.assign({}, Y, Y.looks[os]);
  if (Y.bw && HO.screenBW()) Y = Object.assign({}, Y, Y.bw);
  return Y;
}
function openYouWon(done) {
  const Y = youWonWords();
  if (!Y) { if (done) done(); return; }
  // (T.youWonLayout('won' | 'lost', Y, done): a skin draws the window as its program's box; true: shown, done runs when it closes)
  if (T.youWonLayout && T.youWonLayout('won', Y, done)) { if (!T.wonQuiet) Sound.play(7021); return; }
  const pic = A.img[Y.pic || 'p3030'], okPic = Y.okPic && A.img[(T.prefix || '') + Y.okPic];
  const ok = el('button', { 'data-ends': 1, class: okPic ? 'picbtn' : null, 'aria-label': okPic ? (Y.ok || 'OK') : null, onclick: () => closeModal() },
    okPic ? el('img', { src: okPic, alt: '' }) : (Y.ok || 'OK'));
  const body = el('div', { class: 'conquered youlost' }, el('p', null, Y.text), pic ? el('img', { src: pic, alt: '' }) : null,
    el('div', { class: 'btns ' + (Y.align || 'right') }, ok));
  if (!T.wonQuiet) Sound.play(7021); // (T.wonQuiet: the window has no sound of its own, only the report that opens it)
  modal(Y.title != null ? Y.title : 'You won', body, { cls: 'small', sticky: true, label: 'You won', onClose: done });
}
// The licensee, for the originals' "Licensed to:" (DOS and Windows 2.0's About, Startup and licence window; Mac 2.0.1's About, 27 Dec 2026): why it is
// these names, and never the e-mail address, is told in js/skins/dos/ui.js, at its licensee()
function licensee() {
  const ls = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const own = (n, u) => !!n && !/@/.test(n) && n !== 'Guest' && n !== 'Signed in' && (!u || n !== u.email);
  const C = window.HOCLOUD, u = C && C.user;
  let name = '';
  if (u) { if (!u.anonymous && own(u.name, u)) name = u.name; } else if (!(C && C.known) && own(ls('ho5.cloud.name'))) name = ls('ho5.cloud.name');
  return { name: name || ls('ho5.name'), org: ls('ho5.w31.org') };
}
function openYouLost(done) {
  const Y = youLostWords();
  if (!Y) { if (done) done(); return; }
  if (T.youWonLayout && T.youWonLayout('lost', Y, done)) return;
  const pic = A.img[Y.pic || 'p3040'], okPic = Y.okPic && A.img[(T.prefix || '') + Y.okPic];
  const ok = el('button', { 'data-ends': 1, class: okPic ? 'picbtn' : null, 'aria-label': okPic ? (Y.ok || 'OK') : null, onclick: () => closeModal() },
    okPic ? el('img', { src: okPic, alt: '' }) : (Y.ok || 'OK'));
  const body = el('div', { class: 'conquered youlost' }, el('p', null, Y.text), pic ? el('img', { src: pic, alt: '' }) : null,
    el('div', { class: 'btns ' + (Y.align || 'right') }, ok));
  modal(Y.title != null ? Y.title : 'You lost', body, { cls: 'small', sticky: true, label: 'You lost', onClose: done });
}
// Is the name taken? NS.match 'munger': found anywhere in the kept names or
// the version's star names, a name inside another too, letter case counting
// (the Mac versions' Munger); '505': equal to a kept name, letter case aside,
// or found by Munger in the star names (5.0.5); 'kept': equal to a kept
// name, letter case aside (the Palm); left out: equal to a star
// name, a kept one or one of this galaxy, letter case aside
function starTaken(NS, id, n) {
  const base = HO.rules(G).starNames || HO.DATA.starNames || [], kept = keptStars(id), lc = (x) => String(x).toLowerCase();
  if (NS.match === 'munger') return base.concat(kept).some(x => String(x).includes(n));
  if (NS.match === '505') return kept.some(x => lc(x) === lc(n)) || base.some(x => String(x).includes(n));
  if (NS.match === 'kept') return kept.some(x => lc(x) === lc(n)); // the Palm (FUN_00075c40): the kept names only
  return base.concat(kept, G.stars.map(s => s.name)).some(x => lc(x) === lc(n));
}
// keep it: NS.add(list, name) (4.0.5's list of four), else at the end, the last NS.keep. No limit was found in the other versions (docs/online.md, "Named stars"); the remake keeps the last 100
const STARS_KEPT = 100;
function keepStar(NS, id, n) {
  let k = NS.add ? NS.add(keptStars(id), n) : keptStars(id).concat([n]); k = k.slice(-(NS.keep || STARS_KEPT));
  const a = starAsk = { id, name: n }, wait = (k) => setTimeout(() => { if (starAsk !== a || !k) return; if (document.querySelector('.scrim, .ios-gscrim, input[type=text]:focus')) wait(k - 1); else afterStar(null)(); }, 700); wait(60); // (a look's own window that has nothing to go on to: the Palm's)
  try { localStorage.setItem(starsKey(id), JSON.stringify(k)); } catch (x) {}
  shareName(id, 'stars', n); // the shared pool too, when signed in
}
// ----- who named a star, and the Named stars window (modern conveniences; Jake, 30 Dec 2026; docs/online.md, "Named stars") -----
// Who named it is kept by the version's pool in this browser ("ho5.starby.<pool>": { star in lower case: the name to show, '' for none }; a
// star not in it was never asked about) and, signed in, with the star in the shared pool, where only its poster may set it. A name is shown
// only where the player said so.
const byStoreKey = (pool) => 'ho5.starby.' + pool;
function starBys(pool) { try { const v = JSON.parse(localStorage.getItem(byStoreKey(pool)) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
function keepStarBy(pool, n, by) { const m = starBys(pool); m[n.toLowerCase()] = by; try { localStorage.setItem(byStoreKey(pool), JSON.stringify(m)); if (by) localStorage.setItem('ho5.starbylast', by); } catch (e) {} }
const starByAny = (pool, n) => { const lc = String(n).toLowerCase(), own = starBys(pool)[lc]; return typeof own === 'string' ? own : (sharedOn() && CLOUD.cachedBy(pool)[lc]) || ''; };
// the name last used, else the player's in this game, else the one New Game remembers
const lastBy = () => { let l = ''; try { l = localStorage.getItem('ho5.starbylast') || ''; if (!l && G && me()) l = me().name; if (!l) l = localStorage.getItem('ho5.name') || ''; } catch (e) {} return String(l).slice(0, 31); };
const starPools = () => { const o = {}; for (const id of Object.keys(HO.RULESETS)) if (nameKinds(id).includes('stars')) (o[namePool(id)] = o[namePool(id)] || []).push(id); return o; };
const poolLabel = (pool) => (FAMILY_NAMES[pool] ? 'Spaceward Ho! ' + FAMILY_NAMES[pool] : editionLabel(pool));
// is this star of the game one a player named? And its name for the map, with an asterisk
const starNamed = (s) => { if (!G || !s || !modern()) return false; const k = G.opts.starNamesKept; if (!Array.isArray(k) || !k.length) return false; const lc = s.name.toLowerCase(); return k.some(n => typeof n === 'string' && n.toLowerCase() === lc); };
const starByOf = (s) => { const pool = namePool(G.rules), lc = s.name.toLowerCase(), own = starBys(pool)[lc]; return typeof own === 'string' ? own : (G.opts.starNamesBy || {})[lc] || starByAny(pool, s.name); };
const starByText = (s) => { const by = starByOf(s); return by ? tl('Named by %s', by) : tl('Named by a player'); };
const starMarked = (s) => (starNamed(s) ? Object.create(s, { name: { value: s.name + '*', enumerable: true } }) : s); // (what a look draws on the map: the star itself but for its name)
// the asterisk after the selected planet's name, in any look that writes it as text: rest on it, tap it or press it
const starTold = new WeakMap();
function markPanelStar() {
  for (const m of document.querySelectorAll('.starby')) m.remove();
  const s = G && UI.sel != null && G.stars[UI.sel]; if (!starNamed(s)) return;
  const app = $('#app') || document.body, w = document.createTreeWalker(app, NodeFilter.SHOW_TEXT); let hit = null;
  for (let n; (n = w.nextNode());) if (n.data.trim() === s.name && !n.parentElement.closest('.scrim, #msg, #menubar, .barrow, .track, [role=slider], button, select, .dropdown') && n.parentElement.getClientRects().length) hit = n; // (the last in sight: the panel's or the box's, after the spending bar's)
  // (a finger can't rest on the map's asterisk, and some looks write the planet's name as a picture: there, the first tap on the star says it)
  if (!hit) { if (lastPointer === 'touch' && starTold.get(G) !== s.id + s.name) { starTold.set(G, s.id + s.name); if (starByOf(s)) toast(tl('“%s”: %s', s.name, starByText(s))); } return; }
  const say = (e) => { e.preventDefault(); e.stopPropagation(); toast(tl('“%s”: %s', s.name, starByText(s))); };
  hit.after(el('span', { class: 'starby', role: 'button', tabindex: 0, translate: 'no', title: starByText(s), 'aria-label': starByText(s), onclick: say, onpointerdown: (e) => e.stopPropagation(), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') say(e); } }, '*'));
}
// The star just named (keepStar), asked about once its own window is done: whose name to show with it. Only with modern conveniences on; else the first sign-in afterwards asks (starByCatchUp)
let starAsk = null;
const afterStar = (then) => () => { const a = starAsk; starAsk = null; if (a && G && modern()) askStarBy([{ pool: namePool(a.id), name: a.name }], then); else if (then) then(); };
// L: [{ pool, name, by }]: a tick and a name for each; Save keeps the answers (no tick: no name is shown), Not now keeps none
function askStarBy(L, then, later) {
  const one = L.length === 1, rows = L.map((x) => {
    const tick = el('input', { type: 'checkbox', checked: x.by ? 'checked' : false, 'aria-label': tl('Show a name with %s', x.name) });
    const inp = el('input', { type: 'text', maxlength: 31, value: x.by || lastBy(), autocomplete: 'off', 'aria-label': tl('Name to show with %s', x.name), oninput: () => { tick.checked = !!inp.value.trim(); } });
    return { x, tick, inp, row: el('tr', null, el('td', null, el('label', { class: 'chk' }, tick, el('span', { translate: 'no' }, x.name))), el('td', null, inp)) };
  });
  const all = el('input', { type: 'checkbox', onchange: () => rows.forEach((r) => { r.tick.checked = all.checked; }) });
  let saved = false;
  const save1 = () => {
    saved = true; let bad = false;
    const up = rows.map(({ x, tick, inp }) => {
      const by = tick.checked ? inp.value.trim().slice(0, 31) : ''; keepStarBy(x.pool, x.name, by); x.by = by;
      return CLOUD && cloudUser() ? nameSent.then(() => CLOUD.setNameBy(x.pool, 'stars', x.name, by)).then((v) => { if (v === 'refused') bad = true; }) : null;
    });
    Promise.all(up).then(() => { if (bad) toast('That name can’t be shown to other players: the decency filter stopped it.'); });
    closeModal(); if (G) { renderPanel(); draw(); }
  };
  const body = el('form', { class: 'starbyform', onsubmit: (e) => { e.preventDefault(); save1(); } },
    el('p', null, one ? 'You named a star. May the galaxies it turns up in say who named it?' : 'You have named these stars. May the galaxies they turn up in say who named them?'),
    one ? null : el('label', { class: 'chk' }, all, el('span', null, 'Show a name with all of them')),
    el('div', { class: 'starbybox' }, el('table', { class: 'ptable' }, el('thead', null, el('tr', null, el('th', null, 'Star'), el('th', null, 'Name to show'))), el('tbody', null, ...rows.map(r => r.row)))),
    el('p', { class: 'sub' }, cloudUser() ? 'Tick a star to show the name beside it. Everyone who meets the star can see it. You can change it later: Named stars… in the Ho! menu.' : 'Tick a star to show the name beside it. You can change it later: Named stars… in the Ho! menu.'),
    el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: closeModal }, 'Not now'), el('button', { type: 'submit' }, 'Save')));
  modal('Who named it?', body, { cls: 'small', sticky: true, onClose: () => { if (!saved && later) later(); if (then) then(); } });
}
// this account's and this browser's own stars: [{ pool, name, by (undefined: never asked) }]
function ownStars(server) {
  const out = new Map(), key = (p, n) => p + '\n' + n.toLowerCase();
  for (const [pool, ids] of Object.entries(starPools())) for (const id of ids) for (const name of keptStars(id)) out.set(key(pool, name), { pool, name, by: starBys(pool)[name.toLowerCase()], here: true });
  for (const x of server || []) { const k = key(x.pool, x.name), h = out.get(k); if (!h) out.set(k, { pool: x.pool, name: x.name, by: starBys(x.pool)[x.name.toLowerCase()] ?? x.by, online: x.by, up: true }); else { h.up = true; h.online = x.by; if (h.by === undefined) h.by = x.by; } }
  return [...out.values()];
}
// Signed in, at the title screen, once a day: the stars named before the game asked whose name to show (or with conveniences off) are asked about in one window; "Not now" isn't asked again for the same stars.
// An answer the pool doesn't have yet (given signed out, or while the rules from before were published) goes there now.
let starCatch = false;
function starByCatchUp() {
  const u = cloudUser(); if (!u || starCatch) return;
  const day = new Date().toISOString().slice(0, 10), dk = 'ho5.starbyday.' + u.uid; let was = null, no = [];
  try { was = localStorage.getItem(dk); no = JSON.parse(localStorage.getItem('ho5.starbyno') || '[]'); } catch (e) {}
  if (was === day) return; starCatch = true;
  CLOUD.myStars(Object.keys(starPools())).then((mine) => {
    try { localStorage.setItem(dk, day); } catch (e) {}
    const L = ownStars(mine);
    for (const x of L) { if (x.up && typeof x.by === 'string' && x.by !== x.online) CLOUD.setNameBy(x.pool, 'stars', x.name, x.by); if (typeof x.by === 'string' && starBys(x.pool)[x.name.toLowerCase()] === undefined) { const last = localStorage.getItem('ho5.starbylast'); keepStarBy(x.pool, x.name, x.by); if (last) localStorage.setItem('ho5.starbylast', last); } }
    const k = (x) => x.pool + '/' + x.name.toLowerCase(), ask = L.filter(x => x.by === undefined && !no.includes(k(x)));
    if (!ask.length) return;
    const show = (n) => { if (G || $('#titlescreen').hidden) { if (n < 1) return; } else if (!UI.modal) return askStarBy(ask, null, () => { try { localStorage.setItem('ho5.starbyno', JSON.stringify(no.concat(ask.map(k)))); } catch (e) {} }); if (n) setTimeout(() => show(n - 1), 1500); };
    show(40);
  }).catch(() => { starCatch = false; });
}
// The window (the Ho! menu): your own stars, then the other players', a version at a time
function openNamedStars(pool) {
  const P = starPools(), here = namePool(rulesId()); pool = P[pool] ? pool : P[here] ? here : '5';
  const box = el('div', { class: 'starbybox' }), extra = el('div', { class: 'btns' });
  const sel = el('select', { 'aria-label': 'Version', onchange: () => openNamedStars(sel.value) }, ...Object.keys(P).sort().map(p => el('option', { value: p, selected: p === pool ? 'selected' : false }, poolLabel(p))));
  const list = (L, none) => (L.length ? el('ul', { class: 'starlist' }, ...L.map(x => el('li', null, el('b', { translate: 'no' }, x.name), x.by ? el('span', { class: 'sub' }, ' ', tl('Named by %s', x.by)) : null))) : el('p', { class: 'sub' }, none));
  const w = modal('Named stars', el('div', { class: 'namedstars' }, el('p', { class: 'sub' }, 'Players who win a game, or reach a new rank, name a star. The names turn up in later galaxies of the same version, with an asterisk.'),
    el('label', null, el('span', null, 'Version'), ' ', sel), box, extra, el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'OK'))), { cls: 'mid' });
  const mineBtn = (L) => { if (L.length) extra.append(el('button', { class: 'quiet', onclick: () => askStarBy(L, () => openNamedStars(pool)) }, 'Names shown with my stars…')); };
  const local = ownStars().filter(x => x.pool === pool), fill = (own, others, note) => { box.innerHTML = ''; put(box, el('h4', null, 'Your stars'), list(own, 'None yet.'), el('h4', null, 'Other players’ stars'), others ? list(others, 'None yet.') : el('p', { class: 'sub' }, note)); };
  if (!CLOUD || !cloudUser()) { fill(local, null, 'Sign in (Account…, in the Ho! menu) to see the stars other players have named.'); mineBtn(local); return w; }
  fill(local, null, 'Looking them up…');
  CLOUD.listNames(pool, 'stars').then((L) => {
    if (!box.isConnected) return;
    const own = ownStars(L.filter(x => x.mine).map(x => ({ pool, name: x.name, by: x.by || undefined }))).filter(x => x.pool === pool), lc = new Set(own.map(x => x.name.toLowerCase()));
    fill(own, L.filter(x => !x.mine && !lc.has(x.name.toLowerCase()))); mineBtn(own);
  }, () => { if (box.isConnected) { fill(local, null, 'Couldn’t look them up. Check your connection and try again.'); mineBtn(local); } });
  CLOUD.blockedNames().then((B) => { if (B && extra.isConnected) extra.append(el('button', { class: 'quiet', onclick: () => openNamesAdmin(pool, 'stars') }, 'Shared names (admin)…')); });
  return w;
}
// An admin's window (firestore.rules: only an /admins/{uid} account's deletes are taken, whatever the page shows): every kind of name players share, as typed, past the decency filter
const ADMIN_KINDS = [['stars', 'Stars'], ['men', 'Players (men)'], ['women', 'Players (women)'], ...['scout', 'fighter', 'dread', 'colony', 'tanker', 'satellite', 'bio', 'decoy'].map(c => ['ships-' + c, `Ship types (${c})`]), ['fame', 'Hall of Fame'], ['shame', 'Hall of Shame'], ['blocked', 'Blocked names'], ['reports', 'Bug reports waiting']];
function openNamesAdmin(pool, kind) {
  const pools = {}; for (const id of Object.keys(HO.RULESETS)) (pools[namePool(id)] = pools[namePool(id)] || []).push(id);
  const pick = (opts, at, go) => { const s = el('select', { onchange: () => go(s.value) }, ...opts.map(([v, t]) => el('option', { value: v, selected: v === at ? 'selected' : false }, t))); return s; };
  const box = el('div', { class: 'starbybox' }, el('p', { class: 'sub' }, 'Looking them up…')), again = () => openNamesAdmin(pool, kind), hall = kind === 'fame' || kind === 'shame';
  modal('Shared names (admin)', el('div', { class: 'namedstars' },
    el('p', null, pick(Object.keys(pools).sort().map(p => [p, poolLabel(p)]), pool, v => openNamesAdmin(v, kind)), ' ', pick(ADMIN_KINDS, kind, v => openNamesAdmin(pool, v))), box,
    el('div', { class: 'btns right' }, el('button', { class: 'quiet', onclick: () => openNamedStars(pool) }, 'Back'), el('button', { onclick: closeModal }, 'OK'))), { cls: 'mid' });
  const fail = (e) => { toast(CLOUD.errorText(e)); again(); };
  const get = kind === 'reports' ? CLOUD.listReports() : kind === 'blocked' ? CLOUD.blockedNames().then(B => (B || []).slice().sort().map(name => ({ name })))
    : hall ? Promise.all(pools[pool].filter(id => HO.RULESETS[id].hall || familyOf(id) === 'remake' || familyOf(id) === 'claude').map(id => CLOUD.listHall(id, kind).then(L => L.map(x => Object.assign(x, { rules: id }))))).then(L => L.flat())
      : CLOUD.listNames(pool, kind, true);
  get.then((L) => {
    if (!box.isConnected) return; box.innerHTML = '';
    if (!L.length) { box.append(el('p', { class: 'sub' }, 'None yet.')); return; }
    box.append(el('table', { class: 'ptable' }, el('tbody', null, ...L.map(x => el('tr', null, el('td', { translate: 'no' }, x.name), el('td', { class: 'sub' }, x.by ? tl('Named by %s', x.by) : x.said || ''),
      el('td', null, kind === 'reports' ? [el('button', { class: 'quiet', onclick: () => navigator.clipboard.writeText(`${x.name}\n\n${x.said}\n\n${x.facts}`).then(() => toast('Copied.'), () => toast('It couldn’t be copied.')) }, 'Copy'), ' ', el('button', { class: 'quiet', onclick: () => confirmBox('Delete this report?', () => CLOUD.deleteReport(x.id).then(again, fail), 'careful') }, 'Delete…')]
        : kind === 'blocked' ? el('button', { class: 'quiet', onclick: () => CLOUD.setBlocked(x.name, false).then(again, fail) }, 'Allow again')
        : [x.by ? el('button', { class: 'quiet', onclick: () => ask(x, true) }, 'Hide who named it…') : null, ' ', el('button', { class: 'quiet', onclick: () => ask(x) }, 'Delete…')]))))));
  }, (e) => { if (box.isConnected) { box.innerHTML = ''; box.append(el('p', { class: 'sub' }, CLOUD.errorText(e))); } });
  // asked first, with Cancel in hand; the name may be blocked with it
  const ask = (x, byOnly) => {
    const what = byOnly ? x.by : x.name, block = el('input', { type: 'checkbox', checked: hall ? false : 'checked' }), no = el('button', { class: 'quiet', onclick: again }, 'Cancel');
    const go = () => {
      const did = byOnly ? CLOUD.clearNameBy(pool, kind, x.name) : hall ? CLOUD.deleteHall(x.rules, x.id) : CLOUD.deleteName(pool, kind, x.name);
      (block.checked ? CLOUD.setBlocked(what, true) : Promise.resolve()).then(() => did).then(() => {
        if (!byOnly && kind === 'stars') for (const id of pools[pool]) { const k = keptStars(id), j = k.filter(n => n.toLowerCase() !== x.name.toLowerCase()); if (j.length !== k.length) try { localStorage.setItem(starsKey(id), JSON.stringify(j)); } catch (e) {} } // (and from this computer's own list)
        toast(tl(byOnly ? '“%s” is no longer shown.' : '“%s” is deleted.', what)); again();
      }).catch(fail);
    };
    modal(byOnly ? 'Hide who named it' : 'Delete a name', el('div', null, el('p', null, tl(byOnly ? 'Stop showing “%s” with this star, for everyone?' : 'Delete “%s” for everyone? This can’t be undone.', what)),
      el('p', { class: 'sub' }, 'Other browsers may keep it for up to a day, and games that already have it keep it.'),
      el('label', { class: 'chk' }, block, el('span', null, 'Block it too, so nobody can add it again')),
      el('div', { class: 'btns right' }, no, el('button', { onclick: go }, byOnly ? 'Hide' : 'Delete'))), { cls: 'small', sticky: true });
    no.focus();
  };
}
function openNameStar(done, cancelled) {
  const NS = HO.rules(G).nameAStar, id = G.rules; if (!NS) return;
  const done0 = done; done = afterStar(done0);
  const inp = el('input', { name: 'star', maxlength: NS.max || 7, autocomplete: 'off', 'aria-label': 'Star name' });
  const err = el('p', { class: 'note', role: 'alert' });
  const finish = () => { closeModal(); done(); };
  const f = el('form', { class: 'newgame namestar', onsubmit: (e) => {
    e.preventDefault();
    const n = inp.value.trim().slice(0, NS.max || 7);
    if (!n) { inp.focus(); return; }
    // NS.min: a shorter name names no star (the Mac versions)
    // (NS.free: a version whose window checks nothing, Windows 4.0.5's: any name of a letter or more is kept, taken or not)
    const free = NS.free && NS.free(G);
    if (!free && NS.min && n.length < NS.min) { finish(); return; }
    // (T.starTaken(words, again): the skin's own alert once the window is shut, and the window again, empty, as the Macs' NameAStar does it)
    if (!free && starTaken(NS, id, n)) { if (T.starTaken) { closeModal(); if (T.starTaken(NS.taken.replace('%s', n), () => openNameStar(done0, cancelled))) return; openNameStar(done0, cancelled); return; } if (!(T.notice && T.notice(NS.taken.replace('%s', n), null, true))) { err.textContent = NS.taken.replace('%s', n); Sound.play(4000); } inp.select(); return; }
    keepStar(NS, id, n);
    // (NS.fixedNote: the version kept no names, and the remake says it does: the Amiga's)
    // (UIL.t fills the template in the language: a string that opens with “%s” can't be taken apart afterwards)
    toast(UIL.t(NS.fixedNote || (NS.use ? '“%s” will be among the stars of your next galaxies.' : '“%s” has been kept.'), n));
    finish();
  } }, el('p', null, NS.text), NS.rule ? el('p', null, NS.rule) : null, el('label', null, el('span', null, NS.label || 'Star name'), inp), NS.hint ? el('p', { class: 'note' }, NS.hint) : null, err,
    el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: () => { if (cancelled) cancelled(); finish(); } }, NS.cancel || 'Cancel'), el('button', { type: 'submit' }, NS.ok || 'OK')));
  // (T.nameStarLayout(form, { NS, inp, err }): a skin lays the window out as its version's dialog, in the same form; true: no title)
  const lay = T.nameStarLayout && T.nameStarLayout(f, { NS, inp, err }); // (a string: the window's class, in place of 'small')
  if (lay) { modal('', f, { cls: typeof lay === 'string' ? lay : 'small', sticky: true, label: NS.title || 'Name a Star' }); return; }
  modal(NS.title || 'Name a Star', f, { cls: 'small', sticky: true });
}
// Force End Turn (rs.forceEndTurn, Mac 2.0.1): with several players, marks
// every player done after asking (box 3210), and the turn is played
function forceEndTurn() {
  if (!G || G.over || !hotSeat()) return;
  const FE = HO.rules(G).forceEndTurn; if (!FE) return;
  const all = seatOrder(), left = all.filter(p => p.id !== ME && !(G.done || []).includes(p.id));
  if (!left.length) { doEndTurn(); return; }
  const t = FE.ask.replace('%s', me().name).replace('%s', String(left.length)).replace('%s', String(all.length));
  if (skinWindow('forceend', t, () => { G.done = all.map(p => p.id).filter(i => i !== ME); doEndTurn(); })) return;
  const w = modal('Force End Turn', el('div', null, ...t.split('\n\n').map(x => el('p', null, x)), el('div', { class: 'btns right' },
    el('button', { class: 'quiet', onclick: closeModal }, 'Wait'),
    el('button', { onclick: () => { closeModal(); G.done = all.map(p => p.id).filter(i => i !== ME); doEndTurn(); } }, 'Force End Turn'))), { cls: 'small' });
  return w;
}
// Too far to go straight there: hop through your (or your allies') colonies,
// refuelling at each, the shortest way (a "Plan route…" made for you; the
// DOS 2.0 game routed fleets like this by itself). Off in Preferences.
function findRoute(f, tgt) {
  const max = HO.fleetMaxRange(G, f);
  if (!(max > 0)) return null;
  // (rs.routeBuddies, 5.0.5, Palm, iOS and Android: by your best buddies' and not a plain ally's, as their own route finder has it: part of what the two pacts are, Jake, 31 Dec 2026)
  // (rs.routeStop(G, player, star), 3.0.1 and 4.0.5: whether the program's own finder may stop there: Crossover 69)
  const RS = HO.rules(G), pact = RS.routeBuddies ? HO.isBuddy : HO.isAllied, fuelAt = RS.routeStop ? (sid) => RS.routeStop(G, ME, sid) : (sid) => { const o = G.stars[sid].owner; return o === ME || (o >= 0 && pact(G, o, ME)); };
  const nodes = G.stars.filter(st => fuelAt(st.id) || st.id === tgt).map(st => st.id);
  const dist = { [f.star]: 0 }, prev = {}, done = new Set();
  for (;;) {
    let u = null;
    for (const k in dist) if (!done.has(+k) && (u == null || dist[k] < dist[u])) u = +k;
    if (u == null) return null;
    if (u === tgt) break;
    done.add(u);
    if (u !== f.star && !fuelAt(u)) continue;
    const reach = u === f.star ? f.fuel : max;
    for (const v of nodes) {
      if (done.has(v) || v === u) continue;
      const d = HO.starDist(G, u, v);
      if (d > reach + 1e-9) continue;
      if (dist[v] == null || dist[u] + d < dist[v] - 1e-9) { dist[v] = dist[u] + d; prev[v] = u; }
    }
  }
  const path = [];
  for (let v = tgt; v !== f.star; v = prev[v]) path.unshift(v);
  return path;
}
// why a fleet can't go, in plain words
function outOfRange(f, tgt) {
  const d = HO.starDist(G, f.star, tgt), max = HO.fleetMaxRange(G, f), name = G.stars[tgt].name;
  const here = G.stars[f.star], fuelHere = here.owner === ME || (here.owner >= 0 && HO.isAllied(G, here.owner, ME));
  let t = `${name} is ${HO.plainNum(d)} away, but this fleet has only ${HO.plainNum(f.fuel)} fuel.`;
  if (d <= max && fuelHere) t += ' It will be refuelled here by next turn; try again then.';
  else if (d <= max) t += ' Fleets refuel only at your own (or your allies’) colonies.';
  else if (HO.feature(G, 'waypoints')) t += ` Its full range is ${max}, and fleets refuel only at your own (or your allies’) colonies, so it needs one of your colonies within reach on the way. Settle one, or research more Range.`;
  else t += ` Its full range is ${max}; research more Range to go farther.`;
  return t;
}
function autoRoute(f, tgt) {
  if (!modern() || !HO.feature(G, 'waypoints') || f.sat) return false;
  const path = findRoute(f, tgt);
  if (!path || !HO.orderPath(G, f, path)) return false;
  toast(`${G.stars[tgt].name} is too far to fly straight there, so this fleet will go by way of ${path.slice(0, -1).map(i => G.stars[i].name).join(', ')}, refuelling on the way.`);
  return true;
}
function openPrefs() {
  const PW = G && HO.rules(G).prefsWindow;
  if (PW) return PW.style === 'ios' ? prefsIOS(PW) : PW.style === 'palm' ? prefsPalm(PW) : prefs505(PW);
  const box = (k, label) => el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: (k === 'review' ? prefReview() : Prefs[k]) ? 'checked' : false, onchange: (e) => { Prefs[k] = e.target.checked; savePrefs(); renderPanel(); } }), el('span', null, label));
  // hints: only for a version that had them (rs.hints false: none between
  // turns); °C: fixed on for a version that showed only °C (rs.celsius)
  const hints = !G || HO.rules(G).hints !== false;
  const O = verOpts();
  modal('Preferences', el('div', { class: 'prefs' }, O ? verPrefs(O, box) : null, O ? null : box('important', 'Show only the most important messages'), O ? null : box('review', 'Review battles as they happen'),
    hints ? box('hints', 'Give helpful game play hints') : null,
    tempChoice(),
    G ? el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: modern() ? 'checked' : false, onchange: (e) => setModern(e.target.checked) }),
      el('span', null, 'Modern conveniences in this game (automatic routes, the map follows the news and written reports)')) : null,
    sizeChoice(), // (Interface size: the iOS and Android skins, with modern conveniences on; this window had left it out)
    lookOptions('prefs'), // (a skin's look options: the DOS skin's Windows 3.1 colours)
    box('tips', 'Help tips, with modern conveniences: the manual’s help when the pointer rests on something'),
    autoPlayWhere() === 'prefs' ? prefsAutoPlay() : null), { cls: 'small' });
}
// 5.0.5's Preferences window (PPob 139, rs.prefsWindow) in its own words, with
// its controls and order; Cancel keeps everything as it was, OK applies. The
// remake's own options are below the line. Wired: Show Event Messages (off:
// the reports wait in the Report window), Only The Most Important Ones, Review
// Battles, hints, Battle Review Speed (the battle's pace), Player Sex (your
// hat), Celsius. Kept as chosen with nothing yet to act on: Best Buddies
// explore (no such report), Sound (the remake's sound switch), Vocalize Chat Keywords (no keyword sounds); and
// AutoSave Each Turn, always on (the browser keeps the game after every move).
function prefs505(W) {
  const celsius0 = ownCelsius();
  const D = { showMsgs: Prefs.showMsgs !== false, important: !!Prefs.important, review: prefReview(), hints: !!Prefs.hints, buddyStars: Prefs.buddyStars !== false, sound: !!Sound.on,
    speed: Prefs.reviewSpeed != null ? Prefs.reviewSpeed : W.def, female: !!me().female, celsius: ownCelsius(), vocal: Prefs.vocal !== false };
  const chk = (k, label, extra) => el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: D[k] ? 'checked' : false, ...(extra || {}), onchange: (e) => { D[k] = e.target.checked; if (k === 'showMsgs' || k === 'sound') sync(); } }), el('span', null, label));
  const vcl = chk('vocal', W.vocal), imp = chk('important', W.important), rev = chk('review', W.review), hnt = chk('hints', W.hints), bud = chk('buddyStars', W.buddies);
  const sync = () => { for (const l of [imp, rev, hnt, bud]) l.querySelector('input').disabled = !D.showMsgs; vcl.querySelector('input').disabled = !D.sound; };
  const speed = el('input', { type: 'range', min: W.range[0], max: W.range[1], step: 1, value: D.speed, 'aria-label': W.speed.replace(/:$/, ''), oninput: (e) => { D.speed = +e.target.value; } });
  const sex = el('select', { 'aria-label': W.sex.replace(/:$/, ''), onchange: (e) => { D.female = e.target.value === '1'; } },
    ...W.sexes.map((t, i) => el('option', { value: String(i), selected: (i === 1) === D.female ? 'selected' : false }, t)));
  const showBox = el('fieldset', { class: 'opts prefs5' }, el('legend', null, chk('showMsgs', W.show)), imp, rev, hnt, bud);
  sync();
  const ok = () => {
    Prefs.showMsgs = D.showMsgs; Prefs.important = D.important; Prefs.review = D.review; Prefs.hints = D.hints; Prefs.buddyStars = D.buddyStars;
    if (W.drift && !HO.fixed(G, 'speedDrift')) D.speed = Math.max(-1, D.speed - 1); // (the program's slip: a step slower with every OK)
    Prefs.reviewSpeed = D.speed === W.def ? null : D.speed; setOwnCelsius(D.celsius, celsius0); Prefs.vocal = D.vocal; Sound.on = D.sound;
    if (me().female !== D.female) { me().female = D.female; save(); }
    savePrefs(); closeModal(); renderPanel(); draw();
  };
  const remake = [
    el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: modern() ? 'checked' : false, onchange: (e) => setModern(e.target.checked) }), el('span', null, 'Modern conveniences in this game (automatic routes, the map follows the news and written reports)')),
    sizeChoice(), // (Interface size: the iOS and Android skins, with modern conveniences on)
    lookOptions('prefs'),
    el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: Prefs.tips ? 'checked' : false, onchange: (e) => { Prefs.tips = e.target.checked; savePrefs(); } }), el('span', null, 'Help tips, with modern conveniences: the manual’s help when the pointer rests on something')),
    tempChoice(),
    autoPlayWhere() === 'prefs' ? prefsAutoPlay() : null];
  modal(W.title, el('div', { class: 'prefs' },
    showBox,
    el('div', { class: 'speedrow' }, el('span', null, W.speed), el('div', { class: 'slider' }, el('span', null, W.slow), speed, el('span', null, W.fast))),
    el('label', { class: 'sexrow' }, el('span', null, W.sex), ' ', sex),
    chk('celsius', W.celsius),
    el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: 'checked', disabled: true }), el('span', null, W.autosave)),
    el('fieldset', { class: 'opts prefs5' }, el('legend', null, chk('sound', W.sound)), vcl),
    el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: closeModal }, W.cancel), el('button', { type: 'button', onclick: ok }, W.ok)),
    el('hr', { class: 'ngline' }),
    el('fieldset', { class: 'opts' }, el('legend', null, 'Remake options'), ...remake)), { cls: 'small' });
}
// The temperature unit: "As the original" (each version as released), °C or °F (Prefs.temp, HO.tempPref).
// A choice shows at once: the panels and lists are drawn again, and the reports say it as they are read.
function tempChoice() {
  const s = el('select', { 'aria-label': 'Temperatures', onchange: (e) => { Prefs.temp = e.target.value || null; savePrefs(); if (G) { renderPanel(); draw(); } } },
    ...[['', 'As the original'], ['C', '°C (Celsius)'], ['F', '°F (Fahrenheit)']].map(([v, t]) => el('option', { value: v, selected: (Prefs.temp || '') === v ? 'selected' : false }, t)));
  return el('label', { class: 'tempchoice' }, el('span', null, 'Temperatures'), ' ', s);
}
function openTemperature() {
  if (skinWindow('temps')) return;
  modal('Temperatures', el('div', { class: 'about' },
    el('p', null, 'The unit temperatures are shown in, everywhere in the game: the planet panel, the lists and the reports. “As the original” shows each version as it was released (°F in most, °C in 1.2 and the Amiga; the version’s own Preferences window, where it has one, still says °C or °F). The other two always show that unit; where the version had its own way of working out °C, it is used. This is yours, for every game.'),
    tempChoice(),
    el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'OK'))), { cls: 'mid' });
}
// Interface size (a modern convenience of a skin that scales to the window, T.interfaceSize: the iOS and Android skins): the share of the window the interface takes, kept for this viewer in the browser;
// shown, and in effect, only with the game's modern conveniences on
function sizeChoice() {
  const S = T.interfaceSize; if (!S || !modern()) return null;
  const cur = S.get(), vals = S.values.includes(cur) ? S.values : S.values.concat(cur).sort((a, b) => a - b);
  const s = el('select', { 'aria-label': 'Interface size', 'data-remake': 'size', onchange: (e) => { S.set(parseFloat(e.target.value)); } },
    ...vals.map(v => el('option', { value: String(v), selected: v === cur ? 'selected' : false }, `${Math.round(v * 100)}%`)));
  return el('label', { class: 'tempchoice' }, el('span', null, 'Interface size'), ' ', s);
}
// The remake's own options, under the line in each ruleset's Preferences window
// (`sound`: the window has its own Sound control)
function remakeOptions(sound) {
  const chk = (on, fn, label) => el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: on ? 'checked' : false, onchange: fn }), el('span', null, label));
  return [el('hr', { class: 'ngline' }), el('fieldset', { class: 'opts' }, el('legend', null, 'Remake options'),
    sound ? null : chk(Sound.on, (e) => { Sound.on = e.target.checked; savePrefs(); }, 'Sound effects'),
    chk(modern(), (e) => setModern(e.target.checked), 'Modern conveniences in this game (automatic routes, the map follows the news and written reports)'),
    sizeChoice(),
    lookOptions('prefs'),
    chk(Prefs.tips, (e) => { Prefs.tips = e.target.checked; savePrefs(); }, 'Help tips, with modern conveniences: the manual’s help when the pointer rests on something'),
    tempChoice(),
    autoPlayWhere() === 'prefs' ? prefsAutoPlay() : null)];
}
// iOS 1.2.9's and Android 1.2.8's Preferences screen (PreferencesLayer
// initDialog 0x1000a6a4c; rs.prefsWindow style 'ios'): eight rows, each a label
// and a switch with the words of its state beside it (Event Messages Show or
// Hide, Messages Only Important or All, Battles Review or Skip, Hints, Best
// Buddies, Temp: ºF or ºC, Sound, Gender Male or Female), then the slider
// "Review Battle Speed:" (Slow to Fast), OK and Cancel. With Event Messages on
// Hide the four rows under it (Messages to Best Buddies) are hidden. OK applies;
// Cancel leaves everything as it was. Wired: Event Messages (Hide: the reports
// wait in the Report window), Messages, Battles, Hints, Temp, Sound (the
// remake's sound switch), Gender (your hat), the speed (the battle's pace, 10
// the remake's). Kept with nothing yet to act on: Best Buddies (no such report).
function prefsIOS(W) {
  const D0 = { celsius: ownCelsius() };
  const D = { show: Prefs.showMsgs !== false, important: !!Prefs.important, review: prefReview(), hints: !!Prefs.hints, buddies: Prefs.buddyStars !== false,
    celsius: ownCelsius(), sound: !!Sound.on, male: !me().female, speed: Prefs.reviewSpeed != null ? Prefs.reviewSpeed : W.def };
  const rows = {}, sync = () => { for (const k of ['important', 'review', 'hints', 'buddies']) rows[k].hidden = !D.show; };
  const row = ([k, label, on, off]) => {
    const txt = el('span', { class: 'choice' }, D[k] ? on : off);
    rows[k] = el('label', { class: 'chk switchrow', 'data-pref': k }, el('span', null, label), txt,
      el('input', { type: 'checkbox', class: 'switch', role: 'switch', checked: D[k] ? 'checked' : false, onchange: (e) => { D[k] = e.target.checked; txt.textContent = UIL.t(D[k] ? on : off); if (k === 'show') sync(); } }));
    return rows[k];
  };
  const list = W.rows.map(row);
  // OK and Cancel are the check mark and the X, as on Give Money/Metal
  const okBtn = W.okPic && A.img[(T.prefix || '') + W.okPic], noBtn = W.cancelPic && A.img[(T.prefix || '') + W.cancelPic];
  const pb = (img, text, attrs) => el('button', Object.assign({ class: img ? 'picbtn' : null, 'aria-label': img ? text : null }, attrs), img ? el('img', { src: img, alt: '' }) : text);
  sync();
  const speed = el('input', { type: 'range', min: W.range[0], max: W.range[1], step: 1, value: D.speed, 'aria-label': W.speed.replace(/:$/, ''), oninput: (e) => { D.speed = +e.target.value; } });
  const ok = () => {
    Prefs.showMsgs = D.show; Prefs.important = D.important; Prefs.review = D.review; Prefs.hints = D.hints; Prefs.buddyStars = D.buddies;
    setOwnCelsius(D.celsius, D0.celsius); Sound.on = D.sound; Prefs.reviewSpeed = D.speed === W.def ? null : D.speed;
    if (me().female === D.male) { me().female = !D.male; save(); }
    savePrefs(); closeModal(); renderPanel(); draw();
  };
  // the iOS skin's own window (PreferencesLayer): the switches in D, the check calls ok; the remake's own options are a separate window
  if (skinWindow('prefs', { D, W, ok, options: () => modal('Remake options', el('div', { class: 'prefs' }, ...remakeOptions(true)), { cls: 'small' }) })) return;
  modal(W.title, el('div', { class: 'prefs prefs-ios' }, ...list,
    el('div', { class: 'speedrow' }, el('span', null, W.speed), el('div', { class: 'slider' }, el('span', null, W.slow), speed, el('span', null, W.fast))),
    el('div', { class: 'btns right' }, pb(noBtn, W.cancel, { type: 'button', class: noBtn ? 'picbtn' : 'quiet', onclick: closeModal }), pb(okBtn, W.ok, { type: 'button', onclick: ok })),
    ...remakeOptions(true)), { cls: 'small' });
}
// The Palm's Preferences form (tFRM 3200, FUN_00070a86 and FUN_00070d06;
// rs.prefsWindow style 'palm'): Player Sex (a pop-up, Female then Male), Money
// in € not $, Temp in °C not °F, Jump To History, Give Helpful Hints, Show Best
// Buddies Stars, Enable Auto-Zoom, Disable Auto-Off, then Sound, Cancel and OK on
// the bottom line. OK keeps it all. Wired: Sex (your hat), Money in € (the sign of
// every sum, HO.currency; FUN_0002c510, FUN_0002c664, FUN_0002c8f4 and the $ button's
// label, +0x2e6), Temp, Hints, Sound
// (the remake's sound switch; this skin is silent). Kept with nothing yet to act
// on: Jump To History, Best Buddies Stars, Auto-Zoom, Disable Auto-Off.
function prefsPalm(W) {
  const celsius0 = ownCelsius();
  const D = { female: !!me().female, euro: HO.currency(G) === '€', celsius: ownCelsius(), history: Prefs.jumpHistory !== false, hints: !!Prefs.hints,
    buddies: Prefs.buddyStars !== false, zoom: !!Prefs.autoZoom, autooff: !!Prefs.autoOff, sound: !!Sound.on };
  const chk = (k, label) => el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: D[k] ? 'checked' : false, onchange: (e) => { D[k] = e.target.checked; } }), el('span', null, label));
  const euro0 = D.euro;
  const sex = el('select', { 'aria-label': W.sex.replace(/:$/, ''), onchange: (e) => { D.female = e.target.value === '0'; } },
    ...W.sexes.map((t, i) => el('option', { value: String(i), selected: (i === 0) === D.female ? 'selected' : false }, t)));
  const ok = () => {
    // (the sign once chosen; left alone, the version's own: "$", the French of iOS's "€")
    if (D.euro !== euro0) { Prefs.euroSign = D.euro; HO.prefs.euro = D.euro; }
    setOwnCelsius(D.celsius, celsius0); Prefs.jumpHistory = D.history; Prefs.hints = D.hints; Prefs.buddyStars = D.buddies; Prefs.autoZoom = D.zoom; Prefs.autoOff = D.autooff;
    Sound.on = D.sound;
    if (me().female !== D.female) { me().female = D.female; save(); }
    savePrefs(); closeModal(); renderPanel(); draw();
  };
  modal(W.title, el('div', { class: 'prefs prefs-palm' },
    el('label', { class: 'sexrow' }, el('span', null, W.sex), ' ', sex),
    chk('euro', W.euro), chk('celsius', W.celsius), chk('history', W.history), chk('hints', W.hints), chk('buddies', W.buddies), chk('zoom', W.zoom), chk('autooff', W.autooff),
    el('div', { class: 'btns' }, chk('sound', W.sound), el('button', { type: 'button', class: 'quiet', onclick: closeModal }, W.cancel), el('button', { type: 'button', onclick: ok }, W.ok)),
    ...remakeOptions(true)), { cls: 'small' });
}
// The version's own Options menu items (rs.options, 1.2 and 2.0), in its
// words: Show Event Messages, Review Announced Battles, the battle speed
// (Fast to Slow, fully animated battles) and 2.0's polling time
const spendLabel = () => { const w = G && HO.rules(G).spendWarnings; return w && w[(G.opts && G.opts.lang) || HO.ownLanguage(HO.ownRules(G))]; };
function verPrefs(O, box) {
  const slider = (C, k, extra) => {
    const out = el('span', { class: 'note' });
    const show = (v) => { out.textContent = C.unit ? `${v} ${C.unit}` : ''; };
    const inp = el('input', { type: 'range', min: C.min, max: C.max, step: 1, value: optVal(C, k), 'aria-label': C.title.replace(/:$/, ''),
      oninput: (e) => show(+e.target.value), onchange: (e) => { Prefs[k] = +e.target.value; savePrefs(); } });
    show(optVal(C, k));
    return el('fieldset', { class: 'opts', title: extra || null }, el('legend', null, C.title),
      el('div', { class: 'slider' }, el('span', null, C.fast), inp, el('span', null, C.slow)), out, C.note ? el('p', { class: 'note' }, C.note) : null,
      C.full ? el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: Prefs.fullAnim !== false ? 'checked' : false, onchange: (e) => { Prefs.fullAnim = e.target.checked; savePrefs(); } }), el('span', null, C.full)) : null);
  };
  return el('div', null,
    O.showMessages ? box('showMsgs', O.showMessages) : null,
    O.reviewBattles ? box('review', O.reviewBattles) : null,
    // (1.2's Options "Alerter sur dépenses", setup +0x4c: the warnings of BuildNewShips about money with no ships queued or no metal)
    spendLabel() && G ? el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: G.opts.overspendWarnings !== false ? 'checked' : false, onchange: (e) => { G.opts.overspendWarnings = e.target.checked; save(); } }), el('span', null, spendLabel())) : null,
    O.battleSpeed ? slider(O.battleSpeed, 'battleSpeed') : null,
    O.poll ? slider(O.poll, 'poll', 'Kept as the original had it; the remake has no players on other machines, so nothing polls.') : null);
}
// The Report Window (rs.options.reports, 1.2 and 2.0): this turn's reports,
// where they are when Show Event Messages is off; clicking one goes to its
// star, or reviews its battle
// a report's picture as the bubble shows it (1.2's report window draws it beside each row: DrawMessage @130652)
function msgIconEl(m) {
  const look = originalLook(m);
  let icon = look ? look.icon : m.icon;
  if (T.messageLook) { const t = T.messageLook(m, { icon, sound: null }, { G, ME, starLook }); if (t) icon = t.icon; }
  const im = icon && IMG[icon];
  return im && im.src ? el('img', { src: im.src, alt: '', width: 32, height: 32, class: 'ricon' }) : el('span');
}
// what a report does when it is picked from the list (1.2's ClickInReportWindow: its star selected and centred, DoMessageAction)
function reportAction(m) {
  const tap = () => { if (T.reportTap) { const lk = originalLook(m); T.reportTap(m, lk ? lk.id : null, lk); } }, after = T.soundAfterBox && (winReport(m) && (winPending() || youWonWords()) || lostReport(m)) ? tap : null;
  if (!after) tap();
  // (T.reportSelects, -[MessageNode doReportAction:game:] 0x1000137cc: a report with a star selects and shows it first, a battle's too)
  if (T.reportSelects && m.star != null && G.stars[m.star]) { UI.sel = m.star; UI.selFleet = null; centerOn(m.star); renderPanel(); draw(); }
  if (winReport(m) && winPending()) { openWinWindows(() => { renderMsg(); if (after) after(); }); return; }
  if (winReport(m) && youWonWords()) { openYouWon(after); return; }
  if (lostReport(m)) { openYouLost(after); return; }
  if (m.battle) { openBattle(m.battle); return; }
  // (5.0.5's FUN_10060580, report 1099 "The amount of energy emanating from %s suggests a big battle just took place.": clicked, it says
  // STR# 6004 #29, "Sorry, but you have no detailed information about the battle. All you know was that it was big.")
  if (originalLook(m) && originalLook(m).id === 1099 && (HO.DATA.alerts || [])[28]) { programNote(HO.say(G, HO.DATA.alerts[28])); return; }
  if (radicalReport(m) && (HO.rules(G).radicalHand || {}).announce && !G.over) { openRadicalHand(); return; } // (4.0.5's FUN_00470dec case 0x461: a click on the report opens the radical window)
  if (m.star != null) { UI.sel = m.star; centerOn(m.star); renderPanel(); draw(); }
}
function openReports() {
  if (!G) return;
  if (skinWindow('reports')) return;
  const O = verOpts() || {};
  // (rs.reportHistory: 1.2's report window lists the last 50 reports of all the years, scrolled to the current year's first)
  const old = HO.rules(G).reportHistory ? (me().reportLog || []) : [], ms = old.concat(me().inbox || []);
  const rows = ms.map((m, i) => el('li', { class: 'click', 'data-now': i === old.length ? '1' : null, tabindex: 0, onclick: () => {
    closeModal();
    reportAction(m);
  } }, ...(HO.rules(G).reportHistory ? [msgIconEl(m)] : []), degText(HO.say(G, m.text))));
  modal(O.reports || 'Reports', ms.length ? el('ul', { class: 'reports' }, ...rows) : el('p', null, 'No reports this turn.'), { cls: 'mid' });
  if (old.length) { const now = document.querySelector('ul.reports li[data-now]'); if (now && now.scrollIntoView) now.scrollIntoView({ block: 'start' }); }
}
// 5.0.5's Preferences hold the auto play settings (FUN_1005ec40)
function prefsAutoPlay() {
  const s = autoPlaySliders();
  s.box.addEventListener('change', () => s.apply());
  return el('fieldset', { class: 'opts' }, el('legend', null, 'Auto play'), s.box);
}

// A version whose rules have a thing but whose players had no command for it:
// rs.surrenderCommand and rs.chatCommand false (iOS 1.2.9: no Surrender and no
// Send Message, though the computers still send messages): the Galaxy menu
// leaves the command out. Left out: the command shows with its feature.
const COMMAND_FLAGS = { surrender: 'surrenderCommand', chat: 'chatCommand' };
const commandShown = (feat) => !!G && HO.feature(G, feat) && HO.rules(G)[COMMAND_FLAGS[feat]] !== false;
// rs.menuDimmed { before, items }: Galaxy commands the version dims in its first year ('alliances', 'give',
// 'surrender', 'chat'; 3.0.1's SetMenuItems), shown dimmed and not opened
const menuDim = (k) => { const D = G && HO.rules(G).menuDimmed; return !!(D && G.year < D.before && D.items.includes(k)); };
// ----- the Ho menu: this version, skin, sounds, modern conveniences -----
// Each version plays as it was released; the conveniences a player may add
// are choices here, and can be changed in the middle of a game.
// (what they are, one to a line: New Game lists them folded under its check box, as it does the patch's fixes; Jake, 26 Dec 2026)
const MODERN_TEXT = [
  'Automatic routes',
  'Fleet route lines kept on the map after you let go',
  'The map follows the news',
  'Written battle reports',
  'A Why? button on the spending warnings',
  'Game Info in the DOS and Windows 3.1 Window menu',
  'Answering a question by typing yes or no',
  'Playing a game on by another version’s rules',
  'The page darkened behind a window',
  'No name or password asked for when a game is opened or passed on',
  'Smooth zoom: the map glides between its zoom steps, and a trackpad or a pinch zooms freely',
  'In the games with map scroll bars, dragging the map with the mouse and the wheel zoom',
  'The iOS and Android fleets list scrolled by the mouse wheel or a trackpad',
  'A New type… button in the Amiga’s Ship Building window',
  'A Chat line tick in the Ho! menu that puts 5.0.5’s chat line away when people share one computer',
  'In the iOS and Android looks, the interface smaller or larger (Preferences, Remake options), and the players list as long as there is room for',
  'In the iOS and Android looks, Spaceward Ho! 5’s keys with Shift: E (or A) evacuate the selected planet, B build, D dismantle and G group fleets, L stars, R battle, U play one turn, T end turn, S save, 1 reports, 2 graphs, = and - zoom',
  'In every battle, Space, Return or a tap anywhere skips to the result, and then closes it',
  'Named stars, in the Ho! menu: the stars players have named, marked with an asterisk in the galaxy, and who named them if they said so',
  'In Split fleet, the number of ships can be typed',
  'In every look, Space answers OK to a message or a question',
  'On the Palm, Space or Return goes on to the next message, and Escape goes back to the map',
  'The Palm’s lists, messages and tips scrolled by the mouse wheel or a trackpad',
  'The Palm’s opening picture can be put away: a box on it, and in Game > About to bring it back',
];
function setModern(on) { if (!G) return; G.opts.modern = !!on; save(); renderPanel(); draw(); dimPops(); }
// Full Hoedown (G.opts.hoedown, js/hoedown.js): Delta Tao's own jokes at
// their most, never the play; chosen at New Game ("ho5.hoedown") and in the
// Ho menu, for rules with Hoedown items (rs.hoedown: not the AI homages)
const HOEDOWN_TEXT = 'Full Hoedown: Delta Tao’s own jokes at their most, every time (the game plays the same)';
const hoedownOn = () => !!(G && HO.hoedown(G));
function setHoedown(on) { if (!G) return; HO.setHoedown(G, !!on); save(); renderPanel(); draw(); toast(on ? 'Full Hoedown is on.' : 'Full Hoedown is off.'); }
// "Every version's jokes" (G.opts.hoedownAll, under Full Hoedown): every joke of every official
// release can come up in this game
const HOEDOWN_ALL_TEXT = 'Every version’s jokes: every joke from every Spaceward Ho! release can come up in this game (the game plays the same)';
const hoedownAllOn = () => !!(G && HO.hoedownAll(G));
function setHoedownAll(on) { if (!G) return; HO.setHoedownAll(G, !!on); save(); renderPanel(); draw(); toast(on ? 'Every version’s jokes are on.' : 'Every version’s jokes are off.'); }
// the Hoedown items of a ruleset, as a list (and, with "Every version's jokes" on in this game, the other versions' jokes)
// (in the game's language: a row for each in js/ui-text-notes-<code>.js, tools/notes-check.js; any line without one
// keeps the list in English, as docAttrs does for the other long documents)
const hoedownLines = (rs) => ((rs.hoedown || {}).items || []).concat(hoedownAllOn() && (rs.hoedown.all || {}).items || []);
const hoedownList = (rs) => el('ul', docAttrs(hoedownLines(rs)), ...hoedownLines(rs).map(t => el('li', null, t)));
// The long documents (the version notes, the patch's fixes, the Hoedown
// items and the manuals) were in English: a document with a line that has
// no row in the language is still kept out of the
// translation (translate="no") with a line in the language that says so
// A document whose every line has a row in the language (js/ui-text-notes-<code>.js,
// checked by tools/notes-check.js) is shown in it: no line says it's English, and
// it isn't kept out of the translation. Any other stays English, as before.
const inLang = (lines) => UIL.lang !== 'en' && !!lines && lines.length > 0 && lines.every(s => UIL.has(s));
const docAttrs = (lines) => inLang(lines) ? {} : { translate: 'no', lang: 'en' };
const inEnglish = (text, lines) => UIL.lang === 'en' || inLang(lines) ? null : el('p', { class: 'note' }, text || 'These notes are in English.');
// The unofficial patch: fixes for a version's obvious bugs (rs.fixes,
// docs/fixes.md), chosen at New Game only (G.opts.patch, a rule: it can't be
// changed mid-game) and remembered for the next New Game ("ho5.patch"). Its
// number is the version's + ".1" (HO.patchVersion). Hidden for a ruleset
// with no fixes.
const PATCH_TEXT = (rs) => (rs && rs.patchLine ? rs.patchLine.replace('%s', HO.patchVersion(rs)) : `Apply the ${HO.patchVersion(rs)} patch: fixes for obvious bugs (not an official release)`); // (rs.patchLine: a version's own words, js/ui-text.js)
const patchName = (rs) => rs.patchName || `${HO.patchVersion(rs)} (unofficial patch)`; // (rs.patchName: Gemini's, whose patch is named for its maker and not its version)
const patchOn = () => !!(G && G.opts && G.opts.patch) && HO.fixes(HO.rules(G)).length > 0;
const titleTag = () => patchOn() ? ` · ${patchName(HO.rules(G))}` : '';
// the fixes as a list: each one's title and what it does
const fixLines = (rs) => HO.fixes(rs).flatMap(f => [f.title, f.text]);
const fixList = (rs) => el('ul', docAttrs(fixLines(rs)), ...HO.fixes(rs).map(f => el('li', null, el('b', null, f.title), el('br'), f.text)));
// Ho menu, "Patch notes…" (only while the game has the patch on)
// The interface's language (js/ui-lang.js): in a game, the game's (its
// G.opts.lang, else the version's own, HO.ownLanguage); with no game, the
// player's choice (the title screen's Language, HOUI.pref), else English, in
// every skin (English is every version's default, the Amiga's and 1.2's
// too: Jake's choice). New Game starts from that choice and shows the
// language its Language menu has chosen (newGameDialog).
const gameLang = (g) => (g && ((g.opts && g.opts.lang) || HO.ownLanguage(HO.ownRules(g)))) || 'en';
const titleLang = () => UIL.pref.get() || 'en';
// (a game with the patch on shows the corrected wording of the official French and Turkish: HO.fixed, js/ui-text.js rows' seventh element;
// 3.0.1 and 4.0.5 in French show 3.0.1F's menus and windows: HO.windowWords; with no game, the
// title screen of a 3.0.1 or 4.0.5 skin shows them too, its New Game is 3.0.1F's: Jake, October 2026;
// 2.0 and 1.2 show 1.2F's, 2.0 with 3.0.1F's for what only 3.0.1 has)
const TITLE_RULES = { mac3: '301', mac3c: '301', mac4: 'mac405', mac4c: 'mac405', w95: '405', mac2: 'mac20', mac2c: 'mac20', dos: 'dos', mac12: '12', mac5: 'original' };
// each skin's own rules: New Game opens on them for the skin the title shows (Jake, 20 Nov 2026: "if I chose the 1.2 skin, it should choose the
// 1.2 ruleset and its defaults initially"); the player can still pick others there (the Amiga 2.x plays DOS 2.0's rules: docs/amiga-skin.md)
const SKIN_RULES = Object.assign({}, TITLE_RULES, { classic: 'original', palm: 'palm', ios: 'ios', android: 'android', amiga: 'amiga', amiga21: 'amiga21', cozy: 'claude', gemini: 'gemini', mac10: '10' }); // (the Mac 1.0 skin: the 1.0 reconstruction, js/rules-10.js)
// (the Amiga skin: the Amiga's own rules, js/rules-amiga.js, as Jake asked on 13 Dec 2026; until 22 Dec 2026 'dos', and index.html never loaded
// rules-amiga.js, so the page had no Amiga rules at all: only the headless tests, which require it, played them)
const skinRules = () => { const id = window.HOSKINS && SKIN_RULES[HOSKINS.current]; return id && HO.RULESETS[id] ? id : null; };
function titleWindows(lang) {
  const id = window.HOSKINS && TITLE_RULES[HOSKINS.current], rs = id && HO.RULESETS[id];
  if (!rs) return null;
  if (HO.ownLanguage(rs) === lang) return rs.ownWindows || null;   // (1.2's own French)
  return (rs.lang && rs.lang[lang] && rs.lang[lang].officialWindows) || null;
}
function syncLang() { const l = G ? gameLang(G) : titleLang(); UIL.set(l, !!G && HO.fixed(G, 'translations'), G ? HO.windowWords(G) : titleWindows(l)); }
// the player chooses a language (the title screen's Language): the whole
// interface changes at once, the choice is kept (and, signed in, sent to the
// account: cloudPrefsUp); a game being played keeps its own
function chooseLang(l) {
  if (!UIL.pref.set(l)) return;
  if (!G) UIL.set(l);
  cloudPrefsUp();
}
// a change of language redoes the page (js/ui-lang.js); the map is drawn again
UIL.onChange(() => { if (cv) draw(); });
// Ho menu, "Language…" (a version that shipped in more than one, rs.languages):
// the game's names and words in another; the game plays on the same
function openLanguage() {
  if (!G) return;
  const rs = HO.ownRules(G), langs = HO.languages(rs), own = HO.ownLanguage(rs), now = (G.opts && G.opts.lang) || own;
  const s = el('select', { 'aria-label': 'Language' }, ...langs.map((c) => el('option', { value: c, selected: c === now ? 'selected' : false }, HO.languageName(rs, c) + (c === own ? ' (original)' : ''))));
  const ok = () => {
    closeModal();
    if (s.value === now) return;
    HO.setLanguage(G, s.value);
    save(); renderPanel(); draw();
  };
  modal('Language', el('div', { class: 'about' },
    el('p', null, 'The names of the stars, computer players and ship designs, and the game’s words, in another of this version’s languages. The game plays on the same; reports already received may keep some names in the old language.'),
    el('label', null, el('span', null, 'Language '), s),
    el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'Cancel'), el('button', { onclick: ok }, 'OK'))), { cls: 'mid' });
}
// a game played on by another version's rules (js/switch-rules.js: which may go where; modern conveniences; Jake, 24 Dec 2026)
function openSwitchRules() {
  const X = G && window.HO.switching ? HO.switching.switchable(G) : []; if (!X.length) return;
  const words = (w) => tl(w[0], ...w.slice(1)), first = X.find(x => !x.why);
  const rows = X.map(x => el('label', { class: 'chk', style: 'flex:1 0 100%;grid-column:1/-1' }, el('input', { type: 'radio', name: 'rules', value: x.id, disabled: x.why ? 'disabled' : false, checked: x === first ? 'checked' : false }), el('span', null, HO.RULESETS[x.id].label, x.why ? el('small', null, ' – ', words(x.why)) : null)));
  // (up from 4.0.5 to 5.0.5: how the ships are to fight there, which 4.0.5 has no word for; down from it: what is put aside)
  const kept = HO.switching.remembers(G), stances = [...(kept ? [['kept', 'As they were in 5.0.5']] : []), ['normal', 'Normal'], ['offensive', 'Offensive'], ['defensive', 'Defensive'], ['random', 'At random, each type of ship in each fleet by itself']];
  const up = el('fieldset', { class: 'opts' }, el('legend', null, 'Battle Attitude'), el('p', { class: 'note', style: 'flex:1 0 100%;grid-column:1/-1' }, 'In 5.0.5 ships can fight offensively (Weapons +1, Shields −2) or defensively (Weapons −2, Shields +1). How should all the ships of the people playing begin? Each can be changed later in Group Fleets.'),
    ...stances.map(([v, t], i) => el('label', { class: 'chk', style: v === 'random' || v === 'kept' ? 'flex:1 0 100%;grid-column:1/-1' : '' }, el('input', { type: 'radio', name: 'stance', value: v, checked: i ? false : 'checked' }), el('span', null, t))));
  const wide = { style: 'grid-column:1/-1' }, down = el('p', { class: 'note warn', ...wide }, el('b', null, 'Warning:'), ' ', 'Mac and Windows 4.0.5 have no Battle Attitude and no Delayed Arrival, and a fleet there holds one type of ship. Every ship will fight as normal, none will arrive late, and fleets of several types will be divided. The game remembers what you had set and brings it back with 5.0.5’s rules, but a file saved for the original 4.0.5 can’t hold it.');
  const show = () => { const c = new FormData(f).get('rules'), x = X.find(v => v.id === c) || {}; up.hidden = x.across !== 'up'; down.hidden = x.across !== 'down'; };
  const f = el('form', { class: 'newgame', onchange: () => show(), onsubmit: (e) => {
    e.preventDefault(); const d = new FormData(f), id = d.get('rules'); if (!id) return; closeModal();
    HO.switching.switchRules(G, id, { stance: d.get('stance') }); save(); renderPanel(); draw(); toast(tl('From here on this game is played by the rules of %s.', HO.RULESETS[id].label));
  } },
    el('p', wide, tl('This game is played by the rules of %s. It can go on by those of another version with the same ships and features:', HO.ownRules(G).label)),
    el('fieldset', { class: 'opts' }, el('legend', null, 'Go on by the rules of'), ...rows), up, down,
    el('p', { class: 'note', ...wide }, 'Everything stays as it is: planets, ships, money and orders. The new rules count from this turn on, and the game can go back at any time. The skin doesn’t change.', X.concat({ id: G.rules }).some(x => x.id === 'dos') ? [' ', tl('Windows 2.0 plays by the rules of DOS 2.0.')] : null),
    el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: closeModal }, 'Cancel'), el('button', { type: 'submit', disabled: first ? false : 'disabled' }, 'OK')));
  show(); modal('Another version’s rules', f, { cls: 'mid' });
}
function openPatchNotes() {
  if (!patchOn()) return;
  const rs = HO.rules(G), pv = HO.patchVersion(rs);
  const body = el('div', { class: 'about' },
    el('h3', null, rs.label || rs.id),
    el('p', { class: 'sub' }, `Version ${patchName(rs)} · ${rs.platform} · ${rs.year}`),
    el('p', null, `This game plays ${rs.version} with the fixes below for its obvious bugs; everything else is as ${rs.version} was released. The patch is the remake’s own, not a release of the original game, and was chosen at New Game: it stays on for the whole game.`),
    el('section', { class: 'vnotes' }, el('h4', null, 'Fixed'), inEnglish(null, fixLines(rs)), fixList(rs)),
    el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'OK')));
  modal(`${pv} patch notes (unofficial)`, body, { cls: 'mid' });
}
// the rules being played, or with no game those chosen last in New Game
// (the newest original's when none was, or the one chosen is gone): never a
// silent fallback to another ruleset (docs/fallbacks.md)
const chosenRules = () => { let r = null; try { r = localStorage.getItem('ho5.rules'); } catch (e) {} return r && HO.RULESETS[r] ? r : (HO.defaultRules ? HO.defaultRules() : HO.newestRules()); };
const rulesId = () => G ? G.rules : chosenRules();
function openAbout() {
  const id = rulesId(), rs = HO.rulesById(id), N = (window.HOVERSIONS || {})[id] || {};
  const chk = N.checking || {};
  // a quirk the version's patch fixes says so: in a game with the patch on,
  // that this game has it fixed (the Patch notes say how); otherwise, which
  // patch fixes it
  const patched = !!G && patchOn(), pv = HO.patchVersion(rs), fixIds = HO.fixes(rs).map(f => f.id);
  const fixNote = (x) => typeof x !== 'string' && x.fix && fixIds.includes(x.fix) ? ' ' + UIL.t(patched ? '(fixed in this game by the %s patch: see Patch notes)' : '(fixed in the %s patch)', pv) : '';
  const shown = (list) => (list || []).filter(x => typeof x === 'string' || !x.show || x.show(rs));
  const base = (list) => shown(list).map(x => typeof x === 'string' ? x : x.text);
  // a line is its text and, for a quirk the patch fixes, the note after it: el() puts each in the language
  const lines = (list) => shown(list).map(x => typeof x === 'string' ? x : [x.text, fixNote(x)]);
  const part = (title, list, key, none) => {
    const L = lines(list);
    if (!L.length && !chk[key] && !none) return null;
    return el('section', { class: 'vnotes' }, el('h4', null, title),
      chk[key] ? el('p', { class: 'note' }, 'Still being checked: this version’s notes aren’t finished yet.') : null,
      L.length ? el('ul', docAttrs(base(list)), ...L.map(t => el('li', null, t))) : none ? el('p', { class: 'sub' }, none) : null);
  };
  const noteLines = [N.intro, ...base(N.released), ...base(N.quirks), ...base(N.differs), ...base(N.missing), ...(N.previous !== undefined ? base(N.changes) : []),
    ...(N.deltaTao ? [...N.deltaTao.text, N.deltaTao.source] : []), ...(rs.hoedown ? hoedownLines(rs) : [])].filter(Boolean);
  const body = el('div', { class: 'about' },
    el('h3', null, rs.label || id),
    rs.version ? el('p', { class: 'sub' }, `Version ${patched ? patchName(rs) : rs.version} · ${rs.platform} · ${rs.year}`) : null,
    G ? null : el('p', { class: 'sub' }, 'The rules chosen for the next game.'),
    // the rules and the look by their names, for anyone telling a fault from it (Jake, 1 Jan 2027; Crossover 77)
    el('table', { class: 'ptable lookfacts' }, el('tbody', null, ...[['Rules', rs.label || id], ['Skin', skinName((window.HOSKINS && HOSKINS.current) || 'classic')],
      ['OS look', (((window.HOSKINS && HOSKINS.oses) || []).find(o => o.id === osNow()) || {}).name || osNow() || ''], G ? ['Modern conveniences', modern() ? 'On' : 'Off'] : null, ['Page build', pageBuild()]]
      .filter(Boolean).map(([k, v]) => el('tr', null, el('th', { scope: 'row' }, k), el('td', null, v))))),
    patched ? el('p', { class: 'note' }, `This game has the ${pv} patch on: the remake’s own fixes for ${rs.version}’s obvious bugs, not an official release. The Ho menu’s Patch notes say what each one fixes.`) : null,
    inEnglish(null, noteLines),
    N.intro ? el('p', docAttrs([N.intro]), N.intro) : null,
    N.credit ? el('p', { class: 'sub credit-src' }, N.credit) : null, // (where this version's originals came from, Jake's credit)
    part('When it came out', N.released, 'released'),
    // the dates are the best found (js/version-notes.js, released); anyone who knows
    // better can say so, with a source, on GitHub (Jake, 18 Dec 2026)
    base(N.released).length ? el('p', { class: 'sub' }, 'Know a better date, with a source?', ' ',
      el('a', { href: releaseDateUrl(rs, id, base(N.released)), target: '_blank', rel: 'noopener' }, 'Tell us on GitHub')) : null,
    rs.hoedown ? el('section', { class: 'vnotes' }, el('h4', null, 'Full Hoedown'),
      // (1.2 has no joke of its own to turn up: its box is for "Every version's jokes")
      el('p', { class: 'sub' }, (rs.hoedown.items || []).length
        ? `${G && HO.hoedown(G) ? 'On in this game' : 'Off in this game'} (New Game and the Ho menu turn it on and off): ${rs.version || rs.id}’s own jokes at their most, and only Delta Tao’s. The game plays the same.`
        : `${G && HO.hoedown(G) ? 'On in this game' : 'Off in this game'} (New Game and the Ho menu turn it on and off). ${rs.version || rs.id} has no random joke of its own to turn up.`),
      G && HO.hoedown(G) ? el('p', { class: 'sub' }, hoedownAllOn()
        ? 'Every version’s jokes are on in this game (New Game and the Ho menu turn them on and off): the other official releases’ jokes come up too, in the game’s language. The game plays the same.'
        : 'Every version’s jokes are off in this game (New Game and the Ho menu turn them on and off): only the jokes of the version being played come up.') : null,
      hoedownList(rs)) : null,
    part('Known bugs and quirks, played as released', N.quirks, 'quirks', rs.version ? 'None known.' : null),
    part('Where this remake differs', N.differs, 'differs'),
    part('Not in this remake yet', N.missing, 'missing'),
    N.previous !== undefined ? part(N.previous ? `What changed from ${N.previous}` : 'What changed', N.changes, 'changes', N.previous ? null : 'The earliest version in this remake: there is nothing earlier to compare it with.') : null,
    // Delta Tao's own words on what changed, quoted from the 5.0 manual
    N.deltaTao ? el('section', { class: 'vnotes' }, el('h4', null, `What Delta Tao said (${N.deltaTao.from})`),
      ...N.deltaTao.text.map(t => el('p', docAttrs([t]), t)),
      el('p', Object.assign({ class: 'sub' }, docAttrs([N.deltaTao.source])), N.deltaTao.source, ' ', el('a', { href: N.deltaTao.url, target: '_blank', rel: 'noopener' }, N.deltaTao.url))) : null,
    el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'OK')));
  modal('About this version', body, { cls: 'mid' });
}
// ----- versions, editions, skins and OS looks -----
// Version and Edition pick the ruleset: each ruleset says which version
// (rs.family) and edition (rs.edition = { version, name, platform, year })
// it is, and its own skins (rs.skins), and engine.js lists them
// (HO.families(), HO.editions(family)). A ruleset that doesn't say yet is
// placed by its version number (and by the table here), so the menus never
// lose one.
const ED_FALLBACK = {
  '12': { family: '1.2', name: 'Mac (French)', skins: ['mac12'] },
  mac20: { family: '2.0', name: 'Mac', skins: ['mac2c', 'mac2'] },
  dos: { family: '2.0', name: 'DOS and Windows 3.1', skins: ['dos'] },
  amiga: { family: '2.0', name: 'Amiga', skins: ['amiga'] },
  amiga21: { family: '2.0', name: 'Amiga', skins: ['amiga21'] },
  '301': { family: '3.0', name: 'Mac', skins: ['mac3c', 'mac3'] },
  mac405: { family: '4.0', name: 'Mac', skins: ['mac4c', 'mac4'] },
  '405': { family: '4.0', name: 'Windows 95', skins: ['w95'] },
  original: { family: '5', name: 'Mac', platform: 'Mac OS 8.6, 9 and X', skins: ['classic'] },
  palm: { family: '5', name: 'Palm OS', skins: ['palm'] },
  claude: { family: 'remake', name: 'Claude’s rules (inspired by the 5.0.5 manual, 2026)', skins: ['cozy', 'classic'] },
  gemini: { family: 'remake', name: 'Gemini’s rules (inspired by the 5.0.5 manual, 2026)', skins: ['gemini', 'classic'] },
};
// the New Game window starts every edition with its own rules (tools/human-play.js asks)
window.HONEWGAME_EDITIONS = true;
const FAMILY_NAMES = { '1.0': '1.0', '1.2': '1.2', '2.0': '2.0', '3.0': '3.0', '4.0': '4.0', '5': '5', remake: 'AI homages', claude: 'AI homages' };
// a ruleset's version: its own, else from its version number ('2.0.1' is 2.0, '5.0.5' is 5)
function familyOf(id) {
  const rs = HO.RULESETS[id] || {};
  if (rs.family) return rs.family;
  if (ED_FALLBACK[id]) return ED_FALLBACK[id].family;
  const m = /^(\d+)(?:\.(\d+))?/.exec(String(rs.version || ''));
  if (!m) return 'remake';
  return +m[1] >= 5 ? '5' : `${m[1]}.${m[2] || 0}`;
}
const famKey = (f) => f === 'claude' ? 'remake' : f;
// the versions, oldest first, the remake's own last: [family id]
function familyList() {
  const ids = Object.keys(HO.RULESETS);
  let fams = [];
  if (typeof HO.families === 'function') { try { fams = HO.families().map(f => famKey(typeof f === 'string' ? f : f.id)); } catch (e) { fams = []; } }
  for (const id of ids) { const f = famKey(familyOf(id)); if (!fams.includes(f)) fams.push(f); }
  const order = ['1.2', '2.0', '3.0', '4.0', '5'];
  const rank = (f) => f === 'remake' ? 1e3 : order.includes(f) ? order.indexOf(f) : 500 + parseFloat(f);
  return fams.filter(f => editionList(f).length).sort((a, b) => rank(a) - rank(b));
}
// one version's editions, as the Edition menu lists them: [ruleset id]
function editionList(fam) {
  let ids = null;
  if (typeof HO.editions === 'function') { try { ids = HO.editions(fam).map(e => typeof e === 'string' ? e : e.id).filter(id => HO.RULESETS[id]); } catch (e) { ids = null; } }
  if (!ids || !ids.length) {
    const yr = (id) => (HO.RULESETS[id].edition || {}).year || HO.RULESETS[id].year || 1e4;
    ids = Object.keys(HO.RULESETS).filter(id => famKey(familyOf(id)) === fam).sort((a, b) => yr(a) - yr(b) || editionName(a).localeCompare(editionName(b)));
  }
  // the ones engine.js doesn't list yet, placed by their version
  for (const id of Object.keys(HO.RULESETS)) if (famKey(familyOf(id)) === fam && !ids.includes(id)) ids.push(id);
  return ids;
}
// an edition's name in the menu: "Mac", "DOS and Windows 3.1", … (5.0.5's
// Mac edition by its systems, "Mac OS 8.6, 9 and X")
function editionName(id) {
  const rs = HO.RULESETS[id] || {}, e = rs.edition || {}, fb = ED_FALLBACK[id] || {};
  const name = e.name || fb.name || rs.platform || rs.label || id;
  const plat = e.platform || fb.platform || '';
  return name === 'Mac' && /^Mac OS/.test(plat) ? plat.replace(/, | and /g, '/') : name;
}
function editionLabel(id) {
  const rs = HO.RULESETS[id] || {}, e = rs.edition || {};
  const ver = e.version || rs.version, year = e.year || rs.year;
  if (famKey(familyOf(id)) === 'remake') return editionName(id);
  return ver ? tl('%s (%s, %s)', tl(editionName(id)), ver, year) : editionName(id);
}
// an edition's own skins, the first to offer first (only the ones this copy has)
function editionSkins(id) {
  const rs = HO.RULESETS[id] || {}, have = ((window.HOSKINS && HOSKINS.list) || []).map(k => k.id);
  const ed = HO.editions ? (HO.editions(familyOf(id)) || []).find(e => e.id === id) : null; // engine.js also knows the rulesets it can't edit (the Claude rules)
  return ((ed && ed.skins && ed.skins.length ? ed.skins : null) || rs.skins || (ED_FALLBACK[id] || {}).skins || []).filter(k => have.includes(k));
}
const SEP = '──────────';
const sepOption = () => el('option', { disabled: 'disabled', value: '', class: 'sep' }, SEP);
// a select's options: the own ones, a line, then all the others, with the AI
// homages (skins marked homage: true in js/skins.js) last, after a second line
const isHomage = (id) => ((window.HOSKINS && HOSKINS.list) || []).some(k => k.id === id && k.homage);
function fillOwnFirst(sel, own, all, value, name) {
  const rest = all.filter(id => !own.includes(id)), orig = rest.filter(id => !isHomage(id)), hom = rest.filter(isHomage);
  const opt = (id) => el('option', { value: id }, name(id));
  sel.replaceChildren(...own.map(opt),
    ...(own.length && rest.length ? [sepOption()] : []),
    ...orig.map(opt),
    ...(orig.length && hom.length ? [sepOption()] : []),
    ...hom.map(opt));
  sel.value = value;
  if (sel.value !== value) sel.value = own[0] || all[0];
}
const skinName = (id) => { const k = ((window.HOSKINS && HOSKINS.list) || []).find(x => x.id === id); return k ? k.name : id; };
// the skins, an edition's own first
function fillSkins(sel, rulesId, value) {
  const all = ((window.HOSKINS && HOSKINS.list) || []).map(k => k.id);
  fillOwnFirst(sel, rulesId ? editionSkins(rulesId) : [], all, value, skinName);
}
// the OS looks, the skin's own first (the look follows the skin, not the version)
function fillOS(sel, skin, value) {
  if (!window.HOSKINS || !HOSKINS.osChoices) return;
  const ch = HOSKINS.osChoices(skin);
  fillOwnFirst(sel, ch.filter(o => o.own).map(o => o.id), ch.map(o => o.id), value, (id) => HOSKINS.osName(id));
}
// a skin or a look picked by hand this session (sessionStorage): changing
// the edition (or the skin) then leaves it as it is
const picked = {
  get(k) { try { return sessionStorage.getItem('ho5.picked.' + k) === '1'; } catch (e) { return false; } },
  set(k) { try { sessionStorage.setItem('ho5.picked.' + k, '1'); } catch (e) {} },
};
// the look showing; a game's own look (G.opts.os) is put on when it opens
const osNow = () => (window.HOSKINS && HOSKINS.os) || null;
function useOS(id) {
  if (!id || !window.HOSKINS || !HOSKINS.setOS || HOSKINS.os === id) return;
  HOSKINS.setOS(id); // (the map follows its new size: setupMap's ResizeObserver)
}
// a Skin and an OS look pop-up that work together: picking a skin offers
// its own looks first, and puts on its first unless a look was picked by hand
function skinOSPickers(rulesId) {
  const skinSel = el('select', { name: 'skin', 'aria-label': 'Skin' });
  const osSel = el('select', { name: 'os', 'aria-label': 'OS look' });
  fillSkins(skinSel, rulesId, window.HOSKINS ? HOSKINS.current : 'classic');
  fillOS(osSel, skinSel.value, osNow());
  skinSel.addEventListener('change', () => {
    picked.set('skin');
    fillOS(osSel, skinSel.value, HOSKINS.osDefault(skinSel.value)); // a new skin starts in its own look
  });
  osSel.addEventListener('change', () => picked.set('os'));
  // the edition changed: its own skins first, its first one chosen unless one was picked by hand
  const forEdition = (id) => {
    const own = editionSkins(id);
    // (a skin made for another edition's rules, js/skins.js keepRules: the Mac 1.0 skin, which has no rules of its own, stays for 1.2's)
    const cur = window.HOSKINS && HOSKINS.list.find(k => k.id === HOSKINS.current), keep = !!(cur && cur.keepRules === id);
    // (a skin already the edition's own stays, with its look: the black-and-white 4.0.5, 3.0.1 and 2.0.1 had turned into their colour twins,
    // the edition's first, whenever the ruleset was chosen, the same one included. 22 Dec 2026)
    const was = skinSel.value, wasOS = osSel.value;
    fillSkins(skinSel, id, keep && !picked.get('skin') ? cur.id : !picked.get('skin') && own.length ? (own.includes(was) ? was : own[0]) : was);
    fillOS(osSel, skinSel.value, skinSel.value === was && wasOS ? wasOS : HOSKINS.osDefault(skinSel.value)); // a new skin starts in its own look
  };
  return { skinSel, osSel, forEdition };
}
// T.lookOptions(where): a skin's own look options ('title', 'newgame',
// 'skinos', 'prefs': the Preferences window), kept with the Skin and OS look pickers, never with the rules
// (the Amiga's tall or square pixels); they take effect at once
const lookOptions = (where) => (T.lookOptions && T.lookOptions(where)) || null;
// the title screen's Skin and OS look pop-ups: a skin reloads the page in it,
// a look goes on at once
function titlePickers() {
  if (!window.HOSKINS) return;
  const ts = $('#tskin'), to = $('#tos');
  if (ts.options.length) { fillOS(to, HOSKINS.current, osNow()); return; }
  if (HOSKINS.list.length > 1) {
    fillSkins(ts, chosenRules(), HOSKINS.current);
    ts.addEventListener('change', () => { picked.set('skin'); HOSKINS.preview(ts.value, null); }); // the new skin opens in its own look (or the one last picked for it)
    ts.closest('label').hidden = false;
  }
  if (HOSKINS.osChoices) {
    fillOS(to, HOSKINS.current, osNow());
    to.addEventListener('change', () => { picked.set('os'); useOS(to.value); });
    to.closest('label').hidden = false;
  }
  const lo = !$('#tlook') && lookOptions('title');
  if (lo) { lo.id = 'tlook'; to.closest('label').after(lo); }
  titleLangPicker();
}
// the title screen's Language, beside Skin and OS look in every skin: English
// and every language a version offers, each marked (HO.languageChoices: where
// it is official, else the remake's translation), named in itself (never put
// in another language: translate="no")
function titleLangPicker() {
  const s = $('#tlang');
  if (!s || !window.HOUI) return;
  if (!s.options.length) {
    for (const c of HO.languageChoices()) {
      const o = document.createElement('option');
      o.value = c.code; o.lang = c.code; o.setAttribute('translate', 'no'); o.textContent = c.name;
      s.append(o);
    }
    s.addEventListener('change', () => chooseLang(s.value));
    UIL.onChange(() => { if (!G) s.value = titleLang(); });
    s.closest('label').hidden = false;
  }
  s.value = titleLang();
}
// Ho menu, "Skin and OS look…": the skin reloads the page and carries on with
// the saved game; the look goes on at once. Both are kept with the game
// (G.opts.os) and for the next one (localStorage).
function openSkin() {
  if (!window.HOSKINS) { toast('This copy of the game has only one skin.'); return; }
  const { skinSel, osSel } = skinOSPickers(G ? G.rules : chosenRules());
  if (HOSKINS.list.length < 2) skinSel.disabled = true;
  const go = () => {
    const id = skinSel.value, os = osSel.value || HOSKINS.os;
    if (G) { G.opts.os = os; save(); }
    if (id === HOSKINS.current) { closeModal(); useOS(os); return; }
    if (G) HOSKINS.switchTo(id, os); else HOSKINS.preview(id, os);
  };
  const f = el('form', { class: 'newgame skinos', onsubmit: (e) => { e.preventDefault(); go(); } },
    el('label', null, el('span', null, 'Skin'), skinSel),
    el('label', null, el('span', null, 'OS look'), osSel),
    lookOptions('skinos'),
    el('p', { class: 'sub' }, 'The skin is the game’s pictures and sounds from one release, the OS look the windows, menus and buttons around them; any skin can wear any look. ' +
      (G ? 'A new skin opens the saved game in it; a new look goes on at once. The rules stay as they are.' : 'A new look goes on at once.')),
    el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: closeModal }, 'Cancel'), el('button', { type: 'submit' }, 'OK')));
  modal('Skin and OS look', f, { cls: 'small' });
}
// "Choose sounds": off, a game plays only its skin's original's sounds; on,
// another version's sounds or none. value(): null (the skin's own), a sound
// set's id, or 'none'.
function soundPicker(value) {
  const sets = (window.HOSKINS && HOSKINS.soundSets) || [];
  const own = skinSoundsId(), ownSet = window.HOSKINS && HOSKINS.soundSet(own);
  const shown = value || (ownSet && ownSet.same) || own;
  const chk = el('input', { type: 'checkbox', name: 'choosesounds', checked: value ? 'checked' : false });
  const sel = el('select', { name: 'soundset', 'aria-label': 'Sounds' },
    ...sets.map(k => el('option', { value: k.id, selected: k.id === shown ? 'selected' : false }, k.name)),
    el('option', { value: 'none', selected: shown === 'none' ? 'selected' : false }, 'None'));
  const row = el('label', { class: 'soundset' }, el('span', null, 'Sounds'), sel);
  row.hidden = !value;
  chk.addEventListener('change', () => { row.hidden = !chk.checked; });
  const box = el('div', { class: 'soundpick' },
    el('label', { class: 'chk' }, chk, el('span', null, 'Choose sounds: another version’s sounds, or none (otherwise the game plays only the sounds of its skin’s original)')), row);
  box.value = () => chk.checked ? sel.value : null;
  return box;
}
function setSounds(v) {
  try { localStorage.setItem('ho5.sounds', v || ''); } catch (e) {}
  if (!G) return;
  if (v) G.opts.sounds = v; else delete G.opts.sounds;
  save(); applySounds();
}
function openSounds() {
  if (!G) { toast('Sounds are chosen for each game: start or continue one first.'); return; }
  const pick = soundPicker(G.opts.sounds || null);
  const f = el('form', { class: 'newgame', onsubmit: (e) => { e.preventDefault(); setSounds(pick.value()); closeModal(); Sound.play(2000); } },
    pick, el('p', { class: 'sub' }, 'For this game. Sound on or off for every game is in the View menu.'),
    el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: closeModal }, 'Cancel'), el('button', { type: 'submit' }, 'OK')));
  modal('Sounds', f, { cls: 'small' });
}

// ----- help -----
// the manual for the rules being played (or last chosen on the New Game window)
// (a version with none of its own, the Palm's, takes 5.0.5's)
const manualEntry = (id) => { const M = window.HOMANUALS || {}; return M[id || rulesId()] || M.original; };
function manualFor(id) {
  // a version's help in the game's language (HOMANUALS[id][lang]); id: another version's (a tip's texts' own manual)
  const e = manualEntry(id), lang = UIL.lang || 'en';
  const m = e && !Array.isArray(e) ? (e[lang] || e.en) : (e || ['assets/manuals/5.0.5/index.html', 'Spaceward Ho! 5 manual']);
  // the patch's correction of the printed DOS manual's typos (rs.fixes 'manualTypos'; the pages read ?patch=1, assets/manuals/2.0-dos-printed/typos.js)
  // and its repair of 5.0.5's help book's dead links (rs.fixes 'manualLinks'; assets/manuals/5.0.5/links.js)
  const patched = G && ((HO.fixed(G, 'manualTypos') && /2\.0-dos-printed/.test(m[0])) || (HO.fixed(G, 'manualLinks') && /\/5\.0\.5(-[a-z]{2})?\//.test(m[0])));
  return !id && patched ? [m[0] + '?patch=1', m[1]] : m;
}
// the manual (or help page) is English while the interface isn't
const manualEnglish = () => { const e = manualEntry(), own = e && !Array.isArray(e) ? e : null; return UIL.lang !== 'en' && !(own && own[UIL.lang]); };
// a 5.0.5 hint in the interface's language (5.0.5's say has its hints)
const tipSay = (t) => { if (UIL.lang === 'en') return t.trim(); const g = { rules: 'original', opts: { lang: UIL.lang } }, a = HO.say(g, t); return a !== t ? a : HO.say(g, t.trim()); };
// the Windows 2.0 program's Help on Ho! (and F1): its own help file, converted (HOMANUALS.win20), in the game's language; a new tab, as the Help menu's manual is
function openWinHelp() {
  const e = (window.HOMANUALS || {}).win20; if (!e) return openHelp();
  window.open((e[UIL.lang] || e.en)[0], '_blank', 'noopener');
}
function openHelp() {
  if ((screensOf(rulesId()) || {}).help) return openHelpScreen();
  const tips = HO.DATA.tips || [];
  const body = el('div', { class: 'help' },
    el('p', null, 'Play with the bar charts to divide your money. Click a message to see the next one; when they’re all read, click the clock to end your turn. Double-click your colony to build ships. Drag a fleet’s dot to another star to send it there; drag it back onto its own star to cancel.'),
    el('h4', null, 'Planets'), el('p', null, 'Good planets are near 1.00G and 72°. Terraforming moves temperature toward 72°; gravity never changes. Anything above 2.5G or below 0.4G will never turn a profit, but you can still strip-mine it and then evacuate. Every colony costs $7,500 a turn to support until its population grows.'),
    el('h4', null, 'Ships'), el('p', null, 'Range is total fuel; ships refuel at your own colonies. A path drawn with two arrowheads means the fleet can get there and back. Speed sets how far a fleet goes each turn and who shoots first. Weapons against Shields decides damage. Mini makes ships cost more money but less metal.'),
    el('h4', null, 'Money and metal'), el('p', null, 'Savings earn a little interest. You can borrow up to five times your income, at 15% a turn. Metal only comes from mining, and it runs out.'),
    el('h4', null, 'Keyboard'), el('p', null, 'F2 goes to the menus: the left and right arrows go from one to the next, the up and down arrows through one, Return chooses, Escape closes. The Tab key goes to the bars, and the arrows move them. Shift+T ends the turn.'),
    el('h4', null, 'Tip'), el('p', { class: 'tip' }, tips.length ? tipSay(tips[Math.floor(Math.random() * tips.length)]) : ''),
    el('p', { class: 'sub' }, 'This remake uses the original art, sounds, and text. Its rules are reconstructed from the manual (the “Claude” ruleset); numbers are not the original formulas.'));
  modal('How to play', body, { cls: 'mid' });
}

// ----- the iOS and Android apps' own screens (rs.screens) -----
// Saved Games: every game kept by its creation time (the app's folders; the
// remake's slots in the browser, "ho5.games.<rules>"), opened, deleted or
// downloaded (the app e-mailed one), and a downloaded game opened again;
// the help page as a screen; Game Center's leaderboards and achievements.
const screensOf = (id) => (HO.RULESETS[id] || {}).screens || null;
const gamesKey = (id) => 'ho5.games.' + id;
// The game in play is kept once (25 Dec 2026; it had been twice): its text is "ho5.save", and its row in the list has none; "ho5.save.slot" ("ios:<id>") names that row. Whatever puts another game in "ho5.save"
// goes through storeGame, which first gives the row its text. savedGames(): the rows with their texts; keepGames(): the list written back.
const SLOTKEY = 'ho5.save.slot', gameIdIn = (t) => +((String(t || '').match(/"gameId":(\d+)/) || [])[1] || 0);
function savedRows(id) { try { const v = JSON.parse(localStorage.getItem(gamesKey(id)) || '[]'); return Array.isArray(v) ? v.filter(x => x) : []; } catch (e) { return []; } }
function savedGames(id) {
  const now = lsGet('ho5.save'), slot = lsGet(SLOTKEY), at = gameIdIn(now);
  return savedRows(id).map(x => (at === x.id && (!x.data || slot === id + ':' + x.id) ? Object.assign({}, x, { data: now }) : x)).filter(x => x.data);
}
function keepGames(id, L) { const slot = lsGet(SLOTKEY); localStorage.setItem(gamesKey(id), JSON.stringify(L.map(x => (slot === id + ':' + x.id ? Object.assign({}, x, { data: undefined }) : x)))); }
// a game's text into "ho5.save", the one that was there into its own row; false when the browser has no room: then all is as it was
function storeGame(json, rules, gameId, online) {
  const slot = !online && gameId && (screensOf(rules) || {}).savedGames ? rules + ':' + gameId : '', was = lsGet(SLOTKEY) || '';
  if (slot === was) try { localStorage.setItem('ho5.save', json); return true; } catch (e) { return false; }
  const before = {}, lists = {}, rows = (r) => lists[r] || (lists[r] = savedRows(r)), S = localStorage;
  try {
    const old = S.getItem('ho5.save'), wasRules = was.slice(0, was.lastIndexOf(':')); let o = null; try { o = JSON.parse(old); } catch (e) {}
    if (o && o.gameId && !o.online && (screensOf(o.rules) || {}).savedGames) { const x = rows(o.rules).find(x => x.id === o.gameId); if (x) x.data = old; }
    if (wasRules) lists[wasRules] = rows(wasRules).filter(x => x.data); // (a row whose text is nowhere: "ho5.save" was written by something else)
    if (slot) { const x = rows(rules).find(x => x.id === gameId); if (x) delete x.data; }
    for (const k of ['ho5.save', SLOTKEY, ...Object.keys(lists).map(gamesKey)]) before[k] = S.getItem(k);
    S.removeItem('ho5.save'); // (out of the way first: a store with room for each game once is enough)
    for (const r in lists) if (before[gamesKey(r)] != null) S.setItem(gamesKey(r), JSON.stringify(lists[r]));
    S.setItem('ho5.save', json); if (slot) S.setItem(SLOTKEY, slot); else S.removeItem(SLOTKEY);
    return true;
  } catch (e) {
    try { for (const k in before) S.removeItem(k); for (const k in before) if (before[k] != null) S.setItem(k, before[k]); } catch (x) {}
    return false;
  }
}
// the game in its slot (from save(): the slot is the game's creation time)
function saveSlot() {
  if (!G || G.online || !screensOf(G.rules) || !screensOf(G.rules).savedGames) return;
  if (!G.gameId) G.gameId = Date.now();
  const L = savedRows(G.rules).filter(x => x.id !== G.gameId), p = G.players[ME] || G.players[0]; // (its text is "ho5.save", which storeGame has just written)
  L.unshift({ id: G.gameId, galaxy: (G.opts && G.opts.galaxy) || 'Milky Way', player: p ? p.name : '', year: G.year, over: !!G.over, when: Date.now() });
  try { keepGames(G.rules, L); } catch (e) { toast('There’s no room left in this browser for another saved game. Delete one in Saved Games.'); }
}
// a copy of the game as it stands, kept beside the saved games of its ruleset (Open… lists it; Download there makes a file of it): the Mac
// versions' File > Save, which wrote a game file. The game in play still saves itself at every change; this is a copy to come back to.
// (quiet: no word of its own, for a look whose program has one; true when kept)
function saveCopy(quiet) {
  if (!G || G.online) return false;
  const L = savedGames(G.rules), p = G.players[ME] || G.players[0], galaxy = (G.opts && G.opts.galaxy) || 'Milky Way';
  L.unshift({ id: Date.now(), galaxy, player: p ? p.name : '', year: G.year, over: !!G.over, when: Date.now(), data: HO.save(G) });
  try { keepGames(G.rules, L); if (quiet !== true) toast(`Saved a copy of the game in ${galaxy} (${G.year}).`); return true; }
  catch (e) { toast('There’s no room left in this browser for another saved game. Delete one in Saved Games.'); return false; }
}
function screen(title, body, opts) {
  opts = opts || {};
  closeScreen();
  const back = el('button', { class: 'sback', onclick: () => { closeScreen(); if (opts.onBack) opts.onBack(); } }, opts.back || 'Back');
  const sc = el('div', { class: 'hoscreen ' + (opts.cls || ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    el('div', { class: 'sbar' }, back, el('h2', null, title), opts.right || el('span')), el('div', { class: 'sbody' }, body));
  document.body.append(sc); UI.screen = sc; back.focus();
  return sc;
}
function closeScreen() { if (UI.screen) { UI.screen.remove(); UI.screen = null; } }
// Escape (Android's Back) leaves a screen, before anything else hears it
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && UI.screen && !document.querySelector('.scrim')) { e.preventDefault(); e.stopImmediatePropagation(); const b = UI.screen.querySelector('.sback'); if (b) b.click(); } }, true);
// A file the player picked: the remake's own (text), or a saved game of the original DOS or Windows 3.1 program, NAME.HO!, which its Open opened (js/ho2-save.js),
// of the Amiga's (js/gamefile20.js), or of the Mac 1.2, 2.0.1, 3.0.1 or 4.0.5 on a disk image, in a zip … (js/ho-mac-save.js). A Mac's file has no ending to its name, so the picker takes any
const MACWHY = {
  fork: 'That is only half of a Mac saved game: its players are in the resource fork, which this copy has lost. Open the disk image it is on, or a zip of it made on a Mac.',
  later: 'That saved game is from a later Mac version, which this remake can’t read yet.',
  plus: 'This remake can’t read that kind of Mac disk (Mac OS Extended). Open a zip of the saved game made on a Mac.',
};
// a game read from an original's file keeps that file with it, so that it can be written back with nothing lost (js/ho2-write.js); a browser that can't pack it goes on without
const withFile = (g, file) => window.HO2WRITE ? window.HO2WRITE.keep(g, file, { name: lsGet('ho5.name') || '' }).catch((e) => { console.warn(e); return g; }) : Promise.resolve(g);
// a 4.0.5 game kept last by the other system's program than the look in use (js/ho4-save.js): that program opened it, but began its History anew, so the battles and graphs were lost. As the program did it, or, by the
// patch's crossHistory, with them kept; the patch box of New Game (ho5.patch) decides which comes first (Jake, 24 Dec 2026). go(the game to open, whether its own look was chosen)
function crossing(x, go) {
  const me = window.HOSKINS && window.HOSKINS.current, win = x.game.rules === '405', here = win ? 'mac405' : 'win405'; if (!x.game.sh4 || !FROM20[here][3].includes(me)) return go(x);
  if (x.game.v401) return go(x, true); // (Mac 4.0.1's: no 4.0.5 opens it, so there is nothing to choose)
  const lost = !!x.game.history && x.year > 2000, patch = lsGet('ho5.patch') === '1', b = (words, cls, f) => el('button', { type: 'button', class: cls, onclick: () => { closeModal(); f(); } }, words), over = (keep) => () => go(window.HOMACSAVE.cross(x, keep));
  const own = b('Its own look', 'quiet', () => go(x, true)), was = b(lost ? 'As the original did' : 'Open it here', lost && patch ? 'quiet' : '', over(false)), keep = lost && b('Keep them (patch)', patch ? '' : 'quiet', over(true)), from = FROM20[win ? 'win405' : 'mac405'][0];
  modal('Open…', el('div', null, el('p', null, `This game was last played in Spaceward Ho! ${from}. The 4.0.5 you have here opens it too.`),
    lost ? el('p', null, 'But the original couldn’t read the other system’s History file and began an empty one: the earlier battles can’t be reviewed, and Graph History starts again. The unofficial patch keeps them.') : null,
    el('div', { class: 'btns right' }, own, ...(patch ? [was, keep] : [keep, was]))), { cls: 'mid' });
}
// a network game of 4.0.5's or 4.0.1's saved before every machine had worked the new year out: the original waits for ever (js/ho4-save.js early). Said as it is opened, with the way out (the patch's earlySave: unstick). go(the game to open)
function savedEarly(x, go) {
  const S = window.HO4SAVE, E = x.game.sh4 && S ? S.early(x.game.sh4) : null; if (!E) return go(x);
  const who = E.names.join(', '), b = (words, cls, f) => el('button', { type: 'button', class: cls, onclick: () => { closeModal(); f(); } }, words);
  const mend = b('Get it going (patch)', '', () => { const u = S.unstick(x.game.sh4); x.game = Object.assign({}, x.game, { sh4: u }); x.file = Object.assign({}, x.file, { data: u }); go(x); });
  modal('This game is stuck', el('div', null, el('p', null, `Somebody chose File > Save as ${E.year} began, before every computer in the network game had worked out the new year. It’s a bug in the original: these players were left behind, and the others wait for them forever.`),
    el('p', null, 'Left behind: ', el('b', { translate: 'no' }, who)),
    el('p', null, `The unofficial patch gets everybody to ${E.year}. What the missed turn did for the players left behind isn’t in the file, so their orders are carried out one turn late and they miss that turn’s income.`),
    el('p', null, 'If you have a copy saved before this, open that instead and nothing is lost.'),
    el('div', { class: 'btns right' }, b('Cancel', 'quiet', () => {}), mend)), { cls: 'mid' });
  mend.focus();
}
function macFile(u, name, next, more) { // next(null): not a Mac's (or Windows 4.0.5's); more: the files chosen with it, [{ name, data }]
  // (the Palm's three databases, chosen together or in a backup's zip: js/ho-palm-save.js; iOS's and Android's <number>.game: js/ho-ios-save.js; 5.0.5's: js/ho5-save.js)
  Promise.all([{ name, data: u }].concat(more || []).map(f => window.HOMACSAVE.files(f.data, f.name).catch(() => []))).then(L => [].concat(...L)).then(L => [window.HOPALMSAVE, window.HOIOSSAVE].map(S => S.find(L)).find(r => r.games.length) || { games: [] }).then(r => r.games.length ? r : window.HO5SAVE.find(u, name, window.HOMACSAVE.files)).then(r => r.games.length ? r : window.HOMACSAVE.find(u, name, more)).then(({ games, problem }) => {
    const open = (x0) => savedEarly(x0, (x) => crossing(x, (x2, own) => { UI.ownLook = !!own; opened(x2, x2 !== x); })), opened = (x, crossed) => { const S5 = x.game.palm ? window.HOPALMSAVE : x.game.ios ? window.HOIOSSAVE : x.game.ho5 ? window.HO5SAVE : null; let g; if (x.game.ios && window.HOSKINS && window.HOSKINS.current === 'android') x.game.rules = 'android'; /* (the two apps' files are the same) */ try { g = (S5 || window.HO2SAVE).convert(x.game, { name: lsGet('ho5.name') || '' }).G; } catch (e) { console.warn(e); toast(e.empty ? 'Nobody has joined the game in that file yet. Join it in the original first.' : 'That file isn’t a saved game this remake can read.'); return; } (S5 ? S5.keep(g, x.file, { name: lsGet('ho5.name') || '' }).catch((e) => console.warn(e)) : withFile(g, x.file)).then(() => next(HO.save(g), x.game.palm ? 'palm' : x.game.ios ? 'ios' : x.game.ho5 ? 'mac50' : x.game.rules === '12' ? 'mac12' : x.game.rules === '301' ? 'mac301' : x.game.rules === 'mac405' ? 'mac405' : x.game.rules === '405' ? 'win405' : 'mac20')); if (x.alone && x.year > 2000) toast('The game’s reports and battles weren’t found: they are in the Palm’s other two databases, ho-messages and ho-battle-records. Choose all three together, or a zip of them.'); if (x.game.sh4 && !x.game.history && x.year > 2000 && !crossed) toast(x.game.rules === '405' ? 'The game’s battles and graphs weren’t found: they are in its History file. Choose both files together, or a zip of the two.' : 'The game’s battles and graphs weren’t found: they are in its History file. Open the disk both files are on, or a zip of the two.'); };
    if (problem) return toast(MACWHY[problem]);
    if (!games.length) return next(null);
    if (games.length === 1) return open(games[0]);
    modal('Open…', el('div', null, el('p', null, 'That disk holds several saved games. Which one?'),
      el('ul', { style: 'list-style: none; margin: 10px 0 0; padding: 0;' }, ...games.map(x => el('li', { class: 'sgame', style: 'margin: 0 0 8px;' }, el('button', { type: 'button', class: 'sopen', translate: 'no', onclick: () => { closeModal(); open(x); } }, el('b', null, document.createTextNode(x.name)), ' ', el('span', null, String(x.year))))))), { cls: 'small' });
  }).catch((e) => { console.warn(e); toast('That file isn’t a saved game this remake can read.'); });
}
// a DOS 2.0 game opened in the Windows 3.1 look: Windows misread the end of the file (js/ho2-write.js asWindows). As the program did it, or read right (the patch's dosFile), asked each time; the patch box of New Game
// (ho5.patch) decides which comes first (Jake, 24 Dec 2026). go(the file's bytes to open); closing the window opens nothing
function dosInWindows(u, go) {
  const W = window.HO2WRITE, L = W && document.documentElement.dataset.os === 'win31' && window.HOSKINS && window.HOSKINS.current === 'dos' ? W.dosLoses(u) : null; if (!L) return go(u);
  const patch = lsGet('ho5.patch') === '1', b = (words, cls, f) => el('button', { type: 'button', class: cls, onclick: () => { closeModal(); f(); } }, words);
  const own = b('Its own look', 'quiet', () => { UI.ownLook = true; go(u); }), was = b('As the original did', patch ? 'quiet' : '', () => go(W.asWindows(u))), right = b('Read it right (patch)', patch ? '' : 'quiet', () => go(W.asWindows(u, true)));
  modal('Open', el('div', null, el('p', null, 'This game was saved by Spaceward Ho! 2.0 for DOS. Windows 2.0 opens it too, but the original misread the end of a DOS file:'),
    el('ul', null, L.homes ? el('li', null, `Home worlds lost: ${L.homes}.`) : null, L.sats ? el('li', null, `Satellites missing from Ship Power: ${L.sats}.`) : null, L.star ? el('li', null, `A star’s name that ends in odd signs: ${L.star}.`) : null),
    el('p', null, 'The unofficial patch reads the file as DOS wrote it.'),
    el('div', { class: 'btns right' }, own, ...(patch ? [was, right] : [right, was]))), { cls: 'mid' });
  (patch ? right : was).focus();
}
// a DOS or Windows 2.0 game opened in the Amiga 2.1's look: the 2.1 opens a PC's file (its own reader, js/gamefile20.js, by the Amiga's
// rules) but finds no year in it (report 10's long at +4, which DOS leaves 0): no year card, and Reports shows the file's first two
// reports alone; and a file whose people have no names yet it lets nobody into (DOSNAME and MILKYWAY on the English 2.1, 24 Dec 2026,
// private repo audit/game-files-20/). As the program did it, or by the patch (pcYear, pcName: js/rules-amiga.js), asked each time as
// dosInWindows asks; the patch box of New Game (ho5.patch) decides which comes first (Jake, 24 Dec 2026). go(the game's text) opens it
function pcInAmiga21(u, from, go, other) {
  const A = window.HOGameFile20; if (!A || !window.HOSKINS || window.HOSKINS.current !== 'amiga21') return other();
  const patch = lsGet('ho5.patch') === '1', b = (words, cls, f) => el('button', { type: 'button', class: cls, onclick: () => { closeModal(); f(); } }, words);
  let blank = false; try { blank = A.noNames(u); } catch (x) { return other(); }
  const read = (fix) => { let g; try { g = A.toGame(HO, u, Object.assign({ rules: 'amiga21', lang: titleLang() }, fix ? { pcYear: true, name: lsGet('ho5.name') || '' } : {})); } catch (x) { console.warn(x); toast('That game file couldn’t be read.'); return; } go(HO.save(g)); };
  const refuse = () => modal('Open', el('div', null, el('p', { style: 'white-space: pre-line' }, 'Sorry! But it is too late to enter your name\nThe game has already passed year 2000.\nSo you can`t enter anymore\nOtherwise: Too many fingers on keyboard error?'),
    el('p', null, 'The unofficial patch lets you in under your own name.'), el('div', { class: 'btns right' }, b('Ok, ok', '', () => {}))), { cls: 'mid alert' });
  const own = b('Its own look', 'quiet', () => { UI.ownLook = true; other(); }), was = b('As the original did', patch ? 'quiet' : '', () => blank ? refuse() : read(false)), right = b('Find the year (patch)', patch ? '' : 'quiet', () => read(true));
  modal('Open', el('div', null, el('p', null, `This game was saved by Spaceward Ho! ${(FROM20[from] || FROM20.dos)[0]}. The Amiga’s 2.1 opens it too, but the original couldn’t find the year in it: there is no year card, and the Reports window shows only the file’s first two reports.`),
    blank ? el('p', null, 'Nobody in it has a name yet (the DOS version writes one when its player joins), so the original let nobody in: “too late to enter your name”.') : null,
    el('p', null, blank ? 'The unofficial patch finds the year and lets you in under your own name.' : 'The unofficial patch finds the year.'),
    el('div', { class: 'btns right' }, own, ...(patch ? [was, right] : [right, was]))), { cls: 'mid' });
  (patch ? right : was).focus();
}
// (f: a file, or the list chosen: 4.0.5's game and its History are two)
function gameFile(f, next) {
  const L = f instanceof File ? [f] : [...f];
  Promise.all(L.map(f => f.arrayBuffer())).then((B) => {
    const all = L.map((f, i) => ({ name: f.name || '', data: new Uint8Array(B[i]) })), is = (x) => x.data.length > 0x1c00 && x.data[0] === 1 && x.data[1] === 0x95, at = Math.max(0, all.findIndex(is)), more = all.filter((x, i) => i !== at), f = L[at];
    const u = all[at].data, O = window.HO2SAVE, A = window.HOGameFile20;
    // an Amiga 2.0 or 2.1 game file (its text line ends LF where a PC's has CR LF): js/gamefile20.js, which writes them too
    if (A && u.length > 0x30 && u[0x1c] === 0x0a && O && O.is(u)) {
      // in the player's language, as New Game opens one (the file says none), and by the program of the look in use: the 2.1's in its look,
      // else the 2.0's (the file doesn't say which saved it; each reads it its own way: js/gamefile20.js V21)
      let g; try { g = A.toGame(HO, u, { lang: titleLang(), rules: window.HOSKINS && window.HOSKINS.current === 'amiga21' ? 'amiga21' : 'amiga' }); } catch (x) { console.warn(x); toast('That game file couldn’t be read.'); return; }
      return next(HO.save(g), 'amiga');
    }
    if (!O || !O.is(u)) {
      const text = () => u.subarray(0, 4096).includes(0) ? toast('That file isn’t a saved game this remake can read.') : next(new TextDecoder().decode(u), false);
      return window.HOMACSAVE ? macFile(u, f.name || '', (t, old) => t == null ? text() : next(t, old), more) : text();
    }
    // (in the Amiga 2.1's look, it is asked how first: pcInAmiga21; its 'amiga' is the program that opened it, so the look isn't asked again)
    pcInAmiga21(u, O.from(u), (t) => next(t, 'amiga'), () => dosInWindows(u, (u) => {
      let g; try { g = O.convert(u, { name: lsGet('ho5.name') || '' }).G; } catch (x) { console.warn(x); toast(x.empty ? 'Nobody has joined the game in that file yet. Join it in the original first.' : 'That file isn’t a saved game this remake can read.'); return; }
      withFile(g, u).then(() => next(HO.save(g), O.from(u)));
    }));
  }, () => toast('That file couldn’t be read.'));
}
function openSavedGames(id) {
  id = id || rulesId();
  const S = screensOf(id) || {}, L = savedGames(id);
  const fileIn = el('input', { type: 'file', multiple: true, hidden: true, onchange: (e) => {
    const f = [...e.target.files]; if (!f.length) return;
    gameFile(f, (t, old) => { if (old) return importPlain(t, old); withUnlocked(t, (t) => { try { HO.load(t); } catch (x) { toast('That file isn’t a saved game this remake can read.'); return; } if (!putGame(t)) return; closeScreen(); continueGame(); }); });
  } });
  const open = (g) => { if (G) save(); if (!putGame(g.data)) return; closeScreen(); continueGame(); };
  const download = (g) => {
    const a = el('a', { href: URL.createObjectURL(new Blob([g.data], { type: 'application/json' })), download: `${g.galaxy} ${g.year}.hogame`.replace(/[\\/:*?"<>|]+/g, '-') });
    document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    maybeSaveOffer();
  };
  const del = (g) => confirmBox(`Delete the game in ${g.galaxy} (${g.year})?`, () => {
    try { keepGames(id, savedGames(id).filter(x => x.id !== g.id)); } catch (e) {}
    openSavedGames(id);
  });
  // the iOS and Android apps' own scene (SavedGameScene): the skin draws it, the page keeps the games
  if (skinWindow('saved', { id, list: L, open, fromDisk: () => { document.body.append(fileIn); fileIn.click(); }, account: CLOUD ? () => { closeScreen(); openAccountSaves(); } : null, download, count: () => savedGames(id).length, back: () => { closeScreen(); maybeSaveOffer(); },
    del: (g) => { try { keepGames(id, savedGames(id).filter(x => x.id !== g.id)); } catch (e) {} },
    mount: (sc) => { closeScreen(); document.body.append(sc); UI.screen = sc; }, close: closeScreen })) { maybeSaveOffer(); return; }
  const rows = L.map(g => el('li', { class: 'sgame' },
    el('button', { class: 'sopen', onclick: () => open(g) }, el('b', null, g.galaxy), el('span', null, `${g.player} · ${g.over ? 'over in' : 'year'} ${g.year}`), el('small', null, new Date(g.when).toLocaleString())),
    el('button', { class: 'quiet', onclick: () => download(g), title: 'The app e-mailed a game; here it is saved as a file you can open again.' }, 'Download'),
    el('button', { class: 'quiet', onclick: () => del(g) }, 'Delete')));
  screen(S.savedGames || 'Saved Games', el('div', null,
    L.length ? el('ul', { class: 'slist' }, ...rows) : el('p', { class: 'sub' }, 'No saved games yet.'),
    el('div', { class: 'btns' }, el('button', { class: 'quiet', onclick: () => fileIn.click() }, 'Open a game file…'),
      CLOUD ? el('button', { class: 'quiet', onclick: () => openAccountSaves() }, 'Account saves…') : null, fileIn)), { cls: 'saved' });
  maybeSaveOffer();
}
function openHelpScreen() {
  const [url, name] = manualFor();
  if (skinWindow('help', url)) return;
  screen((screensOf(rulesId()) || {}).help || 'Help', el('div', { class: 'shelpbox' }, manualEnglish() ? inEnglish('This help is in English.') : null, el('iframe', { class: 'shelp', src: url, title: name })), { cls: 'helpscreen', back: 'Done' });
}
// Game Center's own windows (iOS: GKLeaderboardViewController,
// GKAchievementViewController), from the record the remake keeps
function openGameCenterScreen(tab) {
  const GC = HO.RULESETS[rulesId()] && HO.RULESETS[rulesId()].gameCenter; if (!GC) return;
  const rec = Object.assign(GC.blank(), gameCenterRec(GC) || {}), me0 = localStorage.getItem('ho5.name') || 'You';
  const seg = (items, cur, go) => el('div', { class: 'segmented', role: 'tablist' }, ...items.map(([k, t]) => el('button', { role: 'tab', 'aria-selected': k === cur ? 'true' : 'false', class: k === cur ? 'on' : '', onclick: () => go(k) }, t)));
  const boards = () => el('ul', { class: 'slist gc' }, ...GC.leaderboards.map(b => el('li', null, el('button', { class: 'sopen', onclick: () => board(b, 'all') }, el('b', null, b.title), el('span', null, `${fmt(rec[b.id] || 0)} · #1 of 1`)))));
  const board = (b, scope) => show('leaderboards', el('div', null,
    seg([['today', 'Today'], ['week', 'This Week'], ['all', 'All Time']], scope, (k) => board(b, k)),
    el('h3', { class: 'gch' }, b.title),
    el('ul', { class: 'slist gc' }, el('li', { class: 'gcrow' }, el('span', { class: 'gcrank' }, '1'), el('b', null, me0), el('span', { class: 'gcscore' }, fmt(rec[b.id] || 0)))),
    el('p', { class: 'sub' }, scope === 'all' ? 'Only this browser’s player is on the board.' : 'The remake keeps no dates for scores, so every period shows the same.'),
    el('button', { class: 'quiet', onclick: () => show('leaderboards') }, 'All leaderboards')));
  const ach = () => { const done = GC.achievements.filter(a => ((rec.achievements || {})[a.id] || 0) >= a.goal).length;
    return el('div', null, el('p', { class: 'sub' }, `${done} of ${GC.achievements.length} achievements completed`),
      el('ul', { class: 'slist gc' }, ...GC.achievements.map(a => { const n = (rec.achievements || {})[a.id] || 0, pc = Math.floor(100 * Math.min(n, a.goal) / a.goal);
        return el('li', { class: 'gcach' + (n >= a.goal ? ' done' : '') }, el('span', { class: 'gcicon', 'aria-hidden': 'true' }, n >= a.goal ? '★' : '☆'),
          el('span', null, el('b', null, a.title), el('small', null, n >= a.goal ? 'Completed' : a.goal > 1 ? `${fmt(n)} of ${fmt(a.goal)}` : 'Not yet')),
          el('span', { class: 'gcpct' }, pc + '%')); }))); };
  const show = (t, body) => screen('Game Center', el('div', null, seg([['leaderboards', 'Leaderboards'], ['achievements', 'Achievements']], t, (k) => show(k)),
    body || (t === 'achievements' ? ach() : boards()), el('p', { class: 'sub' }, GC.note || 'The app kept these on Game Center; here they stay in this browser.')), { cls: 'gamecenter', back: 'Done' });
  show(tab === 'achievements' ? 'achievements' : 'leaderboards');
}
// the title's buttons for these screens (the app's welcome screen)
function titleScreens() {
  const b = $('#titlescreen .tbtns'); if (!b) return;
  b.querySelectorAll('.tscreen').forEach(x => x.remove());
  const S = screensOf(chosenRules()); if (!S) return;
  const mk = (t, f) => el('button', { class: 'tscreen quiet', onclick: guard(f) }, t);
  if (S.savedGames) b.append(mk(S.savedGames, () => openSavedGames(chosenRules())));
  const GC = (HO.RULESETS[chosenRules()] || {}).gameCenter;
  if (S.gameCenterButtons && GC && GC.leaderboards.length) b.append(mk('Achievements', () => openGameCenterScreen('achievements')), mk('Leaderboards', () => openGameCenterScreen('leaderboards')));
}

// ----- online: the account, saves kept in it, the shared Hall (js/cloud.js) -----
// Everything here is optional and fails soft. With no HOCLOUD (the
// single-file build, a page opened from disk) none of it shows; with it, the
// Firebase SDK is fetched only when the player asks for something online
// (Account, Account saves, the Hall's Everyone list) or at one of the two
// offers below, or at start-up when this browser was signed in before. A
// player who never signs in plays exactly as before: browser saves only, no
// account made behind their back, no nagging. The browser saves ("ho5.save",
// the Saved Games slots) are kept as they always were, signed in or not: they
// are the offline option.
//
// Two offers, and only these, may suggest signing in, each at a moment that
// can't surprise: a game put in this computer's Hall of Fame or Shame (after
// the end of the game's own windows: "Put this game in the Hall everyone
// sees?") and a deliberate save (the Saved Games window, its Download). Each
// has a "Don't ask again" ("ho5.cloud.offer.<kind>"), is shown at most once a
// visit, never during a battle or on page load, never once signed in, and
// not at all when the SDK can't be loaded.
const CLOUD = window.HOCLOUD && HOCLOUD.supported ? HOCLOUD : null;
const cloudUser = () => (CLOUD && CLOUD.user) || null;
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
// "Google", "email", "guest": how the account signs in
const accountKind = (u) => u.anonymous ? 'a guest account (no email)' : u.google && u.password ? 'Google and email' : u.google ? 'Google' : 'email and password';
const dateText = (ms) => { try { return new Date(ms).toLocaleString(); } catch (e) { return ''; } };

// the title screen's account button, under the skin and look pickers
function titleAccount() {
  if (!CLOUD) return;
  let b = $('#tacct');
  if (!b) {
    const card = $('#titlescreen .tcard'); if (!card) return;
    b = el('button', { id: 'tacct', class: 'quiet tacct', type: 'button', onclick: () => openAccount() });
    const at = card.querySelector('.credit');
    const p = el('p', { class: 'tacctp' }, b);
    if (at) at.before(p); else card.append(p);
    CLOUD.onChange(() => titleAccount());
  }
  const u = cloudUser(), name = u ? u.name : CLOUD.wasSignedIn && !CLOUD.known ? CLOUD.lastName : null;
  b.textContent = name ? `Account: ${name}` : 'Sign in';
  b.setAttribute('aria-label', name ? `Account: signed in as ${name}` : 'Sign in to keep saved games in an account and share the Hall of Fame');
}

// the sign-in form: Google, email and password (sign in, create, forgot),
// guest. link: a guest adding Google or an email keeps its uid (and so its
// saves and Hall entries). after(user): what to do once signed in.
function signInForm(o) {
  o = o || {};
  const link = !!o.link;
  const status = el('p', { class: 'sub cloudmsg', role: 'alert' });
  const say = (t) => { status.textContent = t || ''; };
  const busy = (on) => f.querySelectorAll('button, input').forEach(x => { x.disabled = on; });
  const done = (u) => { busy(false); if (o.after) o.after(u || cloudUser()); };
  const run = (p, okText) => { busy(true); say('Working…'); return p.then((r) => { say(okText || ''); done(); return r; }, (e) => { busy(false); say(CLOUD.errorText(e)); }); };
  const email = el('input', { type: 'email', name: 'email', autocomplete: 'email', placeholder: 'you@example.com', 'aria-label': 'Email' });
  const pw = el('input', { type: 'password', name: 'password', autocomplete: link ? 'new-password' : 'current-password', placeholder: 'Password (6 letters or more)', 'aria-label': 'Password' });
  const f = el('form', { class: 'cloudform', onsubmit: (e) => { e.preventDefault(); } },
    el('p', null, link
      ? 'Add Google or an email and password to this guest account. It keeps everything it has: its saved games and its Hall entries.'
      : 'An account keeps your saved games, so they follow you to another computer, and puts your wins and losses in the Hall of Fame everyone sees. The game plays just the same without one.'),
    el('div', { class: 'btns' }, el('button', { type: 'button', onclick: () => run(link ? CLOUD.linkGoogle() : CLOUD.signInGoogle()) }, link ? 'Add a Google account' : 'Sign in with Google')),
    el('p', { class: 'sub' }, link ? 'Or an email and a password:' : 'Or with an email and a password:'),
    el('label', { class: 'cfield' }, el('span', null, 'Email'), email),
    el('label', { class: 'cfield' }, el('span', null, 'Password'), pw),
    el('div', { class: 'btns' },
      link ? el('button', { type: 'button', onclick: () => run(CLOUD.linkEmail(email.value, pw.value)) }, 'Add this email')
        : [el('button', { type: 'button', onclick: () => run(CLOUD.signInEmail(email.value, pw.value)) }, 'Sign in'),
          el('button', { type: 'button', class: 'quiet', onclick: () => run(CLOUD.createAccount(email.value, pw.value)) }, 'Create account'),
          el('button', { type: 'button', class: 'quiet', onclick: () => {
            if (!email.value.trim()) { say('Type your email address above, then click Forgot password again.'); return; }
            busy(true); say('Working…');
            CLOUD.resetPassword(email.value).then(() => { busy(false); say(`If there is an account for ${email.value.trim()}, an email with a link to choose a new password is on its way.`); }, (e) => { busy(false); say(CLOUD.errorText(e)); });
          } }, 'Forgot password?')]),
    link ? null : el('p', { class: 'sub' }, 'No email? Play as a guest: an account just for this browser. Add Google or an email to it later to keep it; a guest account that never gets one is deleted after 30 days.'),
    link ? null : el('div', { class: 'btns' }, el('button', { type: 'button', class: 'quiet', onclick: () => run(CLOUD.signInGuest()) }, 'Play as a guest')),
    status);
  return f;
}

// append what is there: the DOM's own append() writes a null as the text "null"
const put = (box, ...kids) => box.append(...kids.filter(k => k != null && k !== false));
// The Account window (the title's button, the Ho menu's Account…): who is
// signed in, the saves preference, Account saves…, a guest's upgrade, sign out
function openAccount(o) {
  if (!CLOUD) return;
  o = o || {};
  const body = el('div', { class: 'account' }, el('p', { class: 'sub' }, 'Connecting…'));
  modal('Account', body, { cls: 'small' });
  CLOUD.ready().then((ok) => {
    if (!body.isConnected) return;
    body.innerHTML = '';
    if (!ok) { body.append(el('p', null, 'Couldn’t load the account service. Check your connection and try again. Your games are saved in this browser either way.'), el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'OK'))); return; }
    const u = cloudUser(), err = CLOUD.takeRedirectError();
    if (err) body.append(el('p', { class: 'cloudmsg', role: 'alert' }, err));
    if (!u) {
      body.append(signInForm({ after: (nu) => { if (o.after) { closeModal(); o.after(nu); } else openAccount(); } }));
      return;
    }
    const keep = el('input', { type: 'checkbox', checked: CLOUD.keepSaves() ? 'checked' : false, onchange: (e) => { CLOUD.setKeepSaves(e.target.checked); if (e.target.checked && G) save(); } });
    put(body,
      el('p', null, 'Signed in as ', el('b', null, u.name), u.anonymous ? '' : ` (${accountKind(u)})`, u.anonymous ? ': a guest account, for this browser only.' : '.'),
      u.email && u.name !== u.email ? el('p', { class: 'sub' }, u.email) : null,
      el('label', { class: 'chk' }, keep, el('span', null, 'Keep my saved games in my account too (off: in this browser only)')),
      el('p', { class: 'sub' }, 'Games are always saved in this browser as well, so they play offline. In the account they are sent at End Turn, when you leave the page, and at most once a minute in between.'),
      // shared names: the stars winners named and the names in the names file, by version
      el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: CLOUD.useSharedNames() ? 'checked' : false, onchange: (e) => { CLOUD.setUseSharedNames(e.target.checked); if (e.target.checked) fetchSharedNames(rulesId()); } }),
        el('span', null, 'Use names other players have added')),
      el('p', { class: 'sub' }, 'The stars winners named and the names the 1.2 to 4.0.5 names file kept (players’ names for the computers, ship type names), from everyone playing the same version, join your own at New Game. The names you add go to everyone too.'),
      u.anonymous ? el('div', { class: 'guestup' }, el('p', { class: 'sub' }, 'A guest account is deleted after 30 days unless you add Google or an email to it. Adding one keeps its games and Hall entries.'),
        el('div', { class: 'btns' }, el('button', { type: 'button', onclick: () => { body.innerHTML = ''; body.append(signInForm({ link: true, after: () => openAccount(o) })); } }, 'Keep this account…'))) : null,
      el('div', { class: 'btns' },
        el('button', { type: 'button', onclick: () => openAccountSaves() }, 'Account saves…'),
        el('button', { type: 'button', onclick: () => openOnlineGames() }, 'My online games…'),
        el('button', { type: 'button', class: 'quiet', onclick: () => confirmBox(u.anonymous ? 'Sign out of the guest account? A guest can’t sign in again: its saved games in the account will be out of reach (they stay in this browser).' : 'Sign out? Your games stay saved in this browser.', () => {
          CLOUD.flushSave(); CLOUD.signOut().then(() => toast('Signed out.'), (e) => toast(CLOUD.errorText(e)));
        }) }, 'Sign out')),
      // privacy.html: what is kept, and deleting it all
      el('p', { class: 'sub' }, el('a', { href: 'privacy.html', target: '_blank', rel: 'noopener' }, 'Privacy and terms'), ' · ',
        el('a', { href: '#', onclick: (e) => { e.preventDefault(); confirmBox('Delete your account and everything in it: its saved games, its games in the shared Hall of Fame and the names it added for everyone? This can’t be undone. Games saved in this browser stay here.', () => {
          CLOUD.flushSave && CLOUD.flushSave();
          const halls = Object.keys(HO.RULESETS).filter(id => HO.RULESETS[id] && HO.RULESETS[id].hall);
          // every pool and kind a version shares names in
          const pools = {};
          for (const id of Object.keys(HO.RULESETS)) { const ks = nameKinds(id); if (ks.length) { const pl = namePool(id); pools[pl] = [...new Set((pools[pl] || []).concat(ks))]; } }
          CLOUD.deleteAccount(halls, Object.entries(pools)).then(() => { closeModal(); toast('Your account and its data are deleted.'); }, (e) => toast(CLOUD.errorText(e)));
        }, 'careful'); } }, 'Delete my account and data…')),
      el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'OK')));
    if (o.after) { const f = o.after; o.after = null; f(u); }
  });
}

// ----- saves in the account -----
// save() hands the game over each time; js/cloud.js sends it at End Turn
// (urgent), when the page is hidden, and at most once a minute otherwise,
// and only when it has changed. The browser copy's time ("ho5.save.when")
// tells Continue whether the account's copy is newer.
function cloudNoteSave(json, urgent) {
  // (an online game is kept in its own place: My online games)
  if (!CLOUD || !cloudUser() || !G || !G.gameId || G.online) return;
  const p = G.players[ME] || G.players[0];
  const s = { id: CLOUD.saveId(G.rules, G.gameId), rules: G.rules, edition: editionLabel(G.rules), year: G.year, player: p ? p.name : '',
    galaxy: (G.opts && G.opts.galaxy) || '', over: !!G.over, json, saved: Date.now() };
  CLOUD.noteSave(() => s, urgent);
}
if (CLOUD) CLOUD.onSaveProblem = (t) => toast(t);
// Open a game's text: the browser copy is replaced, as Saved Games does
function openGameText(t, when) {
  try { HO.load(t); } catch (x) { toast('That saved game can’t be read by this version of the remake.'); return false; }
  if (G) save();
  if (!putGame(t, when)) return false;
  closeModal(); closeScreen(); continueGame();
  return true;
}
// a game's text put in the browser as the one Continue opens. False, and said, when the browser has no room for it: the game on the screen stays (25 Dec 2026: the refusal had come up as a fault of the remake's)
function putGame(t, when) {
  let g = {}; try { g = JSON.parse(t); } catch (e) {}
  if (!storeGame(t, g.rules, g.gameId, g.online)) { toast(window.HONOSTORE ? 'To open a saved game, allow this site’s cookies and storage in your browser.' : 'There’s no room left in this browser for another saved game. Delete one in Saved Games.'); return false; }
  lsSet('ho5.save.when', String(when || Date.now())); return true;
}
const gameFileName = (g) => `${g.galaxy || 'Spaceward Ho'} ${g.year}.hogame`.replace(/[\\/:*?"<>|]+/g, '-');
// Optional password on an exported file (off unless the player turns it on;
// hot seat and every other way of playing never ask): one password for the
// file, kept as a salted PBKDF2 hash (Web Crypto) beside the game, never the
// password. The originals' passwords were each player's own, asked at their
// turn; a file is passed around whole, so one lock for the file stands in for
// them. It is a lock, not encryption: the game stays readable in the file.
const pwOK = () => !!(window.crypto && crypto.subtle && window.TextEncoder);
const pwB64 = (u) => btoa(String.fromCharCode.apply(null, u));
const pwUnB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function pwHash(pw, salt, iter) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(pw).normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  return pwB64(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, k, 256)));
}
async function pwProtect(text, pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iter = 100000;
  return JSON.stringify({ hoPassword: 1, kdf: 'PBKDF2-SHA256', iter, salt: pwB64(salt), hash: await pwHash(pw, salt, iter), game: text });
}
// a protected file's wrapper, or null for any other text
function pwWrapper(t) {
  if (typeof t !== 'string' || t.charCodeAt(0) !== 123) return null;
  try { const o = JSON.parse(t); return o && o.hoPassword === 1 && typeof o.game === 'string' && o.salt && o.hash ? o : null; } catch (x) { return null; }
}
// the file's text, ready for next(): asks for the password first when the file has one
function withUnlocked(t, next) {
  const w = pwWrapper(t);
  if (!w) return next(t);
  if (!pwOK()) { toast('This browser can’t check passwords here (it needs a secure page, https), so this file can’t be opened.'); return; }
  const pw = el('input', { type: 'password', autocomplete: 'off', required: true }), err = el('p', { class: 'note', role: 'alert' });
  const f = el('form', { class: 'pwask', onsubmit: (e) => {
    e.preventDefault();
    pwHash(pw.value, pwUnB64(w.salt), w.iter || 100000).then((h) => {
      if (h === w.hash) { closeModal(); next(w.game); } else { err.textContent = UIL.t('That isn’t the right password.'); pw.select(); }
    }, () => { err.textContent = UIL.t('That isn’t the right password.'); });
  } },
    el('p', null, 'Type the password it was exported with.'), el('label', null, el('span', null, 'Password'), ' ', pw), err,
    el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: closeModal }, 'Cancel'), el('button', { type: 'submit' }, 'Open')));
  modal('This file has a password', f, { cls: 'small' });
}
// what the version's own manual says about passwords (the first version whose
// manual says anything; 4.0.5's and 5.0.5's say nothing): { quote, manual, chapter }
function pwManual() {
  const two = ['dos', '12', 'mac20', 'amiga', 'amiga21'].includes(rulesId());
  return two ? { manual: 'Spaceward Ho! 2.0 manual (DOS)', quote: '(On the first turn, you may have to close the game, and then open it again, but type in the second player\'s name into the password dialog.)' }
    : { manual: 'Spaceward Ho! 3.0 manual (Mac 3.0.1)', quote: 'Log on, do your turn, and instead of ending the turn normally, choose “End Turn and Switch Players” from the “File” menu. This will close your game, reopen it for the other player, and let him enter his name and password.' };
}
// Export and import, for every version and with no account (the Game menu;
// Import also on the title screen): the same .hogame file Saved Games and
// Account saves give. An online game exports as a snapshot of this page's
// copy, and an imported one opens as a local game.
function exportGame() {
  if (!G) { toast('Start or continue a game first, then export it.'); return; }
  if (!G.gameId) G.gameId = Date.now(); noteReport505();
  // (4.0.5's file keeps what was said; an online game's lines are with the server: js/chat.js)
  const said = G.online && window.HOCHAT && HOCHAT.forFile(), G1 = said && said.length ? Object.assign(Object.create(Object.getPrototypeOf(G)), G, { chat405: said }) : G;
  const text = HO.save(G1), name = gameFileName({ galaxy: (G.opts && G.opts.galaxy) || 'Milky Way', year: G.year });
  const done = (out, locked) => {
    closeModal(); downloadText(out, name);
    if (G.online) toast('Exported a snapshot of this online game as it stands on this computer. Imported, it opens as a local game, not online.');
    else if (locked) toast('Exported with a password. Keep it: it can’t be recovered.');
    if (!(T.exported && T.exported())) maybeSaveOffer(); // (a skin's own word that the game was saved: 4.0.5's message box)
  };
  const can = pwOK(), M = pwManual();
  const err = el('p', { class: 'note', role: 'alert' });
  const pw1 = el('input', { type: 'password', autocomplete: 'new-password' }), pw2 = el('input', { type: 'password', autocomplete: 'new-password' });
  const fields = el('div', { class: 'pwfields' }, el('label', null, el('span', null, 'Password'), ' ', pw1), el('label', null, el('span', null, 'Type it again'), ' ', pw2));
  fields.hidden = true;
  const on = el('input', { type: 'checkbox', disabled: !can, onchange: () => { fields.hidden = !on.checked; err.textContent = ''; if (on.checked) pw1.focus(); } });
  const f = el('form', { class: 'pwexport', onsubmit: (e) => {
    e.preventDefault();
    if (!on.checked) return done(text, false);
    if (!pw1.value) { err.textContent = UIL.t('Type a password, or turn the password off.'); return; }
    if (pw1.value !== pw2.value) { err.textContent = UIL.t('The two passwords differ.'); return; }
    pwProtect(text, pw1.value).then((out) => done(out, true), () => { err.textContent = UIL.t('This browser can’t make a password here (it needs a secure page, https). The file can still be exported without one.'); });
  } },
    el('label', { class: 'chk' }, on, ' ', el('span', null, 'Protect the file with a password (optional)')),
    can ? null : el('p', { class: 'note' }, 'This browser can’t make a password here (it needs a secure page, https). The file can still be exported without one.'),
    fields, err,
    el('p', { class: 'sub' }, 'Off unless you turn it on, and the game plays the same either way. Whoever imports the file is asked for the password first. It is a lock for friends passing the file around, not a safe: the game is still readable in a text editor, and a forgotten password can’t be recovered.'),
    el('p', { class: 'note' }, 'What the original manual says about passwords:'),
    el('blockquote', { class: 'pwquote' }, M.quote, el('br'), el('small', null, '— ' + UIL.t(M.manual) + ', “' + UIL.t('Multiple Players') + '”')),
    // the game as an Amiga 2.0 game file, which the Amiga's own 2.1 opens (js/gamefile20.js, docs/game-file-20.md)
    /^amiga(21)?$/.test(G.rules) && window.HOGameFile20 ? el('p', { class: 'note' }, el('button', { type: 'button', class: 'quiet', onclick: () => {
      let bytes; try { bytes = window.HOGameFile20.fromGame(HO, G, {}); } catch (x) { toast('This game couldn’t be written as an Amiga game file.'); return; }
      const galaxy = String(G.galaxyName || (G.opts && G.opts.galaxy) || 'Galaxy').replace(/[\\/:*?"<>|]+/g, '-');
      closeModal(); downloadBytes(bytes, galaxy.toUpperCase() + '.HO!');
      toast('Saved as an Amiga game file: the Amiga’s Spaceward Ho! 2.1 opens it.');
    } }, 'Save as an Amiga game file (.HO!)')) : null,
    // the game as a saved game of the program itself: Mac 1.2, 2.0.1, 3.0.1, 4.0.5 and 5.0.5's (js/ho5-save.js) on a disk image, DOS and Windows 2.0's NAME.HO!, Windows 4.0.5's two files in a zip (js/ho2-write.js, docs/game-file-20.md)
    G.rules === 'original' ? el('p', { class: 'note' }, el('button', { type: 'button', class: 'quiet', onclick: () => {
      window.HO5SAVE.write(G, window.HOMACSAVE).then((o) => {
        closeModal(); downloadBytes(o.bytes, o.name);
        toast(o.warn.length ? 'Saved for the original, but it has no words for some of your reports, so they were left out.' : o.big ? 'Saved for the original as a MacBinary file, as the game is too large for a floppy disk: unpack it in a Mac emulator, then open the game with Spaceward Ho! 5.0.5.' : 'Saved for the original: open the disk in a Mac emulator, then the game with Spaceward Ho! 5.0.5.');
      }, (e) => { console.warn(e); toast('This game couldn’t be written as the original’s saved game.'); });
    } }, 'Save for the original Mac game (a disk image)')) : null,
    G.rules === 'palm' ? el('p', { class: 'note' }, el('button', { type: 'button', class: 'quiet', onclick: () => {
      window.HOPALMSAVE.write(G).then((o) => {
        closeModal(); downloadBytes(o.bytes, o.name);
        toast(o.warn.length ? 'Saved for the original, but it has no words for some of your reports, so they were left out.' : 'Saved for the original: unzip it and install the three databases on the Palm. They replace the game it has.');
      }, (e) => { console.warn(e); toast('This game couldn’t be written as the original’s saved game.'); });
    } }, 'Save for the original Palm game (a zip of its databases)')) : null,
    G.rules === 'ios' || G.rules === 'android' ? el('p', { class: 'note' }, el('button', { type: 'button', class: 'quiet', onclick: () => {
      window.HOIOSSAVE.write(G).then((o) => {
        closeModal(); downloadBytes(o.bytes, o.name);
        toast(o.warn.length ? 'Saved for the original, but it has no words for some of your reports, so they were left out.' : 'Saved for the original: put the file in the app’s Documents folder. The app has no command to bring one in, so that takes a tool on a computer.');
      }, (e) => { console.warn(e); toast('This game couldn’t be written as the original’s saved game.'); });
    } }, 'Save for the original app (a .game file)')) : null,
    window.HO2WRITE && window.HO2WRITE.KINDS[G.rules] ? el('p', { class: 'note' }, el('button', { type: 'button', class: 'quiet', onclick: () => {
      const pc = G.rules === 'dos';
      window.HO2WRITE.write(G1, { win: document.documentElement.dataset.os === 'win31' }).then((o) => {
        closeModal(); downloadBytes(o.bytes, o.name);
        toast(o.warn.length ? 'Saved for the original, but it has no words for some of your reports, so they were left out.' : pc ? 'Saved for the original: Spaceward Ho! 2.0 for DOS and Windows opens it.' : G.rules === '405' ? 'Saved for the original: unzip both files into the folder of Spaceward Ho! 4.0.5, then open the game there.' : G.rules === 'mac405' ? 'Saved for the original: open the disk in a Mac emulator, copy both files into the folder of Spaceward Ho! 4.0.5, then open the game there.' : G.rules === '301' ? 'Saved for the original: open the disk in a Mac emulator, then the game with Spaceward Ho! 3.0.1.' : G.rules === '12' ? 'Saved for the original: open the disk in a Mac emulator, then the game with Spaceward Ho! 1.2.' : 'Saved for the original: open the disk in a Mac emulator, then the game with Spaceward Ho! 2.0.1.');
      }, (e) => { console.warn(e); toast('This game couldn’t be written as the original’s saved game.'); });
    } }, G.rules === 'dos' ? 'Save for the original DOS or Windows game (.HO!)' : G.rules === '405' ? 'Save for the original Windows game (a zip of its two files)' : 'Save for the original Mac game (a disk image)')) : null,
    el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: closeModal }, 'Cancel'), el('button', { type: 'submit' }, 'Export')));
  modal('Export this game', f, { cls: 'mid' });
}
// Play by mail, the Amiga 2.1's Datei > Aufteilen and Vereinen (js/gamefile20.js split and join; Briefspiel.dok): Split writes a
// file for each person, "<n><GALAXY>.HO!", as the original does (silently); Join takes those files back. The original reads them from
// its own disk by name; a browser has to be given them, so Join asks for the files, and knows each by the one player it holds.
function amigaGameName() { return String(G.galaxyName || (G.opts && G.opts.galaxy) || 'Galaxy').replace(/[\\/:*?"<>|.]+/g, '-').toUpperCase() + '.HO!'; }
function amigaSplit() {
  const A = window.HOGameFile20; if (!G || !A) return;
  let files; try { files = A.split(A.fromGame(HO, G, {}), amigaGameName()); } catch (x) { console.warn(x); toast('This game couldn’t be written as an Amiga game file.'); return; }
  files.forEach((f, i) => setTimeout(() => downloadBytes(f.bytes, f.name), 400 * i));
}
function amigaJoin() {
  const A = window.HOGameFile20; if (!G || !A) return;
  const fileIn = el('input', { type: 'file', accept: '.HO!,.ho!', multiple: true, hidden: true, onchange: () => {
    const list = [...fileIn.files]; fileIn.remove(); if (!list.length) return;
    Promise.all(list.map(f => f.arrayBuffer())).then((bufs) => {
      const byN = {};
      for (const b of bufs) { try { const P = A.parse(b), mine = P.records.filter(x => x.tag === 'PLR'); if (mine.length === 1) byN[mine[0].ver - 1000] = new Uint8Array(b); } catch (x) { /* not a game file: the original skips what it can't read */ } }
      let J, g; try { J = A.join(A.fromGame(HO, G, {}), byN); g = A.toGame(HO, J.bytes, {}); } catch (x) { console.warn(x); toast('That game file couldn’t be read.'); return; }
      if (J.joined.length) openGameText(HO.save(g));
    });
  } });
  document.body.append(fileIn); fileIn.click();
}
function importGame() {
  const fileIn = el('input', { type: 'file', multiple: true, hidden: true, onchange: () => {
    const f = [...fileIn.files]; fileIn.remove();
    if (f.length) gameFile(f, (t, old) => old ? importPlain(t, old) : importText(t));
  } });
  document.body.append(fileIn); fileIn.click();
}
const importText = (t) => withUnlocked(t, importPlain);
// The program an original's file came from (HO2SAVE.from), its name and the skin and look that are it
const FROM20 = { dos: ['2.0 (DOS)', 'dos', 'dos'], win31: ['2.0 (Windows 3.1)', 'dos', 'win31'], amiga: ['2.x (Amiga)', 'amiga', 'workbench', ['amiga', 'amiga21']],
  // (a Mac's: any system's look, and 2.0.1's black and white one, is its own)
  mac12: ['1.2 (Mac)', 'mac12', 'system6', ['mac12']], mac20: ['2.0.1 (Mac)', 'mac2c', 'system7', ['mac2c', 'mac2']],
  mac301: ['3.0.1 (Mac)', 'mac3c', 'system7', ['mac3c', 'mac3']],
  mac405: ['4.0.5 (Mac)', 'mac4c', 'system75', ['mac4c', 'mac4']], win405: ['4.0.5 (Windows)', 'w95', 'win95', ['w95']],
  mac50: ['5.0.5 (Mac)', 'mac5', 'macos9', ['mac5']],
  palm: ['5 (Palm)', 'palm', 'palmos', ['palm']], ios: ['1.2.9 (iOS)', 'ios', 'ios10', ['ios', 'android']] };
function importPlain(t, old) { // (old: the original program it was saved by, a key of FROM20)
  let g;
  try { g = HO.load(t); } catch (x) { g = null; }
  if (!g || !Array.isArray(g.players) || !Array.isArray(g.stars)) { toast('That file isn’t a saved game this remake can read.'); return; }
  const online = !!g.online;
  if (online) { delete g.online; t = HO.save(g); } // a local game from here on
  const go = () => {
    if (G && G.online) leaveOnlineView();
    // a file of another version's than the look in use: offered its own (Jake, 23 Dec 2026)
    const F = FROM20[old], H = window.HOSKINS, ownLook = UI.ownLook; UI.ownLook = false;
    if (F && H && ownLook) return own(F); // (chosen already: crossing)
    if (F && H && H.list.some(s => s.id === F[1]) && (F[3] ? !F[3].includes(H.current) : H.current !== F[1] || H.os !== F[2])) return askLook(F);
    open();
  };
  // (a window of the remake's own, not a skin's Yes/No box: the second button opens the game too, and closing it opens it in this look)
  const askLook = (F) => {
    let to = null;
    const b = (words, cls, look) => el('button', { type: 'button', class: cls, onclick: () => { to = look; closeModal(); } }, words);
    modal('Open…', el('div', null, el('p', null, `This game was saved by Spaceward Ho! ${F[0]}. Play it in that version’s own look?`), el('div', { class: 'btns right' }, b('This look', 'quiet', null), b('Its own look', '', F))),
      { cls: 'small alert', onClose: () => { if (to) own(to); else open(); } });
  };
  const own = (F) => { // the game kept as the one to go on with, in the other skin (or its other look)
    g.opts.os = F[2]; t = HO.save(g);
    if (window.HOSKINS.current === F[1]) return open();
    if (G) save(); if (!putGame(t)) return; G = null; window.HOSKINS.switchTo(F[1], F[2]);
  };
  const open = () => {
    if (openGameText(t) && !old) toast(online ? 'This was an online game. It opens here as a local game, every player on this computer: nothing done in it reaches the online game.' : 'The imported game is open.');
  };
  // a game in progress (playing, or waiting behind Continue) is asked about
  // first; an online game's copy here is only a cache, so it isn't
  let cur = G;
  if (!cur && lsGet('ho5.save')) try { cur = HO.load(lsGet('ho5.save')); } catch (x) { cur = null; }
  if (!cur || cur.over || cur.online) return go();
  const kept = (screensOf(cur.rules) || {}).savedGames ? `It stays in ${(screensOf(cur.rules) || {}).savedGames}.` : 'It will be gone unless you export it first (Export this game…).';
  confirmBox(`Open the imported game in place of the game in progress? ${kept}`, go);
}
// The Account saves window: every game kept in the account, newest first,
// for every ruleset: Open, Download (the .hogame file Saved Games gives),
// Delete; and "Save this game to the account now"
function openAccountSaves() {
  if (!CLOUD) return;
  if (!cloudUser()) { openAccount({ after: () => openAccountSaves() }); return; }
  const body = el('div', { class: 'acsaves' }, el('p', { class: 'sub' }, 'Loading your saved games…'));
  modal('Account saves', body, { cls: 'mid' });
  const fill = () => CLOUD.listSaves().then((L) => {
    if (!body.isConnected) return;
    body.innerHTML = '';
    const now = G && G.gameId ? CLOUD.saveId(G.rules, G.gameId) : null;
    const rows = L.map(g => el('li', { class: 'acsave' + (g.id === now ? ' cur' : '') },
      el('div', { class: 'acinfo' }, el('b', null, g.galaxy || 'Galaxy'), ' ', el('span', null, `${g.player || ''} · ${g.over ? 'over in' : 'year'} ${g.year}${g.id === now ? ' · playing now' : ''}`),
        el('br'), el('small', null, `${g.edition || g.rules} · ${dateText(g.updated)} · ${Math.max(1, Math.round((g.size || 0) / 1024))} KB`)),
      el('span', { class: 'btns' },
        el('button', { type: 'button', onclick: () => CLOUD.getSave(g).then(t => t ? openGameText(t, g.saved) : toast('That game is no longer in the account.'), e => toast(CLOUD.errorText(e))) }, 'Open'),
        el('button', { type: 'button', class: 'quiet', onclick: () => CLOUD.getSave(g).then(t => { if (t) downloadText(t, gameFileName(g)); }, e => toast(CLOUD.errorText(e))) }, 'Download'),
        el('button', { type: 'button', class: 'quiet', onclick: () => confirmBox(`Delete the game in ${g.galaxy || 'this galaxy'} (${g.year}) from your account? A copy in this browser stays.`, () => {
          CLOUD.deleteSave(g.id).then(() => { toast('Deleted from your account.'); openAccountSaves(); }, e => toast(CLOUD.errorText(e)));
        }) }, 'Delete'))));
    put(body,
      L.length ? el('ul', { class: 'aclist' }, ...rows) : el('p', { class: 'sub' }, 'No games in your account yet.'),
      CLOUD.keepSaves() ? null : el('p', { class: 'sub' }, 'Keeping saved games in the account is off (Account…), so new games stay in this browser only.'),
      el('div', { class: 'btns right' },
        G ? el('button', { type: 'button', class: 'quiet', onclick: () => {
          save();
          const p = G.players[ME] || G.players[0];
          CLOUD.uploadNow({ id: CLOUD.saveId(G.rules, G.gameId), rules: G.rules, edition: editionLabel(G.rules), year: G.year, player: p ? p.name : '', galaxy: (G.opts && G.opts.galaxy) || '', over: !!G.over, json: HO.save(G), saved: Date.now() })
            .then((r) => { if (r === 'big') return; toast(r === 'off' ? 'Sign in first.' : 'This game is saved in your account.'); if (body.isConnected) openAccountSaves(); }, e => toast(CLOUD.errorText(e)));
        } }, 'Save this game to the account now') : null,
        el('button', { type: 'button', onclick: closeModal }, 'OK')));
  }, (e) => { if (body.isConnected) { body.innerHTML = ''; body.append(el('p', null, CLOUD.errorText(e)), el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'OK'))); } });
  fill();
}
// Continue: when this browser's game has a copy in the account that is newer
// (played on another computer), ask which to play. Gives up after 5 seconds
// (or with no network) and plays this browser's copy.
function continueChecked() {
  const raw = lsGet('ho5.save');
  if (!CLOUD || !raw || !(cloudUser() || CLOUD.wasSignedIn) || !CLOUD.keepSaves()) { continueGame(); return; }
  let g0 = null; try { g0 = JSON.parse(raw); } catch (e) {}
  if (!g0 || !g0.gameId) { continueGame(); return; }
  const id = CLOUD.saveId(g0.rules, g0.gameId), when = +lsGet('ho5.save.when') || 0;
  const btn = $('#tcont'); if (btn) btn.disabled = true;
  const go = (f) => { if (btn) btn.disabled = false; f(); };
  CLOUD.within(CLOUD.ready().then(ok => ok && cloudUser() ? CLOUD.saveInfo(id) : null).catch(() => null), 5000, null).then((c) => {
    const newer = c && c.hash !== CLOUD.hash(raw) && (c.year > g0.year || (c.year === g0.year && c.saved > when + 2000));
    if (!newer) { go(() => continueGame()); return; }
    go(() => {
      const body = el('div', null,
        el('p', null, `The copy of this game in your account is newer: the year ${c.year}, saved ${dateText(c.saved)}, probably on another computer. This browser’s copy is the year ${g0.year}${when ? `, saved ${dateText(when)}` : ''}.`),
        el('p', { class: 'sub' }, 'The one you don’t choose is replaced the next time the game is saved.'),
        el('div', { class: 'btns right' },
          el('button', { type: 'button', class: 'quiet', onclick: () => { closeModal(); continueGame(); } }, 'This browser’s copy'),
          el('button', { type: 'button', onclick: () => CLOUD.getSave(c).then(t => { if (!t || !openGameText(t, c.saved)) { closeModal(); continueGame(); } }, (e) => { toast(CLOUD.errorText(e)); closeModal(); continueGame(); }) }, 'The account’s copy')));
      modal('Which copy?', body, { cls: 'small', sticky: true });
    });
  });
}

// ----- the shared Hall of Fame -----
// recordHall's entries, posted when signed in; otherwise kept for the offer
UI.hallWaiting = [];
function cloudHall(rec) {
  if (!CLOUD) return;
  if (cloudUser()) { postHallEntry(rec); return; }
  if (offerAllowed('hall')) UI.hallWaiting.push(rec);
}
function postHallEntry(rec) {
  return CLOUD.postHall(rec).then((r) => {
    // the name didn't pass js/decency.js: said once a name
    if (r && r.renamed && lsGet('ho5.cloud.renamed') !== r.name + '|' + rec.name) {
      lsSet('ho5.cloud.renamed', r.name + '|' + rec.name);
      toast(`“${rec.name}” can’t go on the Hall everyone sees, so your game is there as “${r.name}”.`);
    }
    return r;
  }, () => null);
}
const offerKey = (kind) => 'ho5.cloud.offer.' + kind;
UI.offered = {};
function offerAllowed(kind) {
  return !!CLOUD && !cloudUser() && !CLOUD.wasSignedIn && lsGet(offerKey(kind)) !== 'no' && !UI.offered[kind] && navigator.onLine !== false;
}
// nothing else on screen: no window, no battle, no screen, the title hidden
const quietMoment = () => !UI.modal && !UI.screen && !document.querySelector('.scrim') && $('#titlescreen') && $('#titlescreen').hidden;
// The offer itself: text, then Sign in / Play as a guest / Not now and
// "Don't ask again". then(user) runs once signed in either way.
function showOffer(kind, title, text, then, no) {
  if (!offerAllowed(kind)) return;
  UI.offered[kind] = true;
  // the SDK first, so an offer that can't be taken up is never shown
  CLOUD.within(CLOUD.loadSdk(), 8000, false).then((ok) => {
    if (!ok || cloudUser() || UI.modal) return;
    const never = el('input', { type: 'checkbox' });
    const remember = () => { if (never.checked) lsSet(offerKey(kind), 'no'); };
    const status = el('p', { class: 'sub cloudmsg', role: 'alert' });
    const body = el('div', { class: 'offer' }, el('p', null, text),
      el('p', { class: 'sub' }, 'A guest account needs no email; add one later to keep it.'),
      el('label', { class: 'chk' }, never, el('span', null, 'Don’t ask again')), status,
      el('div', { class: 'btns right' },
        el('button', { type: 'button', class: 'quiet', onclick: () => { remember(); closeModal(); if (no) no(); } }, 'Not now'),
        el('button', { type: 'button', class: 'quiet', onclick: (e) => {
          remember(); e.target.disabled = true; status.textContent = 'Working…';
          CLOUD.signInGuest().then(() => { closeModal(); then(cloudUser()); }, (er) => { e.target.disabled = false; status.textContent = CLOUD.errorText(er); });
        } }, 'Play as a guest'),
        el('button', { type: 'button', onclick: () => { remember(); closeModal(); openAccount({ after: (u) => { if (u) then(u); } }); } }, 'Sign in')));
    modal(title, body, { cls: 'small' });
  });
}
// (a) after a game goes in this computer's Hall, once the game's own
// end-of-game windows are done (renderMsg calls this when nothing is left)
function maybeHallOffer() {
  if (!CLOUD || !UI.hallWaiting.length || cloudUser()) return;
  setTimeout(() => {
    if (!UI.hallWaiting.length || !quietMoment() || (G && G.over && winPending())) return;
    const rec = UI.hallWaiting[UI.hallWaiting.length - 1], hall = rec.kind === 'shame' ? 'Hall of Shame' : 'Hall of Fame';
    showOffer('hall', hall, `Put this game in the ${hall} everyone sees? Your name and the game’s settings go on the shared ${hall} for ${rec.edition}.`, () => {
      const L = UI.hallWaiting.splice(0);
      Promise.all(L.map(postHallEntry)).then(rs => { if (rs.some(Boolean)) toast(`Your game is in the ${hall} everyone sees.`); });
    }, () => { UI.hallWaiting = []; }); // Not now: nothing is posted
  }, 600);
}
// (b) a deliberate save: the Saved Games window, its Download
function maybeSaveOffer() {
  if (!CLOUD) return;
  setTimeout(() => {
    if (!offerAllowed('saves') || UI.modal || document.querySelector('.battle')) return;
    showOffer('saves', 'Saved games', 'Keep your saved games in an account too, so they follow you to another computer?', () => { CLOUD.setKeepSaves(true); if (G) save(); toast('Your saved games will be kept in your account too.'); });
  }, 400);
}
// a sign-in from anywhere posts what the Hall offer was holding
if (CLOUD) CLOUD.onChange((u) => { if (u && UI.hallWaiting.length) { const L = UI.hallWaiting.splice(0); L.forEach(postHallEntry); } });
// and fetches the shared names of the version last chosen (once a day)
if (CLOUD) CLOUD.onChange((u) => { if (u) fetchSharedNames(rulesId()); });
if (CLOUD) CLOUD.onChange((u) => { if (u) starByCatchUp(); });
if (CLOUD) setTimeout(() => { try { CLOUD.sendCounts(); } catch (e) {} }, 5000); // (what the last visit didn't send)
// ----- the player's language in the account (users/{uid}/prefs/main) -----
// Signed in, the title screen's Language follows the player: when the account
// is known (a sign-in, or at start-up when this browser was signed in) the
// account's choice and this browser's are compared and the most recent is
// kept in both; a choice made while signed in is sent at once. Not signed
// in: this browser only (HOUI.pref). Neither ever loads the SDK.
function cloudPrefsSync() {
  if (!CLOUD || !cloudUser() || !CLOUD.getPrefs) return Promise.resolve(null);
  return CLOUD.getPrefs().then((r) => {
    const mine = UIL.pref.get(), at = UIL.pref.at();
    if (r && (!mine || r.updated > at)) {
      // the account's is newer (or this browser has none): it is the choice here too
      UIL.pref.set(r.lang, r.updated);
      if (!G && UIL.lang !== r.lang) UIL.set(r.lang);
      return 'got';
    }
    if (mine && (!r || (at > r.updated && r.lang !== mine))) { cloudPrefsUp(); return 'sent'; }
    return 'same';
  }).catch(() => null);
}
function cloudPrefsUp() {
  const l = UIL.pref.get();
  if (!CLOUD || !cloudUser() || !CLOUD.setPrefs || !l) return;
  // the server's time of the choice, so this browser compares like the account
  CLOUD.setPrefs({ lang: l }).then((t) => { if (t && UIL.pref.get() === l) UIL.pref.set(l, t); }).catch(() => null);
}
if (CLOUD) CLOUD.onChange((u) => { if (u) cloudPrefsSync(); });

// The Hall window's Everyone list: the 25 newest or best entries of this
// ruleset's shared Hall, in the version's own columns
function hallEveryone(kind, ed, cells, cols, box, order, onRows, list) {
  box.innerHTML = '';
  box.append(el('p', { class: 'sub' }, 'Loading the Hall everyone shares…'));
  // (every edition's: each edition's 25, newest or best of them all first; js/cloud.js keeps a Hall per ruleset)
  const eds = ed === '*' ? (list || hallRulesets)() : [ed];
  Promise.all(eds.map(r => CLOUD.hallTop(r, kind, order).then(L => L.map(e => Object.assign({ rules: r }, e))))).then((Ls) => {
    const key = (e) => order === 'top' ? (e.difficulty || 0) : (e.time || 0);
    const L = Ls.flat().sort((a, b) => key(b) - key(a)).slice(0, 25);
    box.innerHTML = '';
    onRows(L);
    box.append(hallListBox(L.map(cells), cols, 0, (i) => onRows(L, i), (i) => onRows(L, i, true)));
    if (!L.length) box.append(el('p', { class: 'sub' }, 'Nobody is in it yet.'));
    if (!cloudUser()) box.append(el('p', { class: 'sub' }, 'Sign in, or play as a guest, to add your games here.'));
  }, (e) => { box.innerHTML = ''; box.append(el('p', { class: 'sub' }, CLOUD.errorText(e))); onRows([]); });
}

// ----- online play (js/online.js, js/cloud.js "online play") -----
// Several people, each on their own computer, play one game turn by turn,
// as the originals' network play had it, with no server but Firestore.
// - New Game's "Play online…" takes the window's settings to a lobby: the
//   host picks the seats (people), and others join by its code or link
//   (?join=CODE), signed in (a guest will do). Computers fill the seats left
//   empty, as they fill a game's other places; the host starts it when ready.
// - Each player plays their own turn on their own page, against the shared
//   state, and sees only their own empire, as hot seat shows each player
//   theirs. js/online.js records what they do (the orders); End Turn sends
//   them. When the last player's orders are in, their page plays the turn
//   (every seat's orders in seat order, then the turn itself) and writes the
//   new state, once (a transaction on the turn number); every page picks it
//   up (a realtime listener), plays the same orders itself to check it gets
//   the same game, and shows the new year's reports with a toast.
// - In the meantime the page says who the turn waits for ("Waiting for:
//   Alice, Bob"); the host can end a turn for someone ("End turn for…"), as
//   the time limit (4.0.5, 5.0.5) does on that player's own page. A player
//   may resign (a computer plays their empire from the next turn) or leave.
// - "My online games" (New Game, Account) lists the account's games, to
//   open from any computer: the game is in Firestore, and this browser's
//   save ("ho5.save", "ho5.online.<id>" for a turn in progress) is a cache.
// Nothing here runs for a game on one computer, and nothing loads until a
// player asks for online play (js/online.js comes with it, js/cloud.js's SDK
// with the sign-in).
const ONL = { id: null, card: null, seat: -1, start: null, turn: -1, sent: false, justSent: false, arriving: -1, done: {}, unsub: [], unsubO: [], timer: 0, busy: false, checks: [], self: [], processed: {} };
const OL = () => window.HOONLINE;
function loadOnline() { return OL() ? Promise.resolve(true) : new Promise((res) => { const s = el('script', { src: 'js/online.js' }); s.onload = () => res(!!OL()); s.onerror = () => res(false); document.head.append(s); }); }
// the page's record of a turn in progress (its orders so far), for a reload or another skin
const turnKey = (id) => 'ho5.online.' + id;
const onlineNames = () => (ONL.card ? (ONL.card.seats || []).map(u => ((ONL.card.names || {})[u] || {}).name || 'Player') : []);
// the test tools read where the page is (read only)
window.HOONLINE_VIEW = () => ({ id: ONL.id, turn: ONL.turn, seat: ONL.seat, status: ONL.card && ONL.card.status, sent: ONL.sent, digest: ONL.start && OL() ? OL().digest(ONL.start) : null,
  year: G && G.online ? G.year : null, battles: G && G.online ? G.stat.battles : 0, waiting: onlineWaiting().map(pid => onlineNames()[pid]), checks: ONL.checks.slice(), self: ONL.self.slice(), over: !!(G && G.over) });
// and, for a replay that didn't match, what it was played from (the turn this page played last, and the one it replayed)
window.HOONLINE_DEBUG = () => ({ played: ONL.lastPlayed || null, mismatch: ONL.lastMismatch || null });
// sign in first (the Account window), then fn(user)
function withAccount(fn) {
  if (!CLOUD) return;
  if (cloudUser()) { fn(cloudUser()); return; }
  CLOUD.ready().then(() => { if (cloudUser()) fn(cloudUser()); else openAccount({ after: (u) => { if (u) fn(u); } }); });
}
function stopOrders() { for (const u of ONL.unsubO.splice(0)) { try { u(); } catch (e) {} } clearTimeout(ONL.timer); }
function stopWatching() { stopOrders(); for (const u of ONL.unsub.splice(0)) { try { u(); } catch (e) {} } }
// Typed chat (js/chat.js; rs.typedChat: 5.0.5's and 4.0.5's games): the lines written for this player, kept with the game in
// Firestore (js/cloud.js watchChat). Only a game whose version had it asks for them. A line of one's own is taken away after CHAT_TURNS turns.
const CHAT_TURNS = 20;
function watchChat(id) {
  if (!window.HOCHAT || !HOCHAT.rule()) return;
  let first = true; const { keep, lobby } = HOCHAT.rule();
  ONL.unsub.push(CLOUD.games.watchChat(id, (lines) => {
    if (ONL.id !== id) return;
    const now = ONL.card ? ONL.card.turn : 0, old = first ? (keep ? lines.slice(0, -keep).filter(l => l.mine) : lines.filter(l => l.mine && l.turn < now - CHAT_TURNS)).map(l => l.id) : []; // (4.0.5's: once twenty more have been said, as its file)
    if (old.length) CLOUD.games.dropChat(id, old).catch(() => null);
    HOCHAT.receive(lines, first); first = false;
  }, null, lobby));
}
// to: -4 everyone, -3 allies, -2 best buddies, or a player's number; pids: who it is for
function sendChatLine(to, pids, text) {
  const c = ONL.card, id = ONL.id; if (!c || !G || !G.online) return Promise.resolve(false);
  return CLOUD.games.sendChat(id, { seat: ONL.seat, to, uids: pids.map(p => c.seats[p]).filter(Boolean), text, turn: Math.min(ONL.turn, c.turn) }).then(() => true, (e) => { toast(CLOUD.errorText(e)); return false; });
}
// Chat in the lobby (rs.typedChat.lobby: 4.0.5's): a line there is "Player #2: ..." by who joined when, and for whoever is in the game, those who join later too
// (firestore.rules: until they are published with this in them, the box says the line couldn't be sent)
function lobbyChat(id, c) {
  const rs = window.HOCHAT && HO.RULESETS[c.rules] ? HO.rulesIn(c.rules, null, !!(c.opts && c.opts.patch)) : {}, uid = cloudUser() && cloudUser().uid; if (!rs.typedChat || !rs.typedChat.lobby) return null;
  const W = HOCHAT.waiting({ rs, rules: c.rules, opts: c.opts, send: (text) => {
    const k = ONL.card && ONL.id === id ? ONL.card.members.indexOf(uid) : -1; if (k < 0) return Promise.resolve(false);
    return CLOUD.games.sendChat(id, { seat: 100 + k, to: -4, uids: ['*'], text, turn: 0 }).then(() => true, (e) => { toast(CLOUD.errorText(e)); return false; });
  } });
  let first = true; ONL.unsub.push(CLOUD.games.watchChat(id, (lines) => { if (ONL.id !== id || (ONL.card && ONL.card.status !== 'lobby')) return; W.receive(lines, first); first = false; }, null, 'only'));
  return W;
}
function leaveOnlineView() { stopWatching(); if (OL() && OL().recording) OL().stop(); ONL.id = null; ONL.card = null; ONL.start = null; ONL.turn = -1; ONL.sent = false; }

// ----- the lobby -----
// Play online… from New Game: the window's settings (options()) make the lobby
function hostOnline(options) {
  withAccount(() => {
    let r;
    try { r = options(); } catch (e) { showBug(e, 'Play online'); return; }
    const { d, o } = r, rs = HO.RULESETS[o.rules] ? HO.rulesIn(o.rules, o.lang || null, !!o.patch) : {};
    if ((HO.maxHumans(rs, !!o.patch) || 8) < 2) { toast(`${editionLabel(o.rules)} is for one player: online play needs a version several people can play.`); return; }
    // the page's own look stays its own; the seed is drawn when the game starts
    for (const k of ['sounds', 'os', 'humans']) delete o[k];
    const seats = Math.min(Math.max(2, +d.humans || 2), Math.min(20, HO.maxHumans(rs, !!o.patch) || 8));
    closeModal();
    const body = el('div', { class: 'lobby' }, el('p', { class: 'sub' }, 'Making the game…'));
    modal('Play online', body, { cls: 'small', sticky: true });
    CLOUD.games.create({ rules: o.rules, edition: editionLabel(o.rules), galaxy: o.galaxy, opts: o, nSeats: seats, name: o.name, female: !!o.female })
      .then(({ id }) => openLobby(id), (e) => { body.innerHTML = ''; put(body, el('p', null, CLOUD.errorText(e)), el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'OK'))); });
  });
}
// the lobby window, for the host and for those who joined, live
function openLobby(id) {
  leaveOnlineView();
  ONL.id = id;
  const body = el('div', { class: 'lobby' }, el('p', { class: 'sub' }, 'Connecting…'));
  modal('Online game', body, { cls: 'small', sticky: true, onClose: () => { if (ONL.id === id && (!ONL.card || ONL.card.status === 'lobby')) leaveOnlineView(); } });
  const uid = cloudUser() && cloudUser().uid; let talk;
  const draw0 = (c) => {
    if (!body.isConnected) return;
    if (!c) { if (talk) CLOUD.games.dropChat(id).catch(() => null); body.innerHTML = ''; put(body, el('p', null, 'This game is gone: its host cancelled it, or you are no longer in it.'), el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'OK'))); leaveOnlineView(); return; }
    ONL.card = c;
    if (c.status !== 'lobby') { closeModal(); openOnlineGame(id); return; }
    if (talk === undefined) talk = lobbyChat(id, c); // (made once: the window is drawn again at every change, and the field keeps what is being typed)
    const host = c.host === uid, link = `${location.origin}${location.pathname}?join=${c.code}`;
    const rs = HO.RULESETS[c.rules] ? HO.rulesIn(c.rules, (c.opts && c.opts.lang) || null, !!(c.opts && c.opts.patch)) : {}, maxSeats = Math.min(20, HO.maxHumans(rs, !!(c.opts && c.opts.patch)) || 8);
    const seatSel = el('select', { 'aria-label': 'Seats', disabled: host ? false : 'disabled', onchange: (e) => CLOUD.games.settle(id, { nSeats: +e.target.value }).catch(er => toast(CLOUD.errorText(er))) },
      ...[...Array(maxSeats - 1).keys()].map(i => i + 2).filter(n => n >= c.members.length).map(n => el('option', { value: String(n), selected: n === c.nSeats ? 'selected' : false }, String(n))));
    const names = c.members.map((u, i) => el('li', null, `${i + 1}. ${((c.names || {})[u] || {}).name || 'Player'}${u === c.host ? ' (host)' : ''}${u === uid ? ' (you)' : ''}`));
    for (let i = c.members.length; i < c.nSeats; i++) names.push(el('li', { class: 'sub' }, `${i + 1}. (open: a computer plays it if nobody joins)`));
    body.innerHTML = '';
    put(body,
      el('p', null, `${c.galaxy || 'Galaxy'} · ${c.edition || c.rules}`),
      el('p', { class: 'lobbycode' }, 'Code: ', el('b', { class: 'code' }, c.code)),
      el('p', { class: 'sub' }, 'Others join with this code (New Game, Play online…, Join), or this link: ', el('a', { href: link, class: 'joinlink' }, link), ' ',
        el('button', { type: 'button', class: 'quiet', onclick: () => { try { navigator.clipboard.writeText(link).then(() => toast('The link is copied.'), () => toast(link)); } catch (e) { toast(link); } } }, 'Copy link')),
      el('label', null, el('span', null, 'Seats (people)'), seatSel),
      el('ul', { class: 'lobbylist' }, ...names), talk && talk.el,
      el('p', { class: 'sub' }, 'Players must be signed in (a guest account will do). Each plays their own turn on their own computer; the year moves on when everyone has ended theirs.'),
      el('div', { class: 'btns right' },
        host ? el('button', { type: 'button', class: 'quiet', onclick: () => confirmBox('Cancel this game? Those who joined are told it is gone.', () => CLOUD.games.cancel(id, c.code).then(() => { leaveOnlineView(); toast('The game is cancelled.'); }, e => toast(CLOUD.errorText(e)))) }, 'Cancel game')
          : el('button', { type: 'button', class: 'quiet', onclick: () => CLOUD.games.leaveLobby(id).then(() => { leaveOnlineView(); closeModal(); toast('You left the game.'); }, e => toast(CLOUD.errorText(e))) }, 'Leave'),
        host ? el('button', { type: 'button', disabled: c.members.length < 2 ? 'disabled' : false, onclick: (e) => { e.target.disabled = true; startOnline(c).catch((er) => { e.target.disabled = false; toast(CLOUD.errorText(er)); }); } }, c.members.length < 2 ? 'Start (waiting for players)' : 'Start the game')
          : el('span', { class: 'sub' }, 'Waiting for the host to start…')));
  };
  loadOnline().then((ok) => {
    if (!ok) { body.innerHTML = ''; body.append(el('p', null, 'Couldn’t load online play. Check your connection and try again.')); return; }
    ONL.unsub.push(CLOUD.games.watch(id, draw0));
  });
}
// the host starts it: the game made from the lobby's settings, a seat for
// each player in the order they joined, computers in the seats left
function startOnline(c) {
  const o = JSON.parse(c.opts || '{}');
  o.humans = c.members.map(u => ({ name: ((c.names || {})[u] || {}).name || 'Player', female: !!((c.names || {})[u] || {}).female }));
  o.computers = Math.max(0, (+o.computers || 0) + (c.nSeats - c.members.length));
  o.seed = (Math.random() * 2 ** 31) | 0;
  delete o.name; delete o.female;
  const g = HO.newGame(o);
  const json = OL().shared(g);
  return CLOUD.games.start(c.id, c.code, json, OL().digest(json), g.year, c.members, g.opts).then((r) => { tally('started', g); return r; });
}
// Join… with a code (or the ?join= link): your name and hat, then the lobby
function openJoin(code0) {
  withAccount(() => {
    const code = el('input', { name: 'code', maxlength: 6, value: CLOUD.cleanCode(code0 || ''), autocomplete: 'off', 'aria-label': 'Code', style: 'text-transform: uppercase' });
    const name = el('input', { name: 'name', maxlength: 20, value: localStorage.getItem('ho5.name') || '', 'aria-label': 'Your name' });
    const hat = el('select', { name: 'female', 'aria-label': 'Your hat' }, el('option', { value: '0' }, 'Cowboy'), el('option', { value: '1' }, 'Cowgirl'));
    const msg = el('p', { class: 'sub cloudmsg', role: 'alert' });
    const f = el('form', { class: 'newgame', onsubmit: (e) => {
      e.preventDefault();
      const c = CLOUD.cleanCode(code.value), n = name.value.trim() || 'Player';
      if (c.length !== 6) { msg.textContent = 'A code has six letters and numbers.'; return; }
      renamePlayer(n, 'keep'); lsSet('ho5.name', n);
      msg.textContent = 'Joining…';
      // the name others will see goes through the decency filter, like the Hall's
      CLOUD.decency().then(D => (D ? D.clean(n, 'Cowpoke') : n)).then(nn => CLOUD.games.find(c).then((id) => {
        if (!id) { msg.textContent = 'There’s no game waiting with that code. Check it with the host.'; return; }
        return CLOUD.games.join(id, c, { name: nn, female: hat.value === '1' }).then(() => openLobby(id));
      })).catch((er) => { msg.textContent = CLOUD.errorText(er); });
    } },
      el('label', null, el('span', null, 'Code'), code),
      el('label', null, el('span', null, 'Your name'), name),
      el('label', null, el('span', null, 'Your hat'), hat), msg,
      el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: closeModal }, 'Cancel'), el('button', { type: 'submit' }, 'Join')));
    modal('Join an online game', f, { cls: 'small' });
  });
}
// My online games: the account's games, newest first, to open from any computer
function openOnlineGames() {
  withAccount((u) => {
    const body = el('div', { class: 'acsaves' }, el('p', { class: 'sub' }, 'Loading your online games…'));
    modal('My online games', body, { cls: 'mid' });
    CLOUD.games.list().then((L) => {
      if (!body.isConnected) return;
      body.innerHTML = '';
      const state = (g) => g.status === 'lobby' ? 'waiting to start' : g.status === 'over' ? `over in ${g.year}` : `${g.year}${(g.resigned || []).includes(u.uid) ? ' · resigned' : ''}`;
      const rows = L.map(g => el('li', { class: 'acsave' },
        el('div', { class: 'acinfo' }, el('b', null, g.galaxy || 'Galaxy'), ' ', el('span', null, `${(g.seats && g.seats.length ? g.seats : g.members).map(x => ((g.names || {})[x] || {}).name || '?').join(', ')} · ${state(g)}`),
          el('br'), el('small', null, `${g.edition || g.rules} · ${dateText(g.updated)}`)),
        el('span', { class: 'btns' },
          el('button', { type: 'button', onclick: () => { closeModal(); if (g.status === 'lobby') openLobby(g.id); else openOnlineGame(g.id); } }, 'Open'),
          el('button', { type: 'button', class: 'quiet', onclick: () => confirmBox(g.status === 'playing' ? 'Leave this game? A computer plays your empire from the next turn, and the game leaves your list.' : 'Take this game off your list?', () => {
            const p = g.status === 'lobby' ? (g.host === u.uid ? CLOUD.games.cancel(g.id, g.code) : CLOUD.games.leaveLobby(g.id)) : CLOUD.games.leave(g.id, g.status === 'playing');
            p.then(() => { if (ONL.id === g.id) leaveOnlineView(); toast('Done.'); openOnlineGames(); }, e => toast(CLOUD.errorText(e)));
          }) }, g.status === 'lobby' && g.host === u.uid ? 'Cancel' : 'Leave'))));
      put(body, L.length ? el('ul', { class: 'aclist' }, ...rows) : el('p', { class: 'sub' }, 'No online games yet. New Game, then Play online…, starts one.'),
        el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: () => openJoin() }, 'Join with a code…'), el('button', { type: 'button', onclick: closeModal }, 'OK')));
    }, (e) => { if (body.isConnected) { body.innerHTML = ''; put(body, el('p', null, CLOUD.errorText(e)), el('div', { class: 'btns right' }, el('button', { onclick: closeModal }, 'OK'))); } });
  });
}

// ----- playing -----
// open a game being played (or over): its state at this turn, this player's
// seat; a turn already begun on this computer goes on from its orders
function openOnlineGame(id, cached) {
  withAccount((u) => {
    toast('Opening the online game…');
    loadOnline().then(ok => { if (!ok) throw new Error('Couldn’t load online play.'); return CLOUD.games.get(id); }).then((c) => {
      if (!c) { toast('That online game is gone, or you are no longer in it.'); return; }
      if (c.status === 'lobby') { openLobby(id); return; }
      const seat = (c.seats || []).indexOf(u.uid);
      if (seat < 0) { toast('You don’t have a seat in that game.'); return; }
      return CLOUD.games.state(id, c.turn).then((st) => {
        if (!st) throw new Error('The game’s state for this turn is missing.');
        leaveOnlineView();
        Object.assign(ONL, { id, card: c, seat, done: {}, sent: false });
        enterTurn(st.json, c.turn, cached && cached.online && cached.online.id === id ? cached : G && G.online && G.online.id === id ? G : null, true);
        ONL.unsub.push(CLOUD.games.watch(id, onCard));
        watchChat(id);
        watchTurnOrders();
      });
    }).catch((e) => toast(CLOUD.errorText(e)));
  });
}
// the page takes up a turn's state: its own copy, this seat's turn begun
// (its block of ids, js/online.js prepare), the orders recorded from here
function enterTurn(json, turn, prev, opening) {
  const pid = ONL.seat;
  ONL.start = json; ONL.turn = turn; ONL.sent = false; ONL.justSent = false; ONL.done = {};
  G = OL().adopt(json, prev);
  G.online = Object.assign({}, prev && prev.online, { id: ONL.id });
  if (!G.gameId) G.gameId = Date.now();
  OL().prepare(G, pid);
  // a turn in progress on this computer (a reload, another skin): its orders played again
  let log = null;
  try { const k = JSON.parse(localStorage.getItem(turnKey(ONL.id)) || 'null'); if (k && k.turn === turn && Array.isArray(k.log)) log = k.log; } catch (e) {}
  if (log) OL().replay(G, pid, log);
  OL().record(G, pid, log);
  ME = pid;
  // the names file: this player's name, on their own computer, once a game (hot seat keeps every human's)
  if (HO.rules(G).namesFile && !G.online.named) { G.online.named = true; keepName(me().female ? 'women' : 'men', me().name); }
  useOS(G.opts && G.opts.os);
  useSounds(soundsWanted(), () => {
    hideTitle(); closeScreen(); if (UI.modal && !UI.bug) closeModal();
    if ($('#handover')) $('#handover').hidden = true;
    const p = me();
    UI.sel = opening ? openingSel() : firstColony(p);
    if (opening) { UI.selFleet = null; UI.fitted = false; fit(); }
    if (UI.selFleet != null && !G.fleets.some(f => f.id === UI.selFleet)) UI.selFleet = null;
    if (!opening) { awardMasterPoints(); awardEditionPoints(); awardGameCenter(); recordHall(); aiHallRecord(); }
    addTurnNotes(p);
    save(); renderPanel(); draw(); showMessages();
  });
}
// the card changed: a new turn (load it, check it), or who is in
function onCard(c) {
  if (!ONL.id) return;
  if (!c) { toast('This online game is gone, or you are no longer in it.'); leaveOnlineView(); return; }
  const prevTurn = ONL.turn;
  ONL.card = c;
  if (c.turn > prevTurn) { if (ONL.arriving !== c.turn) newTurnArrived(c, prevTurn); return; }
  renderWaiting();
  maybePlayTurn();
}
function watchTurnOrders() {
  const id = ONL.id, turn = ONL.turn;
  ONL.unsubO.push(CLOUD.games.watchOrders(id, turn, (done) => {
    if (ONL.id !== id || ONL.turn !== turn) return;
    ONL.done = done;
    if (done[cloudUser() && cloudUser().uid] && !ONL.sent) { ONL.sent = true; if (OL().recording) OL().stop(); }
    renderWaiting();
    maybePlayTurn();
  }));
}
// the seats the turn waits for (player numbers): humans still in, not
// resigned, whose orders aren't in and whose turn the host hasn't ended
function onlineWaiting() {
  if (!G || !G.online || !ONL.card || G.over || !OL()) return [];
  const c = ONL.card;
  return (c.seats || []).map((u, pid) => [u, pid]).filter(([u, pid]) => {
    const p = G.players[pid];
    return p && p.alive && !p.resigned && !(c.resigned || []).includes(u) && !(c.skip || []).includes(u) && !ONL.done[u];
  }).map(([, pid]) => pid);
}
// every order is in: this page plays the turn when it sent the last (at
// once), or, so a turn never waits on a page that closed, after a while
function maybePlayTurn() {
  clearTimeout(ONL.timer);
  if (!ONL.card || ONL.card.status !== 'playing' || ONL.card.turn !== ONL.turn || onlineWaiting().length || G.over) return;
  const mineLast = ONL.sent && ONL.justSent;
  ONL.timer = setTimeout(() => playOnlineTurn(), mineLast ? 0 : 12000 + 2000 * Math.max(0, ONL.seat));
}
function playOnlineTurn() {
  const id = ONL.id, turn = ONL.turn, c = ONL.card;
  if (ONL.busy || !id || ONL.processed[id + ':' + turn]) return;
  ONL.busy = true;
  CLOUD.games.orders(id, turn).then((orders) => {
    if (ONL.id !== id || ONL.turn !== turn) return null;
    const inputs = onlineInputs(c, orders);
    const r = OL().play(ONL.start, inputs);
    if (r.notes.length) console.warn('[HO online]', r.notes.join('; '));
    ONL.lastPlayed = { turn, start: ONL.start, inputs, digest: r.digest }; // (for HOONLINE_DEBUG)
    ONL.processed[id + ':' + turn] = r.digest;
    return CLOUD.games.advance(id, turn, r.json, r.digest, r.G.year, r.G.over, inputs.resigned);
  }).then((res) => { if (res === 'late') ONL.processed[id + ':' + turn] = null; }, (e) => { ONL.processed[id + ':' + turn] = null; toast(CLOUD.errorText(e)); })
    .then(() => { ONL.busy = false; });
}
// the card and the turn's orders as js/online.js plays them (seat numbers)
function onlineInputs(c, orders, resignedUids) {
  const inputs = { orders: {}, resigned: [] };
  (c.seats || []).forEach((u, pid) => {
    if (orders[u]) inputs.orders[pid] = { log: orders[u] };
    if ((resignedUids || c.resigned || []).includes(u)) inputs.resigned.push(pid);
  });
  return inputs;
}
// a new turn is in: checked (the same orders played here, from the state
// this page had), then taken up
function newTurnArrived(c, prevTurn) {
  const id = ONL.id, prevStart = ONL.start, mine = ONL.processed[id + ':' + prevTurn];
  ONL.arriving = c.turn;
  stopOrders();
  CLOUD.games.state(id, c.turn).then((st) => {
    if (!st || ONL.id !== id) { ONL.arriving = -1; return; }
    const ownHash = OL().digest(st.json);
    const check = { turn: c.turn, ok: ownHash === st.hash, by: st.by === (cloudUser() && cloudUser().uid) ? 'me' : 'other' };
    const go = () => {
      ONL.arriving = -1;
      if (ONL.id !== id) return;
      ONL.checks.push(check);
      if (!check.ok) console.warn('[HO online] the new turn’s state doesn’t match what this page made of the same orders (turn ' + c.turn + ')', check);
      const prev = G;
      try { localStorage.removeItem(turnKey(id)); } catch (e) {}
      enterTurn(st.json, c.turn, prev, false);
      watchTurnOrders();
      turnSound('end');
      toast(G.over ? 'The game is over.' : `It’s ${G.year}: everyone has moved, and the turn has been played.`);
    };
    // this page played it: its own digest is the check
    if (mine) { check.ok = check.ok && mine === st.hash; check.mine = true; go(); return; }
    // else the same orders played here, from the state this page had (when it still has it)
    if (prevStart && c.turn === prevTurn + 1) {
      CLOUD.games.orders(id, prevTurn).then((orders) => {
        const inputs = onlineInputs(c, orders, (st.resigned || []).map(pid => (c.seats || [])[pid])), r = OL().play(prevStart, inputs);
        check.ok = check.ok && r.digest === st.hash; check.replayed = true;
        // (where the two games part, for the console and tools/online-test.js: the shared parts, messages left out, then the messages)
        if (r.digest !== st.hash) { try { const a = OL().canon(r.G), b = OL().canon(HO.load(st.json)); check.at = OL().firstDiff(a, b) || 'messages'; } catch (e) { check.at = String(e && e.message); }
          ONL.lastMismatch = { turn: c.turn, start: prevStart, inputs, digest: r.digest, state: st.json, hash: st.hash }; }
      }).catch(() => { check.replayed = false; }).then(go);
    } else go();
  }).catch((e) => { ONL.arriving = -1; toast(CLOUD.errorText(e)); });
}
// End Turn, online: the orders sent (and checked against this page's game first)
function onlineEndTurn() {
  if (ONL.sent || !ONL.id || !OL()) return;
  const log = OL().stop(), id = ONL.id, turn = ONL.turn;
  let sc = null;
  try { sc = OL().selfCheck(ONL.start, ONL.seat, log, G); } catch (e) { sc = { ok: false, at: String(e && e.message) }; }
  ONL.self.push(Object.assign({ turn }, sc));
  if (!sc.ok) console.warn('[HO online] this turn’s orders don’t give this page’s game; first difference at', sc.at);
  ONL.sent = true; ONL.justSent = true;
  try { localStorage.setItem(turnKey(id), JSON.stringify({ turn, log, sent: true })); } catch (e) {}
  renderMsg();
  CLOUD.games.submit(id, turn, ONL.seat, log).then(() => {
    turnSound('sent');
    ONL.done[cloudUser().uid] = true;
    renderWaiting(); maybePlayTurn();
  }, (e) => {
    // not sent: the turn goes on, its orders as they were
    ONL.sent = false; ONL.justSent = false;
    OL().record(G, ONL.seat, log);
    toast(CLOUD.errorText(e)); renderMsg();
  });
}
function renderWaiting() { if (G && G.online && (ONL.sent || !onlineCanMove()) && !(UI.msgIdx < UI.inbox.length)) renderMsg(); }
// this seat has a turn to play (in the game, not resigned, the turn not ended for it)
function onlineCanMove() {
  const c = ONL.card, u = cloudUser() && cloudUser().uid, p = G && G.players[ONL.seat];
  return !!(c && p && p.alive && !p.resigned && !(c.resigned || []).includes(u) && !(c.skip || []).includes(u) && c.status === 'playing' && !G.over);
}
// the message area's card while the turn waits: who for, and the host's End turn for…
function waitingCard() {
  const names = onlineNames(), w = onlineWaiting(), host = ONL.card && cloudUser() && ONL.card.host === cloudUser().uid;
  const text = !w.length ? 'Everyone has moved: the turn is being played…' : `Waiting for: ${w.map(pid => names[pid]).join(', ')}`;
  return el('div', { class: 'card waiting', role: 'status' }, el('div', { class: 'mtext' },
    el('p', null, text),
    el('p', { class: 'sub' }, ONL.sent ? 'Your orders are in. The new year arrives here when everyone has ended their turn.' : 'You have no turn to play: the game goes on without you.'),
    host && w.length ? el('div', { class: 'mbtns' }, el('button', { class: 'quiet', onclick: () => endTurnFor(w) }, 'End turn for…')) : null));
}
// the host ends the turn for those it waits for (the time limit's end, by hand)
function endTurnFor(w) {
  const names = onlineNames(), c = ONL.card;
  const boxes = w.map(pid => el('label', { class: 'chk' }, el('input', { type: 'checkbox', value: c.seats[pid], checked: 'checked' }), el('span', null, names[pid])));
  const f = el('form', { class: 'newgame', onsubmit: (e) => {
    e.preventDefault();
    const uids = [...f.querySelectorAll('input:checked')].map(x => x.value);
    closeModal();
    if (uids.length) CLOUD.games.skip(ONL.id, uids).then(() => toast('Their turn is ended: they make no moves this year.'), er => toast(CLOUD.errorText(er)));
  } }, el('p', null, 'End the turn for these players? Their empires sit this year out, as when a turn’s time runs out.'), ...boxes,
    el('div', { class: 'btns right' }, el('button', { type: 'button', class: 'quiet', onclick: closeModal }, 'Cancel'), el('button', { type: 'submit' }, 'End their turn')));
  modal('End turn for…', f, { cls: 'small' });
}
// the Game menu's Online game…: who is in it, its code, Resign and Leave
function openOnlineInfo() {
  if (!G || !G.online || !ONL.card) return;
  const c = ONL.card, names = onlineNames(), u = cloudUser() && cloudUser().uid, w = onlineWaiting();
  const rows = (c.seats || []).map((x, pid) => {
    const p = G.players[pid];
    const st = !p ? '' : !p.alive ? 'out' : p.resigned || (c.resigned || []).includes(x) ? 'resigned (a computer plays)' : ONL.done[x] ? 'has moved' : (c.skip || []).includes(x) ? 'turn ended by the host' : 'to move';
    return el('li', null, `${names[pid]}${x === c.host ? ' (host)' : ''}${x === u ? ' (you)' : ''}: ${st}`);
  });
  const body = el('div', { class: 'lobby' },
    el('p', null, `${c.galaxy || 'Galaxy'} · ${c.edition || c.rules} · ${G.year}`),
    el('ul', { class: 'lobbylist' }, ...rows),
    el('p', { class: 'sub' }, 'The whole game is kept where every player’s page can read it (each page shows only its own player’s view), so this alpha can’t stop a determined player from peeking.'),
    el('div', { class: 'btns right' },
      c.host === u && w.length ? el('button', { type: 'button', class: 'quiet', onclick: () => endTurnFor(w) }, 'End turn for…') : null,
      c.status === 'playing' && onlineCanMove() ? el('button', { type: 'button', class: 'quiet', onclick: () => confirmBox('Resign? A computer plays your empire from the next turn. You can still watch.', () => CLOUD.games.resign(ONL.id).then(() => toast('You have resigned.'), e => toast(CLOUD.errorText(e)))) }, 'Resign…') : null,
      el('button', { type: 'button', class: 'quiet', onclick: () => confirmBox(c.status === 'playing' ? 'Leave this game? A computer plays your empire from the next turn, and the game leaves your list.' : 'Take this game off your list?', () => {
        CLOUD.games.leave(ONL.id, c.status === 'playing').then(() => { try { localStorage.removeItem(turnKey(ONL.id)); } catch (e) {} leaveOnlineView(); G = null; $('#panel').innerHTML = ''; $('#msg').innerHTML = ''; titleScreen(); toast('You left the game.'); }, e => toast(CLOUD.errorText(e)));
      }) }, 'Leave…'),
      el('button', { type: 'button', onclick: closeModal }, 'OK')));
  modal('Online game', body, { cls: 'small' });
}
// ?join=CODE: the join window, once the title is up (the address is tidied so a reload doesn't ask again)
function joinFromAddress() {
  let code = null;
  try { code = new URLSearchParams(location.search).get('join'); } catch (e) {}
  if (!code || !CLOUD) return;
  try { const u = new URL(location.href); u.searchParams.delete('join'); history.replaceState(null, '', u.toString()); } catch (e) {}
  setTimeout(() => openJoin(code), 300);
}

// ?rules=ID (Jake, 17 November 2026: a link straight to a new game): a new game in that ruleset with its New Game window's defaults, the skin
// being ?skin='s as always; ?rules=ID&form stops at the New Game window instead. ID is a ruleset's id (301, mac20, 12, dos, original, ios ...)
// or its version, with or without the dots (3.0.1, 2.0.1, 1.2, 5.0.5); any other parameter sets the New Game field of that name (&shape=ring
// &size=small &computers=4 ...). The address is tidied, so a reload doesn't start another.
function rulesFromAddress() {
  let want = null, form = false, params = [];
  try { const q = new URLSearchParams(location.search); want = q.get('rules'); form = q.has('form'); params = [...q.entries()]; } catch (e) {}
  if (!want) return false;
  const k = String(want).toLowerCase().replace(/[^a-z0-9]/g, ''), ids = Object.keys(HO.RULESETS);
  const id = ids.find(x => x.toLowerCase() === k) || ids.find(x => String(HO.RULESETS[x].version || '').replace(/[^0-9]/g, '') === k);
  try { const u = new URL(location.href); for (const [k] of params) if (!/^(skin|os|join)$/.test(k)) u.searchParams.delete(k); history.replaceState(null, '', u.toString()); } catch (e) {}
  if (!id) { toast(`No ruleset "${want}"`); return false; }
  newGameDialog();
  const f = document.querySelector('form.newgame'), ed = f && f.querySelector('select[name=rules]');
  if (!f || !ed) return false;
  const opt = ed.querySelector('option[value="' + id + '"]'), fs = f.querySelector('select[name=version]'); // (the Edition menu holds every edition; its family first)
  if (fs && opt && opt.dataset.family) { fs.value = opt.dataset.family; fs.dispatchEvent(new Event('change')); }
  ed.value = id; ed.dispatchEvent(new Event('change'));
  // (the window offers the edition's own skin; a link that names one keeps it)
  let named = null; try { named = new URLSearchParams(location.search).get('skin'); } catch (e) {}
  const sk = f.querySelector('select[name=skin]'), cur = window.HOSKINS && HOSKINS.current;
  if (named && sk && cur && sk.querySelector('option[value="' + cur + '"]')) { sk.value = cur; sk.dispatchEvent(new Event('change')); }
  // (and a link that names a look keeps it: ?skin=dos&os=win31&rules=dos is the Windows 3.1 look, not the DOS skin's first. Picking the edition, then
  // the skin, put the skin's own first look on the New Game window; until 28 Nov 2026 such a link came up in the DOS look. Fixed by the Windows 3.1
  // look's session, with Jake's go-ahead; docs/status-win31.md "Needs a shared file" says so)
  let namedOS = null; try { namedOS = new URLSearchParams(location.search).get('os'); } catch (e) {}
  const os = f.querySelector('select[name=os]');
  if (namedOS && os && os.querySelector('option[value="' + namedOS + '"]')) { os.value = namedOS; os.dispatchEvent(new Event('change')); }
  // any other parameter sets the New Game field of that name, the ruleset's own one first (shape=ring is 3.0.1's m_shape, DOS 2.0's d_shape ...):
  // a select's value, a slider's number, a box's 1 or 0
  // (every ruleset's field of that name is set, where the value is one of its choices: the game reads its own ruleset's)
  for (const [k, v] of params) {
    if (/^(skin|os|rules|form|join)$/.test(k)) continue;
    for (const e of [...f.querySelectorAll('[name]')].filter(x => x.name === k || x.name.endsWith('_' + k))) {
      if (e.tagName === 'SELECT' && ![...e.options].some(o => o.value === v)) continue;
      if (e.type === 'checkbox') e.checked = !/^(0|false|no|off)$/i.test(v); else e.value = v;
      e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
  if (!form) setTimeout(() => { if (f.isConnected) { UI.joinPw = ''; f.requestSubmit(); } }, 0); // (the link's game has no window to give a name and a password in: joined, with none)
  return true;
}
// ----- new game / title -----
function titleScreen() {
  const t = $('#titlescreen');
  t.hidden = false;
  syncLang();
  setTimeout(guard(translationNoticeMaybe), 1200); // (the translation notice, once per language: not in English)
  const has = !!localStorage.getItem('ho5.save');
  const frame = $('#tframe'), fx = frame.getContext('2d');
  // the splash sits in a window named for the release this skin is, and a
  // list of the other skins reloads the page into one of them
  const skins = (window.HOSKINS && HOSKINS.list) || [], here = skins.find(k => k.id === HOSKINS.current);
  if (here) $('#tname').textContent = `Spaceward Ho! ${here.name}`;
  titlePickers();
  titleScreens();
  titleAccount();
  applySounds(); // no game: the skin's own sounds
  let i = 0;
  clearInterval(UI.anim);
  if (T.title && T.title(frame, IMG, Sound)) { $('#tcont').hidden = !has; return; }
  const paint = (k) => { fx.fillStyle = '#fff'; fx.fillRect(0, 0, 304, 200); fx.drawImage(IMG.p6999, 0, 0); if (k != null) fx.drawImage(IMG['t' + (7000 + k)], 96, 1); };
  paint(null);
  setTimeout(() => {
    UI.anim = setInterval(() => { paint(i % 18); if (i % 18 === 9) Sound.play(7023); i++; if (i > 54) { clearInterval(UI.anim); paint(0); Sound.play(7022); } }, 110);
  }, 900);
  $('#tcont').hidden = !has;
  Sound.startTheme();
}
function hideTitle() { $('#titlescreen').hidden = true; clearInterval(UI.anim); Sound.stopTheme(); setTimeout(guard(translationNoticeMaybe), 800); }
function newGameDialog() {
  const f = el('form', { class: 'newgame', onsubmit: (e) => { e.preventDefault(); start(); } });
  const sel = (name, label, opts, def) => el('label', null, el('span', null, label), el('select', { name }, ...opts.map(([v, t]) => el('option', { value: v, selected: v === def ? 'selected' : false }, t))));
  const slider = (name, label, min, max, def, left, right) => el('label', null, el('span', null, label),
    el('span', { class: 'slider' }, left ? el('small', null, left) : null, el('input', { type: 'range', name, min, max, value: def }), el('output', { for: name }, right ? el('small', null, right) : String(def))));
  const STARTS = [['outpost', 'Outpost'], ['barren', 'Barren'], ['backward', 'Backward'], ['normal', 'Normal'], ['advanced', 'Advanced'], ['thriving', 'Thriving'], ['abundant', 'Abundant']];
  // Claude rules: named settings
  const claudeBox = el('div', { class: 'group' },
    sel('iq', 'Computer IQ', [['dumb', 'Dumb'], ['average', 'Average'], ['smart', 'Smart'], ['diabolical', 'Diabolical']], 'average'),
    sel('cstart', 'Computer home systems', STARTS, 'normal'),
    sel('shape', 'Galaxy shape', [['random', 'Random'], ['ring', 'Ring'], ['cluster', 'Cluster'], ['spiral', 'Spiral'], ['grid', 'Grid'], ['hex', 'Hex']], 'random'),
    sel('size', 'Galaxy size', [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large'], ['huge', 'Humongous']], 'medium'),
    sel('density', 'Galaxy density', [['dense', 'Dense'], ['normal', 'Normal'], ['sparse', 'Sparse']], 'normal'),
    sel('c_years', 'Years per turn', [['10', '10'], ['20', '20'], ['30', '30'], ['50', '50']], '10'));
  // Original rules: the original New Game window's controls
  const rating = el('b', null, '');
  const origBox = el('div', { class: 'group' },
    slider('o_iq', 'Computer IQ', 50, 200, localStorage.getItem('ho5.iq') || 100),
    sel('o_cstart', 'Computer home systems', [...STARTS, ['iq', 'Based on IQ']], 'iq'),
    sel('o_shape', 'Galaxy shape', [['circle', 'Circle'], ['spiral', 'Spiral'], ['cluster', 'Cluster'], ['ring', 'Ring'], ['grid', 'Grid'], ['random', 'Random'], ['hex', 'Hex']], 'circle'),
    slider('o_size', 'Galaxy size', 0, 100, 50, 'Small', 'Large'),
    slider('o_density', 'Galaxy density', 0, 100, 25, 'Dense', 'Sparse'),
    sel('o_years', 'Years per turn', [['10', '10'], ['20', '20'], ['30', '30'], ['50', '50']], '10'));
  // best buddies (the Claude and Original rules), with the game difficulty rating beside it
  const buddyO = el('label', { class: 'chk' }, el('input', { type: 'checkbox', name: 'buddies' }), el('span', null, 'Computers are best buddies'));
  const buddyC = el('label', { class: 'chk' }, el('input', { type: 'checkbox', name: 'c_buddies' }), el('span', null, 'Computers are best buddies'));
  const buddyRow = el('div', { class: 'buddyrow' }, el('div', { class: 'buddies' }, buddyO, buddyC),
    el('div', { class: 'rating' }, el('span', null, 'Game difficulty rating'), rating));
  // DOS 2.0 rules: the 2.0 Create Galaxy settings
  // 4.0.5 rules (Windows 95): its New Game settings
  const w95Box = el('div', { class: 'group' },
    // (Novice first, as both 4.0.5 programs open their Join window: Jake's Mac shots 006, 191; the Windows profile's playerSkill 0, docs/status-w95.md)
    sel('w_skill', 'Your skill', [['novice', 'Novice'], ['beginner', 'Beginner'], ['normal', 'Normal'], ['advanced', 'Advanced'], ['expert', 'Expert']], 'novice'),
    sel('w_iq', 'Computer intelligence', [['dumb', 'Dumb'], ['average', 'Average'], ['smart', 'Smart'], ['diabolical', 'Diabolical']], 'average'),
    sel('w_shape', 'Galaxy style', [['circle', 'Circle'], ['random', 'Random'], ['ring', 'Ring'], ['spiral', 'Spiral'], ['grid', 'Grid'], ['cluster', 'Cluster']], 'circle'),
    sel('w_size', 'Galaxy size', [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large'], ['xl', 'Extra Large'], ['huge', 'Humongous']], 'medium'),
    sel('w_density', 'Galaxy density', [['dense', 'Dense'], ['sparse', 'Sparse']], 'dense'),
    sel('w_years', 'Years per turn', [['10', '10'], ['20', '20'], ['30', '30'], ['50', '50']], '10'));
  // the turn time limit (rs.timeLimit: 4.0.5's menu, 5.0.5's network popup,
  // offered for several people taking turns) and Mac 4.0.5's "Automatically
  // end turn for unconnected players" (rs.autoEndBox), which no game here needs
  const tlSel = el('select', { name: 'timelimit', 'aria-label': 'Turn time limit' });
  const tlRow = el('label', { class: 'tlrow', hidden: true }, el('span', null, 'Turn Time Limit'), tlSel);
  const autoEndBox = el('label', { class: 'chk', hidden: true, title: 'Shown as the Mac had it. It ends the turn of a player whose computer isn’t connected to the game; with no network play here, nobody is ever unconnected, so it changes nothing.' },
    el('input', { type: 'checkbox', name: 'autoend' }), el('span', null, ''));
  // Mac 3.0.1 rules: its Create New Galaxy window (DITL 6080) and Join skill (DITL 4010)
  const mac3Box = el('div', { class: 'group' },
    sel('m_skill', 'Your skill', [['novice', 'Novice'], ['beginner', 'Beginner'], ['normal', 'Normal'], ['advanced', 'Advanced'], ['expert', 'Expert']], 'normal'),
    sel('m_iq', 'Computer intelligence', [['dumb', 'Dumb'], ['average', 'Average'], ['smart', 'Smart'], ['diabolical', 'Diabolical']], 'average'),
    sel('m_shape', 'Galaxy style', [['circle', 'Circle'], ['random', 'Random'], ['ring', 'Ring'], ['spiral', 'Spiral'], ['grid', 'Grid'], ['cluster', 'Cluster']], 'cluster'),
    sel('m_size', 'Galaxy size', [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large'], ['xl', 'Extra Large'], ['huge', 'Humongous']], 'medium'),
    sel('m_density', 'Galaxy density', [['dense', 'Dense'], ['sparse', 'Sparse']], 'dense'),
    sel('m_years', 'Years per turn', [['10', '10'], ['20', '20'], ['30', '30'], ['50', '50'], ['100', '100']], '10'));
  // Mac 1.0 rules (js/rules-10.js, a reconstruction): its Create New Galaxy window (the 1.0 manual, p. 34): the stars, map style, game speed and
  // computer skill (the people and computers are the window's own fields)
  const tenBox = el('div', { class: 'group' },
    slider('t_stars', 'Number of stars', 32, 109, 60, '32', '109'),
    sel('t_shape', 'Map style', [['spiral', 'Spiral'], ['circle', 'Circle'], ['random', 'Random']], 'circle'),
    sel('t_speed', 'Game speed', [['normal', 'Normal'], ['fast', 'Fast']], 'normal'),
    sel('t_iq', 'Computer skill', [['dumb', 'Dumb'], ['average', 'Average'], ['smart', 'Smart']], 'average'));
  // Mac 1.2 rules: 1.2 had no New Game window; every game was the same
  const mac12Box = el('div', { class: 'group' }, el('p', { class: 'sub note12' },
    '1.2 had no New Game choices: every game is a small, dense circle galaxy with one average computer player, and everyone starts at normal skill.'));
  const dosBox = el('div', { class: 'group' },
    sel('d_skill', 'Your skill', [['novice', 'Novice'], ['beginner', 'Beginner'], ['normal', 'Normal'], ['advanced', 'Advanced'], ['expert', 'Expert']], 'normal'),
    sel('d_iq', 'Computer skill', [['dumb', 'Dumb'], ['average', 'Average'], ['smart', 'Smart']], 'average'),
    sel('d_size', 'Galaxy size', [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large'], ['xl', 'Extra Large'], ['huge', 'Humongous']], 'medium'),
    sel('d_shape', 'Map style', [['circle', 'Circle'], ['random', 'Random'], ['ring', 'Ring'], ['spiral', 'Spiral'], ['grid', 'Grid']], 'ring'),
    sel('d_density', 'Density', [['dense', 'Dense'], ['sparse', 'Sparse']], 'dense')); // 2.0 has no novas
  const startSel = sel('start', 'Your home system', STARTS, 'normal');
  const sounds = soundPicker(localStorage.getItem('ho5.sounds') || null);
  // the unofficial patch: the check box names the chosen rules' patch, and
  // its fixes are listed below it, folded away (refresh fills both)
  const patchText = el('span'), patchSum = el('summary'), patchFixes = el('div');
  const patchBox = el('div', { class: 'patch' },
    el('label', { class: 'chk' }, el('input', { type: 'checkbox', name: 'patch', checked: localStorage.getItem('ho5.patch') === '1' ? 'checked' : false }), patchText),
    el('details', null, patchSum, patchFixes));
  // Full Hoedown: only for rules with Hoedown items (never the AI homages')
  const hoBox = el('label', { class: 'chk modern hoedown' }, el('input', { type: 'checkbox', name: 'hoedown', checked: localStorage.getItem('ho5.hoedown') === '1' ? 'checked' : false }),
    el('span', null, HOEDOWN_TEXT));
  // and, only while Full Hoedown is checked, every release's jokes in this game
  const hoAllBox = el('label', { class: 'chk modern hoedown hoedown-all' }, el('input', { type: 'checkbox', name: 'hoedownAll', checked: localStorage.getItem('ho5.hoedownAll') === '1' ? 'checked' : false }),
    el('span', null, HOEDOWN_ALL_TEXT));
  // hot seat: names and hats for players 2..20 (rs.maxHumans: 1.2 19, 2.0, 3.0.1 and 4.0.5 20; the others the remake's 8)
  const seats = el('div', { class: 'group seats' });
  for (let i = 2; i <= 20; i++) seats.append(el('label', { 'data-seat': i }, el('span', null, `Player ${i}`),
    el('span', { class: 'seat' }, el('input', { name: 'h' + i, value: localStorage.getItem('ho5.name' + i) || 'Player ' + i, maxlength: 20, 'aria-label': `Player ${i} name` }),
      el('select', { name: 'hf' + i, 'aria-label': `Player ${i} hat` }, el('option', { value: '0' }, 'Cowboy'), el('option', { value: '1' }, 'Cowgirl')))));
  // Version and Edition pick the rules; Skin and OS look how they show
  const famSel = el('select', { name: 'version', 'aria-label': 'Ruleset version' });
  const edSel = el('select', { name: 'rules', 'aria-label': 'Edition' });
  const rules0 = skinRules() || chosenRules(); // (the skin's own rules first)
  const famNow = famKey(familyOf(rules0));
  famSel.append(...familyList().flatMap(fm => [...(fm === 'remake' ? [sepOption()] : []), el('option', { value: fm, selected: fm === famNow ? 'selected' : false }, FAMILY_NAMES[fm] || fm)]));
  // every edition is in the Edition menu, only the version's showing (so
  // that picking one by its id also picks its version)
  const fillEditions = (fam, value) => {
    const fams = familyList();
    edSel.replaceChildren(...fams.flatMap(fm => editionList(fm).map(id => el('option', { value: id, 'data-family': fm, hidden: fm === fam ? false : 'hidden' }, editionLabel(id)))));
    const mine = editionList(fam);
    edSel.value = mine.includes(value) ? value : mine[0];
  };
  fillEditions(famNow, rules0);
  const pick = skinOSPickers(edSel.value);
  // the shared names for the edition chosen, fetched now (at most once a day)
  // so they are there by Create galaxy; New Game itself never waits for them
  fetchSharedNames(edSel.value);
  // (the version picks its edition, and says so as if the edition had been picked: a skin's own window for its version's rules goes by that; until 26 Dec 2026 it stayed up, over another version's fields)
  famSel.addEventListener('change', () => { fillEditions(famSel.value, null); edSel.dispatchEvent(new Event('change', { bubbles: true })); });
  edSel.addEventListener('change', () => {
    const fm = edSel.selectedOptions[0] && edSel.selectedOptions[0].dataset.family;
    if (fm && fm !== famSel.value) { famSel.value = fm; fillEditions(fm, edSel.value); }
    pick.forEdition(edSel.value);
    fetchSharedNames(edSel.value);
  });
  // the game's language, for a version offered in more than one
  // (rs.languages, English first; G.opts.lang): only names and words change.
  // It starts from the player's choice (the title screen's Language); a
  // version that hasn't got it starts in English, and langNote says so in
  // the language chosen
  const langSel = el('select', { name: 'lang', 'aria-label': 'Language' });
  const langRow = el('label', { class: 'langpick' }, el('span', null, 'Language'), langSel);
  const langNote = el('p', { class: 'sub langnote', translate: 'no', hidden: 'hidden' });
  // two rows: what the game is (version, edition, language), then how it
  // looks (skin, OS look)
  const pickRow = el('div', { class: 'picks' },
    el('label', null, el('span', null, 'Ruleset version'), famSel),
    el('label', null, el('span', null, 'Edition'), edSel),
    langRow);
  const lookRow = el('div', { class: 'picks' },
    el('label', null, el('span', null, 'Skin'), pick.skinSel),
    el('label', null, el('span', null, 'OS look'), pick.osSel),
    lookOptions('newgame'));
  if (!window.HOSKINS || HOSKINS.list.length < 2) pick.skinSel.closest('label').hidden = true;
  if (!window.HOSKINS || !HOSKINS.osChoices) pick.osSel.closest('label').hidden = true;
  // all of the remake's own choices, folded away until asked for, so as not to clutter the window of somebody who has already picked (Jake, 26 Dec 2026);
  // the heading says what is chosen (moreNow, filled by refresh). A skin with a button of its own for them opens the fold too
  const moreNow = el('span', { class: 'ngnow' });
  const moreBox = el('details', { class: 'ngmore' }, el('summary', null, el('span', null, 'Version, skin and options'), moreNow),
    el('div', { class: 'ngmorein' },
      pickRow,
      langNote,
      lookRow,
      patchBox,
      el('div', { class: 'patch' },
        el('label', { class: 'chk modern' }, el('input', { type: 'checkbox', name: 'modern', checked: localStorage.getItem('ho5.modern') === '1' ? 'checked' : false }),
          el('span', null, 'Modern conveniences')),
        el('details', null, el('summary', null, `What the modern conveniences add (${MODERN_TEXT.length})`), el('ul', null, ...MODERN_TEXT.map(t => el('li', null, t))))),
      hoBox,
      hoAllBox,
      sounds));
  f.append(
    // above the line: the original game's own New Game window
    el('label', null, el('span', null, 'Your name'), el('input', { name: 'name', value: localStorage.getItem('ho5.name') || accountName(), maxlength: 20 })),
    el('label', null, el('span', null, 'Galaxy name'), el('input', { name: 'galaxy', value: 'Milky Way', maxlength: 24 })),
    sel('female', 'Your hat', [['0', 'Cowboy'], ['1', 'Cowgirl']], '0'),
    sel('humans', 'People playing on this computer', Array.from({ length: 20 }, (_, i) => i + 1).map(n => [String(n), n === 1 ? 'Just me' : `${n} (take turns)`]), '1'),
    sel('computers', 'Computer players', [...[...Array(20).keys()].map(n => [String(n), String(n)]), ['any', 'Any (1-8)']], '4'),
    seats,
    startSel,
    claudeBox, origBox, dosBox, w95Box, mac3Box, mac12Box, tenBox,
    tlRow,
    buddyRow,
    el('fieldset', { class: 'opts' }, el('legend', null, 'Options'),
      el('label', { class: 'chk' }, el('input', { type: 'checkbox', name: 'alliances', checked: 'checked' }), el('span', null, 'Alliances')),
      el('label', { class: 'chk' }, el('input', { type: 'checkbox', name: 'luck' }), el('span', null, 'Luck in battles')),
      el('label', { class: 'chk' }, el('input', { type: 'checkbox', name: 'novas', checked: 'checked' }), el('span', null, 'Novas')),
      autoEndBox),
    // the original window's own button, above the line, so the game can be started without scrolling to the remake's choices (Jake, 20 Nov
    // 2026): its word as the version's window has it (3.0.1's and 4.0.5's DITL 6080: "Create"), else the remake's
    el('div', { class: 'btns right ngtop' }, el('button', { type: 'submit', class: 'ngcreate' }, 'Create galaxy')),
    // the line: below it, the remake's own choices
    el('hr', { class: 'ngline' }),
    moreBox,
    el('div', { class: 'btns right ngfoot' },
      // online play (js/cloud.js): several people, each on their own computer
      CLOUD ? el('button', { type: 'button', class: 'quiet', onclick: () => openOnlineGames() }, 'My online games…') : null,
      CLOUD ? el('button', { type: 'button', class: 'quiet', onclick: () => hostOnline(options) }, 'Play online…') : null,
      el('button', { type: 'submit' }, 'Create galaxy')));
  // which of the window's settings an edition has: its own, or (an edition
  // the window doesn't know by name) its version's other edition's
  const KIND = { claude: 'claude', original: 'original', palm: 'original', dos: 'dos', '405': '405', '301': '301', '12': '12', '10': '10' };
  const FAM_KIND = { '1.0': '10', '1.2': '12', '2.0': 'dos', '3.0': '301', '4.0': '405', '5': 'original', remake: 'claude' };
  const kindOf = (id) => KIND[id] || FAM_KIND[famKey(familyOf(id))] || null;
  // the rating: the edition's own difficulty, else its version's
  const rater = (id, k) => (HO.RULESETS[id] && HO.RULESETS[id].difficulty) ? HO.RULESETS[id] : HO.RULESETS[k];
  const origOpts = (d) => ({ computers: d.computers === 'any' ? 4 : +d.computers, iqNum: +d.o_iq, start: d.start, cstart: d.o_cstart, shape: d.o_shape, size: ((r) => r && r.gameSize ? r.gameSize(+d.o_size) : +d.o_size)(HO.RULESETS[d.rules]), density: +d.o_density, buddies: !!d.buddies, yearsPerTurn: +d.o_years });
  let humansLimit = null;
  // choosing more people than the edition allows: the program's own refusal (CreateNewPlayer @1220e0, ALRT 3370), and the choice goes back
  for (const ev of ['input', 'change']) f.querySelector('select[name=humans]').addEventListener(ev, (e) => {
    if (humansLimit && +e.target.value > humansLimit.max) { e.target.value = String(humansLimit.max); alertOver(humansLimit.text, 'fr'); }
  });
  const refresh = () => {
    // rs.newGameDefaults: the version's own New Game choices (its program's defaults), put in the form once each time that ruleset is
    // chosen, before anything is read (4.0.5: the Mac's 'Stup' and the Windows profile's fallbacks)
    { const r0 = (f.querySelector('select[name=rules]') || {}).value, ND = r0 && HO.RULESETS[r0] && HO.RULESETS[r0].newGameDefaults;
      if (r0 && f.dataset.defRules !== r0) { f.dataset.defRules = r0;
        if (ND) for (const [n, v] of Object.entries(ND)) { const e = f.querySelector(`[name="${n}"]`); if (!e) continue; if (e.type === 'checkbox') e.checked = !!v; else e.value = String(v); } } }
    const d = Object.fromEntries(new FormData(f).entries());
    const k = kindOf(d.rules);
    // a ruleset's own New Game window (each read where it is used):
    // rs.optionBoxes false: no Alliances, Luck or Novas boxes, all on (iOS);
    // rs.anyComputers false: no "Any (1-8)" (Palm OS, iOS); rs.iqStep: the IQ
    // slider's step (iOS: 10); rs.maxHumans: how many people may play (iOS: 1)
    const ngr = HO.RULESETS[d.rules] || {};
    const palm = d.rules === 'palm', orig = k === 'original', dos = k === 'dos', w95 = k === '405', mac3 = k === '301', mac12 = k === '12', ten = k === '10';
    // the Claude rules' own settings show only for them (not for any ruleset the window doesn't know)
    { const b = f.querySelector('.ngcreate'); if (b) b.textContent = tl(w95 || mac3 ? 'Create' : 'Create galaxy'); }
    claudeBox.hidden = k !== 'claude'; origBox.hidden = !orig; dosBox.hidden = !dos; w95Box.hidden = !w95; mac3Box.hidden = !mac3; mac12Box.hidden = !mac12; tenBox.hidden = !ten; startSel.hidden = dos || w95 || mac3 || mac12 || ten;
    // your home system just after the computers' IQ, as the original window has it
    const box = k === 'claude' ? claudeBox : orig ? origBox : null;
    if (box && startSel.parentNode !== box) box.insertBefore(startSel, box.children[1]);
    // (rs.rankGrey: 5.0.5 keeps a locked choice in its menu, greyed, " (Need more MPs)" after it, and greys the Best Buddies box,
    // FUN_10059570; the Palm's Creation lists only what the rank allows and shows the box from rank 22)
    const RL0 = ngr.rankLimits ? ngr.rankLimits(rankOf(profile().points)) : null, grey = !!(RL0 && ngr.rankGrey);
    buddyRow.querySelector('.buddies').hidden = !orig && k !== 'claude'; // (the rating then stands at the left, with no hole before it)
    buddyO.hidden = !orig || (!!RL0 && !RL0.buddies && !grey); buddyO.querySelector('input').disabled = grey && !RL0.buddies; buddyC.hidden = k !== 'claude';
    // 1.2 fixes the computers (one) and has no women
    f.querySelector('select[name=computers]').closest('label').hidden = mac12;
    f.querySelector('select[name=female]').closest('label').hidden = mac12 || ten;
    // up to 19 computers with 4.0.5 and 3.0.1 rules, 8 otherwise
    const csel = f.querySelector('select[name=computers]');
    // rs.rankLimits(rank): what your rank lets you choose, as the version's own New Game window (the Palm's RANK 1000)
    const RL = ngr.rankLimits ? ngr.rankLimits(rankOf(profile().points)) : null;
    const NEED = tl(' (Need more MPs)'), lockOpt = (o, locked) => { // (a choice the rank doesn't allow: hidden, or greyed with the words)
      if (o.dataset.mp) { o.textContent = o.textContent.slice(0, -o.dataset.mp.length); delete o.dataset.mp; }
      o.disabled = grey && locked; if (grey && locked) { o.textContent += NEED; o.dataset.mp = NEED; }
      return !grey && locked; };
    for (const o of csel.options) if (/^\d+$/.test(o.value)) { const lk = lockOpt(o, !!(RL && +o.value > RL.computers)); o.hidden = (+o.value > 8 && !w95 && !mac3 && !(ten && +o.value <= 10)) || lk; } // (1.0: up to 10)
    if (!w95 && !mac3 && +csel.value > (ten ? 10 : 8)) csel.value = ten ? '10' : '8';
    if (RL && +csel.value > RL.computers) csel.value = String(RL.computers);
    { const lim = (name, ok) => { const e = f.querySelector(`select[name=${name}]`); if (!e) return; [...e.options].forEach((o, i) => { o.hidden = lockOpt(o, !!RL && !ok(o, i)); }); const so = e.selectedOptions[0]; if (so && (so.hidden || so.disabled)) { const vis = [...e.options].filter(o => !o.hidden && !o.disabled); if (vis.length) e.value = vis[name === 'start' ? 0 : vis.length - 1].value; } };
      lim('start', (o, i) => i >= RL.lowStart - 1); lim('o_cstart', (o, i) => o.value === 'iq' || i < RL.cstarts); lim('o_years', (o) => +o.value <= RL.years); lim('o_shape', (o, i) => i < RL.shapes);
      const iqE = f.querySelector('input[name=o_iq]'), mx = String(RL ? RL.iq : 200); if (iqE && iqE.max !== mx) { iqE.max = mx; if (+iqE.value > +mx) { iqE.value = mx; iqE.nextElementSibling.textContent = mx; } }
      const bud = buddyO.querySelector('input'); if (RL && !RL.buddies) bud.checked = false; }
    // Palm OS 5 has no "Any" choice for the computers, and alliances, luck and novas are always on
    const noAny = palm || ngr.anyComputers === false, noBoxes = palm || ngr.optionBoxes === false;
    csel.querySelector('option[value=any]').hidden = noAny || !!(RL && RL.computers < 8); // (the remake's "Any (1-8)" would get past the rank's limit)
    if (RL && RL.computers < 8 && csel.value === 'any') csel.value = String(Math.min(4, RL.computers));
    if (noAny && csel.value === 'any') csel.value = '4';
    // the IQ in steps (iOS: 50, 60, … 200)
    const iq = f.querySelector('input[name=o_iq]'), step = String(ngr.iqStep || 1);
    if (iq.step !== step) { iq.step = step; iq.value = String(Math.round(+iq.value / +step) * +step); iq.nextElementSibling.textContent = iq.value; }
    // how many people may play on this computer (iOS: one; the French 3.0.1: two,
    // rs.lang.fr.releaseRules), in the language chosen
    const lang0 = HO.languages(ngr).length ? (langSel.dataset.rules === d.rules ? langSel.value : (titleLang() === 'en' || HO.languages(ngr).includes(titleLang()) ? titleLang() : 'en')) : null;
    // (a release with a limit of its own, 3.0.1F's two people, keeps the other choices: choosing one gets the program's box,
    // rs.limitAlert, ALRT 3370; the patch, fix frTwoHumans, lifts it)
    const rsH = HO.rulesIn(d.rules, lang0, !!d.patch), hsel = f.querySelector('select[name=humans]'), maxH = HO.maxHumans(rsH, !!d.patch) || 8;
    humansLimit = rsH.limitAlert && maxH >= 2 ? { max: maxH, text: rsH.limitAlert } : null;
    for (const o of hsel.options) o.hidden = !humansLimit && +o.value > maxH;
    if (+hsel.value > maxH) hsel.value = String(maxH);
    hsel.closest('label').hidden = maxH < 2;
    const nh = Math.min(+d.humans || 1, maxH);
    for (const l of seats.querySelectorAll('[data-seat]')) l.hidden = +l.dataset.seat > nh;
    f.querySelector('select[name=computers] option[value="0"]').disabled = nh < 2;
    if (nh < 2 && d.computers === '0') f.querySelector('select[name=computers]').value = '1';
    // and no more computers than the players' slots leave (rs.maxPlayers: 2.0, 3.0.1 and 4.0.5 20 in all; the engine makes no more)
    { const room = HO.maxPlayers(rsH, !!d.patch) - nh;
      for (const o of csel.options) if (/^\d+$/.test(o.value) && +o.value > Math.max(0, room)) o.hidden = true;
      if (/^\d+$/.test(csel.value) && +csel.value > Math.max(0, room)) csel.value = String(Math.max(0, room)); }
    const claudeR = k === 'claude';
    // the version's time limit menu (its own choices, kept while it stays the same)
    const TLr = ngr.timeLimit && ngr.timeLimit.ids.includes(d.rules) && (!ngr.timeLimit.hotSeat || nh > 1) ? ngr.timeLimit : null;
    tlRow.hidden = !TLr;
    if (TLr && tlSel.dataset.rules !== d.rules) { tlSel.dataset.rules = d.rules; tlSel.replaceChildren(...TLr.choices.map(([v, t]) => el('option', { value: String(v) }, t))); }
    if (!TLr) tlSel.value = '0';
    autoEndBox.hidden = !ngr.autoEndBox; if (ngr.autoEndBox) autoEndBox.lastChild.textContent = ngr.autoEndBox;
    f.querySelector('fieldset.opts').hidden = (!orig && !w95 && !mac3 && !claudeR) || noBoxes;
    f.querySelector('input[name=novas]').closest('label').hidden = w95 || mac3; // 4.0.5 and 3.0.1 always have novas
    f.querySelector('input[name=luck]').closest('label').hidden = mac3; // 3.0.1 always has battle luck
    for (const o of f.querySelectorAll('.slider output')) { const inp = o.previousElementSibling; if (!o.querySelector('small')) o.textContent = inp.value; }
    rating.textContent = orig ? String(rater(d.rules, 'original').difficulty(Object.assign(origOpts(d), TLr ? { timeLimit: +d.timelimit } : {})))
      : w95 ? String(rater(d.rules, '405').difficulty({ computers: d.computers === 'any' ? 4 : +d.computers, iq: d.w_iq, start: d.w_skill, shape: d.w_shape, size: d.w_size, density: d.w_density, timeLimit: +d.timelimit || 0 }))
      : mac3 ? String(rater(d.rules, '301').difficulty({ computers: d.computers === 'any' ? 4 : +d.computers, iq: d.m_iq, start: d.m_skill, shape: d.m_shape, size: d.m_size, density: d.m_density }))
      : `Not rated with ${dos ? '2.0' : mac12 ? '1.2' : ten ? '1.0' : d.rules === 'gemini' ? 'Gemini' : 'Claude'} rules`;
    rating.className = orig || w95 || mac3 ? '' : 'none';
    // the language: only for rules with more than one (rs.languages)
    const langs = HO.languages(ngr);
    langRow.hidden = !langs.length;
    const want = titleLang(), offered = want === 'en' || langs.includes(want);
    if (langs.length && langSel.dataset.rules !== d.rules) {
      langSel.dataset.rules = d.rules;
      const own = HO.ownLanguage(ngr);
      langSel.replaceChildren(...langs.map((c) => el('option', { value: c }, HO.languageName(ngr, c) + (c === own ? ' (original)' : ''))));
      // the player's language, else English (every version's default)
      langSel.value = offered ? want : 'en';
    }
    // the player's language isn't this version's: the game is in English, as
    // the note says (in the player's language)
    langNote.hidden = offered || (langs.length > 0 && langSel.value !== 'en');
    if (!offered) { langNote.lang = want; langNote.textContent = UIL.tr(`${HO.LANGUAGES[want]} isn’t one of this version’s languages: the game will be in English.`, want); }
    // the window in the language it has chosen (a version with one: English,
    // unless it offers the player's), its default names with it (js/ui-lang.js)
    ngLang(langRow.hidden ? (offered ? want : 'en') : langSel.value);
    hoBox.hidden = !(HO.RULESETS[d.rules] || {}).hoedown;
    hoAllBox.hidden = hoBox.hidden || !d.hoedown;
    // the patch: only for rules that have fixes
    const prs = HO.RULESETS[d.rules], nfx = HO.fixes(prs).length;
    patchBox.hidden = !nfx;
    if (nfx && patchBox.dataset.rules !== d.rules) {
      patchBox.dataset.rules = d.rules;
      patchText.textContent = PATCH_TEXT(prs);
      patchSum.textContent = `What the ${HO.patchVersion(prs)} patch fixes (${nfx})`;
      patchFixes.replaceChildren(...[inEnglish(null, fixLines(prs)), fixList(prs)].filter(Boolean));
    }
    // what is chosen, beside the fold's heading: the edition, the skin, and what changes the game
    { const word = (s) => (s && !s.closest('label').hidden && s.selectedOptions[0] ? s.selectedOptions[0].textContent : null);
      moreNow.replaceChildren(...[word(edSel), word(pick.skinSel), nfx && d.patch ? 'patched' : null, d.modern ? 'modern conveniences' : null].filter(Boolean).map(t => el('span', null, t))); }
  };
  f.addEventListener('input', refresh); f.addEventListener('change', refresh);
  // a default name (the galaxy's, the players') follows the window's language
  // until the player types another
  const defNames = [[f.querySelector('input[name=galaxy]'), 'Milky Way'], ...Array.from({ length: 19 }, (_, i) => i + 2).map(i => [f.querySelector(`input[name=h${i}]`), `Player ${i}`])];
  const ngLang = (l) => {
    const was = UIL.lang;
    if (!UIL.set(l)) return;
    // (a version's own default galaxy name in its own language: 1.2F's STR# 1002.7 "Voie Lactée", rs.galaxyNames)
    const rsel = f.querySelector('select[name=rules]'), GN = rsel && HO.RULESETS[rsel.value] && HO.RULESETS[rsel.value].galaxyNames;
    const own = (def, L) => (def === 'Milky Way' && GN && GN[L]) || UIL.tr(def, L);
    for (const [inp, def] of defNames) if (inp && (inp.value === def || inp.value === UIL.tr(def, was) || inp.value === own(def, was))) inp.value = own(def, l);
    // the editions' names are made in the language (editionLabel): again in the new one
    for (const o of edSel.options) o.textContent = editionLabel(o.value);
  };
  // the window's settings as the options HO.newGame takes (and the form's
  // values, d): Create galaxy plays them here, Play online… takes them to the lobby
  const options = () => {
    const d = Object.fromEntries(new FormData(f).entries());
    renamePlayer(d.name, 'keep'); localStorage.setItem('ho5.name', d.name); localStorage.setItem('ho5.rules', d.rules); // (a new name keeps the points: the Palm's Creation asks first, crName)
    if (d.computers === 'any') d.computers = String(1 + Math.floor(Math.random() * 8));
    const ngr = HO.RULESETS[d.rules] || {};
    const nh = Math.min(+d.humans || 1, HO.maxHumans(HO.rulesIn(d.rules, !langRow.hidden && d.lang ? d.lang : null, !patchBox.hidden && !!d.patch), !patchBox.hidden && !!d.patch) || 8);
    if (ngr.optionBoxes === false) { d.alliances = d.luck = d.novas = 'on'; } // no boxes: all on
    const humans = nh > 1 ? [{ name: d.name || 'Player 1', female: d.female === '1' }] : null;
    for (let i = 2; i <= nh; i++) { humans.push({ name: d['h' + i] || 'Player ' + i, female: d['hf' + i] === '1' }); localStorage.setItem('ho5.name' + i, d['h' + i] || ''); }
    if (nh < 2 && d.computers === '0') d.computers = '1';
    localStorage.setItem('ho5.modern', d.modern ? '1' : '0');
    const patch = !patchBox.hidden && !!d.patch;
    const hoedown = !hoBox.hidden && !!d.hoedown;
    if (!hoBox.hidden) localStorage.setItem('ho5.hoedown', hoedown ? '1' : '0');
    const hoedownAll = hoedown && !hoAllBox.hidden && !!d.hoedownAll;
    if (!hoAllBox.hidden) localStorage.setItem('ho5.hoedownAll', hoedownAll ? '1' : '0');
    if (!patchBox.hidden) localStorage.setItem('ho5.patch', patch ? '1' : '0');
    const snd = sounds.value(); localStorage.setItem('ho5.sounds', snd || '');
    const lang = !langRow.hidden && d.lang ? d.lang : null;
    // hints: the creator's "Give helpful game play hints" preference, which 5.0.5 and the Palm game read for the first messages (rs.welcome)
    const common = { modern: !!d.modern, ...(patch ? { patch: true } : {}), ...(hoedown ? { hoedown: true } : {}), ...(hoedownAll ? { hoedownAll: true } : {}), ...(snd ? { sounds: snd } : {}), ...(lang ? { lang } : {}), hints: !!Prefs.hints, humans, seed: (Math.random() * 2 ** 31) | 0, name: d.name || 'You', galaxy: d.galaxy || (d.rules === 'original' ? '' : 'Milky Way'), female: d.female === '1', computers: +d.computers, start: d.start, rules: d.rules, alliances: !!d.alliances, luck: !!d.luck, novas: !!d.novas, ...keptStarsOpt(d.rules), ...keptNamesOpt(d.rules), ...pastOpt(d.rules),
      ...(+d.timelimit > 0 && !tlRow.hidden ? { timeLimit: +d.timelimit } : {}), ...(d.autoend && !autoEndBox.hidden ? { autoEnd: true } : {}) };
    const k = kindOf(d.rules);
    if (k === 'original') {
      localStorage.setItem('ho5.iq', d.o_iq);
      const o = origOpts(d);
      return { d, o: Object.assign(common, o, { difficulty: rater(d.rules, 'original').difficulty(Object.assign({}, o, { timeLimit: common.timeLimit })) }) };
    } else if (k === '405') {
      return { d, o: Object.assign(common, { start: d.w_skill, iq: d.w_iq, shape: d.w_shape, size: d.w_size, density: d.w_density, yearsPerTurn: +d.w_years, novas: true }) };
    } else if (k === '301') {
      return { d, o: Object.assign(common, { start: d.m_skill, iq: d.m_iq, shape: d.m_shape, size: d.m_size, density: d.m_density, yearsPerTurn: +d.m_years, novas: true, luck: true }) };
    } else if (k === 'dos') {
      return { d, o: Object.assign(common, { start: d.d_skill, iq: d.d_iq, size: d.d_size, shape: d.d_shape, density: d.d_density, novas: false, alliances: false, luck: false }) };
    } else if (k === '10') { // (the Mac 1.0 reconstruction: js/rules-10.js fixOptions keeps the rest)
      return { d, o: Object.assign(common, { iq: d.t_iq, shape: d.t_shape, starCount: +d.t_stars, fast10: d.t_speed === 'fast', scouts10: true }) };
    } else if (k === 'claude' || k === '12') {
      // (1.2 had no New Game window: its ruleset fixes every choice, rs.fixOptions)
      return { d, o: Object.assign(common, { iq: d.iq, cstart: d.cstart, shape: d.shape, size: d.size, density: d.density,
        ...(k === 'claude' ? { yearsPerTurn: +d.c_years || 10, buddies: !!d.c_buddies } : {}) }) };
    } else throw new Error(`The New Game window has no settings for the "${d.rules}" rules`);
  };
  const start = () => {
    const { d, o } = options();
    if (o.keptShares === undefined) o.keptShares = keptShares(o.rules);
    G = HO.newGame(o); tally('started', G);
    newGameSort();
    if (UI.joinPw != null && HO.rules(G).login) G.players[0].pw = UI.joinPw; // (typed in the skin's own Please Identify Yourself: its first player has joined)
    UI.joinPw = null; try { localStorage.setItem('ho5.login', G.players[0].name); } catch (e) {}
    G.joinPoints = profile().points; // (the master points one win may add are capped from these, as 5.0.5 notes them at the join: rs.addMasterPoints)
    // the names file: in 2000, after the computers are named, the humans' names join it
    if (HO.rules(G).namesFile) for (const p of HO.humans(G)) keepName(p.female ? 'women' : 'men', p.name);
    // the OS look is kept with the game (G.opts.os) and for the next one
    if (d.os) G.opts.os = d.os;
    if (d.skin && window.HOSKINS && d.skin !== HOSKINS.current) { save(); HOSKINS.switchTo(d.skin, d.os); return; } // opens in the other skin
    useOS(d.os);
    closeModal(); hideTitle(); ME = 0;
    UI.sel = openingSel(); UI.selFleet = null; UI.fitted = false; fit();
    const join = !!loginRules() && G.players[0].pw == null; // (the program asks who is playing as soon as the galaxy is made)
    save(); if (!hotSeat() && !join) renderPanel(); draw();
    // the game's sounds first, so its first message plays its own sound
    useSounds(soundsWanted(), () => {
      Sound.play(128);
      if (hotSeat() && loginRules() && !join) { draw(); takeSeat(ME); return; }
      if (join) { draw(); askWho(); return; }
      if (hotSeat()) { draw(); handOver(me()); return; }
      // T.beforeFirstTurn(go): a skin's own first window (the Amiga's Spieleintrag); true: it calls go when done
      if (T.beforeFirstTurn && T.beforeFirstTurn(() => showMessages())) return;
      showMessages();
    });
  };
  modal('Create galaxy', f, { cls: 'mid ngwin', onClose: () => syncLang() });
  refresh();
  // T.newGame(form, ctx): a skin dresses the window its own way (the Amiga's
  // Neue Galaxis erstellen and Spieler Registration), the form staying the same
  if (T.newGame) T.newGame(f, { refresh, options }); // (options(): the game's options as Create would make them; it throws for a form it can't read)
}
// resumed: the game was just started (or saved) in another skin, so keep its messages
function continueGame(resumed) {
  // a save that can't be read (or names rules this remake doesn't have) is
  // shown to the player, with the save to attach to a report
  const raw = localStorage.getItem('ho5.save');
  try { G = HO.load(raw); } catch (e) {
    G = null;
    showBug(e, 'Continue', { save: raw, keep: 'OK', text: e.hoSave ? e.message : 'The saved game could not be read.' });
    if (resumed === true) titleScreen();
    return;
  }
  // an online game: this browser's copy is a cache; the game is opened from Firestore
  if (G.online && G.online.id && CLOUD) { const g = G; G = null; if (resumed === true) titleScreen(); openOnlineGame(g.online.id, g); return; }
  HO.playOn(G); // (saved, by an original or an earlier version of the page, on the turn it was won: it goes on)
  ME = G.cur || 0;
  useOS(G.opts && G.opts.os); // the game's own OS look
  // the game's sounds first, so its first message plays its own sound
  const one = !hotSeat(), LR = loginRules(), asks = LR && (one && resumed === true ? me().pw == null && LR.ask(G, 1) : asksWho()); // (the same game in another skin: the same person goes on)
  useSounds(soundsWanted(), () => {
    if (asks) { hideTitle(); fit(); draw(); askWho(one ? opened : null); return; }
    if (hotSeat()) { hideTitle(); fit(); draw(); handOver(me()); if (keepsAuto()) resumeAuto(); return; } // (everybody on Auto Play: seatOrder)
    opened();
  });
  function opened() {
    openPlayer();
    hideTitle(); UI.sel = openingSel(); UI.fitted = false; fit(); renderPanel(); draw();
    // 2.0 opens a game at this year's reports, from its "updated to the year" on (WINHO FUN_1050_08cf, FUN_10c0_0eca, FUN_10c0_14bd; seen in DOSBox, 23 Dec 2026),
    // the Macs' 1.2 and 2.0.1 too (InitAnnouncements @1310dc and @131044; seen in 2.0.1 in Basilisk II, 23 Dec 2026), and shows none in a year without one, the first
    // the Amiga's 2.0 and 2.1 the same (seen in FS-UAE, the German 2.0 opening DEMARS at 2010, 24 Dec 2026)
    if (['dos', 'amiga', 'amiga21', '12', 'mac20'].includes(HO.rules(G).id)) { showMessages(); if (!me().inbox.some(m => /updated to the year/.test(m.text))) { UI.msgIdx = UI.inbox.length; renderMsg(); } resumeAuto(); if (T.gameLoaded) T.gameLoaded(resumed === true); return; }
    // 5.0.5 at the report that was on the screen when the game was saved, or at none when all had been read (player +0x154, which FUN_1009be80 draws; seen opening three games in SheepShaver, 24 Dec 2026);
    // iOS and Android the same (player +0x15c, -[TurnMessageLayer updateMessageState] 0x10001cde0, by the code)
    if (['original', 'ios', 'android'].includes(HO.rules(G).id) && me().inbox.length) { showMessages(); if (me().at505) { UI.msgIdx = Math.max(UI.msgIdx, Math.min(me().at505, UI.inbox.length)); renderMsg(); } if (T.gameLoaded) T.gameLoaded(resumed === true); return; }
    // Mac 3.0.1 and 4.0.5 from this year's "Year %d:" on, in 2000 from the first (InitAnnouncements @161828 with FindDateMessageNumber @162308; 4.0.5's @151efa, @152974;
    // seen in 3.0.1 in Basilisk II, 23 Dec 2026), and Windows' 4.0.5 (FUN_004714c7; seen in DOSBox-X, 24 Dec 2026)
    // the Palm opens on the map, with the reports it was saved with in H (seen in CloudPilot, 24 Dec 2026)
    const mac3 = ['301', 'mac405', '405', 'palm'].includes(HO.rules(G).id) && me().inbox.length;
    if (!mac3 && (resumed !== true || !me().inbox.length)) me().inbox = [{ text: `Welcome back. It’s the year ${G.year}.`, icon: 'm9024' }];
    showMessages();
    resumeAuto();
    if (T.gameLoaded) T.gameLoaded(resumed === true); // (a skin's start-up over the loaded game: the Palm's splash)
  }
}
// Opening a player (3.0.1's and 4.0.5's OpenPlayer: a new turn, a saved game, a seat taken): the planet list is sorted when the Preferences' Automatically
// Sort Planet List is on (rs.openPlayer, js/rules-301.js). Not in an online game, whose turn is played from everyone's orders.
function openPlayer() { const rs = G && HO.rules(G); if (rs && rs.openPlayer && !G.online && !G.over) rs.openPlayer(G, me(), Prefs.sortPlanets !== false); }
// 5.0.5 saves which report is on the screen (player +0x154)
function noteReport505() { const p = G && !G.online && ['original', 'ios', 'android'].includes(HO.rules(G).id) && me(); if (p && UI.inbox && UI.inbox.length === p.inbox.length && UI.inbox[0] === p.inbox[0]) { if (UI.msgIdx) p.at505 = UI.msgIdx; else delete p.at505; } }
// urgent (End Turn): the account's copy goes now, not within the minute
function save(urgent) {
  if (!G || looking()) return; // (a turn already ended: nothing done since is kept)
  if (!G.online && me() && HO.rules(G).noteOrders) HO.rules(G).noteOrders(G, me());
  noteReport505();
  // T.onSave(): a skin shows its saving panel when the turn's copy goes (the Amiga's "Neuer Spielstand wird gespeichert")
  if (urgent === true && T.onSave) try { T.onSave(); } catch (e) { /* (a skin's panel never stops a save) */ }
  // every game has an id (its creation time), which names its slot in Saved
  // Games and its copy in the account
  if (!G.gameId) G.gameId = Date.now();
  const run = AUTORUN && AUTORUN.kept && !AUTORUN.stopped ? AUTORUN : null, q = me(); if (run && run.computer) q.auto = true;
  const json = HO.save(G); if (run) q.auto = false;
  const kept = storeGame(json, G.rules, G.gameId, G.online); if (kept) lsSet('ho5.save.when', String(Date.now()));
  if (!kept) notKept(json); else if (NOTKEPT) { NOTKEPT = null; for (const d of document.querySelectorAll('.toast.notkept')) d.remove(); }
  // online: the turn's orders so far, so a reload (or another skin) goes on from them
  if (G.online && OL() && OL().recording && ONL.id === G.online.id) try { localStorage.setItem(turnKey(ONL.id), JSON.stringify({ turn: ONL.turn, log: OL().orders() })); } catch (e) {}
  if (kept) saveSlot();
  cloudNoteSave(json, urgent === true);
}
// The browser refused the save (its store is full, or closed to the page): say so once a turn, with the game to keep as a file, until a save goes through again. (25 Dec 2026: nothing was kept
// and nothing said. An online game is the server's.)
let NOTKEPT = null; // { at: the turn it was said for, json: the game as last refused }
function notKept(json) {
  const at = G.gameId + ':' + G.turn + ':' + G.year; if (G.online) return;
  if (NOTKEPT && NOTKEPT.at === at) { NOTKEPT.json = json; return; }
  const n = NOTKEPT = { at, json };
  keepBox('notkept', window.HONOSTORE ? 'This browser doesn’t let the page keep anything, so the game isn’t being saved. Keep it as a file (Import a game… brings it back), or allow this site’s cookies and storage.' : 'This browser has no room left, so the game isn’t being saved. Keep it as a file (Import a game… brings it back), or delete a saved game.', () => n.json);
}
// a box that stays until it is answered, with the game to keep as a file (json(): its text at the click)
function keepBox(cls, text, json) {
  const g = { galaxy: G.opts && G.opts.galaxy, player: (me() || {}).name, year: G.year };
  for (const d of document.querySelectorAll('.toast.' + cls)) d.remove();
  const d = el('div', { class: 'toast ' + cls, role: 'alert' }, el('div', null, text),
    el('div', { class: 'btns right' }, el('button', { type: 'button', onclick: () => { downloadText(json(), gameFileName(g)); d.remove(); } }, 'Download the saved game'), el('button', { type: 'button', class: 'quiet', onclick: () => d.remove() }, 'Close')));
  document.body.append(d);
}
// The game open in two tabs, or two games in two: each save takes the place of the other's ("ho5.save"), and only the last is there for Continue. The tab that was overwritten says so, once a game, when it is
// looked at. Not for an online game (the server's), nor another game of a version whose Saved Games keep each one.
let OTHERTAB = null;
window.addEventListener('storage', (e) => {
  if (e.key !== 'ho5.save' || !e.newValue || !G || G.online || OTHERTAB === G.gameId) return;
  const id = (e.newValue.match(/"gameId":(\d+)/) || [])[1], S = screensOf(G.rules); if (S && S.savedGames && id && +id !== G.gameId) return;
  const g = OTHERTAB = G.gameId, say = () => { document.removeEventListener('visibilitychange', say); if (!G || G.gameId !== g) return; const mine = HO.save(G); keepBox('othertab', 'Another tab of this browser has saved a game since this one. Only the last one saved is kept for Continue: play in one tab, or keep this one as a file (Import a game… brings it back).', () => (G && G.gameId === g ? HO.save(G) : mine)); };
  if (document.hidden) document.addEventListener('visibilitychange', say); else say();
});

// ---------- menus ----------
// Leaving a game for the title screen (every skin's Quit / Main Menu / Close / Exit). The originals left at once (the
// iOS app's AdditionalMenu mainMenu 0x10009450c saves and goes); with modern conveniences on (Jake, November 2026)
// it asks first, so a stray click doesn't throw the player out. The game is saved either way.
function quitToTitle() {
  if (G && modern() && !G.over) return confirmBox('Leave this game for the title screen? It is saved: Continue or Saved Games brings it back.', quitToTitleNow);
  quitToTitleNow();
}
// (a skin may show its program's own box while the game is saved and closed: T.closingGame(go) shows it and calls go when it is gone, the DOS
// look's "Closing Game..." for about a second; never on page unload, which does not come here)
let closing = false;
function quitToTitleNow() {
  if (closing) return;
  const go = () => { closing = false; if (!G) return; save(); Sound.play(7002); G = null; renderPanel(); draw(); $('#panel').innerHTML = ''; $('#msg').innerHTML = ''; titleScreen(); };
  if (G && T.closingGame) { save(); closing = true; if (T.closingGame(go)) return; closing = false; }
  go();
}
function setupMenus(again) {
  const menus = {
    Game: [['New game…', newGameDialog], [() => (G && HO.rules(G).switchPlayers) || 'End turn and switch players', () => switchPlayers(), () => !!(G && HO.rules(G).switchPlayers && hotSeat())], ['Auto-play this turn', () => playOneTurn(), () => autoPlayOwn('turn')], ['Auto play…', () => G && !G.over && (hotSeat() || G.online ? toast('Auto play is for one-player games.') : openAutoPlay()), () => autoPlayOwn('auto')], ['Online game…', () => openOnlineInfo(), () => !!(G && G.online)], ['Preferences…', openPrefs], ['Saved games…', () => openSavedGames(), () => !!(screensOf(rulesId()) || {}).savedGames], ['Account saves…', () => openAccountSaves(), () => !!CLOUD], ['Export this game…', () => exportGame(), () => !!G], ['Import a game…', () => importGame()], ['Rank history…', openRanks, () => !G || hasRanks(G)], [() => ((HO.RULESETS[rulesId()] || {}).gameCenter || {}).menu || 'Rank and Game Center…', openGameCenter, () => !!(HO.RULESETS[rulesId()] || {}).gameCenter],
      ['Master Point List…', () => openMasterList(), () => hasHall(G) && HO.rules(G).hall.master !== false], ['Hall of Fame…', () => openHall('fame'), () => hasHall(G) || aiGame()], ['Hall of Shame…', () => openHall('shame'), () => hasHall(G) || aiGame()], ['-'], ['Quit to title', quitToTitle]],
    Ships: [['Build ships at selected colony…', () => { if (G && UI.sel != null && G.stars[UI.sel].owner === ME) openBuild(UI.sel); else toast('Select one of your colonies first.'); }], ['Review battle…', () => G && openBattleList()], ['List all fleets…', () => G && openFleetList()],
      [() => scrapWords('fleet')[G && curFleet() && curFleet().scrap301 ? 1 : 0], () => { if (!G || G.over) return; const f = curFleet(); if (f) toggleScrapFleet(f); else toast('Select one of your fleets first.'); }, () => marksScrap()],
      [() => (G && !T.ownOrganize && organizeName()), () => { if (G && UI.sel != null) openOrganize(UI.sel); }, () => !!organizeStyle() && !T.ownOrganize], // (T.ownOrganize: a skin whose menus carry the program's own Organize; then the page's item is not shown at all: its words were empty, a blank row)
      ['Scrap ship types…', () => G && openScrapTypes(), () => !!(G && (HO.rules(G).windowWords || {}).scrapTypes)], ['Next fleet', nextFleet]], // (Scrap Ship Types: the versions with that window, 5.0.5, the Palm, iOS)
    Galaxy: [['Compare players…', () => G && openCompare(), () => !!(G && HO.rules(G).compare) && T.compareMenu !== false],
      ['Players and alliances…', () => G && openPlayers(), 'alliances', null, () => menuDim('alliances')], ['List explored stars…', () => G && openStarList(), () => true],
      ['Give money or metal…', () => G && !G.over && openGive(), 'gifts', null, () => menuDim('give')],
      ['Send a message…', () => G && !G.over && openChat(), () => commandShown('chat'), null, () => menuDim('chat')],
      ['Dip into savings…', () => G && !G.over && openDip(), 'dip'],
      ['Fix spending', () => G && !G.over && openFixSpending(), () => !!(G && HO.rules(G).fixSpending)],
      ['Report window…', () => openReports(), () => !!(verOpts() || {}).reports || (!!(G && (HO.rules(G).prefsWindow || {}).show) && Prefs.showMsgs === false)],
      ['-'],
      [() => (G && me().surrenderTo != null ? 'Take back surrender' : 'Surrender…'), () => G && !G.over && openSurrender(), () => commandShown('surrender'), null, () => menuDim('surrender')],
      [() => (G && me().armageddon ? 'Turn off the armageddon device' : 'Armageddon device…'), () => G && !G.over && toggleArmageddon(), 'armageddon'],
      ['Force end turn…', () => forceEndTurn(), () => !!(G && HO.rules(G).forceEndTurn && hotSeat())]],
    View: [['Zoom in', () => zoomAt(mapW / 2, mapH / 2, 1.3)], ['Zoom out', () => zoomAt(mapW / 2, mapH / 2, 1 / 1.3)], ['Fit galaxy', () => { UI.fitted = false; fit(); draw(); }], ['-'], [() => (Sound.on ? 'Turn sound off' : 'Turn sound on'), () => { Sound.on = !Sound.on; savePrefs(); }], [() => (Sound.music ? 'Turn theme music off' : 'Turn theme music on'), () => { Sound.music = !Sound.music; savePrefs(); if (Sound.music && !$('#titlescreen').hidden) Sound.startTheme(); else Sound.stopTheme(); }]],
    Help: [['How to play', openHelp], [() => { const s = manualEnglish() ? tl('%s (in English)', manualFor()[1]) : tl(manualFor()[1]); return s.charAt(0).toUpperCase() + s.slice(1); }, () => window.open(manualFor()[0], '_blank', 'noopener')]],
  };
  // The Ho menu, under the skin's "Ho!" at the top left: this version, and
  // the modern conveniences a player may choose (all of them can change in
  // the middle of a game). Items: [label, fn, feature or null, checked()].
  const ho = [['About this version…', openAbout], ['Patch notes…', openPatchNotes, () => patchOn()], ['Account…', () => openAccount(), () => !!CLOUD], ['Your points…', () => openPoints()],
    // (the remake's own players window, in the Ho! menu in every look, modern conveniences or not: Jake, 6 Dec 2026; each version's own players and
    // compare windows stay in its look's menus)
    ['Players and history', () => G && openPlayers(), () => !!G],
    // (a modern convenience; Jake, 30 Dec 2026)
    ['Named stars…', () => openNamedStars(), () => !G || modern()],
    // (only an admin's account sees it; Jake, 31 Dec 2026)
    ['Daily totals (admin)…', () => openTotals(), () => !!(CLOUD && CLOUD.admin)], ['-'],
    ['Skin and OS look…', openSkin], ['Shift + key runs commands', () => { Prefs.shiftKeys = !Prefs.shiftKeys; savePrefs(); if (Prefs.shiftKeys) chatShiftNote(true); }, () => !!G, () => Prefs.shiftKeys], ['Sounds…', () => openSounds()], ['Language…', openLanguage, () => !!(G && !G.online && HO.languages(HO.ownRules(G)).length)], ['Temperatures…', openTemperature],
    ['Modern conveniences', () => { if (G) setModern(!modern()); else toast('Modern conveniences are chosen for each game: start or continue one first.'); }, null, () => modern()],
    // (any version's auto play for this game, the only one for a version that had none: modern conveniences; Jake, 5 Dec 2026)
    ['Auto play, any version…', () => openAutoPlayPicker(), () => !!(G && !G.over && modern())],
    // (this game under another version's rules, where one has the same ships and features: js/switch-rules.js; Jake, 24 Dec 2026)
    ['Another version’s rules…', () => openSwitchRules(), () => !!(G && modern() && HO.switching && HO.switching.switchable(G).length)],
    // (the manual's help when the pointer rests: a modern convenience, ticked unless turned off here; Jake, 14 Dec 2026)
    ['Help tips', () => { Prefs.tips = !Prefs.tips; savePrefs(); tipHide(); }, () => !!(G && modern()), () => Prefs.tips],
    // (not in an online game: the language and Hoedown are everyone's, chosen at New Game)
    ['Full Hoedown', () => setHoedown(!hoedownOn()), () => !!(G && !G.online && HO.ownRules(G).hoedown), () => hoedownOn()],
    // (only while Full Hoedown is on)
    // (the boss key's screen for this look: F10 does it too; the DOS look has its own, always on: js/bosskey.js)
    ['Boss key', () => window.HOBOSS && HOBOSS.show(), () => !!(G && HO.hoedown(G) && window.HOBOSS), null],
    ['Every version’s jokes', () => setHoedownAll(!hoedownAllOn()), () => !!(G && !G.online && HO.ownRules(G).hoedown && hoedownOn()), () => hoedownAllOn()],
    ['-'], ['Suggestion box/bug report…', () => openFeedback('idea')],
    // (not in English: the notice that the remake's own translations were written by an AI; the words: js/ui-text-notice.js)
    ['Translation notes…', () => translationNotice(), () => !!trWords()]];
  const bar = $('#menubar');
  const menu = (btn, items) => {
    const dd = el('div', { class: 'dropdown', role: 'menu' });
    // (T.ghostPress(): a press on a dimmed item, which a disabled button never clicks: DOS 2.0 beeps, docs/dos20-findings.md item 3)
    dd.addEventListener('pointerup', (e) => { if (T.ghostPress && e.target.closest && e.target.closest('button[disabled]')) T.ghostPress(); });
    btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', guard((e) => {
      e.stopPropagation();
      const open = dd.classList.contains('open');
      document.querySelectorAll('.dropdown.open').forEach(d => { d.classList.remove('open'); d.previousElementSibling.setAttribute('aria-expanded', 'false'); });
      if (open) return;
      dd.innerHTML = '';
      // key: a skin's item's key equivalent, drawn at the right ("⌘K": 1.2's and 2.0.1's MENU resources)
      for (const [label, fn, feat, checked, ghosted, key] of items) {
        if (label === '-') { dd.append(el('hr')); continue; }
        // feat: a feature the rules must have (HO.feature), or a function that says whether to show the item
        if (feat && !(typeof feat === 'function' ? feat() : G && HO.feature(G, feat))) continue;
        const on = checked ? !!checked() : null;
        const text = typeof label === 'function' ? label() : label;
        // (role menuitem: every skin styles its menus' items by that role)
        // ghosted(): a skin's item that shows but can't be chosen now (the Amiga's dotted ones)
        const off = ghosted ? !!ghosted() : false;
        const shiftTip = shiftOff() ? null : shiftKeyOf(key); // (the Shift key beside the original's, in a tooltip)
        dd.append(el('button', { role: 'menuitem', title: shiftTip ? tl('In this page, Shift+%s does it too', shiftTip) : null, 'aria-label': checked ? `${text}: ${on ? 'on' : 'off'}` : null, class: checked ? 'check' + (on ? ' on' : '') : null, disabled: off ? 'disabled' : false,
          onclick: () => { dd.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); fn(); } }, text, key ? el('span', { class: 'mkey', 'aria-hidden': 'true', translate: 'no' }, T.keyName ? T.keyName(key) : '⌘' + key) : null));
      }
      // (a rule with nothing shown after it, before it or next to another goes: the commands a skin adds after a rule may all be hidden)
      for (const h of [...dd.querySelectorAll(':scope > hr')]) { const p = h.previousElementSibling, n = h.nextElementSibling; if (!p || !n || p.tagName === 'HR') h.remove(); }
      while (dd.lastElementChild && dd.lastElementChild.tagName === 'HR') dd.lastElementChild.remove();
      dd.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
      dd.scrollTop = 0; // (a long menu opens at its first item, not where it was last scrolled to)
      // a menu near the right edge opens leftward so it stays on screen
      dd.style.left = ''; dd.style.right = '';
      if (dd.getBoundingClientRect().right > window.innerWidth - 4) { dd.style.left = 'auto'; dd.style.right = '0'; }
      // a menu taller than what is left of the window scrolls (its last commands could not be reached, by the mouse or the keys); the phones' look fits its own (js/skins/ios/ui.js)
      if (!document.documentElement.classList.contains('skin-ios')) { dd.style.maxHeight = dd.style.overflowY = '';
        const r = dd.getBoundingClientRect(); if (r.bottom > window.innerHeight && r.height) { dd.style.maxHeight = Math.floor((window.innerHeight - r.top - 2) * dd.offsetHeight / r.height) + 'px'; dd.style.overflowY = 'auto'; dd.style.boxSizing = 'border-box'; } }
      if (byKey) setTimeout(() => menuGo(dd, 1, true), 0); // (opened from the keyboard: on its first item, once the skin has marked its own)
    }));
    return el('div', { class: 'menu' }, btn, dd);
  };
  const logo = again ? null : $('#menubar .logo');
  if (logo) { const at = el('span'); logo.replaceWith(at); at.replaceWith(menu(logo, ho)); }
  // T.menus(menus, ho): a skin adds its own items (its windows); it never drops one
  if (T.menus) T.menus(menus, ho);
  // (T.menuLayoutNow(): the layout as the look is now; T.menuLayout was taken once, when the skin was installed)
  // (T.leftoversIntoHo(): the commands the skin's layout leaves out go to the Ho! menu, after a rule, not to its last menu: w95, whose Help
  // is 4.0.5's own two items)
  const extra = T.menuLayout && T.leftoversIntoHo && T.leftoversIntoHo() && !again ? [] : null;
  const laid = T.menuLayout ? layoutMenus(menus, again && T.menuLayoutNow ? T.menuLayoutNow() : T.menuLayout, extra) : menus;
  if (extra && extra.length) ho.push(['-'], ...extra);
  // (T.hoIntoLast(): the skin's look has no Ho! menu in its original: its items go to the end of the last menu, after a separator, and the Ho! button is hidden)
  if (T.menuLayout && T.hoIntoLast && T.hoIntoLast()) { const ks = Object.keys(laid), lm = laid[ks[ks.length - 1]]; lm.push(['-'], ...ho); }
  SHIFT_MENUS = Object.keys(laid).filter(n => n !== 'Edit').flatMap(n => laid[n]).concat(ho); // (for the Shift keys below; Edit's are the text fields' own)
  // (T.menuName(name): a skin's own name for a menu, as text or a node: the Amiga's, in the language)
  // (again: the look changed, so the menus are laid out again in place, the Ho! menu kept: the remake's own commands go to the end of the last menu in either look)
  const old = again ? [...bar.querySelectorAll('.menu')].filter(m => m.querySelector('.mbtn:not(.logo)')) : [], ref = old.length ? old[old.length - 1].nextSibling : null;
  old.forEach(m => m.remove());
  for (const name in laid) { const m = menu(el('button', { class: 'mbtn' }, T.menuName ? T.menuName(name) : name), laid[name]); if (ref) bar.insertBefore(m, ref); else bar.append(m); }
  if (again) return;
  document.addEventListener('ho-os', () => { if (bar.isConnected) setupMenus(true); });
  document.addEventListener('click', () => document.querySelectorAll('.dropdown.open').forEach(d => { d.classList.remove('open'); d.previousElementSibling.setAttribute('aria-expanded', 'false'); }));
}
// The menus without a mouse (the remake's own, in every look; 25 Dec 2026, the private repo's CROSSOVER.md item 30). F2 goes to the menu bar (F10 is DOS 2.0's boss
// key), and out of it again; the left and right arrows go along it, Return, Space or the down arrow opens a menu. In an open one, however it was opened:
// the arrows, Home and End go through the commands that can be chosen, left and right to the next menu, Return or Space chooses, Escape closes it, Tab closes it and
// goes on. The keys are taken only while a menu is open or a menu's name was reached from the keyboard (byKey), so after a click on a menu the arrows are the game's again.
// The DOS look moves its program's own highlight (.dhl, js/skins/dos/ui.js) up and down, so those keys are left to it. The Palm's own menus (drawn on its screen, after
// the Ho! menu: js/skins/palm/screen.js) take the arrows themselves once open. The Amiga's names show while the bar has the keyboard. The phones' menu is the gear's.
// Firefox's Tab goes on from the page's caret, not from what has the keyboard, and a panel drawn afresh leaves the caret at its top: Tab went round the first bars and
// never on (25 Dec 2026, CROSSOVER.md item 40, found by one-two). So on the press the caret is put where the keyboard is; not in a field, nor where text is selected.
const tabCaret = () => { const t = document.activeElement, c = getSelection(); if (t && t !== document.body && !t.isContentEditable && !/^(INPUT|SELECT|TEXTAREA|IFRAME)$/.test(t.tagName) && c && c.isCollapsed) c.collapse(t, 0); };
let byKey = false; // (the last thing the player did was press a key, not the mouse or a finger)
window.addEventListener('pointerdown', () => { byKey = false; }, true);
const menuNames = () => [...document.querySelectorAll('#menubar .mbtn')].filter(b => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden');
const menuShut = (dd) => { dd.classList.remove('open'); if (dd.previousElementSibling) dd.previousElementSibling.setAttribute('aria-expanded', 'false'); };
function menuGo(dd, d, first) { // (d: 1 the next command, -1 the one before; first: from the end it starts at)
  if (!dd.classList.contains('open') || dd.querySelector('.dhl')) return;
  const it = [...dd.querySelectorAll('button[role=menuitem]:not(:disabled)')].filter(b => b.getClientRects().length); if (!it.length) return;
  const i = first ? -1 : it.indexOf(document.activeElement); const n = it[i < 0 ? (d > 0 ? 0 : it.length - 1) : (i + d + it.length) % it.length]; n.focus(); n.scrollIntoView({ block: 'nearest' }); // (Firefox leaves one that shows in part as it is)
}
window.addEventListener('keydown', guard((e) => { // (the window, capturing: before the skins' keys on the map)
  const own = byKey; byKey = true; if (e.key === 'Tab') tabCaret();
  if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey && e.key !== 'Tab' || e.isComposing || UI.modal || document.querySelector('.scrim, .ios-gscrim')) return;
  const k = e.key, dd = document.querySelector('#menubar .dropdown.open'), at = document.activeElement, names = menuNames();
  if (document.documentElement.classList.contains('palmmenuopen')) return;
  const take = () => { e.preventDefault(); e.stopImmediatePropagation(); }, along = (b, d) => names[(Math.max(0, names.indexOf(b)) + d + names.length) % names.length];
  const gear = document.querySelector('.ios-gear'), gm = document.querySelector('.ios-am.open:not([hidden])');
  if (gm && !dd) { // (the phones' menu)
    const it = [...gm.querySelectorAll('.ios-ami:not(.off):not(:disabled)')], i = it.indexOf(at);
    if (k === 'Escape' || k === 'F2') { take(); gear.click(); gear.focus(); if (k === 'F2') gear.blur(); }
    else if (/^Arrow/.test(k) && it.length) { take(); const d = k === 'ArrowDown' || k === 'ArrowRight' ? 1 : -1; it[i < 0 ? (d > 0 ? 0 : it.length - 1) : (i + d + it.length) % it.length].focus(); }
    else if ((k === 'Enter' || k === ' ') && i >= 0) { take(); if (!e.repeat) { at.blur(); at.click(); const n = menuNames()[0]; if (n) n.focus(); } } // (Top menus...: the page's own, now shown)
    return;
  }
  if (k === 'F2' && !names.length && !e.repeat) {
    const bar = document.getElementById('menubar'); bar.tabIndex = -1; bar.focus(); names.push(...menuNames()); // (the Amiga's)
    if (!names.length && gear && gear.getClientRects().length) { take(); gear.click(); const f = document.querySelector('.ios-am .ios-ami:not(.off):not(:disabled)'); if (f) f.focus(); return; }
  }
  if (k === 'F2') { if (!names.length || e.repeat) return; take(); if (dd) menuShut(dd); if (dd || names.includes(at)) { if (at) at.blur(); } else names[0].focus(); return; }
  if (dd) {
    const btn = dd.previousElementSibling, item = dd.contains(at) ? at : null, dos = !!dd.querySelector('.dhl');
    if (k === 'Escape') { take(); menuShut(dd); if (item || own) btn.focus(); return; }
    if (k === 'Tab') { menuShut(dd); btn.focus(); tabCaret(); e.stopImmediatePropagation(); return; } // (the browser goes on from the menu's name)
    if (k === 'ArrowLeft' || k === 'ArrowRight') { take(); const n = along(btn, k === 'ArrowRight' ? 1 : -1); if (n && n !== btn) { menuShut(dd); n.focus(); n.click(); } return; }
    if (dos) return;
    if (k === 'ArrowDown' || k === 'ArrowUp') { take(); menuGo(dd, k === 'ArrowDown' ? 1 : -1); return; }
    if (k === 'Home' || k === 'End') { take(); menuGo(dd, k === 'Home' ? 1 : -1, true); return; }
    if ((k === 'Enter' || k === ' ') && item) { take(); if (!e.repeat) { item.blur(); item.click(); } }
    return;
  }
  if (!names.includes(at) || !barByKey) return;
  if (k === 'ArrowLeft' || k === 'ArrowRight') { take(); along(at, k === 'ArrowRight' ? 1 : -1).focus(); }
  else if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ') { take(); if (!e.repeat) at.click(); }
  else if (k === 'Escape') { take(); at.blur(); }
}), true);
let barByKey = false; // (the menu's name with the keyboard was reached by a key)
document.addEventListener('focusin', (e) => { barByKey = byKey && !!(e.target.closest && e.target.closest('#menubar .mbtn')); });
// A skin may lay these same items out as its original's menus did
// (T.menuLayout, js/skins/mac4): { menu: [[label, 'Menu/label'], '-', …] },
// where 'Menu/label' names an item above by its menu and label ('Menu/#n'
// by its place, for items whose label changes), and label (null: keep it)
// renames it; its rules (the feature that shows it, its check mark) stay.
// [label, fn] is the skin's own item, for a control already on the page
// (End Turn). Every item it leaves out goes at the end of its last menu, so
// a skin can move and rename controls but never drop one.
// The page's commands that are the game's own (a skin's layout leaves them out when its original's menus have no such command): the Ships and
// Galaxy menus, and of the Game menu the auto plays, rank history, switching players and the Halls. The rest (View, Help, Account saves,
// Export, Import, Preferences, Quit to title...) are the remake's.
const PLAY_GAME = new Set(['Auto-play this turn', 'Auto play…', 'Rank history…', 'Master Point List…', 'Hall of Fame…', 'Hall of Shame…', 'Force end turn…']);
function PLAY_LEFT(m, it, i) { return m === 'Ships' || m === 'Galaxy' || (m === 'Game' && (i === 1 || PLAY_GAME.has(it[0]))); }
const featOn = (f) => !f || (typeof f === 'function' ? f() : !!(G && HO.feature(G, f)));
// a command of the game with no place in the skin's menus: shown whenever the game's ruleset has it (its feature test), modern conveniences
// or not: the ruleset says what the game has, the skin only how it looks (Jake, 5 Dec 2026: 5.0.5 played in the 1.0 skin keeps 5.0.5's
// commands, in the skin's gameplay menu, T.leftoverMenu). The auto plays follow rs.autoPlayOwn: only where the ruleset's original had them.
// The page's own commands that stand for no version's (no feature test: Next fleet; the build, battle and fleet windows every look has its
// own of) stay modern conveniences. (Radical research has no menu item at all: the versions open the cards only in play, from their
// window, and a menu item would give more access than the game had: Jake, 6 Dec 2026. Players and history is the Ho! menu's.)
// (the 1.2 skins' menus12 and 1.0's ten.js use it too, through HOAPI.leftoverGate; m and i say where the command is in the page's menus,
// null for a skin's own)
const OWN_AUTO = { 'Auto play…': 'auto', 'Auto-play this turn': 'turn' };
function leftoverGate(m, it, i, play) {
  if (!(play || PLAY_LEFT(m, it, i))) return it;
  const f0 = it[2], c = it.slice(), own = typeof it[0] === 'string' ? OWN_AUTO[it[0]] : null;
  const mine = !f0; // (the remake's own: modern conveniences)
  c[2] = () => (own ? autoPlayOwn(own) : !mine || modern()) && featOn(f0); return c;
}
function layoutMenus(menus, layout, extra) { // (extra: an array: the commands the layout leaves out go there, not to the last menu)
  const out = {}, used = new Set();
  const find = (ref) => {
    const [m, k] = ref.split('/'), items = menus[m] || [];
    const i = k[0] === '#' ? +k.slice(1) : items.findIndex(it => it[0] === k);
    return items[i] ? [m + '#' + i, items[i]] : null;
  };
  for (const name in layout) {
    out[name] = [];
    for (const e of layout[name]) {
      if (e === '-') { out[name].push(['-']); continue; }
      if (typeof e[1] === 'function') { out[name].push(e); continue; }
      const f = find(e[1]); if (!f) continue;
      used.add(f[0]);
      const it = f[1].slice(); if (e[0]) it[0] = e[0];
      for (let k = 2; k < e.length; k++) if (e[k] != null) it[k] = e[k]; // (a layout's own fields: its key, a ghost; the command's feature test stays unless the layout gives one)
      out[name].push(it);
    }
  }
  // Commands the skin's layout does not place (Jake, 5 Dec 2026: the Ho! menu is for the remake's own things, not the game's):
  //   - one the skin's own item already does is not added again: an item of the layout whose words are the command's (w95's "Dip Into
  //     Savings..." is "Dip into savings…"), or one the skin names in T.covers (refs like 'Ships/Build ships at selected colony…': the
  //     skin's screen or menus do it under other words);
  //   - a command of the game (PLAY_LEFT) the original's menus lack shows only with modern conveniences on, in the skin's T.leftoverMenu
  //     (else where the rest go), never in Help;
  //   - the remake's own (Account saves, Export, Import, How to play, the manual, sounds, Fit galaxy...) go where they went before.
  const norm = (t) => (typeof t === 'string' ? t : t && t.en ? t.en : '').toLowerCase().replace(/\[.*?\]|ctrl\+.*$|alt\+.*$|⌘.*$/g, '').replace(/…|\.\.\.|&/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const named = new Set();
  for (const name in layout) for (const e of layout[name]) if (e !== '-' && typeof e[1] === 'function' && norm(e[0])) named.add(norm(e[0]));
  const covers = T.covers ? (typeof T.covers === 'function' ? T.covers() : T.covers) : [];
  for (const ref of covers) { const f = find(ref); if (f) used.add(f[0]); }
  const keys = Object.keys(out), last = out[keys[keys.length - 1]];
  const lm = T.leftoverMenu && out[typeof T.leftoverMenu === 'function' ? T.leftoverMenu() : T.leftoverMenu];
  // (a look with its own Help menu, T.hoIntoLast: the remake's own commands start after a separator)
  let sep = !!(T.hoIntoLast && T.hoIntoLast()), sepL = true;
  for (const m in menus) menus[m].forEach((it, i) => {
    if (it[0] === '-' || used.has(m + '#' + i) || (norm(it[0]) && named.has(norm(it[0])))) return;
    if (PLAY_LEFT(m, it, i)) {
      const c = leftoverGate(m, it, i);
      if (lm) { if (sepL) { lm.push(['-']); sepL = false; } lm.push(c); return; }
      if (extra) { extra.push(T.leftoverItem ? T.leftoverItem(m, c) : c); return; } // (T.leftoverItem: the Palm look puts it in a menu of its own and hands back what is left for the Ho! menu)
      if (sep) { last.push(['-']); sep = false; } last.push(c); return;
    }
    if (extra) { extra.push(it); return; }
    if (sep) { last.push(['-']); sep = false; } last.push(it);
  });
  return out;
}
function nextFleet() {
  if (!G) return;
  const mine = fleetOrder(G.fleets.filter(f => f.owner === ME && f.star != null && !f.sat));
  if (!mine.length) return;
  const i = mine.findIndex(f => f.id === UI.selFleet);
  const f = mine[(i + 1) % mine.length];
  UI.selFleet = f.id; UI.sel = f.star; renderPanel(); draw();
}
// The originals' keyboard commands: Shift + the key (Jake, 9 Dec 2026: Shift in every version's skin; docs/archive/brief-shortcuts.md). The originals'
// keys (Mac Cmd+T, Windows Ctrl+T / Ctrl+N / Ctrl+W, Cmd+Q) belong to the browser, which a page can't take back; Shift + a letter or a digit, no browser
// or system takes. Every menu item that carries a key (its sixth member, which the menu draws at the right) is run by Shift + that key, read from what the
// menu shows ("⌘T", "[Ctrl+T]", "Ctrl+M" in the Windows look), so the keys are the skin's own and no list is kept here. Not while the focus is in a
// text box (there Shift+T is a capital T) or a window is open; a dimmed item or one the rules don't have does nothing; a key held down once.
// Ctrl or ⌘ + the key does it too (9 Dec 2026). Alt+ keys (Windows 95's Hide Information, Alt+I) give way to a Ctrl+ one on the same key (Zoom In, Ctrl+I).
// Keys with no letter or digit (the Macs' ⌘† and ⌘?) are not wired. The skins whose letters pick a star by its name (the Mac 1.2F-2.0.1 and DOS /
// Windows 3.1 skins) let Shift + a key that runs a command run it, T.shiftItem(e) asks (HOAPI.shiftItem).
let SHIFT_MENUS = [];
function shiftCode(shown) {
  const t = String(shown).replace(/^\[|\]$/g, ''), k = t.replace(/^(⌘|Ctrl[+-]|Alt\+)/, '');
  return { alt: /^Alt\+/.test(t), code: /^[A-Za-z]$/.test(k) ? 'Key' + k.toUpperCase() : /^[0-9]$/.test(k) ? 'Digit' + k : k === '=' || k === '+' ? 'Equal' : k === '-' ? 'Minus' : k === '/' ? 'Slash' : null };
}
// the key Shift is pressed with for an item's key, as it is written ("T"), or null: none for a key with no letter or digit, and none for an Alt+ key a Ctrl+ one takes
function shiftKeyOf(key) {
  if (!key) return null;
  const s = shiftCode(T.keyName ? T.keyName(key) : '⌘' + key); if (!s.code) return null;
  if (s.alt && SHIFT_MENUS.some(it => it[5] && !shiftCode(T.keyName ? T.keyName(it[5]) : '⌘' + it[5]).alt && shiftCode(T.keyName ? T.keyName(it[5]) : '⌘' + it[5]).code === s.code)) return null;
  return s.code.replace(/^(Key|Digit)/, '').replace('Equal', '=').replace('Minus', '-');
}
const shiftOff = () => !Prefs.shiftKeys || !!(T.typesToChat && T.typesToChat()); // (or a chat window is open that takes whatever is typed: chatShiftNote below)
function shiftItem(e) {
  // Shift + the key, or Ctrl / ⌘ + the key (where the browser lets the page have it: not ⌘T, ⌘W, ⌘N, ⌘Q in most); Ctrl or ⌘, whichever the player's fingers know
  if (!G || e.altKey || e.repeat || (e.shiftKey && shiftOff()) || !(e.shiftKey ? !e.ctrlKey && !e.metaKey : e.ctrlKey !== e.metaKey)) return null;
  const t = e.target; if (t && (t.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName))) return null;
  if (UI.modal || UI.screen || document.querySelector('.scrim, .ios-gscrim')) return null;
  let alt = null;
  for (const it of SHIFT_MENUS) {
    const [label, fn, feat, , ghosted, key] = it;
    if (!key || label === '-' || typeof fn !== 'function') continue;
    const s = shiftCode(T.keyName ? T.keyName(key) : '⌘' + key); if (s.code !== e.code) continue;
    if (feat && !(typeof feat === 'function' ? feat() : HO.feature(G, feat))) continue;
    if (ghosted && ghosted()) continue;
    if (s.alt) { alt = alt || fn; continue; }
    return fn;
  }
  // (a skin with no key on any menu item, Classic, Palm and iOS: Shift+T presses End Turn)
  if (!alt && e.shiftKey && e.code === 'KeyT' && !SHIFT_MENUS.some(it => it[5])) return () => { const b = document.querySelector('#msg .clock'); if (b) b.click(); };
  return alt;
}
window.addEventListener('keydown', guard((e) => { // (the window, in the bubbling phase: after the skins' own handlers, which may have taken the key)
  if (e.defaultPrevented) return;
  const fn = shiftItem(e); if (fn) { e.preventDefault(); fn(); }
}));
// Space answers a plain message or question as Return does (its OK), so the left hand can stay by the letters (Jake, 31 Dec 2026; modern conveniences). T.spaceBox(): the look's own box of words and buttons now
// open, or null (a window with fields or sliders is not one); its Return is pressed. A button or field with the keyboard keeps its own Space. Held down, or within half a second of the last Space (reports
// taken quickly one after another), it answers nothing: the question may have only just come up.
let spaceAt = -1e9;
window.addEventListener('keydown', guard((e) => {
  if (e.key !== ' ' || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.isComposing) return;
  const quick = e.repeat || performance.now() - spaceAt < 500; spaceAt = performance.now();
  if (G && modern() && !T.spaceBox) {
    // (the page's own boxes, in Classic and the AI-made looks: OK is pressed, unless the keyboard was moved to another button; a careful one, such as deleting an account, answers only its own buttons)
    const w = UI.modal && UI.modal.querySelector('.win'), B = w ? [...w.querySelectorAll('.wbody button')] : []; if (!w || w.querySelector('input, select, textarea, canvas, [data-careful]')) return;
    const yes = w.querySelector('[data-yn="yes"]') || (B.length === 1 ? B[0] : null), at = document.activeElement; if (!yes || (w.contains(at) && at !== yes && at.matches('button, a') && !at.matches('.close'))) return;
    e.preventDefault(); e.stopImmediatePropagation(); addEventListener('keyup', (u) => { if (u.key === ' ') u.preventDefault(); }, { capture: true, once: true }); if (!quick) yes.click(); return;
  }
  const box = G && modern() && T.spaceBox ? T.spaceBox() : null; if (!box) return;
  const t = document.activeElement, page = box === document.documentElement; if (t && box.contains(t) && t.matches(page ? 'input, textarea' : 'input, textarea, select, button, a')) return;
  e.preventDefault(); e.stopImmediatePropagation(); if (quick) return;
  (!page && t && box.contains(t) ? t : document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));
}), true);
// (a window or menu in front of the reports: they don't move behind it. In the phones' look they did, where the report kept the keyboard: Jake, 31 Dec 2026)
const IN_FRONT = '.scrim, .ios-gscrim, .ios-am.open, .dropdown.open, #handover:not([hidden]), #titlescreen:not([hidden])';
// (a report that can be seen: the Palm look draws its own screens over the page's bubble, and its keys are its own)
const inSight = (c) => { const r = c.getBoundingClientRect(); if (!r.width || !r.height) return false; const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!at && c.contains(at); };
// Return, Enter and Space take the next report, and the next step of Fix Spending, whatever had the keyboard last (KeyTheHo: 1.2F @150b2e, 3.0.1 @180fcc; Jake, 26 Dec 2026). The card takes them itself
// while it has the keyboard; it loses it to any window that opens (Shift+L, the menus), and nothing gave it back. A field, a bar or a button the keyboard is on keeps its own keys. "?" asks a report why.
window.addEventListener('keydown', guard((e) => {
  if (e.defaultPrevented || !G || e.metaKey || e.ctrlKey || e.altKey || e.isComposing || !(e.key === 'Enter' || e.key === ' ' || e.key === '?')) return;
  if (UI.modal || UI.screen || document.querySelector(IN_FRONT)) return;
  // (a bar keeps the keyboard after it is dragged and has no use for either key: it lets go, and the arrows still move one: Jake, 30 Dec 2026)
  const t = e.target, onBar = !!(t && t.closest && t.closest('.track') && !t.closest('.scrim')); if (onBar && e.key !== '?') { e.preventDefault(); t.blur(); if (e.repeat) return; }
  const c = document.querySelector('#msg .card[role=button]:not(.end):not(.waiting)'); if (!c || !inSight(c) || !(t === document.body || t === c || onBar && e.key !== '?' || e.key === '?' && !(t && (t.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName))))) return;
  const b = e.key === '?' ? c.querySelector('.whyb') : c; if (b) { e.preventDefault(); b.click(); }
}));
// End Turn from the keyboard: Shift+T in every skin (the original's key shown after it); the menu items above run it where the skin has the key. Plain T is not
// the original's, so it does nothing (removed 9 Dec 2026, Jake). Tab, the next fleet, is the remake's own.
// (a skin with no menu key at all, Classic and iOS, has Shift+T as below)
const END_KEY = () => `Keyboard: Shift+T${T.endTurnKey ? ` (in the original: ${T.endTurnKey})` : ''}`;
document.addEventListener('keydown', guard((e) => {
  if (UI.modal || !G) return;
  if (e.key === 'Tab' && !e.shiftKey && e.target === document.body) { e.preventDefault(); nextFleet(); } // (Shift+Tab: the way from the map to the page's buttons and bars, as in every look)
}));

// The browser's own shortcuts. ⌘T, ⌘W, ⌘N, ⌘Q (Ctrl+T, Ctrl+W, Ctrl+N on a PC) never reach a page: the browser opens its tab or window and the game hears
// nothing. What a page can see is that ⌘ or Ctrl went down alone, with no letter after it, and then the window lost the player's attention within a moment
// (the tab hidden, the window blurred). So when they come back, once a session, a note: if that was a shortcut from the old game, Shift, Ctrl or ⌘ + the key do the
// same in the game. It is a guess (Ctrl+Tab looks the same), hence "if". It belongs to the page that holds the game, not to any version: the same plain
// window in every skin (class .shellnote, not .scrim / .win, which the skins dress), in every version, with the conveniences on or off (Jake, 9 Dec 2026).
const SHELL = { mod: 0, solo: false, pending: false, shown: false };
// (a plain note of the page's own; `pref`: its "Don't show this again")
function pageNote(title, paras, pref) {
  const back = el('div', { class: 'shellnote', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'shellnote-t' });
  const close = () => { if (!back.isConnected) return; back.remove(); document.removeEventListener('keydown', key, true); };
  const key = (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); close(); } };
  const off = el('input', { type: 'checkbox', onchange: (e) => { Prefs[pref] = !e.target.checked; savePrefs(); } }); off.checked = !Prefs[pref];
  back.append(el('div', { class: 'shellnote-box' },
    el('h2', { id: 'shellnote-t' }, tl(title)), ...paras.map(t => el('p', null, tl(t))),
    el('label', { class: 'shellnote-chk' }, off, el('span', null, tl('Don’t show this again'))),
    el('div', { class: 'shellnote-ok', role: 'button', tabindex: '0', onclick: close, onkeydown: (e) => { if (e.key === ' ') { e.preventDefault(); close(); } } }, tl('OK')))); // (not a <button>: the skins dress those)
  document.body.append(back); document.addEventListener('keydown', key, true);
  back.querySelector('.shellnote-ok').focus();
}
function shellNote() {
  if (SHELL.shown || !Prefs.shortcutNote || !G || document.querySelector('.shellnote')) return;
  SHELL.shown = true;
  pageNote('Did a keyboard shortcut take you away?', [
    'If you pressed ⌘ or Ctrl with a key and your browser opened a tab or a window, or closed one, that was the browser’s own shortcut, not the game’s. A browser keeps a few of the old keys for itself, such as ⌘T and Ctrl+T.',
    'In the game, Shift + the key, Ctrl + the key or ⌘ + the key all do what the old shortcut did. Shift always works: Shift+T ends the turn.'], 'shortcutNote');
}
// The Macs' Chat Window takes whatever is typed, with no click (docs/405-chat.md), so a capital that begins a line would have run a command: while it is open the Shift
// shortcuts are off, and this says so (Jake, 25 Dec 2026). A look with such a window says so with T.typesToChat() and calls this as it draws it. Once a visit; again when the
// player turns the shortcuts on with the window open (`asked`). It waits for another window, or the hand-over, to go.
let chatNoted = false, chatNoteWaits = 0;
function chatShiftNote(asked) {
  if (asked) chatNoted = false;
  if (chatNoted || chatNoteWaits || !(asked || Prefs.chatShiftNote) || !Prefs.shiftKeys || !G || !T.typesToChat || !T.typesToChat()) return;
  if (UI.modal || UI.screen || document.querySelector('.scrim, .shellnote, .dropdown.open, #handover:not([hidden]), #titlescreen:not([hidden])')) { chatNoteWaits = setTimeout(() => { chatNoteWaits = 0; chatShiftNote(asked); }, 700); return; }
  chatNoted = true;
  if (T.chatNoteWords) { pageNote(T.chatNoteWords[0], T.chatNoteWords.slice(1), 'chatShiftNote'); return; } // (5.0.5's strip can't be closed: words of its own, js/skins/mac5/screen.js)
  pageNote('Shift shortcuts are off while the Chat Window is open', [
    'The Chat Window takes everything you type, capitals too. With the Shift shortcuts on, the T that begins a message would end your turn.',
    'They come back when you close the Chat Window. Until then, use the menus, or ⌘ or Ctrl + the key.'], 'chatShiftNote');
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Control' || e.key === 'Meta') { if (!e.repeat) { SHELL.mod = Date.now(); SHELL.solo = true; } } else if (e.key !== 'Shift') SHELL.solo = false; // (a letter reached the page: the game has it)
}, true);
document.addEventListener('keyup', (e) => { if (e.key === 'Control' || e.key === 'Meta') SHELL.solo = false; }, true);
const shellAway = () => { if (SHELL.solo && Date.now() - SHELL.mod < 1500 && G && Prefs.shortcutNote && !SHELL.shown) SHELL.pending = true; SHELL.solo = false; };
const shellBack = () => { if (SHELL.pending && !document.hidden) { SHELL.pending = false; setTimeout(shellNote, 300); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) shellAway(); else shellBack(); });
window.addEventListener('blur', shellAway);
window.addEventListener('focus', shellBack);

// The translation notice (docs/translations-notes/FOR-THE-MAIN-CLAUDLING-translation-notice.md; the words: js/ui-text-notice.js). The remake's own translations were written by an
// AI and no native speaker has read them: a plain window, the same in every skin (class .shellnote, like the note above: it belongs to the page, not to a version), says so once per
// language, the first time the title screen or a game is shown in that language, and the Ho menu's "Translation notes…" opens it again. Its button opens a new GitHub issue with
// the prompts in English and the player's language; nothing is sent from here. "Seen" is kept in this browser only (ho5.trnotice.<language>): the account's prefs document
// holds a language and a time and nothing else (firestore.rules), so a second flag there would need the rules changed and published.
const trSeen = (l) => { try { return !!localStorage.getItem('ho5.trnotice.' + l); } catch (e) { return false; } };
const trMark = (l) => { try { localStorage.setItem('ho5.trnotice.' + l, '1'); } catch (e) {} };
const trWords = () => { const l = UIL.lang; return l && l !== 'en' && window.HOTRN && HOTRN.text[l] ? { l, d: HOTRN.text[l] } : null; };
function translationUrl() {
  const w = trWords(), f = bugFacts();
  const EN = ['Where is the text? (a window, a menu, a manual page, or the review page’s row ID)', 'The text as it is now', 'The text you suggest', 'Why'];
  const body = [];
  EN.forEach((q, i) => body.push(`**${q}**`, `*(${w.d.ask[i]})*`, '', ''));
  body.push('**Game**', '', `- Interface language: ${w.l}`, `- Rules: ${f.ver} — ruleset \`${f.id}\``, `- Skin: ${f.skin} · OS look: ${f.os}`, `- Browser: ${navigator.userAgent}`);
  return `${BUG_REPO}/issues/new?title=${encodeURIComponent(`[translation][${w.l}] `)}&labels=translation&body=${encodeURIComponent(body.join('\n').slice(0, 6000))}`;
}
function translationNotice() {
  const w = trWords(); if (!w || document.querySelector('.shellnote')) return;
  trMark(w.l);
  const back = el('div', { class: 'shellnote', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'trnote-t' });
  const close = () => { if (!back.isConnected) return; back.remove(); document.removeEventListener('keydown', key, true); };
  const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
  const btn = (text, cls, fn) => el('div', { class: 'shellnote-ok ' + cls, role: 'button', tabindex: '0', onclick: fn, onkeydown: (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); fn(); } } }, text); // (not a <button>: the skins dress those)
  const para = (t) => el('p', { translate: 'no' }, t); // (already in the language)
  const reviewed = !!(HOTRN.reviewed && HOTRN.reviewed[w.l]);
  back.append(el('div', { class: 'shellnote-box' },
    el('h2', { id: 'trnote-t' }, tl('About the translations')),
    para(w.d.first[reviewed ? 1 : 0]), ...(w.d.second ? [para(w.d.second)] : []), para(w.d.third),
    el('div', { class: 'shellnote-btns' },
      btn(tl('Not now'), 'quiet', close),
      btn(tl('Send a translation note'), '', () => { window.open(translationUrl(), '_blank', 'noopener'); close(); }))));
  document.body.append(back); document.addEventListener('keydown', key, true);
  back.querySelector('.shellnote-ok:last-child').focus();
}
// (on its own, once per language: when a game opens or the title screen shows. Not while a window is open, and not under automation: the test tools open French and German games in a clean
// browser each time and a notice over them would be in every screenshot; they call HOAPI.translationNotice to look at it)
function translationNoticeMaybe() {
  const w = trWords(); if (!w || trSeen(w.l) || UI.modal || navigator.webdriver) return;
  translationNotice();
}

// ---------- hover help ----------
// Anything with data-help="key" explains itself, in the words of the
// original manual (js/help.js), when the pointer rests on it, when it gets
// keyboard focus, or on a long press on a touch screen.
const Tip = { el: null, timer: 0, at: null, used: null, down: null };
function tipShow(target) {
  const k = target.dataset.help, R = (window.HOHELP_RULES || {})[rulesId()] || {}, own = target.dataset.tiptext; // (own: a remake note, in the words it was made in)
  const h = own ? [own, null] : R[k] || (window.HOHELP || {})[k];
  if (!h || !tipsOn()) return;
  if (!Tip.el) { Tip.el = el('div', { class: 'tip', role: 'tooltip', id: 'hotip' }); document.body.append(Tip.el); }
  Tip.el.innerHTML = '';
  put(Tip.el, el('p', null, h[0]), el('small', null, own ? tl('A note from the remake') : `Adapted from the ${R[k] ? manualFor(R.manual)[1] : 'Spaceward Ho! 5 manual'}: ${h[1]}`), !own && UIL && UIL.lang !== 'en' && UIL.tr(h[0]) === h[0] ? inEnglish('This help is in English.') : null);
  if (target.dataset.key) Tip.el.append(el('p', { class: 'key' }, target.dataset.key));
  tempDom(Tip.el); // (°C chosen: a manual's "72°" in °C)
  Tip.el.hidden = false; Tip.at = target;
  target.setAttribute('aria-describedby', 'hotip');
  const r = target.getBoundingClientRect(), w = Math.min(320, window.innerWidth - 16);
  Tip.el.style.width = w + 'px';
  let x = Math.min(Math.max(8, r.left), window.innerWidth - w - 8);
  let y = r.bottom + 6;
  Tip.el.style.left = x + 'px'; Tip.el.style.top = y + 'px';
  const th = Tip.el.getBoundingClientRect().height;
  if (y + th > window.innerHeight - 8) Tip.el.style.top = Math.max(8, r.top - th - 6) + 'px';
}
function tipHide() {
  clearTimeout(Tip.timer);
  if (Tip.at) Tip.at.removeAttribute('aria-describedby');
  if (Tip.el) Tip.el.hidden = true; Tip.at = null;
}
// The manual's help over the panel's things is the remake's own: no version had it (5.0.5's only tags are its graph buttons' few words,
// js/skins/mac5/screen.js helpTag). A modern convenience (Jake, 14 Dec 2026), on unless the Ho menu's Help tips is unticked. It comes
// when the mouse has rested half a second (5.0.5's own tags' wait, 30 ticks) on something it explains, and goes as soon as the mouse
// moves (Jake's choice, so a tip never stays over what is being reached for); not while a button is held (a bar being dragged), and not
// again over the thing just pressed until the pointer has left where it was (Tip.used: a drag's end draws the panel afresh, a new element
// under the pointer): a click or a drag means the player is using it, not asking what it is. Focus shows the tip only when it came from
// the keyboard (:focus-visible): a click focuses a bar too, and showed its tip at once. (Until 14 Dec 2026 they were on in every game,
// 450 ms after the pointer came onto a thing, and stayed while it was there.)
const tipsOn = () => modern() && Prefs.tips;
const inUsed = (e) => { const r = Tip.used; return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
document.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  tipHide();
  if (Tip.used && !inUsed(e)) Tip.used = null;
  if (e.buttons || Tip.used || !tipsOn()) return;
  const t = e.target.closest && e.target.closest('[data-help], [data-tiptext]');
  if (t) Tip.timer = setTimeout(() => { if (t.isConnected) tipShow(t); }, 500);
});
document.addEventListener('pointerout', (e) => { if (e.pointerType !== 'touch' && !e.relatedTarget) tipHide(); }); // (out of the window)
document.addEventListener('pointerdown', (e) => {
  tipHide();
  const t = e.target.closest && e.target.closest('[data-help], [data-tiptext]');
  Tip.used = t ? t.getBoundingClientRect() : null;
  if (e.pointerType !== 'touch') return;
  Tip.down = [e.clientX, e.clientY];
  if (t) Tip.timer = setTimeout(() => tipShow(t), 500); // long press (the same half second)
});
// (a finger that moves is dragging, not pressing long)
document.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' && Tip.down && !Tip.at && Math.hypot(e.clientX - Tip.down[0], e.clientY - Tip.down[1]) > 8) { clearTimeout(Tip.timer); Tip.down = null; } });
document.addEventListener('pointerup', (e) => { Tip.down = null; if (e.pointerType === 'touch' && !Tip.at) clearTimeout(Tip.timer); });
document.addEventListener('focusin', (e) => { const t = e.target.closest && e.target.closest('[data-help], [data-tiptext]'); if (t && e.target.matches(':focus-visible')) tipShow(t); });
document.addEventListener('focusout', tipHide);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') tipHide(); });

// A window the scrim centres lands on half a pixel when its width or height and the page's differ in parity, and its words are then
// drawn across two pixels, grey (3.0.1's ALRT 3030, 289 wide, beside the capture in Basilisk II, 21 Dec 2026). Each centred window is
// moved by under a pixel to whole device pixels as it appears and when it or the page changes size; a window dragged to a place of its
// own (winPlace: position fixed) is left as it is.
// (a shift in the layout, relative left and top: a transform would move the window after it is drawn, and its frame would blur instead)
const snapWin = (w) => {
  if (!w.isConnected || w.style.position === 'fixed' || !w._snapPos && getComputedStyle(w).position !== 'static' && getComputedStyle(w).position !== 'relative') return;
  if (w._snapPos) { w.style.left = ''; w.style.top = ''; } else { w._snapPos = true; if (getComputedStyle(w).position === 'static') w.style.position = 'relative'; }
  const r = w.getBoundingClientRect(), d = window.devicePixelRatio || 1, fx = Math.round(r.left * d) / d - r.left, fy = Math.round(r.top * d) / d - r.top;
  if (Math.abs(fx) > 0.01) w.style.left = `${+fx.toFixed(3)}px`;
  if (Math.abs(fy) > 0.01) w.style.top = `${+fy.toFixed(3)}px`;
};
const snapRO = typeof ResizeObserver !== 'undefined' ? new ResizeObserver((es) => es.forEach(e => snapWin(e.target))) : null;
const snapScrims = (root) => (root.matches && root.matches('.scrim') ? [root] : [...(root.querySelectorAll ? root.querySelectorAll('.scrim') : [])])
  .forEach(s => s.querySelectorAll(':scope > .win').forEach(w => { if (!w._snapOn && snapRO) { w._snapOn = true; snapRO.observe(w); } snapWin(w); }));
// The page darkened behind a window or an alert: no original did it, so it is a modern convenience (Jake, 24 Dec 2026; the game's own choice, with no game open
// New Game's last). html.dimpop, js/skins/classic/style.css. (Cozy's and Gemini's own look keep theirs.)
function dimPops() { let on = modern(); if (!G) try { on = localStorage.getItem('ho5.modern') === '1'; } catch (e) {} document.documentElement.classList.toggle('dimpop', !!on && !/^(cozy|gemini)$/.test((window.HOSKINS && HOSKINS.current) || '')); }
new MutationObserver((ms) => { dimPops(); ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) snapScrims(n); })); }).observe(document.documentElement, { childList: true, subtree: true });
addEventListener('resize', () => document.querySelectorAll('.scrim > .win').forEach(snapWin));

// ---------- boot ----------
window.addEventListener('DOMContentLoaded', () => {
  document.body.insertAdjacentHTML('afterbegin', PAGE);
  // what a skin's hooks may use (the Amiga skin builds windows of its own with these)
  T.api = {
    legsBack20,
    get G() { return G; }, get ME() { return ME; }, UI, IMG, A, el, $, me, money, fmt, degF, gravF, toC, degText, panelFig,
    afterAlert, joinPassword: (pw) => { UI.joinPw = pw; }, loginRules: (id) => (id ? HO.RULESETS[id] || {} : G ? HO.rules(G) : {}).login || null, // (a skin's own Please Identify Yourself in its New Game, and its Preferences' password)
    toast, programNote, modal, closeModal, winDrag, winPlace, winKeep, winHome, confirmBox, whyAsk, whyOf, showWhy, markYesNo, alertOver, turnLock, renderPanel, dragTech, prefReview, budgetScale: () => HO.barScale(G, 'budget', barPick()), flipBarScale, renderMsg, draw, save, Sound, beep, guard,
    shipPic, shipImgEl, starLook, fleetOrder, reportAction, msgIconEl, msgReportNo: (m) => { const l = originalLook(m); return l ? l.id : null; }, curFleet, centerOn, zoomAt, markInferred, resize, map: () => ({ w: mapW, h: mapH, ready: !!cv }),
    fit() { UI.fitted = false; fit(); draw(); }, clampView, nextFleet: guard(() => nextFleet()),
    openBuild, openSplit, openOrganize, organizeStyle, openPlayers, openCompare, openSkills, openScrapTypes, openBattle, bview, lastBattles, battleName, openReports, openAbout, openHelp, openWinHelp,
    openRadicalHand, showRank, openWinWindows, openYouWon, openYouLost, licensee, // (the originals' own windows, for the tests)
    appFleetPaths: (c) => { if (G && UI.view) appFleetPaths(c); },
    quitToTitle, evacuateClick, evacuateHere, evacuateLabel, evacuateShown, // (the iOS skin's evacuate button beside the selected colony's bar)
    newGameDialog, saveCopy, savedGames, titleScreen, hideTitle, continueChecked, importGame, exportGame, amigaSplit, amigaJoin, visibleTo, seesFleet, doEndTurn, flipBarScale, marksScrap, scrapWords, toggleScrapFleet,
    verOpts, modern, wheelRows, wheelList, wheelBox, hotSeat, openGameText, Prefs, savePrefs, switchPlayers, forceEndTurn, openBattleList, openFixSpending, lastBattles, playOneTurn, showMessages,
    // (and the windows tools/ui-lang-audit.js opens in every skin and language)
    openPrefs, openAccount, openHall, hasHall, openMasterList, openRanks, openPoints, awardEditionPoints, recordHall, aiHallRecord, openAIHall, to405, to505, profile, rankOf, renamePlayer, renameChoice, leftoverGate, autoPlayOwn, openAutoPlayPicker, gameCenterRec, // (profile, rankOf: the rank window a skin draws itself)
    arrivesText, markedLine, hallTables, playAgain, openTemperature, compareWords, tl, CMP_EN, CMP_ICONS, openSkillsList: () => openSkills(), skillList, hasCloud: () => !!CLOUD, cloudHall: (kind, order, rules) => CLOUD.hallTop(rules || G.rules, kind, order), hallRulesets, hallLocal, hallDate, hallOf, hallEdition, cloudError: (e) => CLOUD.errorText(e), cloudUser: () => cloudUser(), // (what the iOS skin's own fleet list, Hall and Master Point List need)
    openGameCenter, switchPlayers, autoState, setAutoState, battleOver: battleDone, keepsAuto, openFleetList, openStarList, exploredText, exploredData, openGive, openChat, winWords, others, menuDim, chatLimitToast, openNameStar, openNamedStars, openNamesAdmin, openFeedback, askStarBy, showRank, findRoute, autoRoute, autoNow, runAutoPlay, autoPlaySliders, autoPlayWhere, openAutoPlaySettings, // (what a skin's own Give, Message, Dip and Surrender windows need)
    toggleArmageddon, openSkin, openSounds, openLanguage, openAutoPlay, openDip, openSurrender, openSavedGames, closeScreen, openPatchNotes, openSwitchRules,
    shiftItem, chatShiftNote, translationNotice, translationUrl, sendChatLine,
    classic(name, fn, ...a) { skipSkinWin = name; try { return fn(...a); } finally { skipSkinWin = null; } },
  };
  window.HOAPI = T.api; // (the test tools: tools/ui-lang-audit.js)
  if (T.page) T.page(document);
  Object.assign(HO.DATA, window.HODATA);
  setupMenus();
  syncLang(); // the title in the player's language, else English (js/ui-lang.js)
  $('#tnew').addEventListener('click', guard(newGameDialog));
  $('#tcont').addEventListener('click', guard(() => continueChecked()));
  $('#thelp').addEventListener('click', guard(openHelp));
  $('#timport').addEventListener('click', guard(importGame));
  const resume = window.HOSKINS && HOSKINS.takeResume() && localStorage.getItem('ho5.save');
  // the title screen's backdrop covers the empty game while the pictures load
  const ts = $('#titlescreen'); ts.hidden = false; ts.classList.add('loading');
  loadManifest(() => loadImages(guard(() => {
    ts.classList.remove('loading'); setupMap();
    if (resume) { ts.hidden = true; continueGame(true); } else titleScreen();
    joinFromAddress(); // ?join=CODE: an online game's invitation
    if (!resume) rulesFromAddress(); // ?rules=ID: straight to a new game in that ruleset
  })));
});
})();
