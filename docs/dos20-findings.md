# DOS 2.0: the display audit (November 2026; finished 3 Dec)

**What is left (inventory, 7 Dec 2026; checked against the code that day; keep it current, and `docs/STATUS.md`'s line with it).**
The display audit is finished (`node tools/display-audit.js dos20`: 1,965 routines, 0 open, 0 gaps; the "430 open" and "none
compared yet" below are the November starting point, kept as history), and Jake's whole DOS capture list is in hand
(`docs/missing-screenshots.md`, "DOS 2.0"). Open:
1. ~~**The budget heading "0% Linear 100%"**~~ **Done 7 Dec 2026.** Built from the routine that draws the pane, `FUN_9000_0cd5`
   (with x0 the pane's right edge less 77): the rule at y + 15 from x0 to the edge, ten ticks over it at x0 + trunc(77k / 10) (on the
   log scale at `FUN_9000_0cae`'s pixel for 100k per mille), the line at x0 - 1 from y + 13 down, a row every 14 with its bar from x0,
   rows + 5 to + 13, ceil(77v / 1,000) pixels for v per mille (`barPx20`, js/skins/dos/ui.js), and its label right-aligned to x0 - 1;
   the words a pixel tighter (letter-spacing -1). Against `v20dos-orig-g3` (x 190-311, the heading, the Savings and Tech rows): no
   pixel differs. The Windows 3.1 look keeps its own (`js/skins/dos/win31/frame.js`).
2. ~~**The dialogs' scale**~~ **Done 7 Dec 2026.** In a game the dialogs were already drawn at the screen's own unit (`--du` is
   `--u`, setUnit's half steps), as the original draws them on the same 640 x 480 screen. Only the windows outside the frame used
   quarter steps: the DOS and Windows 3.1 start screens and the DOS window the Mac 3.0.1 skins open. They now take the frame's half
   steps too, so a dialog is never drawn at a different scale from the screen it belongs to.
3. ~~**The report sounds** were never recorded from the running program.~~ **Recorded 20 Dec 2026 in DOSBox-X** (2024.03.01, Sound
   Blaster Pro 2 at 220, IRQ 7, DMA 1, as `HO!.CFG` has it; the private repo's `emulators/dosbox/sound-test/README.md`, "DOSBox-X",
   with the recording). The program plays its sounds as each report is stepped to with `--more--`: the earlier tries (DOSBox 0.74-3,
   the same day) never stepped one, as the mouse did not reach the game there. Heard, against the samples: the click (1000) for three
   "scrapped" reports and "population growth rate has slowed", good news (2000) alone for "Weapons Technology has reached level 7",
   as the jump table read 3 Dec 2026 has them (`FUN_b000_80e1`). Three things the remake had otherwise, now as recorded in the DOS
   look (`js/skins/dos/ui.js`; the Windows 3.1 look keeps them, as the Windows program was not recorded): the report the bubble opens
   with plays nothing (twice: on opening a game and after a turn, "The game has been updated to the year ...", though its kind, 1010,
   is 2000's); the click that steps on plays nothing of its own, nor the one that closes the bubble (the remake had played 7001, the
   click, with each); and a turn ends in silence (no 7000, in four turns here and six in 0.74; the 7000 of `docs/dos-findings.md`,
   "Sounds", is the Windows program's `FUN_1050_1216`). ~~Heard and not built: a click on the map plays the click, and Options > Force
   Turn Update beeps on the PC speaker~~ **read, tried again and built 20 Dec 2026** (DOS look only; the Windows program not recorded):
   - **The beep** is the menu toolkit's: `FUN_2000_39db`, when a chosen item is not enabled (its +0x1a word), calls `FUN_1000_ba60`,
     the PC speaker at the timer's divisor 0x2E9C (100 Hz) for one timer tick (55 ms), with no check of Options > Sound. Force Turn
     Update is dimmed in a one-player game; a click on the dimmed Save Game (no game open) beeped the same in DOSBox-X. The arrow keys
     skip a dimmed item, so only the mouse reaches one. Built: `T.ghostPress` (a press on a dimmed menu item) plays that square wave
     (`pcSpeakerBeep`). ~~Kept difference: the original also highlights the dimmed item under the pointer; the remake's stays grey.~~ **Built 21 Dec 2026** from what DOSBox-X showed that day: a menu opens with its first item highlighted, dimmed or not; the pointer alone moves nothing; with the button held the highlight follows it over every item, a dimmed one black on the green with no red letter; let go on a dimmed item, it beeps once and the menu stays open with the highlight there; the arrow keys skip dimmed items; the bar's word stays green while its menu is open (`hl` in `js/skins/dos/ui.js`, `.dhl` in `js/skins/dos/style.css`; the DOS look only, the Windows 3.1 look keeps its hover).
   - **The map:** a click away from every star plays 1000, the click, and the selected star stays selected (with the report bubble up
     and without, two clicks each); a click on a star selects it in silence. Built: `T.emptyMapClick` (also for a tap). Which routine
     plays it was not found: the sound routine's other callers are the Reports window (`FUN_b000_7742`, below its rows), Name a Star,
     Organize, the network turn and a window of three timer slots (`FUN_b000_bbad`, `FUN_b000_bcb5`), none of them the map.
   - **Read with it:** a click on a row of the Reports window ends in `FUN_b000_88b3` with its second argument 1, which plays the click
     for the new year's report (kind 1010). Built in the DOS look; not heard.
   - **The rows of the Reports window, read from the bytes 25 Dec 2026** (Ghidra had failed on `FUN_b000_88b3`; the Windows program's `FUN_10c0_12de` is the same): a click on a battle's
     report (1009, 1033 to 1035) opens its replay, on a credit (1000, 1001) About, and on the new year's plays the click in Windows too. The remake had opened no replay and no About. Tried
     in both looks. And Windows' first report is silent, as DOS's (`docs/12-findings.md`, "Every sound checked").
4. **End Turn in other languages:** done (`d5000-de/fr/tr/es`).
5. ~~**The two LIKELY guesses**~~ **Settled 7 Dec 2026** (`docs/dos-findings.md`): the You Won / You Lost boxes' OK button is in
   their dialog templates, and a report names a fleet with MakeFleetDescription ("one Sparrow (1/1) Scout", German "Ein Spatz
   (1/1) Späher"), now built (`rs.fleetDesc`, `rs.shipsDesc`).
6. **The pixel pass** (`docs/archive/brief-dos-pixel-pass.md`), screen by screen against the captures, begun 15 Dec 2026:
   - **The colours of every picture.** The VGA DAC keeps 6 bits a channel, so the program shows a BMP colour v as (v >> 2) widened
     back (every capture has only the 16 values 0, 16, 32, 48, 69, 85, 101, 117, 138, 154, 170, 186, 207, 223, 239, 255): the
     sprites were the BMPs' own 51, 102, 153, 204 ... `tools/extract/dos.py` now converts them (`vga()`), and the 403 sprites that
     changed were converted in place. The Startup window's picture 1002 now matches its capture to the pixel.
   - **About** (`v20dos-orig-about.png`): the title bar is 19 grey rows and its line (it was 16), the words centred on whole pixels
     where the program puts them (`centreTitle`); the two pictures at 8, 28 and 8, 139, clipped to 376 x 235 from 8, 29; the licence
     lines a pixel lower; OK 72 x 28. Only the licence name and organisation differ (Jake's typed "jake" / "acme"; the remake
     shows the New Game name only when one was typed) and the capture's mouse pointer.
   - **The buttons** (About's and Auto Play's OK): the white and the grey edges are 2 pixels each and meet on a mitre, the black
     edge's corner pixels cut whole (the diagonal clip had shaded them half). The "OK" label's ink was 1 pixel left of the
     original's: settled 15 Dec 2026, the centring rule (below, "Button labels").
   - **Startup** (`v20dos-orig-startup.png`): the title bar 19 rows too, the words centred as About's; item 100's lines a pixel
     lower; the New World Computing logo in picture 1002's colours (the screen's one palette: `d9999-1002`, made by the extractor)
     and cut at the foot of its item. Pictures, logo and words now match the capture; the licence name as About's.
   - **Auto Play** (`v20dos-orig-autoplay.png`): every line a pixel lower (as the templates' words); OK plain, not the default's
     double edge; the blue of its first choice the VGA's (101, 101, 255); the scroll bar rebuilt as captured (black only at the top
     and left and under the track, 8-wide arrow boxes, a 7-wide thumb, stepped arrows); "I'll" with the program's ASCII apostrophe
     and the radio dot from the face's own character 7 (`tools/extract/dosfont.py` maps U+2022 to it): both had been drawn by a
     fallback font whose widths put the rest of the line off the pixel grid. 112 pixels differ: the mouse pointer and "OK".
   - **Ship Types** (`v20dos-orig-shiptypes.png`; ShipTypesBox read in DOSHO.EXE's templates with the private repo's
     `audit/dos-2.0.1/tools/tparse.py`): the Ships menu had lost List Ship Types… (it borrowed the classic Scrap ship types…,
     shown since 12 Dec 2026, 918985f3, only where the rules have that window; now its own item). Every word a pixel lower, as the
     templates' words; the levels' numbers in their own items at cells 37 and 55 (x 304 and 448: Range, Speed, Shields and Mini were
     at 288 and 440); "[ ]  Scrap This Type" (the check box's words begin with a space); Rename and OK 72 x 28; the big picture at
     item 700's corner (232, 28); the list in one black line with the scroll bar on its right edge, its four 128 x 56 cells from
     y 28, each with the small parts' picture (12600 on, 120 x 40) at the cell's left and its caption centred on a whole pixel.
     All of it now matches the capture except the ship names (random) and "OK".
   - **List of All Explored Stars** (`v20dos-orig-stars.png`; ListStarsBox, 66 x 23 cells): was the classic window restyled
     (another size and place, no hot letters); now the template's own window, 528 x 322: the title at cell 2, 0 with its red L,
     the list's double line from (18, 47), 493 x 213, its bar a white pixel in from the inner line on the left and two on the
     right, the words a pixel under the bar's top + 1, Go To Star (104 x 28) and OK at cells 14, 19 and 41, 19. All of it now
     matches the capture except the star's name (random) and "OK".
   - **Compare Players** (`v20dos-orig-compare.png`, before 2010; CompPlayersBox, 67 x 22 cells): the words at cell 2, 0, a pixel
     lower; Show Skills (112 x 28) and OK at cells 14, 18 and 42, 18 (they were 111 x 27 and 70 x 27, a pixel off). A button that
     can't be pressed is drawn as any other, black words and hot line included, then every other pixel inside its bevel turned
     white (a checkerboard whose white starts at the face's top-left; the remake had greyed it). Only the pointer now differs.
     The chart (`v20dos-orig-compare2.png`, 2010, two players; compared with the capture's rankings put in by hand): the nine
     columns 43 apart (ticks at 123 + 43 k; they were 43.2), the ticks black (stroked at the screen's half steps they had come out
     grey), Best, Average and Worst 2 pixels nearer the axis, and each word under a tick ceil(width / 2) left of it (four had been
     a pixel off). Only the pointer now differs.
   - **Button labels, every window:** the program puts a label floor((button − label) / 2) + 1 in from the button's edge
     (Compare, Stars, Fleets, About, Auto Play, Battle Speed, Ship Types: every label measured now matches); the remake had
     rounded the half up, a pixel left wherever the difference is even (the About "OK" noted above). The Startup window's three
     labels sit a pixel further left, floor((button − label) / 2): why, the captures don't say and its drawing code has not been
     read, so the remake gives those three their measured place. List of All Fleets' buttons to their template (112 x 28 and
     72 x 28 at cells 13, 19 and 40, 19; they were 111 x 27 and 72 x 27).
   - **Build** (`v20dos-orig-build.png`; BuildShipsBox, 62 x 24 cells): the two headings and "In The Queue:" a pixel lower (at
     their cells, 48, 155 for the last); the top box 248 x 84; the queue's three cells 120 x 56 from y 154 in one black line each
     (154-209, 210-265, 266-321; they had a 2-pixel top and the last overlapped); the types' list in one black line, 311-440 by
     42-266, its cells 120 wide with the program's small picture (the parts, 120 x 40, as Ship Types) at the cell's left and the
     first over the frame's top line, the caption centred on a whole pixel; Cancel and OK 72 x 28 at cells 37, 20 and 47, 20. Now
     only the ship and star names (random), the pointer and Cancel's focus ring differ (the ring is the remake's keyboard focus,
     drawn only when the window opens without the mouse, as in the test).
     ~~**Open:** where the program starts squeezing a caption~~ **Settled 16 Dec 2026, from the captures** (the cells' drawing is
     not found in the code: FUN_b000_0a05, named here before, is a list box's message switch, not the caption): a caption is
     squeezed when its plain words are wider than the cell, the remake's rule. Measured: Build's "Freedom (2/2) Colony Ship" is
     122 pixels plain in the 120-pixel cell, squeezed to 97, the capture's own width to the pixel (the "about 109" here before
     was a mismeasurement); Ship Types' "wagon train 123 (6/6) Fighter" is 138 in 128, squeezed to 109 (the capture shows it
     squeezed, not whole). Patton, Rock and Weasel stay whole in both.
   - **Rename** (`v20dos-orig-rename.png`; NameTypeBox, 34 x 11 cells, 272 x 154): was a window of its own (320 x 150) that closed
     Ship Types and opened on the old name; now the template's window over Ship Types (at 112, 98 in it, as captured), the field
     empty (at most 15 letters) and OK unpressable while it is empty (the capture; the Windows program's RENAMETYPEDLGPROC the
     same), the words in 26 cells, Name It, Cancel and OK at their cells. Every DOS field now has the program's block cursor, one
     character cell (8 x 14) in (101, 48, 48) after the last letter (the Rename and Player Entry captures), and its letters from
     the field's left edge (they were a pixel in). 8 pixels differ.
   - **The licence window** (`v20dos-orig-license.png`; LicenseeBox, 53 x 16 cells, 424 x 224, "Spaceward Ho! License"): the DOS
     look had none (only the Windows look showed the program's). Now built from the template, before Startup on the title page:
     the words, Name and Organization with their fields (80 letters), the warranty question in 29 cells, Yes / No / No, but I will,
     Cancel, and OK unpressable while the name is empty; only the pointer differs from the capture. When it opens (no licensee
     kept, or the warranty answer No) and what OK keeps are the Windows program's, read in its LICENSEEDLGPROC
     (`js/skins/dos/win31/dialogs.js`); the DOS program's own, read 16 Dec 2026, is the same: it reads THE_HO!.PRF's LIC record
     at start (`FUN_3000_b405`: the answer word, the name and the organisation; with no record both empty and the answer 1, No),
     opens LicenseeBox when the name is empty or the answer is 1 (`FUN_a000_c093`'s start), quits on Cancel, and the box's set-up
     (`FUN_b000_0110`, message 5) ticks No when there is no name, else the kept answer.
   - **The menu bar and menus** (`v20dos-orig-menu-f/o/s/g/w.png`, measured 15 Dec 2026): the teal bar 14 rows (was 15), the
     menu row 14 from y 14, its highlight just the word (was the word and 8 each side, from y 15); each menu a grey box under its
     word's highlight, no shadow, with a black frame 3 in (sides 2 wide, top 7 down, foot 6 up), rows 14 high from 14 below the
     box's top, the green bar 3 inside the frame, the words 8 into it, the keys a left-aligned column 8 past the widest words,
     separators a 1-pixel line 7 below a row and 6 above the next, the check diamond in the 8 before the words, greyed words in
     85, 85, 85, "..." for "…", "Reports...", and End Turn & Switch Players [\] always listed (dimmed out of a hot-seat game).
     File and Galaxy now match their captures to the pixel in frame and rows, Ships too (its width follows the star's name).
     Kept: the remake's own Window items. ("Review Announced Battles" is on at the start since 26 Dec 2026, as the program's first preferences have it: all.c 56864, [0x22] = 1. Battle Speed: 4 to 60 in 16 ms, 16 at the start, [0x26]; battles had played twice too slowly. A planet known only from a battle shows its "Battle Date:".)
     ~~**Open:** which of Send Message..., Force Turn Update, I'll Update Turns and Set Polling Time... the program greys~~
     **Read and built 16 Dec 2026** from the program's menu set-up, `FUN_b000_2998` (menu positions 0x16-0x2a), which is the
     Windows program's `FUN_1090_0388` item for item (ids 0x12d-0x1f7, WINHO.EXE's MENU 1). Send Message... is greyed before 2001
     (the capture is of 2000); Force Turn Update only for the game's first human (the header's +6 word, the number of computers,
     is that player's slot), in a game of more than one human, so it is greyed in the capture's game too, under the highlight
     bar; I'll Update Turns is on while the player is in the game (the state word under 4) and ticked (the program sets the
     flag in a one-human game; a click flips it, handing the turns to another machine, which the remake has none of, so the tick
     stays); Set Polling Time... is on in any game and opens the program's PollSpeedDlgBox (288 x 224: its words in the
     template's four lines, 1 to 30 seconds, kept as the Windows look's `Prefs.poll`; nothing polls). `menuLayoutDos` and
     `pollSpeedDos` in `js/skins/dos/ui.js`.
   - **Create New Ship Type** (`v20dos-orig-newtype.png`; NewShipBox, 64 x 20 cells): every word a pixel lower than it was (at its cell + 1),
     the costs at cells 46 and 47; the big picture (76 high, as Ship Types') at item 200's corner (248, 14); the sliders at their
     items (136, 104 x 14), and one whose least and most are equal shows its thumb at the left (it had sat on the left arrow); the
     Class list (cls 3) drawn as a menu is, its black frame 3 in, 7 down and 6 up inside the item (sides 2, top and foot 1), its
     rows from the item's top + 14 with the bar 3 inside the frame and the words at the bar's left; the buttons at their cells.
     51 pixels differ: the pointer, and 5 in "Name It For Me" ("It" and the hot line's start; not found).
   - **Send Message** (`v20dos-orig-sendmsg.png`; SendMsgBox, 52 x 24 cells): was 417 x 337 (a pixel off the template's place); now
     416 x 336, the words at their cells + 1, the two lists (cls 8) framed as the Class list (3 in, 7 down, 6 up), their cells
     (cls 21) 48 x 56 from cells 9, 2 and 18, 2 with the corner pixels cut, the face 7, 6 in and the name 44 down, centred on a
     whole pixel (centring on a half pixel had greyed it), Cancel and Send at their cells. 748 pixels differ: the face (the
     capture's game had another player) and the pointer.
   - **Create New Galaxy, Player Entry, New Player Registration** (`v20dos-orig-n2.png`, `-playerentry.png`, `-playerentry-name.png`,
     `-registration.png`; CreateGalaxyBox, PlayerEntryBox, NewPlayerBox): the title bars 19 rows and the line, the words centred on
     whole pixels (they were 16); Create New Galaxy a pixel higher (at 48, 98 on the screen: the template's place), its group frames
     (cls 8) 2 wide at the sides, Galaxy Style and Galaxy Size from x 227 (they were a pixel right), Smart's cell at 144, the
     group titles a pixel lower, Number of Computer Players' frame 218 x 29 and its slider 176 x 14, the number a pixel lower, the
     cells' names on whole pixels, Cancel and Create at their cells; Player Entry's OK plain (it had the default's double edge,
     which the program draws on neither capture), and its typed letters from the field's left edge and a pixel lower (the New Game
     form's input padding had put them 4 in). Left: the pointer (Create New Galaxy, Registration) and 13 pixels in Player Entry.
   - **Show Skills** (`v20dos-orig-skills.png`, `-skills-dumb.png`) re-measured: the bar ended 2 pixels into the white inside the
     list's frame; now 2 short of it, as captured. Only the names and the pointer differ.
   - **A long caption in Ship Types** (`v20dos-orig-longname.png`, "wagon train 123 (6/6) Fighter"): the remake draws it to the
     pixel as the program does (tested with the same name: only "(2/2)" for "(6/6)" differs), squeezed to 109 pixels in the
     128-pixel cell (138 plain). ~~"whole"~~ (corrected 16 Dec 2026: it is squeezed; the rule, squeeze what overflows the cell, is in
     the Build item above).
   - ~~**Left (15 Dec 2026):** the battle summary~~ **Done 16 Dec 2026** (`v20dos-orig-battle-summary.png`, against a battle set up
     as in the capture: a 3/3 scout against a 1/1 one, two rounds, won). The title, the faces, the names and the winner's picture
     already matched. Changed: (1) a group's caption is squeezed a pixel between letters when it is wider than 120 in Chicago 12, the
     program's test (FUN_9000_4f72: under 0x79 picks the plain face; Mac 2.0.1's DrawOneGroup measures the same way), so "one
     Weasel (3/3) Scout" is 84 wide, not 106; every caption in the DOSBox captures is its plain width less one a letter; (2) the
     result lines centred on 224, not 217.5 (the capture's 396 of the screen); (3) the button 56 x 28 with the default's two-pixel
     frame, its bevel 52 x 24 at the capture's place, the frame's four cut corners white on the black window, and its label put in
     again when Skip becomes OK (it had kept Skip's place, off centre and blurred): the OK's ink is the capture's, 389-403.
     Not compared: the ship pictures (the test's designs are not the capture's).
   - New Game's file window, Open Game ~~and the hot seat's passwords~~ (asked since 24 Dec 2026) are kept differences (above). ~~Whether the screen should
     scale in whole steps is Jake's choice~~ **Done 16 Dec 2026**, and the same day redone (Jake: "at whatever steps keep them sharp"): `duStep` in
     `js/skins/dos/ui.js` scales in steps of one screen pixel, 1 / devicePixelRatio (whole steps on an ordinary screen, halves on
     a Retina one, 0.8 on a 1.25 laptop), so every pixel of the original is a whole number of the screen's; a window up to 5%
     short of a step takes it (the centred frame losing at most 2.5% at each edge). Tested at 640 x 476, 1000 x 750 and 1400 x 1000
     at densities 1 and 2, 1280 x 800 at 1.25 and 390 x 844 at 3: each a whole number of device pixels to the original's pixel. **Phones fill the screen instead (16 Dec 2026, Jake, after seeing both at 390 x 844: "Blurred is okay. You can allow it for phones."):** a touch screen whose short side is under 600 points takes whatever scale fits, 0.61 upright and 0.82 sideways on a 390 x 844 phone, the pictures a little soft (`PHONE` in `js/skins/dos/ui.js`); an iPad (1024 x 768) keeps the sharp half steps (1.5), a desktop the whole ones. Found the same day, at a third: the menu bar's own text size wasn't scaled, so below a scale of about 1 its line pushed the menus down (8 of the program's pixels at a third); fixed in b7ceccc6. A
     phone of density 3 gets one device pixel each, a third: the frame 213 points wide on a 390-point screen.
Not shown by choice: Revert To Saved (the remake saves as it goes); ~~several humans joining with passwords (the remake's hot seat)~~ (they log in as in the original since 24 Dec 2026; joining is New Game's).

**Done (30 Dec 2026): the keys of a battle's window.** Tried in the running DOS program (a review at the slowest speed; private repo, `audit/dos-2.0.1/battle-keys-2026-12-30/`): while it is fought Return and Escape
each skip to the result, Space does nothing; at the end Return and Escape close it, Space doesn't. Windows 2.0, from its code only: Return, Escape and Space all press Skip (`IsDialogMessage`, `FUN_1018_08cc`). The Macs' take only the mouse
while it is fought (`CheckForButtonClick`). The remake's Escape, and a click beside the window, shut the battle before its result was seen; now each look does as its program, and with modern conveniences Space, Return, Escape or a tap
anywhere skips to the result, and once more closes it (not in the half second after it comes, and a held key counts once). `battleKeys` in `js/skins/dos/ui.js`; the Macs' in `js/skins/mac12/ui.js`. With it: a click on an alert's words
no longer takes the keyboard off its button, so Return and Space still answer it, and 1.2F's and 2.0.1's players window stays where it was scrolled when a pact is ticked.

**Done (1 Jan 2027, Crossover 79): a new game under every version's rules, in the 1.2F, 2.0.1, DOS and Windows looks** (`tools/look-check.js`, three sizes, five languages, the pictures looked at). Put right: the report bubble says this look's own "more"
word while more follow and nothing at the last, whatever the version (it had run "1 of 5 · click to continue" through a long report's last line); a population in the millions under another version's rules is narrowed to its room before the bars; a word or name too
wide for the budget's column is narrowed ("Technologie"); the Mac's menu bar ends a long title in "…" on a narrow screen. And the euro sign of the French that iOS, Android, 5.0.5 and the Palm share, which these fonts lack (DOS drew nothing, the Mac a smooth letter cut by the bars), is drawn in pixels (`tools/extract/pixelextras.py`).

**Done (30 Dec 2026): the battle's window and New Game in German, Turkish, Spanish** (looked at in the 1.2F, 2.0.1, DOS and Windows looks, 640 x 480). The battle's button is "Ende" in German, the German DOS 2.0's own word (`BattleBox` in its DOSHO.EXE;
it was the remake's "Überspringen", cut off). A Windows button, a ship's caption in a Windows battle, a group's title in DOS's New Game and a label in Windows' are narrowed to their room instead of cut or run over the next thing; the Macs' OK is
Tamam and Aceptar, and a title wider than its room no longer touches the second player's face. Kept: the Turkish "Round 1" and "Trantorde", iOS's own words.

**Progress (November 2026; history: the last 2 gaps were closed by 3 Dec 2026, and the audit has 0 open, 0 gaps since):** the overlay rows are re-checked with the corrected far calls (486 rows: 213 stay internal as they were, 253 internal with a new reason, 21 became notShown (4 real differences) and FUN_b000_562b was corrected to a real difference, see "Re-check" at the end). 54 of the 58 gap rows closed (27 internal, 10 matched, 10 fixed, 7 kept); round 2 then built the Startup window (FUN_b000_4130, cb68ca6), the System Menu (FUN_b000_ea30, 3306b05) and "Closing Game..." (FUN_a000_a3e4, 801513c; was kept), and the Windows chunk 1 built Game Info, the cost line, Player Entry and New Player Registration in the Windows look; 2 gaps left (`display-audit.js dos20 --gaps`; Player Entry and New Player Registration built in the DOS look 23 Nov from new captures): the report bubble's step (FUN_b000_78d9), the report sounds by kind (FUN_b000_80e1). Next: those, then Review Battle's animation as the original runs it; the rest of the table's overlay rows need the check below ("The 58 gap rows").

*DOSHO.EXE, 2.0.1 (English) and the German 2.0 build; the same game as Windows 3.1 and Mac 2.0.1 (`docs/dos-findings.md`).*

- **Programs** (private repo: `extracted/dos-2.0.1`, `extracted/dos-2.0-German`; `decompiled/dos-2.0.1`, `dos-2.0-German`): every DOSHO.EXE on the archive.org disks and in the `Spaceward_Ho_1992.zip` install tree is the one English build (md5 5d230351...).
  The German one (17 Feb 1993, 523,840 bytes) is not PKLITE-packed. Its HOMONO.PRS and HOCOLOR.PRS came out round-sized (the disk image is probably one disk of a set).
- **Decompile.** PKLITE unpacked by emulation (`tools/decompile/dos-unpack.py`, unicorn); the Borland VROOMM overlays (49) relocated and loaded at segments 0x9000 up, their INT 3Fh stubs patched to far jumps
  (`dos-flat.py`; the stub-header format is written in `decompiled/dos-2.0.1/HOW.md`); Ghidra real mode with DS set (`DosHo.java`); 1,965 (English) and 1,976 (German) routines. The segment numbers are the ones this repo already quotes
  (`FUN_9000_0cd5`).
- **Table:** `docs/display/dos20.json` (`node tools/display-audit.js dos20`): one row for every English routine: 1,535 internal (no string, no video or BIOS access, no call of a drawing routine), **430 open** display candidates, each
  with why. The German build is the same code with its own words (not tabled separately). The program has no named API, so a routine that draws only through a library routine two calls deep is not told apart; that limit is in each internal row.
- **Skin:** the `dos` skin (`js/skins/dos`), OS look `dos`; ~~none of the 430 has been compared yet~~ all settled by 3 Dec 2026 (0 open).

## The screens (compared against the running original, November 2026)

> **History.** The first comparison, before the skin was rebuilt. The frame, the menus and the windows it calls "not rebuilt" or "unbuilt" were built that month and in December (the sections below; "What is left", at the top); the file window with its directories is the one kept difference. (Marked 25 Dec 2026.)

The DOS program runs in DOSBox (the install tree's `HO!.CFG`, `SOUNDRV.COM` beside the extracted files; the English build, keyboard driven through X11 test events). Screenshots are in the scratch folder of the session (`v20dos-orig-*.png`, `v20dos-remake-*.png`); the program's windows are the Windows 3.1 dialog templates of `docs/win20-findings.md` drawn by its own window library (title bar, bold monospace text, red hot-key letters, 3-D buttons).

- **Frame:** a 640x480 screen: title bar "Spaceward Ho! - jake in MilkyWay in 2000", menu bar `File  Options  Ships  Galaxy  Window` (no Help), left column of three panels (planet numbers and the three-bar chart; fleet list box with "Stationed at: ..." / Fuel, Speed, Scrap; money lines and the budget bars; Tech Spending chart), the map on the right with an "End Turn Ctrl+T" button. The dos skin shows the classic page: a card panel, the map, its own menu names. **Not rebuilt** (gap): this whole frame and the panels' layouts.
- **Menus (fixed here):** File: About Ho!..., New Game..., Open Game..., Save Game [Ctrl+S], Revert To Saved, Close [Ctrl+W], End Turn [Ctrl+T], End Turn & Switch Players [\], Exit. Options: Force Turn Update, Auto Play..., I'll Update Turns, Set Polling Time..., Set Battle Speed..., Show Event Messages, Review Announced Battles, Give Overspending Warnings, Sound (the last four checked with a diamond). Ships: List Ship Types..., Create New Ship Type..., List All Fleets..., Organize Ships..., Build Ships at <star>..., Scrap Current Fleet, No Battles here.... Galaxy: Compare Players..., List All Explored Stars..., Send Message..., Zoom In, Zoom Out, Fix Spending. Window: Tech Spending, Reports. The dos skin lays its commands out in that order (`menuLayout` in `js/skins/dos/ui.js`, key texts "[Ctrl+S]" through `T.keyName` in the classic skin); commands the remake lacks show dimmed as the original's do when idle (Save Game, Revert To Saved: a browser saves every change; I'll Update Turns and Set Polling Time are on as the program has them, 16 Dec 2026, item 6 above), the remake's own commands follow at the end of the last menu. Kept differences: "…" for "...", Set Battle Speed… opens the remake's Preferences, Create New Ship Type… opens the Build window (which holds the designer), Exit and Close both go to the title, the check diamond is the classic check, Tech Spending is not a menu item (the panel is always shown), the review-battle and organize words are the classic ones.
- **Windows seen, all unbuilt (gaps):** About (picture, "Licensed to:" lines, OK), Startup (Open Game / New Game / Cancel over the title picture), New Game file window (Filename, Directory, Files, Directories: a kept difference), Create New Galaxy (picture buttons for density, style, size, computer intelligence, a "Number of Computer Players" slider, Cancel / Create; the remake's New Game is a long form), Player Entry, New Player Registration (Skill Level, Sex, Join), Ship Types (list, picture, Rename, OK, Scrap This Type), New Ship Type (Name, Range/Speed/Weapons/Shields/Mini sliders, Class list, costs, Name It For Me / Cancel / OK), List of All Fleets, Shipbuilding queue, List of All Explored Stars (name, temperature, gravity, metal, owner), Battle Speed (with "Fully Animated Battles"), Auto Play (three radio buttons and a seconds slider), Compare Players ("Sorry, no comparisons until the year 2010." with Show Skills).
- **The 129 gap rows of the first table** were read again: 68 are settled (run-time, loaders, sound driver, resource files, file prompts, hot-seat texts, the fleet block, the planet panel, the Game Info sentence, the "--more--" pager); ~~**61 are not settled**~~ (all since traced, with a disassembly: "The 58 gap rows" and "Re-check of the overlay rows" below; every one has its reason in `docs/display/dos20.json`, 0 open, 0 gaps, checked 25 Dec 2026): routines of the program's own window library and game windows (9000-c000 overlays, the 5,158-line a000:328b, a000:c80c, 9000:76c0, b000:87fb ...) that were not traced to their window. The method that worked: `refs.json`-style scan of the code bytes for the data-segment offsets of the literal strings (846 strings in DS 0x4ea9) and for the ids of the 585 HO.PRS strings in the decompile; the Ghidra labels in the table's first notes (Version 14, Player money, WARNING ...) are unreliable names of data the code indexes. A trace with a disassembly settled the rest. `node tools/display-audit.js dos20` passes (a gap does not fail it, by its own rules).
- **German:** the German build's menu and dialog words are HO.PRS's; the skin's own menu words in German come from `js/ui-text.js` (the Amiga's and DOS 2.0's German where those rows name them, ours otherwise); checked by `tools/ui-lang-audit.js dos` (en, fr, de, tr, es).

## Rebuilding the dos skin as the original's screen (November 2026, begun)

Done: the menu bar and menus are set in the program's own screen font (`tools/extract/dosfont.py` makes `assets/skins/dos/fonts/bios8x14.ttf` from HO.PRS record SFN 14, the VGA 8x14 font, one square per lit pixel), grey bar, red first letters, the green bar under the pointer, a diamond for checked items (`html.os-dos` rules at the end of `js/skins/dos/style.css`; kept difference: only the first letter of a top-level menu is red, the original reds each item's own hot key).

Measured on the running original (800x600 DOSBox screen, window at x 80-719, y 100-575): the frame is 640 x 476; title bar 15 rows (teal #009a9a, black title in the screen font), menu bar 13 rows (grey #aaaaaa), client from row 28: the left column 240 wide (white), the map black from x 240 to 631, a grey 8-pixel vertical scroll bar at 632-639, a 12-row horizontal one at the foot. The End Turn button is teal (#00cfcf) with "Ctrl+T" on a second line.

Fonts (done): `tools/extract/dospfn.py` reads the PFN records (format in its header) and makes `geneva9.ttf`, `geneva9bold.ttf` and `chicago12.ttf` in `assets/skins/dos/fonts/` (checked against the program's text: `Income : $51 ,000`, `Gorby`, `Tech Spending` come out as on screen, `v20dos-fonts-test.png`). Kept difference: the program's bold is the record `Geneva_9B` (about 1.2 times the regular's width) whose strike layout was not found, so `geneva9bold.ttf` is the regular smeared a pixel with a pixel more advance (`v20dos-bold-compare.png`). The other 15 records (italic, underlined, condensed, "V" copies) are not read.

Not done, and why (the next steps): (2) The frame must scale to the browser: a CSS transform breaks the map's pointer maths (`getBoundingClientRect`), so the scale is a `--u` unit in `calc()` with `T.mapPixel` (the Amiga skin's mechanism) rather than a transform. (3) The windows (Create New Galaxy, Battle Speed, Auto Play, Build, Compare, Fleets, About ...) from the screenshots `v20dos-orig-*.png`; the Windows templates give their rectangles.

## The dos skin as the program's screen (November 2026, state)

Built from the running program (DOSBox captures `v20dos-orig-*.png`, side by side `v20dos-sbs-*.png`; every window's outer size equals the program's to the pixel): the 640 x 476 frame (title bar, menu bar, the five boxes of the left column in HO.PRS's Geneva 9 / Geneva 9 Bold / Chicago 12, scroll bars beside the players and the budget bars, End Turn button, plain black map), the report bubble ("--more--": `bubbleMore` in `js/rules-dos.js`, the DOS pool string; "--mehr--" in the German build), and the windows Battle Speed, Auto Play, About, Create New Galaxy, List of All Fleets, List of All Explored Stars, List Ship Types, Create New Ship Type, the shipbuilding queue, Compare Players (the sentence and the chart), Reports, Organize Ships and Send Message. The default galaxy name is MilkyWay (the program's default file is MilkyWay.Ho!), the opening skill Novice; the program's player name is what the player types (the lower-case "jake" of the first captures was our key presses, not the program).
The players box lists the humans, and every player once the first turn has run, a check mark beside the ones done (observed 2000 vs 2010).

Show Skills (a second window over the chart, captured with the mouse in DOSBox, `v20dos-orig-skills.png`) and the program's alert box (captured: the fuel alert, 352 x 210, the mascot d3520, OK; `alertBox`/`confirm`/`alert` hooks in the dos skin) are built. Kept differences: the alert box's height, picture and button words for alerts other than the fuel one (not captured; the same rule is applied), Review Battle and the battle window (no battle was reached in DOSBox), the Hall windows (the remake's own; the program has none) are still the classic windows in the DOS frame (not captured or not reachable in DOSBox's keyboard-only run: a battle needs a played game; no alert was provoked); no scroll bars beside the map (the remake pans by drag); the first End Turn of the program asks "..., do you want to play alone, or wait for more humans to join?" (Wait / Continue) which the remake does not (no network join); Build: a click queues one ship, a double click removes one (the program's drag was not verified); the Rename dialog's rectangles are estimated; the Geneva colon sits one pixel tighter.


## The map's scroll bars and zoom (measured in DOSBox, November 2026)

The program's map is a window onto the galaxy: the zoom's cell is 6, 9, 12 or 17 pixels (Zoom In is dimmed at 17, where the game opens; stars 410.7 pixels apart at 17 and 290.5 at 12, ratio 0.707 = 12/17); the galaxy is `2 x its size` cells a side (the captured galaxy: 27) (a small galaxy of 14.5 has 27 cells, and the 392 x 434 pane shows 23 x 25 of them at 17, so the bars scroll 4 cells across and 2 down: measured with the arrows, one click is exactly one cell, 17 pixels). Zoom Out (12) shows the whole of such a galaxy. A star's ball is about 24 pixels at 17 and 15 at 12. The bars are drawn pixel by pixel from the captures (vertical 7 x 433, horizontal 391 x 13, arrow boxes 14 high or 8 wide, a fixed 7 x 13 / 7 x 13 thumb that rests at the far end when nothing scrolls). Built in the dos skin (`dosbar`, the `T.mapInset / syncView / centerOnStar / fitView / zoomTo / planetPx` hooks).

**Measured 22 Dec 2026** (below, "22 December 2026"): the page click, a held arrow, the dragged thumb, the thumb at rest and the stars at every zoom. Still taken from the Mac 1.2 program and **not measured on DOS**: CenterOnStar's margins (40 pixels, 85 at the foot), the opening view (Zoom In on your home star; the first DOS capture had it scrolled to the bottom right, which this does not reproduce). Dragging the map with a mouse and the mouse wheel are not in the original: with modern conveniences off they do nothing; a finger always drags.


## Review Battle, menus and the rest of the round (November 2026)

- **Review Battle** (Ships, "Review Battle at <star>…" [Ctrl+R], "No Battles here…" dimmed): the program's battle window, Windows template 7 ("Skip", 223 x 179 dialog units), 456 x 364 pixels with the program's frame, black, with 35 stars, the two sides' faces (our own without a name; a dark red cross over a side with nothing left), the groups' pictures with their words in Geneva 9 (a lost group in a stipple), the title, the result, "Round n" in Geneva 9 Bold, the winner's picture (d3500; the loser's d3510 is the Mac's rule) and a button that says OK once the shots are done. Measured on one reviewed battle (`v20dos-orig-battle-summary.png`, one group a side). **Measured since (23 Nov 2026), seven battles captured while fought in DOSBox** (private repo `audit/dos-2.0.1/captures/battles/`, 140 frames; won and lost, one to four groups a side): the rows' pitch is 53 (as the Mac's); an announced battle names your side beside your face too (Review Battle's summary does not); the bolt is the Mac's five lines in the shooting design's Weapons colour (Mac 2.0.1 DrawLaserBlast @d3e20; W 1 red, 2 (255, 48, 0), 3 (255, 101, 0), 4 (255, 154, 0), 5 (255, 207, 0) with green outer lines; `BOLT` in `js/skins/dos/ui.js`), on whole pixels; a kill is Mac 2.0.1's colour DrawExplosion @d412e (59 framed ovals over the group's picture, inset s across and s / 3 down, red in the middle to orange outside in three bands, then wiped in black from the outside in and the group drawn again: 18 / 25 / 22 pixels across the bands against the capture's 19 / 25 / 26 on a slightly wider picture). Skip turns to OK with the result. **Jake's captures (24 Nov 2026, private repo `audit/dos-2.0.1/captures/image0001-0190`, plus Mac screenshots through DOSBox-staging's CRT shader, good for content, not pixels):** Skip pressed mid-battle twice (images 49-51: Kathoon 2150, round 1; 172-174: Botein 2040, round 2): the next frame is the battle's end, its last round, the result, the dead groups and OK, the rounds left not drawn; the remake's `skip` does the same. Battles at your own planets (the planet's group with its population, Aries, Kathoon, Botein), "You have no information. / You were destroyed immediately." (three), bolts of Weapons 9 (Tornado 9/8: cyan and green; the Stingrays (10/8) of image0159 fought no captured battle, corrected 6 Dec 2026), the won game (You have conquered the galaxy!, Name a Star, "already a star named"), the lost game, and the alerts: abandon, Revert To Saved, hyperspace fleet, "no comparisons until 2010", "only ten messages per turn". **Compared since:** the planet's group's place (images 0033, 0153: no pixel off), the no-information lines (0058, 0063, 0170), the won and lost boxes (0160, 0179), Weapons 9's bolt (0134). **Not captured:** Weapons 6-8 and 10 and over (0001-0190 checked 6 Dec 2026: every high-Weapons battle is Tornados); they follow the hue rule. The program's menu key for it is shown; Ctrl+R opens it.
- **Menus:** the hot letter of every enabled item is red (the pool's "~" marks it; captured in all five menus); a ghosted item shows none. The German program's strings carry no "~", so only the English words are marked. The key equivalents are shown as captured (Ships: Create New Ship Type [Ctrl+K], List All Fleets [Ctrl+L], Organize Ships [Ctrl+O], Build Ships [Ctrl+B], Review Battle [Ctrl+R]; Galaxy: Compare Players [Ctrl+Y], Zoom In [+], Zoom Out [-], Fix Spending [Ctrl+F]; Window: Tech Spending [Alt+1], Reports [Alt+2]) and work where the browser lets a page have them (Ctrl+W, Ctrl+T and Ctrl+N are the browser's: kept difference). Tech Spending is a checked item that does nothing (the panel always shows it).
- **Fleet box:** the first fleet of the star is picked, the colony ship last (two captured games list the scouts first and the colony ship last; ~~the rule behind that order is not known~~ it is the newest first, satellites after the rest: `NewFleet`, Windows `FUN_1068_0000`, `docs/coverage-20.md`), the third item is "Scrap: n" for any fleet but a colony ship, which shows "Full" or "Empty" (checked in DOSBox: the colony ship shows "Full", a scout "Scrap: 489").
- **Alert box:** the fuel alert was captured (`v20dos-orig-alert-fuel.png`); the "Warning! … abandon them?", revert and force-turn questions were not reachable (Revert To Saved and Force Turn Update are dimmed in a one-player game; the abandon warning needs an underfunded colony; it was captured 6 Dec 2026, below). Their layout follows the fuel alert's rule.
- **Show Skills:** the second window over the Compare chart (`v20dos-orig-skills.png`).
- **real-play findings, settled:** "Your Buddies/Your Allies" overflowed the Send Message cell (the caption now wraps to a second line); the program's windows have no close box (Escape or their Cancel closes them; the Reports window has the Windows control-menu mark at the left of its teal title bar, which closes it here); the android desktop/4k "destination at null" was the tool's: the target star it picked lay 6 pixels from the fleet's own dot, so the drag did not pass the click's slop (a person takes another star; the tool now needs 30 pixels).
- **The 58 gap rows** (`dos20.json`): settled in the second round, 54 of them ("The 58 gap rows (November 2026)" below).

## The 58 gap rows (November 2026)

**How they were traced.** The overlays' far calls and far pointers were wrong in the flat image and so in the decompile: a VROOMM overlay's fixup words are not paragraph offsets but selectors, byte offsets (index x 8) into the program's segment table, which the unpacked resident image holds at linear 0x4d6d0 (149 entries: the loaded segment, the size, the kind: 0 data, 1 code, 3 overlay stub; the FBOV header names it). `dos-flat.py` added 0x1000 to each, so every overlay routine's far call named another routine (Ghidra's `func_0x00011acf`, `1118:094f` ...). The private repo's `audit/dos-2.0.1/tools/ovfix.py` rewrites the 3,814 overlay segment words from the table (en2.flat); with it the callers of the window procedures and the drawing calls are right. Two more finds made the rest quick:
- **The dialog templates.** All 32 windows are templates in a far data segment (40df:0000 on, 0x430 bytes apart, RegisterDlgBox to PatchDlgBox, `audit/dos-2.0.1/tools/tparse.py`): a name, the size in screen cells (8 x 14 pixels), and each item as x, y, height, width in cells, its control class, its words and its id. An item at cell (x, y) sits at (8 + 8x, 14 + 14y) of the window, as Battle Speed and Auto Play were measured. Each template's maker pushes its window procedure (a stub) beside it, which names the procedure of every window.
- **The window classes.** The table at DS 0x3248 (8 bytes a class: the base class, the procedure) names the controls: 3 list box (FUN_b000_0e54), 4 edit field (FUN_a000_328b), 5 menu bar (FUN_b000_2228), 6 drop-down, 7 the dialog (FUN_1000_dedf), 8 group box, 9 button, 10 combo box (FUN_9000_7f20, used by no template), 11 static text (FUN_b000_f240), 12 radio button, 13 check box, 17 status line (FUN_b000_e7f0, "F1=Help", never shown), 18 a picture item the window paints, 19 / 20 scroll bars (FUN_b000_8cb0), 21 picture button.
- **Where a window sits.** The program centres a window on its 80 x 34-cell screen in whole cells: 8 x floor((80 - columns) / 2) from the left, 14 x floor((34 - rows) / 2) from the top (all 15 captured windows: Ship Types 62 x 25 cells at 72, 56; Battle Speed at 176, 140; the fuel alert, 44 x 15, at 144, 126, which is the "7 above the middle" measured before). The dos skin centred them in the 640 x 476 frame, so Ship Types sat 7 pixels low (the brief's "30 px higher" compared two screenshots whose frames sit 38 pixels apart); every window of the skin is now placed by the rule (`placeDos`).

**Fixed** (shots looked at, scratch folder `v20dos-dg-*.png`): F10, the boss key (FUN_9000_7450: a text screen with "C:\>" until a key; captured `v20dos-orig-bosskey.png`); the End Turn button's pressed face d5001 (FUN_2000_9b03; German d5001-de); the Yes / No boxes' keys Y and N (FUN_b000_3656, 36f9); You Won and You Lost as the program's boxes YouWonDlgBox / YouLostDlgBox (FUN_9000_76c0: picture 5040 / 5050, the lines, OK); Name a Star as NameStarBox (FUN_a000_fa92: the words, picture 3500, a 7-letter field, OK, no Cancel, a taken name in the alert box); the dimmed Organize line's words "No ships to organize..." (FUN_b000_2998); the place of every window (FUN_b000_a733's Ship Types, the battle window).

**Kept:** the file window (FUN_a000_c80c, captured `v20dos-orig-openfile.png`) and the game file's loading (FUN_a000_9c76); Close's "Closing Game..." box (FUN_a000_a3e4, not seen at DOSBox's speed); the shared network file game's turn (FUN_a000_a931); the disk error box's keys (FUN_b000_37ae).

**Round 2 (later in November 2026):** the Startup window (cb68ca6, framed on the title page), the System Menu (3306b05: Move, Size, Close, Alt+Space) and the "Closing Game..." box (801513c, about a second on Close, Exit and the quit question) are built and their rows fixed; the Yes / No boxes now answer Y and N whatever the language (68857d6, with the patch's own letters and modern conveniences' whole words); the Windows look has a 16 / 256 colour choice (5a2d0e0).

**The Reports window, 6 Dec 2026** (`reportsDos`, compared pixel by pixel with `v20dos-orig-reports.png`): its template, ReportBox, is 41 x 9 cells, 328 x 126
(the remake had 321 x 125, from no source the history keeps), centred at 152, 168 of the screen; its one item is the scroll bar (8 x 98 at 312, 14). The teal
title bar lies over the frame's top, 8 in from each side and 14 high, its System Menu box's three bars at 16-22 across and 3, 6, 9 down. The reports fill the
client to the scroll bar with no frame of their own, each row 32 high as FUN_b000_7742 counts them (the remake's were 36): the picture 1 down and 3 in, the
words' ink 5 down and 38 in. After the change the window differs from the capture only in the pictures' colours, the pointer and one thing not understood: the
scroll bar's thumb in the Reports window has a 2-pixel black line down its middle (rows 2-9 of its 13), which the main window's fleet-list thumb in the same
capture does not; the remake draws neither.

**Organize Ships, 6 Dec 2026** (`organizeDos`; FUN_b000_d170 read, its command cases disassembled from the flat image: Group All b000:d584, Divide All d5b9, OK
d644): the window is the template's 57 x 23 cells (456 x 322; the remake had 457 x 323), and the piles are the program's twelve places, as WINHO.EXE's
ORGFLEETSDLGPROC: 4 a column 45 apart, the columns 136 apart (Windows 135), each 136 x 40 from (25, 71), the count right-aligned to 16 in Chicago 12 and the
picture at 16 (FUN_b000_cfa1). The star's fleets of the design fill places 0-10 and the rest go into place 11; a drop on a place moves one ship or, with
Shift, the pile; Group All all into place 0; Divide All max(1, total / 12) to each of places 0-10 and the rest to place 11; OK gives the fleets the counts in
order, ends the emptied ones, makes new ones for the rest. The remake had a free list with a "new pile" row and no limit. Compared with
`v20dos-orig-organize.png` pixel by pixel: the same but for the ship pictures (the capture's design is another). A pile past the first column carries the
"i" (`dos-organize-5-piles`), taken out 6 Dec 2026: captured in DOSBox (`v20dos-orig-organize-5piles.png`, Divide All on five satellites at 2150),
the fifth pile atop the second column, its count 136 right of the first's, as read. Not read: how the picked pile is shown (FUN_1000_3f25's selected flag,
the call's real target lost in Ghidra's output); the remake keeps its dotted outline. The pictures: the program draws its own, smaller bitmaps in the
rectangle 16-136 x 0-40 of a pile (FUN_b000_cfa1): the colony ship's ink at 22-135 x 9-42 of the piles' area, a Stone satellite's at 70-93 x 18-37,
near the rectangle's middle (how it places them not read); the remake draws the Windows bitmaps 40 high from 16 (kept, with the pictures' other differences).

**The main window's keys, 6 Dec 2026** (tried in DOSBox; no code found for them: the main window has no window procedure of its own, and the one BIOS
tick reader, FUN_1000_ba2b, only serves a delay loop). A letter picks a star by the start of its name, as WINHO.EXE's FUN_1080_0364: R picked Remus,
"reg" typed quickly Regulus, "ro" Romula; T and then U a second later Ursula, with 0.8 seconds between them Turin (the pause that starts a new name is between
0.8 and 1 second; the Windows program's is 960 ms); X, which no star starts with, left the star chosen. The star's first fleet is chosen with it; Tab chooses
the next of the star's fleets and comes round to the first. Ctrl+T ends the turn (the End Turn button says so); Return steps the report bubble and, with no
bubble, does nothing (an older note said it ended the turn: it does not). The DOS look now takes the letters and Tab as the Windows look did
(`winKeys`, `lettersPickStars`), so plain T picks a star and Ctrl+T ends the turn. Not seen in DOS: the six-letter limit and its beep (no two stars of the
test galaxy share six letters, and DOSBox's sound capture recorded nothing from this install, not even the turn's reports): kept from the Windows program.
From 9 Dec 2026 Shift + a command's key (Shift+T End Turn, Shift+K, Shift+L ...) runs the command in the DOS and Windows looks too, before the letter picks a star (the originals took Shift+T as a T and picked a star: a departure, `docs/STATUS.md`, Keyboard shortcuts).
Found on the way: in the DOS look Ctrl+T ended two turns (the menu's key and the classic skin's T both pressed End Turn); now once.

**Play alone or wait, 6 Dec 2026.** The first End Turn of 2000 asks "…do you want to play alone, or wait for more humans to join? (Computer Opponents: n)"
in the DOS program too (captured 23 Nov, `v20dos-orig-alert-playalone.png`), but only the Windows look asked it. The DOS look asks it now (`playAloneWin`,
the program's alert box): compared pixel by pixel, the box, words and buttons match but for the mascot's colours and "Continue", one pixel left of the
program's (its centring not read). The buttons are the program's labels "  ~Wait  " and "~Continue" (linear 52764 in the unpacked image, beside "   OK   ", "~Force End",
" Cancel ", "Let 'em ~Die", " ~Revert "): 9 cells, 80 pixels wide each, W and C underlined (`alertDos`'s `cells` and `hot`). The underline of every
button's letter was a row too high: the program's is two rows under the letter (About's OK and these two, captured); `.dd .hotu` moved down. Its left
end is a pixel left of the letter's ink in the program, the start of the letter's box in the remake: the same for O, a pixel off for W and C (kept).

**Abandon warning, 6 Dec 2026.** Gotham's spending set to 0 and Ctrl+T raised the program's "Warning! … abandon them?" (`v20dos-orig-alert-abandon.png`).
Compared with the remake's: the box, words, mascot's place and both buttons (12 cells, the label "Let 'em ~Die" setting the width) match; the one
difference was the D, underlined in the program and not in the remake. It is now (English only: no other build's label is known).

**More from DOSBox, 6 Dec 2026.** (1) **End Turn and the report bubble never show together**: the program takes the button away while a report shows
(our captures: 6 with the bubble, none with the button; Jake's 3x photos: 33 and 29, none with both); Ctrl+T still ends the turn then (tried: 2010 to 2020
with the bubble up, its reports unread). The DOS look hides the button while the bubble shows (style.css, `#msg:has(> .card) > .clock`). (2) **The red** of
the hot letters is 170, 0, 0 (VGA's dark red) in every capture and Jake's photos; the remake had 160, 0, 0 (`#a00000`) in the menus, the windows and
the System menu: now `#aa0000` (the edit field's caret not checked, left; no window of this look uses `--neg`, 23 Dec 2026). (3) **List boxes** have 2-pixel sides: "##W##" across a side,
the tops 1 pixel (List of All Fleets and Show Skills); the remake drew "#W#". `.dd-list` now draws them so; Show Skills' frame then matched to the pixel.
(4) **Show Skills with Dumb computers**, captured (`v20dos-orig-skills-dumb.png`): the computer Novice, "Computer Intelligence: Dumb", as built; its two
lines of words were 2 pixels left and 1 high, OK 71 x 27 (the program's 72 x 28), the list's bar 2 pixels short at each side and its words a pixel high:
all corrected and compared (the same but for the names, the pointer, and OK's word, a pixel left, as Continue's above).

**Left (before round 2):** the Startup window (FUN_b000_4130: captured `v20dos-orig-startup.png`, 320 x 406, the picture 1002, the New World Computing logo 9999, Open Game / New Game / Cancel; the remake's title page is its own); the report bubble's step to the next report (FUN_b000_78d9); the report sounds by the report's kind (FUN_b000_80e1, its table read, not tied to the remake's texts one by one); the System Menu of the Reports window's control-menu box (FUN_b000_ea30: Move, Size, Close; ours closes the window).

**A caution for the rest of the table.** The first table's rows of overlay routines (segments 9000 to c000) were classified from the decompile with the wrong far calls: a row that says "no call of a routine that draws" can be wrong (FUN_b000_82f5, the report bubble's drawing, and FUN_b000_871a, the news after a turn, are rows of that kind; FUN_b000_562b is called "a developer's trace" and is the Game Info window's procedure). They should be read again with en2.flat (`audit/dos-2.0.1/tools/dz2.py` annotates a routine's calls, string ids and strings). **Done: see "Re-check of the overlay rows" at the end of this file.**

## Re-check of the overlay rows with the corrected far calls (November 2026)

**Scope.** The internal rows of the overlays (segments 9000 to c000) that still carried the first table's reason, with the 44 INT 3Fh stub rows (`thunk_FUN_...`) that name them: 486 rows (the brief counted 504; the others already had a November re-trace in their reason, or are stubs whose target is a run-time routine).
**Script** (private repo, `audit/dos-2.0.1/tools/recheck_ovfar.py`; result `audit/dos-2.0.1/recheck-flags.tsv`): for every row the call graph of the corrected image (far calls, near calls and jumps, and far pointers pushed as callbacks) to a depth of 3; a row is flagged if it reaches a routine the table marks matched / fixed / notShown (the cursor and video layer count as "low", tier B, the rest tier A), has a video / BIOS / mouse instruction or a call through the video driver's vector table, pushes a dialog-template segment, uses a HO.PRS text id (624 and up; 100 to 621 are the name pools and plain numbers) or has a literal string of its own. Three rows of the table that the script must not trust were found on the way and set aside in the script: FUN_2000_fd17 is the program's event loop (its row says file windows), FUN_2000_26d3 is a bitmap routine (same), FUN_3000_8395 runs the event-message box (its row says start-up checks).
**Result.** 213 unflagged rows stay internal ("Re-checked with the corrected far calls." added); 273 flagged (116 tier A, 157 tier B). Of those, 21 changed status to notShown (19 routines and 2 stubs): the file side (Open Game's drive list and wrong-file alert, "Writing New Game File...", the PRS read / write error alerts, the file-in-use question, "file was busy" and "turn can't be saved" alerts, the revert question, the "game has been updated" alert, "do you want to save the changes", the start-up resource alerts), all kept differences of a browser game; 4 rows are real differences (below), and FUN_b000_562b (already notShown) turns out to be one too. The other 253 stay internal with a reason that now says what the routine really does (the alert box and its OK / Yes-No keys, the report text builders, the window makers and their procedures, the menu command handlers, window-library controls that reach only the cursor and pixel layer, the computer players' trace lines).
**Real screens found** (for the main Claude to schedule):
- **Game Info window** (FUN_b000_562b, called a developer's trace in the first table): "This game contains a <size>, <style>, <density> galaxy with N computer players and M humans. The current year is %d." with OK, opened by the Player Entry window's procedure; not in the remake. **Built (chunk 1 of the Windows work):** the words are "This game contains a\n<size>, <density>, <style>\ngalaxy with M human(s) and\nN <intelligence> computer player(s)." (read in the disassembly: the order is size, density, style; the humans come first; "no computer players" when there are none), then the year; the dos skin's Game Info window opens from the Window menu (no Player Entry window in the remake).
- **Player Entry** window (maker FUN_a000_b60f, procedure FUN_b000_53a0) and **New Player Registration** (Skill Level, Sex, Join; maker FUN_a000_ba93, procedure FUN_b000_44f0): listed above as unbuilt; now rows with `gap`.
- **Build Ships window's cost line** (FUN_b000_be04 and FUN_b000_b9f6): the original writes "$cost (D)" or "$cost (P)" and then "n% Done"; the remake writes "$cost" and "n% Done" (js/skins/dos/ui.js, the queue's top pane). The branch tests a field of the ship type (development cost while it is 0, otherwise production cost); which of the two the original shows when was not confirmed on a capture. **Fixed (7ceffeb):** "(D)" while no ship of the type has been built (the development cost), "(P)" after (the production cost), as seen on the running Windows program, whose Build Ships window writes the same line (a new Fighter type "$4,000 (D)", the starting Scout "$1,960 (P)"); the remake's queue pane writes it.
- The report bubble's picture, sentence and "--more--" (FUN_b000_82f5) and the news after a turn (FUN_b000_871a) are done (the bubble is built); FUN_b000_871a is now an internal driver row that names what it calls.
**Sample.** 20 unflagged rows drawn at random (window geometry, list and string helpers, text measuring and word wrap of the alert box, computer-player helpers, data tables): all 20 are internal (judged by their call profile and strings; 3 of them, the list and text helpers, also read in the disassembly). The first run's sample had found two holes in the script, now closed: a routine's own literal strings were not a flag (FUN_a000_dab3, the ship type's list line "Panther (2/2) Fighter", passed as unflagged) and calls through the video driver's vector table at DS:324a were not seen (10 rows).
**Limits.** Tier A / B rows were classified from the corrected call graph, the strings and, for about a dozen routines, the disassembly (so the reasons of the others say what their calls and strings show, not more); the rows of the 1,000 to 4,000 segments were not re-read (their far calls were right). Several rows of other status carry a first-table reason that is a Ghidra label of data, not what the routine does (FUN_b000_4d0a, 4b7e, 9fd0, 53a0, 44f0, 0110, 9000:dc1e are window procedures labelled "developer's trace" or "sound"; 2000:fd17, 26d3 and 3000:8395 above); only FUN_b000_562b was rewritten here.


## New Game in the DOS look (22 Nov 2026)

Jake: "DOS create game was the real mess". The program's Create New Galaxy window (536 x 280) now sits where the program puts it, at
(48, 99) on the program's 640 x 476 screen, which is drawn behind it as before a game exists (teal title bar, menu bar with red initials,
the left column white, the map black, the grey scroll bars; measured on v20dos-orig-n2.png). The remake's own choices (version, edition,
language, skin, look and the rest) are behind a "Remake options…" link under the screen, with "Back to Create New Galaxy" to return,
no longer spilled under the window. Why only the DOS look keeps one shape: DOS had no windows, so the program is one 640 x 480 screen,
scaled whole (setUnit: in half steps to the largest that fits); the Mac skins give the room left over to the map window, as the Mac program
could on a bigger monitor.

## Filling the window: a modern convenience (22 Nov 2026)

Jake: "Let's do resizing as a modern conveniences thing for any system that lacked the ability." The DOS program drew on one fixed 640 x 476
VGA screen (setUnit scales it whole, so the remake kept its aspect locked). With modern conveniences on, in a game, in the DOS look,
`html.dosgrow` makes the frame the whole window at the same scale U: the left column keeps its 240 program pixels, the map window takes the
rest (`--dw` x `--dh` program pixels, at least 640 x 476), and the map's scroll bars run its new length (433 and 391 become dh − 43 and
dw − 249). Off, or on the title screen and the New Game window, the screen is the program's 640 x 476 as before. Looked at twice a second,
so turning the setting on or off in Preferences changes it at once. Not for the Windows 3.1 look: WINHO's main window had its own sizing
frame and maximize box, so Windows could resize it (the remake's Windows desktop is still the fixed 640 x 480; making its window sizable is
its own job). The Amiga skin does the same (docs/amiga-skin.md).

## Jake's captures put to work (25 Nov 2026)

From Jake's DOSBox captures of 24 Nov (private repo `audit/dos-2.0.1/captures/image0001-0190`), each window placed and compared pixel by pixel:

- **The alert box** (js/skins/dos/ui.js `alertDos`), measured on seven: its size follows its words (40-column wrap, the box 6 cells wider than the
  longest line or as wide as its buttons need, lines + 8 rows with the mascot, + 6 without), placed by placeDos's rule; the buttons all as wide as the
  widest (a one-word label padded a space each side), spaced evenly from cell 11 (1 without the mascot) to 4 cells from the right; the first button
  has the thick border (the focus: Cancel in a question, a lone OK); no focus mark; straight quotes; an underlined letter only on Revert. The
  box without the mascot (MsgBox: "Sorry, you can only send ten messages per turn.") is grey (`T.plainAlert`; it had been a toast). The End Turn
  question with colonies short is the program's box 5060 ("Warning! You are not spending enough money...", Cancel / Let 'em Die). Every DOS
  question puts Cancel first (the Yes/No boxes keep Yes, No). All seven within a few pixels (the pointer).
- **Buttons** everywhere in the DOS look: the program's drawing (a black edge with its corners cut, two white lines top and left, two of #8a8a8a
  bottom and right, the default's edge 2 pixels), the label on whole pixels; a template's button fills its cells from their corner, 8 w + 8 by
  28 (Battle Speed's OK and You Won's: they had been measured a pixel inside).
- **You Won, You Lost, Name a Star**: pictures opaque on black (the sprites keep black see-through) and centred in their item's cells; the
  words a row lower (`tplText`). Within a few hundred pixels (the pointer, the text cursor).
- **Battles**: the title, names, result and "Round n" in Chicago 12 (they were Geneva 9 Bold), "Round" 3 higher, the names 2 left and 1 up; a planet
  and a satellite are one 40 x 40 picture (d12757, d12900 + Weapons) at their own size, centred on the words, 3 above the row (fitted with no pixel
  off); "You have no information. / You were destroyed immediately." at the captured place; the bolt of Weapons 9 measured (0, 255, 101), the
  levels between interpolated by hue (all measured since: "22 December 2026").
- **The screen**: the title bar stays at the program's own 640 (a narrow-screen rule had hidden it); the End Turn button stays beside the report
  bubble (`afterMsg`) at 245, 33. **Show Skills**: in the names' order, computers Novice.
- **Not done**: Revert To Saved stays dimmed (the remake saves as it goes); the report bubble's step and sounds (the two audit gaps). **Closed 3 Dec 2026:** FUN_b000_80e1's jump table read in full (the report's sound by its kind; the default -1 is the click, 1000, in the sound routine 3748:03e4) and the skin plays it by the report's kind (HO.report20Kind); FUN_b000_78d9 is the second half of a click on a Reports window row (FUN_b000_7742 the first: the row inverted, held at least 5 ticks, then the report's star selected and the win or loss box), built in reportsDos.

## 22 December 2026: bolts, the long fleet row, Build and the map, from an edited saved game

Measured in DOSBox 0.74 on DOSHO.EXE 2.0.1 with its own saved game edited to reach them (the private repo's `emulators/dosbox/ho-save/`, with what is known of
the format; captures in `audit/dos-2.0.1/captures/*-22dec/`, a README each). All built in `js/skins/dos/ui.js` for the DOS look, and compared with the captures:

- **Bolts.** The Mac 2.0.1 rule (`DrawLaserBlast` @d3e20), except that both pairs of side lines are 7,500 round the wheel (the Mac's outer pair 15,000), each
  colour then the nearest of the program's 256 by the sum of the channel differences. All three colours of 30 levels from 1 to 33 as captured (`boltColours`).
- **List All Fleets, a row over 62 letters:** a second scroll bar takes the frame's bottom line; with over 14 rows, one takes its right line (the remake had neither). Left
  and Right scroll a letter, the track a boxful, the thumb by cells and the rows when it is let go (`dTextList`; the bars' and frame's pixels as captured). List All
  Explored Stars uses the same box. A held arrow repeats at the map bars' pace (checked 23 Dec 2026).
- **Build:** nothing is dragged. One press on a type adds a ship, one on a queue cell takes one away (the remake wanted a double click), done when the button is let go, wherever
  the pointer is by then; a full queue takes no fourth kind, and it and an empty queue cell click (`FUN_b000_bbad`, `FUN_b000_bcb5`: sound 1000; built 23 Dec 2026). The top box is always the first kind queued: big picture, the part not built with
  every second pixel white, cost and share under the box. A held queue cell shows colour 255 - n for n. With the captured queue, the top box, the queue cells and the types differ only by the mouse pointer (`buildDos`).
  ~~Open, small: Cancel and OK 1 pixel low, the thumb's black bar, the browser's focus on Cancel~~ done 23 Dec 2026: beside `open-39pct.png` only the mouse pointer differs. The bar on the thumb marks a list the
  keys are on, in Build and List Ship Types, and goes at the first press or key (`pickedBar`). **Kept:** 11 edge pixels of a held type's picture are other light colours.
- **The small ship pictures** are drawn on black: on a white cell their black shows white and their white black, so a hull's gaps are clear (the remake had them black). In the Windows look too.
- **The map.** At 12 and 9 the program uses its own 16 x 16 star pictures (the remake shrank the large ones), names at every zoom but the last, one fleet mark a star (the remake drew one for each fleet); at 6
  only white diamonds, the picked one in a square. Stars, ring, satellites' circles, names and marks where the program has them (`dosStar`). The remake's own: a fleet can still be dragged from its diamond, and a fleet under way still shows.
- **The map's bars.** A page is three quarters of the cells in view (18 of 25, 17 of 23: as the remake had it). A held arrow steps at once, after 0.35 s, then every 55 ms. A dragged thumb moves by text cells, the map
  only when it is let go. With nothing to scroll the thumbs stay where they last stood (`dThumbAt`).
- **Ship Types and Create New Ship Type:** the big picture was half size on a screen at twice the program's scale; now in the frame's own units.

### Opening an original's saved game (23 December 2026)

File > Open, the Startup window's Open Game and Import take a `NAME.HO!` of DOS 2.0 or Windows 3.1, as the programs' own Open did (`js/ho2-save.js`, `gameFile` in `js/skins/classic/ui.js`). In the Windows
look's File Open window the player's computer is the drive `[-c-]` in the Directories list, and the account's saved games are the network drive, `[-n-]` (the remake's own). It plays by the DOS rules in the look in use. A galaxy nobody has joined yet is refused, with a message.
Tested with two games: the 2450 one (DOS's file, and the copy the Windows program saved), and a grid with three computers begun in DOSBox and saved in 2000 and 2050 (private repo,
`emulators/dosbox/ho-save/samples/`). Opened from the title, during a game, on a phone, in German, in a Mac look; a cut-off file is refused.
**The battles, the reports and the computers' characters are read too (23 Dec 2026, later the same day)**, as the originals read them from the file:

- **Reports** (player record +0x4d2, 49 bytes each, at most 50): the years' log, and this year's shown on opening, as the program steps through them (`FUN_10c0_0eca`). A click on a battle's report opens the battle.
- **Battles** (the BTL chunks): each holds its ships, its Weapons and its seed, and the program fights it again from them when it is reviewed. The remake does the same (`borland`, the program's own random numbers, `R.refightDuel`),
  and gets the winner, the losses and the rounds the file has. Battles over 500 years old are gone from the file, as in the program: its box 3310 says so.
- **The computers' characters** (+0x4a4 to +0x4c8: what they build, their tech shares, how they attack), so they play on as themselves. **How clever they are** is the galaxy's (record GLX +0xc), not the player's own
  level, which the first version took: a Dumb computer had opened as a Smart one.
- Also read wrong before: a design's and a fleet's scrap marks and a colony ship's loaded flag.
- **Two people in one file, and a beaten player** (made by editing the 2050 game): both open and play 12 turns on.

**The Windows program's own saves** are read right too: a game it ended a turn in and saved shows its money, metal, income and people as its screen did (23 Dec 2026). The remake can tell them from DOS's and offers the version's own look:
`docs/game-file-20.md`, "Which program saved a file".

**Not in the file:** the size and shape the galaxy was asked for; where a fleet under way left from. ~~**Not asked for:** a player's password, since the remake has none~~ (asked for, read and written since 24 Dec 2026: `docs/game-file-20.md`, "Who is playing"). Nothing was found that the file keeps and the program
ignores, so nothing went into the patch.

Tested: six files convert and play 12 turns; in the browser two of them opened, played four turns, were saved and loaded again and showed their battles, in the DOS and Windows looks, English and German, desktop and phone.

**Faults of the remake's own this showed, in every game (all fixed):** in the Windows 3.1 look every battle window ended in an error (since `276cdabc`); a battle for a planet that was won could be reported lost (`js/rules-dos.js`, the
planet's own health was a step behind); a person who had ever used Auto Play lost the log of reports (`js/engine.js`).

The second game showed two faults of the remake's own, fixed:

- **The players' list** goes by the number each player is dealt when the game starts, which is the face too (header +0x2d2; `FUN_1040_4028` shuffles it, `FUN_1088_2a6b` draws by it): the original had Nancy, Ed,
  Tester, Larry, the remake put you first. In the year 2000 only your own row shows.
- **A planet's Income** is the figure the last turn stored: $30,000 at home in 2000 (the remake said 30,664), and -7,501 for a colony just landed (it said about -7,500).

### The left panel, against the same game in the remake

`node tools/ho2-save.js <NAME.HO!> [out.hogame] [--as=<player>] [--name=<name>]` turns a DOS 2.0 or Windows 3.1 saved game into one of the remake's. Not in the file: the
galaxy's size and shape as chosen; a fleet under way does not say where it left from (the tool names the stars that fit). All 11 ship types' costs come out as the file has them.
Its first use was the left panel, four planets in DOSBox (`audit/dos-2.0.1/captures/panel-22dec/`) and one in Windows 3.1 (`audit/win-2.0/captures/win20-orig-256-panel-2450.png`), late games being
what no capture had shown. **Now the DOS panel differs by one or two pixels of a planet's name, the Windows one by 20 or so in all** (the player's name aside, which that save does not have). Found and fixed:

- **Total Income** is the paying colonies' income and the interest (+8 and +0x1c); the losing colonies' losses had been taken off. The Mac 1.2F, 2.0.1 and Amiga 2.1 code agree, and the change beside it and
  Compare Players already did it so (`projected`, `projected20`).
- **Another's planet** showed no Owner, Pop, Info Date or Battle Date in the English 2.0 and Windows rules, nor a queued ship its type ("2 Intrepid (1/1) Scouts"). In DOS the queue's lines are a pixel a letter closer.
- **Budget rows** stand in the slots' order (a new colony before Savings, Tech and the home star) and take their colony's class: green paying, red losing, dark red never to pay, black for Savings and Tech; a
  losing colony's least share is an upright line across its bar.
- **An upright bar's colour goes by its height** (`vbarColour`): hue 0xA98D + 0x1BA a pixel on the program's own wheel, the hue's number the brightness as well. All 50 heights measured in DOS.
- **The players' pictures** are the program's own 16 x 16 ones (a woman's 500 further on), not the large ones shrunk; the tick, the fleet list's bar and top line, the budget's bar (from under the
  heading, which stays while the rows scroll) and every line of text put where they are.

**Settled 23 Dec 2026** (these were the open ones):

- ~~The program blinks the name of a colony under its least share~~: it doesn't. The name is in *italics* while the share is under the least (`FUN_1010_0a7a`, `CreateFont` italic at 10c8:01d4; DOS's own slanted faces), and underlined
  when it is the planet you are on. Built in both looks: DOS, no pixel differs from the running program with two such names (`audit/dos-2.0.1/captures/dos20-orig-italic-names.png`); Windows, 14 pixels of the pane
  (`audit/win-2.0/captures/win20-orig-vga16-italic-names.png`; `tools/extract/win31-arial.py` draws the face from Windows 3.1's Arial Italic).
- ~~A dark red name in 16 colours~~: Windows shows it as (170, 0, 85); the remake has the 256-colour one, its recommended mode.
- ~~The same share, a bar of 71 pixels in Windows and 70 in DOS~~: 900, 50, 30 and 20 per mille give 70, 4, 3 and 2 in Windows, the DOS rule.
- ~~The route line of a fleet under way~~: only a modern convenience now in these two looks (`routesDragOnly`); without it the line shows while you drag, as in the program. **2 Jan 2027 (Jake):** the convenience's lines were the page's smooth yellow and blue ones with dots for the turns; now the program's own white line with its distance, in the DOS and the Windows look (`routeLine`, `js/skins/dos/ui.js`), the ships under way drawn over it, as in 1.2's and 2.0.1's.
- ~~How fast a held list arrow repeats~~: at once, after 0.35 s, then every 55 ms; a held page press steps once. As the remake had it.
- ~~`--neg`~~ (6 Dec's note above): no window of these two looks uses it.

~~Seen and left: `tools/bar-drag.js --skin=dos` times out, `tools/real-play.js --skin=dos --os=win31` queues nothing~~: both tools fixed 23 Dec 2026, and both looks pass them.

## Found by playing the same saves in both (24 Dec 2026)

DOS 2.0 in DOSBox, its dice pinned, against the remake with the same dice: 234 turns of sixteen games, 2010 to 2750, every field compared the same (`node tools/save-turns.js dos`; private repo, `audit/dos-2.0.1/pinned-2026-12-24/`,
`emulators/dosbox/pinned/`). People passing, on Auto Play, three at once, broke, winning and wiped out, and four games begun by the rules of 1.0, 1.2, 2.0.1 and the Amiga. All of DOS's own 210 files are handed back byte for byte. Three faults of the remake's, put right the same day:

- **The last name of every list is never drawn** by the PC's 2.0 (DOS and Windows): it draws up to one less than there are, so no computer is a Walter or an Anne and no computer's ship an Enterprise, Nightmare, Hardy or Berry.
  The names people add are drawn. What counts as "already there" is the PC's own too (`js/rules-dos.js`, `namesFile.pc`, for the ruleset `dos` alone: Mac 1.2F, 2.0.1, 3.0.1 and the 4.0.5s count to the end, and their turns are exact so).
- **Three or more players at one star:** they are listed by their numbers, shuffled, and come at the holder from the end of the list. The remake listed them by their fleets and began at the front: the same odds, another order. The same in Mac 1.2F,
  2.0.1 and the Amiga (its code read); the older rulesets all have it now. It showed in one of 2.0.1's turns once every person's reports were compared, not only the first's.
- **A view of the last star could be read wrong** (`js/ho2-save.js`): whether a record's last word is ciphered was told by its look; it goes by the length.

**Windows 2.0 the same day** (`emulators/dosbox-win31`, its `RND` pinned in memory): 235 turns of eighteen games, 2010 to 2500, all exact, so its rules are DOS's (`node tools/save-turns.js win20`; private repo, `audit/win-2.0/pinned-2026-12-24/`).
One thing of the original's: **Windows misreads the end of a DOS file's records** (`FUN_1050_26e4`). It works out how much is ciphered from its own lengths, rounded up to 32 bytes, so a record's last two or four bytes come out wrong when it fills its room. What that hits, seen in real Windows (24 Dec 2026):

- **A player whose budget list is exactly full, with an odd number of rows, loses the last colony, which is the home world.** The row's star reads as 21223 or the like; the row takes part in one turn and is then dropped. The galaxy goes on showing the star as theirs (`ghost20` in the remake), but it earns nothing, isn't counted, and has no power. Six players in three games.
- **A satellite fleet at the end of a full fleet list isn't counted** in Ship Power, in Compare Players and at its star (`FUN_10f0_085e` @10f0:08bd: its +0x18 isn't 0). A computer writes that mark anew as it plans, so only a person's stay uncounted.
- The last star's name can end in odd signs.

The remake does the same when a DOS file is opened in the Windows 3.1 look "As the original did"; the patch reads it right (`dosFile`, `docs/fixes.md`). Compared with real Windows: in two of the games every turn after the first is exact (8 of 8), and all of the satellites' (1 of 1). **The turn in which the home is lost is not exact, and can't be**: the program then uses a star number far past the galaxy's end and reads whatever is in memory there (one of the players gained $51,436 so, another nothing). The remake drops the row at the start of that turn. (One more, 25 Dec 2026, in a game of a DOS and a Windows PC, where nothing was gained: exact in every field, `docs/game-file-20.md`, "DOS and Windows 2.0 in one game".)

The other way there is no fault: the remake writes Windows' own form when it is played in the Windows look, also for a game that came from DOS. Two DOS games opened in the remake, played a turn, saved so and played on in real Windows: 9 turns, all exact.

**A person's own orders, 24 Dec 2026:** a game played by hand in each program, 2160 to 2210, 5 turns each, all exact (`hand`, `handw` in the packs): budget and Tech bars, a planet's bars, a new type, a building queue (DOS), a colony ship that lands, a fighter sent to an enemy's star, a fleet scrapped (DOS). Learnt from it:

- **Save Game can leave out a fleet's order just given.** Three times (twice in DOS, once in Windows) the file written by Ctrl+S after the order had no destination for the fleet, though the panel said "Departing to". Closing the game and answering Yes wrote it. The remake saves the order either way.
- **A type a person names goes into the program's names file at once**, and changes the names the computers draw in that very game. The person's fighter "Sword" made a computer's next one a Lance. The remake does the same (`G.opts.namesKept`); `tools/save-compare-20.js` takes the file's names from `<game>-F<dice>.names.json` beside the saves.

**Two people at one machine, 24 Dec 2026:** two games of two people and two computers, played by hand in each program (`two` in DOS, 2140 to 2230, 9 turns; `twow` and `twox` in Windows, 2140 to 2190, 5 turns; all exact): each gives orders and hands over, sends messages to the other and to the computers (ten in one turn in `twox`), attacks the other's worlds, and in Windows builds from a queue of two types. Learnt from it:

- **Messages are told in the program's order of players**, each reader's own sent ones among them. The remake told them in the order people sit in an opened game (now `E.deliverCanned`'s order in `js/rules-dos.js`).
- **Computers don't answer or heed messages:** their turns are the same after nine of them.
- **There are no gifts and no alliances in 2.0:** neither program has the words or the menu items. Send Message is all: I Like, I Don't Like and I Own, of a planet or a player.
- **DOS 2.0 hangs when an eleventh message is begun** (its bug, not copied): "Sorry, you can only send ten messages per turn." comes up, and after OK the program answers no key or mouse (seen 4 times; the window's setup, `FUN_a000_f10f`, closes itself while it is still being made). Windows says the same and goes on. So does the remake.
- **A computer isn't given a person's name even in other capitals** (`FUN_1040_4028` @1040:4028 puts both in capitals before it compares): "MARY" keeps a computer from being Mary. The remake compared letter for letter until now (`nameIn` in `js/engine.js`, the PC's 2.0 only). From the code, and **tried in the running DOS 2.0** (24 Dec 2026): four new games with 14 people named as its computers are, in other capitals: 24 computers named, none of them a person's name.
- **A person's metal for defence rises after a battle at a colony of theirs**, as a computer's does (`FUN_1018_260b`; found by the Amiga's turns, `docs/game-file-20.md`). It counts only once the computer plays for them.

- **A colony just given up got mining money** (24 Dec 2026, found by the game on two PCs: $232 of Paul's in 2100). AddColonySupportActions reads the colony's standing again before it gives money for the metal (@905a6 in 1.2F and 2.0.1, and in Windows and DOS 2.0); the remake used what it was before, so a computer that let a
  poor colony (under 100 metal) die still put a few dollars there. Mended in `js/ai-12.js`, for every ruleset that plays by it (1.0, 1.2, 2.0, the Amiga).

~~Not tried: two people in the same game on two machines (the originals' network play).~~ Done 24 Dec 2026: `docs/game-file-20.md`, "Two machines in one game".

## A battle's result takes OK by itself (25 Dec 2026)

With Auto Play off, a battle's result waits only so long, then takes OK by itself. Read from each program's code, not timed in the running ones; the remake's by `node tools/ok-after-check.js` (`rs.okAfter`):

| Version | In the code | Seconds |
| --- | --- | --- |
| Mac 1.2F, Mac 2.0.1 (and the remake's 1.0, made from 1.2) | 18000 ticks: `DoOneBattle` @0d07d0, `TIMEDOKMODALFILTER` @0f03ce, @0f0446 | 300 |
| Windows 2.0 | 18000 of Windows' milliseconds / 16: `FUN_1018_0976` | 288 |
| DOS 2.0 | the same sum (`FUN_9000_0cd5` and the battle windows after it); its clock (2e9e:000d) goes up 55 a timer tick | 288 |
| Amiga 2.0 and 2.1 | 1500 fiftieths of a second: 2.0 @11e558, 2.1 @11f7ee, the clock @10ea04 (DateStamp) | 30 |

**With the unofficial patch all of them wait 300** (`okFive`, `rs.okAfter.patched`; Jake, 25 Dec 2026).

- **The bars by keys alone, 25 Dec 2026** (both looks): `12-findings.md`, "The bars by keys alone". And in the Windows look's 16 colours the map could come up without its unexplored planets for a moment, while the pictures were being recoloured: each now takes its place when it has loaded (`pictures16`).

## Dragging on the map (26 Dec 2026)

Read in Windows 2.0 (`FUN_1080_0163`, `0931`, `09e5`, `0ba7`, `10ee`; `FUN_1100_094d`, `0dca`), DOS 2.0 (`FUN_2000_9ea3`, `FUN_2000_094e`) and the Macs (`ClickInGalaxyMap` and `FollowPathDrag`, 1.2F @c5f5e and @c69d6,
2.0.1 @c5fd4 and @c69ba), and seen in the running DOS and Windows programs (the private repo's `audit/dos-2.0.1/drag-line-2026-12-26` and `audit/win-2.0/drag-line-2026-12-26`).

- **Any star starts a line**: with its chosen fleet, or with none, then grey with the distance alone. Over empty space the line stays on the last star.
- **Letting go**: over empty space nothing changes (the remake cleared the fleet's orders); on the fleet's own star a press under 16 ticks changes nothing, a longer one clears the orders (sound 4000).
- **At the edge** the map scrolls a cell: in DOS and Windows for each move of the pointer (a still one scrolls nothing), on the Macs while the button is down.
- **The line**: white with a head at the end when the fleet can go, one at the start too when it can come back, grey without heads when it can't. Each leg has its distance, white on black. DOS draws from edge to edge by
  exclusive or, Windows a filled shape from middle to middle. Both programs' figure for degrees is 57.29577, so a line at exactly 45 degrees counts as 44.
- **A bug kept**: for a way of several legs whose last star isn't yours, the program asks the owner of the wrong star (the stop's place in its list, taken as a star's number) before it draws the heads for coming back.
- **A star known only from a battle** shows the hat of whoever is known to hold it, not the battle's picture (`FUN_1040_31c3`; `SetPlanetTypesForStar`, 1.2F @a3806, 2.0.1 @a2f92). 3.0.1's look did already.
- **The Windows look's map** is now drawn on the program's own pixels as the DOS one is: the stars' pictures were scaled and soft, the selected star's ring was hidden behind its planet, the names stood 1 to 4 pixels off,
  and the smallest zoom's dots had the DOS program's shape.

Compared pixel by pixel: DOS at its four zooms, its lines at the four zooms, the same but for the remake's own marks of fleets in flight; Windows' pictures, names, dots and lines at all four zooms, in 16 and in 256 colours, the same
(`docs/win20-findings.md`, "26 December 2026"). **The Macs, seen running later the same day**, 1.2F and 2.0.1 in black and white: the line from any star, the line that stays over empty space, the short and the long press, the edge that
scrolls under a still pointer; their stars and lines were drawn wrong and are now the program's (`docs/mac201-findings.md`, "The map's stars and lines").

**The battle window with modern conveniences on (26 Dec 2026, Crossover 58):** the program's own, here and in the Windows look; the remake's plain one had come up in its place.

## Ship pictures in Organize Ships (1 Jan 2027, Crossover 82)

The same game beside the running program: its piles use the small ship cells (120 x 40). The remake had the big picture made small, 4 pixels wider, which ran into the next column's number; now the small cells, the picture where the program's is.
Looked at in the same game and left, because the program does it too: "Magnificent" alone in Ship Types' Name, and "Colony Sh" in Build's list.
