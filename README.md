# Spaceward Ho! web remake

A personal remake of Delta Tao's *Spaceward Ho!* that runs in a browser, every known version side by side: each has
its own rules, read from that version's code, and its own skin, drawn from its own pictures, sounds and windows. The
versions: Mac 1.0 (1990; no copy survives, so its rules and skin are rebuilt from its manual and the 2.0 manual, both provided by
PC Games Vault, pcgamesvault.com: `docs/mac10-skin.md`), Mac 1.2F (1992, French, black and white), Mac 2.0.1 (1992), DOS and
Windows 3.1 2.0 (1993), Amiga 2.0 / 2.1 (1994-95, German), Mac 3.0.1 (1993), Windows 95 4.0.5 (1996), Mac 4.0.5 (1997), Mac
5.0.5 (2003, the default), Palm OS 1.0.4 (2003), iOS 1.2.9 (2017) and Android 1.2.8 (2015); the Mac 2.0.1, 3.0.1 and 4.0.5 skins
in black and white and in colour. Two AI homages (Claude's and Gemini's rules and skins, each written from the 5.0.5 manual alone)
are kept apart from them, marked as such.

**What is done and what is left:** `docs/STATUS.md` (one page for every version; audited 7 Dec 2026).

## Playing / publishing

The repository *is* the website: no build step. On GitHub, turn on
**Settings → Pages → Deploy from a branch** (root folder) and open the Pages URL.
Opening `index.html` straight from disk won't load the pictures and sounds;
it needs to be served from a web address.

## Online (optional)

Signing in is never needed: a player who doesn't plays exactly as before, offline, with
the browser's saves. **Export this game…** and **Import a game…** (the Game menu, File in the
2.0.1 and 4.0.5 Mac skins; Import also on the title screen) move a game as a `.hogame`
file, for every version and with no account; an online game exports as a snapshot and
imports as a local game. **Sign in** on the title screen (or the Ho menu's **Account…**:
Google, an email and password, or a guest account) keeps saved games in the account too,
so they follow the player to another computer (**Account saves…** in the Game menu, for
every ruleset; Continue asks when the account's copy is newer), and adds a **This
computer / Everyone** switch to the Hall of Fame and Hall of Shame (4.0.5 and 3.0.1): one
shared Hall per ruleset, its names through a decency filter (`js/decency.js`). Signed
in, the names the originals carried from game to game (the stars winners name, and the
1.2 to 4.0.5 names file: players' names for the computers, ship type names) are shared
by everyone playing the same version ("Use names other players have added", Account…),
and the interface's language chosen on the title screen follows the player.
**Online play** (New Game → **Play online…**): several people, each on their own computer,
play one game turn by turn, as the originals' network play did, with no server: a lobby
with a six-letter code and a `?join=` link, computers in the empty seats, each player's
turn sent at End Turn, the year moving on in every browser when the last one is in
("Waiting for: …" meanwhile), Resign, Leave and the host's End turn for…, and **My online
games…** to open a game from any computer. The
Firebase SDK (`js/vendor/firebase.js`) loads only when a player asks for any of this, and
everything fails soft without a network. The single-file build has none of it. What is
stored, the security rules (`firestore.rules`), the console steps, admins and the tests:
`docs/online.md`.

## Several players on one computer

New Game asks how many people are playing (up to 6). With more than one, everyone takes
their turn in order, and a cover screen between turns asks the next person to sit down, so
nobody sees anyone else's planets. The year moves on when the last person ends their turn.
It works with every ruleset and skin. (The original games did this over a network with a
shared game file; this remake doesn't have a server, so it's one computer, taking turns.)

## Touch

Whenever a finger is used, every skin gets the iOS game's gestures (`docs/ios-findings.md`,
"Touch controls"; `js/skins/classic/ui.js`, "touch"), told apart per event by
`PointerEvent.pointerType === 'touch'`; a mouse and a pen keep the remake's own clicks and
drags, so a laptop with a touch screen has both:

- the map: pinch to zoom, from the whole galaxy to 1.5x (phones) or 2.0x (tablets), never
  past the galaxy's edges (no rubber band); one finger pans, and a throw carries on (the
  last 6 touches of the last 0.2 s, half the speed, easing out over 3 s); a lift after less
  than 15 points of movement is a tap, which selects the nearest star within iOS's reach
  (√(2,200 × the planets' scale) map units: about 66 points zoomed in on a phone, 81 on a
  tablet, 10 to 25 zoomed out); a double tap on the map does nothing;
- the selected star: dragging from it draws a distance ruler; a single tap deselects it
  after 0.5 s; a double tap opens Build Ships (or replays the battle there); its square
  grows and shrinks with the planets' scale, as on iOS;
- fleets: drag one of yours out of the planet panel's list and drop it on a star to send it
  (back on its own star, it stays; the line is red without the fuel, and the fuel alert
  comes once); while it is dragged the planet's buttons hide, and on a tablet the star's
  information too; a double tap on the list opens **Organize Fleets** with a ruleset that
  has it (`rs.organizeFleets`: iOS and 5.0.5, below), else Split…; holding a satellite of
  yours for 0.5 s marks it for scrapping or unmarks it, with a ruleset that marks
  (`rs.flagScrap`);
- lists, the panel and windows slide after 30 points of movement (an item touched isn't
  chosen once its list has moved); a slide on the fleet list is thrown on as the map is
  (iOS's fleet list is an inertial menu), the others slow down as iOS's scroll layers;
- the budget and technology bars jump to the finger, on the ruleset's own scale, as a
  mouse's click does (`rs.barScale`, below); a finger stays on the bar's row as it drags;
  the terraform / mine slider stays linear;
- a long press on anything with hover help still explains it, unless the finger moves.

A gesture whose command the ruleset hasn't got is skipped. `window.HOVIEW()` gives the
map's scale and offset, the selection and the route line being drawn, for the test tools.
A phone and a tablet are told apart by the screen's short side (600 points or more is a
tablet; iOS asks the device).

**Organize Fleets** (Ships menu, the "Organize fleets…" / "Group fleets…" button under the
ships at a star, or a double tap on the fleet list), for a ruleset with
`rs.organizeFleets`: `'ios'` (iOS 1.2.9's window) or `'505'` (5.0.5's Group Fleets). Your
fleets at the star (not satellites) stand in columns, four at a time, the arrows paging
them; tap or click a pile (one design's ships), then a fleet outlined in blue to move it
there (an all-Biological fleet takes only Biologicals). The chosen pile's Delayed Arrival
and Attitude can be changed. Group puts every fleet into the chosen pile's (or the first;
Biologicals apart), Split moves half the chosen pile (rounded down) to a new fleet, or
with one ship every other pile to fleets of their own. iOS adds Scrap (then tap a fleet to
mark it) and New Fleet (the chosen pile to a new fleet, or an empty column), and a pinch
on the window: spread to split, pinch to group. 5.0.5 moves part of a pile too (a count;
5.0.5 asked with Option-drag). The rules are the ruleset's own (`rs.canMerge`,
`rs.organized`). The Palm moves piles by its own rules, so it keeps Split… and "Merge all
fleets here".

## Versions and editions

New Game offers a **Version**, then an **Edition** of it (the build for one platform),
then a **Skin**, then an OS look. Each edition the remake has read is a ruleset of its
own, built on another edition of its version where the code is the same, changing only
what differs (the Mac 2.0.1 on the DOS and Windows 2.0, the Mac 4.0.5 on the Windows 95
4.0.5). A ruleset says which it is:

- `rs.family`: its version, the Version menu's entry: `'1.2'`, `'2.0'`, `'3.0'`, `'4.0'`,
  `'5'`, or `'remake'` for the AI homages' rules;
- `rs.edition`: `{ version, name, platform, year }`, e.g. `{ version: '2.0.1', name:
  'Mac', platform: 'Mac, System 6 and 7', year: 1992 }`: the build's number, its name in
  the Edition menu, the computers it ran on and its year;
- `rs.skins`: its own skins (ids from `js/skins.js`), the one to offer first first.

| Family | Edition (`edition.name`) | Build | Year | Ruleset | Skins |
|---|---|---|---|---|---|
| 1.0 | Mac (reconstructed from its manuals) | 1.0 | 1990 | `10` | mac10 |
| 1.2 | Mac (French) | 1.2 | 1992 | `12` | mac12 |
| 2.0 | Mac | 2.0.1 | 1992 | `mac20` | mac2c, mac2 |
| 2.0 | DOS and Windows 3.1 | 2.0.1 | 1993 | `dos` | dos |
| 2.0 | Amiga | 2.0 and 2.1 | 1994 | `amiga` | amiga (2.0), amiga21 (2.1) |
| 3.0 | Mac | 3.0.1 | 1993 | `301` | mac3c, mac3 |
| 4.0 | Mac | 4.0.5 | 1997 | `mac405` | mac4c, mac4 |
| 4.0 | Windows 95 | 4.0.5 | 1996 | `405` | w95 |
| 5 | Mac | 5.0.5 | 2003 | `original` | mac5, classic |
| 5 | Palm OS | 5 | 2003 | `palm` | palm |
| 5 | iOS | 1.2.9 | 2017 | `ios` | ios |
| 5 | Android | 1.2.8 | 2015 | `android` | android |
| remake | Claude's rules (an AI homage) | Claude | 2026 | `claude` | cozy, classic |
| remake | Gemini's rules (an AI homage) | Gemini | 2026 | `gemini` | gemini, classic |

(The homages' rules set none of these fields; `js/engine.js` gives them, `OWN_EDITIONS`.)
Two helpers in `js/engine.js` read them for the New Game window:

- `HO.families()`: the versions, oldest first and the remake's own last, as
  `[{ id, year, editions: [ruleset ids] }]` (`year`: its first edition's);
- `HO.editions(family)`: one version's rulesets, oldest first (then by name), as
  `[{ id, family, version, name, platform, year, skins, label, patch }]` (`label`: the
  ruleset's own; `patch`: its unofficial patch's number, or null when it has no fixes).
  An unknown family gives `[]`.

`HO.ruleOptions()` (every ruleset, by year) and `HO.newestRules()` are as before; `HO.defaultRules()` is the New Game window's first choice (5.0.5), as the mac5 skin is the default skin.

The New Game window (`js/skins/classic/ui.js`, `newGameDialog`) has the original game's
own window above a line: name, galaxy, hat, players, computers, IQ, home systems, shape,
size, density, years per turn, best buddies with the game difficulty rating beside it, and
the game options (each shown only for the rulesets that had it), and Create galaxy. Below the
line, folded away until "Version, skin and options" is opened (26 Dec 2026; its heading says what
is chosen; a look with its version's own window has a button for it instead), are the
remake's own choices: **Version**, **Edition**, **Skin** and **OS look** in a row, then the
unofficial patch, the modern conveniences and Choose sounds. The Skin menu lists the
edition's own skins first (`rs.skins`), then a line, then the others; choosing an edition
picks its first skin unless a skin was picked by hand this session. A ruleset without the
fields above yet is placed by its `rs.version` (and a small table in `ui.js`). After changing the
window: `node tools/newgame-check.js` (its margins and size in every look with every version's rules;
`--open`, `--w=390 --h=780`, `--shots=`) and `node tools/newgame-pick-check.js` (the folded choices,
by real clicks).

## Fonts

Every font is hosted in `assets/fonts/` (woff2, SIL Open Font License; see `assets/fonts/README.txt` and the
`OFL-*.txt` files): Rye (classic), Bitter (cozy), Roboto (the android skin and its looks). Charcoal's stand-in in the Platinum looks is **RetroBoot System** from [ClassicMac](https://github.com/amcchord/ClassicMac) (Austin McChord and the ClassicMac and RetroBoot contributors, MIT), a recreation of Charcoal 12 measured from Mac OS 9's own drawing. The page loads nothing
from Google Fonts or any other third party for them; `tools/bundle.py` embeds them as data: URIs.

## OS looks

The operating system's part of the look is a choice of its own: window frames and title
bars, the menu bar and menus, buttons, check boxes, radio buttons, pop-up menus, sliders,
scroll bars, fields, dialog frames and the system fonts. A skin keeps the game's own art and
layout (planets, ships, faces, pictures, messages, the End Turn button, the title screen) and
its sounds. Each look is `js/os/<id>.css`, loaded before the skin's `style.css`, and named on
the document root as class `os-<id>`; they all start from `js/os/base.css` (the classic
skin's own chrome) and draw everything in CSS and inline SVG.

| Look | id | What it has | Default for |
|---|---|---|---|
| System 6 | `system6` | System 7's, with Chicago (bold) menus, titles and buttons and pop-ups with no arrow | mac10, mac12 |
| System 7 | `system7` | black and white: 4.0's double-framed dialogs, round buttons with the default ring, Chicago menus, 50% grey scroll bars | mac2, mac2c, mac3, mac3c, mac4 |
| System 7.5 | `system75` | the colour Mac of 1994-96, on System 7's look: grey 3-D surfaces, raised buttons, pinstriped title bars, grey-blue dithered scroll tracks, a purple-blue menu highlight | mac4c |
| Mac OS 8 and 8.6 | `macos8` | Platinum: the classic skin's grey windows and ridged title bars, bevelled controls, pointed slider thumb | classic, cozy |
| Mac OS 9 | `macos9` | Platinum with zoom and collapse boxes, a flatter menu bar, rounder buttons, lavender highlight | mac5 |
| Mac OS X (Aqua) | `macosx` | 10.0 to 10.2: pinstripes, traffic lights, gel buttons (the default blue), blue gel controls | gemini |
| DOS | `dos` | the DOS 2.0 game's own Windows 3.1 style windows | dos |
| Windows 3.1 | `win31` | the DOS look with a sizing frame, control-menu box, minimize and maximize, bold System font | |
| Windows 95 | `win95` | silver 3-D controls, gradient navy title bars, close box at the right | w95 |
| Workbench | `workbench` | Amiga Workbench 2 colours and bevels (the Amiga skin draws the Amiga 2.0's own windows in it) | amiga |
| Palm OS | `palmos` | Palm OS forms: a black title tab, thin round buttons, small bold type | palm |
| iOS 6 | `ios6` | the 2012 launch's system: Helvetica Neue, the blue-grey navigation bar, the dark blue glassy alert, a black action sheet of glossy buttons for the menus, the blue ON / grey OFF switch for every check box, the blue-filled slider | |
| iOS 10 | `ios10` | the system 1.2.9 was built for (iOS 10.3 SDK, 2017): San Francisco (Helvetica Neue where it's missing), a translucent bar, 270-point alerts with their buttons along the bottom, action sheets for the menus, green switches for every check box, the thin slider with its white knob, rounded text fields; no status bar (the app hid it) | ios |
| Android 4 | `android4` | Holo dark (a best guess, no screenshots of the game): dark grey dialogs with a cyan (#33b5e5) title rule and focus, flat buttons, Holo switches, square check boxes, thin sliders, underlined fields, Roboto | android |
| Fire OS 3 and 4 | `fireos` | the Android 4 look in Amazon's orange (#f90, #e47911), a best guess | android |
| Android 5–6 (Material) | `android5` | an option, the system a 2015 phone most likely ran (the app's own dialogs stayed Holo): Material light, white dialogs with 2 dp corners and shadows, flat uppercase text buttons, the raised grey button, the Material switch, check box, radio and slider, underlined fields, in the platform's default teal (#009688; words in teal 700) | android |
| Netscape Navigator 3 (Windows) | `netscape` | the Windows 95 look with Navigator 3's parts: raised text-only toolbar buttons for the menus, a sunken "Location:" field (the game's title line), the throbber (the remake's own ringed planet and moon, turning while the title screen loads), a status bar with "Document: Done", Navigator's link colours | |
| Netscape Navigator 3 (Mac) | `netscapemac` | the same Navigator parts on Platinum, the menus kept as Mac menu titles | |
| Netscape Navigator 3 (System 7.5) | `netscapemac75` | the same Navigator parts on the colour System 7.5 look | |
| Netscape Communicator 4 | `communicator` | Navigator 3's look with Communicator's flatter toolbar, its folding tab, the Location field's page icon and the component bar (the remake's own icons) | |
| Safari 1.0 | `safari1` | Mac OS X 10.2-10.3's first Safari, light only: the Aqua look with a brushed-metal frame and toolbar, pill-shaped address and search fields | |
| Firefox 1.0 | `firefox1` | 2004, on Windows XP's Luna over the Windows 95 look, light only: beige surfaces, blue rounded title bars, the address field with its green Go, one tab | |
| Firefox | `firefox` | Firefox in 2026: toolbar, rounded menu panels, Acorn buttons and controls, dialogs with the X at the right; light or dark with the system | |
| Edge | `edge` | Edge in 2026, Fluent 2: frosted toolbar and menus, 8 px dialogs with the 20 px title, fields with the blue focus edge; light or dark with the system | |
| Safari | `safari` | Safari 26, Liquid Glass: glass toolbar and menus, 16 px windows with the three window buttons, capsule buttons and slider knob; light or dark with the system | |

Each skin lists its own looks in `js/skins.js` (`SKINS`' `os`, the default first: mac2 System
7 and 6, mac3 and mac3c System 7 and 7.5, mac4 System 7, 7.5 and Mac OS 8 (mac4c System 7.5 first), mac10 and mac12 System 6 and 7, dos DOS and Windows 3.1, classic Mac OS 8.6, 9, X and Safari 1.0, mac5 Mac OS 9, 8 and X, ios iOS 10 and 6, android Fire OS and Android 4, w95 Windows 95, Netscape (Windows) and Communicator, mac4 and mac4c also Netscape (Mac and System 7.5), cozy and gemini also Firefox, Safari and Edge and their 1.0s);
the OS look menu offers those first, then a line, then every other look, so anything can be
mixed. The list follows the skin, not the version. The look is chosen in New Game, on the
title screen, and mid-game from the Ho menu's **Skin and OS look…**, where it changes at once
(`HOSKINS.setOS`); it is kept with the game (`G.opts.os`) and for the next one
(`localStorage` "ho5.os"). `?os=<id>` in the address also picks one.

The browser tab's icon follows the skin: each original's own application icon (the Macs'
ICN# or icl8 200, 5.0.5's app.icns, WINHO.EXE's and SPACEHO.EXE's icons, the Palm's tAIB,
the Amiga's HO!.info, iOS's AppIcon, Android's launcher icon), `SKINS`' `icon` and
`assets/icons/` (sources in its `README.txt`, made by `tools/extract/icons.py`); the
homages keep the default, `favicon.ico`.

## Each version as it was released

Each ruleset plays one original version as it was released, bugs and quirks included.
The conveniences a modern player may want are choices, and every one of them can be
changed in the middle of a game from the **Ho menu** (the skin's "Ho!" at the top left):

- **About this version**: the version's label, number, platform and year, its known bugs
  and quirks (played as released), where the remake differs, and what changed from the
  version before (`js/version-notes.js`).
- **Skin and OS look**: another skin reloads the page in it and carries on with the saved
  game; another OS look goes on at once.
- **Sounds**: a game plays only the sounds of its skin's original (`SOUNDS` in
  `js/skins.js`); an event that original had no sound for is silent. "Choose sounds"
  (here or in New Game) plays another version's sounds, or none (`G.opts.sounds`, and
  `localStorage` "ho5.sounds" for the next New Game).
- **Modern conveniences** (`G.opts.modern`, also in New Game and Preferences): automatic
  routes, the map following the news, battle speed and written battle reports. They never
  add or remove a ruleset's commands: those (Evacuate, for one) follow the rules only.
  Where a version limits the ships a colony builds in a turn (`rs.yardRoom`: one for each
  thousand people, 4.0.5's and 5.0.5's, so the Mac 4.0.5's, iOS's, Android's and the Palm's),
  the Build window says so: a line with the limit and what is left (`HO.yardLeft`), the +
  dimmed when there is no room, and, with "Explain things…" on, a tip of the remake's own
  (`data-tiptext`). The rules are unchanged: the purchase was refused anyway.
- **Full Hoedown** (`G.opts.hoedown`, also in New Game below the line, remembered in
  `localStorage` "ho5.hoedown"; Jake's name for it): Delta Tao's own humour at its most.
  A joke that came one time in three comes every time (its random draw is still made and
  only its result ignored), a joke a later version cut is put back, a joke a version's
  resources hold but its program never shows is shown, and a German game takes the Amiga
  2.0's extra names. Official releases' material only: the AI homages (Claude, Gemini)
  don't offer it, and 1.2 has nothing to turn up. It never changes the play: a seed plays
  the same game with it on or off, apart from text and pictures (`node tools/test.js <id>
  --hoedown --digest`). Each version's items are in About this version (`rs.hoedown`,
  `js/hoedown.js`); `docs/hoedown.md` lists them with their sources.

The one exception is a choice made at New Game, and only then: **the unofficial patch**
("Apply the 4.0.5.1 patch: fixes for obvious bugs (not an official release)",
`G.opts.patch`, remembered in `localStorage` "ho5.patch"). It fixes a version's obvious
bugs (`rs.fixes`, each asked for by the rules with `E.fixed(G, id)`) and nothing else; it
is a rule, so it can't be changed mid-game, and a saved game without it plays the version
as released. Its number is the version's with ".1" added; a game with it on says so in the
title bar and About this version, and the Ho menu then has **Patch notes…**. Rulesets with
no fixes don't offer it. `docs/fixes.md` lists every version's slips as obvious bugs,
quirks and unclear cases; every official version's ruleset has fixes (only the AI homages' rules have none).

**Language**: English is the default everywhere, for every version and skin, 1.2 (released
in French) and the Amiga and the German DOS 2.0 (German) too. The title screen's
**Language** (beside Skin and OS look, in every skin) is the player's choice for the whole
interface: English, French, German, Turkish or Spanish, each marked where it is official
("Français (officiel : 1.2, iOS, Android)") or the remake's ("Español (traducción del
remake)"). It is kept in this browser (`localStorage` "ho5.language") and, signed in, in the
account (`users/{uid}/prefs/main`, `docs/online.md`, "The language"), so it follows the
player to any device, the most recent choice winning. New Game starts from it (a version
without it starts in English and says so). A version offers its languages below the line
in New Game and in the Ho menu's **Language…** (`G.opts.lang`): the ones it shipped in,
from the official text, English always among them and first, and, where it had none, the remake's own translation, marked so in the list
("Français (traduction du remake)", "Deutsch (Übersetzung des Remakes)", "Türkçe
(yeniden yapımın çevirisi)", "Español (traducción del remake)") and in the version's notes:

| Version | Official | The remake's (`docs/translations.md`) | The remake's interface |
|---|---|---|---|
| 1.2 | French (its own: names, reports, windows), English (Mac 2.0.1's words) | German, from the German DOS 2.0; Spanish | French, German, Spanish, English |
| DOS 2.0, Mac 2.0.1 | English (their own), German (the German DOS 2.0, `docs/dos-findings.md`) | French, 1.2F's text carried forward; Spanish | English, German, French, Spanish |
| 3.0.1, 4.0.5, 5.0.5, Palm OS | English | French and Turkish, backwards from iOS (and 1.2F); German, forward from the German DOS 2.0; Spanish | English, French, Turkish, German, Spanish |
| iOS, Android | English (their own), French, Turkish (the app's `fr.lproj`, `tr.lproj`, with its help pages) | German; Spanish | English, French, Turkish, German, Spanish |
| The AI homages (Claude's, Gemini's rules) | English | – | English |

The interface's words (1,181 strings, the hover help's among them) are official where a
version's translation has the word (French 131, German 130, Turkish 100), adapted from one
(63, 46, 38) and otherwise
the remake's own (`node tools/ui-lang-audit.js --count`).

Only names and words change: a seed plays the same game in every language, so it can
change mid-game. The reports are kept in the version's own words and put in the game's
language when shown (`HO.say`). The remake's own interface follows the language too
(`js/ui-lang.js`, its words in `js/ui-text.js`): in a game the game's language, on the
title screen the player's choice (else English), in New Game the one it has chosen; English is always
there and always complete. The hover help is translated too; the long documents (the
version notes, patch notes and the four manuals) are translated too in French, German, Spanish and
Turkish, the remake's own (`js/ui-text-notes-<code>.js`, `assets/manuals/<version>-<code>/`); only the
Full Hoedown list and the two Mac manuals Jake scanned from PC Games Vault's copies, 1.0's (`assets/manuals/1.0/`) and 2.0's
(`assets/manuals/2.0-mac/`, Help for Mac 2.0.1 games), stay English (`docs/translations.md`, "The remake's interface"). The Amiga skin starts in English like
every skin; its German (the Amiga's own words) is a choice, and it has its own words in
every language.
`node tools/ui-lang-audit.js` opens every skin in every language its versions offer and
fails on English left from the table or a word of a third language.
`node tools/lang-test.js` checks every language (no report left untranslated, no filling
left in one); `--count` prints how many lines are official, how many adapted from an official
line and how many the remake's own, and `--adapted` lists the adapted ones with their
source lines. Spanish is the remake's in every version: there was never an official
Spanish Spaceward Ho! (`docs/translations.md`, "Spanish glossary").

The optional ruleset flags the skins read (`rs.evacuateCommand`, `rs.barScale`, `rs.barLocked` and the rest) are listed in
`docs/ruleset-flags.md`.

## Layout

- `index.html`: loads the game, then the skin (it has no page layout of its own)
- `js/data.js`: names, tech-level names and tips from the original resources
- `js/engine.js`: game mechanics shared by every ruleset (turns, fleets, movement,
  exploring, colonizing, battle bookkeeping, saving)
- `js/rules-<id>.js`, `js/ai-<id>.js`: the rulesets, one per original version, each read from that version's own code
  (a ruleset names its computer players in `rs.ai`; `HO.registerAI`). The findings doc says what each does:
  - `rules-original.js`, `ai-original.js`: Mac 5.0.5 (2003), "Original" (`docs/original-findings.md`)
  - `rules-405.js`, `ai-405.js`: Windows 95 4.0.5 (1996), built on Original (`docs/405-findings.md`); `rules-mac405.js`: Mac
    4.0.5 (1997), the Windows rules with what the Mac program does differently (`docs/405-findings.md`, "Mac 4.0.5 differs")
  - `rules-301.js`, `ai-301.js`: Mac 3.0.1 (1993): 2.0's turn and arithmetic (`docs/301-findings.md`)
  - `rules-dos.js`: DOS and Windows 3.1 2.0 (1993) (`docs/dos-findings.md`); `rules-mac20.js`: Mac 2.0.1 (1992), the DOS
    rules with what the Mac program does differently (`docs/dos-findings.md`, "Mac 2.0.1 differs"); `rules-amiga.js`: Amiga 2.0
    (1994), the DOS rules with what the Amiga program does differently (`docs/coverage-amiga20.md`, "What the Amiga does differently")
  - `rules-12.js`, `ai-12.js`: Mac 1.2F (1992), the DOS 2.0 engine routine by routine (`docs/12-findings.md`); `ai-12.js` is
    also DOS 2.0's and Mac 2.0.1's computer players
  - `rules-10.js`: Mac 1.0 (1990), a reconstruction from the 1.0 and 2.0 manuals (no copy of the program is known), every
    difference from 1.2 labelled MANUAL, 2.0 MANUAL, FITTED or GUESS (`docs/mac10-skin.md`)
  - `rules-palm.js`, `ai-palm.js`: Palm OS 1.0.4 (2003), 5.0.5 recompiled for the 68000 (`docs/palm-findings.md`)
  - `rules-ios.js`: iOS 1.2.9 (2012; 1.2.9 from 2017 or later), the 5.0.5 rules with the port's own choices
    (`docs/ios-findings.md`); `rules-android.js`: Android 1.2.8 (2015), the iOS rules (`docs/android-findings.md`)
  - `rules-claude.js`, `ai-claude.js` and `rules-gemini.js`, `ai-gemini.js`: the AI homages, rules written from the 5.0.5
    manual alone by Claude and by Gemini (`docs/claude-rules/`, `docs/gemini-rules/`, `docs/ai-homages/`)
  - `docs/fallbacks.md`: what the engine decides where a ruleset leaves a hook out (`node tools/fallbacks.js`)
- Keyboard: Shift + the key a menu item shows (⌘T, Ctrl+T, ...) runs it in every skin (`shiftItem` in `js/skins/classic/ui.js`, which reads the keys from the
  menus; `node tools/shift-keys.js`; `shellNote`, the note for a key the browser took; `docs/STATUS.md`, Keyboard shortcuts).
- The translation notice ("About the translations": the remake's own translations were written by an AI and no native speaker has read them): `js/ui-text-notice.js` (the
  words, one set per language), `translationNotice` in `js/skins/classic/ui.js`, the Ho menu's "Translation notes…"; `node tools/translation-notice.js`. The AI homage note (`js/homage.js`) is in all five languages too: `node tools/homage-lang.js`.
- `js/languages.js`: the versions' official translations (DOS 2.0 and Mac 2.0.1 in German,
  iOS and Android in French and Turkish), matched entry for entry to each ruleset's names,
  words and reports; `js/lang-data.js` holds the text, written by
  `tools/extract/languages.py` from the German DOS 2.0 and the iOS app
- `js/ui-lang.js`: the remake's own interface in the game's language (`window.HOUI`: the
  language showing, `HOUI.t` / `HOUI.tr`, the page kept in step with it); `js/ui-text.js`
  its words, one row per English string with each language's and their official sources
  (`js/ui-text-help.js`, the hover help's);
  `tools/ui-lang-audit.js` checks every skin in every language (`docs/translations.md`,
  "The remake's interface")
- `js/hoedown.js`: Full Hoedown, each official release's jokes at their most (`rs.hoedown`: the items About this version lists, the colour-monitor joke, the Armageddon questions put back in the 5.0.5 family, the Amiga's German names; 4.0.5's Evacuate and Armageddon jokes are the rules' own now)
- `js/cloud.js`: the online parts (`window.HOCLOUD`: accounts, saves in the account, the
  shared Hall, shared names, online play's documents), with no UI; `js/online.js`
  (`window.HOONLINE`) plays online play's turns (orders recorded, played, checked;
  `tools/online-sim.js` runs it under Node); the windows are in `js/skins/classic/ui.js` ("online").
  `js/vendor/firebase.js` is the Firebase SDK, built by `tools/firebase/build-firebase.mjs`;
  `js/decency.js` the filter for shared names (`tools/decency-test.js`); `docs/online.md`
- `js/version-notes.js`: for each ruleset, its known quirks, where the remake differs and
  what changed from the version before (the Ho menu's "About this version")
- `js/skins.js`: the list of skins and their sounds, and the loader. A skin is everything you see and
  hear; the game files above never touch the page, so any skin can play any ruleset
  and any saved game. The comment at the top of `js/skins.js` says what a skin must do.
  The controls that belong to a ruleset's game (Evacuate, the battle stance, Arrive late,
  alliances, the New Game choices, the shipbuilding and terraform / mine bars, …) show
  whenever that ruleset is played, in every skin, and only then: a skin changes how they
  look, never whether they are there. The OS look (`js/os/<id>.css`, above) draws the form
  controls (check boxes, lists, sliders, fields), under "Form controls".
- `js/skins/<id>/`: the skins (the list, with each one's OS looks, is `SKINS` in `js/skins.js`). Most build on another, by
  loading its `ui.js` after setting a flag or hooks; the chains are:
  - `classic/`: the shared page (map, panels, dialogs, battle replay, sound, title screen). Listed as "Classic layout, by Claude":
    the remake's first attempt at 5.0.5, made before any capture of it; every other skin ends by loading it
  - `mac5/` (the default skin, Mac 5.0.5 as its own window draws it: `screen.js`; `docs/status-505.md`) → classic
  - `dos/` (DOS 2.0, in the DOS and Windows 3.1 looks; `win31/` holds the Windows 3.1 program's own dialogs) → classic;
    `amiga/` (Amiga 2.0, `docs/amiga-skin.md`) → dos → classic; `amiga21/` (Amiga 2.1, `HOAMIGA21`) → amiga
  - `mac12/ui.js` is the Mac skins' shared code. `mac12` (1.2F, `docs/12-findings.md`), `mac10` (1.0, drawn from its manual, with
    `ten.js`; `docs/mac10-skin.md`), `mac2` (2.0.1, `window.HOMAC2`; `docs/mac201-findings.md`), `mac3` (3.0.1, `HOMAC3`;
    `docs/status-301.md`) and `mac4` (4.0.5, `HOMAC4V`; `docs/status-mac405.md`) all run it; `mac2c`, `mac3c` and `mac4c` are the
    colour skins, each loading its black-and-white one. Chain: → `mac3/pictures.js` → dos → classic
  - `w95/` (Windows 95 4.0.5: `screen.js`, `dialogs.js`, `lang.js`; `docs/status-w95.md`) → classic
  - `palm/` (Palm OS 1.0.4: `screen.js`, `forms.js`, `romfonts.js`; `docs/status-palm.md`) → classic
  - `ios/` (iOS 1.2.9, iPad and iPhone; `docs/status-ios.md`) → classic; `android/` (Android 1.2.8) → ios → classic
  - `cozy/` (Claude's western skin, `docs/cozy-skin/`) and `gemini/` (Gemini's "Tactical console", `docs/gemini-skin/`) → classic:
    the AI homages, `homage: true` in `js/skins.js`, shown last with the note from `js/homage.js`
  - A new skin: add it to `SKINS` in `js/skins.js` with its OS looks (`os`); its art goes in `assets/skins/<id>/`.
- `?skin=<id>` in the address picks a skin, and `?rules=<id>` starts a new game in that ruleset at once (its id, `301`, `mac20`,
  `12`, `dos`, `original`, `405`, `mac405`, `ios` ..., or its version, `3.0.1`, `2.0.1`, `1.2`, `5.0.5`; with no `skin`, in the
  ruleset's own skin; `&form` stops at the New Game window; any other parameter sets the New Game field of that name, e.g.
  `&shape=ring&size=small&computers=4`: 3.0.1 starts on a Cluster map, as its own Create New Galaxy window does, which shows only
  your home until 2010), e.g. `?skin=mac3&rules=3.0.1&shape=ring`.
- `assets/`: sprites, sounds, the 25 rank pictures (`assets/explore/`) and theme music, listed in `assets/manifest.json`
- `docs/`: start at `docs/STATUS.md` (what is done and left); `docs/README.md` is the map of every doc
- `tools/test.js`: headless computer-vs-computer test (`node tools/test.js`, `node tools/test.js original`, `dos`, `405`, `mac20`, `mac405` …; add `--patch` to play with the unofficial patch on, `--lang=en` to play 1.2 in English, `--hoedown` to play with Full Hoedown on and `--digest` to print each game's state without its messages and names, which `--hoedown` must leave the same)
- `tools/human-play.js`: a human played through the page in Chromium (Playwright), about 10
  turns in each ruleset: the Technology and Budget bars dragged, a Colony Ship bought (or
  queued) and sent out, the new colony terraformed. It checks that the values the skin
  writes (research shares as fractions of 1, budget shares, the Terraform / Mine bar) come
  out as the ruleset's own units would, and that the human's research and terraforming keep
  up with the computers' (`node tools/human-play.js`, or `node tools/human-play.js 405
  original`; it serves the folder with `python3 -m http.server 8000` when nothing answers)
- `tools/notes-check.js`: fails when a version note or patch fix has no row in a language's
  `js/ui-text-notes-<code>.js`, or a row is stale or mis-filled (run it after editing
  `js/version-notes.js` or a ruleset's `fixes`)
- `tools/manuals/`: the DOS 2.0, Mac 3.0.1 and Mac 1.0 manuals' sources and `build-manuals.py` (`import-1.0.py` makes the
  1.0 manual's sources from Jake's 300 dpi scans, provided by PC Games Vault, pcgamesvault.com); `translate/manualtr.py`
  builds the `-fr`, `-de`, `-es`, `-tr` manual folders from the tables in `docs/translations-notes/manuals/`
  (`docs/manuals/`, `docs/notes-and-manuals-integration.md`)
- `tools/bundle.py`: builds `dist/spaceward-ho.html`, a single self-contained file with one
  skin built in (`python3 tools/bundle.py cozy` for another)
  (only needed for publishing somewhere that wants one file)
- `tools/ho2-save.js`: turns a DOS 2.0 or Windows 3.1 saved game (`NAME.HO!`), a Windows 4.0.5 one (a zip of its two files), or a Mac 1.2, 2.0.1, 3.0.1 or 4.0.5 one (a disk image, MacBinary, zip …), into one of the remake's, to compare
  screens; the game's own Open and Import read the same files (`js/ho2-save.js`, 3.0.1's `js/ho3-save.js`, 4.0.5's `js/ho4-save.js`, 5.0.5's `js/ho5-save.js`, the Palm's `js/ho-palm-save.js`, iOS's and Android's `js/ho-ios-save.js`) (`docs/dos20-findings.md`, "The left panel"); `--write` turns one of the remake's back into the original's saved game (`js/ho2-write.js`)
- `tools/saves-check.js`: plays games under the Mac 1.2, 2.0.1, 3.0.1, 4.0.5 (Mac and Windows) and DOS, 5.0.5, Palm, iOS and Android rules (`--only=<ruleset>`), writes them as those programs' saved games, reads them back and compares (`docs/game-file-20.md`, "There and back")
- `tools/save-compare-20.js`: turns played by the original Mac 1.2F with fixed dice against the same turns in the remake, field by field (`docs/game-file-20.md`, "Comparing games exactly")
- `tools/two-tabs.js`: the tab whose game another tab's save has replaced says so; a game too big for the browser's store is refused in words.
- `tools/store-full.js`: with the browser's store full, the game says it isn't being saved and hands itself over as a file, in every look.
- `tools/split-check.js`: satellite fleets split and joined in the 2.0s, 3.0.1 and 4.0.5, through a save and two turns.
- `tools/switch-check.js`: a game going on by another version's rules (`js/switch-rules.js`: 1.0, 1.2, 2.0.1, DOS and the Amiga; Mac and Windows 4.0.5; 5.0.5, the Palm, iOS and Android): every two of them, there and back with nothing changed, and played on.
- `tools/save-turns.js`: all the originals' kept turns (3,433, from the private repo beside this one) played again and compared, in one go: run it after a change to the rules, the engine or a save reader
- `tools/autoplay-check.js`: a saved game with Auto Play on, opened in a browser (3.0.1, both 4.0.5s): unpatched it plays on, patched it asks first
- `tools/battle-pace-check.js`: 4.0.5's battle takes the time the program's routine takes, in the `w95` and `mac4c` looks.
- `tools/bar-live-check.js`: a spending bar, and the planet's gauge, follow the pointer while dragged, not only when let go.
- `tools/own-windows-check.js`: with modern conveniences on, the windows of 3.0.1 and 4.0.5 no menu leads to (a battle, a double tap on a fleet, a fleet past its fuel, Radical Research) are the program's own.
- `tools/ok-after-check.js`: the windows that take OK by themselves after five minutes with Auto Play off (3.0.1, 4.0.x; ten in 5.0.5, Build Ships and Organize Fleets too), in a browser with its clock wound on
- `tools/french-windows-check.js`: 3.0.1's windows in a French game, 3.0.1F's words and places, and 4.0.5's: no English left, nothing cut, New Game to French and back
- `tools/alert-box-check.js`: 3.0.1's and 4.0.5's one-button alerts, every line in the program's own box and none cut off, 3.0.1F's words and places in French; the pictures of You Won and You Lost (2.0.1's too)
- `tools/sounds-check-34.js`: every report's sound in 3.0.1's and both 4.0.5s' looks, against the programs' tables
- `tools/sounds-check-5.js`: every report's sound in 5.0.5's, iOS's and Android's looks, a turn's end, Auto Play's, and what "only the most important" passes over
- `tools/long-game.js`: hundreds of turns of the biggest galaxy through the page: speed, memory, the browser's store, the lists
- `tools/saved-once.js`: iOS's and Android's Saved Games and the game in play: each game in the browser's store once, and none lost
- `tools/look-check.js --skin=<id>`: a new game in every ruleset in a skin: words cut off on the screen or in a menu (`--windows`: also in the window of every command, 30 turns in; `--hard`: in an edited game at its limits; `--game=<file>`: in a saved game; what it finds it keeps as a saved game; `--sizes=wide,small,phone`, `--lang=de`, `--shots=<folder>` for the pictures, which want looking at; a list with a scroll bar of its own painted can be a false alarm)
- `tools/menu-keys-check.js`: the menus and the bars by keys alone, and the map in words for a screen reader, in every look (`--say` prints the words, `--height=640` a low window)
- `tools/online-long.js`: a long online game of three people, one in Firefox, each in another look, with reloads, against the Firebase emulators
- `tools/palm-words-check.js`: the Palm look's forms and menus in every language: words left in English, words over each other, off the 160-pixel screen or wider than their button
- `tools/why-check-5.js`: "Why?" on the money warnings of 5.0.5, the Palm, iOS and Android
- `tools/gauge-keys-check.js`: the terraform / mine bar by keys and by the mouse, and Tab through the other bars while they move, in the 5 family's looks and 3.0.1's and 4.0.5's
- `tools/keys-check.js`: the originals' own keys on the map in 3.0.1's and both 4.0.5s' looks, and a turn without the mouse
- `tools/autoplay-end.js`: what a win or a loss does to Auto Play in both 4.0.5s, in a browser (5.0.5 as the control)
- `tools/autoplay-run.js`: a game on Auto Play goes on by itself, stops when it should, in a browser (2.0's five looks, 3.0.1)
- `tools/login-check.js`: "Please Identify Yourself" in a browser, asked where the original asks it, with the wrong and right answers (`docs/game-file-20.md`, "Who is playing")
- `tools/save-compare.js`: the same for Mac 3.0.1, from saves its dice-pinned copy wrote
- `tools/save-compare-505.js`: turns of Mac 5.0.5 against the remake's, field by field, from its own saves as they are, and of the Palm's
- `tools/galaxy-505.js`: a new game of Mac 5.0.5 or the Palm against the remake's of the same galaxy number, every field (nine in the private repo; run it after a change to the galaxy or the players' set-up)
- `tools/save-compare-405.js`: the same for Mac 4.0.5
- `tools/gamefile-check.js`: the Amiga's game file (`js/gamefile20.js`: Import opens an Amiga `NAME.HO!`, and Export saves
  one the Amiga's 2.1 opens): games begun in the remake written, read back and written again the same (`docs/game-file-20.md`)
- `tools/ho-batch.js MULTI.HO! [--force]`: the Amiga 2.1's overnight play by mail (its BATCH and FORCE tool types): joins each
  person's `<n>MULTI.HO!`, and plays the year with the remake's Amiga rules once everyone has ended it (or when forced), then
  splits the game into the persons' files again (`docs/game-file-20.md`, "Play by mail").
- `tools/decompile/DumpAll.java`: Ghidra script that writes a whole program's decompiled code to one file
- `tools/extract/`: scripts that pulled the art and sound out of the original game
  (`dos.py` does the same for the DOS 2.0 game's `HO.PRS` and `HOCOLOR.PRS`)
  (`win95.py` for 4.0.5's `SPACEHO.EXE`; `hlp.py` converts old WinHelp files to the HTML manuals in `assets/manuals/`)
  (`amiga.py` for the Amiga version's packed `.pff` files; how they are packed is at the top of it)
  (`mac3.py` reads the Mac 3.0.1 floppy images directly, and its colour pictures floppy;
  `mac4.py` reads 4.0.5's program and its "Ho! 4.0 Color Picts" file;
  `mac2.py` reads 2.0.1's program and "TheHo Color Picts", as forks or the two floppies;
  `mac12.py` reads 1.2's resource fork as unar leaves it)
