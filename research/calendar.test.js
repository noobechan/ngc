const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'), api=require('../calendar.js'), NGC={parts:{}};
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
for(const f of read('index.html').matchAll(/src="(data\/base\d+.js)"/g))vm.runInNewContext(read(f[1]),{NGC});
for(const f of fs.readdirSync(path.join(root,'data')).filter(p=>p.startsWith('run')))vm.runInNewContext(read('data/'+f),{NGC});
const a=NGC.cal;
function ok(s,key,time){
 const ds=api.compile({sales:a.sales[s],opts:a.opts[s],ver:a.ver[s]}),n=Date.parse(time+'+09:00');
 return api.availability(NGC.T.find(t=>t[0]===key),ds,api.clock(n),n).ok
}
for(const s of ['kr','ja']){
 assert(!ok(s,'強襲-45-0','2026-12-14T10:59'));
 assert(ok(s,'強襲-45-0','2026-12-14T11:00'));
 assert(ok(s,'強襲-45-0','2026-12-28T10:59'));
 assert(!ok(s,'強襲-45-0','2026-12-28T11:00'));
 assert(!ok(s,'他-17-0','2026-12-22T19:12'));
 assert(ok(s,'他-38-0','2026-12-22T19:00'));
 assert(!ok(s,'他-38-0','2026-12-22T21:00'));
}
assert(!ok('kr','零レ-104-1','2026-12-22T20:00'));assert(ok('ja','零レ-104-1','2026-12-22T20:00'));
assert.equal(NGC.T.length,781);
let count=0;
for(const c of Object.values(NGC.C)){
 const runs=c.files.flatMap(i=>NGC.parts[i][c.id][0]);
 assert.equal(runs.length,c.nv);count+=runs.length;
 assert(runs.every(v=>v[5]>0&&v[5]<=v[6]));
 assert(c.r.every(r=>r.w===r.g.reduce((a,b)=>a+b)&&r.n>0&&r.w<=r.n));
}
assert.equal(count,46728);
console.log('Schedule boundaries, crown availability and all scenario groups passed');
