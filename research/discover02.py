"""Open search, independent of the recorded-deck benchmark. Only target size is read from the new sheet."""
from expand02 import *
targets={k:v['n'] for k,v in read('latest.json').items()}
saved=read('baseline.json')
hints=collections.defaultdict(list)
for tag in ('branch','deep','adapt','refine','wide','transfer','sweep','sp','prior'):
 for k,rows in read('../jan/'+tag+'near.json').items():
  if k in base:
   for h,p,sd in rows:
    if len(p[0].split(','))<targets[k] and all(int(i)in eligible(k)for i in p[0].split(',')):hints[k].append((h,p))
for k in hints:hints[k].sort()
def discover():
 rng.seed(2793)
 tests={};best={};winners=collections.defaultdict(list);pool=collections.defaultdict(list)
 def consider(jobs,limit):
  for k,p,sd,v in scan(jobs,limit):
   w,t,first,h,us,rear,*more=v
   id=k+'|'+','.join(map(str,sorted(map(int,p[0].split(',')))))
   assert len(p[0].split(','))<targets[k]
   if w:
    if len(winners[id])<32:winners[id].append([p,sd,v,71])
   row=tests.setdefault(k,[0,0,0]);row[0]+=1;row[1]+=int(first>=0);row[2]+=w
   if first<0:continue
   if h>0 and (k not in best or best[k][0]>h):best[k]=[h,p,sd]
   a=pool[k];a.append([h,p,sd])
   if len(a)>14:a.sort();del a[7:]
  write('found02.json',winners);write('fail02.json',best);write('tally02.json',tests)
  print('discovery',len(tests),sum(v[0]for v in tests.values()),len(winners),sum(map(len,winners.values())),flush=True)
 jobs=[]
 for j,k in enumerate(base):
  cap=targets[k]-1
  if cap<1 or st[k][0][11]==2:continue
  pref,old,sets=rank(k)
  if not pref:continue
  for i in range(76):
   if i<22 and hints[k]:
    p=adjust(k,pick(hints[k][:7])[1],i)
   else:
    choice=pick([a for a in sets if a]or[pref])[:9]
    opts=[a for a in [25]*7+[247,9,13,19,554,658,771,21,718,284,700,801,728,246,92,613,851,311]+old if a in pref]
    ids=[pick(choice if i%5==0 else opts or pref)]
    if cap>=2 and i%4:
     if i%3==0 and 25 in pref and 25 not in ids:ids+=[25]
     for _ in range(4):
      if len(ids)>=cap:break
      b=pick(pick([choice,pref[:18],opts or pref,old or pref]))
      if b not in ids and b in pref:ids+=[b]
    p=create(k,ids,i)
   jobs.append((k,p,1180000000+j*200+i))
 consider(jobs,10500)
 for phaseNo in range(3):
  jobs=[]
  for j,k in enumerate(base):
   if not pool[k]:continue
   ls=sorted(pool[k]);lowest=ls[0][0]/max(1,st[k][0][4])
   if lowest<=0:continue
   if lowest>.61 and k not in ['真レ-225-1','真レ-225-2']:continue
   for i in range(360 if lowest<.25 else 140):
    p=adjust(k,pick(ls[:pick([1,3,6])])[1],i)
    jobs.append((k,p,1200000000+phaseNo*4000000+j*1000+i))
  consider(jobs,21000)
if __name__=='__main__':discover()
def push():
 rng.seed(190735)
 rows=read('matched.json');known={groupid(i)for i,v in rows.items() if v['w'] and not v['holdout']}
 best=read('fail02.json');hits=read('found02.json');tally=read('tally02.json')
 active={};m=read('mapmeta.json')
 for j,k in enumerate(base):
  if k in known or targets[k]<=1 or st[k][0][11]==2 or st[k][0][9]==712:continue
  pool=sorted(hints[k][:9]+([tuple(best[k][:2])] if k in best else []))
  if not pool or pool[0][0]>.54*m[k][2]:continue
  active[k]=pool
 print('selected',len(active),flush=True)
 for rnd in range(6):
  jobs=[]
  for j,(k,ls)in enumerate(active.items()):
   if not ls:continue
   h=ls[0][0]/m[k][2]
   if h<=0:continue
   for i in range(620 if h<.22 else 190 if h<.37 else 62):
    old=pick(ls[:pick([1,2,4,6])])[1];p=adjust(k,old,i)
    if i%8==0:p=old[:]
    if i%7==0:
     p[4]=(p[4]%16384)|1
     p[4]+=16384*(pick([40000,40000,20000,20000,50000,60000,80000,45000])+pick([rr(0,60),rr(0,440),rr(949,1320),rr(1400,1881)]))
    if i%6==0:p[5]=rr(300,771);p[4]|=1
    if i%3==1:p[6]=pauses(*[pick([0,0,2,4,rr(0,50),rr(50,240)])for _ in range(3)])
    if i%7==1:p[2]=rr(515,1200)
    if i%9==4:p[2]=max(0,old[2]-rr(1,580))
    if i%11==5 and ','in p[0]:p[1]=phase(rr(0,630),pick([127,0,rr(1,90)]),rr(0,65),pick([0,2,3,4,5,6]))
    jobs.append((k,p,1230000000+rnd*2000000+j*1000+i))
  for k,p,sd,v in scan(jobs,18000):
   if not active[k]:continue
   tally.setdefault(k,[0,0,0]);tally[k][0]+=1;tally[k][1]+=int(v[2]>=0);tally[k][2]+=v[0]
   if v[0]:
    id=k+'|'+','.join(map(str,sorted(map(int,p[0].split(',')))))
    hits.setdefault(id,[]).append([p,sd,v,71])
    if not v[5]:active[k]=[]
    continue
   if v[2]<0:continue
   if k not in best or v[3]<best[k][0]:best[k]=[v[3],p,sd]
   a=active[k]
   if any(x[1]==p for x in a[:7]):continue
   a.append((v[3],p));a.sort();del a[10:]
  write('more02.json',hits);write('closer02.json',best);write('total02.json',tally)
  print('turn',rnd,len(jobs),len(hits),[i for i in hits if i not in rows],flush=True)
