"""Matched tests for 2 January. Work in the staging directory described in VERIFY02."""
from hunt01 import *
def rerun():
 previous=read('baseline.json');grouped=collections.defaultdict(list);out={}
 for id,v in previous.items():grouped[v['n']].append((id,v['p'],v['seed']))
 for n,jobs in grouped.items():
  for (id,p,sd),z in zip(jobs,testwork(jobs,n,each=6500,engine='jan'),strict=True):
   old=previous[id]
   assert z.get('pre')==old.get('pre'),(id,z.get('pre'),old.get('pre'))
   z.update(version=2,was=[old['w'],n],holdout='missing'if not z['w']else 'rear' if z['rearWins']==z['w']else '')
   if old.get('holdout')=='rules':z['holdout']='rules'
   out[id]=z
   if len(out)%16==0:print('audited',len(out),flush=True);write('matched.json',out)
 out={k:out[k]for k in previous}
 write('matched.json',out)
 print('all',len(out),sum(z['n']*(1+int('pre'in z))for z in out.values()),sum(z['w']>0 for z in out.values()),[(k,v['w'],v['f'],v['b']) for k,v in out.items()if 'pre'in v and v['w']],flush=True)
if __name__=='__main__':rerun()
def forts():
 rows=read('matched.json');groups=collections.defaultdict(list)
 for id,z in rows.items():
  if any(st[k][0][9] for k in [groupid(id)]+([z['first']]if 'pre'in z else [])):groups[z['n']].append((id,z['p'],z['seed']))
 for n,jobs in groups.items():
  for (id,p,sd),z in zip(jobs,testwork(jobs,n,engine='jan'),strict=True):
   z.update(version=2,was=rows[id]['was'],holdout='missing'if not z['w']else 'rear'if z['rearWins']==z['w']else '')
   print(id,z['w'],z['n'],flush=True);rows[id]=z
 write('matched.json',rows)
