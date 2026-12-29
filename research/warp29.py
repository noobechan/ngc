"""Extract warp initiation and enemy-as-base hits from the selected simulations."""
from replay29 import *
jobs=legacy()+read('jobs.json')+read('morejobs.json')
def captureMotion():
    motion={};idx=0;ev=[]
    for text in invoke(''.join(line(p,sd,c)for name,p,sd,c,_,_ in jobs),'events'):
        name,p,sd,c,won,end=jobs[idx]
        if ' | ' not in text:
            result=text.split();assert int(result[6])==sd and int(result[8])==won and int(result[9])==end
            if ev:motion[name]=ev
            idx+=1;ev=[];continue
        a=text.split(' | ')[0].split();op=a[2];f=int(a[0])
        if op=='warp':ev.append([f,op,int(a[3]),int(a[4]),float(a[5])])
        if op=='*u' and int(a[5])==maps[p[0]][2] and int(a[6])==1 and maps[p[0]][2]:ev.append([f,'fort',int(a[3]),int(a[4]),int(a[8])])
    assert idx==len(jobs)
    (D/'motion.js').write_text('NGC.motion='+pack(motion)+';\n')
    print(len(motion),sum(len(v) for v in motion.values()),sum(sum(e[1]=='warp'for e in v)for v in motion.values()))
if __name__=='__main__':captureMotion()
