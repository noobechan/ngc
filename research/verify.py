"""Replay model checks from this directory. No external Python packages required."""
from pathlib import Path
import argparse,gzip,subprocess,json,tempfile,os,shutil
root=Path(__file__).resolve().parent
parser=argparse.ArgumentParser()
parser.add_argument('--all',action='store_true',help='Run every validation batch, including paired front stages')
parser.add_argument('--stage',help='Replay all batches for one stage key, e.g. 強襲-45-0')
parser.add_argument('--new',action='store_true',help='Reproduce the new fixed-plan trials')
parser.add_argument('--grid',action='store_true',help='Replay the input/cannon timing matrix')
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
    if args.grid:
        grids=json.loads((root/'timing.json').read_text(encoding='utf8'))
        total=0
        for cid,(p,n,first,cells) in grids.items():
            out=simulate(''.join(command([cid.split('|')[0],p[0],p[1],p[2]+dt,p[3],p[4]+dc*16384],first+i,71)
                                 for dt,dc,w,ex in cells for i in range(n)))
            assert len(out)==n*len(cells)
            for i,(dt,dc,w,ex) in enumerate(cells):
                passed=[int(a[6]) for a in out[i*n:i*n+n] if a[8]=='1']
                assert len(passed)==w and (passed[0] if passed else None)==ex,(cid,dt,dc)
            total+=len(out)
        print('Passed',total,'timing trials')
    elif not args.all and not args.stage and not args.new:
        q=[r for r in rows if r['example']]
        out=simulate(''.join(command([r['key'],*r['lineup']],*r['example'][:2])for r in q))
        assert len(q)==len(out)
        for a,r in zip(out,q):
            assert int(a[8])==1 and [int(a[i])for i in [6,7,9,12,13,15,16,10,11,14,18,21]]+[a[22]]==r['example'],r
        print('Passed',len(q),'single-stage or back-stage winning examples')
    else:
        q=[r for r in rows if (not args.stage or r['key']==args.stage) and (not args.new or r['seed']>=1350000000 and r['seed']<1590000000)]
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
