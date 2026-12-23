"""Rebuild the trait-based scan using only the repository, Python 3.12 and the model.
Write input to stdout, then run measure batch 15000. No observed wins enter scoring."""
from pathlib import Path
import sys,json,random,math,gzip,collections
base=Path(__file__).resolve().parents[1]
T={}; units=set()
for i in range(13):
    for line in (base/'data'/('base%d.js'%i)).read_text(encoding='utf8').splitlines():
        if line.startswith('NGC.T['):
            a=json.loads(line.split('=',1)[1][:-1]);T[a[0]]=a
        if line.startswith('NGC.U['):
            units.add(int(json.loads(line.split('[',1)[1].split(']',1)[0])))
rng=random.Random(610224)
choose=rng.choice;rand=rng.randint
def rows():
    with gzip.open(base/'research/data.in.gz','rt',encoding='utf8') as f:
        nu,ne,ns=map(int,next(f).split())
        def specs(n):
            out={}
            for _ in range(n):
                i,*v=map(int,next(f).split());out[i]=v
            return out
        U=specs(nu);E=specs(ne)
        for _ in range(ns):
            key,*a=next(f).split();a=list(map(int,a));idx=14+a[13]
            valid=[i for i in a[idx+1:idx+1+a[idx]] if i in units]
            waves=[list(map(int,next(f).split())) for j in range(a[12])]
            if key in T: yield key,a,valid,waves,U,E
def roles(waves,U,E,valid):
    threats=[]
    for e,n,at,lo,hi,gate,boss,mul,*_ in waves:
        if e==23 or not e in E: continue
        stats=E[e];s=stats[24:]
        weight=math.sqrt(max(1,s[0])*max(1,mul))*(1.55 if boss else 1)*(1.35 if n==0 else 1)
        threats.append((stats[2],weight,s[5],s[35],s[86],stats[12+4]))
    def score(i):
        period,anim,mask,slot,cd,cost,rarity,*s=U[i]
        atk=s[3]+s[59]+s[60]
        dps=30*atk/max(1,period)
        offense=tank=utility=0
        for traits,w,reach,wave,surge,shield in threats:
            match=bool(traits&mask)
            hit=(1+match*(s[23]*.6+s[30]*2+s[81]*4))*(1+bool(s[105] and traits&2048)*1.5)
            if s[32] and not match:hit=0
            if traits&8:hit*=.02+s[31]/8
            if shield:hit*=.35+s[95]*.02
            defense=(1+match*(s[23]+3*s[29]+5*s[80]))*(1+.6*bool(s[105] and traits&2048))
            if wave and (s[46] or s[47]):defense*=1.6
            if surge and s[91]:defense*=1.6
            bonus=(s[24]+s[25]+s[27]+s[37]+s[92])*.005*match
            offense+=w*hit*(1+.4*(s[5]>reach)+.25*bool(s[12]))
            tank+=w*defense
            utility+=w*(bonus+.5*bool(traits&128 and s[52])+.8*bool(wave and s[47]))
        speed=math.sqrt(1+s[2]/20)
        return [offense*dps/(1+cost/2500),tank*s[0]*speed/max(1,cost*cd)**.82,
                utility*(1+s[5]/400)/math.sqrt(max(cd,60)),(atk+1)*speed/(1+cost/2400)/(s[13]+18)**.45,
                offense*math.sqrt(dps+1)*s[0]**.4/(cd+cost/9)]
    sc={i:score(i) for i in valid}
    return [[i for i in sorted(sc,key=lambda i:-sc[i][j]) if sc[i][j]>0][:12]for j in range(5)]
def scan():
    seed=1500000000
    for k,a,valid,waves,U,E in rows():
        t=T[k]; size=t[6]-1
        if k in ('他-24-0','他-60-0','他-49-0','他-51-0'):continue
        valid=[i for i in valid if t[5]!=4 or U[i][6] in (1,2)]
        if len(valid)<size:continue
        pools=roles(waves,U,E,valid)
        short=sorted(valid,key=lambda i:U[i][5])[:8]
        old=[i for i in t[10]+t[28] if i in valid]
        signs=[max(0,min(1400,at*2)) for e,n,at,lo,hi,gate,*_ in waves if gate>=100 and e!=23 and at<900]
        for it in range(440 if size==1 else 1360):
            d=[]
            if size==1:d=[(valid[it] if it<len(valid) else choose(choose(pools+[old,old,valid]) or valid))]
            else:
                for pool in [choose([pools[1],short,old,old,pools[4],pools[2]]),choose([old,pools[0],pools[3],pools[4],[25,771,801,554,691]])]+[choose(pools+[old]) for _ in range(size-2)]:
                    options=[i for i in pool if i not in d and i in valid]
                    d.append(choose(options or [i for i in valid if i not in d]))
                d.sort(key=lambda i:U[i][5])
            when=choose([0,0,rand(0,950),rand(240,1100),max(0,choose(signs or [0])+rand(-100,150))])
            mode=choose([0,0,660000+rand(10,80),730000+rand(15,72),630000+rand(0,50)]) if size==1 else choose(
                [0,0,1,7,310000+rand(1,4),640000+rand(1,4),680000+rand(1,4),700000,720000+rand(0,120),730000+rand(20,80),740000+rand(1,6),750000+rand(30,190)])
            orb=0
            if U[d[0]][3]:orb=choose([50,50,30,0] if a[2] in (0,13) else [0,1010000,1011000,1013000])
            cp=choose([0,0,20000+rand(0,185),30000+rand(951,1820),10000+rand(0,100) if '좀비' in t[24] else 20000])
            g=choose([0,1,1,1,3,5,9,65,129,257,513])
            if g&1:g+=choose([0,0,1024,2048,3072])
            yield k,','.join(map(str,d)),mode,when,orb,g+cp*16384,seed,choose([71,71,72,73])
            seed+=1
if __name__=='__main__':
    for r in scan():print(*r)
