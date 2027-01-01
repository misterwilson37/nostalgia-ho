# The Mac 1.0 skin (`mac10`)

Spaceward Ho! 1.0 for the Macintosh (Delta Tao Software, 1990; on sale by April 1991) was the first version. No copy of the program
is known, so nothing of it can be extracted or decompiled. What survives is its **manual** (44 pages, "Copyright © 1990, Delta Tao
Software, Inc."), whose screen shots are the only record of how 1.0 looked, and **2.0's manual** (1991-1992), whose "Changes From
Version 1" (its p. 69) says what 2.0 changed. This skin, and the 1.0 ruleset it opens on (`js/rules-10.js`), are drawn from them.
**Both manuals were provided by PC Games Vault (pcgamesvault.com)**, who also gave the project its Mac 2.0.1 disks; the skin's title
screen says so, and anything else that uses their figures or words should too. Jake's 300 dpi scans are in the private repo
(`originals/mac-1.0-manual/`, `originals/mac-2.0-manual/`); nothing from them is committed here except what the skin redraws.

That it is 1.0's manual: it is dated 1990, the year before 1.2 (1992); System 7 "isn't generally available as this is being written";
its windows are plainly 1.2's ancestors (the same windoid title bars, the same 18-pixel bars 9 apart, Geneva 9 throughout); and 1.2's
own resources say "Spaceward Ho! 2.0 can't read files made with versions 1.0 – 1.1.2" (`docs/12-findings.md`), so 1.0 to 1.1.2 were
a program of their own.

## What is left (inventory, 7 Dec 2026; checked against the code that day; keep it current, and `docs/STATUS.md`'s line with it)

The display audit is finished (`node tools/display-audit.js mac10`: 58 of the manual's statements, 0 gaps), and every window has been
put beside its manual figure (25-26 Nov). No copy of 1.0 survives, so nothing can be checked against a capture. What is still open:

1. ~~**Not built**: the Fleet Window, 1.0's start-up dialog~~ **Built 16 Dec 2026 as the remake's guesses** (Jake: "All of Mac 1.0 is a
   guess - no disk exists. You are welcome to guess on those, too"; section "Not built" below says what each rests on), ~~and the windows'
   free placement~~ (built 16 Dec 2026: below).
2. ~~**Built once, then lost**~~ **Brought back 7 Dec 2026** (Jake: the manual is his own scan and belongs in 1.0's Help): the 27 Nov
   session's Announce Events as 1.0-style alerts, You Won / You Lost alerts and the Interest line (b8932e44), and the 1.0 manual
   as a web page in the Help menu, `assets/manuals/1.0/`, its cover linking the scanned PDF, `assets/manuals/1.0.pdf` (4ee64574).
   Its battles as text were not taken: `main` had since built its own (the Display audit's row).
   **Done 7 Dec 2026:** the Apple menu's first item is now "About Spaceward Ho! 1.0…" (`about10()` in `js/skins/mac10/ten.js`, at Jake's
   request). The manual names no About box, so it is the remake's own: a dialog in the 1.0 look saying no copy of 1.0 survives, how this
   one was rebuilt (windows from the manual's figures; 1.2's rules with every difference the 1.0 manual states and every change the
   2.0 manual lists in "Changes From Version 1"; 1.2's behaviour where neither says), crediting PC Games Vault and Jake's scans, and
   linking the 1.0 manual and its PDF.
3. **1.0-style drawings of what later rulesets add** (Jake, 17 Dec 2026: "It's all imagined, so you have free rein - just try to capture
   the style of that 1.0 manual"). **Begun 17 Dec 2026**: the ship pictures, the battle window, the later rulesets' dialogs in 1.0's frame,
   Name a Star, the Armageddon shake and the supernova flash (section "Later rulesets in the 1.0 skin", "Drawn for it, 17 December").
   Still 1.2's: the windows section "Still 1.2's or the remake's" lists. **Done 17 Dec 2026** (the faces and tin star the same day; a Hall
   with entries and Radical tech's hand seen working): only Jake's look is left.

## How it is built

`js/skins/mac10/ui.js` sets `window.HOMAC10` and loads `js/skins/mac10/ten.js`, then the Mac 1.2 skin (`js/skins/mac12/ui.js`), which
calls `HOMAC10_BUILD` with its drawing tools (its canvases in the Mac's pixels, bars, scroll bars, dialog items) and puts 1.0's parts in
place of its own. Everything the manual doesn't show stays 1.2's: the nearest version we have, and 1.0's direct descendant. The other
skins never set the flag, and nothing of theirs changed.

The rules: New Game opens on the **1.0 reconstruction** (`js/rules-10.js`, below), with 1.0's own Create New Galaxy over the remake's
New Game form; the 1.2 rules also keep this skin (`keepRules: '12'` in `js/skins.js`), and any other ruleset can be picked as with
every skin. Its sounds are 1.2's (the manual only says there were sounds: the Options menu's Sound; checked 26 Dec 2026 by `tools/sounds-check.js mac10`, its row there: every report, the three kinds of star and End Turn play 1.2's table, Chromium and Firefox); its tab icon is 1.2's.

## Measuring the figures

**The map pictures are read pixel for pixel** from the 300 dpi scans, where a Mac pixel is 8.3 to 8.4 scan pixels: each figure was
fitted with a pixel grid (its pitch and offset chosen to make every cell most clearly black or white: every fit scored 0.497 to 0.500
of 0.5) and each cell's middle sampled (`tools/skins/mac10_icons.py` holds the grids). The whole Star Map figure (p. 9) comes out the
same way, about 370 x 300 pixels.

The windows were measured on the 1024-pixel scans first. Each figure was placed in the manual (FrameMaker, LaserWriter IINT) at about **1.67 times the Mac's pixels**. Three independent checks
agree: the star names under the map icons are Geneva 9 (Canopus, Adhara, Merak and Mizar measure 58, 50, 45 and 42 printed pixels
against Geneva 9's 35, 30, 27 and 25), a menu item (16 pixels) is 27.5 printed, and the Budget Window's "Current Year : 2020"
measures 90.4 against Geneva 9's 92. Every position below is a figure's measurement divided by 1.67, rounded; the figures are halftoned
prints, so a pixel or two either way is within what they can tell.

## What each part rests on

| Part | Manual | In the skin |
|---|---|---|
| Star Map | p. 9: black, white Geneva 9 names under the icons, the window titled "Joe:Milky Way" (name : galaxy) | the map black with no star field; the title line says "name:galaxy" |
| Your colony | p. 8 (Canopus): the planet in the cowboy hat; "Your colonies are the planets that look like good guys" | `m10colony`: the figure, pixel for pixel (27 x 29) |
| Explored star | p. 10 (Adhara) | `m10explored`, pixel for pixel (23 x 22) |
| Unexplored star | p. 11 and p. 9 (Mizar): a white rim, a dotted band, a black "?" on a white disc | `m10unexplored`, pixel for pixel (22 x 23; both figures agree); also for a star a fleet of yours is heading to (1.2 had its own picture for that; 1.0's isn't shown) |
| Enemy stars | p. 11 (Merak): the bandit (a flat crown and wide brim); "Enemy planets look like a wide variety of bad guys"; 1.0 took ten players (p. 4) | nine bad guys, one a rival in slot order: `m10bad1` the manual's bandit in a bowler (Jake, 26 Nov), `m10bad2` the bandit as printed (pixel for pixel), `m10bad3`-`m10bad9` **the remake's own** (the same head and body with a top hat, Stetson or sombrero, a handlebar moustache, an outlaw's bandana, an eye patch or stubble); a star where only a battle was seen, the first |
| Selected star | p. 9 (Nasl, "looks funny because it is selected") | Nasl is Mizar with every pixel inside its outline inverted, the outline too (the Finder's selected icon), and its name **bold**: so every `-sel` icon, and the selected star's name |
| Fleet there | p. 10 (Adhara): "Any planet with a dot next to it has at least one fleet there" | `m10fleet`, a 5 x 5 checkerboard, its top left 16 right of the planet's middle and 20 above it (measured) |
| Star names | p. 9 | Geneva 9, their baseline 14 under the picture (Mizar, Nasl) |
| Satellites | p. 8: "it will have a circle around it" | a white circle round the icon (its size is a guess: no figure shows one) |
| Zooms | p. 37: Zoom in / out, ⌘- and ⌘+; "A lot of detail is lost when you zoom out all the way"; 2.0 "added a zoom level between medium and far" (2.0 p. 69) | three: 1.2's far (a dot), medium (icons 16) and near (icons 32), without 1.2's 9 |
| Windows | p. 6: "Spaceward Ho! automatically saves your window configuration" | each window's close box closes it, the Windows menu opens it; kept for the next game (localStorage `ho5.mac10.closed`) |
| Budget Window | pp. 13-15, figure 283 x 128 | "Current Year", "Current Resources:" Money, Metal, "Income Last Turn:" ΔMoney, ΔMetal (the engine's `p.chg`); bars from 150, 100 pixels for 100%, a row of 16 from 19 (Savings, the colonies with home first, Tech), names right-aligned at 146, bars 11 high; the black line at a losing colony's least share (p. 24); "(done)" after the year with several humans (p. 15); a click on "all" shows "some" (p. 15); a click on Tech opens the Tech window, on a star's name selects it, a double click opens its Planet Window (p. 15) |
| Planet Window | pp. 16-17, figure 247 x 113 | name and "(x,y)", "Income:", the bars Trrfmg / Mining / Ships (1.2's bar drawing, which 1.0's figure matches: 18 wide, 9 apart, 50 high) with "100" and "0" and no ticks; Population, Temperature, Gravity, "Metal Est." right-aligned at 242; the list of your fleets there, "Fleet 1", "Fleet 2" (the names the Organize Fleets figure uses) |
| Tech Spending Window | p. 18, figure 245 x 93 | 1.2's window with 1.0's words ("Defense" where 1.2 says Shields) and places: the axis at 96, "100" and "0" beside it, no ticks |
| Report Window | p. 12, figure 352 x 117 | text only, no pictures (1.2's has them); each turn's reports between "Report for new turn starting in 2020." and "End of report for 2020."; a click on a report goes to what it is about (p. 12: "select the name of a planet or fleet"); "Show Report Window" reopens it each turn |
| Help Window | p. 7, figure 174 x 67 | its first words as the figure has them; then the hover help of whatever the pointer is over (the remake's `HOHELP`), and for a star on the map the manual's own sentence for its kind; while it is open the remake's tooltip stays hidden |
| Windows menu | p. 7 | Budget, Planet, Fleet, Tech Spending, Report and Help Window, each ticked while open; Hide Floating Windows ⌘W. ~~Fleet Window is dimmed: the manual names it and shows nothing of it~~ (16 Dec 2026: it opens the remake's guess at it, "Not built" below) |
| Options menu | p. 38 | as the figure: Turn Always Done and I'll Update Turns dimmed (network play; the latter ticked); Show Report Window, Spending Warnings, Always Review Battles, Announce Events work; Scouts in New Fleets works with the 1.0 rules (dimmed with others); Graphic Battles switches between the battle window and the text alone (pp. 31, 40); Spend On New Stars works with the 1.0 rules; Sound |
| Ships, Galaxy menus | pp. 20-30, 36-37 | the commands the manual names: Build Ships…, Organize Fleets…, Create New Ship Type, List Ship Types…, Scrap Current Fleet; Review Battle at this Star, Compare Players…, Zoom In, Zoom Out. Their order isn't shown anywhere |
| Ship Building Queue | p. 21, figure 465 x 305 | "Ship Building Queue For <star>", Loop Queue (with the 1.0 rules: a ship built goes back on the queue's end; dimmed with the others), Type / Cost / % Done with a row a ship, "$2746(P)" or "$95053(D)" for the first of a type never built (p. 30, "Development Cost"), "0%" on the first; Avail. Types, the first chosen when it opens (a guess: the figure shows one chosen, and Add live); Delete (dimmed until a ship in the queue is chosen, as in the figure), Add, Done, Cancel; Done and Cancel are the dialog's first items, as a Mac dialog's are. The ruleset's queue holds (1.2's has three slots: a fourth type beeps) A cost too wide for its place (six digits, "$217751(D)") moves the Cost column left until it ends 4 pixels before "0%" (31 Dec 2026; the figure's five-digit costs stay where they are, and nothing shows how 1.0 drew a wider one) |
| Organize Fleets | p. 23, figure 431 x 281 ("works a lot like the Font/DA Mover") | two lists of a fleet's ships under pop-ups of the fleets at the star; ">> 1 >>" and ">> 10 >>" (pointing from the side chosen); New, Delete (for an empty new fleet), Done. What may join what is the ruleset's (`HO.canMerge`: 1.0's fleets hold anything; 1.2's one design, so a mixed move beeps there) |
| Compare Players | pp. 36-37, figure 460 x 281 | "Item" / "Rank": the five technologies, stars, income, ship power with "1st (tied)" and so on, the time limit, "There are currently N players in the game" (players out not counted, p. 36) |
| Dialog frame | pp. 21-37 | a 1-pixel black line, 2 white, 2 black, no title bar |
| Title | the cover | the manual's cover from the 300 dpi scan, 384 wide in 1 bit, its black and white levelled so only the picture's shading is dithered (1.0's own start-up picture isn't known) |
| Create New Galaxy | p. 34, figure 501 x 299 | over the remake's New Game form with the 1.0 rules: three scroll bars (humans 1-10, computers 0-10, stars 32-109), Map Style, Game Speed, Comp. Skill, Turn Length (only Never: the remake has no clock for the others, and 2.0 dropped them, "since we couldn't adjust for people with different clock settings"), Create and Cancel; the remake's own choices under "More…" |

## The 1.0 rules (`js/rules-10.js`, a reconstruction)

1.0 can't be decompiled, so its ruleset is 1.2's (DOS 2.0's engine; 1.2 is a pre-release of 2.0) with what the manuals say changed,
each labelled in the code: **MANUAL** (the 1.0 manual), **2.0 MANUAL** (2.0's, mostly its "Changes From Version 1", p. 69), **FITTED** (a
number worked out from a 1.0 figure and checked against something else), **GUESS**. The hooks it needs in `js/rules-dos.js` and
`js/ai-12.js` default to what they did before: every other ruleset's digest is unchanged (12, dos, mac20, original, 301, 405, mac405).

| 1.0 | Label | How |
|---|---|---|
| New Galaxy: 1-10 people (the remake: 8 on one computer), 0-10 computers, 32-109 stars, Spiral / Circle / Random, Normal / Fast, Dumb / Average / Smart; defaults the figure's (4 computers, 60 stars, Circle, Normal), but Average computers where the figure has Dumb (Jake's choice, 27 Nov: Dumb ones start like Experts and barely play) | MANUAL pp. 33-35 | `fixOptions`; `opts.starCount` in rules-dos `makeGalaxy` |
| **Normal was the old "slow" game**: a colony's income ln(√people) x people / **100** where 2.0 has / 76 | FITTED | 1.0's home of 501,053 people makes **$20,364** (the figure, p. 17: **$20,370**; "about $20,000", p. 24; 2.0's "about $30,000"). **Checked:** with 100 a fully grown, terraformed colony stops paying at **2.07x** the home's gravity; the 1.0 manual says **2.0 G / 0.5 G** (pp. 8, 23, 42). 2.0's 76 gives 2.53x, and the 2.0 manual says 2.5 G / 0.4 G. Two figures, one number. (`rs.incomeDiv`, `rs.grLimit`) |
| The colony upkeep's base, $7,500 | MANUAL p. 24 (and 2.0 p. 21) | 2.0's, unchanged |
| **Fast**: income / 62.5 (a home makes about $40,000, so 2.0's $30,000 sits midway, "between the old slow and fast speeds"); its never-profitable line 2.88x; home planets 20,000 metal | GUESS, from MANUAL "five or more planets" at $7,500 (p. 35), "more metal" (p. 34), 2.0 p. 69 | `incomeDiv`, `grLimit`, `setupPlayer10` |
| Speed doesn't decide who fires first | 2.0 MANUAL ("we made Speed affect combat", p. 69) | every ship fires at one level, attackers first (GUESS for the order) (`rs.speedlessBattles`) |
| No winner: "keep playing" | MANUAL p. 5 | `rs.noWinner` (the game still ends when every person is out) |
| No interest on savings | GUESS (1.0 never mentions it; 2.0 does, its p. 13) | `rs.noInterest` |
| Linear budget bars, no Lin / Log | 2.0 MANUAL ("We went to a log scale spending window", p. 69); technology bars linear too: GUESS | `barScale` |
| Fleets hold any ships | 2.0 MANUAL ("a fleet can only contain ships of the same type (to reduce file size)", its p. 17; "file size ... reduced by a factor of four", p. 69) | `canMerge10` (satellites apart: GUESS) |
| A scout is a design named "Scout…"; Scouts in New Fleets (on) puts each in its own fleet; fighters join a fleet already holding their type | MANUAL pp. 29, 40 | `fleetFor10`; the Options menu's item works |
| The build queue: a list (twenty rows: GUESS) that can loop | MANUAL p. 21 | `queueSlots`, `rs.loopQueue`, the queue's Loop Queue box |
| Starting designs "Scout v.1", "Fighter v.1", "Colony Ship v.1", "Satellite v.1" | MANUAL (the figure, p. 21) | `defaultDesigns10` (their numbers 2.0's: GUESS) |
| English, °F | MANUAL (72.0°F, p. 17) | `languages: ['en']`, `celsius: false` |
| No messages, no alliances, 10 years a turn | MANUAL pp. 42, 12-14; 2.0 MANUAL ("We added message passing") | features |
| Up to ten players | MANUAL p. 4 | `maxPlayers: 10` |
| The computer players | GUESS: 1.2's (2.0 "rewrote" 1.0's, p. 69), at 1.0's rates (`rs.grLimit` in `js/ai-12.js`); since 31 Dec 2026 (Jake) they judge their income on 1.2's scale (x 100 / 76; Fast x 62.5 / 76), as 1.2's count of the colonies they can afford is against a fixed $30,000 and at 1.0's rate they never colonized (`tools/test.js 10`: 1 star in 276 turns before, 32 and 124 battles after) | `ai: '10'`, `AI10` in `js/rules-10.js` |
| Technology costs, ship prices, research | GUESS: 2.0's (2.0 changed "the cost of the Technologies", p. 69, without saying how; the figure's prices don't all fit 2.0's formula) | unchanged |
| Start: $30,000, 5,000 metal, 500,000 people, tech 6/2/2/2/0, budget 85 % home / 15 % Tech | MANUAL for the people, tech and budget (pp. 15, 17, 18); GUESS for the money and metal (the figure's 5,916 metal in 2020 fits 5,000) | 2.0's Normal |
| A planet's growth | consistent with the figure (500,000 to 501,053 in two turns: 2.0's growth gives about 501,050) | 2.0's |
| The welcome: "Spaceward Ho! Version 1.0 by Peter Commons." | GUESS (1.2's, with 1.0's number) | `welcome` |

Not in the rules: Turn Length's clock, joining a game until two turns have passed (the remake's people all start together), Spend On New
Stars as a choice (1.2's automatic share is always on). (Graphic Battles is the skin's: below.)

**The 1.0.1 patch's battle fix** (14 Dec 2026, Jake): its battles are 1.2's, so a colony defended by ships of all 20 designs makes a
21st group and loses its ships and itself without a shot (`CalcOneGroup`, `docs/fixes.md`, Mac 1.2's `groups21`); the patch takes 1.2's
fix, and the patch line in New Game says so.

**The End Turn button** is the 1.0.1 patch's (fix `endTurnButton`, `js/rules-10.js`; Jake, 3 December 2026): the 1.0 manual names no
way to end a turn, and its Star Map figure (p. 9) has a star where 1.2's button sits, so unpatched 1.0 has none and File > End Turn ends
the turn. Patched, 1.2's picture at 1.2's place (the map's top left, 3 and 2 pixels in) with 1.2's click. 1.2's is invisible in the System
6 look (a colour picture a Mac Plus can't draw: `docs/12-findings.md`); 1.0.1's shows in every look (`endTurnShown`, `endTurnUnseenOn:
null`, `js/skins/mac10/ten.js`).

## Display audit (3 December 2026)

`docs/display/mac10.json` (`node tools/display-audit.js mac10`): each of the manual's statements about the screen, 58 in all, against the
skin. Fixed then (452d1b79): a double click on a star opens its Planet Window (p. 15), a click on a report opens the Planet Window too
(p. 12), Spending Warnings switches the End Turn question (p. 38), Spend On New Stars works with the 1.0 rules (p. 40), and the battle
window says "You were destroyed immediately." (p. 11). The four left for Jake were settled with him the same day (3f6fe7a4): no copy of
1.0 survives, so the manual's words are built as an interpretation, marked so in the audit. No gaps.
- **The colonizing report** (p. 24): the manual's sentence, "Sixth Fleet has just colonized Sol. The population there is now 10.", with
  the fleet's name and the colony's population (js/rules-10.js `colonizedText10`).
- **Create New Ship Type** (pp. 24, 28-29): 1.0's own (`createType10`): a scroll bar a quality up to the current tech level, a Colony
  Ship box, no classes; no Speed or Range makes a satellite, a name beginning "Scout" a scout. The layout is the remake's.
- **Graphic Battles** (pp. 31, 40): a battle reviewed always puts a full text report in the Report Window (`battleText10`); with the item
  off, that is all. A lost battle's last round is left out ("your ships were destroyed before they could send in a final report", p. 31).
- **Zoom's keys** (p. 37): the manual says Zoom In ⌘-, Zoom Out ⌘+, the reverse of every later Mac program; the skin keeps the later
  keys (Jake: the manual most likely has them crossed).

## The manual on the site

The 1.0 manual itself is in the Help menu for 1.0 games (`assets/manuals/1.0/`, English only; `HOMANUALS['10']` in `js/help.js`). It is
Jake's own copy, bought from PC Games Vault (pcgamesvault.com) and scanned by him at 300 dpi; the text is the transcription that came
with the scans, the figures cut from the 300 dpi pages (`tools/manuals/import-1.0.py <scans> <bundle>`, then
`python3 tools/manuals/build-manuals.py 1.0`). The 1.0 rules' hover help (`HOHELP_RULES['10']`, what the Help Window shows) quotes it
for the Budget, Tech Spending and Planet Windows and for moving fleets; the rest is 1.2's.

## Not built

- ~~**The Fleet Window** (named on p. 7, never shown)~~ **Built 16 Dec 2026, a guess** (`fleet10` in `js/skins/mac10/ten.js`). What it rests
  on: 2.0's manual, "Changes From Version 1": "We incorporated the planet, budget, and fleet windows into the map window and moved them to
  the left", so its successor is 1.2's and 2.0's fleet pane; and 1.0's Planet Window already lists the fleets at a star by name (p. 17). So
  it shows the fleet selected there: "Fleet 1" (the Planet Window's name for it), 1.2's lines for it (DrawSelectedFleetInfo: "Stationed
  at:" or the trip, "Fuel: %d/%d", "Speed: %d", "Scrap: %s" or Full / Empty), and a list box of its ships, a row of 12 a design in 1.2's
  words ("2 Scout 9 (1/1) Scouts"), with a scroll bar. 247 wide, under the Planet Window, open at first; the Windows menu's Fleet Window
  opens and closes it, and it moves and stays put as the others do. Not done: the Report Window's "select ... fleet and open the ...
  fleet window" (p. 12), as the reports carry no fleet.
- ~~**The start-up dialog**~~ **Built 16 Dec 2026, a guess** (`page` in `js/skins/mac10/ten.js`, `.start10` in `js/skins/mac10/style.css`).
  The manual says only "When Spaceward Ho! starts, you'll be given a dialog which lets you start a new game or resume a saved one. Select
  'New Game.'" (p. 6). Built after 2.0's start-up window (DLOG 1201, `js/skins/mac2/ui.js`): the manual's cover in the dialog frame, no
  title, the buttons inside it: "Open Game" (2.0's word; 1.0's for resuming isn't known) when there is a game to open, "New Game" (the
  manual's) the default, then the remake's own. (Alerts: built from the manual's words, above.)
- ~~**A window's position**~~ **Built 16 Dec 2026**: 1.0's windows floated where the player put them. They still open in a column
  beside the map, the Report Window under it, but each moves by its title bar and is kept where it was put (for the signed-in
  account, else this browser): `winDrag` in `js/skins/classic/ui.js`, called by `windoid` in `js/skins/mac10/ten.js`.
- **°F with the 1.2 rules**: they show °C (the French edition did); the 1.0 rules show °F.

## Later rulesets in the 1.0 skin (27 November 2026)

Any ruleset can be played in this skin. What 1.0 never had, it draws as follows.

**Made for it (the remake's own, in 1.0's style: `tools/skins/mac10_icons.py`):**
- **Rivals: 19 bad guys and 19 bad gals**, enough for twenty-player games (2.0 on). Each rival keeps one by its place among the rivals,
  the manual's bandit first; a woman (later rulesets have them) gets a bad gal: the same hats and head with long hair. Nine hats (the
  manual's flat one, Jake's bowler, top hat, Stetson, sombrero, beret, newsboy cap, head scarf, the manual's hat with a feather) and
  faces (the manual's, a handlebar moustache, an outlaw's bandana, an eye patch, stubble, a monocle, a goatee, dark glasses, a scar).
- **Novas** (5.0.5, 3.0.1, 4.0.5): a star turning red (the explored planet with a dashed rim), going nova (rays), and its wreck after.
- **Allies** (3.0.1 on): a white ring over the star's picture (the remake's colour halo doesn't suit a black-and-white screen).
- **Radical research** (5.0.5, the Palm): a sixth bar in the Tech Spending window, narrower so six fit, as the 1.2 skin does.
- **Menus**: a later ruleset's own items (battle stance, Arrive late, Evacuate, its preferences) at the foot of 1.0's Ships, Galaxy and
  Options menus, shown only when the ruleset has them; 1.2's commands that 1.0 lacks (Set Battle Speed, List All Fleets, List All
  Explored Stars, Fix Spending) in the Ho! menu.

**Built from the manual's words (27 November 2026; the look of each is the remake's, as no figure shows it):**
- **Announcements as alerts.** "Announce Events: Will inform you with dialogs about the most important events (besides battles) ...
  like technology advances, new planets" (p. 39): a turn's technology advances, new colonies, colonies made profitable or lost,
  eliminations, novas and the win come as alerts in 1.0's dialog frame (Chicago, OK as the default button, the screen not dimmed);
  every other report goes straight to the Report Window, with no report bubble (1.2's). Announce Events off: no alerts at all. Which
  reports count as "most important" is the remake's reading of the manual's examples.
- **Battles as text:** see "Display audit" above (Graphic Battles, 3 Dec).
- **You Won / You Lost** (later rulesets; 1.0 named no winner) in the same alert.
- **Interest** in the Budget window under a later economy (2.0 on), a line under ΔMetal. (3.0.1's and 4.0.5's Ship Savings are their
  money: the Money line.)

**Drawn for it, 17 December 2026 (the remake's own, in the manual's manner; no figure shows any of them):**
- **The ship pictures** (`tools/skins/mac10_ships.py`, `m10ship-*.png`): one 32 x 32 one-bit icon a class, drawn as the manual's map
  pictures are (a white body with black lines and 50% dither, a black outline, a white rim outside it, so each reads on the black map and
  on a white list). The planets wear cowboy hats, so the ships are the frontier's: a Scout a lone rider's rocket with a pennant, a Fighter
  a six-shooter with a rocket's flame, a Colony Ship a covered wagon, a Satellite a small moon in a lasso, a Tanker a water barrel, a
  Dreadnought a river steamboat, a Biological a tumbleweed, a Decoy a saloon's false front on a prop. One picture a class, whatever the
  design's levels (1.2's pictures are built from them). Every window that asks for a ship's picture takes them (the skin's
  `shipPic`; seen in List Ship Types).
- **The battle window** (`battle10`): with Graphic Battles on, in an English game, under any ruleset. "Graphic battles are not meant to
  show realistically how the battle went -- just what happened" (p. 31), so it shows just that: 1.0's dialog frame, "Battle at Sol in
  2040" in Chicago at the top as the Ship Building Queue's title is, the round at the right; the fight on the Star Map's black, each side
  under its star's picture (yours the cowboy hat, a rival's his bad guy) and its name, a row a group: the design's name and "3 of 5" at
  the outer edge, up to three of its pictures facing the other side (the right-hand side's mirrored). A shot is a dotted line across the
  middle, the target flashes, a ship destroyed bursts and its group thins; a group gone is dithered, a side gone crossed out. A line of
  Geneva under the field says what each shot did ("Round 2: Liz's Storm destroyed your Scout v.1."), and at the end who lost what.
  Skip, and Done (the default). As the text report (p. 31): a battle you lost stops before its last round, "Your ships were destroyed
  before they could send in a final report"; lost in the first, the other side is a "?" and "Enough to annihilate you." The pace is the
  remake's battle speed (1.2's: every shot, or with full animation off a group's last of its turn). In another language 1.2's.
- **The later rulesets' dialogs** (the 1.2 skin's `.remake12` windows: Players and alliances, Give, Send Message, Dip Into Savings,
  Surrender, Auto Play, Preferences, Rank history, the points, Explored Stars): 1.0's double frame with no title bar, the title a line
  of Chicago at the top left inside it, the screen behind not dimmed (`js/skins/mac10/style.css`). Each keeps its close box at the top
  right (1.0's dialogs had none, but not every one of these has a button that closes it: Account, Auto play). Their contents stay 1.2's.
- **Name a Star** (`nameStar10`): 1.2's dialog in 1.0's frame, the cowboy planet where 1.2 had its picture, the ruleset's words, Cancel
  and OK.
- **Armageddon and supernovas** (`beforeCard10`): "Oh No! It's armageddon!" shakes the screen two pixels each way (4.0.5's steps), and a
  star gone supernova inverts the whole screen and back twice, a one-bit Mac's flash; then the map's nova and wreck pictures. Not when
  the browser asks for reduced motion.

- **The players' faces** in those dialogs (Players, Give, Send Message, Surrender, 17 Dec 2026: `installFaces`): the 1.2 skin draws the DOS
  game's icons; here each player is the picture the map gives them, you the cowboy hat, a rival his bad guy or her bad gal (`badOf`). In
  every language, as the map's pictures.
- **The rank picture** (Rank history, the Master Point List, 17 Dec 2026): a sheriff's tin star in one bit (`tools/skins/mac10_ships.py`,
  `m10badge.png`), the same for every rank, in place of the later versions' pictures (`js/skins/mac10/style.css`).
- **Battles with many groups** (17 Dec 2026): five rows a side at full size; more, half-size rows of 20, nine at most, the last gathering
  the rest ("6 more groups, 6 of 6 ships").

**Still 1.2's or the remake's, with no 1.0 look:**
- the rest of the later rulesets' dialogs' insides: 1.0 and 1.2 share System 6's lists, sliders, check boxes and Chicago and Geneva, so
  those are 1.0's too; the words are the remake's or the ruleset's. The Halls of Fame and Shame and the Master Point List are in 1.0's frame
  (looked at under the 4.0.5 rules, empty, 17 Dec). Seen with entries, 17 Dec 2026: Fame, Shame and the Master Point List under the
  4.0.5 (Windows and Mac) and 3.0.1 rules, filled from the test game's own `hall.entry` records (4.0.5's year 126 as that edition writes it), the tin
  star beside the Master list; Radical tech's hand with four programs under the 5.0.5 and 4.0.5 rules (1.2's list box in 1.0's frame,
  the researcher picture 1.2's). Both work; nothing changed;
- the remake's own screens (the hot-seat cover, online play, the title's account).

## Languages

1.0 was English only. ~~Its own windows and dialogs show in an English game; in another language the 1.2 skin's stand in~~ **Since 26 Dec 2026
(Crossover 48) its own windows, panes and dialogs show in every language**, as 1.2's and 2.0.1's looks do (`ALL5` in `js/skins/mac12/ui.js`, on
for this look too; `L10` in `ten.js` for the sentences with a number in them, and `loc()` in its pictures for the rest). No 1.0 was translated,
so the words are the remake's (the block "the Mac 1.0 look's own windows" in `js/ui-text.js`), taking 1.2F's French and DOS 2.0's German where
they have the same thing (Terra, Extraire / Met., and 1.2's shorter title for the Tech Spending Window). Checked with
`tools/windows-survey.js --skins=mac10` in all five languages: the same windows "own" as in English, nothing left in English but the game's
name and words that are the same in that language ("Type", "Start", "Metal"); the German and French screens looked at. The Report Window's text
now stops at its scroll bar (it ran under it, in every language). The map's pictures and the menus are 1.0's in every language.

## Checked (25 November 2026)

- Each window and dialog put beside its figure at the same scale (Playwright, then the figure scaled by 2 / 1.67 beside a 2x screenshot):
  sizes within 2-4 % (the figures' crops include a margin), rows, labels and bars within a pixel or two.
- `tools/real-play.js --skin=mac10,mac12 --rules=12,original --size=phone-l,desktop`: 8 of 8 pass (the 1.2 skin too, whose file this one
  hooks into). Two warnings stay with the 1.2 rules: dragging the Planet Window's Mining and Ships bars "changed nothing" in the tool's
  view: the drag does change the colony's shares (`s.ship`, checked by hand), which the 1.2 rules read back into their own `s.bars` at
  the turn, and that is what the tool compares.
- `tools/ui-lang-audit.js mac10`: all five languages clean. `tools/notes-check.js`: ok. No engine or rules file changed.

## Checked (26 November 2026)

- The icons, the Star Map and the cover re-read from Jake's 300 dpi scans (above); the nine bad guys on a ten-player map (one hat each).
- The 1.0 rules: `node tools/test.js 10` plays a whole game to the 358th turn with no winner; a Normal home makes $20,305 at 500,000
  people, a Fast one $39,988 with 20,000 metal; 32-109 stars and ten players as asked; the starting designs named as the figure.
- Digests unchanged for 12, dos, mac20, original, 301, 405 and mac405; the 1.0 rules' own: 9b106f2c270fafff.
- `tools/real-play.js --skin=mac10,mac12,classic,dos --rules=10,12,original,dos --size=phone-l,desktop`: 31 of 32 passed; the one failure
  (classic / dos / phone-l, "plan-route added no stops") passed when run again, both on this branch and on `main`: a galaxy-dependent flake.
- `tools/ui-lang-audit.js mac10`: clean. `tools/notes-check.js`: ok.
- `tools/human-play.js 10` flags two things 1.2's rules pass: the human researches 6x the computers' mean, and a new colony at a 250
  per-mille share isn't terraformed in three turns. Both are the reconstruction's economy, not breakage: the default computers are the
  figure's Dumb ones, which 2.0's rule starts like Experts (no money or designs), on 1.0's smaller incomes; and a quarter of a
  $20,000 budget is less than a new colony's $7,500 upkeep (the 1.0 manual: "you end up spending $15,000 just keeping your people alive").
  Self-play (`tools/test.js 10`) has the computers researching steadily through a whole game.

## Checked (17 December 2026)

What was drawn that day ("Drawn for it, 17 December 2026" above), each looked at in Playwright screenshots at 1100 x 800:
- The ship pictures at six times their size on black and on white, beside the manual's colony and bandit; List Ship Types with the scout.
- The battle window under the 5.0.5, 4.0.5, 3.0.1 and 1.0 rules (headless turns played until battles were fought, the largest opened):
  mid-shot, and after Skip; a battle the viewer lost with only a colony there (the "final report" line); at 844 x 390 too. Seen 17 Dec 2026, from
  battle records altered by hand: a battle lost in its first round (the "?" side, "Enough to annihilate you.", "You were destroyed
  immediately.") and one with sixteen groups a side, which had overlapped (rows of 11 pixels) and now gathers its rows as above.
- Players, Give, Preferences, Rank history, Your points, Explored Stars and Auto Play in the 1.0 frame; Name a Star (4.0.5's words), its
  Cancel closing it; a supernova report (the page inverted, then back) and "Oh No! It's armageddon!" (the shake, then back), each made by
  putting the report in the queue by hand.
- `tools/real-play.js --skin=mac10,mac12 --rules=10,12,original,405 --size=phone-l,desktop`: 16 of 16 passed. Its warnings for mac10 are the
  ones it gave before these changes (Create New Galaxy's two long labels; no fleet at home under 5.0.5), once the close boxes were kept: hiding
  them where a window had buttons had left Account and Auto play with no close button (run before and after, 17 Dec).
- `tools/display-audit.js mac10 --gaps`: 0 gaps; `tools/ui-lang-audit.js mac10`: all five languages ok; `tools/notes-check.js`: ok. No ruleset changed.
- The 1.2 skin's Name a Star had written "null" above its words (an empty picture item appended as text): fixed in `js/skins/mac12/ui.js`, and
  seen fixed there under the 5.0.5 rules.

## Checked (17 December 2026, later)

- The two battle cases above; the Halls of Fame and Shame and the Master Point List under the 4.0.5 rules (empty); Players, Give, Send
  Message, Surrender and Rank history with the 1.0 faces and the tin star (Playwright screenshots, 1100 x 800).
- `tools/real-play.js --skin=mac10 --rules=405,original --size=desktop`: 2 of 2 passed, with the warnings it gave before 17 Dec;
  `tools/ui-lang-audit.js mac10`: all five languages ok.

## The bars by keys (25 Dec 2026, CROSSOVER 38)

The Budget, Planet and Tech Spending windows' bars, drawn on canvases, can now be reached with Tab and moved with the arrows (a twentieth
of a bar at a press; Page Up and Down scroll the Budget Window's colonies). They are the remake's own, as the 3.0.1 looks' `keyBars301`: a
slider over each bar (`js/skins/mac10/ten.js`, `keys10`), seen only as the ring round the one with the keyboard. A press is handed to the
window's own drag code at the bar's new place, so the share is set by the same rule as a drag. Checked: `tools/menu-keys-check.js
--only='^mac10$'` ok (10 bars); a key test in Chromium moved Range 20 to 38, Savings 0 to 10 and Mining 20 to 32, the keyboard kept each
time, the windows drawn as before (looked at); `tools/real-play.js --skin=mac10 --rules=10 --size=desktop` passed. Not tested: Firefox; a
screen reader.

## The budget bars' drag (26 Dec 2026, Crossover 45)

A drag on the Budget Window's bars went by the page's pointer, in steps of 1 or 2 per mille, and the other bars' share-out (rs.dragShare,
rounding bar by bar) went wrong in such small steps. The bar is 100 pixels for 100% (the manual's figure, p. 13), and the 1990 Mac read the
mouse in whole pixels, so the drag now asks for whole pixels' shares, 10 per mille a pixel (`barPixels: 100` in `js/rules-10.js`, read by
`HO.barDragPm` in `ten.js` and in the classic look; Mac 1.0's rules had taken 1.2's 77 before). Checked with a slow mouse drag of Savings from
7% to 32% in quarter pixels: 152 moves, every share asked for a multiple of 10. (`tools/bar-drag-check.js` does not yet find this look's bar:
its pane is not `canvas.low12`, and the tool counts 77 pixels; on the private repo's CROSSOVER for its owner.)

## The Spending Warnings question (26 Dec 2026, Crossover 51)

The question at End Turn when colonies are left short ("Spending Warnings", p. 38) came in the remake's "Are you sure?" box, with 1.0's words
in it. It now comes in this look's own alert (`ask10` in `ten.js`: `alert10`'s 1.0 dialog frame and Chicago, the size the remake's), with 1.2's
two buttons as ALRT 5060 places them: "Let 'em Die", the default, at the right, "Cancel" to its left. Return lets them die, Escape cancels. The
words are the rules' (`rs.alertWords.spend`: 1.0's rules take 1.2's), or 1.2's for a ruleset with none of its own (DOS 2.0's), as 1.2's and
2.0.1's looks do. **The manual shows neither the box nor its words**, so both are 1.2's, not 1.0's known own. English only, as this look's other
windows; in another language 1.2's box. Full Hoedown's jokes keep the plain box. Seen in Chromium with 1.0's and DOS 2.0's rules (the rules made to
report one colony short); 3.0.1's rules ask nothing in any look (the rules', not this look's).

## "Why?" (26 Dec 2026, Crossover 46)

The remake's "Why?" on a puzzling report and on the Spending Warnings question, a modern convenience (`js/why.js`), as 1.2's look has it: Mac 1.0's
rules are 1.2's, warnings included, so it takes 1.2's answers (`WHY[10]`, `ASK[10]`), and `node tools/why-check.js 10` passes (every "will
come / won't come" and each piece of advice against real turns). The reports pass by unseen into the Report Window here, so the button is at
the end of the report's line there; in the question's alert it is at the bottom left, clear of Cancel and Let 'em Die. The Budget Window draws
the black line, so the answers speak of it (`why: { line: true }`). Seen in Chromium with a starving colony.

## Every ruleset, size and language (1 Jan 2027, Crossover 79)

`tools/look-check.js --skin=mac10` at wide, small and phone in English, at wide in French, German, Turkish and Spanish; the pictures looked at.
Nothing cut off. At phone size (844 x 390) the left column of windows scrolls to the Tech Spending and Help windows (tried). Fixed: the Planet
Window squeezed each name on the right into 62 pixels, so Turkish "Tahmini metâl:" lost its space; a name now has the room up to its figure, and
that Turkish row is "Tah. metâl:". (The German star names, Wobbel for Hobbes and the rest, are the language's planet jokes, which follow the
language by Jake's rule.)

## Keys of the battle and the alerts (30 Dec 2026, Crossovers 65, 66, 70)

No 1.0 program survives, so the Mac's own rule, as 1.2F's code has it (`TIMEDOKMODALFILTER`): in the battle, Return and Enter press the outlined Done
once the battle is over, and Escape and Return do nothing while it plays (the page's Escape had shut the window before the result, and Return pressed
Skip, where the window had put the keyboard). Once it is over Escape closes it, as every window of the page. With modern conveniences Escape, Space and
Return skip, and Space, Return or a click on the battle closes the finished one (not in the half second after the result comes; a held key counts once).
The alerts and the colonies-left-short question: Return presses the outlined button wherever the keyboard is, and with modern conveniences Space does
what Return does (`spaceBox`). The reports go into the Report Window, with no card for a key to take behind a window (Crossover 71 has nothing here).
Tried in the page with and without the conveniences.

## The map's drag and line (26 Dec 2026, Crossover 57)

A fleet's drag and its line are now 1.2F's here too (`DRAG12`, `starLine` in `js/skins/mac12/ui.js`): a drop on empty space keeps the fleet's orders, a press on any star starts the line, the edges scroll, the line and its number are 1.2F's size. **By 1.2's code, not 1.0's**, which isn't here to read; the number is the leg's distance, as 1.2's, where it was the turns (1.0's manual doesn't say). Checked by `tools/drag-check.js --skins=mac10`; `tools/bar-drag-check.js --rules=10 --skins=mac10` finds the Budget Window's bars now and passes (Crossover 55).
