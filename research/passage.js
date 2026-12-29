// Conservative screen for a sustained pass during enemy knockback.
const D=require('./load29'),F=require('../battle'),vm=require('node:vm'),fs=require('node:fs'),z=require('node:zlib'),path=require('node:path');
let tested=0,passed=[];
for(const [seed,index] of Object.entries(D.study.files)){
 if(!D.fields[seed])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../data/field'+index+'.js'),'utf8'),{NGC:D});
 const d=F.prepare(JSON.parse(z.gunzipSync(Buffer.from(D.fields[seed],'base64'))));
 const cats=d.army.filter(q=>q.dir===-1&&q.id!==3599);
 for(const [t,op,id,i]of d.fx){
  if(op!=='kb'||id===23)continue;
  const enemy=d.by[i];if(!enemy||enemy.dir!==1)continue;
  for(const cat of cats){
   if(cat.from>=t||cat.to<t||enemy.from>=t)continue;
   const gap=f=>F.point(enemy.pos,f)-F.point(cat.pos,f);
   if(gap(t-1)>0)continue;
   const alive=(q,f)=>{const state=q.states[Math.max(0,F.after(q.states,f)-1)];return state[1]>0&&!(state[2]&1793)};
   if(!alive(enemy,t-1)||!alive(cat,t-1))continue;
   if((D.motion[seed]||[]).some(([w,op,id,key])=>op==='warp'&&(key===cat.key||key===enemy.key)&&w>=t-100&&w<=t+60))continue;
   tested++;
   const margin=Math.max(D.atlas.u[cat.id]?.[3][9]||0,D.atlas.e[id]?.[3][9]||0);
   let n=0;
   for(let f=t+1;f<=Math.min(cat.to,enemy.to,t+60);f++){
    if(!alive(enemy,f)||!alive(cat,f)||gap(f)<=margin)n=0;
    else if(++n===3){passed.push([seed,f,cat.id,id,gap(f),d.fx.some(v=>v[0]>=f&&v[0]<=enemy.to&&v[1]==='castle'&&v[3]===cat.key&&alive(enemy,v[0]))]);break}
   }
  }
 }
}
console.log('eligible contacts',tested,'possible passes',passed.length,passed.slice(0,10))
