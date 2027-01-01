'use strict';
// Install the fixed trials before the sheet builds the active index. Never pool model generations.
(function(d){
 const m=d.kitTracks;
 for(const k of ['files','notes','damage','observations'])Object.assign(m[k],d.alt[k]);Object.assign(d.study.files,d.kit.alt.files);
 for(const k of ['files','notes','twins','damage','observations'])Object.assign(d.study[k],m[k]);
 Object.assign(d.drills,m.observations);Object.assign(d.damage,m.damage);
 for(const [id,z]of Object.entries(d.kit.rows)){
  const c=d.C[id];if(!c)throw Error('unmatched deck '+id);
  c.prev=c.r[0];
  const trial=d.alt.results[id];
  if(trial?.size){
   c.files.push(24);c.nv+=trial.size;c.rare+=trial.rare;d.metrics.archive+=trial.size;
   if(trial.val?.w)c.r.unshift(trial.val);
  }c.tx=c.ty=c.tfx=null;c.r.unshift(z);
  if(z.w){
   c.files.push(23);c.nv++;d.metrics.archive++;
   if(z.w===1)c.rare++;
  }
 }
})(NGC);
function gearCannon(p){
 const a=Math.floor(p[4]/16384),k=Math.floor(a/10000),full=a%10000>=5000,f=a%5000;
 if(!k)return tr('발사 안 함','発射なし');
 const profile=tr('기본','通常')+' Lv.'+(full?30:19);
 const kind=k===5?gunName(k)+' Lv.'+(full?30:19):profile+' / '+gunName(k)+' Lv.'+(full?30:10);
 const extra=['',tr('지상 · 잠복 ','地上・潜伏 ')+(full?'15% · 40% / 75F':'2.5% · 15% / 45F'),tr('정지 ','停止 ')+(full?90:30)+'F',tr('정지 ','停止 ')+(full?90:30)+'F','HP '+(full?'18 / 180F':'14 / 90F'),tr('공격력 ','攻撃力 ')+(full?4550:4000),tr('느리게 ','鈍足 ')+(full?150:50)+'F',tr('메탈 현재 HP ','メタル現HP ')+(full?45:20)+'%',tr('공격 폭 ','攻撃幅 ')+(full?400:200),tr('저주 ','呪い ')+(full?180:60)+'F'][k];
 return kind+' · '+extra+'<br>'+tr('충전 ','充電 ')+F(full?1500:950)+' · '+(f<700?tr('적 성 첫 타 +','城初撃 +'):tr('시작 +','開始 +'))+f+tr('F부터 충전마다','Fから充電ごと')
}
function decorName(v){
 const a=['',6,4,2,7,1,8,9][v];
 return v?gunName(a)+' Lv.20 · '+(en?['','Slow','Wave','Freeze','Surge','Weaken','Toxic','Curse']:jp?['','鈍足','波動','停止','烈波','攻撃力低下','毒撃','呪い']:['','느리게','파동','정지','열파','공격력 저하','독','저주'])[v]+' −15%':tr('효과 없음','補正なし')
}
function reason(z){
 switch(z.holdout){
  case 'checks':return tr('전투 로그 불일치','ログの不一致');
  case 'rules':return tr('출격 제한 검토','制限確認','Check restrictions');
  case 'missing':return z.was?.[0]?tr('이전 승리 미재현','旧勝利の再現なし'):tr('승리 미확인','勝利未確認');
  case 'rear':return tr('후방 타격 검토 필요','後方への命中を要検証');
  case 'sensitive':return tr('후방 판정에 민감','後方判定に敏感');
 }
 return tr('모형에서 승리','模擬戦で勝利')
}
function auditPanel(c){
 const z=c.r[0],{stats:s,historical:h}=z.audit;
 const what=h?h.map(([seed,old,win,end])=>'<div class="row sub"><span>seed '+seed+'</span><span>'+old+'F → '+end+'F '+(win?tr('승','勝'):tr('미승','未勝'))+'</span></div>').join(''):'';
 const old=stat(...z.was),current=stat(z.w,z.n);
 let body='<div class="row">'+tag(reason(z),z.holdout?'w':'g')+'<small class="sub">30 FPS · '+tr('모의전','模擬戦')+'</small></div>'+
  '<div class="auditGrid"><div><small>'+tr('이전 모형','旧モデル')+'</small>'+old+'</div><div><small>'+tr('수정 모형','修正後')+'</small>'+current+'</div></div>';
 if(z.holdout)body+='<p class="caution">'+(z.holdout==='checks'?tr('기록이 판정 조건과 맞지 않아 추천에서 제외했습니다.','判定と記録が一致しないため除外。'):z.holdout==='missing'?tr('이번 조건에서 승리를 확인하지 못했습니다. 이전 영상은 비교용입니다.','今回は勝利を確認できませんでした。旧映像は比較用です。'):tr('후방 타격이 승패에 영향을 줄 수 있어 기본 목록에서 제외했습니다.','後方への命中で勝敗が変わる可能性があるため通常の一覧から除外。'))+'</p>';
 if(z.rear){
  const [a,b,both]=z.rear;
  body+='<p>'+tr('일반 공격의 후방 타격을 끄면 ','通常攻撃の後方命中を無効にすると ')+fmt(a)+tr('승 → ','勝 → ')+fmt(b)+tr('승. 같은 난수에서 승리가 유지된 판은 ','勝。同じシードで勝利を維持したのは ')+frac(both,a)+tr('판입니다.','戦です。')+'</p>';
 }
 if(c.id==='真レ-43-1|19')body+=link('https://noobechan.github.io/ngc/media/ngc_hill_20261230.mp4',tr('후방 타격 비교 영상 · 26초','後方判定の比較映像 · 26秒'))+'<p>'+tr('고릴라쥬의 잠복 진입과 이동, 출현을 나눴습니다. 지하 이동 중에는 해골의 직접 공격이 닿지 않습니다. 출현 뒤 후방 판정은 실기 확인이 필요합니다.','ゴリ・ンジュの潜伏開始・地中移動・出現を分離。地中移動中は直接攻撃の対象外。出現後の後方判定は実機で要確認。')+'</p>';
 const part=(k,v)=>'<span>'+k+' <b>'+fmt(v||0)+'</b></span>';
 body+='<details class="mt"><summary>'+tr('대표 판정 로그','代表ログ')+'</summary><div class="checkLine">'+part(tr('출격','生産'),s.deploy)+part(tr('아군 직격','味方直撃'),s.ally)+part(tr('일반 후방타','通常後方'),s.rear)+part(tr('지하 이동','地中移動'),s.burrow)+part(tr('대포','砲撃'),s.fire)+'</div><p class="sub">'+tr('이번 대표 1회 기준입니다. 연속판은 두 판의 합계입니다. 이전 승리의 난수와 첫 출격 설정을 다시 넣은 결과도 함께 표시합니다.','今回の代表1回。連戦は前後半の合計。以前の勝利を同じシードと初回生産設定で再試験した結果も表示。')+'</p>'+what+'</details>';
 return box(tr('승패 재검증','勝敗の再検証'),body)+secondRoute(c)
}
function equipmentPanel(c){
 const a=D.year.profile[c.id],s=150;if(!a)return '';const labels={
  ref:tr('대표 장비','基本装備'),fast:tr('대포 19','砲19'),full:tr('대포 30','砲30'),none:tr('대포 미발사','発射なし'),
  foundation:tr('토대 해제','土台なし'),decor:tr('장식 해제','装飾なし'),orbs:tr('본능옥 해제','本能玉なし'),rear:tr('일반 후방타 제외','通常後方なし')
 };
 const k=Math.floor(a.fast[3]/16384/10000);
 return box(tr('장비별 승률','装備別の勝率'),'<p class="sub">'+tr('같은 난수 ','同一シード ')+fmt(s)+tr('개씩 별도 비교 · ','件ずつの別試験 · ')+gunName(k)+'</p><div class="equipBars">'+Object.entries(a).map(([key,[w]])=>{
  const gap=w-a.ref[0];
  return '<div><span>'+labels[key]+'</span><div class="track"><i style="width:'+100*w/s+'%"></i></div><b>'+pc(w,s)+'</b><small class="sub">'+frac(w,s)+(gap?' ('+signed(gap)+')':'')+'</small></div>'
 }).join('')+'</div><p class="sub">'+tr('19는 950F, 특수포 10레벨입니다. 30은 1,500F, 특수포 30레벨입니다. 괄호는 대표 장비 대비 승수 차이입니다. 대표 승률에는 합산하지 않습니다.','19は950F・特殊砲Lv10、30は1,500F・特殊砲Lv30。括弧内は基本装備との勝数差で、代表勝率とは別集計です。')+'</p>')
}
function kitInfo(){
 const k=D.kit;
 return box(tr('12월 30일 · 전투 판정 재검증','12月30日 · 戦闘判定の再検証'),'<p>'+tr('239개 편성에서 이전 승패를 제외하고 ','239編成で旧結果を除き ')+fmt(k.count)+tr('회 재시험했습니다. 연속판의 앞뒤를 따로 세면 ','回再試験。連戦を別々に数えると ')+fmt(k.battles)+tr('판입니다. 장비와 후방 판정 비교는 별도입니다.','戦。装備と後方命中の試験は別集計です。')+'</p><p>'+tr('잠복 중 이동, 좀비 킬러, 타깃 제한, 대포 충전, 장식과 토대, 본능옥 보정을 수정했습니다. 장비는 보유를 가정합니다. 본능옥은 적용한 종류와 등급에 한하며 계정별 획득 여부는 확인하지 않습니다.','地中移動、ゾンビキラー、攻撃対象、砲充電、装飾、土台、本能玉補正を修正。装備は所持を仮定。本能玉は使用した種類・等級のみで所持状況は確認しません。')+'</p><p class="sub">'+tr('실기 승률은 알 수 없습니다. 프레임 내 처리 순서, 범위 경계와 특수 능력의 중첩은 근사입니다. 후방타 제외는 민감도를 확인하기 위한 별도 가정입니다.','実機勝率は不明です。フレーム内の順序、範囲境界と特性の重複は近似です。後方命中の除外は感度を見るための別の仮定です。')+'</p>'+link('https://github.com/noobechan/ngc/blob/main/research/AUDIT.md',tr('시험 기록과 출처','試験記録と出典')))
}
function twinFor(seed){
 return D.kit.alt.twins[seed]||D.study.twins[seed]
}
function eventReview(events){
 const list=events.filter(x=>['under','surface','rise','rear','warp','fort'].includes(x[1]));
 if(!list.length)return '';
 return '<details class="checkPoints"><summary>'+tr('잠복·후방 타격 등 첫 판정','潜伏・後方命中などの初回判定')+' · '+list.length+'</summary><div class="moments">'+list.map(v=>act('seek','<b>'+v[0]+'F</b><span>'+esc(actionName(v))+'</span>'+icon('play'),'moment',v[0])).join('')+'</div></details>'
}

function secondRoute(c){
 const a=D.alt.results[c.id];if(!a)return '';
 const o=a.val,n=a.variants*30;
 const label=tr('후방 타격 없이 다시 탐색','通常後方なしで再探索');
 const sub=tr('일반 공격의 후방 타격을 제외하고 출격 시각, 스냥이퍼, 대포를 바꾼 ','通常後方を除外し、生産時刻・スニャイパー・砲を変えた ')+a.variants+tr('개 조건을 각 30회 시험했습니다.','条件を各30回試験。');
 if(!o?.w)return box(label,'<p>'+sub+'</p><p class="sub">'+tr('탐색 결과 ','探索結果 ')+frac(a.hits,n)+tr('승. 이 조건 밖의 가능성은 남아 있습니다.','勝。この範囲外の可能性は残ります。')+'</p>');
 const z=replayChoices(c).findIndex(r=>r.o.alt);
 return box(label,'<p>'+sub+'</p><div class="row"><b>'+tr('새 난수 재시험','別シード再試験')+'</b>'+stat(o.w,o.n)+'</div><p class="sub">'+tr('탐색과 대표 승률에서 분리한 별도 재시험입니다. 실기 검증 전입니다.','探索や代表勝率とは別集計。実機未確認。')+'</p>'+rules(o.p)+(z<0?'':act('choice',icon('play')+tr('대안 전투 보기','別案の戦闘を見る'),'playlink',z)))
}
