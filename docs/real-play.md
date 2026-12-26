# Real play (`tools/real-play.js`)

DRAFT after round 1; the full desktop matrix in Chromium and in Firefox and the other sizes in Firefox are done (10 and 12 Dec 2026, below); a systematic look at the contact sheets is not.

## What it covers

It plays every skin x ruleset x window size the way a person does, with real mouse (desktop, 4k) or touch (phone-p, phone-l, pad) input only, each aimed at the element's own point after `document.elementFromPoint` confirms that element is what is there. `HOAPI` is read to verify, never used to act. Per run: start from the title screen; select a colony; drag every bar; build; send a fleet and see it arrive; plan a route; open every menu command and close it by its button and by Escape; the Preferences options; then end turns. It fails on errors, actions with no effect, covered or off-screen targets, overflowing text, and horizontal scroll, and writes contact sheets.

Each skin's own way of doing things is known to the tool: iOS/Android pick a fleet up from the Fleets dialog row; the classic family picks it up from its dot on the map with a mouse, and from its row in the planet panel's fleet list with touch; a toast that covers a button is waited out (a person would).

## How to run

`NODE_PATH=$(npm root -g) node tools/real-play.js --quick --out=/tmp/rp` (or `--skin= --rules= --size=` with sizes phone-p, phone-l, pad, desktop, 4k; `--browser=firefox`; `--jobs=3`). A run takes 1-4 minutes. `RP_DEBUG=1` prints each press and the drag state.

- `--url=http://host/` plays a copy served elsewhere (another checkout or branch, e.g. a `git worktree` of an old commit, to see whether a finding is
  new). Until 29 Nov the option was listed but ignored: the page always came from this checkout. Without `--url` the tool serves the repo itself on
  `--port` (default 8741), and **reuses whatever already answers on that port**, so two runs at once, or a run beside your own server on 8741, can
  test the same copy: give parallel runs their own `--port`.
- For one drag that looks wrong, `tools/bar-drag.js --skin= --rules= [--os=] --size=` is quicker: it drags every bar the same way and prints what
  each showed while held and what the game kept (below).

## Bugs found

| Where | What | Kind | Status |
| --- | --- | --- | --- |
| iOS/Android skins, sideways phone | menus of other versions ("More menus...") ran off the top | real | fixed (`js/skins/ios/ui.js`) |
| iOS/Android Organize fleets | instruction label lay over the close X | real | fixed (`js/skins/ios/style.css`) |
| classic family, touch | "dragging the fleet left its destination at null": the tool dragged from the map dot, but touch uses the panel's fleet row | tool | fixed |
| any | button "covered" by a toast | tool | fixed |
| 301-style Build dialogs | "nothing changed": the rules start with $0 savings | tool | fixed 10 Dec (ends a turn first) |
| ios/dos/pad | planned route lost at End Turn | open, reproduced once | not reproduced 12 Dec 2026 (3 runs: kept, or no star in reach); what those runs did find is the row below |
| ios/claude/phone-l | End Turn did nothing | open | not reproduced 12 Dec 2026 (3 runs, each ended its turns and kept its route) |
| ios/12/phone-l | fleet's star covered by the HUD's Organize button | open (HUD strip?) | not reproduced 12 Dec 2026 (3 runs) |
| iOS/Android skins with another version's rules (the remake's Fleets dialog, a copy of the star box's list) | the copied controls did nothing: Plan route…, Split…, Stay here, Scrap, the stance menu, late arrival (a copy keeps no handlers). Seen on a pad, where the tool pressed the dialog's Plan route…; the tool only warned, so it passed | real | fixed 12 Dec 2026 (`js/skins/ios/ui.js` `wireCopy`: each copy works its original). Checked: Plan route… starts a route with dos, claude and 12; Split… opens its window, Scrap marks the fleet, the stance changes; without the fix the tool now fails ios/dos/pad and ios/claude/pad ("started no route plan"), with it 8 of 8 ios and android pad runs pass |

| DOS skin (both looks), touch | dragging the empty Savings bar did nothing: the browser's touch targeting gave a finger near its left end to the scale strip above it (a tap could flip the scale) | real | fixed 29 Nov (`js/skins/dos/ui.js`) |
| DOS skin (both looks) | dragging Savings drew the Tech bar moving until let go (Jake, 28 Nov) | real | fixed 28 Nov; the held check below catches it |
| w95, phone and pad | the Technology bars never showed a fill (built standing, drawn lying down): HANDOFF's "finger-drag failure at phone-l / pad" | real | fixed 29 Nov (`js/skins/w95/screen.js`) |
| Amiga | with two fleets at a star, dragging the one marker sent the other fleet, not the one chosen in the pane | real | fixed 29 Nov |
| Amiga | depth gadget over the Ho! menu while the menus were shown by focus; that menu opened past the screen's edge at 844 x 390 | real | fixed 29 Nov |
| Amiga, 844 x 390 | Build window's designer covered the ship list's + buttons (no ship could be built) | real | fixed 29 Nov (stacks under 760 page pixels) |
| Mac 3.0.1 / 4.0.5, phone upright | Build / Design Ships wider than the phone: list and OK off both sides | real | fixed 29 Nov (`js/skins/mac12/ui.js` fits any dialog to the window) |
| Mac 1.0, phone upright | two fixed columns kept the map, Reports and End Turn off the screen | real | fixed 29 Nov (stacks under 760) |
| older Mac skins, phone upright | "Savings moves Tech", colony bar "changed nothing": touches landed a bar row low (the page, 401 wide, is shown zoomed out) | tool | fixed: touches scaled by the page's zoom |
| Mac 1.0 | Mining and Ships "changed nothing" | tool | fixed: the snapshot has a colony's own bars |
| Amiga, phone upright | budget bars "covered": a bar below the fold counted as in the front window | tool | fixed: scrolled into view first |
| Amiga, desktop | "every star in reach is off-screen": the small map window, Reports over its corner | tool | fixed: zooms out with "-" as a person would |
| Gemini, loaded machine | a bar "showed 0% while held": read before the last moves were handled | tool | fixed: the held reading waits up to 0.5 s |

## Bar drags, 29 Nov

Checked for Jake in every skin with its own ruleset at phone-p, phone-l, pad and desktop (and Gemini, Amiga, w95, DOS with three rulesets each,
six runs at once): every bar a person can reach drags and follows the finger. The drag-bars step now also reads the dragged bar's fill **while
held** and warns when it is not where the finger is ("its fill showed 2%: another bar's value?"); run on the code before 28 Nov's fix it reports
the Savings/Tech bug. iOS and Android at phone-p show their "turn the phone" notice (by design, no bars).

Not yet done: a systematic look at the contact sheets. (Firefox at phone-p, phone-l, pad and 4k: done 12 Dec 2026, "Firefox" below.)

## Bar drags, 14 Dec 2026

From Jake's screen recording (13 Dec): dragging a budget bar in the Mac 5.0.5 skin left the other bars where they were until the button came up,
when they jumped, or stayed drawn high. The panel's redraw looked for the rows in the Budget box, and the skins that lay the rows out themselves
(mac5, w95, dos, palm, mac12, amiga, ios) had moved them out of it; it now keeps each row as made. The drag also now shares out at every move, as
every original does (STATUS, "Dragging the bars"), and the hover help stays away from bars being used.

`tools/bar-drag.js` now reads every bar with a `data-key` (the panel's budget `b:` and technology `t:` bars) while the button is held and after,
and reports any whose length is more than 3% from its share on its scale ("OTHERS WRONG WHILE HELD", "WRONG AFTER"). Run on the code before the
fix it reports mac5's bars 20 to 50% out; after it, every skin with its own ruleset passes at desktop size (amiga/dos, android, classic/claude,
classic/palm, classic/12, cozy/original, dos, gemini, ios, mac10/10, mac12/12, mac2 and mac2c/mac20, mac3 and mac3c/301, mac4/405, mac4c/mac405,
mac5/original, mac5/301, palm, w95/405). Not checked by it: the canvas skins' bars beyond "the share changed" (they draw every bar afresh from the
shares at each move), and the planet bars. The Amiga's budget bars lie behind its Technology window and are skipped. iOS at phone-l showed no bars
to the tool (the budget is on its own screen there).

## Firefox (10 Dec 2026, commits `7f34fa0`, `bdbd2f8`)

`--browser=firefox` runs Playwright's Firefox (version 1543, installed beside Chromium in `/opt/pw-browsers`; the cloud environment's setup script
installs it, and it needs `cdn.playwright.dev` and `playwright.download.prss.microsoft.com` on the network allow-list).

- **One Firefox per parallel job.** Two pages in one Firefox disturb each other (focus and pointer events), so parallel runs failed on drags and
  clicks while single runs passed. With `--jobs` above 1 the tool now starts a separate Firefox for every worker. Do not put two jobs on one Firefox.
- **`window.print` is answered by the tool** (all browsers, popups too). The Amiga skin's Print menu item calls it, and headless Firefox then blocks
  the whole page for good; Chromium ignores the call.
- **A hung run is a FAIL.** A run that has not ended within its time limit plus two minutes is reported as "hung" and the batch goes on
  (before, one hang held up the whole batch for over an hour).

First result at desktop size, every skin with every ruleset (234 runs, two at a time): 214 ok, 20 failed. Run again in Chromium, **17 of the 20
failed there too** (so not Firefox's), and 3 passed on a rerun in Firefox (random-map luck: a star covered by an image, a drag that missed).

The 17 were looked into the same day (10 Dec 2026, commit `8ed31cc`); 13 were the tool's, now fixed:
- **Build with $0 savings** (`ios`, `android`, `mac5`, `palm` with 301): the 301 and Mac 4.0.5 rules start with $0 savings, the Build window offers
  nothing to buy and no fleet follows. The tool ends one turn first, as a person would.
- **"No way to pick up the fleet"** (`mac3`, `mac3c`, `mac4`, `mac4c` with 301 and mac405, their own rules): under those rules the fleet has no handle
  on the map; it is dragged from its star (`js/skins/mac12/ui.js`, `starDrag301`). The tool knew only the handle. Fleets were sent and arrived.
- **`w95`/android "a window will not close"**: the remake's "Keep your saved games in an account too…" prompt, whose way out is "Not now"; the
  tool did not know the name. (Escape does not close that prompt; whether that is meant is not settled.)
- **select-colony on Mac 3.0.1's year-2000 screen** ("Map will be created in 2010."): clicking the lone colony selects nothing. Now a warning, no
  verdict: whether the original lets a person select it then is not settled.

After the fixes: Chromium, full desktop matrix: **229 of 234 ok**; Firefox, the 14 configurations that failed or were fixed: all ok. Left:
- ~~**`ios` and `android` with 405 and mac405**~~ **Done 12 Dec 2026** (commit named in `STATUS.md`): the tool's, not the game's. These rulesets start with
  **three fleets** at home (the others none). The tool always dragged one fleet's row (the first fleet found, here the colony ship), and at the
  desktop window size that fleet's row was out of reach: the left "Ships here" list is cut off above the bottom strip, and the report message card
  can lie over the right-hand list; a press there never reached the row. Now the tool takes a row a person can press (on screen, nothing over its
  middle) and tests that fleet. Drag from the first two rows always worked, in the remake and, in Jake's screen recordings of the original on a Mac
  (12 Dec 2026: three fleets at a star, "Fleets" list on the right, pull a row out to a planet), in the app. Ios and android with 405 and mac405 pass at desktop,
  pad and phone-l in Chromium, at desktop in Firefox.
  **Settled by Jake, 12 Dec 2026** (from his recordings of the original on a Mac): the Fleets list slides on a **click and drag** (as
  `docs/ios-findings.md` reads it: a `CCInertialMenu`, a slide after 30 points), and does **not** scroll with the mouse wheel or a touchpad; those
  would be a modern convenience. The remake's list is `html.skin-ios .ios-fdl { overflow-y: auto }` (`js/skins/ios/style.css`, read, not run), so the
  wheel scrolls it all the time. ~~**Open:** put the wheel and touchpad scrolling of the iOS and Android fleets list under the modern conveniences~~ **Done 12 Dec 2026**: the list's wheel events are refused unless `G.opts.modern` is on (`js/skins/ios/ui.js`, after `fdList` is made), `MODERN_TEXT` says so in all five languages; the drag slide is as it was. Checked in Chromium, ios and android skins at 1024 x 768: the wheel moved the list 0 px with the conveniences off and 200 px with them on; a click and drag of 150 px slid it either way. Also: at 1920 x 1080 the remake's left "Ships here" list loses
  its third row behind the bottom strip (the remake's own desktop layout, not the app's).
- `amiga`/ios: once, the fleet's star lay under the message pane's "Year 2040:" line (random map); passed in Firefox. Not reproduced.
- ~~Firefox at the other sizes and a full Firefox matrix after the fixes~~ **done 12 Dec 2026** (commit `a9185fd`):
  - **Desktop, every skin with every ruleset: 234 of 234 ok** in Firefox.
  - **The other sizes**, `--quick` (every skin with its own ruleset, 'original' and one other; 52 runs a size, classic and mac5 having 'original' as their own): phone-p and phone-l
    79 of 104 ok, pad and 4k 102 of 104 ok, none hung. Every failure was looked at; none is the game's in Firefox:
    - **24 at phone-p** (mac10, mac2, mac2c, mac3, mac3c, mac4, mac4c, w95, each with three rulesets) failed only on "page scrolls horizontally". These
      skins' pages are wider than an upright phone (measured at 390 x 844: mac10 396, mac4 401, w95 405, the same in both browsers); a phone's browser,
      and Chromium emulating one (`isMobile`), zooms such a page out to fit, but Playwright's Firefox has no phone viewport. In Firefox at a touch size
      the tool now warns instead of failing, saying why; in Chromium it still fails. mac4/405/phone-p rerun: ok, with the warning.
    - **android/android/phone-l**: a colony bar covered by the players list. Firefox gives the page a touch pointer but reports the desktop monitor as
      `window.screen`, and the Android skin, asking the app's own question (`HODEVICE` in `js/skins/android/ui.js`: a touch screen 5.9 inches across or
      more is a tablet), takes the tablet layout in a window 390 high; Chromium's emulation reports the phone's screen and gets the phone layout (rerun:
      fails in Firefox, ok in Chromium). A real phone reports its own screen. **Edge case, not changed:** a touchscreen laptop with a window that short
      would get the same squeezed tablet layout.
    - **mac3c/claude/4k, android/claude/4k**: the player's star under an image or canvas (random map). Rerun: mac3c ok in both browsers; android ok in
      Firefox and failed in Chromium (its star under the iPad layout's top-right graphs box), so not Firefox's. A person would scroll the map; the tool
      doesn't.
  - Fonts in Firefox: `tools/font-firefox.js`, `docs/fonts.md`.
- ~~Open (tool): the star under a fixed box (the graphs box, a picture) at large sizes; the tool could pan the map as a person would.~~ **Done 12 Dec 2026:** a star
  covered by something that isn't the map is brought to the middle (`HOAPI.centerOn`, as for a star off the screen; the DOS map keeps its zoom-out), and the iPad's
  Fleets box run off the screen beside a star at the map's edge (seen in android/claude/pad) is reached the same way (forced in a browser: the row at 956,701
  unreachable, at 727,374 reachable after). Since: ios, android and mac3c with claude at pad and 4k, 11 of 12 ok (the twelfth the Fleets box case, then fixed);
  ios and android with claude, dos and their own rules at pad, 12 of 12 ok.

- 20 Dec 2026: the boot step answers DOS 2.0's licence window (built 15 Dec, `7709ebf`), which had covered New game since then in every dos run: it types "Player" and OKs it, and notes so.

## Firefox and Safari's engine, the other tests too (25 Dec 2026)

Stock Firefox 162 and WebKitGTK 2.52 (Safari's engine as built for Linux: **not Safari itself, and no Mac or iPhone**). Two tools let this folder's tools run there without
Playwright's own builds: `tools/in-engine.js` (a tool that plays games without a page, run by the browser's own JavaScript) and `tools/other-browser.js` (a page test, with real clicks and keys). Their first lines say how.

- **Without a page, in both:** `save-turns` 3433 of 3433 exact; `saves-check`, `online-sim` (3488 checks), `switch-check`, `decency-test`, `lang-test`, `notes-check` pass; `test.js --digest` is Node's for every ruleset but `claude` and `gemini`
  (`docs/online.md`, "Browsers' maths"). `format-audit` has the same 6 failures as in Node (two pixel positions, and `claude`'s and `gemini`'s population).
- **Pages, in both:** `alert-box-check`, `chat-looks-check` (every look), `french-windows-check`, `autoplay-check`, `autoplay-away`, `autoplay-ask`, `ok-after-check`, `shift-keys`, `login-check`, `chat-check` (`--four`, `--mixed`; the plain one in Firefox only),
  `skin-endgame` (301, 405, mac405), `ui-lang-audit` (w95, mac4c, mac3c), `mac301-dialogs`, `skin-holes` (the pictures borrowed are Chromium's list), and `real-play` at desktop size: w95, mac4c and mac3c in both, mac4 and mac3 in Firefox only.
- **Found and fixed:** in WebKit the 3.0.1 and 4.0.5 Mac looks' windows had a frame smaller than what is in it from twice the size up (Auto Play 616 x 446 where Chromium has 726 x 520). `vw` and `vh` inside a zoomed element are already divided by the zoom there, and
  the rule divided again. It now takes the page's size from the root (`--scrw`, `--scrh`: `js/skins/mac12/panel.css`, `js/skins/w95/style.css`). None of the tests had failed on it: it showed when the windows' sizes were set side by side. After it, every menu command
  of mac3, mac3c, mac4, mac4c and w95 (224, 149 of them with a window): the originals' own windows are the same place and size in all three; the remake's own differ by a few pixels of text.
- **Found and fixed, in every browser:** a report's battle older than the last 60 threw "re.sides is not iterable" in 3.0.1 and 4.0.5 (they fell back on 5.0.5's record). It is fought again from its record now (`rs.reviewOld`): 1,085 old duels, each the same as the first time, shot for shot.
- **The tests' own, not the game's** (left as they are): `autoplay-ask` goes on before the title has finished loading, so it fails in a slow browser (with `login-check`'s wait it passes in every look); `real-play` reads the turn's status window as it closes
  ("d is undefined", 3.0.1 in Firefox; passes with a guard); `login-check` in WebKit misses the space where DOS's alert wraps (the picture is the same).
- `font-firefox` in WebKit: all 56 faces load; 51 measure a few pixels off at 14, where the pixel fonts are rounded to whole pixels there. MS Sans Serif at its own 11 is the same.
- **Not run there:** phones and touch, other sizes, real-play of the other looks, sound.
- **25 Dec 2026, later:** `real-play` at desktop size, cozy and gemini with the `claude` and `gemini` rules: 4 of 4 ok in Firefox and in Chromium. Who runs which of the other looks: `CROSSOVER.md` in the private repo, item 18.

- **25 Dec 2026, the remake's own looks (classic, cozy, gemini):** `real-play` with the `original` and `claude` rules at desktop and phone-l in Chromium, 12 of 12 ok; classic at desktop in Firefox ok; `skin-endgame`, a win and a loss each, ok in both browsers.
- **The tools now get past every look's own questions** (25 Dec 2026): `real-play` answers the Amiga's "Do you want to play alone" (Yep), and `skin-endgame` that one, DOS's and Windows 3.1's, the DOS licence window, the Amiga's name, and 1.0's End Turn in the File menu; it no longer expects 1.0 to name a winner (`rs.noWinner`), nor bars drawn on a canvas in looks that have none. `skin-endgame`, a win and a loss: 1.0, both Amigas and DOS ok in Chromium; the Amigas' win and DOS ok in Firefox.

**Getting Firefox in a cloud session** (365 MB, seconds; conda-forge's own Firefox and geckodriver, from a host the sessions may reach; outside the repo):

```bash
mkdir -p /tmp/ff && cd /tmp/ff && curl -sL https://conda.anaconda.org/conda-forge/linux-64/micromamba-2.10.0-1.tar.bz2 | tar xj bin/micromamba && ./bin/micromamba create -y -q -r ./root -p ./env -c conda-forge firefox geckodriver
```

Then, in this repo (leave out the first line's variables, `-r ./tools/other-browser.js` and `--browser=firefox` for Chromium):

```bash
NODE_PATH=$(npm root -g) OTHER=firefox GECKO=/tmp/ff/env/bin/geckodriver FIREFOX=/tmp/ff/env/bin/firefox \
  node -r ./tools/other-browser.js tools/real-play.js --browser=firefox --skin=cozy --rules=claude --size=desktop --jobs=2 --turns=3 --out=/tmp/ff/rp
```

**Again the same evening, at `ce6b15f7`** (after the Shift note, the pictures' colours and whose fleets show), in both: `shift-keys` and `shift-keys --chat`, `chat-looks-check` (mac3, mac3c, mac4, mac4c, w95, mac5, dos), `alert-box-check`, `french-windows-check`,
`real-play` at desktop size (mac3c, mac4c and w95, each under 3.0.1's and both 4.0.5s' rules), `notes-check`, `lang-test`, `save-turns` 3433 of 3433, and `test.js --digest` for 301, 405 and mac405, the same as Node's. No failures. Two checks can't run `shift-keys` at once: it has one port.

**Mac 3.0.1, Mac 4.0.5 and Windows 4.0.5, the full pass (25 Dec 2026, `CROSSOVER.md` item 18):** each look (mac3, mac3c, mac4, mac4c, w95) with its own rules. In Chromium `real-play` at `desktop` and `phone-l`, and `skin-endgame` (a win and a loss); in Firefox `skin-endgame`, `autoplay-end` and `keys-check`
(`real-play` had run there the same day). All passed but one run: w95 at `phone-l`, "clicking stars while planning a route added no stops", once in five; the galaxies differ from run to run, and in that one the nearest stars were a few pixels from a fleet's marker (item 29 there).

**1.2, 2.0.1, DOS and Windows 3.1, both browsers (25 Dec 2026).** `real-play` with their own rules: mac12, mac2, mac2c, dos and dos `--os=win31` at desktop in Firefox and Chromium, and at phone-l in Chromium: 15 of 15 ok. `skin-endgame`, a win and a loss, in mac12, mac2, mac2c and dos: no problems in either. In Firefox's own engine: `save-turns` 12, mac20, dos and win20, 920 of 920 exact; `saves-check` (12, mac20, dos), `switch-check` and `online-sim dos` pass; `test.js --digest` for 12, mac20 and dos the same as Node's. **Found and fixed:** 2.0.1's Compare Players and Show Skills had square buttons, a close box and no scroll bar (`docs/mac201-findings.md`). **The tool's own:** `skin-endgame` can't start or end a turn in the dos look: it answers neither the licence window nor "do you want to play alone" (a copy that does passes; `CROSSOVER.md`).

**5.0.5, the Palm, iOS and Android, both browsers (25 Dec 2026, `CROSSOVER.md` item 18).** mac5, palm, ios and android, each with its own rules. `real-play` at desktop in Firefox and Chromium and at phone-l in Chromium: 12 of 12 ok. `skin-endgame`, a win and a loss: no problems in either. In Firefox also `autoplay-end` and
`chat-looks-check` (mac5); in Firefox's own engine `save-turns` 505, palm and ios, 250 of 250 exact, and `test.js --digest` for the four, the same as Node's. In Node `save-turns` for the group 539 of 539, `saves-check` for the four, `online-sim original`. **Found and fixed:** in the Palm look a quick second tap on E ended another turn before the
first one's reports were shown (`docs/status-palm.md`, end). `skin-endgame` waits for the Palm's " Processing Turn…" now: it had taken the winning year's reports for a second win.

**Mac 1.0 and the Amiga 2.0 and 2.1, both browsers (25 Dec 2026, `CROSSOVER.md` item 18).** mac10 with 1.0's rules, amiga with `amiga`, amiga21 with `amiga21`: `real-play` at `desktop` in Firefox, at `desktop` and `phone-l` in Chromium; `skin-endgame` (a win and a loss) in Chromium. All passed, after shared made both tools answer the Amiga's play-alone question and use 1.0's File > End Turn (`0db57957`). Found: the Amiga file requester's close gadget did nothing (the title lay over it), fixed in `9eeba50a`. Warnings left: a few labels a few pixels wider than their boxes; in the Amiga's two-row fleet pane the fleet asked for was scrolled out of view, so the click took the row shown. Not tested: `skin-endgame` in Firefox.

**A long game in the 3 and 4 looks (25 Dec 2026, `CROSSOVER.md` item 24):** `tools/long-game.js`, 250 turns of the biggest galaxy (20 players, 102 stars) in mac3c (3.0.1's rules), mac4c (Mac 4.0.5's) and w95 (Windows 4.0.5's), in Chromium and
Firefox: all played to the end, none stuck, no page error, the game the same after a reload. At turn 250:

| | a turn, ms (median): Chromium, Firefox | heap, MB (Chromium) | the saved game, characters |
|---|---|---|---|
| mac3c | 1,873, 1,841 (about 1,700 of it the program's "please wait" window, a step for each player) | 22 | 1.5 million |
| mac4c | 236, 269 | 27 | 1.6 million |
| w95 | 146, 195 | 25 | 1.6 million |

The lists open in under 0.05 s. Not tested: the black-and-white looks, a phone. A double-click on Windows 4.0.5's clock ends two turns here as in the program: its map window ends the turn at any mouse-up on the clock (FUN_0048b4b8 and the
drawing routine that follows it). In 3.0.1 the "please wait" window takes the second click.

**The page without a mouse, every look (25 Dec 2026, `CROSSOVER.md` items 30 and 31):** the remake's own, no original's; `js/skins/classic/ui.js`, "The menus without a mouse", `renderPanel` and `mapSay`; checked by `tools/menu-keys-check.js`.
- **Menus:** F2 goes to the menu bar and out of it; the arrows, Home, End, Return, Space, Escape and Tab do the rest. On the phones F2 opens the gear's menu; the Palm's own menus are the button after Ho!. After a click on a menu the arrows are the game's again.
- **A menu taller than the window** scrolls: its last commands could not be reached, by the mouse either (seen in Firefox at 960 pixels: 3.0.1's and the Amiga's Ho! menus).
- **Bars** that the shared page draws keep the keyboard after an arrow. They lost it in every look tried before the fix (classic, gemini, mac5, dos, win31, amiga, ios).
- **Tab in Firefox** (item 40, found by one-two): once an arrow had moved a bar, Tab went round the first few and never on (Firefox goes on from the page's caret, which the redrawn panel leaves at its top).
  `tabCaret` puts it where the keyboard is, in every look; the copies in `js/skins/mac12/ui.js` and `js/skins/dos/ui.js` are gone. Shift+Tab from the map goes to the page in the looks that have no fleet key of
  their own too (it was the next fleet). The tool now goes from bar to bar by Tab, moving each: all looks in Chromium; w95, mac3, mac4c, mac12, classic, ios, amiga and palm in Firefox, where w95 and mac3 failed before.
- **The terraform / mine split** of 3.0.1 (the pie) and 4.0.5 (the gauge, Mac and Windows) by the arrows too, 5% a press (26 Dec 2026; the remake's own; found by `tools/online-long.js`): the Windows look's took the keyboard and did nothing, the Mac looks' couldn't be come to.
  `tools/gauge-keys-check.js`: mac3, mac3c, mac4, mac4c, w95 ok in Chromium, mac3, mac4c and w95 in Firefox.
- **The map in words**, hidden, in the five languages: how many planets and whose, and the planet or fleet just selected, only as far as the player knows. Not tried with a real screen reader.
- Checked: all 19 looks, dos also as Windows 3.1 and ios also with 3.0.1's rules, in Chromium (960 and 640 pixels high, the Palm at 960 only); Firefox: w95, mac3c, classic, mac5, dos, win31, palm, ios, amiga; WebKit: w95, mac4c. The words of the
  map: Chromium only, in mac10, mac12, mac2c, dos, win31, amiga, mac3c, w95, mac5, palm, ios, classic, gemini. `chat-check` was not run (it needs the Firebase emulators).
- Not reachable by keys: the spending bars of mac10, mac12, mac2, mac2c and the Palm, and the Palm's licence window (OK).

## A picture that doesn't load, and a route's star beside a marker (25 Dec 2026, Crossover 33 and 29)

- **A broken picture stopped the whole map** at every draw (`drawImage` throws on it): made to happen in 9 of 12 looks (classic, cozy, 1.2, 2.0.1, DOS, Amiga, w95, 5.0.5, iOS) by refusing one picture
  at a time. `loadImages` (`js/skins/classic/ui.js`) now puts a clear pixel in its place, so every look draws the rest. `tools/broken-picture-check.js`: 14 looks in Chromium, 4 to 6 pictures each,
  and classic, 1.2 and w95 in Firefox, 2 each. Pictures a skin loads itself (5.0.5's sheet, 1.0's) are not covered by it.
- **Plan route added no stop** when the star pressed lay under or beside a waiting fleet's marker: the marker took the press, by finger and by mouse, in every look with markers; and in 3.0.1's and
  4.0.5's own rules (mac3c tried; it has no Plan route button there, so a person could not meet it), whose fleets are dragged from their star, the mouse added none of the stars tried. While a route is planned, a press on a star is now for its stop (`onDown`,
  `fingerDot`); a marker with no star under the press works as before, and with no route nothing changed. `tools/route-tap-check.js`: 13 looks, finger and mouse, Chromium. Not tried: the Palm.

**A long game in the 1.2 and 2.0 looks (25 Dec 2026, `CROSSOVER.md` item 24):** `tools/long-game.js`, 250 turns, in Chromium and Firefox: mac2c (2.0.1's rules), dos and its Windows look (`--os=win31`) with
20 players and 102 stars; mac12 with the only new game 1.2 makes, 2 players and 21 stars. None stuck, no page error, no save refused, each game the same after loading it again. A turn takes no longer at 250 than at
50 (median 0.06 to 0.07 s in the DOS look; 0.32, 1.9 and 1.9 s in mac12, mac2c and the Windows look, nearly all of it the program's own progress window); memory level at 20 to 25 MB (Chromium only: Firefox
doesn't say); the saved game 1.4 million characters at the end (1.2's 0.2 million); every list opened in under 20 ms. Not tried: mac2 (black and white, the same code as mac2c), and 1.2 with a file of more players.

**A long game in the last four looks (26 Dec 2026, `CROSSOVER.md` item 42):** `tools/long-game.js` in Chromium and Firefox: mac10 (1.0's rules, 10 players, 60 stars), classic (`original`, 16 players, 210 stars)
and cozy (`claude`, 16 players, 130 stars), 250 turns each; gemini (`gemini`, 16 players, 80 stars), won on turn 61, which ends its game. None stuck, no page error, no save refused, each game the same after loading it
again. The median turn: 1.0 s in mac10 from the first turn to the last, 0.1 s in classic (in Firefox 0.09 s at 50 turns and 0.14 at 250), 0.03 to 0.05 s in the other two. Memory 18 to 25 MB (Chromium only); the
largest saved game 2.3 million characters (classic). Every list opened in under 0.1 s, but for one: gemini's Reports, 1.0 s in Firefox with three other games running, 14 ms when that game was run again alone.
