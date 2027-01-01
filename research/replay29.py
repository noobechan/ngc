"""Capture motion exactly from the frame model. Run after lab29 and search29."""
from lab29 import *
import base64,concurrent.futures
C=Path('clips');C.mkdir(exist_ok=True)
from strategies import rows
maps={}
with open('data.in')as f:
 u,e,s=map(int,next(f).split())
 for j in range(u+e):next(f)
 for _ in range(s):
  k,*a=next(f).split();a=list(map(int,a));maps[k]=[a[3],a[4],a[9]]
  for __ in range(a[12]):next(f)
def legacy():
 return json.loads(subprocess.check_output(['node','-e',f"""
 let d=require('{R}/load.js'),out=[],id=new Set(Object.keys(d.drills));for(let c of Object.values(d.C)){{
 for(let r of c.r)for(let [x,k,p]of [[r.x,c.k,r.p],[r.fx,c.k==='他-24-0'?'他-23-0':'PRE'+c.k,r.pre]])if(x&&id.delete(String(x[0])))out.push([x[0],[k,...p,-1,0],x[0],x[1],1,x[2]]);
 if(c.scanExample&&id.delete(String(c.scanExample[0])))out.push([c.scanExample[0],[c.k,...c.one.slice(0,5),-1,0],...c.scanExample.slice(0,2),1,c.scanExample[2]])}}
 console.log(JSON.stringify(out))"""],text=True))
def capture(job,engine='gear'):
 name,p,sd,c,win,end=job;dest=C/(str(name)+'.json')
 if dest.exists():return name
 a={};moves=[];obs=[];seen=set();fx=[];bank=[];duel=collections.defaultdict(lambda:[0]*5+[-1,-1]);notes=[]
 frames=0
 v2=len(p)==9
 proc=subprocess.Popen(['./'+engine if v2 else './sim',engine+'-film' if v2 else 'film','30000'],stdout=subprocess.PIPE,stdin=subprocess.PIPE,text=True)
 proc.stdin.write(line(p,sd,c));proc.stdin.close()
 for row in proc.stdout:
  if row[0]=='@':
   t,j,x,h,flags,wind=map(int,row.split()[1:]);frames+=1
   z=a[j];z[4]=t;pos,states=z[6:8]
   if len(pos)>1 and x-pos[-1][1]==z[8] and t==pos[-1][0]+1:pos[-1]=[t,x]
   else:
    if pos:z[8]=x-pos[-1][1]
    pos.append([t,x])
   if not states or h!=states[-1][1] or flags!=states[-1][2] or (wind and wind<=z[9] and not flags&2) or bool(wind)!=bool(z[9]):states.append([t,h,flags,wind])
   z[9]=wind;continue
  if ' | 'not in row:result=row.split();continue
  l,r=row.split(' | ');t,_,op,*args=l.split();t=int(t);v=[int(float(x))for x in args];cash,us,them=map(int,r.split())
  if engine=='jan' and op in ('under','surface','rise','warp','revive','corpse','purge','blocked','guard','fortress'):
   fx.append([t,op]+v)
  if v2 and op=='direct':
   source,target,attacker,victim=v[:4]
   pos,to,dist,lo,hi=map(float,args[4:9])
   if a[source][2]<0 and dist<0:
    fx.append([t,'rear',source,target,pos,to])
    if ('rear',victim)not in seen:
     obs.append([t,'rear',victim,attacker,dist,lo,hi,v[9]])
     seen.add(('rear',victim))
  if v2 and op in ('under','surface','rise'):
   if (op,v[0])not in seen:obs.append([t,op,v[0],v[2]]);seen.add((op,v[0]))
  if v2 and op=='warp' and op not in seen:
   obs.append([t,op,v[0],v[1],v[2]]);seen.add(op)
  if v2 and op=='*u' and v[2]==maps[p[0]][2] and v[3]==1 and v[2]and'fort'not in seen:
   obs.append([t,'fort',v[0],v[1],v[5]]);seen.add('fort')
  if op in ('U','E'):
   i,j,h,x=v;a[j]=[j,i,1 if op=='E'else -1,t,t,h,[],[],None,0]
  if op=='wall':a[v[0]][5]=v[1]
  if op in ('*u','*e'):
   i,j,b,k,x,dmg,bal,kind=v;fx.append([t,'hit',j,k,dmg,kind])
   if op=='*e':i,b,kind=b,i,4
   if i!=3599:
    z=duel[i,b];q=max(0,dmg+min(0,bal));z[kind]+=q;idx=5+(kind==4)
    if q and z[idx]<0:z[idx]=t
   if op=='*u' and (op,kind)not in seen:seen.add((op,kind));notes.append([t,kind,i,b,dmg])
  if op in ('swing','shock','shot','kb','fatal','castle','ally','fire','lock','area','impact','zap','angel','dig','wall'):fx.append([t,op]+v)
  if op in ('U','fire','on','off')and v[0]!=3599:moves.append([t,op,v[0],cash,us,them])
  tok=(op,v[0]if op in ('K','E','dig')else 0)
  if op in ('fire','shot','shock','castle','ally','E','K','dig')and tok not in seen:
    seen.add(tok);obs.append([t,op,v[0]if v else 0])
  if op in ('U','K','D','castle','ally','fire','off','on','bank')or not bank or bank[-1][2:]!=[max(0,us),max(0,them)]:
   if bank and bank[-1][0]==t:bank.pop()
   bank.append([t,cash,max(0,us),max(0,them)])
 assert proc.wait()==0
 assert int(result[8])==win and int(result[9])==end,(job,result)
 length,hp,boss=maps[p[0]]
 actor=[z[:8]for z in a.values()if z[6]]
 if boss:hp=next((z[5]for z in actor if z[1]==boss and z[2]==1),hp)
 us,them=map(int,result[10:12]);bank.append([end,cash,max(0,us),max(0,them)])
 # encode piecewise-linear positions and piecewise-constant flags
 raw=pack([length,hp,end,actor,fx,bank,[],us,them]+([boss] if engine=='jan' else [])).encode()
 out=base64.b64encode(gzip.compress(raw,compresslevel=6,mtime=0)).decode()
 write(dest,[out,[moves,obs],[[i,b,*q]for(i,b),q in duel.items() if sum(q[:5])],notes,frames,len(actor),len(fx)])
 return name
def film(jobs):
 with concurrent.futures.ProcessPoolExecutor(3)as pool:
  for i,seed in enumerate(pool.map(capture,jobs)):print(i,seed,flush=True)
if __name__=='__main__':film(legacy() if len(sys.argv)==1 else read('jobs.json'))
