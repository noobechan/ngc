"""Secondary timing search on previously positive decks held back by the new tests.
Variant scores are training samples only. The separate validation never changes the main score.
"""
from gear import *
def sweep(p):
 out=[]
 def add(q):
  # Require front-facing direct hits from units without explicit LD/omni intervals.
  q[7]=p[7]%8+8
  if q not in out:out.append(q)
 add(p[:])
 for dt in [-90,-45,-22,-9,-3,3,9,22,45,90,150,240]:
  q=p[:];q[2]=max(0,p[2]+dt);add(q)
 for fire,hold in [(0,0),(300,0),(300,15),(300,45),(350,0),(475,0),(615,0),(900,0),(1200,0),(1450,0),(1700,0)]:
  q=p[:];q[4]=q[4]&~3073|int(bool(fire));q[5:7]=[fire,hold];add(q)
 for gun in [0,10005,10075,11000,11600,20030,20950,40015,40950,50020,60030,80950,90030]:
  for mx in ([0,1]if gun else [0]):add(equipped(p,gun,mx))
 if p[4]>=16384:
  for dt in [-60,-12,12,40,90,150]:
   a=p[4]//16384;g=(a//10000)*10000+max(0,a%5000+dt)
   for mx in [0,1]:add(equipped(p,g,mx))
 return out
tests=read('gearfinal.json');jobs=[];out={};chosen={}
for j,(id,r)in enumerate(tests.items()):
 if not plans[id][3]or r['w']and r['rearWins']<r['w']:continue
 for p in sweep(r['p']):
  jobs.append((id,p,817000000+j*200))
for (id,p,sd),z in zip(jobs,testwork(jobs,30,each=900),strict=True):
 rows=out.setdefault(id,[])
 rows.append([p,z['w'],sd])
 if z['w'] and z['w']>chosen.get(id,[0])[0]:chosen[id]=[z['w'],p]
write('rescue-scan.json',out)
print('scan',len(jobs),{k:v[0]for k,v in chosen.items()},flush=True)
jobs=[(id,a[1],821000000+100000*j)for j,(id,a)in enumerate(chosen.items())]
results={id:dict(variants=len(a),hits=sum(v[1]for v in a),routes=sum(bool(v[1])for v in a))for id,a in out.items()}
for (id,p,sd),z in zip(jobs,testwork(jobs,3000,each=3000),strict=True):
 assert not z['rearWins']
 results[id]['val']=z
 print(id,z['w'],flush=True)
write('rescue-val.json',results)
