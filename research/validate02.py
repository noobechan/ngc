"""Verify every timing group, EX pair, touch, rear hit count and first winning seed from the portable data."""
import gzip, json, os, pathlib, subprocess, sys, tempfile, collections
root=pathlib.Path(__file__).resolve().parent
def readJS(f):
 raw=(root.parent/'data'/(f+'.js')).read_text().strip()
 return json.loads(raw[raw.index('{'):raw.rindex('}')+1])
def run(data):
 jobs=collections.defaultdict(list)
 for key,z in data.items():jobs[z['n']].append((key,z))
 count=0
 for n,ls in jobs.items():
  step=max(1,12000//n)
  for offset in range(0,len(ls),step):
   group=ls[offset:offset+step]
   commands=[]
   for key,z in group:
    for k,p,d in [(key.split('|')[0],z['p'],0)]+([(z['first'],z['pre'],50000)]if z.get('pre')else[]):
     commands.extend(' '.join(map(str,[k]+p[:5]+[z['seed']+d+i,71+i//(n//3)]+p[5:])) for i in range(n))
   count+=len(commands)
   values=iter(subprocess.run(['./compute','flow-study','30000'],input='\n'.join(commands)+'\n',text=True,capture_output=True,check=True).stdout.splitlines())
   def fetch():return [list(map(int,next(values).split()))for _ in range(n)]
   for key,z in group:
    back=fetch();pre=fetch()if z.get('pre')else [[1,0,0,0,0,0]]*n
    assert z['touch']==sum(r[2]>=0 for r in back),key
    def split(a):return [sum(a[i:i+n//3])for i in range(0,n,n//3)]
    wins=[a[0]*b[0]for a,b in zip(back,pre)]
    if 'pre'in z:
     assert sum(t[0]for t in pre)==z['f']and sum(t[0]for t in back)==z['b']and split([t[0]for t in back])==z['bg']
     assert [i for i,w in enumerate(wins)if w]==z['wins'],key
    assert sum(wins)==z['w']and split(wins)==z['g'],key
    assert sum(w and a[5]+b[5]>0 for w,a,b in zip(wins,back,pre))==z['rearWins'],key
    if z['w']:assert wins[z['ex']]
   assert next(values,None)==None
   print(count,flush=True)
 print(len(data),'lineups',count,'battles checked')
if __name__=='__main__':
 obj=json.load(open(sys.argv[1]))if len(sys.argv)>1 else readJS('year')['rows']
 os.environ.setdefault('OMP_NUM_THREADS','6')
 with tempfile.TemporaryDirectory()as scratch:
  os.chdir(scratch)
  pathlib.Path('data.in').write_bytes(gzip.decompress((root/'input01.gz').read_bytes()))
  subprocess.run(['g++','-std=c++17','-fopenmp','-O3',str(root/'measure.cpp'),'-o','compute'],check=True)
  run(obj)
