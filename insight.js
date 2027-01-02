'use strict';
(function(d){
 const s=d.study;
 for(const [key,rows]of Object.entries(d.motion)){
  const clips=s.observations[key]||d.drills[key];if(!clips)continue;
  for(const k of ['warp','fort']){
   const first=rows.find(a=>a[1]===k);
   if(first)clips[1].push(first)
  }
  clips[1].sort((a,b)=>a[0]-b[0])
 }
 Object.assign(d.drills,s.observations);Object.assign(d.damage,s.damage);
 for(const c of Object.values(d.C)){c.wasFresh=c.fresh;c.fresh=false}
 for(const [id,rows]of Object.entries(s.tests)){
  const [k,str]=id.split('|'),prior=d.C[id],r=s.rare[id],[n,rare,total,one]=s.count[id];
  const c=prior||{k,id,d:str,r:[],files:[],st:{},nv:0,rare:0,old:0,fresh:true};
  c.revised=true;
  if(!prior&&r){c.one=r[0];c.scanExample=r[1]}
  if(rows[0].w>0&&prior&&rows[0].w*prior.r[0].n>prior.r[0].w*rows[0].n){
   c.firstPlan=prior.r[0];c.tx=c.ty=null;
   if(d.focus[id]){c.oldGrid=d.focus[id];delete d.focus[id]}
   c.r=rows.concat(c.r)
  }else c.r.push(...rows);
  c.files.push(22);c.st[5]=total;c.nv+=n;c.rare+=rare;
  if(!c.one)c.one=one;
  d.C[id]=c;delete d.near[k];d.metrics.archive+=n
 }
 d.metrics.near=Object.keys(d.near).length;d.metrics.tested+=s.metrics.tests;
})(NGC);
function gunName(i){return (en?['None','Holy Blast','Thunderbolt','Thunderbolt','Iron Wall','Cat Cannon','Slow Beam','Waterblast','Breakerblast','Curseblast']:jp?['なし','エンジェル砲','かみなり砲','かみなり砲','鉄壁砲','にゃんこ砲','スロウ砲','水鉄砲','キャノンブレイク砲','呪い砲']:['없음','천사포','천둥포','천둥포','철벽포','냥코 대포','슬로우포','물총포','캐논포','저주포'])[i]}
function cannonRule(p){
 if(p.length>=8)return gearCannon(p);
 let n=Math.floor(p[4]/16384),ty=Math.floor(n/10000),t=n%5000,full=n%10000>=5000;
 if(!ty)return tr('발사 안 함','発射なし');
 return gunName(ty)+' Lv.'+(full?'30':'10')+' · '+(t<700?tr('적 성 첫 타 +','城初撃 +'):tr('시작 +','開始 +'))+t+'F'+tr('부터 충전마다 · 최소 ','から充電ごと · 最短 ')+sec(full?1501:951)
}
function sniperRule(p){
 if(!(p[4]&1)||!p[5])return tr('사용 안 함','なし','Off');
 if(p[6]>=1000000){
  const gaps=[0,1,2].map(i=>2*(Math.floor((p[6]-1000000)/256**i)%256));
  return sniperRule([...p.slice(0,6),0,...p.slice(7)])+tr(' · 1~3번째 발사 뒤 대기 ',' · 1〜3発後の待機 ',' · Holds after shots 1–3 ')+gaps.join(' / ')+'F'
 }
 return (p[5]===300?tr('시작부터 켬','開始からON'):tr('295F에 끄고 ','295FでOFF、')+(p[5]-5)+tr('F에 다시 켬','FにON'))+(p[6]?tr(' · 이후 매번 충전 직전 ',' · 以降は充電前に ')+p[6]+tr('F씩 보류','F保留'):'')
}
function tactic(p){
 if(p[1]>=1000000){
  const v=p[1]-1000000,gap=v%4096,early=(v>>12)&127,late=(v>>19)&127,starter=(v>>26)&7;
  const cues=tr('생산 허용|적 성 첫 타|첫 처치금|첫 아군 피격|첫 스냥이퍼 명중|아군 공격 준비|대포 충전|보스 충격','生産解禁|敵城初撃|初撃破金|初被弾|初スニャイパー命中|攻撃準備|砲充填|ボス衝撃波','Production ready|First base hit|First bounty|First damage taken|First sniper hit|Attack windup|Cannon charged|Boss shockwave').split('|');
  const delay=tr('재생산 추가 대기 ','再生産の追加待機 ','Extra cooldown ');
  if(ids(p[0]).length===1)return delay+2*late+'F';
  return tr('마지막 칸 · ','最終枠 · ','Last slot · ')+cues[starter]+(starter===6?' −':' +')+gap+'F · '+(early===127?tr('마지막 칸 전까지 나머지는 한 번씩 · ','最終枠の前は他を1回ずつ · ','Others once until last slot · '):'')+delay+2*early+'F → '+2*late+'F '+tr('(적 성 접촉 후)','(敵城接触後)','(after base contact)')
 }

 const op=Math.floor(p[1]/10000),t=p[1]%10000;
 return ({
 87:tr('첫 적 히트백 +','敵の初KB +','First enemy knockback +')+t+tr('F에 마지막 칸','Fで最後の枠'),
 88:tr('첫 잠복 출현 +','初浮上 +','First emergence +')+t+tr('F에 마지막 칸','Fで最後の枠'),
 89:tr('마지막 칸 전 선발별 상한 ','最後の枠まで各先発上限 ','Opening cap per slot before last slot · ')+t,
 90:tr('첫 보스 충격 +','初衝撃波 +','First boss shock +')+t+tr('F에 마지막 칸','Fで最後の枠'),
 91:tr('앞칸 재생산 지연 ','前列の再生産遅延 ','Opener cooldown +')+t+'F',
 92:tr('충전 완료 전 마지막 칸 허용 ','充電完了前に最終枠を解禁 ','Release last slot before charge · ')+t+'F',
 93:tr('첫 저격 명중 +','初狙撃命中 +','First Sniper hit +')+t+tr('F에 마지막 칸','Fで最後の枠'),
 94:tr('첫 성 타격 전 선발별 상한 ','初城攻撃まで各先発上限 ','Opener cap until base contact · ')+t,
 80:tr('선발은 한 번씩. 첫 생산 +','先発を各1回。初生産 +')+t+tr('F에 후발 해제','Fで後続解禁'),
 81:tr('적의 첫 공격 준비 +','敵の初動 +')+t+tr('F에 마지막 칸','Fで最後の枠'),
 82:tr('성 접촉 전 선발의 재생산 간격 +','城攻撃前の再生産に +')+t+'F',
 83:tr('적의 첫 공격 판정 +','敵の初撃判定 +')+t+tr('F에 마지막 칸','Fで最後の枠'),
 84:tr('적 성 첫 타 +','城への初撃 +')+t+tr('F에 마지막 칸','Fで最後の枠'),
 85:tr('첫 처치금 +','初の撃破報酬 +')+t+tr('F에 마지막 칸','Fで最後の枠'),
 86:tr('선발과 적 성의 거리 ','先発と敵城の距離 ')+t+tr(' 이내에 마지막 칸',' 以下で最後の枠')})[op]
}
function specialPlan(p){
 if(p.length<6)return '';
 if([81,83].includes(Math.floor(p[1]/10000)))return tr('적 공격 후 진입','敵の攻撃後に突入');
 if(p[5]>300||p[6])return tr('수동 저격','狙撃調整');
 return p[4]>=16384?gunName(Math.floor(p[4]/163840000)):tr('대포 없이','砲なし')
}
function controlStudy(c){
 const rows=D.study.tests[c.id]||[];if(!rows.length)return '';
 const labels={ref:tr('이 조작 그대로','そのまま'),off:tr('저격 끔','狙撃なし'),auto:tr('저격 상시 켬','常時ON'),fire:tr('대포 미발사','砲なし'),base:tr('본능옥 제거','本能玉なし'),early:tr('생산 허용 1초 먼저','生産を1秒前へ'),late:tr('생산 허용 1초 뒤','生産を1秒後へ')};
 return box(tr('12월 29일 조작 시험','12月29日の操作試験'),rows.map((o,i)=>{
   const z=replayChoices(c).findIndex(e=>e.x[0]===o.x?.[0]),r=D.study.pairs[o.policy],n=600;
   const mid=r?Object.entries(r).map(([s,[w,h]])=>{
    const delta=(100*(w-r.ref[0])/n).toFixed(2);
    return '<div class="expRow"><span>'+labels[s]+'</span><div class="expLine"><i style="width:'+100*w/n+'%"></i></div><b>'+pc(w,n)+'</b><small>'+frac(w,n)+(s==='ref'?'':' · '+(delta>0?'+':'')+delta+'%p')+'</small></div>'
   }).join(''):'';
   const before=o.original&&o.original.some((x,j)=>x!==o.g[j])?'<p class="sub">'+tr('12월 24일 모형 ','12月24日のモデル ')+stat(o.original.reduce((a,b)=>a+b,0),3000)+tr(' · 현 모형과 별도 집계',' · 現モデルとは別集計')+'</p>':'';
   return '<details class="policy" '+(i?'':'open')+'><summary>'+specialPlan(o.p)+' · '+stat(o.w,o.n)+'</summary>'+rules(o.p)+before+(z>=0?act('choice',icon('play')+tr('이 조건의 승리 보기','この勝利例を見る'),'playlink',z):'')+mid+'</details>'
 }).join('')+'<p class="sub">'+tr('막대는 같은 난수 600개에서 조작 하나만 바꾼 별도 비교입니다. 대표 승률에 합산하지 않습니다.','棒は同一シード600件で操作を1つ変更した別試験。代表勝率には合算しません。')+'</p>')
}
function moments(c){
 const o=c.r[0],x=o.w?o.x:o.gear?null:c.scanExample;if(!x)return '';
 const z=D.study.notes[x[0]];if(!z)return '';
 const m=z.map(([t,k,u,e,d])=>[t,unit(u)+' · '+[tr('직격','直撃'),tr('파동','波動'),tr('열파','烈波'),tr('폭파','爆波')][k]+' → '+enemy(e)+' · '+fmt(d)]);
 for(const v of D.drills[x[0]][1])if(['shot','fire','castle','shock','ally','warp','fort','rear','under','surface','rise'].includes(v[1]))m.push([v[0],actionName(v)]);
 if(!m.length)return '';
 return box(tr('승리판의 결정 장면','勝利例の見どころ'),'<div class="moments">'+m.sort((a,b)=>a[0]-b[0]).map(([f,t])=>act('moment','<b>'+sec(f)+'</b><span>'+t+'</span>'+icon('play'),'markRow',f)).join('')+'</div><p class="sub">'+tr('누르면 1초 전부터 확인합니다. 피해량에는 초과 피해가 포함됩니다.','1秒前から再生。ダメージには超過分を含みます。')+'</p>')
}
function modelInfo(){
 const s=D.study.metrics,a=D.study.scans;
 return box(tr('12월 29일 · 전술 실험','12月29日 · 戦術実験'),'<p>'+tr('공통 적이 있는 다른 스테이지의 기록과 화력, 생존, 면역, 공격 범위, 처치금, 첫 타, 속공을 따로 평가했습니다.','共通の敵がいる別ステージでの実績と、火力、耐久、無効、範囲、撃破報酬、初撃、速攻を別々に評価。')+'</p><p>'+fmt(a[2])+tr('개 스테이지·왕관, 유닛 ','ステージ・冠、ユニット')+a[3]+tr('종 · 추가 탐색 ','種 · 追加探索 ')+fmt(a[0])+tr('회 · 별도 재시험 ','回 · 別試験 ')+fmt(s.tests)+tr('회. 설정 선택으로 실제보다 높아질 수 있습니다.','回。設定選択により過大評価の可能性があります。')+'</p><p>'+tr('신규 모형은 스냥이퍼 최초 300F, 후속 325F와 별도 비행 시간을 가정합니다. 첫 생산과 저격, 대포 설정에도 입력 오차를 적용했습니다.','新モデルは狙撃初回300F、以後325Fと飛行時間を仮定。生産・狙撃・砲撃に入力誤差を適用。')+'</p>'+link('https://github.com/noobechan/ngc/blob/main/research/NOTES.md',tr('공략 출처와 계산 근거','出典と計算方法')))
}
function traits(mask){
 return (en?['Red','Floating','Black','Metal','Traitless','Angel','Alien','Zombie','Relic','Aku','Colossus','Behemoth','Sage','Witch','Eva Angel']:jp?['赤','浮き','黒','メタル','白','天使','エイリアン','ゾンビ','古代種','悪魔','超生命体','超獣','賢者','魔女','使徒']:['빨간 적','떠있는 적','검은 적','메탈','흰 적','천사','에이리언','좀비','고대종','악마','초생명체','초수','현자','마녀','사도']).filter((_,i)=>mask&(1<<i)).join(' · ')
}
function atlasPanel(t,c,chosen,ei){
 const k=t[0],z=D.atlas,a=z.best[k],waves=D.M[k]?.[4]?.filter(q=>q[0]!==23&&z.e[q[0]])||[];
 if(!a||!waves.length)return tr('연속 스테이지는 앞·뒷판 전투에서 확인하세요.','連戦は前半・後半の戦闘例をご覧ください。');
 const list=(D.year.eligible[k]||z.options[k]||Object.keys(z.names).map(Number)).filter(i=>![320,353,465,492].includes(i));
 const names0=[...new Set([...(c?.units||[]),...t[10],...a,...list].filter(i=>list.includes(i)))];
 if(!names0.length)return '';
 const id=list.includes(chosen)?chosen:names0[0],idx=ei??waves.reduce((h,q,j)=>q[5]>waves[h][5]?j:h,0);
 const [foe,at,count,gate,boss,health,reach]=waves[idx],cat=z.u[id],u=cat[3],target=z.e[foe],e=target[3],ex=target[4],mask=target[2],shared=mask&cat[2],fruit=shared&239;
 const multi=shared?(u[81]?(fruit?6:5):u[30]?(fruit?4:3):1)*(u[23]?(fruit?1.8:1.5):1):1;
 const extra=(u[105]&&mask&2048?2.5:1)*(u[97]&&mask&1024?1.6:1)*(u[111]&&mask&4096?1.2:1);
 const bulk=(shared?(u[29]?(fruit?.2:.25):u[80]?(fruit?1/7:1/6):1)*(u[23]?(fruit?.4:.5):1):1)*(u[105]&&mask&2048?.6:1)*(u[97]&&mask&1024?.7:1)*(u[111]&&mask&4096?.5:1);
 const value=u[32]&&!shared?0:mask&8?1:Math.floor((u[3]||0)*multi*extra+.00001),total=Math.ceil(health/Math.max(1,e[1]||1));
 const parts=[],cue=x=>parts.push('<li>'+x+'</li>');
 if(mask&8)cue(tr('메탈에 대한 일반 타격은 1 · 크리티컬 ','メタルへの通常攻撃は1 · クリティカル ')+(u[31]||0)+'%');
 if(u[32]&&!shared)cue(tr('이 적은 공격 대상 속성이 아닙니다.','この敵は攻撃対象外です。'));
 if(ex[5])cue(tr('배리어 강도 ','バリア強度 ')+fmt(ex[5])+' · '+tr('배리어 브레이커 ','バリアブレイカー ')+(u[70]||0)+'%');
 if(ex[12])cue(tr('악마 실드 · 실드 관통 ','悪魔シールド · シールド貫通 ')+(u[95]||0)+'%');
 if(mask&128)cue(tr('좀비 킬러 ','ゾンビキラー ')+(u[52]?tr('보유','あり'):tr('없음','なし'))+(ex[0]?tr(' · 잠복 후 후열에 접근 가능',' · 潜伏後に後衛へ接近'):''));
 for(const [p,imm,kr,ja] of [[35,46,'파동','波動'],[86,91,'열파','烈波'],[113,116,'폭파','爆波'],[25,49,'정지','停止'],[27,50,'느리게','鈍足'],[37,51,'공격력 감소','攻撃力低下'],[92,79,'저주','呪い'],[24,48,'밀치기','ふっとばし']]){
  if(e[p])cue(tr('적 ','敵 ')+tr(kr,ja)+' '+e[p]+'% · '+(p===35&&u[47]?tr('파동 삭제','波動ストッパー'):u[imm]?tr('무효 보유','無効あり'):tr('해당 무효 없음','無効なし')));
  if(u[p]&&([35,86,113].includes(p)||shared))cue(tr('아군 ','味方 ')+tr(kr,ja)+' '+u[p]+'%'+(e[imm]?tr(' · 상대가 무효화',' · 相手は無効'):tr(' · 발동 가능',' · 発動可能')))
 }
 if(u[113])cue(tr('폭파는 11 · 21 · 31F에 중심부터 바깥으로 퍼지며 위력은 100 · 70 · 40%입니다.','爆波は11・21・31Fに中心から外へ100・70・40%。'));
 if(u[33])cue(tr('처치 보너스를 받으려면 마지막 일격을 이 유닛에 맡기세요.','撃破報酬増加を活かすため、とどめを任せましょう。'));
 const ranges=s=>s[45]?[Math.min(s[44]||0,(s[44]||0)+s[45]),Math.max(s[44]||0,(s[44]||0)+s[45])]:[-(s[9]||0),s[5]||0];
 const [lo,hi]=ranges(u),[lo2,hi2]=ranges(e);
 if(lo2>0)cue(tr('적의 사각은 거리 ','敵の死角は距離 ')+lo2+tr(' 미만입니다. 선딜 중 진입하세요.',' 未満。攻撃前の突入を検討。'));
 if(lo>0)cue(tr('이 유닛은 거리 ','距離 ')+lo+tr(' 미만을 첫 타로 때리지 못합니다. 벽으로 거리를 확보하세요.',' 未満に初撃が当たりません。壁で距離を確保。'));
 const max=Math.max(hi,hi2,reach,u[5]||0,1),pct=v=>Math.max(0,v)*100/max;
 const bar=(s,l,h,x,side)=>'<div class="reachRow '+side+'"><b>'+s+'</b><div><span style="left:'+pct(l)+'%;width:'+(pct(h)-pct(l))+'%"></span><i style="left:'+pct(x)+'%"></i></div><small>'+x+'</small></div>';
 const labels=en?['Similar clears','Power','Wall','Control','Backline','Bounty','First hit','Rush']:jp?['類似記録','攻撃','壁','妨害','後方攻撃','資金','先制','速攻']:['유사 공략','화력','전선 유지','방해','후열 타격','처치금','선공','속공'];
 const gain=(u[2]||0)/2,need=(u[5]||0)+Math.max(u[9]||0,e[9]||0);
 const pass=(n,r,s)=>'<div class="gridline"><b>'+s+'</b><div class="grow">'+n+'F · '+tr('후퇴 ','後退 ')+r+'</div><strong class="digit">'+signed(+(gain*n-r-need).toFixed(2))+'</strong></div>';
 const gap=Math.abs((u[5]||0)-reach),speed=((u[5]||0)<reach?u[2]:e[2])*.5;
 let duel='';
 if((!gap||speed>0)&&!(u[32]&&!shared)){
   const close=gap?Math.ceil(gap/speed):0,A=(u[5]<reach?close:0)+(u[13]||1),B=(u[5]>reach?close:0)+(e[13]||1);
   const distance=f=>Math.max(u[5]||0,reach)-Math.min(close,f)*(speed||0);
   const row=(s,f,l,h)=>'<div class="gridline"><b>'+s+'</b><span class="grow">'+f+'F · '+tr('거리 ','距離 ')+distance(f)+'</span><b>'+(distance(f)>=l&&distance(f)<=h?tr('범위 안','範囲内'):tr('범위 밖','範囲外'))+'</b></div>';
   duel=box(tr('첫 접촉 예상','最初の接触予測'),row(tr('아군 첫 타','味方初撃'),A,lo,hi)+row(tr('적 첫 타','敵初撃'),B,lo2,hi2)+'<p>'+(distance(B)<lo2?tr('적의 공격 전에 사각으로 들어갑니다. 잡몹이 길을 막으면 달라집니다.','敵の死角に入れます。取り巻きに注意。'):distance(A)<lo?tr('첫 공격이 빗나갈 수 있습니다. 벽을 먼저 보내세요.','初撃が空振りするため壁を先行。'):A>B?tr('적의 선딜이 끝난 직후 진입하거나 대포로 첫 타를 끊어 보세요.','敵が攻撃した直後の突入か砲撃での妨害を検討。'):value>=total?tr('첫 타로 히트백 구간에 도달할 수 있습니다.','初撃でKBに届く計算です。'):tr('첫 타 이후에 밀리지 않도록 두 번째 공격까지 시간을 벌어 보세요.','次の攻撃まで前線を維持しましょう。'))+'</p><p class="sub">'+tr('최초 감지 0F부터 직진하는 1대1 근사입니다. 밀림, 사망, 방해와 잠복은 제외합니다.','初感知0Fから直進する1対1の概算。KB、撃破、妨害、潜伏は除きます。')+'</p>')
 }
 return '<div id="counterBox">'+box(tr('적과 유닛 선택','敵と味方を選択'),'<div class="matchChoice">'+select('opponent',tr('적 선택','敵'),waves.map((m,j)=>[j,enemy(m[0])+' · '+fmt(m[5])+' HP']),idx)+select('fighter',tr('유닛 선택','味方'),names0.map(i=>[i,unit(i)]),id)+'</div><p class="sub">'+traits(mask)+' · '+(gate<100?tr('적 성 ','敵城 ')+gate+'%':tr('등장 기준 ','出現基準 ')+sec(at))+tr(' · 적 동시 상한 ',' · 敵の同時上限 ')+D.M[k][3]+'</p><div class="roleList">'+a.map((i,j)=>i!=null&&list.includes(i)?act('suggest',labels[j]+' · '+unit(i),'pill '+(id===i?'on':''),i):'').join('')+'</div><p class="sub">'+tr('역할별 추천입니다. 승리 여부와 개인 보유 조건은 별도입니다.','役割別候補です。勝利や個人の所持状況は別です。')+'</p>')+
 box(tr('감지 거리와 공격 범위','感知射程と攻撃範囲'),bar(tr('아군','味方'),lo,hi,u[5]||0,'a')+bar(tr('적','敵'),lo2,hi2,reach,'b')+'<p class="sub">'+tr('세로선은 감지 거리, 색 막대는 전방 첫 타 범위입니다.','縦線は感知距離、色の帯は前方への初撃範囲。')+'</p>'+table([tr('기준','指標'),unit(id),enemy(foe)],[
 [tr('체력','体力'),fmt(u[0]),fmt(health)],[tr('선딜 / 주기','発生 / 周期'),(u[13]||1)+' / '+cat[0]+'F',(e[13]||1)+' / '+target[0]+'F'],[tr('공격 범위','攻撃範囲'),lo+' ~ '+hi,lo2+' ~ '+hi2],[tr('이속','速度'),u[2]||0,e[2]||0]])+
 '<div class="duoRead"><div><small>'+tr('아군 첫 타 · 방어막 전','初撃 · バリア前')+'</small><b>'+fmt(value)+'</b></div><div><small>'+tr('적 첫 히트백까지','敵の初KBまで')+'</small><b>'+fmt(total)+'</b></div></div><p class="sub">'+tr('상성 배율 ','相性倍率 ')+(multi*extra).toFixed(2)+'× · '+tr('받는 피해 ','被ダメ ')+bulk.toFixed(2)+'× · '+tr('보물 적용, 본능옥과 확률 발동 제외','お宝あり、本能玉と確率発動なし')+'</p><ul class="matchTips">'+parts.join('')+'</ul>')+duel+
 box(tr('통과 거리 계산','すり抜け距離'),'<p>'+tr('감지 직후 상대의 판정이 사라졌을 때 후퇴와 감지 폭을 빼고 남는 거리입니다. 양수여도 다른 적, 선딜과 복귀 시각에 따라 통과에 실패합니다.','感知直後に当たり判定が消えたときの余裕。正でも他の敵や復帰タイミングで失敗します。')+'</p>'+pass(11,55,tr('저격','狙撃'))+pass(11,165,tr('밀치기','ふっとばし'))+pass(23,345,tr('히트백','KB')))+'</div>'
}
function changeAtlas(field,v){
 const el=$('counterBox');if(!el)return;
 const get=k=>+el.querySelector('[data-field="'+k+'"]').value;
 el.outerHTML=atlasPanel(R[active?.k||dialogId],active,field==='fighter'?+v:get('fighter'),field==='opponent'?+v:get('opponent'))
}
const liveViews=new Map(),viewLoads={},opts={labels:true,ranges:true,focus:false,select:0};
async function loadBattle(seed){
 if(liveViews.has(seed))return liveViews.get(seed);
 const n=D.study.files[seed];if(n==null)throw Error('missing track');
 if(!D.fields[seed]){
  if(!viewLoads[n])viewLoads[n]=new Promise((resolve,reject)=>{
    const el=document.createElement('script');el.src='data/field'+n+'.js?v=20270102b';
    el.onload=resolve;el.onerror=()=>{delete viewLoads[n];reject(Error('missing file'))};document.head.appendChild(el)
  });
  await viewLoads[n]
 }
 const bytes=Uint8Array.from(atob(D.fields[seed]),x=>x.charCodeAt(0));
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 const d=NGCField.prepare(await new Response(stream).json());d.motion=D.motion[seed]||d.fx.filter(x=>['warp','under','rise','surface'].includes(x[1]));
 if(liveViews.size>=3)liveViews.delete(liveViews.keys().next().value);
 liveViews.set(seed,d);return d
}
function shortName(i,s){
 if(i===3599)return tr('철벽','鉄壁');
 const n=s===1?enemy(i):unit(i);
 if(en)return n.replace('Awakened Bahamut Cat','A. Bahamut').replace('Manic ','M. ').replace(/ Cat$/,'');
 return jp?n.replace('覚醒のネコムート','覚醒ムート'):n.replace('각성의 고양이 무트','각무').replace('생명의 현자 고양이 노바','노바').replace('고양이 가면신 우리르','우리르').replace('대광란의 ','대광').replace(/고양이 | 고양이/g,'')||n
}
function roleClass(i,s){
 const a=(s===1?D.atlas.e:D.atlas.u)[i]?.[3]||{};
 return [a[2]>32?1:a[43]||a[5]<120?2:a[113]||a[86]||a[35]?4:a[5]>300?3:i%3,a[5]||0,a[13]||1]
}
function alternateLabel(v){if(v==="none")v="fire";return ({rear:tr('일반 후방타를 제외하면','通常後方を除くと'),fast:tr('대포 19레벨로 바꾸면','砲Lv19では'),full:tr('대포 30레벨로 바꾸면','砲Lv30では'),fire:tr('대포를 안 쏘면','砲を撃たない場合'),off:tr('저격을 끄면','狙撃を切る場合'),auto:tr('저격을 계속 켜면','常時ONにすると'),early:tr('생산 허용을 1초 앞당기면','生産解禁を1秒早めると'),late:tr('생산 허용을 1초 늦추면','生産解禁を1秒遅らせると')})[v]}
function fieldPane(seed){
 const m=twinFor(seed);
 const pair=m?'<div class="splitAct">'+act('twoViews','<span>'+alternateLabel(m[0])+'?</span><b>'+tr('두 판 비교','2戦を比較')+'</b>','pairButton','','id="pairButton" aria-pressed="false"')+'<div id="twNote" hidden></div></div>':'';
 return '<section class="fieldPane">'+pair+(D.kit.alt.twins[seed]&&D.study.twins[seed]?act('otherTwin',alternateLabel(D.study.twins[seed][0])+'?','viewKey','','id="otherTwin"'):'')+'<div class="screens" id="screens"><div class="fieldStage"><canvas width="1280" height="720" id="field" aria-label="'+tr('모의 전투 · 왼쪽 적 성, 오른쪽 아군 성','模擬戦 · 左が敵城、右が自城')+'"></canvas><div id="buffer">'+tr('전투 기록을 여는 중…','戦闘記録を読込中…')+'</div></div><div id="twinArea" class="fieldStage" hidden></div></div><div class="fieldSwitch">'+
 [['focus',tr('전선 확대','前線拡大')],['labels',tr('이름','名前')],['ranges',tr('사거리','射程')]].map(([k,z])=>act('scene',z,'viewKey',k,'aria-pressed="'+opts[k]+'"')).join('')+act('expand',tr('크게 보기','拡大表示'),'viewKey','', 'aria-pressed="false"')+'</div><div id="readActor" class="unitReader">'+tr('유닛을 누르면 남은 체력과 상태를 추적합니다.','ユニットをタップして残り体力と状態を追跡します。')+'</div></section>'
}
async function openBattle(q,play=false){
 const cv=$('field');if(!q||!cv?.getContext)return;
 opts.select=0;
 try{
  const d=await loadBattle(q.x[0]);if(q!==replay||$('field')!==cv)return;
  q.scene=d;q.cv=cv;$('buffer').hidden=true;
  cv.onclick=e=>{
   const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*1024/r.width,y=(e.clientY-r.top)*576/r.height;
   if(y>512){seekTo((x-38)/948*q.x[2]);return}
   let a=q.visible.map(v=>[Math.hypot(v.x-x,v.y-y-37),v.q.key]).filter(v=>v[0]<68).sort((a,b)=>a[0]-b[0]);
   const idx=a.findIndex(v=>v[1]===opts.select);
   opts.select=a[idx+1]?.[1]||0;drawBattle(q,true)
  };
  drawBattle(q,true);
  if(play&&!q.manual&&!matchMedia('(prefers-reduced-motion: reduce)').matches)setLive(true)
 }catch(err){
  if(q===replay&&$('buffer'))$('buffer').innerHTML=tr('전투 기록을 열지 못했습니다. 최신 브라우저에서 다시 시도하세요.','最新ブラウザで再試行してください。')+act('retryScene',tr('다시 시도','再試行'))
 }
}
function drawBattle(q,force=false){
 if(!q?.scene||q.cv!==$('field'))return;
 const time=Math.floor(q.f),f=Math.min(q.x[2],time),d=q.scene;
 if(q.prev===time&&!force)return;q.prev=time;
 const j=firstAfter(q.actions,f),last=q.actions[j-1],next=q.actions[j];
 const v=d.fx.slice(NGCField.after(d.fx,f-32),NGCField.after(d.fx,f)).reverse().find(a=>['shock','castle','shot','wall','fire'].includes(a[1]));
 let cue=last&&f-last[0]<27?actionName(last)+(last[1]==='U'?tr(' 출격',' 生産'):''):
 v?({shock:tr('보스 충격파','ボス衝撃波'),castle:tr('적 성 타격','敵城攻撃'),shot:tr('스냥이퍼 명중','狙撃命中'),wall:tr('철벽 생성','鉄壁出現'),fire:gunName(v[2])+tr(' 발사',' 発射')})[v[1]]:
 next?tr('다음  ','次  ')+actionName(next)+'  ·  '+((next[0]-f)/30).toFixed(2)+'s':tr('전선 확인','前線を確認');
 const effect=d.motion[NGCField.after(d.motion,f)-1];
 if(effect&&f-effect[0]<20)cue=actionName(effect);
 const stageKey=q.stageKey||active?.k;const settings={jp,en,name:shortName,role:roleClass,bg:D.gates[stageKey]?.[14]||0,pics:null,...opts};
 if(q.twin){
   const [tag,t]=q.twinMeta;
   NGCField.render($('twinCanvas').getContext('2d'),q.twin,time,{...settings,select:0,cue:tr('변경 · ','変更 · ')+alternateLabel(tag)+(time<t?' −'+((t-time)/30).toFixed(2)+'s':'')});
   cue=tr('승리 · ','勝利 · ')+cue
 }
 q.visible=NGCField.render(q.cv.getContext('2d'),d,f,{...settings,cue});paintTrace(q,d,f);
 if(opts.select||q.pin){
  const a=q.visible.find(x=>x.q.key===opts.select);
  const flags=en?['Knockback','Frozen','Slowed','Weakened','Cursed','Dodging','Barrier','Shield','Burrowing','Reviving','Defeated']:jp?['後退','停止','鈍足','弱体化','呪い','回避','バリア','シールド','潜伏','蘇生待ち','退場']:['밀림','정지','느림','공격력 감소','저주','회피','배리어','실드','잠복','부활 대기','퇴장'];
  q.pin=!!opts.select;
  const text=a?'<b>'+shortName(a.q.id,a.q.dir)+'</b>　HP '+fmt(Math.max(0,a.hp))+' / '+fmt(a.q.mx)+' · '+(flags.filter((_,i)=>a.fl&(1<<i)).join(' · ')||(a.wind?tr('공격','攻撃'):a.fl&2048?tr('이동','移動'):tr('대기','待機'))):q.pin?tr('선택한 유닛이 화면을 벗어났습니다.','選択中のユニットは画面外です。'):tr('유닛을 눌러 상태를 확인하세요.','タップで状態を表示。');
  if(q.text!==text){$('readActor').innerHTML=text;q.text=text}
 }
}
function comparisonTrack(seed,meta){
 // The older rear-hit experiments used r-prefixed keys. Current counterfactuals all use b.
 const key=(meta[0]==='rear'&&D.kit.alt.twins[seed]===meta?'r':'b')+seed;
 return D.study.files[key]!=null?key:(key[0]==='r'?'b':'r')+seed
}
async function toggleTwin(q,other=false){
 if(!q)return;
 const btn=$('pairButton'),pane=$('twinArea'),tip=$('twNote'),m=other?D.study.twins[q.x[0]]:twinFor(q.x[0]);
 if(!m||!btn||btn.disabled)return;
 const open=!q.twin||other&&q.twinMeta!==m;
 q.manual=true;setLive(false);
 if(open){
  btn.disabled=true;btn.querySelector('b').textContent=tr('불러오는 중','読込中');
  try{
    const d=await loadBattle(comparisonTrack(q.x[0],m));if(q!==replay||$('pairButton')!==btn)return;
    q.twin=d;q.twinMeta=m;pane.innerHTML='<canvas width="1280" height="720" id="twinCanvas" aria-label="'+tr('조작을 바꾼 판','操作変更例')+'"></canvas>';
    pane.firstChild.onclick=()=>setLive(!q.live);
    tip.innerHTML='<div>'+(m[0]==='rear'?tr('같은 난수에서 아군의 일반 공격이 뒤쪽 적에게 주는 직격 피해만 제외한 비교입니다.','同じシードで味方の通常攻撃の後方命中を除いた比較です。'):tr('같은 초기 난수에서 장비나 조작 한 가지만 변경했습니다. 이후 난수 순서는 달라질 수 있습니다.','同一シードで装備か操作を1つ変更。以降の乱数順は変わり得ます。'))+'</div>'+act('seek',clockTime(m[1])+' · '+tr('갈림길 2초 전으로','分岐の2秒前へ'),'branchBtn',Math.max(0,m[1]-60))
  }catch(err){btn.querySelector('b').textContent=tr('다시 시도','再試行');return}
  finally{btn.disabled=false}
 }else{pane.innerHTML='';q.twin=null}
 btn.setAttribute('aria-pressed',open);
 btn.querySelector('span').textContent=alternateLabel((open?m:twinFor(q.x[0]))[0])+'?';
 if($('otherTwin'))$('otherTwin').hidden=open;
 btn.querySelector('b').textContent=open?tr('비교 닫기','比較を閉じる'):tr('두 판 비교','2戦を比較');
 pane.hidden=tip.hidden=!open;
 $('screens').classList.toggle('parallel',open);$('pop').classList.toggle('dual',open);
 q.end=open?Math.max(q.x[2],m[2]):q.x[2];$('scrub').max=q.end;$('totalClock').textContent='/ '+clockTime(q.end);
 document.querySelectorAll('.filmMode .rail i').forEach((el,i)=>el.style.left=100*q.actions[i][0]/q.end+'%');
 q.prev=-1;seekTo(open?Math.max(0,m[1]-60):Math.min(q.f,q.end));
 if(open){if(innerWidth<760)$('screens').scrollIntoView({block:'center'});if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setLive(true)}
}
function researchHeader(){
 if(state.page!=='candidates'||state.outcome==='near'||!result.length)return '';
 const item=result.find(x=>x.c?.k==='真レ-13-1'&&!x.c.r[0].holdout&&replayChoices(x.c).length)||result.find(x=>x.c&&!x.c.r[0].holdout&&replayChoices(x.c).length);
 if(!item)return '';
 const {t,c}=item,x=replayChoices(c)[0].x;
 return '<div class="featureBar"><div class="featureText"><small>'+tr('전투 다시보기','戦闘リプレイ')+'</small><strong>'+stage(t)+' '+crown(t)+'</strong><span>'+t[6]+tr('덱','枠')+' → '+c.units.length+tr('덱','枠')+'　·　'+sec(x[2])+'</span></div>'+act('practice',icon('play')+tr('전투 보기','再生'),'featurePlay',c.id)+'</div>'
}
function priorResult(c){
 const o=c.r[0],previous=o.original?.reduce((a,b)=>a+b,0)||0;
 return box(tr('이전 탐색 기록','以前の探索記録'),'<p>'+(previous?tr('12월 24일 고정 시험 ','12月24日の固定試験 ')+stat(previous,3000)+' · '+tr('기준 / ±6F / ±15F','基準 / ±6F / ±15F')+'　'+o.original.join(' / '):tr('12월 24일 탐색에서만 승리했습니다. 당시의 전체 시도 수와 승리 로그가 남아 있지 않습니다.','12月24日の探索でのみ勝利。当時の試行総数と勝利ログは未保存です。'))+'</p><p class="sub">'+tr('이번 고정 시험은 0승입니다. 이전 승리의 장면은 확인되지 않아 재생에서 제외했습니다.','今回の固定試験では0勝。以前の勝利ログを確認できないため再生対象外です。')+'</p>'+rules(o.p))
}
