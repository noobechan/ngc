'use strict';
const {d,load}=require('./load30'),z=require('node:zlib'),F=require('../battle'),A=require('node:assert/strict');
for(const p of ['data/english.js','data/gates0.js','data/gates1.js','data/year.js','data/tracks.js','year.js','data/run25.js'])load(p);
const now=require('../sheet').start(d),f=d.tracks,y=d.year;
A.equal(Object.keys(d.gates).length,793);A.equal(Object.keys(y.front).length,12);
A.equal(Object.keys(d.en.stages).length,781);A.equal(Object.keys(d.en.units).length,223);
for(const [k,v]of Object.entries(d.gates)){
 const [m,l,h,cap,w,b,uc,rules,original]=v;
 A(l>1000&&h>0&&cap>0&&uc>0,k);A(!w.some(x=>x[0]===b),k);
 for(const r of w)A(d.E[r[0]]&&d.en.enemies[r[0]]&&r[5]>0&&r[1]>=0,k+' '+r);
 if(!b)A.equal(h,original)
}
for(const [k,h]of [['真レ-225-1',1560000],['真レ-225-2',1800000]]){
 const a=d.gates[k];A.equal(a[2],h);A.equal(a[5],576);
 A.equal(a[4].filter(v=>v[3]===99).length,5);
 A.deepEqual(Array.from(a[4].filter(v=>v[0]===409&&v[3]===100),x=>x[1]).sort((a,b)=>a-b),[200,800,900,1000])
}
const bank={};let count=0,n=0,frames=0;
for(const file of new Set(Object.values(f.files)))load('data/field'+file+'.js');
for(const id of Object.keys(f.files)){
 const v=F.prepare(JSON.parse(z.gunzipSync(Buffer.from(d.fields[id],'base64'))));bank[id]=v;
 A.equal(v.bank.at(-1)[0],v.end);A.equal(v.bank.at(-1)[2],Math.max(0,v.us));A.equal(v.bank.at(-1)[3],Math.max(0,v.them));
 A(v.bank.every(t=>t[1]>=0&&t[1]<=16500),id);
 if(v.fort)A.equal(v.by[1].id,v.fort);
 let underground=new Set();
 for(const [t,op,i,j,target]of v.fx){
  if(op==='impact'&&i===1)underground.delete(target);
  A(t<=v.end);if(op==='under')underground.add(j);if(['surface','rise','fatal'].includes(op))underground.delete(j);
  if(op==='hit'){A(v.by[j],id+' hit target '+j);A(!underground.has(j),id+' direct hit underground '+t);const states=v.by[j].states;A(!(states[Math.max(0,F.after(states,t)-1)][2]&256),id+' underground state');count++}
 }
 frames+=v.end;n++
}
let games=0,rounds=0;
for(const [id,o]of Object.entries(y.rows)){
 const c=d.C[id];A.equal(o.w,o.g.reduce((a,b)=>a+b,0));A(o.w||o.holdout);
 games+=o.n*(o.pre?2:1);
 if(o.w){
  A(d.parts[25][id]);A(bank[o.x[0]].them<=0);A.equal(o.x[2],bank[o.x[0]].end);
  A.equal(o.x[0],o.seed+o.ex)
 }
 if(y.front[c.k]){
  A.equal(o.first,y.front[c.k]);A.equal(o.pre[0],o.p[0]);A.equal(o.rounds?.length||0,o.w);
  for(const [a,b]of o.rounds||[]){
   A(bank[a[0]].them<=0&&bank[b[0]].them<=0);A.equal(a[0],b[0]+50000);A.equal(a[1],b[1]);rounds++
  }
 }
 if(o.y)A(bank[o.y[0]].us<=0||bank[o.y[0]].them>0)
}
A.equal(y.rows['他-53-0|247'].w,0);A.equal(y.rows['他-58-0|13'].w,0);A.equal(rounds,6);
const eligible=Object.values(d.C).filter(c=>!c.done&&!c.r[0].holdout);
A.equal(eligible.length,28);A.equal(new Set(eligible.map(c=>c.k)).size,23);
A.equal(games,222000);
console.log({games,rounds,tracks:n,frames,hits:count,hidden:now.info.closed.length});
