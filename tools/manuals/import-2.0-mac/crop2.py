import json, sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
Image.MAX_IMAGE_PIXELS=None
import os; S=os.environ.get('HO_SOURCES', '../nostalgia-ho-sources')+'/originals/mac-2.0-manual/scans-300dpi/Ho2-%s.jpg'
F=json.load(open('figs.json'))
fixed={'tech-spending.png':[1434,414,3534,1530],'ships-menu.png':[1401,504,3851,1450],'range.png':[2132,1109,2773,1761]}
out={}; thumbs=[]
for name,v in F.items():
    k,box=v[0],v[1]; im=Image.open(S%k).convert('L'); a=np.array(im)
    if name in fixed: bx=tuple(fixed[name])
    elif len(v)>2: bx=tuple(box)
    else:
        x0,y0,x1,y1=box; m=80; sub=a[y0-m:y1+m, x0-m:x1+m]<140
        lab,n=ndimage.label(sub); sizes=ndimage.sum(sub,lab,range(1,n+1)); big=int(np.argmax(sizes))+1
        sl=ndimage.find_objects(lab)[big-1]
        bx=(x0-m+sl[1].start, y0-m+sl[0].start, x0-m+sl[1].stop, y0-m+sl[0].stop)
    out[name]=[k,list(map(int,bx))]; thumbs.append((name,im.crop(bx)))
json.dump(out,open('figboxes.json','w'),indent=0)
W=1600; sh=Image.new('L',(W,1500),255); d=ImageDraw.Draw(sh); x=y=0; rh=0
for name,c in thumbs:
    t=c.copy(); t.thumbnail((300,220))
    if x+t.width>W: x=0; y+=rh+16; rh=0
    sh.paste(t,(x,y+12)); d.text((x,y),name,fill=0); x+=t.width+16; rh=max(rh,t.height+12)
sh.crop((0,0,W,y+rh+16)).save('figsheet.png')
