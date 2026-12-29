"""Rare lineups. Keep a separate evaluation block, even if it has no wins."""
from lab29 import *
def hunt():
 start=1960000000;rand=random.Random(4561);plans=read(R/'trial24.json')
 out=open('rare.jsonl','w')
 for i in [6,42,46]:
  p=plans[i][0];base=[p];winner=False
  for z in range(7):
   jobs=[]
   for j in range(3600):
    sd=start;start+=1
    a=rand.choice(base)[:];v=rand.choice((1,3,8,25,60,150))
    if j%4:
      a[3]=max(0,a[3]+rand.randint(-v,v));a[6]=max(300,a[6]+rand.randint(-v,v))
      if j%2:a[7]=max(0,a[7]+rand.randint(-v,v))
      tt=a[5]//16384%5000
      a[5]+=16384*(max(0,min(4700,tt+rand.randint(-v,v)))-tt)
    if j%8==1:a[5]=rand.choice([2,4,5,8,1])*163840000+16384*rand.choice([rand.randint(0,70),rand.randint(952,1660)])+p[5]%16384
    if j%7==1:a[2]=rand.choice([0,730040,730023,830033,810060,700000,1]) if i!=46 else rand.choice([1,7,680001,700000,850000,800120])
    if i==46 and j%5==2:a[1]='653,724'
    jobs.append((a,sd,71+j%3))
   results=invoke(''.join(line(*v) for v in jobs));best=[]
   for (a,sd,c),row in zip(jobs,results,strict=True):
    w,t,first,basehp,myhp=map(int,row.split())
    out.write(pack([a,sd,c,w])+'\n')
    if w:winner=True
    if first>=0:best.append((basehp,-myhp,t,a))
   out.flush()
   print(i,z,len(best),best and min(best)[:3],winner,flush=True)
   if winner:break
   base=[p]+[v[3]for v in sorted(best)[:40]]
if __name__=='__main__':hunt()
