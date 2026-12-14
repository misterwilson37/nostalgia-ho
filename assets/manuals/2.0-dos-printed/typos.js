// The unofficial patch's correction of the printed manual's typos (docs/fixes.md, 2.0 'manualTypos').
// The game opens these pages with ?patch=1 only in a game that has the patch on; without it nothing here runs and the
// pages are the book as printed. Each corrected word is dotted and its title is the printed one.
(function () {
  'use strict';
  if (!/[?&]patch=1(&|$)/.test(location.search)) return;
  // the book's two typos (p. 3 and p. 48 of the printed manual, "Reed" and "too fit"); the attribute names stay English in every language
  var FIXES = [[/\bReed(?=, Write, Create)/g, 'Read'], [/\btoo fit(?= on the screen)/g, 'to fit']]; // (the replacement for the whole match)
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes = [], n;
  while ((n = walker.nextNode())) nodes.push(n);
  nodes.forEach(function (t) {
    FIXES.forEach(function (f) {
      var v = t.nodeValue, m;
      f[0].lastIndex = 0;
      if (!(m = f[0].exec(v))) return;
      var span = document.createElement('span');
      span.title = m[0]; span.style.borderBottom = '1px dotted'; span.textContent = f[1];
      var after = t.splitText(m.index); after.nodeValue = after.nodeValue.slice(m[0].length);
      t.parentNode.insertBefore(span, after);
    });
  });
  // keep the correction on while reading on
  [].forEach.call(document.querySelectorAll('a[href]'), function (a) {
    var h = a.getAttribute('href');
    if (/^(https?:|mailto:|#)/.test(h) || /\.pdf(#|$)/.test(h) || /^\.\.\//.test(h) && !/2\.0-dos-printed/.test(h)) return;
    a.setAttribute('href', h.replace(/(#.*)?$/, function (x) { return (h.indexOf('?') < 0 ? '?patch=1' : '&patch=1') + x; }));
  });
})();
