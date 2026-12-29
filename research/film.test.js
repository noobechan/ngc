'use strict';
const fs=require('node:fs'),z=require('node:zlib'),vm=require('node:vm'),path=require('node:path'),A=require('node:assert/strict');
const D=require('./load29'),F=require('../battle'),all=Object.entries(D.study.files),sources=new Set();
let standard=0,pairs=0,actors=0,wins=0,events=0,frames=0;
for(const [seed,index] of all){
 if(!sources.has(index)){
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../data/field'+index+'.js'),'utf8'),{NGC:D});sources.add(index)
 }
 const raw=JSON.parse(z.gunzipSync(Buffer.from(D.fields[seed],'base64'))),d=F.prepare(raw);
 A(d.hp>0&&d.end>0&&d.R>d.L,seed);
 A.equal(d.bank.at(-1)[0],d.end);
 if(seed[0]==='b'){
  const [key,t,end]=D.study.twins[seed.slice(1)];
  A(key&&t<end);A.equal(d.end,end);A(d.them>0||d.us<=0);
  pairs++
 }else{
  A(D.drills[seed]);standard++;
  if(d.them<=0&&d.us>0)wins++
 }
 actors+=d.army.length;events+=d.fx.length;
 for(const a of d.army){
  A(a.states.length&&a.pos.length);frames+=a.to-a.pos[0][0]+1;
  for(const f of [a.from,Math.floor((a.from+a.to)/2),a.to]){
   A(Number.isFinite(F.point(a.pos,f)),seed)
  }
 }
 for(const track of [d.bank,d.fx])for(let i=1;i<track.length;i++)A(track[i][0]>=track[i-1][0],seed)
}
A.equal(standard,186);A.equal(actors,D.study.metrics.actors);A.equal(pairs,53);A.equal(events,D.study.metrics.events);A.equal(frames,D.study.metrics.frames);
console.log({standard,pairs,actors,wins,frames,events})
