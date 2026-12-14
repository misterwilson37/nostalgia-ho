"""OCR the 60 page images of the printed MS-DOS manual (needs tesseract; HO_SOURCES not used: edit S). Writes p01.txt..p56.txt, credits, contents, ins-front, ins-back and their PNGs into the current directory (run it in an empty scratch directory, with python3 -I). Then run ocr-compare.py in the same directory."""
import sys,os,subprocess
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
S='/home/user/nostalgia-ho-sources/originals/dos-2.0-manual/scans-300dpi/HoDOS-%02d.jpg'
def load(n): return Image.open(S%n).rotate(90,expand=True).convert('L')
jobs=[('ins-front',0,None),('ins-back',1,None),('credits',5,0),('contents',5,1)]
for n in range(6,34):
    jobs+=[('p%02d'%(2*n-11),n,0),('p%02d'%(2*n-10),n,1)]
for name,n,half in jobs:
    im=load(n); w,h=im.size
    if half is not None: im=im.crop((0,0,w//2,h)) if half==0 else im.crop((w//2,0,w,h))
    im.save(name+'.png')
    subprocess.run(['tesseract',name+'.png',name,'--psm','1','-l','eng'],capture_output=True)
print(len(jobs))
