# Spaceward Ho! 2.0.1 for the Macintosh: coverage of the program

Every routine in the Mac 2.0.1 program (68k, 1992; the one program for black-and-white and colour Macs), one row each, and its rule
routines compared line by line. Written 13 Dec 2026. The decompile is the private repo's `decompiled/mac-2.0.1/` (22 CODE segments, 564 routines: 498 named by the
MacsBug symbols MPW left, 66 unnamed glue; addresses are segment × 0x10000 + offset, as there).

## Counts

| | Routines |
|---|---:|
| In the program | 564 |
| The namesake of a routine of the Windows 2.0 program, read there (`docs/coverage-20.md`, column "Mac 2.0.1") | 183 |
| … of which rules, all implemented (the "Mac 2.0.1" ruleset, `js/rules-mac20.js`, plays what the Mac does differently: `docs/dos-findings.md`, "Mac 2.0.1 differs") | 118 |
| MPW C library and runtime (segments SADEV, STDIO, INTENV, STDCLIB, %A5Init, SANELIB, CSANELib) | 67 |
| MPW glue in Main (unnamed: long multiply and divide, setjmp/longjmp, File Manager, Pack7, GetIndString, the event loop) | 58 |
| The Mac's own: events, windows, menus, dialogs, drawing, files, printing, the window manager | 256 |
| Unread | 0 |

None of the Mac's own 256 is a rule. Two of them are interface that holds a rule-like test, and both are built: `FleetStuck`
(a fleet at a star not its owner's, with no other star within its range less the fuel used) and `InitFleetsList` (List All Fleets:
the fleets that can move, then the stuck ones, "marooned").

## How each routine was read

- The 183 were matched to the Windows program by segment order and checked by what each does when `docs/coverage-20.md` was
  written; their rows here point there.
- The other 381 were listed from `index.tsv` and each was classed from its MacsBug name, the routines and Toolbox traps it calls
  and the globals it touches (a script over `c/*/*.c`). Every one that calls into the game's data or the game's routines
  (`RND`, `Distance`, `EndTurn`, the fleet, star and player records) was read line by line: `FleetStuck`, `InitFleetsList`,
  `ScrapCurrentFleet`, `CalcBattleStars`, `CheckTurnDone`, `CheckPassword`, `Encrypt`, `PerformEndTurn`, `UpdateToNewTurn`,
  `MyBusyHOpen`, `DetermineFocusStar`, `KeyPlanet`, `RecalcFleetsAtNewStar`, `SetCellsToNearbyStars`. The unnamed glue in Main was
  read in the disassembly (`asm/01-Main.asm`).
- Two of the Mac's own draw on the game's RND, neither in a rule: `CalcBattleStars` (the battle window's 35 background stars, as in
  1.2 and 3.0.1, `docs/coverage-12.md` and `docs/coverage-301.md`) and `MyBusyHOpen` (in network play, a wait of RND(0, 45) + 45
  ticks before trying a busy game file again).

## The rule routines compared line by line (13 Dec 2026)

Every one of the 118 rule routines (the namesakes of the Windows program's 119) was compared, in three ways:

- **With Mac 1.2F, instruction by instruction** (the private repo's `decompiled/mac-1.2F` and `mac-2.0.1` disassemblies, with
  addresses, A5 offsets, jump-table slots and branch targets set aside). 89 are the same instructions as 1.2F's, and 1.2F's were
  read line by line (`docs/coverage-12.md`, `docs/12-findings.md`), where every difference from 2.0 is listed; none of them is in
  these 89 (the computers' colony bars, the one that might have been, are the same in 2.0: `setColonyBars20` in
  `js/rules-dos.js` and `setColonyBars12`). So these 89 play as the DOS 2.0 ruleset does.
- **The 22 that differ from 1.2F**, each difference read:

| Routine | How 2.0.1 differs from 1.2F | Against Windows 2.0 |
|---|---|---|
| `MarkUsedFleets`, `CalcShipPower` | only the segment's trailer | same |
| `BuildNewShips`, `DoOneBattle`, `HaveGroupShoot`, `EndTurn`, `GiveSpendingWarning` | the game header's fields 2 bytes lower (+0x4c to +0x4a and so on), the same fields; a dialog's resource ID | same |
| `MoveShips` | 1.2F's wormhole is gone (a star whose +0x40 is −100 or −1,000 sent the fleet on, report 1020) | same: Windows has no wormhole either (report 1020 is unreached, `docs/coverage-20.md`) |
| `ComputeIncomeAndPopulation` | a colony wiped out by meteors is reported as 1009, not 1059 | same (1009, the stale name: "Mac 2.0.1 differs" in `docs/dos-findings.md`) |
| `ExploreStar` | no °C conversion (1.2F is the French build) and no report 1060 (a star whose +0x40 is −200) | same |
| `CreateNewPlayer` | a human's skill and gender from the New Player dialog (`DoNewPlayerDlg`), not fixed at 2; a computer's gender RND(0, 1) × 500 | same (`FUN_1050_1ec9`) |
| `CreateGalaxy` | the Create Galaxy dialog (`CreateGalaxyDlg`) in place of 1.2F's fixed options; the star counts RND(1, 12) + 20, RND(1, 16) + 32, RND(1, 20) + 48, RND(1, 32) + 68, RND(101, 190), Grid 25 to 169; Random places its home stars itself (no `AllocateHomeStars`) | same (`FUN_1030_0000`; `COUNT` in `js/rules-dos.js`) |
| `PlayAnnounceSound` | the switch's table moved | the same cases; the default sound is the system beep (known) |
| `NewGame`, `SetupMiscStructures`, `FixNextSpendingBar`, `NameAStar`, `ListShipTypes`, `CreateShipType`, `BuildShips`, `OrganizeFleets` | interface only: English literals for 1.2F's French STR# lines, dialog IDs, a colour call | (Organize Fleets' rule is 1.2's: known) |
| `ListAllFleets` | Go To Fleet no longer maps the chosen row back to its fleet: see below | the Windows dialog procedure is not in the saved decompile |

- **With Windows 2.0, side by side in the C**, for the routines read directly as a check (`Distance`, `StarSafe`, `HomePlanetSafe`,
  `PickUniqueHomePlanet`, `AllocateHomeStars`, `GiveGalaxyGridCoords`, `AddActionToList`, `CountActions`, `AddExploreActions`,
  `AddTerraformingActions`, `AddAttackActions`, `SpendPercentOnTech`, `FinishShips`, `SupportColony`, `ScrapShips`, `ScrapOldSats`,
  `MarkUsedFleets`, `AnyUnfueledShips`, `AnyStationedShips`, `CountNumShips`, `TotalShipPower`, `CalcShipPower`,
  `CalcBiggestAndNumTypes`, `ZeroFleetsAtStar`, `PickTarget`, `GiveBarPercent`, `RestoreStarsBars`, `KillUnsupportedStars`,
  `CheckFleetDestination`, `GiveFleetPath`, `RemoveFleet`, `DoGameEndStuff`, `CheckForWinner`, `CheckEndGame`, `GiveTypeCoolName`,
  `CreateGalaxy`, `CreateNewPlayer`): the same. The records have the same layouts (a fleet 0x1a bytes, a design 0x38, a colony 0x30;
  a star 0x22 on the Mac, 0x21 in Windows). `GiveTypeCoolName` keeps one list per design type in the preferences (STR# 2001 + type:
  the built-in names, then the human's, which `AddNewTypeNameToPrefs` appends), where Windows has the string table and a file of the
  human's names; both draw one RND over the same list in the same order.
- The dialogs 1.2F doesn't have were read against their Windows rows: `CreateGalaxyDlg` (style, density, size, intelligence, and 0
  to 19 computers, kept in the preferences), `DoNewPlayerDlg` (skill 0-4, gender 0 or 500), `doAutoPlayDialog` (modes 1-3),
  `SendMessage` (ten a turn, codes 0x40c-0x410): all as the remake has them.

**Result: no rule of Mac 2.0.1 differs from the DOS 2.0 ruleset beyond the ones already in `js/rules-mac20.js`.**

**One interface slip found (found and built 13 Dec 2026):** List All Fleets' Go To Fleet (`ListAllFleets` @1121b4-1122d0). The list shows
your fleets but satellites, the movable ones first and the stuck ones last (`InitFleetsList`). For the chosen row *r*, the program:
tests the hyperspace alert (ALRT 3290) on fleet number *r* of your whole fleet list, satellites included; goes to the star of the
*r*-th fleet that is not a satellite, in list order (the stuck-last order ignored); and makes fleet number *r* that star's chosen fleet
(+0x30). `SelectNewStar` re-picks the star's fleet (the first one there) only when the star changes, so when it doesn't, the
info box shows fleet *r* wherever it is. 1.2F maps the row back to its fleet. So Go To Fleet goes where it should only when no
satellite comes before the fleet and no stuck fleet before it in the list. The remake's mac2 and mac2c skins now do as the original
(`go201` in `fleetsStatus`, `js/skins/mac12/ui.js`); the patch's `goToFleet` goes to the chosen fleet, as 1.2F does (`docs/fixes.md`).

## The routines

### Main (125 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `__CplusInit` @10004 | MPW runtime: C++ static initialisers | Not a rule |
| `FUN_00010076` @10076 | MPW glue (226 bytes: Toolbox or arithmetic glue) | Not a rule |
| `dtors__Fv` @10158 | MPW runtime: static destructors (the %A5Init code resource) | Not a rule |
| `_RTInit` @101e0 | MPW runtime: start-up (A5 world, argv) | Not a rule |
| `atexit` @103d8 | MPW runtime | Not a rule |
| `exit` @1042a | MPW runtime | Not a rule |
| `_RTExit` @1044a | MPW runtime | Not a rule |
| `sig_dfl` @104ac | MPW runtime: default signal handler | Not a rule |
| `FUN_000104b4` @104b4 | MPW glue (32 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000104d4` @104d4 | MPW glue (8 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000104dc` @104dc | MPW glue (8 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000104e4` @104e4 | MPW glue (8 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000104ec` @104ec | MPW glue (8 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000104f4` @104f4 | MPW glue (8 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000104fc` @104fc | MPW glue (38 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010522` @10522 | MPW glue (8 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_0001052a` @1052a | MPW glue (80 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_0001057a` @1057a | MPW glue (12 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010586` @10586 | MPW glue (18 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010598` @10598 | MPW glue (84 bytes: Toolbox or arithmetic glue) | Not a rule |
| `HGETVOL` @105ec | File Manager glue | Not a rule |
| `FUN_000105fa` @105fa | MPW glue (14 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010608` @10608 | MPW glue (20 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_0001061c` @1061c | MPW glue (64 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_0001065c` @1065c | MPW glue (18 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_0001066e` @1066e | MPW glue (18 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010680` @10680 | MPW glue (18 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010692` @10692 | MPW glue (18 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000106a4` @106a4 | MPW glue (18 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000106b6` @106b6 | MPW glue (26 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000106d0` @106d0 | MPW glue (4 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000106d4` @106d4 | MPW glue (68 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010718` @10718 | MPW glue (54 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_0001074e` @1074e | MPW glue (32 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_0001076e` @1076e | MPW glue (32 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_0001078e` @1078e | MPW glue (62 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000107cc` @107cc | MPW glue (36 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000107f0` @107f0 | MPW glue (44 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_0001081c` @1081c | MPW glue (58 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010856` @10856 | MPW glue (34 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010878` @10878 | MPW glue (32 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010898` @10898 | MPW glue (34 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000108ba` @108ba | MPW glue (38 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000108e0` @108e0 | MPW glue (18 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000108f2` @108f2 | MPW glue (18 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010904` @10904 | MPW glue (22 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_0001091a` @1091a | MPW glue (22 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010930` @10930 | MPW glue (18 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010942` @10942 | MPW glue (18 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010954` @10954 | MPW glue (18 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010966` @10966 | MPW glue (18 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010978` @10978 | MPW glue (18 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_0001098a` @1098a | MPW glue (18 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_0001099c` @1099c | MPW glue (36 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000109c0` @109c0 | MPW glue (70 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010a06` @10a06 | MPW glue (56 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00010a3e` @10a3e | MPW glue (72 bytes: Toolbox or arithmetic glue) | Not a rule |
| `HSETVOL` @10a86 | File Manager glue | Not a rule |
| `HOPEN` @10ac2 | File Manager glue | Not a rule |
| `HOPENRF` @10b1c | File Manager glue | Not a rule |
| `HCREATE` @10b78 | File Manager glue | Not a rule |
| `HDELETE` @10bfe | File Manager glue | Not a rule |
| `HGETFINFO` @10c3e | File Manager glue | Not a rule |
| `HSETFINFO` @10c9c | File Manager glue | Not a rule |
| `GETWDINFO` @10d16 | File Manager glue | Not a rule |
| `HOPENRESFILE` @10d72 | Resource Manager glue | Not a rule |
| `HCREATERESFILE` @10eb0 | Resource Manager glue | Not a rule |
| `main` @10fe2 | the C entry: copies the start-up resource, then the program runs (`Initialize`, the event loop) | Not a rule |
| `FUN_00011032` @11032 | MPW glue (6 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00011038` @11038 | MPW glue (18 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_0001104a` @1104a | MPW glue (54 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00011080` @11080 | MPW glue (28 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_0001109c` @1109c | MPW glue (78 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000110ea` @110ea | MPW glue (198 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000111b0` @111b0 | MPW glue (42 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_000111da` @111da | MPW glue (122 bytes: Toolbox or arithmetic glue) | Not a rule |
| `FUN_00011254` @11254 | MPW glue (90 bytes: Toolbox or arithmetic glue) | Not a rule |
| `WaitForNextEvent` @112ae | the event loop's wait: redraws the menu bar when asked, idles the game (`ProgramProc`) | Not a rule |
| `HandleEvent` @11312 | dispatches one event (mouse, key, update, activate, OS) | Not a rule |
| `HandleMouseDown` @113ba | a click: menu bar, system window, drag, grow, zoom, close, or content | Not a rule |
| `HandleKeyStroke` @114a6 | a key: a menu command with ⌘, else to the game (`ProgramProc`) | Not a rule |
| `UpdateWindow` @114fa | an update event: the window's own drawing (`XWinProc`) inside BeginUpdate/EndUpdate | Not a rule |
| `HandleActivate` @1157e | activate/deactivate: the window's own routine | Not a rule |
| `HandleOSEvent` @11600 | suspend/resume (MultiFinder): the cursor and the game told | Not a rule |
| `ClipGrowIcon` @1166c | draws a window's grow box without its scroll-bar lines | Not a rule |
| `ContentClick` @116d4 | a click in a window: its controls tracked, else the window's own routine | Not a rule |
| `CONTROLPROC` @117e4 | the scroll bars' action procedure (repeats while held) | Not a rule |
| `DoDragWindow` @11840 | drags a window (the window manager's own drag) | Not a rule |
| `DoGrowWindow` @118bc | resizes a window | Not a rule |
| `ZoomXWindow` @11928 | the zoom box | Not a rule |
| `SetZoomRect` @119a2 | the zoomed size: the screen the window is mostly on | Not a rule |
| `GetDeviceRects` @11b2c | the screens' rectangles (one or more monitors) | Not a rule |
| `DoCommand` @11c2a | a menu choice: the Apple menu, Edit for desk accessories, else the game's `MenuProc` | Not a rule |
| `DoAppleCommand` @11c92 | the Apple menu: About, or opens a desk accessory | Not a rule |
| `InvalWindow` @11cde | invalidates a whole window | Not a rule |
| `NewXWindow` @11d26 | makes a game window (colour if the screen can, the window record the game keeps) | Not a rule |
| `LockPortPixMap` @11eb4 | locks a colour port's pixel map | Not a rule |
| `ShowWindowOnScreen` @11ee4 | moves a window onto a screen if it would be off every one, then shows it | Not a rule |
| `DisposeXWindow` @11fa4 | closes a game window or a desk accessory | Not a rule |
| `VDebugStr` @1201e | debug message (empty in the shipped program) | Not a rule |
| `UnpackPixMap` @12032 | unpacks a packed colour picture into a pixel map | Not a rule |
| `UnpackManyBits` @12150 | UnpackBits over many rows | Not a rule |
| `RND` @121a6 | the Windows program's `FUN_1100_0000 @1100:0000` | Not a rule (`docs/coverage-20.md`) |
| `Distance` @121fc | the Windows program's `FUN_1100_006c @1100:006c` | Rule, implemented (`docs/coverage-20.md`) |
| `InvalRectInWin` @1228e | invalidates a rectangle of a window | Not a rule |
| `pStrCopy` @122c0 | copies a Pascal string | Not a rule |
| `intPower` @122f8 | the Windows program's `FUN_1100_00f0 @1100:00f0` | Not a rule (`docs/coverage-20.md`) |
| `LongToNiceString` @12360 | the Windows program's `FUN_1100_0127 @1100:0127` | Not a rule (`docs/coverage-20.md`) |
| `LongToNiceShortString` @124a4 | the Windows program's `FUN_1100_0294  @1100:0294` | Not a rule (`docs/coverage-20.md`) |
| `GetPlayerStarNum` @1259a | the Windows program's `FUN_1100_0372 @1100:0372` | Not a rule (`docs/coverage-20.md`) |
| `PlaySound` @12636 | the Windows program's `FUN_1100_03c9 @1100:03c9` | Not a rule (`docs/coverage-20.md`) |
| `AddAngles` @126d4 | the Windows program's `FUN_1100_042d @1100:042d` | Not a rule (`docs/coverage-20.md`) |
| `OpenStatusDialog` @1270a | the Windows program's `STATUSDLGPROC @1100:0448` | Not a rule (`docs/coverage-20.md`) |
| `CloseStatusDialog` @1277a | closes the "please wait" dialog | Not a rule |
| `MyDrawPicture` @127d8 | draws a PICT by ID | Not a rule |
| `LoadDrawBWIcon` @12848 | draws a black-and-white icon (ICN#) by ID | Not a rule |
| `LoadDrawColorIcon` @12992 | draws a colour icon (cicn) by ID | Not a rule |
| `DrawIconInDialog` @12b3c | draws an icon into a dialog item, colour or black and white by the screen | Not a rule |
| `MyUniqueID` @12bf6 | a free resource ID | Not a rule |
| `GetPrefNamesResource` @12c2a | reads or writes the names kept in the preferences (the license) | Not a rule |
| `WaitTicks` @12d2c | waits n ticks, still taking events | Not a rule |
| `MakeArrowRegion` @12d70 | the region of a fleet's arrow on the map | Not a rule |
| `RotatePoint` @130a4 | rotates a point (for the arrow) | Not a rule |
| `MyTextBox` @13148 | draws text wrapped in a box, word by word | Not a rule |
| `FollowButtonClick` @13218 | tracks a press on a picture button (inverted while the mouse is in it) | Not a rule |

### SANELIB (4 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `FUN_00020004` @20004 | MPW C library / runtime | Not a rule |
| `FUN_0002001e` @2001e | MPW C library / runtime | Not a rule |
| `FUN_00020026` @20026 | MPW C library / runtime | Not a rule |
| `FUN_0002003e` @2003e | MPW C library / runtime | Not a rule |

### %A5Init (5 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `_DATAINIT` @30004 | MPW C library / runtime | Not a rule |
| `uncompress_world` @3005e | MPW C library / runtime | Not a rule |
| `get_rl` @300ba | MPW C library / runtime | Not a rule |
| `relocate_world` @3010e | MPW C library / runtime | Not a rule |
| `ZEROBUFFER` @3016a | MPW C library / runtime | Not a rule |

### INTENV (13 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `open` @40004 | MPW C library / runtime | Not a rule |
| `close` @40074 | MPW C library / runtime | Not a rule |
| `write` @400e6 | MPW C library / runtime | Not a rule |
| `ioctl` @4017e | MPW C library / runtime | Not a rule |
| `_getIOPort` @4028a | MPW C library / runtime | Not a rule |
| `_initIOPtable` @403c4 | MPW C library / runtime | Not a rule |
| `_coreIOExit` @40494 | MPW C library / runtime | Not a rule |
| `_mapOSerr` @404e0 | MPW C library / runtime | Not a rule |
| `_uerror` @40612 | MPW C library / runtime | Not a rule |
| `__growFileTable` @40648 | MPW C library / runtime | Not a rule |
| `_faccess` @406ce | MPW C library / runtime | Not a rule |
| `signal` @4078a | MPW C library / runtime | Not a rule |
| `raise` @40880 | MPW C library / runtime | Not a rule |

### SADEV (23 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `_fsFAccess` @50004 | MPW C library / runtime | Not a rule |
| `_fsOpen` @500ce | MPW C library / runtime | Not a rule |
| `_fsClose` @503dc | MPW C library / runtime | Not a rule |
| `_fsRead` @50470 | MPW C library / runtime | Not a rule |
| `_fsWrite` @504dc | MPW C library / runtime | Not a rule |
| `_fsIoctl` @5056a | MPW C library / runtime | Not a rule |
| `strcpy` @5069c | MPW C library / runtime | Not a rule |
| `strlen` @506cc | MPW C library / runtime | Not a rule |
| `memcpy` @506f8 | MPW C library / runtime | Not a rule |
| `HILITEDIALOGBUTTON` @50730 | MPW C library / runtime | Not a rule |
| `DoPrintAlert` @50794 | MPW C library / runtime | Not a rule |
| `DoReadAlert` @509f4 | MPW C library / runtime | Not a rule |
| `_coFAccess` @50ca8 | MPW C library / runtime | Not a rule |
| `_coClose` @50d26 | MPW C library / runtime | Not a rule |
| `_coRead` @50d3c | MPW C library / runtime | Not a rule |
| `_coWrite` @50d70 | MPW C library / runtime | Not a rule |
| `_coIoctl` @50da6 | MPW C library / runtime | Not a rule |
| `_coExit` @50dde | MPW C library / runtime | Not a rule |
| `_syFAccess` @50df0 | MPW C library / runtime | Not a rule |
| `_syClose` @50f82 | MPW C library / runtime | Not a rule |
| `_syRead` @50f98 | MPW C library / runtime | Not a rule |
| `_syWrite` @50fac | MPW C library / runtime | Not a rule |
| `_syIoctl` @50fda | MPW C library / runtime | Not a rule |

### STDCLIB (8 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `abs` @60004 | MPW C library / runtime | Not a rule |
| `_cvt` @60026 | MPW C library / runtime | Not a rule |
| `memcpy` @600dc | MPW C library / runtime | Not a rule |
| `srand` @60132 | the Windows program's `FUN_1000_13d6 @1000:13d6` | Not a rule (`docs/coverage-20.md`) |
| `rand` @60148 | the Windows program's `FUN_1000_13e9 @1000:13e9` | Not a rule (`docs/coverage-20.md`) |
| `strcmp` @6017e | MPW C library / runtime | Not a rule |
| `strcpy` @601aa | MPW C library / runtime | Not a rule |
| `strlen` @601c2 | MPW C library / runtime | Not a rule |

### STDIO (12 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `__cleanup` @70004 | MPW C library / runtime | Not a rule |
| `_findbuf` @70036 | MPW C library / runtime | Not a rule |
| `fclose` @7016c | MPW C library / runtime | Not a rule |
| `fflush` @70200 | MPW C library / runtime | Not a rule |
| `_flsbuf` @702b2 | MPW C library / runtime | Not a rule |
| `_xflsbuf` @70412 | MPW C library / runtime | Not a rule |
| `_wrtchk` @704a6 | MPW C library / runtime | Not a rule |
| `_bufsync` @70550 | MPW C library / runtime | Not a rule |
| `fwrite` @7058c | MPW C library / runtime | Not a rule |
| `sprintf` @70718 | MPW C library / runtime | Not a rule |
| `toint` @70774 | MPW C library / runtime | Not a rule |
| `_doprnt` @707b0 | MPW C library / runtime | Not a rule |

### CSANELib (4 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `FUN_00080004` @80004 | MPW C library / runtime | Not a rule |
| `FUN_0008000e` @8000e | MPW C library / runtime | Not a rule |
| `FUN_0008001e` @8001e | MPW C library / runtime | Not a rule |
| `FUN_00080030` @80030 | MPW C library / runtime | Not a rule |

### Computer (36 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `DoComputerTurn` @90004 | the Windows program's `FUN_1020_0000 @1020:0000` | Rule, implemented (`docs/coverage-20.md`) |
| `AddColonySupportActions` @90294 | the Windows program's `FUN_1020_03e7 @1020:03e7` | Rule, implemented (`docs/coverage-20.md`) |
| `AnyUnfueledShips` @9084a | the Windows program's `FUN_1020_0926 @1020:0926` | Rule, implemented (`docs/coverage-20.md`) |
| `AnyStationedShips` @908ca | the Windows program's `FUN_1020_0974 @1020:0974` | Rule, implemented (`docs/coverage-20.md`) |
| `AddShipFinishingActions` @90982 | the Windows program's `FUN_1020_09de @1020:09de` | Rule, implemented (`docs/coverage-20.md`) |
| `AddTerraformingActions` @90b7a | the Windows program's `FUN_1020_0b51 @1020:0b51` | Rule, implemented (`docs/coverage-20.md`) |
| `AddExploreActions` @90d2e | the Windows program's `FUN_1020_0ceb @1020:0ceb` | Rule, implemented (`docs/coverage-20.md`) |
| `FindCloseEnoughColony` @90e62 | the Windows program's `FUN_1020_0de5 @1020:0de5` | Rule, implemented (`docs/coverage-20.md`) |
| `AddAttackActions` @9103e | the Windows program's `FUN_1020_0f82 @1020:0f82` | Rule, implemented (`docs/coverage-20.md`) |
| `PickAttackLoc` @9118e | the Windows program's `FUN_1020_10b5 @1020:10b5` | Rule, implemented (`docs/coverage-20.md`) |
| `AddColonizeAction` @9139e | the Windows program's `FUN_1020_12d1 @1020:12d1` | Rule, implemented (`docs/coverage-20.md`) |
| `DetermineColQuality` @919d6 | the Windows program's `FUN_1020_1893 @1020:1893` | Rule, implemented (`docs/coverage-20.md`) |
| `DetermineStarQuality` @91b98 | the Windows program's `FUN_1020_1a2d @1020:1a2d` | Rule, implemented (`docs/coverage-20.md`) |
| `AddSatelliteActions` @91d04 | the Windows program's `FUN_1020_1c73 @1020:1c73` | Rule, implemented (`docs/coverage-20.md`) |
| `PerformActions` @92180 | the Windows program's `FUN_1020_20ff @1020:20ff` | Rule, implemented (`docs/coverage-20.md`) |
| `SupportColony` @922fc | the Windows program's `FUN_1020_2387 @1020:2387` | Rule, implemented (`docs/coverage-20.md`) |
| `FinishShips` @92346 | the Windows program's `FUN_1020_23e6 @1020:23e6` | Rule, implemented (`docs/coverage-20.md`) |
| `GoExplore` @9238e | the Windows program's `FUN_1020_2445 @1020:2445` | Rule, implemented (`docs/coverage-20.md`) |
| `GoAttack` @9252c | the Windows program's `FUN_1020_25e7 @1020:25e7` | Rule, implemented (`docs/coverage-20.md`) |
| `GoColonize` @92766 | the Windows program's `FUN_1020_283d @1020:283d` | Rule, implemented (`docs/coverage-20.md`) |
| `BuildAFleet` @9297e | the Windows program's `FUN_1020_2a80 @1020:2a80` | Rule, implemented (`docs/coverage-20.md`) |
| `AddShipToQueue` @92c66 | the Windows program's `FUN_1020_2ec3 @1020:2ec3` | Rule, implemented (`docs/coverage-20.md`) |
| `MineMetal` @92dbc | the Windows program's `FUN_1020_2f9d @1020:2f9d` | Rule, implemented (`docs/coverage-20.md`) |
| `SpendPercentOnTech` @930c2 | the Windows program's `FUN_1020_3322 @1020:3322` | Rule, implemented (`docs/coverage-20.md`) |
| `SaveFleets` @93148 | the Windows program's `FUN_1020_33f0 @1020:33f0` | Rule, implemented (`docs/coverage-20.md`) |
| `ResolveSpending` @93378 | the Windows program's `FUN_1020_35f9 @1020:35f9` | Rule, implemented (`docs/coverage-20.md`) |
| `ScrapShips` @937f2 | the Windows program's `FUN_1020_3ac6 @1020:3ac6` | Rule, implemented (`docs/coverage-20.md`) |
| `ComputeStatus` @9388e | the Windows program's `FUN_1020_3b45 @1020:3b45` | Rule, implemented (`docs/coverage-20.md`) |
| `MaintainShipTypes` @93cdc | the Windows program's `FUN_1020_4019 @1020:4019` | Rule, implemented (`docs/coverage-20.md`) |
| `ScrapOldSats` @94220 | the Windows program's `FUN_1020_44d5 @1020:44d5` | Rule, implemented (`docs/coverage-20.md`) |
| `ScrapOldFighters` @9432e | the Windows program's `FUN_1020_4582 @1020:4582` | Rule, implemented (`docs/coverage-20.md`) |
| `GiveTypeCoolName` @9457e | the Windows program's `FUN_1020_4711 @1020:4711` | Rule, implemented (`docs/coverage-20.md`) |
| `AddActionToList` @94662 | the Windows program's `FUN_1020_48aa @1020:48aa` | Rule, implemented (`docs/coverage-20.md`) |
| `CountActions` @94748 | the Windows program's `FUN_1020_4967 @1020:4967` | Rule, implemented (`docs/coverage-20.md`) |
| `FillInStarStatus` @94878 | the Windows program's `FUN_1020_4a3d @1020:4a3d` | Rule, implemented (`docs/coverage-20.md`) |
| `MarkUsedFleets` @9548a | the Windows program's `FUN_1020_54df @1020:54df` | Rule, implemented (`docs/coverage-20.md`) |

### EndTurn (28 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `EndTurn` @a0004 | the Windows program's `FUN_1040_0038 @1040:0038` | Rule, implemented (`docs/coverage-20.md`) |
| `KillUnsupportedStars` @a0954 | the Windows program's `FUN_1040_0925 @1040:0925` | Rule, implemented (`docs/coverage-20.md`) |
| `TerraformMineStars` @a0a92 | the Windows program's `FUN_1040_0aea @1040:0aea` | Rule, implemented (`docs/coverage-20.md`) |
| `ScrapFleetsAndTypes` @a0df6 | the Windows program's `FUN_1040_0fca @1040:0fca` | Rule, implemented (`docs/coverage-20.md`) |
| `BuildNewShips` @a13fa | the Windows program's `FUN_1040_1479 @1040:1479` | Rule, implemented (`docs/coverage-20.md`) |
| `PutNewShipAtStar` @a18ac | the Windows program's `FUN_1040_1a2f @1040:1a2f` | Rule, implemented (`docs/coverage-20.md`) |
| `SpendTechMoney` @a1a4c | the Windows program's `FUN_1040_1b11 @1040:1b11` | Rule, implemented (`docs/coverage-20.md`) |
| `MoveShips` @a20e2 | the Windows program's `FUN_1040_23ed @1040:23ed` | Rule, implemented (`docs/coverage-20.md`) |
| `CheckFleetDestination` @a2304 | the Windows program's `FUN_1040_25ce @1040:25ce` | Rule, implemented (`docs/coverage-20.md`) |
| `RestoreStarsBars` @a2414 | the Windows program's `FUN_1040_269d @1040:269d` | Rule, implemented (`docs/coverage-20.md`) |
| `ComputeIncomeAndPopulation` @a2572 | the Windows program's `FUN_1040_27ee @1040:27ee` | Rule, implemented (`docs/coverage-20.md`) |
| `ColonizeAndExplore` @a2ce2 | the Windows program's `FUN_1040_2fa8 @1040:2fa8` | Rule, implemented (`docs/coverage-20.md`) |
| `SetPlanetTypesForMap` @a2f0e | the Windows program's `FUN_1040_3153 @1040:3153` | Not a rule (`docs/coverage-20.md`) |
| `SetPlanetTypesForStar` @a2f92 | the Windows program's `FUN_1040_31c3 @1040:31c3` | Rule, implemented (`docs/coverage-20.md`) |
| `ExploreStar` @a32d8 | the Windows program's `FUN_1040_34e9 @1040:34e9` | Rule, implemented (`docs/coverage-20.md`) |
| `ColonizeStar` @a3486 | the Windows program's `FUN_1040_3645 @1040:3645` | Rule, implemented (`docs/coverage-20.md`) |
| `DecolonizeStar` @a36d6 | the Windows program's `FUN_1040_38c0 @1040:38c0` | Rule, implemented (`docs/coverage-20.md`) |
| `NoteShipPowers` @a3956 | the Windows program's `FUN_1040_3a2b @1040:3a2b` | Not a rule (`docs/coverage-20.md`) |
| `DoGameEndStuff` @a3b08 | the Windows program's `FUN_1040_3bd4 @1040:3bd4` | Rule, implemented (`docs/coverage-20.md`) |
| `OpenFileForEndTurn` @a3bd6 | the Windows program's `FUN_1040_3c6a @1040:3c6a` | Not a rule (`docs/coverage-20.md`) |
| `CloseFileForEndTurn` @a3cf6 | the Windows program's `FUN_1040_3d43 @1040:3d43` | Not a rule (`docs/coverage-20.md`) |
| `InitPlayerInfoRec` @a3dce | the Windows program's `FUN_1040_3dc8 @1040:3dc8` | Not a rule (`docs/coverage-20.md`) |
| `LoadPlayerInfoIfNeeded` @a3e14 | the Windows program's `FUN_1040_3de8 @1040:3de8` | Not a rule (`docs/coverage-20.md`) |
| `PurgePlayerInfo` @a3eac | the Windows program's `FUN_1040_3e46 @1040:3e46` | Not a rule (`docs/coverage-20.md`) |
| `ClosePlayerInfoRec` @a3fa6 | the Windows program's `FUN_1040_3f35 @1040:3f35` | Not a rule (`docs/coverage-20.md`) |
| `CheckForWinner` @a404a | the Windows program's `FUN_1040_3fa6 @1040:3fa6` | Rule, implemented (`docs/coverage-20.md`) |
| `DoGameSolidificationStuff` @a40d8 | the Windows program's `FUN_1040_4028 @1040:4028` | Rule, implemented (`docs/coverage-20.md`) |
| `ExpungeOldBattles` @a4564 | the Windows program's `FUN_1040_486f @1040:486f` | Not a rule (`docs/coverage-20.md`) |

### Initialize (10 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `GetLicensePict` @b0004 | the license picture (the name it was licensed to) in About | Not a rule |
| `GetLicenseStrings` @b006a | reads the license name and number from the preferences | Not a rule |
| `CreateLicensePict` @b0238 | draws the license picture | Not a rule |
| `Initialize` @b0356 | start-up: Toolbox, environment, menus, preferences, colours | Not a rule |
| `CheckEnvironment` @b0486 | checks the System, the ROM and Color QuickDraw | Not a rule |
| `GetQDVersion` @b0500 | the QuickDraw version | Not a rule |
| `ShowRequiredAlert` @b056a | the "needs a newer System" alert | Not a rule |
| `SetupMenus` @b0676 | loads the menu bar | Not a rule |
| `CleanUp` @b06d0 | quits: windows and files closed | Not a rule |
| `QueryQuit` @b06ee | asks before quitting with a game open | Not a rule |

### MapWinProc (52 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `InitVLogBarAmts` @c0004 | the Windows program's `FUN_1010_0000 @1010:0000` | Not a rule (`docs/coverage-20.md`) |
| `GetVPercBarAmt` @c0118 | the Windows program's `FUN_1010_0058 @1010:0058` | Not a rule (`docs/coverage-20.md`) |
| `DrawVBarControl` @c0164 | the Windows program's `FUN_1010_0077 @1010:0077` | Not a rule (`docs/coverage-20.md`) |
| `DoVBarClick` @c0446 | the Windows program's `FUN_1010_04a7  @1010:04a7`; `FUN_1010_060a  @1010:060a` | Rule, implemented (`docs/coverage-20.md`) |
| `InitHLogBarAmts` @c07be | the Windows program's `FUN_1010_0a03 @1010:0a03` | Not a rule (`docs/coverage-20.md`) |
| `GetHPercBarAmt` @c08d2 | the Windows program's `FUN_1010_0a5b @1010:0a5b` | Not a rule (`docs/coverage-20.md`) |
| `DrawHBarControl` @c091e | the Windows program's `FUN_1010_0a7a @1010:0a7a` | Not a rule (`docs/coverage-20.md`) |
| `DoHBarClick` @c1002 | the Windows program's `FUN_1010_1303  @1010:1303`; `FUN_1010_155c  @1010:155c` | Not a rule (`docs/coverage-20.md`) |
| `GiveBarPercent` @c139c | the Windows program's `FUN_1010_16f2 @1010:16f2` | Rule, implemented (`docs/coverage-20.md`) |
| `DetermineNewLevels` @c1470 | the Windows program's `FUN_1010_179a @1010:179a` | Rule, implemented (`docs/coverage-20.md`) |
| `FixNextSpendingBar` @c1b48 | the Windows program's `FUN_1010_1ce7 @1010:1ce7` | Rule, implemented (`docs/coverage-20.md`) |
| `FixSpendingBars` @c2018 | the Windows program's `FUN_1010_1f55  @1010:1f55` | Rule, implemented (`docs/coverage-20.md`) |
| `ComputeMaxPercent` @c2046 | the Windows program's `FUN_1010_1f6b @1010:1f6b` | Rule, implemented (`docs/coverage-20.md`) |
| `ComputeMinPercent` @c22b2 | the Windows program's `FUN_1010_218e @1010:218e` | Rule, implemented (`docs/coverage-20.md`) |
| `FollowStarNameClick` @c23f0 | tracks a press on a star's name in the info box | Not a rule |
| `MapWinProc` @c26ba | the map window's routine (update, activate, click, grow) | Not a rule |
| `CreateMapWin` @c276c | makes the map window, its scroll bars and its parts | Not a rule |
| `GrowMapWin` @c2a28 | lays out the map window at a new size: the map, the bars, the info box, the fleets box, the icons | Not a rule |
| `ActivateMapWindow` @c307a | the map window brought forward | Not a rule |
| `DeactivateMapWindow` @c310c | the map window sent back | Not a rule |
| `UpdateMapWin` @c31a0 | redraws the map window | Not a rule |
| `DrawGalaxyMap` @c3244 | draws the map: every star, the fleets' lines | Not a rule |
| `DrawOneColorStarSubProc` @c3414 | one star on a colour screen: its picture, name and marks | Not a rule |
| `DrawOneBWStarSubProc` @c391a | one star on a black-and-white screen | Not a rule |
| `DrawOneStar` @c3e40 | the Windows program's `FUN_1088_0fb5 @1088:0fb5` | Not a rule (`docs/coverage-20.md`) |
| `DrawIncomeRect` @c3fa6 | the money box: metal, savings, income | Not a rule |
| `DrawPlanetRect` @c436a | the Windows program's `FUN_1088_1b3f @1088:1b3f` | Not a rule (`docs/coverage-20.md`) |
| `DrawFleetRect` @c4c7e | the fleets box of the chosen star | Not a rule |
| `DrawOneFleet` @c4e62 | one fleet in the fleets box | Not a rule |
| `DrawSelectedFleetInfo` @c4fa6 | the chosen fleet's line: ships, destination, arrival | Not a rule |
| `DrawBudgetRect` @c5432 | the frame round the spending bars | Not a rule |
| `DrawIconRect` @c54c8 | the row of command icons (End Turn's showing whether the turn is done) | Not a rule |
| `InitDelta` @c574a | the scroll step of the window | Not a rule |
| `ScrollMapWindow` @c57bc | a scroll-bar arrow on the map | Not a rule |
| `ThumbMapWindow` @c587a | the scroll-bar thumb on the map | Not a rule |
| `ScrollMapResponse` @c5902 | scrolls the map by an amount | Not a rule |
| `CenterOnStar` @c5a82 | scrolls the map to a star | Not a rule |
| `CenterOnStarBar` @c5c9c | scrolls the map to the star of a colony bar | Not a rule |
| `GetStarCenterCoords` @c5d38 | a star's point in the window at the zoom | Not a rule |
| `ClickInMapWindow` @c5e1a | a click in the map window: which part | Not a rule |
| `ClickInGalaxyMap` @c5fd4 | a click on the map: a star, a fleet drag, the clock, a battle to review, the next report | Not a rule |
| `PickStar` @c61a2 | the star under a point | Not a rule |
| `KeyPlanet` @c627e | type-to-select: the star whose name begins with the letters typed (within a second of each other) | Not a rule |
| `SelectNewStar` @c64b0 | chooses a star (its info and fleets shown) | Not a rule |
| `RecalcFleetsAtNewStar` @c6534 | the fleets at the chosen star, for the fleets box and its scroll bar | Not a rule |
| `GetFleetWinNum` @c6706 | a fleet's place in the fleets box | Not a rule |
| `ClickInFleetRect` @c67b4 | a click in the fleets box | Not a rule |
| `TabThroughFleets` @c68a6 | Tab: the next fleet | Not a rule |
| `FollowPathDrag` @c69ba | the Windows program's `FUN_1080_09e5  @1080:09e5`; `FUN_1080_0ba7  @1080:0ba7` | Rule, implemented (`docs/coverage-20.md`) |
| `MapLine` @c6f7e | draws a line on the map at the zoom | Not a rule |
| `StarLine` @c70a8 | draws a fleet's line between two stars, with its arrow | Not a rule |
| `ClickInIconRect` @c743e | a click on the icon row | Not a rule |

### Battles (24 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `DoBattleStage` @d0004 | the Windows program's `FUN_1018_0032 @1018:0032` | Rule, implemented (`docs/coverage-20.md`) |
| `DoOneBattle` @d07d0 | the Windows program's `FUN_1018_0976 @1018:0976` | Rule, implemented (`docs/coverage-20.md`) |
| `CalculateGroups` @d1194 | the Windows program's `FUN_1018_1340 @1018:1340` | Rule, implemented (`docs/coverage-20.md`) |
| `CalcOneGroup` @d1324 | the Windows program's `FUN_1018_14f7 @1018:14f7` | Rule, implemented (`docs/coverage-20.md`) |
| `HaveGroupShoot` @d1746 | the Windows program's `FUN_1018_172a @1018:172a` | Rule, implemented (`docs/coverage-20.md`) |
| `PickTarget` @d1f0e | the Windows program's `FUN_1018_1e98 @1018:1e98` | Rule, implemented (`docs/coverage-20.md`) |
| `DrawAllGroups` @d207c | the battle window: every group of ships | Not a rule |
| `DrawOneGroup` @d214e | one group in the battle window: its ships, count and description | Not a rule |
| `ReviewBattle` @d271c | the Windows program's `FUN_1018_2499  @1018:2499` | Not a rule (`docs/coverage-20.md`) |
| `DrawX` @d2814 | the X over a destroyed group | Not a rule |
| `MakeResultMessages` @d285e | the Windows program's `FUN_1018_260b @1018:260b` | Rule, implemented (`docs/coverage-20.md`) |
| `TotalShipPower` @d36b0 | the Windows program's `FUN_1018_33a6 @1018:33a6` | Rule, implemented (`docs/coverage-20.md`) |
| `CountNumShips` @d37b2 | the Windows program's `FUN_1018_345a @1018:345a` | Rule, implemented (`docs/coverage-20.md`) |
| `CalcBiggestAndNumTypes` @d37f2 | the Windows program's `FUN_1018_347d @1018:347d` | Rule, implemented (`docs/coverage-20.md`) |
| `ZeroFleetsAtStar` @d3900 | the Windows program's `FUN_1018_351d @1018:351d` | Rule, implemented (`docs/coverage-20.md`) |
| `ResolveVictorFleetsAtStar` @d39c6 | the Windows program's `FUN_1018_356f @1018:356f` | Rule, implemented (`docs/coverage-20.md`) |
| `DRAWINVERTEDBUTTONHILITE` @d3bae | the battle window's button outline | Not a rule |
| `CheckForButtonClick` @d3c26 | a press on the battle window's button while the battle plays | Not a rule |
| `PlayAsyncSound` @d3d2c | the Windows program's `FUN_1018_36c6 @1018:36c6` | Not a rule (`docs/coverage-20.md`) |
| `DrawLaserBlast` @d3e20 | a shot's line, timed | Not a rule |
| `DrawExplosion` @d412e | a hit's explosion, timed | Not a rule |
| `CalcBattleStars` @d4390 | the battle window's 35 background stars, placed with the game's RND (x 10-435, y 35-290) | Not a rule |
| `DrawBattleStars` @d43f0 | draws those stars | Not a rule |
| `BattleWait` @d444a | waits between battle frames, watching the button | Not a rule |

### Rare (46 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `CreateGalaxy` @e0004 | the Windows program's `FUN_1030_0000 @1030:0000` | Rule, implemented (`docs/coverage-20.md`) |
| `CreateGalaxyDlg` @e03dc | the Windows program's `FUN_1030_036b @1030:036b`; `CREATEGALAXYDLGPROC @1108:138b` | Rule, implemented (`docs/coverage-20.md`) |
| `InitCreateGalaxyLists` @e06e8 | the Create Galaxy window's lists | Not a rule |
| `DRAWCGLISTBORDER` @e08d2 | their frames | Not a rule |
| `GiveGalaxyRandomCoords` @e0932 | the Windows program's `FUN_1030_03ba @1030:03ba` | Rule, implemented (`docs/coverage-20.md`) |
| `GiveGalaxyCircleCoords` @e0abc | the Windows program's `FUN_1030_04dc @1030:04dc` | Rule, implemented (`docs/coverage-20.md`) |
| `GiveGalaxyRingCoords` @e0d12 | the Windows program's `FUN_1030_0690 @1030:0690` | Rule, implemented (`docs/coverage-20.md`) |
| `GiveGalaxySpiralCoords` @e0fa6 | the Windows program's `FUN_1030_086f @1030:086f` | Rule, implemented (`docs/coverage-20.md`) |
| `GiveGalaxyGridCoords` @e141e | the Windows program's `FUN_1030_0bd0 @1030:0bd0` | Rule, implemented (`docs/coverage-20.md`) |
| `AllocateHomeStars` @e153a | the Windows program's `FUN_1030_0c97 @1030:0c97` | Rule, implemented (`docs/coverage-20.md`) |
| `PickUniqueHomePlanet` @e1624 | the Windows program's `FUN_1030_0d36 @1030:0d36` | Rule, implemented (`docs/coverage-20.md`) |
| `HomePlanetSafe` @e16dc | the Windows program's `FUN_1030_0dd5 @1030:0dd5` | Rule, implemented (`docs/coverage-20.md`) |
| `ConformCoordinates` @e1772 | the Windows program's `FUN_1030_0e47 @1030:0e47` | Rule, implemented (`docs/coverage-20.md`) |
| `StarSafe` @e1948 | the Windows program's `FUN_1030_0f33 @1030:0f33` | Rule, implemented (`docs/coverage-20.md`) |
| `GiveStarsValues` @e19c4 | the Windows program's `FUN_1030_1049 @1030:1049` | Rule, implemented (`docs/coverage-20.md`) |
| `CreatePlayer` @e1bba | the Windows program's `FUN_1030_1299 @1030:1299` | Rule, implemented (`docs/coverage-20.md`) |
| `SetCompAttrs` @e260c | the Windows program's `FUN_1030_1b51 @1030:1b51` | Rule, implemented (`docs/coverage-20.md`) |
| `AllocErrorMemory` @e2840 | the reserve kept for the out-of-memory alert | Not a rule |
| `FreeErrorMemory` @e287a | frees it | Not a rule |
| `PutUpAlert` @e28a6 | shows an alert with a message | Not a rule |
| `FileError` @e28ea | a file error's alert | Not a rule |
| `MemoryError` @e2958 | the out-of-memory alert | Not a rule |
| `ErrorToStringID` @e29ce | an OS error's message number | Not a rule |
| `MenuProc` @e2a48 | a menu choice: to the menu's routine | Not a rule |
| `DoAppleMenu` @e2b1a | the Apple menu's About | Not a rule |
| `WaitForInput` @e2b88 | waits for a click or key | Not a rule |
| `DoFileMenu` @e2bd4 | the File menu: new, open, close, save, revert, end turn, page setup, print, quit | Not a rule |
| `DoEditMenu` @e2c74 | the Edit menu (desk accessories) | Not a rule |
| `DoOptionsMenu` @e2cba | the Options menu: Auto Play, Battle Speed, Polling Time | Not a rule |
| `DoShipsMenu` @e2d80 | the Ships menu: build, design, list, organize, scrap, review battle | Not a rule |
| `DoGalaxyMenu` @e2e04 | the Galaxy menu: compare players, fix spending, explored stars, send message, zoom | Not a rule |
| `DoWindowMenu` @e2e70 | the Window menu: shows or hides each window | Not a rule |
| `MatchFlagsToWindows` @e2ee8 | the Window menu's checks | Not a rule |
| `SetMenuItems` @e2f2e | enables and checks every menu item for the state | Not a rule |
| `ResetWindows` @e35b2 | puts every window back at its default place | Not a rule |
| `SetWindowLocations` @e36e0 | places the windows (saved or default) | Not a rule |
| `SaveWindowLocations` @e39d4 | keeps the windows' places | Not a rule |
| `PageSetup` @e3a86 | Page Setup | Not a rule |
| `PrintMap` @e3b58 | prints the map | Not a rule |
| `PrintPages` @e3d0a | prints the pages | Not a rule |
| `PrintDocument` @e3e56 | Print | Not a rule |
| `SavePrintRecord` @e3eee | keeps the print record | Not a rule |
| `GetHPrint` @e3f68 | the print record | Not a rule |
| `PrintingError` @e3fc0 | a printing error's alert | Not a rule |
| `PutupPrintingDialog` @e402c | the "printing" dialog | Not a rule |
| `MyPrJobDialog` @e407e | the print job dialog | Not a rule |

### DialogUtils (15 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `CheckRadioButton` @f0004 | sets a radio button | Not a rule |
| `DlgCheckBox` @f0078 | toggles a check box | Not a rule |
| `ShowCentered` @f00ea | centres a dialog on the screen | Not a rule |
| `OKCANCELMODALFILTER` @f0192 | dialog filter: Return/Enter OK, Esc/⌘. Cancel | Not a rule |
| `NOOKCANCELMODALFILTER` @f0296 | dialog filter | Not a rule |
| `OKMODALFILTER` @f037e | dialog filter | Not a rule |
| `TIMEDOKMODALFILTER` @f0446 | dialog filter that presses OK after a time | Not a rule |
| `YESNOCANCELMODALFILTER` @f052c | dialog filter | Not a rule |
| `OPENNEWQUITMODALFILTER` @f064e | the start dialog's filter (Open, New, Quit) | Not a rule |
| `FlashDlgButton` @f0758 | flashes a button pressed by a key | Not a rule |
| `DRAWDEFBTNHILITE` @f07b2 | the default button's outline | Not a rule |
| `SetDItemProc` @f0822 | sets a dialog item's drawing routine | Not a rule |
| `SetDItemText` @f0870 | sets a dialog item's text | Not a rule |
| `SetDItemNum` @f08a8 | sets a dialog item to a number | Not a rule |
| `InvalDItem` @f08f0 | redraws a dialog item | Not a rule |

### File (32 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `NewGame` @100004 | the Windows program's `FUN_1050_01c4 @1050:01c4` | Rule, implemented (`docs/coverage-20.md`) |
| `OpenGame` @100320 | the Windows program's `FUN_1050_0566 @1050:0566` | Not a rule (`docs/coverage-20.md`) |
| `ReadGalaxyInfo` @1003d4 | the Windows program's `FUN_1050_0728 @1050:0728` | Not a rule (`docs/coverage-20.md`) |
| `OpenPlayer` @1005aa | the Windows program's `FUN_1050_08cf @1050:08cf` | Not a rule (`docs/coverage-20.md`) |
| `CheckEndGame` @10070c | the Windows program's `FUN_1050_09e3 @1050:09e3` | Rule, implemented (`docs/coverage-20.md`) |
| `SetupPlayerWindows` @100814 | the Windows program's `FUN_1050_0acc @1050:0acc` | Not a rule (`docs/coverage-20.md`) |
| `CloseCurrentPlayer` @100966 | closes the player's turn: asks to save, hides the windows, keeps their places | Not a rule |
| `CloseCurrentGame` @100a16 | closes the game | Not a rule |
| `SaveGameMenuCall` @100a90 | Save: warns about unspent money (`GiveSpendingWarning`), then saves | Not a rule |
| `RevertGame` @100ac4 | the Windows program's `FUN_1050_0e2f  @1050:0e2f` | Not a rule (`docs/coverage-20.md`) |
| `EndTurnMenuCall` @100b10 | the Windows program's `FUN_1050_0e65  @1050:0e65` | Not a rule (`docs/coverage-20.md`) |
| `PollNextTurn` @100eaa | the Windows program's `FUN_1050_1216 @1050:1216` | Not a rule (`docs/coverage-20.md`) |
| `UpdateToNewTurn` @10134c | opens the player again on the new turn | Not a rule |
| `CheckTurnDone` @1013a4 | whether every player has ended this turn, shown on End Turn's icon | Not a rule |
| `PerformEndTurn` @10142c | End Turn: saves the player, closes it, runs `EndTurn` once all are in, opens the next player or the game | Not a rule |
| `ChangeAutoPlay` @1014f2 | the Windows program's `FUN_1050_1955  @1050:1955`; `AUTOPLAYDLGPROC @10a0:00c1` | Not a rule (`docs/coverage-20.md`) |
| `MarkAllPlayersDone` @101616 | the Windows program's `FUN_1050_1b19  @1050:1b19` | Not a rule (`docs/coverage-20.md`) |
| `MarkStarNamed` @10173c | the Windows program's `NAMESTARDLGPROC @1070:1c4f` | Rule, implemented (`docs/coverage-20.md`) |
| `CheckDirtySave` @101848 | "Save changes?" before closing | Not a rule |
| `RegisterOrCreatePlayer` @101916 | the Windows program's `FUN_1050_1d08 @1050:1d08` | Not a rule (`docs/coverage-20.md`) |
| `DoPasswordDlg` @1019da | the Windows program's `FUN_1050_1dbd @1050:1dbd` | Not a rule (`docs/coverage-20.md`) |
| `CheckPassword` @101bb8 | a player's name and password checked against the game's seats (−2 for a computer's) | Not a rule |
| `CreateNewPlayer` @101c62 | the Windows program's `FUN_1050_1ec9 @1050:1ec9` | Rule, implemented (`docs/coverage-20.md`) |
| `DoNewPlayerDlg` @101faa | the Windows program's `NEWPLAYERDLGPROC @1108:23c0` | Rule, implemented (`docs/coverage-20.md`) |
| `SaveCurrentPlayer` @102180 | saves the player's orders into the game file | Not a rule |
| `WritePlayerInfo` @102348 | writes a player's record as a resource, encrypted | Not a rule |
| `ReadPlayerInfo` @1024ce | the Windows program's `FUN_1050_2525 @1050:2525` | Not a rule (`docs/coverage-20.md`) |
| `Encrypt` @102638 | the save's encryption: each long XORed with 0x29bd5e3a − 978 × key | Not a rule |
| `DoStartupFileStuff` @102688 | the Windows program's `FUN_1050_276a @1050:276a` | Not a rule (`docs/coverage-20.md`) |
| `MyBusyHOpen` @102800 | opens the game file, retrying while another Mac has it (network play): waits RND(0, 45) + 45 ticks between tries, which draws on the game's RND | Not a rule |
| `MyBusyHOpenResFile` @102916 | the same for its resource fork (no RND) | Not a rule |
| `GiveSpendingWarning` @10299c | the Windows program's `FUN_1050_2b31  @1050:2b31` | Rule, implemented (`docs/coverage-20.md`) |

### Fleets (40 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `NewFleet` @110004 | the Windows program's `FUN_1068_0000 @1068:0000` | Rule, implemented (`docs/coverage-20.md`) |
| `RemoveFleet` @110238 | the Windows program's `FUN_1068_01f7 @1068:01f7` | Rule, implemented (`docs/coverage-20.md`) |
| `CalcFleetsAtAllStars` @11030a | the Windows program's `FUN_1068_0288 @1068:0288` | Not a rule (`docs/coverage-20.md`) |
| `DeterminePath` @1105ae | the Windows program's `FUN_1068_03a9 @1068:03a9` | Rule, implemented (`docs/coverage-20.md`) |
| `GiveFleetPath` @110d56 | the Windows program's `FUN_1068_0a94 @1068:0a94` | Rule, implemented (`docs/coverage-20.md`) |
| `MakeFleetDescription` @110e28 | the Windows program's `FUN_1068_0b69 @1068:0b69` | Not a rule (`docs/coverage-20.md`) |
| `ListShipTypes` @110fc2 | the Windows program's `LISTSHIPTYPESDLGPROC @10e8:0679` | Rule, implemented (`docs/coverage-20.md`) |
| `InitShipTypesList` @1112c2 | the list of designs (Design Ships) | Not a rule |
| `DRAWLISTBORDER` @111460 | a list's frame | Not a rule |
| `DRAWSHIPTYPEPICTURE` @1114b0 | a design's picture | Not a rule |
| `SetShipTypeAttrs` @11153e | a design's figures shown (cost, range, speed, weapons, shields) | Not a rule |
| `doRenameTypeDialog` @111710 | the Windows program's `RENAMETYPEDLGPROC @10e8:0000` | Not a rule (`docs/coverage-20.md`) |
| `CreateShipType` @111868 | the Windows program's `CREATETYPEDLGPROC @10e8:1163` | Rule, implemented (`docs/coverage-20.md`) |
| `DRAWNEWSHIPTYPEPICTURE` @111bc8 | the new design's picture | Not a rule |
| `SetSBMinMax` @111c3e | the Windows program's `CREATETYPEDLGPROC @10e8:1163` | Rule, implemented (`docs/coverage-20.md`) |
| `SetMinMaxValue` @111d70 | a slider's limits and value | Not a rule |
| `CopyInfoAndCalcCost` @111e8e | the Windows program's `FUN_10e8_0e0c  @10e8:0e0c` | Not a rule (`docs/coverage-20.md`) |
| `AddNewTypeNameToPrefs` @11202a | the Windows program's `FUN_10e8_0f64  @10e8:0f64` | Rule, implemented (`docs/coverage-20.md`) |
| `ListAllFleets` @1120de | the Windows program's `LISTFLEETSDLGPROC @10e8:235d` | Rule, implemented (`docs/coverage-20.md`) |
| `InitFleetsList` @1122ea | List All Fleets: the fleets that can move, then the stuck ones ("marooned") | Not a rule (built: `stuck` in `js/skins/dos/ui.js` and `js/skins/mac12/ui.js`) |
| `FleetStuck` @112768 | whether a fleet is stuck: at a star not its owner's, with no other star within its range less the fuel used | Not a rule (built: `stuck` in `js/skins/dos/ui.js` and `js/skins/mac12/ui.js`) |
| `ScrapCurrentFleet` @112848 | Scrap Fleet: toggles the chosen fleet's scrap mark (fleet +8) | Not a rule |
| `BuildShips` @1128c0 | the Windows program's `BUILDSHIPSDLGPROC @10e8:1bf9` | Rule, implemented (`docs/coverage-20.md`) |
| `FindFirstSelection` @112c5c | a list's first chosen row | Not a rule |
| `InitBuildShipsTypesList` @112cfc | Build Ships' list of designs | Not a rule |
| `DRAWBUILDLISTTYPESBORDER` @112e9c | its frame | Not a rule |
| `DRAWBUILDLISTSHIPBORDER` @112ef6 | its frame round the chosen design | Not a rule |
| `AddTypeToQueue` @113094 | the Windows program's `FUN_10e8_16e4  @10e8:16e4` | Rule, implemented (`docs/coverage-20.md`) |
| `RemoveTypeFromQueue` @113166 | the Windows program's `FUN_10e8_17af  @10e8:17af` | Rule, implemented (`docs/coverage-20.md`) |
| `DRAWBUILDSHIPTYPEPICTURE` @11325e | Build Ships' picture and figures of the chosen design | Not a rule |
| `SetCostPercFields` @1135b8 | the Windows program's `FUN_10e8_1575  @10e8:1575` | Not a rule (`docs/coverage-20.md`) |
| `OrganizeFleets` @1137e6 | the Windows program's `ORGFLEETSDLGPROC @10e8:2969` | Rule, implemented (`docs/coverage-20.md`) |
| `DRAWORGFLEETS` @113df8 | the Windows program's `FUN_10e8_27b5 @10e8:27b5` | Not a rule (`docs/coverage-20.md`) |
| `DrawOneOrgFleet` @113e60 | one fleet in Organize Fleets | Not a rule |
| `DrawShipPicture` @113f9e | the Windows program's `FUN_10f0_0066 @10f0:0066` | Not a rule (`docs/coverage-20.md`) |
| `LoadDrawPicture` @114538 | draws a picture, colour or not | Not a rule |
| `DrawPictureMode` @114608 | draws a picture in a transfer mode | Not a rule |
| `MYBITSPROC` @114664 | the bits procedure for it | Not a rule |
| `CalcShipCosts` @114696 | the Windows program's `FUN_10f0_05e9 @10f0:05e9` | Rule, implemented (`docs/coverage-20.md`) |
| `CalcShipPower` @114d60 | the Windows program's `FUN_10f0_085e @10f0:085e` | Rule, implemented (`docs/coverage-20.md`) |

### Galaxy (23 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `ListExploredStars` @120004 | the Windows program's `LISTSTARSDLGPROC @1070:05fa` | Not a rule (`docs/coverage-20.md`) |
| `InitStarsList` @120136 | the Windows program's `FUN_1070_0033 @1070:0033` | Not a rule (`docs/coverage-20.md`) |
| `DRAWLISTBORDER` @120884 | a list's frame | Not a rule |
| `ComparePlayers` @1208d4 | the Windows program's `COMPAREPLAYERSDLGPROC @1070:0745` | Not a rule (`docs/coverage-20.md`) |
| `DRAWCPBARGRAPH` @120b0a | Compare Players' bar graph | Not a rule |
| `SendMessage` @120f42 | the Windows program's `SENDMESSAGEDLGPROC @1070:1396` | Rule, implemented (`docs/coverage-20.md`) |
| `SetCellsToPlayers` @121432 | Send Message's list: the players | Not a rule |
| `SetCellsToActions` @121564 | Send Message's list: the offers | Not a rule |
| `SetCellsToObjTypes` @121610 | Send Message's list: what is offered | Not a rule |
| `SetCellsToOwnedStars` @1216d0 | Send Message's list: the stars owned | Not a rule |
| `SetCellsToNearbyStars` @121910 | Send Message's list: the stars nearest a star, by distance and then name | Not a rule |
| `ClearAllCells` @121be8 | empties a list | Not a rule |
| `InitMessageLists` @121c4c | Send Message's lists | Not a rule |
| `DRAWMSGLISTBORDER` @121daa | their frames | Not a rule |
| `ZoomIn` @121e1c | the Windows program's `FUN_1070_1b85  @1070:1b85` | Not a rule (`docs/coverage-20.md`) |
| `ZoomOut` @121e9c | the Windows program's `FUN_1070_1be9  @1070:1be9` | Not a rule (`docs/coverage-20.md`) |
| `NameAStar` @121f20 | the Windows program's `NAMESTARDLGPROC @1070:1c4f`; `FUN_1070_2050  @1070:2050` | Rule, implemented (`docs/coverage-20.md`) |
| `ListPlayerSkills` @122164 | the Windows program's `LISTSKILLSDLGPROC @1070:214f` | Not a rule (`docs/coverage-20.md`) |
| `InitSkillsList` @122240 | the Windows program's `FUN_1070_2073 @1070:2073` | Not a rule (`docs/coverage-20.md`) |
| `ForceEndTurn` @122382 | the Windows program's `FUN_1050_1b19  @1050:1b19` | Not a rule (`docs/coverage-20.md`) |
| `doAutoPlayDialog` @12243c | the Windows program's `AUTOPLAYDLGPROC @10a0:00c1` | Rule, implemented (`docs/coverage-20.md`) |
| `doBattleSpeedDialog` @12265c | the Windows program's `BATTLESPEEDDLGPROC @10a0:0412` | Not a rule (`docs/coverage-20.md`) |
| `doPollingTimeDialog` @1227b4 | the Windows program's `POLLSPEEDDLGPROC @10a0:02f1` | Not a rule (`docs/coverage-20.md`) |

### ReportWinProc (21 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `ReportWinProc` @130004 | the Windows program's `REPORTWNDDLGPROC @10c0:0042` | Not a rule (`docs/coverage-20.md`) |
| `CreateReportWin` @1300b8 | makes the report window | Not a rule |
| `GrowReportWin` @1301e8 | lays it out at a new size | Not a rule |
| `UpdateReportWin` @130370 | redraws it | Not a rule |
| `ClickInReportWindow` @1304f8 | a click on a report: its star shown, its action done | Not a rule |
| `DrawMessage` @130652 | one report: icon and text | Not a rule |
| `GetReportString` @130746 | the Windows program's `FUN_10c0_0784 @10c0:0784` | Not a rule (`docs/coverage-20.md`) |
| `GetIconID` @130d1c | the Windows program's `FUN_10c0_0b3b @10c0:0b3b` | Not a rule (`docs/coverage-20.md`) |
| `PlayAnnounceSound` @130e74 | the Windows program's `FUN_10c0_0c50 @10c0:0c50` | Rule, implemented (`docs/coverage-20.md`) |
| `AddNewMessage` @130fba | the Windows program's `FUN_10c0_0e20 @10c0:0e20` | Not a rule (`docs/coverage-20.md`) |
| `InitAnnouncements` @131044 | the announcements start at this turn's first report | Not a rule |
| `DrawAnnounceBubble` @13109c | the announcement bubble on the map | Not a rule |
| `GoToNextAnnouncement` @13135e | the next announcement: its star centred, its sound | Not a rule |
| `DetermineFocusStar` @131466 | a report's star (none for the credits, the technology reports and the messages; 1025 its second field) | Not a rule |
| `DoMessageAction` @131538 | the Windows program's `FUN_1070_2050  @1070:2050`; `FUN_10c0_12de @10c0:12de` | Rule, implemented (`docs/coverage-20.md`) |
| `InitDelta` @131680 | the scroll step of the window | Not a rule |
| `ScrollReportWindow` @1316ec | a scroll-bar arrow | Not a rule |
| `ThumbReportWindow` @13173a | the thumb | Not a rule |
| `ScrollReportResponse` @13176a | scrolls the reports | Not a rule |
| `ScrollReportToCurrentDate` @131812 | scrolls to this turn's reports | Not a rule |
| `FindDateMessageNumber` @131892 | the first report of a year | Not a rule |

### TechWinProc (4 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `TechWinProc` @140004 | the Windows program's `TECHWNDDLGPROC @10f8:0000` | Not a rule (`docs/coverage-20.md`) |
| `CreateTechWin` @14005e | makes the technology window | Not a rule |
| `UpdateTechWin` @1400f0 | draws it: the bars and their levels | Not a rule |
| `ClickInTechWin` @1401fe | a click on a bar | Not a rule |

### XWinProc (14 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `XWinProc` @150004 | calls a game window's own routine | Not a rule |
| `ProgramProc` @150094 | the game's events: idle, keys, OS events | Not a rule |
| `InitTheHo` @1501bc | the game's start-up | Not a rule |
| `LoadMiscStrings` @150258 | loads the strings the game uses | Not a rule |
| `OpenColorFile` @1504da | the colour table | Not a rule |
| `InitPrefs` @150632 | reads the preferences | Not a rule |
| `SetupMiscStructures` @150812 | the Windows program's `FUN_1118_0583 @1118:0583` | Rule, implemented (`docs/coverage-20.md`) |
| `SetRGBColor` @150b04 | sets a colour | Not a rule |
| `ToggleToolWindow` @150b34 | shows or hides a tool window | Not a rule |
| `KeyTheHo` @150bb0 | the game's keys: the spending bars, the next announcement, type-to-select, Tab | Not a rule |
| `IdleTheHo` @150c3a | idle: the start-up file, the spending bars, polling for the next turn (network play), the menus, the windows' depths | Not a rule |
| `SetWindowDepths` @150d40 | black and white or colour for each window, by the depth of the screen it is on | Not a rule |
| `ExitTheHo` @150e40 | the game's exit | Not a rule |
| `SavePrefs` @150e5e | writes the preferences | Not a rule |

### WinMgr (25 routines)

| Routine @ address | What it does | Status |
|---|---|---|
| `WMIsXWindow` @160004 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `WMWindowKind` @160040 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `WMFrontWindow` @1600a0 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `WMNextWindow` @1600e8 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `WMBackToolWindow` @160108 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `WMSelectWindow` @160162 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `SelectDocument` @1601ca | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `SelectToolWindow` @160230 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `MoveToolsFront` @160288 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `DeselectDA` @160304 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `WMSendToBack` @16035c | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `FrontDocWindow` @1603d0 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `CalcPaintBehind` @16041a | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `WindowInList` @160452 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `WMBringFront` @160496 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `WMSendBack` @160554 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `BackWindow` @1605f0 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `RemoveFromList` @16062c | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `AddStrucLessVisRgn` @160692 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `GetPortOffset` @160714 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `WMDragWindow` @16075e | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `WMWaitNextEvent` @160852 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `SpecialGetEvent` @1608d0 | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `FilterActivates` @16094a | the window manager (keeps tool windows in front of the documents) | Not a rule |
| `WMHiliteWindow` @1609fe | the window manager (keeps tool windows in front of the documents) | Not a rule |
