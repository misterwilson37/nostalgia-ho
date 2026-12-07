import sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
import os; S=os.environ.get('HO_SOURCES', '../nostalgia-ho-sources')+'/originals/mac-2.0-manual/scans-300dpi/Ho2-%s.jpg'
order=['00','01','02','03']+['%02d'%i for i in range(4,52)]+['82']+['%02d'%i for i in range(52,81)]+['38','39','81']
grey={'08','09','11','15','18','26','27','28','29','30','31','32','33','34','35','36'}
pages=[]
for k in order:
    im=Image.open(S%k)
    if k in ('00','81'):
        im=im.convert('RGB'); w,h=im.size; im=im.resize((w*120//300,h*120//300),Image.LANCZOS)
    elif k in grey:
        im=im.convert('L'); w,h=im.size; im=im.resize((w*150//300,h*150//300),Image.LANCZOS)
        im=im.point(lambda v: 0 if v<50 else 255 if v>190 else int((v-50)*255/140))
    else:
        im=im.convert('L'); w,h=im.size; im=im.resize((w*200//300,h*200//300),Image.LANCZOS)
        im=im.point(lambda v: 0 if v<150 else 255).convert('1')
    pages.append(im)
pages[0].save(sys.argv[1], save_all=True, append_images=pages[1:], resolution=200, title='Spaceward Ho! 2.0 manual (Macintosh)', author='Delta Tao Software')
