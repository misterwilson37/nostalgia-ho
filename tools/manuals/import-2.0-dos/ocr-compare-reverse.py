import re,glob,html
def norm(s):
    s=s.replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"').replace('—','-').replace('–','-').replace('®','')
    return re.findall(r"[A-Za-z0-9']+",s)
O=[]
for f in sorted(glob.glob('*.txt')): O+=[w.lower() for w in norm(open(f,encoding='utf-8').read())]
og={tuple(O[i:i+3]) for i in range(len(O)-2)}
T=open('/home/user/nostalgia-ho/tools/manuals/src/2.0-dos-printed/content.txt',encoding='utf-8').read()
T=T.split('\n')
chap='';bad=0
for ln in T:
    if ln.startswith('=== '): chap=ln[4:]; continue
    if ln.startswith(('!fig','#!')): continue
    ln=re.sub(r'<[^>]+>',' ',html.unescape(ln)); ln=re.sub(r'^(::|##+|- )','',ln).replace('|',' ')
    w=[x.lower() for x in norm(ln)]
    if len(w)<3: 
        continue
    miss=[i for i in range(len(w)-2) if tuple(w[i:i+3]) not in og]
    if miss:
        # group
        gs=[];cur=[miss[0]]
        for i in miss[1:]:
            if i-cur[-1]>1: gs.append(cur);cur=[]
            cur.append(i)
        gs.append(cur)
        for g in gs:
            print(chap,'|',' '.join(w[max(0,g[0]-1):g[-1]+4])[:150]); bad+=1
print(bad)
