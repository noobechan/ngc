"""Materialize full frame streams and compare each outcome against jan-review."""
from check01 import *
from replay29 import capture,C
def review(p,sd,c):
 z=subprocess.run(['./jan','jan-review','30000'],input=line(p,sd,c),text=True,capture_output=True,check=True).stdout.split()
 return int(z[8]),list(map(int,[z[i]for i in (6,7,9,12,13,15,16,10,11,14,18,21)]))+[z[22]]
def produce():
 rows=read('current.json');examples=read('examples.json')
 jobs=[];links={};labels={}
 def record(k,p,sd,reg,win=1,key=None):
  v,x=review([k]+p,sd,reg)
  assert win==v,(k,p,sd,reg,win,v)
  jobs.append([key if key!=None else sd,[k]+p,sd,reg,win,x[2]])
  return x
 for id,z in rows.items():
  k=groupid(id);p=z['p']
  if not z['w']:
   if id in examples:
    ex=examples[id];ex['x']=record(k,ex['p'],ex['seed'],ex['reg'])
   if z['was'][0]or k.startswith('真レ-225'):
    if 'pre'not in z:z['y']=record(k,p,z['seed'],71,0)
   continue
  if z.get('pre'):
   val=next(testwork([(id,p,z['seed'])],z['n'],engine='jan'))
   assert val['g']==z['g']
   rr=[z['ex']]+[v for v in val['wins'] if v!=z['ex']]
   z['rounds']=[]
  else:rr=[z['ex']]
  for j in rr:
   sd=z['seed']+j;reg=71+j//(z['n']//3)
   x=record(k,p,sd,reg)
   if j==z['ex']:z['x']=x
   if z.get('pre'):
    fx=record(z['first'],z['pre'],sd+50000,reg)
    z['rounds'].append([fx,x])
    if j==z['ex']:z['fx']=fx
  if z.get('pre'):continue
  sd,reg=z['x'][:2]
  # Counterfactuals use the same initial seed. Identify the first actual event difference.
  for name in ('rear','full','off','none','late'):
   q=p[:]
   if name=='rear':
    if not z['rearWins']:continue
    q[7]|=8
   elif name=='full':
    if q[4]<16384:continue
    if q[4]//16384%10000>=5000:name='fast';q[4]-=5000*16384
    else:q[4]+=5000*16384
   elif name=='off':
    if not q[4]&1:continue
    q[4]-=1
   elif name=='none':q[4]%=16384
   else:q[2]+=30
   if q==p:continue
   w,y=review([k]+q,sd,reg)
   if not w:
    record(k,q,sd,reg,0,'b'+str(sd));links[str(sd)]=name;break
  for j in range(6):
   v,y=review([k]+p,z['seed']+j,71)
   if not v:
    z['y']=record(k,p,z['seed']+j,71,0);break
 write('yscores.json',rows);write('examples.json',examples);write('yjobs.json',jobs);write('ylinks.json',links)
 print(len(jobs),len(links),flush=True)
 for i,job in enumerate(jobs):
  capture(job,'jan')
  if i%20==0:print('recorded',i,flush=True)
def package(audit=None):
 rows=read('yscores.json');jobs=read('yjobs.json');links=read('ylinks.json')
 if audit:jobs+=audit["extraJobs"]
 facts={k:{} for k in ['files','notes','damage','observations','twins']};arc={};mass=0;num=200;frames=0
 for p in D.glob('field2??.js'):p.unlink()
 part={}
 for name,pl,sd,reg,w,end in jobs:
  b,m,hits,key,t,*_=read(C/(str(name)+'.json'))
  frames+=t
  if isinstance(name,str):
   ref=facts['observations'][sd]
   tag=links[str(sd)];at=next((min(x[0],y[0])for x,y in zip(ref[0]+[[999999]],m[0]+[[999999]])if x[:3]!=y[:3]),0)
   if tag=='rear':at=next((r[0]for r in ref[1]if r[1]=='rear'),at)
   if not at and tag in ('fast','full','none'):at=next((r[0]for r in ref[0]if r[1]=='fire'),0)
   if not at and tag=='off':at=next((r[0]for r in ref[1]if r[1]=='shot'),0)
   if not at or at>=end:continue
   facts['twins'][sd]=[tag,at,end]
  else:
   facts['notes'][sd]=key;facts['observations'][sd]=m;facts['damage'][sd]=hits
  if mass and mass+len(b)>365000:num+=1;mass=0
  facts['files'][name]=num
  with open(D/f'field{num}.js','a') as f:f.write('NGC.fields['+pack(name)+']="'+b+'";\n')
  mass+=len(b)
 examples=read('examples.json')
 for id,z in rows.items():
  if z['w']or id in examples:
   a=z if z['w']else examples[id]
   x=a['x'];p=a['p']
   arc[id]=[[p[:5]+[a['w'],a['n'],10 if z['w']else 11,x[1],x[0]]+x[2:8]+[x[-1]]+p[5:]],[]]
 if audit:
  controls=audit['controls'];near=audit['near']
 else:
  old=read('probe-gear.json');new=read('probe-jan.json');more=read('refhits.json')
  controls={k:[old[k][1],z[1],sum(len(v)for i,v in more.items()if groupid(i)==k),S[k]['ids']]for k,z in new.items()}
  # New search leads with a real HP trace. Keep separate from any observed win, never attach a rate.
  near={};seen={groupid(i) for i,v in rows.items()if v['w']or i in examples}
  for n in ('wide','deep','sweep','refine','branch','adapt','transfer','sp'):
   for k,ls in read(n+'near.json').items():
    if k in paired or k in seen or st[k][0][11]==2:continue
    for h,p,seed in ls:
     if h>read_meta[k][2]*.55 or k in near and near[k][0]<=h or len(p[0].split(','))>=S[k]['n']:continue
     near[k]=[h,p,seed]
 profiles=read('profile.json')
 totals=audit["totals"] if audit else {k:int(n)for path in ['search2.log','sp.log']for line in Path(path).read_text().splitlines()if line.startswith('complete ')for _,k,n,*rest in [line.split()]}
 extra=dict(rows=rows,front=read('front.json'),examples=examples,profile=profiles,controls=controls,near=near,totals=totals,joint=read('jointstat.json'),frames=frames)
 if audit:
  extra['audit']=audit['details']
  extra['model']='flow'
 for file,var,obj in [('run25','parts[25]',arc),('year','year',extra),('tracks','tracks',facts)]:
  (D/(file+'.js')).write_text('NGC.'+var+'='+pack(obj)+';\n')
 print('fields',num-199,'runs',len(facts['files']),'pairs',len(facts['twins']),'frames',frames,'near',len(near),flush=True)
if __name__=='__main__':
 read_meta=read('mapmeta.json')
 if len(sys.argv)==1:produce()
 package()
