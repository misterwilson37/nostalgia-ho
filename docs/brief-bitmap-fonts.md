# Brief: no smoothed fonts in the old looks

> **Historical brief (7 Dec 2026 audit).** Any branch it names is merged into `main`, the live site; there is no staging branch now. Whether every part of the job was finished was not re-checked in the audit. What is left anywhere: `docs/STATUS.md`.

Jake, 19 Nov 2026: in the old looks every word on screen should be the era's own pixel font, as on the original machine
(a System 6 Mac had too few pixels for anything else). The report cards (the bubble) are still in a smoothed font; so may
be toasts, the title screen, the New Game window and other remake-own windows. Sweep each look and replace every smoothed
font with the look's pixel font. Wiggle room of a pixel or two is fine; don't spend tokens on pixel-exact diffs.

## The fonts already in the project
- **Mac (System 6, System 7):** `'DOS Chicago 12'` (15px = one font pixel a Mac pixel), `'DOS Geneva 9'` and
  `'DOS Geneva 9 Bold'` (12px). Declared in `js/skins/dos/style.css`; they are the Mac fonts as the DOS 2.0 program
  carries them (`assets/skins/dos/fonts/`). Canvas text in the Mac skins uses them through `G9`, `G9B`, `SYS12`, `SYS`,
  `GEN9` in `js/skins/mac12/ui.js`; the dialogs (`.dl20`) and menus (end of `js/skins/mac12/panel.css`) use them in CSS.
  No bold synthesis: the bitmaps carry their own weight (`font-synthesis: none; font-weight: normal`).
- **DOS:** the game's graphics screens use the program's own fonts (`DOS Bios` = HO.PRS's VGA 8x14, plus the Geneva 9 /
  Chicago 12 above). Only text mode (F10's prompt) uses `IBM VGA 9x16` (int10h, CC BY-SA 4.0).
- **Windows 3.1:** check `js/skins/dos/win31/` for what it uses; the int10h pack in the private repo
  (`originals/fonts/int10h-oldschool-pc-v2.2/`) has only the IBM VGA/EGA faces, not Windows' System or MS Sans Serif.
  Ask Jake before inventing anything.

## Where to look
1. `#msg .card` (the report bubble) and its "more…" line, per skin.
2. Toasts, hover tips, the title screen, New Game, Saved Games, the Players window and other remake-own windows in each
   old look (`js/os/system6.css`, `system7.css`, `win31.css`, `dos.css`, `js/skins/*/style.css`).
3. Anything still set to `Chicago, Charcoal, Geneva, Verdana, sans-serif` or similar without the bitmap face first.

Run `tools/real-play.js --skin=mac12,mac2,mac3,dos --size=desktop,phone-l` after each look, and push each look on its own.

## Done, 19 Nov 2026 (first pass: Mac and DOS looks)
- **How:** `js/os/system7.css` (System 6, 7, 7.5 all build on it) declares `Chicago` and `Geneva` themselves as the bitmaps (Chicago with `size-adjust: 125%`, so a
  12px request is drawn at the font's own 15px; Geneva 400 / 700 = Geneva 9 / Geneva 9 Bold), so every `Chicago`/`Geneva` in a skin's CSS is pixel type, not a system font.
  `js/os/dos.css` (imports `js/os/pixel-fonts.css`, the faces) sets the DOS look's `--ui` to Geneva 9, buttons and menus in the 8x14. Windows 3.1 (`win31.css`) keeps MS Sans Serif.
- **Checked** with a script that asks Chrome which font file each visible text really rendered in (CDP `CSS.getPlatformFontsForNode`; `tools/font-audit.js`), over the title, New Game, the game screen, every menu, About, Help, Skills, Hall, Reports, Account, Split and a toast:
  mac12, mac2, mac2c, mac3, mac3c, mac4, mac4c and dos with their rulesets: no system font left. Before: title, New Game, About, Help, the toasts, Hall and Account
  were Chicago / Geneva / MS Sans Serif smoothed, and the 4.0.5 panel's numbers and labels were system Geneva.
- **Sizes** still follow each rule's own px (Chicago 11, 13, 14; Geneva 10, 11, 13): off the font's native 15 / 12, so a little soft. Snapping them is the next step.
- **Turkish** (Ğ ğ İ ı Ş ş), which Chicago 12 / Geneva 9 and the DOS 8x14 lack: Mac letters from the Turkish Apple system disks (`tools/extract/macturkish.py`,
  `assets/skins/dos/fonts/turkish-*.ttf`), VGA ones from the Oldschool PC Font Pack's "Plus" faces, added by `unicode-range`. Other glyphs not in the fonts (× − ½ ✕ ▲ ▼ ◂ ▸) fall back to a smoothed face;
  the Split window's minus is now a hyphen under these looks.
- **Not done:** the Amiga skin (Topaz is there; the audit script didn't run on its own title and New Game), Windows 3.1 and 95, Palm, iOS, Android, Platinum / OS 9 / Aqua looks.

## Done, 19 Nov 2026 (second pass: Windows 3.1, Windows 95, Palm OS)
- **Windows 3.1** (`js/os/win31.css`): MS Sans Serif 8 (11px, bold as GDI drew it), the System font (13px; menus, titles, buttons) and Fixedsys (the lists), all the real bitmaps from the Windows 3.1
  setup disks (`tools/extract/winfon.py` -> `assets/skins/dos/fonts/win31-*.ttf`); the name "MS Sans Serif" now means that bitmap wherever the skin or its canvas dialogs ask for it, so the 0.92 "narrowing" of the
  Arial stand-in is gone (`WK = 1`, `k = 1`).
- **Windows 95** (`js/os/win95.css`): the real MS Sans Serif 8 from the Windows 95 setup disks (`assets/skins/w95/fonts/`), regular and generated bold; Tahoma is no longer first in the stack (Windows 95 had none).
- **Palm OS** (`js/os/palmos.css`): the Palm OS standard (11px) and bold fonts from a Windows .FON of them (`assets/skins/palm/fonts/`); the title buttons too (`--west`). They are Damien Guard's FontStructions "Palm OS" and "Palm OS Bold" (CC BY-SA 3.0; attribution beside the files, assets/skins/palm/fonts/README.txt). The Palm skin's 160 x 160 screen (js/skins/palm/screen.js) draws with Palm OS 4.1's own bitmaps instead, from the m515's ROM (NFNT 32000-32003, tools/extract/palmfont.py, js/skins/palm/romfonts.js): the FontStructions differ from them in some widths (bold H, bold I), which put the screen's labels a pixel off the captures.
- **Turkish** in the Windows looks: the six letters from the Turkish Windows 3.11's own fonts (private repo `originals/win31-turkish/`). Palm has none (the originals had none).
- **Left on Arial on purpose** (the Windows program itself draws them in Arial; docs/405-windows.md, win20-findings): the player names and the clock in the w95 skin, the budget strip's "0% Linear 100%" in the
  Windows 3.1 look, the Windows 95 New Game window's labels (15px Arial from shot 002).
- Smoothing off where a browser allows it: `-webkit-font-smoothing: none` (Mac WebKit only), `text-rendering: optimizeSpeed`; the fonts are squares, so at their native size they are crisp anyway.
- The single-file build (tools/bundle.py) inlines the pixel fonts (assets/skins/*/fonts) in the looks each skin itself lists (js/skins.js `os:`), not in every look (that would add about 8 MB); another look picked there falls back to system fonts. Sizes 10.5 to 15.5 MB, all under 16.

## Done, 19 Nov 2026 (third pass: symbols, punctuation, Palm Turkish)
- **Symbols none of the pixel fonts has** (minus U+2212, multiplication sign, a small X U+2715, the solid triangles) are drawn in pixels at each font's scale (`tools/extract/pixelextras.py` ->
  `assets/skins/dos/fonts/extras-*.ttf`), added by unicode-range to the Mac aliases (`system7.css`) and the DOS names (`pixel-fonts.css`). Not drawn: the one-half sign for the Mac fonts.
  The fan fonts ChiKareGo2 and FindersKeepers (Giles Booth, CC BY) were checked and add only a multiplication sign here, so they are not used (kept in the private repo).
- **DOS 8x14 punctuation:** curly quotes, en and em dashes, the ellipsis, the euro, oe, A-grave and a few symbols now come from the Oldschool PC Font Pack's Plus 8x14 face (the same VGA design) instead of a smoothed face.
- **Palm OS Turkish:** the six letters from the Turkish Interpilot language database (Interpilot 2.5 by Sergey Menshikov, discontinued; free to download, no licence text: private repo `originals/fonts/palm/SOURCE.md`),
  `assets/skins/palm/fonts/palmos-turkish.ttf` and `palmos-bold-turkish.ttf`.

## Done, 19 Nov 2026 (fourth pass: sizes; regression)
- **Sizes:** `js/os/pixel-sizes.css` puts the remake's own screens (title, New Game, About, Help, the lists) at each font's native size or a whole multiple (Chicago and Geneva 12px, the 8x14 14px, MS Sans Serif and Palm
  11px; the title 3x, the difficulty number 2x). Left as they are: the game panels of each skin (the 4.0.5 Mac panel's 9 to 14px Geneva, the 4.0.5 Windows panel's 12px weight-600 labels, the Palm 12 to 14px sums), and
  the DOS frame's 1.5x zoom (19.5px = 13 x 1.5).
- **Regression, 19 Nov:** tests 405, dos, 301, original, 12, palm, mac20, mac405 run clean; notes-check ok; human-play ok; ui-lang-audit over mac12, mac2, mac3, mac4, dos, w95, palm, amiga: 4 findings, all
  in the w95 skin's wording (a French word in the English and Spanish New Game, "Product." and "Maximum" untranslated in Build Ships): not font findings; real-play (each skin with its ruleset at desktop and phone-l, and the Windows 3.1
  look at desktop): all pass except w95 and palm at phone-l (the known finger-drag send-fleet failure) and Amiga, which does not start under the harness on `main` either. Firefox not tested here (Chromium only).

## 20 Nov 2026: Amiga
- The Amiga skin's Topaz (`assets/fonts/Topaz.woff2`, `TopazTall.woff2`) is now the real Topaz (Kickstart 2.x, Latin-1) from the Multi Platform Amiga Fonts pack, which its README releases under the GPL with the font
  exception ("Topaz is (c) AmigaInc"): source and notice in `assets/skins/amiga/fonts/`; checked against Jake's requester capture (shot017). Turkish: none in Topaz (the Amiga had none); falls back.

## 20 Nov 2026: free fallbacks for Apple's and Microsoft's outline fonts
- **Not shipped, still:** Charcoal, Lucida Grande, Geneva (TrueType), Verdana: Apple's and Microsoft's (the Apple font position: private repo HANDOFF, 20 Nov). The looks name them first, so a visitor who has them sees them.
- **Fallbacks, after the names** (`js/os/open-fonts.css`, imported by `base.css`; fetched only where a look's stack reaches them): Luxi Sans for Lucida Grande (Aqua look), Bitstream Vera Sans for Verdana (base stack, Workbench),
  Liberation Sans for Geneva (Mac OS 9 look); licences beside the files in `assets/fonts/`. Luxi's licence forbids modification, so its TTFs ship as released.
- **Mac OS 8 look (and Netscape Mac):** Charcoal, then the Mac's own Chicago 12 bitmap (`"Charcoal Stand-in"`, js/os/macos8.css; ChiKareGo2 is not needed for it). Mac OS 9's smooth Charcoal has no stand-in.
- The single-file build does not inline these (24 looks would each carry them); a build's looks fall back to system fonts.

## 20 Nov 2026: side-bearings, the Mac's own Chicago and Geneva, spacing
- **The gap after narrow letters** ("Gal axy", "Wi ndows", "201 0", "$1 00,000", Jake, 20 Nov): every generated font had each glyph's left
  side-bearing (hmtx lsb) at 0 while its ink started further in, and renderers place a glyph by its lsb, so they pulled the ink left and
  left the gap after it. `tools/extract/fontlsb.py` sets lsb to the glyph's xMin. Each generator (dosfont, dospfn, macturkish, pixelextras,
  winfon, macfonts) now calls it after saving, and every shipped pixel font was rewritten with it: bios8x14, chicago12, geneva9(-bold),
  the turkish- and extras- files, the win31 faces, the Palm faces and the w95 MS Sans Serif.
- **The Mac skins draw with the Mac's own bitmaps.** `tools/extract/macfonts.py` reads System 7.5.3's Chicago 12 (Fonts:Chicago NFNT 1025) and
  Geneva 9 (System FONT 393). It places each glyph by the offset/width table (owTLoc's high word in nDescent; the truncated Geneva table
  padded). The output is `mac-chicago12.ttf`, `mac-geneva9.ttf` and `mac-geneva9bold.ttf`; the bold is QuickDraw's: the glyph drawn twice
  1 px apart, advance +1, since FOND 3 has no bold 9. These are the families "Mac Chicago 12" and "Mac Geneva 9 (Bold)" in
  js/skins/mac12/panel.css, and system7.css's Chicago and Geneva aliases. The DOS copies (geneva9.ttf etc.) stay with the DOS skin. The
  DOS program packs glyphs at the cell's left, and some advances differ (Chicago's 'o' is 8 on the Mac and 7 in the DOS copy). Checked
  against shots 008 and 194 ("2010", "$100,000") and the 3.0.1 menu bar in shot 012 (every title's width exact).
- **Spacing:** the `letter-spacing: .58px` and `word-spacing: -1px` that made the DOS copy's Chicago as wide as the program's lines are
  gone: the real font carries the advances. The menu titles are 15 px apart, as in shot 012.
- **DOS buttons:** the program's buttons are in its Chicago 12, plain. v20dos-orig-newgame's "Cancel" and v20dos-orig-skills's "OK" match
  pixel for pixel. The remake had them in the BIOS face, made bold with a 1 px text-shadow.
