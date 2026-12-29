"""Probe similar enemies, early movement and timings around the recovered plans."""
from lab29 import *
from strategies import T,rows
rng=random.Random(291226);rand=rng.randint;pick=rng.choice
data={};seen=collections.defaultdict(set)
for k,a,_,w,U,E in rows():
 if k in ['他-24-0','他-60-0','他-49-0','他-51-0']:continue
 j=14+a[13];allowed=[i for i in a[j+1:j+1+a[j]]if T[k][5]!=4 or U[i][6] in (1,2)]
 foes=set(i[0]for i in w if i[0]!=23 and i[0]in E)
 for i in foes:seen[i].add(k)
 data[k]=(a,allowed,foes,w)
def lists(k):
 a,allowed,foes,w=data[k];support=collections.Counter()
 for e in sorted(foes):
  for other in sorted(seen[e]):
   if T[other][14].split('?')[0]!=T[k][14].split('?')[0]:
     for i in T[other][10]:support[i]+=1/len(seen[e])/max(1,T[other][6])
 def score(i):
  per,anim,mask,slot,cd,cost,r,*s=U[i]
  dps=(s[3]+s[59]+s[60])/max(1,per)
  dmg=survive=cc=reach=bounty=0
  for e in sorted(foes):
   t=E[e];v=t[24:];m=t[2];match=m&mask
   damage=dps*(1+(3*s[30]+.8*s[23]+5*s[81]if match else 0))*(1+1.5*(s[105]and bool(m&2048))+.6*(s[97]and bool(m&1024)))
   if s[32]and not match:damage=0
   if m&8:damage=damage*(s[31]*.02)+1
   dmg+=damage*(1+(s[5]>v[5])*.68)
   survive+=s[0]*(1+(4*s[29]+1.5*s[23]+5*s[80]if match else 0))/max(v[3],1)
   cc+=(s[25]*s[26]*(not v[49])+s[27]*s[28]*(not v[50])+s[37]*s[38]*(not v[51])+s[92]*s[93]*(not v[79])+s[24]*30*(not v[48]))*bool(match)/max(1,per)+bool(v[35]and s[47])*95+s[95]*bool(t[16])+s[70]*bool(t[9])
   reach+=damage*(max(0,s[44]+s[45]-s[5])+s[35]+s[86]+s[113])
   bounty+=(damage*per>=v[0])*(1+s[33])*s[2]
  f=1+cost/1700
  return [support[i],dmg/f,survive*(1+s[2])**.5/(1+cd*cost)**.74,cc/f,reach/f,bounty/(cd+1),s[2]*s[3]/(s[13]+10)/f,s[2]*dps/f]
 vals={i:score(i)for i in allowed}
 return [[i for i in sorted(vals,key=lambda i:-vals[i][j])if vals[i][j]>0][:7]for j in range(8)]
def run(plans,start,end,limit):
 for it in range(0,len(plans),10000):
  g=plans[it:it+10000]
  res=invoke(''.join(line(q,start+it+j)for j,q in enumerate(g)),limit=limit)
  assert len(g)==len(res)
  for j,(p,r)in enumerate(zip(g,res)):end.write(pack([p,start+it+j,int(r[0])])+'\n')
  end.flush()
def explore():
 plans=[];init=read(R/'trial24.json')
 for p,sd,n,g,*_ in init:
  # search over the whole interval and local timing adjustments
  for j in range(7200 if not sum(g) else 840):
   q=p[:];radius=pick([4,15,31,62,135,310])
   q[3]=max(0,p[3]+rand(-radius,radius))
   if p[6] and rand(0,2):q[6]=max(300,p[6]+rand(-radius,radius));q[7]=max(0,p[7]+rand(-45,45))
   if p[5]>=16384:
    x=p[5]//16384%5000
    q[5]=p[5]+16384*(max(0,min(4800,x+rand(-radius,radius)))-x)
   if j%5==0:q[2]=pick([0,p[2],730000+rand(12,95),810000+rand(0,92),830000+rand(0,60)])
   plans.append(q)
 out=open('search.jsonl','w')
 run(plans,1900000000,out,19000);print('local',len(plans),flush=True)
 plans=[];use=set();pairs=set()
 for k,(a,allowed,foes,w)in data.items():
  if not foes:continue
  ideas=lists(k)
  chosen=set(sum([f[:4]for f in ideas],[]))
  chosen.update(i for i in T[k][10]if i in allowed)
  for i in allowed:
   q=U[i];spd=max(1,q[9]/2)
   t0=max(1,q[5]*100/835)
   for repeat in range(1+(i in chosen)*3):
    group=[i]
    if T[k][6]>=3 and (repeat in (1,3) or repeat==0 and i not in chosen and rand(0,1)):
     pool=sorted(chosen-{i})
     if pool:group.append(pick(pool))
    crew=','.join(map(str,group));use.update(group);pairs.add((k,tuple(sorted(group))))
    atk=max(0,int((a[3]-1650-q[12])/spd))
    delay=pick([0,max(0,int(t0+rand(-75,420))),rand(0,650)])
    when=max(300,int(max(delay,t0)+atk*.58+rand(-86,46)))
    mode=pick([0,0,730000+rand(15,89),810000+rand(2,90),830000+rand(1,50)]if len(group)==1 else [1,7,680001,700000,800000+rand(30,360),850000+rand(0,60),860000+rand(240,max(250,a[3]-1850))])
    orb=50000+i if q[3]and a[2]in(0,13)else 0
    aim=pick([0,300,when,when]);gun=pick([2,2,4,5,8,6,7,9,1])
    lag=pick([rand(0,98),min(4800,max(951,int(max(delay,t0)+atk-25+rand(-55,30))))])
    plans.append([k,crew,mode,delay,orb,(gun*10000+lag+pick([0,0,5000]))*16384+int(aim>0),aim,rand(0,59)if aim else 0])
 run(plans,1910000000,out,10200);print('broad',len(plans),len(pairs),len(use),flush=True)
if __name__=='__main__':explore()
