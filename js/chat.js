// Typed chat between the people of a game (docs/archive/brief-chat.md): what is shared by every look.
// The RULESET says whether its game has it, and how: rs.typedChat (4.0 brought it, 5.0.5 has it; nothing older, nor the Palm, iOS or Android):
//   { max,            the longest line (5.0.5's field: 191; 4.0.5's: the Mac's 240, Windows' 239)
//     field,          what the field takes, where that is more than is sent (Windows 4.0.5's: 255); HOCHAT.field()
//     empty,          true: Return with nothing typed sends an empty line (4.0.5)
//     groups,         true: "Send To:" everyone, allies, best buddies or one player (5.0.5); false: a line goes to everyone and there is no choice (4.0.5)
//     netOnly,        true: only in an online game; false: people sharing one computer too (5.0.5, 4.0.5)
//     keep,           how many lines the game's own file keeps (4.0.5's: 20): somebody who opens the game reads those alone, and a saved game has them (G.chat405, js/ho4-save.js); without it
//                     everything said is there for as long as the server has it, and nothing is in a saved game (5.0.5)
//     lobby,          true: people chat before the game begins too (4.0.5; the online lobby: HOCHAT.waiting)
//     say(text, vocal, l, G) → [the text as shown, the sound's number],   text: the whole line, as line() made it; vocal: "Vocalize Chat Keywords"; l: the line itself
//                     (the sound may be a list: the look's own sound set plays the first it has)
//     line(l, { me, name, tl }) → the whole line }                  name(seat): a player's name; tl: the page's language
// The SKIN draws it. One with a chat of its own says so while it shows it, T.ownChat() → true, and draws from HOCHAT below, in T.onChat(bottom)
// (the lines changed) and its T.afterDraw (the game, the player or the pacts did); js/skins/mac5/screen.js, "the chat strip", is the example.
// Every other look, and that one where it has no room for its own (a phone), has the plain panel at the end of this file (#hochat).
//   HOCHAT.on()          this game has it, and more than one person plays
//   HOCHAT.rule()        its rs.typedChat
//   HOCHAT.field()       how many characters its field takes
//   HOCHAT.lines()       the lines the player at the screen may read, oldest first: { id, seat, to, text }
//   HOCHAT.shown(l)      a line's words as shown
//   HOCHAT.choices()     [[to, words, may be chosen], ...]: -4 everyone, -3 allies, -2 best buddies, then every player by number; [] where there is no choice
//   HOCHAT.to(), HOCHAT.setTo(k)
//   HOCHAT.send(text, back)   back(text): called if the line couldn't be sent, to put it back in the field
//   HOCHAT.close()                the plain panel shut; true if it was open (Android's Back)
//   HOCHAT.receive(lines, first)   an online game's lines, all of them each time (js/skins/classic/ui.js watchChat)
//   HOCHAT.waiting(o)              the lobby's chat (js/skins/classic/ui.js openLobby): { el, receive(lines, first) }
//   HOCHAT.forFile()               the lines an exported original's file keeps
// On one computer each person sees, in their own turn, the lines their own program would have shown.
(function (root) {
'use strict';
const A = () => root.HOAPI, H = () => root.HO, SK = () => root.HOTHEME || {};
const C = { game: null, kept: null, past: new Set(), me: null, lines: [], to: -4, tos: {}, sent: 0 }; // (tos: each person's own choice, on one computer)
const G0 = () => { const a = A(); return a && a.G || null; };
const TL = (s) => { const a = A(); try { return a && a.tl ? a.tl(s) : s; } catch (e) { return s; } };
// (Claude's and Gemini's own rules, which are nobody's program, chat as 5.0.5's do)
const rule = () => { const g = G0(); if (!g) return null; const R = H().RULESETS, rs = H().rules(g); return (rs === R.claude || rs === R.gemini ? R.original : rs).typedChat || null; };
const people = (g) => g.players.filter(p => p.human).length;
const on = () => { const g = G0(), r = rule(); return !!(r && people(g) > 1 && (g.online || !r.netOnly)); };
// The last lines, kept with the game (4.0.5's file has room for 20: slots of 0x102 bytes, HandleSendMessageEvent @1431dc, CheckForNewMessages @143302). A game on one computer has them itself,
// g.chat405 [{ n, seat, text }]; an online one's stay with the server, or each player's copy of the game would differ, and are put with it only when it's exported (forFile)
const everyone = (g) => g.players.filter(p => p.human).map(p => p.id);
const fromGame = (g) => (g.chat405 || []).map(l => ({ id: 'n' + l.n, n: l.n, seat: l.seat, to: -4, text: l.text, tail: l.tail, old: true, who: everyone(g) })); // (tail: js/rules-405.js LEFT; old: from before the game was opened)
const last = (L) => (L.length ? L[L.length - 1].n : null);
// what Windows 4.0.5's memory left behind a long line (js/rules-405.js RUNS): one run's for as long as the page is open, as the program had it; online by the game and the writer, so that everybody reads the same
const RUN = Math.floor(Math.random() * 3), behind = (g, l) => { const r = rule() || {}; if (l.tail || !r.signed || l.text.length < 128) return l.tail; let h = l.seat; if (g.online) for (const c of String(g.online.id)) h = (h * 31 + c.charCodeAt(0)) % 9973; return r.leftOver(l.text.length, g.online ? h : RUN); };
const toGame = (g, l, keep) => { const L = g.chat405 || [], n = (last(L) || 0) + 1; g.chat405 = L.concat([Object.assign({ n, seat: l.seat, text: l.text }, l.tail && { tail: l.tail })]).slice(-keep); C.kept = g.chat405; return n; };
const forFile = () => { const g = G0(), r = rule(); if (!g || !r || !r.keep) return null; return g.online ? C.lines.slice(-r.keep).map((l, i) => { const tail = behind(g, l); return Object.assign({ n: i + 1, seat: l.seat, text: l.text }, tail && { tail }); }) : g.chat405 || null; };
const gameKey = (g) => (g.online ? 'o' + g.online.id : 'l' + (g.gameId || g.seed));
// the game or the person at the screen changed: another game's lines go; another person has their own choice of whom to write to
function settle() {
  const a = A(), g = G0(); if (!g) return;
  const k = gameKey(g); if (C.game !== k) { C.game = k; C.lines = []; C.kept = null; C.past = new Set(); C.to = -4; C.tos = {}; C.me = a.ME; }
  if (!g.online && (rule() || {}).keep && C.kept !== g.chat405) { if (last(g.chat405 || []) !== last(C.lines)) C.lines = fromGame(g); C.kept = g.chat405; } // (the game opened, or gone back to an earlier copy)
  if (C.me !== a.ME) { C.tos[C.me] = C.to; C.me = a.ME; C.to = C.tos[a.ME] != null ? C.tos[a.ME] : -4; }
}
const alliesOf = (g, me, k) => g.players.filter(p => p.id !== me && (k === -3 ? H().isAllied(g, me, p.id) : H().isBuddy(g, me, p.id)));
const readers = (g, me, to) => [me, ...g.players.filter(p => p.human && p.id !== me && (to === -4 || p.id === to || to < -1 && alliesOf(g, me, to).includes(p))).map(p => p.id)];
const lines = () => { settle(); const me = A().ME; return C.lines.filter(l => l.who.includes(me)); };
const say = (l) => { const a = A(), g = a.G, r = rule(); return r.say(r.line(l, { me: a.ME, unnamed: !!(l.old && g.v401), name: (i) => (g.players[i] ? g.players[i].name : '?'), tl: TL }), a.Prefs.vocal !== false, g.online ? Object.assign({}, l, { tail: behind(g, l) }) : l, g); };
const field = () => { const r = rule(); return r.field && !H().fixed(G0(), 'chatLol') ? r.field : r.max; };
const shown = (l) => say(l)[0];
// "Allies" and "Best Buddies" can't be chosen with none, nor can oneself or a beaten player; a choice that goes becomes Everyone
function choices() {
  settle(); const a = A(), g = a.G, r = rule(); if (!r || !r.groups) { C.to = -4; return []; }
  const items = [[-4, TL('Everyone'), true], [-3, TL('Allies'), alliesOf(g, a.ME, -3).length > 0], [-2, TL('Best Buddies'), alliesOf(g, a.ME, -2).length > 0], ...g.players.map(p => [p.id, p.name, p.id !== a.ME && p.alive !== false])];
  if (!(items.find(i => i[0] === C.to) || [])[2]) C.to = -4;
  return items;
}
const changed = (bottom) => { const T = SK(); if (T.onChat) T.onChat(bottom); panel(bottom); };
function send(text, back) {
  if (!on()) return; choices();
  const a = A(), g = a.G, to = C.to, t = String(text).slice(0, rule().max) || (rule().empty ? ' ' : ''), who = readers(g, a.ME, to); if (!t) return; // (an empty field sends nothing, but 4.0.5's: as a space, since the server takes no empty text)
  if (g.online) { a.sendChatLine(to, who, t).then((ok) => { if (!ok && back) back(t); }); return; }
  const l = { id: 's' + ++C.sent, seat: a.ME, to, text: t, who }; l.tail = behind(g, l);
  if (rule().keep) { l.n = toGame(g, l, rule().keep); l.id = 'n' + l.n; }
  C.lines.push(l); if (rule().keep && a.save) a.save(); a.Sound.play(say(l)[1]); changed(true);
}
// first: the lines already there when the game was opened, with no sound
function receive(all, first) {
  const a = A(), g = G0(); if (!g || !g.online) return;
  const had = new Set(C.game === gameKey(g) ? C.lines.map(l => l.id) : []); settle();
  if (first) C.past = new Set(rule() && rule().keep ? all.slice(0, -rule().keep).map(l => l.id) : []); // (4.0.5: only the last twenty, for somebody who opens the game now)
  C.lines = all.filter(l => !C.past.has(l.id)).map(l => Object.assign({ who: [a.ME] }, l));
  if (!first && on()) C.lines.filter(l => !had.has(l.id)).forEach(l => a.Sound.play(say(l)[1]));
  if (first) P.seen = C.lines.length;
  changed(true);
}

// ---------- the plain panel ----------
// A small button over the map's foot with the count of unread lines; it opens the lines, "Send To:" and a field. Dressed by the skin's own CSS (#hochat, its
// --hc-* colours in js/skins/classic/style.css). The button and the open panel can be dragged by the title; the place is kept for each skin.
// (written into the head before the skin's own style, so a skin's rules for #hochat win; --plat, --ink, --edge, --ui: the OS look's, js/os)
const CSS = `
#hochat { --hc-bg: var(--plat, #ddd); --hc-ink: var(--ink, #111); --hc-line: var(--edge, #555); --hc-paper: #fff; --hc-paperink: #111; --hc-title: transparent; --hc-titleink: var(--hc-ink);
  position: fixed; z-index: 44; box-sizing: border-box; display: flex; flex-direction: column; background: var(--hc-bg); color: var(--hc-ink); border: 1px solid var(--hc-line); font: 13px/1.35 var(--ui, sans-serif); box-shadow: 1px 2px 6px rgba(0,0,0,.45); }
#hochat *, #hochat *::before { box-sizing: border-box; }
#hochat [hidden] { display: none !important; }
#hochat.open { width: min(420px, calc(100vw - 8px)); }
#hochat .hc-head { all: unset; box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 26px; padding: 3px 12px; cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none; font: bold 13px/1.3 var(--hc-font, inherit); font-family: inherit; background: var(--hc-title); color: var(--hc-titleink); }
#hochat.open .hc-head { border-bottom: 1px solid var(--hc-line); }
#hochat .hc-head:focus-visible { outline: 2px solid currentColor; outline-offset: -3px; }
#hochat .hc-new { min-width: 18px; padding: 0 5px; border-radius: 9px; background: #c22; color: #fff; text-align: center; font-size: 12px; }
#hochat .hc-x { display: none; }
#hochat.open .hc-x { display: block; margin-left: auto; width: 10px; height: 10px; background: linear-gradient(45deg, transparent 43%, currentColor 43% 57%, transparent 57%), linear-gradient(-45deg, transparent 43%, currentColor 43% 57%, transparent 57%); }
#hochat .hc-log { height: min(132px, 30vh); overflow-y: auto; padding: 4px 8px; background: var(--hc-paper); color: var(--hc-paperink); overflow-wrap: anywhere; user-select: text; -webkit-user-select: text; }
#hochat .hc-none { opacity: .65; }
#hochat .hc-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0; padding: 6px 8px; border-top: 1px solid var(--hc-line); }
#hochat .hc-to { display: flex; align-items: center; gap: 6px; flex: 1 1 100%; min-width: 0; margin: 0; }
#hochat .hc-to span { white-space: nowrap; }
#hochat .hc-to select { flex: 1; min-width: 0; max-width: 220px; font: inherit; }
#hochat .hc-row input { flex: 1; min-width: 0; font: inherit; padding: 4px 6px; background: var(--hc-paper); color: var(--hc-paperink); border: 1px solid var(--hc-line); }
#hochat .hc-send { font: inherit; }
@media (pointer: coarse) { #hochat .hc-head { min-height: 40px; min-width: 88px; } #hochat .hc-row input, #hochat .hc-to select { font-size: 16px; min-height: 36px; } #hochat .hc-send { min-height: 36px; } }
@media (max-height: 420px) { #hochat .hc-log { height: 84px; } }
@media print { #hochat { display: none; } }`;
const P = { box: null, open: false, seen: 0, key: '' };
const de = root.document && root.document.documentElement;
const el = (t, c, x) => { const e = root.document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const placeKey = () => 'ho5.chat.' + ((root.HOSKINS && root.HOSKINS.current) || '');
const mine = () => { const T = SK(); return on() && !(T.ownChat && T.ownChat()); };
function build() {
  const box = el('section'); box.id = 'hochat'; box.setAttribute('translate', 'no');
  const head = el('button', 'hc-head'); head.type = 'button'; head.append(el('span', 'hc-name'), el('b', 'hc-new'), el('i', 'hc-x')); head.lastChild.setAttribute('aria-hidden', 'true');
  const log = el('div', 'hc-log'); log.setAttribute('role', 'log'); log.tabIndex = 0;
  const row = el('form', 'hc-row'), lab = el('label', 'hc-to'), sel = el('select'), inp = el('input'), go = el('button', 'hc-send');
  lab.append(el('span'), sel); inp.type = 'text'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.enterKeyHint = 'send'; go.type = 'submit'; row.append(lab, inp, go);
  box.append(head, log, row); P.box = box; root.document.body.append(box);
  sel.addEventListener('change', () => { C.to = +sel.value; });
  row.addEventListener('submit', (e) => { e.preventDefault(); const t = inp.value; if (!t && !(rule() || {}).empty) return; inp.value = ''; send(t, (x) => { if (!inp.value) inp.value = x; }); });
  // (what is typed here is no shortcut of the game's)
  for (const k of ['keydown', 'keyup', 'keypress']) box.addEventListener(k, (e) => { if (k === 'keydown' && e.key === 'Escape') { set(false); head.focus(); } e.stopPropagation(); });
  let d = null, moved = false;
  head.addEventListener('pointerdown', (e) => { if (e.button) return; const r = box.getBoundingClientRect(); d = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top }; moved = false; });
  head.addEventListener('pointermove', (e) => {
    if (!d || !moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
    if (!moved) { moved = true; try { head.setPointerCapture(e.pointerId); } catch (x) {} }
    const r = box.getBoundingClientRect(), s = { x: (e.clientX - d.dx + r.width / 2) / root.innerWidth, y: (e.clientY - d.dy + (P.open ? r.height : r.height / 2)) / root.innerHeight };
    P.at = s; try { root.localStorage.setItem(placeKey(), JSON.stringify(s)); } catch (x) {} place();
  });
  const up = () => { d = null; }; head.addEventListener('pointerup', up); head.addEventListener('pointercancel', up);
  head.addEventListener('click', () => { if (moved) { moved = false; return; } set(!P.open); if (P.open && !(root.matchMedia && root.matchMedia('(pointer: coarse)').matches)) inp.focus(); });
  try { P.at = JSON.parse(root.localStorage.getItem(placeKey())); } catch (x) { P.at = null; }
}
function set(o) { P.open = o; panel(true); }
// Its place: where it was dragged (its middle, and its foot when open), else the middle of the map's foot, over a report shown there; always whole on the screen, and above a phone's keyboard
function place() {
  const b = P.box; if (!b) return;
  const vv = root.visualViewport, W = root.innerWidth, top = vv ? vv.offsetTop : 0, bot = vv ? vv.offsetTop + vv.height : root.innerHeight, m = root.document.getElementById('mapwrap'), q = m && m.getBoundingClientRect();
  const w = b.offsetWidth, h = b.offsetHeight, at = P.at && P.at.x >= 0 && P.at.y >= 0 ? P.at : null;
  const cx = at ? at.x * W : q && q.width > 40 ? (q.left + q.right) / 2 : W / 2; let foot = at ? at.y * root.innerHeight + (P.open ? 0 : h / 2) : q && q.height > 40 ? q.bottom - 6 : root.innerHeight - 6;
  // (not dragged: over a report at the map's foot, not on it; the report itself, as the DOS look's #msg is as big as the map)
  if (!at) for (const e of root.document.querySelectorAll('#msg > *, .ios-turn')) { const r = e.getBoundingClientRect(); if (r.width > 20 && r.height > 10 && r.top > bot * 0.4 && r.left < cx + w / 2 + 4 && r.right > cx - w / 2 - 4 && r.top < foot && r.bottom > foot - h) foot = r.top - 6; }
  b.style.left = Math.round(Math.max(4, Math.min(W - w - 4, cx - w / 2))) + 'px';
  b.style.top = Math.round(Math.max(top + 4, Math.min(bot - h - 4, foot - h))) + 'px';
}
// The lobby's chat, before the game begins (4.0.5's Chat Window is there from the start: AdjustFloatingWindows @84aa8). There is no game yet, so no skin draws it: a plain box in the lobby's
// window. o: { rs its rules, opts the game's options, send(text) → a promise of true when it went }
function waiting(o) {
  const r = o.rs.typedChat, g = { rules: o.rules, opts: o.opts || {}, players: [] }, a = A(); let had = new Set(), past = new Set();
  const say1 = (l) => r.say(r.line(l, { me: -1, name: () => '?', tl: TL }), a.Prefs.vocal !== false, l, g), max = r.field && !H().fixed(g, 'chatLol') ? r.field : r.max;
  const box = el('section', 'lobbychat'), log = el('div', 'lc-log'), row = el('form', 'lc-row'), inp = el('input'), go = el('button', 'quiet', TL('Send')); box.setAttribute('translate', 'no'); box.setAttribute('aria-label', TL('Chat'));
  log.setAttribute('role', 'log'); log.tabIndex = 0; inp.type = 'text'; inp.name = 'chat'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.enterKeyHint = 'send'; inp.maxLength = max; inp.placeholder = TL('Message'); inp.setAttribute('aria-label', TL('Message')); go.type = 'submit';
  log.append(el('div', 'lc-none', TL('No messages yet.'))); row.append(inp, go); box.append(el('b', null, TL('Chat')), log, row);
  row.addEventListener('submit', (e) => { e.preventDefault(); const t = inp.value.slice(0, r.max); inp.value = ''; o.send(t || ' ').then((ok) => { if (!ok && !inp.value) inp.value = t; }); });
  for (const k of ['keydown', 'keyup', 'keypress']) inp.addEventListener(k, (e) => { if (e.key !== 'Escape') e.stopPropagation(); });
  return { el: box, receive(all, first) {
    if (first) past = new Set(r.keep ? all.slice(0, -r.keep).map(l => l.id) : []);
    const L = all.filter(l => !past.has(l.id)), low = log.scrollHeight - log.scrollTop - log.clientHeight < 8; if (!first) L.filter(l => !had.has(l.id)).forEach(l => a.Sound.play(say1(l)[1])); had = new Set(L.map(l => l.id));
    if (L.length) log.replaceChildren(...L.map(l => el('div', null, say1(l)[0]))); if (low || first) log.scrollTop = log.scrollHeight;
  } };
}
function panel(bottom) {
  const a = A(); if (!de || !a) return;
  if (!mine()) { if (P.box) { P.box.remove(); P.box = null; P.key = ''; } return; }
  if (P.game !== C.game || P.me !== a.ME) { settle(); P.game = C.game; P.me = a.ME; P.key = ''; if (P.box) P.box.querySelector('input').value = ''; if (!a.G.online) P.seen = (P.read || {})[C.game + ':' + a.ME] || 0; } // (another person's turn: nothing the last one typed shows)
  if (!P.box) build();
  const b = P.box, L = lines(), items = choices(), $ = (s) => b.querySelector(s);
  if (P.open) P.seen = L.length;
  if (!a.G.online) (P.read = P.read || {})[C.game + ':' + a.ME] = P.seen;
  const fresh = Math.max(0, L.length - P.seen), words = [TL('Chat'), TL('Send To:'), TL('Send'), TL('Message')];
  const key = JSON.stringify([P.open, fresh, words, items, C.to, a.Prefs.vocal, L.map(l => l.id)]); if (key === P.key) { place(); return; }
  P.key = key;
  b.classList.toggle('open', P.open); $('.hc-head').setAttribute('aria-expanded', String(P.open)); b.setAttribute('aria-label', words[0]);
  $('.hc-name').textContent = words[0]; $('.hc-new').textContent = fresh ? String(fresh) : ''; $('.hc-new').hidden = !fresh;
  $('.hc-log').hidden = $('.hc-row').hidden = !P.open;
  if (P.open) {
    const log = $('.hc-log'), low = bottom || log.scrollHeight - log.scrollTop - log.clientHeight < 8;
    log.replaceChildren(...L.map(l => el('div', null, shown(l)))); if (!L.length) log.append(el('div', 'hc-none', TL('No messages yet.')));
    const lab = $('.hc-to'), sel = $('select'); lab.hidden = !items.length; lab.firstChild.textContent = words[1];
    sel.replaceChildren(...items.map(([v, t, ok]) => { const o = new root.Option(t, v); o.disabled = !ok; return o; })); if (items.length) sel.value = String(C.to);
    const i = $('input'); i.maxLength = field(); i.setAttribute('aria-label', words[3]); i.placeholder = words[3]; $('.hc-send').textContent = words[2];
    if (low) log.scrollTop = log.scrollHeight;
  }
  place();
}
root.HOCHAT = { on, rule, field, lines, shown, choices, to: () => C.to, setTo: (k) => { C.to = +k; }, send, receive, waiting, forFile, sync: () => { if (G0()) settle(); panel(); }, open: () => set(true), close: () => { const was = !!P.box && P.open; if (was) set(false); return was; } };
if (de) {
  { const st = el('style', null, CSS); st.id = 'hochat-style'; (root.document.head || de).append(st); }
  root.addEventListener('resize', place); if (root.visualViewport) { root.visualViewport.addEventListener('resize', place); root.visualViewport.addEventListener('scroll', place); }
  root.setInterval(() => { try { root.HOCHAT.sync(); } catch (e) { /* (between two games) */ } }, 500); // (a game opened, left or handed over: nothing tells a page-wide panel)
}
})(typeof window !== 'undefined' ? window : globalThis);
