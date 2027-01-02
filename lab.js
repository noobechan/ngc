'use strict';
// Views use the same trial records for both the static and the bundled page.
let precision='',calendarView='now',future={kr:{},ja:{}};
const labIcon={
 play:'M7 4l12 8L7 20Z',pause:'M8 5v14M16 5v14',prev:'M5 5v14M19 5L8 12l11 7Z',next:'M19 5v14M5 5l11 7-11 7Z',
 bars:'M4 19V9m8 10V4m8 15v-6',target:'M2 12h5m10 0h5M12 2v5m0 10v5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
 spark:'M3 18l6-7 4 3 8-10m-6 0h6v6',minus:'M5 12h14',plus:'M5 12h14m-7-7v14',check:'M4 13l5 5L20 6',caladd:'M4 5h16v15H4zM4 10h16M8 3v4m8-4v4m-4 6v4m-2-2h4'
};
function trialRate(o){return precision===''?[o.w,o.n]:[o.g[+precision],o.n/3]}
function sample(c){return trialRate(c.r[0])}
function rankRate(c){const [w,n]=sample(c);return w/n}
function pickName(z){return z===''?tr('종합','総合'):[tr('기준 조작','基準操作'),'±6F','±15F'][+z]}
function stageNumber(t){return t[5]>1||[0,13,34].includes(Math.floor(t[11]/1000))?' '+tr(t[5]+'관','冠'+t[5]):''}
function analysisMenu(){
 const presets=[['',tr('종합','総合')],['0',tr('기준','基準')],['1','±6F'],['2','±15F']];
 return '<section class="skill"><span class="skillname">'+tr('모의 승률','模擬勝率')+'</span>'+seg('precision',presets,precision,'seg hands')+
  '<div class="row skillfoot"><span>'+tr('입력 오차','入力のずれ')+' · '+(precision===''?tr('세 조건 합산','3条件の合計'):precision==='0'?tr('지연 없음','遅延なし'):tr('첫 생산 ','初生産 ')+(precision==='1'?'±0.20':'±0.50')+tr('초 + 지연','秒＋遅延'))+'</span>'+act('info',icon('info'), 'tinyInfo','', 'aria-label="'+tr('시험 기준','試験条件')+'"')+'</div></section>'
}
function withinDay(v,h){return v&&v.at-Date.now()<=h*3600000}
function currentRegions(){return state.reg?[state.reg]:['kr','ja']}
function rebuildFuture(ms){
 for(const s of ['kr','ja']){
  future[s]={};const memo=new Map();
  for(const t of D.T){
   const id=[t[11],t[5],t[2],t[32]].join('/');
   if(!memo.has(id))memo.set(id,now.upcoming(t,ds[s],ms));
   future[s][t[0]]=memo.get(id);
  }
 }
}
function calMatches(t,s){
 const k=t[0],v=av[s][k];
 if(calendarView==='now')return v.ok;
 if(calendarView==='closing')return v.type==='live'&&now.stampTime(v.end)-Date.now()<=24*3600000;
 return withinDay(future[s][k],calendarView==='day'?24:168)
}
function calTime(t){
 return Math.min(...currentRegions().filter(s=>calMatches(t,s)).map(s=>av[s][t[0]].ok?(av[s][t[0]].end?now.stampTime(av[s][t[0]].end):Infinity):future[s][t[0]].at))
}
function calSwitch(){
 return seg('calendarView',[['now',tr('지금','開催中')],['closing',tr('종료 임박','終了間近')],['day',tr('24시간 내 시작','24時間以内')],['week',tr('7일 내 시작','7日以内')]],calendarView,'seg calmode')
}
function calNote(){
 return calendarView==='now'?tr('기간 한정 우선 · 종료 시각 표시','期間限定を優先・終了時刻を表示'):calendarView==='closing'?tr('24시간 이내 종료 · 빠른 순','24時間以内に終了する順'):tr('현재 닫힌 스테이지 · 시작 시각순','未開催のステージ・開始時刻順')
}
function windowText(s,t){
 const v=av[s][t[0]],f=future[s][t[0]];
 const label=s==='kr'?'KR':'JP';
 if(v.ok)return tag(label+' · '+(v.end?endLabel(v)+tr(' 종료',' 終了'):tr('상시','常設'))+(v.ex?' EX':''),v.end?'g':'');
 return f?tag(label+' · '+now.clock(f.at).show+tr(' 시작',' 開始')+(f.ex?' EX':''),'b'):''
}
function nextWindow(t){
 const rows=['kr','ja'].map(s=>[s,future[s][t[0]]]).filter(([,v])=>v);
 if(!rows.length)return '';
 return '<div class="nextOpen">'+rows.map(([s,v])=>'<div class="row"><b>'+(s==='kr'?'KR':'JP')+' · '+now.clock(v.at).show+' – '+endLabel(v)+'</b>'+act('ics',icon('caladd')+tr('캘린더','カレンダー'),'textbtn',s)+'</div>').join('')+'</div>'
}
function fileDownload(body,type,name){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([body],{type}));
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function calendarFile(s){
 const t=R[active?.k||dialogId],v=future[s]?.[t[0]];
 if(!v)return toast(tr('일정을 다시 확인해 주세요','日程をご確認ください'));
 const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const clean=x=>String(x).replace(/[\\,;]/g,'\\$&').replace(/[\r\n]+/g,'\\n');
 const text=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//NGC//Schedule//KR','BEGIN:VEVENT',
  'UID:ngc-'+t[11]+'-'+t[31]+'-'+t[5]+'-'+s+'-'+v.at+'@noobechan.github.io','DTSTAMP:'+stamp(Date.now()),
  'DTSTART:'+stamp(v.at),'DTEND:'+stamp(now.stampTime(v.end)),
  'SUMMARY:'+clean('['+(s==='kr'?'KR':'JP')+'] '+tr(t[3],t[4]+stageNumber(t))),'DESCRIPTION:'+clean(tr(t[2],t[32])),'URL:'+t[14],'END:VEVENT','END:VCALENDAR',''].join('\r\n');
 fileDownload(text,'text/calendar;charset=utf-8','ngc-'+s+'-'+t[11]+'.ics')
}
function subDeck(t,p){
 const after=ids(p[0]),out=t[10].filter(i=>!after.includes(i)),added=after.filter(i=>!t[10].includes(i));
 const line=(v,k,op)=>v.length?'<div class="diffline '+op+'"><b>'+k+'</b><span>'+v.map(i=>i===-1?esc(t[9][t[10].indexOf(i)]):unit(i)).join(' · ')+'</span></div>':'';
 return '<div class="diff">'+line(out,tr('제외','外す'),'remove')+line(added,tr('투입','採用'),'add')+'</div>'
}
function strategyType(p){
 if(specialPlan(p))return specialPlan(p);
 const m=p[1],op=Math.floor(m/10000),a=ids(p[0]);
 if([31,68].includes(op)||op===70||m===7||op===74)return tr('자금 비축','貯金');
 if(op===63||op===73)return tr('성 앞 유인','引きつけ');
 if(op===64||op===72)return tr('처치 후 반격','撃破後に反撃');
 if((p[4]>>10&3)&&p[4]&1)return tr('스냥이퍼 전환','スニャイパー切替');
 if(a.includes(25))return tr('각무 속공','ムート速攻');
 return a.length===1?tr('단일 유닛','単体編成'):tr('전선 유지','前線維持')
}
function playLink(c,small=false){
 const o=c.r[0],x=o.w?o.x:o.gear?null:c.scanExample;
 if(!x||!D.drills[x[0]])return '';
 return act('practice',icon('play')+(small?tr('전투 보기','戦闘を見る'):tr('승리판 재생','勝利例を再生')),'playlink'+(small?' compact':''),c.id)
}
function cuesSummary(c){
 const o=c.r[0],x=o.w?o.x:o.gear?null:c.scanExample;
 if(!x||!D.drills[x[0]])return '';
 const events=D.drills[x[0]][0],f=events.find(q=>q[1]==='fire');
 const item=(s,z)=>'<div><small>'+s+'</small><b class="digit">'+z+'</b></div>';
 return '<section class="cuebar">'+item(tr('첫 출격','初生産'),sec(x[4]))+item(f?tr('대포 발사','砲撃'):tr('적 성 첫 타','城初撃'),sec(f?f[0]:x[3]))+item(tr('클리어','クリア'),sec(x[2]))+playLink(c)+'</section>'
}
function closePanel(t){
 const k=t[0],near=D.near[k];if(!near)return '';
 const [p,x]=near;
 return box(tr('아직 승리하지 못한 편성','未勝利の編成'),decks(t,p[0])+subDeck(t,p)+'<div class="row mt"><b>'+tr('적 성 잔여 HP','敵城の残りHP')+'</b><b class="digit">'+fmt(x[8])+' / '+fmt(t[18])+' · '+pc(x[8],t[18])+'</b></div>'+bar(t[18]-x[8],t[18])+'<p class="sub mt">'+tr('이번 탐색에서 적 성 HP를 가장 많이 줄인 한 판입니다. 남은 체력 비율을 승률로 해석할 수 없습니다.','今回の探索で敵城の残りHPが最少の例。残りHPの割合は勝率とは別の指標です。')+'</p>'+rules(p)+table([tr('첫 출격','初生産'),tr('성 첫 타','城初撃'),tr('종료','終了')],[[sec(x[4]),sec(x[3]),sec(x[2])]])+'<small>seed '+x[0]+' · '+cond(x[1])+'</small>')
}
function closeCard(t,id){
 const [p,x]=D.near[t[0]];
 return '<article class="card" data-card="'+esc(id)+'"><div class="cardtop">'+art(t)+'<div class="grow"><div class="meta">'+map(t)+'</div><div class="titleline">'+act('detail',stage(t),'name',id)+crown(t)+'</div></div><div class="numcol"><small>'+tr('적 성 잔여','敵城の残り')+'</small><div class="rate warn">'+pc(x[8],t[18])+'</div></div>'+star(id)+'</div>'+decks(t,p[0])+'<div class="cardfoot">'+tag(tr('미승','未勝利'),'w')+'<span class="grow">'+tr('적 성 HP ','敵城HP ')+frac(x[8],t[18])+'</span>'+tr('조작 확인','手順')+icon('go')+'</div></article>'
}
function coverage(k){
 if(!D.cover[k])return '';
 return '<div class="coverage">'+icon('spark')+'<div><b>'+tr('속성과 역할을 고려한 탐색','属性・役割別の探索')+'</b><div class="sub">'+tr('서로 다른 편성 ','異なる編成 ')+fmt(D.cover[k])+tr('개 · 이번 탐색 기준','件 · 今回の探索')+'</div></div></div>'
}
function stressBox(c){
 const o=c.r[0]; if(!o.w)return '';
 const [a,b,d]=o.g,n=o.n/3;
 let lead=[a,b,d].indexOf(Math.max(a,b,d));
 const v=lead===0?tr('기준 조작','基準操作'):pickName(String(lead));
 const p=100*(d-a)/n;
 return '<div class="microcopy">'+icon('bars')+'<span>'+tr('기준 대비 ±15F','基準に対する±15F')+' <b class="digit">'+(p>0?'+':'')+(Math.abs(p)<.01&&p!==0?p.toFixed(4):p.toFixed(2))+'%p</b> · '+tr('가장 높은 관측값 ','最高観測値 ')+v+'</span></div>'
}
// Playback is a clock over recorded inputs and observations. Never infer positions between samples.
let replay=null,anim=0,rate=1;
function stopClock(){
 if(anim)cancelAnimationFrame(anim);anim=0;
 if(replay)replay.live=false
}
function replayChoices(c){
 if(c.reference){const o=c.r[0];return [{o,x:o.x,p:o.p,loss:!o.w,i:0,label:tr('실전 덱 · 모의전','実績編成の試行','Reference run')}]}

 const list=[],main=c.r[0],ex=D.year.examples[c.id];
 if(main.pre){
  if(!main.w||main.holdout==='checks')return [];
  return main.rounds.flatMap(([fx,x],j)=>[{x:fx,p:main.pre,o:main,i:0,label:'#'+(j+1)+' · '+tr('앞판','前半')},{x,p:main.p,o:main,i:0,label:'#'+(j+1)+' · '+tr('뒷판','後半')}]);
 }
 if(ex)list.push({x:ex.x,p:ex.p,o:ex,i:0,explore:true,label:tr('탐색 1승','探索の1勝')});
 c.r.forEach((o,i)=>{
  if(!o.w||!D.drills[o.x?.[0]])return;
  if(o.fx&&D.drills[o.fx[0]])list.push({x:o.fx,p:o.pre,o,i,label:tr('앞판','前半')});
  list.push({x:o.x,p:o.p,o,i,label:o.pre?tr('뒷판','後半'):i?tr('대안 ','別案 ')+i:tr('대표 조작','代表手順')})
 });
 if(!list.length&&c.scanExample)list.push({x:c.scanExample,p:c.one.slice(0,5).concat(c.one[7]>=5?c.one.slice(17):[]),o:c.r[0],label:tr('탐색 1승','探索での1勝'),explore:true});
 c.r.forEach((o,i)=>{if(o.y&&D.study.observations[o.y[0]])list.push({x:o.y,p:o.p,o,i,loss:true,label:tr('미승 ','未勝利 ')+(i+1)})});
 for(const r of list)if(r.o.alt)r.label=tr('후방 제외 대안','後方なし別案');else if(!r.o.version)r.label=tr('이전 모형 · ','旧モデル · ')+r.label;
 list.sort((a,b)=>Number(!a.o.version)-Number(!b.o.version));
 return list
}
function clockTime(f){let k=Math.max(0,Math.round(f));return String(Math.floor(k/1800)).padStart(2,'0')+':'+String(Math.floor(k/30)%60).padStart(2,'0')+'.'+String(Math.round((k%30)*100/30)).padStart(2,'0')}
function actionName([f,op,id,who,dist,lo,hi,hp]){
 if(op==='rear')return unit(who)+' → '+enemy(id)+' · '+tr('후방 ','後方 ')+(-dist)+' / '+(-lo)+' · −'+fmt(hp);
 if(['under','surface','rise'].includes(op))return enemy(id)+({under:tr(' 지하 이동',' 地中移動'),surface:tr(' 출현 시작',' 出現開始'),rise:tr(' 출현 완료',' 出現完了')})[op]+' · x '+who;
 return op==='warp'?unit(id)+tr(' 워프',' ワープ'):op==='fort'?unit(id)+tr(' 적 거점 타격',' 敵拠点攻撃'):op==='U'?unit(id):op==='fire'?gunName(id)+tr(' 발사',' 発射'):op==='shot'?tr('저격 → ','狙撃 → ')+enemy(id):op==='loss'?tr('미승','未勝利'):op==='on'||op==='off'?tr('스냥이퍼 ','スニャイパー ')+op.toUpperCase():op==='castle'?tr('적 성 첫 타','敵城に初撃'):op==='shock'?tr('보스 등장 충격','衝撃波'):op==='end'?tr('클리어','クリア'):enemy(id)+({E:tr(' 등장',' 出現'),K:tr(' 처치금 획득',' 撃破報酬'),ally:tr(' 아군 성 피격',' 自城被弾'),zap:tr(' 천둥포 명중',' かみなり砲命中'),angel:tr(' 천사포 명중',' エンジェル砲命中'),dig:tr(' 잠복',' 潜伏')}[op]||'')
}
function cuePic(x){return x[1]==='U'?img(x[2]):'<span class="aim">'+icon('target')+'</span>'}
function firstAfter(a,f){
 let l=0,r=a.length;
 while(l<r){let mid=(l+r)>>1;if(a[mid][0]<=f)l=mid+1;else r=mid}
 return l
}
function practicePanel(c,choice=0){
 const list=replayChoices(c),entry=list[choice]; if(!entry)return '';
 const {x,p,o,label,explore,loss}=entry, [actions,events]=D.drills[x[0]];
 const actionList=[...actions,[x[2],loss?'loss':'end',0]];
 replay={c,choice,x,p,loss,stageKey:o.pre&&p===o.pre?o.first:c.k,actions,events,actionList,end:x[2],f:0,live:false,idx:-1,ei:-1,expanded:false};
 const button=(a,key,s)=>ico(a,key,s);
 const end=x[2],units=ids(p[0]);
 const marks=actions.map(([f,op,i])=>'<i class="'+(op==='U'?'c'+units.indexOf(i):'other')+'" style="left:'+100*f/end+'%"></i>').join('');
 const mode=c.reference?tr('탐색 승리 / 시행 ','探索勝利 / 試行 ','Search wins / trials ')+frac(o.w,o.n):explore?tr('탐색에서만 승리 · 재시험 0승','探索のみ成功・再試験は0勝'):stat(o.w,o.n)+' · '+cond(x[1]);
 const option=list.length<2?'<b>'+label+'</b>':select('replayPick',tr('전투 선택','戦闘例'),list.map((e,i)=>[i,e.label+(e.explore||e.loss?'':' · '+pc(e.o.w,e.o.n))+' · '+tr('첫 출격 ','初生産 ')+sec(e.x[4])]),choice);
 return ((!o.version)?'<div class="caution">'+tr('이전 모형의 기록입니다. 수정된 승률에서는 제외했습니다.','旧モデルの記録です。修正後の勝率には含みません。')+'</div>':o.alt?'<div class="caution">'+tr('일반 공격의 후방 타격 제외 · 별도 시험','通常後方なし・別試験')+'</div>':o.holdout?'<div class="caution">'+reason(o)+'</div>':'')+'<div class="pickrow">'+option+'<span>'+mode+'</span></div>'+
 fieldPane(x[0])+tracePanel()+filmTools()+'<section class="theatre"><div class="playhead"><div><span class="sub">'+tr('경과 시간','経過時間')+'</span><strong id="playclock" class="digit">00:00.00</strong></div><div class="remaining"><small id="nowframe"></small><b class="digit" id="totalClock">/ '+clockTime(end)+'</b></div></div>'+
 '<div class="nextcue"><div id="cueNext"></div><strong id="countdown" class="digit"></strong></div><div class="cueEvents" id="scene"></div>'+
 '<div class="rail">'+marks+'<b id="playline"></b></div><input type="range" id="scrub" min="0" max="'+end+'" step="1" value="0" aria-label="'+tr('재생 위치','再生位置')+'">'+
 '<div class="transport">'+button('rewind','reset',tr('처음','最初'))+button('prevCue','prev',tr('이전 조작','前の操作'))+act('runClock',icon('play')+tr('재생','再生'),'run','','id="runClock"')+button('nextCue','next',tr('다음 조작','次の操作'))+select('speed',tr('재생 속도','速度'),[.5,1,2,4,8,16].map(i=>[i,i+'×']),rate)+'</div></section>'+
 eventReview(events)+'<div class="shortcuts">'+act('seek',tr('첫 출격 3초 전','初生産の3秒前'),'btn',Math.max(0,x[4]-90))+
 (actions.some(z=>z[1]==='fire')?act('seek',tr('발사 3초 전','砲撃の3秒前'),'btn',Math.max(0,actions.find(z=>z[1]==='fire')[0]-90)):'')+
 ['warp','fort'].map(k=>events.find(v=>v[1]===k)).filter(Boolean).map(v=>act('seek',v[1]==='warp'?tr('워프 직전','ワープ前'):tr('거점 타격 직전','拠点攻撃前'),'btn',Math.max(0,v[0]-36))).join('')+
 (x[3]>0?act('seek',tr('성 타격 직전','城攻撃前'),'btn',Math.max(0,x[3]-35)):'')+
 act('step','−1F','btn','-1')+act('step','+1F','btn','1')+'</div>'+
 '<div class="liveList panel"><div class="row"><h3>'+tr('조작 순서','操作順')+'</h3><span id="cmdIndex" class="sub digit"></span></div><div id="cmdRows"></div></div>'+
 '<div class="note">'+tr('모의전의 좌표와 체력을 기체로 그렸습니다. 30F가 1초이며 피해는 최근 16F 합산입니다. 자금은 관측 시점의 값입니다.','計算上の位置と体力を機体で表示。30Fで1秒、ダメージは直近16Fの合計、資金は観測値です。')+'</div>'+
 (x[0]===1840021000?link('https://github.com/noobechan/ngc/blob/main/media/ngc_thrill_2crown.mp4',tr('해설 자막 영상 · 72초','解説字幕付き · 72秒')):'')+
 (x[0]===1460020107?link('https://github.com/noobechan/ngc/blob/main/media/ngc_shower_2crown.mp4',tr('세로 영상 보기 · 58초','縦動画 · 58秒')):'')+
 fold(tr('이 판의 장비와 생산 규칙','この例の装備と生産条件'),rules(p)+unitStats(p))+
 fold(tr('전체 조작','すべての操作')+' · '+actions.length,actions.map(v=>act('seek','<span class="digit">'+clockTime(v[0])+'</span><b>'+actionName(v)+'</b><small>'+fmt(v[3])+tr('원','円')+'</small>','seekRow',v[0])).join(''))
}
function paintClock(){
 const q=replay;if(!q||!$('scrub'))return;drawBattle(q);syncFilm(q);
 const f=Math.max(0,Math.min(q.x[2],Math.floor(q.f))),i=firstAfter(q.actions,f),e=firstAfter(q.events,f);
 const current=i>0&&f<q.x[2]&&f-q.actions[i-1][0]<12&&q.actionList[i][0]-f>3;
 const pos=current?i-1:i,next=q.actionList[pos],d=next[0]-f;
 $('playclock').textContent=clockTime(Math.floor(q.f));$('nowframe').textContent=Math.floor(q.f)+' F';
 $('countdown').textContent=f===q.x[2]?(q.loss?'×':'✓'):current?tr('지금','今'):(d/30).toFixed(2)+'s';
 $('countdown').classList.toggle('urgent',d<=60);
 $('playline').style.left=100*q.f/q.end+'%';$('scrub').value=Math.floor(q.f);
 if(i!==q.idx||pos!==q.pos||q.done!==(f===q.x[2])){
  q.idx=i;q.pos=pos;q.done=f===q.x[2];
  $('cueNext').innerHTML=cuePic(next)+'<div><small>'+(q.done?tr('종료','終了'):(current?tr('조작','操作'):tr('다음','次'))+' · '+next[0]+'F')+'</small><b>'+actionName(next)+'</b></div>';
  $('cmdIndex').textContent=frac(i,q.actions.length);
  const start=Math.max(0,Math.min(i-1,q.actions.length-4));
  $('cmdRows').innerHTML=q.actions.slice(start,start+4).map((v,j)=>act('seek','<time>'+clockTime(v[0])+'</time>'+cuePic(v)+'<b>'+actionName(v)+'</b><small>'+v[0]+'F</small>','seekRow '+(start+j===pos?'current':start+j<i?'done':''),v[0])).join('')
 }
 if(q.ei!==e||q.atEnd!==(f===q.x[2])){
  q.ei=e;q.atEnd=f===q.x[2];let a=q.events[e-1];
  $('scene').innerHTML=q.atEnd?tr('아군 성 잔여 HP ','自城の残りHP ')+fmt(Math.max(0,q.x[7])):a?'<time>'+clockTime(a[0])+'</time>　'+q.events.filter(z=>z[0]===a[0]).map(actionName).join(' · '):tr('전투 시작 · 자금 대기','戦闘開始・資金待ち')
 }
}
function setLive(on){
 const q=replay;if(!q)return;stopClock();
 const b=$('runClock');if(!b)return;
 b.innerHTML=icon(on?'pause':'play')+(on?tr('정지','停止'):tr('재생','再生'));
 if(!on){syncFilm(q,true);return}
 if(q.f>=q.end)q.f=0;
 q.live=true;let last=performance.now();
 function advance(ms){
  if(!q.live||q!==replay||!$('pop').open||view!=='replay'){stopClock();return}
  q.f=Math.min(q.end,q.f+Math.max(0,ms-last)*.03*rate);last=ms;paintClock();
  if(q.f>=q.end)setLive(false);else anim=requestAnimationFrame(advance)
 }
 anim=requestAnimationFrame(advance)
}
function seekTo(f){if(!replay)return;setLive(false);replay.f=Math.min(replay.end,Math.max(0,Math.round(f)));paintClock()}
function handleDrill(a,v){
 const q=replay;if(!q)return;
 const i=firstAfter(q.actions,Math.floor(q.f));
 q.manual=true;if(a==='seek')seekTo(+v);
 if(a==='step')seekTo(Math.floor(q.f)+(+v));
 if(a==='runClock')setLive(!q.live);
 if(a==='prevCue')seekTo(q.actions[firstAfter(q.actions,Math.floor(q.f)-1)-1]?.[0]||0);
 if(a==='nextCue')seekTo(q.actionList[i][0]);
 if(a==='rewind')seekTo(0)
}
function watch(c,choice=0){detail(c.id,'replay',choice,true)}
function signed(n){return (n>0?'+':'')+n}
function gridRow(c,i){
 const [n,seed,data]=D.focus[c.id], [dt,dc,w,ex]=data[i],o=c.prev||c.r[0],when=o.p[2]+dt,gear=o.p[4],shot=Math.floor(gear/16384);
 return '<div class="row"><div><b>'+tr('첫 생산 허용 ','生産解禁 ')+F(when)+'</b>'+
 (shot?'<div class="sub">'+(shot>=30000?tr('시작 후 발사 ','開始後に砲撃 '):tr('적 성 첫 타 후 발사 ','城初撃後に砲撃 '))+F(shot%10000+dc)+'</div>':'')+'</div><span>'+stat(w,n)+'</span></div>'+
 (w?'<div class="sub mt">'+tr('승리 예시','勝利例')+' · seed '+ex+'</div>':'')
}
function stratGrid(c){
 if(!D.focus[c.id])return '';
 const [n,seed,data]=D.focus[c.id],xs=[...new Set(data.map(z=>z[0]))],ys=[...new Set(data.map(z=>z[1]))],max=Math.max(1,...data.map(q=>q[2]));
 const peak=data.reduce((i,r,j)=>r[2]>data[i][2]?j:i,0),origin=data.findIndex(r=>r[0]===0&&r[1]===0);
 let buttons='',many=ys.length>1;
 if(many)buttons='<span>F</span>'+ys.map(y=>'<span>'+signed(y)+'</span>').join('');
 for(const x of xs){
  if(many)buttons+='<span>'+signed(x)+'</span>';
  for(const y of ys){
   const i=data.findIndex(r=>r[0]===x&&r[1]===y),w=data[i][2],intensity=w?Math.ceil(4*Math.sqrt(w/max)):0;
   buttons+=act('gridPoint',(many?'':'<span>'+signed(x)+'F</span>')+'<b>'+(many?fmt(w):pc(w,n))+'</b>','heat h'+intensity+(i===origin?' on':''),i,'aria-label="'+tr('첫 생산','初生産')+signed(x)+'F · '+tr('발사','砲撃')+signed(y)+'F · '+frac(w,n)+'" aria-pressed="'+(i===origin)+'"')
  }
 }
 let validation=c.r.find(q=>q.tag===4);
 const details=validation?'<div class="recheck"><div class="row"><b>'+tr('추가 재시험','追加試験')+'</b>'+stat(validation.w,validation.n)+'</div><p class="sub">'+tr('선택한 대안을 새 시드와 세 입력 조건으로 다시 시험했습니다.','探索した別案を別の乱数と3つの操作条件で再試験しました。')+'</p>'+'<div class="mt">'+setup(validation.p)[0].join(' · ')+'</div><small>'+setup(validation.p)[4].join(' · ')+'</small></div>':'';
 return box(tr('첫 출격과 대포 타이밍','初生産と砲撃のタイミング'),
  '<p class="sub">'+(many?tr('세로는 첫 생산, 가로는 대포 시각의 변화량입니다. 숫자는 칸마다 ','縦は初生産、横は砲撃のずれ。各マスの数値は ')+fmt(n)+tr('판 중 승수입니다.','回中の勝利数。'):tr('첫 생산 허용 시각을 바꾼 결과입니다. 각 칸은 ','初生産の解禁時刻を変更。各マス ')+fmt(n)+tr('판의 승률입니다.','回の勝率。'))+'</p>'+
  '<div class="callout" id="pointData">'+gridRow(c,origin)+'</div><div class="row">'+act('gridPoint',tr('대표 시각','基準時刻'),'textbtn',origin)+(data[peak][2]?act('gridPoint',tr('최다 승리 시각','最多勝の時刻'),'textbtn',peak):'')+'</div>'+
  '<div class="heatmap '+(many?'':'single')+'" style="--cols:'+ys.length+'">'+buttons+'</div>'+
  '<div class="sub mt">'+tr('기준 조작만 사용한 탐색입니다. 같은 난수 묶음으로 비교했으며 30F는 1초입니다. 대포는 빨라도 951F부터 발사합니다.','基準操作で同じ乱数群を使用。30Fは1秒。砲撃は最速951Fです。')+'</div>'+details)
}
function chooseCell(v){
 $('pointData').innerHTML=gridRow(active,+v);
 document.querySelectorAll('.heat').forEach(el=>{const on=el.dataset.v===v;el.classList.toggle('on',on);el.setAttribute('aria-pressed',String(on))})
}
function tipsNew(c){
 const o=c.r[0],x=o.x;
 const text={
 '真レ-94-1|25':['성 피격 후 각무 한 번으로 돌파','놈놈놈의 첫 성 공격을 받아낸 뒤 18.93초에 각무를 냅니다. 적 성에 첫 타가 들어가면 스냥이퍼를 켭니다. 그때부터 71F 뒤 천둥포를 눌러 대머리군과 거장을 함께 멈춘 예시입니다.','自城被弾後、ムートで突破','例では17.57秒に自城が被弾。18.93秒にムートを出し、敵城初撃でスニャイパーをオン。71F後に砲撃して後衛2体を止めます。'],
 '真レ-6-1|25':['엘리자베스 56세가 합류할 때 천둥포','18.20초에 각무를 출격시켜 먼저 성을 칩니다. 39.73초에 쏜 천둥포가 스・타레오파드와 엘리자베스 56세를 함께 맞혔습니다. 발사와 명중 사이에 27F가 걸렸습니다.','合流に合わせて砲撃','18.20秒にムート。敵城を先に攻撃し、39.73秒の砲撃で27F後に2体を止めた例です。'],
 '真レ-34-2|21,25':['주먹밥 4기 뒤에 각무 자금 확보','1.43초부터 주먹밥을 네 번 낸 뒤 생산을 멈춥니다. 이 판에서는 20.47초에 각무를 내고 주먹밥 생산을 재개했습니다. 적 성을 친 뒤 천둥포가 충전되는 즉시 발사해 스승을 묶습니다.','4体の後にムートの資金を確保','1.43秒から4体。20.47秒にムートを出して生産を再開。敵城を叩き、砲の準備ができ次第発射します。'],
 '真レ-8-1|247':['성 피격을 첫 생산의 신호로 사용','아군 성이 처음 맞은 뒤 17F가 지나면 생산을 허용합니다. 이 판에서는 입력 지연을 포함해 첫 피격 26F 후에 꼬맹이 천공을 냈습니다. 스냥이퍼를 켜고 꾸준히 생산해 고대 보어와 야옹마가 겹칠 때 천둥포를 맞힙니다.','自城被弾を合図に生産','自城被弾17F後に生産を解禁。この例は入力の遅れで26F後に初生産。スニャイパーを入れ、敵が重なる時に砲撃します。'],
 '零レ-117-0|528':['근위병이 겹치는 간격을 확인','기준 조작 3,000판에서는 한 번도 이기지 못했습니다. 입력이 늦어진 조건에서는 승리했습니다. 재생에서 첫 세 번의 출격과 39초대의 천둥포를 비교하세요. 지연이 유리하다고 단정하기에는 표본이 적습니다.','生産間隔に注目','基準操作3,000回では0勝。入力が遅れた条件で勝利例があります。最初の3体と39秒台の砲撃を確認してください。'],
 '真レ-200-1|10,21':['주먹밥을 네 번 낸 뒤 댄서 출격','주먹밥 4기까지 댄서를 보류하고, 네 번째부터 댄서를 낼 돈을 모읍니다. 첫 댄서가 나온 다음에는 주먹밥을 계속 보충합니다. 이 판은 적 성에 닿기까지 4분 이상 걸렸습니다.','4体を先行させてから踊り子を投入','4体を先に出してから貯金し、ダンサーを出したら壁の生産を再開。この例では敵城到達まで4分以上かかりました。'],
 '他-96-0|211,771':['꼬맹이 암흑 한 기 뒤에 노바 확보','첫 기를 낸 뒤 돈을 모아 노바를 21.13초에 출격시켰습니다. 꼬맹이 암흑 생산을 재개하고 38.50초에 천둥포를 쐈습니다.','1体の後にノーヴァを確保','1体出したら貯金します。21.13秒にノーヴァ、壁の生産を再開。38.50秒で砲撃した例です。'],
 '他-96-0|210,771':['꼬맹이 고무로 전선 유지','꼬맹이 고무를 내면서 노바 비용이 모이는지 확인합니다. 첫 출격 후 스냥이퍼를 켜고, 적 성 타격 뒤 등장하는 무지개 곰을 천둥포로 멈춘 예시입니다.','壁を出して前線を維持','初生産でスニャイパーをオン。壁とノーヴァを併用し、城初撃後に現れる敵を砲撃します。'],
 '他-96-0|19,801':['해골 두 기로 냐톤 비용을 확보','해골을 두 기 낸 뒤 냐톤 비용을 모읍니다. 성 피격을 견디고 냐톤을 낸 뒤 해골을 보충합니다. 적 성 첫 타에 스냥이퍼를 켜고 164F 뒤에 발사합니다.','2体出してから貯金','2体を先行させ、自城で受けて大型を生産。敵城初撃でスニャイパーをオンにして164F後に砲撃します。']
 }[c.id];
 if(en && text && x)return box("Opening",'<p>'+names(c.d)+' · '+F(x[4])+'</p>','prose');
 return text&&x?box(text[jp?2:0],'<p>'+text[jp?3:1]+'</p>','prose'):''
}
function resultLog(c){
 const list=read('log.'+c.id,[]),w=list.filter(v=>v===1).length;
 return box(tr('내 실전 기록','自分の実戦記録'),'<div class="row"><div><b class="digit">'+(list.length?pc(w,list.length):'—')+'</b>　'+frac(w,list.length)+'</div><div class="flex">'+act('log',tr('승리','勝利'),'btn main',1)+act('log',tr('실패','敗北'),'btn',0)+ico('log','reset',tr('직전 기록 취소','直前を取り消す'),-1)+'</div></div><p class="sub mt">'+tr('현재 기기에 편성별로 저장합니다. 모의전 결과와 별도로 집계합니다.','この端末に編成ごとに保存。模擬戦とは分けて集計します。')+'</p>')
}
function logPlay(v){
 const k='log.'+active.id,ls=read(k,[]);
 if(v===-1){if(!ls.length)return;ls.pop()}else ls.push(v);
 if(!save(k,ls))return toast(tr('기기 저장 공간을 확인하세요','端末の保存容量をご確認ください'));
 $('personal').innerHTML=resultLog(active)
}

let compactList=false;
function matrixRow({t,c,id}){
 const r=c.r[0],[w,n]=sample(c);
 const rateRow=(label,a,b,selected)=>'<span class="prob '+(selected?'sel':'')+'"><small>'+label+'</small><strong class="digit">'+pc(a,b)+'</strong>'+bar(a,b)+'</span>';
 return '<article class="card matrix" data-card="'+esc(id)+'"><div class="cardtop">'+art(t)+'<div class="grow"><div class="titleline">'+act('detail',stage(t),'name',id)+crown(t)+'</div><div class="meta">'+t[6]+' → '+c.units.length+tr('덱','枠')+' · '+names(r.p[0])+'</div></div>'+star(id)+'</div>'+(r.holdout?tag(reason(r),'w'):'')+'<div class="probRow">'+rateRow(pickName(''),r.w,r.n,!precision)+r.g.map((v,i)=>rateRow(pickName(String(i)),v,r.n/3,precision===String(i))).join('')+'</div><div class="row"><span class="flex">'+statusTag(c)+'<small class="digit">'+frac(w,n)+'</small></span>'+(playLink(c,true)||icon('go'))+'</div></article>'
}
function trialControls(){
 if(state.page!=='candidates'||['near','alt'].includes(state.outcome))return '';
 return act('density',icon(compactList?'grid':'bars')+tr(compactList?'덱 보기':'승률 비교',compactList?'編成':'勝率比較',compactList?'Lineups':'Rates'),'textbtn')
}
function duelPanel(c){
 const r=c.r[0];if(!r.w)return '';
 const win=D.damage[r.x[0]],loss=D.damage[r.y?.[0]]||[];if(!win)return '';

 const keys=new Set([...win,...loss].map(a=>a[0]+','+a[1]));
 const arr=[...keys].map(pair=>{
  const [u,v]=ids(pair);
  const get=list=>list.find(a=>a[0]===u&&a[1]===v)||[u,v,0,0,0,0,0,-1,-1];
  const a=get(win),b=get(loss),sum=x=>x[2]+x[3]+x[4]+x[5];
  return {u,v,a,b,w:sum(a),l:sum(b)}
 }).sort((a,b)=>Math.abs(b.w-b.l)-Math.abs(a.w-a.l)||b.w-a.w);
 if(!arr.length)return '';
 const legend=tr('승리 예시','勝利例'),lost=tr('미승 예시','未勝利例');
 const small=(x,i)=>x[i]<0?'—':sec(x[i]);
 const cell=(k,d,dmax,fail)=>'<div class="hitrow '+(fail?'miss':'')+'"><b>'+k+'</b>'+bar(d,dmax)+'<strong class="digit">'+fmt(d)+'</strong></div>';
 const groups=arr.map(({u,v,a,b,w,l},idx)=>{
  const largest=Math.max(1,w,l);
  return '<details class="duel" '+(idx===0?'open':'')+'><summary>'+img(u)+'<span>'+unit(u)+' → '+enemy(v)+'</span>'+icon('down')+'</summary>'+
   cell(legend,w,largest,false)+cell(lost,l,largest,true)+table([tr('관측값','指標'),legend,lost],[
     [tr('첫 가해','最初の攻撃'),small(a,7),small(b,7)],[tr('첫 피격','初被弾'),small(a,8),small(b,8)],
     ...[tr('직접 공격','直接攻撃'),tr('파동','波動'),tr('열파','烈波'),tr('폭파','爆波')].map((z,i)=>[z,fmt(a[i+2]),fmt(b[i+2])]).filter(row=>row[1]!=='0'||row[2]!=='0'),
     [tr('받은 피해','被ダメージ'),fmt(a[6]),fmt(b[6])]
   ])+'</details>'
 }).join('');
 return box(tr('승패에 따라 달라진 교전','勝敗別の戦闘比較')+(r.pre?tr(' · 뒷판',' · 後半'):''),'<p class="sub">'+tr('각 한 판에서 같은 유닛이 같은 적에게 준 피해를 합쳤습니다. 차이가 큰 순서입니다.','各1回の例で同じ敵に与えたダメージの合計。差の大きい順です。')+'</p>'+groups+'<p class="sub mt">'+tr('성·대포·스냥이퍼 피해와 초과 피해는 제외했습니다. 명중 기록이 없는 경우 0으로 표시합니다. 두 사례의 차이만으로 승패 원인을 확정할 수 없습니다.','城・砲撃・スニャイパー・過剰ダメージを除外。命中記録なしは0。2例の比較であり、勝因の断定はできません。')+'</p>','duelPanel')
}
function compareRows(c){
 const rows=grouped[c.k];
 if(rows.length<2)return '';
 return box(tr('다른 편성과 승률 비교','別編成との比較'),'<div class="miniTable">'+rows.slice().sort((a,b)=>rankRate(b)-rankRate(a)).slice(0,8).map(q=>{
  const [w,n]=sample(q);
  return act('deck','<span class="roster">'+ids(q.r[0].p[0]).map(img).join('')+'</span><span class="grow"><b>'+names(q.r[0].p[0])+'</b>'+bar(w,n)+'</span><span class="digit">'+pc(w,n)+'</span>','miniBtn '+(q===c?'on':''),q.id)
 }).join('')+'</div><p class="sub mt">'+pickName(precision)+' · '+tr('상위 8개까지 표시합니다. 아래에서 전체 편성을 볼 수 있습니다.','上位8件まで表示。すべての編成は下にあります。')+'</p>')
}
