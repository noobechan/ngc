"""Cross-check the event stream against the raw tables, without trusting the hit range printed by the engine."""
from gear import *
def run():
 tests=read('recheck.json')
 assert len(tests)==len(plans)==239
 old=json.loads(subprocess.check_output(['node','-e',f"""let d=require('{R}/load29.js');console.log(JSON.stringify(Object.fromEntries(Object.values(d.C).filter(c=>c.r[0].w).map(c=>[c.id,c.r[0]]))))"""]))
 out={};counts=collections.Counter()
 def audit(id,pl,sd,reg,prior=False):
  zone=pl[0]; record=st[zone][0];o=pl[4]
  allowed=record[15+record[13]:]
  ids=list(map(int,pl[1].split(',')))
  flags=set()
  if len(ids)!=len(set(ids))or not set(ids)<=set(allowed):flags.add('deck')
  if 0<o<1000000 and (record[2]not in (0,13)or not any(u[t][3]for t in ids)):flags.add('legend')
  if o>=1000000:
   for j,val in enumerate([o//1000%1000,o%1000]):
    if val and (len(ids)<=j or not u[ids[j]][3]):flags.add('slot')
  trace=subprocess.run(['./gear','gear-events','30000'],input=line(pl,sd,reg),capture_output=True,text=True,check=True).stdout.splitlines()
  qty=collections.Counter();ready={};actors={};under=set();dead=set();last=0
  stats=collections.Counter()
  for row in trace[:-1]:
   v=row.split();t=int(v[0]);op=v[2]
   if op in ('U','E'):
    i,j=map(int,v[3:5]);actors[j]=i,op=='E'
    if op=='U'and i!=3599:
     stats['deploy']+=1
     if int(v[-3])<0 or i not in ids:flags.add('cost')
     if ready.get(i,0)>t:flags.add('reload')
     m=((o//1000 if ids.index(i)==0 else o)%1000)if o>=1000000 and ids.index(i)<2 else 0
     cd=u[i][4];ready[i]=t+cd-(cd*15//100 if m==11 and qty[i]%2==0 else 0);qty[i]+=1
   elif op in ('K','D'):dead.add(int(v[4]))
   elif op=='under':under.add(int(v[4]));stats['burrow']+=1
   elif op=='surface':under.discard(int(v[4]))
   elif op=='impact'and v[3]=='1':under.discard(int(v[5]))
   elif op=='fire':
    stats['fire']+=1
    if t-last<(1500 if pl[5]//16384%10000>=5000 else 950):flags.add('charge')
    last=t
   elif op=='direct':
    a,b,i,j=map(int,v[3:7]);x,y,ds,l,h=map(float,v[7:12])
    enemy=actors[a][1]; stats['enemy'if enemy else 'ally']+=1
    if actors[a]!=(i,enemy)or actors[b]!=(j,not enemy):flags.add('side')
    if {a,b}&under:flags.add('underground')
    if {a,b}&dead:flags.add('dead')
    s=e[i][24:]if enemy else u[i][7:]
    opts=[44]+[k+1 for k in [99,102]if s[k]]
    ranges=[sorted([s[k],s[k]+s[k+1]])if s[k+1]else [-s[9],s[5]]for k in opts]
    dist=(y-x)if enemy else (x-y)
    if [l,h]not in ranges or abs(dist-ds)>.02 or not l-.02<=dist<=h+.02:flags.add('reach')
    if not enemy and dist<0 and not s[45]:
     stats['rear']+=1
     if e[j][2]&128:stats['zombieRear']+=1
    if not enemy and s[32]and not u[i][2]&e[j][2]:flags.add('trait')
  val=trace[-1].split()
  if bool(int(val[8]))!=(int(val[10])>0 and int(val[11])<=0):flags.add('end')
  if not prior:
   counts.update(stats);counts['legs']+=1
  return dict(stats),int(val[8]),int(val[9]),sorted(flags)
 for id,r in tests.items():
  v=r.get('ex',0);sd=r['seed']+v;reg=71+v//(r['n']//3)
  result=audit(id,[groupid(id)]+r['p'],sd,reg)
  results=[result]
  if r.get('pre'):results.append(audit(id,[r['first']]+r['pre'],sd+50000,reg))
  score=collections.Counter()
  for a in results:score.update(a[0])
  flags=set.union(*(set(z[3])for z in results))
  if all(z[1]for z in results)!=bool(r['w']):flags.add('outcome')
  a=out[id]=dict(stats=dict(score),flags=sorted(flags))
  if id in old:
   b=old[id];res=[]
   for k,q,x in [(groupid(id),b['p'],b['x']),(b.get('first'),b.get('pre'),b.get('fx'))]:
    if q:
     z=audit(id,[k]+normalize(q),x[0],x[1],True)
     res.append([x[0],x[2],z[1],z[2]])
   a['historical']=res
  if flags:print(id,flags)
 write('audited.json',out);write('totals.json',dict(counts))
 print('events',dict(counts),'old',len(old),'still win',sum(all(v[2]for v in a['historical']) for a in out.values()if 'historical'in a))
if __name__=='__main__':run()
