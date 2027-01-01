from check01 import *
def update():
 # Old exploratory hits are never sufficient. Each becomes eligible for selection only after an actual win under this build.
 prev=read('priors.json')
 jobs=[]
 for id,z in prev.items():
  if not z['w']or groupid(id)in paired:continue
  jobs.append([groupid(id),z['p'],z['seed']+z['ex'],71+z['ex']//(z['n']//3)])
 savejobs(jobs,'prior',30000)
 choose()
 out=read('current.json');examples=read('examples.json')
 missing=[(id,z['p'],850000000+i*100000)for i,(id,z)in enumerate(prev.items())if id not in out]
 if missing:out.update(vet(missing,3000,'migrated'))
 # Include a held display of the disputed stage even when no rerun wins.
 for id,z in out.items():
  k=groupid(id);p=z['p']
  keys=[k]+([z['first']]if z.get('pre')else[])
  invalid=any(i not in eligible(s)for s in keys for i in map(int,p[0].split(',')))
  if invalid:z['holdout']='rules'
  if 'pre'in z:assert z['pre'][0]==p[0] and z['pre'][3:]==p[3:] and k in paired
  if not z.get('was'):z['was']=[0,0]
  if z['w'] and k in paired:assert z.get('pre') and z['w']<=min(z['f'],z['b'])
 write('current.json',out)
 print('rows',len(out),'examples',len(examples),'held',collections.Counter(z['holdout']for z in out.values()),flush=True)
def compare():
 out=read('current.json');trials=[];keys=[]
 for ix,(id,z)in enumerate(out.items()):
  if not z['w'] and not z['was'][0]:continue
  p=z['p'];e=p[4];probe={}
  ty=e//16384;gun=ty//10000*10000+ty%5000
  for tag in ['ref','fast','full','none','foundation','decor','orbs','rear']:
   q=p[:]
   if tag in ['fast','full','none']:q[4]=e%16384+(0 if tag=='none'or not ty else (gun+5000*(tag=='full'))*16384)
   if tag=='foundation':q[4]=e&~974
   if tag=='decor':q[7]&=8
   if tag=='orbs':q[3]=0
   if tag=='rear':q[7]|=8
   trials.append((id,q,689000000+ix*1000));keys.append(tag)
 result={}
 for (id,p,sd),name,z in zip(trials,keys,testwork(trials,150,engine='jan')):
  result.setdefault(id,{})[name]=[z['w'],z['touch'],z['n'],p[4]]
 write('profile.json',result);print('comparisons',len(trials)*150,flush=True)
if __name__=='__main__':update();compare()
