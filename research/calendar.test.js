'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'), api=require('../calendar.js'), NGC=require('./load29.js');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
for(const f of fs.readdirSync(path.join(root,'data')).filter(p=>p.startsWith('run')))vm.runInNewContext(read('data/'+f),{NGC});
const a=NGC.cal,t=Object.fromEntries(NGC.T.map(x=>[x[0],x]));
const date=s=>Date.parse(s+'+09:00');
for(const s of ['kr','ja']){
 const ds=api.compile({sales:a.sales[s],opts:a.opts[s],ver:a.ver[s]});
 const ok=(key,time)=>api.availability(t[key],ds,api.clock(date(time)),date(time)).ok;
 assert(!ok('強襲-45-0','2026-12-14T10:59'));
 assert(ok('強襲-45-0','2026-12-14T11:00'));
 assert(ok('強襲-45-0','2026-12-28T10:59'));
 assert(!ok('強襲-45-0','2026-12-28T11:00'));
 assert(!ok('他-17-0','2026-12-22T19:12'));
 assert(ok('他-38-0','2026-12-22T19:00'));
 assert(!ok('他-38-0','2026-12-22T21:00'));
 assert.equal(ok('零レ-104-1','2026-12-22T20:00'),s==='ja');
 const ms=date('2026-12-29T18:35');let found=0;
 for(const row of NGC.T){
  const n=api.upcoming(row,ds,ms);
  if(!n)continue;
  found++;
  assert(!api.availability(row,ds,api.clock(ms),ms).ok);
  assert(!api.availability(row,ds,api.clock(n.at-60000),n.at-60000).ok);
  assert(api.availability(row,ds,api.clock(n.at),n.at).ok);
  assert(n.at>ms&&n.at<=ms+7*86400000&&api.stampTime(n.end)>n.at);
 }
 assert(found>0);console.log(s,found,'opening boundaries verified')
}
assert.equal(NGC.T.length,781);
let count=0,drills=0,tests=0;
const all=Object.values(NGC.C),valid=all.filter(c=>c.r[0].w);
assert.equal(all.length,239);assert.equal(new Set(all.map(c=>c.k)).size,50);
assert.equal(valid.length,45);assert.equal(new Set(valid.map(c=>c.k)).size,37);
for(const c of all){
 const runs=c.files.flatMap(i=>NGC.parts[i][c.id][0]);
 assert.equal(runs.length,c.nv);count+=runs.length;
 assert.equal(runs.filter(v=>v[5]===1).length,c.rare);
 assert(runs.every(v=>v[5]>0&&v[5]<=v[6]));
 assert(c.r.every(r=>r.w===r.g.reduce((a,b)=>a+b)&&r.n>0&&r.g.every(w=>w<=r.n/3)&&r.w<=r.n));
 assert(c.d.split(',').length<t[c.k][6]);
 if(c.r[0].w)assert(NGC.drills[c.r[0].x[0]]&&NGC.damage[c.r[0].x[0]]&&NGC.damage[c.r[0].y[0]]);
 for(const r of c.r){
  tests+=r.n;
  if(r.pre)assert(r.w<=Math.min(r.f,r.b));
  for(const x of [r.x,r.fx]){
   if(!x||!NGC.drills[x[0]])continue;
   const [cmd,obs]=NGC.drills[x[0]];
   assert.equal(cmd.filter(y=>y[1]==='U').length,x[6]);
   for(const z of [cmd,obs])assert(z.every((q,i)=>q[0]<=x[2]&&(!i||q[0]>=z[i-1][0])));
   drills++;
  }
 }
}
assert.equal(count,53672);assert.equal(tests,NGC.metrics.tested);
assert.equal(Object.keys(NGC.drills).length,drills+all.filter(c=>c.scanExample).length+all.reduce((n,c)=>n+c.r.filter(r=>r.y&&NGC.drills[r.y[0]]).length,0));
assert.equal(Object.values(NGC.cover).reduce((a,b)=>a+b),NGC.metrics.distinct);
assert.equal(Object.values(NGC.focus).concat(all.map(c=>c.oldGrid).filter(Boolean)).reduce((a,[n,seed,ls])=>a+n*ls.length,0),NGC.metrics.grid);
for(const [k,[p,x]]of Object.entries(NGC.near))assert(!all.some(c=>c.k===k)&&x[8]>0&&x[8]/t[k][18]<=.55);
console.log('Passed',count,'conditions,',tests,'tests,',Object.keys(NGC.drills).length,'action logs and',Object.keys(NGC.near).length,'separate near misses');
