# Status: what is done and what is left (read this first)

**Audited 7 Dec 2026** against the code on `main` (71514724) and the git history of both repos, after Jake found three sessions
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
  Jake's decisions, and work lost in the 3 Dec history squash (below).
- **Nothing in 1 to 4 is "wrong"** in any screen table: every row is done, close (matches but for listed details), or not built by
  choice.

## Lost in the 3 Dec history squash (needs a decision)

On 3 Dec `main`'s history was replaced by one commit (03b0b0ad); the private repo's likewise on 30 Nov (f52d8cd6). Every older session branch's work was folded in, **except these
commits, which were never in the line that was squashed and are not on `main`** (checked line by line and file by file):

| Branch (both repos) | Date | What it holds | On `main`? |
|---|---|---|---|
| `claude/focused-newton-cmfubl` (public) | 29-30 Nov | 7 iOS-skin commits against Jake's iOS captures: `docs/status-ios.md` (an iOS / Android screen-by-screen status file), the map's planets and names, the iPad sidebar, the app's dialogs (shots 007-020), the battle window at scale 1, reports oldest first, You won / You lost as EndGameLayer, supernovas exploding as their report comes up, Build's class columns, the end of a won game in the app's order | **No**: none of the 246 added lines is on main; `docs/status-ios.md` does not exist |
| `claude/focused-newton-cmfubl` (private) | 29 Nov | `audit/ios-1.2.9/crops/` (379 crops to the iPad's 1024 x 768, `crop.py`, `INDEX.txt`): the captures the iOS status file compares against | **No** |
| `claude/eloquent-lamport-gnv32q` (public) | 27 Nov | The Mac 1.0 manual in the Help menu for 1.0 games (`assets/manuals/1.0/`, `HOMANUALS['10']`, `tools/manuals/import-1.0.py`); Mac 1.0's Announce Events as 1.0-style alerts, battles as text, You Won / You Lost alerts | **No** (`docs/mac10-skin.md` still lists those as "Not built") |
| `claude/eloquent-lamport-gnv32q` (private) | 27 Nov | `originals/mac-1.0-manual/README.md`, `originals/mac-2.0-manual/README.md` | **No** |
| `claude/kind-davinci-ziq9bk` (public) | 18 Nov | `tools/decompile/PefFunctions.java` (finds the PowerPC routines Ghidra's analysis misses) and `docs/decompiling.md`'s PowerPC section | **No**, yet `decompiled/mac-4.0-expo-ppc/HOW.md` and `mac-4.0.1-ppc/HOW.md` (private) say to run it |
| `claude/intelligent-turing-68s5cd` (private) | 19 Nov | `audit/mac-1.2F/captures-system6-jake2/` (13 System 6 captures of 1.2F: List Ship Types, Rename, Organize, the budget on Lin / Log ...) and `originals/fonts/int10h-oldschool-pc-v2.2/SOURCE.md` | **No**, yet `docs/12-findings.md` cites the captures |

Not lost: `claude/wizardly-turing-apg8js`'s four 20 Nov commits to `docs/issues-505-android.md` are on main, mostly in later wording; the
old branches' stray `image00NN.png` and `.DS_Store` files are junk. **Can't settle without Jake:** whether any of these was left out
on purpose (the 1.0 manual is a bought copy: was it kept off the public site deliberately?). If not, each can be brought back
from its branch; the branches are still on GitHub.

## Versions 1 to 4

| Version | Skins | Detail | Done | What is left |
|---|---|---|---|---|
| Mac 1.0 (1990, from its manual) | mac10 | `docs/mac10-skin.md`, "What is left" | Audit 58/58, 0 gaps; every window beside its manual figure | Not built: the Fleet Window (never shown in the manual), 1.0-style battle display and Announce Events dialogs (built on a lost branch, above), windows' free placement. Optional: 1.0 looks for what later rulesets add |
| Mac 1.2F (1992) | mac12 | `docs/12-findings.md`, "What is left" | Audit 548/548, 0 gaps | A losing colony's blinking name (DrawHBarControl's last argument): the findings say not built, the audit row says fixed; unsettled. Uncaptured: budget bars with 11+ colonies, the win screen, Build's veil. Files not in hand: 1.2F's colour pictures |
| Mac 2.0.1 (1992) | mac2, mac2c | `docs/mac201-findings.md`, "What is left" | Audit 564/564, 0 gaps | End Turn button in French, German, Turkish, Spanish (drawn in the Mac's lettering). Identify / Join not shown by choice (a shared game file) |
| DOS 2.0 (1993) | dos (DOS look) | `docs/dos20-findings.md`, "What is left" | Audit 1965/1965, 0 gaps; Jake's whole DOS capture list in hand (24 Nov) | The budget heading "0% Linear 100%" (spacing and ticks off by a pixel or two); dialogs scale by quarter steps, which blurs the bitmap faces; report sounds never recorded |
| Windows 3.1 2.0 (1993) | dos (Windows 3.1 look) | `docs/status-win31.md`, "What is left" | Audit 750/750, 0 gaps; 24 of the 27 screens done, Help a kept difference, copy protection and an alert the code never calls not built | Remove the "i" from Organize Ships past four piles (Jake's 28 Nov shots 14-28 show it); the Printing box uncaptured; Jake's look at the preview |
| Amiga 2.0 / 2.1 (1994-95) | amiga | `docs/amiga-skin.md`, "What is left" | Audit 861/861, 0 gaps; "Amiga finished" 23 Nov | Uncaptured: the Info menu's items, the sizing gadget, pressed window gadgets, Game Information (the "i"); real-play's fleet drag starts a few pixels off the marker (tool only) |
| Mac 3.0.1 (1993) | mac3, mac3c | `docs/status-301.md`, "What is left" | Audit 648/648, 0 gaps; every window built; all checked against a capture but three | Captures: Hall Of Fame Details (needs a won game), Quick Help 3010, the Ship joke 3030. End Turn button in other languages. Not built by choice: section (e) |
| Mac 4.0.5 (1997) | mac4, mac4c | `docs/status-mac405.md`, "What is left" | Audit 756/756, 0 gaps; every window checked against a capture | Two small parts never captured: the title bars and the pressed End Turn clock in black and white |
| Windows 95 4.0.5 (1996) | w95 | `docs/status-w95.md`, "What is left" | Audit 8703/8703, 0 gaps; all twelve units done | Windows sit 12-16 pixels lower than the original's (it centres above the taskbar); Ctrl+ keys shown but not wired (the Shift plan); Jake's look at the comparison set |

## Across every version

- **Keyboard shortcuts (Shift + the original's letter).** Not started. The key list is in `docs/brief-shortcuts.md` (22 Nov) and the
  plan in `docs/shortcuts-plan.md` (26 Nov); waiting for Jake to approve the list.
- **End Turn buttons in other languages:** done for DOS 2.0 (`d5000-de/fr/tr/es`); open for Mac 2.0.1 and 3.0.1
  (`docs/briefs-for-other-claudes.md`, job 1).
- **An Android 5-6 (Material) look:** not built (`docs/brief-android5-look.md`).
- **The boss key (F10) in every skin, with Full Hoedown:** not built; only the DOS skin has its own (`docs/brief-boss-key.md`).
- **Online:** publish the latest `firestore.rules` (Jake, in the Firebase console); hide each player's empire from the others' pages;
  notifications outside the tab (Cloud Functions); the skin on the shared Hall (needs `firestore.rules` changed); the iOS skin's Hall
  has no Edition list. Optional: sign-in from spacewardho.com. `docs/online.md`, `docs/roadmap.md` items 13-14.
- **Long term (Jake, 6 Dec):** the AI-made skins' note in every language; a capture of 5.0.5 on Mac OS X. `docs/roadmap.md`.
- **Waiting on others:** Delta Tao's answers (`docs/open-questions.md` section 1); files not in hand (1.2F's colour pictures, the
  German DOS 2.0's disk 2); a real Amiga (optional).
- **Not re-checked in this audit** (outside versions 1-4): 5.0.5 (`docs/status-505.md`), the Palm (`docs/status-palm.md`; its audit
  has 6 gaps: `node tools/display-audit.js palm5 --gaps`), iOS / Android (no status file on main: see the lost branch above), the
  translation of the Full Hoedown list (`docs/roadmap.md` 4c).

## Old commit ids in the docs

Commit ids written before 3 Dec (e.g. `1c2d05e`, `925cc53`) are from the history the squash replaced: they are not on `main`, but
they are still on the old branches (most are in `origin/ccr-a46f0043-kgwf4r`; `git branch -r --contains <id>` finds one). **Keep the
old branches** until this is no longer useful; deleting them loses those commits and the lost work above.

## Things this audit could not settle

1. Whether the lost branches' work (above) was dropped on purpose.
2. Mac 1.2: is a losing colony's name meant to blink? The code (DrawHBarControl @c091e) erases the name when its last argument is
   set; the callers that toggle it were not traced, and the remake does not do it. `docs/12-findings.md` says not built; the audit
   row says fixed.
3. Mac 3.0.1's "a real System 7 scroll bar for the three lists": item (d) 13 says the panes' scroll bars already match shot 012, which
   suggests it is done; nobody wrote that it was. Marked "probably done" in `docs/status-301.md`.
4. The DOS look's dialog scale: quarter steps blur the bitmap faces (the old pixel-pass brief); the Windows 3.1 look chose half steps
   for that reason. Whether DOS should do the same is Jake's call.
5. The Windows 3.1 Organize Ships "i": the capture shows a second column; the remake's column step is 135, the 28 Nov notes say 136.
   A side-by-side check should decide before the "i" comes off.

## Session handoffs and briefs

The briefs (`docs/brief-*.md`, `docs/briefs-for-other-claudes.md`) and the package folders (`docs/*/HANDOFF.md`,
`FOR-THE-MAIN-CLAUDLING.md`) are historical: each was a job for one session, and every branch they name is merged or abandoned
(there is no `staging` branch now; `main` is the live site). The private repo's `HANDOFF.md` is a dated log, newest first.
