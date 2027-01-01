"""Out-of-sample stage search. Generate candidate IDs using only the old roster and enemy data.
Never read the sheet's new deck identity or select a target based on its validation results."""
from probe01 import *
from strategies import roles
from functools import lru_cache
rng=random.Random(20270101)
pick=rng.choice;rr=rng.randrange
paired=set(read("front.json")) if Path("front.json").exists() else {i.split('|')[0] for i,v in plans.items() if v[1]}
base={k:t for k,t in S.items() if t['old']>=2 and k not in paired}
def eligible(k):
 a,w=st[k];return [i for i in a[15+a[13]:] if i not in [320,353,465,492]]
@lru_cache(None)
def rank(k):
 a,w=st[k];valid=eligible(k);old=a[14:14+a[13]]
 pos=roles(w,u,e,valid)
 candidates=list(dict.fromkeys([i for i in [25,13,19,9,247,554,210,92,21,528,658,771,311,246,718,706,851,24,22,700,462,507,613,728,284,324,801,10,97,12,245,6,720]+old if i in valid]+[j for i in range(12)for r in pos for j in r[i:i+1]]))
 return candidates,old,pos
def getGun(k,h):
 a,w=st[k];enemy=sum(1 for v in w if v[0]!=23 and v[0]in e and e[v[0]][2]&128)
 r=pick([0,3,12,25,45,75,110,160,240,350,540,953,1050,1190,1400,1560,1850])
 g=pick(([1]*4 if enemy else [])+[2,2,2,4,4,4,5,6,8,9,0])
 return g*10000+r+pick([0,0,5000]) if g else 0
def routes(k):
 t=base[k];sz=t['old']-1;a,w=st[k];ls,old,ranked=rank(k)
 if not ls:return
 # Time the first strike near a charged shot. Also try free production and a base lure.
 if 25 in ls:
  at=max(540,950-(a[3]-1500)//35)
  for j in range(45):
   dt=(540,at,at+30,at+100,at+550,800,1010,1400)[j%8]
   gun=pick([20001,20010,20028,20056,20950,21100,40000,40950,25006,45016,50004,60000,0,getGun(k,j)])
   yield mk(k,[25],0,max(539,dt+rr(-27,28)),gun,pick([0,300,300,300,305,490,rr(310,1270)]),pick([0,0,25,65]))
 for j in range(2):
  for ix,i in enumerate(ls[:(42 if not j else 21)]):
   t0=0 if not j else rr(25,830)
   yield mk(k,[i],0,t0,getGun(k,j),pick([0,300,300]),0)
 if sz<2:return
 walls=[i for i in (210,92,21,22,13,9,19,247,718,658,700,554,706,723,311,720,771,245) if i in ls]
 for j in range(116 if sz==2 else 180):
  if j<len(old):
   units=[i for i in old if i in ls and i!=old[j]]
  elif j<55 and 25 in ls:units=[pick(walls or ls),25]
  else:
   n=pick([2,sz,sz])
   n=min(n,len(ls));units=[]
   for l in range(n):
    r=pick(ranked)
    pool=[x for x in (pick([walls,ls[:16],old,r[:6],ls])) if x in ls and x not in units]
    units.append(pick(pool or [x for x in ls if x not in units]))
  if len(units)<2 or len(units)>sz:continue
  units.sort(key=lambda i:u[i][5])
  mode=pick([0,1,680000+rr(1,6),740000+rr(1,6),800000+rr(60,850),810000+rr(1,121),850000+rr(0,70),870000+rr(1,42),890000+rr(1,5),910000+rr(1,121),920000+rr(1,320),930000+rr(1,160),940000+rr(1,6)])
  yield mk(k,units,mode,pick([0,0,rr(15,730)]),getGun(k,j),pick([0,300,300,300,585,rr(310,1300)]),pick([0,0,18,66]))
def savejobs(jobs,name,limit):
 hits={};top={};total=len(jobs)
 for j,((k,p,sd,r),v) in enumerate(batch(jobs,'jan',limit,2300)):
  id=k+'|'+','.join(map(str,sorted(map(int,p[0].split(',')))))
  if v[0]:
   z=hits.setdefault(id,[]);z.append([p,sd,v,r])
  if v[2]>0 and v[3]>0:
   slot=top.setdefault(k,[]);slot.append([v[3],p,sd])
   if len(slot)>8:slot.sort();del slot[4:]
  if j%10000==0:print(name,j,total,len(hits),flush=True);write(name+'hits.json',hits)
 write(name+'hits.json',hits);write(name+'near.json',top)
 print('complete',name,total,len(hits),len(top),flush=True)
def wide():
 jobs=[]
 for j,k in enumerate(base):
  for i,p in enumerate(routes(k)):jobs.append([k,p,100000000+j*1000+i,71])
 write('widecounts.json',dict(collections.Counter(j[0]for j in jobs)))
 savejobs(jobs,'wide',13500)
def focus():
 jobs=[]
 hits=read('widehits.json')
 for j,(k,near)in enumerate(read('widenear.json').items()):
  if not near:continue
  near.sort()
  if near[0][0]>.55*st[k][0][4]:continue
  for i in range(420 if near[0][0]<.17*st[k][0][4]else 108):
   _,q,sd=pick(near[:4]);p=q[:];r=pick([6,18,43,120,240])
   p[2]=max(0,p[2]+rr(-r,r+1))
   if rr(3)==0:p[4]=(p[4]%16384)+getGun(k,i)*16384
   elif p[4]>=16384:
    raw=p[4]//16384%5000;p[4]+=16384*max(-raw,rr(-r,r+1))
   if p[4]&1:
    p[5]=max(300,p[5]+rr(-r,2*r+1));p[6]=max(0,p[6]+rr(-r,r+1))
   if rr(4)==1:p[4]^=1;p[5:7]=[300 if p[4]&1 else 0,0]
   jobs.append([k,p,202000000+j*1000+i,71])
 savejobs(jobs,'deep',30000)
if __name__=='__main__':wide();focus()
