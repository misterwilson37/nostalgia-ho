# The Mac 2.0 manual: how `src/2.0-mac/` and `assets/manuals/2.0-mac.pdf` were made (7 Dec 2026)

From Jake's 300 dpi scans of the manual PC Games Vault (pcgamesvault.com) provided: private repo, `originals/mac-2.0-manual/scans-300dpi/`
(its README has the file-to-page map). Set `HO_SOURCES` to that repo's checkout. Needs Pillow, numpy, scipy and tesseract 5.

1. `ocr.sh [outdir]`: levels every scan (110/175, to drop the show-through) and runs `tesseract --psm 4` to text and TSV.
2. `crop2.py`: finds the figures and writes `figboxes.json` (icons: the largest dark component in the box; art and screen shots: boxes
   set by hand, in the script). The committed `figboxes.json` is the final one (the Tech Spending box was trimmed by hand after the
   run), so re-running `crop2.py` overwrites that. `figalt.json` is each figure's alt text, written by hand.
3. `assemble.py draft.txt` (run where the TSVs are): the draft text, by page, chapter starts from the contents page, headings from the
   lines' heights, figures where their boxes are, running headers and words inside figures dropped.
4. `fix.py` then `fix2.py`: the corrections made after checking doubtful passages against the scans (OCR misreads, the tilted p. 2,
   headings, Common Problems' questions, Changes From Version 1, the glossary, the reprinted Color MacCheese introduction, the
   italic title). Their output is `src/2.0-mac/content.txt`, which has since been edited by hand: edit that file, not these.
5. `save-figs.py`: the figures and the cover into `src/2.0-mac/img/`. Then `python3 tools/manuals/build-manuals.py 2.0-mac`.
6. `mkpdf.py out.pdf`: the PDF, every page in reading order (the warranty card and back cover last); text pages 1-bit at 200 dpi,
   pages with figures grey at 150 dpi, the covers in colour.
