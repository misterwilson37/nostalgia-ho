# The printed MS-DOS / Windows 2.0 manual as a PDF: how `assets/manuals/2.0-dos-printed.pdf` was made (13 Dec 2026)

From Jake's 300 dpi scans of the printed 1992 New World Computing manual, which came from the same source as the 1.0 and Mac 2.0
manuals: **PC Games Vault (pcgamesvault.com)**. Private repo: `originals/dos-2.0-manual/scans-300dpi/` (its README has the
scan-to-page map). Set `HO_SOURCES` to that repo's checkout. Needs Pillow.

`mkpdf.py OUT.pdf`: turns every scan a quarter, cuts scans 05 to 33 down the middle (two pages each), and writes 63 pages: front
cover, the loose "READ ME" insert (both sides), title page, credits, contents, pages 1 to 56, back cover. Body pages are grey at
150 dpi (levelled to drop the show-through), the covers colour at 120 dpi; about 6.7 MB. The credit is in the PDF's metadata.

This PDF is **not** `assets/manuals/dos-2.0.pdf`, which stays: that one is a different text (it still says AppleTalk and "Command"
where the printed book says "a network" and "Control"), and `assets/manuals/2.0-dos/` and its four translations are built from it.
It is not yet linked from Help.

**Checked 13 Dec 2026 (the text, for a later web version).** Gemini's transcription (in the private repo's `.zip`) was compared
with the old text file wherever the two differ, and with the scans for: the insert's front, pages 1, 2, 3, 14, 43, 44, 51, 52. Every
word matched, including the book's own misprint ("Reed, Write, Create" for the NetWare directory, p. 3). Not looked at on the scans:
the other pages, and the planet name "Doobie" on p. 13 (the old text file says "Okda"). Gemini's version also adds its own notes
("Archival Placement Note", "Errata Notice", page tags): none of that is in the book, so leave it out.

## 13 Dec 2026: the web version and its translations

- `figs.py` re-cuts Gemini's 25 figures from the 300 dpi scans (template matching; all matched, scores 0.70–0.97).
- `convert.py` turns Gemini's HTML into `tools/manuals/src/2.0-dos-printed/` (content, manifest, 22 pictures); Gemini's banners, page tags and
  "archival notes" are dropped. Built with `python3 tools/manuals/build-manuals.py 2.0-dos-printed`.
- Translations (fr, de, es, tr): `docs/translations-notes/manuals/2.0-dos-printed/` (`*-0c`/`-0d`: exact reuse from the earlier manuals; `*-1`: written fresh).
  Built with `manualtr.py build 2.0-dos-printed <code>`. Not yet reviewed by Gemini or a native speaker.
- Checked against the scans: 11 of 63 pages (front insert, pp. 1, 2, 3, 14, 43, 44, 51, 52). Every word matched, including the book's own "Reed" misprint (p. 3).

## 13 Dec 2026: the tips, and the link to the older version

- Every tip in `HOHELP_RULES.dos` (`js/help.js`) was compared sentence by sentence with `tools/manuals/src/2.0-dos-printed/content.txt`; 11 differed (metal, budget, tech, colonyBar, range, weapons, population, planetIncome, terraMine, evacuate, build) and were replaced by the book's sentences; `planet` was added. Citations are "Chapter, p. N" (N = the chapter's first page; the sections' own pages are not in the transcription).
- The cover page links the older text-file version both as web pages (`../2.0-dos/`) and as its PDF (`../dos-2.0.pdf`).

## 13 Dec 2026: the older text file, relabelled

`assets/manuals/2.0-dos/` (from `dos-2.0.pdf`) is not the DOS book: 92% of its six-word runs are in the Mac 2.0 scan (`assets/manuals/2.0-mac/`), 85% in the printed DOS book. What it has that no other manual here has is the Windows edition's READ.ME (its `read-me.html` chapter). Its cover now says so (title, front note, footer; four translations in `docs/translations-notes/manuals/2.0-dos/*-9.tsv`), and the printed book's cover page links it as web pages, as a PDF and its READ.ME. `convert.py` also adds a "See also" footnote under the boss answer in Common Problems. A source for `dos-2.0.pdf` is still not recorded.

## 13 Dec 2026: the whole transcription checked against the scans

Method: `ocr.py` (tesseract 5.3 at 300 dpi, the 56 pages, the credits and contents page and the insert's two sides) and `ocr-compare.py`:
every three-word run of the OCR was looked up in `content.txt`, and every run of `content.txt` in the OCR (`ocr-compare-reverse.py`), and the order with `ocr-order.py`.
Result: **no wrong, missing or added word in the body text.** What did not match was only the running footers ("Page N Spaceward Ho!"), the text inside the screenshots
(not transcribed, only described), the glossary's terms (the OCR reads them as a separate column) and noise at the foot of pages 2, 12, 22 and the insert's back. The book's order was also checked (every distinctive four-word run
of pages 1 to 56 falls in the transcription in page order), and the contents page's numbers were read by eye against the web index. Before this, 11 pages had been read by eye (the insert's front, pp. 1, 2, 3, 14, 43, 44, 51, 52).
The punctuation, bold, italics, bullets, headings and figure placement were checked in the second pass below.

## 14 Dec 2026: the full OCR check (punctuation, bold, italics, headings, pictures)

Method: `ocr-full.py` (run in an empty scratch directory with `OMP_THREAD_LIMIT=1`, or four tesseract processes thrash each other) writes a page image and a tesseract word table for all 60 pages; `ocr-full-compare.py` (run in the same directory, `python3 -I`) cuts the web pages and the OCR into words and punctuation marks (quotes and dashes normalised), aligns them on unique five-word runs, and prints each difference; it also measures stroke width (bold) and slant (italic) of every bold or italic run, compares heading sizes, and lists the figures' neighbours (`FIGS_MATCHES` can name the figure-cutting `matches.json`). Every difference was then looked at on the scan itself.
Result: 115 token differences, all OCR noise (bullets read as `" * +`, screenshot text, running footers, glossary column order, page-edge specks), except the items below. Bold and italic: all 54 measurable web runs agree with the scan, no plain run leans or is heavy except the p. 56 address. All 22 figures sit between the same neighbours as on the scan, and no picture is missing (the only ink not covered by text or a figure is the insert's frame, and headings).
Fixed from this check (`content.txt`, the four translations remapped; segments 447 to 450): the italic sentence "See also the supplemental card..." (p. 41) is not in the book, so it is now a labelled remake note linking to the insert's card; the p. 56 address is bold on the scan; the four ship classes and the eleven planet-picture titles are sub-headings on the scan, not bold lines, and now are `###` headings.
Differences left on purpose: the book prints the two part banners "Playing the Game" (p. 7) and "Other Stuff" (p. 38) above a chapter heading; the web version has them only as the group names in its index. "CREDITS" and "90-DAY LIMITED WARRANTY" are body-size capitals in the book and headings on the web. The insert's h1 carries the label "(loose insert)" (not in the book); its steps A to F are circled letters on the scan and an `<ol type="A">` on the web; its ruled frame is not drawn. Headings use the page style's italic serif, not the book's bold sans.
Still not checked: the text inside the screenshots (not transcribed, only the alt texts); the alt texts' fit to the pictures was not compared one by one; the automatic bold/italic measure cannot see a run that is too short to measure (7 such runs were looked at by eye); no native speaker has read a translation.

## 13 Dec 2026: the patch corrects the book's typos in Help

`typos.js` (here in `src/2.0-dos-printed/`, copied into each built folder; `"script"` in `manual.json`) runs only when a page is opened with `?patch=1`, which `manualFor` in `js/skins/classic/ui.js` does in a DOS 2.0 game with the patch on (rs.fixes `manualTypos`, `docs/fixes.md` "2.0" no. 13). It corrects "Reed" (p. 3) and "too fit" (p. 48), dotting each (the four translations carry "Read" already, so only the English pages change), and keeps `?patch=1` on the links. Add a typo to its `FIXES` list (and to the fix's text in `js/rules-dos.js` and the four `js/ui-text-notes-*.js`) if the book has more.


## Review packages for Gemini (13 Dec 2026)

`python3 tools/manuals/translate/helper-reviewpage-dos-printed.py <out-dir> [fr de es tr]` writes one HTML page per language (brief, patch note, new hover tips, the whole printed manual with "new"/"reused" marks, the older text's relabelled cover). Pages are regenerated, not kept. No native speaker or Gemini review of these four translations has happened yet. The Turkish rows were put into "sen" and the Spanish warranty rows into "tú" on 13 Dec 2026 to match the brief.

### Turkish review applied (13 Dec 2026)

Gemini reviewed the Turkish page. Applied: the remaining formal "siz" rows (including four it missed, #276, #345, #442 and the reused #277) moved to "sen"; "komutunu" after quoted menu names; quoted menu labels aligned with the Turkish game interface ("Gemi Yap…", "Gemi Tiplerini Listele…", "Sırayı Bitir ve Oyuncu Değiştir…", "Filoyu Parçala", "Bu tipi hurdaya çıkar"; "gemi türü" became "gemi tipi" as in the interface); window names capitalised like the reused rows; Aptal / Akıllı / Uzman as in the interface; "kolonici"; "Savaşçı" (two reused rows spelled it with c); #3 ("a number of years", not "a few"), #59, #68 ("to leave you alone" was lost; a missing space too), #86, #117 ("effort"), #256, #348 ("bel kemiği" for "blood and guts", Gemini's suggestion, not checked by a native speaker) and the tips and patch note it listed. Not applied: #56 ("Gemiler yola çıktı" is the English "The ships are on their way"; Gemini wanted it changed). All four review pages have been run.

### Spanish review applied (13 Dec 2026)

Gemini reviewed the Spanish page. Applied: no full stop after "Spaceward Ho!" (eight rows, as Spanish orthography has it); "planeta de origen" everywhere (the interface's term; nine new rows said "natal"); "75%" without a space like the other rows; the formal "usted" in the warranty (#84; I had missed it) moved to "tú"; Torpe / Listo / Experto, the quoted menu and dialog labels ("Terminar el turno y cambiar de jugador…", "Desguazar la flota actual", "Desguazar este tipo", "Lista de tipos de nave…", "Nueva partida", "Crear la galaxia") as in the interface; "Frecuencia de consulta" in #406 with the sentence reworded so "high frequency" means what "short polling time" meant; "Windows for Workgroups" kept in English; "antes de tener que repostar", "destruido", "explaneta", "humanos", singular "ventana del jugador" and the other wording fixes it listed (#2, #13, #44, #208, the older cover's #185, tips 2, 3, 4 and 23). #348 now reads "el alma y el nervio" for "blood and guts" (Gemini's suggestion, not checked by a native speaker).

### German review applied (13 Dec 2026)

Gemini reviewed the German page. Applied: no full stop after "Spaceward Ho!" (six rows); "Schiffbau" like the reused rows (the interface has both forms); "Tempo" for Speed (#15); the dative "den Außerirdischen" in the reused #4; #13, #23 ("zehnmal so viele", the multiplier was lost), #58 ("plattmachen"), #68 (who leaves whom alone), #112 ("vernichten"), #256 ("Windows for Workgroups"), #276 (the card's exact title), #300 ("menschliche Spieler", the sentence fixed), #358 (the separable verb) and the patch note's two rows. #94 now says Dumm / Klug / Experte: Gemini asked for "Schlau", but the game's German interface says "Klug" for Smart (#93 still has lower-case "schlauen" in running text, left as it was). Not applied: its #104 point (that row has no such sentence). The matching sentence is in the "Terraforming" hover tip, which now says "desto schneller wächst seine Bevölkerung" so the pronoun is clear (the English says "it"). #348 now reads "Herz und Rückgrat" for "blood and guts" (Gemini's suggestion: "Blut und Eisen" is Bismarck's slogan; not checked by a native speaker).

### French review applied (13 Dec 2026)

Gemini reviewed the French page. Applied: no full stop after "Spaceward Ho!" (five rows); "Distance" for the Range technology everywhere, as the reused rows and the interface have it (the new rows said "Portée"; #17 and its hover tip were reworded so "la distance est la distance…" doesn't repeat); #13 ("distinguer … des bonnes", "cow-boys"); #23 ("10 fois plus", the multiplier was lost); #68 (who leaves whom alone); #94 ("stupides" / "brillants", the interface's Stupide / Brillant; Gemini wrote "intelligents"); #106; #208 (singular); #253 and #296 ("vous revenez à l'invite"); #256 ("Windows for Workgroups"); #261; #276, #334 (menu labels as in the interface); #283 and the matching tip ("prometteuse"); #300; #348 ("fer de lance" for "blood and guts", Gemini's suggestion, not checked by a native speaker); #406 ("fréquence de consultation" with an interval that is long, not a frequency); the singular "fenêtre du joueur" tip; and the patch note's first row (its second row was fine). Gemini's judgement of all four languages is that they read naturally; none has had a native speaker.
