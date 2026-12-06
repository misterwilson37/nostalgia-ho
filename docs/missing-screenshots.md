# Missing screenshots: the master list, every version (begun 23 Nov 2026; made the master list 2 Dec)

What the remake still builds from code or from another version because no picture of the original shows it. **Jake takes them (23 Nov):** the shooting list, with how to reach each screen, is in the private repo's
`emulators/ON-YOUR-MAC.md`, under each version's **Wanted** heading (DOS has its own section there now). Each line says
who can get it: **Claude** (in the emulators in the private repo, `emulators/`, no human needed) or **Jake** (needs real play:
a long game, a win, a network game). Captures go to the private repo, `audit/<version>/captures/`.

Every display audit (`node tools/display-audit.js <version>`) adds what it finds here: a whole screen built without a capture gets a row
under **Screens marked i** and the mark in the remake; a smaller part (a colour, a menu's items) goes under its version below.

## Screens marked i

These screens are in the remake with a small blue **i** (at the title bar's right, or the window's top right): its words on hover say it
was built from the original program's code and no one has captured it from a real game yet (Jake, 2 Dec 2026). The code makes the mark
with `markInferred(win, id)` or a window's `{ inferred: id }` (js/skins/classic/ui.js; the 5.0.5 skin's own `inferred(w, id)`), and
`node tools/inferred-list.js` checks that this table and the code agree. When a capture reaches one: check the screen beside it, take
the mark out, and move the row to its version's "captured" notes.

| Id | Version (skin) | Screen | How to reach it | Who |
|---|---|---|---|---|
| `amiga-game-info` | Amiga 2.0 (amiga) | SpielInformation / Game Information (table data+0x1d02, 544 × 158: the galaxy in a sentence, the year, the people) | At the start of a turn, Spieleintrag: type a name, then Info.. | Jake |
| `mac505-aqua` | Mac 5.0.5 (mac5, Mac OS X look) | The whole window under Aqua: menu bar, title bars, scroll bars, pop-ups, push buttons (the program's own drawing as on OS 9) | Run 5.0.5 on Mac OS X 10.1-10.4 (PowerPC) or 10.4-10.6 (Rosetta) | Jake or Claude (an emulator for PowerPC Mac OS X, e.g. QEMU) |
| `mac505-name-a-star` | Mac 5.0.5 (mac5) | Congratulations! / Name a Star (PPob 156): a win that brings a new rank | Win a game at a rank you haven't reached | Jake |
| `mac505-timed-clock` | Mac 5.0.5 (mac5) | The End Turn globe in a timed game: the bank as minutes:seconds, the wedge the share of the turn's limit used (FUN_100a6f64) | New Game with a Turn Time Limit (a network game in the original) | Jake |
| `mac505-hope` | Mac 5.0.5 (mac5) | Misery, Sadness, Despair... (Abandon Hope, PPob 158) | Evacuate Planet on your colony named Hope: one time in three the question comes in this window | Jake |
| `mac405-terraform` | Mac 4.0.5 (mac4, mac4c) | Terraform Planet Dialog, "Planet Info For:" (DLOG 4130, its fractal planet picture) | A click in the planet pane, or a double-click on a colony's name in the budget pane | Jake or Claude (Basilisk II) |
| `mac405-autoplay-config` | Mac 4.0.5 (mac4, mac4c) | Configure Computer's Auto Play Style (DLOG 4021) | Options > Auto Play..., "Have computer play for me.", Config... | Jake or Claude |
| `ios-ipad-battle` | iOS 1.2.9 (ios, on an iPad-sized screen) | The battle screen's iPad layout (BattleStageLayer's iPad branch) | Any battle on an iPad | Jake (an iPad) |
| `mac301-about` | Mac 3.0.1 (mac3, mac3c) | About Spaceward Ho! 3.0… (DLOG 1100 colour, 1101 black and white; "Move 'em out!" in colour) | The Apple menu's first item | Jake or Claude |
| `mac301-years-per-turn` | Mac 3.0.1 (mac3, mac3c) | Years Per Turn (DLOG 4120), with its picture (user item 9: PICT 3520 in colour, 3020 in black and white) | Create New Galaxy, Years Per Turn… | Jake or Claude |
| `mac301-autoplay` | Mac 3.0.1 (mac3, mac3c) | Auto Play (DLOG 4020: three choices, Config…, the seconds' scroll bar) | Options > Auto Play… | Jake or Claude |
| `mac301-autoplay-config` | Mac 3.0.1 (mac3, mac3c) | Configure Computer's Auto Play Style (DLOG 4021) | Options > Auto Play…, "Have computer play for me.", Config… | Jake or Claude |
| `mac301-hall-details` | Mac 3.0.1 (mac3, mac3c) | A Hall entry's Details (DLOG 4100 Summary of Game Victory, 4110 Summary of Game Loss, with the picture) | Win or lose a game, then Options > Hall Of Fame… (or Shame), Details | Jake |
| `mac301-alerts-not-seen` | Mac 3.0.1 (mac3, mac3c) | The alerts no 3.0.1 game has shown: Quick Help 3010, Hope 3020, Ship 3030, Play a Game 3180, Too Many Ship Types 3280, Fleet Can't Reach 3330, the surrender questions 3380 / 3390, the abandon questions 3410 / 3420, Save Before Closing 5000 | Each its own way (Hope: evacuate a colony named Hope; Fleet Can't Reach: drag a fleet past its fuel; ...) | Jake or Claude |
| `palm-send-message` | Palm OS 5 1.0.4 (palm) | Send Message (tFRM 2600, FUN_00075266 / FUN_000754b6: To Whom, Say What) | Galaxy menu > Send Msg To… | Jake |
| `palm-surrender` | Palm OS 5 1.0.4 (palm) | Surrender (tFRM 2700) | Galaxy menu > Surrender To… | Jake |
| `palm-congratulation` | Palm OS 5 1.0.4 (palm) | Congratulation! (tFRM 2900: the new rank, what it unlocks, name a star) | Win a game that brings a new rank, then close Game Over | Jake |
| `palm-armageddon` | Palm OS 5 1.0.4 (palm) | Armageddon (tFRM 3300: the words, the picture 9401 / 9402, On / Off, and its two alerts) | Galaxy menu > Armageddon…, then On and OK | Jake |
| `palm-about` | Palm OS 5 1.0.4 (palm) | The splash and About (tFRM 1100: Tbmp 1007, the version, the © lines, OK) | Start the program, or Game menu > About Spaceward Ho!… | Jake |
| `palm-processing-turn` | Palm OS 5 1.0.4 (palm) | The turn's busy box (" Processing Turn…", and " Calculating Turn…" under Auto Play: its place, frame and colours) | Tap E (End Turn) and catch the screen in the 2 seconds it shows; or run Auto Play | Jake |
| `win31-organize-5-piles` | Windows 3.1 2.0 (dos, Windows look) | Organize Ships with a pile past the first column (read in ORGFLEETSDLGPROC 3 Dec 2026: twelve places, 4 a column, 135 apart) | Ships > Organize Ships... with five or more fleets of one type at a star | Claude |

## In the original, not built yet

The rule: what the original shows, the remake shows; a capture missing is no reason to leave it out. These are known and still to do.

| Version | What | Why it isn't built | Next |
|---|---|---|---|
| Mac 5.0.5 | The End Turn button's arc for a timed turn (js/skins/mac5/screen.js, the clock's notes) | Built 3 Dec 2026 from the code, with the "i" (`mac505-timed-clock`) | A capture of a timed game |
| Windows 3.1 2.0 | No audit gaps left. Decided 3 Dec 2026 (Jake): after Close the remake goes to the Startup window, not the original's empty white main window (FUN_1088_0bc6), a kept difference. Closed 3 Dec 2026: the alert's plain letter (SUBCLASSALERTBTN, run in Windows 3.1 and built), the frame helper (FUN_1110_032a: the alert's and notify's white client, called through their procedures' jump tables) | Decided | Nothing |
| Windows 3.1 2.0 | Event alert without a picture (template 5) | The code never calls it (docs/status-win31.md: unreachable) | Nothing, unless a caller turns up |

## The other versions

- **Audited, nothing else missing as a whole screen:** Mac 1.2, Mac 2.0.1, Mac 4.0.5, Mac 5.0.5, iOS, DOS 2.0.1, Windows 3.1 2.0 (docs/display/). Smaller parts
  still to see: Mac 4.0.5's title bars and the pressed End Turn clock in black and white (js/skins/mac12/ui.js).
- **Mac 3.0.1:** audited 2 Dec (docs/display/mac301.json): its uncaptured screens are marked above. The 17 gaps were closed on 2 Dec (night): its own
  Preferences, Graph History, Auto Play and Config…, the Halls and their Details, Dip Into Savings, Surrender To and Years Per Turn's picture.
  Captured (Jake's shots 197-209, cropped 2 Dec): Preferences (197), the Halls empty (198, 199), Graph History (201), Dip Into Savings (202),
  Surrender To (208); each checked beside its shot (docs/status-301.md, "Windows from the menus").
- **Mac 1.0:** audited 3 Dec against its manual (docs/display/mac10.json: no program survives, so each unit is a statement of the manual
  about the screen). Five fixed, then the four left for Jake built as interpretations of the manual (3 Dec, with Jake: no copy of
  1.0 survives): the colonizing report's words, 1.0's own Create New Ship Type, text battles (Graphic Battles), Zoom's keys kept. No gaps.
- **Amiga 2.0:** audited 3 Dec against the German 2.0 program, all 861 functions (docs/display/amiga20.json; docs/amiga-skin.md,
  "Display audit"). Three fixed (b9b1e7f1), no gaps; SpielInformation (`amiga-game-info`, above) is built from its table and waits for a
  capture. Still uncaptured: the Info menu's items, the sizing gadget and the pressed window gadgets.
- **Windows 95 4.0.5:** audited 3 Dec, all 8,703 routines (docs/display/win405.json; docs/status-w95.md, "Display audit"). Fixed: the
  battle window's luck pictures, the rivals' home line in the players list, the About box's animation, and the start-up windows (Please
  Identify Yourself, Waiting For Other Players). No gaps. "Save changes?" is settled: it shows on New, Open or Exit when a one-human game
  has changed; the remake keeps the game as it goes, so it has nothing to ask.
- **Palm OS 5 1.0.4:** marked above: Send Message, Surrender, Congratulation!. Smaller parts no capture shows yet: the $ form's scroll
  bar (five or more colonies), the Creation form's Best Buddies box (rank 22 and up), Organize Fleets' Delayed Arrival ticked and its
  lists past three piles, the zoom-3 map's nova and gone stars, an evacuating colony's red line, a fleet's route dashes past its fuel,
  Creation's menu (MBAR 1300), the battle's scroll arrows (four rows or more), another player's hat in List All. From the display
  audit (docs/display/palm5.json, docs/status-palm.md 8), which found these last three.

## DOS 2.0 (DOSHO.EXE)

**Done (24 Nov): Jake captured the whole DOS list** (`captures/image0001-0190`): everything below is in hand except the report sounds
(no recording yet: DOSBox-staging can record them, see ON-YOUR-MAC.md).

Taken 23 Nov by Claude in DOSBox (no longer missing): the licence window (`v20dos-orig-license`), Create New Galaxy with
choices set (`-newgalaxy-set`), **Player Entry** (`-playerentry`, `-playerentry-name`) and **New Player Registration**
(`-registration`), two of the four open audit gaps, the first End Turn's "play alone or wait" question (`-alert-playalone`), and
**seven battles while fought** (`battles/`, 140 frames: won and lost, one to four groups a side, the loser's picture). Taken 6 Dec by Claude: **Show Skills with Dumb
computers** (`v20dos-orig-skills-dumb.png`: the computer reads Novice, as built; the window's words and list frame corrected from it). And **Organize Ships with five piles**
(`v20dos-orig-organize-5piles.png`, Divide All on five satellites: the fifth pile atop the second column, 136 to the right, as read; its "i" taken out).

| Screen | Why it matters | Who |
|---|---|---|
| A battle **at a planet** (the planet's group) | **Taken** by Jake 24 Nov (images 0033, 0153, 0171-0174); the planet's place fitted to them with no pixel off | Done |
| "You were destroyed immediately"; "You have no information" | **Taken** by Jake (images 0058, 0063, 0170); the lines placed from them | Done |
| Bolts of Weapons 6, 7, 8 and 10 and over | W 9 measured on Jake's image0134; the rest follow the hue rule. Jake's Stingray (10/8) battle is said to be in his set but its frames are not found yet | Claude (find the frames, or a longer game) |
| **Skip** pressed in the middle of a battle | **Taken** by Jake (images 49-51, 172-174): the battle's end at once; the remake does the same | Done |
| **Won game** box, **Name a Star**, **lost game** box | **Taken** by Jake (images 0160-0165, 0179); built from them | Done |
| Alerts other than the fuel one: Force Turn Update (dimmed in a one-player game). Revert to Saved: taken by Jake (images 0084, 0164), but the remake never asks it (it saves every move; the item stays dimmed) | The box's height, picture and buttons follow the fuel alert. **"abandon them?" taken 6 Dec 2026** (`v20dos-orig-alert-abandon.png`): matches but for the D's underline, added | Claude |
| A click on a row of the Reports window (FUN_b000_7742, 78d9: read 3 Dec 2026; it is not the bubble's step) | Built from the code: the row inverted for 5 ticks, then its star selected | Done; a capture would only confirm it |
| Report **sounds** by kind (a recording, not a picture) | The jump table read in full 3 Dec 2026 (FUN_b000_80e1) and built; the default is the click (1000) | Done; a recording would only confirm it |
| The map: page click on a scroll bar, a dragged thumb, the smallest zoom's stars | Taken from Mac 1.2 | Claude |
| Ship building: queueing ships by dragging | Not checked | Claude |

## Windows 3.1 2.0 (WINHO.EXE)

| Screen | Why it matters | Who |
|---|---|---|
| **Event alert without a picture** (template 5, ALERT_NOPIC) | Not built; no capture shows one | Claude or Jake: any game with event messages on |
| Alert template 2 (ALERTBOX) | Seen: it is Print Map's alert (shot 67), opened by FUN_1008_043f | Done |
| The **Printing** box (template 27) and **Page Setup** | The emulator's printer setup never showed the box | Jake, if his setup can print; low value (the remake prints nothing) |
| The unbuilt part of a build bar in **256 colours** | A pattern bitmap not seen | Claude (S3 driver) |
| The **system menu** (the box at a window's top left) | Built 27 Nov from shots 6, 56 and 58 (frame.js sysMenu) | Done |

## Windows 95 4.0.5 (SPACEHO.EXE)

Jake's 327 shots cover nearly every screen. **26 Nov:** Jake captured Radical Research, Configure Auto Play, Abandon Planet, a
battle destroyed immediately, Help Topics' Index and Find, a help page, the "saved" box and Open Game's question; all are built and
checked (status-w95.md). Still not captured, and not needed:

| Screen | Why it matters | Who |
|---|---|---|
| **Save changes?** (dialog 405, OK / Don't Save) on New Game or Exit with an unsaved game | Not built: the remake keeps the game as it goes (settled from FUN_004804c8, 3 Dec); one picture would still show its look | Jake |
| **Open Game**'s file window (Windows 95 common dialog) | A browser can't show it: a kept difference, but worth one picture | Jake |
| **Chat** window and the take-over windows (dialogs 389-391, 404) | Network play only | Nobody (no network game) |

Already captured and so not missing: Processing Year (shots 286, 314), Please Identify Yourself (004-005, 312), Waiting For
Other Players (006, 313), the menus with their underlined letters (032-050, 282).
