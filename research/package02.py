"""Attach separately indexed benchmarks to observed replays without affecting rankings."""
from clip01 import *
import concurrent.futures
def makefilm(job):return capture(job,'jan')
def refpack():
 refs=read('end02.json');latest=read('latest.json');old=read('before.json');rr=read('refs.json');initial=read('probe-jan.json')
 jobs=[];controls={};refs_file={}
 for k,z in refs.items():
  s=latest[k];p=z['p'];sd=z['sd'];win,x=review([k]+p,sd,71)
  assert sorted(map(int,p[0].split(',')))==sorted(s['ids'])
  assert win==int(z['w']>0)and x[2]==z['v'][1]and x[8]==z['v'][3],k
  jobs.append([sd,[k]+p,sd,71,win,x[2]])
  prev=sum(len(v)for key,v in rr.items()if groupid(key)==k) if k in old else None
  controls[k]=[old.get(k,[0,0])[1],initial.get(k,[0,0])[1],z['repeat'],s['ids']]
  z.pop('rank',None);z.update(x=x,source=s['link'],prev=prev)
  refs_file[k]=[s['ids'],p,sd,z['n'],z['w'],z['v']]
 write('controls02.json',controls);write('observed.json',refs);write('extraJobs.json',jobs)
 with concurrent.futures.ProcessPoolExecutor(2)as pool:
  for i,sd in enumerate(pool.map(makefilm,jobs)):
   if i%6==0:print('ref',i,flush=True)
 print('controls',len(jobs),'runs',sum(z['n'] for z in refs.values()),'wins',sum(z['w']>0 for z in refs.values()),flush=True)
def final():
 refs=read('observed.json');rows=read('yscores.json')
 old=json.loads((D/'year.js').read_text()[9:-2]);latest=read('latest.json')
 near={};seen={groupid(i) for i,v in rows.items()if v['w']or i in read('examples.json')}
 for source in [old['near'],read('closer02.json')]:
  for k,(h,p,sd)in source.items():
   if k in paired or k in seen or st[k][0][11]==2 or k in near and near[k][0]<=h:continue
   if h>read_meta[k][2]*.55 or len(p[0].split(','))>=latest[k]['n']:continue
   win,x=review([k]+p,sd,71)
   if not win and 0<x[8]<=read_meta[k][2]*.55:near[k]=[x[8],p,sd]
 summary=read('total02.json')
 # Compare the first 150 with V2 on the same three blocks of 50, not the first 150 standard runs.
 details=dict(reference=refs,vs=read('side.json'),search=summary,day='2027-01-02',stamp='2027-01-02T00:19:45.234Z',profileTrials=150*sum(map(len,read('profile.json').values())))
 audit=dict(extraJobs=read('extraJobs.json'),details=details,controls=read('controls02.json'),near=near,totals={'ref':0,'adaptive':sum(a[0]for a in summary.values())})
 package(audit)
if __name__=='__main__':
 read_meta=read('mapmeta.json')
 if len(sys.argv)<2 or sys.argv[1]=='refs':refpack()
 else:final()
