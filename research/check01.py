"""Freeze lineups before an independent timing test. Never pool adaptive trials or revisions."""
from search01 import *
legacy=json.loads((D/'kit.js').read_text()[8:-2])['rows']
def vet(todo,n,name):
 out={}
 for (id,p,sd),z in zip(todo,testwork(todo,n,each=6000,engine='jan')):
  assert z['p']==p and z['seed']==sd
  z.update(version=1,holdout='' if z['w'] else 'missing',was=[legacy[id]['w'],legacy[id]['n']] if id in legacy else None)
  if z['w']and z['w']==z['rearWins']:z['holdout']='rear'
  if z['w']and st[groupid(id)][0][11]==2:z['holdout']='rules'
  out[id]=z
  if len(out)%15==0:print(name,len(out),len(todo),flush=True)
 print(name,len(out),sum(o['w']>0 for o in out.values()),flush=True);write(name+'.json',out)
 return out
def before():
 for j,n in enumerate([150,3000]):
  jobs=[(id,o['p'],711000000+idx*100000)for idx,(id,o) in enumerate(legacy.items())if bool(o['w'] or id in read('priorwins.json'))==bool(j)]
  vet(jobs,n,'old'+str(j))
def choose():
 outcomes={**read('old0.json'),**read('old1.json')}
 bag=collections.defaultdict(list)
 for nm in ['wide','deep','sweep','refine','branch','adapt','transfer','sp','prior']:
  if not Path(nm+'hits.json').exists():continue
  for id,ls in read(nm+'hits.json').items():
   if id in outcomes and not outcomes[id]['holdout']:continue
   k=groupid(id)
   if k in paired or st[k][0][11]==2 or S[k]['n']<=len(id.split('|')[1].split(',')):continue
   bag[id]+=ls
 todo=[]
 for i,(id,ls)in enumerate(bag.items()):
  ls.sort(key=lambda z:(z[2][5]>0,z[2][1]))
  rng.shuffle(ls);ls.sort(key=lambda z:z[2][5]>0)
  seen=set()
  for p,*rest in ls:
   if tuple(p)in seen:continue
   seen.add(tuple(p));todo.append((id,p,742000000+i*100000+len(seen)*1000))
   if len(seen)>=12:break
 best={}
 for (id,p,sd),o in zip(todo,testwork(todo,120,engine='jan')):
  merit=(o['w']-o['rearWins'],o['w'])
  if id not in best or merit>best[id][0]:best[id]=(merit,p)
 todo=[(id,x[1],780000000+i*100000)for i,(id,x)in enumerate(best.items())]
 fresh=vet(todo,3000,'fresh')
 examples={}
 for id,z in fresh.items():
  if id not in outcomes or not outcomes[id]['w'] or not z['holdout']:
   outcomes[id]=z
   if not z['w']:
    p,sd,v,r=bag[id][0];examples[id]=dict(p=p,n=1,w=1,seed=sd,reg=r,version=1,gear=1,explore=1)
 write('examples.json',examples);write('current.json',outcomes)
 print('all',len(outcomes),len(examples),len(bag),collections.Counter(o['holdout'] for o in outcomes.values()),flush=True)
if __name__=='__main__':(before if sys.argv[1]=='before'else choose)()
