"""Reuse opponent windows, vary first contact, divide the sniper's cycle, then perturb near misses."""
from hunt01 import *
def bank(names):
 pool=collections.defaultdict(list)
 for nm in names:
  for k,ls in read(nm+'near.json').items():
   if k in base:pool[k].extend(ls)
 for k in pool:pool[k].sort()
 return pool
def move(k,p,depth):
 p=p[:];r=pick([3,6,12,21,33,70,140,240]) if depth else pick([7,13,24,36])
 shift=rr(-r,r+1)
 if rr(5):p[2]=max(0,p[2]+shift)
 if rr(4)==0:p[4]=(p[4]%16384)+controls(k,0)[0]*16384
 elif p[4]>=16384:
  ticker=p[4]//16384%5000
  p[4]+=16384*max(-ticker,min(4999-ticker,pick([0,shift,-shift,rr(-r,r+1)])))
 if p[4]&1:
  if rr(3)==0:p[5]=max(300,p[5]+pick([shift,-shift,rr(-r,r+1)]))
  if rr(3)==0:p[6]=max(0,p[6]+rr(-r,r+1))
 if rr(9)==0:p[4]^=1;p[5:7]=[300 if p[4]&1 else 0,0]
 if p[1]//10000 in [80,81,82,83,84,85,87,91,92,93]:
  p[1]+=max(-(p[1]%10000),rr(-r,r+1))
 return p
def branch():
 jobs=[];grid=bank(['deep','sweep','refine','wide'])
 for j,(k,ls)in enumerate(grid.items()):
  a,ws=st[k]
  if a[11]==2 or a[9]==712:continue
  # Reuse successful roles from a different crown, then target the boss/cannon window.
  kin=k.rsplit('-',1)[0]
  relatives=[groupid(id)for id in plans if id.startswith(kin+'-')]
  targets=[normalize(plans[id][0])for id in plans if groupid(id)in relatives and all(int(u1)in eligible(k)for u1 in plans[id][0][0].split(','))and len(plans[id][0][0].split(','))<a[0]]
  pool=[];used=collections.Counter()
  for d,p,seed in ls:
   if used[p[0]]>=2:continue
   pool.append(p);used[p[0]]+=1
  q=ls[0][0]/a[4]
  # The same deck needs different money and release times against the next crown.
  for i in range(80+int(660*(1-min(1,q))**1.25)+180*bool(targets)):
   p=move(k,pick(targets if targets and i%3==0 else pool[:4] if i%2 else [ls[0][1]]),1)
   jobs.append([k,p,370000000+j*2000+i,71])
 savejobs(jobs,'branch',10000)
def adapt():
 jobs=[];grid=bank(['deep','wide','sweep','refine','branch'])
 for j,(k,q)in enumerate(grid.items()):
  a,ws=st[k]
  if a[11]==2 or a[9]==712 or q[0][0]>.45*a[4]:continue
  for i in range(750):
   d,p,sd=pick(q[:1+(i%6)])
   jobs.append([k,move(k,p,i%2),375000000+j*2000+i,71])
 savejobs(jobs,'adapt',24000)
def transfer():
 jobs=[]
 for j,(k,t)in enumerate(base.items()):
  a,w=st[k];ls,old,rs=rank(k)
  if not ls or a[11]==2 or a[9]==712:continue
  sz=a[0]-1
  # Release around the first clash, and try an early one-off courier before saving.
  for i in range(144 if sz>1 else 113):
   ids=[pick([x for x in [25]*6+[247,13,19,9,21,771,658,554]+old+ls[:5]if x in ls])]
   if sz>1 and i%4!=0:
    back=25 if i%4!=3 and 25 in ls else pick(ls[:13])
    head=pick([x for x in [246,507,21,13,728,613,658,9,284,718,210,706,247,92,851,801,462,19,771]+old+ls[:5]if x in ls and x!=back]or [back])
    ids=list(dict.fromkeys([head]+([pick(ls[:12])]if sz>2 and i%2 else [])+[back]))
   p=plan(k,ids,i);pos=max(0,951-(a[3]-1650)//35)
   if len(ids)==1:
    p[2]=pick([rr(540,700),pos+rr(-28,95),rr(680,1010),rr(100,1380)])
   else:
    p[0]=','.join(map(str,ids));p[3]=mk(k,ids)[3]
    p[1]=pick([680001,680002,700000,890001,940001,810000+rr(0,85),830000+rr(0,85),800000+rr(50,820)])
   if i%4==1:p[4]=(p[4]%16384)|1;p[4]+=16384*pick([40000,40951,20000,20951]);p[5:7]=[rr(300,1170),rr(0,221)]
   jobs.append([k,p,380000000+j*2000+i,71])
 savejobs(jobs,'transfer',13500)
if __name__=='__main__':branch();adapt();transfer()
