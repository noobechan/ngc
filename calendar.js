
'use strict';
// All calendar keys use the UTC+9 wall clock, irrespective of the viewer's time zone.
const NGCtime=(()=>{
 const parents={4021:1161,4025:1222,4006:1112,4007:1114,4040:1252,4053:1306,4065:1377,4066:1378,4067:1379,4060:25066,4026:48,4068:13048};
 const two=x=>String(x).padStart(2,'0');
 function clock(now=Date.now()){
  const d=new Date(+now+32400000), day=d.getUTCDate(), mm=d.getUTCMonth()+1, time=d.getUTCHours()*100+d.getUTCMinutes(), y=d.getUTCFullYear(), date=y*10000+mm*100+day;
  return {date,day,month:mm,week:1<<d.getUTCDay(),time,stamp:date*10000+time,annual:(mm*100+day)*10000+time,show:`${mm}.${two(day)} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`};
 }
 function parse(tsv){
  if(!tsv?.trim().startsWith('[start]')||!tsv.trim().endsWith('[end]'))throw Error('Missing event header');
  let byMap=new Map;
  for(const l of tsv.trim().split(/\r?\n/).slice(1,-1)){
   if(!l.trim())continue;
   let a=l.trim().split(/\t/).map(Number),p=8;
   if(a.length<9||a.slice(0,8).some(x=>!Number.isInteger(x))||a[7]<0||a[7]>100)throw Error('Invalid event row');
   let take=n=>{const size=a[p++];if(size<0||size>2000||!Number.isInteger(size)||p+n*size>a.length)throw Error('Invalid recurrence');const out=[];for(let i=0;i<size;i++){out.push(a.slice(p,p+n));p+=n}return out};
   const rule={from:a[0]*10000+a[1],to:a[2]*10000+a[3],min:a[4],max:a[5],blocks:[]};
   for(let i=0;i<a[7];i++)rule.blocks.push({periods:take(4),days:take(1).flat(),week:a[p++],hours:take(2)});
   for(const [id]of take(1)){if(!byMap.has(id))byMap.set(id,[]);byMap.get(id).push(rule)}
  }
  if(byMap.size<100)throw Error('Incomplete calendar');
  return byMap
 }
 const within=(v,a,b)=>a<b?v>=a&&v<b:v>=a||v<b;
 function active(rule,c,version){
  if(c.stamp<rule.from||c.stamp>=rule.to||version<rule.min||version>rule.max)return 0;
  if(!rule.blocks.length)return rule.to;
  let stop=0;
  for(const b of rule.blocks){
   if((b.week&&!(b.week&c.week))||(b.days.length&&!b.days.includes(c.day)))continue;
   let end=rule.to;
   if(b.periods.length){
    const match=b.periods.find(([m,h,n,j])=>within(c.annual,m*10000+h,n*10000+j));
    if(!match)continue;
    const code=match[2]*10000+match[3];
    end=Math.min(end,(Math.floor(c.date/10000)+Number(code<=c.annual))*100000000+code);
   }
   if(b.hours.length){
    const spans=b.hours.filter(([start,finish])=>within(c.time,start,finish));
    if(!spans.length)continue;
    end=Math.min(end,c.date*10000+Math.max(...spans.map(([,finish])=>finish<c.time?2400:finish)));
   }else if(b.week||b.days.length)end=Math.min(end,c.date*10000+2400);
   stop=Math.max(stop,end)
  }
  return stop
 }
 function compile(info){return {rules:parse(info.sales),opts:info.opts,ver:info.ver,manual:info.manual||[]}}
 function availability(row,ds,c,ms){
  let id=row[11],map=parents[id]??id,group=Math.floor(map/1000),stars=ds.opts[map],ex=map!==id;
  if(!stars||row[5]>stars)return {ok:false,type:'locked',ex};
  if([0,13,34,37].includes(group))return {ok:true,type:'always',ex};
  if(group===25||group===38)return {ok:false,type:group===25?'map':'special',ex};
  let end=0;
  for(const m of ds.manual)if((Number(m.id)===map||m.map===row[2]||m.map===row[32])&&ms>=Date.parse(m.start)&&ms<Date.parse(m.end))end=Math.max(end,clock(Date.parse(m.end)).stamp);
  for(const rule of ds.rules.get(map)||[])end=Math.max(end,active(rule,c,ds.ver));
  return {ok:!!end,type:end?'live':'closed',ex,end}
 }
 // Check only actual start boundaries. This also handles non-hourly event openings.
 function stampTime(stamp) {
  const date=Math.floor(stamp/10000), hhmm=stamp%10000;
  return Date.UTC(Math.floor(date/10000),Math.floor(date/100)%100-1,date%100,Math.floor(hhmm/100)-9,hhmm%100);
 }
 function upcoming(row,ds,ms,days=7) {
  const cur=availability(row,ds,clock(ms),ms);
  if(cur.type!=='closed')return null;
  const map=parents[row[11]]??row[11],times=new Set(), start=Math.floor((ms+32400000)/86400000)*86400000-32400000, limit=ms+86400000*days;
  function put(x){if(x>ms&&x<=limit)times.add(x)}
  for(const rule of ds.rules.get(map)||[]){
   if(ds.ver<rule.min||ds.ver>rule.max||rule.to<=clock(ms).stamp||rule.from>clock(limit).stamp)continue;
   put(stampTime(rule.from));
   for(const b of rule.blocks){
    const offsets=new Set([0,...b.hours.map(h=>h[0]),...b.periods.map(p=>p[1])]);
    for(let i=0;i<=days;i++)for(const z of offsets)put(start+i*86400000+(Math.floor(z/100)*60+z%100)*60000)
   }
  }
  for(const m of ds.manual)if(+m.id===map||m.map===row[2]||m.map===row[32])put(Date.parse(m.start));
  for(const at of [...times].sort((a,b)=>a-b)){
   const v=availability(row,ds,clock(at),at);
   if(v.ok)return {at,end:v.end,ex:v.ex}
  }
  return null
 }
 function csv(text){
  let opts={};for(const s of text.split(/\r?\n/)){const [id,stars]=s.split(',');if(/^\d+$/.test(id)&&/^\d+$/.test(stars))opts[id]=+stars}
  if(Object.keys(opts).length<1000||!opts[13000]||!opts[34000])throw Error('Incomplete map list');
  return opts
 }
 async function download(url){
  let ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),6500);
  try{let res=await fetch(url,{cache:'no-cache',signal:ctrl.signal,referrerPolicy:'no-referrer'});if(!res.ok)throw Error(res.status);return await res.text()}finally{clearTimeout(t)}
 }
 async function update(reg){
  const root='https://raw.githubusercontent.com/JarJarBlink/',fetchOne=async(repo,path)=>{
   try{return await download(root+repo+'/main/'+path)}catch{return await download('https://cdn.jsdelivr.net/gh/JarJarBlink/'+repo+'@main/'+path)}
  };
  const [sales,opt,v]=await Promise.all([fetchOne('BE',reg+'_sale.tsv'),fetchOne('JDB','static/data/'+reg+'/DataLocal/Map_option.csv'),fetchOne('JDB','static/update_data/ver.json')]);
  const info={sales,opts:csv(opt),ver:Math.floor(Number(JSON.parse(v)[reg][0])/10),when:Date.now()};
  if(!(info.ver>100000&&info.ver<999999))throw Error('Version mismatch');
  compile(info);
  return info
 }
 return {clock,parse,active,compile,availability,csv,update,upcoming,stampTime};
})();
if(typeof module!=='undefined')module.exports=NGCtime;
