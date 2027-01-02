"""Use the numerical table from Fixture in a controlled NGC experiment."""
import json, os, subprocess
from pathlib import Path
from cross02 import entry
root=Path(__file__).resolve().parent.parent
d=root/'data'
def read(name):
 return json.loads(Path(name).read_text())
def js(file):
 return json.loads(file.read_text().strip().split('=',1)[1][:-1])
y=js(d/'year.js')
os.environ.setdefault('OMP_NUM_THREADS','6')
jobs=[];samples=[]
for key,row in y['rows'].items():
 k=key.split('|')[0]
 for i in range(150):
  reg=71+i//50
  jobs.append(entry(k,row['p'],row['seed']+i,reg))
  if 'pre'in row:jobs.append(entry(row['first'],row['pre'],row['seed']+50000+i,reg))
 for a,b in row.get('rounds',[[None,row.get('x')]]):
  if not b:continue
  samples.append((key,b[0],entry(k,row['p'],*b[:2]),entry(row['first'],row['pre'],*a[:2]) if a else ''))
 if key in y['examples']:
  q=y['examples'][key];b=q['x']
  samples.append((key,b[0],entry(k,q['p'],*b[:2]),''))
for key,row in y['audit']['reference'].items():
 b=row['x'];samples.append(('reference/'+key,b[0],entry(key,row['p'],*b[:2]),''))
def compute(mode):
 inp=''.join(jobs)+''.join(a+b for _,_,a,b in samples)
 res=subprocess.run(['./compute',mode+'-study','30000'],input=inp,text=True,stdout=subprocess.PIPE,check=True)
 it=iter(res.stdout.splitlines());out={}
 def one():return int(next(it).split()[0])
 for key,row in y['rows'].items():
  out[key]=[one()*(one() if 'pre'in row else 1) for _ in range(150)]
 rep={str(sd):one()*(one() if b else 1) for _,sd,_,b in samples}
 assert next(it,None) is None
 print(mode,len(jobs),len(rep),flush=True)
 return out,rep
main,old=compute('flow')
trial,rep=compute('bcu')
stats={}
for key,base in main.items():
 if key in y['audit']['vs']:assert sum(base)==y['audit']['vs'][key][1], key
 other=trial[key]
 stats[key]=[sum(base),sum(other),sum(u*v for u,v in zip(base,other))]
for key,sd,_,_ in samples:
 if not key.startswith('reference/'):assert old[str(sd)]==1
print('changed',sum(a!=b or a!=c for a,b,c in stats.values()),'samples changed',sum(old[i]!=v for i,v in rep.items()))
res=dict(rows=stats,sample=rep,battles=len(jobs),trials=len(stats)*150)
Path('trials.json').write_text(json.dumps(res,ensure_ascii=False))

saved=js(d/'bcu.js')
for part in (res,read('probe.json')):
 for k,v in part.items(): assert v==saved[k],k
print('Verified BCU inputs, selected samples, spawn comparisons and both base HP values.')
