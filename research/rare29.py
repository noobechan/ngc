"""Add targeted search rows from rescue29.py and verify each winning policy from scratch."""
from prepare29 import *
stats,counts,archive=read('scans.json')
seen=collections.Counter();result=collections.Counter();first={};n=0;entries=collections.Counter()
for row in open('rare.jsonl'):
 p,sd,c,w=json.loads(row);n+=1;pt=tuple(p)+(c,);seen[pt]+=1;entries[key(p)]+=1
 if w:result[pt]+=1;first.setdefault(pt,sd)
for k,total in entries.items():counts.setdefault(k,[0,0,0,0])[1]+=total
arms=[]
for pt,w in result.items():
 c=pt[-1];p=list(pt[:-1]);k=key(p);sd=first[pt];win,x=review(p,sd,c);assert win
 z=p[1:6]+[w,seen[pt],5,c,sd]+x[2:8]+[x[-1],p[6],p[7]]
 counts[k][0]+=w;archive.setdefault(k,[[],[]])[0].append(z)
 arms.append((p,1880000000+3000*len(arms)))
fresh=list(test(arms))
print(n,len(fresh),[(r[0][:3],r[3])for r in fresh],flush=True)
stats[0]+=n;stats[4]+=len(result)
write('fresh.json',fresh);write('extended.json',[stats,counts,archive]);arrange(fresh,'more')
