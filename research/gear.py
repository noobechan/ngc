"""Audit every listed deck, including paired stages. Run from a clean temporary folder.
python /repo/research/gear.py pilot fixed compare clips package
"""
from lab29 import *
import os, time
plans=read(R/'gear-input.json')
os.environ.setdefault('OMP_NUM_THREADS','8')
if not Path('data.in').exists():Path('data.in').write_bytes(gzip.decompress((R/'data.in.gz').read_bytes()))
if not Path('gear').exists():subprocess.run(['g++','-std=c++17','-O3','-fopenmp',str(R/'measure.cpp'),'-o','gear'],check=True)
st={};u={};e={}
with open('data.in')as f:
 a,b,c=map(int,next(f).split())
 for table,n in [(u,a),(e,b)]:
  for _ in range(n):
   i,*v=map(int,next(f).split());table[i]=v
 for _ in range(c):
  k,*v=next(f).split();v=list(map(int,v));st[k]=(v,[list(map(int,next(f).split())) for j in range(v[12])])
def risk(keys):
 bases=collections.Counter();dec=collections.Counter()
 for k in keys:
  a,ws=st[k]
  for w in ws:
   if w[0]==23:continue
   y=e[w[0]];s=y[24:];weight=max(1,s[3])*w[10]*a[1]*(2 if w[6]else 1)
   for b in (1,2,4,32,64,128,256):
    if b&y[2]:bases[b]+=weight
   for j,p in enumerate([s[27],s[35],s[25],max(s[86],y[18]),s[37],y[14],s[92]],1):
    if p:dec[j]+=weight*p
 return [next(iter(q.most_common()),(0,0))[0]for q in [bases,dec]]
def normalize(p):
 a=p[:]
 if len(a)==5:a.extend([300 if a[4]&1 else 0,0])
 if len(a)==7:a.append(0)
 return a
def equipped(p,gun,upgrade=0):
 a=p[:];a[4]=(a[4]%16384)+16384*(gun+upgrade*5000 if gun else 0);return a
def first(p,id):
 _,pre,k,*_=plans[id]
 if not pre:return None
 q=normalize(pre);q[3:]=p[3:]
 if q[0]!=p[0]and q[3]>=1000000:
  # Same two slots in both waves, including reordered decks.
  gems=dict(zip(p[0].split(','),[(q[3]//1000)%1000,q[3]%1000]))
  v=[gems.get(i,0)for i in q[0].split(',')]
  if any(v[2:]):raise ValueError(id)
  q[3]=1000000+v[0]*1000+v[1]
 return [k]+q
def testwork(jobs,n,each=22000,engine='gear'):
 assert n%3==0
 fronts=read("front.json") if engine=="jan" else {}
 chunk=max(1,each//n)
 for pos in range(0,len(jobs),chunk):
  batch=jobs[pos:pos+chunk];q=[];join=[]
  for id,p,sd in batch:
   front=first(p,id) if id in plans else None;k=id.split('|')[0]
   if engine=='jan' and k in fronts:
    if not front:front=[fronts[k]]+p
    # Matching lineup, slot order, gear and sniper. Only the sequence of purchases may change.
    front=[fronts[k],p[0],front[2],front[3]]+p[3:]
    assert front[1]==p[0] and front[4:]==p[3:]
   for pl,off in [([k]+p,0),(front,50000)]:
    if pl:q.extend(line(pl,sd+off+i,71+i//(n//3))for i in range(n))
   join.append(front)
  r=subprocess.run(['./'+engine,engine+'-study','30000'],input=''.join(q),capture_output=True,text=True,check=True)
  out=iter(r.stdout.splitlines())
  for (id,p,sd),front in zip(batch,join):
   rows=[list(map(int,next(out).split()))for i in range(n)]
   fv=[list(map(int,next(out).split()))for i in range(n)]if front else []
   fs=[v[0]for v in fv]if front else [1]*n
   if front and engine=='jan':
    for r,f in zip(rows,fv):r[5]+=f[5]
   w=[row[0]*s for row,s in zip(rows,fs)]
   group=lambda v:[sum(v[i:i+n//3])for i in range(0,n,n//3)]
   z=dict(p=p,n=n,seed=sd,w=sum(w),g=group(w),touch=sum(v[2]>=0 for v in rows),mark=-1,gear=1)
   if front:
    b=[row[0]for row in rows];z.update(f=sum(fs),b=sum(b),bg=group(b),pre=front[1:],first=front[0])
   z['rearWins']=sum(rr[5]>0 and win for rr,win in zip(rows,w))
   if front and engine=='jan':z['wins']=[j for j,both in enumerate(w)if both]
   if z['w']:z['ex']=next((j for j,rr in enumerate(rows)if w[j]and not rr[5]),w.index(1))
   yield z
  assert next(out,None)==None
def groupid(id):return id.split('|')[0]
def picks(id):
 base,pre,sk,ow,on,alt=plans[id];k=groupid(id);a=st[k][0]
 floor,deco=risk([k]+([sk]if sk else []));variants=[]
 for origin in [base]+alt:
  p=normalize(origin);t=p[4]//16384;g=(t//10000)*10000+t%5000
  p[7]=deco
  if not p[4]&974:p[4]|=floor*2
  units=list(map(int,p[0].split(',')))
  able=[i for i,j in enumerate(units)if u[j][3]]
  if p[3]==0 and able:
   if a[2]in (0,13):p[3]=50
   elif able[0]<2:
    m={1:1,2:2,4:23,32:3,64:25,128:26,256:27}.get(floor,11)
    p[3]=1000000+m*(1000 if not able[0]else 1)
  if p[3]and p[3]<1000000 and (not able or a[2]not in (0,13)):p[3]=0
  def add(x):
   if x not in variants:variants.append(x)
  add(p)
  if not g:g=20028 if (a[4]>=600000 or pre)else 40020
  for lv in (0,1):add(equipped(p,g,lv))
  if origin==base:
   if deco or p[3]!=base[3]:add(normalize(base))
   if p[4]&974!=2*floor:
    z=p[:];z[4]=(p[4]&~974)|2*floor;add(z)
   if able and able[0]<2:
    for m in ([11,10] if not pre else [11]):
     z=p[:];z[3]=1000000+m*(1000 if not able[0]else 1);add(z)
 return variants
def pilot():
 jobs=[];out={}
 for i,id in enumerate(plans):
  for p in picks(id):jobs.append((id,p,110000000+i*500))
 for j,((id,p,seed),z) in enumerate(zip(jobs,testwork(jobs,60))):
  score=(z['w'],z.get('b',0)+z.get('f',0),z['touch'])
  if id not in out or score>out[id][0]:out[id]=[score,p]
  if not j%200:print('pilot',j,len(jobs),flush=True)
 write('pilot.json',out);print('pilot total',len(jobs)*60,sum(60*(1+bool(plans[id][1]))for id,p,sd in jobs),flush=True)
def fixed():
 picks=read('pilot.json');out={}
 for n in (3000,9000,30000):
  jobs=[(id,p,310000000+j*120000)for j,(id,(_,p))in enumerate(picks.items())if plans[id][4]==n]
  for (id,p,seed),r in zip(jobs,testwork(jobs,n)):
   out[id]=r
   if len(out)%10==0:print('checked',len(out),id,r['w'],time.time(),flush=True);write('recheck.json',out)
 write('recheck.json',out)
 print('fixed',len(out),sum(bool(r['w'])for r in out.values()),sum(r['n']for r in out.values()),flush=True)
def compare():
 fixed=read('recheck.json');jobs=[];tags=[]
 for j,(id,z)in enumerate(fixed.items()):
  p=z['p'];t=p[4]//16384;g=t//10000*10000+t%5000
  if not g:g=20028 if st[groupid(id)][0][4]>=600000 or z.get('pre')else 40020
  for k in ['ref','fast','full','none','foundation','decor','orbs','rear']:
   a=p[:]
   if k in ('fast','full','none'):a=equipped(a,0 if k=='none' else g,int(k=='full'))
   if k=='foundation':a[4]&=~974
   if k=='decor':a[7]=0
   if k=='orbs':a[3]=0
   if k=='rear':a[7]+=8
   if k in ('foundation','decor','orbs')and a==p:continue
   jobs.append((id,a,550000000+j*10000));tags.append(k)
 out=collections.defaultdict(dict)
 for i,(tag,(id,p,sd),r)in enumerate(zip(tags,jobs,testwork(jobs,90),strict=True)):
  out[id][tag]=[r['w'],r.get('f'),r.get('b'),p[4],r['touch']]
  if not i%120:print('compare',i,len(jobs),flush=True);write('effects.json',out)
 write('effects.json',out);print('paired',len(jobs)*90,flush=True)
if __name__=='__main__':
 for task in sys.argv[1:]:globals()[task]()
