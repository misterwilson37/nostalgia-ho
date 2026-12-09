# Brief: the originals' keyboard shortcuts in the browser (22 Nov 2026)

> **Historical brief: done 9 Dec 2026.** Jake approved Shift + the original's key in every version's skin (way (b) below) and it is built: what it does, and the little that is left, is in `docs/STATUS.md` ("Across every version", Keyboard shortcuts). The tables below are the list of the originals' keys and what ⌘⇧ / Ctrl+Shift would have run into; the code reads the keys from each skin's menus, not from this table. Any branch it names is merged into `main`, the live site.

Jake (21 Nov): "keyboard shortcuts — could we make all the old ones work by adding the shift key?" Not built yet: this is the list to
build from. Two ways were offered: (a) ⌘⇧ + the original letter (Ctrl+Shift on Windows / Linux), (b) Shift + the letter alone.

## Every version's keys (from the programs' own menus)

| Key | Mac 1.2F | Mac 2.0.1 | Mac 3.0.1 | Mac 4.0.5 | DOS / Windows 3.1 2.0 | Windows 95 4.0.5 |
|---|---|---|---|---|---|---|
| N | New | New | New | New Game | (Ctrl+N: browser's) | New Game |
| O | Open | Open | Open | Open Game | Open | Open Game |
| S | Save | Save | Save | Save Game | Save | Save Game |
| W | Close | Close | Close | Close Game | Close | |
| T | End Turn | End Turn | End Turn | End Turn | End Turn | End Turn |
| P | | Print Map | Print | Print | Print | |
| Q | Quit | Quit | Quit | Quit | | Quit |
| Z X C V | Edit menu | Edit menu | Edit menu | Edit menu | | |
| K | Create Ship Type | Create Ship Type | | | Create New Ship Type | |
| B | Build | Build | Build / Design | Build / Design (and Begin Game, dimmed) | Build | Build |
| L | List Fleets | List All Fleets | List All Fleets | List All Fleets | List All Fleets | List All Fleets |
| G | | | Organize | Organize | | |
| R | Review Battle | Review Battle | Review Battle | Review Battle | Review Battle | |
| F | Fix Spending | Fix Spending | Fix Spending | | Fix Spending | |
| D | | | Dip Into Savings | Dip Into Savings | | Dip Into Savings |
| A | | | Abandon Planet | Abandon Planet | | Abandon Planet |
| M | | | Send Message | Send Message | (Windows: Compare) | Send Message |
| Y | | | | Compare Players | Compare (DOS) | Compare Players |
| H | | | | Graph History | | Graph History |
| I | | | Hide Information | Hide Information | | Zoom In (Ctrl+I); Hide Information is Alt+I |
| J | | | | | | Zoom Out |
| 1 2 (3) | Tech / Report windows | the same | the same | Tech / Report / Chat | Alt+1 / Alt+2 | Ctrl+1 / 2 / 3 |
| = − | Zoom In / Out | the same | the same | the same | + / − (Windows Ctrl+= / Ctrl+−) | |
| / | | | | | Ctrl+/ End Turn & Switch Players (Windows) | |

The Mac menus' "End Turn & Switch Players" carries a key glyph the extraction doesn't show; the Amiga's right-Amiga keys and 5.0.5's are
not listed here (not extracted yet).

## Adding Shift to ⌘ / Ctrl: what each would run into

From the browsers' and systems' documented defaults (Chrome, Firefox, Safari; macOS, Windows, Linux), not yet tried key by key in each
browser. ✗ = the browser or the system acts first and a page cannot stop it; ⚠ = a page can take it while the game has the focus, but it
takes a browser feature away; ✓ = free.

| ⌘⇧ / Ctrl+Shift + | Mac | Windows / Linux | What it is there |
|---|---|---|---|
| N | ✗ | ✗ | new private / incognito window |
| T | ✗ | ✗ | reopen the closed tab |
| W | ✗ | ✗ | close the window |
| Q | ✗ | ✗ | macOS: log out; Chrome on Windows / Linux: quit |
| P | ✗ in Firefox | ✗ in Firefox | new private window (Firefox) |
| 3 | ✗ | ✓ | macOS: screenshot of the screen (4 and 5 too) |
| / | ✗ | ✓ | macOS: the Help menu's search (⌘?) |
| = − | ⚠ | ⚠ | the browser's own zoom (⌘+ is ⌘⇧=) |
| R | ⚠ | ⚠ | reload, skipping the cache |
| I | ⚠ (Safari: mail the page) | ✗ Chrome / Firefox | the developer tools (Windows / Linux) |
| C | ⚠ | ⚠ | inspect an element |
| K | ✓ | ⚠ Firefox | Firefox's web console |
| B | ⚠ | ⚠ | bookmarks bar (Chrome), Library (Firefox) |
| O | ⚠ | ⚠ | bookmark manager (Chrome), Library (Firefox) |
| D | ⚠ | ⚠ | bookmark all tabs (Chrome), Reading List (Safari) |
| A | ⚠ | ⚠ | search the tabs (Chrome), add-ons (Firefox) |
| M | ⚠ | ⚠ | profiles (Chrome), responsive design (Firefox) |
| Y | ⚠ | ⚠ | downloads (Firefox); macOS's "Make Sticky" service |
| H | ⚠ | ⚠ | history (Firefox), Home (Safari) |
| G | ⚠ | ⚠ | find the previous match |
| L | ⚠ Safari | ✓ | the sidebar (Safari) |
| S | ✓ | ⚠ Firefox | Firefox's screenshot |
| F | ⚠ Chrome | ✓ | full screen / presentation (Chrome on the Mac) |
| Z | ⚠ | ⚠ | redo (only matters in a text field) |
| X V | ✓ | ✓ | (paste without style in a text field) |
| 1 2 | ✓ | ✓ | |
| J | ✓ | ⚠ Chrome | downloads (Chrome on Windows / Linux) |

So with ⌘⇧ / Ctrl+Shift the most-used commands are the ones lost: New (N), End Turn (T), Close (W), Quit (Q), and on the Mac Chat (3)
and the Mac zooms fight the browser's.

## Shift + the letter alone

No browser or system takes Shift + a letter or a digit: every key above would work, End Turn (Shift+T) included, in every browser. The only
care: not while the focus is in a text field (Send Message's text, Name a Star, the New Game form), where Shift+T is a capital T. The
skin's menus would show "⇧T" (Mac) / "Shift+T" (Windows) beside each item, in place of the original key, so the menus stay honest; with
modern conveniences off as well as on, since the keys are the originals' own.

Recommendation: Shift + the letter for every version, the originals' letters as above; also take ⌘⇧ / Ctrl+Shift where it is free
(✓ above) for people whose fingers remember the chord.
