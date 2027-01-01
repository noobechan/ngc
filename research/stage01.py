"""Compare the bundled scenarios against JDB stage CSV and rebuild validated battle inputs.
jd contains <mapsyu>_<number>.json from static/data/ja/MapData. stages.json = stage_detail.json.
Run in a scratch directory with previous.in (the Dec 30 data.in.gz decompressed)."""
from probe01 import *
import re
jp=Path('../jdb/static/data/ja')
index={a['mapid_num']:a['mapsyu']for a in read('stages.json')}
links={4006:(1112,0),4007:(1114,0),4021:(1161,2),4025:(1222,0),4026:(48,0),4040:(1252,0),4053:(1306,0),4060:(25066,4),4065:(1377,0),4066:(1378,0),4067:(1379,0),4068:(13035,5)}
multi={int(l.split(',')[0]):[int(v)for v in l.split(',')[3:7]]for l in open(jp/'DataLocal/Map_option.csv') if l.split(',')[0].isdigit()}
limits=[list(map(int,l.split(',')[:9]))for l in open(jp/'DataLocal/Stage_option.csv')if l.split(',')[0].isdigit()]
meta={};front={};errors=[];checks=collections.Counter()
def fetch(mid,idx):
 fam='2Z_Inv' if mid==38000 else index[mid];p=Path(f'jd/{fam}_{mid%1000}.json')
 if not p.exists():p=jp/f'MapData/{fam}/{mid%1000}.json'
 lines=[z for k,z in read(p)['files'].items()if re.search(r'/stage.*_%02d\.csv$'%idx,k,re.I)]
 assert len(lines)==1,(mid,idx,p)
 nums=lambda l:[int(z)if re.fullmatch('-?[0-9]+',z.strip()) else 0 for z in l.split('//')[0].strip().split(',')]+[0]*15
 d=[nums(l)for l in lines[0].splitlines()if l and (l[0].isdigit() or l[0]=='-')]
 a,b=d[:2];ws=[]
 for v in d[2:]:
  if not v[0]:break
  if v[5]>100 and v[9]==100:v[5],v[9]=100,v[5]
  w=v[:6]+[v[8],v[9]or 100,v[13],v[12],v[11]or v[9]or 100,v[10]]
  ws.insert(0,w)
 assert ws
 return a,b,ws
def check(k,mid,idx,crown,base):
 a,b,w=fetch(mid,idx)
 prev,ws=st.get(k,st[base]);m=multi[mid][crown-1];cap=50;rules=[v[3:]for v in limits if v[0]==mid and v[1]==crown-1 and v[2] in (-1,idx)]
 for mask,maxn,row,lo,hi,grp in rules:
  if maxn:cap=maxn
 info=[m,mid//1000,b[0],b[1],b[2],b[3],min(50,b[5]),cap,b[6],b[8]]
 fields=['multi','class','width','hp','min','max','cap','units','base','guard']
 if k in st:
  for i,q in enumerate(info):
   if q!=prev[1+i]:errors.append((k,fields[i],prev[1+i],q))
  if ws!=w:
   diff=[(i,j,l,r)for i,(x,y)in enumerate(zip(ws,w))for j,(l,r)in enumerate(zip(x,y)) if l!=r]
   errors.append((k,'wave',len(ws),len(w),diff[:3]))
 for v in w:
  if v[0]not in e:raise ValueError(('no enemy',k,v[0]))
 checks['lines']+=len(w)
 checks['special']+=int(bool(b[6]));checks['gates']+=int(any(v[8]for v in w));checks['rules']+=int(bool(rules))
 allowed=prev[15+prev[13]:]
 for mask,maxn,row,lo,hi,grp in rules:
  allowed=[i for i in allowed if(not mask or (mask>>u[i][6])&1)and u[i][5]>=lo and(not hi or u[i][5]<=hi)]
 anchor=next((e[v[0]][24]*v[7]*m//10000 for v in w if v[0]==b[6]),b[1])
 meta[k]=[m,b[0],anchor,min(50,b[5]),[[v[0],v[2]*2,v[1],v[5],v[6],e[v[0]][24]*m*v[7]//10000,e[v[0]][29],2*v[3],2*v[4],v[8],e[v[0]][2],v[9],v[7],v[10]]for v in w if v[0]!=b[6]],b[6],cap,rules,b[1],mid,idx,b[8],b[2],b[3],b[4]]
 st[k]=([prev[0]]+info+[prev[11],len(w)]+prev[13:14+prev[13]]+[len(allowed)]+allowed,w)
 return a
for t in read('nms')['T']:
 k=t[0];mid=t[11];idx=int(t[31])-1
 check(k,mid,idx,t[5],k)
 if mid//1000==4:
  mi,j=links[mid]
  key={4006:'他-48-0',4007:'他-50-0',4060:'他-23-0'}.get(mid,'PRE'+k)
  a=check(key,mi,j,t[5],k)
  front[k]=key
  print(k,mi,j,'EX',a[:6])
print(len(meta),checks,len(errors),collections.Counter(x[1]for x in errors))
print(errors[:8])
write('maperrors.json',errors);write('mapmeta.json',meta);write('front.json',front)
if '--apply'in sys.argv:
 assert not errors,errors[:4]
 data=Path('previous.in').read_text().splitlines();n,f,s=map(int,data[0].split())
 with open('data.in','w')as file:
  print(n,f,len(st),file=file);print(*data[1:1+n+f],sep='\n',file=file)
  for k,(a,w)in st.items():
   print(k,*a,file=file)
   for v in w:print(*v,file=file)
