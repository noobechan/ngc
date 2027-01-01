from clip01 import *
d=json.loads((D/'year.js').read_text()[9:-2]);m=read('mapmeta.json')
near={};cmd=''
for k,(h,p,sd) in d['near'].items():
 cmd+=line([k]+p,sd,71)
res=subprocess.run(['./jan','jan-review','30000'],input=cmd,text=True,capture_output=True,check=True)
for (k,(h,p,sd)),l in zip(d['near'].items(),res.stdout.splitlines()):
 z=l.split(); assert int(z[6])==sd
 if int(z[8])or int(z[11])>.55*m[k][2]:continue
 x=list(map(int,[z[i]for i in (6,7,9,12,13,15,16,10,11,14,18,21)]))+[z[22]]
 near[k]=[p,x]
d['nearby']=near
d['eligible']={k:sorted(eligible(k))for k,t in m.items() if t[7]}
(D/'year.js').write_text('NGC.year='+pack(d)+';\n')
print(len(near))
