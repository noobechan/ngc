"""Shared candidates for comparing engines on the 37 reduced decks. Never count these as predictions."""
from gear import *
S=read('stage.json')
def mk(k,ids,mode=0,delay=0,gun=0,snap=300,hold=0,orb=None,decorate=True):
 a,ws=st[k];mask,dec=risk([k])
 ids=list(map(int,ids));able=next((i for i,j in enumerate(ids)if u[j][3]),None)
 if orb==None:
  orb=0
  if able!=None:
   if a[2]in (0,13):orb=50
   elif able<2:orb=1000000+11*(1 if able else 1000)
 return [','.join(map(str,ids)),mode,max(0,delay),orb,gun*16384+2*mask+int(bool(snap)),snap,hold,dec if decorate else 0]
def batch(jobs,eng='jan',limit=20000,chunk=4500):
 for i in range(0,len(jobs),chunk):
  rows=jobs[i:i+chunk]
  inp=''.join(line([k]+p,sd,reg)for k,p,sd,reg in rows)
  r=subprocess.run(['./'+eng,'gear-study' if eng=='gear'else 'jan-study',str(limit)],input=inp,capture_output=True,text=True,check=True)
  vals=r.stdout.splitlines();assert len(vals)==len(rows)
  for q,v in zip(rows,vals):yield q,list(map(int,v.split()))
def probe(eng):
 jobs=[];rng=random.Random(20270101)
 for j,(k,t) in enumerate(S.items()):
  if not t['actual']:continue
  a=t['ids'];maxd=max(1200,st[k][0][3]//2);allies=sorted(a,key=lambda i:u[i][5])
  for h in range(150):
   g=rng.choice([0,10030,20012,20036,21050,21500,30020,40000,40015,40950,45032,60010,80015,90010])
   if h<10:tm=0
   else:tm=rng.choice([0,150,450,560,660,830,1020,rng.randrange(maxd),rng.randrange(300,1150)])+rng.randrange(-60,61)
   ids=allies if h%3 else list(reversed(allies))
   op=rng.choice([0,0,1,700000,680001,680002,680004,850001,830010,810020,320790])if len(ids)>1 else 0
   p=mk(k,ids,op,tm,g,rng.choice([0,300,300,300,300,610,930,1240]),rng.choice([0,0,0,15,60]))
   jobs.append([k,p,1500000+j*500+h,71])
 rec={}
 for (k,p,sd,reg),vals in batch(jobs,eng,30000,450):
  row=rec.setdefault(k,[0,0,0,0,None]);row[0]+=1;row[1]+=vals[0];row[2]+=int(vals[2]>=0);row[3]+=int(vals[0]and not vals[5])
  if vals[0]and not row[-1]:row[-1]=[p,sd,vals]
 write('probe-'+eng+'.json',rec)
 print(eng,len(rec),sum(v[1]>0 for v in rec.values()),sum(v[1]for v in rec.values()),flush=True)
if __name__=='__main__':probe(sys.argv[1])
