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
- **Android** (`audit/android-1.2.8/captures-fire/`): 40 shots from a Fire tablet, 1280 x 800 with Android's navigation bar at the bottom; the
  app's points are about 1.5 pixels there. Android is the iOS program recompiled (Apportable); its panel lines drawn over windows are the port's
  bug (`docs/issues-505-android.md` A1), not to copy.
- **Not captured:** any iPhone layout (Jake has no iPhone; he may borrow one later), the Hall of Fame, Master Points, Help.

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
| Fleets on the map (iPad) | 005 | **Done 29 Nov** | `FleetMovementPlanetNode includeClose` 0x1000cb2e8 is NO, so `FleetMovementDialog init` 0x1000c2f5c makes no "Fleets" title and no X, and the menu fills the box less a80 all round (`setContentSize:` 0x1000c3618); no line over the list. The rows cut off at the bottom are the app's (patch `fleetsBoxFits`). |
| Graphs shade, End Turn, gear, buttons | 005 | Matches | Sizes in points (see the captures note). |
| Title | 002 | **Done 29 Nov** (order, version) | Shot 002 is the app in a window, not full screen: its crop is not to scale. Twitter over Facebook (shot 002 and the Fire's title; the code makes the menu [facebook, twitter], its layout helper not read); the version label is `FUN_10008efb4`'s "%@ (%@)", "1.2.9 (811605)" (the remake had the e-mail's "Spaceward Ho: Version %@ (%@)"). The guy's size matches at a Retina pixel ratio (the app's enableRetinaDisplay; Jake's Mac is Retina). |
| New Game | 003, 004 | Close; unsettled | The lower rows (Your / Their Home System) sit about 30 crop pixels higher than the app's. `layoutScreen` 0x100015298 mixes shares of the screen with sizes in points, so on the Mac's 1431 x 1073 points the two scale differently in the crop and the shot cannot say which row is off; the Fire's shot 2 has another height again. Left until a capture at an iPad's own 1024 x 768 points (or the iPhone). |
| The dialogs' check and cross | 007-020 | **Done 29 Nov** | At (width - 4 a80, **4 a80**), not a80: `-[DialogLayerSprite setContentSize:]` 0x1000bcd34-0x1000bcd48 puts 4 a80 in d1 and passes it as the y (the decompile hides it). Every app dialog and the Build window. |
| The dialogs' background | 007-020 | **Done 29 Nov** | dialog-background.png as the app's nine-patch, now drawn on a canvas in device pixels (`dialogBg`): as a CSS border-image Chromium left hairlines where its nine pieces meet. The picture itself has none. |
| Radical Research, Dip, Auto Play, Armageddon, Preferences | 007-011, 014 | **Done 29 Nov** | Measured: the box at x 103, y 120 in both; the rows within about 4 pixels. (Preferences' "Remake options…" under the dialog is the remake's own way to its settings.) |
| Give Money/Metal | 012 | **Done 29 Nov** | The slider's most in full ("$257,180", "33,359"), not bnum's "$250K". The amount over the slider is still bnum's (no capture with a large amount). |
| Scrap Ship Types | 013 | **Done 29 Nov** (words); order open | Each row is `FUN_1000358c8`'s "%s (%d/%d) %s", "Stopper (2/2) Satellite", not the name alone. The rows follow the player's list of types (`addShipMenu:player:` 0 … n-1), and the app's starting types come Satellite, Colony Ship, Tanker, Fighter, Scout (shot 013); the remake's are made Scout, Tanker, Satellite, Colony, Fighter (`defaultDesigns` in `js/rules-original.js`, the 5.0.5 ruleset's file): open, below. |
| Build: one ship type | 020 | **Done 29 Nov** | A satellite's Speed has no slider (`adjustControlsFor:` 0x1000b70f4: `enableTech:1 enabled:NO` for class 5); Savings and Metal (and the totals) in full (`updateCosts` 0x1000b6704 formats with the strings object's +0xe0: "$359,249"); the slider's label is made with "000" (`SliderArray initWithStrings:…` cf_000), so its place is three digits wide and the sliders 24 points shorter, as in the shot; the name box navy (0xff5a1c18 is a b g r: 24, 28, 90; the CSS had the bytes the wrong way round, red, here and in the Send Message and Rank boxes); the name centred in its box. Dev, Pro and Metal Cost stay short (`updateExtraShipData` uses +0xe8). |
| Build: the classes screen | Fire 13 | **Done 30 Nov** (the ships' place) | Each column's ships hang at its top, under the class button: `ShipClassMenu setContentSize:` centres the ships' menu, whose `fixPosition` holds a short list to its top; the remake stacked them from the bottom. The box's height (at least half the screen) matched. Kept: iOS's class buttons shrink a long name (`Button buttonWithText:…`, minimum 6), where the Fire cuts it with "…" ("Dreadnou…"): taken as the Android port's text drawing, one shot. |
| Android: You won / You lost, Dip, Give, Scrap, Preferences, Radical Research, Armageddon, battles | Fire 6-16, 17-39 | Matches (with the iOS fixes) | The same program; the panel lines drawn over the windows are the port's bug (A1), not copied. Sizes on the Fire are about 1.33 pixels a point. |
| Battle window | 016-318 | **Done 29 Nov** (size) | Drawn at scale 1: `-[BattleStageLayer setup:]` widens the dialog (x 1.2, 744 points on an iPad) and then `setScale: 1.0`, undoing the dialogs' 0.8 of the screen; the remake drew it x 1.28 at 1024 x 768. Shot 124's window is 540 crop pixels = 754 of the Mac's points; its Arial 16 measures 15.4. Measured in the remake: 744 wide, centred; the heading 4 a80 under the top as in the shots. The frames' groups, labels and luck icons sit in the same places relative to the window. |
| Reports list (the news button) | 235, 379 | **Done 29 Nov** | Oldest at the top, newest at the bottom, opened at its end: the shots' years go up down the list (2620, then 2630) and the last report sits at the bottom with the first ones cut off; the remake listed the newest first. Sizes and pictures match in points. |
| Organize Fleets | 339, 340 | Matches | `-[OrganizeFleetsLayer initDialog]` 0x1000bfe20 sizes it by the screen and sets scale 1, as the skin does; its type looks 1.4 x bigger than the shots only because of the Mac's points (see the captures note). |
| You won / You lost | 341 | **Done 29 Nov** | `EndGameLayer` (setup: 0x10009cd90) is an ordinary DialogLayerSprite: the message, the picture centred (149 points), the check only (`enableCloseButton:YES cancelButton:NO`). The iOS skin now draws it (`youWonLayout`); it showed the page's small window. |
| The end of a won game | 341 | **Done 30 Nov** | In iOS the win report is 0x436 ("Congratulations! You won a … difficulty game and have earned … master points"), whose action is `+[EndGameLayer youWon]` as it comes up; then `doUpdateMPs` opens the rank window. The remake added it without the win mark, so You Won never opened, and showed the rank window first. Now: the report comes up with You Won over it, then the rank window, then the end card (`awardGameCenter`, Game Center rulesets only). |
| Naming a star at a new rank | (none) | **Done 30 Nov** | The field is the rank dialog's own (`RankLevelDialogLayer`), so `nameAStar.inRank` in `js/rules-ios.js`: no second Name a Star window after it, in any skin (one followed it, which `tools/skin-endgame.js` could not close). The dialog's cross is not yet kept as the app's "stop asking" (+0x373). |
| Evacuate, Armageddon's questions | 158, 343, 344 | Matches | The app's message dialog (appDialog), with the dialogs' fixes above. |
| Armageddon's map | 345-378 | **Done 29 Nov** | The explosion waits for its report: `-[MessageNode doReportAction:game:]` 0x1000137cc, run by `TurnMessageLayer updateMessageState` as a report comes up, sends report 0x46f ("…half of the stars to supernova!") to `displaySupernova:` for that year's stars and 0x43b to one star's; before it the star stays supernova_going3 (shots 345-360: red planets; 361-377: the explosion right after the report). The remake ran it as the turn opened. The rings' dust was counted in years, not turns (0x1000323c0 takes 1 a turn), so with 10 years a turn they were gone after two turns; they now fade over 19 turns. |
| Android's windows | Fire shots | Not yet compared | |

## What is left (inventory, 7 Dec 2026)

This file was written 29-30 Nov and lost in the 3 Dec history squash; it came back on 7 Dec (`docs/STATUS.md`). The display audit is
finished (`node tools/display-audit.js ios`: 5,044 routines, 0 open, 0 gaps). Open: every screen above but **Android's windows** (not yet
compared beside the Fire shots); New Game's lower rows (about 30 crop pixels, unsettled); the order of Scrap's types; the items under
"Open" below. Not captured at all: any iPhone layout, the Hall of Fame, Master Points, Help. Jake's Android issues A1 (the panel drawn
over windows: the port's bug, not copied), A2 (battle windows taller than the screen) and A5 are in `docs/issues-505-android.md`.

## Open (found, not changed)

- **Phone or tablet layout on an Android tablet's browser.** The app takes the tablet layout from the device (the Fire: 962 x 601 dp, over Android's
  600), the skin from the window's short side (600 CSS pixels or more); a browser on the same Fire reports a window under 600 high once its own
  toolbar is taken off, so the skin would lay out the phone's screen. Using the screen's size instead would change every desktop window too: left.

- **The order of the ship types in Scrap.** Not the starting order: the iOS set-up (`FUN_10002a38c`) makes Scout, Tanker, Satellite, Colony Ship,
  Fighter, each appended (`FUN_10003dfd4` adds at the end), as the remake does. But the app's list changes order in play: shot 013 has Stopper,
  People Mover, Union 76, Dagger, Explorer; shot 234 Stopper, Dagger, People Mover, then the new ones. What reorders it is not found yet.
  A lead: "a type moves to the end of the list when something happens to it" fits both shots (Tanker, Fighter, Scout moved in that order give
  013; then, Union 76 and Explorer scrapped, People Mover moved gives 234). Find the routine that removes and re-adds a type (building it?).
- **The star selected at the start.** `-[MainGameScene onEnter]` selects `myPlayerState`'s star (`selectPlanet:zoom:`); in shot 005 (Abundant)
  that is the second colony (Petro), in the remake the home star. Where a new game fills the player state is not found yet.
- **The opening Income and interest.** The app's Income line is the last turn's figure: shot 006 (2010) has $49,526 "(- $1,494)", from shot
  005's $51,020; in 2000 it is what the set-up stored, before the second colony's cost, and the interest is $0. The remake's panel shows a forecast
  ($43,577, interest $5,000). The figure comes from the shared engine and panel (`js/rules-original.js`, `js/skins/classic`): a question for
  the 5.0.5 session first (does 5.0.5's own panel show the stored figure at the start too?).
- **real-play, iOS rules at phone-l:** one of 16 runs (29 Nov) failed send-fleet with the fleets dialog over the target star; the same case then passed
  6 of 6 runs, as `main` before these changes did. Intermittent, depending on the random galaxy.
- **The star information over the sidebar (fixed 30 Nov):** it is the map's child and the map is under the containers (`MainGameScene init` adds the map
  first), so it now goes under the sidebar. The planet buttons, the fleets box and the satellite menu are the map's too and still draw over it: they take
  touches, so they wait for a check of how a touch by the sidebar's edge behaves in the app.
- **Fixed 30 Nov:** `tools/skin-remake-ios.js` and `tools/skin-endgame.js` set the New Game through the page's hidden form, as real-play does, and the end test answers the app's dialogs; both pass with the iOS and Android skins.
- ~~**(was) `tools/skin-remake-ios.js` is out of date:**~~ (fixed 30 Nov, the item above) it waits for the page's New Game form, which the iOS skin no longer shows (it fails the same way
  on `main` before these changes).
