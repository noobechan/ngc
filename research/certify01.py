"""Re-run recorded results using only the release input, with an optional exhaustive --all."""
import tempfile,pathlib,json,gzip,subprocess,sys,os
P=pathlib.Path(__file__).resolve().parent;D=P.parent/'data'
def js(n):
 s=(D/(n+'.js')).read_text().strip();return json.loads(s[s.index('{'):s.rindex('}')+1])
Y=js('year');M={**js('gates0'),**js('gates1')};r=Y['rows']
def entry(k,p,sd,reg):return ' '.join(map(str,[k]+p[:5]+[sd,reg]+p[5:]))+'\n'
with tempfile.TemporaryDirectory()as work:
 os.chdir(work)
 pathlib.Path('data.in').write_bytes(gzip.decompress((P/'input01.gz').read_bytes()))
 opts=['-O3'] if '--all'in sys.argv else ['-O1','-fsanitize=undefined','-fno-sanitize-recover=all']
 subprocess.run(['g++','-std=c++17','-fopenmp',*opts,str(P/'measure.cpp'),'-o','model'],check=True)
 def run(cmd,tf=30000,mode='jan-study'):
  if Y.get("model")=="flow":mode=mode.replace("jan-","flow-")
  z=subprocess.run(['./model',mode,str(tf)],input=''.join(cmd),text=True,capture_output=True,env=dict(os.environ,OMP_NUM_THREADS='6'))
  assert z.returncode==0,z.stderr[:1200]
  return z.stdout.splitlines()
 probes=[];outcomes=[]
 for id,o in r.items():
  k=id.split('|')[0];p=o['p']
  if k in Y['front']:
   assert o.get('first')==Y['front'][k] and o['pre'][0]==p[0]and o['pre'][3:]==p[3:]
   assert o['w']==len(o.get('rounds',[]))<=min(o['f'],o['b'])
  for fx,x in o.get('rounds',[[None,o.get('x')]]):
   for a,stage,pl in [(x,k,p),(fx,o.get('first'),o.get('pre'))]:
    if not a:continue
    probes.append(entry(stage,pl,*a[:2]));outcomes.append((a,1))
  if o.get('y'):
   a=o['y'];probes.append(entry(k,p,*a[:2]));outcomes.append((a,0))
 for id,o in Y['examples'].items():
  probes.append(entry(id.split('|')[0],o['p'],o['seed'],o['reg']));outcomes.append((o['x'],1))
 for k,o in Y.get("audit",{}).get("reference",{}).items():
  probes.append(entry(k,o['p'],o['sd'],71));outcomes.append((o['x'],int(o['w']>0)))
 vals=run(probes)
 for (x,v),line in zip(outcomes,vals):
  a=list(map(int,line.split()));assert [a[0],a[1],a[2],a[3],a[4]]==[v,x[2],x[3],x[8],x[7]],(x,a)
 print('replay outcomes',len(vals),flush=True)
 tests=[entry(k,['25',0,0,0,1,300,0,0],5000+j,71)for j,k in enumerate(M)]
 assert len(run(tests,4800))==793
 for k,hp in [('真レ-225-1',1560000),('真レ-225-2',1800000),('他-32-0',2200000)]:
  z=run([entry(k,['25',0,0,0,1,300,0,0],100,71)],1,'jan-events')
  assert int(z[-1].split()[11])==hp,(k,z)
 print('stages',len(tests),'HP thresholds ok',flush=True)
 if '--all'in sys.argv:
  count=0
  for id,o in r.items():
   n=o['n'];k=id.split('|')[0]
   def phase(stage,p,off):
    raw=run([entry(stage,p,o['seed']+off+i,71+i//(n//3))for i in range(n)])
    return [int(line.split()[0])for line in raw]
   b=phase(k,o['p'],0);f=phase(o['first'],o['pre'],50000)if o.get('pre')else [1]*n
   if 'pre'in o:assert sum(f)==o['f']and sum(b)==o['b']
   w=[x*y for x,y in zip(f,b)]
   assert sum(w)==o['w']and [sum(w[i:i+n//3])for i in range(0,n,n//3)]==o['g'],id
   count+=n*(1+int('pre'in o))
  print('all',len(r),'decks',count,'battles reproduced')
