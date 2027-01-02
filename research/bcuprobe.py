"""Generate numerical inputs for BCU checks without artwork. Run from the research folder or pass NGC_ROOT."""
import os,subprocess,json,gzip,collections
from pathlib import Path
root=Path(os.environ.get('NGC_ROOT',Path(__file__).resolve().parent.parent))
d=root/'data'
def js(name):
 s=(d/(name+'.js')).read_text().strip()
 return json.loads(s[s.index('{'):s.rindex('}')+1])
gates={**js('gates0'),**js('gates1')};y=js('year')
checks=[];stat={}
with gzip.open(root/'research/input01.gz','rt') as f:
 n,m,g=map(int,next(f).split())
 for which,sz,offset in [('U',n,7),('E',m,24)]:
  for j in range(sz):
   id,per,anim,*v=map(int,next(f).split());a=v[offset-2:]
   assert len(a)==122,(id,len(a))
   checks.append(' '.join(map(str,['SPEC',which,id,anim]+a)))
   stat[which,id]=[per,a]
for k,t in gates.items():
 for r in t[4]:checks.append(f'GATE {k} {t[2]} {r[3]} {int(t[5]>0)}')
for stage in ('真レ-225-1','真レ-225-2'):
 g=gates[stage]
 checks.append(' '.join(map(str,['TEST',g[2],len(g[4])]+[r[i]for r in g[4] for i in (1,2,3,4,7,8)])))
runs={};counted=collections.Counter()
def record(stage,q,x,w):
 if not x:return
 seed,reg=x[:2];runs[seed]=(stage,q,reg,w)
for cid,z in y['rows'].items():
 k=cid.split('|')[0];p=z['p']
 for a,b in z.get('rounds',[[None,z.get('x')]]):
  if a:record(z['first'],z['pre'],a,1)
  if b:record(k,p,b,1)
 if z.get('y'):record(k,p,z['y'],0)
for cid,z in y['examples'].items():record(cid.split('|')[0],z['p'],z['x'],1)
for k,z in y['audit']['reference'].items():record(k,z['p'],z['x'],int(z['w']>0))
cmds=[]
for sd,(stage,q,reg,w) in runs.items():cmds.append(' '.join(map(str,[stage]+q[:5]+[sd,reg]+q[5:])))
raw=subprocess.run(['./model','flow-events','30000'],input='\n'.join(cmds)+'\n',text=True,capture_output=True,check=True).stdout.splitlines()
input_runs=iter(runs.items());waiting=True
for row in raw:
 if waiting:
  sd,(stage,q,reg,w)=next(input_runs)
  checks.append(f'RUN {sd} {gates[stage][2]} 236000');waiting=False
 if ' | ' in row:
  vals=row.split(' | ')[0].split();op=vals[2]
  if op in ['fortress','castle','ally']:
   checks.append(f'HIT {"A" if op=="ally"else"B"} {vals[5]}');counted[op]+=1
 else:
  vals=row.split();assert int(vals[6])==sd and int(vals[8])==w
  checks.append(f'END {sd} {vals[11]} {vals[10]}');waiting=True
assert not next(input_runs,None)
cl=os.environ.get('BCU_CP','classes:lib/*')
result=subprocess.run(['java','-cp',cl,'Fixture'],input='\n'.join(checks)+'\n',capture_output=True,text=True)
print(result.stderr[-1150:]);assert result.returncode==0
cnt=collections.Counter();inputs=[];results={};detail=[];test={}
for row in result.stdout.splitlines():
 vals=row.split()
 if vals[0]=='SPEC':
  _,side,i,touch,cycle,interval=vals;i=int(i);touch=int(touch);cycle=int(cycle)
  period,a=stat[side,i]
  cnt[side]+=1
  alt=a[44] if a[45]>0 and a[44]>a[5] else a[5]
  old=min(a[44],a[5]) if a[45]>0 and a[44]>0 else a[5]
  cnt[side+'Reach']+=int(touch!=old);cnt[side+'V2Reach']+=int(touch!=alt);cnt[side+'Period']+=int(period!=cycle)
  inputs.append([side,i,touch,cycle,int(interval)])
 elif vals[0]=='END':
  sd=int(vals[1]);results[sd]=[int(vals[2]),int(vals[3]),vals[4]=='true']
  if not results[sd][-1]:detail.append([sd,runs[sd][0],vals[2:4]])
 elif vals[0]=='TRIGGER':
  print(row);test[vals[1]]=vals[2]
  assert vals[2]=='200#13,400#12,707#1,708#2,709#3,710#4,711#5,800#11,900#10,908#2,1000#9'
 elif vals[0]=='DIFF':cnt['diff']+=1;detail.append(vals)
print('events',dict(counted),'totals',dict(cnt),'anomalies',detail[:15])
assert len(results)==len(runs) and all(x[-1] for x in results.values())
assert len(test)==2 and len(inputs)==1024 and not (cnt['UPeriod'] or cnt['EPeriod'])
out=Path(os.environ.get('BCU_OUT','.'))
(out/'timings.tsv').write_text(''.join(' '.join(map(str,a))+'\n' for a in inputs))
(out/'probe.json').write_text(json.dumps(dict(stats=cnt,events=counted,terminal=results,flags=detail,trigger=test),ensure_ascii=False))
