# Remake-only controls in the iOS and Android skins

> **7 Dec 2026 audit:** the branch named below is merged into `main`. Current status: `docs/STATUS.md`.

*Brief: `docs/archive/brief-restyle-ios.md`. Skin: `js/skins/ios/ui.js` (Android loads it). Branch `claude/kind-davinci-ziq9bk`. Hand-off: `docs/ios-remake-controls/HANDOFF.md`.*

Any ruleset can be played in the iOS or Android skin. The apps had screens for their own rules only. A feature another ruleset has, and the apps never had, is shown in the app's own look: its
`DialogLayerSprite` (`appDialog`), the check and cross, Arial in white, the name to tap, `CCSliderDeluxe`, the Scrap Ship Types scroller, its text buttons, its sounds and its touch behaviour.
**Every control below is THE REMAKE'S OWN: there is no original to match.** In the page each carries `data-remake="<key>"` and the class `ios-remake` (`remakeOwn()` in `ui.js`). They are reached only
with a ruleset other than iOS and Android (`window()` in `ui.js` checks `appRules`): with those rules the skin shows exactly what it showed before (`tools/skin-remake-ios-lists.js` asserts that no
remake-only dialog opens for them).

All of them are **native**: built in `ui.js` from the app's own pieces, the engine doing the work. Nothing is left dressed except one case: Temperatures opened from the title screen, with no game
(`dress()` in the theme, `DRESSED` in `ui.js`). The shared piece is `listDialog()`: the app's dialog with a head line (a touch on a head sorts where the list sorts), the Scrap Ship Types list's scroller of
rows (a row outlined in the app's blue, 0x393cd6, while chosen), buttons of the app's text-button sprite at the bottom left and the check at the right.

`node tools/skin-rules-check.js --skin=ios --inventory` (and `--skin=android`) opens every command of the page menus ("More menus..." in the gear) in each ruleset and **fails on any window that is neither
the app's own nor one of these controls**.

## The controls

| Control | Key | Rulesets | Look comes from | Words |
|---|---|---|---|---|
| Give Money/Metal | `give` | 5.0.5, Palm, 3.0.1, 4.0.5, Mac 4.0.5; DOS, Claude, Gemini with a default | the app's Give screen layout, on the ruleset's limits (3 a turn, the Palm's steps, who is listed, 4.0.5's "nothing to give just closes") | `rs.giveWindow`; the app's Misc 75 as title when it has none |
| Send Message | `chat` | all that have it: who and what (5.0.5, Palm), the eight lines (Claude, Gemini), columns of questions (2.0, 3.0.1, 4.0.5) | the Give layout's name to tap; the Scrap list's scroller for the lines; the Build screen's name box for a line of text | `rs.cannedChat` |
| Surrender | `surrender` | 5.0.5, Palm, Claude, Gemini, 3.0.1, 4.0.5 | the name to tap with "No One"; the cross takes a surrender back (5.0.5's Cancel) | `windowWords.surrender` |
| Fix Spending | `fixspending` | 1.2, 2.0, 3.0.1 | the app's message dialog: the line is the message, the check takes the next step, the cross leaves | the ruleset's lines |
| Dip Into Savings, Armageddon, Scrap Ship Types | `dip` `armageddon` `scraptypes` | those with the command | the app's own screens on the ruleset's limits; Armageddon's questions in the app's message box with the version's button words; a ruleset that scraps at once asks first | `windowWords`, `armageddonAsk`, `armageddonButtons`, Alert 3 / 4, Misc 106 |
| Players and alliances | `players` | all | the app's hat, name and pact button (the sidebar's `pactToggle` / `pactToggled`: one control, one set of data); History opens the app's graph | the classic window's status words |
| Build ships, queue-style | `queue` | 1.2, DOS 2.0, Mac 2.0.1 | the app's Build screens: no Allow Debt, # To Build to 99, savings unchanged (nothing is paid at queue time), the colony's queue at the top right | the app's |
| The plain "Are you sure?" box | `confirm` | all | the app's message box with the check and the cross; a ruleset's own button words on text buttons | the page's question |
| Force End Turn | `confirm` | Mac 2.0.1 (hot seat) | the same box with "Wait" and "Force End Turn" | the version's |
| All Fleets | `fleets` | all | `listDialog`: a touch selects the fleet | `windowWords.fleets` (5.0.5) |
| Review battle | `battles` | all | `listDialog`: a touch opens the report | |
| Explored Stars | `stars` | all | `listDialog`: 5.0.5's sortable list with the star's picture; the Mac and DOS lists (choose a row, Go To Star, Sort By); the Palm's and the iOS rules' own | `rs.exploredList` |
| Rank history | `ranks` | 5.0.5, Palm | `listDialog` with the Wins button | |
| Hall of Fame / Shame, Summary | `hall`, `hallsummary` | 3.0.1, 4.0.5, Mac 4.0.5 | `listDialog`; This computer / Everyone and Newest / Best where online play is on; Details, Play Again | `rs.hall.words` |
| Master Point List | `master` | 4.0.5, Mac 4.0.5 | `listDialog` (the picture beside it is left out) | |
| Report Window | `reports` | all | `listDialog`, lines that wrap; 1.2's history with the report's icon, scrolled to this year | `verOpts().reports` |
| Compare Players, Show Skills | `compare`, `skills` | 3.0.1, 4.0.5, DOS, Mac | the chart drawn in the app's dialog with the app's graph series pictures as the marks; the skills as a `listDialog` | `rs.compare` |
| Split fleet | `split` | rulesets without Group Fleets | a slider for each kind of ship | |
| Group Fleets | `group` | 5.0.5, Palm | the app's Organize Fleets screen (the engine's split and merge) | |
| Auto Play | `auto` | all | the app's Auto Play screen for rulesets with `autoPlaySettings`; the remake's own form (who plays, a slider for turns, what stops it) for 1.2, 2.0, Claude, Gemini | |
| Radical Research | `radical` | those with a radical hand | the app's Radical screen | |
| Temperatures | `temps` | all (in a game) | the name to tap: As the original, °C, °F | |
| The toast and the hot-seat cover | (CSS) | all | the app's navy and blue box colours; the dialog's nine-patch and the text button | |
| Fleets dialog (drag to send) | `data-fleetrow="remake"` on the rows | every ruleset but iOS and Android (they have the app's own) | the app's FleetMovementPlanetNode (an iPad's, beside the selected star) and the move button's FleetMovementDialog (an iPhone's) with the app's rows (`fleetItem`), built from a copy of the star box's fleet list: **a fleet is sent by dragging its row out of the dialog onto a star** (`FleetMovementMenu`, `0x1000c9808`; the page's pointer handlers read the rows' `data-fleet`: the picked-up ship, the route line, the drop, the alert), by mouse as by touch | the page's |
| Star box (Ships here, Merge, Group, Split, Plan route, stance, Arrive late) | (CSS, `#panel .box.planet`) | every ruleset but iOS and Android | the star's box stays under the bars (the app has none: these are the remake's); its plain buttons take the app's text-button picture (`button-text.png`); Build ships and Evacuate Planet are not drawn there (the round "+" button and the bar's `button-evacuate` do them) | the page's |
| Plan route bar | (CSS, `#routebar`) | rulesets with waypoints | the same text buttons, above the round buttons (`z-index` 8 against the buttons' 6); End Turn takes a plan still open as Done would (`finishRoute`, `doEndTurn`) | the page's |
| Interface size | `size` (a select in Remake options) | every ruleset, in the iOS and Android skins only, with modern conveniences on | the share of the window the interface takes (50% to 150%): the screen in points is that share of the window, so the sidebar, rows, type and dialogs follow it, and the map's labels; kept in this browser (`localStorage` `ho5.ios.size`), not in the game | `Interface size` (en fr de tr es) |

## Known gaps
- **Interface size:** only the iOS and Android skins (`T.interfaceSize`). The other skins draw in their own fixed frames (the Mac and DOS skins in the original's pixels, units set in other agents' files) and have no scale to give; browser zoom works there.
- **Star info popup and Fleets dialog** keep the planets' scale (the app's), so at a small interface size they are relatively large.
- **Not rebuilt:** Temperatures from the title screen (no game: the classic window, dressed); the hot-seat "switch player" has only the cover, restyled (the page's `#handover`).
- **Master Point List:** the picture beside it (Windows 4.0.5's) is left out.
- **Group Fleets, Radical Research:** reuse the app's screens; 4.0.5's radical window waited five minutes and answered itself (`radicalHand.timeout`): not carried.
- **Not checked:** sounds by ear, a real touch device, browsers other than Chromium.

Not remake controls (left as they are, `docs/ios-findings.md`): New game, Quit, Import / Export, Account, About, manuals, Sounds, Language, Skin.

# Remake-only controls in the Mac 2.0.1 skins (mac2, mac2c)

*Found by the Mac 2.0.1 display audit (`docs/display/mac201.json`, `docs/mac201-findings.md`). The skin is the 1.2 skin's windows (`js/skins/mac12/ui.js`, `HOMAC_VERSION` 2.0.1) with 2.0.1's menus and added dialogs.*

| Feature of 2.0.1 | What the remake has | Where |
|---|---|---|
| Page Setup…, Print Map… (the Mac Print Manager: style and job dialogs, the map printed on pages) | **Nothing.** Both items are in the File menu, dimmed. A print style sheet for the map would be the remake's own addition. | `menuLayout20` |
| I'll Update Turns (a player's machine takes the turn update; the game file is shared between machines) | **Nothing** (no game file shared between machines); the item is dimmed. | `menuLayout20` |
| Set Polling Time… (how often a machine looks at the shared file) | The dialog and its value (1 to 30 seconds, default 8) as the original's; nothing polls. | `pollingTime20` |
| Auto Play… (the player's mode kept in the game file: computer plays, just mark me done, my own turns) | The dialog as the original's; the choice runs the remake's auto play in the page until a window opens, instead of a mode kept in the game. | `autoPlay20` |
| Create Galaxy dialog (DLOG 6080: lists of pictures for the style, density, intelligence and size, a computers slider) | Built as 2.0.1's own dialog over the New Game window (`createGalaxy20`); File > New… shows it alone; the New Game window's other fields (version, language, skin, names, sex, skill) open from the Ho! menu's "New game options…", the remake's own. | `createGalaxy20` |
| Compare Players (DLOG 6050, a bar graph over the players, Show Skills), Show Skills (DLOG 6100) | The classic page's windows, which are already drawn at 2.0.1's DITL rectangles and read from `DRAWCPBARGRAPH`; the 2.0.1 skin leaves them as they are. Send Message (DLOG 6070) is built as 2.0.1's own (`chat20`; the stars' cell pictures are the one gap). | `openCompare`, `openSkills`, `chat20` |
| Please Identify Yourself / Join dialogs (DLOG 4000, 4010: name, password, skill, sex), the licence personalization (4030) | **Nothing** (a game file shared between machines and a registered owner do not exist here): not shown; the name, sex and skill are in the New Game window's "More…". | classic `newGameDialog` |
| DOS 2.0 / Windows 3.1 skin: Auto Play (three choices and a seconds slider), Set Battle Speed (with "Fully Animated Battles"), Set Polling Time, I'll Update Turns, Force Turn Update | Shown in the original's menu bar (dimmed where the remake has no network polling or nothing to do); the remake's own windows open for those it has. | **Open:** the original's own dialogs (Windows templates 6, 8, 26) are not built in the dos skin yet. |

## DOS 2.0 skin (`js/skins/dos`, the DOS OS look): features the 2.0 program had no screen for

The dos skin is the 2.0 program's own screen (docs/dos20-findings.md, "Rebuilding the dos skin"). Features of later rulesets that it can show (any ruleset can be played in it) have no DOS window; each is the remake's own, listed here with how it is shown. Done = drawn in DOS 2.0's look (its frame, fonts, colours, buttons); Classic = the classic skin's window inside the DOS frame, not yet restyled.

| Control | Rulesets | In the dos skin | Status |
|---|---|---|---|
| Radical research, the sixth Tech Spending bar | 5.0.5, Palm | one more of the program's vertical bars, 14 wide with 8 before it (as mac12 fits it), in the Tech Spending box (`techBoxDos`) | Done |
| Give Money / Metal | 3.0.1 and later, DOS and Claude with a default | the classic window (`Galaxy` menu, after the program's items) | Classic |
| Players and alliances, Players and history | 3.0.1 and later | the classic window (the end of the last menu) | Classic |
| Surrender, Armageddon device, Evacuate, Dip into savings | later rulesets | the classic windows and menu items at the end of the Window menu | Classic |
| Hall of Fame, Hall of Shame, Master Point List, Account, Export and Import | the remake's own | the classic windows; the Ho! menu keeps the remake's skin, sound and language choices at the bar's right end | Classic |
| Map scroll bars and zoom (vertical and horizontal bars, four zoom levels of 6, 9, 12 and 17 pixels a cell; Zoom In/Out dim at the ends) | all (the original's, measured in DOSBox) | the program's own bars in the map's gutter (`dosbar`, `js/skins/dos/ui.js`: arrows a cell, page clicks, a fixed-size thumb, a held arrow repeats). **Dragging the map with a mouse and the mouse wheel zoom are modern conveniences (the original had neither): they work with the game's modern conveniences on; a finger (pointer type touch) always drags and pinches.** | Done |
| Preferences (modern conveniences, hints, battle review) | later rulesets | the classic window; the program's Set Battle Speed and Auto Play are its own windows | Classic |
| Review Battle, Organize Ships, Fix Spending's alert, battle window, Send Message, message cards | all | classic windows and cards (the program lists reports in its Reports window, which is built; the turn's cards are kept as the remake's flow) | Classic |
| The remake options of New Game (version, edition, language, skin, patch, online play) | the remake's own | behind "Remake options…" under the program's Create New Galaxy window | Done |
| Organize Ships… (the DOS 2.0 / Windows 3.1 command: the fleets of one design at a star as piles; ORGFLEETSDLGPROC @10e8:2a7b, the rule `organized20` was already in `js/rules-dos.js`) | DOS 2.0 | **The program's own, which the remake's dos ruleset lacked altogether** (`organizeStyle()` is false there, so no classic window offered it): the Ships menu item opens the program's window (`organizeDos`), click or drag a ship to another pile, Shift-click a whole pile | Done |
