"""Capture new trial wins and controlled comparison battles only after fixed runs complete.
Usage: python /repo/research/gear-film.py [capture|package]
"""
from gear import *
from replay29 import capture,C
def review2(p,sd,c):
 z=subprocess.run(['./gear','gear-review','30000'],input=line(p,sd,c),text=True,capture_output=True,check=True).stdout.split()
 return int(z[8]),list(map(int,[z[i]for i in (6,7,9,12,13,15,16,10,11,14,18,21)]))+[z[22]]
def rival(p):
 t=p[5]//16384
 if t:
  q=p[:];q[5]+=(-1 if t%10000>=5000 else 1)*5000*16384
  yield ('fast' if t%10000>=5000 else 'full'),q
 for tag,q in changes(p):
  if tag not in ('ref','base'):yield tag,q
def take():
 fixed=read('recheck.json')
 jobs=[];pairs={};scores={}
 for id,o in fixed.items():
  if not o['w']:
   # A lost run is available for every previous leading winner that vanished.
   if plans[id][3]:
    sd=o['seed'];p=[groupid(id)]+o['p']
    win,x=review2(p,sd,71)
    if not win:
     o['y']=x;jobs.append([sd,p,sd,71,0,x[2]]);scores[id]=o
   continue
  i=o['ex'];sd=o['seed']+i;reg=71+i//(o['n']//3)
  p=[groupid(id)]+o['p']
  for name,q,offset in [('fx',first(o['p'],id),50000),('x',p,0)]:
   if not q:continue
   m=sd+offset;win,x=review2(q,m,reg);assert win
   o[name]=x
   jobs.append([m,q,m,reg,1,x[2]])
   for tag,r in rival(q):
    wi,y=review2(r,m,reg)
    if not wi:
     pairs[m]=tag;jobs.append(['b'+str(m),r,m,reg,0,y[2]]);break
  # A loss with the same equipment is used in the damage comparison. It is not a second win.
  for j in range(16):
   if i==j:continue
   v=o['seed']+j
   wi,y=review2(p,v,71)
   if not wi:
    o['y']=y;jobs.append([v,p,v,71,0,y[2]]);break
  scores[id]=o
 write('gearjobs.json',jobs);write('gearpaired.json',pairs);write('scores.json',scores)
 print('recording',len(scores),len(jobs),flush=True)
 for i,job in enumerate(jobs):
  capture(job)
  if i%10==0:print(i,job[0],flush=True)
def packfilms():
 fixed=read('recheck.json');fixed.update(read('scores.json'))
 jobs=read('gearjobs.json');pairs=read('gearpaired.json')
 files={};duels={};logs={};notes={};links={};arc={};size=0;no=100
 for x in D.glob('field1??.js'):x.unlink()
 for name,p,sd,c,win,end in jobs:
  b,m,hits,key,*_=read(C/(str(name)+'.json'))
  if isinstance(name,str):
   ref=logs[sd][0]
   at=next((min(x[0],y[0])for x,y in zip(ref+[[99999]],m[0]+[[99999]])if x[:3]!=y[:3]),None)
   # Both profiles can fire at the same instant but have different power or duration.
   if pairs[str(sd)]in ('fast','full'):
    fires=[a[0]for a in ref+m[0] if a[1]=='fire']
    if fires:at=min(fires)
   if not at or at>=end:continue
   links[sd]=[pairs[str(sd)],at,end]
  else:logs[sd]=m;duels[sd]=hits;notes[sd]=key
  if size and size+len(b)>385000:no+=1;size=0
  files[name]=no
  with open(D/f'field{no}.js','a')as f:f.write('NGC.fields['+pack(name)+']="'+b+'";\n')
  size+=len(b)
 for id,o in fixed.items():
  if o['w']:
   x=o['x'];p=o['p']
   arc[id]=[[p[:5]+[o['w'],o['n'],7,x[1],x[0]]+x[2:8]+[x[-1]]+p[5:]],[]]
 facts=dict(files=files,observations=logs,damage=duels,twins=links,notes=notes)
 (D/'kit-tracks.js').write_text('NGC.kitTracks='+pack(facts)+';\n')
 (D/'run23.js').write_text('NGC.parts[23]='+pack(arc)+';\n')
 write('gearfinal.json',fixed)
 print('wins',len(arc),'tracks',len(files),'pairs',len(links),'packs',no-99,flush=True)
def rearclips():
 # Keep the cannon comparison, and add a second track with the same initial state and seed.
 fixed=read('gearfinal.json');clips={};files={};part=120
 for path in D.glob('field12?.js'):path.unlink()
 for id,r in fixed.items():
  if not r['w'] or r['rearWins']!=r['w']:continue
  sd,reg=r['x'][:2];p=[groupid(id)]+r['p'];p[-1]+=8
  wi,x=review2(p,sd,reg)
  if wi:continue
  name='r'+str(sd);capture([name,p,sd,reg,wi,x[2]])
  b=read(C/(name+'.json'))[0]
  events=read(C/(str(sd)+'.json'))[1][1]
  at=min(v[0] for v in events if v[1]=='rear')
  assert at<x[2]
  clips[sd]=['rear',at,x[2]];files[name]=part
  (D/f'field{part}.js').write_text('NGC.fields['+pack(name)+']="'+b+'";\n')
  part+=1
 write('rearclips.json',dict(files=files,twins=clips))
 print('rear comparison',clips)
def finish():
 fixed=read('gearfinal.json');eff=read('effects.json')
 assert set(fixed)==set(eff)==set(plans)
 total=sum(r['n']for r in fixed.values());pair=sum(map(len,eff.values()))*90
 audit=read('audited.json');rears=read('rear.json')
 for id,r in fixed.items():
  if r['rearWins']:r['rear']=rears[id]
  r['audit']=audit[id];a=audit[id];r['was']=plans[id][3:5]
  r['holdout']=('checks' if a['flags']else 'missing' if not r['w']else
    'rear'if a['stats'].get('zombieRear')or r['rearWins']==r['w']else
    'sensitive'if r['rearWins']and not r['rear'][2]else '')
 out=dict(alt=read('rearclips.json'),rows=fixed,compare=eff,n=90,count=total,pairs=pair,audit=read('totals.json'),
          battles=sum(r['n']*(1+int(bool(r.get('pre'))))for r in fixed.values()),
          controls=sum(len(eff[id])*90*(1+int(bool(r.get('pre'))))for id,r in fixed.items()))
 (D/'kit.js').write_text('NGC.kit='+pack(out)+';\n')
 print(total,pair,sum(r['w']>0 for r in fixed.values()))
if __name__=='__main__':
 for task in sys.argv[1:]:globals()[task]()
