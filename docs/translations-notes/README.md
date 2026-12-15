# Translating the long English texts

`docs/translations.md`, "What stays English", lists the long documents the remake
leaves in English. This folder is the work of translating them, one language at a time,
as drop-in files. **Done: French, German, Spanish and Turkish (notes and all four manuals each).** The translation notice is built (9 Dec 2026). Next: the Turkish suffix patches (HANDOFF); a native
reader for any language.

## What is translated

| Text | Where it comes from | Where it shows |
| --- | --- | --- |
| Version notes | `js/version-notes.js` (`HOVERSIONS`: intro, quirks, differs, missing, changes, Delta Tao's change lists and their source line) | Ho menu, About this version |
| Patch notes | each ruleset's `rs.fixes` (title and text) | Ho menu, Patch notes |
| Two suffix lines | `ui.js`, after a quirk the patch fixes | About this version |

361 source lines (290 + 65 unique, plus Delta Tao's headings) and the two suffixes: 363 rows.
Lines repeated across versions are one row.

## How a language is added

1. `node docs/translations-notes/work/extract-notes.js` and `extract-fixes.js` (run from
   the repo root, after the temp paths in them are set) list the source lines;
   `work/source-lines.json` is the list this French was made from, with a number per line.
2. Translate into `work/<code>-N.tsv`, one `number<TAB>translation` per line.
3. `python3 work/build.py <code>` checks every line is there and its `%s`/`%d` fillings
   match, and writes the rows; `python3 work/assemble.py <code>` writes
   `js/ui-text-notes-<code>.js` (add the language's header text to `assemble.py` first).
4. `node tools/notes-check.js --lang=<code>`.

The numbers in `source-lines.json` are only as good as the notes were when it was made:
the checker, not the numbers, is what catches drift.

## Voice and words

As `docs/translations.md`: French "vous"; German "Sie"; Turkish "sen"; Spanish "tú". A word
an official translation has is used (1.2F's French lists, the iOS game's French and Turkish,
the German DOS 2.0, the Spanish glossary); the rest is the remake's own. Typography follows
the existing rows: a plain space before `: ; ? !` in French, curly quotes and apostrophes,
numbers with a plain space ("2 147 483 $"), the game's own "$12.345M" kept.

### French glossary used

| English | French | Source |
| --- | --- | --- |
| ship, fleet, star | vaisseau, flotte, étoile | iOS, 1.2F |
| Scout, Colony Ship | Éclaireur, Transport | iOS, 1.2F classes |
| Fighter, Dreadnought | Croiseur, Épouvante | iOS, 1.2F classes |
| Tanker, Biological, Decoy | Tanker, Biologique, Leurre | iOS |
| Range, Weapons, Shields, Mini, Radical | Distance, Armes, Boucliers, Miniaturisation, Radicaux | iOS |
| Evacuate, Abandon | Évacuer, Abandonner | iOS, 1.2F |
| scrap | recycler | 1.2F |
| Savings, Ship Savings | Épargne, Épargne des vaisseaux | iOS ("argent des vaisseaux") |
| Hall of Fame / Shame | Panthéon / Mur de la honte | ui-text.js |
| End Turn | Fin Tour | 1.2F |
| Organize Fleets | Organiser Flottes (and Organiser Vaisseaux, the Windows name) | ui-text.js; the second is mine |
| master points | master points / Master Points | ui-text.js |
| meteor shower | pluie de météores | 1.2F |

### Choices worth checking (nobody has read the French as a native)

- **Design** (a ship design) is "modèle": my word, no official one found.
- **"Let 'em die"** (DOS 2.0's warning for a colony left unfunded) is "Laissons-les mourir": mine.
  No official French has it.
- **The Hope joke** quotes the iOS French line ("Voulez-vous vraiment laisser tomber ? Tout n'est pas
  encore perdu…", hyphen added). The Dante pun doesn't carry in French; the official line doesn't try.
- **"Loser"** is "Perdant" (as the French menus show it).
- **Tech names in the notes** ("Pile à Fusion", "Réservoirs Supplémentaires") are iOS's.
- **"Carbonized"** (Delta Tao's pun) became "est passé à Carbon".
- The Delta Tao source line names the manual chapter “Changes From Previous Versions” in its English title, with “(en anglais)”.

## The manuals in French (done)

All four manuals the game links are translated: **5.0.5** (561 text runs, 33 pages), **4.0.5** (565 runs, 72 pages),
**3.0.1** (519 runs, 35 pages) and **2.0-dos** (403 runs, 28 pages), as `assets/manuals/<folder>-fr/`.
`assets/manuals/2.0-windows/` is linked from nowhere and was left out. The DOS 2.0 PDF and the scanned 3.0 PDF are not
translated (pictures of paper).

How: `tools/manuals/translate/manualtr.py` reads a manual's pages, finds each run of words between block tags, and swaps
each tag inside a run for a marker (`{a1}...{/a1}`, `{img2/}`); a translator keeps the markers and the rebuild puts the
tags back. Every run of the English is in `docs/translations-notes/manuals/<folder>/segments.json` (numbered); the French
is `fr-*.tsv` beside it (`number TAB French`). Pictures and the stylesheet are *linked* from the English folder, not copied,
and each French page ends with a line saying it is the remake's translation, linking its English page.

    python3 tools/manuals/translate/manualtr.py extract 5.0.5          # numbers the runs
    python3 tools/manuals/translate/manualtr.py build 5.0.5 fr         # checks every run + marker, writes 5.0.5-fr/
    python3 tools/manuals/translate/manualtr.py build 5.0.5 fr --check # same, written to /tmp instead

`build` refuses a missing run, a run for no number, or a translation whose markers differ from the English's. If a manual's
English pages change, `extract` gives new numbers: re-number the tables (or ask what changed, `build` names what is missing).
Before translating anything, every page of all four manuals was rebuilt with "translation = English" and compared with the
original (text, tags, links, pictures): 168 pages, no difference.

**Text the manuals share was translated once.** The 5.0.5 manual first; the later manuals reuse its French, and the French
notes', wherever the English is the same (about 40% of the 3.0.1 manual), with the markers re-placed by script and every
reused run checked by the same marker test. Where the English differed slightly, the closest French was adapted by hand.

### French choices in the manuals (nobody has read them as a native)

- Menu and window names are the game's own French (`js/ui-text.js`): "Galaxie", "Vaisseaux", "Fenêtre", "Organiser flottes…",
  "Corriger les dépenses", "Puiser dans l’épargne…", "Panthéon", "Mur de la honte". Ones the game does not have (the DOS 2.0 menus
  such as "Toujours revoir les batailles", or "Créer un nouveau type de vaisseau") are my wording of the English.
- Ship classes as in the notes: Transport, Éclaireur, Croiseur, Épouvante, Tanker, Biologique, Leurre; Distance, Vitesse, Armes,
  Boucliers, Mini(aturisation), Radicaux; "Épargne (des vaisseaux)".
- Book and game titles keep their English name; the book titles have a French title in brackets (Winnie l’Ourson, Calvin et Hobbes).
- A US phone number or an AOL / CompuServe / GEnie line (4.0.5 customer support) is translated as it stands: 1996 information.
- The glossary of the 4.0.5 help is typeset line by line in the original; the French keeps its lines (broken at a natural place),
  and its terms stay in the English alphabetical order, not French's.
- The 5.0.5 "Custom Galaxies" page has a stray `|` after a quotation mark (a Word-export leftover); dropped. The English
  "Ouput" typo in the same page is just "Avant-poste" in French.
- Screenshots and the cover scans show English menus; nothing can be done about those.

## German (done: the version notes and patch notes)

`js/ui-text-notes-de.js`: the same 363 rows as the French, in German: "Sie", the German DOS 2.0's words where it has them,
the remake's German (`js/lang-remake.js`) for the rest, the game's own German menu names ("Ausgaben anpassen", "Flotten ordnen",
"Ersparnisse anzapfen", "Ruhmeshalle", "Halle der Schande", "Meisterpunkte"), the classes (Späher, Kampfschiff, Kolonieschiff,
Schlachtschiff, Tanker, Bioschiff, Täuschschiff), „ “ quotes and numbers as "1.234". `node tools/notes-check.js` checks it.
Seen in a real German game (About this version and Patch notes, 4.0.5 with the patch on): all German, no English line.

German choices nobody has read as a native: **"Sollen sie doch sterben"** for DOS 2.0's "Let 'em die" warning (the German DOS has no line
for it, so it is mine); **"Terraformen / Abbauen"** for the Terraform and Mine bars (the game's own labels are the abbreviations
"Terra." and "Met."); **"Schiffsersparnisse"** for Ship Savings; "Radikaltech" after the remake's Reichweitentech, Tempotech, ...; the
Delta Tao change lists are the remake's translation of their English and the window says so ("auf Englisch").

## The German manuals: all four translated

| Manual | Runs | German | Pages built |
| --- | --- | --- | --- |
| 5.0.5 | 561 | 561 | **not yet** (English pages not in the zip this was done from) |
| 4.0.5 | 565 | 565 | **not yet** (same reason) |
| 3.0.1 | 519 | 519 | `assets/manuals/3.0.1-de/`: 35 pages, 0 broken links (English has 0 too) |
| 2.0-dos | 403 | 403 | `assets/manuals/2.0-dos-de/`: 28 pages, 0 broken links |

Every table passes `helper-checkpart.py` (0 problems) and `manualtr.py build <folder> de` (every run and marker accepted).
**For 5.0.5 and 4.0.5 run the build in the repo**, where the English pages are:

    python3 tools/manuals/translate/manualtr.py build 5.0.5 de
    python3 tools/manuals/translate/manualtr.py build 4.0.5 de
    python3 tools/manuals/translate/helper-linkcheck.py 5.0.5-de      # expect the English 5.0.5's Word-export leftovers only
    python3 tools/manuals/translate/helper-linkcheck.py 4.0.5-de

As was done for the French, rebuild with "translation = English" first if you want proof that nothing but the text differs; that
check was not possible here. The pages that were built (3.0.1-de, 2.0-dos-de) were built from the English pages in this archive.

How the tables came about: `5.0.5/de-0.tsv` (45 runs seeded from the German notes) plus `de-1` to `de-6` by hand; the other three
got the text they share with 5.0.5 reused first (exact matches 35 / 48 / 23 for 4.0.5 / 3.0.1 / 2.0-dos, then markers re-placed by
script 41 / 101 / 36) and the rest by hand (`4.0.5/de-1..4`, `3.0.1/de-1..3`, `2.0-dos/de-1..4`).

Two things that differ from the instructions this README had before:

- **`helper-autoreuse.py` and `helper-autoreuse2.py` wrote `fr-0c.tsv` / `fr-0d.tsv` whatever `LANG_CODE` was.** Run for German as the
  old instructions said, they would have overwritten the French reuse tables of 3.0.1 and 2.0-dos with German, and for 4.0.5
  made a German `fr-0c.tsv` that stops the French build ("translated twice"). They are fixed (version 1.0.1: the file is now
  `<LANG_CODE>-0c.tsv` / `-0d.tsv`) and were run only after that; every `fr-*.tsv` was checked unchanged afterwards (md5).
- **The `de-0.tsv` seed tables in the zip were empty** (0 bytes) although this README said they held 66 runs. They were re-seeded
  with `helper-seedde.py` from the German notes: 46 runs (45 in 5.0.5, 1 in 3.0.1). The 20 the old count included came from the hover
  help (`js/ui-text-help.js`), which was not in the zip; they were translated by hand with the rest. **Do not re-run
  `helper-seedde.py` now**: it skips every id any `de-*.tsv` has and then overwrites `de-0.tsv` with only the rest, which would
  delete the 46.

### German choices in the manuals (nobody has read them as a native)

The game's own German menu text (`js/ui-text.js`, `js/lang-remake.js`) was **not in the zip**, so the names below are
mine except where the German notes already used one ("Ausgaben anpassen", "Flotten ordnen", "Ruhmeshalle", "Räumen",
"Galaxis erstellen", "Verlaufsdiagramm", "Funkspruch" ...). **Compare them with the game's strings before building the other
manuals**, and fix 5.0.5's rows to match if they differ:

- Menus and items: Einstellungen…, Kämpfe ansehen, Kampf bei Proxima ansehen, Ereignismeldungen anzeigen, Aber nur die wichtigsten,
  Geschwindigkeit der Kampfansicht, Stapel schießen gemeinsam, Vollanimierte Kämpfe, Jeden Zug automatisch sichern, Chat-Stichwörter
  vertonen, Automatisch spielen…, Schiffe bauen…, Schiffe bauen/entwerfen…, Aktuelle Flotte auflösen, Schiffstypen verschrotten,
  Alle Flotten auflisten…, Zur Flotte, Alle erforschten Sterne auflisten…, Zum Stern, Hineinzoomen, Herauszoomen, Info anzeigen,
  Neues Spiel, Erstellen; menus Ablage (the Mac's German "File"; the Windows manuals would say "Datei"), Galaxie, Schiffe, Fenster, Optionen.
- Create Galaxy options: Heimatsystem des Spielers / des Computers, Anzahl der Computerspieler, Computer-IQ, Computer als beste
  Freunde, Galaxieform / -größe / -dichte, Jahre pro Zug; values Normal, Reichlich (Abundant), Blühend (Thriving), Außenposten
  (Outpost), Dumm / Schlau, Riesig (Humongous), Ring, Haufen, Spirale, Zufall, Gitter, Sechseck.
- Mac German words: Einblendmenü (popup menu), Wahltaste (option key), Befehlstaste (command key), Systemordner, Startvolume;
  "Schieberegler" for what the English calls scroll bars where they are sliders.
- Game terms as in the notes: Späher, Kampfschiff, Kolonieschiff, Schlachtschiff, Tanker, Bioschiff, Reichweite, Tempo, Waffen, Schilde,
  Miniaturisierung, Radikaltech, (Schiffs-)Ersparnisse, Meisterpunkte. "Technik" for tech ("Waffentechnik", "Technikausgaben").
- Money: "10.000 $", "15 %", "6 Billionen $" (a US trillion is a German Billion), decimals with a comma ("1,46 G"), "72°" as it is.
- Per manual: **5.0.5 and 3.0.1 are the Mac manuals** (menu "Ablage", Befehlstaste, Wahltaste); **4.0.5 and DOS 2.0 use "Datei"**
  and "Strg" where the English says File and Ctrl (the DOS 2.0 text is a dump of the Mac manual and says "Mac" and "System 7" in
  places; those stay). "Abandon" is **"verlassen"** in 4.0.5 and 3.0.1 and **"räumen"** in 5.0.5 (as the notes' HANDOFF says).
- 3.0.1 and DOS 2.0 name the Create Galaxy options "Map Style" and "Computer Skill": **"Kartenstil"** and **"Computerstärke"**
  (4.0.5: "Galaxiestil", "Computerintelligenz"; 5.0.5: "Galaxieform", "Computer-IQ"). Computer players are "dumm" / "schlau".
- "Sending Messages" is **"Funksprüche senden"** and the dialog "Funkspruch senden…" (the notes' word); "Master Points" **"Meisterpunkte"**;
  "Fix Spending" **"Ausgaben anpassen"**, "Dip Into Savings" **"Ersparnisse anzapfen"** (the game's own); 4.0.5's "Group Shoot Together" is
  **"Gruppen schießen gemeinsam"** and 5.0.5's "Piles Shoot Together" **"Stapel schießen gemeinsam"** (as written in each English).
- The printed 3.0.1 page references ("on page 41") became "auf Seite 41" / "(S. 41)" and still point at the printed manual's pages.
- The legal text of the 4.0.5 help says it may not be translated without consent; it is translated faithfully, and the page's own
  footer says the German is the remake's unofficial translation (as the French).
- **"Game Host"** is "Spielgastgeber" (mine); **"Bonehead"** is "Volltrottel"; **"Strip-Mine"** is "Raubbau"; the manual's address, phone
  and e-mail lines stay as they are.
- Book titles keep the English with a German title in brackets. "Das Tao von Pu dem Bären" and "Der Macintosh-Weg" are my wording.
  **"Sie belieben wohl zu scherzen, Mr. Feynman!"** is the German edition's title as I remember it, not checked.
- The spoken sound lines ("Hyaa!", "Whoa!", "Check this out!") stay English; they are what the game says aloud.
- The glossary keeps the English alphabetical order (as the French did), not German's.
- The stray `|` after a quotation mark in the 5.0.5 "Custom Galaxies" page is dropped, and the English typo "Ouput" is just
  "Außenposten" (as in the French).

### Folded and finished (Professor Pamplemousse, after Admiral Apfelstrudel)

- **5.0.5-de and 4.0.5-de are built** (the German Claudling had the tables but not the English pages to build from); all four German
  folders pass the link check (5.0.5's 34 Word leftovers are the English's own) and match a fresh build.
- **The manuals' menu and window names now match the game's German** (`js/ui-text.js`): 51 names changed inside their markers, e.g.
  "Galaxie" → "Galaxis" (the menu), "Ablage" → "Datei", "Automatisch spielen" → "Autospiel", "Herauszoomen" → "Verkleinern",
  "Spieler vergleichen" → "Spielervergleich". Left on purpose: four chapter titles and one ordinary word ("feindlich"). The French
  manuals already matched (143 of 143). The check: `/tmp/uiaudit.py`-style, now `tools/manuals/translate/helper-uiaudit.py <code>`.
- **Wired:** step 3 of the integration page now gives every version's Help entry `en`, `fr` and `de` in one edit (the old step 3b is
  folded in); tested in Chromium for 7 versions in German, French and English.


## Spanish (done: the notes and all four manuals)

**Notes:** `js/ui-text-notes-es.js`, the same 363 rows, Spanish in the last column (`[English, null, null, null, Spanish]`; the other three files
put theirs earlier, and `work/assemble.py` now writes the right column order in its header comment). Voice and words as `docs/translations.md`,
"Spanish glossary" ("tú"; Explorador, Caza, Nave colonia, Acorazado, Cisterna, Bionaves, Señuelo; Alcance, Velocidad, Armas, Escudos,
Miniaturización, Radical; "Ahorros de naves"; abandonar (3.0.1, 4.0.5) / evacuar (5.0.5); desguazar; lluvia de meteoritos), the game's own menu words
(`js/ui-text.js`: "Corregir los gastos", "Tirar de los ahorros", "Organizar flotas", "Salón de la Fama", "Salón de la Vergüenza", "puntos
maestros"), the tech names from `js/lang-remake.js` ("Pila de fusión", "Llenar el depósito"), curly quotes “ ”, numbers "1.234", money as
"$2.147.483" and "$12.345M" (the dollar sign first, as the game's panels have it), percentages without a space ("15%"), a trillion as "billón".
`node tools/notes-check.js --lang=es` passes.

**Manuals:** tables `manuals/<folder>/es-*.tsv` (561 / 565 / 519 / 403 runs, 0 problems from `helper-checkpart.py`, every run and marker accepted by
`manualtr.py build <folder> es`); built to `assets/manuals/<folder>-es/` (33 / 72 / 35 / 28 pages), `lang="es"`, 0 broken links except the 34 Word-export
leftovers 5.0.5's English has too. 5.0.5 was translated first by hand; the later manuals got `helper-seedde.py es` (66 runs from the Spanish notes and
the hover help: **do not re-run it**, it would overwrite `es-0.tsv`), `helper-autoreuse.py` (33 / 47 / 22 exact) and `helper-autoreuse2.py`
(35 / 99 / 34 with markers re-placed), then the rest by hand. `LANG_CODE=es` must be set for the two autoreuse helpers. `helper-uiaudit.py es`:
142 of 143 menu and window names match the game; the one left is a chapter title ("The Bar Charts" is "Los gráficos de barras", the game's tooltip
word is "Las barras"). **Not seen in a game or a browser.**

### Spanish choices (nobody has read them as a native)

- **Menus and windows** are the game's own Spanish (Archivo, Galaxia, Naves, Ventana, Opciones; Preferencias…, Revisar las batallas, Juego automático…,
  Dar dinero/metal…, Evacuar, Desguazar la flota actual, Frecuencia de consulta). Where the game has no Spanish (4.0.5's "Group Shoot Together" is
  "Los grupos disparan juntos", 5.0.5's "Piles Shoot Together" is "Las pilas disparan juntas", "Show Info" is "Mostrar información", DOS 2.0's
  "Always Review Battles" is "Revisar siempre las batallas", "Create New Ship Type" is "Crear un nuevo tipo de nave") the wording is mine.
- **The song.** 5.0.5 runs 316–317 (only that manual has them) quote a Clash song. Jake's call: the song is sung in English and has no translation, so both runs stay **in English, exactly as the manual has them** (copied from `segments.json`).
  **This is the rule for every language**, not only Spanish: covers of the song in French, German and Turkish are sung in English too. The French and German
  tables (`5.0.5/fr-3.tsv`, `de-3.tsv`) had translated it; they now hold the English, and `5.0.5-fr/` and `5.0.5-de/` were rebuilt (only `installing.html` changed).
  **Except the last sentence of run 317**, "Or is it the other way around?": Delta Tao's own aside, not a lyric (they swapped the song's stay and go),
  so it is translated in every language (Jake's call): "Ou est-ce l’inverse ?", "Oder war es umgekehrt?", "¿O es al revés?"; Turkish "Yoksa tam tersi mi?".
- **Book titles** keep the English with a Spanish title in brackets (parentheses): "El Tao de Pooh", "Calvin y Hobbes", "El camino Macintosh" (mine),
  **"¿Está usted de broma, Sr. Feynman? Aventuras de un curioso personaje"** (the Spanish edition's title, given by Jake). Game and product titles stay English.
- **"Let 'em die"** is "¡Que se mueran!", the game's own help text's word; **"carbonizado"** (Delta Tao's "Carbonized") is mine.
- **Spoken lines** ("Hyahh!", "Whoa!", "Check this out!") stay English; **"Ho! Down"** (the player gatherings) stays; **"Bonehead"** is "torpe".
- **Glossaries** keep the English alphabetical order, their terms translated (so "Aliado" sits where "Ally" did), as the French and German did; the
  4.0.5 glossary's lines are broken at a natural place, without hyphens.
- **Footer** of each page: "Traducción al español del remake, no oficial, del manual de Delta Tao."
- The stray `|` in 5.0.5's Custom Galaxies and its "Ouput" typo are fixed as in the French and German ("Puesto avanzado"); 5.0.5's "…even a 3rd
  of his life" keeps its empty `{sup2}` marker like theirs; a truncated heading in 4.0.5 ("…hasta el pun") is kept truncated like the English's.

### Gemini's review of the Spanish (Paşa Pişmaniye applied it)

Jake ran `review-es-spanish.html` past Gemini, which found the Spanish accurate and natural and flagged seven things, all accepted:
“acabar algo distinto” → “terminar de forma algo distinta”; replays kept “para” → “de” the last 60 battles; “cuyo Siguiente es” → “cuyo botón
Siguiente equivale a”; “gratuitos” → **“superfluos”** (Delta Tao's “gratuitous graphics”: a false friend); “juega entre plataformas” →
“permite jugar entre plataformas”; **“y hicimos” → “e hicimos”** (y → e before an i sound); “diez mensajes atrás dejó atrás por casualidad” →
“diez mensajes antes dejó en memoria por casualidad”. Gemini named one row for each; the same wording stood in 15 notes rows (the versions
share sentences) and in 4 manual runs (5.0.5 #66 and #72, 4.0.5 #479, 3.0.1 #95), and all were changed. `js/ui-text-notes-es.js` is 1.0.1;
`5.0.5-es/changes.html`, `4.0.5-es/spaceward-ho-changes-from-2-0-to-3-0.html` and `3.0.1-es/changes-from-version-2-to-3.html` were rebuilt
(nothing else differs). `work/assemble.py` is 1.1.0 (per-language versions; proved first to rebuild the Spanish and Turkish files byte for
byte from the old tables). Spanish is the first language whose Gemini pass is done: its notice flag can read “reviewed”.

### Gemini's review of the German (Paşa Pişmaniye applied it)

Gemini judged the German a natural, professional localization and flagged seven things. **Six accepted:** the Ed/Edward renaming row reworded
so “dessen” is no longer ambiguous; “einmal von dreien” → “in einem von drei Fällen” (2 rows); **“erwärmen oder kühlen sich … ab”** (a real
error: only “abkühlen” takes ab-) → “weichen … durch Erwärmung oder Abkühlung … ab”; 5.0.5's “den Mixer betatschen” → “streicheln” (betatschen
reads as groping); “kunterbunt” → “kreuz und quer” for higgledy-piggledy (4 manuals); 5.0.5 #191's verbless ending → “sie beginnen … und
verlaufen nach unten”. **One declined:** 4.0.5 #56 is not cut off; the table and the review page both have the whole paragraph (Gemini's
own input was probably truncated). `js/ui-text-notes-de.js` is 1.0.1 (its header comment now gives the right column order, which the old one
had wrong); rebuilt pages: `5.0.5-de/bonehead.html`, `custom.html`, `exploring.html`, `4.0.5-de/galaxy-style.html`,
`3.0.1-de/custom-galaxies.html`, `2.0-dos-de/custom-galaxies.html`. German's notice flag can read “reviewed”.

### Gemini's review of the French (Paşa Pişmaniye applied it)

Gemini found the French excellent and flagged five things. **Four accepted:** “parfaitement gratuits” → “purement superflus” (the same
false friend as the Spanish; 4 places); “qui se joue entre plateformes avec” → “qui est compatible multiplateforme avec” (2 rows);
“le jeu a un message” → “le jeu prévoit un message” (2 rows); “cette / une pratique liste” → “liste pratique” (3 places). **One declined:**
notes-40's “Voulez-vous vraiment laisser tomber ? Tout n’est pas encore perdu…” loses the Hope pun, as Gemini says, but it is the iOS game's
official French line (`js/lang-data.js`), quoted because it is what a French player sees; the remake keeps official lines as they shipped.
`helper-reviewpage.py` is 1.0.1: its brief now says so for French, German and Turkish, so later passes don't flag official quotations.
`js/ui-text-notes-fr.js` is 1.0.1 (6 rows; its header's column comment corrected, as the German's); rebuilt pages: `5.0.5-fr/changes.html`,
`4.0.5-fr/spaceward-ho-additions-from-3-0-to-4-0.html`, `4.0.5-fr/spaceward-ho-changes-from-2-0-to-3-0.html`,
`3.0.1-fr/changes-from-version-2-to-3.html`. French's notice flag can read “reviewed”.

## Turkish (Kaptan Kadayıf: the notes and the 5.0.5 manual; Paşa Pişmaniye: the other three manuals)

**Notes:** `js/ui-text-notes-tr.js`, 363 rows, Turkish in the fourth column. **5.0.5 manual:** `manuals/5.0.5/tr-*.tsv`, built to
`assets/manuals/5.0.5-tr/`; footer “Delta Tao kılavuzunun yeniden yapım tarafından yapılmış, resmî olmayan Türkçe çevirisi. İngilizce sayfa.”

Voice and words: “sen”; the game's Turkish wherever it has a word (`js/ui-text.js`, `js/lang-data.js`'s iOS strings, `js/lang-remake.js`),
spelled as the game spells it: İzci, Savaş / Savaşcılar (Fighter), Koloni Gemisi, Aba (Dreadnought), Tanker, Biyolojik, Tuzak, Uydu;
Menzil, Hız, Silâhlar, Kalkanlar, Mini / Minyatürleştirme, Radikal; Metâl; Birikim (Savings); **Gemi Tasarrufu** (Ship Savings, the remake's
own word in `lang-remake.js`, not iOS's “gemi parası”); Sıran Bitti; Filoları Hazırla; Harcamaları Düzelt; Birikimden Harca; Tahliye Et;
Şeref Listesi / Utanç Listesi; usta puanı; hurdaya çıkarmak; meteor yağmuru; hiperuzay; turn = **sıra**; the tech names iOS's
(“Tankların depolarını dolduruyor”, “Fuziyon Yığılımı”).

Typography: curly quotes “ ”; numbers “1.234” and decimals “1,46 G”; money “$7.500” (the dollar first, as the game shows it), or written
out where a suffix would follow it (“2.147.483 dolardan fazla”); percentages “%15”; in prose **a suffix after a name or number takes the
apostrophe and agrees with it** (3.0.1’in, 4.0.5’te, Mac’te, Vega’ya): correct Turkish. Text quoted from the game is quoted as the game
shows it (iOS's own lines with their glued suffixes: “…yi gerçekten boşaltmak istiyor musun?”).

Choices nobody has read as a native (Turkish is where a second pair of eyes helps most):

- **Mine, no official word:** Terk Et (3.0.1 / 4.0.5's Abandon), Gemileri Hazırla (Organize Ships), Grafik Geçmişi (Graph History),
  “Bırak ölsünler” (Let 'em die), Kalın Kafalılar İçin Talimatlar (Bonehead Directions), Oyun Sahibi (Game Host), Gemi Yap/Tasarla
  (Build/Design Ships), Filoya Git (Go to Fleet), Yığınlar Birlikte Ateş Eder (Piles Shoot Together), Bilgiyi Göster (Show Info, iOS's
  string), “derin / karmaşık” for the why page's “complex / complicated” (Turkish has no such pair).
- **The Hope joke** (notes row 39) quotes iOS's own Turkish line, whose pun works through “ümidini”.
- **Book titles** keep the English with a Turkish title in brackets: “Pooh’un Tao’su”, “Calvin ve Hobbes”, “Macintosh Yolu” (mine), and
  **“Eminim Şaka Yapıyorsunuz Bay Feynman!”** (the Turkish edition's title as I remember it: not checked).
- English kept: spoken lines (“Hyaa!”, “Hyahh!”, “Whoa!”, “Check this out!”), game and product titles, the address, UI labels quoted from
  versions with no Turkish (“Need more MPs”, “Exit Spaceward Ho?”), the song's lyric.
- The 5.0.5 English's doubled “See {See Preferences}” (runs 362, 364) is a single “Bkz. Tercihler”, as the Spanish did; its “3{sup}rd{/sup}”
  of a life is “üçte biri” with the empty marker kept; the stray `|` and “Ouput” in Custom Galaxies are fixed as in the other languages.
- The glossary keeps the English alphabetical order, as the others did.

### The Turkish 4.0.5, 3.0.1 and DOS 2.0 manuals (Paşa Pişmaniye)

Tables `manuals/<folder>/tr-*.tsv`: 565 / 519 / 403 runs, built to `assets/manuals/<folder>-tr/` (72 / 35 / 28 pages). Same voice, glossary and
typography as the 5.0.5 Turkish above; where a sentence recurs across the manuals the earlier Turkish was reused (by the helpers, or by hand
where the English differed a little) so the four read as one translation. Choices worth a native's eye:

- **Abandon is “Terk Et”** in 4.0.5 and 3.0.1 (as Kaptan Kadayıf ruled); **Ship Savings “Gemi Tasarrufu”**; Fighter “Savaşcı” (iOS's spelling).
- **Menus as the game shows them** (`js/ui-text.js`): Pencere, Galaksi, Gemiler, Seçenekler, Dosya; Gemi Yap, Gemi Yap/Tasarla, Filoları Hazırla
  (and Gemileri Hazırla for 4.0.5's Organize Ships), Filoyu Parçala / Filoyu Parçalama, Hepsini hurdaya çıkar, Bu tipi hurdaya çıkar, Para/Metâl
  Ver, Birikimden Harca, Harcamaları Düzelt, Oyuncuları Karşılaştır, Keşfedilen Tüm Yıldızları Listele, Filoların Listesini Yap, Yıldıza Git,
  Yakınlaştır / Uzaklaştır, Bilgiyi Göster, Olay mesajlarını göster, Ama Yalnızca En Önemlileri, Muharebeleri Gözden Geçir, Bildirilen savaşları
  gözden geçir, Tam Canlandırılmış Savaşlar, Sırayı Bitir ve Oyuncu Değiştir, Galaksi Yarat / Yarat, Şeref Listesi / Utanç Listesi, usta puanı.
- **Mine, the game has no Turkish for them:** Olay Savaşlarını Gözden Geçir (4.0.5's Review Event Battles), Savaş Hızını Ayarla / Yoklama Süresini
  Ayarla (the headings; the game's items are “Savaş Hızı…” / “Yoklama Süresi…”), Gruplar Birlikte Ateş Eder, Filo Rotalarını Göster, Gezegen
  Listesini Kendiliğinden Sırala, Becerileri Göster, Herkes Hazır, İstatistikler, Sıra Güncellemesini Zorla, Sıraları Ben Güncellerim, Savaşları
  Her Zaman Gözden Geçir, Fazla Harcama Uyarıları Ver, Yeni Gemi Tipi Yarat, Gemi Tasarımı, Gemi Tiplerini Listele, Gemi Tipini Hurdaya Çıkar,
  Tipi Hurdaya Çıkarma; the Auto Play choices “Her sıra beni bitti say”, “İlginç bir şey olana dek beni bitti say”, “Sıralarımı kendim oynayacağım”;
  “Doğrusal” / “Logaritmik” for the Linear / Log button; Harita Tarzı and Bilgisayar Becerisi (3.0.1 / DOS's Map Style, Computer Skill: the game's
  rows), Galaksinin Tarzı and Bilgisayar Zekâsı (4.0.5's).
- **`helper-uiaudit.py tr` differences left on purpose (9):** five chapter titles (“Teknolojiyi Geliştirmek”, “Gezegenler Nasıl
  Kolonileştirilir”, “Gemileri Hareket Ettirmek”, “Gezegen Bilgileri”, “Çubuk Grafikler”, as the 5.0.5 Turkish has them; the game's rows are its
  tooltip words); “List All Fleets” is “Filoların Listesini Yap” (the game's Title Case menu row; the audit picks the lower-case row's “Tüm
  filoları listele”); 4.0.5's “Have computer play for me” is “Bilgisayar benim için oynasın” (the remake's row, not iOS's “Computer Benim İçin
  Oynasın”, which is the 5.0.5 / iOS window's English); “Surrender To…” is the menu item “Teslim Ol…”, not the dialog's “Kime teslim ol”.
- **Mac keys:** Komut-Option-T (“Komut” as the 5.0.5 Turkish); page references “41. sayfa”, contents “(s. 41)”. Prices in prose are written out
  where a suffix follows (“15 dolarlık”), else “$10.000”. A degree after 72 takes no suffix (“sıcaklığı 72° değerine yaklaşır”).
- **Truncated heading kept truncated:** 4.0.5's “…grown to the poin” is “Bu, halkının kendini geçindirebilecek nok”, matching the full sentence's
  Turkish on the same page.
- **Kept as they stand:** titles of games and books (with a Turkish title in brackets for the four books), 1990s phone numbers, addresses and
  online-service commands (‘Go to’, GAMEDPUB, M805;1), the WIN.INI line, file names (“Spaceward Ho! 4.0 Prefs”), the spoken “Hyahh!” / “Whoa!”,
  “Ho! Down”, the candidate names in 3.0.1's About (Corral the Stars…). The 3.0.1 survey's “Which games are turkeys?” is “tam bir fiyasko” (a
  Turkish “hindi” would be a joke on the language's own name). The legal text of the 4.0.5 help is translated faithfully, as in the other languages.

### Gemini's review of the Turkish (Paşa Pişmaniye applied it)

Gemini judged the Turkish natural and flagged twelve things. **Eleven accepted**, every copy changed (the manuals share sentences):
“her seviyeye bir önden başlamayla” → “ve her seviyeye bir avansla başlar”; “oyunun mesajı bulunan” → “oyunda mesajı olan” (2 rows); the
Dorothy row's dangling “artık bir İptal düğmesiyle” → “; bu satırın artık bir İptal düğmesi de var”; “iyilerin arasında ayırt etmek” →
“iyilerden ayırt etmek” (5.0.5, 3.0.1); “tarafsız olabilir/kalabilir (…)” → “olabilirsin/kalabilirsin” (5.0.5, 4.0.5); “silâh ikramiyesi” →
“silâh bonusu” (manual and notes); “doların başına” → “dolar başına” (four manuals); “noktalar uydu gibi” → “ay gibi” (uydu is also the
Satellite ship); “göz zararı” → “göz hasarı”; “üzerinde çizgi varsa” → “üzeri çiziliyse”; “Duh”, which was “Hıh” (scorn) in 5.0.5 and 3.0.1
and “Hadi ya!” (disbelief) in 4.0.5, is now **“Ne sandın.”** in all three (Gemini offered “Yani.”, “Tabii ki.” or “Ne sandın.”; the last is
the one that says “obviously” with the English's eye-roll). **One declined:** “Fuziyon” (notes-77, -332) is the iOS game's own spelling of
the tech name (`js/lang-data.js`), quoted as a Turkish player sees it; the remake keeps official lines as shipped (the Turkish patch's typo
fixes, HANDOFF “Decided by Jake”, are where “Füzyon” belongs). `js/ui-text-notes-tr.js` is 1.0.1 (5 rows); 8 pages of `5.0.5-tr/` and the
matching pages of the other three Turkish folders were rebuilt. Turkish's notice flag can read “reviewed”: **all four languages have now had
their Gemini pass.**

## What a new conversation needs

This zip holds **only the new files** (it is unzipped over the repo). A translator working from it alone is missing what it
translates *from* and *with*: the English manual pages (5.0.5, 4.0.5), `docs/translations.md` (the glossaries: Spanish "tú", Turkish
suffixes), `js/ui-text.js` and `js/lang-remake.js` (the game's own words, which the manuals must match), `js/version-notes.js` and the
rulesets (the notes' English). So a new conversation gets **both**: the full repo zip and this package, unzipped over it. That is
all it needs; no copies of repo files are kept in this folder (two copies of a file go stale).

## Not done yet

The Turkish suffix and typo patches (HANDOFF, “Decided by Jake”); the Full Hoedown items; a native reader for any language.

## Mac 1.0, Mac 2.0 and Windows 2.0 (14 Dec 2026)

The three manuals that had no translation: `manuals/1.0/`, `manuals/2.0-mac/`, `manuals/2.0-windows/` (`segments.json`, then per language `<code>-0c/0d/0e/0f.tsv`
reused word for word or nearly so from earlier manuals, and `<code>-1.tsv` written by hand), built to `assets/manuals/<folder>-<code>/`. House style as above
(vous / Sie / tú / sen, curly quotes, books keep their English title with a translation in brackets, menu names from `js/ui-text.js`). The Mac 1.0 menus are
Ships, Galaxy, Options, Windows (fr Vaisseaux, Galaxie, Options, Fenêtres; de Schiffe, Galaxis, Optionen, Fenster; es Naves, Galaxia, Opciones, Ventana;
tr Gemiler, Galaksi, Seçenekler, Pencere); the option names that 1.0 alone has (Always Review Battles, Graphic Battles, Scouts in New Fleets, Spend on New Stars,
Announce Events, Turn Always Done, Spending Warnings, Show Report Window) are the translator's own wording. **No native speaker and no Gemini pass yet**:
`helper-reviewpage-mac-win.py` makes the review pages (see the HANDOFF entry of this date). The Mac 2.0 English is OCR of Jake's scan.

### Gemini's review of the Turkish, 14 Dec 2026 (Mac 1.0, Mac 2.0, Windows 2.0)

Gemini read the whole 940-row file in one go (its findings run to the last row of each manual) and flagged about 45 rows. Each claim was checked against the tables;
**44 accepted, 4 declined.** Fixes are made in every manual that carried the same sentence (the earlier Turkish manuals too, so the same English still reads the same):
`muhalefet` → `rakipler` ("opposition"); `kayıtları düzeltmek` → `işin aslını anlatmak` ("set the record straight"); mining is `madencilik` (1.0 had `işletme`), strip mining
`Talan Etmek` (as 2.0 has it); `leziz` → `cazip`; `azılı` → `iflâh olmaz` (die-hard football coaches); `sürüler hâlinde` → `kitleler hâlinde` (7 manuals); `İnce Yazılar` → `Küçük Yazılar`
(the fine print); `Geri kalan zamanlarda` → `Diğer durumlarda`; `tek en önemli` → `en önemli tek`; `daha iyi bir çözünürlük` → `daha yüksek duyarlılık`; `usta oyuncu` → `ana oyuncu`; `bu kafayla` → `bu ruh hâliyle`;
`hangi gezegene bakıp uğraşacağını` → `... hangisiyle ilgileneceğini`; plus the one-off wording and suffix slips (1.0 `straforden`, `kolonisi`, `herife`, `yoksun olacak`, `görüntülenmesini zorlar`, and the rest).
`Oyunu oynamak` headings are now Title Case. **Declined:** (1) Gemini's suggestion to write `metal` for `metâl` (every earlier manual and the interface use `metâl`); (2) `1.0 #24` ("ne kadar küçük olabileceğine bak": its fix changes the meaning;
the sentence is in four manuals); (3) the `madenin` of the older DOS and 4.0.5 manuals (only `2.0-mac #345`, which is new, was changed to `metâl`); (4) `2.0-mac #158` and `#162` were taken, but only to match the headings.
**A bug of mine it led to:** `2.0-mac #197` (the Range 6 glossary line) was copied from the DOS manual's table, whose English says "go out 5"; the Mac 2.0 English says "go out 6". Near-identical reuse had let one digit through in all four languages;
fixed in all four (`-0f` tables). A script then compared the digits of every English run with its translation in all three manuals and four languages: no other mismatch. Rebuilt: `1.0`, `2.0-dos`, `2.0-dos-printed`, `2.0-mac`, `2.0-windows`, `3.0.1`, `4.0.5`, `5.0.5` in Turkish and `2.0-mac` in French, German and Spanish.
The older Turkish tables still have straight apostrophes in 15 rows that `helper-checkpart.py` flags (`2.0-dos-printed`, `2.0-dos`); not touched.

### Gemini's review of the Spanish, 14 Dec 2026 (Mac 1.0, Mac 2.0, Windows 2.0)

About 40 rows flagged; each claim checked against the tables. **34 accepted, 6 declined or changed.** Fixes made in every manual carrying the same sentence
(`doble la esquina de la rentabilidad` → `empiece a ser rentable`, 6 manuals; `los días de lluvia` → `las vacas flacas`; `matado` → `acabado con` (colonies); `mejor resolución` → `mayor precisión`; `convertirá a` → `en`;
`túrnense` / `pueden pasarse` (a shift from tú to ustedes) → `juega por turnos con los demás` / `el disquete puede ir pasando de mano en mano`; `el fútbol de verdad` → `el fútbol americano de verdad`; the `Jugar la partida` heading → `Cómo jugar`, 4 manuals),
and in the new manuals alone (`capado`, `crudo`, `oscuro`, `vehículo` and the like). `«»` in the three new manuals' tables became `“”` (the house style; **the printed DOS manual's Spanish still has `«»`**, 14 Dec, not touched).
`1.0 #312` had the two zoom shortcuts the wrong way round (the English says "Command-minus and Command-plus, respectively"): fixed (the French, German and Turkish were right).
**Declined or changed:** (1) `Cazas` stays the Spanish term for Fighters, in every earlier manual; Gemini asked for `naves de combate` because *the review brief* (`TERMS` in `helper-reviewpage-mac-win.py` 1.1.0) said so,
which was wrong: the brief now says `Caza`, and the four 1.0 rows that had `naves de combate` (4, 72, 73, 74) were changed to `cazas`; (2) `casillas` (the printed DOS manual's word) stays over `espacios`; (3) `En la vida real` (`2.0-mac #24`, in seven manuals): kept, the English
is the same idiom; (4) `Explotar planetas a cielo abierto` became `Explotar planetas hasta agotar su metal` rather than `Exprimir planetas`, to match the 2.0 manual's `agotado por la minería`; (5) `(pág. 26)` was changed to `(p. 26)` in the 1.0 table only (the printed DOS manual's own table uses `pág.` throughout);
(6) `2.0-mac #197` (Range 6) was already fixed from the Turkish review. Rebuilt: Spanish `1.0`, `2.0-dos`, `2.0-dos-printed`, `2.0-mac`, `2.0-windows`, `3.0.1`, `4.0.5`, `5.0.5`; link checks clean.

### Gemini's review of the German, 14 Dec 2026 (Mac 1.0, Mac 2.0, Windows 2.0)

About 30 rows flagged; each claim checked against the tables and `js/ui-text.js`. **28 accepted, 1 declined, 1 changed.** The two it found that mattered most were in *earlier* manuals too, and are fixed in all eight German manuals:
**`„Galaxie“` as a menu name** (29 places: the game's German menu is `Galaxis`, `js/ui-text.js`; the thing itself stays `Galaxie`) and **`Fenster für die Technikausgaben`** (29 places) → the game's `Technik-Ausgaben-Fenster`.
Also in every manual with the sentence: `die Außerirdischen mit einem Gegenschlag zuvorkommen` → `den Außerirdischen mit einem Präventivschlag zuvorkommen` (the dative; 5 manuals), `unter den guten bequem zu erkennen` → `von den guten zu unterscheiden` (4),
`die Zahl der Planeten … zu groß wird` → `die Liste … zu lang wird` (4), `dick, grün und blau` → `üppig` (2), `keine gute genug Schwerkraft` → `keine ausreichend gute Schwerkraft` (2).
In the new manuals alone: Speed is `Tempo`, the game's German word (my 1.0 rows had `Geschwindigkeit`; `Spielgeschwindigkeit` and the speed of a computer stay), `Jeder außer Ihnen`, `72° sind`, `Mac Classics`, `Zug immer fertig`, `Planeten ohne Budget` (for "unbudgeted"),
`auszugeben`, `Ho!-Down`, `spartanisch geraten` (underdone), `Das nehmen wir ihnen nicht ab`, `pleitegehen` ("lose our booties"), and four Windows-help sentences (`sich anmelden`, `Ich mag …`, the event-message line, `in Gruppen auf`).
`2.0-mac #197` (Range 6) was already fixed from the Turkish review. **Declined:** `2.0-mac #316` (the Feynman title with "auf Deutsch:"): it names the official German title and is the same in `3.0.1` and `5.0.5`.
Rebuilt: German `1.0`, `2.0-dos`, `2.0-dos-printed`, `2.0-mac`, `2.0-windows`, `3.0.1`, `4.0.5`, `5.0.5`; link checks clean.

### Gemini's review of the French, 14 Dec 2026 (Mac 1.0, Mac 2.0, Windows 2.0)

About 35 rows flagged; each claim checked against the tables and `js/ui-text.js`. Most accepted; two declined. Fixed in every manual carrying the same sentence:
**`fenêtre des dépenses en technologie`** → `fenêtre des dépenses de technologie` (31 places, the game's own term in `js/ui-text.js`; "barres de dépenses en technologie" left), and the menu name `Fenêtre` → `Fenêtres` (the game's menu is plural; 9 places, now in « »).
Also in the older manuals: `fanatique des plantes` → `végétarien fanatique` (1.0), `Exploiter des planètes à fond` (2), `en masse`, `Tour toujours terminé`, `satellites défensifs sur vos colonies` (6), `distinguer les planètes inexploitables des bonnes` (5; this one had the meaning wrong), `meilleure précision` (3), `maintenez-les à niveau` (5), `devienne rentable` (5), `luxuriante` (2), `la liste des planètes … trop longue` (4), `toute récente ex-petite amie` (4), `abrite au moins une flotte` (3), and `à une planète` → `sur une planète` (19).
In the new manuals alone: the thin-manual sentence (2.0-mac #28), `Aussi bridé`, `Si nous buvons le bouillon` ("lose our marbles"), and Windows-help #49, #52, #130, #138, #160.
**Declined:** `cases` → `unités` (`cases` is the term in every manual and the games), and `Dans la vraie vie` → `En réalité` (same idiom as the English; kept, as in the Spanish). Range 6 (`2.0-mac #197`) was already fixed from the Turkish review.
Rebuilt: French `1.0`, `2.0-dos`, `2.0-dos-printed`, `2.0-mac`, `2.0-windows`, `3.0.1`, `4.0.5`, `5.0.5`; link checks clean.

## The AI homages (14 Dec 2026)

The Claude and Gemini rulesets now speak French, German, Spanish and Turkish: their own sentences, chat replies and battle lines are in `js/lang-ai.js`
(English, fr, de, es, tr per row); names stay as they are. House style as elsewhere (fr vous, de Sie, es tú, tr sen). Checked by `node tools/lang-test.js claude gemini`
(0 untranslated in all four languages). Written by Claude; not yet read by Gemini or a native speaker. See `HANDOFF.md`.

Later the same day: Mac 1.0 got the four languages (the 2.0 translation of the same English), the computer players of the Claude version understand typed French, German, Spanish and Turkish, and `tools/manuals/translate/helper-reviewpage-ai.js` makes the Markdown review pages for Gemini.

## Gemini's review of the Turkish AI-homage text (15 Dec 2026)

Accepted about 27 of its ~28 items: `tıkla` takes the dative ("bir mesaja", "mesajlara": CL1, CL114, GE1); the `siz` slips ("vermeyin", "geminiz") put into `sen`; the typo "Subaylarının"; "büyütece"; `Silâh` (TW3); "73. dereceyi"; "gezegene yerleşme"; "On katını getir"; "Yee-haw!" kept English (CL3, CL53); "Bizi bir kez kandırdın"; the `%1$s %3$s %2$s` order in CL35; and a number of idiom fixes (CL3, CL4, CL5, CL21, CL32, CL43, CL45, CL46, CL49, CL55, CL90, CL93, CH30).
Changed but not as it asked: CL39 ("terraform ediyorsun") stays in the game's own term, "yaşanabilir hâle getiriyorsun", as in every other Turkish line (the old "dönüştürüyorsun" was the slip); CL3's "Metâl … uzağa gider" became "daha çok idare eder", not "bereketi artar"; CL27 keeps the ordinal ("73. dereceyi": it is the 73rd degree); CL53's dummy choice moved to follow the ships, which changes nothing in play (the groups were already in order). `lang-test` clean.

## Gemini's review of the Spanish AI-homage text (15 Dec 2026)

Accepted 10 of its 11: "Yee-haw!" kept English (CL3, CL53); "espacios" for "casillas"; "¿Alguien se apunta a incursiones en profundidad?"; "ha superado el bache" (CL44); "sin fondos" (CL45); "naves cisterna", "vacías" (CL48); "bolita de poliestireno" (CL49); "haz que llegue más tarde" (CL54, CL102); "Ya nos engañaste una vez" (CH34). CL28 became "para repuestos", not its "para aprovechar las piezas". GE8's punctuation was right in one respect (the old row opened with ¡ and closed on the sum): it now reads "…galáctico. ¡+%d $!", which keeps the English's exclamation on the sum rather than dropping it as it suggested.

## Gemini's review of the German AI-homage text (15 Dec 2026)

Accepted 16 of its 17: "Probieren Sie es aus" (CL2); "Lust auf tiefe Vorstöße?", "Einheiten", "Yee-haw" kept English (CL3, CL53); "wieder bewilligt" (CL26); "rentable Kolonie" (CL44); "für Ihre Kolonien bleibt kein Geld mehr übrig" (CL45); "reicht nicht … zusammen" (CL46); "unter den Sternen" (CL64); "ist … ausgeschieden" (CL69, a real grammar slip); "sich rot zu verfärben" (CL82); "im Jahr %d" (CL86); "die zehnfache Menge" (CL105); "Glauben Sie, Sie haben Glück?" (CH13); "Mäßigen Sie Ihren Ton!" (CH30); "Uns legt man nur einmal rein" (CH34). CL43 became "geben Sie der Sache Zeit" (its "ihr" did point at the national debt).
**Declined:** GE12 `aufgeben` → `räumen`. The English asks "abandon this rock", so "aufgeben" is the faithful word; `räumen` stays the command's name (Evacuate) in CL40 and CL104. Say so if you want it changed to match.

## Gemini's review of the French AI-homage text (15 Dec 2026)

Accepted all 8 items (CL3: "Qui veut tenter des raids en profondeur ?", "unités", "Yee-haw !", "Le métal dure plus longtemps"; CL45 "financées"; CL46 "ne suffit pas à couvrir … et …"; CL53 "Yee-haw !"; CL105 "dix fois plus"; CH34 "On ne nous la fait pas deux fois."). All four languages of the AI homages are now Gemini-read once; none by a native speaker.

## The iOS and Android help in German and Spanish (15 Dec 2026)

`tools/ios-help-lang.py` writes `assets/skins/ios/help-de/` and `help-es/` from Ariton's English pages (21 paragraphs, Claude's translation; Sie / tú; terms from the iOS interface rows; pictures shared with `help/`); wired in `js/help.js` (`HOMANUALS.ios`, which Android shares). Not yet read by Gemini or a native speaker. Still English only, by choice or by cost: the body of the bug-report and feedback GitHub issues; 5.0.5's German network alerts (never shown); 5.0.5's computer and ship name lists.

## The End Turn buttons (15 Dec 2026)

The earlier note that the Windows, Mac 4.0.5, Mac 5.0.5, Palm, iOS and Android skins had an English-only End Turn picture was wrong: they have no words in it (a clock face with a year window; a menu item; a text button). The one real gap was Mac 1.2's (and so the Mac 1.0.1 patch's) picture in German, Turkish and Spanish: filled with the Mac 3.0.1 drawings (`tools/skins/endturn_langs.py` copies them). `python3 -I tools/skins/endturn_sheet.py <out.png>` draws every End Turn picture with words, English beside the four languages, for a second reader. Known: the Turkish "Sıran Bitti" fills the button to its left edge in every skin.

Later the same day (Jake): the program's own French "Fin Tour" (1.2F's PICT 5500, `mac12/sprites/p5500`, `mac3/sprites/p5500-fr`) has a striped key line that no other language's button has, so a clean drawn one (Mac 2.0.1's) was tried for Mac 3.0.1 black and white, and put back the same day: it is the French 3.0.1's own picture, and 3.0 and 1.2 are different games (Jake: the English 3.0.1 button has no lines, 1.2F's has), so each follows the design we can see. **Update (Jake, later that day): the lines are out of Mac 3.0.1 after all** ("it looks a little weird"; his call, not a finding): black and white French is the drawn unlined `p5500-fr-clean` again (the program's own `p5500-fr` stays in the repo, unused). Why the French button has lines and the English has not is not documented anywhere we have; the French PICT is a direct-colour picture, pure black and white. **Mac 1.2 and the Mac 1.0.1 patch** (Jake, same day) went the other way: 1.2 shipped only in French, so its own lined "Fin Tour" is the authentic button, and German and Turkish are drawn into that picture (`tools/skins/endturn_langs.py`: one line of words over the striped key line, `mac12/sprites/endturn-de`, `-tr`); and the English is drawn the same way (`endturn-en`; 1.2 had no English, so this is the 1.2F design assumed across the board, Jake). Only the Spanish is unlined ("Fin del turno" is 53 columns, the face 42): two lines of words, no key line. The Amiga's French "Fin Tour" is on one line (39 of 41 columns) over the Amiga+Z line; "Sıran Bitti" (52) and "Fin del turno" (62) do not fit one line at the Amiga's lettering, so they stay on two lines with no key line. The Spanish iOS/Android help took two of Gemini's fixes (H9, H16).

Gemini's review of the German iOS/Android help (15 Dec 2026): accepted H3, H15, H21 (the last as "rund um den Planeten"). **Declined:** H12 and H16, `Schilder` → `Schilde` and `Weite` → `Reichweite`. `Schilde` is the right plural in ordinary German, but `Schilder` and `Weite` are the German DOS 2.0's own words, which the game's labels, windows and manual show (`js/ui-text.js` rows `Shields`, `Range`), and the help must match what the player sees on screen. If you want them put right, it is a change to the interface rows and the German manuals as a whole, as a patch (the rule in `docs/translations.md`), not to this page alone.

German "Schilder"/"Weite" and Spanish "Cazas" (15 Dec 2026, Jake: "I leave Spanish to you"; no change made). The German patch already puts right both official words (`js/engine.js`, `DE_SPELL`: Schilder to Schilde, Weite to Reichweite), and the Amiga 2.0's official German itself says "Schilde" (`docs/amiga-skin.md`), so the DOS 2.0's "Schilder" is a slip its sister version corrected; the Amiga still has "Weite". What the patch does not reach is the iOS/Android help pages (static pages, `assets/skins/ios/help-de/`), which keep the unpatched words so they match the default screen. **Done later the same day (Jake asked):** `openHelpIOS` (`js/skins/ios/ui.js`) now runs `HO.dePatchText` over the text of the German help page when the unofficial patch is on, so it says Schilde and Reichweite like the screen (no second set of pages; checked on the help's words in node, not clicked through in a browser). Spanish: "Cazas" stays, the game's class name (`fighter: Caza/Cazas`) used throughout the Spanish; "naves de combate" would be a description, and the one name must not vary between the screen and the hints.
