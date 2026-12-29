"""Work from an empty folder. Run fixed before the remaining steps."""
from pathlib import Path
import subprocess,json,gzip,sys,random,collections,itertools
R=Path(__file__).resolve().parent
B=R.parent;D=B/'data'
def read(name):return json.loads(Path(name).read_text())
def pack(o):return json.dumps(o,ensure_ascii=False,separators=(',',':'))
def write(name,o):Path(name).write_text(pack(o)+'\n')
def key(p):return p[0]+'|'+','.join(sorted(p[1].split(','),key=int))
def line(p,sd,reg=71):return ' '.join(map(str,p[:6]+[sd,reg]+p[6:]))+'\n'
def invoke(s,mode='study',limit=30000):
 return subprocess.run(['./sim',mode,str(limit)],input=s,text=True,capture_output=True,check=True).stdout.splitlines()
def review(p,sd,c):
 z=invoke(line(p,sd,c),'review')[0].split()
 return int(z[8]),list(map(int,[z[i]for i in (6,7,9,12,13,15,16,10,11,14,18,21)]))+[z[22]]
def test(arms,n=3000):
 for idx in range(0,len(arms),max(1,24000//n)):
    batch=arms[idx:idx+max(1,24000//n)]
    s=''.join(line(p,sd+i,71+i//(n//3))for p,sd in batch for i in range(n))
    rows=invoke(s);assert len(rows)==len(batch)*n
    for j,(p,sd)in enumerate(batch):
      v=[list(map(int,r.split()))for r in rows[j*n:(j+1)*n]]
      g=[sum(r[0]for r in v[i:i+n//3])for i in range(0,n,n//3)]
      w=next((i for i,r in enumerate(v)if r[0]),None);l=next((i for i,r in enumerate(v)if not r[0]),None)
      yield [p,sd,n,g,w,l,sum(r[2]>=0 for r in v)]
def build():
 Path('data.in').write_bytes(gzip.decompress((R/'data.in.gz').read_bytes()))
 subprocess.run(['g++','-std=c++17','-O3','-fopenmp',str(R/'measure.cpp'),'-o','sim'],check=True)
def fixed():
 old=read(R/'trial24.json');a=[]
 for j,z in enumerate(test([i[:2]for i in old])):
    a.append(z);print(j,key(z[0]),z[3],old[j][3],z==old[j],flush=True)
    write('fixed.json',a)
def changes(p):
 yield 'ref',p
 for tag in ['fire','off','auto','early','late','base']:
    q=p[:]
    if tag=='fire':q[5]%=16384
    if tag=='off':q[5]&=~1;q[6]=q[7]=0
    if tag=='auto':
        if not p[6]:continue
        q[6]=300;q[7]=0
    if tag=='early':q[3]=max(0,p[3]-30)
    if tag=='late':q[3]+=30
    if tag=='base':q[4]=0
    if p!=q:yield tag,q
def controls():
 a=read('fixed.json');arms=[(j,tag,q)for j,(p,sd,n,g,*_)in enumerate(a)if sum(g) for tag,q in changes(p)]
 res=collections.defaultdict(dict)
 for (j,tag,q),r in zip(arms,test([(q,1920000000)for j,tag,q in arms],600),strict=True):res[j][tag]=[sum(r[3]),r[-1]]
 write('comparisons.json',res);print('Controls',len(arms)*600)
if __name__=='__main__':
 if not Path('sim').exists():build()
 for step in sys.argv[1:]:globals()[step]()
