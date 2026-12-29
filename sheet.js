'use strict';
// The original and Nogacha use the same three repeated blocks. Row numbers are only links.
const NGCsheet=(()=>{
 const url='https://docs.google.com/spreadsheets/d/12bhVk1tfC9N-U2eU9xie-XoW2gw85acQAukR-W2k3KY';
 const ids={'旧レ':1209456375,'真レ':1913066504,'零レ':588557375,'塔':1096806616,'降臨':289308723,'強襲':1741395133,'超獣':65109993,'開眼':1184677509,'他':770089735};
 const norm=s=>String(s??'').normalize('NFKC').trim().replace(/\s+/g,' ');
 const key=(tab,map,stage,crown)=>JSON.stringify([tab,norm(map),norm(stage),+crown]);
 const identify=t=>key(t[0].split('-')[0],t[32],t[4],t[5]);
 function parse(tab,rows){
  const head=rows[0].map(norm),cols=[],out=[];
  for(let i=0;i<head.length-3;i++)if(head[i]==='マップ'&&head[i+1]==='冠'&&['ステージ','マップ'].includes(head[i+2])&&head[i+3]==='枠')cols.push(i);
  if(!cols.length)throw Error('sheet header');
  for(const start of cols){
   let map='';
   for(let i=1;i<rows.length;i++){
    const v=j=>String(rows[i]?.[start+j]??'').trim();
    if(v(0))map=v(0);
    let stage=v(2),n=Number(norm(v(3))),c=Number(norm(v(1))||1);
    if(!stage||!map||!Number.isInteger(c)||c<1||c>4||!Number.isInteger(n)||n<1||n>10)continue;
    let units=[5,6,7,8,9].flatMap(j=>v(j).split(/[,，]/).map(x=>x.trim()).filter(Boolean));
    if(v(4)==='未出'||(!/^https?:\/\//i.test(v(4))&&(!units.length||units.every(x=>/^(推定|不明|不詳|未確認|未出|[?？]+)$/.test(x)))))continue;
    let col=start+4,ref='';
    while(col){ref=String.fromCharCode(65+(col-1)%26)+ref;col=Math.floor((col-1)/26)}
    out.push({key:key(tab,map,stage,c),n,units,player:v(11),date:v(10),url:/^https?:\/\//i.test(v(4))?v(4):'',ref:ref+(i+1)});
   }
  }
  return out
 }
 function match(tab,targets,rows){
  const by=new Map(),results={};
  for(const r of parse(tab,rows)){
   let old=by.get(r.key);
   if(!old||r.n<old.n||r.n===old.n&&!old.url&&r.url)by.set(r.key,r)
  }
  for(const t of targets){
   const r=by.get(identify(t));if(r)results[t[0]]=[r.n,r.player,r.date,r.units,r.url,r.ref]
  }
  return results
 }
 function unpack(tab,targets,response){
  const t=response?.table;
  if(response?.status!=='ok'||!Array.isArray(t?.rows)||!Array.isArray(t?.cols))throw Error('sheet response');
  const data=match(tab,targets,[t.cols.map(c=>c.label),...t.rows.map(row=>(row.c||[]).map(c=>c?.f??c?.v??''))]);
  if(Object.keys(data).length<Math.ceil(targets.length*.9))throw Error('short tab');
  return data
 }
 // Use the original document, never a user-supplied URL. Some browsers block cross-origin fetch.
 let seq=0;
 function endpoint(tab,callback){
  const p=new URLSearchParams({gid:ids[tab],headers:1,tqx:'out:json;responseHandler:'+callback,_:Date.now()});
  return url+'/gviz/tq?'+p
 }
 async function get(tab,targets){
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),6500);
  try{
    const res=await fetch(endpoint(tab,'ngcRead'),{signal:ctl.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
    if(res.ok){
      const body=await res.text();
      return unpack(tab,targets,JSON.parse(body.slice(body.indexOf('{'),body.lastIndexOf('}')+1)))
    }
  }catch{}finally{clearTimeout(timer)}
  return new Promise((resolve,reject)=>{
   let cb='ngcRecords_'+Date.now()+'_'+(++seq),script=document.createElement('script');
   const done=()=>{clearTimeout(timeout);delete window[cb];script.remove()};
   const fail=()=>{done();reject(Error('sheet unavailable'))},timeout=setTimeout(fail,11000);
   script.referrerPolicy='no-referrer';script.onerror=fail;
   window[cb]=json=>{done();try{resolve(unpack(tab,targets,json))}catch(e){reject(e)}};
   script.src=endpoint(tab,cb);document.head.appendChild(script)
  })
 }
 function cacheOK(v){return Array.isArray(v)&&v.length===6&&Number.isInteger(v[0])&&v[0]>=1&&v[0]<=10&&Array.isArray(v[3])&&v[3].every(x=>typeof x==='string')&&/^[A-Z]{1,3}\d+$/.test(v[5])&&[1,2,4].every(i=>typeof v[i]==='string')}
 function start(d){
  const snap=d.sheetData,backup=new Map(d.T.map(t=>[t[0],t.slice()])),allNear={...d.near},groups={},alias=new Map();
  const add=(s,id)=>{s=norm(s);if(s)alias.set(s,!alias.has(s)||alias.get(s)===id?id:-1)};
  for(let [id,list] of Object.entries(d.aliases))for(const s of list)add(s,+id);
  for(let [name,id]of Object.entries(snap.short))add(name,id);
  for(const t of d.T)(groups[t[0].split('-')[0]]??=[]).push(t);
  const cacheKey='ngc.sheet.'+snap.stamp;
  let saved={};try{const raw=JSON.parse(localStorage.getItem(cacheKey));if(raw&&typeof raw==='object'&&!Array.isArray(raw))saved=raw}catch{}
  let info={busy:false,checked:0,partial:0,missing:0,total:Object.keys(groups).length,closed:[],cut:0,latest:0,oldest:0,source:'bundled'};
  function apply(){
   const times=[];info.closed=[];info.cut=0;
   for(const t of d.T){
    let id=t[0],tab=id.split('-')[0],old=backup.get(id),cell=saved[id];
    if(!cell||!cacheOK(cell.v)||cell.at<snap.stamp||!Number.isFinite(cell.at))cell=null;
    const r=cell?.v||snap.values[id];times.push(cell?.at||snap.stamp);
    if(!r)continue;
    const [slots,player,date,units,source,ref]=r;
    t[6]=slots;t[7]=player;t[8]=date;t[13]=source;
    t[12]=url+'/edit#gid='+ids[tab]+'&range='+ref;
    if(slots===old[6]&&source===old[13]&&(!cell||JSON.stringify(units)===JSON.stringify(snap.values[id][3]))){
      t[9]=old[9];t[10]=old[10]
    }else{
      t[10]=units.map(s=>alias.get(norm(s))??-1);
      t[9]=units.map((s,j)=>d.U[t[10][j]]?.[0]||s);
    }
    t.changed=slots!==old[6]||source!==old[13]||t[10].join()!==old[10].join();
    t.previous=old[6];t.done=slots<=t[28].length;
    if(allNear[id]&&slots>allNear[id][0][0].split(',').length)d.near[id]=allNear[id];else delete d.near[id];
   }
   for(const c of Object.values(d.C)){
     c.done=(saved[c.k]&&cacheOK(saved[c.k].v)&&Number.isFinite(saved[c.k].at)&&saved[c.k].at>=snap.stamp?saved[c.k].v[0]:snap.values[c.k][0])<=c.d.split(',').length;
     if(c.done)info.closed.push(c.id)
   }
   info.cut=Object.keys(allNear).length-Object.keys(d.near).length;
   info.latest=Math.max(...times);info.oldest=Math.min(...times);
   if(info.source==='bundled'&&info.latest>snap.stamp)info.source='cache'
  }
  async function sync(report,reader=get){
   if(info.busy)return;
   info.busy=true;report(false);
   let updates={},count=0;
   try{
    await Promise.all(Object.entries(groups).map(async([tab,ts])=>{
      try{
       const records=await reader(tab,ts);
       if(Object.keys(records).length<Math.ceil(ts.length*.9))return;
       let at=Date.now();
       for(const t of ts)if(cacheOK(records[t[0]]))updates[t[0]]={v:records[t[0]],at};
       ++count
      }catch{}
    }));
    info.partial=info.total-count;info.checked=Object.keys(updates).length;info.missing=d.T.length-info.checked;
    if(count){
      Object.assign(saved,updates);
      try{localStorage.setItem(cacheKey,JSON.stringify(saved))}catch{}
      info.source=info.missing?'partial':'live';apply()
    }else info.source='failed'
   }finally{info.busy=false;report(true)}
  }
  apply();return {info,sync}
 }
 return {start,parse,match,unpack,ids,identify,url}
})();
if(typeof module!=='undefined')module.exports=NGCsheet;
