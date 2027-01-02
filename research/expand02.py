"""Use the recorded 37 lineups as an external reference. Do not add their victories to new candidate counts."""
from hunt01 import *
def pauses(a,b,c):return 1000000+a//2+b//2*256+c//2*65536
def phase(gap,early,late,trigger):
 return 1000000+gap+4096*early+524288*late+67108864*trigger
def create(k,ids,i):
 a,w=st[k];p=plan(k,ids,i)
 if i%5==0:return p
 ids=list(map(int,p[0].split(',')))
 cost=u[ids[0]][5];earliest=(100*cost+834)//835+1
 if len(ids)>1 and i%8==1:
  rng.shuffle(ids);p[0]=','.join(map(str,ids));p[3]=mk(k,ids)[3]
 if len(ids)>1:
  p[2]=pick([0,0,0,rr(0,640),rr(335,921),rr(0,2050)])
  p[1]=phase(pick([rr(0,340),rr(100,1520),0,rr(0,97)]),pick([0,0,rr(0,50),rr(52,127),127]),pick([0,0,rr(0,70)]),pick([0,0,0,0,0,1,2,3,4,5,6,7]))
 else:
  p[2]=max(0,earliest+pick([0,0,rr(0,211),rr(0,1440),rr(240,680),rr(600,2350)]))
  if i%4==2:p[1]=phase(0,0,rr(1,105),0)
 delay=pick([0,1,5,10,15,25,35,45,rr(0,98),rr(0,200),rr(200,760),rr(950,1730),rr(950,2460)])
 typ=pick([2,2,4,4,4,5,6,9]+([1]*3 if any(e[z[0]][2]&128 for z in w)else[])+[8,3,7])
 full=pick([0,0,0,0,5000])
 if typ==3:delay=max(delay,rr(949,1560))
 p[4]=p[4]%16384+16384*(typ*10000+delay+full)
 if i%4:
  p[4]|=1
  p[5]=pick([300,300,300,rr(310,699),rr(570,1250),rr(901,1730)])
  p[6]=pauses(*[pick([0,0,rr(0,81),rr(0,240),rr(100,511)])for _ in range(3)])
 if i%7==0 and u[ids[0]][3]:
  m=pick([11,10,13,15,22,{1:1,2:2,4:23,32:3,64:25,128:26,256:27}.get(risk([k])[0],11)])
  p[3]=1000000+1000*m
 if i%9==1:p[4]=(p[4]&~974)+2*pick([1,2,4,64,128,256,0])
 return p
def adjust(k,p,i):
 p=p[:];r=pick([3,6,12,21,33,90,140,350]);step=lambda:rr(-r,r+1)
 if rr(3):p[2]=max(0,p[2]+step())
 if p[1]>=1000000:
  v=p[1]-1000000
  span=v%4096
  p[1]+=max(-span,min(4095-span,step()))
  if rr(3)==1:p[1]+=4096*(rr(128)-v//4096%128)
 elif rr(9)==0 and ','in p[0]:p[1]=create(k,list(map(int,p[0].split(','))),i)[1]
 if rr(7)==0:p[4]=(p[4]%16384)+16384*controls(k,i)[0]
 elif p[4]//16384:
  off=p[4]//16384%5000
  p[4]+=16384*max(-off,min(4999-off,step()))
 if p[4]&1:
  if rr(3):p[5]=max(300,p[5]+step())
  if rr(3)!=0:
   vals=[(p[6]-1000000)//(256**n)%256*2 for n in range(3)] if p[6]>=1000000 else [p[6]]*3
   j=rr(3);vals[j]=max(0,min(510,vals[j]+step()))
   p[6]=pauses(*vals)
 elif rr(3)==0:p[4]|=1;p[5:7]=[300,0]
 return p
def scan(rows,limit=30000):
 for start in range(0,len(rows),2400):
  group=rows[start:start+2400]
  z=subprocess.run(['./model','flow-scan',str(limit)],input=''.join(line([k]+p,sd) for k,p,sd in group),text=True,capture_output=True,check=True)
  for job,r in zip(group,z.stdout.splitlines(),strict=True):
   v=list(map(int,r.split()));yield (*job,v)
def score(k,v):
 w,t,touch,h,us,rear,progress,meet,hit,loss,kills,casts=v
 return (w,not rear if w else 0, -t if w else -h,progress+min(2400,12*kills),us,-loss,t)
def store(path,bag):
 for k,v in bag.items():
  if 'p' in v:v['rank']=list(score(k,v['v']))
 write(path+'.json',bag)
def refs():
 # First repeat the 1,100 controls with identical RNG and then try new policies.
 rng.seed(20270101);jobs=[];data={};pools={}
 ordered=list(S);new=read('latest.json')
 for k in [i for i in S if S[i]['actual']]+[i for i in new if new[i]['actual']and not S[i]['actual']]:
  t=new[k];ix=ordered.index(k)
  data[k]=dict(n=0,w=0,touch=0,live=0,clean=0)
  for i in range(1100):jobs.append((k,plan(k,t['ids'],i),320000000+ix*2000+i))
 def gather(jobs):
  for k,p,sd,v in scan(jobs):
   a=data[k];a['n']+=1;a['w']+=v[0];a['touch']+=int(v[2]>=0);a['clean']+=int(v[0] and not v[5]);a['live']+=int(v[4]>0 and not v[0])
   z=score(k,v)
   if 'p'not in a or z>score(k,a['v']):a.update(p=p,sd=sd,v=v)
   pool=pools.setdefault(k,[]);pool.append((z,p));pool.sort(reverse=True);del pool[16:]
  store('sample02',data)
 gather(jobs)
 for a in data.values():a['repeat']=a['w']
 print('repeat',sum(bool(a['w'])for a in data.values()),flush=True)
 for rnd in range(9):
  jobs=[]
  for j,(k,t)in enumerate(data.items()):
   if t['clean']and rnd>0:continue
   ids=new[k]['ids'];rng.seed(24173+ordered.index(k)*10007+rnd)
   for i in range(780 if rnd==0 else 520):
    p=create(k,ids,i)if not rnd or i%4==0 else adjust(k,pick(pools[k][:pick([1,4,8,16])])[1],i)
    jobs.append((k,p,1010000000+rnd*1000000+j*2000+i))
  gather(jobs)
  print('round',rnd,'win',sum(bool(a['w'])for a in data.values()),'total',sum(a['n']for a in data.values()),flush=True)
if __name__=='__main__':refs()
