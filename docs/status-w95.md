# Windows 95 4.0.5: status, screen by screen

**Read this first when working on the `w95` skin.** It works like `docs/status-301.md`: each line is one screen of the original.
A line is done only when the remake matches Jake's capture (a few pixels off is fine) and **Evidence** says where every part
came from. Update the line in the same commit as the work, so the next session starts here, not from a handoff.

## What is left (inventory, 7 Dec 2026; checked against the code that day; keep it current, and `docs/STATUS.md`'s line with it)

Done 1 Jan 2027 (a game made odd for the purpose: ten ship types a side at the home star, a 12 million debt, two novas, a dozen colonies; looked at in Windows 95, 4.0.5 and 3.0.1), all from `FUN_004251cd`: in a battle, **words over 140 wide are a pixel smaller and only 141 pixels are cleared under a
ship**, so with very long names the ends of the old line stay beside the new one (by the code; no capture has names that long); **a damaged satellite is shaded over its own third of the box**, from 40, as the Mac looks did already. ~~Open: the patch could clear the whole line~~ it does, 2 Jan 2027 (Jake: "Patch it"; `battleSmear`, `docs/fixes.md`).

Done 1 Jan 2027 (Crossover 82: every command's window in a game pushed to its limits): **the program's small face** (`FUN_00488e22`: Arial, 10 pixels high; its "width 4" is Arial's own at that height: shots 094-099 show it no narrower, so a narrowing made that morning was taken out again): a name too wide for the Build / Design list takes it (`FUN_0044de7b`), and in a
battle both sides' names do when either is longer than seven letters (`FUN_00422339`; only the long one had been smaller, and semibold). From the code: no capture shows a name that long. In another language Graph History's icon names are narrowed to fit. Looked at: its own windows in English;
the rest by what the tool flags (also under 5.0.5's and 1.2's rules, in German and Turkish, and on a phone).

Done 1 Jan 2027 (Crossover 79: a new game of all fifteen rulesets in this look, looked at in pictures): **an open menu went under the floating windows** (Tech Spending, Report Messages, Chat), and is over them; **"more..." stood under the last report too**: the program
writes it only while another follows (the bubble's paint, `REPORTWI.CPP`); a report too long for the bubble ran into it (the bubble grows by lines, `growBubble`); on a phone the caption's words were dark on black; in another language Tech Spending's words ran
together; in Safari a list that fits had a live scroll bar. Looked at: English in the three sizes, the other four languages wide, for some of the rulesets.

Done 30 Dec 2026: **Escape during a battle** no longer shuts it before the result is seen; Return presses Skip and then Done, as the program's (`FUN_004286e4`). With modern conveniences Space, Return or a tap anywhere skips to the
result and then closes it, Escape skips to it, and Space presses OK in a box of words (`boxKeys95`, `js/skins/w95/screen.js`). The remake's own way finder stops only where the program's may, at your planets and your best buddies' (`rs.routeStop`).

All twelve units are done, the display audit is finished (`node tools/display-audit.js win405`: 8,703 routines, 0 gaps), and Jake's
26 Nov captures are built. 26 Dec 2026 (Crossover 47): its windows' words are in all five languages and fit their places, drawn narrower where another language's are longer (`fitW95`, `js/skins/w95/screen.js`; English is untouched). 26 Dec 2026: Name a Star, the Hall, the chat window and the panes looked at in German, Turkish and Spanish: the panes' long labels are fitted too (`fitPanes95`), and the program is found to check no star name (fix `starNameCheck`, `docs/fixes.md`). 26 Dec 2026 (Crossover 43, 46, 50, 51): the budget bars' drag goes by whole pixels of 77, as the others' (`FUN_0045c02c`: (x - left - 45) x 1000 / 77); Ships > Review Battle opens the selected star's last battle (`FUN_00425a2f`), not the remake's list; every other menu command opened the program's own dialog; "Let 'em Die", which only older versions' rules ask, comes in the program's message box, whose close button had done nothing and now does; "Why?" on the money reports. A route drawn leg by leg while dragging is the program's own (`FUN_004148a7`). (20 Dec 2026: Help Topics had drawn its books on one line since the boss key's CSS of 15 Dec; fixed, `docs/translations.md`, "The Spanish and Turkish Help click-through".) Every "Needs a shared file" question below has been answered in the code (each marked there). Open:
1. ~~**The windows' place**~~ **Done 9 Dec 2026** for the dialogs drawn from SPACEHO.EXE's templates (`.w95dlgwin`): every template is a
   popup at (0, 0) without DS_CENTER (RT_DIALOG styles read 9 Dec), so MFC centres it on its owner, the maximised main window, which
   covers the screen above the 28-pixel taskbar; the remake now centres them 14 program pixels above the page's middle (`js/skins/w95/style.css`).
   Checked against crop 004 (Please Identify Yourself): the original's frame rows 133-318, the remake's 132-320 at 640 x 480 (its
   2 extra rows are the frame's size, as before); 28 device pixels at double size. MFC's centring itself is in MFC40.DLL, not read; the
   capture agrees. Not moved: the remake's own merged New Game window and the w95msg boxes (Waiting For Other Players, the message
   boxes), which aren't SPACEHO.EXE dialogs.
2. ~~**The Ctrl+ keys** are shown in the menus but do nothing~~: Shift + each key runs it (9 Dec 2026, `docs/STATUS.md`, "Across every version"; Ctrl + the key is still not wired; Alt+I, Hide Information, gives way to Ctrl+I, Zoom In, on Shift+I).
3. **Jake's look** at `audit/win-4.0.5/remake-compare/` (private repo) and the preview.
4. **Jake's look, 17 Dec 2026** (seven pairs from the comparison set), all done the same day:
   - ~~A short list shows no scroll bar~~: the fleets, players and budget lists keep a bar with grey arrows and no thumb when nothing
     scrolls, drawn by the skin (`listBar` in `js/skins/w95/screen.js`): 16 wide for the fleets, 12 for the players and budget (crops
     008, 010); arrows step a row and repeat when held, the track pages, the thumb drags.
   - ~~Build's arrows lit with nothing to choose~~: a template scroll bar greys its arrow at each end of its range and, with no range,
     both arrows and no thumb (crop 041: Range 8/8, Speed 2/2, Mini 0/0).
   - ~~Long thumbs~~: every thumb is the 16 x 16 square on a plain grey track (no crop shows a dithered track or a sized thumb).
   - ~~Organize Ships cut off~~: its template is Arial 8, a 1.5 x 1.75 pixel unit (480 x 375 in crop 044), now drawn in Arial; client
     sizes are rounded as Windows rounds them (MulDiv), not to even pixels. The window's edge comes from each template's style, now in
     `js/skins/w95/dialogs.js` (`s`): WS_BORDER a black edge (crops 040, 041, 078, 084), DS_MODALFRAME alone Windows' raised 3-pixel
     frame (crops 038, 043, 044), neither no edge (crop 081). The program's five lines (FUN_00411866) are painted under the controls, so
     "To Organize Fleets:" hides them as in 044, and their outer black line shows only top and left (FUN_00418352 draws to the client's
     right and bottom edges, outside it; crops 043, 044). Statics keep every space (DrawText). Checked: Organize's frame, rows and
     corners line for line with 044, the window 1 pixel right of it (not traced: MFC's centring is in MFC40.DLL; accepted as is 18 Dec 2026, Jake: "one pixel off is fine"); Build at (62, 62) as
     041; Explored Stars at 049 as 081.
   - (18 Dec 2026, Jake: "If you can make it look like the original, please do") ~~The dialogs' list boxes kept the browser's bar~~: each
     takes Windows 95's from its template's style (`dialogs.js` flags): with LBS_DISABLENOSCROLL always, greyed while nothing scrolls
     (Build's ships, 176, and the auto-play lists, 361; crop 041); with WS_VSCROLL alone only while the list scrolls (crop 081); none
     without (388). Their sunken edge is Windows' two lines (grey and black, white and light grey; it was three), the bar inside its
     inner line; every control's place and size rounded to whole pixels as MulDiv rounds. Build's ship rows are 53 pixels
     (FUN_0044da25), the picture at the row's top and the name at 39 (FUN_0044de7b), so five fill the list as in 041. Checked: the list's
     edges, bar, arrows and rows pixel for pixel with 041; Explored Stars with no bar as 081, and with 30 rows a bar 16 x 243.
   - (18 Dec 2026) The report bubble beside crop 010 (Jake had no solo report to compare): its frame matched; the picture and the words
     were a pixel out and "more..." two, now at the capture's rows (12, 7, 56). 302 of its 14,615 pixels still differ, all in the letters.
   - The Report window: not changed. The program opens it unless the player closed it (`reportVisible`, default 1, read at start with
     `techVisible`), and crops 007 and 008 show it at the first turn with the report bubble behind it. Asked Jake what he saw.
5. ~~**Its saved games** read and written~~ done 24 Dec 2026 (`js/ho4-save.js`; `docs/game-file-20.md`, "Windows 95 4.0.5"). ~~**Found with them:** the order of the satellite fleets~~ done 24 Dec 2026: the rules and the lists
   keep the program's order (`fleetList`, `js/rules-405.js`; docs/405-findings.md, "The fleets' order"), and Report Messages has the small faces over its pictures. **Its turns:** 289 of five games played in both from the same saves, dice pinned, every field exact (24 Dec 2026; `docs/game-file-20.md`, "Comparing games exactly").

Not shown by choice: the Open Game file window and the take-over windows (network play only; Chat is, since 25 Dec 2026: `docs/405-chat.md`), "Save changes?" (the remake
keeps the game as it goes). **22 Dec 2026 (DOSBox-X):** the Open Game file window and New Game's Save As captured (private repo `audit/win-4.0.5/dosbox-x-22dec/`); "Save changes?" not seen in a solo game (see below).

**23 Dec 2026:** rules shared with Mac 4.0.5 fixed after Mac 3.0.1's turn-by-turn comparison: `docs/status-mac405.md`, "From Mac 3.0.1's comparison". And Automatically Sort Planet List, which did nothing in
this skin, now sorts the list as each turn opens (FUN_00480291, FUN_0042f29d).

**24 Dec 2026:** a saved game whose player was on Auto Play opens with it off (FUN_0047537d never turns it on, FUN_00476f1e takes the player's bit away); the remake had left it on without saying so, and the computer gave the
orders at End Turn. The Mac's 4.0.5 turns it on. Under Auto Play the radical cards (FUN_00471587) and a battle's result (FUN_00422339) take OK by themselves after the Auto Play seconds; before, they stopped it.

**27 Dec 2026 (Crossover 61), battles and the players' order:** a battle ran three times too slow: the wait is 10 sixtieths of a second a shot ("shipShootDelay", FUN_0047c32b's default), not 30, begun again after each drawn shot.
The whole of FUN_00424088's timing is now the look's (Groups Shoot Together had been read from the wrong box; no burst at all unless Fully Animated, FUN_00428118; a defended planet's people only once it is shot, FUN_004251cd): `tools/battle-pace-check.js`.
Give, Surrender To, Send Message and Alliances go by the player's number (galaxy +0x318: FUN_00499ee9, FUN_0045797d; shots 082 to 084). Show Skills is the program's own window (dialog 353, FUN_00456202, shot 077), in the
players' own order, computers first. "No One" in Surrender To has its own picture (1402). Not tried: a game of two people in one of these windows.

**26 Dec 2026 (Jake), battles:** with modern conveniences on, the remake's plain battle window came up in place of the program's (`T.battleWindowAlways` was missing here); now the program's always does, looked at beside captures 094 and 097. The bursts had white round them: `tools/extract/win95.py` had paired pictures 12000-12003 and 13000-13001 with the masks at N+3000 (another picture's plain discs) where FUN_0042e908 takes N+7000 for a small picture; the six are redone (12000's shape is capture 094's). The remake's other titled windows have Windows 95's one-colour caption and the X in the close box.

**26 Dec 2026 (Jake), Save Game:** it opened the remake's export window. Now, by the menu or Ctrl+S, it keeps a copy beside the saved games (Open Game lists it), as the Mac looks' Save does, sends the account's copy if there is one, and shows "Game has been saved successfully", as the program does with no window first (FUN_0040bea3). Exporting is in the Ho! menu.

**26 Dec 2026, other windows of the remake's:** every menu command was opened on a fresh page with modern conveniences on and off: all but Save Game (then an export; changed the same day, above) open the program's window. Two reached another way were the remake's: a double tap on a fleet (now Organize Ships, dialog 347), and a fleet dragged past its fuel, which now has string 541 in the message box once a run of the program, no sound, and nothing after (FUN_00413ba3). `tools/own-windows-check.js` holds them, modern conveniences on.

**25 Dec 2026, the reports' sounds:** by the program's table (FUN_0046fe1b); the report the bubble opens with is silent (FUN_004703da). A click in Report Messages plays the report's sound, the credits open About and an alliance's report opens Alliances (thunk_FUN_0046e660, FUN_00470dec). From the code, checked in Chromium by `tools/sounds-check-34.js` (every report, by its number); not heard in the running program. **26 Dec 2026 (Jake):** turning to the next report played the remake's own click before the report's sound, two clicks where that sound is the click; the program plays the report's alone, and nothing as the last one goes (FUN_004709ca). Fixed, and `tools/sounds-check-34.js` now turns the reports by click and by space bar.

**25 Dec 2026, the main window's keys:** Tab and the down arrow go to the next of your fleets at the planet, Shift+Tab and the up arrow to the one before (FUN_00413aaf), Return and Space turn the reports, and a full stop marks the fleet for scrap (FUN_0040c1b7, FUN_0040d40e). No planet by its name: none of the program's eight WM_CHAR handlers does it. From the code, not tried in the running program. A bar moved by the arrows keeps the keyboard now. `tools/keys-check.js`.

**25 Dec 2026:** Auto Play plays on after a win (FUN_00470dec, case 0x434; FUN_0047d52b) and is switched off by You Lost (case 0x432); the remake had stopped at a win and played on after a loss (`rs.autoEnds`, `tools/autoplay-end.js`). From the code; not seen in the running program.

**25 Dec 2026, in the plain, unpatched program (DOSBox-X; private repo `audit/win-4.0.5/autoplay-2026-12-25/`):**
- A game whose file has the player on Auto Play opens with "I'll play my own turns" chosen and waits. With "Have Computer play for me" chosen by hand, a battle's "Done" and the four radical cards go by themselves, as in the remake.
- **The sorted planet list is saved at every End Turn, orders or none** (a list turned round by hand, then: the computer's turn, "Just mark me done", and Ctrl-T with nothing else touched: sorted in the file each time). FUN_0047f76e hands
  the whole player over whatever its flag says (FUN_00486c0c, stored by FUN_00473550). The remake had played a turn without orders from the old list, as 3.0.1 does; fixed (`rs.keepsSort`), and the patch's `keptSort` and its version note are out of
  4.0.5. Looked at in the file, not replayed as a kept turn: the program's copy of the next year wasn't taken.
- With Auto Play off, a battle's result, the cards, You Won and You Lost take OK by themselves after five minutes (18000 ticks: FUN_00422339, FUN_00471587, FUN_00470dec), in the Mac's 4.0.x too (SimpleOKDialog @17209e). From the code; the remake's by
  `node tools/ok-after-check.js` (`rs.okAfter`).
- The program that ended itself at 2510 (`audit/win-4.0.5/own-2026-12-24/`) was the test patch's doing: it ends the turn without waiting for the reports to be read, which the program's own Auto Play does (FUN_0048448e), so it can do it from inside
  another box. The plain program went on past 2510 with the same game in three runs.
- A battle report whose battle isn't in the History file stops Auto Play with "Sorry, but the battle information for that battle is no longer available"; the box is up for a moment before its words are. It isn't the empty alert of a network game: that one is a disk error with no words of its own (string 3000 is missing), and a present-day Samba set it off (25 Dec 2026, `docs/game-file-20.md`, "Windows 4.0.5 on a network").
- A network game saved too early, which hangs in the original, is explained when it is opened, and the patch gets it going (25 Dec 2026: `earlySave`, `docs/fixes.md`; `node tools/saves-check.js 8 --only=405`).

## How a session runs

(Written 18 Nov for the work branch; that branch is merged and `main` is now where work starts.)

1. `git pull --no-rebase` in both repos, read **What is left** above, take the first open item.
2. Work the unit. Commit and push after each screen, not each unit, so a cut-off loses at most one screen.
3. Tick the unit, move **Next**, push. If time is left, take the next unit; never start a unit you can't finish its first screen of.

Files this work may touch (the 3.0.1 session isn't using them): `js/skins/w95/*`, `assets/skins/w95/*`, `js/os/win95.css`,
this file, new `tools/skins/w95-*` scripts, and the `w95` line of `js/skins.js`. Anything shared (`js/skins/classic/*`,
`js/ui-text.js`, `js/engine.js`, rules files) is not edited here: if a screen needs it, note it under **Needs a shared file**.

Sources (private repo `nostalgia-ho-sources`):
- Captures: `audit/win-4.0.5/captures/win405-jake-shotNNN.png` (3420 x 2214 Mac screens; the game is 1280 x 960 at +1072+598,
  Retina 2x). Crops: `audit/win-4.0.5/crops/NNN.png` (640 x 480, made in unit 0).
- Index: `audit/win-4.0.5/shots.tsv` (shot, screen, notes; made in unit 0).
- Resources: `docs/405-windows.md` (the Windows dialogs, menu, DLGINIT, from `tools/extract/windlg.py`).
- Code: `docs/coverage-405.md` names every routine; the decompile is in the private repo, `decompiled/win-4.0.5` (all.c, one file a
  routine under c/, HOW.md; the program is `extracted/win-2.0/SpcHo3x/CD/SPACEHO.EXE`, whose MFC message maps lead to each window's code).

## Where it stood (18 Nov; history: the screen has since been rebuilt, units below)

The `w95` skin is the classic skin's layout (left sidebar, map, Game/Ships/Galaxy/View/Help menus) dressed with 4.0.5's
pictures and sounds. The original's screen is quite different: a captioned window ("Juko in Milky Way in 2306"), the menu bar
File/Edit/View/Options/Fleets/Galaxy/Players/Window/Help (to confirm from the crops), a star pane and fleet list at the top
left, money and budget bars below, the players list at the bottom left, the map on the right, and floating report windows.
So, as with 3.0.1, the main screen is rebuilt first, then the windows from the menus, start-up, battles and the end.

## Units (each stands alone; in order)

| # | Unit | Shots | Done |
|---|------|-------|------|
| 0 | Ground truth: crops, `shots.tsv`, a side-by-side tool (`tools/skins/w95-compare.js`: our screen beside the crop) | all | done 18 Nov |
| 1 | Main screen frame: caption, menu bar, pane arrangement at 640 x 480, scaled like `setMacScale` | 007-031 | done 18 Nov: `js/skins/w95/screen.js` (scale `--w95`, `html.w95win`/`w95scale`; the menus as the captures word them, Ctrl+ keys; the caption bar `#w95cap` holding `#title`); CSS at the end of `js/skins/w95/style.css`. The caption's icon is left blank (the program's RT_ICON isn't extracted yet). |
| 2 | Star pane (picture, name, stats) and the fleet list above the money | 007-073 | done 18 Nov (screen.js `starPane`, `gaugeOf`, `drawPlanet`, `fleetPanes`): words from the string table (711-721, 1336-1365), places from shots 010/052/287/315 and FUN_0048eb07 / FUN_0048fe0f (row 1 at y 1, row 2 at 11; x 3, 70, 125); the turning planet from FUN_00492ccb (56 x 56 oval at (156, 10), texture 6100-6130 wrapping every 167 px, caps 6150/6151 at 6 + d/107, night side over 224 steps); the terraform / mine gauge (FUN_0048f855, bitmap 1410, thumb at 1 + 58 x share) only while both are unfinished. The gauge is picture 1410 from its column 6 and its thumb picture 1411's corner (FUN_0048ada8); the ice caps' white is see-through (masked blits; they had covered the planet). The night side is the texture with every channel halved (FUN_004926df, this+0x23c); the planet, the ring and the sky step together from the idle loop (FUN_0047d666: each new second and every 200th idle pass, a machine-speed rate; the remake keeps six a second). The lists' scroll bars are drawn as Windows 95's in Chromium and Safari (style.css, ::-webkit-scrollbar), 18 Nov. Left: none. |
| 3 | Money pane and budget bars (Metal, Earnings, Net Income, the four bars) | 007-073 | done 18 Nov (screen.js `moneyPane`, `playersPane`, `budgetPane`): FUN_00489ebe (labels right at 87, figures at 90, the right column right-aligned; savings red below 0; "(Int: %s)" and the income change rounded by FUN_0042e6fc's K / M rule); FUN_0045aae1 (bars at most 77 x 7, edge, two light lines above, two dark below and right; colours sampled from shots 010 and 075; a colony's bar mixes green and blue by its terraform share; a finished colony shows its income, red when losing; "Abandoning"); the players' small faces 8405 / 8905 / 9000+ / 9500+, ticks, a cross for one who is out. The bars are the classic page's own rows (their drag kept), laid out by CSS. The scale's ticks (linear i * 77 / 10; log measured from shot 010) and heavy gravity's red terraforming (over 2.56 times your home's: #dd0807, shown as 256-colour Windows showed it, shades as FUN_00446afe) done 18 Nov. Left: the players' 2-line rows of shot 321 ("0.4G 194°": FUN_00489232 writes a rival's home gravity and temperature once you know them, the player's +0x77c / +0x7a4, learned from "My Stats"; the remake keeps no such knowledge: needs a shared file); the Technology box still sits under the panes until unit 5 moves it to the Tech Spending window. **15 Dec 2026:** the pane's text is MS Sans Serif 8 bold at its own size (it had been a 12-pixel semibold, off the bitmap's size), rows 13 apart from 2 below the line; the fleet header 2 pixels taller and the list 1, so the pane sits at (5, 224) as the code says; checked against shot 010 row by row (borders 222, 268; text rows 226, 239, 252). |
| 4 | Players list and the map (stars, names, fleets, paths, drag line, selection, End Turn clock) | 007-073, 287-310 | first pass 18 Nov (screen.js "the map"): zooms 6 / 9 / 12 / 17 pixels a two-light-year cell (FUN_00455f49 / FUN_00455fc8, found through the message map: 0x8020 / 0x8021), 17 to start, centred on your home (shot 054: 111 px for "Dist 7"); scroll bars at the right and foot (arrows a cell, track a page, thumb drags); names white; black sky; End Turn's clock at (17, 15). The players list went with unit 3 (sorted as FUN_00489232: in by gross income, then out by year; pact badges 13000 / 13001). Made big: the panes zoom by --w95, the map draws at that scale (T.mapPixel). The clock (18 Nov, screen.js "End Turn's clock"): picture 367's light face (368 only while pressed), the time played in this game "h:mm" in green (no time limit; with one the classic countdown), the orange hand turning with the seconds; kept per game and player in this browser. Selection (18 Nov, screen.js "the selection ring"): FUN_00493baa's picture 175 under the star, five frames on the 500 ms timer, a yellow / cyan halo for a mutual ally / best buddy (also alone on their stars), nothing at zoom 6; planets sized as FUN_0048c169's rectangles (32 / 16 / the zoom), they were 15% big. Fleet paths and drag line done (unit 4 leftovers, 18 Nov). The sky (18 Nov): FUN_0048bd31's one white point per star, placed by the galaxy, each flipping dark / lit with a 2% chance a 500 ms tick; the classic blue points off (about 8 in view, as shots 010 / 054). The clock's white bar was the picture's own columns 0-3, which FUN_004903ea never copies: clipped, and the clock moved 4 px left (18 Nov). |
| 5 | Report windows and bubbles ("Click here to make the message go away", the Year windows) | 008-031, 087-091, 293-310 | done 18 Nov (screen.js "the floating windows", `techWindow`, `reportWindow`, `T.afterMsg`): tool windows with the grey caption, Clean Up's places (Tech (87, 349), Report (338, 349)), dragged, kept in "ho5.win.w95", toggled from Window (Ctrl+1 / Ctrl+2), Clean Up Windows; Tech Spending with the classic page's tech bars standing up (`T.techBars`); Report Messages with this turn's reports, 32 a row; the bubble is bitmap 345 at the map's bottom left. The main caption carries the program's icon (SPACEHO.EXE icon group 2, `appicon.png`). The tool windows' caption icon is Windows' own flag logo, not the game's: left out on purpose. The Tech window's scale ticks done (shot 008, the budget's log ticks on 51 pixels); End Turn's clock shows beside the report bubble (`extraClock`). Left: the Chat window (only in a network game). |
| 6 | The menus, each one dropped down, ticks, dimmed items, shortcuts | 036, 046, 047, 050, 074, 075, 282 | done 18 Nov (screen.js `T.menuLayout`, `T.menus`): the captures' words and order, Ctrl+ keys in a column, separators; Edit all dimmed; Options' "Sound" ticked; Ships' last item "No Battles here..." dimmed when the star has had none; Window without ticks (shot 050), Chat Window dimmed, Zoom In / Out dimmed at the ends (Ctrl+I / Ctrl+J), Hide Information (Alt+I: the column goes) and Clean Up Windows. Left (the remake has no such command, or the 405 ruleset hides it): Open Game..., Organize Ships..., Statistics..., Abandon Planet; "Scrap current fleet" keeps the ruleset's capitals; the remake's own commands sit at the end of Help after a rule. |
| 7 | Menu windows A: ship design/Build, List of Fleets, Organize, explored stars, planet info | 041-044, 053, 081, 093, 291 | done 18 Nov: every classic window restyled as a caption-less Windows dialog; the dialog engine `W95DLG(id)` (SPACEHO.EXE's 47 templates, js/skins/w95/dialogs.js, 1.5 x 1.625 px a unit; scroll bars with their arrows); List of All Fleets 384 (`fleetsDialog`), List of All Explored Stars 356 (`starsDialog`, FUN_004540a8's order), Build / Design Ships 176 (`buildDialog`: the piles of FUN_00450042 / FUN_00450681; ships bought at OK or Build and Continue only), Organize Ships 347 (`organizeDialog`: Group / Split / Divide All as FUN_0042aca6 / 0042ad1d / 0042abad; the 405 ruleset has no Organize of its own, below), Planet Info 349 (`planetInfoDialog`: a click on the star pane, FUN_0048b262; the landscape by warmth, FUN_0041e5b1). Organize's piles now as FUN_0042b05d (three columns of four, 135 x 40 on a 45 pitch, the ship 15 in) and dragged as FUN_0042bcb1 (Shift: the whole pile), 18 Nov. The Build window shows a built design's Dev. Cost, as 4.0.5 does, and it is the prototype's whole price (`protoTotal`: shot 041, Rudolph, $7,959; it had shown `proto`). Left: none. |
| 8 | Menu windows B: Compare/Graph, Alliances, Send money/metal, Preferences, Auto Play, Dip, About, Help | 040, 076-085, 283-284, 292 | mostly done 18 Nov (screen.js, each through `W95DLG`): Graph History 354 (`graphDialog`, shot 078; FUN_004567c8's drawing, FUN_0043b47f's record), Send Message 365 (`sendDialog`, shot 085; FUN_0049a8e1's steps on the remake's `cannedChat`, cells as FUN_00499473), Surrender To 363 + 364 (`surrenderDialog`), Alliances 361 (`allianceDialog`: the columns are best buddies / allies / neither by strings 1016-1027; each picture is that player's opinion of you, 4021 / 4020 / 4019, matched on shot 082; a click moves one column right, the program's direction not read), Give Stuff 362 (`giveDialog`), Preferences 350 (`prefsDialog`), Auto Play 379 (`autoPlayDialog`). Compare 352 and Skills 353 were already the classic page's from the ruleset's layouts. Left: Dip Into Savings (a rules question, below); Statistics 355 (no counters); Help Topics (284) is now Windows Help's window (`helpTopics`): Contents from HOHELP.CNT's books (read from the help copy's own contents page, in the game's language), Index, Find over the pages' words, Open / Display / Close; Print... dimmed. About is done (dialog 108: `aboutDialog`, Help menu; the licensee as the DOS skin's rule). |
| 9 | Start-up: splash, Create New Galaxy, Open, password, waiting for players | 001-006, 312-313 | done 18 Nov: the splash as dialog 315 (`splash315`); Create New Galaxy as dialog 111 (`createGalaxy95`: the remake's New Game form dressed while the 405 ruleset is chosen, its four choices' boxes measured on shot 002, their pictures 114-133 matched on it, the computer players' bar, the three check boxes, Years Per Turn, Cancel / Create; the remake's other choices under "More…"). Turn Time Limit and Base Difficulty Rating now show as in shot 002 (the classic form's own list and rating, mirrored; the list had stayed empty when the edition came from the address); the New World Computing logo's white is see-through (shot 001), 18 Nov. Please Identify Yourself (317, `identify95`) and Waiting For Other Players (`wait95`) built 3 Dec after Create, beside shots 004 and 006. |
| 10 | Battles: the window and its rows, then the animation (bolts, bursts, rounds, Stop/Done) | 092-281, 319-320 | done 18 Nov (screen.js `battleWindow95`, through a `T.battleWindow` getter that exists only with the window layout on): FUN_00422339's places (field 499 x 302; "Summary of battle" / "at %s in %d:" at (155, 1); faces at 25 / 300, names at + 67 in Arial semibold, smaller past 7 letters; groups 53 apart from 38; "Round %d" at (194, 256); "You have no information." / "You were destroyed immediately." at (145, 85 / 100)), 4.0.5's ship pictures (`T.shipPic`, the right side mirrored), bolts and bursts as the Mac colour window's, the end words at (155, 130 / 147) and picture 3000 / 3010 at (185, 164), red cross over a side wiped out, Skip then Done. The mood picture beside each face is drawn from `b.luck` when the record has it (needs a shared file). Hits and kills now as FUN_00428118 (a hit: picture 12000 + n % 3 at (n % 103, n % 23); a kill: 59 filled ovals red to yellow, then filled black), groups in 120 x 40 boxes with their words at +60, +41 (FUN_004251cd), 18 Nov. Left: none; the timing is confirmed: a shot waits the Battle Speed setting in ticks (FUN_00424088 with FUN_0042404f's GetTickCount * 60 / 1000, preferences +0x90), as the remake's `verBattle` does. |
| 11 | End of game: won, lost, armageddon, surrender alerts; Hall of Fame/Shame and their details | 033-039, 286, 295-299, 311, 314-327 | done 18 Nov: You Won / You Lost as dialog 377 (`T.youWonLayout`; picture 3000 / 3010 on black), Name a Star as dialog 378 (`T.nameStarLayout`), the armageddon questions as dialog 376 (`T.confirm`, recognised by rs.armageddonAsk's words; shot 299's question with Abort / Party Pooper), every other plain question as the program's "V4.0.5" message box (shots 033, 034, 311), the Halls and Master Points at their dialogs' sizes (the classic page's own, already 4.0.5's: a CSS fix). Every dialog (the Halls too) now has the program's frame, a black edge and FUN_00411866's five lines (shots 038, 078); New Game, Open Game and Exit ask 4.0.5's own Yes / No questions while a game is on (AfxMessageBox MB_YESNO, shot 034), 18 Nov. Processing Year (shots 286, 314) done 23 Nov: dialog 392 as FUN_00431ce4 / FUN_004320f8 / FUN_0044c42b show it (`T.turnProgress` in screen.js: "Processing Year %d..." a step of ten years, the bar at (1000 / Y) k + (1000 / Y) / 10 percent, red over white with the black pen, Windows' own raised frame; 80 ms a step, as the Mac skin's status window). Left: "This computer / Everyone" stays (the remake's online Hall). |
| 12 | Wrap-up: real-play `--skin=w95` at four sizes, digests, ui-lang-audit, notes-check; screenshots beside captures for Jake | | done 18 Nov; again after the afternoon's leftovers: real-play w95/405 desktop and 4k pass, w95 with original and 301 at desktop pass, phone-l only send-fleet (as before, and as on live `main`); ui-lang-audit fr only the two known false alarms ("Alliances...", "Product.:"); notes-check ok (before staging, the main session runs its own checks again): real-play w95/405 passes at desktop and 4k; at pad and phone-l it fails only send-fleet (a fleet dragged by finger), which fails the same on live `main` 08f363e (checked at pad in a worktree; phone-l is in the handoff's known list); w95 with dos, 301 and original passes at desktop. ui-lang-audit w95: only "Alliances..." (the same word in French). notes-check ok. No engine or rules file changed, so the digests can't have moved. The skin's words are in five languages through `js/skins/w95/lang.js` (registered with the page's table at load: `js/ui-text.js` is shared, so not edited). Pictures for Jake: the private repo's `audit/win-4.0.5/remake-compare/` (23 screens beside their captures). |

The menu bar in the captures is File/Edit/Options/Ships/Galaxy/Window/Help (shot 010); the program rewrites some item
words at run time ("Build/Design Ships... Ctrl+B", "Organize Ships...", "Zoom Out Ctrl+-"), so the captures, not menu 2, give the words.

Units 1-4 are the big ones (one session might do two). 6-9 are quicker. 10 is long but mechanical.

## Jake's play-test (18 Nov, evening; live `main` a0d88e0, Firefox, Retina MacBook Air), to do in order of what blocks play
1. ~~A battle didn't open unless he pressed Review Battle; a destroyed ship had no explosion.~~ Done: the 405 ruleset (and Mac 4.0.5,
   built on it) starts Review Announced Battles on (`options.reviewDefault`; the profile's fallback reviewBattles 1, shot 040); its
   `shoot` records what FUN_00424088 draws with groupBattleShots / graphicBattles on (as rules-301: drawn shots with snd, dm, php;
   kills between them as `q` events), so a kill gets FUN_00428118's ovals; the w95 window counts `q` kills, gives a kill the time
   again (+0x90) and redraws the group after. The game is the same (digest without the shot lists equal, patched and not); with them
   405 is now a2373d0f6c4bd7b4, mac405 aa5282296ab6c4da.
2. ~~The Radical Research report came up, but no window to pick a project.~~ Done: FUN_00470dec's case 0x461 (report 1121, "Your
   radical researchers are hard at work on another discovery!") calls FUN_00471587 with no test of the click flag, so the window
   opens as the report is announced (with four programs in the hand; fewer, nothing) and when the report is clicked in Report
   Messages. `rs.radicalHand.announce` (405, so Mac 4.0.5 too), the classic card and `reportAction`. Checked in w95: dialog 348
   with the four programs, 2010.
3. ~~Build window: the money and metal left don't go down as ships are queued~~: done, always (not a modern convenience). Evidence:
   Mac 4.0.5's BuildSomeShips / UnbuildSomeShips (@f1552 / @f1870, called by BuildDesignShips and SwitchToNewType) take each ship's
   price (+0x78, the prototype's, for the first of a type none is built of; else +0x7c) and metal (+0x80) off the window's money and
   metal (DAT_00efdc52 / DAT_00efdc4e) as "# To Build" changes, and DRAWSHIPMONEYCHIPS redraws the piles; 3.0.1 did it too (Jake).
   `buildDialog`'s Savings / Metal and piles follow + , - and typing; red below 0.
4. ~~Second turn: End Turn's clock shrank while the report bubbles were up~~: done. The clock the skin shows beside a report
   (`extraClock`, #w95clk) wasn't in the list zoomed by --w95, so it stayed at x1 (64 x 61 against 96 x 92 at x1.5). Now the same
   size and place either way.
5. ~~A ship dragged past its fuel: it routes around, but the path isn't shown~~: done, redone from the code (19 Nov). The route is
   4.0.5's own (the 405 ruleset's rs.route; the classic page passes its legs while dragging). FUN_004148a7 draws it leg by leg: from
   each stop to the next, the leg's distance beside its middle (5 to the side, 5 up), the end's arrowhead when reachable (+0x1a), the
   start's too for a round trip (+0x18); the w95 line ignored the legs and drew one straight line. After the drop FUN_0048e811 draws
   one 2-pixel line a fleet, to its next stop only: kept so (the first pass's thinner lines through the later stops were the
   remake's own, taken out, as was the classic page's `via` hand-off of the modern automatic route, which 4.0.5's rules never use).
6. ~~Abandon Planet: no way to find it~~: done. Galaxy > Abandon Planet (Ctrl+A), "Don't Abandon Planet" while the selected colony
   is marked (shots 047, 074, 075), dimmed without a colony of yours selected; the rules' evacuate405 (FUN_00469b1d: marked, given up
   at End Turn), asking first as FUN_00469b1d does: the Hope / Ship jokes, else "Do you really want to abandon a profitable planet?"
   (income 0 or more) or "... a planet that will be profitable very soon?" (-$7,500 to 0); ABANDON on, WHOA off. Words in
   js/skins/w95/lang.js (five languages).
7. The floating windows' captions stay grey while dragged: as 4.0.5. Shot 007 has Jake's pointer on Report Messages' caption with both
   tool windows' captions grey and the main window's blue; no capture shows a blue tool caption. Left as it is (a still can't show a
   drag; a modern-conveniences highlight if Jake wants one).
8. ~~The empty grey area at the bottom left~~: done. Shot 007: the players list and budget bars run to the window's foot, behind Tech
   Spending at its Clean Up place (87, 349). The remake's low pane was a fixed 174 high, so on a page taller than the panes need the
   rest was grey, seen once Tech Spending was moved; it now fills the column (#panel a flex column, .w95low grows). Tech Spending's
   place over the map on turn 1 was Jake's own from an earlier game: places are kept between games ("ho5.win.w95"; Window > Clean Up
   Windows puts them back).
9. ~~The yellow box beside the selected star~~: done. FUN_0048e55e draws at most two fleet pictures a star, 10114 (a 6-pixel cyan dot in
   a 16-pixel box): yours at the planet rectangle's top right (right - 9, top - 8 at zooms 9 and 12; right - 5, top - 10 at 17), other
   players' at its top left; none at zoom 6; no frame for the selected fleet (shot 054). The classic page's row of markers with its
   yellow box is replaced in w95 by `markerAt95` (T.markerAt, a getter on while the window layout is); the other fleets at the star
   stay pickable where the dot is.
10. ~~The Ho! menu's items at the end of Help~~: done. The window's icon at the caption's left (where Windows 95 opens a window's own
    menu) now opens the Ho! menu (About this version, Account, Skin and OS look, Sounds, Language, Temperatures, Modern conveniences,
    Full Hoedown, Suggestion box): `T.hoIntoLast` is false, and style.css lays the Ho! button, unseen, over the icon. The remake's other
    commands without a place in 4.0.5's menus (New game, Auto-play this turn, Account saves, Import, Quit to title, ...) stay at the end
    of Help.

## Jake's second look (19 Nov)
- Fleets on the map, from the captures (054, 065-073, 287-290): one cyan dot a star (yours top right, others' top left), whatever the
  number of fleets; a fleet on its way has no picture, only its line; satellites a white ring round the planet (already so). The dot
  now stands for the fleet selected in the star pane's list when it is at that star, else the first (it always took the first: one
  fleet a star could be sent); the classic page's transit markers and their yellow box are off (T.transitDots).
- Build opens on the design last shown at OK / Build and Continue (Mac 4.0.5 BuildDesignShips @f0d8e: preferences +0x82), else the
  newest; kept in this browser ("ho5.w95.buildType"). It opened on the first.

## Battle bursts (19 Nov, Jake)
The bursts on a group (the planet's too) faded after each hit: the w95 window redrew the whole group. FUN_00424088 calls FUN_004251cd
with its picture flag 0 after a hit (the words and damage only, so the bursts build up on the picture) and with 1 only after a kill's
flare; `battleWindow95`'s drawGroup now does the same (keepPic), as 3.0.1's (rules-301 / mac12) already did.

## Menus checked against the captures (19 Nov, after Jake asked)
Each menu read off the page beside shots 032 (File), 035 (Edit), 036 (Options), 042 / 046 (Ships), 047 / 074 / 075 (Galaxy), 050
(Window), 282 (Help). Fixed: File's Ctrl+N, Ctrl+O, Ctrl+Q; Ships' "Scrap current fleet" (042) / "Don't Scrap Current Fleet" (046);
Galaxy's Statistics... (in place, dimmed: dialog 355 needs counters the engine doesn't keep), "Surrender To...", "Armageddon"; the
remake's Fit Galaxy out of Window; Help only About Spaceho... and Help Topics (282). The remake's commands without a place in 4.0.5's
menus are in the Ho! menu (the window icon), after a rule (`T.leftoversIntoHo`). Window's keys were already the capture's (050:
Ctrl+1/2/3, Zoom In Ctrl+I, Zoom Out Ctrl+J, Hide Information Alt+I; shots.tsv's description of 050 had them wrong). Left: Statistics.

## Access letters and the menus' metrics (23 Nov, Jake asked)
The items' access letters underlined (menu 2's "&": `MENU_ACC` in screen.js; dimmed items too), none on the items the program renames at
run time (Build/Design Ships..., Organize Ships..., Scrap current fleet, Don't Scrap..., No Battles here...) or on the Galaxy menu, whose
resource has none: checked on shots 032, 036, 042, 046, 047, 050, 282. Alt+letter opens a menu, a letter in an open menu chooses the item.
English only (no 4.0.5 was published in the other languages). Exit's key reads "Ctrl-Q", the resource's own hyphen (shot 032). Help
Topics underlines Open's O and Print's P (shot 284). The menus' metrics put on the captures: items 17 pixels apart, separators 9, the
drop-down's top on the bar's next row, Windows 95's raised frame, the key column 8 pixels after the longest item (File and Window menus
within a pixel of shots 032 and 050). The game's own dialogs have no access letters (their templates carry none).

## Jake's look (23 Nov)
- **One frame for every window** of the program (Jake: the Build window's is right): the 1-pixel black edge and FUN_00411866's five lines,
  drawn over the window's edge (style.css, `.win::after`), on Compare Players, the Halls, Dip, Statistics, Alliances and the rest alike;
  the program's dialogs sized to even whole pixels (W95DLG) so the lines don't fall between pixels. Windows' own windows keep Windows'
  frame (message box, Help Topics, Processing Year).
- **Buttons:** no browser focus ring (the navy double line); a focused button, like a default one, has the black border of the Hall of
  Fame's OK. The Armageddon question rings neither button (template 376's OK is a plain push button; shots 086, 298). The 3-D edges of
  every button are left for later (Jake).
- **The NWC logo** (splash and About): every white pixel is the window's grey in both shots (001, 283; bitmap 383 has one white palette
  entry, index 0). Near-white now counts too (a colour-managed browser returns the white as 254), and the logo is redone once its
  picture has loaded: Jake's white fills.
- **Help Topics:** the books are HOHELP.CNT's 13 (the help copy's "Other topics" pop-ups are reached by Index and Find only); the tabs
  drawn as a Windows 95 tab control; the first book chosen as it opens (shot 284).
- **The Armageddon questions differ on purpose:** both programs draw each from a list at random (strings 299-303, then 304-309).
- **Galaxy menu:** Statistics and "Armageddon" show in every 4.0.5 game tried here (405, mac405, 301 rules; title screen; modern on);
  ~~where Jake saw "Armageddon device" and no Statistics is to find out~~ (22 Dec 2026, not reproduced: "Armageddon device…" is the
  classic page's menu word, and the w95 skin's own Galaxy menu replaced it every time tried here, at 1024 x 768, 844 x 390 and 600 x 400
  with 405 rules and at 1024 x 768 with 301, mac405, original, dos, 12, ios and palm: Statistics in all, Armageddon in all but dos and 12,
  which have no Armageddon device. Jake to say if it comes back, and where).

## Next

All twelve units have had a pass. What is left, in order of value:
1. Jake's look at `audit/win-4.0.5/remake-compare/` (private repo) and the preview; fix what he reports.
2. ~~The rules questions under "Needs a shared file"~~ (22 Dec 2026: every one is done or answered there, the last on 7 Dec; this
   line had not been struck).
3. Each unit's "Left" notes:
   none of the units' own; the shared-file questions below.
4. ~~Merging~~ (done: the 18 Nov work branch is in `main`).
5. Fixed 29 Nov by the Windows 3.1 look's session (checking every skin's bar drags for Jake): on phones and tablets the Technology bars never
   showed a fill, though dragging them changed the spending. `T.techBars = 'vertical'` held everywhere, and the one-column panel draws the bars
   lying down, so a fill that grows in height showed nothing; it is now a getter, standing bars only with the program's screen (`W95ON()`,
   `js/skins/w95/screen.js`). This was real-play's "finger-drag failure at phone-l / pad" (HANDOFF): w95 now passes drag-bars at all four sizes
   (`docs/real-play.md`, "Bar drags, 29 Nov").

To compare: serve the repo (`python3 -m http.server 8765 --bind 127.0.0.1` from the repo, in the background), then
`OUT=<folder> node tools/skins/w95-compare.js 010,052 '<js to run first>'` writes `w95-side-NNN.png` (ours left, the capture right).

## Needs a shared file

- ~~Battle Speed's range~~ Done (7 Dec audit: `js/rules-405.js` options battleSpeed min 4, max 60, def 10). Was: 4.0.5 for Windows sets its scroll bar from 4 to 60 ticks a shot (FUN_00410d1c); the 405 options (from the
  1.2 ruleset's `battleSpeed`, 10 to 60, 30) stop at 10, and the classic page treats a value under 10 as the default.
- ~~Battle moods~~ Done 3 Dec (display audit): the 405 rules keep the luck as `b.lk` (as 3.0.1's), which the w95 window now reads (it read `b.luck`, never written). Was: 4.0.5 keeps each side's luck in its battle record (+0x104 / +0x106, FUN_00421430) and the window draws picture
  3140 / 3142 beside the face for -1 / +1 (FUN_00422339). `js/rules-405.js` duel rolls the luck (`lA`, `lD`) but doesn't keep it: one line,
  `rec.luck = [lA, lD]` after the roll, and the w95 window (screen.js `battleWindow95`, `b.luck`) shows them.
- ~~Players' home stats~~ Done 3 Dec (display audit): the rules keep `p.knows405`; `playersPane` writes FUN_00489232's line, string 724 "%d.%1.1dG %d°", under a known rival's name (shot 321). Was: 4.0.5 writes a rival's home gravity and temperature under his name once he has told you ("My Stats",
  FUN_00489232, the player's +0x77c / +0x7a4); the remake's canned message doesn't record them for the receiver.
- ~~Graph History~~ Done 21 Nov (Ship Power: engine `recordHistory`'s `hx.pw`; net income: `hx.net`, which `graphDialog` draws as
  Income). Was: (dialog 354): 4.0.5 records Ship Power each turn (FUN_0043b47f, FUN_0041adc6's strength of your fleets); the remake's
  history (`js/engine.js` recordHistory) keeps no such number, so the w95 window's Ship Power line stays empty. Income is the record's
  player +8, which the money pane shows as Net Income (FUN_00489ebe); the history's `inc` is gross: the record wants net.
- Starting money and ships: answered, not a bug. Jake's game (shots 010 on: $100,000, 20,000 metal, Income $51,0xx, Pop 750,000, two
  Scouts and a Colony Ship) is a Novice game; FUN_004427a4 gives each skill its start, and `js/rules-405.js` SKILLS already has them
  (the remake's default is Normal: $25,000, 5,000). `tools/skins/w95-compare.js` now starts Novice games (`&skill=novice`).
- ~~The 405 ruleset has no `rs.fleetDesc`~~ Done 19 Nov (Mac 4.0.5 round): `fleetDescAt` in `js/rules-405.js`, from Windows
  FUN_00401b6e (its three sprintf formats; "Decoy" only where the caller asks, the owner's views) and Mac MakeFleetDescription @f0c26
  (the same, cut at 39 characters: `rules-mac405.js`). Reports and every skin now name fleets "one Rudolph (1/1) Scout"; the w95 rows
  go through it (screen.js `fleetRow` keeps its own wording only for a ruleset without one). The game is unchanged: over 60 turns, 405
  and mac405, patched and not, the state differs only in the arrivals' stored labels (`arr301[].label`), which moves the digests:
  405 a2373d0f6c4bd7b4 -> 5781574657a4a191, mac405 aa5282296ab6c4da -> a3844690ba4003fa.
- ~~Dip Into Savings~~ Done (7 Dec audit: `dipDialog` in js/skins/w95/screen.js, dialog 358, Ctrl+D). Was: confirmed (FUN_00469757, Galaxy menu Ctrl+D): one sum, once. Dialog 358 asks "You currently have $%s in savings.
  You can take out up to $%s. How much would you like?" (the most is savings less the borrowing limit, player +0x10 - +0x18, which is
  negative, so a dip can go into debt; the field starts at that most); OK takes the sum from savings (+0x10) and adds it to this turn's
  money (Total Money +0 and Net Income +8), the interest (+0x14) worked again. The 405 ruleset's standing share (classic `openDip`) is
  not 4.0.5's.
- ~~Preferences' and New Game's defaults~~ Done 22 Nov (`rs.newGameDefaults`; battleSpeed def 10, poll def 1). Was: now read from the code (the profile reads at FUN_0047d8e8's callers, keys under "prefs", with
  these fallbacks): reviewBattles 1, shipShootDelay 10 (Battle Speed, ticks), pollTicks 60 (1 second), graphicBattles 1,
  groupBattleShots 1, showMessages 1, showFleetPaths 1, autoSortPlanets 1 (sortPlanetMethod 2), useLogScale 1, mapScale 17, sound 1,
  giveSpendingWarnings 1, giveOverspendingWarnings 1; for a new game playerSkill 0 (Novice), numCompPlayers 3, computerInt 1
  (Average), galaxySize 2, galaxyStyle 1, galaxyDensity 1, galaxyAttrs 15. Shot 040 agrees (Review ticked, Fast, 1 second). The 405
  options start unticked, 30 and 8, and the New Game form at Normal skill: the ruleset's defaults to change.
- ~~Organize Ships~~ Done 22 Nov (the 405 ruleset's organizeFleets; Open questions below). Was: 4.0.5 has it (shots 042, 044; FUN_0042b278 is 3.0.1's OrganizeFleets), the 405 ruleset has no `organizeFleets`, so the
  classic page offers none; the w95 skin's own Organize (screen.js `organizeDialog`, engine splitFleet / mergeFleets) is in its Ships
  menu. Give the ruleset `organizeFleets` if the other skins should have it too.
- ~~Statistics~~ Done 21 Nov (`statsDialog` on `p.st405`; Open questions below). Was: (Galaxy menu; dialog 355, shot 079: population gained / killed, enemy population killed, ships built / destroyed / enemy
  destroyed) needs counters the engine doesn't keep (`G.stat` has battles, captures, colonized).
- Design names: answered, not a bug. A design is named at random from its class's list (FUN_0046472b; `js/rules-405.js` SHIP_NAMES,
  nameFor), and Jake's Rudolph, Hardy, Chevron, Talon and Apple are all in those lists.

## Display audit (3 Dec 2026)

`docs/display/win405.json` (`node tools/display-audit.js win405`): every routine of SPACEHO.EXE. Fixed then: the battle window's luck
pictures (FUN_00422339; `b.lk`), the rivals' home line in the players list (FUN_00489232, shot 321), and the About box's cowboy, which
animates as on the splash (FUN_004203d1 runs FUN_0041f840's sequence and sounds from the About box's timer; it was a still).
Then (0c3def40) the start-up windows that had been left out: after Create, Please Identify Yourself (dialog 317, `identify95`, beside
shot 004; the password box off, as the remake kept none; since 24 Dec 2026 it asks, and its alerts are those seen in the running program: dialog 360 with the planet, 390, a message box for no name) and Waiting For Other Players (SERVRWIN.CPP, `wait95`, beside shot 006: the
four lines one tmHeight apart in Arial with a 14-pixel cell, about 10.5 px here by the shot's widths; I'm Playing Alone starts the game).
The count: 8,703 routines, 502 matched, 18 fixed, 72 not shown (network play, files, printing, the save question), 8,111 internal, no gaps.

## Open questions

(Kept in step with what Jake answers.)

- **20 Nov (Mac 4.0.5 round):** the 405 rules now keep 4.0.5's Statistics counters (`p.st405`, docs/status-mac405.md); the w95 skin's
  Statistics (dialog 355) can be built on them. Digests: 405 d9ff9858e51b92af, mac405 9fc3fa9801f815ff (the field only).

- **21 Nov:** Ship Power is in the history now (engine `recordHistory`, `hx.pw`, from rs.shipPower: FUN_0041adc6), so the Graph History's Ship Power line draws (both 4.0.5 skins). Digests unchanged.
- **21 Nov:** Statistics (dialog 355) built: `statsDialog`, the six numbers from the 405 rules' counters (p.st405), beside shot 079 (same layout; a game begun before the counters keeps it dimmed).
- **21 Nov, the phone-sized runs:** (1) the classic page now lets a finger that lands on one of your fleets' dots drag it as the mouse does
  (it had only the iOS app's gestures, where a drag from a star is a ruler): the long-known send-fleet failure at phone-l and pad, every
  skin on this code. (2) A game begun from the title at a phone's size was fitted while the map's box was still being laid out (a fifth of
  the zoom: the galaxy a speck, no star in reach to tap); `resize` now fits again while the view is the untouched fitted one. (3) real-play
  waits for a hidden New Game form (the iOS skin's own screen) and answers the Amiga's question and name prompt, so both games start.
- **22 Nov, New Game defaults and Organize:** a new 4.0.5 game now starts where both programs do (rs.newGameDefaults, put in the form
  each time the ruleset is chosen): 3 computers, Dumb, Circle, Dense, Medium, 10 years, no time limit, Alliances, Luck in Battles and
  Automatically end turn on, Novice (Mac 'Stup' 1000 read by doCreateGalaxyDlg / InitCreateGalaxyLists; Windows the profile's fallbacks;
  Mac shot 002's Base Difficulty 49 now the form's opening rating). Organize Ships: the 405 ruleset has it (organizeFleets, the classic
  page's pile window under 4.0.5's name) for every other skin; the Mac and Windows skins keep the program's own window, and the classic
  page's leftover item is no longer repeated in their Ho! menus (T.ownOrganize).

## Jake's captures of 26 Nov (Radical Research, Configure Auto Play, Abandon Planet, destroyed immediately)

Built or checked against `audit/win-4.0.5/captures/Screenshot 2026-11-26 at 9.39-9.44` (private repo), each cropped to 640 x 480:

- **Radical Research** (dialog 348, screen.js `radicalDialog`, through `T.window('radical')`): the bold prompt, four rows each with
  bitmap 3105 and the program's words; a click picks the one to cancel (bitmap 4023, its words struck through), OK cancels it. The
  program sets the words at 10 points, not the template's 8 (the capture's lines are a sixth wider).
- **Configure Computer's Auto Play Style** (dialog 380, `configDialog`): Friendly/Aggressive and No Defense/Dig In from the rules'
  autoPlaySettings, OK / Cancel back to Auto Play, which stays on screen behind it (a still copy: the remake has one window at a time).
  The dialogs' scroll-bar troughs are plain grey, as in the captures (no dither).
- **Abandon Planet** (dialog 360, `abandonAsk`): the mascot at left, the question, Cancel and OK: matches 9.43.40.
- **Destroyed immediately** (9.43.31): the words, the loser's red cross, the luck pictures and "Done" already matched; "Round 1" is
  now drawn under the picture as in the capture.
- ~~Still different: the original centres its windows on the screen above the taskbar, so they sit 12-16 pixels higher than the
  remake's (which centres on the whole page).~~ Fixed 9 Dec 2026 (What is left, item 1).

Then the rest of the same set (40 more shots, missed at first):

- **Help Topics** (9.32.05-9.32.12): one window size on every tab. Index: the two numbered steps, a box, the entries as plain words
  (typing moves to the first match). Find: the three numbered steps, the word list (all picked, navy), the topics with check boxes,
  "N Topics Found" and "All words, Begin, Auto, Pause", and Clear / Options... / Find Similar... / Find Now / Rebuild... at the right.
  Index and Find say Display. Find no longer matches the help copy's own footer words.
- **The help page** (9.32.17): `helpViewer`, Windows Help's "HoHelp" window inside the page (it had opened a browser tab): its menu
  (inert), Help Topics, Back, Print, << and >> (the books' pages in order), the page's title in bold and its words; links stay in it.
- **"Game has been saved successfully"** (9.44.15): shown after Save Game (`saveGame95`) and after an export (`T.exported`).
- **"Are you sure you want to open a game?"** (9.44.24): already matched.
- **Menus** (9.31.51-9.32.01, 9.40.59): Dip Into Savings shows Ctrl+D; the English Galaxy menu says "Compare Players...." (four dots,
  as the original). The Ctrl+ keys are shown, not wired, as before. The start-up screens, Build Ships and Tech Spending in the set
  repeat earlier shots and were already built from them.

**Settled 3 Dec (display audit):** "Save changes?" (dialog 405, OK / Don't Save) does show: FUN_004804c8 asks "%s, do you want to save the changes
you've made before closing the current game?" on New Game, Open Game or Exit (FUN_00480971) when a one-human game has changed since it was
last saved. The remake keeps the game as it goes, so nothing is ever unsaved: not shown (docs/display/win405.json). **Corrected 22 Dec 2026:** tried in DOSBox-X, it never came in a one-human game (a ship built mid-turn, a tech bar moved, an End Turn, then New Game): such a game saves itself as it goes (message 0xc: FUN_00486f23 calls FUN_00480cec when the changed flag is set). The other way in, FUN_004762e5 (a player's year behind the galaxy's), was not traced to the end. Seen on the way: cancelling Create New Galaxy after "Are you sure...?" left no game open, and Open then said the game was missing some information. The windows' 12-16 pixel placement difference (above; fixed 9 Dec 2026). Keyboard shortcuts: Shift + the key,
9 Dec 2026 (`docs/STATUS.md`).
