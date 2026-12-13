import re,html
def norm(s):
    s=s.replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"').replace('—','-').replace('–','-')
    return [w.lower() for w in re.findall(r"[A-Za-z0-9']+",s)]
T=open('/home/user/nostalgia-ho/tools/manuals/src/2.0-dos-printed/content.txt',encoding='utf-8').read()
T=re.sub(r'<[^>]+>',' ',html.unescape(T)); tw=norm(T)
idx={}
for i in range(len(tw)-3): idx.setdefault(tuple(tw[i:i+4]),[]).append(i)
last=-1;bad=0
for n in range(1,57):
    w=norm(open('p%02d.txt'%n,encoding='utf-8').read())
    pos=[]
    for i in range(0,len(w)-3,7):
        h=idx.get(tuple(w[i:i+4]),[]); pos+= h if len(h)==1 else []
    if not pos: print(n,'no match'); continue
    first=min(pos); 
    # all hits should be >= last-ish
    if first<last-20: print('page',n,'out of order: first hit',first,'last page ended',last); bad+=1
    last=max(pos)
print('out of order:',bad)
