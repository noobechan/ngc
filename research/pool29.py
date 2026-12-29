"""Re-evaluate the actual winning searches, excluding them from the independent denominator."""
from lab29 import *
def results():
 active=collections.Counter();wins=collections.defaultdict(dict);counts=collections.Counter();stage=set();IDS=set()
 attempts=0
 for text in open('search.jsonl'):
  p,sd,v=json.loads(text);k=key(p);stage.add(p[0]);IDS.update(p[1].split(','));counts[k]+=1;pt=tuple(p);active[pt]+=1;attempts+=1
  if v:
   rec=wins[k].setdefault(pt,[sd,0]);rec[1]+=1
 stats=[attempts,len(counts),len(stage),len(IDS),sum(map(len,wins.values()))]
 print('research',stats,len(wins),flush=True)
 archive={};constraints={};fresh=[];orig=read('fixed.json')
 existing={key(r[0]) for r in orig if sum(r[3])}
 for k,d in wins.items():
  paths=list(d);rows=[]
  for j in range(0,len(paths),500):
   g=paths[j:j+500]
   out=invoke(''.join(line(list(x),d[x][0])for x in g),'review')
   for pt,z in zip(g,out,strict=True):
    sd,ww=d[pt];z=z.split()
    assert z[8]=='1'
    rows.append(list(pt[1:6])+[ww,active[pt],5,71,sd]+[int(z[i])for i in (9,12,13,15,16,10)]+[z[22],pt[6],pt[7]])
  archive[k]=[rows,[]];constraints[k]=[sum(x[5]for x in rows),counts[k],len(rows),sum(x[5]==1 for x in rows)]
  if k not in existing:
   top=max(paths,key=lambda pt:d[pt][1]/active[pt]);fresh.append((list(top),1860000000+3000*len(fresh)))
 print('extra tests',len(fresh),flush=True)
 more=[]
 for a in test(fresh):
   print(key(a[0]),a[3],flush=True);more.append(a)
 write('fresh.json',more)
 write('scans.json',[stats,constraints,archive])
if __name__=='__main__':results()
