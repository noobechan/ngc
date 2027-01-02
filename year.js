'use strict';
(function(d){
 const y=d.year, f=d.tracks;
 d.E[23]=['간판 아가씨','カンバン娘'];d.en.enemies[23]='Ms. Sign';d.E[576]=['악마성','悪魔城'];
 for(const k of ['files','notes','twins','damage','observations'])Object.assign(d.study[k],f[k]);
 Object.assign(d.drills,f.observations);Object.assign(d.damage,f.damage);
 d.near=y.nearby;
 for(const [k,v]of Object.entries(d.gates))d.M[k]=v;
 for(const t of d.T){const m=d.gates[t[0]];if(m)t[18]=m[2]}
 for(const [id,z]of Object.entries(y.rows)){
  const [k,str]=id.split('|'),prev=d.C[id];
  const c=prev||{k,id,d:str,r:[],files:[],st:{},nv:0,rare:0,old:0,fresh:true};
  const available=x=>x&&f.files[x[0]]&&f.observations[x[0]];
  if(z.w&&!available(z.x))z.holdout='checks';
  if(y.front[k]){
   // A one-sided archive never certifies an EX run.
   if(!z.pre || z.pre[0]!==z.p[0] || z.pre.length!==z.p.length || z.pre.slice(3).some((v,i)=>v!==z.p[i+3]) || z.first!==y.front[k] || z.w!== (z.rounds?.length||0) ||
     z.rounds?.some(([a,b])=>!available(a)||!available(b)||!(a[8]<=0&&b[8]<=0&&a[7]>0&&b[7]>0)||a[0]!==b[0]+50000||a[1]!==b[1]))z.holdout='checks';
   if(!z.w)z.holdout='missing'
  }
  c.december=c.r[0];c.tx=c.ty=c.tfx=null;c.r.unshift(z);
  if(z.w||y.examples[id]){
   c.files.push(25);c.nv++;d.metrics.archive++;
   if(z.w===1||y.examples[id])c.rare++;
  }
  c.fresh=!prev||(!z.holdout&&!z.was[0]);
  d.C[id]=c;
 }
})(NGC);
function yearInfo(){
 const notice=tr('시트 781건과 앞판 12건의 출현 조건을 검사했습니다. 승률은 지정한 조작과 오차 범위에서 얻은 모의전 결과입니다. 일부 잠복·이동 시간, 장비 효과와 동시 타격 판정에는 차이가 남아 있습니다.','記録781件と前半12件の出現条件を検査。勝率は指定した操作と誤差に基づく試行値です。潜伏時間、移動、装備、同時攻撃には実機との差が残ります。','Spawn rules checked for 781 records and 12 opening stages. Rates are model results for the given inputs. Burrow and movement timing, equipment and simultaneous hits may differ in play.');
 return box(tr('1월 2일 · 판정 검증','1月2日・判定検証','Jan 2 · model audit'),auditSummary()+'<p>'+notice+'</p>'+bcuSummary()+link('https://github.com/noobechan/ngc/blob/main/research/VERIFY02.md',tr('검증 내역','検証記録','Test report')))
}
function yearPanel(c){
 const z=c.r[0],k=c.k,v=D.year.examples[c.id],m=D.gates[k];
 let a=z.was[1]?'<span>'+tr('이전 모형','旧モデル')+' '+frac(...z.was)+'</span>':'';
 const held=z.holdout==='rear'?tr('이긴 모든 판에 일반 후방타가 있었습니다. 후방 판정에 민감해 추천에서 뺐습니다.','全勝例に通常の後方攻撃があるため候補から外しました。','All wins involved a normal rear hit. Excluded from recommendations pending verification.'):z.holdout?tr('현재 시험으로는 클리어를 확인하지 못했습니다.','今回の試験でクリアを確認できませんでした。','No qualifying clear in this test.'):tr('모의전에서 재현했습니다. 실기 확인 전입니다.','模擬戦で再現。実機未確認です。','Reproduced in the model. Not verified in the game.');
 let first='<div class="row"><b>'+reason(z)+'</b>'+a+'</div><p>'+held+'</p>';
 if(z.w)first+='<div class="sub">seed '+z.x[0]+' · '+cond(z.x[1])+' · '+tr('일반 후방타 포함 승리','通常の後方攻撃を含む勝利','Wins with rear hits')+' '+frac(z.rearWins,z.w)+'</div>';
 if(k.startsWith('真レ-225-'))first+='<p>'+tr('악마성은 0F부터 전장에 있는 특수 성입니다. 고대 멍뭉이와 데빌 멍뭉이는 시간 조건, 보스와 추가 무리는 성 체력 99% 이하에서 출현합니다.','悪魔城は0Fから存在する特殊な城です。時間湧きと城体力99%以下の増援を分けています。','The Aku Altar is the fort at frame 0. Timed spawns are separate from the boss and reinforcements at 99% base HP.')+'</p>';
 if(k==='真レ-43-1')first+='<p>'+tr('잠복 중에는 해골의 일반 직격이 닿지 않습니다. 출현 뒤 후방 타격은 실기 확인이 필요합니다.','地中移動中は直撃せず、浮上後の後方命中は要確認です。','No direct hits underground. Rear hits on emergence require a game check.')+'</p>';
 if(v)first+=act('round',tr('탐색 1승 보기 · 고정 시험은 0승','探索の1勝を見る・固定は0勝','Play search win · zero repeats'),'btn wide',0);
 return box(tr('승패 재검증','勝敗再検証'),first,'yearAudit')+pairPanel(c)+sensitivityCard(c)
}
function pairPanel(c){
 const z=c.r[0];if(!z.pre)return '';
 const note=tr('같은 편성·순서·장비로 두 판을 모두 이긴 경우만 셉니다. 뒷판 단독 승리는 제외하며 EX 출현 추첨은 포함하지 않습니다.','同じ編成・順番・装備で前後半とも勝利した場合だけ集計。後半単独とEX抽選は対象外です。','Only wins on both stages with identical slots, order and gear count. The EX appearance roll is excluded.');
 return box(tr('연속 클리어','連続クリア','Paired clears')+' · '+frac(z.w,z.n),'<p class="sub">'+note+'</p>'+(c.id==='他-60-0|25,311'?link('https://noobechan.github.io/ngc/media/ngc_pair_20270102.mp4',tr('앞뒤판 분석 영상','前後半の分析映像','Watch both stages')):'')+(z.rounds||[]).map(([a,b],j)=>'<div class="pairLine"><small>#'+(j+1)+' · '+cond(b[1])+'</small>'+[a,b].map((v,i)=>act('round',icon('play')+(i?tr('뒷판','後半'):tr('앞판','前半'))+' '+sec(v[2]),'btn',2*j+i)).join('')+'</div>').join(''),'pairs01')
}
function spawnSheet(k,title){
 const m=D.gates[k];if(!m)return '';
 const [mul,w,h,cap,ws,base,ucap,limits,raw,mid,idx,guard,lo,hi]=m;
 const ld=tr('적 성','敵城'),boss=base?(base===576?tr('악마성','悪魔城','Aku Altar'):tr('특수 성','特殊城','Fort')+' #'+base):ld;
 const stats=[[boss,fmt(h)],[tr('맵 길이','長さ'),fmt(w)],[tr('아군 / 적 상한','味方 / 敵上限','Unit / foe cap'),ucap+' / '+cap]];
 let info='<div class="yearStats">'+stats.map(v=>'<div><small>'+v[0]+'</small><b>'+v[1]+'</b></div>').join('')+'</div><p class="sub">'+tr('왕관 배율','冠倍率','Crown multiplier')+' '+mul+'% · '+tr('적 출현 간격','出現間隔','Spawn gap')+' '+lo+(lo===hi?'':'–'+hi)+'F'+(guard?' · '+tr('보스 가드','城バリア','Boss guard'):'')+'</p>';
 if(k==='零レ-21-1')info+='<p>'+tr('99% 출현 조건은 정수 계산에서 990,000 HP입니다. BCU는 소수점 반올림으로 990,001 HP에서도 조건을 충족했습니다.','99%の整数境界は990,000 HPです。BCUでは丸めにより990,001 HPでも条件を満たしました。','The integer 99% threshold is 990,000 HP. BCU rounding also triggered at 990,001 HP.')+'</p>';
 if(k.startsWith('真レ-225-'))info+='<p>'+tr('BCU 출현 시험에서 705F 종료 시 악마성 체력을 99%로 낮추자 보스는 707F, 증원은 708~711F에 등장했습니다.','BCUで705F終了時に悪魔城を99%まで削ると、707Fにボス、708～711Fに増援が出現。','In the BCU spawn test, lowering the fort to 99% at the end of frame 705 triggered the boss at 707 and reinforcements at 708–711.')+'</p>';
 if(base)info+='<p>'+tr('특수 성은 시작부터 존재합니다. 증원 기준은 보정된 성 체력입니다.','特殊城は開幕から存在。増援は補正後の城体力で判定。','The fort is present at the start. Reinforcements use its scaled HP.')+'</p>';
 for(const [mask,max,line,minC,maxC] of limits){
   const rarity=tr('기본,EX,레어,슈퍼 레어,울트라 슈퍼 레어,레전드 레어','基本,EX,レア,激レア,超激レア,伝説レア','Normal,Special,Rare,Super Rare,Uber Rare,Legend Rare').split(',');
   info+='<p>'+tr('출격 제한','出撃制限','Restrictions')+' · '+[mask?rarity.filter((v,i)=>mask>>i&1).join(' / '):'',line?tr('한 줄','1列','One row'):'',minC||maxC?(minC||0)+'–'+(maxC||'∞')+tr('원','円'):'',max||''].filter(Boolean).join(' · ')+'</p>'
 }
 const tt=f=>sec(f)+' · '+f+'F';
 const seq=ws.slice().sort((a,b)=>b[3]-a[3]||a[1]-b[1]);
 let label='',body='';
 for(const [i,f,n,g,b,hp,r,mn,mx,loss,traits,after,mag,atk]of seq){
  const rule=g<100?ld+' ≤ '+g+'% · '+fmt(Math.floor(h*g/100))+' HP':tr('시간 출현','時間出現','Timed spawns');
  if(label!==rule){label=rule;body+='<h4>'+rule+'</h4>'}
  const delay=(g<100&&after?'+ ':'')+(g<100&&!f?tr('조건 충족 시','条件成立時','On trigger'):tt(f));
  body+='<div class="spawnLine"><div><b>'+enemy(i)+(b?' ◆':'')+'</b><small>HP '+fmt(hp)+' · '+tr('사거리','射程')+' '+r+'</small></div><div><b>'+delay+'</b><small>'+(loss?tr('아군 사망 ','味方の死亡 ','Ally losses ')+loss+' · ':'')+(n===1?tr('1회','1回','Once'):(n||'∞')+' × '+sec(mn)+(mx!==mn?'–'+sec(mx):''))+'</small></div></div>'
 }
 return fold(title,info+'<div class="spawnList">'+body+'</div><p class="sub mt">'+tr('◆ 보스 충격 · 표시 시간은 최초 가능 시점입니다. 동시 출현 상한과 앞선 적에 따라 미뤄질 수 있습니다.','◆ 衝撃波・最速時刻です。出現上限や先行する敵で遅れる場合があります。','◆ Boss shock. Earliest possible times are shown. Caps and pending spawns can cause delays.')+'</p>'+link('https://battlecats-db.com/stage/'+String(Math.floor(mid/1000)).padStart(3,'0')+'/'+String(mid%1000).padStart(3,'0')+'/'+String(idx+1).padStart(3,'0')+'.html',tr('스테이지 DB','ステージDB')),k.startsWith('真レ-225-'))
}
function yearBar(){
 if(state.page!=='candidates')return '';
 const size=Object.keys(D.year.audit.reference).length;
 return '<div class="verifyBar">'+act('measured',icon('bars')+tr('실전 갱신 '+size+'건 대조','実績'+size+'件を照合',size+' recorded clears'),'textbtn')+act('info',tr('1월 2일 검증 기준','1月2日 判定基準','Jan 2 · method')+icon('info'),'textbtn')+'</div>'
}
function pairedStatus(t){
 const v=D.year.joint[t[0]];if(!v)return '';
 return box(tr('연속 탐색','連戦探索','EX search'),'<p>'+tr('별도 탐색에서 앞판·뒷판의 단독 승리는 클리어 후보로 세지 않습니다.','探索で前後半の単独勝利は候補に含めません。','Single-stage wins do not qualify. Separate search results below.')+'</p>'+table([tr('앞판','前半'),tr('뒷판','後半'),tr('앞뒤 연속','連戦')],[v.slice(1).map(x=>frac(x,v[0]))]))
}
function tracePanel(){
 const l=tr('이전 판정','前の判定','Previous hit'),r=tr('다음 판정','次の判定','Next hit');
 return '<div class="trace01"><div class="traceTop"><b>'+tr('성 체력 추이','城体力の推移','Base HP')+'</b><small><i></i>'+tr('적 성','敵城')+'　<i></i>'+tr('아군 성','自城')+'</small></div><div id="traceGraph"></div><div class="traceNav">'+ico('contact','prev',l,-1)+'<div id="traceDetail" aria-live="off"></div>'+ico('contact','next',r,1)+'</div></div>'
}
function seekEvent(step){
 const q=replay,d=q?.scene;if(!d?.jumps)return;
 const f=Math.floor(q.f),i=NGCField.after(d.jumps,step<0?f-1:f);
 seekTo(d.jumps[step<0?i-1:i]?.[0]??(step<0?0:d.end))
}
function paintTrace(q,d,f){
 const el=$('traceGraph');if(!el)return;
 if(!q.chart){
  q.chart=true;
  const active=new Set(['hit','rear','castle','fortress','ally','shock','under','surface','rise','revive','warp','guard','blocked','impact','shot','purge','corpse']);
  d.jumps=d.fx.filter(r=>active.has(r[1]));
  const xy=(k,m)=>{let y=5,s='M0 5';for(const row of d.bank){
   const next=+(5+42*(1-Math.max(0,Math.min(1,row[k]/m)))).toFixed(2);
   if(y!==next){s+=' H'+(700*row[0]/d.end).toFixed(2)+' V'+next;y=next}
  }return s+' H700'};
  el.innerHTML='<svg viewBox="0 0 700 52" preserveAspectRatio="none" aria-hidden="true"><path stroke="#f08364" d="'+xy(3,d.hp)+'"/><path stroke="#1aba9b" stroke-dasharray="5 3" d="'+xy(2,236000)+'"/></svg><i id="traceLine"></i>';
  el.onclick=e=>{const box=el.getBoundingClientRect();seekTo((e.clientX-box.left)*d.end/box.width)};
 }
 if($('traceLine'))$('traceLine').style.left=100*f/d.end+'%';
 const at=NGCField.after(d.jumps,f);if(q.lastHit===at)return;q.lastHit=at;
 let text=tr('첫 판정 대기','初判定待ち','Waiting for first contact');
 if(at){
  const frame=d.jumps[at-1][0];let a=at-1;
  while(a>0&&d.jumps[a-1][0]===frame)a--;
  const v=d.jumps.slice(a,at),b=v.find(r=>['rear','surface','under','revive','castle','ally','fortress','shock','guard','warp'].includes(r[1]))||v.at(-1);
  const [t,op,i,j,h,kind]=b;
  const nm=k=>{let a=d.by[k];return a?shortName(a.id,a.dir):'#'+k};
  const title={shock:tr('보스 충격파','ボス衝撃波'),castle:tr('적 성 타격','敵城攻撃'),fortress:tr('적 거점 타격','敵拠点攻撃','Fort hit'),ally:tr('아군 성','自城'),impact:gunName(i),shot:tr('스냥이퍼','スニャイパー'),guard:tr('보스 가드','城バリア','Boss guard'),blocked:tr('성 피해 차단','城ダメージ無効','Damage blocked'),revive:tr('부활','蘇生','Revive'),corpse:tr('부활 대기','蘇生待ち'),purge:tr('부활 차단','蘇生阻止','Revival prevented')};
  let msg=title[op]||'';
  if(op==='hit')msg=nm(i)+' → '+nm(j)+' · '+[tr('직격','直撃'),tr('파동','波動'),tr('열파','烈波'),tr('폭파','爆波')][kind]+' −'+fmt(h);
  if(op==='rear')msg=nm(i)+' → '+nm(j)+' · '+tr('후방 ','後方 ')+Math.abs(h-kind).toFixed(1);
  if(['castle','fortress','ally'].includes(op))msg+=' −'+fmt(h);
  if(['under','surface','rise','warp'].includes(op))msg=actionName(b);
  text='<b>'+t+'F</b>　'+msg+(v.length>1?'　+'+(v.length-1):'')
 }
 $('traceDetail').innerHTML=text
}
