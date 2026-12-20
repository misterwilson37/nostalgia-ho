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
| Mac 1.0 | no program exists; its rules are 1.2's with the manual's differences (`docs/mac10-skin.md`); its patch takes 1.2's `groups21` (14 Dec 2026) | |
| Mac 1.2F | all 114 rule routines (`docs/coverage-12.md`) | |
| DOS / Windows 2.0 | all 119 rule routines (`docs/coverage-20.md`) | |
| Mac 2.0.1 | every routine inventoried and its 118 rule routines compared line by line (13 Dec 2026, `docs/coverage-mac201.md`): 89 are 1.2F's instructions, the other 22 and the dialogs read against Windows 2.0; no rule differs beyond `js/rules-mac20.js` | |
| Amiga | every routine inventoried (13 Dec 2026, `docs/coverage-amiga20.md`); all 96 rule routines read against Windows 2.0 line by line or in every formula (13 Dec 2026). Its differences from DOS 2.0 (the budget bars, growth's third case, the computers' attack rating in 32 bits, Organize Ships' 7, the star names, the hyperspace scrap report, the Random galaxy's widening, a battle's groups limited only once a battle is shown; the meteor report read as the Mac's; a report's fleet cut at 40 letters; Name a Star, which kept nothing, fixed outside the patch on 14 Dec 2026 at Jake's ask) **built 13 Dec 2026** as the `amiga` ruleset (`js/rules-amiga.js`) with its patch 2.0.1 (`docs/fixes.md`, "Amiga 2.0"). The reading also fixed three remake mistakes in every 2.0, 1.2 and 1.0 ruleset (GoAttack's build, the battle's groups and targets, the spiral's arms). A review fights a duel again, as the Amiga does (built 14 Dec 2026). ~~More than 20 battle groups~~ built 14 Dec 2026 (a 21st group makes the side's count −1: it loses without a shot, as in Windows, Mac 1.2 and 2.0.1, so built for DOS, Mac 2.0.1 and 1.2 too; the patch's `groups21`, at Jake's ask, has the battle fought). ~~The 154 other routines~~ read 14 Dec 2026: the Amiga's own computer and ship names and its names file, and its Fix Spending (every colony at once, each line in a requester), built | |
| Mac 3.0.1 | all 154 rule routines (`docs/coverage-301.md`) | |
| Windows 95 / Mac 4.0.5 | all 134 rule routines of the Windows program (`docs/coverage-405.md`) | |
| Mac 5.0.5 | the rule core, 626 routines (`docs/coverage-505.md`) | |
| Palm 1.0.4 | all 198 rule routines, each beside its 5.0.5 twin (`docs/coverage-palm.md`) | |
| iOS 1.2.9 | the 20 battle routines, line by line against 5.0.5 (9 Dec); the computer players (`0x1000239e0` and the 41 routines with a 5.0.5 twin), line by line (13 Dec 2026: the same in every test, formula, constant and random range; 5.0.5's step-17 jump table read from its data section); the whole turn, `0x10002dca8`, line by line against `FUN_10072a10` and its routines (12 Dec 2026: the same in play; four remake errors shared with 5.0.5 found in the Radical discoveries and fixed, `docs/status-505.md` item 16); 12 Dec 2026 also ship costs, buying, the Radical refill, fleet departure, speed, range, colonizing, giving up a colony, looking at a star, GiveBarPercent, DetermineNewLevels, the fleet routines, distances, star ratings, interest, mining, refunds, ranks, master points, the difficulty rating, CPrefs defaults, the random numbers (the same as 5.0.5) and DeterminePath (**differs**: iOS also takes a star within the fuel left of the start; now built, `rs.routeNearStart`, `docs/ios-findings.md`); 13 Dec 2026 the new galaxy (`0x10002a38c`, its layouts) and the server's new game (`0x100039a28`): the same in play, and three remake errors shared with 5.0.5 found and fixed (the Cluster half-width, the Abundant colony's gravity, the outfits: `docs/status-505.md` item 17) | none in the rules (13 Dec 2026: all read line by line, `docs/coverage-ios.md`) |
| Android 1.2.8 | the 16 battle routines that decide a battle, line by line against iOS (9 Dec), and the five that write the battle reports and lay out the window (13 Dec 2026); the computer players, all 51 routines, line by line against iOS and 5.0.5 (13 Dec 2026, from a Ghidra decompile: the same in play, `docs/android-findings.md`); the set-up, `CreateGalaxy` and its helpers, the turn, `PerformEndTurn` and its twelve routines, the fleet routines, routes, ship costs and buying, CGame, the reports (their text run in an emulator on both), CPlayer, CServerGame, CMiscUtils (its number formatting run in an emulator on both) and CPrefs, line by line against iOS (13 Dec 2026: the same in play) | none in the rules (13 Dec 2026: `RND` with an empty range, the last edge, can't happen; no call passes one, `docs/android-findings.md`, "CMiscUtils, line by line") |

So Android's rule core has now all been read line by line against iOS, as iOS's against 5.0.5 (iOS's by 13 Dec 2026, the computer players last; Android's battles on 9 Dec, the rest of its rule core on 13 Dec 2026, the five battle-window routines last). Its one open edge, `RND` with an empty range, was settled the same day: no call can pass one.
Android is iOS recompiled (its symbols name iOS's routines; every pair's calls, random ranges and report codes agree), and the
remake's iOS rules are 5.0.5's plus the differences found. About 15 single readings elsewhere were marked LIKELY in their docs; three that touch play were settled 12 Dec 2026 from the code
(iOS: the nova's dust is 19 its own turn, `docs/ios-findings.md`; Allow Debt starts at "No", `docs/fixes.md`; Palm: the battle window's class
name is the singular, `docs/palm-findings.md`), all three as the remake already had them. **16 Dec 2026:** the sort 4.0.5's and 5.0.5's Explored Stars open with, Quality in all three programs (Mac 4.0.5's `'Stup'` 1000, Windows' new-game set-up, 5.0.5's preference defaults), and each keeps the choice in its preferences, which the remake now does too, except that Windows 4.0.5's new game sets it back to Quality, as the remake's does since d2d2953e (`docs/dos-findings.md`); and the Palm's Radical row, found traced and built already (`docs/status-palm.md`, its line had not been updated). Also 16 Dec 2026 (Jake): the Mac windows that the originals let you drag now move by their title bars and stay where they're put, for the signed-in account, else this browser (`winDrag` in `js/skins/classic/ui.js`). That covers the windoids of 1.0 to 4.0.5 (1.2's `HandleMouseDown` drags any titled window; their DLOGs are procs 1 to 3, with no title bar, and don't move) and 5.0.5's floating windows and titled dialogs (WIND procs 0, 4, 5 and 8). Not moved: 3.0.1's and 4.0.5's map window, which is the remake's page. About 10 are left, most of them looks (the Palm's Graffiti mark, iOS's battle pauses and the like; iOS's star-box slider was traced 16 Dec 2026, `shouldDrawTMBar:player:`, as the remake has it; so were the Palm's zoom frames, SetZoom `FUN_0003ac80`, now followed to the whole number, and its drag lines: +0x3a is the route finder's "in reach", and over empty space no line is drawn, which the remake drew; also its colony hat's income (the stored one, now read), report 1099's Go See and the route labels' distances, `docs/status-palm.md`). The Windows 4.0.5 row's alignment was read 16 Dec 2026 (`FUN_004054be`: left at the widths so far); with it, the classic page's 4.0.5 list lost the Own / Explored / Enemy column neither 4.0.5 has and got the star's picture, and the Windows look's list writes "No Climate Info." for a star never explored (`docs/405-findings.md`).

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
| Mac 1.0 (1990, from its manual) | mac10 | `docs/mac10-skin.md`, "What is left" | Audit 58/58, 0 gaps; every window beside its manual figure; the manual (web and PDF) in Help, in all five languages since 14 Dec 2026 (the PDF is the English scan), 1.0-style alerts (back 7 Dec); its own About box ("About Spaceward Ho! 1.0…": how this version was rebuilt, with links to the manual and the PDF, 7 Dec) | ~~Not built: the Fleet Window (never shown in the manual), the start-up dialog~~ both built 16 Dec 2026 as the remake's guesses (Jake: "All of Mac 1.0 is a guess"; `docs/mac10-skin.md`, "Not built"). ~~Windows' free placement~~ built 16 Dec 2026 (they move by their title bars and stay where they're put). 1.0 looks for what later rulesets add (Jake, 17 Dec 2026: free rein): begun 17 Dec 2026, the ship pictures, the battle window, the later rulesets' dialogs in 1.0's frame, Name a Star, the Armageddon shake and supernova flash; the players' faces and a tin-star rank picture added 17 Dec 2026; ~~a Hall with entries and Radical tech's hand~~ both seen working 17 Dec 2026 (`docs/mac10-skin.md`, "Still 1.2's"); nothing left but Jake's look |
| Mac 1.2F (1992) | mac12 | `docs/12-findings.md`, "What is left" | Audit 548/548, 0 gaps; the losing colony's name settled 7 Dec (the original does not blink it) | Uncaptured: budget bars with 11+ colonies, the win screen, Build's veil. Files not in hand: 1.2F's colour pictures |
| Mac 2.0.1 (1992) | mac2, mac2c | `docs/mac201-findings.md`, "What is left" | Audit 564/564, 0 gaps; its own manual in Help (7 Dec): Jake's scan of the Mac 2.0 manual as web pages, `assets/manuals/2.0-mac/`, and as a PDF, `assets/manuals/2.0-mac.pdf` (in all five languages since 14 Dec 2026; its hover tips still come from the DOS 2.0 manual and say so) | ~~End Turn button in French, German, Turkish, Spanish~~ (done, drawn in the Mac's lettering: `p5500-de/fr/tr/es`; seen in all five languages 9 Dec). Identify / Join not shown by choice (a shared game file); ~~List All Fleets' Go To Fleet, which in the original goes to the row's position among your fleets, not the row's fleet~~ (found and done 13 Dec 2026: the original's behaviour, the patch's `goToFleet` the fix; `docs/coverage-mac201.md`) |
| DOS 2.0 (1993) | dos (DOS look) | `docs/dos20-findings.md`, "What is left" | Audit 1965/1965, 0 gaps; Jake's whole DOS capture list in hand (24 Nov); the dialogs drawn at the screen's own scale (7 Dec); the budget heading (7 Dec: no pixel differs from the capture). **The printed 1992 manual** (13-14 Dec 2026; Jake's 300 dpi scans in the private repo, `originals/dos-2.0-manual/`, credit PC Games Vault) is DOS 2.0's Help (and Windows 3.1's): web pages, `assets/manuals/2.0-dos-printed/` (text machine-transcribed by Gemini, figures re-cut from the scans), and a 63-page PDF, `assets/manuals/2.0-dos-printed.pdf`. The transcription was OCR-checked against all 60 scans (14 Dec 2026: words, punctuation, bold, italics, headings, figures; `tools/manuals/import-2.0-dos/README.md`). French, German, Spanish and Turkish translations (`assets/manuals/2.0-dos-printed-<code>/`, written by Claude 13 Dec 2026), each reviewed by Gemini and corrected 13 Dec 2026 (`448bd07`, `3f6a292`, `1d7a804`, `f8a8bfd`); they link the translated sibling manuals. All DOS hover tips (`HOHELP_RULES.dos`) now use the printed book's own sentences, with chapter and page, translated and Gemini-reviewed (13 Dec 2026). The book's two typos ("Reed" p. 3, "too fit" p. 48) are corrected in Help with the unofficial patch on (`manualTypos`, `docs/fixes.md`; the PDF stays as printed). Mac 1.2F's Help opens the Mac 2.0 manual instead (13 Dec 2026; in all five languages since 14 Dec 2026). The older text-file manual (`assets/manuals/2.0-dos/`, `dos-2.0.pdf`, four translations) is no longer in Help but linked from the printed one's cover: it is the Mac 2.0 manual's words (92% of its six-word runs are in Jake's Mac scan) plus the Windows edition's READ.ME (video modes, networks, sound), which the printed book lacks (Jake's call). | Report sounds never recorded from the running program. From `docs/archive/brief-dos-pixel-pass.md` (done 16 Dec 2026): ~~whole or half steps~~ (done 16 Dec 2026, `duStep`: steps of one screen pixel, so the faces stay sharp at any density; on a phone it fills the screen instead, a little soft, Jake's choice the same day); ~~which menu items the DOS program greys (Send Message, Force Turn Update, I'll Update Turns, Set Polling Time) is not read from its code~~ (read and built 16 Dec 2026: `FUN_b000_2998`, `docs/dos20-findings.md` item 6), and ~~where the program starts squeezing a ship's caption~~ (settled 16 Dec 2026 from the captures: what overflows the cell, as the remake does) (checked 15 Dec 2026; About, Startup, Auto Play, Ship Types, List of All Explored Stars, Compare Players, Build, Rename, the licence window (new in the DOS look), the menu bar, the menus, Create New Ship Type, Send Message and the New Game windows (Create New Galaxy, Player Entry, Registration) and Show Skills now match theirs (the battle summary too, 16 Dec 2026: its captions, result lines and button; only the test's own ship pictures are not compared), every button label sits where the program puts it, and every sprite has the VGA's 6-bit colours: `docs/dos20-findings.md`, "What is left", item 6). The manual: no native speaker has read the four translations; the PDF has not been seen rendering inline |
| Windows 3.1 2.0 (1993) | dos (Windows 3.1 look) | `docs/status-win31.md`, "What is left" | Audit 750/750, 0 gaps; 24 of the 27 screens done (Organize Ships past four piles 7 Dec: columns 136 apart, the "i" out), Help a kept difference, copy protection and an alert the code never calls not built | The ~~Printing box uncaptured~~ captured 17 Dec 2026 (DOSBox, a DeskJet driver; `docs/status-win31.md` item 2); Jake's look at the preview |
| Amiga 2.0 / 2.1 (1994-95) | amiga | `docs/amiga-skin.md`, "What is left" | Audit 861/861, 0 gaps; "Amiga finished" 23 Nov | ~~Uncaptured: the Info menu's items, the sizing gadget, pressed window gadgets, Game Information (the "i")~~ captured on an emulator 17 Dec 2026 (Kickstart 2.04, the English 2.1) and matched to the pixel (`docs/amiga-skin.md`, "On the emulator, Kickstart 2.04"); open: the emulator drew the screen's bar 17 rows high where Jake's captures have 15, cause unknown, not acted on; ~~real-play's fleet drag starts a few pixels off the marker~~ (passes, 10 of 10 runs, 9 Dec); ~~Compare Players' rank labels 8 pixels too wide~~ (fixed 9 Dec: it was the tick drawn outside the label); ~~the rules' five differences from DOS 2.0~~ built 13 Dec 2026 as the `amiga` ruleset (`docs/coverage-amiga20.md`) |
| Mac 3.0.1 (1993) | mac3, mac3c | `docs/status-301.md`, "What is left" | Audit 648/648, 0 gaps; every window built; all checked against a capture but three; the panes' scroll bars track as the original's (7 Dec, 4.0.5's too); the galaxy's angles use 3.0.1's own tables, pi = 3.14159 (7 Dec; they had used the exact pi, `docs/301-findings.md`, Galaxy) | Captures: Hall Of Fame Details (needs a won game), Quick Help 3010, the Ship joke 3030. ~~End Turn button in other languages~~ (done; seen 9 Dec). Not built by choice: section (e) |
| Mac 4.0.5 (1997) | mac4, mac4c | `docs/status-mac405.md`, "What is left" | Audit 756/756, 0 gaps; every window checked against a capture | ~~One small part never captured: the map window's title bar in black and white under System 7.5~~ captured 18 Dec 2026 under System 7.5.3 (Basilisk II) and matched, with its shadow, inactive state and the map's top row and left column fixed (`docs/status-mac405.md`); nothing left (the clock, its pressed state and the windoids' bars captured 17 Dec 2026 on Mac OS 9; the clock's seconds hand matched pixel for pixel at all 60 seconds 18 Dec 2026, `hand405`) |
| Windows 95 4.0.5 (1996) | w95 | `docs/status-w95.md`, "What is left" | Audit 8703/8703, 0 gaps; all twelve units done | ~~Windows sit 12-16 pixels lower than the original's~~ (the template dialogs centred above the taskbar, 9 Dec); Ctrl+ keys shown, and Shift + each runs it (9 Dec); Jake's look at the comparison set: ~~his 17 Dec 2026 notes (short lists' bars, Build's grey arrows, square thumbs, Organize cut off)~~ done 17 Dec 2026, and the dialogs' list boxes' bars, Build's ship rows and the report bubble 18 Dec 2026 (`docs/status-w95.md` item 4); the Report window left open as the code opens it (Jake, 18 Dec: he had only not seen a solo report) |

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
  skin, Amiga included; Ctrl+T and ⌘T by hand in six). **The note about the browser's own keys (9 Dec, Jake):** ⌘T, ⌘W, ⌘N, ⌘Q (Ctrl+T, W, N on a PC) never reach a page, so the page watches for ⌘ or Ctrl going down alone and the window losing the player's attention within 1.5 s (tab hidden, window blurred); when they are back, once a session, a plain window (`shellNote` in `js/skins/classic/ui.js`, class `.shellnote`, the same look in every skin, not a version's own window; in every version, conveniences on or off) asks "Did a keyboard shortcut take you away?" and says Shift, Ctrl or ⌘ + the key do the same, with a "Don't show this again" box (`Prefs.shortcutNote`). A guess: Ctrl+Tab looks the same, hence the "if". Tried 9 Dec with the blur and focus events sent by hand in five skins (no real ⌘T in a real browser yet: **Jake to try it**). ~~**Left:** ⌘† (End Turn & Switch Players) and 5.0.5's ⌘? have no letter or digit: not wired~~ **closed 15 Dec 2026** (Jake: they stay as they are; ⌘† is Option+T on a Mac, and Shift can't be doubled on a ?); the plan's one-time
  "use Shift+D" note was not built (a browser takes Ctrl+R, Ctrl+L and the like before a page can note anything, and a note on Ctrl+C would be wrong);
  the Edit menu's keys (Z X C V A) are not Shift keys (they belong to the text boxes).
- ~~**End Turn buttons in other languages**~~ **done** for DOS 2.0 (`d5000-de/fr/tr/es`), Mac 2.0.1 and 3.0.1, black and white and colour (`p5500-de/fr/tr/es`, drawn by
  `tools/skins/endturn_langs.py`; the French 3.0.1's own black-and-white button is a copy, its colour one is English by default and the patch draws it, `endTurnFr`). Looked at on 9 Dec
  2026: all five languages in `mac2`, `mac2c`, `mac3`, `mac3c` and `dos`, each button is the language's own. The docs had said "open" since 6 Dec (the pictures came in that day's
  commit `6c72e42`).
- **Colours sampled from Jake's screenshots (found and done 13 Dec 2026):** his macOS shots carry the display's colour profile (Display P3; an LG
  monitor's for the Palm), which the private repo's crops dropped while keeping its numbers, so a colour sampled from a crop is shifted from
  what the program drew (5.0.5's green text #0db817 reads #54b53a). Fixed: 5.0.5's budget and technology bars, the rest of the mac5 skin and
  the w95 skin's Savings and Tech bars; the iOS, Palm, dos, amiga and mac12 skins had none (`docs/status-505.md`, item 18).
- ~~**An Android 5-6 (Material) look**~~ **Done 15 Dec 2026:** `js/os/android5.css`, an option for the Android skin (Android 4 stays the default); the brief is in `docs/archive/brief-android5-look.md`.
- **The boss key (F10) in every skin, with Full Hoedown: built 9 Dec 2026** (`js/bosskey.js`; the brief is history, `docs/archive/brief-boss-key.md`). With Hoedown on, F10, or
  "Boss key" in the Ho! menu (for a phone), shows a plain desktop of the OS look in use with one dull spreadsheet ("Q3 budget", in the game's language), until a key, a
  click or a tap: a Finder-style desktop (System 6, 7, 7.5, 8, 9), Aqua with a dock, Windows 95 with a taskbar, Windows 3.1's group window, Workbench, the Palm launcher, a
  phone home screen (iOS 6 and 10, Android 4, Fire OS), a browser page (the nine browser looks), and the DOS prompt for the DOS look. The DOS skin keeps its own, always on.
  Looked at in all 24 looks at 1280 x 800 and some at 844 x 390 (9 Dec); F10, any key and Escape checked. **Left:** it is built to the brief's table, not from captures of
  anything (invented, no logos), so the looks are simple; the icons are line glyphs drawn in `GL` (envelope, clock, folder, camera ...: generic, no files). ~~Jake to look and say which to polish.~~ Jake looked at all 24 (14 Dec 2026): "Boss keys are fine." `test.js <ruleset> --hoedown --digest` re-run 9 Dec 2026 in all 13 rulesets: each digest is the same with Hoedown on or off.
- **Online:** ~~publish the latest `firestore.rules`~~ done: the rules Jake pasted from the console on 9 Dec 2026 match the repo's file (last changed `6c72e42`) line for line; ~~hide each player's empire from the others' pages~~ dropped 12 Dec 2026 (Jake: not needed; each page shows only its own player's view, the whole game is in every page's state);
  ~~notifications outside the tab (Cloud Functions)~~ closed 15 Dec 2026 (Jake: not worth paying for); ~~the skin on the shared Hall~~ done 14 Dec 2026 (each entry carries `skin`;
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
  desktop matrix was 229 of 234 ok before those four, Firefox passes every configuration that had failed. ~~Left: a full Firefox matrix after the
  fixes, Firefox at the other sizes, and the fonts check in Firefox~~ **all done 12 Dec 2026** (`docs/real-play.md`, "Firefox"; commit `a9185fd`): desktop, every
  skin with every ruleset, 234 of 234 ok; phone-p, phone-l, pad and 4k (`--quick`) 181 of 208 ok, and every failure was the emulation's or the random map's, none
  the game's in Firefox (24 pages wider than an upright phone, which Playwright's Firefox can't zoom out as a phone does: now a warning there; the Android skin
  taking the tablet layout because Firefox reports the desktop monitor as the screen; two stars under a fixed box, one of them failing in Chromium too).
  Fonts: `tools/font-firefox.js`, every one of the 47 faces loads in Firefox and measures as in Chromium (`docs/fonts.md`). ~~**Open:** the iOS and Android fleets list scrolls with the wheel and a touchpad all the time~~ **done 12 Dec 2026**: as Jake's recordings show, a click and drag slides it; the wheel and a touchpad scroll it only with the modern conveniences (`js/skins/ios/ui.js`, the Fleets list's wheel handler; `MODERN_TEXT` in all five languages; checked in a browser in both skins: wheel 0 px off, 200 px on; a drag still slides it). Also from `docs/fonts.md`: ~~the Mac 4.0.5, Windows 95 and Palm panels keep off-native text sizes~~ (15 Dec 2026: Windows 95's money pane was the one left, now MS Sans Serif 8 bold as shot 010, the pane placed as the code says; the Mac 4.0.5 and Palm panels had none left),
  and Mac OS 9's smooth Charcoal has no stand-in.
- ~~**The adapted translations not yet audited for the rule**~~ **Done** (round four, October; checked again by script 10 Dec 2026, five lines put right, four wording
  calls for Jake: `docs/proofread-2026-10.md`, "Round five"; settled by his rule of 10 Dec 2026, round six: official wording verbatim, the remake's own in the game's tone). ~~Optional: release months from old archives (job 4).~~ Closed 18 Dec 2026 (Jake): the dates are the best we have; About this version's "When it came out" links to a prefilled GitHub issue for a better date with its source.
- ~~**Full Hoedown's play-changing ideas**~~ **Closed 14 Dec 2026** (`docs/hoedown.md`): 3.0.1's and 5.0.5's reports with no sender marked never built (Jake); 1.2's women computers moved to the patch (`womenComputers`); the untraced items closed; the colour-monitor joke every time on black-and-white skins with Full Hoedown, with a switch to the colour skin; Kansas, Hope and Ship on 1.2's and 2.0's "Let 'em Die" question with "Every version's jokes".
- **Long term (Jake, 6 Dec):** ~~the AI-made skins' note in every language~~ (done 9 Dec 2026, `node tools/homage-lang.js`; its wording read by Gemini 10 Dec 2026, by no native speaker); a capture of 5.0.5 on Mac OS X. `docs/roadmap.md`.
- **Waiting on others:** ~~Delta Tao's answers~~ (closed 14 Dec 2026, Jake: we won't get them; `docs/open-questions.md` kept as the
  record); files not in hand: 1.2F's colour pictures and any copy of 1.0, wanted if they turn up (~~the German DOS 2.0's disk 2~~,
  dropped 14 Dec 2026: not worth getting); a real Amiga (optional).
- **Other versions** (5.0.5, the Palm, iOS / Android, the remake's own skins): see "Other versions" below.

## Other versions (audited 7 Dec)

| Version | Skins | Detail | Done | What is left |
|---|---|---|---|---|
| Mac 5.0.5 | mac5 (the default), Claude's Classic layout | `docs/status-505.md`, "What is left" | Rules: the 626 routines of the rule core read routine by routine, 190 of them game rules, all built (9 Dec: `docs/coverage-505.md`'s last six rows caught up); audit 6476/6476, 0 gaps; units 0-12 built, each beside a capture; mac5 the default skin (6 Dec) | Unit 13, the wrap-up, mostly run (9 Dec: digests, human-play, ui-lang-audit, real-play at five sizes; ~~the screens beside the captures left~~ done 10 Dec, Jake saw five and his four notes were fixed in `efb8e96`; full ui-lang-audit 78 runs ok); small "Left:" lines in units 1-10 (12 Dec 2026: unit 7's two done, the name field and Arriving In; unit 10's pause settled, there is none; the rest are looks; the colonies' colour mix built 13 Dec 2026); ~~item 18 (13 Dec 2026, open)~~ done 13 Dec 2026 (Jake's screenshots carry a display profile, P3, that the crops dropped; every skin's sampled colours checked: `docs/status-505.md` item 18; this line had not been updated); Tech's bar colours read from the machine code and the bar rows 3 pixels high fixed (15 Dec 2026, item 2); the underlined colony name is the selected star's (`FUN_10089f90`; the remake had underlined the losing ones), fixed 15 Dec 2026; the budget and players lists' scroll bars drawn as Platinum's, with the thumbs' grip (16 Dec 2026, beside shot 143); the report pictures on the bubble cut to their PICTs' mask regions, no white square (16 Dec 2026, beside shot 006); Send Message, Dip, Give and Surrender laid out at their PPob places (16 Dec 2026, beside shots 025-028); the network turn time limit's clock, built from `FUN_100a6f64` on 29 Nov, accepted as built (Jake, 16 Dec 2026; still no capture); the Mac OS X look's "i" (needs a capture); M4 (Jake's nameless design) traced in the code (Build Ships with no design selected appends its unfilled scratch record, `FUN_1005cf40`: `docs/issues-505-android.md`, M4), waiting on Jake trying the recipe on the Mac; the points after an Auto Play win settled and given, as 5.0.5 (7 Dec); colonists below 0 after a battle built as 5.0.5 (16 bits, read unsigned) and fixed in the patch, `colonistFloor` (item 13, 9 Dec); dismantled Colony Ships leave their colonists aboard, as 5.0.5, the Palm, iOS and Android (item 14, 9 Dec)  ~~Item 15 (12 Dec 2026, open): the Valdez leak tests the fleet's own name, which the remake sets from its first design.~~ Done 12 Dec 2026: nothing in 5.0.5 names a fleet, so the leak never comes (Full Hoedown aside); the patch's `valdez` brings it back for a Tanker type named Valdez, as 4.0.5. Item 16 (12 Dec 2026, found and done): the Radical discoveries' metal report, new types always added, the prototype Colony Ship's full Mini, Explore's 100-year rule. |
| Palm 5 1.0.4 | palm | `docs/status-palm.md`, "Next" | Every form done beside its capture (units 1-7f); audit 1041/1041, 0 open | The audit's 3 gaps are recorded differences: the Palm's system sounds (two rows) and the start-up busy box. The two readings left for a device were settled on the emulator 16 Dec 2026 (no recentre when a form closes, as the remake; the $ list's scroll at open, its names' colours and its cut-off row, built in 3b2c6360) |
| iOS 1.2.9 / Android 1.2.8 | ios, android | `docs/status-ios.md`, "What is left" (back 7 Dec) | Audit 5044/5044, 0 gaps; iOS screens done beside Jake's iPad captures | Android's windows compared with the Fire shots and New Game's rows settled (9 Dec); Scrap's type order, the Radical Research report, the start star, the colony bars' order and the opening income settled (9 Dec); the battle routines read line by line against iOS, no difference in play (9 Dec); iOS's battles read line by line against 5.0.5 (9 Dec); iOS's and Android's dismantling read for the colonists: they stay aboard, as 5.0.5 (9 Dec, `docs/status-505.md` item 14); open: the Fire's gear list size and type; (`docs/issues-505-android.md`: A1 as released, patch `windowsOnTop`; A2 reproduced, patch `battleScale`; A5 the game as made, 9 Dec). **the iPhone layout compared with Jake's iPhone shots, 16 Dec 2026** (`docs/status-ios.md`, "The iPhone layout": the scale, frames, HUD strip, title, bars, and the first reports, which iOS and Android do write); open: the players list's rows in IMG_0009 and why the lists' first bar differs between the devices. No Hall of Fame, Master Points or Help captures |
| The AI homages | Claude rules + Cozy skin; Gemini rules + Gemini skin; Claude's Classic layout | `docs/ai-homages/`, `docs/claude-rules/`, `docs/cozy-skin/`, `docs/gemini-rules/` | Integrated and tested; "made by an AI" note shown | By choice of their authors: Gemini's endgames can stall in large galaxies (its own design, kept); ~~Claude rules' optional step 4~~ closed 14 Dec 2026 (Jake): no rating or master points; the AI rules' games go in their own Hall |
| Translations | every skin | `docs/translations.md`, `docs/translations-notes/HANDOFF.md` | Notes and manuals in French, German, Spanish, Turkish, wired into Help; **every manual the remake has is now in all five languages** (14 Dec 2026): the Mac 1.0 and Mac 2.0 manuals and the Windows 2.0 help were translated then by Claude; Gemini-reviewed in all four languages 14 Dec 2026, no native speaker (`tools/manuals/translate/helper-reviewpage-mac-win.py` writes the four pages; the older manuals were each Gemini-reviewed); the Windows 2.0 help (`assets/manuals/2.0-windows-<code>/`) opens from Help on Ho! and F1 in the Windows look, in the game's language (wired 14 Dec 2026) | ~~The translation notice~~ built 9 Dec 2026 (`js/ui-text-notice.js`, `translationNotice` in `js/skins/classic/ui.js`, `node tools/translation-notice.js`; its footer line in the manuals built 10 Dec 2026, `manualtr.py` 1.3.0); a click-through of a Spanish and a Turkish game's Help; ~~the interface strings (about 1,180 a language) never reviewed by Gemini~~ read by script and by Gemini in all four languages 10 Dec 2026 (`docs/proofread-2026-10.md`, rounds six to ten; no native speaker has read them); ~~the Turkish suffix patches~~ (checked against all 255 star names 10 Dec 2026, one fix); ~~the Full Hoedown list~~ (stale: its 15 items are in all four languages' notes files, `js/ui-text-notes-<code>.js`, and `node tools/notes-check.js` checks them; found done 18 Dec 2026) |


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
- **Fixed 12 Dec 2026, the iOS and Android skins with another version's rules:** the Fleets dialog is a copy of the star box's fleet list, and its
  copied controls (Plan route…, Split…, Stay here, Scrap, the stance menu, late arrival) did nothing; each now works its original (`wireCopy` in
  `js/skins/ios/ui.js`; commit `14a73d4`; `docs/real-play.md`, "Bugs found"). real-play now fails, not warns, when Plan route starts nothing.
  Its three untriaged findings (route lost at End Turn, End Turn doing nothing, a star under the Organize button) were not reproduced in 3 runs each.
- **Browsers never compared with the real thing:** the Safari, Firefox, Netscape, System 7.5 and Windows XP looks were drawn from
  references, not side by side with the real programs (`docs/browser-looks*/`).
- ~~**`tools/real-play.js --skin=dos --rules=dos` fails**~~ **Fixed 7 Dec 2026** (the test, not the game): End Turn opens the DOS
  program's "play alone, or wait" box, whose default button is Wait, and the test answered with the default; it now presses
  Continue, as in the Windows 3.1 look. List All Fleets' long rows ("… leaving Remulak for Antares to arrive in 2020.") are cut at
  the box: how the program shows them is not settled (`docs/missing-screenshots.md`, "DOS 2.0").
- **`tools/online-test.js`**: first run against the Firebase emulators, 9 Dec 2026 (it stalled at section 7). **Runs through, 12 Dec 2026** (commits `cf01bc2`, `9f895ba`):
  **"online ok: 133 checks"**, every section, with Google sign-in skipped (apis.google.com is not reachable from the cloud sandbox; the window's words for that are checked);
  `rules-test.mjs` "rules ok: 141 cases", `online-sim.js` "online sim ok: 3488 checks". The test's fixes: `settle` answers any game window over the reports (You lost,
  4.0.5's Radical Research); the title's words as the interface now has them ("Nouveau Jeu", iOS's "Yeni Oyn"); where the Game menu has no "Auto-play this turn"
  (4.0.5: `rs.autoPlayOwn`, Jake 5 Dec) the same command through `HOAPI.playOneTurn`. **A fix to the game** (found by the 5.0.5 online game's self check):
  a battle window's marks on its battle (`b._stop`, `b._gen`) went into the shared online state, so a page that had watched a battle differed from one that
  hadn't; `shared()` in `js/online.js` now leaves them out. ~~**Open:** online play failed once in eight runs (12 Dec 2026), and on 14 Dec 2026 once more (the 3-player 5.0.5 game, turn 9: "replayed MISMATCH").~~ **Found and fixed 14 Dec 2026** (not the resignation: it failed in the 4.0.5 game too, at turns 11 and 12). A failing replay now records where the games part and what it was played from (`HOONLINE_DEBUG`; `tools/online-test.js --dump=DIR`); played again in Node, both pages' digests came out exactly, and the replaying page had fetched the turn's orders without the playing page's own. Firestore shows a page its own write before the server has it: the page that sent the last orders counted them in at once, played the turn, and its new state could reach the server before its orders did. `CLOUD.games.watchOrders` (js/cloud.js) now counts only orders the server has; the page's own count once `submit` resolves. In play nothing was lost (the state written was the right one); only the other pages' check was wrong. Before the fix: 3 failures in 14 runs of `--only=play`. After it (14 Dec 2026): 5 of 5 whole runs ended "online ok: 73 checks" (10 to 15 minutes each); a sixth stopped at turn 9 with "page closed", 3½ minutes in, when the background job running it hit its time limit and closed the browser (not the game); and `tools/skin-online-check.js classic three` (3 players, 5.0.5, one resigns) passed 4 of 4, the same state in every browser every turn.
- **`node tools/fallbacks.js` passes (7 Dec):** every engine default each ruleset relies on has its row in `docs/fallbacks.md`
  ("Version flags and Mac 1.0, written 7 Dec 2026"); the pre-commit hook runs it when a ruleset or the engine changes.
  Writing the rows found three differences from the originals, **all three fixed 7 Dec 2026** (at Jake's ask):
  - a gift's giver is now told at the end of the turn, as 5.0.5 (End Turn, `FUN_10072a10`), the Palm, iOS and Android
    (the gifts delivered in pass 2b, 0x44c-0x44f) and 3.0.1 (`EndTurn @a0a94-a0b7e`) did (`rs.giftNewsAtEnd`);
  - 2.0 (DOS, Windows 3.1, Mac 2.0.1) reports a scrapped ship type in its own words, "has been scrapped", not 5.0.5's
    "has been dismantled" (`scrapTypeReport` in rules-dos and rules-mac20); 3.0.1 and 4.0.x already wrote their own;
  - the Palm takes one person, as the original; the patch's new fix `palmHotSeat` lets up to 8 take turns (`maxHumans`; 20 since 12 Dec 2026, below).
  A fourth, from a `fleetDesc` "gap" row, **fixed 7 Dec 2026**: 2.0 (DOS, Mac 2.0.1) names a fleet or ships built in a report as
  its battle window does, "Built one Sparrow (1/1) Scout at Sooltar." (MakeFleetDescription; German "Ein Spatz (1/1) Späher",
  "Ein" mid-sentence too; the patch's new `deFleetCase`, 8 Dec, writes "von einem"), not "one Scout" (`docs/dos-findings.md`, "Languages"). 3.0.1 and 4.0.5 send no "Built" report at all
  (no such line in their resources; the remake sends none either). The DOS You Won / You Lost boxes' OK button
  is CONFIRMED from their dialog templates (it was LIKELY).
  Of the 143 rows first written, 66 were verified, 24 unused, 5 differed (above; rows since removed or corrected), 6 are Mac 1.0 taking 1.2's behaviour as a guess, and
  42 are "gap": not settled by anything read yet, each saying what is missing. **12 Dec 2026:** 19 more settled from the code, then Windows 95 4.0.5's limit: **14 left**; then the 5.0.5 family's fleet words (`fleetDesc`, 4 rows; their reports now name fleets as the programs do): **10 left**; then `namesFile` (4 rows: no names file in the 5.0.5 family, only star names and past players, already built): **6 left**; then `reportHistory` (the 2.0s keep 50 past reports, 4.0.5 and 5.0.5 80; now built): ~~**1 left**, Mac 1.0's `organized`~~: decided 18 Dec 2026 under Jake's ruling that Mac 1.0's rules are the remake's own reading of its manual (the engine's merge and split stand; `docs/fallbacks.md`, its row). **None left.**
  Settling them found that 1.2 (19 people), 2.0 (20), Mac 4.0.5 (20) and 3.0.1 (20 less the computers) all let more people play than the
  remake's hot seat (8). **Raised 12 Dec 2026, at Jake's ask:** each of those versions' hot seat now takes its own count (Windows 95 4.0.5 and
  Mac 2.0.1 read for it: 20 each), the New Game window offers up to 20 seats and no more computers than the slots leave, and the French
  3.0.1's patch fix lifts its two to 20 (`docs/fallbacks.md`, "Gaps to check"; **1 gap left** since 12 Dec; the older versions' outfit deal, opened 13 Dec 2026, settled the same day: 1.2 to 4.0.5 deal as 5.0.5, now built, `docs/fallbacks.md`). Online play takes the same counts, up to 20 seats
  (`firestore.rules`, `js/cloud.js`, the lobby; a 20-player state gzipped stays under 200 KB after 150 turns, the rules allowing 1 MB):
  ~~the site's Firestore rules must be published again~~ done: Jake published them (as of `89823dc`) on 12 Dec 2026.
  **And the patch (12 Dec 2026, at Jake's ask):** 5.0.5, iOS and Android (`twentyPlayers`) and the Palm (`palmHotSeat`) take up to
  20 people and 20 players; past the version's own outfits (16; the Palm 9) players wear new colours of them, made by
  `tools/extract/outfits.py` for every skin with fewer than 20 (`docs/fixes.md`, 5.0.5 item 9). Unpatched, each keeps its own counts.
  Checked 12 Dec 2026: headless games of 20 in 5.0.5, iOS, Android and the Palm; every skin loads outfits 17-20 (both sexes); the
  players lists of the classic, Cozy, 5.0.5, iOS and Palm skins scroll to all 20 (looked at). Online, players of one game may use
  different skins (the ruleset is shared, the look is each page's): `tools/online-test.js` plays a game with one page in the iOS skin.
- ~~**The 5.0.5 manual's dead links behind the patch** (`?patch=1`)~~ **done 14 Dec 2026** (Jake's decision 2 in
  `docs/translations-notes/HANDOFF.md`): the pages are the book as shipped again (the remake had repaired the three links outright),
  and the 5.0.5 patch's `manualLinks` repairs them and the stylesheet in Help (`assets/manuals/5.0.5/links.js`, `docs/fixes.md`).
  `node tools/manual-links.js` counts those three links a language as broken as shipped. **Every version in every language** (Jake's decision 3): **done 14-15 Dec 2026** (merged to `main` as `b21ff12f`): every manual
  the remake has is in all five languages (the Mac 1.0 and Mac 2.0 manuals and the Windows 2.0 help, Gemini-reviewed), Mac 1.0's game,
  the Amiga in Turkish and Spanish, the Claude and Gemini rulesets in four languages, the iOS and Android help in German and Spanish
  (a modern convenience: the app never had them). All written by Claude; no native speaker has read them. The Turkish suffix and typo patches (decision 1) are in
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

- **`docs/briefs/`**: jobs still open: none (`briefs-for-other-claudes.md`, its last job, release months, closed 18 Dec 2026 by Jake, is now in `docs/archive/`). The Android 5 look (15 Dec
  2026) and the DOS pixel pass (16 Dec 2026) are done and their briefs in `docs/archive/`; jobs 6 and 8 were done (15 and 12 Dec 2026).
- **`docs/archive/`**: briefs whose job is finished. History only: their branches are merged or abandoned (there is no `staging`
  branch now; `main` is the live site), and what they built is described in the version docs.
- **The package folders** (`docs/<name>/` with a `README.md`, `HANDOFF.md` or `FOR-THE-MAIN-CLAUDLING.md`) are each one session's
  hand-back. Every one is integrated; their READMEs stay because several describe a feature (`claude-rules`, `gemini-rules`,
  `cozy-skin`, `interface-zoom`...), and their open items are on this page (above). `docs/README.md` sorts them.
- The private repo's `HANDOFF.md` is a dated log, newest first.
