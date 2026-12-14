# Status: what is done and what is left (read this first)

**Audited 7 Dec 2026** (the DOS 2.0 row rewritten 14 Dec 2026: it had kept a finished Gemini review as "still to do") against the code on `main` (71514724), then brought up to date the same day and the git history of both repos, after Jake found three sessions
all called "Wrapping up 4.x" and no way to tell what was finished. Every open item, "Next", "Left:" and "Needs" line in the
version docs was checked against the code; stale ones are now struck through or marked in place, with the date.

**How to keep this true.** This page is the index; each version's own list (linked below) is the detail. When you finish or open
an item, change the version's list *and* its line here in the same commit. A session's handoff is not the record: this page is.
Do not write "done" for a version unless its line here says so. Branch names go stale (every branch below was merged or
abandoned), so don't write them into docs; give the commit instead.

## The short answer

- **The display audits are finished for every version 1.0 to 4.0.5** (`node tools/display-audit.js <id> --gaps`, run 7 Dec): 0 open
  rows and 0 gaps for mac10, 12, mac201, dos20, win20, amiga20, mac301, mac405 and win405. Every routine of every program has a row.
- **What is left in versions 1 to 4 is small**: captures nobody has yet (they need Jake or an emulator), a handful of small looks,
  and Jake's decisions.
- **Nothing in 1 to 4 is "wrong"** in any screen table: every row is done, close (matches but for listed details), or not built by
  choice.

## How each version's rules were read (inventory, 9 Dec 2026)

Two different things have both been called an "audit". **The display audit** (`tools/display-audit.js`, the "Audit n/n" figures
in the tables below) gives every routine of a program a row saying what it draws and whether the remake draws it. It is not
a reading of the rules. **The rules** were read as below, in each coverage file's own words. "Done" for the rules means the
first column; everything in the second is checked by its calls, random ranges, report codes and constants, which has found the
differences so far but is not a line-by-line reading.

| Version | Read in full, routine by routine | Compared by calls and constants only (not line by line) |
|---|---|---|
| Mac 1.0 | no program exists; its rules are 1.2's with the manual's differences (`docs/mac10-skin.md`) | |
| Mac 1.2F | all 114 rule routines (`docs/coverage-12.md`) | |
| DOS / Windows 2.0 | all 119 rule routines (`docs/coverage-20.md`) | |
| Mac 2.0.1, Amiga | their differences from DOS 2.0 (`docs/dos-findings.md`, `docs/amiga-skin.md`); no routine-by-routine table of their own | not inventoried |
| Mac 3.0.1 | all 154 rule routines (`docs/coverage-301.md`) | |
| Windows 95 / Mac 4.0.5 | all 134 rule routines of the Windows program (`docs/coverage-405.md`) | |
| Mac 5.0.5 | the rule core, 626 routines (`docs/coverage-505.md`) | |
| Palm 1.0.4 | all 198 rule routines, each beside its 5.0.5 twin (`docs/coverage-palm.md`) | |
| iOS 1.2.9 | the 20 battle routines, line by line against 5.0.5 (9 Dec); the 46 computer-player routines, routine by routine with every constant listed | the turn (section by section, matched by report codes and constants); set-up, ship costs, money, ranks, difficulty (tables and constants); the other paired routines (`docs/coverage-ios.md`) |
| Android 1.2.8 | the 16 battle routines that decide a battle, line by line against iOS (9 Dec) | the other ~193 pairs (`docs/coverage-android.md`) |

So the rules not yet read line by line are iOS's outside the battles and the computer players, and Android's outside the battles.
Android is iOS recompiled (its symbols name iOS's routines; every pair's calls, random ranges and report codes agree), and the
remake's iOS rules are 5.0.5's plus the differences found. About 15 single readings elsewhere are marked LIKELY in their docs.

## Lost in the 3 Dec history squash, and brought back (7 Dec)

On 3 Dec `main`'s history was replaced by one commit (03b0b0ad); the private repo's likewise on 30 Nov (f52d8cd6). Every older session
branch's work was folded in, except a handful of commits that were never in the line that was squashed. Jake asked (7 Dec) for them
back; all are now on `main` (public) and in the private repo, from these branches:

| Branch | Date | What it held | Now |
|---|---|---|---|
| `claude/focused-newton-cmfubl` (public) | 29-30 Nov | 7 iOS-skin commits against Jake's iOS captures: `docs/status-ios.md` (the iOS / Android screen-by-screen status), the map's planets and names, the iPad sidebar, the app's dialogs (shots 007-020), the battle window at scale 1, reports oldest first, You won / You lost as EndGameLayer, supernovas exploding as their report comes up, Build's class columns, the end of a won game in the app's order | Back (cherry-picked; where `main` had moved on, `main`'s side kept; iOS digests unchanged) |
| `claude/focused-newton-cmfubl` (private) | 29 Nov | `audit/ios-1.2.9/crops/` (379 crops to the iPad's 1024 x 768, `crop.py`, `INDEX.txt`) | Back |
| `claude/eloquent-lamport-gnv32q` (public) | 27 Nov | The Mac 1.0 manual in 1.0's Help menu; 1.0-style alerts for Announce Events, You Won / You Lost | Back; the manual's cover now links Jake's scan, `assets/manuals/1.0.pdf`. Its battles as text left out (`main` has its own) |
| `claude/eloquent-lamport-gnv32q` (private) | 27 Nov | `originals/mac-1.0-manual/README.md`, `originals/mac-2.0-manual/README.md` | Back |
| `claude/kind-davinci-ziq9bk` (public) | 18 Nov | `tools/decompile/PefFunctions.java` (finds the PowerPC routines Ghidra misses) and `docs/decompiling.md`'s PowerPC section | Back |
| `claude/intelligent-turing-68s5cd` (private) | 19 Nov | `audit/mac-1.2F/captures-system6-jake2/` (13 System 6 captures of 1.2F) and `originals/fonts/int10h-oldschool-pc-v2.2/SOURCE.md` | Back |

Not lost: `claude/wizardly-turing-apg8js`'s four 20 Nov commits to `docs/issues-505-android.md` are on main, mostly in later wording;
the old branches' stray `image00NN.png` and `.DS_Store` files are junk. The Mac 2.0 manual (85 scanned pages in the
private repo, `originals/mac-2.0-manual/`) is now 2.0.1's Help the same way (7 Dec; see the 2.0.1 row).

## Versions 1 to 4

| Version | Skins | Detail | Done | What is left |
|---|---|---|---|---|
| Mac 1.0 (1990, from its manual) | mac10 | `docs/mac10-skin.md`, "What is left" | Audit 58/58, 0 gaps; every window beside its manual figure; the manual (web and PDF) in Help, 1.0-style alerts (back 7 Dec); its own About box ("About Spaceward Ho! 1.0…": how this version was rebuilt, with links to the manual and the PDF, 7 Dec) | Not built: the Fleet Window (never shown in the manual), the start-up dialog, windows' free placement. Optional: 1.0 looks for what later rulesets add |
| Mac 1.2F (1992) | mac12 | `docs/12-findings.md`, "What is left" | Audit 548/548, 0 gaps; the losing colony's name settled 7 Dec (the original does not blink it) | Uncaptured: budget bars with 11+ colonies, the win screen, Build's veil. Files not in hand: 1.2F's colour pictures |
| Mac 2.0.1 (1992) | mac2, mac2c | `docs/mac201-findings.md`, "What is left" | Audit 564/564, 0 gaps; its own manual in Help (7 Dec): Jake's scan of the Mac 2.0 manual as web pages, `assets/manuals/2.0-mac/`, and as a PDF, `assets/manuals/2.0-mac.pdf` (English only; its hover tips still come from the DOS 2.0 manual and say so) | ~~End Turn button in French, German, Turkish, Spanish~~ (done, drawn in the Mac's lettering: `p5500-de/fr/tr/es`; seen in all five languages 9 Dec). Identify / Join not shown by choice (a shared game file) |
| DOS 2.0 (1993) | dos (DOS look) | `docs/dos20-findings.md`, "What is left" | Audit 1965/1965, 0 gaps; Jake's whole DOS capture list in hand (24 Nov); the dialogs drawn at the screen's own scale (7 Dec); the budget heading (7 Dec: no pixel differs from the capture). **The printed 1992 manual** (13-14 Dec 2026; Jake's 300 dpi scans in the private repo, `originals/dos-2.0-manual/`, credit PC Games Vault) is DOS 2.0's Help (and Windows 3.1's): web pages, `assets/manuals/2.0-dos-printed/` (text machine-transcribed by Gemini, figures re-cut from the scans), and a 63-page PDF, `assets/manuals/2.0-dos-printed.pdf`. The transcription was OCR-checked against all 60 scans (14 Dec 2026: words, punctuation, bold, italics, headings, figures; `tools/manuals/import-2.0-dos/README.md`). French, German, Spanish and Turkish translations (`assets/manuals/2.0-dos-printed-<code>/`, written by Claude 13 Dec 2026), each reviewed by Gemini and corrected 13 Dec 2026 (`448bd07`, `3f6a292`, `1d7a804`, `f8a8bfd`); they link the translated sibling manuals. All DOS hover tips (`HOHELP_RULES.dos`) now use the printed book's own sentences, with chapter and page, translated and Gemini-reviewed (13 Dec 2026). The book's two typos ("Reed" p. 3, "too fit" p. 48) are corrected in Help with the unofficial patch on (`manualTypos`, `docs/fixes.md`; the PDF stays as printed). Mac 1.2F's Help opens the Mac 2.0 manual instead (English only, 13 Dec 2026). The older text-file manual (`assets/manuals/2.0-dos/`, `dos-2.0.pdf`, four translations) is no longer in Help but linked from the printed one's cover: it is the Mac 2.0 manual's words (92% of its six-word runs are in Jake's Mac scan) plus the Windows edition's READ.ME (video modes, networks, sound), which the printed book lacks (Jake's call). | Report sounds never recorded from the running program. From `docs/briefs/brief-dos-pixel-pass.md`: the screen is scaled in half steps (1.5 at a 1000-pixel window), which blurs the bitmap faces, and whole steps would keep them crisp (not decided); the menus, Build, Compare, Ship Types, Stars, About and the title screen have no recorded side-by-side with their captures (checked 14 Dec 2026). The manual: no native speaker has read the four translations; the PDF has not been seen rendering inline |
| Windows 3.1 2.0 (1993) | dos (Windows 3.1 look) | `docs/status-win31.md`, "What is left" | Audit 750/750, 0 gaps; 24 of the 27 screens done (Organize Ships past four piles 7 Dec: columns 136 apart, the "i" out), Help a kept difference, copy protection and an alert the code never calls not built | The Printing box uncaptured; Jake's look at the preview |
| Amiga 2.0 / 2.1 (1994-95) | amiga | `docs/amiga-skin.md`, "What is left" | Audit 861/861, 0 gaps; "Amiga finished" 23 Nov | Uncaptured: the Info menu's items, the sizing gadget, pressed window gadgets, Game Information (the "i"); ~~real-play's fleet drag starts a few pixels off the marker~~ (passes, 10 of 10 runs, 9 Dec); ~~Compare Players' rank labels 8 pixels too wide~~ (fixed 9 Dec: it was the tick drawn outside the label) |
| Mac 3.0.1 (1993) | mac3, mac3c | `docs/status-301.md`, "What is left" | Audit 648/648, 0 gaps; every window built; all checked against a capture but three; the panes' scroll bars track as the original's (7 Dec, 4.0.5's too); the galaxy's angles use 3.0.1's own tables, pi = 3.14159 (7 Dec; they had used the exact pi, `docs/301-findings.md`, Galaxy) | Captures: Hall Of Fame Details (needs a won game), Quick Help 3010, the Ship joke 3030. ~~End Turn button in other languages~~ (done; seen 9 Dec). Not built by choice: section (e) |
| Mac 4.0.5 (1997) | mac4, mac4c | `docs/status-mac405.md`, "What is left" | Audit 756/756, 0 gaps; every window checked against a capture | Two small parts never captured: the title bars and the pressed End Turn clock in black and white |
| Windows 95 4.0.5 (1996) | w95 | `docs/status-w95.md`, "What is left" | Audit 8703/8703, 0 gaps; all twelve units done | ~~Windows sit 12-16 pixels lower than the original's~~ (the template dialogs centred above the taskbar, 9 Dec); Ctrl+ keys shown, and Shift + each runs it (9 Dec); Jake's look at the comparison set |

## Across every version

- **Keyboard shortcuts (Shift + the original's key): done 9 Dec 2026** (Jake: "let's just make them all shift"; the brief and plan are history,
  `docs/archive/brief-shortcuts.md`, `docs/archive/shortcuts-plan.md`). Every menu item that shows a key (⌘T, `[Ctrl+T]`, Ctrl+M in the Windows
  look, Alt+1) is run by Shift + that key, in every skin that has menus (`shiftItem` in `js/skins/classic/ui.js`: it reads the key from what the
  menu shows, so there is no second list); End Turn is Shift+T in the skins with no menu keys too (Classic, iOS). Off while a text box has the focus or
  a window is open; a dimmed item does nothing; a held key once. Where the letters pick a star by its name (Mac 1.2F-2.0.1, DOS, Windows 3.1) Shift +
  a command's key runs the command and a Shifted letter that is no command still picks a star. The Ho! menu (every version, conveniences on or off) has a tick, "Shift + key runs commands" (`Prefs.shiftKeys`, on): off, Shift does nothing but type a capital, so only Ctrl / ⌘ run the commands and a Shifted letter picks a star as in the original (Jake, 9 Dec: so the choice is visible to anyone who looks in that menu). The menu items' tooltips say "Shift+T does it too";
  plain T, which was the remake's own and not in the original, no longer ends the turn (Jake, 9 Dec). **Ctrl + the key or ⌘ + the key** (either) does it too
  in every skin whose menus show a key, wherever the browser lets the page have it; it keeps ⌘T, ⌘W, ⌘N and ⌘Q, so Shift is the one that always works (Jake, 9 Dec:
  consistent). Classic and iOS show no keys: Shift+T only (the Palm has its own, /T and the rest, in its menus: Shift, Ctrl and ⌘ run them). The Amiga's keys, which were Alt + the letter, are Ctrl, ⌘ or Shift + the letter now (its End Turn is Z, as in the original, so Shift+T does nothing there). Checked 9 Dec in a headless browser (`node tools/shift-keys.js`: End Turn and a zoom key in every
  skin, Amiga included; Ctrl+T and ⌘T by hand in six). **The note about the browser's own keys (9 Dec, Jake):** ⌘T, ⌘W, ⌘N, ⌘Q (Ctrl+T, W, N on a PC) never reach a page, so the page watches for ⌘ or Ctrl going down alone and the window losing the player's attention within 1.5 s (tab hidden, window blurred); when they are back, once a session, a plain window (`shellNote` in `js/skins/classic/ui.js`, class `.shellnote`, the same look in every skin, not a version's own window; in every version, conveniences on or off) asks "Did a keyboard shortcut take you away?" and says Shift, Ctrl or ⌘ + the key do the same, with a "Don't show this again" box (`Prefs.shortcutNote`). A guess: Ctrl+Tab looks the same, hence the "if". Tried 9 Dec with the blur and focus events sent by hand in five skins (no real ⌘T in a real browser yet: **Jake to try it**). **Left:** ⌘† (End Turn & Switch Players) and 5.0.5's ⌘? have no letter or digit: not wired; the plan's one-time
  "use Shift+D" note was not built (a browser takes Ctrl+R, Ctrl+L and the like before a page can note anything, and a note on Ctrl+C would be wrong);
  the Edit menu's keys (Z X C V A) are not Shift keys (they belong to the text boxes).
- ~~**End Turn buttons in other languages**~~ **done** for DOS 2.0 (`d5000-de/fr/tr/es`), Mac 2.0.1 and 3.0.1, black and white and colour (`p5500-de/fr/tr/es`, drawn by
  `tools/skins/endturn_langs.py`; the French 3.0.1's own black-and-white button is a copy, its colour one is English by default and the patch draws it, `endTurnFr`). Looked at on 9 Dec
  2026: all five languages in `mac2`, `mac2c`, `mac3`, `mac3c` and `dos`, each button is the language's own. The docs had said "open" since 6 Dec (the pictures came in that day's
  commit `6c72e42`).
- **An Android 5-6 (Material) look:** not built (`docs/briefs/brief-android5-look.md`).
- **The boss key (F10) in every skin, with Full Hoedown: built 9 Dec 2026** (`js/bosskey.js`; the brief is history, `docs/archive/brief-boss-key.md`). With Hoedown on, F10, or
  "Boss key" in the Ho! menu (for a phone), shows a plain desktop of the OS look in use with one dull spreadsheet ("Q3 budget", in the game's language), until a key, a
  click or a tap: a Finder-style desktop (System 6, 7, 7.5, 8, 9), Aqua with a dock, Windows 95 with a taskbar, Windows 3.1's group window, Workbench, the Palm launcher, a
  phone home screen (iOS 6 and 10, Android 4, Fire OS), a browser page (the nine browser looks), and the DOS prompt for the DOS look. The DOS skin keeps its own, always on.
  Looked at in all 24 looks at 1280 x 800 and some at 844 x 390 (9 Dec); F10, any key and Escape checked. **Left:** it is built to the brief's table, not from captures of
  anything (invented, no logos), so the looks are simple; the icons are line glyphs drawn in `GL` (envelope, clock, folder, camera ...: generic, no files). ~~Jake to look and say which to polish.~~ Jake looked at all 24 (14 Dec 2026): "Boss keys are fine." `test.js <ruleset> --hoedown --digest` re-run 9 Dec 2026 in all 13 rulesets: each digest is the same with Hoedown on or off.
- **Online:** ~~publish the latest `firestore.rules`~~ done: the rules Jake pasted from the console on 9 Dec 2026 match the repo's file (last changed `6c72e42`) line for line; hide each player's empire from the others' pages;
  notifications outside the tab (Cloud Functions); ~~the skin on the shared Hall~~ done 14 Dec 2026 (each entry carries `skin`;
  Jake published the new `firestore.rules` on 14 Dec 2026; with the old rules an entry goes up without it, `postHall`'s fallback, checked
  against the emulators with the old rules and the new); ~~the iOS skin's Hall has no Edition list~~ done 14 Dec 2026 (an Edition button, as the
  classic list). **The AI rules' own Hall (Jake, 14 Dec 2026):** Claude's and Gemini's games no longer count in the shared points (they
  had been scored as 5.0.5 would; the points they had added are taken back out once, `aiPointsOut`) and keep a Hall of their own
  (`openAIHall`: this computer's "ho5.hall.ai" and Everyone's per ruleset, not rated, the game's year and skin shown). Optional:
  sign-in from spacewardho.com (only the name on Google's sign-in screen). `docs/online.md`, `docs/roadmap.md` items 13-14.
- **Dragging the bars (Jake's recording, 13 Dec 2026).** Done 14 Dec 2026: (1) while a bar was dragged the other bars did not move in the skins
  that lay the rows out themselves (Mac 5.0.5, Windows 95, DOS, the Palm, Mac 1.2, Amiga, iOS), then jumped or stayed high when let go: the
  redraw looked for the rows where the skin had moved them from; (2) every original shares the budget out again at each move of the mouse, from
  where the last move left the shares (1.2 `DoHBarClick`, 2.0 `FUN_1010_155c`, 3.0.1 `DoHBarClick`, 4.0.5 `FUN_0045c6dc`, 5.0.5 `FUN_1008a7a0`,
  the Palm `FUN_00049496`, iOS `-[HoBarLayer handleTouch]`), and the remake now does too (it replayed each move from the shares as the drag
  began), in the panel bars and the Mac 1.0 to 4.0.5 canvas bars, the Palm's research bars too; (3) the hover help no longer comes up on a click
  (it did at once, on the focus), while a button is held, over what was just pressed, or on a touch drag (`docs/real-play.md`, "Bar drags,
  14 Dec 2026"). `tools/bar-drag.js` now checks every bar against the shares while held and after. **The hover help, 14 Dec 2026** (Jake: still
  in the way): it was the remake's own, on in every game. 5.0.5's only tags are its ten graph buttons' words (`FUN_100bfd40` and the rest:
  half a second after the pointer comes on, at once within 2 seconds of the last, kept while it stays, Mac OS X only), now drawn so in the
  5.0.5 skin's Aqua look, patched or not (they had been the browser's own `title`). The manual's help is now a modern convenience, ticked in
  the Ho menu (Help tips), shown when the mouse has rested half a second and gone when it moves (Jake's choice). Tested headless: both. **The planet bars, done 14 Dec 2026**,
  each version's read: 1.0 to 2.0's three bars (Terraform, Mine, Ships) share out as `DoVBarClick` (Mac 1.2F and 2.0.1, which goes round
  while the button is down), `FUN_1010_060a` (WINHO.EXE, a step a mouse move) and the Amiga's `FUN_001126a0` do, on the ruleset's own bars
  (`rs.dragColonyBar`, js/rules-dos.js `vbarStep`; the skins had shared out the remake's own way from the bars as the drag began); 3.0.1's pie
  (`DoPieClick`: its start angle was 360 for 358), 4.0.5's slider (`ClickVSliderControl`, already right), Windows 4.0.5's gauge
  (`FUN_0048b044`: y less the top x 1,000 / 58, the remake had taken 4 off and rounded), 5.0.5's gauge on the map's star box (`FUN_1008c5f4`:
  could not be dragged at all, and its marker was drawn from Terraforming, upside down), the Palm's production bar (`FUN_0003ab0a`) and the
  iOS / Android slider (`valueChanged:tag:`: the value is the Mine share; the remake had it the wrong way round). Where a version shows the
  control only while neither bar is finished, the skins now read the bars (they had guessed from the temperature and the metal). Tested
  headless 14 Dec 2026: the drags in mac12/12, mac10/10, dos/dos (the bars as worked out by hand from the code), mac5, w95, ios; ~~not
  tested: the Amiga, the Palm and Mac 2.0.1~~ tested 14 Dec 2026 in the browser: amiga/dos (each move one step, the bars as
  `dragColonyBar20` gives them in Node for the values the drag passed), palm/palm (the mining share at 0, 500, 800 and 1,000 as
  `FUN_0003ab0a`'s formula gives them) and mac2/mac20 (as the Node rule). ~~Open: 5.0.5's beep when a flag of the game's is set; 4.0.5's "turn ended" warning (online)~~
  done 14 Dec 2026: the flag is the player's "turn ended" byte (+4, set by the server's End Turn `FUN_10058360`), and both are
  `rs.turnEnded` (docs/online.md, "After End Turn"), tested online against the fake server in the classic skin (405, mac405, 5.0.5). **The technology bars, done 14 Dec 2026**
  (they had shared out the remake's own way, from the bars as the drag began, in every version but the Palm): `rs.dragTech` in every ruleset.
  1.0 to 4.0.5 share as the planet bars do (`DoVBarClick` kind 2: Mac 1.2F and 2.0.1 @c0446, 3.0.1 @d0582, 4.0.5 @5060c, and Windows 4.0.5's
  `FUN_0045a5d6`, all going round while the button is down; WINHO.EXE's `FUN_1010_060a` and the Amiga's `FUN_001126a0`, a step a move:
  js/rules-dos.js `dragTechV`, `rs.vbarPoll` in 1.0, 1.2, 2.0.1 Mac, 3.0.1 and both 4.0.5s); 5.0.5, iOS and Android as the Palm did
  (`FUN_1008a7a0`, which is the Palm's `FUN_00049496` line for line: js/rules-original.js `dragTech505`). Dragged to the bottom, the older
  versions leave the bar at 1 (the truncation), 5.0.5 at 0 (the rest to the first bar). Tested 14 Dec 2026: the five Mac and DOS research
  windows (mac12/12, mac2c/mac20, dos/dos, mac3c/301, mac4c/mac405) and mac10/10 dragged in the browser, the shares as the code gives them;
  `tools/bar-drag.js` over 21 skin x ruleset pairs (the panel's research bars in classic and the Amiga); every ruleset's `dragTech` on the
  same moves in Node. ~~Not tested by hand: the Windows 95 and Palm research windows~~ tested 14 Dec 2026: w95/405 and palm/palm, Range dragged
  in the browser, the shares as `dragTech` gives them in Node for the values the drag passed.
- **Testing in Firefox:** ~~the real-play drag checks have only been run in Chromium~~ done at desktop size 10 Dec 2026 (`docs/real-play.md`,
  "Firefox"): everything it found was the tool's, now fixed (the 17 shared failures, the last four ios/android ones 12 Dec 2026). Chromium's full
  desktop matrix was 229 of 234 ok before those four, Firefox passes every configuration that had failed. Left: a full Firefox matrix after the
  fixes, Firefox at the other sizes, and the fonts check in Firefox (`docs/fonts.md`, "Known issues"). ~~**Open:** the iOS and Android fleets list scrolls with the wheel and a touchpad all the time~~ **Done 14 Dec 2026:** Jake
  (12 Dec 2026): the original only slides it by click and drag, so the wheel and a touchpad now scroll it only with the modern conveniences on (`docs/real-play.md`, "Firefox"). Also from `docs/fonts.md`: the Mac 4.0.5, Windows 95 and Palm panels keep off-native text sizes,
  and Mac OS 9's smooth Charcoal has no stand-in.
- ~~**The adapted translations not yet audited for the rule**~~ **Done** (round four, October; checked again by script 10 Dec 2026, five lines put right, four wording
  calls for Jake: `docs/proofread-2026-10.md`, "Round five"; settled by his rule of 10 Dec 2026, round six: official wording verbatim, the remake's own in the game's tone). Optional: release months from old archives (job 4).
- ~~**Full Hoedown's play-changing ideas**~~ **Closed 14 Dec 2026** (`docs/hoedown.md`): 3.0.1's and 5.0.5's reports with no sender marked never built (Jake); 1.2's women computers moved to the patch (`womenComputers`); the untraced items closed; the colour-monitor joke every time on black-and-white skins with Full Hoedown, with a switch to the colour skin; Kansas, Hope and Ship on 1.2's and 2.0's "Let 'em Die" question with "Every version's jokes".
- **Long term (Jake, 6 Dec):** ~~the AI-made skins' note in every language~~ (done 9 Dec 2026, `node tools/homage-lang.js`; its wording read by Gemini 10 Dec 2026, by no native speaker); a capture of 5.0.5 on Mac OS X. `docs/roadmap.md`.
- **Waiting on others:** ~~Delta Tao's answers~~ (closed 14 Dec 2026, Jake: we won't get them; `docs/open-questions.md` kept as the
  record); files not in hand: 1.2F's colour pictures and any copy of 1.0, wanted if they turn up (~~the German DOS 2.0's disk 2~~,
  dropped 14 Dec 2026: not worth getting); a real Amiga (optional).
- **Other versions** (5.0.5, the Palm, iOS / Android, the remake's own skins): see "Other versions" below.

## Other versions (audited 7 Dec)

| Version | Skins | Detail | Done | What is left |
|---|---|---|---|---|
| Mac 5.0.5 | mac5 (the default), Claude's Classic layout | `docs/status-505.md`, "What is left" | Rules: the 626 routines of the rule core read routine by routine, 190 of them game rules, all built (9 Dec: `docs/coverage-505.md`'s last six rows caught up); audit 6476/6476, 0 gaps; units 0-12 built, each beside a capture; mac5 the default skin (6 Dec) | Unit 13, the wrap-up, mostly run (9 Dec: digests, human-play, ui-lang-audit, real-play at five sizes; ~~the screens beside the captures left~~ done 10 Dec, Jake saw five and his four notes were fixed in `efb8e96`; full ui-lang-audit 78 runs ok); small "Left:" lines in units 1-10 (the colonies' bar colours built from FUN_10089750 14 Dec 2026, matched to the OS 9 run; Savings and Tech colours and the tech rows' height still to compare, `docs/status-505.md` item 2); the Mac OS X look's "i" (needs a capture); M4 (Jake's nameless design) traced in the code (Build Ships with no design selected appends its unfilled scratch record, `FUN_1005cf40`: `docs/issues-505-android.md`, M4), waiting on Jake trying the recipe on the Mac; the points after an Auto Play win settled and given, as 5.0.5 (7 Dec); colonists below 0 after a battle built as 5.0.5 (16 bits, read unsigned) and fixed in the patch, `colonistFloor` (item 13, 9 Dec); dismantled Colony Ships leave their colonists aboard, as 5.0.5, the Palm, iOS and Android (item 14, 9 Dec) |
| Palm 5 1.0.4 | palm | `docs/status-palm.md`, "Next" | Every form done beside its capture (units 1-7f); audit 1041/1041, 0 open | The audit's 6 gaps are recorded differences: the Palm's two system sounds, the start-up busy box, and two readings that need a real device (the recentre when a form closes, the $ list's scroll when it opens) |
| iOS 1.2.9 / Android 1.2.8 | ios, android | `docs/status-ios.md`, "What is left" (back 7 Dec) | Audit 5044/5044, 0 gaps; iOS screens done beside Jake's iPad captures | Android's windows compared with the Fire shots and New Game's rows settled (9 Dec); Scrap's type order, the Radical Research report, the start star, the colony bars' order and the opening income settled (9 Dec); the battle routines read line by line against iOS, no difference in play (9 Dec); iOS's battles read line by line against 5.0.5 (9 Dec); iOS's and Android's dismantling read for the colonists: they stay aboard, as 5.0.5 (9 Dec, `docs/status-505.md` item 14); open: the Fire's gear list size and type; (`docs/issues-505-android.md`: A1 as released, patch `windowsOnTop`; A2 reproduced, patch `battleScale`; A5 the game as made, 9 Dec). No iPhone, Hall of Fame, Master Points or Help captures |
| The AI homages | Claude rules + Cozy skin; Gemini rules + Gemini skin; Claude's Classic layout | `docs/ai-homages/`, `docs/claude-rules/`, `docs/cozy-skin/`, `docs/gemini-rules/` | Integrated and tested; "made by an AI" note shown | By choice of their authors: Gemini's endgames can stall in large galaxies (its own design, kept); ~~Claude rules' optional step 4~~ closed 14 Dec 2026 (Jake): no rating or master points; the AI rules' games go in their own Hall |
| Translations | every skin | `docs/translations.md`, `docs/translations-notes/HANDOFF.md` | Notes and manuals in French, German, Spanish, Turkish, each Gemini-reviewed and wired into Help | ~~The translation notice~~ built 9 Dec 2026 (`js/ui-text-notice.js`, `translationNotice` in `js/skins/classic/ui.js`, `node tools/translation-notice.js`; its footer line in the manuals built 10 Dec 2026, `manualtr.py` 1.3.0); a click-through of a Spanish and a Turkish game's Help; ~~the interface strings (about 1,180 a language) never reviewed by Gemini~~ read by script and by Gemini in all four languages 10 Dec 2026 (`docs/proofread-2026-10.md`, rounds six to ten; no native speaker has read them); ~~the Turkish suffix patches~~ (checked against all 255 star names 10 Dec 2026, one fix); the Full Hoedown list |


## Small items found in the hand-back packages (7 Dec)

These were written in a package's "Found, not changed" or "Open" list and never reached this page. Each was checked against the
code on 7 Dec unless it says otherwise.

- **Fixed 7 Dec:** the mac4 and w95 skins' report pictures matched "ally" inside other words ("drastic-ally"), so those reports
  showed the alliance picture; they now match whole words, as the dos skin did (`docs/mac12-fill/HANDOFF.md`).
- ~~**Chat under 5.0.5's rules** shows 5.0.5's colour chat picture (`m9024`) in the dos, amiga, mac2 and mac2c skins
  (`docs/mac12-fill/HANDOFF.md`).~~ **Already fixed (found 9 Dec 2026):** since d534f14 (6 Dec) the dos skin's `messageLook`, which
  the amiga, mac2, mac2c and mac12 skins share, gives a chat with a 5.0.5 picture 3.0.1's scroll instead (`i3161`, the mac3 or mac3c
  set); checked 9 Dec in each skin: the picture returned and loaded.
- ~~**The w95 skin's own Dreadnought** has a white strip down its right edge~~ (`docs/forward-fill/HANDOFF.md`). **Fixed 7 Dec:**
  the Dreadnought (7260) and the eye ship (2762) are 128-pixel bitmaps with 8 white columns, which 4.0.5 never shows: it draws
  them into a 120-pixel rectangle and BitBlts the smaller width (`FUN_00419e79`, `FUN_0041a72c`); the skin now does the same.
- **The `part3_*` satellite crops** start a pixel lower than the game's rectangles (`docs/sprite-names/HANDOFF.md`). Checked 7 Dec:
  no code draws them by name (they are only listed in `assets/manifest.json`), so nothing in the game shows the stray row. Not changed.
- ~~**4.0.5's planet-window globes and landscapes** used by no skin~~ **Out of date (checked 14 Dec 2026):** all are built. The w95 skin's
  turning planet is `FUN_00492ccb`'s (globes `b6100`-`b6130` by the gravity ratio, ice caps `b6150`/`b6151`: `drawPlanet`), its Planet Info
  landscape `FUN_0041e5b1`'s (`b1300`-`b1305` by the warmth: `planetInfoDialog`); the Mac skins' globes (`p6100`-`p6140`) and the Terraform
  window's landscapes (`p6000`-`p6005`, `terraform405`) likewise.
- ~~**The iOS patch's optional Escape fix** (`docs/ios-remake-controls/optional-fixes/3-escape-closes-build-dialog.patch`): Jake's call.~~ **Done 14 Dec 2026:** Jake: Escape in the iOS and Android skins is the app's tap outside its window, always on (`js/skins/ios/ui.js`; `optional-fixes/README.md`).
- ~~**Cozy under the Android 4 look:** its low-contrast elements were never looked at (`docs/cozy-skin/`).~~ **Checked 9 Dec 2026:** Cozy doesn't offer Android 4 (`js/skins.js`), but `?skin=cozy&os=android4` keeps it through a game; the screenshot (1280 x 800, the first turn) reads well, Cozy's own panels over the look's; a scan of every text on a solid background found none below WCAG AA (4.5), so the leftovers package's seven no longer show. Text over pictures (the map's names) was looked at, not measured.
- **Browsers never compared with the real thing:** the Safari, Firefox, Netscape, System 7.5 and Windows XP looks were drawn from
  references, not side by side with the real programs (`docs/browser-looks*/`).
- ~~**`tools/real-play.js --skin=dos --rules=dos` fails**~~ **Fixed 7 Dec 2026** (the test, not the game): End Turn opens the DOS
  program's "play alone, or wait" box, whose default button is Wait, and the test answered with the default; it now presses
  Continue, as in the Windows 3.1 look. List All Fleets' long rows ("… leaving Remulak for Antares to arrive in 2020.") are cut at
  the box: how the program shows them is not settled (`docs/missing-screenshots.md`, "DOS 2.0").
- **`tools/online-test.js`**: first run against the Firebase emulators, 9 Dec 2026 (sections 1–6 passed; section 7 stalled on a game window over the report cards). **14 Dec 2026:** `settle` answers every game window by its default button (else Enter, else Escape), leaving the sign-in offer for sections 8 and 9; sections 7–12 then pass (Google sign-in skipped: apis.google.com is not reachable from the sandbox). Section 13 failed only on the test's own words (the title's French and Turkish "New game" are the iOS game's, "Nouveau Jeu" and "Yeni Oyn", since `f8974db`); fixed, 12 of 12 pass. Section 14 used "Auto-play this turn", which 4.0.5 no longer shows (only the versions that had it, 5 Dec 2026); the test now calls the same command (`HOAPI.playOneTurn`) where the menu has none. Both online games then ran every turn with every browser the same. That run found a remake bug: the battle window wrote its own state (`_stop`, `_gen`) onto the game's battle records, so it was saved with the game and went into an online game's shared state, and "every turn's orders give the page's own game" failed on it; the state is now the page's own (`bview` in `js/skins/classic/ui.js`, the Palm skin through it). Re-run after that fix, 14 Dec 2026: `--only=play` twice; the second ended "online ok: 73 checks". ~~**Open:** the first of those runs failed once, in the 3-player 5.0.5 game at turn 9, the turn after a player resigns: two browsers replayed that turn's orders and did not get the host's digest ("replayed MISMATCH").~~ **Found and fixed 14 Dec 2026** (not the resignation: it failed in the 4.0.5 game too, at turns 11 and 12). A failing replay now records where the games part and what it was played from (`HOONLINE_DEBUG`; `tools/online-test.js --dump=DIR`); played again in Node, both pages' digests came out exactly, and the replaying page had fetched the turn's orders without the playing page's own. Firestore shows a page its own write before the server has it: the page that sent the last orders counted them in at once, played the turn, and its new state could reach the server before its orders did. `CLOUD.games.watchOrders` (js/cloud.js) now counts only orders the server has; the page's own count once `submit` resolves. In play nothing was lost (the state written was the right one); only the other pages' check was wrong. Before the fix: 3 failures in 14 runs of `--only=play`. After it (14 Dec 2026): 5 of 5 whole runs ended "online ok: 73 checks" (10 to 15 minutes each); a sixth stopped at turn 9 with "page closed", 3½ minutes in, when the background job running it hit its time limit and closed the browser (not the game); and `tools/skin-online-check.js classic three` (3 players, 5.0.5, one resigns) passed 4 of 4, the same state in every browser every turn.
- **`node tools/fallbacks.js` passes (7 Dec):** every engine default each ruleset relies on has its row in `docs/fallbacks.md`
  ("Version flags and Mac 1.0, written 7 Dec 2026"); the pre-commit hook runs it when a ruleset or the engine changes.
  Writing the rows found three differences from the originals, **all three fixed 7 Dec 2026** (at Jake's ask):
  - a gift's giver is now told at the end of the turn, as 5.0.5 (End Turn, `FUN_10072a10`), the Palm, iOS and Android
    (the gifts delivered in pass 2b, 0x44c-0x44f) and 3.0.1 (`EndTurn @a0a94-a0b7e`) did (`rs.giftNewsAtEnd`);
  - 2.0 (DOS, Windows 3.1, Mac 2.0.1) reports a scrapped ship type in its own words, "has been scrapped", not 5.0.5's
    "has been dismantled" (`scrapTypeReport` in rules-dos and rules-mac20); 3.0.1 and 4.0.x already wrote their own;
  - the Palm takes one person, as the original; the patch's new fix `palmHotSeat` lets up to 8 take turns (`maxHumans`).
  A fourth, from a `fleetDesc` "gap" row, **fixed 7 Dec 2026**: 2.0 (DOS, Mac 2.0.1) names a fleet or ships built in a report as
  its battle window does, "Built one Sparrow (1/1) Scout at Sooltar." (MakeFleetDescription; German "Ein Spatz (1/1) Späher",
  "Ein" mid-sentence too; the patch's new `deFleetCase`, 8 Dec, writes "von einem"), not "one Scout" (`docs/dos-findings.md`, "Languages"). 3.0.1 and 4.0.5 send no "Built" report at all
  (no such line in their resources; the remake sends none either). The DOS You Won / You Lost boxes' OK button
  is CONFIRMED from their dialog templates (it was LIKELY).
  Of the 143 rows first written, 66 were verified, 24 unused, 5 differed (above; rows since removed or corrected), 6 are Mac 1.0 taking 1.2's behaviour as a guess, and
  42 are "gap": not settled by anything read yet, each saying what is missing.
- ~~**The 5.0.5 manual's dead links behind the patch** (`?patch=1`)~~ **done 14 Dec 2026** (Jake's decision 2 in
  `docs/translations-notes/HANDOFF.md`): the pages are the book as shipped again (the remake had repaired the three links outright),
  and the 5.0.5 patch's `manualLinks` repairs them and the stylesheet in Help (`assets/manuals/5.0.5/links.js`, `docs/fixes.md`).
  `node tools/manual-links.js` counts those three links a language as broken as shipped. **Every version in every language**
  (Jake's decision 3) is open, for another session (Jake, 14 Dec 2026; the HANDOFF's own examples too, 2.0 with no Turkish and the AI rules English only): the 1.0 manual and the Mac 2.0 manual (Mac 2.0.1 and 1.2F's
  Help) are English only, and the iOS and Android help has no German or Spanish (the app never had them, so a translation would be a
  modern convenience). For the Mac 2.0 manual, the older DOS text manual's four translations (`assets/manuals/2.0-dos-<code>/`) are
  most of the work already: that text is the Mac 2.0 manual's words (92% of its six-word runs are in Jake's scan). The Windows 2.0
  edition's own help file (HOHELP.HLP, as pages in `assets/manuals/2.0-windows/`, English only) is linked from the printed DOS
  manual's cover since 14 Dec 2026 (it was in the repo with nothing linking it). The Turkish suffix and typo patches (decision 1) are in
  `docs/translations.md`, "Turkish suffixes".

## Old commit ids in the docs

Commit ids written before 3 Dec (e.g. `1c2d05e`, `925cc53`) are from the history the squash replaced: they are not on `main`, but
they are still on the old branches (most are in `origin/ccr-a46f0043-kgwf4r`; `git branch -r --contains <id>` finds one). **Keep the
old branches** until this is no longer useful; deleting them loses those commits and the lost work above.

## Settled on 7 Dec (Jake's answers and the originals' code)

1. The lost branches' work: brought back (above).
2. Mac 1.2's losing colony does **not** blink: DrawHBarControl's last argument only erases the name before it is drawn again, and
   its callers pass fixed values; nothing calls it on a timer (`docs/12-findings.md`, item 1).
3. Mac 3.0.1's scroll bars: they already looked right; they now behave as the original's (an arrow a line, the track a page of 3,
   held to repeat, the thumb dragged as an outline). The same code serves 4.0.5, whose colonies page by their rows less 3.
4. DOS dialogs: in a game they were already at the screen's scale; the start screens and the window outside the frame now use the
   same half steps.
5. Windows 3.1 Organize Ships: the column step is 136 (the code: text extent 16 + 120; shot 24 agrees), the "i" removed.

## Session handoffs and briefs

- **`docs/briefs/`**: jobs still open (the Android 5 look, the DOS pixel
  pass's known differences, and `briefs-for-other-claudes.md`: jobs 4, 6 and 8 are open; job 2 is done).
- **`docs/archive/`**: briefs whose job is finished. History only: their branches are merged or abandoned (there is no `staging`
  branch now; `main` is the live site), and what they built is described in the version docs.
- **The package folders** (`docs/<name>/` with a `README.md`, `HANDOFF.md` or `FOR-THE-MAIN-CLAUDLING.md`) are each one session's
  hand-back. Every one is integrated; their READMEs stay because several describe a feature (`claude-rules`, `gemini-rules`,
  `cozy-skin`, `interface-zoom`...), and their open items are on this page (above). `docs/README.md` sorts them.
- The private repo's `HANDOFF.md` is a dated log, newest first.
