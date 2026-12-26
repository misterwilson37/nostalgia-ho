# The docs: a map

Start at **`STATUS.md`**: what is done and what is left, for every version, checked against the code. The rest is
detail behind it. Everything here falls into one of the kinds below; when you add a doc, put it in the right kind and
add its line here (`node tools/docs-check.js` fails until you do).

## 1. Status (the record of what is left)

| Doc | What |
|---|---|
| `STATUS.md` | The one page for every version and every cross-version job. Change it in the same commit as the work. |
| `roadmap.md` | Jake's queue, in his order, and its history (items struck through as done). |
| `status-301.md`, `status-505.md`, `status-ios.md`, `status-mac405.md`, `status-palm.md`, `status-w95.md`, `status-win31.md` | A version's skin, screen by screen, each ending in "What is left". |
| `mac10-skin.md`, `amiga-skin.md` | The same for Mac 1.0 and the Amiga. |
| `mac201-findings.md`, `dos20-findings.md`, `win20-findings.md`, `mac301-findings.md` | The display audits of Mac 2.0.1, DOS 2.0, Windows 3.1 2.0 and Mac 3.0.1, each ending in "What is left". (Mac 1.2's is in `12-findings.md`.) |
| `missing-screenshots.md` | Every capture still wanted, every version. |
| `missing-assets.md` | What each skin still borrows from another or leaves silent. |
| `open-questions.md` | Questions only Delta Tao can answer. |

## 2. Reference: what each original does (rules, read from its code)

| Version | Findings (rules) | Coverage (one row per routine) | Windows and strings |
|---|---|---|---|
| Mac 5.0.5 | `original-findings.md` | `coverage-505.md` | `505-windows.md` |
| Windows 95 / Mac 4.0.5 | `405-findings.md` | `coverage-405.md` | `405-windows.md`, `405-chat.md` (the Chat Window) |
| Mac 3.0.1 (and the French 3.0.1F) | `301-findings.md`, `301fr-findings.md` | `coverage-301.md` | (in `status-301.md`) |
| DOS / Windows 3.1 / Mac 2.0.1 | `dos-findings.md` | `coverage-20.md`; Mac 2.0.1's own routines `coverage-mac201.md` | (in `dos20-findings.md`) |
| Mac 1.2F | `12-findings.md` | `coverage-12.md` | (in `12-findings.md`) |
| Palm OS 1.0.4 | `palm-findings.md` | `coverage-palm.md` | `palm-windows.md` |
| iOS 1.2.9 | `ios-findings.md` | `coverage-ios.md` | (in `ios-findings.md`) |
| Android 1.2.8 | `android-findings.md` | `coverage-android.md` | |
| Amiga 2.0 / 2.1 | `amiga-21.md`; the differences in `coverage-amiga20.md` | `coverage-amiga20.md` | (in `amiga-skin.md`) |

`display/*.json` are the display-audit tables (`node tools/display-audit.js <id> [--gaps]`); `display/*-routines.tsv`
their routine lists.

## 3. Reference: how the remake works

| Doc | What |
|---|---|
| `fallbacks.md` | What the engine decides where a ruleset leaves a hook out (`node tools/fallbacks.js`). |
| `ruleset-flags.md` | The optional flags a ruleset sets for the skins (`rs.barScale`, `rs.barLocked`...). |
| `fixes.md` | Every version's slips: the unofficial patch's fixes, the quirks kept, the unclear cases. |
| `hoedown.md` | Full Hoedown: every joke with its source, and what was left out. |
| `formats.md` | How every original prints its numbers. |
| `game-file-20.md` | The Amiga's and DOS 2.0's game file (".HO!") and the Mac 1.2's, 2.0.1's, 3.0.1's and 4.0.5's (Windows' too), 5.0.5's, the Palm's and iOS's and Android's saved games: its format from the code, how the remake opens and saves it, what the original did with the files (`node tools/gamefile-check.js`, `node tools/saves-check.js`). |
| `points-scales.md` | 4.0.5's and 5.0.5's points. |
| `autoplay-versions.md` | Auto Play, version by version. |
| `remake-controls.md` | The remake's own controls in the iOS and Android skins. |
| `fonts.md` | The fonts in the looks (the long history is `archive/brief-bitmap-fonts.md`). |
| `online.md` | Accounts, saves, the shared Hall, online play, `firestore.rules`, the console steps. |
| `real-play.md` | `tools/real-play.js`, playing through the page as a person would. (`tools/bar-keys-check.js`, the bars and Tab by keys in the 1.x and 2.0 looks: `12-findings.md`.) (`tools/report-keys-check.js`, Space and Enter on the reports, `tools/bar-drag-check.js`, a budget bar dragged slowly, and `tools/why-check.js`, the "Why?" words against the rules: `STATUS.md`, "Across every version".) (`tools/newgame-check.js` and `tools/newgame-pick-check.js`, the New Game window: the root `README.md`.) (`tools/broken-picture-check.js`, the map with a picture that didn't load, and `tools/route-tap-check.js`, a route's star beside a fleet's marker: `real-play.md`, end.) (`tools/sounds-check.js`, what each report and a turn play: `12-findings.md`, "Every sound checked"; 5.0.5, iOS and Android: `tools/sounds-check-5.js`, `status-505.md` item 51.) |
| `translations.md` | The languages: what is official, what is the remake's, the rules for each. `glossary-fr.md`, `glossary-tr.md` are the glossaries. |
| `notes-and-manuals-integration.md` | How the translated notes and manuals were wired in (done; kept for the steps). |
| `issues-505-android.md` | Jake's play-test issues for 5.0.5 and Android, each with its state. |
| `evolution.md` | How the game grew, version to version. |
| `source-inventory.md` | What the originals' files hold and what was read. |
| `decompiling.md` | How to decompile the originals yourself (Ghidra, `tools/decompile/`). |

## 4. History (logs: read for the why, never for what is left)

| Doc | What |
|---|---|
| `research-log.md` | Every research question met, and how it was settled. |
| `proofread-2026-10.md` | The October 2026 translation proofread. |
| `contrast-2026-10.md` | The October 2026 contrast and Safari pass. |
| `archive/` | Briefs whose job is finished (`brief-*.md`; the keyboard shortcuts' brief and plan, and the boss key's brief, done 9 Dec 2026, the Android 5 look's, done 15 Dec 2026, the DOS pixel pass's, done 16 Dec 2026, typed chat's (`brief-chat.md`), done 25 Dec 2026, and `briefs-for-other-claudes.md`, closed 18 Dec 2026, are here). |

## 5. Briefs: jobs written for another session

`briefs/`: the jobs still open: `saved-games.md` (24 Dec 2026: every original's saved games there and back and its turns compared, four jobs, who does which). Before it none since 18 Dec 2026 (`briefs-for-other-claudes.md`'s last job, release months, was closed by Jake and the file moved to `archive/`). A new brief goes here, with a banner saying what is open. When one is finished,
move it to `archive/`, fix the links (`grep -rn brief-<name>`), and update `STATUS.md`.

## 6. Hand-back packages (one session's work, integrated)

Each folder came back from another session and is in `main`. The hand-off files (`FOR-THE-MAIN-CLAUDLING.md`,
`HANDOFF.md`) carry a banner: they are history. Their open items were copied to `STATUS.md` on 7 Dec 2026. A README that
describes a feature is still the reference for it.

| Folder | What | Still a reference? |
|---|---|---|
| `claude-rules/` | Claude's rules (an AI homage), rebuilt from the 5.0.5 manual; `SPOILERS.md` | yes |
| `gemini-rules/` | Gemini's rules (an AI homage) | yes |
| `gemini-skin/` | Gemini's "Tactical console" skin | yes |
| `cozy-skin/` | Claude's Cozy western skin | yes |
| `ai-homages/` | The "made by an AI" note and the homages' place in the menus | |
| `interface-zoom/` | The iOS and Android skins' interface size as a true zoom | yes |
| `backward/` | Earlier versions' rules in later skins: what is missing | yes ("Suggestions", "Open") |
| `forward-fill/`, `mac12-fill/` | Stand-in pictures for every skin, and for the 1.2 skin | |
| `sprite-names/` | The classic sprites renamed | |
| `browser-looks/`, `browser-looks-2/`, `browser-looks-leftovers/` | The browser OS looks (Netscape, Firefox, Edge, Safari...) | |
| `ios-remake-controls/`, `mac12-remake-controls/` | The remake's own controls in the iOS and 1.2 skins; `mac12-remake-controls/FINDINGS.md` is the 1.2 skin's November log, moved out of `12-findings.md` | |
| `manuals/` | The DOS 2.0 and Mac 3.0.1 manuals as web pages | |
| `translations-notes/` | The translated notes and manuals; the translation notice is built (9 Dec 2026); **still open**: Jake's decisions (see its banner) | yes |

## The private repo (`nostalgia-ho-sources`)

The originals and everything read from them: `originals/` (the programs, manuals and scans; `MD5SUMS`), `extracted/`
(`SOURCE.md` in each), `decompiled/` (`INVENTORY.md`, `HOW.md` in each), `audit/` (captures and crops), `emulators/`,
`research/`, `wip/` (old snapshots). Its `HANDOFF.md` is a dated log, newest first. Its own `CLAUDE.md` says more.
