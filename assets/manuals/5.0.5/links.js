// The unofficial 5.0.5.1 patch's repair of the help book's dead links (docs/fixes.md, 5.0.5 'manualLinks').
// The help book Delta Tao shipped points three "See Preferences" links (two in problems.html, an invisible one in
// computer.html) at ho5docs.html, a page that was never in the book, and index.html's stylesheet at a file on a Delta Tao
// machine's disk (file:///Zippy/...). The game opens these pages with ?patch=1 only in a game that has the patch on;
// without it nothing here runs and the pages are the book as shipped.
(function () {
  'use strict';
  if (!/[?&]patch=1(&|$)/.test(location.search)) return;
  var me = document.currentScript && document.currentScript.src || '';
  var here = me.replace(/[^/]*$/, ''); // this folder (assets/manuals/5.0.5/), which the translations' pages share
  function run() {
    // the stylesheet: the book's own ho5docs.css, which is in the folder
    [].forEach.call(document.querySelectorAll('link[rel~="Stylesheet" i], link[rel~="stylesheet"]'), function (l) {
      if (/^file:/i.test(l.getAttribute('href') || '')) l.setAttribute('href', here + 'ho5docs.css');
    });
    [].forEach.call(document.querySelectorAll('a[href]'), function (a) {
      var h = a.getAttribute('href');
      // the dead page: Preferences
      if (/^ho5docs\.html(#|$)/.test(h)) { a.setAttribute('title', h); h = 'preferences.html'; }
      // keep the repair on while reading on (the book's own pages only)
      if (/^(https?:|mailto:|file:|#)/.test(h) || !/\.html?(#|$)/.test(h) || /^\.\.\/(?!5\.0\.5(-[a-z]{2})?\/)/.test(h)) { a.setAttribute('href', h); return; }
      a.setAttribute('href', h.replace(/(#.*)?$/, function (x) { return (h.indexOf('?') < 0 ? '?patch=1' : '&patch=1') + x; }));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
