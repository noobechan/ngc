const {d}=require('./load30'),s=require('../sheet').start(d);
const state=Object.fromEntries(d.T.map(t=>[t[0],{n:t[6],old:t.previous,ids:t[10],stage:t[3],cat:t[1],map:t[11],idx:t[31],jp:t[4],title:t[32],link:t[13],actual:t[6]<t.previous}]));
const keys=Object.keys(state).filter(k=>state[k].actual);
if(process.argv[2])require('fs').writeFileSync(process.argv[2],JSON.stringify(state));
console.log(keys.length,keys.filter(k=>!Object.values(d.C).some(c=>c.k===k)).length,keys.filter(k=>!Object.values(d.C).some(c=>c.k===k&&String(c.d.split(',').map(Number).sort((a,b)=>a-b))===String([...state[k].ids].sort((a,b)=>a-b)))).length)
