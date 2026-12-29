from replay29 import *
def arrange(rows,prefix):
 jobs=[];obj=collections.defaultdict(list);twins={};old=read(R/'trial24.json');probes=0
 for j,(p,sd,n,g,w,l,touch)in enumerate(rows):
  r=dict(p=p[1:],n=n,w=sum(g),g=g,seed=sd,touch=touch,policy=j,mark=-1,tag=3)
  if j<len(old) and sd==old[j][1]:r['original']=old[j][3]
  obj[key(p)].append(r)
  for i in [w,l]:
   if i==None:continue
   c=71+i//(n//3);win,x=review(p,sd+i,c);assert win==int(i==w)
   r['x'if win else'y']=x
   if w!=None:jobs.append([x[0],p,x[0],c,win,x[2]])
   if not win:continue
   for tag,q in changes(p):
    if tag in ('ref','base'):continue
    wi,y=review(q,x[0],c);probes+=1
    if not wi:
     name='b'+str(x[0]);twins[x[0]]=[tag,y[2]]
     jobs.append([name,q,x[0],c,wi,y[2]]);break
 write(prefix+'jobs.json',jobs);write(prefix+'tests.json',obj);write(prefix+'twins.json',twins)
 print(len(rows),len(obj),len(jobs),len(twins),probes,flush=True)
 film(jobs)
if __name__=='__main__':
 if len(sys.argv)==1:arrange(read('fixed.json'),'')
 else:arrange(read('fresh.json'),'more')
