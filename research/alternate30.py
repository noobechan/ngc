"""Package the two separately validated openings and every winning exploratory setting."""
from gear import *
from replay29 import capture,C
val=read('rescue-val.json');scan=read('rescue-scan.json')
out=dict(results=val,files={},observations={},damage={},notes={});arc={}
for id,rec in val.items():
 rows=[]
 for p,w,sd in scan[id]:
  if not w:continue
  r=next(testwork([(id,p,sd)],30))
  assert r['w']==w and not r.get('pre')
  rows.append(r)
 if rec.get('val',{}).get('w'):rows.insert(0,rec['val'])
 if not rows:continue
 frames=[]
 for r in rows:
  j=r['ex'];seed=r['seed']+j;reg=71+j//(r['n']//3)
  p=r['p'];pl=[groupid(id)]+p
  z=subprocess.check_output(['./gear','gear-review','30000'],input=line(pl,seed,reg),text=True).split()
  assert int(z[8])
  x=list(map(int,[z[i]for i in (6,7,9,12,13,15,16,10,11,14,18,21)]))+[z[22]]
  frames.append(p[:5]+[r['w'],r['n'],8 if r['n']==30 else 9,reg,seed]+x[2:8]+[x[-1]]+p[5:])
  if r['n']==30:continue
  r['x']=x;r['alt']=1
  capture([seed,pl,seed,reg,1,x[2]])
  blob,moves,damage,notes,*_=read(C/(str(seed)+'.json'))
  assert not any(m[1]=='rear' for m in moves[1])
  idx=130+len(out['files'])
  out['files'][seed]=idx;out['observations'][seed]=moves;out['damage'][seed]=damage;out['notes'][seed]=notes
  (D/f'field{idx}.js').write_text('NGC.fields['+pack(seed)+']="'+blob+'";\n')
 arc[id]=[frames,[]];rec['size']=len(frames);rec['rare']=sum(a[5]==1 for a in frames)
out['tests']=sum(30*r['variants']for r in val.values())
(D/'alternate.js').write_text('NGC.alt='+pack(out)+';\n')
(D/'run24.js').write_text('NGC.parts[24]='+pack(arc)+';\n')
print(out['tests'],len(out['files']))
