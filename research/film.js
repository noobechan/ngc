// Render the worked example at 30 fps using @napi-rs/canvas, then pipe RGBA into FFmpeg.
// Supply a C++ trace with the seed from the current representative test.
const fs=require('node:fs'), {createCanvas,GlobalFonts}=require('@napi-rs/canvas'), {once}=require('node:events');
const D=require('./load'),r=D.C['真レ-94-1|25'].r[0];
const trace=fs.readFileSync(process.argv[2],'utf8').trim().split('\n').map(l=>l.trim().split(/\s+/));
const end=trace.pop();
if(+end[6]!==r.x[0]||+end[9]!==r.x[2]||end[8]!=='1')throw Error('Incorrect log');
const hp=trace.filter(a=>['castle','ally'].includes(a[2])).map(a=>[+a[0],+a[a.length-2],Math.max(0,+a[a.length-1])]);
const actions=D.drills[r.x[0]][0],N=r.x[2],labels=['각무 출격','스냥이퍼 켜기','천둥포 발사'];
const W=900,H=1600,c=createCanvas(W,H),g=c.getContext('2d');
GlobalFonts.registerFromPath('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc','Gothic');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','Num');
const white='#f3f8ff',muted='#a9bed3',mint='#76e8c4',orange='#ffc783',ink='#11242e',soft='#1d3343';
function txt(s,x,y,size,color=white,align='left',num=false,max=820){
 g.font='bold '+size+'px '+(num?'Num':'Gothic')+', sans-serif';g.fillStyle=color;g.textAlign=align;
 g.fillText(s,x,y,max)
}
function box(x,y,w,h,color,rad=20){
 if(w<1)return;
 g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,Math.min(rad,w/2,h/2));g.fill()
}
const sec=f=>(f/30).toFixed(2),num=n=>n.toLocaleString('en-US');
const notes=[
 [-90,'게임 시작에 맞춰 주세요','도령 사용  ·  스냥이퍼는 끄고 시작'],
 [0,'각무 1기로 성을 노립니다','Lv.50  ·  레전드 강화 S (+50%)  ·  도령'],
 [200,'고릴 장군이 등장합니다','아군 성까지 유인하면서 출격 비용을 모읍니다.'],
 [400,'성이 맞아도 출격을 기다리세요','이 판에서는 17.57초에 첫 피해를 받습니다.'],
 [527,'아군 성이 맞기 시작했습니다','18.93초에 각무 출격  ·  4,500원 필요'],
 [568,'추가 생산 없이 전진합니다','출격 당시 아군 성 HP는 194,070입니다.'],
 [656,'아군 성의 체력이 75,000 남았습니다','고릴 장군을 정리할 때까지 기다립니다.'],
 [880,'고릴 장군 처치금 획득','적 성에 첫 공격이 들어가는 순간을 봅니다.'],
 [1060,'스냥이퍼 전환을 준비하세요','첫 타 40.03초  ·  이후 71F 뒤 천둥포 발사'],
 [1201,'적 성 첫 타와 동시에 스냥이퍼 ON','첫 타에서 2.37초 뒤에 천둥포를 누릅니다.'],
 [1272,'천둥포 발사','27F 후 명중  ·  대머리군과 거장을 함께 정지'],
 [1299,'두 적에게 천둥포가 명중했습니다','각무가 성을 계속 때리는지 확인하세요.'],
 [1443,'적 성 체력이 171,900 남았습니다','다음 공격까지 각무가 버티면 됩니다.'],
 [1536,'51.20초에 클리어','모의 승률 20.83%  ·  3,000판 중 625승']
];
function frame(f){
 const bg=g.createLinearGradient(0,0,630,H);bg.addColorStop(0,'#132936');bg.addColorStop(1,'#090f1b');g.fillStyle=bg;g.fillRect(0,0,W,H);
 box(52,60,92,46,mint,12);txt('NGC',98,93,25,ink,'center',true);
 txt('기캐플 모의전',163,94,29);txt('신레전드   /   목욕탕 배틀',846,94,26,muted,'right');
 txt('끈기 샤워  2관',50,199,66);txt('2덱  →  1덱',846,194,42,mint,'right');
 txt('고양이 비누 · 고양이 골퍼   →   각성의 고양이 무트',55,259,30,muted);
 box(50,312,800,425,'#1a3041',34);
 const live=actions.findIndex(x=>x[0]>f),hit=actions.findIndex(x=>f>=x[0]&&f<x[0]+19);
 const index=hit>=0?hit:live;
 txt(f<0?'시작까지':f>=N?'승리 예시':'경과 시간',87,376,28,muted);
 txt(f<0?Math.ceil(-f/30)+'':sec(Math.min(f,N)),80,504,119,white,'left',true);
 txt(f<0?'READY':Math.min(N,f)+' F',811,495,34,muted,'right',true);
 const prog=Math.max(0,Math.min(f,N))/N;box(90,558,720,10,'#3b5162');box(90,558,720*prog,10,mint);
 actions.forEach(([t])=>box(85+720*t/N,546,10,34,orange));
 const active=f>=0&&hit>=0;
 box(83,612,734,91,active?orange:'#112431',17);
 txt(f<0?'스냥이퍼 OFF':f>=N?'클리어':index<0?'적 성 공략 중':labels[index],106,672,37,active?ink:white);
 txt(f<0?'준비':f>=N?'승리':active?'지금':sec((index===-1?N:actions[index][0])-f)+'초 후',791,672,35,active?ink:mint,'right');
 txt('조작 순서',53,824,33);txt('실시간  1×   /   30F',846,824,25,muted,'right');
 actions.forEach(([t],j)=>{
  const y=854+j*90,emph=index===j,done=f>=t;
  box(50,y,800,80,emph?'#234c4c':'#172837',14);txt('0'+(j+1),80,y+53,26,emph?mint:muted,'left',true);txt(labels[j],163,y+54,32,emph?mint:white);
  txt(done?'완료':t+' F',578,y+53,24,done?mint:muted,'right');txt(sec(t)+'초',817,y+54,32,emph?mint:white,'right')
 });
 const v=hp.filter(a=>a[0]<=f).pop()||[0,236000,855000];
 [1,2].forEach((i,j)=>{let x=52+j*416;txt(j?'적 성':'아군 성',x,1201,29,muted);txt(num(v[i]),x+372,1201,32,white,'right',true);box(x,1230,374,13,soft);box(x,1230,374*v[i]/(j?855000:236000),13,j?orange:mint)});
 const m=notes.filter(a=>a[0]<=f).pop();
 box(50,1300,800,157,'#172a3b',21);txt(m[1],83,1363,34,mint,'left',false,739);txt(m[2],83,1419,29,white,'left',false,739);
 txt('수치 모형의 승리 예시   ·   실제 플레이와 다를 수 있습니다',450,1530,25,muted,'center')
}
async function main(){
 if(process.argv[3]){frame(+process.argv[3]);c.savePng('frame.png');return}
 for(let i=-90;i<N+120;i++){frame(i);if(!process.stdout.write(c.data()))await once(process.stdout,'drain')}
}
main()
