// Spaceward Ho! web remake — the Android skin (see js/skins.js)
//
// Spaceward Ho! 1.2.8 for Android (Ariton Technologies, built February 2015
// with Apportable from the iOS game): the iOS skin's art and sounds
// (assets/skins/ios/, js/skins/ios/ui.js, which this file loads), with what the
// Android build changed (docs/android-findings.md):
//  - no Game Center: the title has no Achievements or Leaderboards buttons
//    (this page's title never had them; the Game menu's entry is the ruleset's
//    own, js/rules-android.js gameCenter);
//  - a tablet is a screen of 5.9 inches or more (+[GraphicDefines setup]
//    0x1c6bc8, the screen's diagonalSize >= 5.9), and the app lays itself out
//    on the screen's own points, one dp each (Jake's Fire, 1280 x 800 pixels,
//    962 x 601 dp, 7.1 inches: the sidebar ends at pixel 384, ceil(962 x 0.3)
//    = 289 points at 1.33 pixels a point). On a touch screen (an Android
//    phone or tablet's browser) the skin asks the same question: the
//    browser's screen in CSS pixels is the device's in dp, 160 to the inch,
//    so a diagonal of 5.9 x 160 dp or more is a tablet, laid out a point to a
//    screen pixel in whatever window the browser leaves (HODEVICE, 9 Dec 2026).
//    A point is one screen pixel because Apportable's -[UIScreen preferredMode]
//    0x117194 is [UIScreenMode emulatedMode:8], and mode 8 is
//    [UINativeScreenMode nativeMode:NO] (0x11775c): the screen's own pixels at
//    scale 1 on every device (the Fire's Graphs shade, 200 points, is 200
//    pixels). Some buttons are then scaled up to a size in inches:
//    kButtonsScale = physicalDpi x 0.36 / 44 when above 1, else 1, over the
//    content scale (1) (+[GraphicDefines setup] 0x1c6d4c-0x1c6e0c), so a 44
//    point button is 0.36 inch. It scales End Turn and the gear
//    (-[TurnMessageLayer init] 0x2bb960, 0x2bbafc), the dollar and news
//    buttons (-[MainGameScene menuWithName:selector:] 0x1ebfcc) and the
//    star's round buttons (+[PlanetButtons button:block:] 0x22309c). The
//    Fire HD 8 (189 dpi) gives 1.55, 68 pixels, as its shots measure; a
//    browser knows only the nominal dpi (160 x devicePixelRatio, 213 on the
//    Fire), so the remake's are 0.36 x 160 = 57.6 CSS pixels (--kb).
//    On a desktop (no touch screen) the screen is a monitor, not the app's:
//    the skin keeps the approximation all skins use there, a window whose
//    short side is 600 CSS pixels or more (js/skins/classic/ui.js isTablet),
//    scaled as the iOS skin scales an iPad;
//  - the system font: the game asks for Arial, which Android lacks, and
//    Apportable used the system sans-serif, Roboto on Android 4.x (style.css);
//  - the Back key, here Escape (-[RootViewController buttonUpWithEvent:] code 4
//    -> backButtonPressed; LIKELY for the exact order): it closes the top
//    window, else the commands menu, else the side panel; on the title it
//    closes the help, else asks "Exit Spaceward Ho?" / "Are you sure you want
//    to exit?" (promptToExit). Here Yes only closes the dialog.
(function () {
'use strict';
// the app's tablet test on a touch screen (see above); null on a desktop, where the window decides (js/skins/ios/ui.js screenSize)
window.HODEVICE = function () {
  const s = window.screen, coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  if (!coarse || !s || !s.width || !s.height) return null;
  const dpr = window.devicePixelRatio || 1;
  // (a point is a screen pixel, 1 / dpr CSS pixels; kButtonsScale from the nominal dpi, 160 x dpr)
  return { pad: Math.hypot(s.width, s.height) >= 5.9 * 160, u0: 1 / dpr, kb: Math.max(1, 160 * dpr * 0.36 / 44) };
};
// the iOS skin calls this with the theme it built (js/skins/ios/ui.js)
window.HOTHEME_VARIANT = function (T) {
  const page = T.page;
  T.page = function (doc) {
    page(doc);
    const c = doc.querySelector('#titlescreen .credit');
    if (c) c.textContent = 'With the art and sounds of Spaceward Ho! 1.2.8 for Android (Ariton Technologies, 2015). Art by Howard Vives and Bob Van de walle.';
    doc.documentElement.classList.add('skin-android');
    backKey(doc);
  };
};

function backKey(doc) {
  const de = doc.documentElement;
  const $ = (s) => doc.querySelector(s);
  // the sidebar (the iOS skin's main screen: the totals and bars, opened by the dollar button): Back closes it
  // (its button, the column's first, opens it again; no tab at the edge is needed)
  function exitDialog() {
    const mk = (tag, cls, text, attrs) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; for (const k in attrs || {}) e.setAttribute(k, attrs[k]); return e; };
    const done = () => back.remove();
    const yes = mk('button', '', 'Yes'), no = mk('button', 'quiet', 'No');
    yes.addEventListener('click', done); no.addEventListener('click', done);
    const win = mk('div', 'win small alert', '', { role: 'alertdialog', 'aria-modal': 'true', 'aria-label': 'Exit Spaceward Ho?' });
    const x = mk('button', 'close', '', { 'aria-label': 'Close' }); x.addEventListener('click', done);
    const title = mk('div', 'wtitle'); title.append(x, mk('span', '', 'Exit Spaceward Ho?'));
    const btns = mk('div', 'btns right'); btns.append(no, yes);
    const body = mk('div', 'wbody'); body.append(mk('p', '', 'Are you sure you want to exit?'), btns);
    win.append(title, body);
    const back = mk('div', 'scrim exitdialog'); back.append(win);
    back.addEventListener('click', (e) => { if (e.target === back) done(); });
    doc.body.append(back);
    const A = doc.defaultView && doc.defaultView.HOAPI; if (A && A.markYesNo) A.markYesNo(win, yes, no); // (the typed yes or no of modern conveniences: js/skins/classic/ui.js markYesNo)
    no.focus();
  }
  doc.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    // (the app's own windows, .ios-gscrim, count too: the top one of either kind takes Back; an app window's cross, else its cancel, else its own
    // Escape (appDialog's); 9 Dec 2026: Back had closed the sidebar behind an open app window, and the window stayed)
    const scrims = doc.querySelectorAll('.scrim, .ios-gscrim'), top = scrims[scrims.length - 1];
    if (top && top.classList.contains('ios-gscrim')) {
      const b = top.querySelector('.ios-gx, .ios-bcancel');
      if (b) { b.click(); e.preventDefault(); e.stopImmediatePropagation(); }
      return;
    }
    if (!top && window.HOCHAT && HOCHAT.close()) { e.preventDefault(); e.stopImmediatePropagation(); return; } // (the open chat: js/chat.js)
    const dd = doc.querySelector('.dropdown.open'), sm = doc.querySelector('.starmenu');
    const title = $('#titlescreen');
    let used = true;
    if (top) { const x = top.querySelector('.close'); if (top.classList.contains('exitdialog') || !x) top.remove(); else x.click(); } // the top window
    else if (dd) { dd.classList.remove('open'); if (dd.previousElementSibling) dd.previousElementSibling.setAttribute('aria-expanded', 'false'); } // the commands menu
    else if (sm) used = false; // the star menu has its own Escape (classic/ui.js)
    else if (title && !title.hidden) exitDialog(); // the title: (the help was a window, closed above) Exit?
    else if (window.HOIOS && HOIOS.sideOpen()) HOIOS.side(false); // the sidebar
    else used = false;
    if (used) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
}
if (!window.HOSKINS_INLINE) document.write('<script src="js/skins/ios/ui.js' + (window.HO_BUILD || '') + '"><\/script>');
})();
