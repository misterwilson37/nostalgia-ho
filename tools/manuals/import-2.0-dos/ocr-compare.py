"""Compares the OCR text (ocr.py, in the current directory) with tools/manuals/src/2.0-dos-printed/content.txt: every OCR three-word run that is not in the transcription is printed, per page. Run with python3 -I."""
import re,glob
def norm(s):
    s=s.replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"').replace('—','-').replace('–','-').replace('®','')
    return re.findall(r"[A-Za-z0-9']+",s)
T=open('/home/user/nostalgia-ho/tools/manuals/src/2.0-dos-printed/content.txt',encoding='utf-8').read()
import html
T=re.sub(r'<[^>]+>',' ',html.unescape(T)); T=re.sub(r'(?m)^(!fig|!raw|::).*?\|',' ',T)
tw=[w.lower() for w in norm(T)]
tg={tuple(tw[i:i+3]) for i in range(len(tw)-2)}
tset=set(tw)
import os
res=[]
for f in sorted(glob.glob('*.txt')):
    ow=norm(open(f,encoding='utf-8').read())
    lw=[w.lower() for w in ow]
    bad=[]
    for i in range(len(lw)):
        ok=any(tuple(lw[j:j+3]) in tg for j in range(max(0,i-2),min(i+1,len(lw)-2)+1) if j+3<=len(lw))
        if not ok: bad.append(i)
    # group
    groups=[];cur=[]
    for i in bad:
        if cur and i-cur[-1]>2: groups.append(cur);cur=[]
        cur.append(i)
    if cur: groups.append(cur)
    res.append((f,len(lw),len(bad),[' '.join(ow[max(0,g[0]-1):g[-1]+2]) for g in groups]))
tot=0
for f,n,b,g in res:
    print(f'{f}: {n} words, {b} unmatched')
    for x in g: print('    ',x[:140])
