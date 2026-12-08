# Status: what is done and what is left (read this first)

**Audited 7 Dec 2026** against the code on `main` (71514724), then brought up to date the same day and the git history of both repos, after Jake found three sessions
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
| Mac 1.0 (1990, from its manual) | mac10 | `docs/mac10-skin.md`, "What is left" | Audit 58/58, 0 gaps; every window beside its manual figure; the manual (web and PDF) in Help, 1.0-style alerts (back 7 Dec); its own About box ("About Spaceward Ho! 1.0…": how this version was rebuilt, with links to the manual and the PDF, 7 Dec) | Not built: the Fleet Window (never shown in the manual), the start-up dialog, windows' free placement. Optional: 1.0 looks for what later rulesets add |
| Mac 1.2F (1992) | mac12 | `docs/12-findings.md`, "What is left" | Audit 548/548, 0 gaps; the losing colony's name settled 7 Dec (the original does not blink it) | Uncaptured: budget bars with 11+ colonies, the win screen, Build's veil. Files not in hand: 1.2F's colour pictures |
| Mac 2.0.1 (1992) | mac2, mac2c | `docs/mac201-findings.md`, "What is left" | Audit 564/564, 0 gaps; its own manual in Help (7 Dec): Jake's scan of the Mac 2.0 manual as web pages, `assets/manuals/2.0-mac/`, and as a PDF, `assets/manuals/2.0-mac.pdf` (English only; its hover tips still come from the DOS 2.0 manual and say so) | End Turn button in French, German, Turkish, Spanish (drawn in the Mac's lettering). Identify / Join not shown by choice (a shared game file) |
| DOS 2.0 (1993) | dos (DOS look) | `docs/dos20-findings.md`, "What is left" | Audit 1965/1965, 0 gaps; Jake's whole DOS capture list in hand (24 Nov); every window at the screen's own scale (7 Dec) | Report sounds never recorded (the budget heading done 7 Dec: no pixel differs from the capture) |
| Windows 3.1 2.0 (1993) | dos (Windows 3.1 look) | `docs/status-win31.md`, "What is left" | Audit 750/750, 0 gaps; 24 of the 27 screens done (Organize Ships past four piles 7 Dec: columns 136 apart, the "i" out), Help a kept difference, copy protection and an alert the code never calls not built | The Printing box uncaptured; Jake's look at the preview |
| Amiga 2.0 / 2.1 (1994-95) | amiga | `docs/amiga-skin.md`, "What is left" | Audit 861/861, 0 gaps; "Amiga finished" 23 Nov | Uncaptured: the Info menu's items, the sizing gadget, pressed window gadgets, Game Information (the "i"); real-play's fleet drag starts a few pixels off the marker (tool only) |
| Mac 3.0.1 (1993) | mac3, mac3c | `docs/status-301.md`, "What is left" | Audit 648/648, 0 gaps; every window built; all checked against a capture but three; the panes' scroll bars track as the original's (7 Dec, 4.0.5's too); the galaxy's angles use 3.0.1's own tables, pi = 3.14159 (7 Dec; they had used the exact pi, `docs/301-findings.md`, Galaxy) | Captures: Hall Of Fame Details (needs a won game), Quick Help 3010, the Ship joke 3030. End Turn button in other languages. Not built by choice: section (e) |
| Mac 4.0.5 (1997) | mac4, mac4c | `docs/status-mac405.md`, "What is left" | Audit 756/756, 0 gaps; every window checked against a capture | Two small parts never captured: the title bars and the pressed End Turn clock in black and white |
| Windows 95 4.0.5 (1996) | w95 | `docs/status-w95.md`, "What is left" | Audit 8703/8703, 0 gaps; all twelve units done | Windows sit 12-16 pixels lower than the original's (it centres above the taskbar); Ctrl+ keys shown but not wired (the Shift plan); Jake's look at the comparison set |

## Across every version

- **Keyboard shortcuts (Shift + the original's letter).** Not started. The key list is in `docs/briefs/brief-shortcuts.md` (22 Nov) and the
  plan in `docs/briefs/shortcuts-plan.md` (26 Nov); waiting for Jake to approve the list.
- **End Turn buttons in other languages:** done for DOS 2.0 (`d5000-de/fr/tr/es`); open for Mac 2.0.1 and 3.0.1
  (`docs/briefs/briefs-for-other-claudes.md`, job 1).
- **An Android 5-6 (Material) look:** not built (`docs/briefs/brief-android5-look.md`).
- **The boss key (F10) in every skin, with Full Hoedown:** not built; only the DOS skin has its own (`docs/briefs/brief-boss-key.md`).
- **Online:** publish the latest `firestore.rules` (Jake, in the Firebase console); hide each player's empire from the others' pages;
  notifications outside the tab (Cloud Functions); the skin on the shared Hall (needs `firestore.rules` changed); the iOS skin's Hall
  has no Edition list. Optional: sign-in from spacewardho.com. `docs/online.md`, `docs/roadmap.md` items 13-14.
- **Testing in Firefox:** the fonts and the real-play drag checks have only been run in Chromium (`docs/fonts.md`, "Known issues";
  `docs/real-play.md`, last line). Also from `docs/fonts.md`: the Mac 4.0.5, Windows 95 and Palm panels keep off-native text sizes,
  and Mac OS 9's smooth Charcoal has no stand-in.
- **The adapted translations not yet audited for the rule** (`docs/translations.md`, "Not audited for the rule yet";
  `docs/briefs/briefs-for-other-claudes.md`, job 2). Optional: release months from old archives (job 4).
- **New Game's default name in each version** (Jake, 8 Dec 2026: the signed-in account's name, else the name the player gave last, else
  the version's own default). Settled for 5.0.5 only: Internet Config's real name, else "Peter" (`docs/status-505.md`, "The player's
  name"); `VERSION_NAMES` and `startName` in `js/skins/classic/ui.js`. The Mac versions read 8 Dec 2026 (each
  human's name is asked in DoPasswordDlg, DLOG 4000): **1.2F** (@101778) and **2.0.1** (@1019da) start the name empty (an empty
  Pascal string, 0x1018c6 / 0x101bb6); **3.0.1** (@121cdc) and **4.0.5** (@143e62) start it with the name given last (prefs +0x7c /
  +0x98), else the Mac's owner name (`GetString(-16096)`, the Sharing Setup name), with no fixed name. The remake already does this:
  the name given last, else empty (a browser has no owner name). Every licence dialog (GetLicenseStrings) also takes the owner name.
  **Windows 4.0.5** (its InitInstance, all.c line 97372): the profile's "prefs" / "user", else the Windows logon name (`GetUserNameA`),
  cut to 11 characters (prefs +0xe6); the remake has no logon name either.
  Still to read: DOS, Windows 2.0, the Amiga, the Palm, iOS and Android. An empty name plays as "Player", the remake's
  own ("Jake" was the default before, and is gone).
- **Full Hoedown's play-changing ideas** (`docs/hoedown.md`, "Would change the play"): not built, for Jake to choose.
- **Long term (Jake, 6 Dec):** the AI-made skins' note in every language; a capture of 5.0.5 on Mac OS X (8 Dec: Tiger would not boot in QEMU 11.1 on Jake's Mac, OpenBIOS read nothing on the disc; parked until a working Mac OS X PowerPC setup turns up). `docs/roadmap.md`.
- **Waiting on others:** Delta Tao's answers (`docs/open-questions.md` section 1); files not in hand (1.2F's colour pictures, the
  German DOS 2.0's disk 2); a real Amiga (optional).
- **Other versions** (5.0.5, the Palm, iOS / Android, the remake's own skins): see "Other versions" below.

## Other versions (audited 7 Dec)

| Version | Skins | Detail | Done | What is left |
|---|---|---|---|---|
| Mac 5.0.5 | mac5 (the default), Claude's Classic layout | `docs/status-505.md`, "What is left" | Rules 185/190 routines; audit 6476/6476, 0 gaps; units 0-13 done, each beside a capture; mac5 the default skin (6 Dec) | Small "Left:" lines in units 1-10 and 13 (unit 13, the wrap-up, done 8 Dec: every check passed, four fixes from the screens beside the captures; its three "Left" items, the Platinum frame, the rank icons and the list views' scroll bar, done the same day); the Mac OS X look's "i" (needs a capture); M4 (Jake's nameless design) unsettled in the code; the points after an Auto Play win settled and given, as 5.0.5 (7 Dec) |
| Palm 5 1.0.4 | palm | `docs/status-palm.md`, "Next" | Every form done beside its capture (units 1-7f); audit 1041/1041, 0 open | The audit's 6 gaps are recorded differences: the Palm's two system sounds, the start-up busy box, and two readings that need a real device (the recentre when a form closes, the $ list's scroll when it opens) |
| iOS 1.2.9 / Android 1.2.8 | ios, android | `docs/status-ios.md`, "What is left" (back 7 Dec) | Audit 5044/5044, 0 gaps; iOS screens done beside Jake's iPad captures | Android's windows not yet compared with the Fire shots; New Game's lower rows; Scrap's type order; the start star and opening income; Android issues A1, A2, A5 (`docs/issues-505-android.md`). No iPhone, Hall of Fame, Master Points or Help captures |
| The AI homages | Claude rules + Cozy skin; Gemini rules + Gemini skin; Claude's Classic layout | `docs/ai-homages/`, `docs/claude-rules/`, `docs/cozy-skin/`, `docs/gemini-rules/` | Integrated and tested; "made by an AI" note shown | By choice of their authors: Gemini's endgames can stall in large galaxies (its own design, kept); Claude rules' optional step 4 (difficulty rating, master points) is Jake's call |
| Translations | every skin | `docs/translations.md`, `docs/translations-notes/HANDOFF.md` | Notes and manuals in French, German, Spanish, Turkish, each Gemini-reviewed and wired into Help | The translation notice (designed, not built); a click-through of a Spanish and a Turkish game's Help; the interface strings (about 1,180 a language) never reviewed by Gemini; the Turkish suffix patches; the Full Hoedown list |


## Small items found in the hand-back packages (7 Dec)

These were written in a package's "Found, not changed" or "Open" list and never reached this page. Each was checked against the
code on 7 Dec unless it says otherwise.

- **Fixed 7 Dec:** the mac4 and w95 skins' report pictures matched "ally" inside other words ("drastic-ally"), so those reports
  showed the alliance picture; they now match whole words, as the dos skin did (`docs/mac12-fill/HANDOFF.md`).
- **Chat under 5.0.5's rules** shows 5.0.5's colour chat picture (`m9024`) in the dos, amiga, mac2 and mac2c skins
  (`docs/mac12-fill/HANDOFF.md`). Not changed.
- ~~**The w95 skin's own Dreadnought** has a white strip down its right edge~~ (`docs/forward-fill/HANDOFF.md`). **Fixed 7 Dec:**
  the Dreadnought (7260) and the eye ship (2762) are 128-pixel bitmaps with 8 white columns, which 4.0.5 never shows: it draws
  them into a 120-pixel rectangle and BitBlts the smaller width (`FUN_00419e79`, `FUN_0041a72c`); the skin now does the same.
- **The `part3_*` satellite crops** start a pixel lower than the game's rectangles (`docs/sprite-names/HANDOFF.md`). Checked 7 Dec:
  no code draws them by name (they are only listed in `assets/manifest.json`), so nothing in the game shows the stray row. Not changed.
- **4.0.5's planet-window globes and landscapes** (w95 `b6100`-`b6130`, `b1300`-`b1305`; Mac `p6100`-`p6130`, `p6001`-`p6005`) are
  used by no skin, not even 4.0.5's own; the piles, the slider and the ice-cap masks are. UI work, not started
  (`docs/backward/README.md`, "Suggestions").
- **The iOS patch's optional Escape fix** (`docs/ios-remake-controls/optional-fixes/3-escape-closes-build-dialog.patch`): Jake's call.
- **Cozy under the Android 4 look:** its low-contrast elements were never looked at (`docs/cozy-skin/`).
- **Browsers never compared with the real thing:** the Safari, Firefox, Netscape, System 7.5 and Windows XP looks were drawn from
  references, not side by side with the real programs (`docs/browser-looks*/`).
- ~~**`tools/real-play.js --skin=dos --rules=dos` fails**~~ **Fixed 7 Dec 2026** (the test, not the game): End Turn opens the DOS
  program's "play alone, or wait" box, whose default button is Wait, and the test answered with the default; it now presses
  Continue, as in the Windows 3.1 look. List All Fleets' long rows ("… leaving Remulak for Antares to arrive in 2020.") are cut at
  the box: how the program shows them is not settled (`docs/missing-screenshots.md`, "DOS 2.0").
- ~~**Real-play failures found 8 Dec 2026**~~ **Fixed 8 Dec 2026** (they were on 150bab3 too, before that day's work):
  `--skin=mac5` and `--skin=ios` with `301`: Build offered nothing on the first turn. Both windows applied 5.0.5's Allow Debt to every
  ruleset, and a 3.0.1 game starts with no savings. Only the 5.0.5 family has the choice (`rs.turn505`, `rs.allowDebt`); the others always
  buy down to the borrowing limit (the engine's `buildShips`). Under those, mac5's box is now ticked and dimmed and iOS's row left out
  (`buildWindow` in `js/skins/mac5/screen.js`; the Build dialog in `js/skins/ios/ui.js`; the Palm skin's too, `js/skins/palm/screen.js`, 6a050e9). `--skin=ios` with `405` and `mac405`: the fleet
  list on the map jumped back to its top at every redraw, so a fleet below its foot couldn't be dragged (`fleetNode` measured the list at its
  full height and lost its scroll; the panel's rebuild did too). Both now keep the scroll. The test also now drags the fleet it checks, and
  scrolls that fleet's row into view (`tools/real-play.js`); ios/original's send, which failed once in four runs, passed after these changes; whether it had the same cause is not proven.
- **Real-play failures found 8 Dec 2026 in the full desktop run** (all also on 150bab3; the full run of every skin and ruleset takes over 30
  minutes and was stopped at about 180 of its runs). ~~`--skin=mac3`, `mac3c`, `mac4`, `mac4c` with `301` and `mac405`: send-fleet~~
  **fixed the same day:** under those rules the Mac skins draw no fleet dot; a press on the star drags its selected fleet, as 3.0.1's
  PickStar / FollowPathDrag (`T.starDrag`). The test now drags from the star there (`tools/real-play.js`). It also showed a real bug on
  phones and tablets: a finger on that star only panned the map, so no fleet could be sent. A finger there now goes the mouse's way
  (`fingerDot` in `js/skins/classic/ui.js`). ~~`mac3` with `301`: clicking the colony selected no star~~ **the program's own behaviour:** on a
  Spiral or Cluster galaxy, laid out in 2010, 3.0.1's MapClick @150290 and KeyPlanet @1504a0 pick no star in 2000 (the skin's
  `T.mapClickOff`); the test now takes the colony as selected and ends turns until the map is made. Checked: mac3 and mac4 with 301 and
  mac405 at desktop, phone-l and pad; seven other skins with 5.0.5's rules at phone-l. ~~`--skin=w95 --rules=android`: the Saved games window
  won't close~~ **the test, fixed the same day:** the account offer ("Keep your saved games in an account too?") opens a moment after Saved games,
  once the account code has loaded; the test's Escape had closed Saved games and the offer counted as the same window, whose way out, "Not now",
  the test didn't know. Escape closes the offer. The Palm skin's 3.0.1 Build, failing there too, was fixed the
  same day (6a050e9: Allow Debt, as above). `amiga/ios` failed once and passed twice.
  **The full desktop run, 8 Dec 2026** (one skin at a time, 18 skins x 13 rulesets, at 1956519 with today's later fixes; about 2 hours): 233
  of 234 passed. The one failure, `amiga/ios` at plan-route, was the test: the fleet's star lay under the Amiga's Reports window, and a
  person scrolls the map; the test now does (`clickStar`). **The full phone-l run, the same day:** 231 of 234. `mac3/mac405`: the test pressed the fleet's star while it was scrolled off the map
  (it now scrolls it in first; passed on a rerun). It also showed a real bug: the Mac 3 skin's money pane under Mac 4.0.5's rules read
  "(Int: undefined0)" (the pane didn't pass the currency sign to `rs.interestRow`; now "(Int: $0)", `js/skins/mac12/ui.js`).
  `android/mac20` (send-fleet; plan-route, the fleet's star under the fleet dialog) and `cozy/mac20` (plan-route: no stops added) passed
  on a rerun: they depend on the random galaxy's layout, **not followed up**. **The full pad run, the same day:** 230 of 234; all four were the test, where a star or the fleet's row lay off the screen or under
  a window (`amiga/claude`, `amiga/android`, `palm/405`, `android/405`). The test now centres the map on the fleet's star when its row is
  off-screen or no star in reach can be seen, and closes an Amiga window over a star by its close gadget (`data-rp-close`, as Mac 5's
  floating windows). All four passed on a rerun. **The full 4k run, the same day:** 231 of 234; `mac5/10`, `mac5/ios` (the game did not start) and `mac10/10` (the page load timed out)
  passed on reruns (`mac5/ios` four times, at this commit and at 150bab3): intermittent at 4k, not followed up. Every size has now had the
  full run.
- **`tools/online-test.js`** has never been run against the real Firebase emulators (`docs/mac12-remake-controls/FINDINGS.md`, "Still not run").
- **`node tools/fallbacks.js` passes (7 Dec):** every engine default each ruleset relies on has its row in `docs/fallbacks.md`
  ("Version flags and Mac 1.0, written 7 Dec 2026"); the pre-commit hook runs it when a ruleset or the engine changes.
  Writing the rows found three differences from the originals, **all three fixed 7 Dec 2026** (at Jake's ask):
  - a gift's giver is now told at the end of the turn, as 5.0.5 (End Turn, `FUN_10072a10`), the Palm, iOS and Android
    (the gifts delivered in pass 2b, 0x44c-0x44f) and 3.0.1 (`EndTurn @a0a94-a0b7e`) did (`rs.giftNewsAtEnd`);
  - 2.0 (DOS, Windows 3.1, Mac 2.0.1) reports a scrapped ship type in its own words, "has been scrapped", not 5.0.5's
    "has been dismantled" (`scrapTypeReport` in rules-dos and rules-mac20); 3.0.1 and 4.0.x already wrote their own;
  - the Palm takes one person, as the original; the patch's new fix `palmHotSeat` lets up to 8 take turns (`maxHumans`).
  A fourth, from a `fleetDesc` "gap" row, **fixed 7 Dec 2026**: 2.0 (DOS, Mac 2.0.1) names a fleet or ships built in a report as
  its battle window does, "Built one Sparrow (1/1) Scout at Sooltar." (MakeFleetDescription; German "Ein Spatz (1/1) Späher",
  "Ein" mid-sentence too; the patch's new `deFleetCase`, 8 Dec, writes "von einem"), not "one Scout" (`docs/dos-findings.md`, "Languages"). 3.0.1 and 4.0.5 send no "Built" report at all
  (no such line in their resources; the remake sends none either). The DOS You Won / You Lost boxes' OK button
  is CONFIRMED from their dialog templates (it was LIKELY).
  Of the 143 rows first written, 66 were verified, 24 unused, 5 differed (above; rows since removed or corrected), 6 are Mac 1.0 taking 1.2's behaviour as a guess, and
  42 are "gap": not settled by anything read yet, each saying what is missing.
- **The 5.0.5 manual's dead links behind the patch** (`?patch=1`) and **every version in every language**: Jake's decisions 2 and 3
  in `docs/translations-notes/HANDOFF.md`, not built. The Turkish suffix and typo patches (decision 1) are in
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

- **`docs/briefs/`**: jobs still open (the Android 5 look, the boss key, the keyboard shortcuts and their plan, the DOS pixel
  pass's known differences, and `briefs-for-other-claudes.md`: jobs 1, 2, 4, 6 and 8 are open).
- **`docs/archive/`**: briefs whose job is finished. History only: their branches are merged or abandoned (there is no `staging`
  branch now; `main` is the live site), and what they built is described in the version docs.
- **The package folders** (`docs/<name>/` with a `README.md`, `HANDOFF.md` or `FOR-THE-MAIN-CLAUDLING.md`) are each one session's
  hand-back. Every one is integrated; their READMEs stay because several describe a feature (`claude-rules`, `gemini-rules`,
  `cozy-skin`, `interface-zoom`...), and their open items are on this page (above). `docs/README.md` sorts them.
- The private repo's `HANDOFF.md` is a dated log, newest first.
