const assert=require('node:assert/strict'),api=require('../sheet.js'),d=require('./load29'),vm=require('vm'),fs=require('fs');
vm.runInNewContext(fs.readFileSync(__dirname+'/../data/sheet.js','utf8'),{NGC:d});
const local={};global.localStorage={getItem:k=>local[k],setItem:(k,v)=>local[k]=v};
const s=api.start(d),catalog=Object.values(d.C);
assert.equal(d.T.length,781);assert.equal(s.info.closed.length,29);assert.equal(s.info.cut,6);
assert.equal(d.T.filter(t=>t.changed).length,30);
assert.equal(new Set(catalog.filter(x=>!x.done).map(x=>x.k)).size,41);
assert.equal(catalog.filter(x=>!x.done).length,210);
for(let t of d.T)if(t.changed){assert.equal(t[10].length,t[6]);assert(t[10].every(x=>x>=0))}
const a=['旧レ-1-0'],b=['旧レ-1-1'];a[32]=b[32]='Z';a[4]=b[4]='A';a[5]=1;b[5]=2;
const header=['マップ','冠','ステージ','枠','URL','キャラ1','','','','','日付*','プレイヤー'];
const grid=[[...header,...header],['Y',1,'A',1,'https://example.org'],[],['Z',1,'A',3,'https://example.org',...Array(7).fill(''),'Z',2,'A',2,'https://example.org'],['',1,'A',1,'未出'],['',1,'A',1,'Not Found','推定']];
const c=api.match('旧レ',[a,b],grid);assert.equal(c[a[0]][0],3);assert.equal(c[b[0]][0],2);
assert.equal(c[b[0]][5],'P4');
const res={status:'ok',table:{cols:grid[0].map(label=>({label})),rows:grid.slice(1).map(row=>({c:row.map(v=>({v}))}))}};
assert.deepEqual(c,api.unpack('旧レ',[a,b],res));
assert.throws(()=>api.unpack('旧レ',[a,b],{status:'ok',table:{cols:[],rows:[]}}));
(async()=>{
 const t=d.T.find(t=>t[0]==='真レ-13-1'),id=t[0]+'|25',fixture=structuredClone(d.sheetData.values);
 const read=async(tab,ts)=>Object.fromEntries(ts.map(t=>[t[0],fixture[t[0]]]));
 const empty=()=>{};
 // For one stage, a two-slot record retires a two-slot target and keeps a one-slot target.
 d.C.test={k:t[0],id:'test',d:'25,19'};
 await s.sync(empty,read);assert(d.C.test.done);assert(!d.C[id].done);delete d.C.test;
 fixture[t[0]]=[1,'sample','26/12/29',['ムート'],'https://example.org/1','Q44'];
 await s.sync(empty,read);assert(d.C[id].done);assert.equal(t[10][0],25);assert.equal(s.info.source,'live');assert.equal(s.info.checked,781);
 await s.sync(empty,async(tab,ts)=>tab==='真レ'?{}:read(tab,ts));
 assert.equal(s.info.source,'partial');assert(d.C[id].done);
 await s.sync(empty,async()=>{throw Error('offline')});assert(d.C[id].done);
 const restart=api.start(d);assert(d.C[id].done);
 fixture[t[0]]=d.sheetData.values[t[0]];
 await restart.sync(empty,read);assert(!d.C[id].done);assert.equal(t[6],2);
 console.log('PASS 781 records, moved rows, missing/invalid, 2 crowns, equal and smaller, failed sync, restart, restored');
})().catch(e=>{console.error(e);process.exitCode=1});
