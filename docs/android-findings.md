# Spaceward Ho! for Android: findings

Spaceward Ho! for Android (Ariton Technologies, `com.ariton.spacewardho`, version 1.2.8,
version code 1424117070, the Unix time of the build: 16 February 2015, 20:04:30 UTC) is
the iOS game recompiled for Android with Apportable, which runs the iOS program's
Objective-C, cocos2d and C++ on its own Foundation/UIKit libraries. This copy is the
Amazon Appstore build; Google Play no longer carries the game. Jake supplied it, through
a third-party extractor, so it was treated as untrusted data: read with `python3 -I`
(zipfile), llvm-objdump, nm, strings and readelf, never run or installed. Nothing was
taken into the repo.

This file compares it with iOS 1.2.9 (`docs/ios-findings.md`) rather than describing it
from scratch: every rule iOS 1.2.9 has, and that is not listed below as a difference, is
the same here. `docs/coverage-android.md` lists the routines that were read and paired.

**The program.** `lib/armeabi/libApplication.so` (4,072,204 bytes, SHA-256
`00967dc6...6a2abe428977`): one 32-bit ARM shared library (ARMv5TE, ARM mode, soft-float
calls, VFPv2 allowed), not encrypted, built by "Apportable clang version 3.5 (based on
LLVM 3.5.0svn)" with GCC 4.6's runtime. Unlike the iOS binary it keeps its dynamic
symbols: 4,005 exported names, among them every C++ routine of the rule core by its real
name (`PerformEndTurn(CGame*)`, `CreateGalaxy(CGame*, unsigned char, unsigned char)`,
`CComputerIntelligence::GoAttack(short, short)`, `CBattleStagePhone::ReviewPhoneBattle`
...), so the iOS addresses can now be named. Routines are cited by their Android address
(`0x1bc7f4`) and, where it helps, the iOS 1.2.9 twin (`iOS 0x10002dbb8`). Objective-C
methods were named from the class metadata (8,513 methods, the Apportable frameworks
included). The Amazon DRM ("kiwi", `classes.dex`) wraps only the Java side and was
ignored.

Every difference is labelled:

- **CONFIRMED**: read in the Android code or files, cited by address or path.
- **LIKELY**: the evidence points one way but wasn't read line by line.
- **UNKNOWN**: this build doesn't settle it.

## Which Android it was built for

Decoded from the binary `AndroidManifest.xml` (CONFIRMED):

| Field | Value |
|---|---|
| package | `com.ariton.spacewardho` (sharedUserId `.spacewardho`) |
| versionName | 1.2.8 |
| versionCode | 1424117070 (16 February 2015, 20:04:30 UTC) |
| minSdkVersion | 14 (Android 4.0, Ice Cream Sandwich) |
| targetSdkVersion | 17 (Android 4.2, Jelly Bean) |
| uses-feature | OpenGL ES 1.0 (`glEsVersion` 0x10000), ETC1 textures |
| screens | normal, large, resizeable; not small |
| orientation | landscape (`apportable.orientation`) |
| ABI | `armeabi` only (`apportable.abi_list`) |
| activity | `com.apportable.activity.VerdeActivity`, theme `Holo.Transparent.NoActionBar.Fullscreen` |
| permissions | INTERNET, ACCESS_NETWORK_STATE, ACCESS_WIFI_STATE |
| meta-data | `android.target_app_store` "google", `apportable.iabv3` true, a Google Play services version (left from the Google Play build; the game has no in-app purchases) |

**It does not target Android 5** (API 21): it targets API 17 and runs from API 14. The
Info.plist it carries says `CFBundleShortVersionString` 1.2.8, `CFBundleVersion` 811597
(iOS 1.2.9: 811605). The APK's files are dated 23 April 2022 and signed by
`META-INF/APKSIGNE.RSA`: the APK was re-signed when it was taken out of the store, so its
signature says nothing about Ariton.

## The short version

**Android 1.2.8 plays exactly like iOS 1.2.9.** The C++ rule core is the same source:
the same routines in the same order, every one of iOS's rule routines found again here
by name, order and size (209 pairs at first, 221 once re-paired from the decompiles on 13 Dec 2026; the rest are accessors and copies that one compiler
inlined or dropped), with the same data tables byte for byte, the same report codes and
the same random ranges. The Objective-C interface is the same classes and methods, with
the same strings, selectors and constants, apart from the platform's own parts. The
string lists, help pages, pictures and sounds are the iOS ones.

What differs is the platform, none of it a game rule:

- **no Game Center**: master points live in the preferences file, achievements and
  leaderboards do nothing, and the title screen has no buttons for them;
- **the Back key**, which closes the open window or asks "Exit Spaceward Ho?";
- **tablet or phone** chosen by the screen's diagonal (5.9 inches or more is a tablet),
  buttons scaled by the screen's density;
- no hidden "e-mail every saved game" tap on the title;
- the interface's random numbers from `lrand48()` instead of `rand()`;
- two sounds stored as Ogg Vorbis, the PNGs as plain PNGs (the same pixels), the
  launcher icon with a transparent background.

The one gap in the iOS reading, CBattleStagePhone's methods in iOS's encrypted page, is
read here and recorded in `docs/ios-findings.md` ("CBattleStagePhone, read from the
Android 1.2.8 build").

## Every difference from iOS 1.2.9

| Area | iOS 1.2.9 | Android 1.2.8 | Status | Where (Android; iOS) |
|---|---|---|---|---|
| Program | arm64 Mach-O, stripped, one page encrypted, Xcode 8.3.3 | 32-bit ARMv5TE shared library with symbols, Apportable clang 3.5 | CONFIRMED | `libApplication.so` |
| Game Center | DDGameKitHelper signs in on the title (`onEnter`), "Achievements" and "Leaderboards" buttons, banners (GKAchievementHandler) | no DDGameKitHelper, GKAchievementHandler or GKAchievementNotification classes; `GameCenterUtils` is a set of stubs: `submitScore:category:`, `reportAchievement:percentComplete:`, `addOneTo:totalNumber:` return at once, `getScoreValueByCategory:` and `getAchievementPercentComplete:` return 0; `-[WelcomeScene achievements:]` and `leaderBoard:` are empty; `onEnter` signs nobody in | CONFIRMED | `0x29680c`-`0x29682c`; `0x237708`, `0x23770c`, `0x237474`; iOS `0x10001e124`, `0x10001e150`, `0x10001df4c` |
| Title buttons | `button-achievements.png`, `button-leaderboards.png` drawn by `-[BaseHoScene addTitleAndFadedBox:]` | not drawn (the code names neither picture; both files still ship) | CONFIRMED | `0x1e35f8`; iOS `0x100007238` |
| Master points | the "master_points" leaderboard (`0x10008f8a0`, `0x10008f904`) | a number in `ho.prefs` (`CPrefsPhone::GetMasterPoints` `0x224730` reads +0x228, `SetMasterPoints` `0x224738` writes it); the award, the cap and the list of the last ten games won are iOS's (`-[EndGameLayer updateMasterPoints]`), so a game still pays once; nothing leaves the device | CONFIRMED | `0x1bc124`; iOS `0x10009d2cc` |
| Leaderboards, achievements | "master_points", "games_won"; seven achievements | the same calls are made (`doUpdateMPs`, `updateMasterPoints`) but land in the stubs: nothing is kept or shown | CONFIRMED | `0x1bbbc8`, `0x1bc124` |
| Back key | (no key) | `-[RootViewController buttonUpWithEvent:]` (button code 4, Android's Back) calls `backButtonPressed`: on the title, closes the help page if it is up (`-[WelcomeScene backButtonPressed]`), else asks "Exit Spaceward Ho?" / "Are you sure you want to exit?" with Yes and No (`promptToExit`, a UIAlertView); on New Game, goes back (`goBack:`); on Saved Games, leaves delete mode or goes back; in the game, closes the top window (`doClose:` or `doCancel`), the commands menu, the turn's message layer or the open side panel (`toggleNodes:`) | CONFIRMED (the calls and strings); LIKELY (the exact order of the in-game cases) | `0x2b4bcc`, `0x2b4d20`, `0x2b4c24`, `0x2376c4` |
| Tablet or phone | the iPad flag from `-[UIDevice userInterfaceIdiom]` (`+[GraphicDefines setup]`) | `sIsPad` = the screen's `diagonalSize` ≥ 5.9 inches (`0x40bccccd`); a phone also gets display scale 0.5 and the phone font sizes; `kButtonsScale` = (dpi × 0.36) / 44 when that is above 1, else 1, divided by the content scale factor | CONFIRMED | `+[GraphicDefines setup]` `0x1c6bc8`; iOS `0x100008548` |
| Map zoom | maxScale 1.5 on iPhone, 2.0 on iPad | the same numbers, chosen by the 5.9-inch rule above | CONFIRMED | `-[MapLayer init]` `0x2096c8` |
| Hidden e-mail | a tap on the "Ho" name on the title (`touchInHoName:`, from `ccTouchEnded:withEvent:`) e-mails every saved game (`-[WelcomeScene email]`, MFMailComposeViewController) | gone: WelcomeScene has no touch, `touchInHoName:` or `email` methods. E-mailing one game from Saved Games (`-[SavedGameScene emailGame:]`) is kept; whether Apportable's mail sheet works on a device is UNKNOWN | CONFIRMED | `0x1b61f0`; iOS `0x10001e17c`, `0x10009b5c8` |
| The interface's random numbers | `rand() >> 4` | `lrand48() >> 4` (Bionic): the same use (hints, Kansas and Hope, auto play), a different sequence | CONFIRMED | `CMiscUtils::AsyncRND` `0x224994`; iOS `0x10003cb08` |
| Sounds | "Angel Choir 2.aif" (AIFF, 24-bit stereo, 7.43 s, 1,969,226 bytes), "ho.mp3" (MP3, 1,922,069 bytes) | both Ogg Vorbis under the same names, stereo 44.1 kHz, about 45 kbit/s, the same lengths (7.43 s, 96.05 s); 36,456 and 565,484 bytes | CONFIRMED | the APK's `Angel Choir 2.aif` and `ho.mp3` (in its `assets` folder) |
| Pictures | Apple CgBI PNGs, binary plists | plain PNGs and XML plists; all 433 pictures decode to the same pixels and every plist to the same content | CONFIRMED | `assets/` |
| Launcher icon | `AppIcon*.png` (the planet on black), `Assets.car` | `res/drawable*/icon.png`, 512 × 512: the same planet with a dark outline on a transparent background; no AppIcon set, no `Assets.car` (whose "logo" picture is iOS-only) | CONFIRMED | `res/drawable-xxhdpi/icon.png` |
| Fonts | "Arial" (iOS's) | the game asks for the same "Arial" (the name `+[GraphicDefines fontName]` hands out); Android has no Arial, so Apportable's UIFont substitutes a system font (Droid Sans or Roboto by the strings in the library). The four bundled fonts (`com.apportable.system/fonts`: Droid Naskh, Droid Sans Hebrew ×2, Droid Sans Thai) are Apportable's fallbacks for scripts the game doesn't use | CONFIRMED (the name asked for); LIKELY (the face drawn) | `.data` `0x2e8ba4` |
| Points and pixels (9 Dec 2026) | a point is 1 (2 on Retina) of the screen's pixels, by the device | a point is one screen pixel on every device: `-[UIScreen preferredMode]` 0x117194 returns `[UIScreenMode emulatedMode:8]`, `[UINativeScreenMode nativeMode:NO]` 0x11775c, native pixels at scale 1 (mode 10, which would pick the scale by the dpi, is not used); `__ccContentScaleFactor` 1. On the Fire the Graphs shade (200 points) measures 200 pixels | CONFIRMED (code and shots) | 0x117194, 0x11775c |
| Button size (9 Dec 2026) | `DAT_100148a68` (1) on End Turn, the gear, `PlanetButtons button:block:` | kButtonsScale = the physical dpi x 0.36 / 44 when over 1 (a 44-point button is 0.36 inch), divided by the content scale: End Turn and the gear (`-[TurnMessageLayer init]` 0x2bb960, 0x2bbafc), the dollar and news buttons (`menuWithName:selector:` 0x1ebfcc), the iPhone Graphs button, `+[PlanetButtons button:block:]` 0x22309c, `addTitleAndFadedBox:`. 1.546 on the Fire HD 8 (189 dpi): 68 pixels, as the shots. A browser knows only 160 x its pixel ratio, so the remake's are 76 there | CONFIRMED | `+[GraphicDefines setup]` 0x1c6d4c-0x1c6e0c |
| Battle window's scale (9 Dec 2026) | `-[BattleStageLayer setup:]` ends with `setScale: 1.0` | no `setScale:` (0x232630): the window keeps the dialogs' scale and outgrows the screen (Jake's A2); the remake does this with the android rules and skin, the patch's `battleScale` undoes it | CONFIRMED | 0x232630 |
| New Game's Back and Start (9 Dec 2026) | StarMenuItem font Arial 24 (iPad), each item scaled to 1.5 x the large element height / its height | the font is the element height (`f2uiz`), no scale; at (W - 3 a, 3 a) in both | CONFIRMED (code and Fire 181006) | `-[NewGameScene newGameOptions]` 0x20e6a0-0x20e6b8, 0x20e808-0x20e85c |
| Analytics | none | Apportable's runtime carries Mixpanel and an advertiser-ID manager, but no game class calls them | CONFIRMED (no caller in the game's classes); LIKELY (Apportable's own telemetry) | `+[Mixpanel initialize]` |

Built since: Saved Games (slots in the browser, Download for the one-game e-mail) and the help page as a screen, without the Game Center buttons (`rs.screens`).

## The same as iOS 1.2.9

- **The end of the game's windows**: `+[EndGameLayer youLost]` `0x1bba44`, `youWon`
  `0x1bb9fc`, `setup:` `0x1bba8c`, the same methods as iOS's (`docs/ios-findings.md`, "The
  end of the game's windows"); built the same (`rs.youLost`, from rules-ios). LIKELY (paired
  by name and size, not read line by line).

Checked and the same (CONFIRMED unless marked). The method is in
`docs/coverage-android.md`.

- **The rule core.** Every routine of iOS's rule core was paired with its Android twin
  by name, order and size, band by band (battles, battle records, computer players,
  set-up, the turn, fleets and routes, ship costs and buying, CPlayer, reports, money
  and ranks, CPrefs): 209 pairs (221 after the re-pairing of 13 Dec 2026, `docs/coverage-android.md`), the sizes in the ratio a 32-bit ARM build gives
  (0.6-0.9 of Android's). For every pair the calls to `CMiscUtils::RND`/`AsyncRND` and
  `CPlayer::AddNewMessage` were listed with their constant arguments: **the same random
  ranges and the same report codes on both sides** (the turn `PerformEndTurn` `0x1bc7f4`
  and its body `0x1bc904`, 35,228 bytes = iOS `0x10002dbb8`/`0x10002dca8`: 87 report
  calls against iOS's 82, where one compiler duplicated or merged a call; every code
  on one side is found on the other). The differences left by a scan of the
  remaining immediates were each traced to the compilers (32-bit structure offsets,
  `x < 10001` for `x <= 10000`, constants built with `orr`, magic-number division) and
  none to a rule. LIKELY for the inner loops, as for iOS (read for structure and
  constants, not line by line).
- **Battles, line by line (CONFIRMED, 9 Dec 2026).** Android's machine code
  (`llvm-objdump --mattr=+v6`, `decompiled/android-1.2.8/tools/dis.sh` in the private repo)
  read beside iOS's decompiled C, instruction by instruction, for `DoBattleStage`
  `0x226804`, `EverybodyNotAllied` `0x226f44` (and iOS's machine code, where the C lost
  its return value), `DoOneBattle` `0x22702c`, `CalculateGroups` `0x228528`,
  `SomeoneStillShooting` `0x2288c8`, `HaveGroupShoot` `0x228970`, `FindBestTarget`
  `0x229050`, `AreBattleAllies` `0x2291ec`, `CreateGroupsForPlayer` `0x229300`,
  `CreateOneGroup` `0x229544`, `ZeroFleetsAtStar` `0x229b58`, `DetermineApparentOwner`
  `0x229ce8`, `TotalAllEnemiesShipPower` `0x229f1c`, `ResolveVictorFleetsAtStar` `0x229ffc`,
  `CountNumShips` `0x22a254` (inlined on iOS) and `TotalShipPower` `0x22a29c`. **No
  difference in play.** The same order of steps, branches, tests and stores; the
  structure offsets are iOS's less the 64-bit pointers (battle record +0x16 for iOS's
  +0x1a, player +0x1164 for +0x1180), the virtual slots half iOS's. The constants were
  checked as values: the seed `% 5000` (`0xd1b71759`, shift 44), a ship type's +0xf4 `/ 5`
  (`0x66666667`), the planet group's size `(+0xc + 199999) / 200000`, the attitudes ±9 with
  −2/+1 and +1/−2, the apparent owner's weights 30000 and 10000, fleet
  +0x70 cut by 10 a ship lost of type kind 4, and the spacing sums (+5, +72 + 20, + 32). The
  differences are the compilers': Android's division has no zero check (`__aeabi_idiv`;
  no divisor here can be 0), and a bit test by a player number of 32 or more gives 0 on
  ARM and wraps on arm64 (never reached: a game has far fewer players).
  **13 Dec 2026, the five battle-window routines**, from the Ghidra decompile beside iOS's C and,
  for the constants, the machine code: `MakeResultMessages` `0x227540` (iOS `0x100021108`),
  `GetNumDrawnShips` `0x229718`, `CalcShipPileDimensions` `0x229774`, `CalcShipMsgInfo`
  `0x229888` and `CalcRemainingEnemyPop` `0x229a78`. **No difference in play.**
  `MakeResultMessages` is more than reports: it also sets the star's crowded count `RND(10,20)`,
  the known-star records, the relations after a battle (`RND(-30,-10)`, `RND(-100,-50)`,
  `RND(-200,-100)` or the value remembered), a computer player's share of metal for defence, player
  +0xb2 (the remake's `metalDef`; 5.0.5's +0xae): when its colony was attacked and the player isn't the
  turtle (style, +0xc6, 2), +10 held to 60..99 if it lost the star (not in the battle's `mVictors`,
  +0x18) with more than 20 people there, then +5 held to 30..99 while under 70; the payout ×5/4 with
  the recycling discovery (player +0x92 bit 0x10, 5.0.5's +0x8e); and the enemy estimate +0x18 =
  power + ((W+2)²(S+2)·⌈pop/2500⌉)/570 + 1, with the enemy colony's Weapons and Shields from the battle
  record's +0x14 and +0x16 (the remake's `aftermath505`, the same). It also adds to three of the six
  tallies at player +0x1124-0x113b (iOS +0x1128-0x113f, a block of six ints in the binary's `CPlayer`
  type encoding): +0x1128 gets the record's +0xc less its +0x10 (and is changed by the turn too),
  +0x112c and +0x1138 the record's +8 and +6; +0x1130 is added to by `BuildAShip` and `BuildAFleet`,
  +0x1134 by `ZeroFleetsAtStar` and `ResolveVictorFleetsAtStar`. Nothing uses them: on iOS every
  access in the whole binary to the six (+0x1128-0x113f) is the set-up's store or a change in place,
  never a read for anything else; only the save copies them and the debug `dump` (never called)
  prints them. All the same, with the same report codes
  (0x40d, 0x3f3, 0x47f, 0x40c, 0x40e, 0x430, 0x42f) and the same `RND(1,2)`, `RND(1,3)`, `RND(1,5)`
  branches. The divisions were checked as values: ÷2500 (`0x68db8bad`, shift 42), ÷570
  (`0xe5f36cb1`, add, shift 9), ÷10 (`0x66666667`, shift 2). `GetNumDrawnShips`' exponent is
  0.6800000071525574 on both, capped at 30.
- **Computer players, line by line (CONFIRMED, 13 Dec 2026).** Ghidra 11.4.2's C of all 51
  `CComputerIntelligence` routines (`0x1c83e0`-`0x1d09e8`; image base 0x10000, decompile in the
  private repo's `decompiled/android-1.2.8/`) read beside iOS's and, for the 21 steps of the turn, 5.0.5's.
  **No difference in play.** The same steps in the same order; every test, formula, priority,
  cap and random range; the 50-wish list and its carrying out (`PerformActions` is 5.0.5's step-17
  jump table); every route the computer plans passes 7 as its new leg cap, as on iOS and 5.0.5;
  ScrapOldShips' range slip and the Diabolical second stop measured from the fleet's own star
  (`docs/fixes.md`, `scrapRange` and `secondStop`) are there too, and FindCloseEnoughColony's mode 4
  answers the last colony slot, as released. Offsets are 5.0.5's in the computer's own record and
  5.0.5's + 4 in the player's (iOS's less 4); the step-4 distance table (game +0x260) is
  `CGame::CalcArrayDist` itself. Each magic-number division was turned back into its divisor from
  the literal in the file (÷3, ÷6, ÷7, ÷10, ÷30, ÷100, ÷570, ÷1000, ÷1250, ÷2500), and every
  divisor Ghidra dropped from an `__aeabi_idiv` call was read from the machine code (MsgReactDetermineAllies'
  gift by player +0x40, or 250; the chained stops' arrival turns by the fleet's speed; the research
  shares by the colony's total). The thresholds match iOS's: 400001, −999, 700001, −10001 / 689998,
  −50001 / 649998, 2000001, −30000. Android's three extra routines (`AddSavingsTechActions`,
  `SpendPercentOnTech`, `SpendAmountOnShips`) are what iOS inlined. The only differences are the
  compilers': a division by zero is 0 on arm64 and goes to `__aeabi_idiv0` on Android (never reached:
  each divisor is a fleet's speed, a design's power or a nonzero total).
- **The set-up, line by line (CONFIRMED, 13 Dec 2026).** `CreateGalaxy` (`0x2aac58`, iOS
  `0x10002a38c`) and its four helpers read beside iOS's. **No difference in play.** The seed (÷5000)
  and the star count (layouts 5 and 7 and the rest, 19..220); the six layouts (spiral, clusters, circle,
  grid, scatter, hex: the ring and angle steps, the 20 and 50 tries, 70 and 63); the name shuffle;
  every star record (temperature, gravity, metal, the 25·2^e and 1..5 draws); the computers' levels and
  ranks from IQ; the money and metal by level (8000/200000, 20000/350000, 30000/500000, 41000/625000,
  51000/750000); the starting techs, home star and Abundant star; every personality, including the
  human's and the buy defaults (60, 120, 60, 120, 120, 100, 30, 60; iOS's packed copies at
  `0x1000cf1a0`/`0x1000cf1b0` read from the binary and the same); the five starting designs and
  fleets; the three report entries (−100000, −50000, −7500); the allied humans and allied computers
  (+1000 regard); the start-order shuffle. The ring layout (`sub_2af018` / `0x10002d5b4`, ÷34, ÷3, the
  360/remaining step, whose divisor was read from the machine code at `0x2af208`), the home stars
  (`sub_2af3cc` / `0x10002d85c`: 20 tries, a minimum distance from 20 down to 0 by 4, 25 tries each)
  and the two 4-ly checks (`sub_2af6f8` / `0x10002da74`, `sub_2af76c` / `0x10002db10`) are the same.
  Offsets are iOS's less 0x10 (less 0x20 for the later pointers) in the game, less 4 in the player.
- **The turn, line by line (CONFIRMED, 13 Dec 2026).** `PerformEndTurn` (`0x1bc7f4`, iOS `0x10002dbb8`),
  the turn itself (`sub_1bc904`, iOS `0x10002dca8`, read end to end) and its eleven helpers read beside
  iOS's, with the divisors, call arguments and tables Ghidra dropped read from the machine code. **No
  difference in play.** The turn's start (the random offset, +10 years, the cheat checksum, the computers'
  turn, debt and its starvation formula); scrapping refunds (3/4, 7/8); upkeep; terraforming and mining
  (`MoneyToTemp`, the 8x²/7 and 3x²/2 refunds); research (√(spend/150)·8/10, ÷200 for the last two techs,
  the pow(l/100, 2.5)/3 and (l/100+6)² costs, RND(0,40) and RND(0,80), the 6000 cap, level 50, the demo
  caps); the twenty Radical discoveries and their odds table (7, 5, 7, 4, 4, ... on both, read from both
  binaries); battles; galaxy growth; supernovas (7% duds, the radiation RND(40,60), the spawn test after
  2749); savings interest; tankers (×50, the Valdez leak, 1 in 250); colony growth and profit (the ideal,
  500000−12x, ×11/10, ÷10000, the √ and log terms, −7500); colonizing and exploring (including the
  "computers know all" quirk before 2100 exploring only the first n stars, as on iOS); allies' reports,
  star sharing, the supernova warning; eliminations, the diplomacy relay, gifts; the ±1e9 clamps; the
  2010 discovery; the population milestones; alliance messages; the colony sort; `SaveGraphInfo`
  (÷10, ÷50, 5009/3009/2009); `CalcCurGameRating` (the same fifteen arguments in the same order, game
  offsets −0x10); `CalcCheatCheckSum` (the same ten fields); the share normalising to 1000
  (`sub_1c6584`); the trip length, ⌈distance/speed⌉ (`sub_1c6a10`); and the report codes throughout.
  One compiler difference, not a rule: Android divides through `__aeabi_idiv` without iOS's guards
  against zero (where iOS gives 0, Android would stop with a division by zero; whether any of these
  divisors can be 0 in play was not checked).
- **Fleets, routes, costs and buying, line by line (CONFIRMED, 13 Dec 2026).** The 43 routines from
  `NewFleet` (`0x201b48`) to `GetFleetPowerfulShipType` (`0x205644`) read beside iOS's. **No difference
  in play.** New fleets (Tankers start with 10 fuel a ship), splitting, the ship counts by class, a
  fleet's speed and range (the slowest and shortest of its types), its name (the type with the largest
  count × field +0x1c, first wins a tie; " +%d" for the rest, and "%s (%d/%d) %s", "%s %s (%d/%d) %s",
  "%d %s (%d/%d) %ss", "1 %s (%d/%d)", "%d %s (%d/%d)s" read from both binaries), the path given to a
  fleet (each leg ⌈distance/speed⌉), the fleets at a star and their display order, the fleet type
  (11 when empty; 9, 7, 8, 10 for the mixes), metal and power totals, `DeterminePath` (the hop cap
  7·range within 42..120, ÷range, at most 7; the direct jump and its refuel flag; the candidate stars,
  the 6-ly detour, the depth-first search with its "+2" pruning and tie rule; the straight route when
  nothing beats three times the distance), `GiveTypeCoolName`, `CalcShipCosts` (every branch, and the
  constants 2.381, 0.36, 1500, 500, 22500, 3000, 1000, 45000, ÷20, ÷40, ÷50, ÷300, ÷250 and the
  1,000,000 cap, read from both binaries), `CalcShipPower` and `BuildAShip` (both bump the star's build
  counter even when the ship can't be paid for). Nine Android-only routines here are never called on
  Android; three pairs were re-matched (`docs/coverage-android.md`).
- **CGame, line by line (CONFIRMED, 13 Dec 2026).** Every CGame routine with an iOS twin read beside
  iOS's (re-paired from both vtables; `docs/coverage-android.md`). **No difference in play.** The
  constructor and destructors; the human counts at the end (the alive mask at +0x1bc, iOS +0x1cc); 
  `StartGame` (2000 for a 1999 start, the players appended, the game made); `BeginBuildingMode`;
  `EndMyTurn` (0x1394 when the player's flag at +4 is set; otherwise, when the game's short at +0x64 is
  not 0, the player's +0x98 gains that value less the player's +0x9c, if positive and at most half the
  value, and is capped at twice it); the player, galaxy and game blocks (0x13a0 for a
  wrong game id); `CreateDistArray`; `AreAllies` and `AreBestBuddies` (both masks, either side, below 16
  players); `SlowCalcDistance` ((short/3 + long + 9)/10 from the ÷3 and ÷10 read in the machine code,
  then max(3, (3d+3)/4) once for each galaxy-growth step). `GetGameBlock`, `UpdateConnectionStates`
  and `rdanewGame` are never called on Android.
- **The reports, line by line (CONFIRMED, 13 Dec 2026).** The report routines beside iOS's. **No
  difference.** `GetDateMessageNumber` (report 1012 of a year); `CreateTempString` (from both machine
  codes: x = t + 720 − home, shown as x/10 and the tenths of |x|, or with the player's flag as
  (5x − 1800)/90 and the tenths of |(5x − 1800)/9|); `PlayReportSound` (the sound of all 82 codes and
  the default, by script); `DetermineFocusStar` and `GetReportIconIndex` (every case, by script; iOS's
  were paired with the wrong routines until this reading). `GetReportString`: both decompiles drop the
  arguments of its `sprintf`, so both builds were run in an emulator (unicorn, the private repo's
  `research/android-reports/`), each with the same game, players, stars and message, for report codes
  500 and 999-1157, three sets of field values and both settings of the player's flag, with stubs for
  the string and number formatters and the iOS templates (`objectdictionary.plist`, "Report Window
  Templates" and "sprintf Templates"): the same strings, formatter calls and arguments, as many as each
  template reads, in all 960 runs. `SetPlanetTypesForStar` (Android `0x24d938`, iOS `0x100038934`,
  read from Android's machine code) is the same too, including the unsigned comparison that gives the
  two lightest gravity bands (below 60 % of the home gravity) the same type, 2, as the heaviest (175 %
  and over), where the bands between get 3.
- **CPlayer, line by line (CONFIRMED, 13 Dec 2026).** Every CPlayer routine beside iOS's. **No
  difference in play.** The same: the constructor (five arrays of 0x1c, 0x2c, 0x96, 0x3c and 0x2c
  bytes, the 0x30-byte player info at +8, iOS +0xc) and destructors; `EndTurn` (+0x9c added to +0xa0
  and cleared, the flag at +4, iOS +8, set); `GetPlayerStarNum`; both `AddNewMessage` (at 80 messages the oldest
  10 go, 0xd20 bytes moved, and +0x158, iOS +0x15c, drops by 10, not below 0; a text is cut at 0x27,
  39, characters); `GiveBarPercent` (a new level over 1,000 counts as 0; the most a bar can take is 1,000,
  but 0 for a row whose +0x13 or +0x14 is set and whose +0x18 is under 0xfffe: Android's
  `ComputeMaxPercent`, which iOS inlines); `DetermineNewLevels` (the same share-out, rounding up, in both directions, then the same two
  passes of single steps when the total is outside 990-1010; Android's constant is -990);
  `GetPlayerBlock` and `SetPlayerBlock` (the same record: the info, 0x1104 bytes of body, then the
  five arrays, compressed; on a failed expand both return 1 without freeing the buffer); and
  `DetermineStarQuality`, the star rating (÷10, ÷330, ÷527 and the same limits 256, 200, 500, 23,
  40, +1 for more than 10,000 metal, at most 20). One test differs, and it never fires: Android
  returns 0 at once when the star's gravity is 0 (`0x27f8d0`, from its machine code), where iOS
  divides by the smaller gravity (an ARM64 division by 0 gives 0) and 5.0.5 by the star's. A
  star's gravity is set only by `CreateGalaxy`, at 25 or more (home 50-200, its neighbours home
  ±20-50 %), and copied into the player's record when explored, so no star has gravity 0.
  `ComputeMinPercent` (it returns 0) and `dump` are in the symbol table only, never called.
- **CServerGame, line by line (CONFIRMED, 13 Dec 2026).** The seven routines with an iOS twin, beside
  it: **the same.** `SaveToFile` and `CreateFromFile` write and read the same record (format 1, the
  players' 0x30-byte info, 0x48 and 0x148 bytes of game set-up, then the archive); a loaded game's
  star named "Sparks McGee" is renamed "SparksMcGee" on both; a failed load gives 0x139e.
  `AddNewPlayer` (refused with 0x1390 once the game has begun and 0x13a2 at 8 players; the game's
  byte at +0x5b, iOS +0x6b, is copied into the player's info at +0x21 unless it is 9), `StartGame` (0x1390, 0x1391, else `CGame::StartGame` with
  "*SERVER*"), `ReadyForTurnUpdate` (true when CMiscUtils' slot 0x88, iOS 0x110, returns more than the game's
  +0x270, iOS +0x29c, the game has begun, and of the first (players − the game's byte +0x54, iOS
  +0x64) players, at least one has +0x30 set, iOS +0x34, and every one that has it has its flag
  at +4, iOS +8, set),
  `FillInfoGameQueryRec` and `FillInfoJoinedRecPlayerInfo` (each player's info, then up to 8 open
  places, as many as fit under 16, named from the game's +0x68, iOS +0x78, marked "CantDo\r\nIt", their last byte the value
  passed or 4 when it is 9; the same 11 bytes on both). Android's constructor, which iOS inlines, sets the same
  four fields to 0. `RemovePlayer`, `ChangeGamePreStart`, `ChangeGCRPreStart` and
  `FillInConnectionInfo` are in the symbol table only, never called, and
  `GetPlayerIndexForClientRef` is called only from `ChangeGamePreStart`.
- **CMiscUtils, line by line (CONFIRMED, 13 Dec 2026).** Its 26 routines with an iOS twin, beside it,
  re-paired from the two vtables (Android's CMiscUtilsPhone `0x3dd970`, iOS's `0x1000fddb0`, slot for
  slot) and by what each does. **No difference in play found.** The same: `GetRandomNumber` (the next
  of the 5,000 numbers, back to the first after the last), `SetRandOffset`, `RND` (the number modulo
  top − bottom + 1, plus the bottom; the bottom when they are equal), `AsyncRND` (the same arithmetic
  on `lrand48()` >> 4, iOS `rand()` >> 4: the interface's numbers, as recorded above), `Cosine`,
  `Sine` and `WpnRatios` (their tables byte for byte), `CalcInterest` (debts: 15 %, 10 % with the
  borrowing bonus, divided first below −10,000,000; savings: 10 √s, at most half, +50 % with the
  saving bonus), `AddAngles`, `intPower`, `MoneyToMetal` (20 √m, 25 with the mining bonus),
  `MetalToMoney` (m²/400 or /625, (m/400)·m above 25,000), the master points (the rank table, the
  points for a rank and a rank and a half, the most a game can earn, and pow(3, (rating − 30)/10)
  from a rating of 10, 0 below, at most 10,000,000), `CalcGameRating` (the same six terms, the
  same 0.9, 0.95 and 0.97, the same time-limit steps, between 30 and 140; Android's decompile
  drops a conditional move and iOS's the 140 cap, so both were read in machine code there), the
  string routines (`TruncCopyCStrToCStr`, `GetPStringByID`, both `CaseInsensEqualString`,
  `CaseInsensCompareString`: each C library's case table, the same for ASCII; bytes above 127
  were not compared) and `ClearMemoryBlock`. `LongToNiceString` and `LongToNiceShortString`,
  whose `sprintf` arguments both decompiles drop, were run in the emulator on both builds
  (the private repo's `research/android-reports/nice.py`): 4,096 numbers, each with the flag
  0 and 1, the same strings ("-1,234,567", "($1,234,567)", "12,345K", "$12.345M", "-1.23M"…, with
  "$" standing in for string 27). Android's 18 other CMiscUtils routines (the serial numbers, the
  galaxy-size and time-limit sliders, trimming and number reading) are never called. One edge is
  open: `RND` with a top one below its bottom divides by 0; iOS's ARM64 division then gives 0 (the
  raw random number plus the bottom), Android calls the device's `__umodsi3`, whose answer isn't in
  this library. **Settled 13 Dec 2026: no call can pass such a range**, so the edge never arises in
  play. `RND` (`0x224958`) has 148 calls, all in the rule core (`CreateGalaxy` 79, `PerformEndTurn` 32,
  the computer players 24, the battles 11, the discovery deal 1, `GiveTypeCoolName` 1); `AsyncRND` has
  no call. Every one was
  read: most take two constants; the others are a count less 1 inside a test that the count is above
  0 (players, stars, a fleet list); the game's stars, held to 19..220 when the galaxy is made, or the
  257 names in "Star Names" (`objectdictionary.plist`, the same in en, fr and tr on both builds); a
  top of 10 times a number, which can't be -1; `(-n, n)` or `(-(n/2), n/2)`, which can't be lo = hi + 1;
  `(k, 2k)` with k at least 1; a supernova's `(max(100, 10000/d - 1000), 10000/d)` with d from 1 to
  10; the population growth's `(0, cap/k)` with the cap held at 10 or more; and the turn's pick of a
  discovery, `RND(0, n - 1)` over the bits 0-19 of player +0x111c, called only when the mask isn't 0.
  That mask's bits are set only by the discovery deal (`0x1c66f8`), from `RND(0, 99)` over a table of
  20 weights that sum to 100 (`0x2d1e28`: 7, 5, 7, 4 nine times, 8, 6, 6, 5 five times), so only bits
  0-19; they are cleared only by the turn and by the Radical Research window (iOS `0x1000a3ac8`), each
  removing a bit that is set. `CCompress::Compress` and
  `Expand` are a plain copy on both: neither build compresses its saved games.
- **CPrefs, line by line (CONFIRMED, 13 Dec 2026).** Every CPrefs routine beside iOS's. **No
  difference in play.** `ResetPrefs` sets the same defaults field for field (the name "Peter" when
  the system gives none, 180 for each share, the two sets of game settings, the sliders), and
  `GetDialogTimeoutSeconds` is the same (600 unless set; a set 0 counts as 1). Two differences
  outside play: the record's size word (+10, iOS +0x12) is 0x2e4 on Android and 0x300 on iOS, each
  build's record size; and Android's constructor copies three bytes it never set (from the stack,
  `sp+0x11`-`0x13`, into +0x2e9-0x2eb, between the last field and the arrays), where iOS clears the
  whole record first; `ResetPrefs` doesn't touch them on either. `CPrefsNoSave` is never built.
- **The tables**, byte for byte: the 5,000 random numbers (iOS `0x1000d0fbc`, Android
  `0x2d2b5c`), the hit table (`0x1000d0f04`, `0x2d2aa4`), the 25 ranks (`0x1000cf1f4`,
  `0x2d7c60`), the demo caps (`0x2d1e50`), the difficulty rating's 0.9, 0.95, 0.97 (in
  `CMiscUtils::CalcGameRating` `0x225c18`), the bars' log scale (77, 32.11, 2.302, 10 in
  `-[HoBarLayer initHLogBarAmts]` `0x1babd8`); the CPrefs defaults in
  `CPrefs::ResetPrefs` `0x1b4e20` (IQ 70, 4 computers, size 20, density 10, shares 180 and
  Radical 100, budget 650/250/100, Abundant 550/200/150/100).
- **The computer players**: the 45 routines of `CComputerIntelligence` (`0x1c83e0` ...
  `0x1d09e8`) in iOS's order; three tiny ones (`AddSavingsTechActions`,
  `SpendPercentOnTech`, `SpendAmountOnShips`) are inlined on iOS. Same calls, the same
  random ranges and message codes.
- **Battles**: `CBattleStage` (`0x226754` ... `0x22a35c`) = iOS `0x10002066c` ...
  `0x100023428`. The Android names also name the iOS routines the iOS reading
  described by what they do: `0x100020ce0` is `DoOneBattle`, `0x100021108`
  `MakeResultMessages`, `0x100021bf0` `CalculateGroups`, `0x100021ebc`
  `SomeoneStillShooting`, `0x100021f64` `HaveGroupShoot`, `0x1000223e8`
  `FindBestTarget`, `0x100022608` `CreateGroupsForPlayer` (the full list is in the
  coverage file).
- **New Game**: `-[NewGameScene updateCreationInfo]` `0x211b8c` writes options 7 and adds
  0x20 for Best Buddies; `newGameOptions` `0x20e4bc` has the same sliders and strings
  ("1"-"8", 50-200 in tens, 10/20/30/50); `startGame:` `0x21224c` and
  `SetupExtraGameInfo:` `0x211fa4` the same.
- **Hints, star names, every string list**: `en.lproj`, `fr.lproj` and `tr.lproj`
  `objectdictionary.plist` are identical in content to iOS's (27 lists each): the 42
  touch hints, the 257 star names with "Hope" and "SparksMcGee", the alerts and report
  templates. The hint a turn is iOS's (`AsyncRND(4, count)` in the turn). The help pages
  (`help_index.html`, `help_index_iphone.html` and their pictures, en/fr/tr) are byte-
  or pixel-identical.
- **Evacuate**: `+[AdditionalMenu tryEvacuatePlanet:]` `0x25a474` asks with templates 36
  and 18, Kansas (Alert 38) and Hope (Misc 123) one time in three, names compared whole
  ignoring case ("kansas", "hope"); `reallyToggleEvacuate:player:` `0x25a30c` the same.
- **Allow Debt**: `-[BuildSingleShipDialog initDialog]` `0x2b006c` builds the No/Yes
  switch at No; `determineCapacity` `0x2b3020` stops at Ship Savings with it off and at
  the borrowing limit with it on (9,999 when nothing else limits the count).
- **Organize Fleets**: OrganizeFleetsLayer's methods (`move:from:to:` `0x1e2af0`,
  `scrapFleet:` `0x1e1448`, split, group, the pinch, the stance and late-arrival
  buttons) call the same selectors and rule helpers; only structure offsets differ.
- **Touch**: CCLayerPanZoom (`init` `0x28d918`: maxTouchDistanceToClick 15, edge speeds
  100 and 1000, rubber 0.5 and 0.2 s, max 3.0) and its touch handlers, InertialScroller,
  `-[MapLayer init]` (mode 0, rubber 0, maxScale 1.5/2.0), `pickStar:` (2,200, offset
  +5/−10), StarNode and FleetMovementMenu touches: the same constants as iOS's "Touch
  controls". Apportable delivers Android touches to the same cocos2d callbacks
  (`Java_com_apportable_ui_Window_nativeTouchesBegin` ...); there are no Android gesture
  detectors in the game. The only touch difference is the tablet test above.
- **The rest of the interface**: the auto play window, Preferences, Dip Into Savings,
  Give, Armageddon, Radical Research, Scrap Ship Types, the rank window (11 letters), the
  battle window (BattleStageLayer, BattleShipNode): the same selectors and strings.

## What an 'android' ruleset, skin and OS look would need

**Ruleset `android`** (family `'5'`, edition `{ version: '1.2.8', name: 'Android',
platform: 'Android phones and tablets', year: 2015 }`, skins `['android']`): the `ios`
ruleset (`js/rules-ios.js`) unchanged. Every rule is iOS 1.2.9's; master points already
stay local in the remake, which is now also what this version did. No achievements.
(When Ariton first put the game on Android is UNKNOWN from this build: 2015 is this
build's date.)

**Skin `android`**: the `ios` skin's art and sounds, which are the same pictures and
sounds (`assets/skins/ios/`, nothing new to extract), with:

- the title without the Achievements and Leaderboards buttons;
- tablet layout when the window's diagonal would be 5.9 inches or more, else the phone
  layout (iOS: iPad or iPhone);
- text in the system sans (Roboto on Android 4.x, Droid Sans on older phones) where
  iOS used Arial;
- the Back key: Escape (or the browser's back) closing the top window, the commands
  menu or the side panel, and on the title the "Exit Spaceward Ho?" question;
- no hidden e-mail on the title;
- `skins.js` entry `{ id: 'android', version: '1.2.8', platform: 'Android', year: 2015 }`,
  icon `res/drawable-xxhdpi/icon.png` (the planet on transparency) if wanted.

**OS look `android`** (an `js/os/android4.css`): the game draws its own windows in
cocos2d, so only Apportable's native pieces would show Android: the alerts (UIAlertView,
e.g. the exit question) as Android 4 Holo dialogs, in the activity's
`Holo.Transparent.NoActionBar.Fullscreen` theme (LIKELY: Apportable maps UIAlertView to
an Android AlertDialog; no screenshot was available), full screen in landscape with the
system's Back/Home/Recents bar on devices without keys.

## Still open

- The face Apportable draws for "Arial" on a device (Droid Sans or Roboto).
- Whether e-mailing a saved game works under Apportable.
- When the first Android release came out, and whether a Google Play build differed
  (this manifest still names Google as the target store).
- ~~As for iOS: the battle routines' inner loops were compared by structure and
  constants, not line by line.~~ **Done 9 Dec 2026** for every battle routine that decides
  a battle's outcome ("The same as iOS 1.2.9", "Battles, line by line"), and **13 Dec 2026** for
  the five that write the reports and lay out the battle window (`MakeResultMessages` and four more).
  **Done 13 Dec 2026** also for the computer players, all 51 routines ("Computer players, line by line").
  **Done 13 Dec 2026** also for the set-up (`CreateGalaxy` and its helpers, "The set-up, line by line")
  and the turn (`PerformEndTurn`, the turn and its helpers, "The turn, line by line"), and the
  fleet routines ("Fleets, routes, costs and buying, line by line"), and CGame ("CGame, line by line").
  **Done 13 Dec 2026** also for the reports ("The reports, line by line"), CPlayer ("CPlayer,
  line by line"), CServerGame, CMiscUtils and CPrefs ("CServerGame, line by line", "CMiscUtils,
  line by line", "CPrefs, line by line"). So every band of Android's rule core has been read line
  by line against iOS (`docs/coverage-android.md`). `RND` with an empty range, the one edge it left,
  can't happen: no call passes one (settled 13 Dec 2026, "CMiscUtils, line by line").

- **Many Scouts or Tankers**: the same as iOS (`updateCosts` `0x2b2bb8`, `showScoutWarning`
  `0x2b1328`, `showTankerWarning` `0x2b1390`; Alert Strings 36 and 37 shown in red at a
  count of 10 or more). Done.

- **The drag "tick"**: the same as iOS ("Next Message.wav", `PlaySoundByID` `0x26f8cc`
  with Sounds item 16). Done.

## The Give dialog (CONFIRMED, October 2026)

`+[GiveDialogLayer give]` (Alert 6 at three gifts, +0x10ec; Alert 7 with no one), `initDialog`,
`generatePlayerToggle`, `valueChanged:tag:`, `doClose:`: Misc Strings 75 "Give Money/Metal",
76 "Recipient: " with a toggle of the others still in (+0x3c), on the last recipient (+0xa8)
else the first; 77 "Money:" and 23 "Metal:" over CCSliderDeluxe sliders (0-1, no steps), the
amount (int)(float)(have x fraction) over the middle, "$0"/"0" and the most under the ends;
the check mark records the gift whatever the amounts (sound 5000), the X closes. Android
1.2.8 the same. Built: `rs.giveWindow` ('ios').

## The Preferences screen (CONFIRMED, October 2026)

`PreferencesLayer` and its selectors (`toggleEventMessages`, `toggleImportantMessages`,
`toggleBattles`, `toggleHints`, `toggleBuddies`, `toggleTemperature`, `toggleSound`,
`toggleGender`, `setupPreferenceXPosition:yPosition:label:tag:choiceLabel:`) are in
`libApplication.so`, the same names as iOS's; the strings are iOS's (the lists are identical).
Built: `rs.prefsWindow` ('ios', inherited), see `docs/ios-findings.md`, "The Preferences
screen".

## The panel's numbers (CONFIRMED, October 2026)

`CreateTempString(short, short, char*, char) @0x281688` is iOS's `FUN_100038310`: T = t + 720 − home; the °F branch prints
(T / 10, |T| mod 10), the °C branch adds −1800 to 5T (the literal pool at 0x2817c4) and divides by 9: (T − 360) × 5 ÷ 9. The
templates are iOS's (`en/fr/tr.lproj`, "%d.%1.1dºF" with U+00BA, "%d.%2.2dG"). See `docs/dos-findings.md`, "The panel's numbers".

## The reports' numbers (CONFIRMED, October 2026)

`CreateTempString()` @0x281688 has six callers (the panel and the report formatter, as iOS's `FUN_100038310`: `calls_diff` pairs them); the report
prints the same "Temp: %s". `docs/dos-findings.md`, "The reports' numbers".

## Display audit: Android is iOS recompiled (November 2026)

Confirmed again for the display audit (`decompiled/android-1.2.8/README.md` in the private repo): `lib/armeabi/libApplication.so` names 350 of the
iOS program's 355 Objective-C classes and 2,455 of its 2,540 selectors; everything missing is Game Center (DDGameKitHelper, GKAchievementHandler,
GKAchievementNotification, DDGameKitHelperDelegate) or a selector of three letters or fewer below the string tool's minimum. Every game class is there,
with the same C++ type encodings, and the assets are the iOS bundle's. So the Android game's routines are iOS's, and `docs/display/ios.json` is the
table for both; the only Android difference is that Game Center's rows do not apply (its leaderboards and achievements do not exist there).
