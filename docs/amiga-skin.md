# The Amiga 2.0 skin

`js/skins/amiga/` draws Spaceward Ho! 2.0 for the Amiga (New World Computing / SOFTGOLD,
1994; the Amiga version by Stefan "Bebbo" Franke) as the Amiga showed it: one PAL hires
screen of 640 × 256 pixels, in German. The game under it is the DOS 2.0 game, so the skin
keeps the DOS skin's pictures and sounds (`js/skins/dos/ui.js`, here the Amiga's 16-colour
set) and the classic skin's logic (`js/skins/classic/ui.js`), and draws its own screen and
windows on top.

## What is left (inventory, 7 Dec 2026; checked against the code that day; keep it current, and `docs/STATUS.md`'s line with it)

The display audit is finished (`node tools/display-audit.js amiga20`: 861 functions, 0 gaps), the English 2.1 is the skin's English
(`docs/amiga-21.md`), and the skin was compared with Jake's Kickstart 2.04 captures (23 Nov: "Amiga finished"). Open:
1. ~~**Never captured:** the Info menu's items, the sizing gadget and the pressed window gadgets, and SpielInformation (Game
   Information, `amiga-game-info`)~~ **Captured 17 Dec 2026** on an emulator (the English 2.1 on Kickstart 2.04; "On the emulator,
   Kickstart 2.04" below), and the skin fixed to match. The rest of "What is still guessed" below is still open.
2. ~~**The real-play tool** starts its fleet drag a few pixels off the fleet marker, so its send-fleet check fails~~ **No longer
   (found 9 Dec 2026):** `tools/real-play.js --skin=amiga --rules=dos,original` at all five sizes, 10 of 10 runs ok, each fleet
   dragged from its dot and arriving 2 or 3 turns later. Left from that run: Compare Players' rank labels ("best", "average",
   "worst") counted as wider than their cells (a warning). ~~Open~~ **Fixed 9 Dec 2026:** the warning was the tick after each label, drawn
   as a `::after` outside the box; it is now a background in the label's padding, in the same place (before and after screenshots match),
   and `real-play` no longer warns.
3. **Open question:** whether the October German 2.0 captures' 16-row title bar is 2.0's own layout (the skin shows 2.1's 15). The
   emulator run of 17 Dec 2026 (the English 2.1) drew the screen's bar 17 rows high (blue 0-15, the white line on 16) and the windows
   lower with it; Jake's Kickstart 2.04 captures of 2.1 have 15. The cause is not known (the emulator's own preferences, perhaps its
   screen font), so the skin was not changed. **18 Dec 2026, run again from clean disks** (no saved changes, a new configuration name;
   private repo `audit/amiga-2.1/captures-ks204-emu/rerun-18dec/`): the same 16 blue rows and a white line, so it is consistent. But
   it is not a moved window: (a) the screen is opened with the program's HoFont 13 as its font (its ExtNewScreen at data 0x200410:
   640 x 512 asked, HIRES|LACE, font TextAttr 0x2003a4), and Jake's 2.04 bar holds the same lettering one row higher, so the
   difference is the bar's padding, not the font; (b) Jake's "Kickstart 2.04" captures of 22 Nov draw the screen's depth gadget
   exactly as his Kickstart 3.1 captures do, and the emulator's 2.04 draws it differently; (c) the emulator's screen here is at least
   268 lines tall (its windows run to row 255), where Jake's is 256 (windows to 248). So this container's FS-UAE and Jake's Mac don't
   show the same machine, though the configuration is the same. Switching the skin would move every window and the screen's height
   from a layout the remake matches in Jake's 634 shots; left as is and put to Jake (18 Dec 2026). **Closed 20 Dec 2026** (Jake:
   "Keep the Amiga skin as my captures show it"). **Reversed 23 Dec 2026** (Jake: "match everything to your vanilla emulator … your
   captures would be like a brand new Amiga whereas I clearly did something to mess with that original concept. Go with yours as it's
   easily reproducible"): the emulator (FS-UAE, Kickstart 2.04, the English 2.1) now decides the Amiga's looks, its 17-row bar included
   ("Matched to the emulator, 23 Dec 2026" below).
4. **The rules (13 Dec 2026, `docs/coverage-amiga20.md`):** every routine inventoried; five differences from the DOS 2.0 ruleset
   (the budget bars trade with Savings alone, growth's third case, the computers' attack rating in 32 bits, Organize Ships counts
   at most 7 fleets, the star names). **Built 13 Dec 2026** at Jake's ask: the `amiga` ruleset (`js/rules-amiga.js`), which
   the skin now plays by default (**not so until 22 Dec 2026**: index.html never loaded `js/rules-amiga.js` and the skin's default
   stayed `dos`, so in the browser the Amiga rules did not exist and only the headless tests played them; both fixed then), with its patch 2.0.1 (`docs/fixes.md`, "Amiga 2.0"); it also plays the Amiga's hyperspace
   scrap report. **All 96 rule routines read line by line by the end of 13 Dec 2026**, which settled the meteor report (the
   stale name, read as the Mac reads it) and the names file (nothing writes it; Name a Star kept nothing, which the remake fixes outside the patch since 14 Dec 2026), and found two more
   differences, built the same day: the Random galaxy widens when it can't place a star, and a battle's groups are limited
   (to 4) only once a battle has been shown (the patch's `battleGroups`); unpatched, a reviewed battle is fought again with 4, as on the Amiga (14 Dec 2026). The Name a Star window's German words are now the
   Amiga's, "Taufen Sie einen Stern:" (string 830). ~~Open: `docs/coverage-amiga20.md`, the end of "What the Amiga does
   differently".~~ Nothing open there since 14 Dec 2026 (its "Open (14 Dec 2026): nothing"; this line found stale 23 Dec 2026).
5. ~~**Datei > Aufteilen and Vereinen**, play by mail, ghosted since 3 Dec 2026~~ **Built 23 Dec 2026** (Jake: "Finish Amiga … Auto
   updating over the night, too"). Split and Join are ported from FUN_00127760 and FUN_00127b7c, and offered as the program offers
   them (FUN_00107198): with two or more people, to the first person only. The batch run (BATCH and FORCE) is `tools/ho-batch.js`.
   The original opened and joined the remake's files and the remake's split matches its own (`docs/game-file-20.md`, "Play by mail").
6. ~~**Datei > Speichern and Zurücksetzen** (25 Dec 2026): the German 2.0 ghosts both while nothing has changed since the file was
   opened or saved (the flag at 0x204640); the remake keeps Speichern on.~~ **Done 25 Dec 2026** ("The German 2.0's menus with a
   game open", below). ~~Open: the question at Schließen when the flag is set~~ **done 25 Dec 2026**: the German 2.0 on the
   emulator (the private repo's `audit/amiga-2.0/close-ask-25dec/`) asks string 35 in the requester of kind 1 (`FUN_001080ca`:
   the question mark, image 539, and strings 0, 1, 3: Ja, Nein, Abbruch, Abbruch the default); Abbruch stays, Ja writes the file
   and closes (seen); Nein clears the flag and closes without writing (read in `FUN_00109a6e`; **seen 25 Dec 2026**: the
   file's md5 unchanged, the program at its empty screen; files are opened again by Datei > Öffnen, not by the Startup window). The skin's `closeAsk` (`js/skins/amiga/ui.js`) asks it the same way, only
   when `changed()`; its window (`.am-wask3`) matches the emulator's to 5 pixels of 49,392, all corner pixels (the window's
   top-right and bottom-left corners, two diagonal corners of the frame, the corner of Abbruch's dotted frame). The English 2.1's
   code is the same (`FUN_00109eb8`, image 0x21b); its words are its own ("Yep", "Nope", "Cancel", `strings-en.json`). **Its window, seen 25 Dec
   2026** (the private repo's `audit/amiga-2.1/close-ask-25dec/`), is the 2.0's 24 pixels narrower (368) and 13 rows shorter (113:
   the text box and the buttons come up 13), buttons 70 wide 102 apart, at row 71 ((256 − 113) / 2 rounded down, where a browser's
   centring gave 71.5); and the default's dotted ring starts white, where the 2.0's starts red: the checker is counted from the
   window's corner (red where x + y is odd: the 2.0's question, the 2.1's About and this, `dotPhase`). The remake's now matches to 4
   corner pixels; Nope closes without writing there too (seen). ~~Still open: Zug Ende~~ **closed the same day: it never asks.** On the emulator, with Speichern on, Zug Ende asked nothing in a
   game of one person (M3.HO!, MULTI.HO!: the turn ran) or of two (TWO.HO!, Rover first: his turn written, the game waiting for
   Vega), and Speichern was ghosted afterwards. The code says why: Zug Ende saves first whenever the flag is set (`FUN_0010913c`,
   `FUN_00109fe2(1,0)`, which clears it), so string 34's question in `FUN_0010993c` finds the flag clear. The remake already does
   the same (its clean mark moves on with the year or the player).
7. **Satellites in Aufteilen der Schiffe: Jake said yes (25 Dec 2026), and the engine does it** (`splitFleet`: what is split off a satellite fleet is one too; `tools/split-check.js`). ~~Left for this skin: see it in the window~~ **seen 25 Dec 2026** (the remake, AUTO-2080 as Pilot, in the 2.0's look in German and the 2.1's in English: 3 satellites at star 5, Vereinzeln and Ok made 1+1+1, Gruppieren and Ok made 3 again), and the comment in `openSplitter` corrected. As it was: The German 2.0 takes every fleet of the selected fleet's
   type at the star into the window, satellites too (`FUN_001229ea` tests the type and the star only; on the emulator a satellite
   fleet showed in cell 1), and Ok splits and joins them as any fleet. The remake's engine keeps one satellite fleet a star and
   neither splits nor merges it (`js/engine.js`, `mergeFleets` and the split refuse `f.sat`), so the skin now shows them but Ok
   changes nothing for satellites. Changing that is the engine's (shared) and the rules', not the skin's.
8. ~~**Open (26 Dec 2026, Crossover 54): the map's drag beside the program.**~~ **Done 26 Dec 2026**, read in the program's code (`FUN_00118920`
   the press, `LAB_0011905e` each move, `FUN_001191f4` the drop, `FUN_00119570`/`FUN_0011960e`/`FUN_0010f112` the line) and tried in the German
   2.0 in FS-UAE (the saved game DEMARS, `emulators/amiga/cloud` in the private repo):
   - **The line** is the outline of Windows 2.0's shape (the DOS look's `winLeg`, point for point, with the same table of sines), from star point
     to star point, in white: a band two wide, with a head at both ends when the star is in reach and none when it isn't (seen: Gedi to Alshain
     and to Lentor with heads; to Delta, out of reach, and from Alshain, which has no fleet, with none). Its number is the **distance** (the
     fleet panel's "Entf: 4", the line's "4"), in white on a black box placed by the angle (Windows' table), not the turns as this list had it
     from the captures. Nothing is drawn until the pointer has been over another star; over empty space the line stays on the last one (seen).
     A path through your colonies is drawn leg by leg (`FUN_00117416`; the page's route, `d.legs`).
   - **A press on any star** selects it and starts a line from it, with the fleet its panel shows; from a star with no fleet the line is drawn,
     never in reach (seen). A double click is still the page's (Schiffsbau on your colony).
   - **The drop:** on empty space nothing changes (seen: the fleet kept no order); on another star in reach, the order and sound 5 (4001); on the
     fleet's own star pressed 16 DateStamp ticks (0.32 s) or more, the orders cleared and sound 13 (4000); out of reach, "Hm? Quo vadis?" only
     the first time in a run (its flag, data+0x48, is never cleared), and no sound.
   - **The edge scroll:** each move of the pointer scrolls a cell: past the map's left or right edge (data+0x4e68 = 243, +0x4e6c), or within a
     cell of its top or bottom; a still pointer scrolls nothing (seen: two exact screenshots 1.5 s apart the same). The upward scroll was seen in
     the emulator and in the page; the sideways one is the code's alone (the emulator's map was at its left end, and my pointer never got past the
     right edge).
   - Not compared: the exact pixels of the Amiga's Draw against the page's line (the shape's points are Windows'), and the players' order and
     faces, which the Amiga doesn't show on its map. Checked before: a star known only from a battle shows its owner's picture when the owner is
     known (2000 + face, a woman's +500) and the battle's picture otherwise (DOS 2.0's rule, `js/skins/dos/ui.js` starLook).


The project's rule is that answers come from the version's own code, so the skin follows the
Amiga program itself, the German release's disk 1 (`HO!1:ho!`, 114,760 bytes), and Jake's
screenshots where the program leaves the drawing to the system.

**Unpacking the program.** `ho!` is packed: its seven hunks are a 120-byte stub, three empty
(BSS) hunks the size of the real code (173,668 bytes), chip data (1,148) and data (31,640),
a 512-byte decruncher, the packed data and an 18,692-byte work buffer, the Imploder's layout,
which is why `strings` finds nothing. `tools/extract/amiga-code.py` runs the program's own
decruncher on a 68000 emulator (the `unicorn` package) with the hunks laid out as the Amiga's
LoadSeg would, and writes the three real hunks relocated to 0x100000 (code), 0x180000 and
0x200000 (data), one image for a disassembler, and every window table in the data
(`windows.txt`). The code is SAS/C with A4 = 0x200000 throughout, so `(0x4d5a,A4)` is
data+0x4d5a. It was read with Ghidra 11.4.2 (headless: raw binary, `68000:BE:32:MC68020`,
A4 set; a script decompiled all 956 functions to C and dumped the listing), capstone for
spot disassembly and amitools' `hunktool` for the hunk layout. Addresses below are those
(`FUN_00104ade` is code at 0x104ade; "data+0x2afa" is 0x202afa). The library calls are by
offset (graphics: −0x42 SetFont, −0x36 TextLength, −0x3c Text, −0xf0 Move, −0x156 SetAPen,
−0xb4 DrawEllipse, −0x132 RectFill; intuition −0x72 DrawImage, −0xc6 OpenScreen, −0xcc
OpenWindow), the library bases at data+0x4d3c (graphics), +0x4d40 (intuition), +0x4d2c
(diskfont).

**Its strings.** The texts are in `texte.pff` (838 strings, `assets/skins/amiga/strings.json`,
from `tools/extract/amiga.py`); the code fetches them by number (`FUN_00100ab4`). The menus
and a few file names are in the data hunk.

**Its windows.** The program builds every window of its own from a table in its data
(`FUN_0010c1e0`): 18-byte items (kind, flags, text, x, y, w, h), the first the window (title
and inner size), the rest its texts, pictures, buttons, toggles, list rows, text fields, scroll
bars, bevelled boxes and font changes, placed in pixels inside the window's borders (a text's
y is its top row; flags & 3 centre or right-align it). There are 26 tables (data+0x18a6 to
+0x41a4): Neue Galaxis erstellen, SpielInformation, Spieler Registration, Schiffsbau (three, by
screen height), Konstruktion, Schiff umbenennen, Typen Manager, Aufteilen der Schiffe, Liste
der Flotten, Liste der erforschten Planeten, Liste aller Spieler, Spielervergleich, Nachricht
senden, Sterntaufe, Autospiel, Kampftempo, Kontrollzeit, Kopierschutzabfrage, drucke Karte,
Bildschirmeinstellung, Lizenz, Startup (two) and Spieleintrag. The skin's windows are placed
by these numbers; a window is its inner size plus 8 × 18 pixels of border and title bar.

**The screenshots** (emulator captures Jake supplied, 1280 × 1024 captures of the 640 × 256
screen, each Amiga pixel 2 wide and 4 tall, from the Hall of Light; not in this repository)
still settle what the system draws: the window frames, bevels, gadgets, scroll bars, buttons,
radio buttons and the dither, drawn as SVGs from the captures' own pixels. They show Neue
Galaxis erstellen, the Startup window, Spieler Registration, the main screen in 2000, 2030 and
2050, Schiffsbau, a report card, Aufteilen der Schiffe, Spielervergleich, the About window,
the Typen Manager and a card with "--mehr--".

**Version 2.1.** The Amiga's 2.1 (German 1995-01-09, English 1995-06-06) is studied in
`docs/amiga-21.md`: the same game, pictures and windows, with its own English text file.

## The German 2.0's windows on the emulator (25 Dec 2026)

The German 2.0 (FS-UAE, Kickstart 2.04) with `CLSF-written-by-the-remake.HO!` open as Rover (private repo
`audit/amiga-2.0/windows-25dec/`), against the remake opening the same file in German:
- **Typen Manager** (`types20.png`): now the same to one pixel (the window's top right corner). Fixed: the list's bar is the 2.0's
  old one (as Schiffsbau's); the top type keeps the grey column right of its caption and the selected type has no red ring (the 2.0
  draws neither); "Typ verschrotten" is Kickstart 2's square checkbox (black, 18 x 17 at 78,204, 2 pixels wide at the sides, a row
  deep at the top and foot) with the words at 109, placed rather than centred (the 2.1 keeps its round one); "# Gebaut:" and
  "# Existent:" a row higher, as the 2.1's. Ticking the box wasn't tried on the emulator.
- **Schiffsbau**: the 10 pixels left on 25 Dec were the top type's caption column, as in the Typen Manager; now only the pointer differs.
- **Schiff umbenennen** (`rename20.png`, opened with Name): the same in every pixel, and the 2.1's (`full-22dec/rename.png`) too.
  Fixed in both versions: the two lines of text a row higher; the text field's rings stepped at their corners as Intuition draws them
  (a ring's right column starts a row down, its left column's inner half stops a row short), and the red ring's top right pixel left
  out; the cursor cell 13 rows high (the font's), not the field's 16; a ghosted button's dots drawn once, over its words (two layers a
  pixel apart before).
- **Every program window** (both versions): no black line round it (the DOS look's `.win` outline, which `js/os/workbench.css` imports),
  and its frame's corners as Intuition's: the top edge's white owns the top right pixel and the left edge's the bottom left (the
  browser blended them). With that the Typen Manager and the Spielervergleich are the same in every pixel; the 2.1's Compare and
  Organize captures of 22 Dec now differ by 785 and 1,201 pixels where they differed by 1,352 and 1,832 (the rest the games' content).
- **Spielervergleich in 2000** (`compare20.png`): "Es gibt keinen Vergleich vor dem Jahre 2010!" as its title over an empty frame, Ok
  and Info: the same in every pixel.
- **The file opened** (`main20.png`): Nachrichten shows the two credits, as the 2.1 does with a file it finds no year in (`FUN_0010e8ea`
  sets the list's range only for a year it finds; `js/gamefile20.js` noYear21, now for the 2.0 too). The vertical knobs at the top
  start a row in from the frame, as the horizontal one does (the map's rows 27-116 under the frame's 25, Nachrichten's from 163): the
  map's run is now 4 rows short of its track, Nachrichten's `--am-it` 2. The whole screen is now the same but for the pointer, and
  DEMARS 2030's opening shot (`emu/d30-main2.png`, with `close-ask-25dec/M3-2030-before.HO!`) still matches in its map, bars and
  Nachrichten (the panel's chosen fleet differs: that shot isn't the opening state). Line 812's "a vertical knob reaches the frame"
  was wrong at the top. The map's knob at its foot not yet seen.
- **Liste der erforschten Planeten** (`stars20.png`, Galaxis > Liste der Sterne): the same in every pixel, and the 2.1's
  (`full-22dec/stars.png`) but its pointer and its home star's name (another new game). Fixed: the 2.0's old bar there too; the row's
  name 5 pixels into the row (3 nearer than other lists' rows) and the temperature a pixel further on, in both versions; a list's empty
  boxes no longer count as rows for the knob, which is full when every row shows (the 2.1's had been a row short).
- **Konstruktion** (`design20.png`, Schiffe > Neuer Schiffstyp): the same in every pixel, and the 2.1's (`newtype21-native`, the
  22 Dec capture) but its pointer. Fixed: the third button reads "Benennen" (string 660; the remake had "Name", 666, Schiff
  umbenennen's); the sliders' labels and figures, the class and the costs a row higher, in both versions; the picture's box framed in
  black, a row deep and 2 wide, in both (the remake had it raised); the class centred in the room right of the cycle mark and a row
  above the browser's middle; the 2.0's sliders the old look (a white frame 2 wide and a row deep, the track black, the knob plain
  white 2 columns and 2 rows in; its run 6 narrower: 7 of 39 at 8/8, 20 at 2/2, all 39 for a lone value); the name field's top right
  pixel black in this window (grey in Schiff umbenennen's; why wasn't found). Schiff umbenennen still the same in every pixel.
- **Spielerliste** (`players20.png`, Spielervergleich > Info): the same in every pixel, and the 2.1's (`full-22dec/players.png`) but its
  pointer. The 2.0 has no "Comp 0": its routine (`FUN_00123a8c`) lists every entry of the player list with its name and its level
  (header +0x2fa), the computers' too ("Alex  Normal" over "Rover  Normal"); the 2.1 keeps "Comp 0" with no level. Also fixed: the 2.0's
  old bar here; the level a pixel nearer (x 291 with the window at 138) and the "Computerintelligenz" line a row higher, in both.
- **Zug Ende in 2000** (`alone20.png`): the 2.0 asks "Wollen Sie alleine spielen?" (string 37; the 2.1's "Do you want to play alone
  or wait for other humans to join?"), which the remake never asked in the Amiga looks. The End Turn (`thunk_FUN_0010913c`) asks it once
  every human has ended 2000 (`FUN_001098b8`), while the header's +0xc is -1, with fewer than 20 players and fewer than two humans; Ja sets
  +0xc to 0 and works the turn out, Nein leaves it -1, so no turn runs and Zug Ende asks again (as the DOS look's Wait). Now asked in the
  Amiga ruleset (`playAloneAsk`, the answer kept as `G.alone20`, as the DOS look keeps it). Its window is the requester of kind 0, the
  Close question's with two buttons, sized from its text (`FUN_001079f8`; `askSize`): the window the widest line and 113 by 100 and 13
  for each line more, the text box the line and 21, every button the widest label and 30, centred on the screen rounded down. The same
  in every pixel but 3 (two of the frame's corners and one of Nein's ring, at this window's odd x 187; the Close question sits at an even
  x). The 2.1's two-line question, sized by the same rule, is the same too but for the same 3 corner pixels (private
  `audit/amiga-2.1/windows-25dec/alone21.png`, the same day).
- **Spielervergleich in 2010** (`compare2010.png`, after Ja): the same in every pixel. Fixed: the axes a column right and a row lower
  (x 86, row 176 of the screen), the ticks across them, the rank words a column off their tick, the names a row under the ticks on whole
  pixels (each at its tick less 1 and half its width rounded up), the face's row rounded down (a tie of two 46 rows down); and Schiffe is
  the ships' strength (CalcShipPower, `HO.compareInfo`), not their count: Rover's 3 Storms (582) over the computer's 7 one-ship fleets
  (91), the file's own figures (`CLSF-2010-by-the-original.HO!`). The 2.1's Compare Players of 2010 is the same in every pixel too
  (`audit/amiga-2.1/windows-25dec/compare21-2010.png`).
- ~~Open: where the 2.1 puts the map~~ **read and built 25 Dec 2026.** With the same file the 2.1 opened with its map at the far
  corner (`open21.png`) and after the turn moved it to show Alderan (`main21-2010.png`), where the 2.0 kept the corner. Opening a file
  (`FUN_00108b12`) brings two stars into view by `FUN_00106924` (the 2.0's `FUN_00106838`): the selected one (`FUN_0010901a` has just
  selected the first colony slot's star), then the star of a colony slot (slots in memory from +0xef2, 0x30 bytes each, the star at
  +0x2c). The German 2.0 takes slot 2's (+0xf7e @108a16), the first colony's after Savings and Technology, so nothing more moves. The
  English 2.1 takes the slot numbered by the selected *star* (@108c28), a slip: CLSF's Rover has Alderan, star 0, so it reads slot 0,
  Savings (−2), and `FUN_00106924` takes star −2's coordinates from the galaxy's first two words, its version (0x200) and its number of
  stars, which sends the map to its far end on both axes; with star 1 it reads Technology (−1), whose coordinates are the galaxy's words
  0x22 and 0x24, the 11th and 12th home stars (DEMARS 2010's Pilot: (10, 11), already in view by then, so Gedi as before). A turn opens
  the file again by `FUN_00108df2` alone, which brings in only the selected star: from the far corner, Alderan. Built in
  `js/skins/amiga/ui.js` (`openedJump` on `T.gameLoaded`, `afterTurnJump` on `T.afterTurn`); a star number past the slots in use reads
  memory not known, and then nothing more is moved. Both 2.1 screens now match in every pixel but the pointer and, after the turn, the
  dice's figures (income, money). Not with modern conveniences, which keep the remake's own view.
- **The English 2.1's report card** (25 Dec 2026): it is the German 2.0's, a column right and two rows up with grey under its corner,
  in all three exact 2.1 captures with a card (MEGALOMARS 2010, D31 2040, CLSF 2010); the remake had drawn it lower with a white edge,
  read from Jake's resampled ks204 shots. Now the 2.0's rules for both; the card matches in every pixel. Its win and waiting cards keep
  the old place (not seen on the emulator).
- **The English 2.1's map knobs** (25 Dec 2026, `knob21.png`: Reports closed after the turn): the vertical knob rows 87-174, its length
  cut (88 for 88.7) but its place to the nearest (60 for 59.5), as the 2.0's place; the remake had cut both. Across, the track ends a
  column short of the right arrow, black between (x 606), so the knob at the scroll's end is 259 from x 346, where the remake drew 260.
  Both built; ~~a place between the ends across not yet seen~~ **seen 25 Dec 2026** (`hmid21.png`: CLSF 2000, Reports closed, the
  knob dragged so the map is 51 pixels from its left end): the knob 259 from x 296 in both, and the map and everything left of it
  the same in every pixel; the rest differed only by which window was active (the emulator's map, after the drag; the remake's
  Tech Spending, the remake's scroll having been set by script).
- ~~**Open for Jake: the 2.1's end of the game**~~ **done 25 Dec 2026, and corrected the same day.** First built as "the 2.0 sends no
  line, the 2.1 sends four" (c861ee47); that was wrong. Settled on the emulator (Jake: "modify a saved game to get to the ending
  without Auto Play"): the 2.0's own AUTO-2080 with Pilot's state word set from 3 (Auto Play) to 1 (the game record deciphered, the
  one word changed, written back: it reads the same but that word), Zug Ende pressed once in the pinned 2.0. The battle at Flaff, the
  reports, then "Glückwunsch! Sie haben das Spiel gewonnen." and Sterntaufe, all in 2090 with no second Zug Ende, and the won line
  left on the report card (`audit/amiga-2.0/windows-25dec/na-*.png`). The 2.0's file of 2090 holds no such report. The code: on
  entering a year, `FUN_00108b9e` calls `FUN_00108c98`, which, once a year (the player's +0x40, which the turn's `FUN_0011ca36`
  clears), adds to that person's reports 0x36/0x37 for each player at state 5 and 0x38/0x39 for a winner named this year; showing
  0x37 or 0x39 opens the requester. The 2.1's `FUN_00108f3c` is the same routine, so the 2.1 does the same: its "four lines" were this,
  and the 2.0's "win at the next Zug Ende" was Auto Play's own Zug Ende. The remake now does so in both (`checkEliminationA`: the lines
  held back in the turn and added after its last reports; `js/gamefile20.js`: left out of a file it writes, +0x40 written as 0 after a
  turn, and added on opening a file whose +0x40 is 0). Tried in the remake: the 2.0's file of 2090 opens with "André has just been
  eliminated" and the won line last; 2080 played by hand gives the battle, the reports, the requester and Sterntaufe in 2090. The 2.1
  stays a ruleset of its own (`amiga21`) for its file's two differences (`V21`: report 10's year, an out player's 4). The remake's Geld
  total after that turn was $201.735 where the 2.0 showed $201.736: not a fault, the page's dice aren't pinned ("A long game through
  the page", below).
- **The 2.1's win, seen** (25 Dec 2026, `audit/amiga-2.1/windows-25dec/won21-*.png`: the 2.0's AUTO-2080 opened as Pilot in the English
  2.1, Auto Play on, dice not pinned, the same battle at Flaff in 2090). The 2.1 shows the battle as it is fought, then "Congratulations!
  You have just won the game." with the portrait and "Ok, ok", then "Name a Star"; after Cancel, Auto Play went on to 2110 with the usual
  report card. **There is no separate win card** (the item "the 2.1's win card's place" is moot for this path). The remake (`amiga21`,
  English, the same file): the same three windows, but the win window comes first and the battle opens over it while it is still up, and
  after Name a Star it stays in 2090 with the clock box (the report card underneath reads "Congratulations! You…"). ~~The order is the
  shared page's, not this skin's: for Jake~~ **fixed 25 Dec 2026** (`winReport`, `js/skins/classic/ui.js`: a battle won had passed for the winner's report): the battle first, then the win window and Name a Star. ~~Not compared pixel
  for pixel yet~~ **compared 25 Dec 2026**: the window is laid out as the program lays it out (`FUN_001079f8`, 2.0: sized from its words and buttons, centred with the half pixel rounded down, both frames recessed with the Amiga's corners; `js/skins/amiga/ui.js` `bigAlertLayout`), and against `won21-told.png` (English 2.1, 468 x 191 at 86, 32) and the 2.0's `won-told-2090.png` (German, 471 x 191 at 84, 32) it differs in 3 pixels each, of 89,388 and 89,961: the title bar's black line not carried under the right border (2) and one corner of the button's dotted ring (1), both the look's in every window, left as they are. Before, it was 465 x 185 for any words, 3 rows low, its frames and the picture's frame missing. Name a Star after it, compared the same day against `won21-name-star.png` (English 2.1) and the 2.0's `na-name-star.png` (German Sterntaufe, rows doubled): 5 pixels each, the corners where the field's frame lines meet, which a field can't draw. Fixed for it: its title (it had none in the 2.0 look and sat a row high), the field 87 x 19 at (62, 43) in the program's string-gadget frame with the cursor 13 rows deep, the prompt a row lower, and the dotted Ok's word on whole pixels. The battle no longer covers it; ~~whether the remake should play on in Auto Play after a win not checked~~ it should, and does (25 Dec 2026: tried in `amiga21`, a win made by script, 2020 to 2070 by itself once Name a Star was shut).
  The original's 2010 differs from the remake's in its dice only (population +532 against +520 at a full home; this copy's dice
  aren't pinned).
- **The map at its foot** (`mapfoot.png`): the knob dragged to the
  bar's foot, Nachrichten closed to show it all. The knob was already right; the map wasn't: the remake's arrows panned the view past the
  galaxy's edge while the knob stopped, leaving an empty map, where the original stops with its knob. The arrows and the knob now keep
  to the scroll's range (`T.clampView`), and the map's half of the screen is the same in every pixel. (The capture's Technik Ausgaben active after
  Nachrichten closed is built, 24 Dec; the test script's close skipped the click that activates Nachrichten first.)

## A long game through the page (25 Dec 2026)

CROSSOVER 24 (the private repo): games of hundreds of turns had only been played without a page. Played here in Chromium (the
pre-installed Playwright), 640 x 512, the 2.0's look in German, by a script that does what a person does: reads every report card,
presses Zug Ende, answers "Wollen Sie alleine spielen?" with Ja, skips each battle and cancels Sterntaufe. The game: 20 players (one
person, 19 computers), the huge galaxy (102 stars), made by the remake and opened as the Amiga file it writes. The person gave no orders.

| turn | year | ms that turn | JS heap MB | DOM nodes | fleets | battles kept | saved game, characters | players in |
|---|---|---|---|---|---|---|---|---|
| 0 | 2010 | 544 | 17 | 4,209 | 124 | 0 | 642,117 | 20 |
| 50 | 2510 | 1,005 | 23 | 12,730 | 88 | 60 | 1,097,532 | 19 |
| 100 | 3010 | 1,066 | 27 | 7,185 | 80 | 60 | 1,243,439 | 16 |
| 150 | 3510 | 544 | 22 | 3,654 | 60 | 60 | 1,397,052 | 9 |
| 200 | 4010 | 465 | 42 | 7,469 | 53 | 60 | 1,520,520 | 9 |
| 249 | 4500 | 487 | 45 | 14,587 | 44 | 60 | 1,660,515 | 9 |

250 turns, 2000 to 4500: none stuck, no page error, the median turn 746 ms and the slowest 3,139 ms (the click on Zug Ende to the
new year, the cards and battles not counted). The heap rose and fell (17 to 45 MB, no steady climb); the DOM's nodes went up and down
with the windows open. The battles kept stay at 60 (the remake's limit). The saved game grows about 4,000 characters a turn after the
first 25 (the reports and the computers' records); how near that comes to the browser's store limit, and what happens when it is
full, is shared's (CROSSOVER 20).

**In Firefox** (the same day, conda-forge's Firefox through `tools/other-browser.js`, as `docs/real-play.md` gets it; the file handed to
the page's own Open window; no heap figure there, and the page's elements counted instead of Chromium's nodes): the same 250 turns, none
stuck, no page error, the median turn 584 ms and the slowest 2,520 ms, 562 to 691 elements. The game was the same one: at every 25th turn
the fleets, the players in and the saved game's size were Chromium's to the character, and the last screen the same (Geld total $3,733).

Not tested: a person who plays (here the reports list stayed short); a slower machine.
The $1 of Geld total after AUTO-2080-noauto's turn in the page (What is left, the end of the game) is not a fault: the page plays with
its own dice; the same turn with the dice pinned as the emulator's were is exact (`tools/save-compare-amiga.js`, 1,226 fields).

## Aufteilen der Schiffe on the emulator (25 Dec 2026)

The German 2.0 (FS-UAE, Kickstart 2.04; MULTI.HO! in 2170, Rover's satellite fleet at Cepheus selected; private repo
`audit/amiga-2.0/split-25dec/`) against the remake opening the same file, and the English 2.1's capture of 22 Dec (`full-22dec/
organize.png`, MEGALOMARS 2000) against the remake opening the same new game:
- **The ships are the small parts** (40 x 40: the DOS skin's big parts' numbers + 500; engines 12600 + Range + Speed - 8, hulls
  12699 + Shields, the colony pod 12750, noses 12849 + Weapons, satellites 12900 + Weapons), side by side at their own size and
  centred in the 120 x 40 black box: the satellite (d12903) at (94, 100) in the box at (54, 100), every pixel; the 2.1's two
  three-part ships fill their boxes. The skin had stretched the big picture (81 x 76 a part) into the box (`smallShip`).
- **A satellite fleet shows** when it is the one selected (it had shown an empty grid); see What is left, item 7.
- **The help lines** a row higher (rows 26 and 41 of the window in both versions) and **the count** 2 pixels left and 2 lower (x 16,
  rows 84-91).
- **Every button's words on whole pixels** (`pinLabels`, for every window `amWin` opens): Intuition puts a gadget's text at (width −
  length) / 2 rounded down; the browser's centring had put an odd difference on a half pixel ("Ok, ok" and "Single" blurred). The 2.1's
  Ship Types and Compare captures each come 118 pixels closer with it, and none of the windows checked got worse (the Schließen
  requester still 5 corner pixels).
- What is left in both: only the mouse pointer the captures show (2.0: 106 pixels, 2.1: 114).
- **Every class the 2.0 has, seen the same day**: Fighter, Scout and Colony ship (files written by the remake with one fleet of each
  marked at the home star: `CLSF`, `CLSS`, `CLSC` in `audit/amiga-2.0/split-25dec/`) and the Satellite: each ship box exact, the
  window but the pointer (106-108 pixels). The 2.0 has no other class (`CLASSES` in `js/gamefile20.js`), so `smallShip`'s fallback
  for a Tanker, Dreadnought or Biological ship (a later version's game in this skin) is the remake's: half the big picture.
- ~~**Open: Schiffsbau**~~ done 25 Dec 2026 (`build-fighter.png` there, file `CLSF`): the types **newest first** (`FUN_0012144c`: row
  *i* is design count - scroll - *i* - 1; the 2.1's `full-22dec/build.png` the same: Dragon, Root, Washington), each **from the small
  parts** as Aufteilen draws them (`FUN_001214e2` calls the parts routine `FUN_001184d4` at size 1: the plain parts, engine left, not
  the mirrored ones from 1000 up that Aufteilen's routine takes first), every ship box exact. The 2.0's **list bar** is its old one,
  as Nachrichten's (the list routine `FUN_001209d4`; the knob's size in `FUN_0010ca9c`: (shown - overlap) / (types - overlap), here
  (3 - 1) / (5 - 1), half the track): exact. A **caption** too wide for HoFont 11 is in HoFont 9, centred, a row higher; the remake had
  put it in HoCond 9, because its measure named the square faces, which the page never loaded on a tall-pixel screen (canvas measured
  sans-serif): they are loaded now (`js/skins/amiga/ui.js`, by `fits`; the main screen came out the same to the pixel, HoFont 13
  being loaded already). Each caption's band (10 rows from the box's foot, x0 to x1) covers the box's inner right column, and so
  does the empty second slot; the top type's (Storm's) and the first slot's keep it, which something drawn later must do: not
  found, so the top type's column (10 pixels) still differs. The window differs from the emulator by the pointer and those 10
  pixels (126 in all).
- **A two-person game in the remake's skin** (`TWO-2040-after-zugende.HO!`, Rover done): it opens on Vega's turn; Vega's Zug Ende
  runs the turn to 2050 and hands over to Rover; no errors. The hand-over screen is the remake's shared one: the original has none
  (after one person's Zug Ende it waits, and the next opens the file under their own name, the Spieleintrag), so it isn't drawn as
  an Amiga window.

## Typed chat in a later version's game (25 Dec 2026)

Neither Amiga version had typed chat (`docs/archive/brief-chat.md`), so an Amiga game has none. A 5.0.5 game in this skin (and a 4.0.5 one
online) shows `js/chat.js`'s panel dressed with the program's own parts, nothing invented: shut, one of its
buttons with the unread count in red; open, a window as Reports is (cyan bar, close gadget, the black line under the bar, cyan sides,
grey body, the prop gadget's dithered track and grey knob), "Send To:" as the cycle gadget with Intuition's glyph, the line as the
program's string gadget (kind 6, the red ring while it has the cursor), Send as its buttons; at the windows' scale. The CSS is at the
end of `js/skins/amiga/style.css`; the words are the panel's own, in the five languages.

4.0.5 games, 25 Dec 2026 (after 67aa656 turned their chat on): tried online in a copy of `tools/chat-check.js --four` with amiga and
amiga21 in two of the three browsers (10 checks ok: lines both ways, 240 characters, an empty line, the same game everywhere, the lines
after a reload). A 4.0.5 game sends to everyone, so the row has no "Send To:". That test showed the log had no scroll arrows of the
Amiga's own: they are now the Reports window's (`.am-prop .am-up`/`.am-down`'s pictures) on the dithered track. In that test the Amiga
browsers played no sound for "LOL" (the 5.0.5 one played 7025); the Amiga has none of 4.0.5's chat sounds, and which sound a look
should play for another version's chat wasn't looked into.

## The type

The Amiga game brings its own fonts on disk 1, `HO!1:fonts`: HoFont 9, 11 and 13, HoBold 11
and HoCond 9. The program opens exactly these five (`FUN_001008ee`: OpenDiskFont of the
TextAttrs at data+0x39c, +0x3b0, +0x3c4; string 10, "Einer der Fonts fehlt! Folgende müssen
vorhanden sein: HoFont 9, HoFont 11, HoFont 13, HoBold 11, HoCond 9"), and the screen's font
is HoFont 13 (the NewScreen at data+0x408). `tools/amiga-font.py` reads the diskfont files
(a hunk with a DiskFontHeader and TextFont: CharData, CharLoc, CharSpace, CharKern; a glyph is
drawn CharKern pixels right of the pen, which then moves CharKern + CharSpace, checked against
the screenshots' text pixel for pixel) and writes each as two web fonts, each pixel a square
(`HoFont13.woff2`, …) or a rectangle half as wide as it is tall (`HoFont13Tall.woff2`, …),
1/16 em high, so the CSS size is always 16 pixel heights. They come with the game, like its
art and sounds (`assets/fonts/README.txt`). Which font draws what, from the SetFont before
each Text:

  (The fonts are Latin-1. The six Turkish letters they lack, Ğ ğ İ ı Ş ş, are ours, 24 Dec 2026: drawn by the same tool from each font's own letters and marks, in Topaz too, `tools/amiga-topaz.py`; no letter of the game's changed.)
- HoFont 13: the screen's title bar and menus, every window's title, texts and gadgets, the
  star panel's name;
- HoFont 11: the left column (star figures, fleets, totals' changes, players, spending,
  Technik Ausgaben), the report cards and Nachrichten, the map's names at the closest zoom;
- HoBold 11: the totals (`FUN_00104fa4`) and a fleet with orders in the fleet list
  (`FUN_00105d5a`);
- HoFont 9: the map's names at the middle zooms, the picture buttons' labels (the table's
  SetFont items), the spending window's scale, and a fleet row too long for the panel;
- a ship's caption (`FUN_001214e2`): HoFont 11, else HoFont 9, else HoCond 9, whichever fits.

## Tall or square pixels

PAL hires pixels on a 4:3 monitor are about twice as tall as they are wide. The skin's look
option "Pixels" (with the Skin and OS look pickers on the title screen, in New Game and in
the Skin and OS look window, and in the Fenster menu; kept in localStorage
`ho5.amiga.pixels`, never in the game or its rules) chooses:

- **Amiga monitor (tall pixels)**, the default: as the screenshots show it;
- **Square pixels**: the raw 640 × 256 screen.

The whole screen is measured in Amiga pixels: CSS `--u` and `--v` are the CSS pixels one Amiga
pixel takes across and down (`--v` is `2 × --u`, or equal to it), set from the window's size.
The map is drawn in Amiga pixels too: the classic skin's `T.mapPixel()` hook scales the canvas
and divides every pointer position by the same amounts, so clicks, drags, touches and pinches
land on the same stars in both modes. On a phone (under 600 CSS pixels wide) the parts are
stacked, the map first, the column at the screen's width, the Nachrichten window closed until
Fenster → Nachrichtenfenster opens it, and a tap on the title bar shows its menus.

## The screen

- **Size and colours.** The prefs give 640 × 256; under 400 lines the screen is HIRES, above
  it HIRES|LACE, 16 colours from `p16.iff` (`FUN_00103d2a`): 0 #bbbbbb, 1 black, 2 #996600,
  3 #cc9900, 4 #003399, 5 #336633, 6 #3399cc, 7 #993399, 8 #cc33ff, 9 #33ccff, 10 #33ff33,
  11 #3333ff, 12 #ffff33, 13 #ff3333, 14 white, 15 #880000. Its pens (SA_Pens, data+0x3cc):
  DetailPen 14, BlockPen 11, text 1, shine 14, shadow 1, fill 9, fill text 1, background 0,
  highlight text 14. (`p256.iff` is the 256-colour palette for AGA machines, which use
  `image256.pff` on disk 2.)
- **Title bar and menus.** Blue (BlockPen 11) with white text (DetailPen 14), "Spaceward Ho! -
  player in MARS im Jahre 2000" (string at data+0x105c, with a hyphen). The menus are the
  Amiga's (the table at data+0x430, built by `FUN_00102d98`): Datei (Neu, Öffnen, Speichern,
  Zurücksetzen, Schließen, Aufteilen, Vereinen, Zug Ende, Zug Ende & Spielerwechsel, Drucken,
  Beenden), Optionen (Zugende erzwingen, Autospiel, Ich bearbeite die Züge, Kontrollzeit,
  Kampftempo, Nachrichten zeigen, Kämpfe zeigen, Warnungen ausgeben, Sound, Bildschirm),
  Schiffe (Schiffstypen, Neuer Schiffstyp, Liste der Flotten, Schiffbau / Verschrotten / Kampf
  zeigen), Galaxis (Spielervergleich, Liste der Sterne, Funkspruch, Vergrößern, Verkleinern,
  Ausgaben anpassen), Fenster (Technikfenster, Nachrichtenfenster, Fenster aufräumen), Info
  (Über Spaceward Ho!). The skin puts the remake's commands into these six, under the Amiga's
  words where the Amiga has the command, the rest under their own (and the remake's "Ho!" and
  "Befehle" menus). Each item's flags are 0x52, HIGHCOMP, and its IntuiText's FrontPen is 1
  (black), so the items are black on blue and the one under the pointer navy with white text
  (see "What Intuition draws").
- **The left column** (`FUN_00103d2a` lays it out from the fonts' heights): the star panel
  (`FUN_001052e8`: name in HoFont 13, Profit, Bev., Temp. in °C, Gravit., Metall in HoFont 11;
  the Terra./Met./Schf. bars, or "Aufträge:"; Besitzer and Info Datum for other stars), the
  fleet panel (`FUN_00105e9a`, `FUN_00106294`), the totals (`FUN_00104fa4`), and Technik
  Ausgaben or the players and the spending window.
- **Bars** (`FUN_001110fc`, star panel and Technik Ausgaben): 50 pixels tall at most, each
  coloured by its own height from the table at data+0x21bc: pen 4 (navy) up to 12 pixels,
  11 (blue) to 25, 7 (purple) to 38, 8 (magenta) above.
- **Numbers** (`FUN_0010eb24`): 51.000, 1.234.567, and from ten million on in thousands,
  12.345K; the totals' changes in money (`FUN_0010ec04`) in whole thousands or millions,
  "(+ $ 22K)", "(+ $ 3M)", in metal "(- 889)" (strings 90-93).
- **The map** (below) and its Amiga scroll bars; reports as white cards at the map's lower
  left ("--mehr--" while more follow); the Nachrichten window.

## The map

Read in `FUN_00104ade` (one star), `FUN_001048de` (the stars in view), `FUN_00123138` and
`FUN_001231e4` (Vergrößern and Verkleinern):

- **Four zooms**: 6, 9, 12 and 17 pixels to the light year (the view's +0x26); the menu steps
  between them, there is nothing between. The remake's map has 2 light years to its unit, so
  the skin's `T.zoomTo` keeps `view.s` at 12, 18, 24 or 34; the wheel, the menu and a pinch
  move between those four.
- **The starting zoom is 17**, the closest: a new player's preferences are made with the
  view's +0x26 = 0x11 (`FUN_00100c60`, which writes `THE_HO!.PRF`; the PRF on the disk holds
  0x11 too). The skin's first view (`T.fitView`) is 17 on the home star.
- **What a star shows depends on the zoom alone**, explored or not:
  - 6: an open circle, DrawEllipse 4 × 3 (9 × 7 pixels) in pen 0, the grey, for every star,
    yours too; the selected star gets a green one first (pen 10, 6 × 5). No names, fleets or
    satellites.
  - 9 and 12: the star's 16 × 16 picture (the player's view of it, record +0x0e; the small
    pictures are 86 records after the 32 × 32 ones, the same numbers as DOS: `s1007` for
    `i1007`), its name in white HoFont 9 centred under it.
  - 17: the 32 × 32 picture with its name in HoFont 11 under it. So 12.png, the game's start,
    shows the "?" pictures (unexplored) with names: that is the starting zoom, not a closer one.
- **The green ring**: at 17 picture 239 (DOS 500, the spiked ring) 12 pixels left and 9 up of
  the picture; at 9 and 12 picture 242 (DOS 501) 5 left and 5 up; at 6 the green ellipse.
  It is drawn first, under the star.
- **Fleets and satellites**: your fleets at a star get picture 531 (DOS 3114) 28 pixels right
  of the picture and 6 up (12 at the middle zooms), one for the star; your own satellites a white circle
  (pen 14, radius 16 or 8) round the picture's middle (`FUN_001172ee` counts them from your own fleet list alone; another
  player's satellites are not ringed: fixed 25 Dec 2026, CROSSOVER 34). At zoom 6 neither is drawn (the skin
  keeps the fleets there pickable for a drag). The classic skin's `T.markerAt` and `T.ownRings`
  hooks let the skin place them so.

## Windows

All placed by their tables; what each does, from its code:

- **Schiffsbau** (`FUN_00120e12`; the 238-pixel table data+0x2afa is the one for a 256-line
  screen): the big picture is the ship being built (the first order's type) with its cost
  ("$ %s [%c]", "[P]" for the prototype) and "%ld% fertig"; "Auf Warteliste" is two slots on
  this screen (one under 256 lines, three from 400), slot *i* is order *i* (type and count).
  A click on a type (`FUN_00121612`) adds one ship to the first slot already of that type, or
  fills the first empty slot, else beeps; a click on a slot (`FUN_001216f4`) takes one ship off
  it, its last ship takes the order out and, for the first slot, what was paid toward it; a
  click on an empty slot beeps; the big picture takes no clicks. Ok copies the window's orders
  back, Abbruch drops them. ("Neuer Typ…" is the remake's: the designer.)
- **Typen Manager** (`FUN_0012255c`, data+0x3088): "Typ verschrotten" is a toggle that marks
  the type to be scrapped at the end of the turn (`FUN_00122412` sets the design's +0x26; string
  661, "Der Typ wird dann zur nächsten Runde verschrottet"). "Name" (`FUN_00122474`) opens
  **Schiff umbenennen** (data+0x2fd4, 250 × 162: "Geben Sie einen neuen Namen ein / oder wählen
  Sie 'Benennen' an", a 14-letter field, Ok, Benennen, Abbruch); Benennen fills in a name the
  game makes up (`FUN_00123126`; here the ruleset's `designName`).
- **Aufteilen der Schiffe** (`FUN_001229ea`, data+0x326e): only the ships of the selected
  fleet's type at this star, in 4 × 2 cells of 145 × 41 pixels filled down then across (a
  cell a fleet: its count and the ship; an eighth fleet and more go into the last cell). A drag
  from one cell to another moves one ship, with Shift the whole cell (`FUN_001227fe`,
  `FUN_00122748`: the help line's "Klick mit UMSCHALTEN"); Guppieren (sic) puts every ship into
  the first cell (`FUN_00122950`), Vereinzeln one into each of the first seven and the rest into
  the last (`FUN_0012298a`). Ok makes the cells the fleets: the fleets of that type are filled
  from the cells in order, more made or left over removed, each with the lowest fuel among them
  and no orders. Abbruch changes nothing. The skin does this with the engine's mergeFleets and
  splitFleet (the ruleset's fuel and order rules, which are these for DOS 2.0). On a phone a
  long press before the drag stands in for Shift.
- **Spielervergleich** (`FUN_00123c0e`, data+0x35c2): nine figures, the ones the turn records
  for each player (`FUN_00119f18`'s caller): Profit total, Metall übrig, planets, ships and the
  five tech levels. Your score in each is 10 for every other player ahead of you and 5 for every
  one level with you; your picture (the man's or the woman's) goes down from "erster" by
  score ÷ (10 × other players) of the way to "letzter". So it is not three ranks: with two
  players a tie is the middle; with four, ahead of one and level with two is a third of the way.
  In 2000 there is no chart ("Es gibt keinen Vergleich vor dem Jahre 2010!"), nor for a player
  who has won or lost. **Info** (gadget 2, `FUN_00123a8c`) opens **Liste aller Spieler und
  ihrer Eigenschaften** (data+0x34ea): each player and his skill level (Neuling to Profi), and
  "Computerintelligenz: …" under the list; Ok goes back to the comparison.
- **Liste der Flotten** (`FUN_00122f78`, data+0x3322): your fleets but satellites, a line each
  (`FUN_00122d64`: "%s stationiert auf %s.", "%s fliegt von %s nach %s. Ankunft: %ld.", "%s soll
  %s %ld erreichen.", "%s hängt auf %s fest." when no star is in reach); "Gehe zu ..." selects
  the fleet and its star, or says a fleet in hyperspace can't be reached (string 727).
- **Liste der erforschten Planeten** (`FUN_001239ac`, `FUN_00123294`, data+0x33fc): nobody's
  explored planets, then other players', then yours; name, temperature, gravity, metal and
  "erforscht", "feindlich" or "meiner"; "Gehe zu ..." selects the star.
- **The Startup window** (`FUN_0010cd52`, data+0x40cc under 400 lines): shown when the program
  is started without a game. Spiel öffnen opens the file requester for a saved galaxy
  (`FUN_00108904`, "Name der zu öffnenden Galaxis:"); Neues Spiel the requester for a new one's
  file and then Neue Galaxis erstellen (`FUN_001084f2`); **Abbruch quits the program**
  (`FUN_001009e2(0)`). The skin's Spiel öffnen opens the ASL requester (below, "What Intuition draws"); Abbruch shows the empty screen, the web's
  stand-in for quitting (Datei → Startfenster brings the window back).
- **The Paßwort field** (Registration, data+0x1e22) is the hot-seat lock: at a turn of a game
  with several humans the program asks **Spaceward Ho! Spieleintrag** (`FUN_0010ce20`,
  data+0x41a4: "Identifizieren Sie sich:", Name, an 8-letter Paßwort, Ok, Info... for the game's
  information, Abbruch) and checks the pair. The remake keeps no passwords, so the field is
  drawn but disabled.
- **The fleet panel's lines** (`FUN_00105e9a`, strings 544-552): "Stationiert auf: %s";
  "Zielort: %s (Entf. %d; Dauer %d)" for a fleet bound for its last stop; "Unterwegs nach %s
  (E %d; D %d) via %s" with stops after the next; "Flotte zum Verschrotten." for one marked;
  then "Tank: %d/%d", "Tempo: %d" and, for colony ships, Voll or Leer, else **Schrott**: the
  fleet's ships × 3/4 of a ship's metal, rounded down (the DOS rules' scrap return for a
  human). "Keine Flotten auf diesem Planeten" (543) when there are none.
- **The totals' changes** (the turn's processing, `FUN_00119f18`'s caller): before a player's
  turn is worked out his metal, money and Profit total are kept, and afterwards the difference
  is stored; the panel shows that all through the next turn. The skin keeps the figures in
  localStorage as each turn is played (the classic skin's `T.beforeTurn` hook).
- **The welcome reports** are the Amiga's (strings 569-570): "Spaceward Ho! Amiga Version 2.0
  von Stefan Bebbo Franke." and "Grafiken von Howard Vives.", put in by the skin in place of
  the ruleset's credit line, as each skin's title credit follows the skin.

The other tables, kept here for a window the remake may add: **Konstruktion** (data+0x2d20,
502 × 182: "Name des neuen Typs" field at 36,38; Weite/Tempo/Waffen/Schilde/Mini at x 26,
y 78-138 with sliders at 140, 80 wide; Klasse, Entw.kosten, Prod.kosten, Metall at 250; the
class button at 350,89; Ok 71,157, Benennen 238,157, Abbruch 385,157), **SpielInformation**
(data+0x1d02, 544 × 158), **Nachricht senden** (data+0x360a, 522 × 182: 4 recipients and 20
message pictures of 48 × 42, Senden, Abbruch), **Sterntaufe** (216 × 128), **Autospiel**
(304 × 182), **Kampftempo** (280 × 152: Schnell–Langsam slider, "Animierte Kämpfe"),
**Kontrollzeit** (264 × 142), **Bildschirmeinstellung** (552 × 160), **Lizenz** (400 × 182),
**Kopierschutzabfrage** (248 × 128) and **drucke Karte** (132 × 36; `FUN_00125380` prints the
map at 17 pixels to the light year). Their remake counterparts are the classic windows in the
Amiga's chrome and type.

## What Intuition draws

The program builds its menus, gadgets and windows from plain Intuition structures: no
GadTools and no BOOPSI (it opens dos, intuition, graphics, layers, icon, diskfont, asl and
utility, data+0x240; its one NewObjectA-sized call is a graphics one). Intuition then draws
the menus, the gadgets' states, the window frames and gadgets, and asl.library the file
requester. Each is drawn here from the documented AmigaOS 2.0 behaviour, with the program's
own pens:

- **The screen's pens** are exactly the program's: `SA_Pens` in the ExtNewScreen's tag list
  (data+0x3e0: SA_DisplayID, SA_Pens → data+0x3cc, SA_Overscan 1, SA_Interleaved 1) points at
  `{14, 11, 1, 14, 1, 9, 1, 0, 14, ~0}`: DETAILPEN 14, BLOCKPEN 11, TEXTPEN 1, SHINEPEN 14,
  SHADOWPEN 1, FILLPEN 9, FILLTEXTPEN 1, BACKGROUNDPEN 0, HIGHLIGHTTEXTPEN 14. Nine pens, so
  no BARDETAILPEN/BARBLOCKPEN (V39): the menus are the old look, drawn in DetailPen and
  BlockPen (the NewScreen at data+0x408 gives the same 14 and 11).
- **Menus** (`FUN_00102d98`, the table at data+0x430): titles 5 pixels either side of their
  text (Menu.Width = TextLength + 10); items one line of the screen font high (TxHeight), at
  LeftEdge 0; each IntuiText FrontPen 1, JAM1, LeftEdge 0, or 16 for a `^` item (CHECKIT |
  MENUTOGGLE, room for the checkmark); a `~` item gets COMMSEQ and its letter, and 32 more
  pixels. Intuition fills the box with BlockPen 11 and frames it in DetailPen 14, 2 pixels at
  the sides and 1 at top and bottom (AROS `menutask.c` RenderMenuBG, "Amiga look", with
  MenuHBorder 4 / MenuVBorder 2 halved; in V37 the bar pens are DetailPen and BlockPen). The
  item under the pointer is complemented (HIGHCOMP; RKRM: the select box's bits inverted, on
  16 colours pen p → 15 − p): 11 → 4 navy, 1 → 14 white, 14 → 1. The title being shown is
  complemented the same way (navy, black text). A checked toggle shows the checkmark at the
  item's left, a `~` item the Amiga-key glyph and its letter at the right, both in DetailPen
  (AROS menudecorclass MENUCHECK, AMIGAKEY: a filled key with a cut-out italic A; **superseded 22 Dec 2026** by Kickstart 2.04's own, "The menus on the emulator"). A disabled
  item is ghosted with the pattern 0x8888 / 0x2222 in BlockPen (AROS RenderDisabledPattern);
  the remake hides items rather than disabling them, so this is only in the CSS. The program
  has no separators; the remake's are drawn as a GadTools bar label (2 pixels of DetailPen,
  AROS `gadtools/menus.c`). The Amiga-keys answer Ctrl, Command or Shift + the letter (Alt did until 9 Dec 2026: the same keys as every skin, `docs/STATUS.md`, Keyboard shortcuts).
- **Gadget states.** Buttons and toggles are BOOLGADGETs with Flags 0, that is GADGHCOMP
  (`FUN_001022ba`): while held, Intuition complements the select box, so a button turns dark
  red (15) with white text and its bevel turns round. A GADGDISABLED gadget (table flag
  0x10000) is ghosted with 0x8888 / 0x2222 in SHADOWPEN (AROS `gadgets.c`). The toggles'
  pictures are the program's, not Intuition's: off is a raised oval (white left, black right),
  on a recessed one filled with pen 6, from the captures (11.png "Anfänger" and "Neuling";
  21.png "Typ verschrotten" off is pixel for pixel the off radio). The skin had the off oval
  recessed; it is now the capture's. "Typ verschrotten" ticked is the "on" radio picture (seen on the emulator, 22 Dec 2026;
  the skin had drawn a box until then).
- **String gadgets** have a StringInfo and no StringExtend (`FUN_001022ba`), so Intuition draws
  their text in TEXTPEN 1 on BACKGROUNDPEN 0, active or not, and the character under the
  cursor on FILLPEN 9, a whole cell at the end of the text (AROS `strgadgets.c`, written to
  match V37). The skin hides the browser's caret and draws that cell. (Corrected 23 Dec 2026 from the emulator's Kickstart 2.04:
  the ROM complements the cell instead, so pen 0 shows as 15, #880000, and the text's pen 1 as 14, white; past the text the cell is the
  font's nominal width, tf_XSize: 7 pixels in HoFont 13, whose space is 4. The skin now does both, with each font's XSize read from its file.) (Fixed on the way: the
  rename field sat over its two lines of text.)
- **Window gadgets**, from each NewWindow's flags: the program's windows (data+0x1870)
  have only a drag bar; the About window (data+0xef6) drag and depth; Technik Ausgaben
  (data+0x31c) close and depth; Nachrichten (data+0x2ec) close, depth and sizing, which brings
  the zoom gadget the capture shows. Close, depth and zoom are the captures' pixels; a held
  gadget shows its frame recessed (AROS windecorclass, IDS_SELECTED). The **sizing gadget** is
  in no capture: it is drawn as AROS draws SIZEIMAGE (18 × 10 hires, a triangle; the inactive
  window's without fill) and sizes the window, not below the NewWindow's 240 × 120.
- **Requesters**: the program calls no AutoRequest or EasyRequest; its messages are its own
  windows (the drag-and-depth "Spaceward Ho!" window), so nothing more is Intuition's.
- **The ASL file requester** (`FUN_00108904` → `FUN_0010840e`: asl's AslRequest with the hail
  string 716 "Name der zu öffnenden Galaxis:", arp.library's when that is there): asl.library
  37 draws its own window on the program's screen: the file list with its scroller, Drawer and
  File fields, OK, Volumes, Parent and Cancel (asl.doc; AROS `asl/filereqhooks.c` has the same
  gadgets), in English, as 2.0's asl had no locale. Spiel öffnen and Datei → Öffnen... open
  it; its file is the galaxy this browser keeps, and Volumes stands for the disks (the
  browser's file picker). Its close gadget closes it (until 25 Dec 2026 the title lay over the gadget and a press went to the title: found by
  `real-play`, which shared made answer the Amiga's questions in 0db57957).

Sources: the program (above); the AmigaOS 2.0/3.x include files and the RKRM Libraries' rules
as reimplemented and commented in AROS (`compiler/include/intuition/screens.h`,
`rom/intuition/menutask.c`, `strgadgets.c`, `gadgets.c`, `windecorclass.c`,
`menudecorclass.c`, `barlabelclass.c`, `workbench/libs/gadtools/menus.c`,
`workbench/libs/asl/filereqhooks.c`, github.com/aros-development-team/AROS, fetched October
2026). The RKRM text and the Amiga NDK hosts were not reachable from this session (only
GitHub was), so the RKRM rules cited are from those sources and memory, not quoted.

## The menus on the emulator (22 Dec 2026)

FS-UAE, the Kickstart 2.04 setup of "On the emulator, Kickstart 2.04" (17 Dec), with no galaxy open (the program's start: most
items ghosted, the menus with their first labels). Exact captures in the private repo, `audit/amiga-2.1/captures-ks204-emu/menus-22dec/`
(its README has the glyphs as pixel grids). Jake's own Kickstart 2.04 menus (`captures-ks204`, shots 636-641) agree wherever
their smoothing lets a pixel be read: the 2-pixel sides, the key glyph at X 161-183 and the right border at 201 in Project. Seen,
and the skin changed to match (the last block of `js/skins/amiga/style.css`; `sizeMenus` in `js/skins/amiga/ui.js`):

- **The checkmark** is a 15 × 8 black box with a grey tick, 2 pixels into the item, its top the item's top. The skin had AROS's
  black tick on white.
- **The Amiga-key glyph** is 23 × 8: grey, its four corners black (2 pixels each), a bold slanted black A. The skin had an
  18 × 8 one drawn from Jake's smoothed Kickstart 3.1 captures.
- **Under the pointer** the item's select box is complemented: white to black, black to white, grey to dark red. So the tick
  turns dark red on white, and the key a dark-red box with a white A. (The skin had already the black item and white text.)
- **Ghosted items**: one pixel in four set to white, on alternate rows two pixels apart (0x8888 / 0x2222), fixed to the screen,
  so with 13-row items every other item starts the pattern a row later. The skin had a 2 × 2 pattern.
- **The box**: 2 pixels of black at the sides and 1 at top and bottom, 2 blank columns inside the sides; the select box runs
  between those. **A title's black box** starts a pixel to the right of where the skin had it, its text where it was (Jake's
  2.04 shots agree), so each menu's box is a pixel further right too.
- **The width** of each menu, read from the 68000 code of `FUN_00102d98` (@102eca-102f6a; the decompile garbles it): an item's
  Width is 16 for a toggle (`^`, its text at 16), 32 more for an Amiga key (`~` and its letter), and `TextLength` of its text in
  HoFont 13, but counted over the whole table entry's length, prefix included. So for a toggle or a key it measures past the
  text, through the NUL (HoFont's default glyph, 9 pixels) and the next entry's first characters ("1", its `^` or `~`, or "0"
  before the next menu). Every item gets the widest one's. With the English table (texte.pff) this gives each box the
  emulator drew, to the pixel: Project 194, Options 136, Ships 167, Galaxy 144, Windows 155. The program sizes the menus once,
  from its first labels: the Ships items start as placeholders padded with spaces ("No Ships             ") and are relabelled
  later. ~~The remake measures its own current labels, so its Ships box widens with a long one ("Build Ships at Adhara") where
  the Amiga's keeps 167.~~ **Done 25 Dec 2026**: `sizeMenus` measures the Ships box from the program's first labels
  (`SHIPS_FIRST`: the German 2.0's table, read from its program, and texte.pff string 842 for the English 2.1), so it keeps
  its first width whatever the labels become. Other languages have no original table: there it is measured from the labels shown.
- **The key's place**: Intuition puts the letter in a cell as wide as the menu's widest key letter and 1 more, at the select
  box's right end, and the glyph 3 pixels before it. So it is 36 pixels from the end in most menus and 38 in Project, whose W
  is 11 wide.

~~Not changed: the vertical place of the box and its items, which the remake has from Jake's captures (the emulator's screen bar
is 17 rows, Jake's 15: item 3 of "What is still guessed" below, before this section's list).~~ **Done 24 Dec 2026** (the emulator decides,
item 3): the box keeps its top edge on row 14 and has a blank row inside its top and bottom edges, so the items are a row lower
and the box a row taller at each end; each of the five boxes' edges now on the emulator's rows and columns (Ships narrower, as
above). What still differs inside them is which items are ghosted, as the captures had no galaxy open. One oddity seen and not followed:
with no galaxy open, the emulator drew Close's key letter as a lower-case "w"; Jake's shot 636 (a galaxy open) has "W", as the
table does.

**The German 2.0's menus with a game open (25 Dec 2026).** DEMARS (`M3.HO!`) open in the German 2.0 on the emulator, each of
the six menus held open (Datei, Optionen, Schiffe, Galaxis, Fenster, Info; Optionen also with Autospiel under the pointer), the
remake on the same file. Found and fixed, in both versions (the English 2.1's captures above show the same):

- **The items' text was a row low**: each item's letters start one row below its select box's top, the remake had two. The key
  letter likewise, and a pixel too far right; the key's glyph was right and stays.
- **Ghosted items were faded**: `js/os/base.css` gives every disabled button opacity .45, which the menus didn't cancel (the
  dialogs' buttons did), so a ghosted item was grey instead of black with white dots.
- **The ghost dots' phase** was the item's, not the screen's: white at the screen's x 1 mod 4 on even rows and 3 mod 4 on odd
  ones, whatever the menu. `ui.js` now sets it from each ghosted item's place as its menu opens (as it already did for dialog
  buttons).
- **Schiffe's width**: above.

After this every pixel below the strip agrees with the emulator in Optionen, Schiffe, Galaxis, Fenster and Info, and in Datei
all but Speichern: the strip itself differs only by the pointer and the remake's own Befehle and Ho! titles. **Open:** the 2.0
ghosts Speichern and Zurücksetzen while nothing has changed since the file was opened or saved (`FUN_0010708c`: Datei items 2
and 3 off while the word at 0x204640 is 0; `FUN_00109fe2`, the save, clears it, and some seventeen places set it, in
`FUN_00106f24`, `FUN_0011146e`, `FUN_001120d4`, `FUN_00112960`, `FUN_00112d6a`, `FUN_001191f4`, `FUN_00120e12`, `FUN_00121cda`,
`FUN_00122412`, `FUN_001229ea` and `FUN_00124aa0`). ~~The remake keeps Speichern on, and Zurücksetzen on once Speichern has kept a
state; which of the remake's actions count as a change needs those functions read first.~~ **Done the same day.** Read: the
places are Schiffsbau's OK (`FUN_00120e12`), a new design (`FUN_00121cda`), Aufteilen's OK (`FUN_001229ea`), a type marked for
scrapping (`FUN_00122412`), Verschrotten (Schiffe's item 5, `FUN_00117cac`, from `FUN_00106f24`), Ausgaben anpassen
(`FUN_00112960`), pressing a spending or research bar (`FUN_0011146e`, `FUN_001120d4`: set as the drag starts), dragging the
build list into another order (`FUN_00112d6a`), a fleet sent (`FUN_001191f4`) and Funkspruch (`FUN_00124aa0`): everything that
changes what the game file holds, and nothing that only selects, scrolls, zooms or sets an option. Zug Ende (`FUN_0010993c`) and
the save (`FUN_00109fe2`) clear it. The English 2.1 has the same: its flag at 0x203bfc, set in 18 places in eleven functions, the
same two items. Built (`changed()` in `js/skins/amiga/ui.js`): a change is a difference in the game file the remake would write
(`HOGameFile20.fromRemake`, its view left out), against the clean state taken when a game is opened, at a new year or player, at
Speichern and after Zurücksetzen; Zurücksetzen goes back to that state (the file as opened or last saved), or after a reload to
Speichern's copy. One difference, kept: the program's flag stays set after a change is undone, or after a bar is pressed and let
go at the same value; the remake's comparison then finds no change. Tested on the page with DEMARS: ghosted after opening, after
a fleet row clicked, after Vergrößern and after a click on the reports; on after Verschrotten; off after Speichern; on after
Nicht verschrotten; off after Zurücksetzen, with the saved mark back. Not tested: a game the Amiga file can't hold (another
version's rules on this skin), where `fromRemake` may fail and both items stay on as before.

## What is still guessed, and why

Only a real Amiga with Kickstart 2.04 (or an emulator with that ROM, which Jake would have to
supply) can settle these:

- ~~**The menu checkmark and Amiga-key glyphs**~~: settled on the emulator, 22 Dec 2026 ("The menus on the emulator"). The bar
  label's look for the remake's separators is still AROS's (the program has none).
- ~~**The menu frame's thickness**~~: settled on the emulator, 22 Dec 2026 (2 pixels at the sides with 2 blank inside, 1 at top
  and bottom). Where the box sits under the bar stays Jake's (the emulator's bar is 2 rows taller).
- ~~**The string cursor**~~: the emulator's ASL File field (22 Dec 2026) shows the character in white on a dark-red cell, as
  Jake's real Amiga showed in the program's own fields, and as the skin draws it. Still open: whether the program's own fields
  draw in the screen font (the captures' field shows a proportional font, so the skin keeps HoFont) or topaz 8.
- ~~**The sizing gadget** and the pressed window gadgets~~: settled on the emulator, 17 Dec 2026 ("On the emulator, Kickstart 2.04").
- ~~**Complementing pictures**~~: settled on the emulator, 22 Dec 2026 ("Settled on the emulator, 22 Dec 2026", below).
- ~~**"Typ verschrotten" ticked**~~: settled on the emulator, 22 Dec 2026 (below). **The ASL requester's exact layout and sizes:**
  measured on the emulator, ~~not changed~~ lined up with it 23 Dec 2026 (below).
- ~~**Which Kickstart the captures used**~~: the window gadgets are now Kickstart 2.04's, from the emulator (17 Dec 2026).
- ~~**The order within the explored-planets list**~~ (read 22 Dec 2026: `FUN_0011468c` is the
  star's quality for the player, -1 unexplored, as DOS 2.0's; `FUN_00123294` sorts nobody's by it,
  best first, other players' by name and then by it, yours by name, swap sorts, the names as signed
  bytes; the list holds the stars seen owned too, and such a row shows string 734 in place of the
  climate (the callback @12377e). The skin now does all of that; it had sorted each group by name and
  left out the stars seen owned only.) **Its columns**: the program pads each part with spaces to a
  pixel width (`FUN_00123688`); the skin uses columns.
- **Abbruch on the Startup window**: the program quits, which a web page can't.
- **Long press for Shift** in Aufteilen, on a touch screen: the Amiga had a mouse.

## Rules differences found

Rules stay with the ruleset; these are what the Amiga's code does differently from the DOS
2.0 ruleset as the remake has it (none of them is changed by the skin):

- **Two build slots, not three, on a 256-line screen.** The player record keeps three
  (design, count) slots as DOS does, but the Schiffsbau window only edits as many as its table
  has (`FUN_00120e12`: 1 under 256 lines, 2 to 399, 3 from 400), so on the standard PAL screen
  a third order can't be given. The skin's window has the Amiga's two.
- **A fleet scrapped in hyperspace: whose metal report 1016 shows.** As in DOS 2.0 the report
  names "star −1", read from the galaxy header before the stars (`FUN_0011aa10` @11ab40-11ab82,
  the report's case 0x10 in `FUN_0010dc66`: `star × 0x22 + galaxy + 0x52`, a C string), and
  the name is empty there too (the high byte of slot 17's home star, +0x30). But the Amiga
  reads the header big-endian, so the owner it tests (+0x1c) is slot 7's home star itself:
  the metal is shown when that number is the scrapping player's (a Random galaxy: player 7),
  where DOS shows it only for player 0 when slot 8's home is star 0. The `amiga` ruleset
  (13 Dec 2026) plays the Amiga's (`js/rules-dos.js` `limboAmiga20`); the patch's `scrapLimbo`
  reports it "at hyperspace" with no metal.

**Settled: "Typ verschrotten".** It marks the type for the end of the turn and can be taken
back before then (`FUN_00122412`: the toggle gadget's state into design +0x26), and the
turn scraps it (`FUN_0011aa10`, called by `FUN_00119f18`: the fleets of a marked type, then
the type out of the queues and the list). The remake's DOS ruleset used to scrap a type when
it was ordered, so the skin asked first. DOS 2.0's own code does what the Amiga does
(`LISTSHIPTYPESDLGPROC` @10e8:0a23 toggles +0x26; `FUN_1040_0fca` scraps it in the next
turn's first pass), as do Mac 2.0.1 (`ListShipTypes` @11116e) and 1.2 (@110fc0), so the
ruleset now marks (`rs.flagScrapDesign`, `docs/dos-findings.md`) and the skin's toggle is
the mark. The build window (`FUN_00121612`) queues a marked type, as DOS does
(`rs.queueMarked`).

**Settled: Verschrotten (a fleet).** Schiffe's "~VVerschrotten" (strings 18 and 19,
"Verschrotten" / "Nicht verschrotten") marks the selected fleet and takes the mark off, and
the panel then says "Flotte zum Verschrotten." (string 544), as DOS 2.0 does (`FUN_10f0_0000`,
the German DOSHO.EXE's "Flotte zum Verschrotten."); the turn scraps it (`FUN_0011aa10`). The
ruleset now marks fleets too (`rs.flagScrap`), so the skin's item is the mark and Amiga+V
answers it. Read again in the program: the item (`FUN_00117cac`) sets the selected fleet's +8 to 1
minus itself and redraws the fleet panel (`FUN_00106294`) and the menus (`FUN_00118746`),
with no sound. Nothing that gives orders reads +8: the only readers are the panel's line
(`FUN_00105e9a`, string 544 in place of where the fleet is going) and the turn's scrapping
(`FUN_0011aa10`; the computers' own plans set it, and new fleets clear it in
`FUN_001170e4`), so a marked fleet can still be sent anywhere, as in DOS 2.0 (whose only
readers are the menu `FUN_1090_0388`, the panel `FUN_1088_26be` and `FUN_1040_0fca`), Mac
2.0.1 and 1.2 (`DrawSelectedFleetInfo`, `ScrapFleetsAndTypes`). The mark is carried out in
the next End Turn's pass for the player (`FUN_00119f18`): after the "updated to the year"
report and the computer's plan (`FUN_0011302c`), before the losing colonies, mining,
shipbuilding and moves (`FUN_0011a62e` ...), as DOS's `FUN_1040_0038` orders them; each
marked fleet gets report 1016 (string 585, "Ihre Flotte von %s auf %s wurde für %s Metall
verschrottet."), its metal shown only when the fleet was at your own star (`seq` of the
star's owner @11ab5a-11ab6e, as DOS @1040:117b-119b). The same rules as the ruleset's.

The scrap value, queue clicks and the comparison's figures read here are DOS 2.0's. ~~The bars and organizing ships the same~~
**Corrected 13 Dec 2026:** the bars trade with Savings alone (Savings' own with Technology; first written
"Technology" that day, wrongly: star −2, the slot `FUN_00112488` keeps for the trade, is Savings) and Organize Ships counts at most 7 fleets; these and the turn's
rules, routine by routine, are in `docs/coverage-amiga20.md`.

**Ausgaben anpassen (Fix Spending), 14 Dec 2026:** one command puts every colony right at once (`FixNextSpendingBar`
`FUN_00112656`), and each line (strings 341-344) comes in a requester with the cowboy (image 238) and one button (string 2:
"Ok, ok", German "Ok"), one after another. The skin's `fixSpendingAm` (`js/skins/amiga/ui.js`) shows them so, with the alert
window's look (`alertWindow`, class `am-wfix`); `docs/coverage-amiga20.md`, difference 12. Checked 14 Dec 2026 in a headless
browser, English and German (one and two lines in turn, the bars put right, no page errors).

## Text

The Amiga's German is SOFTGOLD's own translation, in `texte.pff`, not the German DOS 2.0's
(`HO.PRS`, `js/lang-data.js`). The skin uses the Amiga's words for everything it draws itself
(menus, window titles, buttons, panels, list lines, the welcome); the report texts stay the
ruleset's language. Compared string by string (406 of the Amiga's are word for word the DOS
ones, 141 are close but differ, 267 are the Amiga's own: its windows, menus, file and printer
messages), the **reports** (Amiga 569-627, DOS 672-730, in the same order) differ in only
these:

| Amiga | DOS German 2.0 |
|---|---|
| Spaceward Ho! Amiga Version 2.0 von Stefan Bebbo Franke. | Spaceward Ho! Version 2.0.1 von Peter Commons. |
| Sie haben %s nicht genug unterstützt %s. Das Volk rebelliert und gehört nun zu %s. | Sie haben %s nicht genug unterstützt. Das Volk rebelliert und gehört nun zu %s. |
| Achtung: Sie terraformen %s, einen Planeten, der niemals Profit abwerfen wird. | … %s, ein Planet, der niemals … |
| Ein Vulkanausbruch auf %s hat die Temperatur drastisch auf … angehoben! | Ein Vulkanausbruch hat auf %s die Temperatur … |
| Ihr %s kann %s nicht mehr erreichen. | Ihre Flotte von %s kann %s nicht mehr erreichen. |
| Die Flotte von %s wurde bei %s auf dem Weg nach %s aufgehalten. | Die Flotte von %s macht halt auf %s auf dem Weg nach %s. |
| Sie haben %s erforscht. Schwerkraft: 1.04G. Temp: 126.6°C. … (decimal point) | … Schwerkraft: 1,04G. Temp: 126,6°C. … (decimal comma) |
| Sie werden aus dem Spiel gelöscht. | Sie wurden aus dem Spiel gelöscht. |

Among the alerts and labels the Amiga's are mostly shorter or reworded (for example "Es gibt
keinen Vergleich vor dem Jahre 2010!" for "Keine Vergleiche vor dem Jahre 2010.", "Diese
Flotte ist zur Zeit im Hyperraum, Sie können sie derzeit nicht erreichen!" for "… und kann
nicht angefunkt werden, bis sie den nächsten Zielort erreicht.", "Technik Ausgaben" for "Tech
Ausgaben", "(+ $ %s)" for "+ $%s", the labels without the DOS colons and ellipses, "Schilde"
for "Schilder"); the messages between players' words lower-case ("ich mag", "ich hasse").

**Other languages.** The skin's words (`WORDS` in `js/skins/amiga/ui.js`, and its New Game,
Registration, About and menu words) are the Amiga's German, the Amiga 2.1's own English for a game
played in English (`docs/amiga-21.md`, "The Amiga English in the remake"), and the remake's French, Turkish and Spanish, translated from the Amiga's
own words, so a game in those languages shows them and never German (the skin follows the
interface's language, `js/ui-lang.js`; with no game and none used yet, the Amiga's German).
Numbers are written "51.000" in German, Turkish and Spanish, "51 000" in French; temperatures
are described under "Temperatures" below. The End Turn picture: the Amiga's own German one,
"Zug Ende / Amiga+Z", in German and, as released, in English (the English 2.1, which the author
put out much later, keeps the German pictures, in 16 and in 256 colours: `docs/amiga-21.md`,
"The author's own discs"); the patch (fix `amigaEndTurnEn`) shows "Do Turn / Amiga+Z", the Amiga
English's own word for the command. French, Turkish and Spanish never had an Amiga release:
their buttons are the remake's own, drawn into the German one in its lettering
(`tools/skins/amiga_endturn.py`, `sprites/endturn*.png`), and show by default. `docs/translations.md`, "The
remake's interface".

## Temperatures

Read from the program (Ghidra; German 2.1, and the English 2.1 for the same three places, whose
arithmetic is identical): the temperature is a word in tenths of a degree Fahrenheit
(`planet + 0x3a` or `+ 6`, plus 720, less the player's home temperature, `player + 0x28`). In
the star panel (`FUN_00105278` @105436-105484), the explored-stars list (the row function at
@12393a, @1239a8-1239fe) and the exploring report (`FUN_0010ddf6`, message type 31, report 600,
@10e034-10e0b6; the message is made by `FUN_0011c6be`) it is worked out the same way:

1. F = (value ÷ 10, `divs.w`, truncated toward zero) − 32;
2. C = (F × 5) ÷ 9, truncated toward zero (`divs.w #9`);
3. written with "%d.%1.1d%cC" (strings data+0xef0 and +0x2d1c; for the report, string 600
   "…Temp: %d.%1.1d°C…", and English 600 "%ld.%1.1d°C") with the arguments C, |C| mod 10 and
   0xb0 (°). So the digit after the point is the last digit of the whole degrees: 22 °C reads
   "22.2°C", 37 °C "37.7°C", −3 °C "−3.3°C", 0 "0.0°C".

Both Amiga languages show °C, and nothing in the Amiga is shown in °F. The skin shows exactly
this in English and German (`amigaC`); the patch (fix `amigaTenths`, docs/fixes.md) writes the
real tenths of °C, truncated. The volcano report (584, "…auf %d.%1.1d°C") and the revolt report
are never made in 2.0 (no random events, `docs/dos-findings.md`); its formatter in any case
passes the star's name only, so the real Amiga would print stack leftovers for the numbers.
**22 Dec 2026 (Jake: "Show °C everywhere"):** every language shows this °C, the remake's own French,
Turkish and Spanish too (the Turkish had shown °F, following iOS's Turkish), and so does the Amiga
ruleset in every other skin (`js/engine.js` `panelFormat`: the panel, the explored stars and the
reports, with a point as the Amiga writes it, and the patch's real tenths).
The player's °C/°F choice (docs/roadmap.md 4h: the Ho menu's Temperatures…) works here too: °C is
this arithmetic in every language, °F the program's whole
degrees, `trunc(tenths / 10)` with the unit ("72°F"); "As the original" is what is described above.

## The sent messages (strings 615 to 619)

`FUN_0010ecd8` (the report formatter; German `FUN_0010ddf6`) fills the five "you send a message"
reports (types 46 to 50, strings 569 + type) from a record made when the turn runs (@11a57e:
type = the message's kind + 10, the star or player it is about, and the recipient): the
**recipient's name first, the subject second**. The German format takes both ("Sie senden einen
Funkspruch an %s: Sie mögen %s."; for a player as the subject, a "Dich" or the name). The
English 2.1 format has one blank ("You send a message saying you like %s"), so it prints the
recipient's name where the subject should be. The English skin shows that as released; the patch
(fix `amigaChatNames`) shows 2.0's "You sent a message to Paul saying you like Kansas." The
German is the same as 2.0's German and shows as it is.

## Where the German skin's words differ from the Amiga's own

Checked against `texte.pff`, the window tables and the program's strings (October 2026, with
the English likewise): the skin's German is the Amiga's own wherever the Amiga has a line for
the purpose. Replaced: the revert question is the Amiga's string 36 ("Wollen Sie wirklich zum
zuletzt gespeicherten Spielstand zurückkehren? Alle Änderungen gehen verloren!"); the reports
the Amiga words differently from the German DOS 2.0 (582, 592, 594, 624 and the exploring report
600 with its decimal point and °C) are the Amiga's (since 22 Dec 2026 the amiga ruleset's, `js/rules-amiga.js` `reword` and the engine's °C, so every skin playing the Amiga rules has them). Left as the remake's, since the Amiga has no
line (or none of that purpose): "Wählen Sie eine Ihrer Kolonien." and "Wählen Sie eine Flotte."
(the Amiga does nothing), the scrapping question, "Keine Schiffsbaugelder: Schf. im Sternfenster."
(the Amiga's nearest line is report 587, "Sie haben auf %s Schiffe in Auftrag gegeben, aber kein
Geld dafür angelegt.", a report and not a note in the window: for Jake), "Haltung:", the commands
the remake adds, and the preferences' words.

## The remake's controls in the Amiga's screen

Every control the ruleset gives a star and its fleets (Build ships, Evacuate, Stay here, Split,
Plan route, the stance, Arrive late, Scrap, Merge, Review battle, …) stays the classic page's
own: the classic planet box is kept out of sight, and its controls are the title bar's
Befehle menu and the right-click (long-press) menu of the star and fleet panels. Double-click
the star panel for Schiffsbau, a fleet row for Aufteilen der Schiffe (a fleet of several
types: the classic window). Under rules other than 2.0's the panels show what those rules have
(a sixth research bar, Terraform and Mine without Ship, …) and the windows the skin hasn't
(the designer behind "Neuer Typ…", New Game for another version, Preferences, the battle
replay, …) are the classic ones in the Amiga's type and chrome. The title screen keeps the
remake's own lines (title, version, credits, Skin, OS look and Pixels, New game, Continue,
Import, How to play, the legal link) under the Amiga screen.

## The classic skin's hooks it uses

`T.mapPixel`, `T.mapBg`, `T.bgStars`, `T.mapFont`, `T.planetPx`, `T.drawStar`, `T.markerAt`,
`T.ownRings`, `T.zoomTo`, `T.afterDraw`, `T.fitView`, `T.beforeTurn`, `T.techBars:
'vertical'`, `T.panel`, `T.afterMsg`, `T.window` (with `fleets` and `stars`), `T.newGame`,
`T.menus`, `T.lookOptions` and `T.api` (what a skin's hooks may call), all in
`js/skins/classic/ui.js`; a skin that leaves them out is drawn as before.

## Tools used

amitools 0.8.1 (`hunktool`), unicorn 2.1.4 (running the decruncher), Ghidra 11.4.2 (headless
decompile and listing), capstone 5 (spot disassembly), fontTools (the fonts), Pillow, and
Playwright with Chromium for the side-by-side screenshots.

## Display audit (3 December 2026)

`docs/display/amiga20.json` (`node tools/display-audit.js amiga20`): every one of the German 2.0 program's 861 functions
(`decompiled/amiga-2.0-de` in the private repo). Which reach the screen is the decompile's call graph: 355 functions reach an Intuition,
graphics, layers, diskfont or asl call or write a menu item, through the allocator, a decoding loop and an empty stub cut out (none of them
shows anything); 245 of those are real functions, read one by one in `all.c` beside the skin (the rest are jumps). 203 matched, 46 not
shown (the program's files, the shared game file, play by mail, copy protection, printing, quitting, and the engine's out-of-memory
messages), 610 internal. Five of Ghidra's "thunks" are a jump with an unnamed routine after it (the menus' dispatch, a click's dispatch,
the main loop, a list's scroll, Schiffsbau's types redrawn); each has its own row. Fixed then (b9b1e7f1):
- **Datei > Aufteilen and Vereinen**: the program splits the game file for play by mail; the skin had them run the fleet Split and
  Merge. Ghosted then. (In the German 2.0: FUN_0010708c, the menu's ghosting; FUN_00126464 and FUN_0012682a, Aufteilen and
  Vereinen. In the English 1.05: FUN_00107198, FUN_00127760, FUN_00127b7c. Built 23 Dec 2026: What is left, item 5.)
- **Schiffe > Kampf auf %s zeigen** (string 20): the German item had said "Kampf ansehen".
- **SpielInformation** (FUN_0010ceca, table data+0x1d02, 544 × 158): Spieleintrag's Info.. had opened the players' list. Built from the
  table: the cowboy on white, the galaxy in a sentence (strings 691, 695-709), the year (692), the game's people in a list; Ok hands back
  the name picked. Captured on the emulator 17 Dec 2026 and matched to it ("On the emulator, Kickstart 2.04").

The English 2.1's display changes are `docs/amiga-21.md`'s. The tools are `audit/amiga-2.0/tools` in the private repo.

## The German 2.0 against the remake in German, 24 Dec 2026

Jake (24 Dec 2026): "remember that the Amiga 2.0 needs the tests, too. It's the original - the 2.1 was only released online to
provide English … So we have to make sure the 2.0 runs the same deal - which probably means testing our German on it."

FS-UAE from the private repo's kit (`emulators/amiga/cloud/`, `run20.fs-uae`), the German 2.0 opening its own save DEMARS.HO! at 2010
(the private repo's `audit/game-files-20/DEMARS-2010-german-2.0.HO!`), against the remake importing the same file with German chosen on
the title screen. The same file was then opened in the English 2.1.

- **The same to the pixel:** the title bar, the star panel (Gedi), Tech Spending.
- **Fixed:**
  - The totals' change in money rounds: "(+ $ 30K)" for 29.786, where the remake cut it to 29K. Both programs round (the 2.0's
    FUN_0010ec04, the 2.1's code at 0x10fcda: millions as (n + 500.000) / 1.000.000, else thousands as (rest + 500) / 1.000, else the
    rest); the 2.1 showed "(+ $ 30K)" for the same file.
  - Opening a file goes to that year's reports, as DOS 2.0 does: the year's report on the map's card with "--mehr--", the reports in
    Nachrichten. The remake had put its own "Welcome back" in their place for the Amiga rules. Each program looks for report 10 with
    the year (the 2.0 the word at +2, FUN_0010e95a in the private repo's `decompiled/amiga-2.0-de`; the
    2.1's FUN_0010fa1c the long at +4) and, finding none, starts at the first report: that is why the 2.1 opened the 2.0's file at
    the two credits ("…version 2.1 by Stefan Bebbo Franke.", "Graphics by Howard Vives."), a difference between the versions' files,
    not the remake's to copy.
  - An imported game file opens in the player's chosen language, as New Game does (the file holds none). Before, a German player got
    the reports in English.
- **Open, from this comparison:**
  - The 2.0's fleet list showed "Ein Betrachter (1/1) Späher" and "Ein Mutter (2/2) Kolonieschiff" with no row selected, where the
    file holds two scouts and the colony ship; the 2.1 with the same file listed "One Betrachter (1/1) Scout" twice, the first
    selected, as the remake does. Not read yet in the 2.0's code.
  - ~~Both programs opened the file with the map scrolled (Dope, Ain, Gotham, Quark… in view), where the remake opens at (0, 0)~~:
    read and built 24 Dec 2026. Opening a game (`FUN_00108b12` @1089c4, both versions) calls `FUN_00106924` with the current colony's
    star: on each axis, a star past the last visible step scrolls by just enough, one at or before the first puts the first at the
    star's coordinate − 1, kept within the scroll's range (`FUN_00121c64`, `FUN_00121c0a`). Gedi at (13, 19) with 13 rows showing
    scrolls 8 rows down, as both programs drew it; a home star already in view leaves (0, 0) (the English 2.1's new game, still 102
    pixels from raw-start.png, the pointer and the 11 before). The stars now sit where the German 2.0 put them.
  - The 2.0 draws its prop gadgets in the old look: a white knob with a black outline over a black track (the map's bars, the fleet
    list's, Nachrichten's), where the 2.1 has a plain white knob over the dithered track. Seen on the emulator; not built yet.
    **Measured 24 Dec 2026** (DEMARS 2030 in the German 2.0, FS-UAE's exact shot `emu/d30-main2.png` of the kit): every bar has a white
    frame, a row at its top and foot and two columns at each side (the map's vertical one x 623-624 and 637-638 from row 25); the track
    inside it black; the knob plain white, two black columns in from the frame at its sides; a vertical knob reaches the frame at its
    ends (the fleet list's: frame row 114, knob row 115; ~~at the top~~ not so: a row in, 25 Dec 2026, "The German 2.0's windows on the emulator"), a horizontal one stands a row in from the frame at top and foot and two columns
    from its left end (the map's: frame rows 246 and 254, knob rows 248-252 from x 261). The knob's size and place are the program's
    (0x10ca9c, FUN_00120d3a's): size (visible − 1) × 0xFFFF / (total − 1), place top × 0xFFFF / (total − visible); Nachrichten's 11 of
    its 74 rows for 8 reports and 2 visible. ~~Not built yet: the skin still draws the 2.1's.~~ **Built 24 Dec 2026** for the map's two
    bars, Nachrichten's and the fleet list's (`html.am-old`, set for German: the skin's own program; `js/skins/amiga/style.css`, the
    map's knobs in syncMapBars, the lists' in scroller() by rows). Measured whole with Nachrichten and the card closed
    (`emu/d30-c.png`): the map's vertical frame rows 25-236, its knob 88-180; across, the frame x 257-606, the knob 261-526. Intuition
    rounds the knob's size up (Nachrichten's 10.4 drawn 11) and its place to the nearest or up (61.9 drawn 62: not yet told apart).
    The old look's map is a column wider, to x 622. Against the 2.0's opening shot, the map with both bars and Nachrichten agree in
    every pixel; the fleet list's bar but 5 (column 239, which the panel clips, and x 224 row 113; ~~open~~ built 24 Dec 2026, below). Also matched in that shot: the
    German title a row higher, and the totals' change column ending at x 233 (5 from the panel's right, as in English). Not built:
    the 2.0's other bars (the dialogs', Technik Ausgaben's lists, the players'), not measured; ~~the English 2.1's knob is still cut,
    not rounded~~ (25 Dec 2026, cf5fc519: its length cut, its place to the nearest, below).
  - ~~**Version, not language**~~ **done 24 Dec 2026** (Jake: "we should be able to play every version in every language … if 2
    was different than 2.1 in some way, it should be different and the same different in every language"; two versions, the
    German 2.1 v1.02 left out, his choice). The skin `amiga` is the 2.0 (1994) and `amiga21` the 2.1 (1995, the build 1.05):
    `js/skins/amiga21` sets `HOAMIGA21` and loads this skin, which asks `v20()` and not the language for the old-look gadgets and
    report card (`html.am-old`), the fleet list's scroll a row above (the 2.0's off-by-one), Nachrichten's rows a row higher, and
    the lines that name the version: the info window, the screen title, the credit, and the title bar, "Spaceward Ho! - …" in the
    2.0 and "Spaceward Ho! V2.1 - …" in the 2.1 (the English 1.05's strings; the German 1.05's 24, 117, 569 and 839 on the author's
    2001 disc say the same, `docs/amiga-21.md`, "The author's own discs"). Both play the ruleset `amiga` (the 2.1 changed no rule a
    game shows; ~~not so~~, 25 Dec 2026: the end of the game, "Open for Jake: the 2.1's end of the game", below). The totals column's changes end at x 233 in both (the 2.0 and the English 2.1 on the emulator), so now in every
    language. Checked 24 Dec 2026: the 2.0 in German against the 2.0 on the emulator 11 pixels off as before, the 2.1 in English
    against the 2.1 7 in the panel side as before; the 2.0 and the 2.1 differ by 18,428 to 18,722 pixels in German, English and
    French alike; `tools/ui-lang-audit.js amiga amiga21` ok in all five; `test.js amiga` en, de, fr. ~~The 2.1 in German on the emulator~~ **seen 24 Dec 2026** (the
    1.05 with the 2001 disc's German text, private repo `audit/game-files-20/d31-german-2.1-1.05-open.png`, fb3f4524): the title
    "Spaceward Ho! V2.1 - Pilot in DEMARS im Jahre 2030", "Version 2.1" on the screen, the startup and the credit, the new-look
    gadgets, "Ein Betrachter (1/1) Späher"; the remake's `amiga21` in German matches its left side (panel, fleet list, totals,
    Technik Ausgaben) within 19 pixels. ~~Why the 2.1 opens `D31.HO!` with its clock box and no year card~~ **found and
    built 24 Dec 2026**: opening a game goes to this year's reports from its "updated to the year" (report 10). The 2.0 finds it by
    the year as a word at +2 (`FUN_0010e95a`) and posts it with +4 = 0 (callers of `FUN_0010e2d8`); the 2.1 finds it by the long at
    +4 (`FUN_0010fa1c`) and posts the year in both (callers of `FUN_0010f364`). So a file the 2.0 saved opens in the 2.1 with none of
    the year's reports and no card, in every language, and one the 2.1 saved opens in either with its card. `js/gamefile20.js` now
    reads and writes by the version (`V21()`: the skin `amiga21` or `amiga`; the headless tools as before: either field read, the
    year written but in German), and the skin puts the Amiga's End Turn picture in when the page drew its clock face first (no card
    to show while the pictures load): the box matches the emulator's 2.1 pixel for pixel. ~~The 2.1's Nachrichten then~~ **built 24 Dec 2026**: it
    holds the player's first two reports alone, the credits (reports 0 and 1, strings 0x239 + code), with nothing to scroll (six
    clicks on its arrow, private repo `audit/game-files-20/d31-german-2.1-1.05-news-scrolled.png`, 947cc33b): `FUN_0010f9b0` sets the
    list's range and place only for a year `FUN_0010fa1c` finds, so the list keeps the two rows it had. The reader marks such a
    player (`noYear21`) and the skin lists `reportLog`'s first two, its text a row higher (`.am-de`) and the first a row lower than
    the second (`.am-tx0`), as both 2.1s draw them: Nachrichten 1 pixel off the German and the English 2.1, the whole screen 114 and
    126 (the pointer and the map's scroll position). So all three programs set report text a row higher at a game's opening of an old file. **After a turn (24 Dec 2026,
    D31 to 2040 on the emulator, private repo fe6ba3bd):** the 2.0 and the 2.1 both set the list to the new year's first report (the
    remake kept the old scroll: now it starts again at each new year), and the English 2.1's text then stands a row higher too (the
    remake's rows matched pixel for pixel a row up; now `newsHigh`); the 2.0's window matches but 8 pixels, the 2.1's but 63, all in
    its knob: 7 rows in the original, 14 in the remake, with 10 reports in each. ~~Open~~ done 24 Dec 2026: the 2.1's list routine is
    the 2.0's (`FUN_00121b80`: the shown count is its box's bottom less top over 50, a row less than fit), and Intuition's knob is that
    share of the track (as Intuition does it: a body of 0xFFFF x shown / (reports - 1), times the knob's run, >> 16), down to the row
    above the track's foot. Two data points, D31 after its turn (7 rows, 10 reports) and MEGALOMARS after its (23 rows, 4 reports; private
    repo 6122d71b), allow a run of 70 or 71 rows of the page's 72; the remake takes 70. The 2.1's Reports window now matches after both
    turns in every pixel, and still does at D31's and MEGALOMARS's openings. MEGALOMARS after its turn also sets the text a row higher, so
    the rule so far: lower at a new game's opening, higher after a turn and at the opening of a file the 2.1 finds no year in (its first
    row aside); Jake's shot 161 (lower, in play) is still unexplained. Still open: Jake's capture in play (ks204 shot 161) has the lower rows, and a new game's opening (MEGALOMARS 2000)
    matched them on the emulator, so what decides the row isn't settled. Read further 25 Dec 2026 (the English 2.1): a row's text is put at the window's
    `TxBaseline` (rastport +0x3e) + the row's top + 6 (`FUN_0010ec18` @10ec3a) before it calls `SetFont` (@10ec86) with the one report
    font, opened at start (+0x4316, @1009c8, never changed); the wrap (`FUN_0011056a`: TextLength, Move, Text) and the icon
    (`FUN_00106a1a`) set no font. So by this code only a fresh window's first row can differ, which explains `.am-tx0` but not the
    whole list a row higher after a turn; the cause lies elsewhere (another drawing in that window, or the window opened anew), not found. A lead, read 25 Dec 2026 and not
    tested: after a turn `FUN_0010e8ac` sizes the window by SizeWindow to its borders + 50 x the reports shown + 2 (when its height
    differs) and resets the list's box from the borders (`FUN_00121b80`, box +0x204a26); the only routines that touch the window
    (+0x4332) are its opening `FUN_0010e6a2`, its closing `FUN_0010e646`, this, `FUN_0010ea46` and a few that read its place. **Tested 25 Dec 2026, 23:00 UTC** (English 2.1, FS-UAE, the private repo's `audit/game-files-20/edited/NOTHOR-2180-played-by-the-english-2.1.HO!`, exact captures): after a turn, after the zoom gadget made the window full height, and after it was zoomed back, the rows stand where they stood after the turn (each text 6 rows above its icon's top). So resizing and redrawing the window doesn't move them: this lead doesn't explain shot 161 either, and it stays open.
    CLSF on the emulator (`audit/amiga-2.1/windows-25dec/`) fits the rule as built: its opening (no year found: higher, the first row
    aside) and after its turn (higher) both match in every pixel. ~~A PC file in the 2.1~~ **read and seen 24 Dec 2026**: its conversion (`FUN_0010afe4`) swaps report 10's +4, which
    DOS writes 0, so the 2.1 finds no year there either and words the report "The game has been updated to the year 0." (DOS's
    MILKYWAY as the remake writes it, with a name, on the English 2.1; DOS's own file it refuses: the human's name is blank, "too
    late to enter your name"; private repo 9df2a248). Later the same day: a real DOS save with a name (made in DOSBox) opens with no year card and the first two
    reports alone (the credits), and a blank-name one is refused ("too late to enter your name"). The page now asks, when a
    DOS or Windows save is opened in the 2.1's look (`pcInAmiga21`, as Jake chose: unpatched as the original, the patch's
    `pcYear` and `pcName`, or its own look), and opens it with the Amiga's reader by the Amiga's rules; tried on the page
    with both files in English and German (the unpatched DOSNAME as the English 2.1 shows it; the patch's with its year
    card; the refusal in the 2.1's words). Later (24 Dec 2026): Windows 3.1's own save (MILKYWAY 2460) through the box (the patch:
    its year card at 2460; its own look: Windows 3.1's), and the box seen in French, Turkish and Spanish; `test.js --digest` the same
    as before 48c8736 for all fourteen rulesets;
    ~~the 2.1's bookkeeping changes (a dying player's status 4 in the file, the
    token's range; not shown in play) not in the ruleset~~ settled 25 Dec 2026 (`docs/amiga-21.md`, the two rows): an out player's word is
    now written as the file had it, else the 2.0's way (the year, `p.outYear`, as DOS); the token changes no play and stays as kept;
    the 2.1's clock box at opening.
  - ~~The 2.0's report card~~ **built 24 Dec 2026**: x 244-428, rows 164-242 (the remake had 243 and 166-244), its picture's clear
    edge over the window's grey where the 2.1's showed white, its text a row higher and "--mehr--" a pixel right and a row lower.
    Shot whole with Nachrichten closed (`emu/d30-card.png`, kept as `audit/game-files-20/demars-2030-german-2.0-raw-card.png`): the
    card and the whole map side then agree in every pixel but two, x 242 rows 254-255, where the 2.0's window frame is one column wide
    on the screen's last two rows (~~not built~~ built 24 Dec 2026: the 2.1 has it too; `#main::after` in `js/skins/amiga/style.css`, the
    corner now 0 pixels off in D31's 2.1 opening and 2.0 after its turn). The map bar's frame foot (row 236), hidden under Nachrichten before, now drawn too.
  - ~~The 2.0 with Nachrichten closed (24 Dec 2026, measured, not built): Technik Ausgaben is then drawn active (the cyan title and frame);
    the remake leaves it grey. Who activates it is not read yet~~ **Built 24 Dec 2026.** The program calls no ActivateWindow: its three
    `jsr -0x1c2` go through Exec's base (address 4), where that is CloseDevice. So Intuition chooses; seen once, so built for that case
    only: Nachrichten's close gadget leaves Technik Ausgaben active when it is open (`renderNews` in `js/skins/amiga/ui.js`, German).
    The whole screen then agrees with the 2.0's shot but 11 pixels (the title 1, the star panel 1, the fleet bar 5, Technik Ausgaben 2,
    the window frame's corner 2). The English 2.1 does the same (closing Reports leaves Tech Spending active: the emulator, 24 Dec 2026), so it is built for every
    language. Not seen: Technik Ausgaben closed at the time, other windows closed. Found with it: the English 2.1's title also a row
    higher than the remake drew it (now moved for every language; the 2.1's title then agrees but one pixel); and the 2.1 opened
    DEMARS 2030 with its clock box ("Zug Ende / Amiga+Z") over the map and no year card, where the remake shows the card (open).
  - ~~Nachrichten held only the turn's reports~~ **done 24 Dec 2026**: the 2.0 keeps the whole list (the credits, reports 0 and 1,
    above the years' reports: its arrows scrolled DEMARS 2030 back to "Spaceward Ho! Amiga Version 2.0 von Stefan Bebbo Franke."),
    by whole reports (FUN_001208a4: visible = the list's box height / 50, rounded down; FUN_0012092e: the first shown at most total −
    visible), opened at the year's first. `js/skins/amiga/ui.js` renderNews lists the history (the rules' reportHistory, the file's
    own reports on opening) and goes as far as the program does; a window opened further down has no fresh-window offset. In German
    each report's text stands a row higher in its row than the 2.1's (159 and 209, the pictures where the remake had them). DEMARS
    2030's Nachrichten now agrees with the 2.0's in every pixel but one (its corner, x 401 row 255). Not seen: the German 2.0's fresh
    window at report 0 (the remake keeps the 2.1's offset there); the remake's arrows still step half a window, the program's (not
    read) by reports.
  - The fleet list (24 Dec 2026, read): the 2.0 lists the star's fleets in the order of the fleet table (FUN_00106294) from the list's
    top, the fleet in the star's +0x30 marked (FUN_00105d5a); opening (FUN_00108d5e) runs FUN_001172ee and FUN_00118d1e, which
    put the star's first fleet in +0x30 when it holds −1 and scroll to it. Yet the 2.0 opened DEMARS 2030 (Gedi's +0x30 −1) with
    nothing marked and the list at its end (Betrachter, Mutter); its up arrow then showed Betrachter, Betrachter with the first marked.
    ~~Why opening differs from the code read is still open~~ **Found and built 24 Dec 2026:** FUN_00118d1e scrolls to the row
    FUN_00118e38 gives, and that counts the star's fleets before the marked one from −1: one row above the marked fleet, and −1 for
    the first, which the 2.0 shows as the list's end, the mark out of sight. Tested on the emulator with DEMARS 2030 edited so Gedi's
    +0x30 marks the second fleet (`audit/game-files-20/demars-2030-german-2.0-edited-mark2.png` in the private repo): rows 1-2, the
    second marked, as predicted. The same runs at every change of star (FUN_00118cac). Built for German (`fleetPanel` in
    `js/skins/amiga/ui.js`): the star's marked fleet kept while the game runs and read from a file (`js/gamefile20.js`, the view's
    +0x30; ~~not written back: a remake game writes −1~~ written back 25 Dec 2026: the skin keeps each mark with the player
    (`fmark20`, not in the view's `x12`, which the rules make with their own fields), and `fromRemake` writes the fleet's number in the
    file's list while it is still at the star, else −1; tried headless with the edited DEMARS files (read and written again: 1 and 2 kept;
    another fleet marked: its number; moved away: −1) and on the page (a click records it, the remake's save keeps it); and in the 2.0: the remake's
    file with Mutter marked opens on Mutter, the same screen in every pixel as the hand-edited one, private repo d73cfd5c), the list scrolled by the 2.0's rule and by whole rows, a scrolled-out row not
    drawn, and the list's stray grey line (a 1-pixel border) and half-row drop gone. Against the 2.0, the panel agrees in every pixel
    but the bar's five (above) and, with the second marked, three more: a marked row's letters run a row past its red, black in the
    2.0 and white in the remake (~~not built~~ built 24 Dec 2026, below). ~~Not tried: the edited file marking the third (the remake: rows 2-3, Mutter marked)~~ **tried 25 Dec 2026**: the 2.0 opens it
    at rows 2-3, Mutter marked, and the whole screen agrees with the remake's but for the mouse pointer (private repo
    `audit/game-files-20/demars-2030-german-2.0-edited-mark3.png`, 24e35879); the
    ~~English 2.1 (its code laid out otherwise, not read; the remake keeps the old behaviour there, and its list keeps the grey line)~~.
    **The English 2.1, 24 Dec 2026, on the emulator** with the same edited file (`audit/game-files-20/demars-2030-english-2.1-edited-mark2-*.png`):
    it counts right, opening at rows 2-3 with the second fleet marked in the top row; no grey line, its rows where the 2.0's are.
    So in English (and the languages that follow it) the list now keeps each star's mark, reads the file's, scrolls to the marked
    row by whole rows and draws no row scrolled out; only German scrolls a row above. The fleet panel then agrees with the 2.1's but
    3 pixels.
  - ~~The 2.0 wraps "Sie befinden sich nun im / Jahre 2010." in Nachrichten where the remake wraps after "Jahre". The 2.1's wrap
    matched in English (23 Dec); the 2.0's wrap width not read yet.~~ **Done 24 Dec 2026.** Not the width: the program's strings join
    some words with a no-break space (0xa0, `texte.pff`), and the wrap (FUN_0010f49e in the 2.0, the 2.1's FUN_0011056a) ends a word
    only at a plain space. The German 2.0's 571-575 ("Stufe %d"), 578 ("auf %s"), 579 ("Jahre %ld"), 602-603 ("verliert %d"); the
    English 2.1's 578 ("at %s"), 579 ("updated to"), 602 ("lost %ld", the won battle only). `js/rules-amiga.js` nbspA joins the same
    words in the reports as shown. DEMARS 2030 opened in the remake in German breaks both reports in Nachrichten as the 2.0 does in
    `audit/game-files-20/demars-2030-on-the-german-2.0.png` (private repo): "…nun im / Jahre 2030." and "…auf / Gedi aus, bauen aber
    keine Schiffe." Not checked on a screen: the English 2.1's three (no capture with them).

## Matched to the emulator, 23 Dec 2026

Jake's rule of 23 Dec (item 3): the emulator decides. The main screen of a newly opened MEGALOMARS game (Pilot, the file
`audit/game-files-20/MEGALOMARS-original-newgame-17dec.HO!` in the private repo) compared pixel by pixel at 640 × 512 with the private
repo's `audit/amiga-2.1/captures-ks204-emu/raw-start.png` (the screen just after Enter Game, no click), `raw-reports-active.png`
(Reports clicked) and `raw-noreports.png` (Reports closed). Left at the end: the emulator's pointer and 11 single pixels; the Reports
window, active or not, and the map with Reports closed, in every pixel.
- **The screen:** the bar 17 rows (blue 0-15, the white line on 16, two black pixels at its right end); the main window from row 17,
  239 rows; the screen's depth gadget 23 × 16. Every title-bar gadget had been drawn 24 wide (a general button rule's padding): close
  is 18 with its divider, depth 23, and the arrows 15 or 16.
- **The panels:** the star panel 66 rows, the fleet panel 45 from row 66, the totals 35 from 111, Tech Spending from 139, 100 rows.
  The fleet list's rows (font height − 1) apart on a screen under 257 rows (`@104054`), its selection band and arrows as drawn there;
  the panels' corners as Intuition draws them (not mitred). The totals' change column ends 5 pixels from the panel's right in English (Jake's captures showed 8).
- **Income** is the colony slot's +8, the income as the last turn left it (`FUN_001053a4` through `FUN_0010fbf0`): $51.000 at home in
  the new game, where the remake had printed this year's $51.748. The skin prints the stored figure where the ruleset keeps one.
- **The map** (`FUN_0010493a`, `FUN_00104b42`): the rect from X 241 to the window's right less its border; the view opens scrolled to
  (0, 0) (opening a game calls `FUN_00121b80`, which sets the range, not the position), ~~and `FUN_00106924` scrolls a star into view
  only after a zoom~~: corrected 24 Dec 2026, opening a game (`FUN_00108b12` @1089c4) also calls `FUN_00106924` with the current
  colony's star, which scrolls just far enough to bring it in (see "The German 2.0 against the remake in German"). The skin does the
  same, and centres the home star only under the modern conveniences. A star's picture at zoom
  17 sits at X × 17 + x0 − 7 (32 × 32; −3 at 9 and 12, 16 × 16). On screen they are 2 pixels right of the code's figure; the cause was
  not found, and the emulator's place is used. The "Zug Ende" card 48 × 32 at the map's (1, 1).
- **The map's scroll bars** by the program's own sums (`FUN_00121b80`, `FUN_0010db0e`): N = the galaxy's size + 1, the visible part
  = the rect's length / zoom, body = (vis − 1) × 0xFFFF / (N − 1), pot = pos × 0xFFFF / (N − vis); at zoom 17 the knobs are 280 pixels
  and 95 rows, as the emulator draws them. Their frames, arrows, dither and corner as drawn there.
- **Reports** (x 400-639, rows 136-255): it opens inactive (the program's NewWindow has no ACTIVATE flag and it never calls
  ActivateWindow), as the skin had it. Its right border 18 wide (the arrow boxes 16 × 9, the knob grey while inactive and white
  while active); the frame without the inner edge there; the sizing gadget's inactive picture taken from `raw-start.png` and its
  active one (`raw-size-normal.png`, 17 Dec) now used for an active window. Each report 50 rows (`FUN_0010ea46`: 0x32 apart from the
  window's BorderTop), its icon at the row's top + 8 and its text at left + 38 (`FUN_0010ec18`). That routine reads the rastport's
  baseline before it sets the report font, so the first report drawn after the window opens sits a row lower than the rest, as on
  the emulator; the skin does the same until the list is scrolled, sized or zoomed.
- **Seen and not changed:** (a) after Reports was closed, Intuition made Tech Spending the active window (seen once; the skin leaves
  it inactive); ~~(b) the last fleet row's descender, which the emulator draws black where the next row starts (6 pixels); (c) one
  black pixel each at the map frame's top-left corner, Tech's top-left and the map's bottom-left~~ (b) and (c) built 24 Dec 2026, below; (d) the menus, done 24 Dec 2026
  ("The menus on the emulator"); the dialogs: the program centres its windows on the screen (About at 88, 32 for 464 × 191 on
  the emulator), as the skin does, so the bar does not move them; the ASL requester, placed by the main window's top, moved to the
  emulator's place on 24 Dec 2026.

- **Corners, feet and x 622 (24 Dec 2026),** each seen alike in the English 2.1 (D31 and MEGALOMARS openings) and the German 2.0 (DEMARS
  2030 edited, the second fleet marked), all in `js/skins/amiga/style.css`: Intuition's corners are not mitred, so the browser's diagonal
  corners came out half grey; x 1 of the bottom row is black under the star panel and both windows' bodies, x 240 row 16 (the panel's
  black edge starts on the bar's last row), Technik Ausgaben's bar black at its top-right (x 240 row 156), and the map window's frame one
  column wide on rows 254-255 (x 242). A marked fleet row's letters are white on the red bar only: their feet below it are black (the box
  two rows taller, the list not moved, the text painted white above and black below). The fleet bar's up arrow keeps its white edge a row
  lower (x 224 row 113), and the 2.0's track frame shows at x 239 (the fleet section now clipped at its border's outside). The map reaches
  x 622 in the 2.1 as in the 2.0: the bar's "black line" there was the map's black, its stars drawn in it. After these, D31's and
  MEGALOMARS's 2.1 openings agree with the emulator in every pixel but its mouse pointer, and the 2.0's fleet panel in every pixel; the
  2.0's whole-screen shots still differ elsewhere (map, windows' state), the old style against the new 13 pixels, each one meant.

## Lined up with the emulator, 22 Dec 2026

Jake, 22 Dec 2026: "If you're able to do a full Amiga check, you may as well line up everything with what you can see." This
reverses the earlier "keep the Amiga skin as my captures show it" for what the emulator shows. **The caveat:** FS-UAE boots the game
disk with that disk's own Workbench prefs (Kickstart 2.04, the English 2.1); Jake's Amiga had his own prefs, so where his captures and
the emulator differ in a look that prefs set (pens, fonts, the screen bar), the remake now follows the emulator. Captures:
`audit/amiga-2.1/captures-ks204-emu/full-22dec/` in the private repo (its README). Compared pixel by pixel at 2 × 4 CSS pixels to the
Amiga pixel (windows now draw at the screen's exact scale: `layout()`'s `dx = x`). Differing pixels before → after, where the game's
content (other ships, stars, players) accounts for most of what is left:

| Window | before | after | what is left |
|---|---|---|---|
| Control Time, Battle Speed, Computer Player | 5011 and more | 300-400 | single pixels outside the window; the capture's focus ring on a radio |
| Construction | 5447 | 420 | the ship picture's other frame, the caret (a complemented cell, drawn by the skin: 23 Dec 2026) |
| About | 11955 | 775 | the depth gadget |
| Type Manager | 12706 | ~7600; 3350 on 25 Dec | 25 Dec 2026: the types newest first from the small parts, as Schiffsbau's (`FUN_0012255c` lists them with the same `FUN_0012144c`; the top one chosen), the counts' text and Scrap Type's radio a row higher (the 2.1 only; the 2.0's not seen); left: the game's own names (the capture's game is another new MEGALOMARS than the private repo's file), the main screen behind |
| Ship Building | 6999 | ~4200 | content; the second queue slot's right edge is one pixel wide in the program |
| ScreenMode | 7995 | ~1300 | the list's content (the game disk has no monitor drivers) |
| Players, Star List, Roster, Compare, Group Ships, Rename | 1700-7000 | 600-3100 | content; the capture's focus ring under a button |
| Compare (25 Dec 2026, again) | | 1352 | inside the window only the pointer (24): the rest is the main screen behind it |

What changed (each from the emulator unless a routine is named):

- **Sliders** (Construction's and the Options windows'): Intuition's knob, max(6, inner / n) wide and placed by the pot
  (`amKnob`); 16 × 13 arrow boxes; a black line round the dithered track, whose dither is anchored to the window. **The figure**
  (`FUN_0010dcda`): "%3ld " at the gadget's x less 44, JAM2. **Battle Speed** is 1 to 50, default 16 (prefs +0x4c, @100d26; a dos
  Delay at @120064), and **Control Time** 1 to 30 (the table's kind 6 rows), in the skin and in `js/rules-amiga.js`.
- **List scroll bars**: 16 wide everywhere (Players' had been 18), 16 × 9 arrows, the knob white with black ends, minimum 4 rows, full
  when the list overflows by one row or less; the Type Manager's list frame and bar on the table (16,8 149 × 113; bar 145,10 h 110).
- **Text fields** (Rename, Construction, Enter game; kind 6, `0010da68`): a raised ring round a recessed one, 19 rows, the text 5
  pixels in from row 3; a red ring outside while it has the cursor.
- **Dimmed buttons**: no fading (base.css's opacity undone); white dots, 0x8888 / 0x2222, over the whole button, its edges included,
  anchored to the window (body x 1 mod 4 on even rows). It had been black dots under the edges, an assumption.
- **The dotted ring** (About's Ok, the alerts' default): a red and white checker two pixels wide, a row deep.
- **The cycle gadget's glyph** (Construction's class, ScreenMode's colours): Intuition's rounded box with its bent arrow and the bar,
  15 × 10; the words centred to the right of the bar.
- **Type Manager**: **Res.cost is the whole prototype price** (the design's prototype total, 2 × Prod.cost for a plain ship), as
  `FUN_001232cc` prints it and the emulator shows ($ 3.920 against $ 1.960); the skin had shown the extra over the price. The same in
  Construction (`FUN_00122ada`: costs left in the box 380 to 450). No type is marked selected; "Scrap Type" (flags 0x200) has its
  words centred right of the toggle; Ok and Name at 200 and 384, 120 wide; the figures' columns 206 / 306 / 406 / a right-aligned box
  456-491 that clips "Weapons:" as the program does.
- **About** (not in the gadget table): 462 × 190 within its frame, centred (89,33); a recessed border inside the window's; the
  picture and the credits' box each in a recessed frame (74 × 74 at 12,11; 98,10 349 × 125); Ok 238,144 67 × 19.
- **Players**: the list opens with row 0 selected and pressed in (`FUN_00124d5c` gives `FUN_00121f44` the index 0; the Star List
  gives −1). **ScreenMode**: its selected row pressed in too (it had been filled red, the remake's own look).
- **Group Ships**: everything a pixel left before; the list's box (kind 12, pen 14) white all round.
- **Ship Building**: titles at 60,10 and 360,10, the queue label 4 rows higher, the big box a black top and left only, the types
  list at 360; **Cancel is the default** (flag 0x80000000), as **"Go to ..."** is in the Roster and the Star List. **"New type…" is
  the remake's** (the table, 2020a6, has Ok and Cancel only; Construction opens from Ships > New type): now a modern convenience,
  named in the conveniences' text in all five languages.
- The window body's left border is drawn as a shadow (a 1.99-pixel border rounds down to 1 in Chrome).

**Open** (22 Dec 2026):
- ~~**Reports' text wrap**: the program wraps each report with its own routine (`FUN_0010ec18` calls `FUN_0011056a`, the box from 38
  pixels into the row to its right), lines 11 rows apart; the remake wraps as the browser does ("…Amiga version 2.1 by / …" where the
  program has "…Amiga version / 2.1 by …"). Needs the report font's TxWidth, not read yet.~~ **Done 23 Dec 2026:** the skin's `amWrap`
  (Game Information's) now takes the TxWidth (HoFont 11's is 6, its space 3) and wraps the Reports rows and the card. The row is the
  window's inside from BorderLeft + 1 to Width − BorderRight − 2 (`FUN_0010ea46`); with the borders measured on the emulator (4 and
  18), the box is the window's width less 63, 177 for 240. A word is counted as its width + 6 but drawn with a 3-pixel space (strcat
  " " and Text: the emulator's columns match the font drawn with 3, not 6). The card (`FUN_0010f44c`) wraps from Height / 2 + 16 to
  Width − 3 of its 185 × 78 window: 127. Now "Spaceward Ho! Amiga version / 2.1 by Stefan Bebbo Franke." as `raw-normal.png` has it,
  and "The game has been / updated to the year / 2150." as ks204 shot 162. **The card's icon and text** had been 4 and 9 pixels right
  and the icon 7 rows low; now at 14, 15 and 55, as `FUN_0010f44c` and shot 162 put them.
- ~~**The players list after a click**: a click moves the selection (no handler of its own); the emulator then drew a red ring round the
  clicked row and Comp 0 no longer pressed in. Not copied.~~ **Done 23 Dec 2026:** the list's click handler (English 2.1
  `FUN_00121d88`) only stores the row; `FUN_00124d5c` passes no handler of its own, so nothing else happens. Sampled row by row in
  the private repo's `audit/amiga-2.1/captures-ks204-emu/full-22dec/players.png` and `pl4.png`, the clicked row is pressed in (its
  bevel reversed), Comp 0 comes out, and the red ring of the last gadget used moves from Ok, ok to the row: a row above and below, two
  pixels at the sides, its top-right corner pixel left out, as round the default. The skin now does the same (`.am-plring`), with
  room for the ring inside the list's clip and the rows where they were; the sampled pixels match.
- ~~**The ASL requester** (301 × 222 on the emulator against the skin's 277 × 211, from Jake's captures): not lined up yet.~~
  **Lined up 23 Dec 2026** with the private repo's `audit/amiga-2.1/captures-ks204-emu/full-22dec/asl-open.png`, pixel by pixel in
  the window's own coordinates (the skin's at the same 640 × 512, 1:1). The window is 302 × 224 with its frame (the earlier 301 × 222
  left out the right and bottom black lines). The list's ridge spans X 12-289, Y 20-131. The scroller is black from Y 22 to 109, with
  asl's two arrows at its foot (Y 111-120 and 121-130), drawn pixel for pixel. Each row is 9 high, its "(Drw)" cell 61 wide in grey
  letters on the gold. The Pattern, Drawer and File gadgets are ridges, white then black, X 90-289, 15 rows from Y 141, 160 and 179,
  their labels right-aligned to X 79. The buttons are 64 × 12 at X 10, 82, 154 and 226, Y 198. The title starts at X 31, and the
  close, zoom and depth gadgets are an active window's. The sizing gadget is drawn pixel for pixel. Topaz takes 10 pixels a letter
  there (a letter and 2 of spacing), and the string cursor's cell takes the same 10 × 9 (ui.js `stringCursor`, `--am-cursor-dy`).
  Behaviour seen there: Open, as well as New, starts with the File field active, and an active asl field gets no red frame (the
  program's own fields keep theirs). The frame, the gadgets and the cursor's rows now match row for row and column for column, and the text's rows too (its columns to a pixel). What still differs
  (about 3 % of the window's pixels): the letters' shapes (the emulator's Topaz is a little wider: "Cancel" is 55 pixels wide there,
  52 here), the corners of the ridges (Intuition's diagonal corner pixels), the File cursor 1 pixel right of the emulator's, and the
  content (the page lists the saved game; the capture shows the mouse pointer). ~~Where asl puts the window is not taken from the
  emulator (X 25, under the bar): the program's tag list sets ASL_TopEdge and ASL_Height (German 2.0 `regs.c`, the tags 0x80080004
  and 0x80080006) from values not read yet, so the skin still centres it.~~ **Read 23 Dec 2026:** the program sets ASL_Window to its
  main window, ASL_TopEdge to that window's TopEdge (its word at +6), and ASL_Height to the screen's height less twice that (German 2.0
  `regs.c` 472-481 at start-up, 8452-8458 after a new screen; the screen's height `DAT_0020042e` is its Screen +0x0e). It sets no
  ASL_LeftEdge or ASL_Width, so those are asl's own. On the emulator that is top 16 and 256 - 32 = 224, the height measured above,
  at asl's X 25. The skin's bar is 2 rows shorter, so its main window's top is 14, and the window opens at X 25, Y 14, 228 rows high.
  asl gives the 4 extra rows to the file list, and everything below the list keeps its place from the bottom (the list frame
  Y 20-135 in the window, the fields from 145, 164 and 183, the buttons at 202).
  **24 Dec 2026** (the emulator decides, item 3): now as the emulator has it, X 25, Y 16, 224 rows (its top edge on the bar's white
  line), the list 4 rows shorter and everything under it 4 rows higher; every pixel below the list matches `full-22dec/asl-open.png`
  but the letters' shapes. (The buttons' top had two rules, the later one winning; one is left.)
- ~~**The main screen** (panels, map frame) not yet compared since this change of rule.~~ **Compared 23 Dec 2026** with the private
  repo's `audit/amiga-2.1/captures-ks204-emu/raw-normal.png` (the skin's MEGALOMARS at the same 640 × 512, 1:1), panel by panel at
  the best offset, and with Jake's `captures-ks204/amiga21-ks204-shot162.png` where it shows the same panel. **Fixed:** the fleet panel's
  two header lines ("Stationed at", "Fuel/Speed/Scrap") were 3 rows too low; the emulator and Jake's capture both put them at row 2
  of the panel, and they are there now, every letter matching across. Tech Spending's level list was 3 rows too low against the
  emulator (Jake's captures never show it filled); fixed, every row matching. **Seen and not changed:** (a) the whole screen sits 2
  rows lower on the emulator (the bar, item 3 above, cause not known); (b) the star chart's and Tech Spending's bottom axis are a row
  lower in the skin than on the emulator, but Jake's capture puts the chart's a row higher still, so the two sources disagree and the
  skin stays; ~~(c) Tech Spending's bar labels sit 2 rows lower in the skin and the emulator draws a black line at the window's X 3:
  emulator only, to be checked in the code before changing~~ **Done 23 Dec 2026**, read in the German 2.0's `FUN_001110fc` (mode 2) and
  `FUN_0010d3ca`, and now the same as the emulator's `raw-normal.png` in every pixel of the window: (1) the bars, the axis and its ticks
  are on the program's 50-row table (`FUN_00111046`: row i is worth trunc(10 × (e^(i / 20.85 + 2.302) − 10)) per mille, row 50 1,000;
  a share is drawn to the first row whose entry passes it, less one, `FUN_001110ca`), the ruleset's log scale in whole rows (ui.js
  `techRows`): a fifth of the budget is 22 rows, not the 24 the skin drew; the ten ticks at 100 ... 1,000 per mille sit on rows 36,
  28, 22, 17, 13, 10, 7, 5, 2 and 0 from the top, not every 5 rows; the axis at the window's X 85 (it was 87), the line under the
  bars at X 85-229 one row higher; (2) the labels 3 rows under that line, the second row 10 lower, and centred in whole pixels (the
  bar's X + (18 − width) / 2; the browser's half-pixel centring had blurred "Shield" grey); (3) the levels' figures left-aligned at
  X 60 (they were right-aligned, 4 pixels further right); (4) the black line at X 3 is Intuition's, not the program's: Kickstart
  2.04's window frame, raised outside and recessed inside (white X 0, black X 3, white at W − 4 and along the last row but one,
  black right and bottom, the two pixels between in the window's fill, cyan while active). Jake's `captures-ks204` shot 024 shows it
  too, blurred across X 3-4, so it is drawn now, round Technik Ausgaben and Reports alike; the Tech body is 82 rows (it overflowed the
  98-row window by 2, hiding its bottom edge); (d) the star's name is grey in the skin and in Jake's capture, black on
  the emulator; (e) the map's stars differ (another galaxy).
- ~~The text caret: a block in the program's pen 3; the browser's own here~~ **Done 23 Dec 2026:** the colour is pen 15 (#880000), not 3:
  Kickstart 2.04 complements the cell (pen 0 → 15, the text's 1 → 14). The skin drew it in FILLPEN 9 (cyan, AROS's way); now red with
  a white character ("Rover" in Enter Game: `audit/game-files-20/play-by-mail/f-caret-in-enter-game.png` in the private repo).

## Settled on the emulator, 22 Dec 2026

FS-UAE as on 17 Dec (the English 2.1 on Kickstart 2.04), exact screenshots in the private repo,
`audit/amiga-2.1/captures-ks204-emu/emu-22dec/` (its README). Compared with the remake pixel by pixel at 2 × 4 CSS pixels to the
Amiga pixel:

- **A picture button held** (Create new galaxy's Sparse): its whole select box is complemented, pen p to 15 − p of `p16.iff`:
  the grey to dark red, the black picture ground to white, the label to white, the bevel's white and black swapped, and each
  colour of the picture to its partner (#336633 to #33ff33, #993399 to #cc33ff, #996600 to #ff3333, #003399 to #3333ff, #cc9900 to
  #ffff33). The skin had an invert filter; it now swaps in a copy of the picture remapped pen by pen while the button is held
  (`amCompSrc` in `js/skins/amiga/ui.js`). Matched: no pixel differs but the window's existing 1-pixel offset and the
  sub-pixel edges it brings. (Schiffsbau's selected type keeps the old invert: not seen on the emulator.)
- **"Scrap Type" ("Typ verschrotten") ticked**: the "on" radio, recessed and filled with pen 6. The skin drew a box; it now
  draws the radio, and both states match the emulator with no pixel different. The dark-red frame round it after the click
  is the program's mark on the last gadget used, as it was on Name before. ~~**Open:** the skin strikes a marked type's name through in the list (`.am-ytype.scrap`), which nothing read sources; right after the tick the emulator's list showed the name unchanged, but the list may not have been redrawn then.~~ **Settled 23 Dec 2026:** the list's row (German 2.0 `FUN_001214e2`: the picture by `FUN_001184d4`/`FUN_00117cfe`, the words by `FUN_00117ac4`) reads nothing of the type's +0x26, which only the Typen Manager's toggle sets and shows (`FUN_00122412`, `FUN_00121ff0`). So a marked type is drawn as any other; the strike-through is gone.
- **Neues Spiel's file name**: the requester proposes string 26, "Mars.Ho!" in German and "MegaloMars.Ho!" in the English;
  the skin had "Mars.Ho!" in every language (fixed). The game then took "MEGALOMA" as the galaxy's name in the title bar (the
  file name in capitals, cut to 8 letters, from this one case); the remake keeps the name as typed. ~~Where the program makes
  that name is not read yet: open~~ **Read 23 Dec 2026:** New Game names the game (its GNM record) after the file, up to its first
  ".", as typed (0x108820; the 17-Dec file holds "MEGALOMARS", so it was typed in capitals), and the title prints that name cut at
  8 letters with '_' read as a space (the English 1.05's FUN_0010901a, string 839, the German 2.0 the same; no GNM: the file's name).
  The skin does both now; an imported MEGALOMARS reads "Pilot in MEGALOMA at 2000".
- **The ASL requester, measured:** 301 × 222 pixels on the emulator (the screen's X 25-325: the list's frame X 37-297 with its scroller at
  299-313, the fields X 118-312, the four buttons 63 wide each at X 35, 107, 179 and 251), where the skin's, from Jake's real Amiga, is 277 × 211. The emulator's screen bar is
  2 rows taller than Jake's for a cause not known (17 Dec, above), and asl.library sizes its window from the fonts, so the
  emulator can't overrule his captures here: the skin keeps them (Jake, 22 Dec 2026: keep the Amiga skin as his captures show
  it). Later the same day Jake reversed that rule ("line up everything with what you can see"): the requester is still to
  be lined up ("Lined up with the emulator, 22 Dec 2026", Open). **Done 23 Dec 2026** (that section).

## On the emulator, Kickstart 2.04 (17 Dec 2026)

FS-UAE (an A500+ with Kickstart 2.04 37.175, the English 2.1's disk from `originals/amiga-2.1-en-wt` in the private repo), run headless
here and driven by a script. Its exact screenshots, one Amiga pixel each (every line doubled), are in the private repo,
`audit/amiga-2.1/captures-ks204-emu/`. The remake was compared with them pixel by pixel at 2 × 4 CSS pixels to the Amiga pixel.
What they settled, and what changed in the skin (the same commit):

- **The Info menu** holds one item, "About Spaceward Ho!". The skin had it so.
- **Enter game's Info...** (three dots in every edition's table): FUN_0010de92 enables it when the galaxy has human players already
  (`psRam00200016[3] < *psRam00200016`), whatever the Name field holds. So it stays ghosted for a new galaxy, even with a name typed,
  and is live from the start when a game is opened. The skin had tied it to the name.
- **Window gadgets on Kickstart 2.04**, active and inactive, pressed and not:
  - In an active window, close is white inside, and depth's back box is grey. In an inactive one, zoom and depth have no white.
  - Held down, close is grey inside, zoom's fills swap, depth shows both outlines, and the frame's colours swap (the bar's top and
    bottom rows too).
  - Close is 19 pixels wide, not 20; the drag bar ends in a black column; the title is a row higher and a column further left.
  - The sizing gadget doesn't change when held: the white then is the outline of the window being dragged.
  - After the fix, Reports' bar matches to the pixel; the held gadgets differ only under the pointer.
- **Game Information** (reached by Project > Open, then Enter game's Info...). After the fixes it matches to the pixel; the only
  difference left is the window's place, 1 pixel right of the program's.
  - **The text is wrapped by the program's own routine** (FUN_0011056a), not as a browser wraps. A space after a word with a digit in
    it doesn't break ("1 humans", "1 Computerplayer(s)."). A word goes on the next line when the words before it, each counted as its
    width plus the font's TxWidth (7 in HoFont 13, not the 4 of its space), and it pass the box (152 pixels, 248 for the year). Lines
    are TxHeight (13) apart. The skin's `amWrap` does the same.
  - **The row picked is pressed in**, not red. It starts at the first row, the program's global 0x204a18 being 0, and keeps the last
    pick.
  - **The picture** is in a plain black line, not a bevel.
  - **The scroll bar's arrows** are 9 rows high, and its knob is white in a black edge (1 pixel at the sides, 2 rows at the ends).
- **Throughout the skin**, seen first in Game Information:
  - **Bevels split their corners** as Intuition draws them: the outer column's colour at the top right and the bottom left. This
    covers frames, buttons, rows and arrows (30 rules).
  - **A window's title** starts 4 pixels further left than the skin had it (a padding from `js/os/base.css` in CSS pixels) and a row
    lower. This agrees with Jake's Control Time and Battle Speed (ks204 shots 048, 049).
  - **The title bar's black bottom line** stops 2 pixels in, at the side borders.
  - **A table window's buttons** stand where the table puts them. They had a margin of a row and 2 pixels. The text's capitals now
    start on their fourth row, which Jake's shot 048 shows too.
  - **The default ring** is a row above and below and 2 pixels at the sides, without its top-right corner pixel.

## Real-Amiga captures (Jake, October 2026, FS-UAE, Kickstart 2.04 37.175 A500+)

Jake ran the German 2.0 under emulation and captured the screens below (the images are kept
outside the repo: the session's `images/25`–`39`). What they settle, and what they correct:

- **Menus (corrects the skin).** Holding the right button turns the blue screen title bar into a
  **white** menu strip with **black** titles; the open title is **black with white text**. The
  menu boxes are **white with a black frame and black text**, not blue. The Amiga-key shortcut is
  the system's slanted "A" glyph on a small checkered box, then the letter. Ticks are black
  check marks before the item; unticked toggle items are indented the same. Disabled items and
  their shortcuts are ghosted (dotted).
- **The menus' items, as released:**
  - Datei: Neu; Öffnen (A-O); Speichern (A-S); Zurücksetzen; Schließen (A-W); Aufteilen
    (ghosted); Vereinen (ghosted: in a game with one person; with two or more, the first person has them, FUN_00107198,
    seen on the emulator 23 Dec 2026); Zug Ende (A-Z); Zug Ende & Spielerwechsel (A-Y, ghosted with
    one human: the hot seat's switch); Drucken; Beenden (A-Q).
  - Optionen: Zugende erzwingen (ghosted); Autospiel; ✓ Ich bearbeite die Züge; Kontrollzeit;
    Kampftempo; ✓ Nachrichten zeigen; ✓ Kämpfe zeigen; ✓ Warnungen ausgeben; ✓ Sound; Bildschirm.
  - Schiffe: Schiffstypen; Neuer Schiffstyp (A-N); Liste der Flotten (A-L); Flottenaufteilung
    (A-G); Schiffbau auf <star> (A-B); Verschrotten (A-V); Kein Kampf hier (ghosted).
  - Galaxis: Spielervergleich (A-C); Liste der Sterne (A-T); Funkspruch (A-F); Vergrößern (A-+,
    ghosted at the closest zoom); Verkleinern (A--); Ausgaben anpassen.
  - Fenster: ✓ Technikfenster (A-1); Nachrichtenfenster (A-2); Fenster aufräumen (A-A).
  - Info: not captured yet.
- **The ASL file requester (corrects the skin).** Title "Name der neuen Galaxis:" with close,
  zoom and depth gadgets; a file list in the system font (Topaz) with drawers marked "(Drw)" on
  an orange-gold cell; a scroller with arrows; **Pattern** "#?.HO!", **Drawer** and **File**
  fields with their labels in white; buttons **OK, Disks, Parent, Cancel** ("Disks", not
  "Volumes"); a sizing gadget at the bottom right of the cyan frame.
- **The string cursor:** a dark-red block; on a character it is that character on dark red. The
  active field's frame is dark red too (Spieleintrag).
- **Disabled buttons:** ghosted with a dot pattern (Spieleintrag's Ok and Info.. before a name
  is typed).
- **A picture button pressed:** dark-red fill, white label, the picture inverted (New Galaxy's
  Spiral). Selected ship types in Schiffsbau: the label on dark red, the picture inverted.
- **Spieleintrag** appears at the start of the game, before the first turn.
- **The busy pointer** is the game's own: the letters W, A, I, T running diagonally, in yellow and
  red. **Saving** shows "Neuer Spielstand wird gespeichert" over the star panel, with "Speichern
  der Galaxis" and a red progress bar with its percentage.
- **The Technik Ausgaben window can be dragged over the map.**
- **Fleet routes:** the path shows while dragging, then not again until the fleet arrives.
- **The Workbench icon** is the 4-colour Workbench 2 drawing the skin's icon already uses.
- **More captures (the same session):**
  - **A route being dragged:** a double white line from the fleet to the pointer, with the trip's
    length ("5") beside the end (the distance, not the turns: item 8, 26 Dec 2026). Jake: arrowheads at both ends when the star is in
    range, none when it isn't. The line goes when the drag ends, and isn't drawn again until
    the fleet arrives.
  - **"Typ verschrotten" ticked:** the box shows a large X (corner to corner), not a tick, and
    the whole gadget gets the dark-red frame while it has the pointer.
  - **Info menu:** one item, "Über Spaceward Ho!".
  - **The active window:** its title bar turns cyan (Nachrichten once clicked); inactive ones are
    grey.
  - **Report icons:** the new year's report has the calendar (a page "FEB 3"); a warning such as
    "Sie geben Geld für Schiffsbau auf Regor aus, bauen aber keine Schiffe." has a yellow
    warning triangle; explored and colonized stars have the planet's picture.
  - **A scroll arrow held down:** drawn complemented (red on the dark pens), and the sizing
    gadget beside it cyan.
  - **Correction (Jake): the route's ends** are not arrowheads but two short strokes out of the
    line's tip, an open chevron, at both ends when in range.
  - **The underfunded-colony warning** at End Turn: "Achtung! Sie geben für einige Kolonien nicht
    genug Geld aus, um sie am Leben zu erhalten. Wollen Sie sie wirklich verlassen?", in the
    alert style (the cowboy picture on white, the dithered frame, the text panel), with Ok and
    Abbruch, Abbruch the default (dark-red dotted frame).
  - **Players who have ended the turn** get a "√" before their hat in the player list (Grid and
    Jake, both ticked, while the turn waits to run). After both ended, the captured game sat
    with the normal pointer: probably waiting on the shared game file's poll (Optionen →
    Kontrollzeit), or on a slow emulated 68000; not yet seen through to the next year.

### What the skin does with them (built October 2026; each item **from a real Amiga**)

Captures 47-51 added: a route to a star in reach (the double line, "4" turns beside the line's middle and open
chevrons at both ends), to one out of reach ("11", the double line, no chevrons), the fleet in flight (no route
drawn) and its arrival. All of these are `js/skins/amiga/ui.js` and `style.css`, with a few hooks in the classic
page (`T.busy`, `T.onSave`, `T.alert`, `T.dragRoute`, `T.routes`, `T.beforeFirstTurn`, the menu items' ghosted flag).
The side-by-side sheet is the session's `amiga-real.png`.

- **Menus** (from a real Amiga): while they show the strip is white with black titles, the open title black on
  white; the boxes white, black frame, black text, the item under the pointer inverted. The Amiga-key is the slanted A
  on a grey box with corner dots; ticks black; disabled items and their keys dotted (white dots over the text).
  The six menus have exactly the captured items and keys (Datei, Optionen, Schiffe, Galaxis, Fenster, Info: "Über
  Spaceward Ho!"); what the remake adds (Befehle, and the classic page's other commands) is in the "Ho!" menu and
  the Befehle title at the strip's right. Zurücksetzen puts back the state Speichern kept; Aufteilen, Vereinen,
  Zugende erzwingen, Zug Ende & Spielerwechsel, Kein Kampf hier and Vergrößern (at the closest zoom) are ghosted
  when they can't be used. Optionen's toggles: Nachrichten zeigen, Kämpfe zeigen (starts ticked), Warnungen
  ausgeben (off: no colony warning), Sound; Kontrollzeit and Kampftempo open Preferences; Bildschirm picks the pixels.
- **The ASL file requester** (from a real Amiga): "Name der neuen Galaxis:" / "Name der zu öffnenden Galaxis:" with
  close, zoom and depth gadgets, the list in Topaz (`tools/amiga-topaz.py`, from the Multi Platform Amiga Fonts pack's Kickstart 2.x
  Topaz, GPL with the font exception: assets/skins/amiga/fonts/README.txt; it was a font8x8 stand-in until 20 Nov 2026) with "(Drw)" on an orange-gold cell, Pattern "#?.HO!", Drawer and
  File with white labels, OK, Disks, Parent, Cancel, and a sizing gadget in the cyan frame. Neues Spiel asks it
  first; its file name becomes the galaxy's.
- **Spieleintrag** (from a real Amiga): at the start of a new game, "Identifizieren Sie sich:", Name, Paßwort; Ok and
  Info.. dotted until a name is typed; Abbruch goes on too.
- **The string cursor** (from a real Amiga): a dark-red block with the character on it; the active field framed dark red.
- **Pressed picture buttons** (from a real Amiga): dark-red fill, white label, inverted picture; in Schiffsbau the
  selected type's label is on dark red and its picture inverted. **A ticked "Typ verschrotten"** shows a large X,
  and the gadget gets the dark-red frame under the pointer.
- **Routes** (from a real Amiga): drawn only while a fleet is dragged (no lines for fleets in flight); the double
  white line, its turns beside the middle, open chevrons at both ends when the star is in range, none when not.
  ~~**Arrival** plays "Ya!" (sound 4001, "hyahh2"), as the later versions' do~~ **wrong, fixed 26 Dec 2026**: the Amiga plays "Ya!" (sound.pff's
  record 5, 4001) when a fleet is sent to another star and record 13 (4000) when one is dropped on its own star (`FUN_001191f4`), as the page
  does; an arrival's report plays the table's 1000.
- **The battle window with modern conveniences on (26 Dec 2026, Crossover 58):** the Amiga's own Battle Report, as with them off (`battleWindowAlways`), not the
  page's plain window; the written report has no place in it. Seen in both looks in Chromium with a battle played out.
- **"Why?" (26 Dec 2026, Crossover 46):** the remake's "Why?" on a puzzling report and on the colonies-short question, a modern convenience
  (`js/why.js`). The Amiga's warnings are DOS 2.0's (every routine read against Windows 2.0, `docs/coverage-amiga20.md`), so it takes 2.0's answers
  (`WHY.amiga`, `WHY.amiga21`, `ASK` the same), and `node tools/why-check.js amiga` and `amiga21` pass. The page puts the button on the report card
  (framed as the Amiga's buttons); the alert has it at its words' panel's bottom right. Its bars draw no least share (`why: { line: false }`), so
  the DOS manual's passage about "a black line in the bar" isn't quoted (`js/why.js`, `F.line === false`). Seen in both looks in Chromium.
- **Sounds, read 26 Dec 2026 (Crossover 22)**: a report's sound is chosen by `FUN_0010e1e6` (the German 2.0; the English 2.1's the same) from its
  number, and is DOS's table exactly once sound.pff's records are named as `tools/extract/amiga.py` names them: none for 0, 1, 33-35; 2000
  for 2-6, 10, 28, 32, 54, 57; 2001 for 9, 55, 56; 3002 for 11; a star explored 6000, 6002 or 6001 by its quality; 1000 for the rest. Its
  one caller, `FUN_0010e670`, steps to the next card, so the card the bubble opens with is silent: the look had played it, fixed the same
  day. `tools/sounds-check-amiga.js` checks all of it in both looks (54 reports, the three kinds of star, the first card: ok in Chromium).
  The poll that finds a newer year in the file plays record 9 (7000, `FUN_0010950e`, from the idle loop `FUN_00119b8e`); what a lone
  player's End Turn plays is not settled (not traced through `FUN_00109d00`). Not checked against the original's audio: FS-UAE runs
  without sound here.
  **The step itself plays nothing (26 Dec 2026, Crossover 56):** `FUN_0010e670` plays only the next card's sound, and its branch for the last
  card (`FUN_0010e65c`, `FUN_00106a9a`, `FUN_0010ea04` and the 11 routines they reach) never calls the player, `FUN_0010ecd6`. The page
  played its 7001 on every step as well (1000 in this look), so a click gave two sounds and the last card one; the theme's `quietNext` stops it.
  `tools/sounds-check-amiga.js` now clicks a card away too, in both looks.
- **Clicks in the Type Manager and Schiffsbau** (Crossover 49, fixed 26 Dec 2026): each window's two halves (`.am-tleft`/`.am-tright`,
  `.am-yleft`/`.am-yright`) lay over the whole window, so the right half took the clicks meant for the list on the left: another ship, the
  scroll arrows. The halves now pass clicks through and their parts take them; a real mouse click picks another type and the arrow scrolls.
  The 2.1's "One Snoop (1/1) Scout" (string 838), written in a game begun in English, is now read in German as "Ein Snoop (1/1) Späher"
  (`FLEET_EN`, `js/languages.js`).
- **The players' list** (from a real Amiga): a "√" before the hat of each player who has ended the turn (hot seat).
- **The active window** (from a real Amiga): its title bar is cyan (click Nachrichten or Technik Ausgaben), the
  others grey. **Technik Ausgaben** can be dragged over the map; Fenster aufräumen puts the windows back.
- **Report icons** (from a real Amiga): the calendar (i3111) for the new year and the yellow warning triangle (i3112)
  for warnings, from the DOS skin's report looks, which the Amiga skin uses.
- **The underfunded-colony warning** (from a real Amiga): the alert style, the cowboy (d3520) on white, the dithered
  frame, the text panel with the captured German text, Ok and Abbruch, Abbruch the default (Return takes it).
- **The busy pointer** (from a real Amiga): W, A, I, T diagonally in yellow and red while a turn runs (kept half a second).
- **The saving panel** (from a real Amiga): "Neuer Spielstand wird gespeichert" / "Speichern der Galaxis", a red bar
  and its percentage, shown briefly when the turn's copy is saved and by Datei > Speichern.
- Words: every new string has German, English, French, Turkish and Spanish (`WORDS`); the requester's own words
  stay English, as asl.library draws them.
- Still the remake's: the menus show while the pointer is on the bar (or after a right click or tap there), not
  only while the right button is held.

## The panel's gravity (CONFIRMED, October 2026)

The star panel (`FUN_00105278` @105552), the explored-stars list and the exploring report write the gravity with "%d.%2.2dG"
(strings data+0xefc and +0x2d28; a **point** in German too), the arguments r / 100 and r mod 100 with r = g × 100 ÷ home g by the
signed long divide (`bsr 0x106af8`), truncated. The skin prints it so (`HO.gravText(G, g, homeG, false)`), whatever the game's
language. The temperature is described under "Temperatures" above. `docs/dos-findings.md`, "The panel's numbers", has every version.

## The exploring report's numbers (October 2026)

Report 600 is filled like the panel and the list: the temperature in tenths T, then F = trunc(T / 10) − 32 and C = trunc(F × 5 ÷ 9)
with the "tenths" digit of the whole degrees, "%d.%1.1d°C" (English 600 "%ld.%1.1d°C"); the remake's English report now carries T itself and the
skin writes it so (`amigaSay`), with the patch's real tenths. `docs/dos-findings.md`, "The reports' numbers".

## The explored-stars list's columns (October 2026)

The row function @12393a builds one string: the name padded to 10 characters (`FUN_00123844`, in pixels: the font's width times 10, with 8-pixel and thinner space glyphs), the temperature piece padded to 8, the gravity piece to 9, the metal piece to 9, the whole padded to 40 (or "Kein Klima" in place of the three), then the status. So the columns are 80, 64, 72 and 72 pixels and the status begins at 320; the skin had the gravity 60 wide. `docs/dos-findings.md`, "The explored-stars lists".

## Filling the window: a modern convenience (22 Nov 2026)

The Amiga game opened its own 640 x 256 screen and could not be made bigger. With modern conveniences on, in a game, on a desktop
(`html.am-grow`, set in layout()), the screen takes the whole window at the same pixel scale: the panel keeps the program's 241 pixels, the
map window (#mapview and its proportional scroll bars) takes the rest (`--aw` x `--ah` pixels, at least 640 x 256). The phone layout,
which already reflows, is unchanged; off, the screen is the program's as before.

## Against the English 2.1 captures (Jake, 16 Nov 2026; compared 22 Nov 2026)

`audit/amiga-2.1/captures` in the sources repo: 148 shots of the English 2.1 under FS-UAE (A1200, Kickstart 3.1), the first
ones of the English program to be compared. Put side by side with the remake at exactly 2 x 4 CSS pixels to the Amiga pixel
(1280 x 1024), sampled back to 640 x 256. Fixed:

- **The menus.** Since the DOS skin gained its own menu bar (its theme's `menuLayout`), and the DOS file loads after this one on
  the Amiga page, the Amiga showed the DOS program's File / Options / Ships / Galaxy / Window with "[Ctrl+S]" keys, in every
  language. The skin now blanks the DOS menu hooks in its own theme, so the six Amiga menus are back (Project, Options, Ships,
  Galaxy, Windows, Info; Datei … Info in German), with the Amiga-key glyph and letter at each item's right (the classic page's
  `.mkey`, drawn as `.am-akey`). The Ships menu's Organize and Build items take the Amiga's words while they can't be used:
  "No Ships to Organize" / "Keine Schiffe da" (string 23) and "Can`t Build Ships Here" / "Kein Bau hier möglich" (17).
- **Numbers in English** are the program's own, as in German: "$ 51.000", "750.000", not the locale's commas (shots 059-148).
- **The totals in English:** the labels end at 86, the numbers begin at 93, the changes end at 233 (the German keep theirs).
- **Construction** (Ships > New Ship Type, and Ship Building's "New type…"): the Amiga's own window, from the English program's
  gadget table (502 x 182) and shots 068-069: the name field, five proportional sliders with arrows and their figures, the
  picture, the class cycle button (Scout, Fighter, Colonyship, Satellite), Ok (dotted until there is a name), Name, Cancel. The
  costs are filled in; the captures show them empty before a name is typed.
- **Type Manager:** "# Built:" and "# Exist:" are labels (strings 663-664) with the number in a column 61 pixels on.
- **Fleet Roster, List of explored Stars:** every row a raised box, seven to the list, the empty ones shown (shots 070, 141);
  the list's class had a typo (am-lrows) that left it unstyled. The star list's columns measured: the temperature ends at 125
  from the text's start, the gravity at 188, the metal at 251, the status begins at 280, the figures right-aligned.
- **Compare Players in 2000:** in English an empty title (string 739 is empty) and nothing drawn in the frame (shot 073).
- **Ship Building:** the remake's "New type…" button on one line in every language.

- **Reports (second pass, corrected after the Kickstart 2.04 captures):** the report cards still step through the turn's reports with
  their "--more--"; the Reports window, when open, lists them all from the start and sits in front of the card (ks204 shot 161: the
  card's corner shows under the window; shot 162, the window closed: the card alone). A first try (the cards stepped through unseen)
  was wrong and is gone.
- **The fleet panel** has your first fleet at the selected star chosen when none is, with its Fuel / Speed / Scrap line (capture 060).
- **List of Players** (Compare Players > Info): the game file's entries, the computers as "Comp 0", "Comp 1" … (string 720) with no
  level, then the humans with theirs, each a raised row, the level at x 290 (capture 074; FUN_00124d5c).
- **Sreenmode Preferences** (sic; Options > ScreenMode): the program's window (table 2032e2, capture 144) in place of the remake's
  pop-up: seven mode rows, here the remake's two pixel shapes, "16 Colors" on a dotted cycle button (the remake has the 16-colour
  pictures only), Ok, Cancel.
- **Battle Report** (`battleAmiga`; captures 097-129): the Amiga's own window (table 201ed0, 440 x 245, "Skip Battle" 60 x 20) drawn
  on a canvas at the Amiga's pixels, playing the ruleset's battle as battleDos does; layout measured from the captures (faces at 25 and
  300, rows 52 apart from 34, captions under each picture, "Turn N", the yellow bolt, the spark, the yellow rings, the crossed-out
  face, the verdicts, the cowboy for a lost battle, "Ok, ok" at the end). Not seen in a capture: a side with more than three rows (the
  fourth runs into the button), and a battle that stops with both sides standing (the program's never does; no verdict is shown).
  The DOS theme's battleWindow (added 22 Nov) had replaced the Amiga's battle with the DOS program's; the skin now gives its own.
  Hits stay: each leaves a red burst where it struck, kept on the ship or planet until it is destroyed (Jake's photos of a lost battle
  at his own planet, 22 Nov: by turn 8 the planet is covered in them, and a hit row of fighters carries its own).
  What falls is covered by the yellow rings, which then stay on it in red. **Skip Battle is heard only between shots** (Jake: a click
  while a bolt or the rings are drawn is lost, so you click again and again): the skin does the same; the patch's fix
  `amigaSkipBattle` (rules-dos fixes) takes the click whenever it comes.

- **The end of a won game** (Jake's ks204 shots 837-842, 22 Nov): the last battle ends "Congratulations! / You won!" with the cowboy
  giving the OK (d3500; a lost battle's is on crutches, d3510); then an alert in the colony warning's style, larger (about 465 x 185),
  with the conquering portrait (d5040) and "Congratulations! You have just won the game." (626), Ok, ok; then "Name a Star" (the table
  at 202e3e, 216 x 128: "Please name a new star:", the field, Ok dotted until a name is typed, Cancel); then the same words as the
  turn's report. The skin had said the Amiga had no You Won window (T.youWon false): wrong, now T.youWonLayout and T.nameStarLayout.
  **The game lost** (Jake's photos, 22 Nov, after all): the same alert with the vulture over the planet (d5050) and "You have just
  been eliminated from the game.", Ok, ok; then the report with the same words. The skin had T.youLost false: wrong, now the same
  T.youWonLayout. In the last battle the planet's hits spread over its whole row, it gets the ships' yellow rings as it falls, and its caption
  reads "752.105 died" (string 640, the population it had).
- **Battles with more than three rows a side** (ks204 shots 643-837): the rows go on below the window's bottom, and their ships shoot
  from out of sight, as the skin's battle already does.

- **The Options windows and Send Message** (ks204 shots 044-050, the English program's tables): Options > Battle Speed (202ffc: Fast
  to Slow, 1 to 50, default 16, a dos Delay of that many ticks between a battle's steps (corrected 22 Dec 2026: it had been "0 to 50
  = the DOS rules' 10 to 60 less 10"), Animated Battle = the remake's fully animated battles), Control Time (2030b0: "Pause" 1 to 30,
  corrected 22 Dec 2026 from 0 to 30; kept: nothing in the remake polls), Autoplay's "Computer Player" (202edc: Computer plays for me / Mark my turns
  done. / Thanks, i can play by myself, and the seconds a report stays in autoplay, 0 to 15; played by the classic page's runAutoPlay
  until "Thanks" is chosen) and Galaxy > Send Message (202bb6: the To / What column of four cells and the 5 x 4 grid of choices: whom,
  i like / i don`t like / i own, Star or Player, which; the ruleset's canned messages, as the DOS skin's chatDos). They were the
  remake's Preferences and its own chat window. Sliders are proportional gadgets with arrows (propSlider), as Construction's.
- **The battle's and the alerts' keys (30 Dec 2026, Crossovers 65, 66, 70, 71):** the program asks `FUN_0011dc2a` between shots (@11e08e, @11e8b0)
  and on the finished window (@11e59c, once the button reads "Ok, ok", string 2): a click on the button, or RAWKEY 0x44 (Return) or 0x43 (Enter on the
  keypad). So Return skips the battle and then closes it; Escape (0x45) and Space do nothing. The page's own Escape had shut the window mid-battle; now
  Escape does nothing until the battle is over, then closes it as every window of the page. With modern conveniences Escape and Space skip too, and Space,
  Return or a click on the battle closes the finished one (not in the half second after the result comes; a held key counts once). Alerts: the window
  loop (`FUN_00101916`) presses the current gadget when Return is let go (0xc3/0xc4, @101bc0); Return on the page, with the keyboard off the alert, now
  presses its default too, and with modern conveniences Space does what Return does (`spaceBox`). Tried in the page, in both Amiga looks, with and
  without the conveniences. Space on a button the keyboard is on presses it in every mode: the browser's own, as before. A report card stays where it is
  behind Preferences, the Report Window and an open menu (71: already so, by the page's `IN_FRONT`). The finished battle closes itself once a time
  runs out (2.0 @11e526-11e55e, 2.1 @11e6e2-11e71a: `DAT_00200042`, DateStamp in 50ths): 1500, 30 seconds, when you play yourself (the player's +0x282 is 1,
  "Danke, ich spiele lieber selber", Autospiel's third choice) or with no game; under either autoplay (2, "Markiere meine Züge nur als beendet", or 3, "Spiel
  Du für mich", windows.txt 203966-2039d2) the Autospiel window's seconds, prefs +0x40 (100, 2 seconds, when the prefs are made); after it the window is
  closed (`FUN_0010c876`). Values above 3 are set by `FUN_0011ca36` and grey the Autospiel item. Already in the remake since public `870e2f6e` (25 Dec
  2026) as the ruleset's `okAfter` (30 s; 300 with the patch's `okFive`), timed by the page: 30.3 s and, marking turns done at 3 seconds, 3.3 s after the
  result, in both Amiga looks (30 Dec 2026; the entry of the same day had called it not built, wrongly: I had not looked).
- **The bigger screen's foot, 2 Jan 2027 (Crossover 84):** with modern conveniences a tall window makes the screen more than 256 rows, but
  Tech Spending, the Reports window and the players and spending lists had kept their rows on the small screen: Tech Spending over the lists,
  "Total Income" cut, grey below. The program puts Tech Spending at the screen's height less 100 (`FUN_0010e34c`), so on the big screen it
  goes to its foot, the lists run down to the last row and Reports keeps its place at the bottom. Tried in both Amiga looks, ten players, at
  1100 x 1250: "Total Income" shows and both lists reach the bottom; at 1280 x 1024 and 1440 x 800 (256 rows) nothing moved.
- **Every ruleset, size and language, 1 Jan 2027 (Crossover 79):** `tools/look-check.js` on both Amiga looks at wide, small and phone in English
  and at wide in French, German, Turkish and Spanish, every picture of the Amiga's own rules and several others looked at. Fixed: the patch's German
  "Reichweite" (for "Weite") ran into its level in the Tech window (the level now keeps the program's X 50 unless the name is longer, then follows
  it with a gap); the remake's own Spanish and Turkish ran together in the planet panel and the Budget window ("Gravedad1.00G", "MinasNaves",
  "Yerçekimi:1.00G", "Tecnología" cut): shortened as the English program shortens ("Grav.:", "Min.", "Benef.:", "Tecnol."; "Çekim:", "Mad.",
  "Tekno."). Not faults: the report list's lines the tool names (the list scrolls), the Ho! menu (it scrolls), and at phone size the Reports window
  running past the bottom (its own scroll bar).
- **Another version's commands in the Amiga's menus, 1 Jan 2027 (Crossover 78):** played under another version's rules, the game's commands the Amiga
  lacks (4.0.5's Master Point List, Hall of Fame and Shame, Organize Ships, Give, Dip, Surrender, Armageddon; 5.0.5's Auto-play this turn, Rank history,
  Group fleets) had gone to the foot of the remake's Ho! menu, below the window's edge. They now go at the foot of the Amiga menu of the page's menu
  they come from, after a line: Optionen (the game's), Schiffe, Galaxis; each shown only when the rules have it (the page's `leftoverGate`), so the
  Amiga's own rules add nothing. The page's Scrap Fleet and Report window, which the Amiga's Schiffe and Fenster already have, are left out (they had
  been in the Ho! menu twice over). Tried at 1440 x 800 under the Amiga's, 4.0.5's and 5.0.5's rules: every menu inside the window; the Ho! menu still
  runs past it, and scrolls to its last item (the page's own, as in every look).
- **Read in the program, 26 Dec 2026 (Crossover 62):**
  - *The battle's pace.* After each shot the battle's loop waits Delay(the Battle Speed setting) in 50ths of a second (@11edc4: data+0x7254,
    copied from prefs +0x4c by the Battle Speed window, `thunk_FUN_00124f50`; skipped once the battle is skipped), 16 at first. The bolt before it is
    five strokes, each followed by Delay(prefs +0x50), 1 when the prefs are made (`FUN_00120084`, @120302-12030a). The look waited 30 60ths a shot
    and drew the bolt in 8 strokes of 2 60ths; it now waits the setting in 50ths (under another version's rules, 16 times that version's setting over
    its default) and draws 5 strokes of a 50th. Not timed against the emulator: read from the code; the page's battle was run to its end.
  - *Send Message's stars* (`FUN_00124aa0`): every star of the galaxy, sorted by name (`FUN_00124a60`: the library's sort with `FUN_00124a18`,
    the names as signed bytes, the difference cut to a byte, as the star list compares them), five to a row under a scroll bar, each with its picture
    as you know it (`FUN_00124708` case 3, `LAB_00124364`). Not the 20 nearest the selected star, as DOS's and Windows' are; "I own" is still your
    colonies (`LAB_0012444e`). The same comparator and sort are in the 2.1 (German 1.02, @124bd4). The rules' `cannedChat.list` (`js/rules-amiga.js`).
  - *List of stars* (`FUN_00123294`): a star is listed when its record's year (+0) or its battle's year (+0x10) is from 2000 on, so a star known
    only from a battle there is listed, as the classic list now has it; the look's own fallback (without `exploredList`) now says the same.

- **About** (Info > About Spaceward Ho!; ks204 shot 642): 460 x 185, the 74 x 74 picture, the text panel 348 x 121 with its lines
  13 apart, Ok, ok 68 x 20. The alert's rules (the colony warning's) share its classes and had squeezed its text panel; its own rules
  now come after them.
- **The fleets' order (settled, not changed):** the Amiga's fleet panel (English 2.1 `FUN_0010635c`) walks the game's fleets in
  their order and lists those at the star, so it lists them as they were made (ks204 shot 111: a scout above a colony ship built
  later); the remake's panel does the same. The difference at the start (the two free scouts above the free colony ship, captures 060
  and ks204 024) is the Amiga's setup making the scouts first, where the DOS rules, CONFIRMED from the DOS program, make the colony
  ship first; the skin follows the ruleset's setup.

- **Start-up** (ks204 shots 001-023): after Big Bang the program asks Enter game ("Please indentify:") and then, for a new name,
  Player Registration; the skin now does the same inside New Galaxy (the name typed in Enter game is the registration's), and does
  not ask Enter game again at the first turn. The Startup window says "Amiga Version 2.1" in English (2.0 in German, as captured).
- **"Hm? Quo vadis?"** (string 557, ks204 shot 585): a fleet sent out of its reach gets the small alert with the cowboy and Ok, ok,
  in place of the remake's toast (the classic page's new hook T.outOfRangeAlert).
- **Rename Ship** (shot 181): the field starts empty, Ok dotted until a name is typed.
- **Checked, already right:** the colony warning (shot 630), Group Ships (071), and the new windows in German.
- **The real-play tool** now plays the Amiga as a person does: it points at the title bar for the menus, types a name in Enter
  game, drags only the bars of the window in front, and queues a ship with a click on its type and Ok, ok. Left: its fleet drag
  starts a few pixels off the Amiga's fleet marker (the game takes a drag from the marker; checked by hand), so send-fleet still
  fails in the tool. (9 Dec 2026: it passes now, What is left item 2.)

**The tool:** `tools/amiga-captures.js` starts an Amiga game at 1280 x 1024 (2 x 4 CSS pixels to the Amiga pixel), opens each window as a
person does (its menu and item), and writes the remake's screen above the capture named for it (pair-<view>.png): main, the six menus,
types, newtype, roster, organize, build, compare, players, stars, screen, about, battle, battleEnd, won, nameStar, controlTime, battleSpeed, computerPlayer, sendMessage, sendMessage2 (`--only=`, `--lang=de`; a view's capture 'kNNN' is one of the Kickstart 2.04 shots). Every
comparison above was made with it (or its scratch forerunner).

- **The screen's layout (changed 22 Nov, after Jake's Kickstart 2.04 captures, `audit/amiga-2.1/captures-ks204`):** the English
  2.1's title bar is rows 0-13 with its white line on 14 under Kickstart 2.04 as under 3.1, so it is the program's, not the
  Kickstart's. The skin now has it: the bar 15 rows, the windows from row 15 to 248 (the star panel 65 rows, the fleet panel 44, the
  totals from 109, Tech Spending from 136 with its black bottom edge on 248, the map 225 high with its scroll bars), and the screen's
  grey below. The October German 2.0 captures had 16 rows and a line; whether that is 2.0's own layout is open (the skin shows V2.1).

Not changed, and why:
- **Orange where the skin has dark red** (the selected fleet, the open menu title, the default button's frame): Jake's game ran
  in 256 colours (shot 144, ScreenMode); the skin keeps the 16-colour pens.
- **The starting skill:** the program's Player Registration takes it from its preferences file (+0x34), so it has no fixed
  default; the captured game was a Novice's ($ 51.000, 20.000 metal, two scouts and a colony ship), which the DOS rules give.
- **Sending a fleet** from the star's one fleet marker sends the fleet selected in the panel, or the last one when none is.
  Which one the program sends with none selected isn't in the captures.
- The real-play tool's Amiga failures (the spending bars under the Tech Spending window, the menus hidden until the pointer is on
  the title bar, Ship Building's click-to-queue) are the tool not knowing the Amiga's ways; each works by hand.
