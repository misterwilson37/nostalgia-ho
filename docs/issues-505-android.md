# 5.0.5 and Android 1.2.8: Jake's play-test issues (catalogue, 20 Nov 2026)

A place to collect what Jake found playing the Mac 5.0.5 original (the full "cracked" copy, SheepShaver, Mac OS
9.0.4) and the Android 1.2.8 original (a Fire tablet), 19 Nov 2026, with what his captures show. **7 Dec 2026: M1 settled (27 Nov), M3 works in the remake (27 Nov), M5 done (1 Dec); M2 answered by the code (Build opens on the design chosen last, FUN_10099420: `docs/status-505.md` unit 7); M4 not settled; A1, A2 and A5 open (`docs/status-ios.md`). 9 Dec: A2 explained and reproduced, patch `battleScale`; A5 settled (the game as made); A1 done, as released, patch `windowsOnTop`. The "Next" at the foot is from 20 Nov.** Each item says whether it is a bug in the original (so a candidate for the
patch, `rs.fixes`) or something for the remake's own screens (modern conveniences), and what is still a guess.

The rulesets: 5.0.5 is `original` (`js/rules-original.js`, skin `classic`); Android is `android`
(`js/rules-android.js` on `rules-ios.js`, skin `android`). Android is the iOS program recompiled, and the iOS
rule core is a descendant of 5.0.5's, so a bug seen on both is most likely in the shared rules, not in the
crack or the port.

Labels: **SEEN** (in a capture, cited), **REPORTED** (Jake's words, no capture), **GUESS** (a lead, not read in
the code yet). Per Jake's 19 Nov lesson, every fix must be checked against the decompile or a capture first.

## The captures

- Mac: `nostalgia-ho-sources/audit/mac-5.0.5/crops/mac505-jake-shot001..168` (cropped to the 1024 x 768
  screen; the originals are beside them in `captures/`). 001-033 start-up, menus and every window; 034-139
  play, with burst shots of six battles; 140-157 late game, supernova, conquest, a second game lost; 158-168
  Armageddon.
- Android: `nostalgia-ho-sources/audit/android-1.2.8/captures-fire/Screenshot_20261019-HHMMSS.png` (1280 x
  800), cited here by HHMMSS. (The file names say 2026-10-19; the commit is 19 Nov.)

## Mac 5.0.5

### M1. Build Ships: the window's numbers are never filled in, so Build does nothing (SEEN 015-016; Jake 20 Nov)

Jake: it says you can build 0 to `<10>` Scouts and you can't build any (shot 016, 3.28.34 PM); on several
ship types, several times. **Not** tied to population (he checked). It hangs until a slider is moved (he used
Mini, in case it was money), and then it sometimes catches up; no reliable cure.

What the shots show (SEEN, compared with the layout, PPob 137 in `docs/505-windows.md`): **every number in
the cost and count area is the layout's own placeholder text**, unchanged:

| Field | Shown in 015/016 | Placeholder in PPob 137 |
|---|---|---|
| Dev / Pro / Metal Cost (`DevC` `ProC` `MetC`) | $100 / $100 / $100 | "$100" each |
| Built / In Service (`numB` `numE`) | 999 / 999 | "999" |
| Number To Build maximum (`maxn`) | `<10>` | "<10>" |
| Cost: Money / Metal (`mony` `metl`) | $100 / 1000 | "$100" / "1000" |
| Ship Build Capacity Left (`bcap`) | 10 | "10" |
| Design name (`NAME`) | empty | empty |

The tech sliders *were* set (Range 6, Speed 2, Weapons 2, Shields 2: the player's levels), so the window ran
part of its set-up, but the routine that works out costs, the maximum and the name never ran. The `<10>` is
not a limit at all: it's text from the resource file. Moving any tech slider sends message 6004, which
recomputes, which fits "move a bar and it catches up".

- GUESS (to confirm in the code): the window's "recalculate" is only called from the slider / type / list
  messages, not when the window opens, or it is called before the fields exist, so the first Build works
  from an empty state (0 ships, no name). Why it sometimes works without a slider move is the open part:
  perhaps the design list (`stcv`, LShipTypesDataBrowser) selecting a row triggers it only when a row was
  already selected.
- Possibly the same bug as M4: a design created from that empty state would have no name and garbage numbers.
- To read: LBuildShipsWindow's set-up and its message handler (6004 sliders, 6005 type, 6011/6012 number,
  6006 Max Out, 900/6014 Build) around `FUN_10099c84` in `decompiled/mac-5.0.5/`; check whether the demo /
  registration state touches it.
- Patch: always recalculate when the window opens and before Build; the remake's own window must never
  show placeholder numbers in either mode (unpatched can keep the "move a slider" quirk only if the code
  shows it is deterministic).

**Read in the code (27 Nov 2026), and what the remake does.** The window's set-up, `FUN_10099420` (LBuildShipsWindow, called when it
opens), fills the design list (`stcv`) from the player's designs (+0x1174), picks the row to show (the one chosen last time in
this game, kept in a global that is reset to -1 when another game is open, else the newest design), selects it (`row + 5000`
to the list) and copies that design's 0x3c-byte record (+0x1180) into the type view (`Hstv`) and redraws it; with no designs it
sends itself 6005 and 6006 (type, Max Out) instead. The figures (`DevC` `ProC` `MetC` `numB` `numE` `maxn` `mony` `metl` `bcap`)
are written by `FUN_1009ab50` alone, which the set-up never calls itself: it runs only from the messages the list and the sliders
broadcast (virtual calls through `FUN_100de420`; which slot is which is not resolved in the decompile). So the figures depend on the
list broadcasting a new selection when the window opens; PowerPlant's tables broadcast only when the selection changes, which fits
"it opens on the design already selected, and the numbers stay the layout's until a slider moves". It is not shown to be
deterministic (Jake: "sometimes it catches up"), so under the rule for the unpatched game (a bug of the original is kept only when
the code proves it), **the remake does not reproduce it, patched or not**: the remake's Build window computes every figure when it
opens and whenever anything changes, and lets any earlier design be built again (checked 27 Nov in `mac5` and `classic` with the
5.0.5 rules: costs, metal, "plus $6,000 to build the prototype", every design's + / -). **For unit 7** (`docs/status-505.md`, PPob 137
as 5.0.5's own window): fill the figures on opening, from the design the set-up picks (the last one chosen this game, else the
newest), never the layout's placeholders. M2's "opens on Scout" is the same failure seen from the type view; M4 (the nameless
0/514 design) stays a separate question for the code: the remake's designs always take their name and figures from the window.

### M2. Build Ships: always opens on Scout; earlier designs can't be built again (REPORTED; SEEN 015-016)

- The window always starts on Scout (015), not on what was built last.
- Jake: you can't pick an earlier design to build more of it, so every build makes a new design, and the
  queue fills. The original caps a player at **24 designs** ("assembly lines are full", CONFIRMED in
  `docs/original-findings.md`), so this becomes a dead end quickly (see M3).
- Shot 015's left list shows one design per type (Sparrow Scout, Demon Fighter, BP Tanker, Santa Maria Colony
  Ship, Eye Satellite). Whether choosing a row there should select that design for building, and why it
  didn't, is the code question.

### M3. Can't scrap old fleets or designs (REPORTED, confirmed by Jake 20 Nov; menus SEEN 014, 018-019, 089-092)

Jake (20 Nov): he hit the 24-design warning, and scrapping did nothing: he tried to scrap several Satellite
types and they stayed. With no way to free a design slot he finished the game with exactly the fleets he had
("glad I was playing dummies"). He thought he had shots of the attempt; the captures hold only Scrap Ship
Types at the start of the game (019), none of the failed scrap. The demo copy behaved the same, so the crack
alone doesn't explain it, though a paid copy could still differ (the registration check is in the code too):
**check the code**, not another play.

- What 5.0.5 has: Ships > **Dismantle Fleet** (cmd-D; dimmed in 014, where no fleet was selected), Ships >
  **Scrap Ship Types** (019, a list with "Number In Existence"), and the Build window's mark. Group Fleets
  (018, 089-092) shows "Scrap Value" but has no scrap button: in 5.0.5 that is by design.
- Marks are carried out at the **start of the next End Turn**, not at once (CONFIRMED,
  `docs/original-findings.md` "Dismantling"), which can look like "nothing happened".
- Group Fleets leaves **"Empty Fleet" rows** behind after Split (089-092: three of them).
- To read: `FUN_100601e0` (Scrap Ship Types), `FUN_10062c10` (Dismantle), `FUN_10074580` (the End Turn
  pass that carries the marks out), and whether any of them tests the registration / demo state.

**In the remake (27 Nov 2026):** scrapping works in every skin with the 5.0.5 rules, and in `mac5` through 5.0.5's own Scrap Ship
Types window (PPob 165: OK marks the chosen types and unmarks the rest, FUN_100601e0). Checked: a Fighter bought, its type marked,
End Turn: the type dismantled ("Your “Dragon” ship type has been dismantled. 1 of this type scrapped for 499 metal."), the ship gone,
its metal back. Why Jake's copy failed is still not read in the code (the marks may not have reached the End Turn there); the remake
has nothing to reproduce unless the code shows a fault it would always make.

### M4. A ship with a nameless, impossible design: "one (0/514) Scout" (SEEN part01)

- Shot `mac505-jake-part01` (a window grab, 5:04 PM, from the Mac session): Peter's fleet in a battle is
  "one (0/514) Scout", no design name, against "47/48 Patton (6/5) Fighters". The battle label's numbers are
  the design's own **Weapons/Shields** (`FUN_1007c250`, design +6, +8), so this design has Weapons 0 and
  Shields 514, and an empty name.
- This is Jake's stranded scout (20 Nov: it was on the Mac, not Android; he had the two sessions swapped, and
  "0/456" was from memory): Range 0, so it couldn't move, and with Shields 514 it held off the 47 Pattons
  alone. Mac only so far. The demo showed the Build Ships trouble too, so the crack is not the obvious cause,
  but the code has to say.
- GUESS: the design is written from an uninitialised or overrun record. Leads: M1's empty name field (a design
  built from a window that never filled its fields), the 24-design cap (M2) being exceeded, or the Radical
  "Build a set of ships without development" research (offered in 055). To read: design creation
  (`FUN_1007dcf0` names, the build window, `FUN_1007bcb0` new fleet) and where Range/Weapons/Shields are set.
- For the patch: whatever the cause, the fix is to never create such a design (and to clamp stats to the
  player's tech).
- **29-30 Nov, with Jake's shots (jake2 038-040) and his save (private repo `audit/mac-5.0.5/saves/Milky Way`):**
  - Group Fleets with the pile picked (jake2 039) shows the design: Range 0, Speed 0, Weapons 0, **Shields 514, Mini 513**, Dev
    Cost $400, Pro Cost $0, Metal 0, **Num. Built 7,537, # Existing 2,881**; Build Ships lists "(0/514) Scout" first, its figures the
    layout's placeholders (M1 again, jake2 040). The pile's count reads 0.
  - The design record (0x3c bytes, the player's list at +0x1180, the count at +0x1174; +0 kind, +2 Range, +4 Speed, +6 Weapons, +8
    Shields, +0xa Mini, +0x20 built, +0x22 in existence, +0x2c the name; a fleet counts its ships per design at +0x28 + 2 x index).
  - The save (FUN_1006bde0): at 0x2800 the game's block, then one block per player (a header: id, the year, two lengths
    (0x1579 / 0x475e for Peter), then **compressed** data: not zlib or deflate, the program's own), then 187 battle records (12-byte
    header: id 1001.., the year, the length; 3,346 bytes each, Review Battle's). The file parses to its last byte this way.
  - Each battle record holds copies of the designs that fought; its unused slots are never cleared and carry the same bytes every
    time: 0x0202, 0x0201 and heap addresses (0x1d60...: the 135 copies in the save). **The Scout's design is exactly such a slot:**
    Shields 0x0202 = 514, Mini 0x0201 = 513, an empty name, and figures that are halves of memory addresses (7,537 = 0x1d71), which
    differ from run to run (the save's copies read 0x1d60...). So the design was made from uninitialised memory of that kind, most
    likely a battle record's unused slot. Not settled: the code that makes a player's design from a battle's copy (or the 24-design
    limit, M2), and the player's own list (in the compressed block).
  - **30 Nov: the player's block read** (LZW, FUN_100c05c0; `tools/extract/ho5save.py`): Peter has 24 designs (the most there can
    be); **the 24th, index 23, is the junk design**, saved as a real entry: kind 0 (Scout), Range 0, Speed 0, Weapons 0, Shields 514,
    Mini 513, Dev Cost $400, Pro Cost $0, Metal 0, built 7,537, in existence 2,881, no name. Fleet 5 holds its one ship. So the game
    **appended a design made of junk**, not a stale index (the remembered "design chosen last", global TOC -0x6ecc, is unchecked
    against the count but is reset with the year, and nothing shrinks the list within a turn: retiring (FUN_10074580) and
    dismantling (FUN_10062c10) checked).
  - **Where it comes from (from the code; not yet seen happen):** a design is appended by FUN_1007b5f0 from the game's set-up (every
    field set), the three Radical gifts (FUN_10079860, FUN_1007997c, FUN_10079c18: every field set and named, capped below 24), and
    **Build Ships (FUN_1005cf40): with no design selected in its list, Build appends the window's own scratch record (window +0x17c)
    as it stands** (capped: none past 24, message 16). That record is filled only by the window's controls' messages (the name by
    the 'NAME' field, FUN_100997e0; the figures by the sliders: M1); the window is new memory each time (not cleared), and such
    memory holds exactly this pattern (the battle records' unused slots: 0x0202, 0x0201, heap addresses). Then building charges
    the record's prices: with "built" at 1 or more (7,537 here) the production price, $0 and no metal: **free ships**, of a design
    with no Range or Speed (stranded where built) and Shields 514 (hard to kill).
  - **Recipe to try (Jake, on the Mac):** with fewer than 24 designs, open Ships > Build Ships, make no design selected in the list
    (click the list's empty space under the last design, or Cmd-click the selected one), touch no slider and leave the name empty,
    then click Build. Expected: a new nameless design with odd figures and its ships; what it costs and what it holds depends on
    the memory, so it may differ every time (and may cost too much to build). Claude could not test it here (no SheepShaver in
    this container).
  - **The remake:** the remake's Build window fills its figures on opening and makes no design from an unfilled record, so it never
    makes one; the original's depends on memory contents (not deterministic), so unpatched does not reproduce it. **The patch:**
    the same (Build with nothing selected makes a design only from what the window shows).

### M5. Fleet fuel and colonists on the map (REQUEST)

Jake can't find the ships' fuel and population.

- In 5.0.5 they are in **Ships > List All Fleets** (017: columns Fuel, People, Where, Orders) and **Group
  Fleets** (018: Current Fuel, Num. Colonists). The map's fleet label shows only "one Sparrow (1/1) Scout"
  (020).
- Android/iOS show them on the map: tapping a fleet gives its label with "Fuel: n" (Android 181218: "1 Col
  (2/2) Fuel: 6", "1 Sco (1/1) Fuel: 6").
- Jake (20 Nov): List All Fleets is "too far away from useful"; he likes the modern-conveniences label.
- **Done 1 Dec in the mac5 skin:** with modern conveniences, the selected fleet's label on the map (5.0.5's own, FUN_10090f40) adds "Fuel: %d/%d" and, with colonists, "Colonists: %d" (js/ui-text.js, five languages).
- Remake: add the fuel (and colonists) line to the classic skin's fleet label **under modern conveniences**,
  in iOS's wording, `MODERN_TEXT` in five languages. Not a patch item (the original's data is right, only
  hidden).

### M6. Small things noticed in the captures (SEEN; for checking, not yet bugs)

- Battle burst 035-043: the planet's line is "166,808/445,129" etc. (056-088), as documented ("%s/%s").
- 044-050: a battle the player wins in round 1 still shows the full flare sequence; fine.
- 154: the second game's Auto Play window, settings kept from the first.

## Android 1.2.8 (Fire)

### A1. The side panel and map lines draw over windows ("translucent") (SEEN, nearly every window)

Not translucency: the window is opaque, but the **left panel's frames and the tech bars' grid lines** (thin
blue verticals), the **panel's own text** (Range 6, Savings, the player list), the **graph's white lines**
and the **map's route lines** (green) are drawn on top of every window that overlaps them. Shots 181405 (Dip
Into Savings), 181415 (Auto Play), 181425 (Armageddon), 181435, 181444, 181503, 181637, 181814, and every
battle window (181843 onward). A draw-order fault of the port (GUESS: the iOS build draws windows above the panel; to check in the iOS captures).

- Patch: the android skin draws its windows above the panel and map lines, always. (Unpatched could keep the
  look as released; Jake to decide whether "as released" should reproduce this.)
- **Done 9 Dec 2026 (Jake: leave it as released; the patch fixes it):** unpatched, the android skin with the android rules draws
  the sidebar's frames, the bars' grid lines, the graph's lines and the fleets' paths over any open window; the patch's
  `windowsOnTop` does not (`docs/fixes.md`, "Android"). Checked at the Fire's size with Dip Into Savings beside shot 181405.

### A2. Battle windows taller than the screen (SEEN 182047, 182310, 182316, 183017; not tested on iOS)

With many groups on one side the window grows past the screen: the title, the close X and the round line go
off the top/bottom (182310 shows four dead groups stacked down the right, no X), so Back is the only way out.

- Patch: cap the window at the screen and shrink or scroll the groups (iOS's own layout first: check what the
  iPhone build does with as many groups).
- **9 Dec 2026, from the code:** iOS 1.2.9's `-[BattleStageLayer setup:]` ends with `setScale: 1.0`; Android 1.2.8's (0x232630) has none, so
  the window keeps the dialogs' scale (1.5 on the Fire: 181843's window is the dialogs' width x 1.2 x 1.5) and its height, capped at 0.9 of the
  screen before the scale, goes past it. The remake does the same with the android rules and skin; the patch (`battleScale`, `docs/fixes.md`)
  draws it at its own size, as iOS 1.2.9 does.

### A4. Battle animation (asked)

Jake couldn't burst-capture Android battles. The Mac bursts (035-043, 044-050, 056-088, 093-096, 098-113,
114-139) give 5.0.5's sequence frame by frame: the beam (a short coloured bar from shooter to target), the
green starburst at the hit, then orange, red and fading red flares, then "one dead ..." and the face of the
dead side's owner. Android's frames (181843-184122) show the same pieces (beams 182500, 183531; flare on a
group 183610). Android's timing and drawing are in the iOS decompile (`CBattleStagePhone::ReviewPhoneBattle`,
`docs/android-findings.md`), so no more captures are needed for it.

### A5. Small things (SEEN)

- 181523: the message history slid out over the panel.
- 182211, 182244: the planet line is just "10" / "90" (the people left), not "x/y".
- **Settled 9 Dec 2026: both are the game as made, not faults.** 181523 is the reports list, which the news button (lit in the shot,
  beside the dollar) opens in the sidebar's place; the remake's was compared with the Fire shots the same day (`docs/status-ios.md`,
  "Android's windows"). The planet's line: `-[BattleShipNode update:player:myPlayer:]` 0x10009c3f0 writes Templates 10 ("%s killed",
  the people at the start) when no one is left, the number alone while it is unchanged, and Templates 16 ("%s/%s") only after it has
  fallen; the battle in 182211 and 182244 had not touched the planet yet. The remake writes the same (`words505.planet`,
  `js/rules-original.js`).

## iOS 1.2.9 (the iPad app on Jake's Mac): the control (20 Nov)

Jake played iOS 1.2.9 on his Mac (Apple Silicon runs the iPad app; same program as on an iPad), 379 shots:
`nostalgia-ho-sources/audit/ios-1.2.9/captures-mac/`, numbered by time in `captures-mac-ORDER.txt` (cited
here as i001-i379). Jake: **scrapping works, splitting fleets works, battles work, no see-through windows**;
he never had enough groups in one battle to test A2.

What the shots settle:

- **A1 is Android's own fault.** Every iOS window (Radical Research i007, Dip Into Savings i009, Auto Play
  i010, Armageddon i011, Give i012, Scrap i013/i234, Preferences i014, Build i020, Evacuate i158, battles)
  is drawn cleanly above the panel and the map lines. So the patch can fix Android's draw order without
  changing "the game as designed".
- **iOS Build (i020) fills its numbers**: Satellite "Stopper", Dev $8,000, Pro $2,000, Metal 666, "0/0 In
  Service", totals and savings. No placeholder state, unlike Mac M1. Its window is a different one (the
  tabbed phone layout), so this says M1 is in the Mac window's code, not in the shared rules.
- **Scrapping (M3):** iOS has Scrap Ship Types (i013, i234) **and a Scrap button on the fleet window**
  ("Tap the ship you wish to move": Scrap, Group, Split, New Fleet, i339), which Mac Group Fleets lacks.
  Jake says it worked. Since the rule core is shared, the Mac failure is most likely in the Mac's Scrap Ship
  Types / Dismantle window code or how its mark is passed to the End Turn, not in the dismantling rule.
  No shot shows the next turn's "dismantled for %s metal" report; not needed unless the code is unclear.
- **Battle animation (A4): fully covered.** Whole battles shot near frame by frame: Kathoon 2180 (i023-i034),
  Krikkit 2160 (i035-i048), Spica 2280 rounds 2-7 (i061-i108), Ferenginar 2380 (i124-i144), Arrakis 2430
  rounds 1-8 (i159-i228), Shadow 2660 and 2710 (i236-i324). They show the beam as a thin line from shooter
  to target, the starburst on the target, the "x/y" planet count dropping hit by hit, "one dead ..." and the
  winner's line. Enough to check `CBattleStagePhone` (including the encrypted page) against the real thing.
- End of game and Armageddon: conquest (i341), Armageddon and its "Are you sure" (i342, i344), the novas
  (i345-i378) and the message log (i235, i379).
- Fleet labels on the map with fuel (i005, i022: "1 Col (2/2)", "1 Sat (4/4)" with "Fuel: n"), the model
  for M5.

## What I'd like from Jake

Nothing more for now.

Answered 20 Nov: M1 (shot 016 is the failure; not population), M3 (24-design warning reached; scrapping did nothing; demo the same), M4 (Mac only), M5
(Jake wants the modern-conveniences label; List All Fleets is too far away to be useful).

## Next (when this is picked up)

Read the Build Ships window's code and design creation in `decompiled/mac-5.0.5/` first (M1, M2, M4 may be
one bug), then Dismantle (M3), then the Android draw order and battle-window size (A1, A2), then the fleet
label (M5).
