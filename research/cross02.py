"""Paired sensitivity check with identical input rules and independent front-stage seeds.

Call from any directory with --write to regenerate the compact release file.
A run in the paired subset only counts when both its front and back stages win.
"""
import argparse
import gzip
import json
import os
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parent
DATA = ROOT.parent / 'data'


def entry(stage, plan, seed, mode):
    return ' '.join(map(str, [stage] + plan[:5] + [seed, mode] + plan[5:])) + '\n'


def evaluate(batch, cwd, model):
    lines = []
    for key, row in batch:
        n = row['n']
        assert n % 3 == 0
        inputs = [(key.split('|')[0], row['p'], 0)]
        if 'pre' in row:
            assert row['p'][0] == row['pre'][0] and row['p'][3:] == row['pre'][3:]
            inputs.append((row['first'], row['pre'], 50000))
        for stage, plan, offset in inputs:
            lines.extend(entry(stage, plan, row['seed'] + offset + j, 71 + j // (n // 3))
                         for j in range(n))
    values = subprocess.run(['./compute', model + '-study', '30000'], cwd=cwd, check=True,
                            input=''.join(lines), text=True, stdout=subprocess.PIPE)
    results = iter(values.stdout.splitlines())
    out = {}
    for key, row in batch:
        n = row['n']
        back = [tuple(map(int, next(results).split())) for _ in range(n)]
        front = ([tuple(map(int, next(results).split())) for _ in range(n)]
                 if 'pre' in row else [(1, 0, 0, 0, 0, 0)] * n)
        out[key] = [(a[0] * b[0], not (a[5] or b[5])) for a, b in zip(front, back)]
        if 'pre' in row and model == 'flow':
            assert sum(x[0] for x in front) == row['f'] and sum(x[0] for x in back) == row['b']
            assert [i for i, (w, _) in enumerate(out[key]) if w] == row['wins']
    assert next(results, None) is None
    return out


def compare(rows, cwd):
    audit = {}
    count = 0
    items = list(rows.items())
    while items:
        batch = []
        used = 0
        while items and used < 7000:
            key, row = items.pop(0)
            used += row['n'] * (1 + int('pre' in row))
            batch.append((key, row))
        primary = evaluate(batch, cwd, 'flow')
        second = evaluate(batch, cwd, 'cross')
        for key, row in batch:
            a, b = primary[key], second[key]
            m = row['n'] // 3
            def split(vals):
                return [sum(w for w, _ in vals[t:t+m]) for t in range(0, len(vals), m)]
            assert split(a) == row['g'] and sum(w for w, _ in a) == row['w'], key
            assert sum(w and not ok for w, ok in a) == row['rearWins']
            shared = [i for i, ((w, _), (v, _)) in enumerate(zip(a, b)) if w and v]
            clean = [i for i in shared if a[i][1] and b[i][1]]
            audit[key] = dict(groups=split(b), matched=len(shared), clean=len(clean),
                              altClean=sum(w and ok for w, ok in b),
                              sample=bool(row['w'] and row['ex'] in shared))
            if 'pre' in row:
                audit[key]['pairs'] = shared
        count += used
        print(f'{count:,} paired battle inputs checked', flush=True)
    return audit


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--write', action='store_true')
    args = p.parse_args()
    os.environ.setdefault('OMP_NUM_THREADS', '6')
    data = (DATA/'year.js').read_text()
    y = json.loads(data[data.index('{'):data.rindex('}')+1])
    assert y['model'] == 'flow'
    with tempfile.TemporaryDirectory() as cwd:
        Path(cwd, 'data.in').write_bytes(gzip.decompress((ROOT/'input01.gz').read_bytes()))
        subprocess.run(['g++', '-O3', '-std=c++17', '-fopenmp', str(ROOT/'measure.cpp'),
                        '-o', 'compute'], cwd=cwd, check=True)
        rows = compare(y['rows'], cwd)
    text = 'NGC.cross=' + json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + ';\n'
    out = DATA/'cross.js'
    if args.write:
        out.write_text(text, encoding='utf-8')
    else:
        assert text == out.read_text(encoding='utf-8')
    print('lineups', len(rows), 'different counts', sum(sum(v['groups']) != y['rows'][k]['w'] for k,v in rows.items()),
          'common win', sum(v['matched'] > 0 for v in rows.values()),
          'common without rear hits',sum(v['clean'] > 0 for v in rows.values()))


if __name__ == '__main__':
    main()
