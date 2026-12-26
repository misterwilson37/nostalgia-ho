# For Claude: read this first

A browser remake of Delta Tao's *Spaceward Ho!*, every known version from Mac 1.0 (1990) to iOS 1.2.9 (2017), each with
its own rules (read from that version's decompiled code) and its own skin (its own pictures, sounds and windows). The
owner is Jake. The repository is the website (GitHub Pages from `main`, no build step). The originals, captures and
decompiles are in the private repo, `misterwilson37/nostalgia-ho-sources`.

## Where to start

1. **`docs/STATUS.md`**: what is done and what is left, for every version. It is the record. A session's hand-off, a
   brief or a package README is not.
2. **`docs/README.md`**: the map of every doc, sorted by kind (status, reference, history, briefs, packages).
3. The version's own status or findings doc, which `STATUS.md` names in its table.
4. `README.md` (the repo's root): how the remake is built (rulesets, skins, OS looks, languages, the patch, the tools).

Don't trust a doc's "next" or "left" list that `STATUS.md` doesn't repeat: it may be out of date. Check it against the
code before acting on it, and then fix whichever is wrong.

## Other sessions' files: the crossover list

Several sessions work at once, each on its own versions. **A fault outside your files goes in the private repo's `CROSSOVER.md`, not to Jake and not
fixed by you** (Jake, 25 Dec 2026). Read it when you start and at every check-in, take what is yours, delete what is done. Who has which version,
and how to write a line, is at its top. The files no version owns are the **shared** session's (Jake, the same day; `docs/briefs/saved-games.md`, "Shared files"). Only a question that is truly Jake's to decide goes under its "For Jake"; carry on with other work meanwhile.

## The private repo: take the slim copy

Its history is about 11 GB, most of it full-screen screenshots in `audit/`. A slim copy leaves
those out: about 2 GB to download, a minute (25 Dec 2026: all 3,359 turns of `tools/save-turns.js` exact from one, `originals/MD5SUMS` all ok).

- **If the session already has it, use it as it is.** Don't clone it again.
- **If it doesn't:** attach it with the `add_repo` tool (`push` access if you will commit there), then, in place of the plain clone it suggests, in the folder that holds this repo's checkout:

  ```bash
  git clone --filter=blob:none --no-checkout https://github.com/misterwilson37/nostalgia-ho-sources && cd nostalgia-ho-sources && git sparse-checkout set --no-cone '/*' '!/audit/**/*.png' '!/audit/**/*.jpg' && git checkout main
  ```
- **A picture you need:** `git ls-files audit` lists them all, present or not; `git sparse-checkout add '/audit/palm-5/captures/'` fetches a folder, or give one file's path. Prefer the crops: a `raw/` folder or `Screenshot 2026-...png` is 3 MB a file.
- A picture that "doesn't exist" in a slim copy may only be left out: look with `git ls-files` before you say it is missing. Adding one of your own in `audit/`: `git add --sparse <path>`.
- **New captures:** save them at the game's own size, cropped to its window, not the whole screen.

## Jake's standing rules

- **Never guess.** Decide from the originals' code, resources or captures. Code decides behaviour; the running original
  decides looks. When nothing settles a question, say so and ask; don't fill the gap.
- **Unpatched is the original**, bugs and all. The unofficial patch (`rs.fixes`) holds the fixes for obvious bugs and
  nothing else.
- Anything not in the original goes under the modern conveniences (`G.opts.modern`, a line in the list `MODERN_TEXT` in
  `js/skins/classic/ui.js`, in all five languages).
- Interface text goes through `js/ui-text.js` (en, fr, de, tr, es). A version note or patch fix needs its rows
  (`node tools/notes-check.js`).
- A ruleset decides the rules, a skin only the look: any skin plays any ruleset.
- The mouse works as touch does. The remake's windows match the game's scale.
- Licence names: the signed-in account's display name (never the email), else the New Game name. Never a real person's
  name or address; the names in Jake's captures are his inventions and don't go into the remake.
- **Credit PC Games Vault** (pcgamesvault.com) wherever the manuals' figures or words are used. For the Mac 2.0.1 disks,
  verbatim: "Provided by PC Games Vault (pcgamesvault.com) and digitized by Britt Dodd."
- Never commit originals, captures or decompiled code to this (public) repo. Never quote 3.0.1F's PICT 4010.
- Never rewrite pushed history. No pull requests unless asked. Stage only your own paths.
- Stop servers by PID, never `pkill -f`. Untrusted archives go in their own directory; run Python on them with `-I`.
- Commit trailers, exactly:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and `Claude-Session: <the session URL>`.
  No model names anywhere else (commits, docs, code).
- **Look at your own screenshots.** Say exactly what was tested. When something failed or you weren't sure, say so.
- Budget: Jake hits usage limits. Don't start subagents unless he asks; when he does, one at a time, short.

## Before you commit

- **First thing in a fresh clone:** `git config core.hooksPath .githooks`. The pre-commit hook then stamps the build and
  runs `node tools/docs-check.js`, which stops a commit that leaves a broken link, a path that doesn't exist, a doc missing
  from `docs/README.md` or a brief without its banner.
- Changed `js/` or `index.html`: `node tools/stamp.js` (the hook does it). If only the stamp changed in `index.html`,
  revert it.
- Changed a ruleset: `node tools/test.js <id>` (headless games), `node tools/notes-check.js`; `node tools/fallbacks.js` (the hook runs it).
- Changed the rules, the engine or a save reader: `node tools/save-turns.js` (the originals' own turns, 3,433 of them, must all be exact; needs the private repo beside this one).
- Changed the rules of 1.0, 1.2, 2.0.1, DOS or the Amiga, or what a game keeps: `node tools/switch-check.js` (a game goes on by another version's rules, `js/switch-rules.js`).
- Changed a skin's windows: `node tools/display-audit.js <id> --gaps`.
- Changed a manual: `python3 tools/manuals/build-manuals.py --check`, `node tools/manual-links.js`.

## Keeping the docs true (this is why the docs got confusing; please follow it)

- **Finish or open an item: change the version's own list and its line in `docs/STATUS.md` in the same commit.**
- Date what you write ("7 Dec 2026"), and give commit ids, not branch names: branches are merged and deleted.
- When something is done, strike it through or mark it done where it was listed; don't leave a second list that
  disagrees.
- History logs (`docs/research-log.md`, the private repo's `HANDOFF.md`) are history: add to them, don't use them as the
  to-do list.
- A brief (a job for another session) goes in `docs/briefs/` with a banner saying what is open; when the job is done,
  move it to `docs/archive/` and fix the links. A hand-back package's open items go into `STATUS.md` when it is
  integrated, and its hand-off files get the "history" banner.
- A new doc gets a line in `docs/README.md`.
- Verify a claim in the code before you write it into a doc. When a doc and the code disagree, the code is the truth
  about the remake and the originals' code is the truth about the game; fix the doc (or the code) and say which.
