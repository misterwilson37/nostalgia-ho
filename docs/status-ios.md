# iOS 1.2.9 (and Android 1.2.8): status, screen by screen

**Read this first when working on the iOS or Android look** (skins `ios`, `android`; rules `ios`, `android`: `?skin=ios&rules=ios`). It works like
`docs/status-win31.md`: each line is one screen of the app. A line is done only when the remake, loaded as the screen first appears, matches Jake's
capture beside it (a few pixels off is fine) and **Evidence** says where every part came from. The code was read routine by routine before this
(`docs/ios-findings.md`, the display audit `docs/display/ios.json`: 5,044 rows, 0 open); this file is the comparison with the running app.

## The captures

- **iOS** (private repo `audit/ios-1.2.9/`): Jake's 19 Nov 2026 game, the iPad app running full screen on his Mac. `captures-mac/` are the
  3420 x 2214 originals; `crops/ios-jake-shotNNN.png` are the app's own area scaled to 1024 x 768 (`crop.py`; `crops/INDEX.txt` lists them, and
  which have macOS's screenshot thumbnail over the bottom right). Shot 001 is the Mac desktop; 002 the title; 003-004 New Game; 005 the first
  turn; 007-014 Radical Research, Dip, Auto Play, Armageddon, Give, Scrap, Preferences; 020 Build; 016-318 battles in bursts; 158 Evacuate;
  235, 379 the reports list; 339-340 moving fleets; 341 conquered; 342-379 Armageddon and its map.
- **How the app saw the Mac's screen.** It kept an iPad's 4:3 but laid itself out on the Mac's 1431 x 1073 points, not 1024 x 768: what the app
  sizes as a share of the screen (the sidebar 0.3, a row 0.08 of it, dialogs 0.8) compares directly with the remake at 1024 x 768, but what it
  sizes in points (the Graphs shade 200 wide, the star information 101 x 75, star names, planets) shows 1024 / 1431 = 0.716 of its iPad size in
  the crops. The Graphs shade measures 143 of 1024 crop pixels: 200 points. Keep this in mind before calling a size wrong.
- **Android** (`audit/android-1.2.8/captures-fire/`): 40 shots from a Fire tablet, 1280 x 800 with Android's navigation bar at the bottom (the
  app's own area is 1280 x 736: the bar is 64 pixels). A point is one screen pixel there (9 Dec 2026: `-[UIScreen preferredMode]` 0x117194 asks
  for `emulatedMode:8`, native pixels at scale 1; the Graphs shade's 200 points measure 200 pixels); the buttons are kButtonsScale bigger
  (`docs/android-findings.md`). To compare, emulate 962 x 553 CSS pixels at a pixel ratio of 1280 / 962, with touch. Android is the iOS program recompiled (Apportable); its panel lines drawn over windows are the port's
  bug (`docs/issues-505-android.md` A1), kept as released since 9 Dec 2026 (Jake), the patch's `windowsOnTop` without them.
- **iPhone** (`audit/ios-1.2.9/captures-ios/`, uploaded 16 Dec 2026): 105 shots `IMG_0002`-`0119`, 1334 x 750 (an iPhone at 2x: 667 x 375
  points; compare at a 667 x 375 viewport, pixel ratio 2, touch). Six are byte-for-byte copies (`IMG_009x 2`, `IMG_0115 (1)`); three that were not the game
  (`IMG_0020`, `0023`, `0034`) were deleted 16 Dec 2026. They cover the title (0002), the main screen and the HUD strip (0003, 0010, 0013), Fleets (0004-0006), the first
  reports (0007), the stars and players lists (0008, 0009, 0014, 0015), Radical Research (0011), the report bar (0010, 0013), battles (0016 and
  on), Evacuate (0017), Organize (0084), You won / You lost (0089, 0114), Armageddon (0092 and on), New Game (0102) and Game Center's own screens
  (0116-0119, not the app's).
- **1 Jan 2027: the remake's own windows in games 30 years of turns old** (`tools/look-check.js --windows`, and `--hard`, an edited game at its limits). The lists (All fleets, Review battle, Explored stars, Rank history) cut names off with "...": a second line now, heads as small as they need to be on one; the title no longer runs into the heads, nor the check over the last row or Compare Players' "Mini"; Temperatures' name clear of its choice; Send Message of 2.0 to 4.0.5 in two columns, with no scrolling to what the message needs; German "Dip into savings" clear of its note. Left: a fleet's box beside a star at the window's edge runs off it until the map is moved (the app's own place for it). Not tried on a real phone.
- **1 Jan 2027 (Jake's screenshot, an older version's rules in the Android look):** the totals box's longer names ("Reserve Metal:") ran off the window's left edge; names and figures now go right by what is missing, smaller only when a row has no room
  (`fitIncome`; the app's own rules in English keep its places). The interest stands at the right in every language; "Fin du Tour" fits its button; the players list takes the free room under other versions' rules too (modern conveniences).
- **1 Jan 2027 (Jake):** the gear's "More menus…" is "Top menus…", above "Ho! menu…"; both open as the gear's own list does (its blue, frame and type) and not in the OS look's. The app's buttons keep their type under a Mac OS look (the pixel font had got in).
  Players and history left the Ho! menu in these looks (the list and the graphs are on the screen) for the Galaxy menu, where the version has no Players and alliances; its window has the map's hats, drawn at 250, and its title clear of the rows.
- **Not captured:** the Hall of Fame, Master Points, Help.

## How to compare

Serve the repo on a port of your own; open `?skin=ios&rules=ios&shape=ring&size=0&density=0&computers=4&start=abundant&cstart=outpost` (Jake's
New Game, shot 004: Ring, the smallest Density and Size, four computers, IQ 50, Abundant, Outpost) in Playwright at 1024 x 768 and put the
screenshot beside the crop. Zoom on each part. `HOVIEW()` gives the map's numbers (`s`, `target`: the planets' on-screen scale).

## Screens

| Screen | Shots | State | Evidence |
|---|---|---|---|
| Main screen, the map | 005, 006 | **Done 29 Nov** (planets and names) | The planets' scale ran on twice the app's map scale and the page's own smallest scale: 2.15 where shot 005 measures 0.74 (a planet 29.6 points, "Vega" 10.7). Now `planetTarget` takes the skin's `mapUnit` (80), `minViewScale` (minScale) and `pointPx`; the app's formula (`-[MapLayer setScale:]` 0x10000e590) with its numbers on the Mac's screen gives 0.74. On an iPad (1024 x 768) the remake now opens at 1.13. The ring's spread (shot 005: 530 x 657 points; ours 625 x 660 at the same 0.7) settles the 80-point unit. |
| Main screen, the map's background | 005 | **Done 29 Nov** | Black: `-[MapLayer init]` and `-[MainGameScene init]` add no picture; the page's star field off (`bgStars: false`). |
| Main screen, the sidebar | 005, 006 | **Done 29 Nov** | `-[CombinedInfoContainer initWithWidth:height:button:]` 0x1000b0e44: the players list anchored at the dollar button's top, the budget bars given the height left (the grid lines run down to the list). The list's height and order were already the app's. |
| Main screen, "Players and history…" | 005 | **Done 29 Nov** | Not in the app: with the iOS and Android rules it shows only with modern conveniences. |
| Star information (iPad) | 005 | **Done 29 Nov** | The labels lost their classes (`put()` replaced them), so the captions were left-aligned and the type too big; now as `StarInfoLayer` lays them out (captions right-aligned to the middle). |
| The map's way up | Jake's, 24 Dec 2026 | **Done 25 Dec 2026** | The galaxy's 0 is at the bottom (`+[StarNode point:]` 0x10001a4b0, Android 0x22f2fc: x and y times 4, in cocos2d's y-up points); the remake drew it at the top, as 5.0.5 has it. One game beside the running app: every star in its place now (`mapUp` in `js/skins/ios/ui.js`, `sy()` in `js/skins/classic/ui.js`). |
| A fleet or a round button under the Graphs panel | code | **Done 25 Dec 2026** | It takes the touch, not the graph (`docs/ios-findings.md`, thirteenth pass; `node tools/skin-fleet-drag.js`). |
| Fleets on the map (iPad) | 005 | **Done 29 Nov** | `FleetMovementPlanetNode includeClose` 0x1000cb2e8 is NO, so `FleetMovementDialog init` 0x1000c2f5c makes no "Fleets" title and no X, and the menu fills the box less a80 all round (`setContentSize:` 0x1000c3618); no line over the list. ~~The rows cut off at the bottom are the app's (patch `fleetsBoxFits`).~~ Not so (25 Dec 2026, beside the running app): it was the remake's own 8 pixels over the list; gone, and the patch fix with them. |
| Graphs shade, End Turn, gear, buttons | 005 | Matches | Sizes in points (see the captures note). |
| Title | 002 | **Done 29 Nov** (order, version) | Shot 002 is the app in a window, not full screen: its crop is not to scale. Twitter over Facebook (shot 002 and the Fire's title; the code makes the menu [facebook, twitter], its layout helper not read); the version label is `FUN_10008efb4`'s "%@ (%@)", "1.2.9 (811605)" (the remake had the e-mail's "Spaceward Ho: Version %@ (%@)"). The guy's size matches at a Retina pixel ratio (the app's enableRetinaDisplay; Jake's Mac is Retina). |
| New Game | 003, 004; Fire 181006 | **Done 9 Dec** (rows; Back and Start) | The Fire, at the app's own points (1280 x 736), settles the rows: every label of the right column and the two home-system rows sit within 3 pixels of the remake's, so `layoutScreen`'s sizes are read right and the iPad shot's 30 crop pixels are the Mac's points (above). Back and Start were anchored at (W - 3 a, a); the iOS assembly (0x10001414c-0x100014168, the decompile lost the y) and Android's (0x20e808-0x20e85c) both put them at 3 a, now done. Android's own: `newGameOptions` 0x20e4bc sets the StarMenuItem font to the element height and does not scale the items (iOS: Arial 24 scaled to 1.5 x the large element height); the android skin does the same, and the Fire's words now match. The cards measure 330 x 240 pixels in both. |
| The dialogs' check and cross | 007-020 | **Done 29 Nov** | At (width - 4 a80, **4 a80**), not a80: `-[DialogLayerSprite setContentSize:]` 0x1000bcd34-0x1000bcd48 puts 4 a80 in d1 and passes it as the y (the decompile hides it). Every app dialog and the Build window. |
| The dialogs' background | 007-020 | **Done 29 Nov** | dialog-background.png as the app's nine-patch, now drawn on a canvas in device pixels (`dialogBg`): as a CSS border-image Chromium left hairlines where its nine pieces meet. The picture itself has none. |
| Radical Research, Dip, Auto Play, Armageddon, Preferences | 007-011, 014 | **Done 29 Nov** | Measured: the box at x 103, y 120 in both; the rows within about 4 pixels. (Preferences' "Remake options…" under the dialog is the remake's own way to its settings.) |
| Give Money/Metal | 012 | **Done 29 Nov** | The slider's most in full ("$257,180", "33,359"), not bnum's "$250K". The amount over the slider is still bnum's (no capture with a large amount). |
| Scrap Ship Types | 013 | **Done 29 Nov** (words); **order 9 Dec** | Each row is `FUN_1000358c8`'s "%s (%d/%d) %s", "Stopper (2/2) Satellite", not the name alone. The rows follow the player's list of types (`addShipMenu:player:` 0 … n-1), and the app's starting types come Satellite, Colony Ship, Tanker, Fighter, Scout (shot 013); the set-up sorts them so (below, "Open", done 9 Dec). |
| Build: one ship type | 020 | **Done 29 Nov** | A satellite's Speed has no slider (`adjustControlsFor:` 0x1000b70f4: `enableTech:1 enabled:NO` for class 5); Savings and Metal (and the totals) in full (`updateCosts` 0x1000b6704 formats with the strings object's +0xe0: "$359,249"); the slider's label is made with "000" (`SliderArray initWithStrings:…` cf_000), so its place is three digits wide and the sliders 24 points shorter, as in the shot; the name box navy (0xff5a1c18 is a b g r: 24, 28, 90; the CSS had the bytes the wrong way round, red, here and in the Send Message and Rank boxes); the name centred in its box. Dev, Pro and Metal Cost stay short (`updateExtraShipData` uses +0xe8). |
| Build: the classes screen | Fire 13 | **Done 30 Nov** (the ships' place) | Each column's ships hang at its top, under the class button: `ShipClassMenu setContentSize:` centres the ships' menu, whose `fixPosition` holds a short list to its top; the remake stacked them from the bottom. The box's height (at least half the screen) matched. Kept: iOS's class buttons shrink a long name (`Button buttonWithText:…`, minimum 6), where the Fire cuts it with "…" ("Dreadnou…"): taken as the Android port's text drawing, one shot. |
| Android: You won / You lost, Dip, Give, Scrap, Preferences, Radical Research, Armageddon, battles | Fire 6-16, 17-39 | Matches (with the iOS fixes) | The same program; the panel lines drawn over the windows are the port's bug (A1): drawn unpatched since 9 Dec 2026, not with the patch (`windowsOnTop`). Sizes on the Fire are about 1.33 pixels a point. |
| Battle window | 016-318 | **Done 29 Nov** (size); Android 9 Dec | Android 1.2.8's `-[BattleStageLayer setup:]` (0x232630) has no `setScale:`, so there the window keeps the dialogs' scale (1.5 on the Fire, shot 181843) and grows past the screen with many groups: Jake's A2. The remake does this with the android rules and skin; the patch's `battleScale` draws it at its own size as iOS 1.2.9 does. iOS: drawn at scale 1: `-[BattleStageLayer setup:]` widens the dialog (x 1.2, 744 points on an iPad) and then `setScale: 1.0`, undoing the dialogs' 0.8 of the screen; the remake drew it x 1.28 at 1024 x 768. Shot 124's window is 540 crop pixels = 754 of the Mac's points; its Arial 16 measures 15.4. Measured in the remake: 744 wide, centred; the heading 4 a80 under the top as in the shots. The frames' groups, labels and luck icons sit in the same places relative to the window. |
| Reports list (the news button) | 235, 379 | **Done 29 Nov** | Oldest at the top, newest at the bottom, opened at its end: the shots' years go up down the list (2620, then 2630) and the last report sits at the bottom with the first ones cut off; the remake listed the newest first. Sizes and pictures match in points. |
| Organize Fleets | 339, 340 | Matches | `-[OrganizeFleetsLayer initDialog]` 0x1000bfe20 sizes it by the screen and sets scale 1, as the skin does; its type looks 1.4 x bigger than the shots only because of the Mac's points (see the captures note). |
| You won / You lost | 341 | **Done 29 Nov** | `EndGameLayer` (setup: 0x10009cd90) is an ordinary DialogLayerSprite: the message, the picture centred (149 points), the check only (`enableCloseButton:YES cancelButton:NO`). The iOS skin now draws it (`youWonLayout`); it showed the page's small window. |
| The end of a won game | 341 | **Done 30 Nov** | In iOS the win report is 0x436 ("Congratulations! You won a … difficulty game and have earned … master points"), whose action is `+[EndGameLayer youWon]` as it comes up; then `doUpdateMPs` opens the rank window. The remake added it without the win mark, so You Won never opened, and showed the rank window first. Now: the report comes up with You Won over it, then the rank window, then the end card (`awardGameCenter`, Game Center rulesets only). |
| Naming a star at a new rank | (none) | **Done 30 Nov** | The field is the rank dialog's own (`RankLevelDialogLayer`), so `nameAStar.inRank` in `js/rules-ios.js`: no second Name a Star window after it, in any skin (one followed it, which `tools/skin-endgame.js` could not close). The dialog's cross is not yet kept as the app's "stop asking" (+0x373). |
| Radical Research from its report | (Fire 6-16) | **Done 9 Dec** | `-[MessageNode doReportAction:game:]` 0x1000137cc: report 0x466 ("…hard at work on another discovery!") opens Radical Research as it comes up (`updateMessageState`) and when it is picked in the reports list, if the hand holds four (`isResearchAvailable` 0x1000a337c), auto play is off (app state +8) and the turn is not ended (player +8; `FUN_100039cc4` answers a second end of turn with 0x1394). The remake never opened it so: only its own "Radical projects…" button on the report, which the app has not; now `radicalAction` in `js/skins/ios/ui.js`, once per report, and no button with the app's rulesets. |
| The iPhone layout | IMG_0002-0114 | **Done 16 Dec** | Compared at 667 x 375 (2x, touch) screen by screen. Matched as they were: New Game, Fleets, the selected star's ring, Radical Research, Evacuate, Organize, Armageddon, You won / You lost, Review Battle (frame, title, luck icons, the winner's picture, within 2 px), the report bar (its 0.94 opacity is `setOpacity: 0xf0`). Fixed: the phone's scale (`u0`); the frames (`-[BackgroundBorderNode draw]`: a 2-pixel GL line 2 points in); End Turn and the gear on the report bar's three rows (`-[TurnMessageLayer init]`); the panel see-through over the map and the stars bars the container's height (`StarsListContainer`); the lists' first bar (iPhone 8 / 5 points down: the captures; the code's boundary is the same on both devices, see Open); the HUD strip 1 point down (`alignChildrenHorizontallyWithPadding:` sizes `PlanetInfoLayer` to its label) and its halves overlapping by 10 (`updateData`); the title full-screen at the window's size, its menu font 24 (`DAT_1001489e0`, not a20) and the Twitter, Facebook and Game Center buttons at half their -hd pixels; the first reports (the galaxy's creation writes hint 1, the credits and hints 2-3: `js/rules-ios.js` `welcomeIOS`, `docs/ios-findings.md`), and a hint's picture report_icon-49 (5.0.5's too, `FUN_1009d670`). |
| Evacuate, Armageddon's questions | 158, 343, 344 | Matches | The app's message dialog (appDialog), with the dialogs' fixes above. |
| Armageddon's map | 345-378 | **Done 29 Nov** | The explosion waits for its report: `-[MessageNode doReportAction:game:]` 0x1000137cc, run by `TurnMessageLayer updateMessageState` as a report comes up, sends report 0x46f ("…half of the stars to supernova!") to `displaySupernova:` for that year's stars and 0x43b to one star's; before it the star stays supernova_going3 (shots 345-360: red planets; 361-377: the explosion right after the report). The remake ran it as the turn opened. The rings' dust was counted in years, not turns (0x1000323c0 takes 1 a turn), so with 10 years a turn they were gone after two turns; they now fade over 19 turns. |
| Android's windows | Fire shots | **Compared 9 Dec** | Emulating the Fire (above): the main screen (sidebar, map, Graphs shade, End Turn and gear, the dollar and news buttons), Dip, Auto Play, Give, Scrap, Preferences, Armageddon, Build (classes and one ship), the reports list, New Game and the battle window match within a few pixels after these fixes: the tablet test and the point (a point is a pixel, `HODEVICE` in `js/skins/android/ui.js`); kButtonsScale on End Turn, the gear, the dollar and news buttons; Build's box 0.9 of the screen (`DAT_1000cef58` is 0.9, not 0.8: iOS too); the OS look's generic button rule no longer outweighs the app's buttons (End Turn kept its 18 points, Build's class words regular, the cross its size); Back (the Android key) closes the app's dialog first; the battle window at the dialogs' scale (below, A2). Open: the gear list and the type, under "Open". Not compared (no game state in the shots yet): Radical Research, You won / You lost, Evacuate. |

## What is left (inventory, 7 Dec 2026)

This file was written 29-30 Nov and lost in the 3 Dec history squash; it came back on 7 Dec (`docs/STATUS.md`). The display audit is
finished (`node tools/display-audit.js ios`: 5,044 routines, 0 open, 0 gaps). 9 Dec 2026: Android's windows compared with the Fire shots and
New Game's rows settled (both above), Scrap's order, the start star and the opening income (below). **24 Dec 2026:** the apps' saved games open and are written (`js/ho-ios-save.js`), and a game opens at the report it was saved on. Open: a real `.game` file to check that with (`docs/game-file-20.md`, "iOS and Android", says how to get one); the items under "Open" below (the Fire's type among them; its gear list's size found and fixed 20 Dec 2026). Not captured at all: the Hall of Fame, Master Points, Help (the iPhone layout was captured and compared 16 Dec 2026, above). Jake's Android issues A1 (the panel's lines drawn
over windows: the port's bug, kept as released 9 Dec, patch `windowsOnTop`), A2 (battle windows taller than the screen) and A5 (settled 9 Dec: the reports list and the battle planet's line are the game as made) are in `docs/issues-505-android.md`.

## Open (found, not changed)

- ~~**New Game's own options left open (found 20 Dec 2026).**~~ **Fixed 20 Dec 2026:** Create galaxy, in the remake's own options, started the game and left that layer over it; a submit now closes it (`openOwn` in `js/skins/ios/ui.js`; iOS and Android, checked by script and screenshot, `real-play` ios and android at pad and phone-l).

- ~~**The players list on an iPhone (found 16 Dec 2026).**~~ **Closed 20 Dec 2026, not changed.** In IMG_0009 the rows stand 12 points higher
  than the remake's, the first cut off at the top. The list can be dragged: it is an `InertialMenuDisabledDuringAutoplay` (a CCMenuAdvanced
  with a boundary rect, `-[PlayerListLayer initWithWidth:anchorPoint:position:]` 0x10009d410), it moves with the finger
  (`-[CCMenuAdvanced ccTouchMoved:withEvent:]`) and coasts after it (`-[InertialScroller touchEnded:node:]`), and every move is only clamped to
  the boundary (`setPosition:`); `-[PlayerListLayer updateData]` ends with `fixPosition`, the resting place the remake draws. Jake (18 Dec):
  he may have tried to scroll the list. Read as a dragged list; the clamp's exact range (from the rows' heights) was not worked out.
- **The lists' first bar, iPhone against iPad (found 16 Dec 2026).** `-[HoBarLayer setContentSize:]` puts the boundary at the height less
  `BarMenuItem spacing` (8 on both devices) and `fixPosition` pins a list that fits to its top, yet the iPhone shots have the stars' first bar 8
  points down and the technologies' 5, and iPad shot 005 both 5. What makes them differ was not read; each device follows its own captures
  (`js/skins/ios/style.css`). On the iPad the stars list's bars also stand 26 apart against the shot's 25.6 (5 px by the fourth bar), as before.

- ~~**What iOS's dismantling does with the colonists aboard (found 9 Dec 2026).**~~ **Done 9 Dec 2026:** iOS (`0x10002dca8`) and Android
  (`PerformEndTurn`) never write them, as 5.0.5 and the Palm; the remake's cap at 10 a Colony Ship is gone (`docs/status-505.md` item 14).
- ~~**iOS's battles against 5.0.5's real twins (found 9 Dec 2026).**~~ **Done 9 Dec 2026:** all 20 read line by line against the right
  twins, the same in play but for the colonists below 0 (`docs/ios-findings.md`, "Battles"; settled for 5.0.5 9 Dec, `docs/status-505.md` item 13: iOS keeps its floor). `docs/coverage-ios.md`'s 5.0.5 twins for the battle routines were checked
  by who calls whom: six were wrong (now corrected, marked "to compare again") and seven, the helpers of MakeResultMessages, are "twin unsure".
  ~~So `docs/ios-findings.md`'s "Battles" line (the same as 5.0.5, LIKELY) rests on comparisons partly made against the wrong routines. Left: pair
  the seven helpers by reading them, then compare the thirteen with iOS's.~~ Done 9 Dec 2026, the same day (`docs/coverage-ios.md`: every battle
  row paired and read line by line; `docs/ios-findings.md`, "Battles", CONFIRMED); this "Left" had not been struck. **Checked again 16 Dec 2026:**
  the pairing by the calls, in their order: iOS's MakeResultMessages (`0x100021108`) calls `0x100022b08`, `0x10002252c`, `0x100022cbc`,
  `0x100022da8`, `0x100022ef0`, `0x10002307c`, `0x100023158`, and 5.0.5's (`FUN_100803e0`) their twins in the table, in the same order
  (`FUN_10081570`, `FUN_100819f0`, `FUN_10081160`, `FUN_100816e0`, `FUN_10081230`, `FUN_10081380`, `FUN_10081810`); `0x10002307c` and
  `FUN_10081380` each call TotalShipPower (`0x10002332c`, `FUN_10081440`) and AreBattleAllies. (Android against iOS is done line by line:
  `docs/android-findings.md`.)
- ~~**Phone or tablet layout on an Android tablet's browser.**~~ Done 9 Dec 2026 for the android skin: on a touch screen it takes the app's own test,
  `+[GraphicDefines setup]` 0x1c6bc8 (a tablet when the screen's diagonal is 5.9 inches or more), from the screen, not the window, and a point is
  one screen pixel (`HODEVICE`, `js/skins/android/ui.js`); a desktop window is unchanged. Note: by that test a large modern phone (6 inches and
  more) gets the tablet layout, as the app would give it; no phone capture to check. The iOS skin still decides by the window.
- ~~**The Fire's gear list is about 1.5 x the remake's**~~ **Found and fixed 20 Dec 2026.** The remake's items were drawn at the OS look's
  button size, not the menu's: every OS look's general button rule (`button:not(.mbtn)...`, 14 px in Fire OS, 15 px in iOS 10) outranked
  `.ios-ami`'s `font: inherit`, so the list's 28 points came out as 14 (the iOS skin's iPad list too). Now `font: inherit !important`
  (`js/skins/ios/style.css`). The code (corrected): `+[GraphicDefines setup]` 0x1c6bc8 branches past all the phone sizes on a tablet
  (`bne 0x1c6d4c` at 0x1c6c18), so `kAdditionalMenuFontSize` (0x2e8b6c) keeps the file's 28.0, iPad's (24 is the phone's); a tablet's
  items are stacked 8 points apart (`alignChildrenVerticallyWithPadding:` 8.0, `-[AdditionalMenu init]` 0x2599f0), a phone's in
  columns 1, 2, 1, 1, 2 with 10. Apportable draws the words through CoreText and pango (`pango_font_description_set_size` with points
  x 1024, libCoreText 0xc8cc; the FT2 font map's resolution is pango's default 72 dpi, libpango 0x52f68), so a point is a pixel there
  too. Shot 181358's list: lines 43 pixels apart, "Give Money/Metal" 252 wide, box 272 x 307; the remake now, at the Fire's emulation
  (962 x 553 CSS pixels at 1280/962, touch): box 259 x 289, the line 226 wide. The rest is the face (next item).
- **The Fire's type.** Its words are lighter and about 7-13% wider than the remake's Roboto; it looks like Droid Sans, which Apportable's
  libCoreText names among its fonts ("Droid Sans"; libApplication lists DroidSans, DroidSans-Bold). Not confirmed, and no Droid Sans file here.
- **The star's round buttons on Android.** `+[PlanetButtons button:block:]` 0x22309c scales them by kButtonsScale where iOS uses 1, then
  `setupButtons` by 0.6 and the map's zoom; the Fire's measure about 24 pixels, which that does not obviously give at the shots' zoom. The remake
  draws them as iOS: not changed until the zoom in a shot is known.
- ~~**`tools/skin-endgame.js` with the android skin**~~ (9 Dec 2026, done): the Radical Research dialog came back after every report because the
  remake never opened it from the report, as the app does; the script's click on the report hit the remake's own "Radical projects…" button
  instead. Fixed in the skin (the Radical Research row above); the script now answers the app's dialogs while it clicks through a turn, and its
  "fresh game" check counts the iOS skins' panel bars, which are not canvases.
- **Buttons from the nominal dpi.** kButtonsScale is the screen's physical dpi x 0.36 / 44; a browser knows only 160 x the pixel ratio, so on the Fire
  (189 dpi) the remake's buttons are 76 pixels against the app's 68.

- ~~**The order of the ship types in Scrap.**~~ Done 9 Dec 2026. Scrap lists the player's designs in their list's order
  (`addShipMenu:player:` 0 … n-1), and the set-up's last step sorts that list as every turn does (`FUN_10002a38c` calls `FUN_100033e84`
  after the starting ships; 5.0.5's `FUN_1006f640` calls `FUN_10074cd0`, the Palm's `FUN_00026304` `FUN_0005253a`): for each class in turn the
  newest design goes to the back. Scout, Tanker, Satellite, Colony Ship, Fighter, made in that order, so start as Satellite, Colony Ship, Tanker,
  Fighter, Scout, shot 013's order. The remake sorted only at the end of a turn; now at the set-up too (`afterSetup`, `js/rules-original.js`:
  5.0.5, Palm, iOS, Android). Nothing else moves a design: the list is only added to (Build, the free designs of Radical programs) and
  taken from (scrapping, the 17-type limit), so shot 234's order is that sort over the designs Jake had then.
- ~~**The star selected at the start.**~~ Settled 9 Dec 2026: none. `createGame:withExtra:` and `loadGame:` call `-[SimpleServer reset]`
  0x10008fd18, whose `resetPlayerStates` makes every player state anew with the star 0xffff (`FUN_10008f140`); `-[MainGameScene onEnter]` posts
  that -1, and `-[MapLayer onEnter]` 0x10000ff44 then only moves the map (`zoomTo:` → `revealRect:duration:`, no selection) to the first star of
  the colony list (player +0x1140: the list the bars show, Savings and Technology skipped), and only when it is outside the pan rectangle. A star
  is selected only by a tap (a star, the map, a bar) or a report with a star (`doReportAction:`); a new game has no reports. So shot 005's
  Petro, selected six seconds after Start, was Jake's tap. The same list orders the app's colony bars: shot 005 has Petro (the second colony)
  above Cancer (home), the remake had them by star number. Now the iOS and Android skins list the colonies by the ruleset's colony list
  (`T.colonyList`, the `colSlots` of `js/rules-original.js`), select nothing as a game starts or loads (`T.openingSel`) and open on that
  list's first star (`fitView`, whose note had read the fallback as the first fleet's). Checked in the iOS skin, an Abundant game:
  bars Savings, Tech, the second colony, home; nothing selected.
- ~~**The opening Income and interest.**~~ Settled 9 Dec 2026, for 5.0.5, the Palm, iOS and Android alike. The app's Income line is the last turn's
  figure: shot 006 (2010) has $49,526 "(- $1,494)", from shot 005's $51,020; in 2000 it is what the set-up stored, before the second colony's cost,
  and the interest is $0. 5.0.5's own income view answers the question put here: `FUN_10098650` draws the stored net (+0x40) and interest (+0x4c),
  as the Palm's `FUN_00047f54` and iOS `-[IncomeLayer updateData]` 0x100009200 (+0x48, +0x54) do, never a forecast. Two fixes in
  `js/rules-original.js`: `projected505`'s `income` is now the stored net (`p.net505`, which the rules already kept as 5.0.5 keeps +0x40), not this
  turn's money less the losses; and the starting ships no longer work the interest out (only a purchase does: `FUN_1007e4a0` does it and then
  calls the fleet maker `FUN_1007bcb0`; the set-up `FUN_1006f640` sets +0x4c to 0 and calls `FUN_1007bcb0` alone), so a Thriving or Abundant
  start has no interest (it had $5,000 on Abundant). Checked in the iOS skin, Abundant: "Income: $51,095 (+ $0)", "(Int: $0)"; a turn later
  $49,703 "(- $1,318)". The headless games' digests are unchanged (they start at Normal).
- ~~**real-play, iOS rules at phone-l:**~~ one of 16 runs (29 Nov) failed send-fleet with the fleets dialog over the target star; the same case then passed
  6 of 6 runs, as `main` before these changes did. Intermittent, depending on the random galaxy.
  **9 Dec 2026:** 8 of 8 runs passed at 7aa4516 (`node tools/real-play.js --skin=ios --rules=ios --size=phone-l`, a new galaxy each run),
  send-fleet in every one: the test has kept target stars clear of `.ios-fd` since d534f14 (6 Dec), after the 29 Nov failure. Every run, and
  one run at 4c77b90 (before the sidebar change), gives the same three warnings, not looked into: Build's second "add" tap lands on
  `.ios-gscrim`; the Radical Research card's tap lands on its "Don't Cancel Any Program" button; plan-route's row tap selects no fleet.
- ~~**The star information over the sidebar (fixed 30 Nov):**~~ it is the map's child and the map is under the containers (`MainGameScene init` adds the map
  first), so it was put under the sidebar. **9 Dec 2026:** that fix had no effect (the star information sat inside `.ios-ui`, whose own z 6 is over the
  sidebar's 4). The map's children (the star information, the planet buttons, the satellite menu and an iPad's fleets node: `MapLayer init` adds
  them all) are now in their own layer, `.ios-mapui` (z 3), under the sidebar; an iPhone's fleets dialog is the scene's at z 6
  (`toggleFleetMovement`) and stays over it. The touches, read from the app (`docs/ios-findings.md`, "Thirteenth pass"): the bars box takes every
  touch in its rectangle before any menu, so there a button under it is out of reach in the app as in the remake. **Left (a kept difference until
  checked on a device):** where the sidebar has nothing that takes touches (the totals box, its empty background), the app passes a touch on to
  what is under it (a planet button or satellite there, or the map); the remake's sidebar takes every touch in its box. Checked: the add button
  dragged under the open sidebar draws under it, and a tap there reaches the bars box.
- **Each game kept once, 25 Dec 2026 (crossover 35):** the game in play was in the browser's store twice, as `ho5.save` and in the Saved Games list, so long games filled it twice as fast. Its row in the list has no text of its own
  now (`ho5.save.slot` names it); when another game takes `ho5.save`, the old one goes into its row first, and a full store leaves everything as it was (`storeGame` in `js/skins/classic/ui.js`). `node tools/saved-once.js` (Chromium and Firefox):
  a list from the page as it was, another game opened and back, one of 4.0.5, two tabs, a copy, a full store. Not tested: an online game between two of the app's; a tab still running the page from before today, which would lose the other tab's game.
- **The sounds, 25 Dec 2026 (crossover 22; `node tools/sounds-check-5.js`, Chromium and Firefox, iOS and Android):** the bubble plays the sound of every report it shows, the Year report it opens with too (it was silent); that report
  sounds in the list too; You Won sounded twice; a turn of your own ends in silence and 7000 is Auto Play's alone, 7007 when it stops itself (`+[SimpleServer endTurn]` 0x10008ff3c, Android 0x1e7b88). "Only Important" passes over the same
  eighteen reports as 5.0.5 (0x10001d2dc, Android 0x2bc9d4). With two people or online, which the app has not, the page's own New Turn stays. Not tested: the apps' sounds as they run.
- **Fixed 25 Dec 2026 (crossover 19):** "Your points…" with another version's rules, and the Auto Play window of 2.0's and 3.0.1's rules, opened as the classic page's windows. Both are dressed in the app's look now (`dress` in
  `js/skins/ios/ui.js`; Android loads the same file). `tools/skin-rules-check.js` passes: iOS at `phone` with the rules of 1.2, DOS, 3.0.1, 4.0.5, 5.0.5 and the Palm, at `pad` with 1.2, DOS and 5.0.5; Android at `phone` with 1.2, DOS and 3.0.1. The other rulesets weren't run again.
- **Fixed 30 Nov:** `tools/skin-remake-ios.js` and `tools/skin-endgame.js` set the New Game through the page's hidden form, as real-play does, and the end test answers the app's dialogs; both pass with the iOS and Android skins.
- ~~**(was) `tools/skin-remake-ios.js` is out of date:**~~ (fixed 30 Nov, the item above) it waits for the page's New Game form, which the iOS skin no longer shows (it fails the same way
  on `main` before these changes).

**25 Dec 2026, the star box's terraform / mine slider by the keyboard** (iOS and Android; the remake's own): it lost the keyboard after one press of an arrow, the box being made afresh around it. `node tools/gauge-keys-check.js`, Chromium and Firefox, an iPad-sized window; the iPhone's strip shares the code and wasn't tried.

**26 Dec 2026, the bars' drag** (iOS and Android): by whole points of the bar's length on this screen, research bars too (`docs/status-505.md` item 56).

**26 Dec 2026, ship types in the game's language** (iOS and Android; crossover 47 and 50): Scrap Ship Types, the fleets' popup rows ("1 Sco (4/2)") and the remake's fleet list had the class in English; the app takes it from its own dictionary's "Ship Class Names", which its French and Turkish translate (`FUN_1000358c8`, `FUN_100035be4`). The fleet list now has the app's whole wording ("one Columbus (1/1) Scout").
The app itself has no fleet, star or player lists, chat, surrender, reports, hall or rank window: its gear menu has Dip, Auto Play, Armageddon, Give, Scrap Ship Types, Main Menu and Preferences. Those are the remake's, in the app's dress. "Grav:" and "Messages" are the French app's own.

**27 Dec 2026, the app's battle screen with modern conveniences on** (iOS and Android; crossover 58): the remake's plain battle window came up in its place. Seen in Chromium with the conveniences on and off, and with 4.0.5's rules in this look.

**30 Dec 2026, battles by Space, Return or a tap anywhere** (iOS and Android, modern conveniences): `docs/status-505.md` 62.

**30 Dec 2026, an empty Colony Ship: a box when it is sent, a report only when its colony won't last** (patch): `docs/status-505.md` 66. **The players list's second line stands under the name** (patch, `playerLines`; unpatched it is offset as in the app). **No yellow frame** round a report read by keys, and Space after a bar takes the report (67).

**30 Dec 2026, Jake's play in the Android look** (iOS and Android both; seen in Chromium at 1600 x 900, 740 x 360 and 360 x 740, not on a phone):
- The players list stays where it was scrolled to when a pact is tapped (it went back to its top: the remake's fault), and so does the list of budget bars.
- With modern conveniences on, an iPad-sized players list takes the room the budget bars leave, down to the app's own size when they need it (`listRoom`). Off: the app's quarter of the screen.
- **Export and Import** are in the Ho! menu (30 Dec 2026, Jake: they were in the page's Game menu, hidden under the apps' own rules). Both looks' downloads tried in Chromium; the import not.
- **A dragged fleet goes by way of your and your best buddies' planets, not a plain ally's** (31 Dec 2026, Jake: "that's a choice", part of what the two pacts are; all four 5.x rulesets, `rs.routeBuddies`). It is the program's own
  rule (`FUN_100036674`: the pact test `FUN_10003a148`, both masks; 5.0.5 `FUN_10058830` the same); a plain ally's planet still refuels you, and "Plan route…" can stop there. The remake's modern finder had taken allies too, though the
  phones' line stayed red (30 Dec 2026). What it still adds are longer ways round than the program looks for, and the phones' line now shows them (`iosFleetPath`).
- **A computer never agrees to be a person's best buddy**, in any 5.x version: the only code that sets a computer's best-buddy bit is New Game's Best Buddies, between computers (iOS `FUN_10002a38c`; its turn, `FUN_100025a08`, sets the alliance bit alone).
- **"Buddy?" no longer costs the alliance** (patch, `buddyKeepsAlly`, `docs/fixes.md` 20; 31 Dec 2026).
- **Space no longer moves the reports behind a window or the gear's menu**: `docs/status-505.md` 73.
- **Space answers a plain message or question** (modern conveniences, 31 Dec 2026): `docs/status-505.md` 71.
- **Split fleet takes a typed number** (modern conveniences, 31 Dec 2026, Jake), in the page's box and in the app-styled one other rulesets get here.
- **The remake's own controls in the fleets box** (Stay here, Split, Plan route, the stance, Arrive late, Dismantle) **are sized in the box's points** (30 Dec 2026, Jake): the buttons were 14 pixels at every zoom and ran out of
  a box made small by a zoomed-out map. Seen in Chromium (Android look) at three zooms, Interface size 100% and 150%, and at a phone's 844 x 390.
- **Return or Enter is the check** of the app's dialogs (30 Dec 2026, Jake: it didn't confirm giving up a planet; `appDialog`), or the first of a question's own two words. Escape is still the cross.
- **"Ho! menu…"** in the gear's menu opens the remake's Ho! menu, which this look hid under every ruleset; "Auto play, any version…" is in there now, not in the gear. "Interface size…" (50% to 150%) is in it too, beside Preferences, Remake options.
- With modern conveniences on, 5.0.5's menu keys work with Shift, Ctrl or Cmd (`KEYS5`, `js/skins/ios/ui.js`): E or A (Abandon Planet's key in 3.0.1 and 4.0.5) evacuate, B, D, G, L, R, U, N, O, S, W, Q, 1, 2, = and -. Not I (nothing to hide) and Y (the lobby). Each pressed but W. The Palm had its own letters already, 5's nearly all.
- **A battle shows one shot a group's turn, and the colony's people fall with each** (they fell only between rounds): `docs/status-505.md` 69.
- **Two more fixes in the patch** (`docs/fixes.md` 18 and 19): an ally's halo is a smooth ring (`smoothHalo`), and Build Ships opens each column at the newest designs (`newestShips`); unpatched, the app's blocks and its oldest first.
