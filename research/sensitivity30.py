"""Replay both sides of the paired rear-hit check with identical inputs on each side."""
from gear import *
def flag(pl,sd,n):
 rows=''.join(line(pl,sd+i,71+3*i//n)for i in range(n))
 data=subprocess.run(['./gear','gear-study','30000'],input=rows,capture_output=True,text=True,check=True).stdout.splitlines()
 assert len(data)==n
 return {i for i,v in enumerate(data)if v[0]=='1'}
tests=read('recheck.json');out={}
for id,r in tests.items():
 if not r['rearWins']:continue
 z=[]
 for x in [0,8]:
  p=r['p'][:];p[7]+=x
  k=groupid(id);sd=r['seed'];n=r['n']
  hits=flag([k]+p,sd,n)
  if r.get('pre'):hits&=flag(first(p,id),sd+50000,n)
  z.append(hits)
 a,b=z;assert len(a)==r['w']
 out[id]=[len(a),len(b),len(a&b)]
 print(id,out[id],flush=True)
 if id=='真レ-43-1|19':
  write('hill-index.json',sorted(a))
  for i in a:
   q=line([k]+r['p'],sd+i,71+3*i//n)
   Path(f'hill{i}').write_text(subprocess.check_output(['./gear','gear-events','30000'],input=q,text=True))
 write('rear.json',out)
