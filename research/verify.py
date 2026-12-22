"""Replay model checks from this directory. No external Python packages required."""
from pathlib import Path
import argparse,gzip,subprocess,json,tempfile,os,shutil
root=Path(__file__).resolve().parent
parser=argparse.ArgumentParser()
parser.add_argument('--all',action='store_true',help='Run every validation batch, including paired front stages')
parser.add_argument('--stage',help='Replay all batches for one stage key, e.g. 強襲-45-0')
args=parser.parse_args()
rows=json.loads((root/'checks.json').read_text(encoding='utf8'))
env=dict(os.environ,OMP_NUM_THREADS=os.environ.get('OMP_NUM_THREADS','6'))
def command(plan,seed,condition):
    return ' '.join(map(str,[*plan,seed,condition]))+'\n'
with tempfile.TemporaryDirectory() as tmp:
    with gzip.open(root/'data.in.gz','rb') as src,open(Path(tmp)/'data.in','wb')as dst:
        shutil.copyfileobj(src,dst)
    subprocess.run(['g++','-O3','-std=c++17','-fopenmp',str(root/'measure.cpp'),'-o','verify'],cwd=tmp,check=True)
    def simulate(lines):
        out=subprocess.run(['./verify','batch','30000'],input=lines,text=True,cwd=tmp,env=env,check=True,stdout=subprocess.PIPE).stdout
        return [line.split()for line in out.splitlines()]
    if not args.all and not args.stage:
        q=[r for r in rows if r['example']]
        out=simulate(''.join(command([r['key'],*r['lineup']],*r['example'][:2])for r in q))
        assert len(q)==len(out)
        for a,r in zip(out,q):
            assert int(a[8])==1 and [int(a[i])for i in [6,7,9,12,13,15,16,10,11,14,18,21]]+[a[22]]==r['example'],r
        print('Passed',len(q),'single-stage or back-stage winning examples')
    else:
        q=[r for r in rows if not args.stage or r['key']==args.stage]
        if not q:raise SystemExit('Unknown stage')
        for r in q:
            n=r['trials']
            def run(plan,offset):
                result=simulate(''.join(command(plan,r['seed']+i+offset,71+i//(n//3))for i in range(n)))
                assert len(result)==n
                return [int(a[8])for a in result]
            b=run([r['key'],*r['lineup']],0)
            f=run(r['first'],4500)if r['first']else[1]*n
            wins=[x*y for x,y in zip(b,f)]
            assert sum(wins)==r['wins'] and [sum(wins[i:i+n//3])for i in range(0,n,n//3)]==r['groups'],r
            print(r['key'],r['lineup'],sum(wins),'/',n,flush=True)
