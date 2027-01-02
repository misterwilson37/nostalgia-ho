# Windows 3.1 2.0: the display audit (November 2026; finished: 750/750, 0 gaps on 7 Dec)

> **Now (7 Dec 2026):** the audit is finished (750 routines, 0 gaps) and 24 of the 27 screens are done; what is left is in
> `docs/status-win31.md`, "What is left". The progress line below is from the chunks' time; read it as history.

**Progress (Windows dialogs):** foundation done (emulator `emulators/dosbox-win31`, renderer `js/skins/dos/win31/`); chunk 1 done: the main window on the 640 x 480 screen at one scale, and 8 of 33 dialogs built (About, Battle Speed; Create New Galaxy, File Open, GameInfo, New Player Registration, Player Entry, Startup); Game Info also in the DOS look, the DOS look's build cost line "(D)" / "(P)"; chunk 3 done (Ships: Build Ships, Create New Ship Type, List Ship Types, Rename, Name a Star, Organize Fleets; 14 of 33 built); chunk 4 (Lists): done (List of All Fleets, List of All Explored Stars, Compare Players, Show Skills, Reports: 19 of 33); chunk 5a (in progress, "Chunk 5a" below): the remake's own windows at the frame's unit in both looks; the licensee is the signed-in player; 14 LICENSEE, 6 AUTOPLAY, 26 POLLSPEED, 4 ALERT_LLPIC, 33 STATUS, 23 NOTIFY1 built (25 of 33), 28 REGISTER not built (the copy protection: below); chunk 5b (in progress, "Chunk 5b" below): 30 SENDMSG and 7 BATTLE built (27 of 33), 18 MODELESS found to be the Tech Spending window (already drawn, compared); 27 PRTDLG not captured (no Print command in the remake); not built: 3 ALERT_CPIC, 5 ALERT_NOPIC, 2 ALERTBOX, 28 REGISTER; the leftovers done (November 2026, "Chunk 5b leftovers" below): access letters and Alt+letter, the chosen row's focus frame, the Help menu following the look, Status and Closing Game where the captures have them, double clicks counted by the list. Chunk 5c (Jake's own game, "Chunk 5c" at the end): 3 ALERT_CPIC built (won and lost boxes), Name a Star placed as captured, the Windows menus as captured, Print Map's alert, the End Turn button drawn, dialogs byte-aligned (Status); 5 ALERT_NOPIC still not in any capture. Follow-up (November 2026, end of "Chunk 5b leftovers"): greyed menu items underlined and the Ships menu's letters as captured; Status's 2 px recorded; 3 ALERT_CPIC and 5 ALERT_NOPIC still not captured (three games lost to a computer, no box shown; the won box needs a win).

*The same game as DOS 2.0 and Mac 2.0.1 (`docs/dos-findings.md`); this is what WINHO.EXE puts in front of the player.*

## The program (private repo: `extracted/win-2.0`, `win-2.0-floppy`, `win-2.x-patch`; `decompiled/win-2.0`, `win-2.0-floppy`, `win-2.x-patched`)

Three builds of WINHO.EXE (16-bit Windows NE, 39 segments, Borland C++ 1991, "Spaceward Ho! Version 2.0 for Windows (C) 1991,1992 Delta Tao Software", credit line
"Version 2.0.1 by Peter Commons"):
- **the SpcHo3x collection's** (544,256 bytes, `ee1cf06d...`): the build `docs/coverage-20.md` names routines in (`FUN_1010_1ce7`) and the one the 1993 patch applies to; this is the one audited;
- **the 1992 floppy's** (542,720 bytes, 4 Nov 1992, `ceea6493...`, archive.org `Spaceward_Ho_1992_v2.0_Win3.1_1.2M` and the New World Computing copy of it): another build; about 80 of 750 routines differ from the collection's;
- **the 1993 "2.x Patch for Win3.1"** (RTPatch 1.11, 14 Jul 1993, applied to the collection's build in DOSBox: 55 regions, 12,705 bytes; 57 routines differ).
Dialogs, menus and strings (316 + 55 + 546 lines in words, `extracted/*/resources/`, made by `tools/extract/windlg.py`) are identical in the three. The archive.org DOS disk and the
`Spaceward_Ho_1992.zip` install tree hold the one DOSHO.EXE (`5d230351...`); no other DOS build.

## The table

`docs/display/win20.json` (`node tools/display-audit.js win20`): one row for every one of the 750 routines (198 are the Windows API import thunks of segment 15c0; made by
`audit/win-2.0/tools/gen_win20.py` in the private repo): 646 internal (no GDI, USER, dialog, menu, sound or help call in the routine itself), **104 open** (they call the display API; each row names
the calls and the Mac 2.0.1 namesake of `docs/coverage-20.md` with its mac201 status).

## Which skin shows it

The remake has one 2.0 skin for DOS and Windows 3.1: `dos` (`js/skins/dos`), with the OS looks `dos` and `win31` (`js/os/win31.css`). It is built from the DOS program's pictures and screens; the
Windows build's own windows (its DIALOG templates: `resources/dialogs.txt`) were not rebuilt then. (History: they have been since, `js/skins/dos/win31/`, 24 of the 27 screens: `docs/status-win31.md`.) So at the time the Windows look was the DOS skin's screens in a Windows 3.1 frame: every open row was a window or
control to read from the dialog template and the decompile and build.

## The Windows dialogs (WINHO.EXE, 33 DIALOG templates; width x height in dialog units)

Two are built (#1 About, #8 Battle Speed: "The Windows dialogs in the remake" below); the others show the DOS skin's windows in the win31 frame. `extracted/win-2.0/resources/dialogs.txt` (private) has every control.

| # | Title | Size | Controls | Some words |
|---|---|---|---|---|
| 1 | About Spaceward Ho! | 192 x 156 | 3 | Text; Licensed to: |
| 2 | Spaceward Ho! | 215 x 83 | 6 |  |
| 3 | (none) | 129 x 134 | 3 | Text; OK |
| 4 | (none) | 205 x 64 | 5 | Text; Text; Text; Text |
| 5 | (none) | 142 x 92 | 4 | Text; Text; Text; Text |
| 6 | (none) | 182 x 130 | 9 | Auto Play:; Have computer play for me.; Just mark me done every turn.; 15; Seconds |
| 7 | (none) | 223 x 179 | 2 | Skip |
| 8 | (none) | 134 x 87 | 6 | Battle Speed:; Fast; Slow; OK |
| 9 | (none) | 258 x 160 | 13 | Shipbuilding queue at:; Planet Name; Available Types; $0; 0% Done |
| 10 | (none) | 267 x 159 | 5 | Show Skills; OK |
| 11 | Create New Galaxy | 246 x 130 | 28 | Cancel; Create; 00; Galaxy Density:; Galaxy Style: |
| 12 | (none) | 212 x 147 | 10 | *.*; OK; Cancel; Select file:; &Directories |
| 13 | GameInfo | 196 x 148 | 5 | OK; Text; Human Players: |
| 14 | Spaceward Ho! License | 201 x 136 | 12 | Yes; No; No, but I will; Cancel; OK |
| 15 | Spaceward Ho! | 283 x 170 | 4 | List of All Fleets:; Go To Fleet; OK |
| 16 | Spaceward Ho! | 226 x 170 | 5 | OK; Computer Intelligence:; Text |
| 17 | Spaceward Ho! | 283 x 170 | 4 | List of All Explored Stars:; Go To Star; OK |
| 18 | (none) | 136 x 48 | 1 |  |
| 19 | (none) | 138 x 129 | 5 | New Star Name:; OK |
| 20 | (none) | 143 x 78 | 5 | Name It; Cancel; OK |
| 21 | Spaceward Ho! New Player Registration | 224 x 104 | 16 | Your Name:; User Name; Password:; User Password; Skill Level: |
| 22 | (none) | 255 x 143 | 29 | Name of New Ship Type:; Range:; 0 / 0; Speed:; 0 / 0 |
| 23 | (none) | 113 x 23 | 1 | Text |
| 24 | (none) | 223 x 151 | 6 | Group All; Divide All; Cancel; OK |
| 25 | Spaceward Ho! Player Entry | 143 x 106 | 8 | Cancel; OK; Info...; Please Identify Yourself:; Player Password: |
| 26 | (none) | 137 x 104 | 8 | Polling Time:; Fast; Slow; 00; Seconds |
| 27 | Spaceward Ho! | 184 x 57 | 2 | Cancel Printing |
| 28 | Spaceward Ho! - What's the Password? | 204 x 127 | 5 | Continue; Exit Program |
| 29 | Reports | 145 x 35 | 1 |  |
| 30 | (none) | 211 x 146 | 32 | Cancel; Send; Send Message:; Content:; To: |
| 31 | (none) | 224 x 163 | 29 | Name:; Class:; Development Cost:; Production Cost:; Metal Cost: |
| 32 | Spaceward Ho! Startup | 152 x 189 | 8 | Open Game; New Game; Cancel; Text; Licensed to: |
| 33 | Spaceward Ho! Status | 164 x 35 | 3 | Working... |

## The Windows dialogs in the remake: the foundation (November 2026)

**What runs.** Windows 3.1 retail (Jake's six disks, Custom Setup) in DOSBox 0.74 (`machine=svga_s3`) on Xvfb `:78`, with the SpcHo3x collection's WINHO.EXE
(`ee1cf06d...`): private repo `emulators/dosbox-win31/` (`run.sh [vga|256]`, the `w31.py` driver; README there). Two displays, both 640 x 480:
**VGA, 16 colours** (Windows' own driver, what is in the box; the reference for the window chrome) and **256 colours** through the S3 864 driver 1.41B5 of
1995 from the collection's own `drivers/s3` (WINHO's README.TXT recommends "640x480 in the 256 color mode"; Windows 3.1 has no 256-colour driver for a card DOSBox
0.74 emulates, nothing was downloaded). In 256 colours the game's palette takes the system colours (active caption and modal frames pale blue), and the S3 driver
moves the cursor 0.41 px per mickey vertically (run.sh compensates). Captures: private `audit/win-2.0/captures/win20-orig-{vga16,s3-256}-*.png` (Startup,
New Galaxy, Player Entry, Registration, main window, Options menu, About, Battle Speed). The licence lines read "eXo / Win3x0" (the collection's THE_HO!.PRF).

**The templates' names.** WINHO.EXE's name table (RT_NAMETABLE) names the 33: 1 ABOUT, 2 ALERTBOX, 3 ALERT_CPIC, 4 ALERT_LLPIC, 5 ALERT_NOPIC, 6 AUTOPLAY,
7 BATTLE, 8 BATTLESPEED, 9 BLDSHIP, 10 COMPPLAYERS, 11 CREATEGALAXY, 12 FILEOPEN, 13 GAMEINFO, 14 LICENSEE, 15 LISTFLEETS, 16 LISTSKILLS, 17 LISTSTARS,
18 MODELESS, 19 NAMESTAR, 20 NAMETYPE, 21 NEWPLAYER, 22 NEWSHIP, 23 NOTIFY1, 24 ORGFLEETS, 25 PLAYERENTRY, 26 POLLSPEED, 27 PRTDLG, 28 REGISTER, 29 REPORT,
30 SENDMSG, 31 SHIPTYPE, 32 STARTUP, 33 STATUS. Openers read in the decompile by these names: FILEOPEN `FUN_1058_017e`, AUTOPLAY `FUN_10a0_02c7`,
POLLSPEED `FUN_10a0_03e8`, BATTLESPEED `FUN_10a0_0509`, REPORT `FUN_10c0_0344`, MODELESS `FUN_10f8_01f0`, STATUS `FUN_1100_05b4`, LISTSKILLS `FUN_1078_039c`,
the alerts `FUN_1108_01fc` (through the generic `FUN_1108_0000`); the rest go through `FUN_1108_0000` with the name as a parameter (its callers name them).

**The code** (`js/skins/dos/win31/`): `templates.js` (the 33 templates' geometry, control kinds, ids and style bits, no words; made by
`tools/extract/win31-templates.py` from WINHO.EXE), `dialog.js` (the renderer), `dialogs.js` (the dialogs wired to the game), `hook.js` (the one hook: loaded by
one line of `js/skins/dos/ui.js`; with the win31 look a menu item listed in its ITEMS opens the template's dialog, everything else is as before; it also adds
About to the win31 Help menu). The About picture is HOCOLOR.DLL's own (a whole .BMP, resource 1000, 383 x 236): `assets/skins/dos/sprites/w1000.png`,
written by `tools/extract/win31-art.py` (run it after `tools/extract/dos.py`, which rewrites the manifest). Words: `js/ui-text.js` (three new rows).

**Measured, and built to it.** Dialog units to pixels by the System font's base units, 8 x 16 (x * 2, y * 2): Battle Speed's 134 x 87 du is a 268 x 174
client, its scroll bar (23, 27, 74, 9) at (46, 54), 148 x 18. Frame: a black line and four navy pixels around the client; with a title: black, three navy, a
white row, the 18-pixel caption (control-menu box 18 x 18 and its black line; the title centred right of it), a black line; the caption's white line runs down
both its sides. Push button: black edge with its corner pixel cut, two pixels of white and of shade; the default one a two-pixel black edge. Check box 13 x 13,
centred, its text 19 pixels in. Scroll bar: 17-pixel arrows and thumb with their black edges, thumb at 16 + MulDiv(pos - min, length - 49, max - min);
Battle Speed's bar has **56 steps and opens 12 from Fast** (counted in the running program). The About picture is painted one pixel in (at 1, 0).
Compared pixel by pixel (scratch `cmp.py`, the remake at --wu 1 and 2 against the captures): About's frame, caption and control-menu box match the VGA capture
to the pixel; its picture matches the 256-colour capture to the pixel (100 %); Battle Speed's frame, scroll bar, check box and button geometry match the VGA
capture except the text, the thumb (another value) and three pixels at each end of a button's bevel. What differs everywhere is the **font**: the System font
(VGASYS.FON) is Microsoft's and is not in the repo; the renderer uses the win31 look's MS Sans Serif / Arial at 13/16 px.

**The renderer covers** static text (left, centre, right, wrapping or not), owner-painted statics (a canvas the dialog paints), push and default push buttons,
check boxes, radio buttons, group boxes, edit fields, list boxes, horizontal and vertical scroll bars, a combo box (a drop-down list), hidden and disabled
controls, Return as IDOK, a scale of 1 or 2 CSS pixels per Windows pixel (less on a small phone). **Checked against captures:** frame, caption, static, push
button, default button (Startup's Open Game), check box, horizontal scroll bar; in chunk 1 radio, edit, list box, black frame (the
bold words fixed). **Built, not yet checked:** group box, vertical scroll bar, drop-down combo box (their first chunk captures and fixes them). (Since chunk 1 the
scale is the screen's, the frame unit --u, not 1 or 2.) **Cannot yet:** the System font; the bevel's stepped ends; focus rectangles as Windows draws
them; icons (STATIC SS_ICON); owner-drawn buttons (Create New Galaxy's pictures, the queue's ship cells) beyond a canvas the dialog paints itself; the
dialog's own position (the remake centres it; the program puts Battle Speed at (152, 141) on the screen); the 256-colour palette's pale captions; tab order
and mnemonics beyond the browser's; the Help menu's About shows only when the look is chosen before the page loads (the skin builds its menus once).

**Cost of one dialog after the foundation:** About and Battle Speed are 12 and 14 lines in `dialogs.js` and one line each in `hook.js`' ITEMS; with a capture
to compare, about a quarter of an hour each, most of it the comparison. A dialog with owner-drawn controls or lists costs more (the painting is the DOS
skin's, reused: its `*Dos` functions already draw most of the pictures and rows).

**Checks with this:** `test.js dos --digest` 10b0cd70aba2d434, notes-check, human-play, ui-lang-audit dos, skin-rules-check (dos) as before; real-play with
`--os=win31` (new option; it also opens About and Battle Speed from the menus and closes them): both dialogs open, are looked at and close at phone-l and
desktop; the win31 look's other failures (menus covered by the Organize Fleets and battle "Skip" windows, a fleet drag at phone-l) were there before this
(the same run on the previous commit fails more).

## The main window (chunk 1, part A, November 2026)

**Measured** on `win20-orig-{vga16,s3-256}-main.png` and read in the decompile (the Window menu's Clean Up Windows routine, which also places the windows at the
start, from the screen size and SM_CYCAPTION, SM_CXFRAME, SM_CYFRAME): on the 640 x 480 screen the main window is 0, 0 to 640, 356 (480 - 96 - caption - 2 frames);
Tech Spending 0, 356, 228 x 120 (a one-pixel frame); Reports 382, 356 to 640, 480 (a sizing frame); the desktop between them (16 colours #c0c0c0, 256 the workspace grey).
The main window: a sizing frame of four, an 18-row caption (control-menu box, title, minimize and maximize), the 18-row menu bar (WINHO's MENU 1), its client 632 x 310 at
4, 42: the panes 240 wide, their last column black (planet 89 rows, fleets 90, totals 46, players and budget 85) and the map 375 x 293 with Windows' scroll bars
(17 across, 15-pixel boxes and thumb at 17 + (L - 49) * v / max), the corner white. **The Windows build's panes are the DOS program's** (the same bar charts at the same
places: rule, ticks every 5, bars 18 wide 9 apart) **in another font**: MS Sans Serif 8 (capitals 8, lines 14 apart) and the planet's name in the bold System font, so
the rows are 14 apart where DOS has 10 or 12, the fleet list's rows 14 (the chosen one 15 high), the scroll bars Windows'; the ticks one pixel; the bar names 12 below
the bars and the technologies' second row 14 lower. In 16 colours the bars are 0,0,170 (terraform, mine), 170,85,170 (ships, technologies) and the budget's 0,170,85;
in 256 the DOS colours (the budget's 48,207,0). The End Turn picture sits at 3, 2 in the map.

**Built** (`js/skins/dos/ui.js`, `js/skins/dos/win31/frame.js`): with the win31 look the DOS skin's frame is on (`frameOn` is the dos or the win31 look; `winOn` the
win31 one) in the Windows layout: the panes drawn by the DOS skin's functions with the Windows geometry (tables PGEO, FGEO and the Windows branches), the map's
scroll bars and the panes' bars Windows' (`wBar`), Tech Spending and Reports as their own windows (Reports lists the turn's reports, as the DOS Reports window
does; a click acts on one). The window last pressed on has the active caption; the remake starts with the main one active (the capture had Reports active, the
last window the program opened). **One scale:** the frame's unit --u fits the 640 x 480 screen to the browser window; the template dialogs (dialog.js) open
at the same unit, as the DOS skin's own windows already do; a dialog no longer dims the screen. Stand-in font: Arial at 11 px, narrowed to 92 % (MS Sans Serif's
widths). Not done: the Help menu only when the look is chosen before the page loads (as before); the logo menu where Windows has Help; the dialogs are centred
(the program puts Battle Speed at 152, 141); the remake's own windows (Preferences ...) keep their CSS size.

**real-play** (`--skin=dos --rules=dos --os=win31`): before, 0 of 2 runs passed at phone-l and desktop (menus covered by the Organize Fleets and battle
windows, the fleet drag at phone-l); now phone-l, pad, desktop and 4k pass, as the dos look does.

## Chunk 1: the Start dialogs (November 2026)

**Captured** (private `audit/win-2.0/captures/win20-orig-vga16-*.png`, new): File Open (`fileopen-empty`, `fileopen-new`: the same window names a new galaxy,
`fileopen`: a saved file, `fileopen-sel`: chosen), Player Entry (`playerentry-name`: OK enabled by a name, Info... dimmed in a new game; `playerentry-open`: Info...
enabled when opening a game), GameInfo (`gameinfo`), Build Ships (`build-dev`, `build-prod`: the cost line). Delete MILKYWAY.HO! after (done).

**Built** (`js/skins/dos/win31/dialogs.js`; looked at beside the captures at one Windows pixel per CSS pixel):
- **32 STARTUP** on the title page, in the DOS look's frame there (`ui.js` startupDos hands over): picture 1002 (the DOS skin's d1002: HOCOLOR's 1000-series
  pictures 1002, 3500-3550, 500, 501, 5030 are byte-for-byte the DOS ones; End Turn 5000/5001 differ only in a few colours), the licence lines, Open Game / New Game /
  Cancel, the logo (d9999) centred in control 500 (measured: 6, 1 in).
- **12 FILEOPEN** for File, Open Game… and Startup's Open Game: the remake's saved games (its slots for the ruleset and the game in progress) named
  `<galaxy>.ho!`; no folders (Directories empty, the directory "this browser").
- **11 CREATEGALAXY, 25 PLAYERENTRY, 21 NEWPLAYER**: the New Game sequence inside the remake's New game window (`ui.js` createGalaxyDos hands over; the
  form keeps the choices; "Remake options…" shows the rest as in the DOS look). **Create New Galaxy's horizontal dialog unit is not the System font's**: the
  window is 617 wide for 246 units and its frames sit at 42, 286, 599 (9.87 pixels per 4 units; the vertical is 16 per 8 as everywhere): built with that unit.
  Its picture buttons: the DOS icons 3020-3050 at the middle, 3 down, the name under them (baseline 47), the chosen one green (0,170,85; 256 colours 0,130,0).
  Player Entry's name is a CBS_SIMPLE combo box (drawn as its field), its password field is not ES_PASSWORD (the letters show), OK is dimmed until a name is typed.
- **13 GAMEINFO** (and the DOS look's GameInfoDlgBox) from the Window menu: the sentence as GAMEINFODLGPROC builds it ("This is a %s, %s, %s galaxy with %d %s
  and %s.\n\nThe current year is %d.": size, density, style; "human(s)"; "N <intelligence> computer player(s)" or "no computer players"), the humans listed,
  picture 3520 at 17, 23 in its control (measured).

**List box and edit field checked** on the File Open capture: rows 16 apart, the chosen row navy across the list, the words in the bold System font (the
renderer drew lists and fields in normal weight: fixed). The renderer also gained: a picture in any control (Startup's logo frame), black frames, CBS_SIMPLE
combo boxes, a per-dialog horizontal unit (`baseX`), `HOWIN31.build` (a dialog held in the page).

**The Build Ships cost line** (DOS `FUN_b000_be04` / `b9f6`; Windows BLDSHIP draws the same): "$cost (D)" while no ship of the type has been built
(the development cost: a new Fighter type "$4,000 (D)"), "$cost (P)" after (the production cost: the starting Scout "$1,960 (P)"). The DOS look's queue pane writes
it now (`ui.js` buildDos); chunk 3's BLDSHIP writes it below the picture at the left, "n% Done" at the right.

**Not done:** 14 LICENSEE and 28 REGISTER (chunk 2); the dialogs' own positions (centred; the program's are not the template's plain offsets: File Open at 8, 66,
Battle Speed 152, 141, GameInfo over Player Entry); a double click on a GameInfo name (fills Player Entry's name in the program); the remake's New game form
opens on its own default look (DOS) rather than the one in use, as before.

**Cost** (for chunks 3-5): Part A (the main window) was most of this session; after it, a template dialog with a capture took 15-30 minutes (GameInfo,
File Open, Startup), the three-window New Game sequence about an hour (the owner-drawn cells and Create New Galaxy's own dialog unit had to be measured).
Captures in the running program cost about 2 minutes each with `w31.py` (keys work where the cursor finder does not: over a picture).

## Chunk 3: Ships (November 2026)

**Captured** (private `audit/win-2.0/captures/win20-orig-vga16-*.png`, new): `build-empty`, `build-two` (two kinds queued), `build-remove` (a queue cell
clicked), `build-colony` (the second kind moved up), `newship` (Scout), `newship-class` (the Class list open), `newship-fighter`, `newship-sat`, `shiptype`,
`nametype`, `orgfleets`, `orgfleets-group` (with chunk 1's `build-dev`, `build-prod`). Name a Star needs a won game: not captured.

**The ship pictures.** HOCOLOR.DLL's 228 ship parts (12100-12926) are byte for byte the DOS program's (the DOS skin's d12100-d12926, compared pixel by pixel), so
they are reused. FUN_10f0_0066 draws a ship as three parts side by side (engine 12100 + Range + Speed - 8, hull 12198 + Shields or 12250 for a colony pod, nose
12350 + Weapons - 1; a satellite 12401 + Weapons - 1 in the middle part; the two special ships), big (81 x 76 a part) or small (40 x 40, ids + 500): `dialogs.js
W.shipPic`. The 16-colour screen shows them in its 16 colours; the remake in their own.

**Some windows are sized by the program, not by the System font's units** (measured): Build Ships' client is 524 x 332 for 258 x 160 units (every control where
8.132 x 16.6 units put it, truncated; its list 367, 34, 142 x 218); List Ship Types keeps the units but lengthens its list to four whole rows of 54 (19, 13,
140 x 218) and moves everything from 99 units down 11 pixels (client 448 x 337); Organize Fleets 452 x 316 for 223 x 151 (8.11 x 16.74). Create New Ship Type
and Rename are at the System font's units. The renderer gained `baseY`, `floor`, `rects`, `client`, `moveBelow`.

**Built** (`js/skins/dos/win31/dialogs.js`; each looked at beside its capture at one Windows pixel per CSS pixel):
- **9 BLDSHIP** (Ships, Build Ships at ...; the remake's Build): owner-drawn list of types (rows of 54: small picture, caption in MS Sans Serif; chosen black), a
  click queues one; three queue cells (121 x 55 framed, "one Patton (2/2) Fighter" / "2 Patton (2/2) Fighters", a caption too wide in the smaller font); a click
  on a cell takes one ship away (captured) and unchooses the list; the big picture of the first kind with the part not built grey (FUN_10e8_18a8: PatBlt ROP
  0xFA0089 from the right over (100 - done) %; in 16 colours each colour turns white or dark grey: a table of the 134 colours measured, the nearest for the
  rest); the cost line and "n% Done", blank with nothing queued. OK sets the queue, Cancel leaves it.
- **22 NEWSHIP** (Ctrl+K): name field, five levels "v / max" with scroll bars (a one-value bar keeps its thumb at the start: captured), Name It For Me, the big
  picture in the white frame, Class drop-down (the combo box's own 17-pixel button now drawn, measured), costs, Cancel, OK dimmed until named (a dimmed default
  button loses its heavy edge: captured). A Satellite's Range "0 / 0". **2 Jan 2027 (Jake):** the program leaves a bar that can't move looking live; the patch (`stuckBars`, `docs/fixes.md`) greys its words and bar as Windows 3.1 draws them, checked pixel for pixel
  against the program with those controls switched off (private repo `audit/win-2.0/windows-2027-01-01/greyed-bars.png`). Put right the same day: Ctrl+K opened the DOS window in this look (the key read the menus without the Windows windows, since this look had them), and a dialog's
  bar, 18 pixels high, has a second black line under its arrows, whose boxes are 17 at most.
- **31 SHIPTYPE**: the list (owner-drawn, a scroll bar past four), the chosen type's picture and numbers, Scrap This Type, Rename (opens 20), OK.
- **20 NAMETYPE**: the sentence, the field, Name It, Cancel, OK dimmed while empty; back to List Ship Types.
- **19 NAMESTAR** (when the player has won): from the template at the System font's units, in the remake's Name a Star form (T.nameStarLayout): the ruleset's
  words, picture 3500 (74 x 74, the frame's size), "New Star Name:", the field, OK. Not captured.
- **24 ORGFLEETS** (Ctrl+O): the words, the frame of piles (one a row, 45 apart; the number right-aligned at 35, the small picture at 16), Group All, Divide All,
  Cancel, OK. Moves by drag or, for touch, a tap on a pile and on another (Shift: the whole pile); more than four piles in columns (not captured: the remake's).

**Not done:** ~~the 256-colour pattern for the unbuilt part (bitmap 0x22ce, not captured)~~ (captured and built 22 Dec 2026: every second pixel white, the others in their
colours; with it, a hull's gaps in the small pictures show the cell's white, as in the captures in 16 and 256 colours, where the remake drew them black); the pictures in 16 colours; Name a Star and more than four piles not
captured; the dialogs centred, not at the program's places.

**Cost:** the six dialogs with their captures took most of one session; Build Ships (the program's own sizing, the grey table) about half of it. Captures in the
running program: a new game, Create New Ship Type, List Ship Types, Rename, Build Ships, Organize Fleets, two turns: about 20 minutes.

## Chunk 4: Lists (November 2026)

**Captured** (private `audit/win-2.0/captures/win20-orig-vga16-*.png`, new; a Large galaxy with 19 Dumb computers, auto-played to 2140): `fleets` (2000), `fleets-sel`,
`fleets-marooned` (2140: marooned fleets where they stand, not last), `fleets-hyper` (Go To Fleet on a fleet in flight: the alert), `stars` (2000), `stars-2140`,
`stars-sel`, `compare-2000`, `compare` (2140, the chart), `skills` and `skills-scrolled` (20 players: the vertical scroll bar).

**The list box, measured** (renderer fixed, so File Open's and GameInfo's lists change too): a list box with WS_BORDER has its border outside the template's
rectangle (one pixel each side) and, without LBS_NOINTEGRALHEIGHT, is cut to whole rows of its font: File Open's lists, 130 x 154 in the template, are 132 x
146; List of All Fleets' 510 x 258 at (30, 32) is 512 x 258 at (29, 31). A list given the fixed-pitch System font (SYSTEM_FIXED_FONT, 8 x 15, strokes two pixels
wide: WM_SETFONT) has rows of 15 and is cut again (257 high). The vertical scroll bar (WS_VSCROLL) shows only when the rows do not fit (no
LBS_DISABLENOSCROLL), 17 wide over the list's right edge, from its top edge to its bottom edge; checked on Show Skills scrolled to the end (thumb at the
formula's place). **Captions:** the control-menu box only with WS_SYSMENU (List of All Fleets, List of All Explored Stars, Show Skills and Create New Galaxy have
none: the title centred across; Create New Galaxy was drawn with one before). Not drawn: the chosen row's dotted focus frame; the focused push button's heavy edge.

**Built** (`js/skins/dos/win31/dialogs.js`; each looked at beside its capture at one Windows pixel per CSS pixel; wired through `ui.js` W31WIN):
- **15 LISTFLEETS** (LISTFLEETSDLGPROC): the caption "Spaceward Ho!", the player's fleets but satellites in the fleets' order, the four sentences (the fleet
  as "one Eagle (1/1) Scout": the DOS look's rows now say so too, as `v20dos-orig-fleets.png` does; they said "one Scout"), nothing chosen, Go To Fleet dimmed
  until a row is chosen, a double click is Go To Fleet. **The original's bug, kept:** Go To Fleet tests "in hyperspace" on the fleet at the chosen row's place
  among ALL the player's fleets, satellites counted (the list skips them; the 1993 patch keeps it).
- **17 LISTSTARS** (LISTSTARSDLGPROC, FUN_1070_0033): the fixed-pitch rows (name to 8, temperature to 18, gravity to 28, metal to 37; the rules' `cols.win`, the
  classic list's order, now `exploredText` in `js/skins/classic/ui.js`), Go To Star dimmed until chosen, double click.
- **10 COMPPLAYERS**: the title, the chart painted in the client (axes on the hidden frame 101's left and bottom edges, 76, 34 to 505, 258; one-pixel ticks at Best,
  Average, Worst and every 43 for the nine columns; the words in the small font; the picture 16 left of each tick, down by place x trunc(192 / (players - 1))),
  Show Skills (dimmed in 2000; else it has the focus at the opening, captured), OK.
- **16 LISTSKILLS**: its own window over Compare Players at (12, 11) units of its client (measured), LBS_SORT (by name), the name padded to 18, the skill,
  the vertical scroll bar, "Computer Intelligence:" and the computers'. A computer's skill reads **Novice** (its skill field is never set: captured, 19 Dumb
  computers; the DOS look's Show Skills still shows the remake's starting skill, "Expert" for Dumb: not changed here, not captured in DOS).
- **29 REPORT** (FUN_10c0_0344: CreateDialog of the modeless Reports window, the one `frame.js` draws since part A; captured `reports`, three reports of 2140,
  with the main window's of 2000): the rows now as measured (the picture at the row's top left, the words 6 right of it, 4 down to the capitals, rows 32 high:
  they were 34, one pixel in and two lower), and the window's own vertical scroll bar when the rows do not fit (WS_VSCROLL: from the caption's black line to
  the frame's, 17 wide over the client's right edge; the words wrap 16 pixels sooner), a row a step; the browser's hidden scrolling before. Not checked: the
  program's scroll range (the capture had its thumb at the end; the remake's steps are the rows).

**real-play** (`--os=win31` also opens List All Fleets, List All Explored Stars and Compare Players and closes them with OK; with a ruleset whose list or chart is
not the DOS program's, its own window is closed with Escape): both looks pass at phone-l, pad, desktop and 4k (48 of 48 runs each). A first run failed "the dialog did not close" in
the 4.0.5 ruleset: the Reports window's scroll bar sat in a box of the dialogs' class `.w31d`, which the check looks for; it is a `.w31sbw` now.

**Not done:** the focus as Windows shows it (a chosen row's dotted frame; the focused push button's heavy edge: Compare Players' Show Skills has the focus,
not drawn); the dialogs centred, not at the program's places (List of All Fleets at 24, 40; Show Skills is placed over Compare Players as the program places it);
the win31 look's menu keys are the DOS ones (the Windows menu says Compare Players Ctrl+M, captured; the skin shows Ctrl+Y); the DOS look's Show Skills
gives computers their starting skill (see above).

**Cost:** the captures (a new 20-player game auto-played to 2140) about 20 minutes; the four list dialogs and the renderer's list box most of the session;
Reports about half an hour; each run of the checks about 40 minutes (real-play the most).

## Chunk 5a: Licence, small boxes, one scale for every window (November 2026)

**One scale for every window (Jake: "Our windows should match the scale of the game").** The remake's own windows (Preferences, How to play, the online and
account windows, the New game window with another ruleset ...: every `.win` in the modal layer that is not the program's) kept their CSS size beside the program's
windows, in both looks (the DOS look too). Now (`js/skins/dos/style.css`) they are zoomed by the frame's unit --u, so their CSS pixels are the 640 x 480 screen's
pixels, at most 624 x 464 of them, and what does not fit scrolls inside the window (How to play, the New game window); in the Windows 3.1 look in the chrome of the
program's dialogs (a black line and four of the caption's navy around a white client, the caption with its white line and the control-menu box, no minimize
or maximize) and the look's MS Sans Serif / Arial. Looked at at phone-l (u 0.8125), desktop (2) and 4k, 1x and 2x. Also fixed: How to play's tip line carried the
pointer's tip box class (`.tip`, fixed at the window's foot); the renderer's check boxes and radio buttons took the looks' `.box` panel padding (js/os/base.css),
16 pixels wide below one Windows pixel a CSS pixel (phone-l: the radio overlapped its words).

**The licensee is the signed-in player (Jake).** One helper, `licensee()` in `js/skins/dos/ui.js` (T.licensee; `HOWIN31.licence` in dialogs.js): the signed-in
account's display name (`HOCLOUD.user`, not anonymous, a name of its own: never the e-mail address `describe()` falls back to), else, while the account is not
back yet, the name this browser kept from it (`ho5.cloud.name`, unless an e-mail address), else the name last typed at New Game (`ho5.name`); the organisation
typed in the licence window (`ho5.w31.org`). Every "Licensed to:" uses it (About and Startup in both looks, LICENSEE): three lines as the program writes them
(name, organisation, "Spaceward Ho! Version 2.0"). Nothing is sent anywhere.

**14 LICENSEE** (LICENSEEDLGPROC; captured with THE_HO!.PRF moved away: `win20-orig-vga16-licensee`, `-licensee-name`, `-licensee-yes`): the program opens it at the
start, before Startup, when no licensee is kept or the warranty question was answered No (`DAT_5bac` 1: it asks again at every start), centred on the screen
(FUN_1108_0a3b). Name and Organization (80 letters, EM_LIMITTEXT), Yes / No / No, but I will (No when there is no name), Cancel (ends the program), OK (dimmed
until a name is typed: captured). In the remake: on the title page with the Windows look, when the licensee has no name or the kept answer is No; OK keeps the
name as the name last typed, the organisation and the answer (this browser only) and goes on to Startup; Cancel leaves the title page without Startup.
Compared at one Windows pixel per CSS pixel (scratch `cmp-licensee.png`): frame, caption, fields, radios and buttons where the capture has them; the font differs.

**28 REGISTER, not built.** It is the copy protection ("Please open your manual and turn to page %d, go to line %d, and enter word %d from that line.", three
tries, then the program ends; REGISTERDLGPROC), asked when the PRF's check of WINHO.EXE (a CRC, FUN_1028_0182) fails, from FUN_1050_186f when a value of the
game reaches 2500 (not reached in the emulator: not captured). Its answers are a table of the manual's words in the program; the remake asks no copy protection
in any skin (the Amiga skin's is not shown either: docs/amiga-21.md), so there is nothing to wire it to.

**6 AUTOPLAY** (Options, Auto Play…; AUTOPLAYDLGPROC, read in the disassembly: the radios by the player's mode, 3 "Have computer play for me.", 2 "Just mark me
done every turn.", else "I'll play my own turns, thank you."; the scroll bar SetScrollRange 0 to 15 at the preference / 60; OK the only way out; captured
`win20-orig-vga16-autoplay`, 2 seconds): wired as the DOS look's window (js/skins/dos/ui.js autoPlayDos: opens on "I'll play my own turns", OK with another mode starts the
auto play every n seconds). **26 POLLSPEED** (Options, Set Polling Time…, which the Windows program has enabled, captured: the win31 look's item is enabled now,
the DOS look's stays dimmed as its program's; POLLSPEEDDLGPROC: SetScrollRange 1 to 30, at the preference / 60, 8; captured `win20-orig-vga16-pollspeed`): keeps the
Preferences window's polling time (`Prefs.poll`; nothing in the remake polls). Both compared at one Windows pixel per CSS pixel (scratch `cmp-autoplay.png`,
`cmp-pollspeed.png`): every control where the capture has it, the thumbs at the same place; the font differs; the focused radio's dotted frame is not drawn.

**4 ALERT_LLPIC: every alert of the Windows look** (`HOWIN31.alert`, called by the DOS look's `alertDos` with the Windows look, so T.alertBox, T.confirm, T.alert and the
DOS look's own alerts all come here). The program's ALERT resources (3010-5090) are a kind (1 ALERT_LLPIC, 2 ALERT_CPIC, 3 ALERT_NOPIC), their button words and the text;
FUN_1108_01fc picks the template. ALERTPICDLGPROC (disassembled: the jump tables Ghidra could not follow, scratch `ne.py`) formats the text into static 100, grows the
window by what DrawText (DT_CALCRECT | DT_WORDBREAK) needs and centres it on the screen, makes each button (the longest word's letters, "&" counted, + 4) x 8 wide and at
least the font's height + 8 high, 16 apart, the rightmost (201, the last of the resource's words, the default) at the middle between the picture's right edge and the
window's, and hides the unused ones. Measured on three captures (`fleets-hyper`, chunk 4, two lines; new: `alert-fuel`, five, and `alert-wait`, four, two buttons "Wait" and "Continue", Continue
the rightmost with the focus): client 421 wide, 128 + 16 a line - 18 + 4 high, a pixel more when the words have a blank line, the buttons at the height without that pixel - 68, the mascot (HOCOLOR 3520 = the DOS skin's d3520) at 16, height - 87, the buttons 28 high, OK at 218, Wait and Continue at 132 and 255. With two buttons the leftmost (the first word, the safe one: Wait, Cancel) has the default button's heavy edge and takes Return, the rightmost the focus (captured). Compared
(scratch `cmp-alert-fuel.png`): frame, picture, button where the capture has them, the font differs, and the button's underlined access letter and focus frame are not
drawn. The remake's alerts keep their words and buttons (the DOS look's); the default button goes rightmost. **Not built:** kind 2 (ALERT_CPIC: the won and lost boxes,
not captured), kind 3 (ALERT_NOPIC: event messages the remake shows as reports, not captured) and #2 ALERTBOX (its caller not found, not captured).

**33 STATUS** (FUN_1100_05b4, modeless, while End Turn works the turn out and while a new galaxy is written; too quick for a screenshot in a small game: captured by
grabbing the X screen 130 times a second during a 20-player Humongous game's End Turn, `win20-orig-vga16-status`, `-status-bar` ("Pass 1 for Player 11...", the bar
50 of 254 pixels), `-status-write` ("Writing Game File...", 228)): the step (the program's strings 48-53) and its bar (static 101, painted: a black frame, the 16
colours' green). In the remake (T.turnProgress, the Mac 1.2 skin's hook) every step shows 40 ms, the bar at step / steps (the program's own fraction not worked
out). **23 NOTIFY1** (NOTIFYDLGPROC, FUN_1008_0788: "Closing Game..." while the game file closes; captured the same way, `win20-orig-vga16-closing`): WS_DLGFRAME
with no caption, a black line, four of navy and a black line round a 224 x 44 client (measured; the renderer's frame and an inner line), the words centred: in the
DOS look's Closing Game window's place (T.closingGame, a second). Both compared (scratch `cmp-status.png`, `cmp-closing.png`): frame, caption, words' and bar's places.

**Chunk 1's and 4's leftovers.** The Help menu still shows only when the look was chosen before the page loaded: laying it out always and hiding it in the DOS look (tried,
b18fc28) hid the remake's own commands with it (they go at the end of the last menu: real-play found no Preferences in the DOS look at every size); undone. It needs
the menus rebuilt when the look changes (js/skins/classic/ui.js setupMenus runs once). The Windows look's menus show and take the Windows program's keys where they differ from the DOS program's (WINHO.EXE's MENU 1): Compare Players
Ctrl+M (the DOS look Ctrl+Y), Zoom In Ctrl+=, Zoom Out Ctrl+- (the DOS look + and -); not shown: Alt+2 (Report Window) and Ctrl+/ (End Turn & Switch Players), on
classic items the layout borrows. Not done: the underlined access letters and the focus as Windows draws it (the alerts' "&OK" and the focused button's dotted frame,
captured, are not drawn); a GameInfo double click filling Player Entry's name (the remake opens GameInfo only from the Window menu: Player Entry's Info... is dimmed
in a new game, as captured, and the remake has no Player Entry when a game is opened); the dialogs' own positions (centred: the alerts and the licence window are
centred by the program too, FUN_1108_0a3b; Status and Closing Game sit where their templates put them over the main window, not worked out).

(Commit 1b77792, the licence window, also carries the main Claude's closer zoom with modern conveniences for the DOS, Amiga and iOS skins: DZM / dzs() in
js/skins/dos/ui.js, ZOOMS_MODERN / zooms() in js/skins/amiga/ui.js, the "modern ? 2 : 1" limit in js/skins/ios/ui.js; it was in the tree when that commit was made.)

## Chunk 5b: Send Message, the battle window, Tech Spending (November 2026)

**30 SENDMSG** (Galaxy, Send Message…; captured with the DOS save of the Milky Way game opened in the Windows program, `win20-orig-vga16-sendmsg{,-what,-about,-which,-send}`): the program sizes it itself
(559 x 333 outside, a 549 x 323 client): "Send Message:", the step's question, "To:" and "Content:" right-aligned, the left list (80 x 211: one picture 32 x 32 with its word under it per
choice made, 48 apart; choosing one goes back to that step) and the choices (310 x 211: five columns of 57, rows of 48, the first choice with the focus's dotted frame), Cancel and Send (dimmed
until the fourth step; the question goes blank then). `HOWIN31.dialogs.sendMsg` (js/skins/dos/win31/dialogs.js), wired as the DOS look's chatDos (rs.cannedChat, H.sendCanned), the
DOS skin's pictures. Compared at one Windows pixel per CSS pixel (scratch `cmp-sendmsg.png`): frame, lists, cells, pictures, words and buttons at the capture's places; the font differs. Not done: the
star pictures of the fourth step (the capture shows a planet picture by the star's owner and state; the DOS look shows words only, as before), the pressed look of a cell.

**The battle window's keys, tried in the running program (1 Jan 2027, private repo `audit/win-2.0/battle-keys-2027-01-01/`):** Return, Escape and Space each skip to the result, and each closes it there; another key (F9) does nothing. The remake's were already so (`battleKeys`, js/skins/dos/ui.js).

**7 BATTLE** (Ships, Review Battle at …; `win20-orig-vga16-battle-{skip,mid,done}`): template 7 is a 446 x 358 client (456 x 368 with the frame) with one default button (Skip while the shots are
fired, OK after) at 198, 316, 48 x 28, and the program places it by the template's x, y (19, 12 units: the frame's top left at 32, 19 on the 640 x 480 screen), not centred: it covers the
menu bar except Help, as the program's modal window does (the Skip / OK button is the only way out; the remake closes it as the DOS look's). In the remake (`battleDos`, js/skins/dos/ui.js)
the Windows look draws the same canvas as the DOS look's in that window: the words in the Windows fonts (bold 13 and 11), the pictures 3 to 5 left and everything 9 up (measured against
the capture with band positions: faces and ships at the capture's pixel, title, result, mascot and Round line within 2), the button the renderer's. Compared with `cmp-battle.png`
(a different battle: the groups differ, the layout is the same).

**18 MODELESS** is the Tech Spending window (FUN_10f8_01f0: CreateDialog "MODELESS", "Error creating tech window", called at start with the Reports window's FUN_10c0_0344): the main window's
Tech Spending pane `frame.js` has drawn since chunk 1; compared again with the capture (`cmp-modeless.png`): the same.

**The main window made bigger, tried in the running program (2 Jan 2027, private repo `audit/win-2.0/windows-2027-01-01/main-maximized.png`):** the players and the budget, their scroll bars and the bars' rule run down to the window's bottom edge, with as many whole rows as fit; the panes above keep their heights. The remake left that space white (Jake). Done the same day, in the DOS look's bigger screen too (the modern convenience: DOS has one size); the players' list shows whole rows and scrolls, and a list's arrow moves a row at every scale.

**The Window menu, tried in the running program (1 Jan 2027, private repo `audit/win-2.0/windows-2027-01-01/`):** Tech Spending Window (Alt+1) and Report Window (Alt+2) are switches, with no tick. A window on the screen
is put away and the main window is active; one put away comes back, active. It stays away over End Turn. Clean Up Windows is never dimmed in a game; it puts the map back on the selected star and brings no window back.
Each window has a control menu: Tech Spending's has Move and Close (Alt+F4), Reports' has Restore, Move, Size, Minimize, Maximize, Close and Switch To..., with Restore, Minimize and Maximize dimmed; Close puts the window away.
The remake did none of it (Alt+1 and Alt+2 nothing, Report Window opened the DOS look's teal box, Clean Up dimmed): built the same day (`toggle` and `popMenu`, `js/skins/dos/win31/frame.js`). Move, Size and Switch To do nothing,
as in the main window's menu. Kept different: with the Reports window active the program's main menu does not answer Alt and a letter until the main window is pressed on; the remake's does.

**27 PRTDLG, not built** (the box was captured 17 Dec 2026, and Page Setup… and Print Map… are in the remake's win31 File menu since, with the program's no-printer alert: `docs/status-win31.md` item 2; the rest is as it was then). The File menu of the Windows program has Page Setup… and Print Map… (Ctrl+P); the remake's win31 File menu has neither (the DOS look has no printing; the remake prints
nothing). With no printer installed the program shows a message box, "Unable to create printer device context" (`win20-orig-vga16-print-noprinter`); with a printer driver put in (HPPCL.DRV and
UNIDRV.DLL expanded from the install disks, a LaserJet on LPT1) the Print Manager says the printer is offline; the "Printing" box itself did not show in either, so it is not captured. The tree was
put back as it was. **3 ALERT_CPIC, 5 ALERT_NOPIC, 2 ALERTBOX:** need a won or lost game or an event message in the emulator: not captured, not built (then; the first and the third have been built since, the second is never raised: `docs/status-win31.md`).

### The chunk plan (the other 31, about five a session)

Each chunk: capture each dialog in the running original (`emulators/dosbox-win31`), add it to `dialogs.js` and `hook.js` ITEMS, compare, look at the shots.
"DOS" names the DOS skin's window for the same thing (`js/skins/dos/ui.js`), whose game wiring and pictures a chunk reuses.

1. **Start:** 11 CREATEGALAXY (owner-drawn pictures, a scroll bar; DOS `createGalaxyDos`), 12 FILEOPEN (edit, two list boxes; `FUN_1058_017e`; the remake's
   saved games), 13 GAMEINFO, 21 NEWPLAYER (radios; the DOS skin has none: the classic New Game), 25 PLAYERENTRY, 32 STARTUP (owner-drawn picture: HOCOLOR
   1002). Needs: list box and edit checked against captures (first to use them); the Startup and New Galaxy pictures extracted (win31-art.py).
2. **Licence and registration:** 14 LICENSEE (radios, edits), 28 REGISTER (the password box). Small; can join chunk 1 or 5.
3. **Ships (done, above):** 9 BLDSHIP (list box, owner-drawn queue cells; DOS `buildDos`), 22 NEWSHIP (29 controls, scroll bars; DOS `newTypeDos`), 31 SHIPTYPE (DOS
   `shipTypesDos`), 20 NAMETYPE and 19 NAMESTAR (DOS `renameDos`), 24 ORGFLEETS (DOS `organizeDos`). Needs: owner-drawn ship pictures from HOCOLOR.
4. **Lists (done, above):** 15 LISTFLEETS (DOS `fleetsDos`), 17 LISTSTARS (DOS `starsDos`), 10 COMPPLAYERS and 16 LISTSKILLS (`FUN_1078_039c`; DOS `compareDos`, `skillsDos`),
   29 REPORT (`FUN_10c0_0344`; DOS `reportsDos`). Needs: list box (chunk 1), vertical scroll bar checked.
5. **Small boxes:** 6 AUTOPLAY (`FUN_10a0_02c7`; radios, scroll bar; DOS `autoPlayDos`), 26 POLLSPEED (`FUN_10a0_03e8`), 2 ALERTBOX and 3-5 ALERT_* (icon,
   `FUN_1108_01fc`; DOS `alertDos`), 23 NOTIFY1, 33 STATUS (`FUN_1100_05b4`), 27 PRTDLG (printing: nothing to print in a browser, its place noted), 18 MODELESS
   (`FUN_10f8_01f0`), 7 BATTLE (the battle window's Skip; DOS `battleDos`), 30 SENDMSG (32 controls; DOS `chatDos`). Needs: radios and icons checked.
   Probably two sessions (alerts and boxes; battle and messages).

## Chunk 5b leftovers (November 2026)

**Access letters.** The Windows program's words carry "&" only in a few places (the private repo's extracted/win-2.0/resources: dialogs.txt has only FILEOPEN's "&Directories" and "&Files"; strings.txt the alerts' "&Yes", "&No", "&OK", "&Cancel"; menus.txt every menu and item). The renderer (`acc` in js/skins/dos/win31/dialog.js) draws "&X" with the X underlined and keeps it in `data-acc`; Alt+letter presses the button, ticks a box, or (a label's letter) moves the focus to the control after it. The alerts' buttons take the first letter of their word (captured: the wait alert's Wait and Continue). The menu bar and the items: `WIN_HOT` in js/skins/dos/ui.js (the DOS table, with the Windows program's different letters), underlined instead of the DOS look's red; the bar's first letters by `::first-letter` (js/skins/dos/style.css); Alt+letter opens a menu, a letter in an open menu presses its item (not in the DOS look; Alt+1 and Alt+2, the Ctrl keys and the look's zoom keys untouched). Ours: scratch a1.png (menu), a2.png (File Open), a3c.png (wait alert); captures win20-orig-vga16-fleets.png, -alert-wait.png.
**Focus.** The focused button's dotted frame and the alert's heavy edge on the default were already drawn (the wait alert matches the capture); new: the chosen row's frame in a list that has the focus, 1 pixel yellow dots inside the row, measured in win20-orig-vga16-fleets-sel.png (ours: scratch a4c.png).
**Help menu.** `ho-os` (js/skins.js setOS) makes `setupMenus(true)` (js/skins/classic/ui.js) lay the menus out again with `T.menuLayoutNow()` (the skin's `menuLayout` getter is taken once, when the skin is installed: that is why b18fc28 could not follow a change); the Ho! menu is kept, the remake's own commands are at the end of the last menu (Help in the Windows look, Window in the DOS look). The Windows Help menu now appears and goes with the look.
**Status and Closing Game.** Closing Game's client is the template's 18, 28 dialog units (36, 56 pixels) from the main window's client corner (1, 42): its frame at 32, 93, as captured. Status: the capture's frame is at 224, 54 (client 229, 78 less the caption), two pixels right of what 113, 18 gives (222, 54); not explained (the program may move it), placed where the capture has it (`at` in `W.open`). Ours: scratch s1c.png, s2c.png.
**Double clicks.** The word lists (`plainList`) count two clicks within 500 ms on a row themselves (they redraw their rows on the first click); File Open's list uses it. Send Message's cells have no double click in the program.

**Follow-up (November 2026): greyed items, the Ships menu's letters, Status, the won and lost boxes.** *Greyed menu items* (captured, win20-orig-vga16-filemenu-grey.png): Windows draws the access letter of a greyed item underlined too (Save, Revert to Saved, End Turn & Switch Players), in the grey of the item; the Windows look now does (the DOS look's greyed items stay plain: the program reds only the enabled ones). Ours: scratch o1c.png beside the capture. *The Ships menu* (captured with a fleet selected and a star owned, win20-orig-vga16-shipsmenu.png): List Ship Types, Organize Ships, Build Ships at <star>, Scrap Current Fleet and "No Battles here..." have no underline; menus.txt's "&L", "&O", "&B", "&S", "He&re" never show, because the program sets those lines from its strings (354-361), which have no "&" ("Review Battle at %s..." (356) has none either: nothing to add to `WIN_HOT`, which keeps -1 for it). Create New Ship Type (N) and List All Fleets (F) keep theirs. The remake's Build Ships at line no longer gets the DOS look's first letter in the Windows look. Ours: scratch o2c.png. *Status position:* the capture's client is at x 229, y 78, 328 x 70 (164 x 35 units at 2 px: the size is exactly the template's), the main window's client corner is (1, 42): y is 42 + 18 x 2 = 78 as the template says, x is 1 + 113 x 2 = 227 plus 2. Nothing in the program moves it (STATUSDLGPROC and FUN_1100_05b4 have no MoveWindow or SetWindowPos; the parent is the main window, as for Report and Modeless); Closing Game (style WS_DLGFRAME, no caption) fits the plain offset, Status (WS_CAPTION and DS_MODALFRAME) does not. Not explained; kept at the capture's 224, 54. A new capture was not got: in a small galaxy (one computer player, 2000-2900) the turn is worked out too fast for the Status window to show in 130 frames a second. *The won and lost boxes (3 ALERT_CPIC) and the event alerts (5 ALERT_NOPIC), not captured.* The ALERT resources of kind 2 are 5040 ("Congratulations!  You have conquered the galaxy!", "&OK") and 5050 ("Unfortunately, you have been eliminated from the game...", "&Oh Well..."), kind 3 are 3090-3170 (a revolution, a metal offer, found metal, a fleet lost in hyperspace, a nova, Terraforming level, planets turned over, a destroyed star system, stolen technology; "&OK"). Seg 25's FUN_10c0_12de runs for each message of the player's list (FUN_10c0_116b, the message window's step) and shows 5040 for message type 1057 and 5050 for 1055 before the message window. Three games were played to the elimination (Smart computer opponent, smallest galaxy, 2000 to 2420, 2720 and 2080): the player list shows the player crossed out, Compare Players says "You were eliminated in 2420.", but the box never came (no stall of End Turn, frames of every turn looked at in the last game: no message of that type reaches the list). So the lost box is not shown for a single human beaten by computers (the remake's `rs.youLost` window is the DOS look's own business); the won box needs a win, not played (a game with no computer players is not won either: 50 turns). At year 2500 the copy protection (28 REGISTER) was asked once in a game (win20-orig-vga16-register.png, kept private): page 14, line 2, word 3, answered from the program's table.

## Chunk 5c: Jake's game (November 2026; captures win20-jake-vga16-*.png, a whole game won and another lost in the real program)

**3 ALERT_CPIC, the won and lost boxes** (win20-jake-vga16-won-galaxy.png, -lost-galaxy.png; ours: scratch k_won.png, k_lost.png, k_won2c.png at deviceScaleFactor 2, beside them). Measured: no caption, black, four navy, black round a client 258 x 277 (the template's 129 units wide; the height is not the template's 134), its frame corner at 168, 93 on the 640 x 480 screen; the words (bold, wrapped) at 12, 12; picture 149 x 151 at 54, 76; the button 112 x 28 at 72, 242 ("OK" / "Oh Well...", the O underlined: the access letter). Built as `W.youWon` (js/skins/dos/win31/dialogs.js), called from the DOS look's `youWonDos` when the Windows look is on, so it opens where the DOS look shows its won and lost boxes. Name a Star after it (template 19, "NOT CAPTURED" until now) compared with win20-jake-vga16-won-namestar.png: the frame's corner at 32, 74, the picture on black, the words wrapped where the capture wraps (our font is about 4 % narrower, so the words' box is 244 wide, not 254).
**When the lost box shows (Jake's lost game, shots 45 to 52).** It does show in the real program: the player's last colony ship was lost in a battle at Alshain (Round 10, the battle summary "Unfortunately, you lost the battle..." with OK, shot 49), then at once the box "Unfortunately, you have been eliminated from the game..." with "Oh Well..." (shots 50 to 52), then the report window's "You have just been eliminated from the game." and a note box with the same words (shot 53). The game was in the title bar "dead in MILKYMY in 2050". What differs from the three games the earlier agent lost, so no box: not known (those were lost without a battle to watch, or were not looked at in this order); the capture shows it comes in the turn the player is eliminated, after the battle the player watched (Review Announced Battles was on in Jake's game: Options menu, shot 8).
**5 ALERT_NOPIC:** no capture in Jake's set shows it (every alert there has the mascot: the fuel, wait, "Let 'em die" and the not-enough-fuel boxes are ALERT_LLPIC); not built.

**Windows-look menus as captured** (shots 7 to 11, 54, 59, 56; menus.txt). Menu bar File Options Ships Galaxy Window and Help at the right edge; the remake's "Ho! 2.0" button is hidden in the Windows look and its commands (the `ho` list in setupMenus) follow the remake's other own commands at the end of Help, after separators (`T.hoIntoLast`, js/skins/classic/ui.js; the DOS look unchanged). File: New..., Open..., Save..., Revert to Saved..., Close..., End Turn, End Turn & Switch Players (dimmed unless hot seat, Ctrl+/), Page Setup..., Print Map..., Exit (no "About Ho!" item: the program's About is in Help). Window: Tech Spending Window (Alt+1, no check mark), Report Window (Alt+2), separator, Clean Up Windows (dimmed: the remake's two windows have fixed places). Help: Help on Ho! (the remake's How to play; the F1 key is not wired, not shown), About Spaceward Ho!. Key text plain "Ctrl+S" and left aligned in a column (CSS grid), no wrapping (the Ships menu's "[Ctrl+K]" wrapped at 640 px). The ellipsis stays the remake's "…" (the program types "..."). Not changed: "I'll Update Turns" and Save/Revert are dimmed (the program shows I'll Update Turns checked and enabled, Save enabled; the remake saves by itself and has no turn polling). **Print:** Print Map... shows the program's own message when there is no printer (shot 67, "Unable to create printer device context", template 2 ALERTBOX built as `W.printAlert`, frame corner 141, 180, client 346 x 88, icon 32 x 32 at 19, 21, OK 39 x 28 at 150, 51); the DOS look prints nothing and has no Print item. Page Setup... is dimmed (its box was not captured). Not done: the system menu (shot 56).
**End Turn button** (main-endturn.png): the Windows look had the DOS look's picture in place (247, 44, 51 x 33, right place); now drawn as captured (light grey frame, cyan line, teal face, dark base, "End Turn" / "Ctrl+T" in two lines) in `frame.js`; it appears when the reports are read, as in the DOS look, and a click ends the turn (the existing `.clock`). Ours: scratch cmp_et.png.
**Byte alignment (the coordinator's rule).** Windows 3.1 byte-aligns dialog windows at 16 colours: the left edge of the window on a multiple of 8. Held for the placements built: Closing Game 32, Name a Star 32, the won box 168, Status 224 (the template's 222 snapped: `W.snap`, replaces the hard-coded 224). Does not hold for the message box of Print Map (frame at 141: a MessageBox the program sizes and centres itself, not a template dialog). The other dialogs are centred by the remake and were not re-checked.

## Battles from Jake's Windows 3.1 game (25 Nov 2026)

Jake's 33 captures (private repo `audit/win-2.0/captures/image0028-0060`, 16 colours) show the Windows program's battles drawn as the DOS program's: the bolts
coloured by the shooter's Weapons (in 16 colours: the DOS colours' nearest, the outer lines taking the inner side lines' colour: Weapons 2 red, olive,
olive; Weapons 6 yellow, green, green), the planet and satellites as one 40 x 40 picture with the population under it, your name beside your face. The
Windows look now draws them so (js/skins/dos/ui.js `win16`, `groupOne`; the kill's ovals too, in the palette's nearest colours: no kill caught in a
capture). The groups' words are drawn in the DOS look's Geneva 9 (they had been MS Sans Serif 11); the program's own face is smaller still (about 3.6
pixels a letter, Windows' Small Fonts, which the remake does not have): a kept difference. Also in the set, for later: the system menu (Restore, Move,
Size, Minimize, Maximize, Close, Switch To...) on the help and About windows (image0056, 0058), WinHelp's window (0055).

## 27 Nov 2026: whole screens beside Jake's captures (docs/status-win31.md)

Each screen loaded as it first appears (`tools/win31-compare.js`: 1280 x 960 halved, beside the capture), then each part at x3. The screen-by-screen
record, with the evidence for every line, is now `docs/status-win31.md`; what changed, and what this file said before:
- **Menus** in the System font (they were MS Sans Serif bold scaled to 13), "..." (the "…" kept by chunk 5c drew a block: the fonts have no such glyph),
  Windows' check mark, each menu's key column and width as captured; Save... and I'll Update Turns enabled (I'll Update Turns ticked), as captured.
- **System menu** built (the main window's and a dialog's; shot 6: 0 black pixels differ); **F1** opens Help on Ho!.
- **Dialogs' places**: the template's x, y from the owner's client corner, the frame outside it, the left edge (x + 4) & ~7 (every captured menu dialog;
  `W.place` in dialog.js). They had been centred.
- **Send Message**: its client is 319 high, not 323, and everything sits 4 pixels higher than "Chunk 5b" above measured (the client's top had been taken 4 high).
- **Report bubble**: the Windows program's own (FUN_10c0_0f08), not the DOS one. **End Turn**: pixel for pixel. **Underfunded colonies**: Cancel / Let 'em Die.
- **ALERT 3230** ("play alone, or wait for more humans to join?", year 2000, one human) found in the disassembly at 1050:0fcd and built.
- **The won and lost boxes' pictures**: HOCOLOR.DLL's 5040 and 5050 are pixel for pixel the DOS skin's d5040 / d5050, so they were already the Windows program's.
- **5 ALERT_NOPIC**: no code of WINHO.EXE holds any of the alerts 3090-3170 (scanned); unreachable, as docs/coverage-20.md found for 2.0. Not built.
- **Pictures in 16 colours**: the VGA driver's mapping of the 256-colour bitmaps is not nearest-colour (Create New Galaxy's Dense: 688 of 1,024 pixels agree);
  the remake shows them as 256 colours do (the README's recommended mode).

## 23 December 2026: the main window's words are Arial

WINHO.EXE makes its own faces with no name, only "swiss, variable" (FUN_10c8_01d4), and Windows 3.1 answers with its TrueType Arial: the panel's words are Arial at 11 pixels, regular and
bold, not MS Sans Serif, which the look had used (the letters and the widths of the running program and of Jake's captures say so). `tools/extract/win31-arial.py` draws them as Windows 3.1 did,
one square a pixel (`assets/skins/dos/fonts/win31-arial11.ttf`, `-bold`), for the panel, the players and the budget. The queue's lines and the budget's heading are Small Fonts, budget rows 14 apart, four
of them. Measured on `win20-orig-256-panel-2450.png` (private repo); the changes the DOS look shares are in `docs/dos20-findings.md`, "The left panel".
~~Open: the other windows that draw their own words~~ **Compared 23 December 2026**, each beside the running program in 16 colours (`win20-orig-vga16-*.png`, private repo): the report bubble, Reports and
the battle window draw in Arial 11 too, and now do; every word of the bar, the menus, the captions, the dialogs and the battle window stands on the program's pixels (kept: a menu's shortcut keys are a pixel off at most). The dialogs' words were a pixel high
and the buttons' on half pixels (`js/os/win31.css`, `js/skins/dos/win31/dialog.js`). A dimmed button's word is a black checker, a focused one has the grey dotted frame. A colony under its least share is in italics (`docs/dos20-findings.md`).

## 26 December 2026: the main window in both depths

The remake beside the running program (DOSBox, Windows 3.1 in 16 and in 256 colours, the same game in both; the private repo's `audit/win-2.0/drag-line-2026-12-26`), at one screen pixel to the program's:
outside the map 8 of 307,200 pixels differ in 16 colours and 6 in 256, and the menus are the same but for the kept differences (what is greyed or ticked). At two screen pixels some panes stand one screen pixel off, by rounding. Put right:
- **256 colours**: the system's own colours there (the light edge is #A6CAF0 with black letters on a selection, not the 16 colours' blue), the End Turn picture, the bars' ticks (2 pixels, 1 in 16 colours), the players' tick.
- **Menus**: one rule for their widths in place of a table: the shortcut keys start 8 pixels past the longest words (Tech Spending Window's carries two spaces of its own).
- **Small things**: the letters m and Q in Arial 11 (`tools/extract/win31-arial.py`), the notches in a sizing frame, captions on whole pixels, the scroll arrows' place, the boxes' corners, the budget's ruler.

**Battle Speed and three more (26 Dec 2026).** 4 to 60 in units of 16 ms (10a0:0444, GetTickCount >> 4 in 1018:0d92), 16 at the start: battles had played twice too slowly. Lost battles in the star list, "Battle Date:" on a planet known only from a battle (1088:21e7), "Review Announced Battles" on at the start: `docs/mac201-findings.md`, "The colour windows beside the running program".
