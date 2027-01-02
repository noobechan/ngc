"""Check the fixed plans in frontier.html with the project's numeric model.
Run using the working directory of research/check_bcu.sh after bcuprobe.py.
The default replays baseline wins and the listed failure examples. --full also
replays every fresh sample on three configurations. No images or audio needed.
"""
import argparse
import collections
import json
import os
from pathlib import Path
import subprocess

def command(row, seed, mode):
    p = row['p']
    return ' '.join(map(str,[row['k']]+p[:5]+[seed, mode]+p[5:]))+'\n'

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--full', action='store_true')
    parser.add_argument('--model', default='./compute')
    parser.add_argument('--html', type=Path, default=Path(__file__).resolve().parents[1]/'frontier.html')
    parser.add_argument('--manifest', type=Path)
    args = parser.parse_args()
    if args.manifest:
        cases = json.loads(args.manifest.read_text())
    else:
        content = args.html.read_text(encoding='utf8')
        cases = json.loads(content.split('<script id="cases" type="application/json">')[1].split('</script>')[0])
    def run(engine, kind, lines):
        return subprocess.run([args.model, engine+'-'+kind,'30000'], input=''.join(lines),
                              text=True, capture_output=True, check=True).stdout.splitlines()
    calls = []
    counts = collections.Counter()
    for label,row in cases.items():
        size = row['n']
        def ctl(i):
            return 71 + i//(size//3)
        if args.full and size:
            for mode,t in row['tests'].items():
                winners = []
                clean = []
                for j in range(0,size,3000):
                    seq = [command(row,row['seed']+i,ctl(i)) for i in range(j,min(size,j+3000))]
                    answer = run(mode, 'study', seq)
                    assert len(answer)==len(seq)
                    for i,result in enumerate(answer,j):
                        event = list(map(int,result.split()))
                        if event[0]:
                            winners.append(i)
                            if not event[5]:
                                clean.append(i)
                assert winners==t['wins'] and clean==t['clean'],(label,mode)
                counts['tested'] += size
            assert row['matched']==sorted(set.intersection(*(set(v['clean']) for v in row['tests'].values())))
        scenarios = [(row['seed']+i,ctl(i),1) for i in row['tests'].get('flow',{}).get('wins',[])]
        if not size:
            scenarios.append((row['seed'],row['reg'],0))
        for j in range(0,len(scenarios),16):
            block = scenarios[j:j+16]
            seq = [command(row,sd,reg) for sd,reg,_ in block]
            trace = run('flow','events',seq)
            cursor = 0
            for line in trace:
                if cursor == len(block):
                    raise ValueError('extra trace line')
                sd,reg,win = block[cursor]
                if not calls or calls[-1].startswith('END '):
                    calls.append(f"RUN {sd} {row['hp']} 236000")
                if ' | ' in line:
                    v = line.split(' | ')[0].split()
                    if v[2] in ('fortress','castle','ally'):
                        side = 'A' if v[2]=='ally' else 'B'
                        calls.append(f'HIT {side} {v[5]}')
                        counts['hits'] += 1
                else:
                    v = line.split()
                    assert [int(a) for a in v[6:9]]==[sd,reg,win],(label,line)
                    if not size:
                        assert int(v[11])==row['remain']
                    calls.append(f'END {sd} {v[11]} {v[10]}')
                    counts['wins' if win else 'losses'] += 1
                    cursor += 1
            assert cursor==len(block)
        print(label, len(scenarios),flush=True)
    cp = os.getenv('BCU_CP','classes:lib/*')
    java = subprocess.run(['java','-cp',cp,'Fixture'],input='\n'.join(calls)+'\n',text=True,
                          capture_output=True,check=True)
    result = [l for l in java.stdout.splitlines() if l.startswith('END ')]
    assert len(result)==counts['wins']+counts['losses']
    assert all(l.endswith(' true') for l in result), [l for l in result if not l.endswith(' true')][:10]
    print(java.stderr[-380:])
    print(dict(counts))

if __name__=='__main__':
    main()
