#!/usr/bin/env python3
# Makes the Firefox rules at the end of js/skins/mac12/panel.css (its frames as background pieces) from the border pictures above them; run it from the repo's root when one of those changes.
import re,base64,io
from PIL import Image
f='js/skins/mac12/panel.css'; s=open(f,encoding='utf8').read().split('/* Firefox scales a border')[0]
rules=re.findall(r'^([^\n{}/*][^{}]*)\{([^{}]*border-image: url\(data:image/png;base64,([A-Za-z0-9+/=]+)\) (\d+)[^{}]*)\}',s,re.M)
def uri(im):
    im=im.convert('RGBA'); c=sorted(set(im.get_flattened_data())); p=Image.new('P',im.size); p.putpalette([x for v in c for x in v[:3]]); p.putdata([c.index(v) for v in im.get_flattened_data()])
    o=io.BytesIO(); p.save(o,'PNG',optimize=True,transparency=bytes(v[3] for v in c)); return 'url(data:image/png;base64,'+base64.b64encode(o.getvalue()).decode()+')'
out=['/* Firefox scales a border picture’s slices wrongly on a zoomed element (html.macscale: seen in Firefox 162, 26 Dec 2026), and the frames above came out smeared: there the same pixels are laid as eight background pieces,',
'   four corners and four edges (tools/mac-frames-firefox.py makes these rules from the ones above) */','@supports (-moz-appearance: none) {']
for sel,body,b64,c in rules:
    sel=sel.split('*/')[-1]
    c=int(c); im=Image.open(io.BytesIO(base64.b64decode(b64))).convert('RGBA'); W=im.width; assert W==im.height==2*c+1
    r=c+1; P=[((0,0,c,c),'0 0',f'{c}px {c}px'),((r,0,W,c),'100% 0',f'{c}px {c}px'),((0,r,c,W),'0 100%',f'{c}px {c}px'),((r,r,W,W),'100% 100%',f'{c}px {c}px')]
    m=f'calc(100% - {2*c}px)'
    P+=[((c,0,r,c),'50% 0',f'{m} {c}px'),((c,r,r,W),'50% 100%',f'{m} {c}px'),((0,c,c,r),'0 50%',f'{c}px {m}'),((r,c,W,r),'100% 50%',f'{c}px {m}')]
    L=[f'{uri(im.crop(b))} {p} / {z} no-repeat' for b,p,z in P]
    if 'fill' in body.split(b64)[1]: v=im.getpixel((c,c)); L.append('linear-gradient({0}, {0}) 50% 50% / {1} {1} no-repeat'.format('rgb(%d %d %d / %g)'%(*v[:3],v[3]/255),m))
    bg='#fff' if 'background: #fff' in body else 'transparent'; bi=' !important' if '!important' in body else ''
    out.append(f'  {sel.strip()} {{ border-color: transparent{bi}; border-image: none{bi}; background: {", ".join(L)} {bg}{bi}; background-origin: border-box{bi}; background-clip: border-box{bi}; }}')
out.append('}'); mark='/* Firefox scales a border'
s=s.split(mark)[0].rstrip('\n')+'\n'+'\n'.join(out)+'\n'
# (the last layer takes the plain colour)
s=re.sub(r' no-repeat (#fff|transparent)( !important)?;',lambda m:f' no-repeat, linear-gradient({m[1]}, {m[1]}){m[2] or ""};',s)
open(f,'w',encoding='utf8').write(s); print(len(rules))
