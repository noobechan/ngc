"""Extract successful reduced-deck conditions from the original HTML and ZIP.
Usage: python extract_scenarios.py original.html verification.zip > scenarios.json
"""
import sys, json, re, zipfile
from collections import defaultdict
from pathlib import Path
html=Path(sys.argv[1]).read_text(encoding="utf-8")
rows=json.loads(re.search(r'<script[^>]*id="dataset"[^>]*>(.*?)</script>',html,re.S)[1])
lookup={r[0]:r for r in rows}
out=defaultdict(list)
with zipfile.ZipFile(sys.argv[2]) as z:
    for source in ('matfull9','scanraw9','locked9','repeat9','clock','ab9','boom9'):
        groups=defaultdict(lambda:[0,0,None])
        with z.open('raw/'+source+'.out') as f:
            for line in f:
                a=line.decode().split()
                r=lookup.get(a[0])
                if not r or len(a[1].split(','))>=r[6]:
                    continue
                key=tuple(a[:6]+[a[7]])
                v=groups[key]
                v[1]+=1
                if a[8]=='1':
                    v[0]+=1
                    v[2]=v[2] or a[6:]
        for key,(wins,trials,example) in groups.items():
            if wins:
                out[key[0]].append(dict(source=source,units=key[1],purchase=key[2],frame=int(key[3]),orb=key[4],gear=key[5],condition=key[6],wins=wins,trials=trials,percent=100*wins/trials,example=example))
print(json.dumps(out,ensure_ascii=False))
