"""Separate search for special bases and EX entry conditions. No rear-only victory can qualify."""
from hunt01 import *
def special():
 jobs=[]
 for i,k in enumerate(base):
  a,w=st[k]
  if not (a[9] or a[10] or any(x[8] for x in w)) or a[11]==2:continue
  ids=rank(k)[0]
  if not ids:continue
  for j in range(3300 if k.startswith('真レ-225-')else 230):
   pool=[u1 for u1 in [25]*6+[554,771,9,13,19,247,21,658]+ids[:6]if u1 in ids]
   use=[pick(pool)]
   if j%5==0 and a[0]>2:use=list(dict.fromkeys([pick(pool),pick(pool)]))
   p=plan(k,use,j)
   if j%3==0 and 25 in ids:p=mk(k,[25],0,rr(538,1370),pick([40000,20000,20950,40950,20016,20046,0]),rr(300,937),rr(0,144))
   jobs.append([k,p,215000000+10000*i+j,71])
 savejobs(jobs,'sp',15000)
def joint():
 fronts=read('front.json')
 jobs=[];allplans=[]
 for j,(k,pre)in enumerate(fronts.items()):
  target=S[k]['n']-1
  if target<1:continue
  pool=[i for i in eligible(k) if i in eligible(pre)]
  if not pool: continue
  strong=[i for i in [25,25,25,13,247,19,9,554,771,246,21,718,658,210,311,92,801,706] if i in pool] or pool
  for h in range(720):
   team=[pick(strong if h%4 else pool)]
   if target>1 and h%5!=1:team=list(dict.fromkeys([pick(strong)]+team))
   if target>2 and h%2:team=list(dict.fromkeys([pick(strong)]+team))
   p=plan(k,team,h);q=[p[0],pick([0,0,700000,680001,310002,0]) if len(team)>1 else 0,pick([0,0,0,rr(120,830)])]+p[3:]
   seed=228000000+j*100000+h
   jobs.extend([(k,p,seed,71),(pre,q,seed+50000,71)])
   allplans.append([k,p,q,seed])
 out=iter(batch(jobs,'jan',30000));pairs={};stats={}
 for k,p,q,seed in allplans:
  _,b=next(out);_,f=next(out);r=stats.setdefault(k,[0,0,0,0]);r[0]+=1;r[1]+=f[0];r[2]+=b[0];r[3]+=f[0]*b[0]
  if b[0] and f[0]:
   id=k+'|'+','.join(map(str,sorted(map(int,p[0].split(',')))))
   pairs.setdefault(id,[]).append([p,q,seed])
 write('joint.json',pairs);write('jointstat.json',stats);print('joint',stats,flush=True)
if __name__=='__main__':joint();special()
