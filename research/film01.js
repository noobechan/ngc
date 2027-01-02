// Original analysis graphics. Feed 1024 x 1000 RGBA to ffmpeg at 30 frames/s.
const {d,load}=require('./load30'),z=require('zlib'),F=require('../battle');
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas'),{once}=require('events');
GlobalFonts.registerFromPath('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc','NotoKR');
for(const p of ['data/english.js','data/gates0.js','data/gates1.js','data/year.js','data/tracks.js','year.js'])load(p);
const o=d.year.rows['他-60-0|25,311'],W=1024,H=1000,c=createCanvas(W,H),g=c.getContext('2d'),pic=createCanvas(1024,576),ctx=pic.getContext('2d');
const white='#fafcff',teal='#66ecd4',gold='#fcd48a',base='#0a1629',muted='#a4b7d5';
function label(s,x,y,n,color=white,align='left',w=W-60){
 g.font='bold '+n+'px NotoKR';g.textBaseline='middle';g.textAlign=align;g.fillStyle=color;g.fillText(s,x,y,w)
}
function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
function duration(f){return String(Math.floor(f/1800)).padStart(2,'0')+':'+String(Math.floor(f/30)%60).padStart(2,'0')+'.'+String(Math.floor((f%30)*100/30)).padStart(2,'0')}
const role=(i,s)=>{const a=(s===1?d.atlas.e:d.atlas.u)[i]?.[3]||{};return [a[2]>32?1:a[43]||a[5]<120?2:a[113]||a[86]||a[35]?4:a[5]>300?3:i%3,a[5]||0,a[13]||1]};
const name=(i,s)=>i===3599?'철벽':(s===1?d.E[i]?.[0]:d.U[i]?.[0])?.replace('각성의 고양이 무트','각무').replace('꼬맹이 고양이 섬','꼬맹이 섬')||'#'+i;
const act=v=>v[1]==='U'?name(v[2],-1)+' 출격':v[1]==='fire'?'대포 발사':v[1]==='on'?'스냥이퍼 켬':'스냥이퍼 끔';
(async()=>{
 for(const [n,x] of o.rounds[0].entries()){
  const id=x[0];load('data/field'+d.study.files[id]+'.js');
  const s=F.prepare(JSON.parse(z.gunzipSync(Buffer.from(d.fields[id],'base64'))));
  const [moves,obs]=d.drills[id];s.motion=s.fx.filter(a=>['warp','under','surface','rise'].includes(a[1]));
  const pause=[0,...moves.filter(v=>v[2]===25).map(v=>v[0]),x[3],s.end];
  let list=[];for(let f=0;f<s.end;f+=pause.some(v=>Math.abs(v-f)<35)?2:6)list.push(f);
  list.push(...Array(59).fill(s.end));
  for(let f of list){
   const idx=F.after(moves,f),last=moves[idx-1],next=moves[idx];
   rect(0,0,W,H,base);
   label('NGC    /    기캐플 모의전     +     연속강림',35,37,22,teal);
   label('실기 미확인   ·   2–6배속',990,37,21,muted,'right');
   label('왕비와 성자   '+(n?'02   뒷판':'01   앞판'),35,98,41);
   label(o.w+' / '+o.n.toLocaleString('en-US')+'쌍',990,97,32,gold,'right');
   label('꼬맹이 고양이 섬   +   각성의 고양이 무트',35,151,24,muted);
   label('seed  '+id,990,151,22,muted,'right');
   const cue=f>=s.end?n?'같은 편성으로 두 전투 통과':'앞판 통과    ·    같은 편성으로 뒷판 진입':last&&f-last[0]<38?act(last):next?'다음   '+act(next)+'   −'+((next[0]-f)/30).toFixed(1)+'초':'적 성 공략';
   F.render(ctx,s,f,{name,role,labels:true,ranges:true,cue});g.drawImage(pic,0,182);
   rect(34,787,956,7,'#263552');rect(34,787,956*f/s.end,7,teal);
   label(duration(f),35,838,32);label(f+' F',262,840,23,muted);label('파일 내 계산 좌표  ·  30F = 1초',990,838,21,muted,'right');
   label('직전 조작',35,898,21,teal);label(last?duration(last[0])+'    '+act(last):'자금 대기',198,897,25);
   label('다음 조작',35,950,21,gold);label(next?duration(next[0])+'    '+act(next):'추가 입력 없음',198,950,25);
   if(!process.stdout.write(Buffer.from(c.data())))await once(process.stdout,'drain')
  }
 }
})();
