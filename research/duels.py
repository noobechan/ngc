"""Compile directly observed damage exchanges for the representative win/loss.
Run from the repository with Node, g++, Python 3. Requires no remote resources."""
import gzip,json,tempfile,subprocess
from pathlib import Path
from collections import defaultdict
root=Path(__file__).resolve().parent
jobs=json.loads(subprocess.check_output(['node',str(root/'load.js'),'pairs'],text=True))
out={}
with tempfile.TemporaryDirectory() as tmp:
    Path(tmp,'data.in').write_bytes(gzip.decompress((root/'data.in.gz').read_bytes()))
    subprocess.run(['g++','-O3','-fopenmp','-std=c++17',str(root/'measure.cpp'),'-o','model'],cwd=tmp,check=True)
    for job in jobs:
        run=subprocess.check_output(['./model','trace','30000'],cwd=tmp,text=True,input=' '.join(map(str,job))+'\n')
        lines=run.splitlines()
        assert lines[-1].split()[:8]==list(map(str,job))
        effects=defaultdict(lambda:[0,0,0,0,0,-1,-1])
        # 0..3 are basic, wave, surge and blast. 4 is enemy damage, 5/6 first contact frames.
        for line in lines[:-1]:
            a=line.split()
            if a[2] not in ('*e','*u'):continue
            i,j,kind=int(a[3]),int(a[5]),int(a[10])
            if a[2]=='*e':i,j,kind=j,i,4
            # Clamp to the target HP before this hit. Do not count overkill.
            q=effects[i,j];d=max(0,int(a[8])+min(0,int(a[9])))
            q[kind]+=d
            idx=6 if kind==4 else 5
            if q[idx]==-1 and d:q[idx]=int(a[0])
        out[job[6]]=[[i,j,*r]for (i,j),r in effects.items() if sum(r[:5])]
(root.parent/'data/base15.js').write_text('NGC.damage='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
print('Verified',len(out),'traces and',sum(len(a)for a in out.values()),'unit/enemy matchups')
