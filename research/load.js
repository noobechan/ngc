'use strict';
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const NGC={parts:{}},read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
for(const q of read('index.html').matchAll(/src="(data\/base\d+.js)"/g)){
 if(process.argv[2]==='pairs'&&q[1]==='data/base15.js')continue;
 vm.runInNewContext(read(q[1]),{NGC});
}
module.exports=NGC;
if(process.argv[2]==='pairs'){
 const jobs=[];
 for(const c of Object.values(NGC.C)){
  const a=c.r[0];
  if(!a.w)continue;
  for(const x of [a.x,a.y])if(x)jobs.push([c.k,...a.p,...x.slice(0,2)]);
 }
 console.log(JSON.stringify(jobs))
}
