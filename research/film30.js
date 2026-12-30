// A silent side-by-side diagnostic clip from the recorded frame tracks. Pipe RGBA into ffmpeg.
const {d,load}=require('./load30'),z=require('zlib'),F=require('../battle');
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas'),{once}=require('events');
GlobalFonts.registerFromPath('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc','NotoKR');
const W=1280,H=720,c=createCanvas(W,H),g=c.getContext('2d'),pic=createCanvas(768,432),ctx=pic.getContext('2d');
const a=['633120554','r633120554'].map(id=>{
 load('data/field'+d.study.files[id]+'.js');
 const b=F.prepare(JSON.parse(z.gunzipSync(Buffer.from(d.fields[id],'base64'))));
 return b
});
const white='#f4f7ff',muted='#a4b5ce',gold='#ffca6d',teal='#64e2cf',coral='#ff9485',panel='#162235';
const fmt=v=>v.toLocaleString('en-US');
function rect(x,y,w,h,col,r=0){g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function txt(s,x,y,sz,col=white,align='left',max=1170){
 g.fillStyle=col;g.textBaseline='middle';g.textAlign=align;g.font='bold '+sz+'px NotoKR,"Noto Sans CJK KR",sans-serif';g.fillText(s,x,y,max)
}
function cue(f){
 if(f<1904)return ['고릴라쥬가 아군과 접촉하기 전','같은 난수와 장비로 일반 공격의 후방 판정 하나만 바꿨다.'];
 if(f<1935)return ['잠복 진입  ·  1,904F','잠복을 시작한 뒤 31프레임 동안 그 자리에서 머문다.'];
 if(f<2019)return ['지하 이동  ·  1,935F부터','지하에 있는 동안 해골의 직접 공격 대상에서 빠진다.'];
 if(f<2034)return ['다시 지상으로  ·  2,019F','좌표 2,055에서 출현한다. 일부 해골은 이미 고릴라쥬를 지나쳤다.'];
 if(f<2041)return ['첫 타격의 차이  ·  2,034F','앞쪽에서 1회 명중했다. 왼쪽 모형은 뒤쪽 거리 161과 174에서도 각각 22,356을 더 깎았다.'];
 if(f<2105)return ['두 번째 타격  ·  2,041F','왼쪽에서는 뒤쪽 거리 68의 공격 2회가 더 들어가 고릴라쥬가 밀려난다.'];
 if(f<2220)return ['첫 고릴라쥬의 생존  ·  2,105F','왼쪽은 처치 판정이 났고 오른쪽은 고릴라쥬가 살아남았다.'];
 if(f<3173)return ['달라진 전선','한 번 갈라진 전투에서 출격 자금과 뒤따르는 적의 위치까지 바뀐다.'];
 if(f<6605)return ['후방 타격을 제외한 쪽은 3,173F에 패배','왼쪽 모형에서 남은 전투를 빠르게 재생한다.'];
 return ['3,000회 중 4승 → 후방 타격 제외 시 0승','실제 공략으로 추천하기 어려워 재검토로 분류했다.']
}
function frame(f){
 rect(0,0,W,H,'#0a1221');
 txt('NGC    /    전투 판정 분석',36,31,18,teal);txt('시뮬레이션   ·   실기 영상 아님',1244,31,17,muted,'right');
 txt('무시무시 언덕  2관    ·    고양이 해골 1덱',36,82,34);
 txt('SEED  633120554',1244,80,19,muted,'right');
 for(let i=0;i<2;i++){
  const b=a[i],x=35+615*i,t=Math.min(b.end,f),q=b.by[35];
  const hp=t>q.to?0:Math.max(0,q.states[Math.max(0,F.after(q.states,t)-1)][1]);
  rect(x,127,595,366,panel,17);
  txt(i?'B    일반 후방 타격 제외':'A    일반 후방 타격 허용',x+16,154,22,i?gold:teal);
  txt(fmt(t)+' F',x+577,154,19,muted,'right');
  const hit=b.fx.filter(r=>r[1]==='hit'&&r[3]===35&&r[0]>=2034&&r[0]<=t&&r[5]===0).length;
  const status=t>q.to?'첫 고릴라쥬 퇴장':t<1935?'고릴라쥬 접근':t<2019?'고릴라쥬 지하 이동':t<2034?'고릴라쥬 출현':'해골 직격  '+hit+'회';
  F.render(ctx,b,t,{focus:f<2240,ranges:true,labels:false,select:f<2220?35:0,cue:status,name:(n,s)=>s>0?d.E[n]?.[0]||'적':'해골',role:(n,s)=>{let v=(s===1?d.atlas.e:d.atlas.u)[n]?.[3]||{};return [s===1?2:1,v[5]||0,v[13]||1]}});
  g.drawImage(pic,x+10,180,575,304);
  const result=f>=3173;
  const val=result?Math.max(0,b.bank[F.after(b.bank,t)-1][2]):hp;
  txt(result?'아군 성 HP':'첫 고릴라쥬 HP',x,518,18,muted);txt(fmt(val),x+595,518,22,white,'right');
  rect(x,540,595,7,'#2c3850',3);if(val>0)rect(x,540,595*val/(result?236000:q.mx),7,result?teal:coral,3)
 }
 const [head,desc]=cue(f);txt(head,36,598,28,white);txt(desc,36,645,22,muted);
 txt('기본 대포 19   /   천사포 10   /   신레전드 강화 S   /   첫 생산 405F',36,689,16,muted);
 txt('ngc   ·   2026.12.30',1244,689,16,muted,'right')
}
const fs=require('fs');
if(process.argv[2]){frame(+process.argv[2]);fs.writeFileSync(process.argv[3],c.toBuffer('image/png'))}
else (async()=>{
 for(const [a,b,n]of [[1810,1934,104],[1935,2018,86],[2019,2033,56],[2034,2034,102],[2035,2040,12],[2041,2104,79],[2105,2219,82],[2220,3173,74],[3174,6604,82],[6605,6605,109]]){
  for(let j=0;j<n;j++){
   frame(Math.round(a+(b-a)*j/(n-1)));
   if(!process.stdout.write(Buffer.from(c.data())))await once(process.stdout,'drain')
  }
 }
})();
