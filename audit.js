'use strict';
// Only observed control runs live here. They never enter D.C, ranking, or the refresh filter.
let refFilter='', filmSource='';
function auditNames(){
 return {'':tr('전체','全て','All'),ok:tr('승리 재현','勝利あり','Win found'),rear:tr('후방 확인','後方要確認','Rear hit'),base:tr('성 공략 중단','削り切れず','Partial damage'),blocked:tr('성 피해 없음','城ダメージなし','No base damage')}
}
function auditState(k,r){
 if(r.w)return r.clean?'ok':'rear';
 return r.v[3]<D.gates[k][2]?'base':'blocked'
}
function auditRemaining(k,r){
 const max=D.gates[k][2],left=Math.max(0,r.v[3]),pct=100*Math.min(1,left/max);
 return '<div class="aHP"><span>'+tr('남은 적 성 체력','残り敵城体力','Enemy base HP left')+'</span><b>'+fmt(left)+' / '+fmt(max)+'</b></div><div class="aBar"><i style="width:'+pct+'%"></i></div>'
}
function referenceStats(){
 const all=Object.values(D.year.audit.reference),old=all.filter(v=>v.prev!=null);
 return {size:all.length,won:all.filter(v=>v.w).length,clean:all.filter(v=>v.clean).length,old:old.filter(v=>v.prev).length,repeat:old.filter(v=>v.repeat).length,baseline:old.length,now:old.filter(v=>v.w).length,n:all.reduce((a,v)=>a+v.n,0)}
}
function auditSummary(){
 const d=referenceStats(),rows=Object.values(D.year.rows),count=rows.reduce((a,v)=>a+v.n*(v.pre?2:1),0);
 return '<div class="yearStats">'+[[tr('고정 시험 · 전투','固定試験・戦闘','Fixed battles'),count],[tr('실전 덱 탐색','実績編成の探索','Control runs'),d.n],[tr('승리한 실전 덱','勝てた実績編成','Winning controls'),d.won+' / '+d.size]].map(([l,v])=>'<div><small>'+l+'</small><b>'+(typeof v==='number'?fmt(v):v)+'</b></div>').join('')+'</div>'
}
function measuredPanel(filter=''){
 refFilter=filter;view='controls';active=null;
 const d=referenceStats(),names=auditNames(),pairs=Object.entries(D.year.audit.reference);
 const filterList=Object.entries(names).map(([key,name])=>[key,name+' '+pairs.filter(([k,r])=>!key||key===auditState(k,r)).length]);
 const summary=tr('지난 실전 덱 '+d.baseline+'건을 같은 조작 1,100개씩 비교했을 때 이전 모형은 '+d.old+'건, 이번 모형은 '+d.repeat+'건에서 승리했습니다. 타이밍을 더 탐색해 '+d.now+'건까지 확인했습니다.','前回の'+d.baseline+'編成に各1,100通りの同じ操作を適用。旧版は'+d.old+'件、新版は'+d.repeat+'件で勝利。追加探索で'+d.now+'件に到達。','On the original '+d.baseline+' lineups, 1,100 matched inputs found a win for '+d.old+' in the old model and '+d.repeat+' in this model. An expanded search reached '+d.now+'.');
 const subtitle=tr('시트에서 덱 수가 줄어든 편성으로 시험했습니다. 영상 속 조작은 확인되지 않았습니다. 판마다 탐색 조건이 달라 후보 승률과 분리합니다.','記録更新の編成で試行。動画と操作の一致は未確認です。探索条件が異なるため候補の勝率から除外しました。','These trials use the smaller recorded lineups. Video inputs are unverified. Adaptive search results stay separate from candidate rates.');
 const cards=pairs.filter(([k,r])=>!filter||filter===auditState(k,r)).sort((a,b)=>Number(!!a[1].w)-Number(!!b[1].w)||a[1].v[3]/D.gates[a[0]][2]-b[1].v[3]/D.gates[b[0]][2]).map(([k,r])=>{
  const t=R[k],state=auditState(k,r),w=r.w>0;
  return '<article class="refCard '+state+'"><div class="row"><div class="grow"><small>'+map(t)+'</small><h3>'+stage(t)+' '+crown(t)+'</h3></div><strong>'+names[state]+'</strong></div>'+items(ids(r.p[0]))+
   '<div class="aHP"><span>'+tr('탐색 승리 / 시행','探索勝利 / 試行','Wins / attempts')+'</span><b>'+frac(r.w,r.n)+'</b></div>'+
   (w?'<div class="aHP"><span>'+tr('일반 후방타 없는 승리','通常後方なしの勝利','Wins without rear hits')+'</span><b>'+fmt(r.clean)+'</b></div>':auditRemaining(k,r))+
   '<div class="refActions">'+act('refplay',icon('play')+(w?tr('승리 장면','勝利例','Watch win'):tr('가장 가까운 시도','最良の試行','Best attempt')),'btn',k)+link(r.source,tr('시트 원본','記録元','Source'))+'</div></article>'
 }).join('');
 shell(tr('실전 갱신 대조','実績との照合','Recorded clears'),'<section class="refTop">'+auditSummary()+'<p>'+summary+'</p><p class="sub">'+subtitle+'</p></section><div class="refFilters">'+seg('refpick',filterList,filter)+'</div><div class="refGrid">'+cards+'</div>',tr('1월 2일 · 모형 검증','1月2日・検証','Jan 2 · validation'))
}
function referencePlay(k){
 const r=D.year.audit.reference[k];if(!r)return;
 const t=R[k],x=r.x,c={k,id:'reference/'+k,reference:true,r:[{x,p:r.p,w:r.w,n:r.n,version:2}]};
 view='replay';active=c;dialogId=c.id;
 const hits=D.tracks.damage[x[0]]||[],top=hits.slice().sort((a,b)=>b[6]-a[6]).find(row=>row[6]>0);
 const note='<div class="refHead">'+act('refpick',icon('prev')+tr('실전 대조로','一覧へ','All controls'),'btn',refFilter)+link(r.source,tr('시트 원본','記録元','Source'))+'</div>';
 let info='<div class="refStats">'+items(ids(r.p[0]))+auditRemaining(k,r)+'<p>'+tr('성 접촉','敵城接触','Base contact')+' '+frac(r.touch,r.n)+' · '+tr('시간 초과','時間切れ','Timeouts')+' '+fmt(r.live)+'</p>';
 if(top)info+='<p>'+tr('이 판의 최다 피격 피해','最大被ダメージの組合せ','Largest damage taken in this run')+' · '+enemy(top[1])+' → '+unit(top[0])+'　<b>'+fmt(top[6])+'</b></p>';
 if(r.v[5])info+='<p>'+tr('이 장면에는 일반 후방 타격이 포함됩니다.','通常の後方ヒットを含みます。','This attempt includes normal rear hits.')+'</p>';
 info+='<small>seed '+r.sd+'</small></div>';
 shell(stage(t)+' '+crown(t),note+practicePanel(c,0)+box(tr('이 시도의 결과','試行結果','Attempt details'),info)+spawnSheet(k,tr('적 출현표','敵出現表','Enemy spawns')),map(t)+' · '+tr('실전 덱 대조','実績編成テスト','Reference test'));
 paintClock();openBattle(replay,false)
}
function crossCheck(c){
 const x=D.cross?.[c.id];if(!x)return '';
 const y=c.r[0],n=y.n,alt=x.groups.reduce((a,b)=>a+b,0);
 const label=tr('같은 순번에서 두 모형 모두 승리','同じ試行で両モデルが勝利','Wins on matching trials');
 const line=(t,v)=>'<div class="aHP"><span>'+t+'</span><b>'+frac(v,n)+'</b></div>';
 let contents=line(tr('기본 모형','基本モデル','Main model'),y.w)+line(tr('판정을 바꾼 모형','判定変更後','Alternate rules'),alt)+line(label,x.matched)+line(tr('두 모형 모두 일반 후방타 없이 승리','両方とも通常後方ヒットなし','Both won without normal rear hits'),x.clean);
 contents+='<p class="sub">'+tr('출격 규칙과 스냥이퍼 조작, 초기 난수를 맞추고 성 감지 거리, 공격 효과 추첨, 폭파 시점, 공격 간격을 한꺼번에 바꿔 비교했습니다.','生産条件、スニャイパー操作と初期シードを揃え、城の感知距離、効果抽選、爆波の時点と攻撃間隔をまとめて変更しました。','The same deployment rules, Sniper inputs and initial seeds were tested with different base reach, effect rolls, blast timing and attack intervals.')+'</p>';
 if(y.w)contents+='<p class="sub">'+(x.sample?tr('대표 승리와 같은 순번에서 두 모형 모두 승리했습니다.','代表例と同じ試行で両方とも勝利。','The featured trial won in both models.'):tr('대표 승리는 판정을 바꾸면 재현되지 않았습니다.','判定変更後は代表例で勝利できませんでした。','The featured win did not repeat under alternate rules.'))+'</p>';
 if(y.pre&&y.w)contents+='<p class="sub">'+tr('두 모형 모두 연속 성공','両方で連勝','Pairs won in both')+' · '+(y.rounds.map((pair,j)=>x.pairs.includes(pair[1][0]-y.seed)?'#'+(j+1):'').filter(Boolean).join(', ')||'0')+'</p>';
 return fold(tr('같은 조건에서 판정 비교','同条件の判定比較','Matched rules test')+' · '+frac(x.matched,n),contents,y.w>0&&!x.clean)
}
function bcuSummary(){
 const b=D.bcu;if(!b)return '';
 const count=Object.keys(b.terminal).length, hits=Object.values(b.events).reduce((a,v)=>a+v,0),profiles=b.stats.U+b.stats.E;
 const tests=tr('BCU 공통 모듈에서 공격 주기 '+fmt(profiles)+'건과 출현 조건 '+fmt(b.gates)+'건을 검사했습니다. 출현 조건 '+b.stats.diff+'건은 체력 1 차이가 났습니다.','BCU共通モジュールで攻撃周期'+fmt(profiles)+'件と出現条件'+fmt(b.gates)+'件を確認。うち'+b.stats.diff+'件にHP 1の差がありました。','BCU common code checked '+fmt(profiles)+' attack periods and '+fmt(b.gates)+' spawn conditions. '+b.stats.diff+' conditions differed by 1 HP.');
 const replayAudit=tr('모의전 '+count+'판의 성 피해 '+fmt(hits)+'건을 BCU에 다시 적용해 양쪽 성의 최종 체력을 확인했습니다. 피해량 산출과 전투 진행은 NGC에서 맡았습니다.','NGCの'+count+'戦の城ダメージ'+fmt(hits)+'件をBCUで再適用し両城の最終HPを確認。戦闘とダメージ算出はNGCで行いました。','Reapplying '+fmt(hits)+' damage events in BCU reproduced both final base HP values in '+count+' battles. NGC determined the hits and damage.');
 return '<p>'+tests+'</p><p>'+replayAudit+'</p>'+link('https://github.com/battlecatsultimate/BCU_java_util_common/tree/'+b.rev,'BCU · '+b.rev.slice(0,7))
}
function bcuCard(c){
 const b=D.bcu,t=b?.rows[c.id];if(!t)return '';
 const row=c.r[0],shot=row.x||D.year.examples[c.id]?.x;
 const labels=[tr('기본 모형','基本モデル','Main model'),tr('BCU 수치 적용','BCU値を適用','BCU inputs'),tr('동일 회차 승리','同じ試行で勝利','Shared wins')];
 let s='<div class="yearStats">'+t.map((v,i)=>'<div><small>'+labels[i]+'</small><b>'+frac(v,150)+'</b></div>').join('')+'</div>';
 if(shot&&b.sample[shot[0]]!=null){
  const r=b.terminal[shot[0]];
  s+='<p>'+tr('대표 장면 재시험','代表例の再試験','Featured trial')+' · <b>'+(b.sample[shot[0]]?tr('승리','勝利','Won'):tr('승리 미재현','再現できず','No win'))+'</b></p>';
  if(row.rounds?.length)s+='<p>'+tr('두 판 모두 이긴 조합','前後半で勝利','Pairs won')+' · '+(row.rounds.map(([,x],i)=>b.sample[x[0]]?'#'+(i+1):'').filter(Boolean).join(', ')||'0')+'</p>';
  if(r?.[2])s+='<p class="sub">'+tr('기본 장면의 피해를 BCU에 다시 적용한 결과','元のダメージをBCUで再適用','Original damage replayed in BCU')+' · '+tr('아군 성','自城','Own base')+' '+fmt(r[1])+' / '+tr('적 성','敵城','Enemy base')+' '+fmt(r[0])+' HP</p>'
 }
 s+='<p class="sub">'+tr('기준·±6F·±15F에서 50회씩 같은 난수로 비교했습니다. BCU가 계산한 공격 대기 시간과 성 접촉 거리, 체력 비율 판정을 NGC에 적용했습니다. BCU 앱에서 직접 플레이한 기록은 아닙니다.','基準・±6F・±15Fを各50回、同一シードで比較。BCUで計算した攻撃待機時間・城接触距離とHP割合の判定をNGCに適用。BCUアプリのプレイ記録ではありません。','50 trials per timing group with matched seeds. NGC uses BCU attack delays, base contact ranges and HP rounding. These are NGC trials, not full BCU playthroughs.')+'</p>';
 return fold(tr('BCU 수치 대조','BCU数値比較','BCU input check')+' · '+frac(t[1],150),s,!!shot&&!b.sample[shot[0]])
}
function sensitivityCard(c){
 const ab=D.year.audit.vs[c.id];if(!ab)return '';
 return bcuCard(c)+crossCheck(c)+fold(tr('이전 V2와 비교 · 150회','旧V2と比較・150回','Earlier V2 · 150 trials'),'<div class="yearStats"><div><small>V2</small><b>'+frac(ab[0],150)+'</b></div><div><small>'+tr('현재','現在','Current')+'</small><b>'+frac(ab[1],150)+'</b></div><div><small>'+tr('승수 차이','勝数差','Win difference')+'</small><b>'+(ab[1]>ab[0]?'+':'')+(ab[1]-ab[0])+'</b></div></div><p class="sub">'+tr('기준·±6F·±15F에서 초기 난수를 50개씩 맞췄습니다. 이전 V2와는 저격 대기와 생산 규칙도 달라질 수 있습니다.','基準・±6F・±15Fを各50回、同じ初期シードで比較。旧V2では狙撃待機や生産ルールも異なる場合があります。','50 matching seeds each at baseline, ±6F and ±15F. Earlier V2 may also interpret Sniper delays or deployments differently.')+'</p>')
}
function filmTools(){
 return '<details class="filmCompare"><summary>'+tr('내 플레이 영상과 비교','手元の動画と比較','Compare a local recording')+'</summary><p class="sub">'+tr('녹화 파일은 기기에서만 엽니다. 양쪽에서 같은 순간을 찾고 기준을 맞추면 모의전의 시간 이동을 따라갑니다.','録画は端末内で開きます。同じ場面で時刻を合わせるとシミュレーションに追従します。','The recording stays on this device. Choose a matching moment on each side and align them to follow the simulation clock.')+'</p><input type="file" id="localClip" accept="video/*"><div id="localBox" hidden><video id="localVideo" muted playsinline controls preload="metadata"></video><div class="refActions">'+act('align',tr('지금 장면 맞추기','現在位置で同期','Align here'))+act('unlinkFilm',tr('동기화 해제','同期解除','Unlink'))+'</div><div class="refActions">'+act('nudge','−1F','btn','-1')+act('nudge','+1F','btn','1')+'<span id="alignNote" class="digit"></span></div></div></details>'
}
function discardFilm(){
 if(!filmSource)return;const v=$('localVideo');if(v){v.onerror=null;v.pause();v.removeAttribute('src');v.load()}
 URL.revokeObjectURL(filmSource);filmSource=''
}
function attachRecording(file){
 const v=$('localVideo');if(!replay||!file||!v)return;
 discardFilm();filmSource=URL.createObjectURL(file);v.src=filmSource;v.muted=true;v.playbackRate=1;replay.anchor=null;replay.rejected=false;$('alignNote').textContent='';
 $('localBox').hidden=false;v.onerror=()=>{$('alignNote').textContent=tr('지원하지 않는 파일','再生できない形式','Unsupported format')};setLive(false)
}
function alignRecording(mode,v){
 const film=$('localVideo'),q=replay;if(!film||!q||!filmSource||!Number.isFinite(film.duration))return;
 const cur=film.currentTime;setLive(false);film.pause();
 if(mode==='unlinkFilm'){q.anchor=null;film.currentTime=cur;$('alignNote').textContent='';return}
 q.anchor=mode==='nudge'?(q.anchor??(cur-q.f/30))+(+v/30):cur-q.f/30;q.rejected=false;
 $('alignNote').textContent=(q.anchor>=0?'+':'')+q.anchor.toFixed(3)+' s';syncFilm(q,true)
}
function syncFilm(q,force=false){
 if(!filmSource||q?.anchor==null)return;
 const v=$('localVideo');if(!v||!Number.isFinite(v.duration))return;
 const t=q.anchor+q.f/30,goal=Math.min(v.duration,Math.max(0,t));
 if(force||Math.abs(v.currentTime-goal)>(q.live ? .12 : .012))v.currentTime=goal;
 if(q.live&&t>=0&&t<v.duration){
  v.playbackRate=Math.max(.25,Math.min(16,rate));
  if(v.paused&&!q.rejected&&!q.starting){q.starting=true;v.play().catch(e=>{if(e.name!=='AbortError')q.rejected=true}).finally(()=>{q.starting=false})}
 }else if(!v.paused)v.pause()
}
