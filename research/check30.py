"""Use only the saved proposed settings from the exploratory search. Discard every pre-fix result."""
from gear import *
def run():
 chosen=read(R/'pilot.json')
 assert set(chosen)==set(plans)
 jobs=collections.defaultdict(list);out={}
 for j,(id,(_,p)) in enumerate(chosen.items()):
  _,front,_,wins,n,_=plans[id]
  jobs[3000 if wins else 120 if front else 600].append((id,p,630000000+j*120000))
 for n in (120,600,3000):
  for (id,p,seed),r in zip(jobs[n],testwork(jobs[n],n,each=5500)):
   if n<3000 and r['w']:
    jobs[3000].append((id,p,seed+10000))
    r['explore']=True
   out[id]=r
   if len(out)%10==0 or n==3000:print('checked',n,len(out),id,r['w'],time.time(),flush=True);write('recheck.json',out)
 write('recheck.json',out)
 print('fixed',len(out),sum(bool(r['w'])for r in out.values()),sum(r['n']for r in out.values()),flush=True)
if __name__=='__main__':run();compare()
