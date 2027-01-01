'use strict';
const {d,load}=require('./load30'),F=require('../battle'),A=require('node:assert/strict'),z=require('node:zlib');
const info=require('../sheet').start(d).info;
const cards=Object.values(d.C),live=cards.filter(c=>!c.done),eligible=live.filter(c=>!c.r[0].holdout);
A.equal(cards.length,239);A.equal(live.length,206);A.equal(info.closed.length,33);
A.equal(eligible.length,23);A.equal(new Set(eligible.map(c=>c.k)).size,19);
let all=0,same=0;
for(const c of cards){
 const a=c.r[0],p=a.p,s=d.kit.compare[c.id];A(a.gear);A.equal(a.audit.flags.length,0);
 A.equal(a.g.reduce((v,x)=>v+x,0),a.w);A.equal(a.n%3,0);
 A(a.w<=a.n&&a.n>0);A(a.w||a.holdout);A(p[7]>=0&&p[7]<8);
 A.equal(s.full[3]-s.fast[3],5000*16384);A(s.fast[3]>>14>=10000);A.equal(s.none[3],p[4]%16384);
 if(a.pre){A(a.f>=a.w&&a.b>=a.w);A.equal(a.p.slice(4).toString(),a.pre.slice(4).toString())}
 if(a.w){A(a.x&&d.study.files[a.x[0]]);A.equal(a.x[0],a.seed+a.ex);if(a.pre)A(d.study.files[a.fx[0]])}
 if(a.rearWins){A(a.rear);A.equal(a.rear[0],a.w);A(a.rear[2]<=Math.min(a.w,a.rear[1]))}
 if(a.audit.historical){all++;if(a.audit.historical.every(r=>r[2]))same++}
}
A.equal(all,45);A.equal(same,14);
const files={...d.kitTracks.files,...d.kit.alt.files},read=new Set(),motion={};
let n=0,w=0;
for(const [id,part]of Object.entries(files)){
 if(!read.has(part)){load('data/field'+part+'.js');read.add(part)}
 const a=F.prepare(JSON.parse(z.gunzipSync(Buffer.from(d.fields[id],'base64'))));n++;
 if(a.us>0&&a.them<=0)w++;
 A.equal(a.bank.at(-1)[0],a.end);
 A(a.end>0&&a.army.length);
 for(const r of [a.bank,a.fx])for(let j=1;j<r.length;j++)A(r[j][0]>=r[j-1][0]);
 for(const actor of a.army)for(let f of [actor.from,Math.floor((actor.to+actor.from)/2),actor.to])A(Number.isFinite(F.point(actor.pos,f)));
 if(/^r|^b/.test(id)){
  const p=(id[0]==='b'?d.study.twins:d.kit.alt.twins)[id.slice(1)];A(p&&p[1]<a.end);A.equal(p[2],a.end);A(a.us<=0||a.them>0)
 }else A(d.drills[id]);
 if(['633120554','r633120554'].includes(id))motion[id]=a
}
const h=d.C['真レ-43-1|19'].r[0];A.equal(h.holdout,'rear');A.equal(h.rear.join(','),'4,0,0');
for(const [id,a]of Object.entries(motion)){
 const at=a.by[35];A.equal(at.id,291);
 A.equal(F.point(at.pos,2019),2055);
 A.equal(a.fx.filter(v=>v[0]===2034&&v[1]==='hit'&&v[3]===35).length,id.startsWith('r')?1:3);
 A(!a.fx.some(v=>v[0]>=1935&&v[0]<2019&&v[1]==='hit'&&v[3]===35));
}
A.equal(n,125);console.log('PASS',{n,w,all,same,display:eligible.length})
