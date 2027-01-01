# Palm OS 1.0.4: status, screen by screen

**Read this first when working on the `palm` skin.** It works like `docs/status-w95.md`: each line is one screen (form) of the
original. A line is done only when the remake matches Jake's captures and **Evidence** says where every part came from. Update the
line in the same commit as the work, so the next session starts here.

**1 Jan 2027: other versions' rules in the Palm look.** Their own commands that the Palm's menus haven't got (Hall of Fame and Shame, Master Point List, Compare players, Report window: Game; Next fleet: Ships; Fix spending: Galaxy) stand at the foot of its menus, not of the Ho! menu (`XTRA_AT`, `js/skins/palm/screen.js`); under the Palm's own rules the menus are as they were. A population too long for its place (the Claude rules' 1,000,000,000) is in the Palm's short form, clear of the metal.

## How a session runs

1. `git pull --no-rebase` in both repos, read **Next** below, take the first open unit.
2. Work the unit; compare with the captures at the Palm's own pixels (below); commit and push after each screen.
3. Tick the unit, move **Next**, push.

Checks before pushing: `node tools/human-play.js palm --turns=10`; `NODE_PATH=$(npm root -g) node tools/real-play.js --skin=palm
--rules=palm` (all five sizes); a classic-page change also `--skin=classic,w95 --rules=original --size=desktop,phone-l`.

## Sources

- Captures (private repo): `audit/palm-5/captures/palm5-jake-shotNNN.png` (Jake's CloudpilotEmu, an m515 on Palm OS 4.1, cropped on a
  Mac: 6 screen pixels to a Palm pixel and one Palm pixel of border round the screen); **`audit/palm-5/captures160/`** the same at the
  Palm's own 160 x 160 (`audit/palm-5/tools/to160.py`, checked on tFRM 1400's push-button frames, top and bottom). Videos:
  `video001-battle.mov` and two more.
- Forms, alerts, string lists: `docs/palm-windows.md` (`tools/extract/palmforms.py`). Menus: MBAR 1000 is the Galaxy form's own (Game,
  Ships, Galaxy, Map: Zoom In 10100, Zoom Out 10101, Center On Star 10103, Find A Star 10105); MBAR 1100 the same without Map.
- Code: `decompiled/palm-5-1.0.4` (private), routine names are Ghidra's FUN_ addresses. `docs/palm-findings.md` has the rules' and
  pictures' readings.
- Pictures: `assets/skins/palm/sprites/` b + number (the best of each family, double density where there is one) and, new, **l +
  number: the low-density picture** where the best is double density (`tools/extract/palm.py`): the 160 x 160 screen draws these at 1x.
- Fonts: **Palm OS 4.1's own** stdFont, boldFont, largeFont, largeBoldFont (NFNT 32000-32003 in the m515's English ROM, private
  `originals/palm-5/Palm-m515-4.1-en.rom`), extracted by `tools/extract/palmfont.py` to `js/skins/palm/romfonts.js`. The FontStruction
  TTFs (`assets/skins/palm/fonts`) differ from them in widths (bold H is 8 in the ROM, 7 in the TTF; bold I) and stay for the page's own
  windows until those are Palm forms.
- Colours: the app's colour table (A5-0x16b6, `FUN_00014418`): entry 21 #9999CC the strip, 6 + player a player's dots (6 #0000CC for
  player 0), 3 #666666 the bars' grid. Palm OS 4's pushed button #330099 (the captures' (37, 22, 139), the palette's 0x59).

## The screen (js/skins/palm/screen.js)

The Galaxy form is drawn on its own 160 x 160 screen, scaled by a whole number (2 and up; below 2x the page keeps its own layout). With modern conveniences on, in a game, the screen takes the whole window at the same scale, any shape (as the DOS skin's frame, Jake 2 Dec 2026): the buttons and year stay at its right edge, the strip at its bottom (as wide as the map), and the map has the rest; the report cards then lie over the map. All
but the map is one 160 x 160 picture drawn pixel by pixel (no smoothing); the map is the page's own map drawn at the Palm's pixels.

## Units

| # | Form | State | Evidence |
|---|------|-------|----------|
| 1 | Galaxy form (tFRM 1400): side buttons, year, strip, map frame | **done** (pixel-exact on capture 012's right column and strip, 016's ships strip) | below |
| 2 | Galaxy map's stars (FUN_000128e8, FUN_000137ac) | **done** (captures 012, 016, 048, 109, 147) | below |
| 3 | $ money form (tFRM 1600): Metal/Savings/Income, Planets/Tech tabs, bars | **done** (captures 013, 062: the tech rows pixel-identical) | below |
| 4 | H Message History (tFRM 2200) | **done** (captures 014, 015, 025, 036, 080, 082) | below |
| 5 | Creation (tFRM 1200) | **done** (captures 010, 202) | below |
| 6 | The menus (MBAR 1000) | **done** (captures 093, 105, 106, 135, 186, 198) | below |
| 6b | Palm alerts (Talt) | **done** (captures 054, 199) | below |
| 6c | Find A Star (tFRM 3800) | **done** (captures 154, 155) | below |
| 7 | Build Ships (1800) | **done** (captures 020, 050, 068, 077) | below |
| 7b | Organize Fleets (2300) | **done** (captures 019, 071) | below |
| 7c | Preferences (3200) | **done** (capture 092: every pixel) | below |
| 7d | Auto Play (1700) | **done** (captures 103, 104: 2 pixels apart) | below |
| 7e | The battle screen (tFRM 2100) | **done** (video001: the boxes and buttons on its pixels) | below |
| 7f | The rest (the remaining menu windows) | done | Dip 099, Rank History 091: 0 px; the others to their captures but the data |

### 1. Galaxy form: what is built and from where

- **Buttons** (tFRM 1400 frames): G (147,1), $ (147,14), H (147,27), B (147,42), F (147,55), E (147,71), and the strip's button at
  (147,146) labelled "I" (`FUN_00035f1c` sets the label; pushed while the strip shows). 12 x 12, square 1-pixel frames sharing edges;
  pushed #330099 with a white label, else white with black; labels in boldFont, centred (12 - width + 1) / 2 in (the captures). Actions
  (`FUN_00034854`): B Build Ships if the selected star is your colony, else Talt 1300 "You don't own ^1!" (Talt 1400 with none
  selected); F Organize Fleets if you have ships there, else Talt 1500; I shows or hides the strip; E ends the turn. $ and H: see 3, 4.
- **Year**: boldFont figures downwards from (154, 94), 9 apart (capture 012).
- **Map**: 143 x 132 at (0, 0), its top corners round (insets 4, 2, 1, 1: the erase with a corner of 7, `FUN_0003ad58`), the bottom
  hidden by the strip's erase. Zoom (`FUN_00035cca`, `FUN_0003a2ac`): 3, 6, 12 tenths of a pixel per tenth of a light year; the remake's
  unit is 2 ly, so 6, 12, 24 pixels a unit. First view (`FUN_000696ba`, `FUN_0003d3f2`): zoom 12, your home selected, the origin 70 - trunc(x10 x 12 / 10), 79 - trunc(y10 x 12 /
  10): your home's box always at (66, 75), its centre (76, 85), as capture 012's Hadar (the clamp, `FUN_0003d354`, doesn't bite there). Pictures: the 1x ones (2201-2207 for a planet: a box under 26 px).
- **Strip** (`FUN_0003b230`): white from y 132; the box (0, 135, 143, 24) in entry 21 (its fill shows a pixel past the frame's
  corners), the frame 0x401 a pixel in at each side. Star (`FUN_0003b4e0`): name bold at (4, 135) cut to fit; your colony's population
  (4, 147) and income (54, 135); an explored star's temperature (108, 135), gravity (108, 147), metal (54, 147) or "no metal"; an
  unexplored star "No Info" at (50, 135); 211 and up on the star's counter "Gone Supernova!" (54, 135); none "No Planet Selected".
  Ships (`FUN_0003c004`): a 9 x 9 dot a fleet at x 4 + 12n, y 137 (ten at most) in the owner's colour, the selected one 7 x 7 in a
  round white frame, its words at (4, 147): `FUN_0004b30c` / `FUN_0004b70c` "one %s (%ld/%ld) %s", "%ld %s (%ld/%ld) %ss" of the most
  costly design (its Weapons/Shields and kind), " +%ld" the others; none "No Ships" / "No Satellites", bold, centred at (4, 141)
  (`FUN_0003c4ca`). A tap on a dot picks the fleet. Which strip: a star picked shows the star, a fleet picked the ships.
- The production bar (`FUN_0003b3ae`): for your colony that can both terraform and mine (colony +2 and +4 not -1), Tbmp 9500 (7 x 22)
  at (4, 136) and a 7 x 2 line in entry 17 (#FF0000) at 136 + trunc(20 x the mining share / 1000); the name (cut to 36) and the
  population then at x 14, the rest in place (`FUN_0003b4e0`). A pen in (2, 134, 11, 26) drags the split (`FUN_0003ab0a`: mining
  clamp(y - 136, 0, 20) x 1000 / 20). Traced: no Palm form names a fleet (the record's +0 is written by nothing); a name a record
  already has is shown in place of the summary (`FUN_0004b30c`).
- The income is the colony's +6, last turn's, stored by the turn (FUN_00054d94: trunc(pop x mult / 76) - trunc(7500 + pop x (100 + H /
  40) / 10000)): the 5.0.5 turn's s.oInc, which the Palm's turn is (the projection only for a colony without one).
- Traced: others' fleets. The record +9 is a byte in the viewer's own map-view record (FUN_0002cfa2); set, every player's fleets at the
  star are listed (FUN_0003c004, FUN_0003ba76), but nothing sets it (only cleared, FUN_00044d76, and saved and loaded). Corrected 24 Dec
  2026: the count and the pick (FUN_0004baaa, FUN_0004bc80) take your allies' fleets in with yours, so those are listed, "Nancy's " before
  the words, as here now (`docs/status-505.md` item 40).

### 2. The map's stars

`drawStarPalm` / `drawFleetsPalm` in screen.js, from FUN_0003ad58 (the loop: a 20 x 20 box at zoom 6 and 12, the map 24 taller with the
strip off), FUN_000128e8 (ring 3101 at -11, -10; the planet, 2201-2207 in a box under 26; 3000 / 2706 / 2708; 2712-2714 32 x 32; another's
hat 2918 + hat (+9) at -2, -4 and the ally's halo at 0, -4; your hat 2901-2908 at 0, -2; above zoom 8 the name white, bold and cut to nine
letters for the selected star, centred 25 below the box; at zoom 3 the 7 x 7 dots, a cross inverted on yours, a line on another's, the
selected one in a round 11 x 11 frame), FUN_000137ac / FUN_00013a08 / FUN_00013c26 / FUN_00013e00 (the markers: ships from the box's right
less the planet's inset plus zoom / 2, 2 above, 8 apart, four at most but at the selected star, "..." past that; satellites from the left,
three; an icon a design, 9 apart, in the owner's colour), and the icons FUN_00014a5c ... FUN_00015aee, read by interpreting their 68k code
(Ghidra's C dropped the fill and centre-pixel calls): pointing right for yours, outline only for a rusty design (more than 3 behind in
both Weapons and Shields, from the first turn's end on), the centre pixel by the fuel used (25 Dec 2026, section 9) and none for an empty colony ship. The Palm's inversion is the palette index XOR 0xFF (capture 109's cross).
Calibrated on capture 012 (Hadar's box at 66, 75 from its name; the colony-ship marker and, on 016, its white selection frame exactly).
The page's dot hit test now prefers a dot right under the pointer before its slop (the markers are 8 apart; a finger's 8 took the next).
Traced and done (FUN_000128e8, FUN_0003c51c, FUN_0003ad58):
- your colony to be evacuated (colony +0x11): a red line (entry 4) through its name, 6 below its top, from 2 before to 2 past it
  (zoom above 8, not on a star gone supernova).
- the zoom-3 dots: unexplored entry 3 (#666666: the captures' grid reads it as (90, 90, 90), as the dots on 109); explored white; an
  owner entry 6 + p (an inverted line on another's, a cross on yours); a nova under way (1-209) red (entry 17) with an inverted X; gone
  (210 and up) nothing. The selected dot's frame: the code's table byte is 0x66 (#00FF99), capture 109 reads (99, 248, 150): kept as
  the capture (0x42).
- your fleets' orders (`palmRoutes`, T.fleetPaths over the stars; the page's routes and in-flight dots off): only your own, no picture
  between stars; a leg is one dash a turn (ceil(distance / the slowest's speed)), each dash's inner ends 4 pixels in, from the stars'
  points (the box's centre; zoom 3 one past the dot's); the first leg only the dashes still to fly, and past the fuel's reach in black
  (traced: +0x92 is the first leg's turns left, -1 for a fleet that can't reach its next stop, which draws the whole leg; +0x7a is
  the distance flown since the last refuel, grown only on arrival, so in flight the fuel is the engine's f.fuel plus the leg it took
  at departure: every dash still to fly is in colour; FUN_0004b950, FUN_00053ac0, FUN_00053702, FUN_0003cc4c); later legs whole. White (entry 5), the selected fleet's #00FF99 (entry
  15) with each leg's distance bold, white on a black round box (x - 2, y - 2, w + 4, 15) off the leg's middle (138 / 134 at most).
  The distances are the same figures (CONFIRMED 16 Dec 2026): the first leg's label is the fleet's +0x8e, written from the path's +0x16 (0x4b9d4) or by `FUN_00032ab2` (0x53b90), the later legs' `FUN_00032ab2` itself (0x3ca24): the game's table of star distances (game +0x220, filled by `FUN_00032ae6` with `FUN_00032be6`: (the larger difference + the smaller / 3 + 9) / 10 in tenths, cut by a quarter, at least 3, for each Armageddon), which is the engine's `distance` (`js/rules-original.js`).
- the map's frame with the strip off: (0, 0, 143, 160) erased black with corner 7; the white frame drawn outside it is clipped away,
  so nothing shows (022, 052, 079), as here.

### 6. The menus

MBAR 1000 with "About Spaceward Ho!…" first, as the captures show (the program adds it). The page's top bar is the Palm's Menu button
(Jake, 2 Dec 2026): "Menu" beside Ho! opens the menu bar inside the screen's top; a mouse resting on the screen's top edge opens it too;
Ctrl or Cmd and the command letter run an item (N, T, B, S, G, D, R, L, E, A, U, +, -, C, F); arrows and Enter move in an open menu.
Drawn as measured on the captures: the bar with its shadow, bold titles from x 9 each 7 past the last, the pushed title #330099 from 4
before to 2 past; items 11 high from y 14, 4 in; separators 5 high, dotted; the command stroke (boldFont 0x16) and letter 20 in from the
right border; a menu its longest item plus 35 (About not counted), at its title less 2, kept on the screen. The same layout is the page's
menu bar below 2x; the remake's other commands are in the Ho! menu.

### 3. The $ money form

- Form tFRM 1600: G (147,1), $ (147,14, pushed), H (147,27), E (147,71); no B, F or I; Planets (37,50,40,12) and Tech (77,50,40,12) push
  buttons (group 5, stdFont); scroll bar 1612 at (145,97,7,60), shown only when the list is longer than the screen; the year as on G.
- The figures (`FUN_00047f54`, positions from its 68k code): "Metal:" (9,2), "Savings:" (2,16), "Income:" (4,30) (tSTL 6001.23-26);
  their figures at (39,2), (36,16), (36,30); their changes at (89,2), (89,16), (89,30) (tSTL 6003.3-7); Savings' figure in the
  negative colour when below 0. Compact figures from 1,000,000 metal, $10,000,000 savings, $100,000,000 income (rs.shortMoney).
- The bars (`FUN_00048e7a`, capture 013): rows on a 13-pixel pitch from y 70, the bar 10 high from x 52 to 141 (a black line at x 51
  from the top), names at x 2 in stdFont; in the budget a black rule under Tech/Savings (y 96 with two rows) and the colonies after it;
  the grey grid (#666666) at the log scale's 100 ... 1,000 per mille. A row's colour (`FUN_0004a522`, a palette byte a row kept at
  control +0x32 by `FUN_0004a4be`): technology rows palette 5 + 6 x (share / 66); in the budget Tech the same, Savings 0x74 + 6 x (share
  / 166), a colony a blend of two RGB tables (A5 globals 0xefec27...) by its terraforming and mining shares, through WinRGBToIndex. The
  locked rows as `barLockedPalm` (docs/palm-findings.md).
- Beside Savings: the interest (player +0x4e, set by the interest routine `FUN_00050ed4`), "( %s%s)" (6003.7): the currency and the
  figure; the remake's `p.oInterest`. Technology rows' names "06| Range" (capture 062).
- Built (`paintMoney`, `moneyRows`): drawn in the screen's picture; the page's own bar controls lie over the drawn bars unseen (T.panel
  places each row's track at the Palm bar's rectangle), so a drag is the page's with the Palm's rules (rs.dragShare, the log scale).
  More colonies than fit (four on a 160 x 160 screen): the list scrolls by the scroll bar 1612 (its arrows' halves) or the wheel; **the
  scroll bar's look is Palm OS's from memory: no capture shows it** (a capture of a $ screen with five or more colonies would settle it).
  Traced and done: a tap on a name (`FUN_00049496`: x under 50 in the list's (2, 70, 135, 85), row (y - 70) / 13 plus the scroll,
  rows 2 on the colonies) selects the colony and goes to the Galaxy form centred on it (zoom 12 with Auto-Zoom); Savings below 0 in
  entry 4 (#FF0000, 0x48198); the colony byte +0x13 (set by `FUN_00054d94` and at founding): 16 the blend, 4 #0000FF when
  terraforming is done (your home), 2 #FF0000 with no metal and gravity over 2.56 times off, 3 #00FF00 with no metal otherwise: what
  `moneyRows`' blend gives. ~~(In Tech, row 5 with a full hand opens the radical projects: LIKELY, not done.)~~ (traced in FUN_00049496 and built: the Radical row with all four programs held opens Radical Research, `js/skins/palm/screen.js` `radFull`; this line had not been updated, 16 Dec 2026.)

### 4. The Message History

`paintHistory` / `historyButtons` / `historyTap` in screen.js, from FUN_0004070c (the form), FUN_00040232 (its buttons), FUN_000412cc
("Research" for message 1126, else "Go See"), FUN_00040c9e (Evacuate for messages 1015 and 1029 about your colony), FUN_0004116c (Battle
Info for 1011, 1036-1038, 1151). Every message of the game, newest numbered 1 (capture 015's "3 of 9": the 2010 header after 2000's six
hints); a year's header (1012) as "Year" in largeBoldFont at (17, 29) and the year in the large digits, NFNT 10003, at (27, 44), entry 7
(pixel-exact on 015); the picture at (6, 16); the words in stdFont from (4, 80), 11 to a line; the buttons as standard round-framed
Palm buttons. The scroll bar 2202 measured on 015 and 080 (arrows, dotted track, a 10-row car at 38 x value / max): up an older
message, down a newer; the keyboard's arrows too. The $ form's scroll bar is drawn the same way now. A new turn's reports go into the
history (G.palmHist, saved with the game); with Jump To History on (Preferences), the turn opens H at its year's header. The page's
report cards are not shown on the Palm screen. The remake's messages are recognised by their English template (js/data.js reports,
report n = message 999 + n), so the buttons need the English text.
Traced and done: button 2207 (FUN_0004070c) for message 1126 is Research only with a full hand (FUN_00041a6a: 4 of the 20 radical
bits, player +0x1e0), else hidden; otherwise Go See when the message names a star (FUN_000290ea) or its number is one of FUN_000419e2's
(1000-1002, 1011, 1036-1038, 1075, 1078, 1086-1099, 1113, 1126, 1159; for one without a star see section 8, Go See).
Traced and done: Go See (FUN_00040232) centres the star at the view's zoom, or at 12 with Enable Auto-Zoom (Preferences 3211, prefs
+0x36d); the Palm keeps 80 messages (FUN_000479e8: with 80 in "ho-messages", the 10 oldest go before the next is added); a tap in
(1, 1)-(141, 158) off a shown button presses 2207, Go See or Research (FUN_00040aee, CtlHitControl), and nothing when it is hidden.

### 5. Creation

Drawn from the form's own resource (js/skins/palm/forms.js, now made by `tools/extract/palmforms.py ... js`, with each control's font)
over the page's New Game window, kept unseen behind: its fields are read and written (o_shape, o_size, o_density, computers, o_iq,
o_cstart, o_years, start, name; the rating) and its Create makes the game. Palm OS parts drawn as 4.1 draws them, measured on capture 010:
the title tab and rule, popup triggers (the arrow at +3, +4, the words at +16), popup lists, the feedback sliders from the ROM's own
bitmaps (Tbmp 13351, 13350: `SLIDER` in screen.js), round-framed buttons, the name's dotted line (a real input laid over it), the shape's
30 x 30 picture (3201-3207) at (2, 29). IQ is the slider + 50 written at (96, 76) (FUN_000384e0). The Palm rules now start the page's form
at the Palm's own defaults (rs.newGameDefaults: 4 computers, Circle, size 20, density 10, IQ 70, 10 years; FUN_0002b274).
Applied (Jake, 3 Dec 2026: the original had them, so this does) as rs.rankLimits, from the rank record (RANK 1000, 25 of 114
bytes), by the rank your master points give (the page's profile): the page's New Game form hides what the rank doesn't allow, so the
Palm's Creation, which lists the page's choices, offers the same. IQ (the
slider + 50) is taken only up to +0x2e (FUN_000384e0, FUN_0003825a); the Bad Guys list runs 1 to +0x2b (FUN_00038e72): ranks 1-2 IQ 100
and 4; 3-6 125, 4; 7-8 150, 4; 9-10 150, 5; 11-12 175, 5; 13-15 175, 6; 16 200, 6; 17-19 200, 7; 20-25 200, 8 (capture 202 offers 1-4).
The rest, matched to each rank's words: +0x2d most years per turn (10; 20 from rank 5, 30 from 10, 50 from 15), +0x2a the lowest home
system offered (4 down to 1; FUN_000392ee lists from it up to Abundant), +0x2c how many of the computers' home systems from Outpost up
("Based on IQ" after them, FUN_00038f5e), +0x30 the number of shapes (Circle, Spiral, Cluster, Ring, then Grid, Random, Hex), +0x31 Best Buddies (rank 22).
The Best Buddies check box 1219 (86, 92, 70 x 12) shows from rank 22, Desperado (+0x31, FUN_000390fa; "play against best-buddy
computers"), its value the new-game flags' 0x20 (FUN_0003825a): the page's "Computers are best buddies" (5.0.5's afterSetup). The
captures, below rank 22, don't show it. MBAR 1300 has no Edit menu: one menu, Game (About Spaceward Ho!…, Rank History…,
Preferences…), as here; MBAR 1100's Edit menu is used by no form. The Graffiti state indicator (at (52, 2) on 1200) shows only while a
shift is on (LIKELY): the remake has no Graffiti, so it is not drawn.

### 6b. Alerts

`palmAlert(id, args, done)` draws a Talt (js/skins/palm/forms.js alerts) as Palm OS 4.1 does, measured on captures 054 and 199: at the
foot, 49 + 11 x lines high; the title bar #330099 14 high with round top corners and the title bold, white, centred; a 2-pixel frame
with round bottom corners; the icon from the ROM (Tbmp 10004-10007, now in sprites as os10004-os10007 by `tools/extract/palmrom.py`,
which also saves the slider's 13350 / 13351) at (10, top + 21); the message bold from (34, top + 21), 120 wide, 11 to a line; buttons
36 wide (or the words' plus 6) from x 7, 6 apart, at the foot less 19. Used for Talt 1300, 1400, 1500 (B, F, the menus) and 2100 (New
Game during a game). Enter is the first button, Escape the last. The page's other alerts (the remake's own) are still its box.
The pushed B (or F) while its alert shows (FUN_00034854: FrmSetControlValue 0 and the full redraw only after FrmAlert returns): B
stays pushed and G let go (one push-button group) until the alert closes; capture 054's button column, 0 pixels apart.

### 6d. Tips (the help "i")

`palmHelp(id)` / `drawTips`: FrmHelp's Tips, Palm OS 4.1's form 10400 (read in the m505 ROM), capture 114 6 pixels apart (and the navy's
shade): the modal frame, "Tips" bold, the help string bold from (7, 17), 146 wide, 11 lines of 11; Done at (7, 141); the arrows at
(140, 139) and (140, 147), grey-dotted when that way can't scroll (an arrow scrolls a page less a line, FrmHelpScroll's FldScrollField(visible lines - 1),
and repeats while held, a repeating button: at the press, 21 ticks later, then each tick; read in the m505 ROM; the keyboard's arrows
and PageUp / PageDown too). The strings are the .prc's tSTR (js/skins/palm/forms.js helps, by tools/extract/palmforms.py). The "i" is a
tFRM's help id: Build Ships 2000, Organize Fleets 2002; Enemies and Allies calls FrmHelp(2005) itself for a tap at x 150 or more, y 12
or less (FUN_000778ba; 2004, the demo's words, in demo mode only). No other form has one (Preferences and Auto Play: help 0).

### 7. Build Ships

`paintBuild` / `buildDown` / `openPalmBuild` (T.window 'build'): the form from tFRM 1800 with every object 2 lower (the form's origin
is y 2), measured on captures 020 and 050: the modal title bar (title bold, centred; the help "i"); the list of your types "[Sa] (2/2)
Stone" (tSTL 1001.41), four rows, its scroll arrows; the class popup (six classes; a class chosen picks the existing type of those
values or a new one with a name of the page's own naming, as 077's "Mercy"); the rows "(06) Rng 0" (your level, the abbreviation bold,
the value, a popup where it can change, its list the values from the top down); the type's name; Allow Debt; C / S (the cost: Dev/Pro
as the first ship's cost : each one's, metal, Cost and Reserves for the count; the service: build capacity left, built, in service);
Max (as many as the money, metal and the debt floor allow), Cancel, Build (the count, as many as can be paid for), the count's arrows.
The rules are the page's own (designLimits, designCost, findOrCreateDesign, buildShips, borrowLimit, yardLeft, rs.maxDesigns).
The Palm forms are dialogs now (role, name; Escape cancels them); real-play taps the form's Build.
The name field (1823) is a real input laid over it (16 characters): FUN_00043754 reads it only at Build, for a new type with a count
over 0: the first 16 characters, those below 32 taken out (signed, so 0x80-0xFF too: FUN_0002a556), trailing spaces and tabs trimmed
(FUN_0002a5a4); it names the type when not empty and not the made-up name. Edits for a type already made are ignored, as there.
Traced and done: the help "i" (the Tips, 6d: tSTR 2000). Dev/Pro (FUN_00044722): the type's stored Dev (+0xe, the first ship's whole
price) : Pro (+0x12); once the type is built (+0x1e over 0) Dev is drawn grey (entry 3, #666666) and every ship costs Pro (0x445d8);
the list is player +0x23c in the order made (FUN_0002b636 appends; nothing sorts it), as the page's designs.

### 7b. Organize Fleets

`paintOrganize` / `organizeDown` / `openPalmOrganize` (T.window 'group', when the ruleset has the Palm's pileMove): the form from tFRM
2300, objects 2 lower, measured on captures 019 and 071 (every pixel the same but the game's own numbers and names): two fleet popups
(your fleets at the star, then "Empty Fleet"; each fleet by its first pile), each over its list of piles ("1 Col (2/2)": the count,
the class's first three letters, Weapons / Shields; the selected one navy); the arrow between them, pointing away from the selected
pile's side, moves the whole pile to the other side's fleet or a new one (rs.pileMove, FUN_0004af48); for the selected pile's fleet R and S
(its shortest range and slowest speed: 25 Dec 2026) and F (its fuel); the pile's C (colonists), Delayed Arrival and Battle Attitude (Normal, Offensive, Defensive:
the pile's stance bits); for its fleet ETA, Scrap (the metal scrapping would give, the ruleset's scrapReturn), To and Final ("n/a"
with no orders); Split and Group All (5.0.5's, FUN_00079ea8 and FUN_00079a18, as the page's window does them); Done (Escape too).
Measured: the popup triggers' labels are 1 left of Creation's (x + 15, not 16); the check box is 8 x 8 at (149, 85).
The Palm forms' way out (Build's Cancel, Organize's Done) is also a real button laid over the drawn one, for the keyboard, screen
readers and real-play; a tap there is the form's own.
The "ships" counter (field 2328, label 2345, arrows 2346 ▶ and 2347 ◀): picking a pile sets the count and its most to the pile's ships
(FUN_0007937a); the arrows step it 1 + the repeats while held, within 0 and the most (FUN_000782fc); at 0 only ▶ shows and no big arrow,
at the most ◀ only (the captures), between both; no pile or both popups on one fleet: none (FUN_00078724). The big arrow moves that many
(FUN_000790ea, FUN_0004af48(src, dst, slot, count): nothing when over the pile; Colony Ships' colonists min(10 x count, the fleet's));
after it both lists are deselected and the counter hidden (FUN_00079204). Typing a count into the field: not here (arrows only).
Traced and done: the help "i" (6d: tSTR 2002); more than three piles: lists 2304 / 2305 are LstSetHeight 3 with no draw function of
the program's (0x78d70-0x78da6), so Palm OS's list arrows scroll them (drawn as Scrap Ship Types', 096; a tap on one scrolls the visible rows less one, 2: Palm OS 4.1's LstHandleEvent,
PrvHandleScrollingIndicators, LstScrollList(visible - 1) on the pen's lift, no repeat; read in the m505 ROM). The Delayed Arrival box is a standard check box, so its tick is Palm OS's (Preferences' from 092: LIKELY the same whatever
the label's font; no capture shows it ticked).

### 7c. Preferences

`paintPrefs` / `prefsDown` / `openPalmPrefs` (the Game menu's Preferences…): tFRM 3200 (its frame at (2, 2): objects 2 right and 2
lower) drawn from js/skins/palm/forms.js, every pixel as capture 092 but the navy's shade: the modal frame and title (the alerts', now
`modalFrame`), Player Sex and its list, the check boxes (Palm OS 4.1's box and check mark, `CHECK_BOX`, taken from capture 092; Organize
Fleets' Delayed Arrival uses them now), Sound, Cancel, OK. What they do is the page's Palm Preferences (rs.prefsWindow 'palm'), opened
unseen and worked by the form: a box ticks its check box, the list sets its select, Cancel and OK press its buttons. The page window's
"Remake options" (modern conveniences, the pointer's explanations, temperatures) are a card beside the screen, or under it, or folded
at the window's foot when there is no room.
Traced: Disable Auto-Off (3212) is hidden at the form's start (FUN_00070938) and never shown. The field 3213 (FUN_00070a86) takes the
controls' place only in demo mode (app vtable +0xd0, or from form 1400 with game +0x4a): a 135 x 90 framed box at (10, 40), bold, tSTL
1001 item 27 ("You are in DEMO mode. To activate this feature, you need to register your copy…"). The remake has no demo mode: neither
is drawn.

### 7d. Auto Play

`paintAutoPlay` / `autoPlayDown` / `openPalmAutoPlay` (the menu's AutoPlay…, Ctrl/⌘ A): tFRM 1700 drawn from forms.js, measured on
captures 103 (off: only the Auto Play box, Cancel, OK) and 104 (on: all of it; 2 pixels apart, under a slider's thumb): the push
buttons (a 12 x 12 square, filled when chosen), the two sliders (0-100, rs.autoPlayRange; "Friendly" at the left, "Dig in" at the
right), "Turn Off When Something Interesting Happens: battles, colonizations, tech level changes, etc." in its four lines. What they do
is the page's 5.0.5 Auto Play window (rs.autoPlayWindow '505'), opened unseen and worked by the form; its "Click through messages
every" has no place on the Palm's form and keeps its value (traced: FUN_0002d078 counts idle events, EvtGetEvent's timeout 70 ticks; at 10 the computer plans your turn with your sliders, at 20
it ends it, each at least 2 seconds; the messages are not shown while it plays; with "Turn Off When…" and anything flagged this turn
(player +0xa0 & 0xff) it turns off, and with Jump To History opens the History, form 2200).
Measured on the way: a modal form's title is centred with the half pixel to the right (Math.ceil: 103, 104, 019, 050); a slider's
thumb is white between its edges on every row (104).
The field 1714 (FUN_00071260): as Preferences' 3213, only in demo mode (check box 1702 hidden then): not drawn here.
The form has no "i" (help 0; captures 103, 104).

### 6c. Find A Star

`findStar` / `drawFind` / `findDown` (the Map menu's Find A Star…, Ctrl/⌘ F): tFRM 3800, a modal form at the screen's foot over the
galaxy form (its frame (2, 100, 156, 58), so the alerts' frame from y 98), measured on captures 154 and 155: every pixel but the map
under the round corners, the insertion point (it blinks on the Palm; drawn steady here) and the Graffiti shift indicator (not drawn).
"Find:" bold, the 12-character field with Palm OS's dotted underline (every other pixel at the field's foot; the grey (143, 143, 143)
as the captures show it, not from the palette), OK bold, Cancel. The field is a real input laid over it, its words drawn in the
Palm's font. Enter is OK, Escape Cancel.
OK (FUN_00070516, FUN_000705ca): the words and each name lowercased (StrToLower), then StrStr: the first star in the list whose name
has them anywhere becomes the selected star and is centred (FUN_0003d3f2); none: the form closes (sndError there; no sound here).
Traced and done: +0x36d is Enable Auto-Zoom (3211: FUN_00070d72, init 0x7088c, OK 0x70e94); a find (0x706fe) sets the zoom to 12 when
it is on, as Go See does, then centres the star and selects it.

### 7e. The battle screen

`openPalmBattle` / `paintBattle` / `battleDown` (T.battleWindow, the Palm's own with modern conveniences too): read in FUN_00030242 …
FUN_00031d5c and the battle engine's FUN_0002144e, and measured on video001 mapped to the Palm's pixels (Jake's battle at Fluxer):
- the modal frame, the title "%s in %ld" (FUN_00031910); the battle in a black 156 x 144 window at the form's (0, 12), words white
- the groups from the ruleset's panel (rs.battlePanel: the viewer's side left at x 1, the other at x 90, 35 apart, 4 rows; the
  arrows scroll once it is over): each a 65 x 26 picture on black (the ship at the Palm's density: special pictures or engine, hull,
  nose 20 apart; the planet 6009), the right column mirrored, Tbmp 3500's hatch over the rightmost damage % (all of it when dead)
- the names view (first, and with Info): "+name" / "-name" (the luck) centred in 65 under the picture, the hat at (20, 1): yours 2901,
  another's 2918 + hat (+9 a woman); the words view: the panel's words centred in 77 (the right column's 12 to the left)
- "Round N" in a white box framed #330066 (2 pixels) centred on the form's (77, 66), 0.8 s for the first, 0.25 s for the others
  (on video001's pixels); a shot: a red line from x 66 to 90 (or back) between the groups' y + 13, a quarter at a time, 4 steps of
  50 ms, only for a group's last shot or a kill; a kill: Tbmp 5000-5002 over the target, 80 ms each
- the end: the box with 9036 (won) or 9037 (lost) and tSTL 6001.54-59's words (you or your best buddy; won, lost, lost in the first
  round) on video001's pixels; Info and OK (white, round corners 2, 1: on the video's pixels); Info goes result, words, names;
  OK closes. A tap while it plays goes straight to the end, as FUN_00031c8c's pen check.
A shot's ends (FUN_000314ec): the group's y less the scroll; above the window (80, 0), below it (80, 140), else (66 or 90, y + 13);
both ends above or both below: no line. A planet's hatch (FUN_00030768): 0% with the people as the count, so FUN_00030a80 hatches all
of it once they are 0, else none. The waits (FUN_00031982, vtable +0xbc) busy-wait on TimGetTicks to n + 5: 80, 25 and 5 ticks;
taken at 100 a second (Palm OS 4.1's SysTicksPerSecond returns 100, and its timer runs at 100 Hz: m505 and m515 ROMs),
so 0.85, 0.30 and 0.10 seconds.

### 7f. The other menu windows, drawn from their tFRM

`pdPaint` / `pdDown` / `pdOpen` and the bindings `PDF`: one engine draws a form from its tFRM as Palm OS draws its objects (labels in
their font, fields, buttons, popup triggers with the arrow at x + 3 and the words at x + 15, sliders, push buttons, check boxes, lists,
bitmaps; a popup trigger's list only when tapped) over the page's own window for that command, opened unseen. Each binding names which
of the page window's controls each object works, so the rules stay the page's. A form at the screen's foot is drawn over the galaxy.
Escape closes an open popup list, then the form (Cancel).
- Dip Into Savings (tFRM 2000): capture 099, 0 pixels apart. The slider is the page's 5.0.5 window's (0-30%).
- Give Money/Metal (tFRM 2500): capture 100, apart only where the game differs (the recipient, the amounts). The amounts beside
  "Money:" and "Metal:" at x 52 (measured), each slider's ends under it (0 left, what you have right, bold).
- Send Message (tFRM 2600) and Surrender (tFRM 2700): at the screen's foot; no capture, drawn from the tFRM alone: marked i
  (`palm-send-message`, `palm-surrender`; docs/missing-screenshots.md).
These four go through the page's skin hooks (T.window 'dip', 'give', 'chat', 'surrender'), so every way in opens the Palm's form; the
page's own checks run first (a toast in place of the window, as before).
The rest draw from the page's data with no page window ('own'), each read in its code (a second research agent, offsets from the asm):
- Rank History (tFRM 2800; 0x75576-0x759c4): capture 091, 0 pixels apart. The rank (2807, bold), Total Master Points (2805), MPs Needed
  (2806: the next rank's points less yours, 0 at the last); the list: "^0z ^2r ^4r" ("30 Nov 2026") and the rank 75 further, 6 rows.
  The page keeps no day for each rank: here the day the wins' points first reached it, the first rank's the day this skin first ran
  (localStorage ho5.palm.since). Field 2811 is the demo-mode box only (hidden, as on 091).
- Scrap Ship Types (tFRM 2400; 0x73cdc-0x74054): capture 096, apart only in the data. "{%3ld} [%s] (%ld/%ld) %s" (1001.69's inline copy:
  the ships of the type, the class's two letters, W/S, the name); a type marked to scrap is bold, nothing else; a tap toggles it (the
  page's flagScrapDesign); the list's ▼ as 096 shows it (2 down in the last row, its stem 3).
- Radical Research (tFRM 3000; 0x75dba-0x75ff0): captures 026, 168, apart only in the programs and the pictures' colour depth. The hand's
  first four by number in the slots 3001/3006, 3002/3007, 3004/3009, 3003/3008 (y 16, 42, 68, 94); the graphic push buttons 8010 / 8011
  (picked), framed as a text push button (the captures); "Don't Cancel Any Programs" picked at first; OK cancels the one picked.
- Game Over (tFRM 3400; 0x71d66): captures 180, 209, apart only in the pictures' colour depth (T.youWonLayout). Field 3404 with the words,
  9403 (won) or 9404 (lost) at (2, 42). The demo layout (9036 / 9037, 3405) is not drawn.
- Congratulation! (tFRM 2900; 0x75a9c-0x75c40): captured 24 Dec 2026, below. The rank's name (2906, bold and to the right), "You have earned the ability to %s." (2907, when the
  rank has words), the star's name (2901, 11 characters, a real input laid over it); Cool! keeps it (the page's keepStar) or gives the
  alert when it is taken (6004.9); Nevermind closes. It opens once a won Game Over closes
  (T.window 'rank'); the page's Name a Star window after it is this form's own field, so it isn't opened.
- Enemies and Allies (tFRM 3100; 0x7606e-0x778ba): captures 087, 088, apart only in the players. 37 a player, 3 to a page; the living by
  score, then the dead (last out first); the picture (you 2901 / 2905, another 2918 + hat (+9), 3300 over the dead), the name bold (11
  characters, cut to 52, 32 beside 3301 / 3302 with the ellipsis), the popup at 92 (Myself; Buddies / Only Ally; Buddy! or Buddy? /
  Allies / Go to War; Ally! or Ally? / Enemy: the page's setPact), "Start: %s" with the code's own names (Backwards, not tSTL 6300's
  Backward) at 12 (39 for a computer), then "IQ: %ld" or, for you and best buddies, the home's gravity and temperature against yours.
  The scroll bar 3101's car is sized to the page ((h - 12) x 3 / (players), on 087, 088); the "i" 1 left of Organize's (087). The
  player's start level is now kept on the player (engine: p.start).
- List All (tFRM 3600; 0x72006-0x7340e): captures 094, 098, apart only in the data. Fleets: the name (FUN_0004b30c), Fuel and People
  (People 11 right sorting by Fuel), the orders (Orbitting / Leaving … for … via … / OTW to … via …); stars (explored): the planet by
  gravity and the owner's hat, the name, Qual, Grv, Tmp, Met, Yr (the right column 11 right sorting by Grv or Met); the sort's cells bold
  and cut with the ellipsis; Sort By's popups; a star's tap picks and centres it (row (y - 18) / 48, the program's sum).
Traced and done: List All's Qual is 5.0.5's starRating (FUN_00033f00: the same limits, floors and metal bonus; -1 unexplored), printed
q / 2 and (q mod 2) x 5 (FUN_00072b64); a fleet is named after the pile with the most count x attack (type +0x1a, FUN_0004ce40: the
page's designCost att; the first on a tie); the sorts start at Quality for stars and Name for fleets (A5-0xf16 = 2, -0xf15 = 7);
Enemies and Allies' "i" (6d). The "Only Ally" rule (FUN_0007723c, 0x77352): a best buddy's popup has Only Ally when that player is a
computer or the new-game flags' 0x10 (the humans start as best buddies, FUN_000232e6) is off. The Palm has one human (rules-palm
maxPlayers), so it is always offered there; the remake's hot seat (its own) doesn't start humans allied, so it is offered here too.
Game +0x3e is the number of computers (players are kept humans first). Not drawn: the New Game Wizard (tFRM 4000): the code opens it only in demo mode (prefs +0x32d, its Register
hidden), so, as the demo boxes, not drawn.

### 8. The display audit (Dec 2026)

Every routine of the program (1,041, decompiled/palm-5-1.0.4/index.tsv in the private sources) has a row in docs/display/palm5.json
(`node tools/display-audit.js palm5`): those that call a Palm OS display trap, directly or through the routines they call
(audit/palm-5/tools/disp5p.py), were read against the remake, segment by segment; the rest reach no display trap. None is open: built
rows name their commits; three gaps stay, each with its reason (the Palm's system sounds, two rows; the start-up's busy lines). The two
readings left for the device were checked on the emulator on 16 Dec 2026 (CloudpilotEmu 2.3.0 with the Palm OS 4.1 m515 ROM, set up in
the private sources' `emulators/palm-cloudpilot/`; the game
registered so Auto Play could grow six colonies): the recentre at the Galaxy form's close (FUN_00035fc6) never came, through G / $ / H,
Build's Cancel, or Home and a relaunch, so the remake, which keeps the view, matches; the $ list's scroll at open (FUN_000489f2) did, and
is built (3b2c6360), with three looks the same screens showed (see the $ line below). What
it found and what was built:

- **Alerts.** The program's questions and notes are Palm alerts (CMiscUtilsPalm: FUN_0002c474 / FUN_0002c4e0 Talt 2400, OK / Cancel;
  FUN_0002c438 / FUN_0002c4b0 Talt 2300, OK; the words tSTL 6004 or the caller's). The page's confirm box and alert box are now those
  (T.confirm, T.alertBox); a question with the page's own button words keeps the page's box. Alerts come one at a time (a queue).
- **Armageddon** (tFRM 3300; FUN_00071acc, FUN_00071bc0, FUN_00071cd6; no capture: the i): the words (tSTL 1001.78), the picture
  9401 / 9402 swapped at once by On / Off, Cancel, OK; on: Talt 2400 with 6004.3 (Cancel keeps it off); off: Talt 2300 with 6004.4.
- **The splash and About** (tFRM 1100; FUN_0007a482, FUN_0007a7b2, FUN_0007a8ae; no capture: the i): Tbmp 1007, the version (tver
  1000, "1.0.4") bold at (5, 100), the two © labels, OK; once a page load at the start (OK to the loaded game, or to Creation), and
  from Game > About. A modal form with no title draws only its frame, 2 pixels outside its bounds (bareFrame). Not shown: the
  "registered to" line (the Palm's registration name; the remake has none), Register (demo only), and " Loading saved game…" (the
  remake loads at once).
  **31 Dec 2026** (Jake, crossover 76): with modern conveniences on, a box on it, "Don’t show at the start", puts the splash away (kept in the browser, `ho5.palm.nosplash`); the same box in Game > About brings it
  back. With them off it always shows and has no box.
- **Surrender** (FUN_00075042, FUN_000750be): Cancel only closes; OK from no one to someone asks Talt 2400 (6004.1), from someone
  to No One tells Talt 2300 (6004.2).
- **Congratulation's** name already kept: Talt 2300 with 6004.9 (FUN_00075c40); the page's length check is gone (the field takes 11).
- **Radical Research** plays no sound (FUN_00075ff0: form 3000's code plays none).
- **The buttons and the year**: $ reads "€" with Money in € (FUN_000687e0: prefs +0x2e6); E reads "A", pushed, while Auto Play runs,
  and a tap on it stops the run (FUN_0006876a, FUN_000682ae; the page's STOP is hidden); a year of five figures starts at y 84
  (FUN_0006854a).
- **Build Ships** (FUN_00042902 ... FUN_00044722): the two rules in the form's window (row 91); the stat rows from x 92; a fixed value at
  the trigger's x + 18 (one figure) or + 13, grey for a Satellite's Range and a Biological's; Max (FUN_00043a7e) puts the five values at
  their tops (the matching type or a new name, the count kept), shown in either view while one can still go up (FUN_00043c02); the
  count within 0 and the most that can be paid, ◀ shown above 0 and ▶ below the most, both repeating while held with a growing step
  (FUN_000425b6); a type marked to scrap struck through in the list (0x44c90); the S view at (1, 92), (20, 104), (1, 116), (1, 128) and
  "rusty" bold at (1, 140); "(no cost)" for a Dev of 0; Build: the full assembly lines Talt 2300 (6004.15), 10 or more Scouts or
  Tankers Talt 2400 (6004.35 / 36), then back to the Galaxy always; PageUp / PageDown move the list's selection (FUN_00042890).
- **Rusty** (FUN_0005249e): more than 3 below in both Weapons and Shields (the map's outline ships too; it tested Weapons alone).
- **$**: opens on Planets every time (FUN_00047e04); PageUp / PageDown scroll the colonies a page (FUN_0004a37c); on Tech, a tap on the
  Radical row with all four programs held opens Radical Research (FUN_00049496). At open, the list scrolled to put the selected
  colony on the last whole row (FUN_000489f2; the list counts Savings and Tech first); the row past the page drawn cut off at y 155;
  the names and the locked words in FUN_0004a948's colours (grey evacuating, red losing money, else blue; Savings red while dipping),
  the selected name underlined in its own colour; the locked words over the grid on white cells. All seen on the emulator, 16 Dec 2026
  (3b2c6360); the remake had the names black, the selected one blue, and no cut-off row.
- **Names**: the strip names a fleet by its pile of the most count x attack, cut to 39 (FUN_0004b30c); Organize's popups the same, with
  "+" for more than one pile, cut to 17 (FUN_0004b4fc).
- **Evacuate** (History's button, the menu): the questions Talt 2400 and Kansas Talt 2300 (T.alert, T.notice); the Kansas words as
  tSTL 6004.37 (straight apostrophe, the ellipsis); the History button's "Don't Evacuate" with 1001.77's straight apostrophe.
- **Out of the game** (FUN_00036c0e): a player who is out gets Talt 1200 from the Game, Galaxy and Ships commands (Build, Group,
  Dismantle, Cancel Trip, Scrap Types, Review Battle, Evacuate, Dip, Give, Send, Surrender, Auto Play, Play One Turn, Armageddon) and
  from the B and F buttons.
- **The fleet commands' alerts**: no star picked Talt 1400; no fleet Talt 2000; Cancel Trip with no trip Talt 1900. Evacuate: no star
  1400, another's star 1300.
- **Review Battle**: the last battle at the star with the player in it; an ally's battle 6004.16, none 6004.8 (Talt 2300). History's
  Battle Info with no record: 6004.8.
- **A double tap on a star** opens Build only on the player's own colony; elsewhere it does nothing (T.starDbl).
- **The strip** (FUN_0003ba76, FUN_0003c004): a fleet marked by Dismantle Current Fleet gets an inverted X, WinInvertLine corner to
  corner of its dot's box, both ends kept (so one pixel past the box at the right-hand ends; the palette's XOR, so blue goes red and
  the strip's lilac green at the corners). The ships strip's words: the characters that fit (trailing spaces dropped); cut, with a "+",
  the tail from the "+" kept after the ellipsis ("…+3": the space goes), else the last that fits becomes the ellipsis. The satellites'
  words are cut plain.
- **The selected fleet's frame** (FUN_00013e00): satellites too, (x - 4, y - 1, n x 8 + 1, 9) from their markers' box.
- **A route's distance** (FUN_0003cad2): at (mx + 5, my - 5) when dx x dy >= 0, else (mx - 5 - w, my - 5), the middle truncated. No
  capture of a selected fleet's route with its figures yet: read from the code alone.
- **Creation's name** (FUN_000393d6, from Create and Quit both): a name not the stored one, with master points, asks Talt 2400
  "Changing the player's name will reset your rank. Are you sure?" (the string at 0x39566); Cancel puts the stored name back and
  stays; OK clears the rank; the name kept to 15 characters. The remake asks instead (Jake, 3 Dec 2026: no points lost without
  asking), in the alert's look with its own words and centred buttons: Keep (the points go with the new name), Switch (another
  player: the points stay with the old name, "ho5.players", and a name played before gets its own back), Reset (as the Palm) or
  Cancel (as the Palm's). Creation also draws alerts over itself now (it didn't, so the question was never seen), with the icon.
- **Turkish letters the Palm's fonts lack** (Palm OS's Latin set is Windows' 1252): built from the font's own pieces (screen.js
  trGlyph): ı is i without its dot, İ is Ï with one dot, ş / Ş take ç's / Ç's cedilla, ğ / Ğ a breve where š / Š have their caron (Ğ
  squeezed a row as the font squeezes Š). Any other missing letter: its plain letter.
- **Menu and Find from $ and H** (FUN_00068422): the Menu goes to the Galaxy form and opens its menu there; Find's OK goes to the Galaxy.
- **The turn's busy box** (FUN_0002d7c4, FUN_0002d6ec, FUN_0002d758): centred, erased white, Palm OS's dialog frame (0x302) and bold
  words in entry 20 (#330066): " Processing Turn…" at End Turn, held until 2 seconds from its start, then the History (Jump To History)
  or the map. Under Auto Play " Calculating Turn…" stays up while the run goes (the Palm holds it 2 seconds a turn; the page's run goes
  turn after turn). Marked i (`palm-processing-turn`): no capture of it. Not shown: " Creating game…" and " Loading saved game…"
  (FUN_00015d18), there only while the device works; here that work takes no time.
- **The History's picture** (FUN_00013250, the table FUN_000292f8 decoded whole): Tbmp 9000 + the report's entry at (6, 16), 0x21
  for a report not in the table, none for 1012; 1033-1035 the star's planet by gravity against home (FUN_000144b4: 2101 + 0..6) at
  (4, 20); 1037 the other side's hat (FUN_00014670: 2818 + hat, + 9 a woman; 0x19 with no one) at (4, 14); 1085 0x27 + the
  technology; 1003-1007 the new level's figures in ledFont (Palm OS font 6, the ROM's NFNT 10003) at (4, 32), red (winMask then
  winOverlay). The arguments are read back from the report's words (the remake keeps the words, not the numbers). Compared: 080's hat
  and place, 082's newspaper, 036's professor.
- **Past players** (FUN_0002bf90, FUN_0002d4ce): at End Turn in 2000 every player's name not yet among the past players of that sex
  nor in tSTL 6280 / 6281 (letter case aside, FUN_0002a4b4) is kept ("ho5.past.palm" in this browser), and a new game's computers
  draw from those first, then the lists (rs.pastPlayers, opts.pastPlayers, computerIdentity505).
- **Zoom In / Out** (FUN_00035cca): one whole zoom at a time (3 -> 4, 5, 6; 6 -> 7 ... 12, and back), a frame each, then the view as
  before. Each step is the map object's SetZoom, method +0x10 of its table at 0xe7ee84 (`FUN_0003ac80`, read 16 Dec 2026): the origin becomes c - trunc((c - origin) / the old zoom) x the new, c the middle of the view's rectangle, so the middle stays, to the whole number, and the zoom ends where that chain leaves it. Built 16 Dec 2026 (`zoomStep`, `js/skins/palm/screen.js`), the last frame included (it was the page's exact centring); the rectangle is the remake's map. CONFIRMED.
- **Dragging a fleet** (FUN_0003cffa): the planned path's legs as 1-pixel lines, white, red (entry 4) when the path's +0x3a is 0, each leg's distance labelled as the orders' are. +0x3a is the route finder's
  (FUN_0004c22c, read 16 Dec 2026): 0 in the record it builds, 1 when the stars are nearer than 3, the hop is in range or a route through
  stars was found, so 0 is the out-of-reach case (CONFIRMED). With no star under the pen, or the pen back on the fleet's star, the drag
  loop redraws the map and clears both path records: no line at all (CONFIRMED; the remake drew a white line to the pen until
  16 Dec 2026).
  The page's yellow line and its "away · turns" label are gone on the Palm screen.
- **Something interesting** (FUN_0002d68a): after a turn with report 1075, 1076, 1077, 1078, 1106, 1107 or 1129, Auto Play stops, and
  with Jump To History off Talt 2600 (OK, Show: the History).
- **Go See without a star** (FUN_00040232 on 2207 with record +0x14a = -1: FUN_00041604): the credits (1000-1002, 1159) open About;
  1011 and 1036-1038 Battle Info; 1075 / 1078 Game Over lost / won (FUN_00071d66; 1078's FUN_00041348 gives the rank once a game, so
  after the page has given it nothing more opens); the alliance news 1087-1098 Enemies and Allies (FUN_0007606e); 1086 and 1113 set the
  device's screen depth (nothing here). 1099 has Talt 2300 with 6004.28, but its record is made with the star (0x567da, as 1011's at
  0x21ff8: the report maker is given the star loop's index, d3, at 0x567d8), so its +0x14a is the star and Go See takes FUN_00040232's
  other branch: the star selected, the map centred on it (zoom 12 with Auto-Zoom) and the map form opened (CONFIRMED 16 Dec 2026), as here.
- **Build Ships' most** (FUN_0004435a): the least of money, metal and the colony's room left this turn (star +10 - +0xe: the page's
  yardLeft), 0 for a type marked to scrap (+0xc); so the count, ▶ and the Cost / Reserves lines stop where building does.
- **Give, Send, Surrender** (FUN_000370ac, FUN_000371d6, FUN_0003716a, FUN_00036b88): with three gifts given (player +0x1b0) Give gives
  Talt 2300 with 6004.5; with no other player in (+0x36) all three give Talt 2300 with 6004.6 and nothing opens (Surrender too, where
  the page opened it anyway).
- **Creation's menu** (MBAR 1300, FUN_00039980): Game with About Spaceward Ho!… (back to Creation), Rank History… and Preferences…
  (FUN_000399f6, FUN_00039a66, FUN_00039ad0). Preferences is the page's window: Creation's is parked, unseen, while it is up.
- **The battle's arrows** (FUN_00031cca): 2103 / 2104, Tbmp 1171 / 1173 at the screen's (75, 20) / (75, 35), shown once the battle is
  over with 4 rows or more, in views 0 and 1 (their pressed looks 1170 / 1172 are not drawn: a tap scrolls at once); PageUp / PageDown
  scroll a row in any view (0x3db30, FUN_0003057a).
- **Your colony's hat** (FUN_000145ac from FUN_00013580, on the map and in List All): 2901, + 4 a woman, + a step by the star's rating
  (FUN_00033f00, the page's starRating, 0-20): above 15 none, 6-15 one, 2-5 two, 0-1 three, or two when the colony's +6 (the +0x20c table) is above 0:
  its income as the last turn's end left it (FUN_00054d94: what it earns less its upkeep, added to the player's totals; CONFIRMED
  16 Dec 2026, and the remake now reads that stored figure, s.oInc, not today's). List All draws another player's hat at its box's (x - 1, y - 2), (3, y + 8) (FUN_0001360c); capture 098
  shows only your own.
- **The fleet's words in reports** 1021, 1023 and 1025's allies' list (FUN_00053702): the strip's (FUN_0004b30c, FUN_0004b70c:
  "%s (%ld/%ld) %s", "%s %s (%ld/%ld) %s", "%ld %s (%ld/%ld) %ss", " +%ld" for the rest, cut to 39), with the reports' flag: a decoy
  design (+0x24 = 1) reads tSTL 6001 item 2, "Decoy" (item 1 is "one"), where the strip writes its class. Built (js/rules-palm.js
  fleetWordsPalm), and put in each language's order and class words (js/languages.js sayFleet).
- **The screen's place** (a modern convenience): the scale leaves 4 Palm pixels below the screen as well as above, and the screen sits
  midway in the room under the menu bar (Jake, 3 Dec 2026: the setup's buttons touched the window's bottom).

### 9. The small parts no capture showed (25 Dec 2026)

A game made for it (every small part in one save, written by the remake as the Palm's own file) was opened on the running Palm (CloudPilot, the demo) and in the page, and the two screens compared
pixel by pixel; the saves, both sets of shots and the scripts are in the private repo, `audit/palm-5/small-parts-2026-12-25/`. The same now, not a pixel apart, but for names drawn by chance:

- **The map at zoom 3 and 6:** the owners' colours, the unexplored stars', novas, stars gone, colonies being evacuated, a fleet's middle dot (by the fuel it has used), the ring's colour, the selected
  star's place, the view kept inside the galaxy, and what lies under the figures when I is off (a white band there before).
- **Routes:** the dashes past the fuel, in three directions, and each leg's label. **List All:** another player's hat, and the ratings beside it; ~~the order of equal ratings~~ is Palm OS's own `SysQSort`, not in
  the program, so ties can stand in another order than on the Palm (not matched).
- **Organize Fleets:** the lists past three piles, Delayed Arrival, Split and Group All, both sides empty, the attitudes' order. **The $ form's** scroll bar.
- **The battle:** the pictures' offsets, the class in three letters, the scroll arrows, the same battle fought by both.
- **Build Ships:** the lists of values run upwards, from 0 for Range (a type of Range 0 can be made: `rs.designMin`), fourteen at a time with the system's arrows, and open where they were left; the reserves count
  the credit when Allow Debt is ticked; "Build capacity left" is the colony's people less the ships built there this turn, not 9999 at most; a new type isn't "rusty" before the year ends; a type a Radical
  discovery gave costs no development; long names end in "..."; the form opens on the type built last. In French, German and Spanish Cancel and Build grow to hold their words (the original is English only).

From the code only: the Creation form's Best Buddies box (rank 22 and up; FUN_000390fa, control 0x4c3). Not compared: a Palm with a larger screen, the map while it is dragged, the info button of the smaller
windows. The program comes back to the map as it was left when it is opened again; the page begins at home at zoom 12.
Found on the way, in the rules and the saved game: `docs/status-505.md`, item 45.

## Next

Every Palm form of the menus is drawn now (7f), and every gap traced (Dec 2026). The four LIKELY readings left (the Tips' scroll step, the routes' fuel and turns-left fields, Organize's list-arrow taps, the
battle's tick rate) are read now, in the program and the m505 ROM (Dec 2026). The display audit is done (section 8: no row open,
six gaps with their reasons). What is left: the gaps' readings (the two for the device). 5.0.5's New Game window
locks the same choices by rank (its table is the Palm's, value for value) and does so in the remake now, greyed with " (Need more
MPs)"; the Palm, 5.0.5, iOS and Android share one master-point total (docs/original-findings.md 13).

**22 Dec 2026, the emulator's exact frames** (CloudPilot's own 160 x 160 framebuffer, private repo `audit/palm-5/captures-emu-22dec/`):
compared pixel for pixel with the remake, and now the same but for each game's own state: the four menus and Creation's (MBAR 1300, with
its separator; the bar's shadow row under it, the pull-downs' bounds the MBARs' own, the shortcuts' column R - 12 - the widest letter),
About, Send Message and its list, Surrender and its list, Armageddon off and on and its alert, Processing Turn and Calculating Turn,
Auto Play, Rank History, Preferences, Quit Current Game, the Creation form, and Talt 2300 "The computer has already calculated your move
for this turn." What it changed: the Palm OS palette (the colour cube is 215 entries, its last black left out, so every grey and extra
of an 8-bit picture was a step off: `tools/extract/palm.py`, every picture re-extracted), the modal and bare frames' corners, the popup
lists' frame and wipe, the slider's halves (w / 2 each), the form title (its words' width + 5, the words at y 2), the popup triggers'
words at +15 and a 13-high one 1 lower, the Creation's blank name ("Peter", the program's own, after the account's name), Surrender's
list as the Palm's own ("No one", then "Don't Surrender" while surrendering: FUN_00074e1a), and Play One Turn For Me plans only (as
5.0.5 and iOS; asked again, the alert). Not captured: the smaller parts docs/missing-screenshots.md lists.

**24 Dec 2026, a won game:** one of the program's saved games, its computers cleared away, opened and won in the running program (private repo, `audit/palm-5/won-2026-12-24/`), and the same file in the page. Both have the same 14 messages
and the same rating (three games: 40, 71, 70) and points (3, 17, 17). The win's message and Game Over are the same pixel for pixel; so is Congratulation!, but for the Graffiti shift arrow, which the remake leaves out. Fixed for it: Go See on the win's message
opened Game Over and never the rank after it (`FUN_00041604`, `FUN_00041348`); the message's picture was drawn over the form; the rank is bold and to the right (the field's own font and alignment, which `palmforms.py` doesn't read; the only other
aligned fields are 1832 and 2328, drawn by hand); the scroll bars' grey was a pixel off (it is the screen's pattern, as in all 46 of the captures' bars); a field's dots are #999999 on even columns, and the insertion point is two wide and 11 tall.
**One game scores once** (`FUN_00041348`, `FUN_000414a6`; 5.0.5's `FUN_1005e2b0`, `FUN_100b24c0`): the program keeps the numbers of the last ten games won, and one of them won again says its points and adds none (`rs.scoredOnce`; seen on the Palm, and in the page
for both). **Organize Fleets** opens when you have a fleet or a satellite there and there is any fleet but satellites, yours or an ally's you see (`FUN_00034854`, `FUN_0004ba84`): looked at in the page only.

**24 Dec 2026, read beside 5.0.5's:** the players stand in the program's order (`rs.playerOrder`, `FUN_00076f96`), your own colonies' hats go by the planet's rating (`FUN_00033ece`, `FUN_00013580`; the rating had never reached the skin, so
every colony showed the third or the torn hat), and a star never explored but known to be someone's has his hat (`FUN_000128e8`). Looked at in the page with a 5.0.5 game open in the Palm's look; not beside the emulator.

**25 Dec 2026, a quick second tap on E:** it ended another turn while " Processing Turn…" was up, and the first turn's reports were never shown (four clicks, four turns). The program is in its loop for those 2 seconds and answers nothing
(`FUN_0002d286`), so the look now takes no taps until the box goes (`BUSY` in `js/skins/palm/screen.js`); Auto Play's "A" still stops a run. Not settled: whether Palm OS hands the program a tap that waited (the program never empties the queue); not tried on the emulator.

**25 Dec 2026, by the keyboard alone** (the remake's own: the handheld has none; crossover 39): Return presses a form's one button, else its OK (the start-up's "This copy is registered to" could only be clicked away). On $, where there is
no map, Tab with nothing chosen goes to the first bar, not the next fleet, and from the Tech button on to the bars under it; the bar that has the keyboard is marked with the buttons' dotted line. `node tools/menu-keys-check.js --only=palm`, Chromium and Firefox.

**Later the same day:** the strip's terraform / mine bar takes the keyboard too (Tab to it, the arrows a row at a time), and Tab goes through the $ form's bars in the order they are seen (it left Tech out after Savings). `node tools/gauge-keys-check.js`, Chromium and Firefox.

**26 Dec 2026, the bars' drag:** by the handheld's whole pixels (84), research bars too (`docs/status-505.md` item 56). The hidden amount lay over each bar's left end, so the pen did nothing there: fixed.

**26 Dec 2026, the forms in the other languages** (the remake's own: the program is English only; crossover 47): 116 of the forms', alerts' and menus' words had no translation, and many others were too long for the 160 pixels. All are in now, short ones as `palm:` rows of `js/ui-text.js`
(the look takes such a row first); a menu's words stop short of its shortcut, and the menu bar's names stand closer where they wouldn't fit. "2 of 22" in Message History showed "%s" in place of its figures: fixed. `node tools/palm-words-check.js` opens 29 forms and menus in every language and fails on words that overlap, leave the screen or are wider than their button;
Chromium and Firefox ok, and the pictures looked at. Not opened by it: the battle, Game Over, Add Player, the hot-seat list and the alerts (which make themselves as high as their words). The Tips of the i buttons (Build Ships, Organize Fleets, Enemies and Allies) are translated too; Build's first page and Allies' were looked at in the four languages, Organize's not. The demo's two Tips have no translation: the remake has no demo and never shows them.

**30 Dec 2026, battles**: a fleet wiped out in the first round sees no other group and no shot (`docs/status-505.md` 61); Space, Return or a tap anywhere closes the result (62, a modern convenience); Escape in the middle skips to it.

**30 Dec 2026, the forms on a grown screen** (Jake; modern conveniences). With the screen as wide as the window, a full-screen form had its title bar stretched and the rest left at the left edge, its "i" over the title. Now each form is the Palm's own 160 x 160 screen, unchanged, in the middle of the window
over the map or $ (`formBox`, `inBox`, `underForm`, `formEdge`); a form with no frame of its own (Build, Organize, Creation) gets a margin of up to 4 pixels and a frame, the remake's own: the handheld's form runs to the screen's edge. Alerts, Find and the small forms stand in the middle too.
Message History likewise (`histBox`), its 143 and its scroll bar over the map; a tap on the map round it puts it away. On the handheld it is the whole screen beside the buttons (capture 015). $ still fills the window.
Seen in Chromium at 1000 x 558, 700 x 362, 360 x 640 and 1440 x 800, taps, lists, sliders and fields tried; with the conveniences off as before. Not tried on a phone or tablet, nor Creation from inside a game.
**Space and Return in Message History** (modern conveniences) take the next message, and from the newest go back to the map; the handheld's own are the up and down buttons, the arrow keys. Escape goes back to the map from there and from $ (31 Dec 2026). The history's panel and Armageddon (no title bar) have the same 4-pixel margin above and below as at the sides, less where the window is too low (31 Dec 2026). The mouse wheel and a trackpad scroll whatever list is on top a row at a time, the choice in it staying (Build's types and its long lists of numbers, Organize's two, Scrap, List All, Enemies and Allies, Rank History, a battle's rows once it is over, the Tips, Message History, $): Jake, 31 Dec 2026, a modern convenience. The $ screen's had worked with them off too; it no longer does. *Mended the same day (Jake):* the distance numbers of a fleet's route piled up at (138, 134) on a grown map and stayed there as it moved: FUN_0003cad2's clamps were still the handheld's. The grown screen has a white margin of 3 Palm pixels at the window's left and right (Jake, 31 Dec 2026). Jake, the same day, on more help on the map (a planet's figures under the pointer): not wanted, "playing the Palm game is a choice". Also put right, conveniences or not: a clicked E kept the page's keyboard, so Space or Return ended another turn.

**31 Dec 2026, Space answers an alert as Return does** (modern conveniences): `docs/status-505.md` 71.

**30 Dec 2026, an empty Colony Ship: a box when it is sent, a report only when its colony won't last** (patch): `docs/status-505.md` 66.
