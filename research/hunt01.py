"""Multi-phase search across all independent stages. Positive controls are held separate."""
from search01 import *
def controls(k,j):
 gun=pick([20000,20002,20016,20038,20054,20951,21051,25000,40000,40000,40003,40016,40045,40105,40951,41000,45000,getGun(k,j),getGun(k,j),0])
 snap=pick([0,300,300,300,300,300,rr(330,880),rr(895,1260)])
 hold=pick([0,0,0,0,5,15,40,rr(90,251)])
 return gun,snap,hold
def plan(k,ids,j):
 a,ws=st[k];cost=sum(u[i][5]for i in ids)
 rush=max(0,951-(a[3]-1700)//35)
 tm=pick([0,0,0,rush+rr(-80,160),rr(60,1750),rr(450,1150),rr(510,850),rr(0,535)])
 op=0
 if len(ids)>1:
  ids=sorted(ids,key=lambda i:u[i][5])
  if j%4==0:ids.reverse()
  op=pick([0,0,0,1,700000,680000+rr(1,5),740000+rr(1,4),850000+rr(0,110),890000+rr(1,4),910000+rr(1,125),930000+rr(0,161),940001,870000+rr(0,90),810000+rr(0,81),920000+rr(0,350)])
  if j%3:tm=pick([0,0,rr(0,520)])
 p=mk(k,ids,op,tm,*controls(k,j))
 if j%6==1 and u[ids[0]][3]:p[3]=1000000+pick([1000,2000,11000,10000])
 return p
def sweep():
 jobs=[]
 for index,k in enumerate(base):
  a,ws=st[k];ls,old,rs=rank(k)
  if not ls or a[11]==2 or a[9]and e[a[9]][24]<=10:continue
  priority=[i for i in [25]*9+[13,19,9,247,247,554,658,771,21,718]+old if i in ls]
  for j in range(250 if a[0]>=3 else 177):
   ids=[pick(priority or ls)]
   if 25 in ls and j<90:ids=[25]
   elif a[0]>=3 and j%4!=2:
    alt=pick([[i for i in [13,21,246,613,507,728,718,210,658,706,284,9,247,92,311,462,19,771]if i in ls],old,ls[:16],ls[:12]])
    ids=list(dict.fromkeys(([25] if 25 in ls and j%2 else ids)+[pick(alt or ls)]))
    if a[0]>=4 and j%4==3:ids=list(dict.fromkeys(ids+[pick(ls[:12])]))
   if any(i not in ls for i in ids):continue
   p=plan(k,ids,j)
   jobs.append([k,p,300000000+index*1000+j,71])
 savejobs(jobs,'sweep',7800)
def positive():
 jobs=[]
 for index,(k,t)in enumerate(S.items()):
  if not t['actual']:continue
  for j in range(1100):jobs.append([k,plan(k,t['ids'],j),320000000+index*2000+j,71])
 savejobs(jobs,'ref',30000)
def refine():
 jobs=[];bank=collections.defaultdict(list)
 for nm in ['wide','deep','sweep']:
  for k,vs in read(nm+'near.json').items():
   bank[k]+=vs
 for index,(k,z)in enumerate(bank.items()):
  z.sort();q=z[0][0]/st[k][0][4]
  if q>.76:continue
  for i in range(1150 if q<.3 else 430):
   d,p,seed=pick(z[:7]);p=p[:];h=pick([5,12,30,90,280])
   p[2]=max(0,p[2]+rr(-h,h+1))
   if rr(3)==0:p[4]=p[4]%16384+controls(k,i)[0]*16384
   elif p[4]>=16384:p[4]+=16384*max(-((p[4]//16384)%5000),rr(-h,h+1))
   if p[4]&1:
    p[5]=max(300,p[5]+rr(-h,2*h+1));p[6]=max(0,p[6]+rr(-h,h+1))
   if rr(5)==0:p[4]^=1;p[5:7]=[300 if p[4]&1 else 0,0]
   jobs.append([k,p,340000000+index*2000+i,71])
 savejobs(jobs,'refine',30000)
if __name__=='__main__':positive();sweep();refine()
