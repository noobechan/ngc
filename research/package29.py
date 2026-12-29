from replay29 import *
def assemble(include_search):
 orig=read('tests.json');twins=read('twins.json');jobs=legacy()+read('jobs.json')
 base={};arc={};new=[];counts={};stats=[0]*5
 if include_search:
  stats,counts,arc=read('extended.json');new=read('fresh.json')
  for k,v in read('moretests.json').items():
    for o in v:o['policy']=-1;o.pop('original',None)
    orig.setdefault(k,[]).extend(v)
  twins.update(read('moretwins.json'));jobs+=read('morejobs.json')
 tuples=collections.defaultdict(list);extras={}
 for k,v in orig.items():
    v.sort(key=lambda r:-r['w']);rows=arc.setdefault(k,[[],[]])[0]
    for o in v:
     if not o['w']:continue
     p=o['p'];x=o['x']
     rows.insert(0,p[:5]+[o['w'],o['n'],6,x[1],x[0]]+x[2:8]+[x[-1],p[5],p[6]])
    if not v[0]['w'] and rows:
     a=rows[0];p=[k.split('|')[0]]+a[:5]+a[17:19]
     win,x=review(p,a[9],a[8]);assert win
     extras[k]=[a,x];j=[x[0],p,x[0],a[8],1,x[2]];jobs.append(j);capture(j)
    base[k]=[len(rows),sum(a[5]==1 for a in rows),counts.get(k,[0,0])[:2],rows[0]if rows else None]
 files={};notes={};cmd={};damage={};pair={};packno=0;size=0
 actors=events=frames=0;plots=0;wins=0
 for x in D.glob('field*.js'):x.unlink()
 for name,p,sd,c,win,end in jobs:
    b,logs,duels,events1,fr,ac,ev=read(C/(str(name)+'.json'))
    if isinstance(name,str):
     alt=logs[0];ref=cmd[sd][0]
     at=next((min(x[0],y[0])for x,y in zip(ref+[[99999]],alt+[[99999]])if x[:3]!=y[:3]),None)
     if at is None or at>=end:continue
     pair[sd]=[twins[str(sd)][0],at,end]
    else:
     cmd[sd]=logs;notes[sd]=events1;damage[sd]=duels;plots+=1;wins+=win
    actors+=ac;events+=ev;frames+=fr
    if size and size+len(b)>440000:packno+=1;size=0
    files[name]=packno
    with open(D/f'field{packno}.js','a')as f:f.write('NGC.fields['+pack(name)+']="'+b+'";\n')
    size+=len(b)
 combos=sum(len(v)for v in orig.values())
 info=dict(count=base,scans=stats,tests=orig,rare=extras,files=files,observations=cmd,notes=notes,damage=damage,twins=pair,pairs=read('comparisons.json')if Path('comparisons.json').exists()else {},metrics=dict(clips=plots,wins=wins,compared=len(pair),actors=actors,frames=frames,events=events,tests=combos*3000))
 print(info['metrics'],stats,sum(len(a[0])for a in arc.values()),flush=True)
 (D/'study.js').write_text('NGC.study='+pack(info)+';\nNGC.fields={};\n')
 (D/'run22.js').write_text('NGC.parts[22]='+pack(arc)+';\n')
 write(R/'trial29.json',read('fixed.json')+new)
if __name__=='__main__':assemble('all'in sys.argv)
