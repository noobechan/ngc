"""Freeze new policies on disjoint seeds and maintain a separate archive of search-only wins."""
from recheck02 import *
from run01 import compare
def freeze():
 rows=read('matched.json');found=read('more02.json');tasks=[];examples={}
 latest=read('latest.json')
 for id,ex in read('../jan/examples.json').items():
  if list(batch([[groupid(id),ex['p'],ex['seed'],ex['reg']]],'jan',30000))[0][1][0]:
   ex['version']=2;examples[id]=ex
 for ix,(id,ls)in enumerate(found.items()):
  if id in rows:continue
  k=groupid(id)
  assert k not in paired and len(ls[0][0][0].split(','))<latest[k]['n']
  assert all(i in eligible(k)for i in map(int,ls[0][0][0].split(',')))
  tasks.append((id,ls[0][0],1480000000+ix*10000))
 for (id,p,sd),z in zip(tasks,testwork(tasks,3000,each=6000,engine='jan'),strict=True):
  z.update(version=2,was=[0,0],holdout='missing'if not z['w']else 'rear'if z['rearWins']==z['w']else '')
  rows[id]=z
  print('added',id,z['w'],z['holdout'],flush=True)
  if not z['w']:
   p,sd,v,reg=found[id][0]
   examples[id]=dict(p=p,n=1,w=1,seed=sd,reg=reg,version=2,gear=1,explore=1)
 write('current.json',rows);write('examples.json',examples)
 visible=[id for id,v in rows.items()if not v['holdout']and len(v['p'][0].split(','))<latest[groupid(id)]['n']]
 print('draft',len(rows),len(visible),len(set(map(groupid,visible))),len(examples),flush=True)
def compareOld():
 rows=read('current.json');jobs=[];out={}
 for id,z in rows.items():
  for stage,p,off in [(groupid(id),z['p'],0)]+([(z['first'],z['pre'],50000)]if z.get('first') else []):
   jobs.extend(line([stage]+p,z['seed']+off+i,71+i//50) for i in range(150))
 for mode in ['exact','flow']:
  vec=iter(subprocess.run(['./model',mode+'-study','30000'],input=''.join(jobs),text=True,capture_output=True,check=True).stdout.splitlines())
  for id,o in rows.items():
   back=[int(next(vec).split()[0])for _ in range(150)]
   front=[int(next(vec).split()[0])for _ in range(150)]if 'pre'in o else [1]*150
   out.setdefault(id,[]).append(sum(a*b for a,b in zip(back,front)))
  assert next(vec,None)==None
 write('side.json',out);print('matched V2',len(out),flush=True)
if __name__=='__main__':
 freeze();compare();compareOld()
