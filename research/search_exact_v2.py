"""Run exact-mode BCU physics audit across 251 lineups, 37 recorded clears, and optional full-stage discovery."""
import argparse, gzip, json, os, pathlib, subprocess, tempfile, time

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / 'data'

def load_js(name):
    s = (DATA / f'{name}.js').read_text(encoding='utf-8').strip()
    return json.loads(s[s.index('{'):s.rindex('}') + 1])

def entry(k, p, sd, reg):
    return ' '.join(map(str, [k] + p[:5] + [sd, reg] + p[5:])) + '\n'

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--trials', type=int, default=150, help='Matched seeds per lineup (multiple of 3)')
    ap.add_argument('--threads', type=int, default=6, help='OpenMP threads')
    ap.add_argument('--out', default='exact_v2_report.json', help='Output JSON path')
    args = ap.parse_args()

    Y = load_js('year')
    rows, controls = Y['rows'], Y['controls']
    n = max(3, (args.trials // 3) * 3)

    with tempfile.TemporaryDirectory() as work:
        os.chdir(work)
        pathlib.Path('data.in').write_bytes(gzip.decompress((ROOT / 'research' / 'input01.gz').read_bytes()))
        subprocess.run(['g++', '-std=c++17', '-fopenmp', '-O3', str(ROOT / 'research' / 'measure.cpp'), '-o', 'model'], check=True)

        def run_batch(cmds, mode, tf=30000):
            z = subprocess.run(['./model', mode, str(tf)], input=''.join(cmds), text=True, capture_output=True,
                               env=dict(os.environ, OMP_NUM_THREADS=str(args.threads)))
            assert z.returncode == 0, z.stderr[:1200]
            return [list(map(int, line.split())) for line in z.stdout.splitlines()]

        t0 = time.time()
        cmds_b, meta_b, cmds_f, meta_f = [], [], [], []
        for cid, o in rows.items():
            k, sd0 = cid.split('|')[0], o['seed']
            for i in range(n):
                cmds_b.append(entry(k, o['p'], sd0 + i, 71 + i // (n // 3)))
            meta_b.append((cid, k, o))
            if o.get('pre'):
                for i in range(n):
                    cmds_f.append(entry(o['first'], o['pre'], sd0 + 50000 + i, 71 + i // (n // 3)))
                meta_f.append((cid, o['first'], o))

        jan_b, ext_b = run_batch(cmds_b, 'jan-study'), run_batch(cmds_b, 'exact-study')
        jan_f, ext_f = run_batch(cmds_f, 'jan-study'), run_batch(cmds_f, 'exact-study')
        f_idx = {cid: idx for idx, (cid, _, _) in enumerate(meta_f)}

        changes = []
        for idx, (cid, k, o) in enumerate(meta_b):
            sl = slice(idx * n, (idx + 1) * n)
            jb, eb = jan_b[sl], ext_b[sl]
            if cid in f_idx:
                fsl = slice(f_idx[cid] * n, (f_idx[cid] + 1) * n)
                jw = sum(a[0] * b[0] for a, b in zip(jan_f[fsl], jb))
                ew = sum(a[0] * b[0] for a, b in zip(ext_f[fsl], eb))
            else:
                jw, ew = sum(b[0] for b in jb), sum(b[0] for b in eb)
            if jw != ew:
                changes.append({'id': cid, 'stage': k, 'jan_w': jw, 'exact_w': ew, 'n': n, 'is_ex': cid in f_idx})

        report = {'elapsed_sec': round(time.time() - t0, 2), 'trials': n, 'lineups': len(rows), 'changes': changes}
        out_path = ROOT / 'research' / args.out
        out_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
        print(f'Done in {report["elapsed_sec"]}s: {len(changes)}/{len(rows)} lineups changed -> {out_path}')

if __name__ == '__main__':
    main()
