"""Second-pass search around almost successful controls. Adaptation never enters the probability estimate."""
from expand02 import *
def pursue():
 a=read('sample02.json');roster=read('latest.json')
 # Saved pilot of a previously observed run. Always re-integrate on the release build.
 leads={'塔-161-0':[["9",0,109,1013000,1330888705,631,1000080,0],1010056007]}
 pools={k:[(score(k,q['v']),q['p'])] for k,q in a.items()}
 for b in range(6):
  jobs=[];rng.seed(991000+b)
  for ix,(k,q)in enumerate(a.items()):
   if q['w']:continue
   ids=roster[k]['ids']
   if b==0 and k in leads:jobs.append([k,*leads[k]])
   for i in range(1350 if q['v'][2]>=0 and q['v'][3]<st[k][0][4]*.5 or len(ids)==1 else 680):
    old=pick(pools[k][:pick([1,1,3,6])])[1]
    p=adjust(k,old,i) if i%5 else create(k,ids,i)
    if i%9==0:p=old[:]
    elif i%7==0 and 25 in ids:
     p[2]=rr(536,1140) if i%2 else 0
     if len(ids)>1:
      p[1]=phase(rr(0,530),pick([0,127,rr(0,40)]),rr(0,51),pick([0,0,1,2,6]))
    elif i%4==1:
     p[4]=(old[4]%16384)|1
     n=pick([20000,20000,40000,40000,40000,45000,50000,60000,80000])
     p[4]+=16384*(n+pick([0,rr(0,85),rr(0,220),rr(940,1870)]))
    if i%3==0 or i%7==0:
     p[4]|=1;p[5]=pick([300,300,rr(300,619),rr(620,1060)])
     p[6]=pauses(*[pick([0,0,rr(0,96),rr(5,475)]) for _ in range(3)])
    if i%8==5:
     p[4]=(p[4]&~974)+2*pick([1,2,4,32,64,128,256,0])
    jobs.append((k,p,1300000000+b*1000000+ix*2000+i))
  for k,p,sd,v in scan(jobs):
   t=a[k];t['n']+=1;t['w']+=v[0];t['touch']+=int(v[2]>=0);t['clean']+=int(v[0] and not v[5]);t['live']+=int(v[4]>0 and not v[0])
   sc=score(k,v)
   if sc>score(k,t['v']):t.update(p=p,sd=sd,v=v)
   if oldPool:=pools[k]:
    if not any(pp==p for ss,pp in oldPool):
     oldPool.append((sc,p));oldPool.sort(reverse=True);del oldPool[9:]
  store('proof02',a)
  print(b,sum(t['n']for t in a.values()),sum(bool(t['w'])for t in a.values()),'still',[(k,t['v'][3])for k,t in a.items()if not t['w']],flush=True)
if __name__=='__main__':pursue()
def specials():
 a=read('proof02.json');roster=read('latest.json');rng.seed(7532027)
 for b in range(5):
  jobs=[]
  for ix,(k,q)in enumerate(a.items()):
   if q['w']:continue
   ids=roster[k]['ids'];r=st[k][0];o=q['p'];pt=q['v'][2]
   for i in range(1390 if (len(ids)==1 or q['v'][3]<.43*r[4]) else 840):
    p=adjust(k,o,i)if i%3 else create(k,ids,i)
    if 25 in ids or i%5==2:
     if i%4!=0:
      p[4]|=1;p[5]=pick([300,300,rr(315,771),rr(631,1190),max(300,o[5]+rr(-21,22))])
      p[6]=pauses(*[pick([0,0,rr(1,55),rr(45,310)])for _ in range(3)])
     if i%7==3:p[2]=rr(510,1210)
     if i%3:
      slot=pick([40000,40000,40000,40000,20000,20000,50000,60000,80000,90000,40000])
      p[4]=p[4]%16384+16384*(slot+pick([0,0,5000 if pt>1500 else 0])+pick([max(0,min(695,rr(0,640))),rr(0,80),rr(940,1550),min(4999,max(950,pt+rr(-180,390)))]))
    if len(ids)>1 and i%6==0:
     # Stagger the second slot until an economy or front-line condition is hit.
     p[0]=','.join(map(str,sorted(ids,key=lambda i:u[i][5])))
     p[1]=phase(rr(0,520),pick([127,0,0,rr(1,105)]),rr(0,42),pick([0,0,1,2,3,4,5,6]))
     p[3]=mk(k,list(map(int,p[0].split(','))))[3]
    if i%5==1 and r[2]not in(0,13):
     x=list(map(int,p[0].split(',')))
     p[3]=1000000+sum((1000 if j==0 else 1)*pick([11,10,13,1,2,23,25,26,27,3,4,15,31,22,0]) for j,z in enumerate(x[:2])if u[z][3])
     if p[3]==1000000:p[3]=0
    jobs.append((k,p,1350000000+b*1000000+ix*2000+i))
  for k,p,sd,v in scan(jobs):
   t=a[k];t['n']+=1;t['w']+=v[0];t['touch']+=int(v[2]>=0);t['clean']+=int(v[0] and not v[5]);t['live']+=int(v[4]>0 and not v[0])
   if score(k,v)>score(k,t['v']):t.update(p=p,sd=sd,v=v)
  store('end02',a)
  print(b,sum(t['n']for t in a.values()),sum(bool(t['w'])for t in a.values()),flush=True)
