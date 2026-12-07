#!/bin/bash
# OCR every page of the Mac 2.0 manual scans: levelled to drop the show-through, then tesseract (text + TSV boxes)
S=${HO_SOURCES:-../nostalgia-ho-sources}/originals/mac-2.0-manual/scans-300dpi
O=${1:-ocr2}; mkdir -p "$O"
for f in "$S"/Ho2-*.jpg; do
  b=$(basename "$f" .jpg)
  [ -s "$O/$b.txt" ] && continue
  python3 -I -c "
import sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
im=Image.open(sys.argv[1]).convert('L')
im=im.point(lambda v: 0 if v<110 else 255 if v>175 else int((v-110)*255/65))
im.save(sys.argv[2])" "$f" "$O/$b.png"
  tesseract "$O/$b.png" "$O/$b" --psm 4 txt tsv >/dev/null 2>&1
  rm -f "$O/$b.png"
done
echo done
