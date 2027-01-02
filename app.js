
'use strict';
const $=id=>document.getElementById(id), D=NGC, now=NGCtime, R=Object.fromEntries(D.T.map(t=>[t[0],t])), grouped={}, all=Object.values(D.C);
const catName={'레전드':['legend','レジェンド'],'신레전드':['true-legend','真レジェンド'],'레제로':['zero-legend','レジェンドゼロ'],'강림':['advent','降臨'],'각성 및 광란':['crazed','開眼と狂乱'],'강습':['gauntlet','強襲'],'탑':['tower','塔'],'초수':['behemoth','超獣'],'기타':['other','その他']};
const paths={bookmark:'M6 3h12v18l-6-4-6 4Z',star:'M12 3l3 6 6.6 1-4.8 4.6 1.2 6.5-6-3.2-6 3.2 1.2-6.5L2.4 10 9 9Z',sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',moon:'M21 14A9.3 9.3 0 0 1 10 3a9.4 9.4 0 1 0 11 11Z',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.1',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',x:'M6 6l12 12M18 6 6 18',go:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',arrow:'M3 12h18m-7-7 7 7-7 7',up:'M5 12l7-7 7 7M12 5v15',crown:'M3 7l5 4 4-7 4 7 5-4-2 11H5Z M6 21h12',filter:'M3 7h10m4 0h4M3 17h4m4 0h10M17 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',reset:'M3 4v6h6M4 10a8 8 0 1 1 1 8',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',grid:'M3 4h7v7H3ZM14 4h7v7h-7ZM3 15h7v6H3Zm11 0h7v6h-7Z',list:'M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11',cal:'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18M8 14h.5m4 0h.5M8 17h.5',copy:'M8 8h12v13H8ZM4 16H3V3h12v1',out:'M14 3h7v7M21 3 10 14M10 5H4v15h15v-6'};
Object.assign(paths,labIcon);
const icon=(k,cl='')=>`<svg aria-hidden="true" class="${cl}" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
const esc=x=>String(x??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';'),fmt=n=>Number(n).toLocaleString('en-US'),pc=(w,n)=>n?(w&&w/n<0.0001?(100*w/n).toFixed(6):w&&w/n<.001?(100*w/n).toFixed(4):(100*w/n).toFixed(2)).replace(/(\.\d*?[1-9])0+$|\.0+$/,'$1')+'%':'—';
const frac=(w,n)=>fmt(w)+' / '+fmt(n), slug=s=>String(s).toLowerCase().normalize('NFKC').replace(/[\s・·()[\]★!]/g,''),read=(key,def)=>{try{return JSON.parse(localStorage.getItem('ngc.'+key))??def}catch{return def}},save=(key,val)=>{try{localStorage.setItem('ngc.'+key,JSON.stringify(val));return true}catch{return false}};
let urlLang=(()=>{try{const q=new URLSearchParams(location.search).get('lang');return q==='en'||q==='ja'?q:(q==='ko'||q==='kr')?'kr':null}catch{return null}})(),locale=urlLang||read('locale',read('jp',null)!=null?(read('jp',false)?'ja':'kr'):/^ja/i.test(navigator.language)?'ja':/^en/i.test(navigator.language)?'en':'kr'),jp=locale==='ja',en=locale==='en',tr=(a,b,c)=>en?(c??english(a)):jp?b:a, sec=f=>f<0?'—':(f/30).toFixed(2)+tr('초','秒'),F=f=>`${sec(f)} · ${f}F`;
const tag=(s,c='')=>`<span class="tag ${c}">${s}</span>`, act=(a,s,c='btn',val='',more='')=>`<button type="button" class="${c}" data-act="${a}" data-v="${esc(val)}" ${more}>${s}</button>`, ico=(a,k,title,v='',cl='')=>act(a,icon(k),'ico '+cl,v,`aria-label="${esc(title)}" title="${esc(title)}"`),link=(url,s)=>/^https?:\/\//.test(url)?`<a class="btn" target="_blank" rel="noreferrer noopener" href="${esc(url)}">${s}${icon('out')}</a>`:'';
const cat=t=>tr(t[1],catName[t[1]][1]),art=t=>`<img class="titlepic" alt="" src="${D.art[catName[t[1]][0]]}">`,stage=t=>esc(en?D.en.stages[t[0]]:tr(t[3].replace(/\s+[1-4]관$/,''),t[4])),map=t=>esc(en?D.en.maps[t[11]]:tr(t[2],t[32])),crown=t=>t[5]>1||[0,13,34].includes(Math.floor(t[11]/1000))?`<span class="crown" aria-label="${stageNumber(t)}">${icon('crown')}${t[5]}</span>`:'',unit=i=>esc(en?(D.en.units[i]?.[0]|| (i===3599?"Iron Wall":"Unit "+i)):(D.U[i]||[])[jp?9:0]||'–'),enemy=i=>esc(en?(D.en.enemies[i]||"Enemy "+i):D.E[i]?.[+jp]||i),img=i=>D.pics[i]?`<span class="uicon"><img loading="lazy" src="${D.pics[i]}" alt=""></span>`:'',ids=s=>s.split(',').map(Number),names=s=>ids(s).map(unit).join(' · ');
const aliases={25:'각무 각성무트 무트',92:'대광고무 대광란고무 대광고',97:'대광섬',311:'꼬섬 꼬맹이섬',210:'꼬고무',554:'우리르',19:'해골',718:'냥코콘',801:'냐톤',771:'노바',658:'배달'};
const uid=i=>[D.U[i]?.[0],D.U[i]?.[9],aliases[i],...(D.en.units[i]||[]),...(D.aliases[i]||[])].join(' ');
const searchIndex={},winRate=c=>c.r[0].w/c.r[0].n,qual=c=>c.r[0].w?2:c.r[0].b?1:0;
const liveSheet=NGCsheet.start(D);
function sourceBar(){
 const s=liveSheet.info;
 const label=s.busy?tr('원시트 확인 중','原表を確認中'):s.source==='live'?tr('원시트 확인','原表を確認'):s.source==='partial'?tr('일부 저장본','一部保存版'):s.source==='failed'?tr('연결 실패 · 저장본','取得失敗 · 保存版'):s.source==='cache'?tr('저장본','保存版'):tr('내장 시트','内蔵データ');
 const at=new Date(s.latest+32400000).toISOString().slice(5,16).replace('T',' ').replace('-','.');
 return '<div class="sheetbar '+(s.busy?'busy':s.source==='live'?'synced':'cached')+'">'+act('sheet','<i></i><span>'+label+' · '+at+'</span> <strong>'+tr('달성 ','達成済 ')+s.closed.length+tr('개 제외','件を除外')+'</strong>'+icon('go'),'sheetInfo')+act('checkSheet',tr('새로고침','更新'),'sheetRetry','',s.busy?'disabled':'')+'</div>'
}
function sheetDialog(){
 view='sheet';const s=liveSheet.info;
 const txt=tr('같은 분류·맵·스테이지·왕관에서 시트 덱 수가 목표 이하이면 해당 편성만 제외합니다. 더 적은 덱을 제안한 편성은 남습니다.','分類・マップ・ステージ・冠を照合し、記録が目標枠数以下になった編成だけを除外します。さらに少ない枠の案は残ります。');
 const keys=[...new Set(s.closed.map(id=>D.C[id].k))];
 const list=keys.map(k=>{
   const t=R[k],n=s.closed.filter(id=>D.C[id].k===k).length;
   return '<div class="sheetRow"><div><span class="sub">'+map(t)+' · '+n+tr('개 제외','件除外')+'</span><b>'+stage(t)+crown(t)+'</b><span class="sub">'+esc(t[7])+' · '+esc(t[8])+'</span></div><strong>'+t.previous+' → '+t[6]+tr('덱','枠')+'</strong>'+link(t[12],tr('시트','原表'))+'</div>'
 }).join('');
 shell(tr('원시트 동기화','原表の同期'),sourceBar()+box(tr('시트 대조 기준','照合条件'),'<p>'+txt+'</p><p class="sub">'+tr('페이지를 열거나 새로고침하면 원시트를 다시 읽습니다. 연결되지 않은 기록은 기기의 마지막 확인값 또는 내장본을 사용합니다. 시각은 한국·일본 기준입니다.','ページを開くか更新すると原表を再取得します。取得できない項目は端末の最終確認値または内蔵データを使用します。時刻は日本時間です。')+'</p><p class="sub">'+tr('이번 접속에서 직접 대조한 기록 ','今回の直接照合 ')+s.checked+' / '+D.T.length+' · '+tr('미승 단서 제외 ','惜敗案の除外 ')+s.cut+'</p>'+link(NGCsheet.url+'/edit',tr('원시트 열기','原表を開く')),'prose')+box(tr('이미 달성한 목표','達成済みの目標')+' · '+s.closed.length,list||'—'))
}
function syncSheet(){
 return liveSheet.sync(done=>{
  if(done){
   indexRecords();render(false);
   if($('pop').open&&active?.done&&['guide','compare','atlas','runs','tests','replay'].includes(view))detail(active.k);
   else if($('pop').open&&['guide','compare'].includes(view))detail(dialogId,view)
  }else if($('sheetStatus'))$('sheetStatus').innerHTML=sourceBar();
  if(view==='sheet'&&$('pop').open)sheetDialog()
 })
}
function indexRecords(){
 for(const k of Object.keys(grouped))delete grouped[k];
 for(const c of all){if(c.done)continue;(grouped[c.k]||(grouped[c.k]=[])).push(c);c.units=ids(c.d);c.search=slug(c.units.map(uid).join(' '));c.scans=Object.values(c.st).reduce((a,b)=>[a[0]+b[0],a[1]+b[1]],[0,0])}
for(const t of D.T){const k=t[0];searchIndex[k]=slug([k,D.en.stages[k],D.en.maps[t[11]],english(t[1]),t[1],catName[t[1]][1],t[2],t[3],t[4],t[32],t[7],t[8],t[24],...t[9],...t[10].map(uid),...(D.M[k]?.[4]||[]).flatMap(w=>[...(D.E[w[0]]||[]),D.en.enemies[w[0]]])].join(' '));grouped[k]?.sort((a,b)=>Number(!!a.r[0].holdout)-Number(!!b.r[0].holdout)||qual(b)-qual(a)||winRate(b)-winRate(a)||(b.r[0].b||0)-(a.r[0].b||0))}
}
indexRecords();
let prefs=()=>({category:'',crown:'',from:'',to:'',outcome:'',way:'',noOrb:false,noSnip:false,perDeck:false,noCannon:false,include:"",exclude:""}), state={page:'candidates',reg:'',q:'',sort:'rate',...prefs()},nmax=24,bookmarks=new Set(read('stars',[])),recent=read('recent',[]),result=[],active=null,view='',dialogId='',vlimit=16,vmode='all',vsort='wins',vquery='',timeStatus={},ds={},manual={},av={},clock,busy=false,cache={},timer,modalOpen=false;
const today=()=>{let ms=Date.now();clock=now.clock(ms);for(const s of ['kr','ja']){av[s]={};for(const t of D.T)av[s][t[0]]=now.availability(t,ds[s],clock,ms)}rebuildFuture(ms)};
for(const s of ['kr','ja']){
 const fallback={sales:D.cal.sales[s],opts:D.cal.opts[s],ver:D.cal.ver[s]};
 try{const v=read('events.'+s,null);if(!v||v.when<Date.parse('2026-12-29T00:00:00+09:00'))throw 0;ds[s]=now.compile(v);timeStatus[s]=['cache',v.when]}catch{ds[s]=now.compile(fallback);timeStatus[s]=['base',0]}
}
function nav(){
 const labels=[[tr('갱신 후보','更新候補'),'grid','candidates'],[tr('전체 기록','全記録'),'list','records'],[tr('현재 일정','開催中'),'cal','calendar'],[tr('보관함','保存済み'),'bookmark','saved']];
 $('top').innerHTML=act('home',`<img src="${$('loader').querySelector('img').src}" alt="">${tr('기캐플 모의전','無課金 模擬戦')}`,'brand')+`<nav class="nav">${labels.map(([s,i,p])=>act('page',icon(i)+s,'',p,`aria-current="${p===state.page}"`)).join('')}</nav><div class="icons">${seg('lang',[['kr','KR'],['ja','JP'],['en','EN']],en?'en':jp?'ja':'kr','seg lang')}${ico('theme',document.documentElement.dataset.theme==='dark'?'sun':'moon',tr('테마 전환','テーマ切替'))}${ico('info','info',tr('자료 안내','データについて'))}</div>`;
 document.documentElement.lang=en?'en':jp?'ja':'ko';document.title=tr('기캐플 모의전','無課金 模擬戦')+' · NGC';
 $('foot').innerHTML=`<a href="frontier.html">${tr('추가 공략 분석','追加の検証','Strategy tests')}</a><a href="studio.html">${tr('녹화 편집','録画の編集','Video editor')}</a>`+act('info',tr('검증 기준과 출처','検証条件・出典'),'textbtn')+`<a href="https://noobechan.github.io/nogacha/" target="_blank" rel="noopener">Nogacha ↗</a><a href="https://github.com/noobechan/ngc" target="_blank" rel="noopener">GitHub ↗</a>`+act('licenses',tr('라이선스','ライセンス'),'textbtn');
 $('toTop').innerHTML=icon('up');$('toTop').setAttribute('aria-label',tr('맨 위로','トップへ','Back to top'))
}
function seg(a,rows,sel,cl='tabs'){return `<div class="${cl}">${rows.map(([v,s])=>act(a,s,(cl==='tabs'?'pill':'')+(sel===v?' on':''),v,`aria-pressed="${sel===v}"`)).join('')}</div>`}
function select(k,title,rows,val=state[k]){return `<div class="select"><select aria-label="${title}" data-field="${k}">${rows.map(([v,s])=>`<option value="${esc(v)}" ${String(val)===String(v)?'selected':''}>${esc(s)}</option>`).join('')}</select>${icon('down')}</div>`}
function field(k,label,rows){return `<label class="field"><span>${label}</span>${select(k,label,[['',tr('전체','すべて')],...rows])}</label>`}
const isCal=()=>state.page==='calendar',isRec=()=>state.page==='records',isSaved=()=>state.page==='saved',filterCount=()=>Object.keys(prefs()).filter(k=>state[k]).length;
function filters(){
 const optUnits=[...new Set(all.filter(c=>!c.done).flatMap(c=>c.units))].map(i=>[i,unit(i)]).sort((a,b)=>a[1].localeCompare(b[1],en?'en':jp?'ja':'ko'));
 const range=n=>Array.from({length:n},(_,i)=>[i+1,i+1+tr('덱','枠')]);
 const check=(k,s)=>`<label class="check"><input type="checkbox" data-field="${k}" ${state[k]?'checked':''}>${s}</label>`;
 return `<div class="filters panel"><div class="row"><h3 class="flex">${icon('filter')}${tr('상세 필터','絞り込み')}</h3>${act('clear',icon('reset')+tr('초기화','リセット'),'reset')}</div>
 ${field('category',tr('스테이지 분류','ステージ分類'),Object.entries(catName).map(([k,v])=>[k,tr(k,v[1])]))}
 <div class="sgrid">${field('from',tr('기존 덱','元の編成'),range(10))}${field('to',tr('목표 덱','目標編成'),range(6))}</div>
 ${field('crown',tr('왕관','王冠'),[1,2,3,4].map(n=>[n,tr(n+'관','冠'+n)]))}
 ${field('way',tr('편성 변경','変更点'),[['cut',tr('기존 유닛만','元のキャラのみ')],['mix',tr('일부 교체','一部変更')],['all',tr('전면 교체','全員変更')]])}
 <details class="advanced" ${state.include||state.exclude?'open':''}><summary>${tr('목표 유닛 지정','候補キャラ指定')}${state.include||state.exclude?' •':''}</summary>
 ${field('include',tr('포함','含む'),optUnits)}${field('exclude',tr('제외','除外'),optUnits)}</details>
 <div class="flags">${check('noCannon',tr('대포 발사 없이','砲撃なし'))}${check('noOrb',tr('본능옥 없는 대표 편성','本能玉なし'))}${check('noSnip',tr('스냥이퍼 없이','スニャイパーなし'))}${!isRec()&&!isCal()?check('perDeck',tr('편성별로 펼쳐 보기','編成ごとに表示')):''}</div></div>`
}
function tools(){
 const s=state.reg,nn=filterCount(),live='<i class="dot"></i>';
 $('tools').innerHTML=`<div class="tools"><div class="search">${icon('search')}<input id="query" placeholder="${tr('스테이지, 맵, 유닛, 적, 플레이어 검색','ステージ・マップ・味方・敵・プレイヤー')}" type="search" value="${esc(state.q)}" aria-label="${tr('검색','検索')}"><span class="key">/</span></div>
 ${seg('reg',[['',isCal()?tr('양쪽 비교','両方'):tr('전체','すべて')],['kr',live+(isCal()?tr('한판','韓国版'):tr('한판 지금','韓国版'))],['ja',live+(isCal()?tr('일판','日本版'):tr('일판 지금','日本版'))]],s,'seg server')}
 ${act('filter',icon('filter')+tr('필터','条件')+(nn?' '+nn:''),'btn onlymobile')}</div><div id="clock"></div>`;
 paintStatus();$('side').innerHTML=filters()+`<div class="guidebox">${act('info',icon('info')+tr('승률은 어떻게 계산했나요?','勝率の計算方法'),'textbtn')}${tr('같은 편성과 조작으로 다시 시험한 승수 ÷ 시행 수입니다. 실전 승률과 차이가 날 수 있습니다.','同じ編成と手順による再試験の勝利数 ÷ 試行数です。実際の勝率とは異なる場合があります。')}</div>`;
}
function paintStatus(){
 if(!$('clock'))return;
 const s=state.reg||'kr';
 $('clock').innerHTML=!isCal()&&!state.reg?'':`<div class="clock">${icon('clock')} ${clock.show} (UTC+9)　${tr('해금 조건 충족 기준 · 지도 및 불규칙 습격 제외','解放条件を満たす場合。地図・不定期襲来を除く')} ${act('sync',tr('일정 출처','日程の出典')+' ›','textbtn')}${timeStatus[s][0]==='base'||!state.reg&&timeStatus.ja[0]==='base'?tag(tr('내장 일정','内蔵日程'),'w'):''}</div>`
}
function matchBase(t){
 const s=state;if(s.category&&s.category!==t[1]||s.crown&&s.crown!=t[5]||s.from&&s.from!=t[6])return false;
 if(isCal()? !currentRegions().some(r=>calMatches(t,r)) : (s.reg&&!av[s.reg][t[0]].ok))return false;
 return true
}
function classify(t,us){let n=us.filter(i=>t[10].includes(i)).length;return n===us.length?'cut':n?'mix':'all'}
function matchCand(t,c){
 const s=state,p=c?.r[0].p||(s.outcome==='near'?D.near[t[0]]?.[0]:null),us=p?ids(p[0]):t[28];
 if((s.include&&!us.includes(+s.include))||(s.exclude&&us.includes(+s.exclude)))return false;
 if(s.noCannon&&(p?p[4]>=16384:!t[26].includes('발사 없음')))return false;
 if(s.to&&s.to!=us.length||s.way&&classify(t,us)!==s.way)return false;
 if(s.noOrb&&(p?p[3]!==0:/강화|비용 감소|캐시백|재생산/.test(t[26]))||s.noSnip&&(p?p[4]&1:t[26].includes('스냥이퍼 켬')))return false;
 if(c&&s.page==='candidates'&&!s.outcome&&!s.q&&c.r[0].holdout)return false;
 if(c&&c.r[0].holdout&&['yes','rare','solo','video','fresh','control','paired','matched'].includes(s.outcome))return false;
 if(s.q){let q=slug(searchIndex[t[0]]+' '+(c?.search||us.map(uid).join(' ')));if(!s.q.split(/\s+/).every(w=>q.includes(slug(w))))return false}
 if(isSaved()&&!bookmarks.has(c?.id||t[0])&&!(t.done&&[...bookmarks].some(id=>D.C[id]?.k===t[0])))return false;
 switch(s.outcome){
 case 'expanded':return !!c&&D.year.expanded.includes(c.id);
 case 'matched':return !!(c&&D.cross?.[c.id]?.clean);
 case 'paired':return c&&!!c.r[0].rounds?.length;
 case 'explore':return !!D.year.examples[c?.id];
 case 'held':return !!c?.r[0].holdout;
 case 'alt':return !!c&&!!D.alt.results[c.id]?.val?.w;
 case 'near':return !c&&!!D.near[t[0]]&&D.near[t[0]][0][0].split(',').length<t[6];
 case 'video':return c&&c.r[0].w&&replayChoices(c).length>0;
 case 'control':return c&&!!D.study.twins[c.r[0].x?.[0]];
 case 'fresh':return !!c?.fresh;
 case 'yes':return c&&sample(c)[0]>0;
 case 'rare':return c&&rankRate(c)>0&&rankRate(c)<.01;
 case 'solo':return c&&sample(c)[0]===1;
 case 'back':return c&&qual(c)===1;
 case 'old':return c&&qual(c)===0;
 case 'none':return !c;
 case 'limited':return ['kr','ja'].some(s=>(!state.reg||state.reg===s)&&av[s][t[0]].type==='live');
 case 'past':return recent.includes(c?.id||t[0]);
 }
 return true
}
function rateOf(obj){return obj.c?rankRate(obj.c):obj.t[15]/120}
function compute(){
 let rows=[];
 for(const t of D.T){
  if(!matchBase(t))continue;
  let cs=(grouped[t[0]]||[]).filter(c=>matchCand(t,c));
  if(!cs.length){
   if((isRec()||isCal()||isSaved()||state.outcome==='near')&&(!grouped[t[0]]||state.outcome==='near')&&matchCand(t,null))rows.push({t,c:null,cs:[],id:t[0]});
   continue
  }
  if(precision!=='')cs.sort((a,b)=>rankRate(b)-rankRate(a));
  if(state.sort==='count')cs.sort((a,b)=>b.nv-a.nv);
  if(state.sort==='rare')cs.sort((a,b)=>(rankRate(a)||2)-(rankRate(b)||2));
  if(state.sort==='cut')cs.sort((a,b)=>a.units.length-b.units.length);
  for(const c of state.perDeck&&!isRec()&&!isCal()?cs:cs.slice(0,1))rows.push({t,c,cs,id:c.id});
 }
 let sort=state.sort;
 rows.sort((a,b)=>sort==='name'?stage(a.t).localeCompare(stage(b.t),en?'en':jp?'ja':'ko'):sort==='rare'?(rateOf(a)||2)-(rateOf(b)||2):sort==='cut'?(b.t[6]-(b.c?.units||b.t[28]).length)-(a.t[6]-(a.c?.units||a.t[28]).length)||rateOf(b)-rateOf(a):sort==='count'?(b.c?.nv||0)-(a.c?.nv||0):sort==='original'?0:rateOf(b)-rateOf(a)||(b.c?qual(b.c):-1)-(a.c?qual(a.c):-1)||(b.c?.nv||0)-(a.c?.nv||0));
 if(isCal())rows.sort((a,b)=>calendarView==='now'?Number(isLimited(b.t))-Number(isLimited(a.t)):calTime(a.t)-calTime(b.t));
 if(state.outcome==='near')rows.sort((a,b)=>D.near[a.id][1][8]/a.t[18]-D.near[b.id][1][8]/b.t[18]);
 return rows
}
const isLimited=t=>['kr','ja'].some(s=>(!state.reg||state.reg===s)&&av[s][t[0]].type==='live');
function items(us,fallback=[]){return `<span class="uitems">${us.map((i,j)=>`<span class="uitem">${img(i)}<b>${(jp||en)&&D.U[i]?unit(i):esc(fallback[j]||D.U[i]?.[0]||'–')}</b></span>`).join('')}</span>`}
function decks(t,s){let us=ids(s);return `<div class="decks"><div class="slot"><span class="cap">${tr('기존','記録')} ${t[6]}${tr('덱','枠')}</span>${items(t[10],t[9])}</div>${icon('arrow','arr')}<div class="slot after"><span class="cap">${tr('목표','候補')} ${us.length}${tr('덱','枠')} · −${t[6]-us.length}</span>${items(us)}</div></div>`}
const star=id=>ico('star','bookmark',bookmarks.has(id)?tr('보관 취소','保存を解除'):tr('보관','保存'),id,'bookmark '+(bookmarks.has(id)?'saved':''));
const statusTag=c=>D.year.examples[c?.id]?tag(tr('탐색만 성공','探索のみ'),'w'):c?.r[0].holdout?tag(reason(c.r[0]),'w'):!c?tag(tr('승리 미확인','勝利未確認')):qual(c)===0&&!c.one?tag(tr('이전 후보','過去候補'),'w'):qual(c)===0?tag(tr('탐색만 성공','探索のみ'),'w'):qual(c)===1?tag(tr('뒷판만 성공','後半のみ'),'w'):c.r[0].w===1?tag(tr('단 1승','1勝のみ'),'w'):winRate(c)<.01?tag(tr('1% 미만','1%未満'),'w'):tag(tr('재시험 성공','再試験で勝利'),'g');
function numcol(w,n){let str=pc(w,n);return `<div class="numcol"><div class="rate ${str.length>7?'tiny':''} ${w?'positive':'muted'}">${str}</div><span class="digit">${frac(w,n)}</span></div>`}
function card({t,c,cs,id}){
 if(state.outcome==='near')return closeCard(t,id);
 if(!c&&t.done)return '<article class="card" data-card="'+esc(id)+'"><div class="cardtop">'+art(t)+'<div class="grow"><div class="meta">'+cat(t)+' · '+map(t)+'</div><div class="titleline">'+act('detail',stage(t),'name',id)+crown(t)+'</div></div>'+tag(t[6]+tr('덱 달성','枠達成'),'g')+star(id)+'</div><div class="sheetUnits">'+items(t[10],t[9])+'</div><div class="cardfoot"><span class="sub">'+esc(t[7])+' · '+esc(t[8])+'</span></div></article>';
 let a=c?.r[0],k=t[0],[w,n]=a?state.outcome==='alt'?trialRate(D.alt.results[c.id].val):sample(c):D.year.front[t[0]]?[0,0]:[t[15],120];
 let note=a?.holdout&&!a.w?(a.pre?tr('앞뒤 연속','連戦'):tr('수정 모형','修正後')):c?(qual(c)===1?tr('뒷판 ','後半 ')+pc(precision!==''&&a.bg?a.bg[+precision]:a.b,precision!==''&&a.bg?n:a.n):qual(c)===0&&!c.one?tr('재현 대기','再現待ち'):qual(c)===0?tr('탐색 ','探索 ')+pc(...c.scans):a.pre?tr('앞뒤 연속','連戦'):tr('시나리오 ','シナリオ ')+fmt(c.nv)):tr('기존 기록 · ','記録 · ')+esc(t[7]);
 let tags=state.outcome==='alt'?tag(tr('후방 제외 · 별도 재시험','後方なし・別試験'),'w'):(c?.fresh?tag(tr('신규','新着'),'b'):'')+(c&&a.w&&!a.holdout&&precision!==''?(w===0?tag(tr('선택 조건 0승','この条件は0勝'),'w'):w===1?tag(tr('단 1승','1勝のみ'),'w'):tag(pickName(precision),'g')):statusTag(c))+(isLimited(t)?tag(tr('기간 한정','期間限定'),'b'):(av.kr[k].type==='map'?tag(tr('지도 필요','地図が必要')):''));return `<article class="card" data-card="${esc(id)}"><div class="cardtop">${art(t)}<div class="grow"><div class="meta">${cat(t)} · ${map(t)}</div><div class="titleline">${act('detail',stage(t),'name',id)}${crown(t)}</div></div>${numcol(w,n)}${star(id)}</div>
 ${decks(t,a?a.p[0]:t[28].join(','))}
 <div class="cardfoot"><div class="tags">${tags}<span>${a?.w?(a.pre?tr('앞뒤 연속','連戦'):strategyType(a.p)):note}</span>${cs.length>1&&!state.perDeck?'<b>'+cs.length+tr('개 편성','編成')+'</b>':''}</div>${(state.outcome==='alt'?act('altPlay',tr('대안 재생','別案再生'),'playlink compact',id):c&&playLink(c,true))||'<span class="forward">'+tr('상세','詳細')+icon('go')+'</span>'}</div></article>`
}
function endLabel(v){if(v.type==='always')return tr('상시','常設');if(!v.ok)return tr('미개방','未開催');let z=String(v.end);return `${Number(z.slice(4,6))}.${z.slice(6,8)} ${z.slice(8,10)}:${z.slice(-2)}`}
function calcard({t,c,id}){return act('detail',art(t)+`<div class="grow"><div class="meta">${map(t)}</div><b>${stage(t)} ${crown(t)}</b><div class="smallline">${currentRegions().filter(s=>calMatches(t,s)).map(s=>windowText(s,t)).join('')}</div></div>`+(c?numcol(...sample(c)):tag(tr('기록','記録')))+icon('go'),'calrow',id)}
function render(again=true){
 if(again)nmax=24;
 result=compute();
 let ct=new Set(result.map(a=>a.t[0])).size,nd=state.perDeck&&!isRec()&&!isCal()?result.length:result.reduce((n,a)=>n+a.cs.length,0);
 const tabs=isCal()?[['',tr('전체','全て')],...(calendarView==='now'?[['limited',tr('기간 한정','期間限定')]]:[]),['yes',tr('재시험 성공','再試験で勝利')]]:isSaved()?[['',tr('저장됨','保存済み')],['yes',tr('재시험 성공','再試験で勝利')]]:[...(isRec()?[['',tr('전체','すべて')]]:[['',state.q?tr('검색','検索'):tr('재현 후보','再現候補')],...(D.cross?[['matched',tr('두 모형 공통 승리','両モデルで勝利','Won in both models')]]:[]),['expanded',tr('추가 탐색','追加探索','New trials')],['paired',tr('연속 성공','連勝','Paired wins')],['explore',tr('탐색만 성공','探索のみ')],['held',tr('재검토','要検証')],['alt',tr('후방 제외 대안','後方なし別案')],['all',tr('전체','すべて')]]),['fresh',tr('신규','新着')],['control',tr('두 판 비교','2戦比較')],['video',tr('전투 영상','戦闘映像')],['yes',tr('재시험 성공','再試験で勝利')],['rare',tr('1% 미만','1%未満')],['solo',tr('단 1승','1勝のみ')],['back',tr('연속 미성공','連勝なし','No paired win')],['old',tr('미재현','未再現')],['near',tr('미승 단서','惜敗')],...(isRec()?[['none',tr('미승','未勝利')]]:[])];
 if(state.page==='candidates'&&state.outcome==='near')nd=ct;
 let title=isRec()?tr('전체 기록','全記録'):isCal()?tr('현재 일정','開催中'):isSaved()?tr('보관함','保存済み'):tr('갱신 후보','更新候補');
 let sort=state.outcome==='near'||isCal()&&calendarView!=='now'?'':select('sort',tr('정렬','並べ替え'),[['rate',tr('승률 높은 순','勝率順')],['rare',tr('희귀 승리순','低勝率順')],['cut',tr('덱 감소순','削減数順')],['count',tr('시나리오순','条件数順')],['name',tr('이름순','名前順')],['original',tr('원시트 순','元の順番')]]);
 $('titlebar').innerHTML='<div id="sheetStatus">'+sourceBar()+'</div>'+yearBar()+researchHeader()+`<div class="rowhead"><div class="heading"><h1>${title}</h1><span class="muted" aria-live="polite">${fmt(ct)}${tr('개 스테이지','ステージ')}${!isCal()&&!isRec()?' · '+fmt(nd)+tr('개 편성','編成'):''}</span></div>${sort}</div>
 ${isCal()?calSwitch():''}
 ${state.page==='candidates'&&state.outcome!=='near'?analysisMenu():''}
 ${seg('outcome',tabs,state.outcome)}
 ${state.outcome==='expanded'?'<p class="sub sharedHint">'+tr('추가 탐색에서 한 번이라도 이긴 편성입니다. 각 3,000회 재시험 결과를 표시합니다. 재검토 대상도 포함합니다.','探索で勝利した編成を各3,000回再試験しました。要検証の編成も含みます。','Each lineup won during exploration. Results show 3,000 fresh trials per lineup, including those under review.')+'</p>':''}
 ${state.outcome==='matched'?'<p class="sub sharedHint">'+tr('전체 시험에서 같은 순번에 두 모형 모두 일반 후방 타격 없이 이긴 편성입니다. 카드의 승률은 선택한 입력 조건의 기본 모형 기준입니다.','全試行のうち、同じ試行番号で両モデルとも通常の後方ヒットなしで勝った編成です。表示勝率は選択条件での基本モデルの値です。','At least one matching trial won in both models without normal rear hits. Rates use the main model and selected timing.')+'</p>':''}
 <div class="subbar"><span class="sub">${isCal()?calNote():state.outcome==='near'?tr('미승 · 적 성 잔여 HP 낮은 순','未勝利・敵城残HPの少ない順'):(precision!==''?pickName(precision)+' · ':'')+tr('승리 / 시행','勝利 / 試行')}</span><div class="toggleBtns">${trialControls()}${state.outcome==='near'?act('info',tr('탐색 기준','探索条件'),'textbtn'):!isCal()&&!isRec()?act('group',(state.perDeck?icon('grid')+tr('스테이지별','ステージ別'):icon('list')+tr('편성별로 보기','編成別に表示')),'textbtn'):act('sync',icon('clock')+tr('일정 관리','日程設定'),'textbtn')}</div></div>`;

 const tabsEl=$('titlebar').querySelector('.tabs');if(tabsEl){const selected=tabsEl.querySelector('.on');if(selected)tabsEl.scrollLeft=Math.max(0,selected.offsetLeft-tabsEl.offsetLeft-tabsEl.clientWidth+selected.offsetWidth+10)}
 $('results').innerHTML='';append(0);
 if(!result.length)$('results').innerHTML=`<div class="panel empty"><h3>${isSaved()&&!bookmarks.size?tr('저장한 편성이 없어요','まだ保存はありません'):tr('조건에 맞는 기록이 없어요','条件に一致する記録がありません')}</h3><p>${isSaved()&&!bookmarks.size?tr('오른쪽 책갈피를 눌러 편성을 저장하세요.','右のしおりから編成を保存できます。'):tr('검색어나 필터를 조정해 보세요.','キーワードか条件を変えてください。')}</p>${act(isSaved()?'home':'clear',isSaved()?tr('후보 보기','候補を見る'):tr('초기화','リセット'),'btn main')}</div>`;
}
function append(from){$('results').insertAdjacentHTML('beforeend',result.slice(from,nmax).map(isCal()?calcard:state.page==='candidates'&&compactList&&!['near','alt'].includes(state.outcome)?matrixRow:card).join(''));$('more').innerHTML=result.length>nmax?act('more',tr('더 보기','もっと見る')+` · ${fmt(nmax)} / ${fmt(result.length)} `+icon('down'),'btn wide'):''}
function refresh(){nav();tools();render()}

const box=(title,s,cl='')=>`<section class="dialogbox ${cl}">${title?`<h3>${title}</h3>`:''}${s}</section>`,fold=(title,s,open=false)=>`<details ${open?'open':''} class="dialogbox"><summary>${title}</summary>${s}</details>`,table=(head,rows)=>`<div class="table"><table><thead><tr>${head.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,stat=(w,n)=>`<b class="digit">${pc(w,n)}</b> <small>(${frac(w,n)})</small>`,bar=(w,n)=>`<div class="bar"><i style="width:${n?100*w/n:0}%"></i></div>`;
const frontNames={'他-24-0':['황수석 화산 Ⅳ','黄獣石の火山Ⅳ'],'他-60-0':['왕비와 성자 전반','蜜江と聖者・前半'],'他-49-0':['액운비래 초고난도','厄災飛来'],'他-51-0':['기기계계 초고난도','機々械々']};
function setup(p){
 let [s,m,t,o,e]=p,ls=ids(s),a=unit(ls[0]),b=unit(ls[1]),mode=Math.floor(m/10000),z=m%10000;
 let how=({1:tr('첫 칸을 한 번 확보한 뒤 다른 칸 생산','先頭を出してから他の枠へ'),2:tr('둘째 칸 1기 먼저','2枠目を先に1体'),3:tr('둘째 칸 2기 먼저','2枠目を先に2体'),7:tr('첫 칸 재생산이 가까우면 비용 비축','先頭の再生産前に貯金'),16:tr('둘째 칸부터 생산','2枠目を先に生産'),18:tr('둘째 칸 3기 후 첫 칸 자금 비축','2枠目を3体出したら先頭の資金を残す')})[m]||tr('왼쪽부터 살 수 있는 유닛을 반복 생산','左から生産できるキャラを繰り返す');
 if(m>=20&&m<10000)how=tr('첫 칸은 ','先頭の解禁は ')+sec(m)+tr('부터','');
 if(mode===31)how=tr(`${a} ${z}기 후 ${b} 비용 확보`,`${a}を${z}体出してから${b}まで貯金`);
 if(mode===32)how=tr(`${b}는 ${sec(z)}부터`,`${b}は${sec(z)}から`);
 if(mode===41)how=tr(`${a}는 ${sec(z)}부터`,`${a}は${sec(z)}から`);
 if(mode===14)how=tr(`첫 칸 ${z}기 전까지 재생산 비용 우선`,`先頭${z}体まで再生産資金を優先`);
 if(mode===15)how=tr(`첫 칸 최대 ${z}기`,`先頭は最大${z}体`);
 if(mode===25)how=tr(`첫 칸 생산 후 ${sec(z)} 뒤 둘째 칸 허용`,`先頭の${sec(z)}後に2枠目`);
 if(mode===50)how=tr('마지막 칸은 ','最後の枠は ')+sec(z)+tr('부터','から');
 if(mode===63)how=tr(`아군 성 첫 피격 ${sec(z)} 뒤 마지막 칸 허용`,`自城被弾の${sec(z)}後から最後の枠`);
 if(mode===65)how=tr(`적 성을 치기 전 첫 칸 최대 ${z}기`,`敵城攻撃まで先頭は最大${z}体`);
 if(mode===66)how=tr(`적 성을 치기 전 첫 칸 재생산마다 ${sec(z)} 더 대기`,`敵城攻撃まで先頭の再生産を${sec(z)}遅らせる`);
 if(mode===70)how=tr('첫 유닛을 낸 뒤 마지막 칸 비용을 남긴다','先頭を出したら最後の枠の費用を残す');
 if(mode===64)how=tr('적 '+z+'기 처치 후 마지막 칸','敵を'+z+'体倒してから最後の枠');
 if(mode===67)how=tr('적 성 첫 타 후 '+sec(z)+'에 마지막 칸','敵城初撃から'+sec(z)+'後に最後の枠');
 if(mode===68)how=tr('첫 칸 '+z+'기 생산 후 마지막 칸 우선','先頭を'+z+'体出して最後の枠を優先');
 if(mode===69)how=tr('적 '+z+'기 이상일 때 마지막 칸 첫 생산','敵が'+z+'体以上で最後の枠を初生産');
 if(mode===71)how=tr('보스 충격 후 적 성 첫 타 기준 '+sec(z)+'부터 마지막 칸','衝撃波発生後、敵城初撃から'+sec(z)+'で最後の枠');
 if(mode===72)how=tr('첫 처치금 획득 후 '+sec(z)+' 뒤 마지막 칸','初撃破報酬から'+sec(z)+'後に最後の枠');
 if(mode===73)how=tr('적이 아군 성 쪽 '+z+'% 안으로 오면 마지막 칸','敵が自城側の'+z+'%に入ったら最後の枠');
 if(mode===74)how=tr('앞칸 '+z+'기 후 마지막 칸 재생산 6초 전부터 비용 확보','前衛'+z+'体後は最後の枠の再生産6秒前から貯金');
 if(mode===75)how=tr('성 첫 타 전 앞칸은 재생산마다 '+sec(z)+' 대기','敵城攻撃まで前衛は再生産後に'+sec(z)+'待つ');
 const base={2:['물총포','水鉄砲'],4:['슬로우포','スロウ砲'],8:['철벽포','鉄壁砲'],64:['천둥포','かみなり砲'],128:['캐논포','キャノンブレイク砲'],256:['천사포','エンジェル砲'],512:['저주포','呪い砲']};
 let sh=Math.floor(e/16384),kind=Math.floor(sh/10000),delay=sh%10000;
 let floor=en?english(base[e&974]?.[0]):base[e&974]?.[+jp],sn=(e&1)?[tr('켬','使用'),tr('첫 생산 후 켬','初生産から'),tr('적 성 첫 타 후 켬','敵城攻撃後から'),tr('적 성 첫 타 후 끔','敵城攻撃後に停止')][e>>10&3]:tr('끔','なし');
 if(en)how=enRule(mode,z,a,b)||how;
 if(p.length>5){how=tactic(p)||how;sn=sniperRule(p)}
 const cannon=p.length>5?cannonRule(p):kind?(kind===1?tr('천사포','エンジェル砲'):tr('천둥포','かみなり砲'))+' · '+(kind===3?tr('시작 후 ','開始から '):tr('적 성 첫 타 후 ','敵城攻撃から '))+sec(delay)+tr(' (최단 31.70초)','（最速31.70秒）'):tr('발사 안 함','使用なし');
 const orbLabels={23:['검은 적 피해 감소','黒ダメージ軽減'],24:['메탈 피해 감소','メタル軽減'],25:['에이리언 피해 감소','エイリアン軽減'],26:['좀비 피해 감소','ゾンビ軽減'],27:['고대종 피해 감소','古代種軽減'],2:['떠있는 적 피해 감소','浮きダメージ軽減'],3:['천사 피해 감소','天使ダメージ軽減'],1:['빨간 적 피해 감소','赤ダメージ軽減'],4:['악마 피해 감소','悪魔ダメージ軽減'],9:['빨간 적 엄강','赤に強い'],10:['비용 감소 S','コスト減 S'],11:['재생산 S','再生産 S'],12:['비용 감소 20%','コスト減 20%'],13:['캐시백 S','キャッシュバック S']};
 const orbs=o>=1000000?ls.slice(0,2).map((id,i)=>[id,(i?o:Math.floor(o/1000))%1000]).filter(([,v])=>v).map(([i,v])=>unit(i)+' · '+((en?english(orbLabels[v]?.[0]):orbLabels[v]?.[+jp])||v)+(p.length<8?'':([1,2,3,4,23,24,25,26,27].includes(v)?' S −20%':v===11?tr(' · 짝수 생산 전 −15%',' · 偶数生産前 −15%'):v===10?tr(' · 짝수 −30%',' · 偶数 −30%'):v===13?tr(' · 짝수 사망 시 50%',' · 偶数撃破時50%'):''))).join(' / '):o>100?unit(o%1000)+tr(' 레전드 강화 S (+50%)',' レジェンド強化S (+50%)'):o?ls.filter(i=>D.U[i][8]).map(unit).join(' · ')+tr(' 레전드 강화 ',' レジェンド強化 ')+(o===50?'S':'A')+` (+${o}%)`:tr('없음','なし');
 return [[tr('첫 생산 허용','生産開始'),t?F(t):tr('자금 확보 즉시','資金が貯まり次第')],[tr('생산 규칙','生産順'),how],[tr('토대','土台'),floor?floor+(p.length>=8?' Lv.20 · −15%':''):tr('효과 없음','補正なし')],...(p.length>=8?[[tr('장식','装飾'),decorName(p[7]%8)]]:[]),[tr('스냥이퍼','スニャイパー'),sn],[tr('대포','にゃんこ砲'),cannon],[tr('본능옥 가정','本能玉の仮定'),orbs]]
}
function rules(p){return setup(p).map(([k,v])=>`<div class="gridline"><small style="width:78px;flex:none">${k}</small><span>${v}</span></div>`).join('')}
function unitStats(p){return ids(p[0]).map((i,j)=>{let u=D.U[i];return `<div class="gridline">${img(i)}<div class="grow"><b>${j+1}. ${unit(i)}</b> <span class="sub">Lv.${u[2]}${u[3]?'+'+u[3]:''}</span><div class="sub">${fmt(u[4])}${tr('원','円')} · ${tr('재생산','再生産')} ${sec(u[5])} · ${tr('사거리','射程')} ${u[6]} · ${tr('이속','速度')} ${u[7]}</div></div></div>`}).join('')}
function shownGuide(t,c){
 const k=t[0],o=c.r[0],mk=o.mark;if(c.fresh&&o.w)return tipsNew(c);
 const tips={
 '他-93-0':['두 번째 각무까지 남은 시간을 본다','20.50초에 각무를 보내 26.67초 대형 폭죽 장인의 등장 충격 전에 바・다레오파드와 재키 펭을 잡는다. 이 판은 38.83초부터 성에 닿았다.','첫 각무가 성을 끝내지 못했다면 재생산을 기다린다. 대표 승리판은 100.10초에 아군 성이 맞기 시작했고 103.70초에 두 번째 각무를 냈다. 재생산 S가 없을 때의 성공률도 아래에서 비교할 수 있다.'],
 '他-96-0':c.d==='19,771'?['해골을 한 번만 내고 노바 비용을 남긴다','배트 구구를 성까지 유인한다. 19.43초에 해골 한 기를 낸 뒤 연타를 멈춘다. 4,950원을 모아 24.30초에 노바를 내고 해골 생산을 재개한다.','천둥포는 첫 성 타격 6F 뒤에 누른다. 승리와 실패 모두 첫 성 타격이 125초 안팎이다. 첫 타 시각만으로 판을 포기하지 말고 노바 재생산까지 해골이 전선을 지켜 주는지 본다.']:['저비용 방패로 노바가 때릴 시간을 번다','대광고무로 첫 공격을 받고 노바를 낼 돈을 모은다. 여기서는 본능옥을 쓰지 않는다. 노바가 공격 준비 중에 밀리는지 보고 천둥포를 맞춘다.','기준 조작에 승리가 몰렸다. 입력 오차가 큰 조건과 나눠서 확인한다.'],
 '真レ-237-1':['꼬맹이 섬으로 돈을 벌고 두 번째 각무로 성을 연다','꼬맹이 섬을 11.50초와 19.70초에 낸다. 데빌 멍뭉이를 정리하고 24.43초에 각무를 낸다. 악마 각하를 잡기 전에 섬 생산을 끊지 않는다.','승리 예시에서는 113.80초에 악마 각하를 정리하고 122.30초에 두 번째 각무를 냈다. 125.73초 첫 성 타격 직후 스냥이퍼를 켜고 악마 베헤모스와 레드 해마의 반격을 버틴다. 강화 S를 가정한 결과다.'],
 '他-60-0':['교수님이 있는 전반을 먼저 확인한다','앞판에서 꼬맹이 섬 2기로 시간을 벌고 각무의 첫 공격을 태고의 왕비에게 맞춘다. 교수님의 공격이 겹치기 전에 각무가 들어갈 길이 열려야 한다.','뒷판은 꼬맹이 섬을 끊지 않고 각무를 보낸다. 앞판과 뒷판을 같은 편성으로 연달아 이긴 횟수만 대표 승률에 포함한다.'],
 '他-24-0':['앞판의 검은 고릴라저씨를 넘겨야 한다','앞판에서는 초암수 오리가루루가 40초에 등장하기 전에 우리르를 보호할 벽을 남긴다. 배달 고양이를 너무 빨리 뽑으면 전선이 앞서 나갈 수 있다.','뒷판은 초공수 이블존과 하이 에너지를 상대한다. 뒷판이 잘 풀려도 앞판의 성공 수가 극히 적으므로 두 결과를 따로 확인한다.'],
 '零レ-27-1':['전열의 첫 두 생산을 비교한다','처음 두 번의 생산에 들어가는 돈과 각무가 출격하는 시각을 함께 본다. 메탈 적이 남은 동안 섬을 추가하면 각무 타이밍이 달라진다.']
 };
 const jaTips={0:'アミーゴが出た後、22.37秒でムート。城の初撃と衝撃波の直後に前線が空くか確認。城だけに当てた際の爆波の扱いで結果が大きく変わる。',1:'スリラーズを引きつけ、27.60秒にムート。最初の被弾で慌てず、ゾンビの復活前に押し込む。',3:'14秒から前衛を3体出し、4体目より先に後衛の資金を確保。衝撃波の後も前衛を切らさない。',15:'23.07秒にムート。38秒にかみなり砲を撃ち、出現時の衝撃波の後を狙う。',7:'先に忍者を出し、敵城到達後もムートの資金を残す。忍者とムートの城攻撃を区別する。',6:'前衛2体のあとに生産を止めてムートへ。メタルを相手に3体目を急ぎすぎない。',9:'13.50秒から76Fごとに生産。敵城の初撃に合わせてエンジェル砲を使う。',12:'8秒から生産し、重ねた味方の波動を後方に通す。強化AとSを比較する。',10:'敵城への初撃から80Fでかみなり砲。届く範囲を確認する。',4:'安い壁を優先しながらウリルを重ねる。長期戦なので時間切れに注意。',8:'20.20秒にムートを出し、39.23秒にかみなり砲。特殊な城の判定に依存する。',11:'34.07秒でムート、41.87秒にかみなり砲。42.77秒に2体を同時に止めた1勝。'};
 const jspecial={'他-93-0':'花火職人の出現前にムートを出し、2体目の資金と再生産を確認。','真レ-237-1':'島を2体出し、2体目のムートで敵城を攻撃。そこからスニャイパーを使う。','他-96-0':'前衛の連打を抑えてノーヴァの資金を確保。城への初撃後の反撃に備える。'};
 let paras=en?['Deployment notes',o.pre?'Check both stages with the same lineup. Single-stage wins do not count.':'Compare the first deployment and first base contact. Save enough cash to counter the reinforcements.']:jp?[tr('','攻略メモ'),jaTips[mk]||jspecial[k]||(o.pre?'前半と後半の成績を分けて確認する。後半だけの勝利では更新できない。':'生産時刻と最初の城攻撃を比較し、増援の直前に資金を残す。')]:D.notes[mk]||tips[k];
 if(qual(c)===0)return `<div class="notice">${tr('현재 고정 시험은 0승입니다. 탐색 당시에 이긴 조건과 첫 생산 시각은 시나리오에서 볼 수 있습니다.','固定試験は0勝です。探索で勝った条件はシナリオで確認できます。')}</div>`;
 if(qual(c)===1)return `<div class="notice">${tr('앞뒤 연속 성공은 0회입니다. 아래 시간표는 뒷판만 이긴 경우입니다.','連勝は0回です。下の手順は後半のみの勝利例です。')}</div>`;
 if(!paras)return '';
 return box(esc(paras[0]),paras.slice(1).map(p=>`<p>${esc(p)}</p>`).join(''),'prose')
}
function timeline(x,tl){
 if(!x||!tl)return '';
 const full=tl.map(([f,kind,i,m,h,b])=>{
 const label={dig:enemy(i)+tr(' 잠복',' 潜伏'),U:unit(i)+tr(' 생산',' 生産'),E:enemy(i)+tr(' 등장',' 出現'),K:enemy(i)+tr(' 처치금 획득',' 撃破報酬'),castle:unit(i)+tr(' → 적 성 타격',' → 敵城攻撃'),shock:tr('보스 등장 충격','ボス衝撃波'),fire:tr('대포 발사','にゃんこ砲発射'),zap:tr('천둥포 명중 · ','かみなり砲 · ')+enemy(i),angel:tr('천사포 명중 · ','エンジェル砲 · ')+enemy(i),ally:tr('아군 성 첫 피격 · ','自城初被弾 · ')+enemy(i),shot:tr('스냥이퍼 · ','スニャイパー · ')+enemy(i)}[kind];
 return `<div class="tl ${['E','K','shot'].includes(kind)?'subtle':''}"><time>${(f/30).toFixed(2)}s</time><div class="grow"><p>${label}</p><small>${f}F · ${kind==='castle'?tr('적 성 ','敵城 ')+fmt(b):kind==='ally'||kind==='U'?tr('아군 성 ','自城 ')+fmt(h)+' · '+fmt(m)+tr('원','円'):fmt(m)+tr('원','円')}</small></div></div>`
 });
 return `<div class="sub mb">${tr('주요 장면과 초반 생산을 발췌했습니다. 같은 적의 반복 등장은 생략합니다.','主な場面と序盤の生産のみ。敵の再出現は省略。')} · seed ${x[0]}</div>${full.join('')}<div class="tl"><time>${(x[2]/30).toFixed(2)}s</time><div><b>${x[8]<=0&&x[7]>0?tr('승리','勝利'):tr('미승','未勝利')}</b><small>${x[2]}F · ${tr('아군 성','自城')} ${fmt(Math.max(x[7],0))} · ${tr('적 성','敵城')} ${fmt(Math.max(0,x[8]))}</small></div></div>`
}
function percentBox(o){
 const n=o.n/3;
 return box('',`<div class="row">${`<div><div class="sub">${o.pre?tr('종합 · 연속 모의 승률','総合 · 連戦勝率'):tr('종합 · 모의 승률','総合 · 模擬勝率')}</div><div class="huge ${o.w?'positive':''}">${pc(o.w,o.n)}</div></div>`}<div style="text-align:right"><b class="digit">${frac(o.w,o.n)}</b><div class="sub">${tr('승리 / 시행','勝利 / 試行')}</div></div></div>
 <div class="stat3">${o.g.map((w,i)=>`<div class="${precision===String(i)?'emphasis':''}"><small>${[tr('기준 조작','基準操作'),'±6F','±15F'][i]}</small><strong class="digit">${pc(w,n)}</strong>${bar(w,n)}<small class="digit">${frac(w,n)}</small></div>`).join('')}</div>
 ${o.pre?`<div class="block mt">${tr('앞판','前半')} ${stat(o.f,o.n)}　${tr('뒷판','後半')} ${stat(o.b,o.n)}<p class="sub">${tr('같은 순번에서 두 판을 모두 이긴 쌍만 집계합니다. EX 추첨과 이월은 제외합니다.','同じ試行番号で両方に勝った組のみ。EX出現の抽選や持越しは対象外です。')}</p></div>`:''}`)
}
function waves(t){
 const k=t[0],front=D.year.front[k];
 const title=tr('출격 제한과 적 출현표','出撃制限と敵出現表','Restrictions & spawns');
 return front?spawnSheet(front,tr('앞판','前半')+' · '+title)+spawnSheet(k,tr('뒷판','後半')+' · '+title):spawnSheet(k,title)
}
function original(t){
 return box(tr('현재 시트 기록','現在の記録'),`<div class="stack"><div class="row"><b>${esc(t[7])}</b><span class="sub">${esc(t[8])} · ${t[6]}${tr('덱','枠')}</span></div>${items(t[10],t[9])}<div class="flex wrapline">${link(t[13],tr('기존 공략','元の攻略'))}${link(t[12],tr('원시트','シート'))}${link(t[14],tr('스테이지 DB','ステージDB'))}</div><small ${t.changed?'hidden':''}>${tr('기존 덱 자동 생산 대조','元の編成の自動生産')} ${esc(en?english(t[23]):jp&&t[23]==='원편성 식별 보류'?'元編成は未特定':t[23])}${D.ctrl[t[0]]!=null?' · '+tr('추가 대조 ','追加 ')+D.ctrl[t[0]]+'/1,500':''}</small></div>`)
}
function tests(t,c){
 let o=c.r[0],key=[c.k,...o.p].join(' '),v=D.exp[key]||{},rows=v['04'],out='';
 if(rows?.length){let ix=rows.findIndex(a=>a[1]===o.p[2]);if(ix<0)ix=rows.findIndex(a=>+a[0]===0);
  if(ix<0)ix=32;
  out+=box(tr('첫 출격 타이밍 비교','生産開始の比較'),`<div class="sub">${tr('막대를 누르거나 슬라이더로 1프레임씩 조절하세요.','棒グラフかスライダーを1Fずつ動かせます。')}</div><div class="bars">${rows.map(([,f,sec,w,n],i)=>`<i data-clock="${i}" title="${f}F · ${pc(w,n)}" class="${i===ix?'on':''}" style="cursor:pointer;height:${Math.max(2,100*w/n)}%"></i>`).join('')}</div><input class="slide" id="frame" type="range" min="0" max="${rows.length-1}" value="${ix}" aria-label="F"><div id="frameLabel"></div>`)
 }
 const jpGear={'그대로':'基準','스냥이퍼 끔':'スニャイパーなし','스냥이퍼 켬':'スニャイパーあり','토대 효과 제거':'土台なし','포 발사 생략':'砲撃なし','폭파 비교군':'爆波の基準','성만 쳤을 때 폭파 없음':'城のみで爆波なし','폭파 1F 전':'爆波 1F前','폭파 1F 후':'爆波 1F後'};
 if(v['05'])out+=box(tr('장비와 폭파 판정 비교','装備・爆波判定の比較'),table([tr('변경','変更'),tr('승률','勝率'),tr('승리 / 시행','勝利 / 試行')],v['05'].map(([s,w,n])=>[en?english(s):jp?jpGear[s]||s:s,pc(w,n),frac(w,n)])));
 if(v['03'])out+=fold(tr('입력과 적 행동 변화','入力・敵の挙動'),table([tr('조건','条件'),tr('승률','勝率'),tr('승리 / 시행','勝利 / 試行')],v['03'].map(([i,s,w,n])=>[cond(i),pc(w,n),frac(w,n)])));
 if(o.mid){let [a,b]=o.mid;
 out+=box(tr('승리판과 미승판의 중앙값','勝敗別の中央値'),table([tr('관측값','指標'),tr('승리','勝利'),tr('미승','未勝利')],[tr('첫 생산','初生産'),tr('적 성 첫 직격','初回の城攻撃'),tr('종료','終了'),tr('종료 시 아군 성','終了時の自城'),tr('처치','撃破'),tr('생산','生産'),tr('적 성 직격 수','城攻撃回数')].map((s,i)=>[s,...[a,b].map(arr=>arr[i]<0?'—':i<3?sec(arr[i]):fmt(arr[i]))]))+`<p class="sub mt">${tr('관측된 판만 비교합니다. 연속판은 뒷판 기준입니다.','観測された試行の比較。連戦は後半の値。')}</p>`)}
 if(o.y&&c.ty)out+=fold(tr('미승 한 판의 흐름','未勝利の例'),timeline(o.y,c.ty));
 return out
}
function frameLabel(i){
 let o=active.r[0],r=D.exp[[active.k,...o.p].join(' ')]['04'][i];$('frame').value=i;
 $('frameLabel').innerHTML=`<div class="row"><b>${F(r[1])}</b><span>${stat(r[3],r[4])}</span></div>`;document.querySelectorAll('[data-clock]').forEach(b=>b.classList.toggle('on',b.dataset.clock==i))
}


function cond(i){let jpCodes={71:'基準操作',72:'初回±6F・小遅延',73:'初回±15F・遅延',74:'出現間隔最短',75:'出現間隔最長側',76:'移動順を反転',77:'味方−2%・敵＋1%',78:'生産遅延6〜11F',83:'自城196,000',84:'スニャイパー315F',85:'スニャイパー355F',89:'潜伏準備55F',90:'潜伏準備18F',91:'波動開始7F',92:'波動開始3F',93:'登録順の移動',94:'KB +1F',95:'4秒ごとに0.5秒停止',96:'城だけの攻撃で爆波なし',97:'爆波1F前',98:'爆波1F後',99:'爆波対照'};return (en?conditionEN[i]:jp?jpCodes[i]:D.conditions[i])||tr('이전 조건 ','過去の条件 ')+i}
const friendly={always:['상시','常設'],live:['진행 중','開催中'],map:['지도 필요','地図が必要'],locked:['버전·왕관 미개방','バージョン・冠未解放'],closed:['일정 미확인','開催未確認'],special:['계정별 습격','個別の襲来']};
function timing(t){return `<div class="tags">${['kr','ja'].map(k=>{const z=av[k][t[0]];return tag((k==='kr'?'KR':'JP')+' · '+(en?english(friendly[z.type][0]):friendly[z.type][+jp])+(z.end?' ~ '+endLabel(z):'')+(z.ex?' EX':''),z.ok?'g':'')}).join('')}</div>`}
function fixed(t,c){
 let o=c.r[0], ex=frontNames[c.k],report=percentBox(o), combo=decks(t,o.p[0])+subDeck(t,o.p);
 let order=(o.pre?`<b>${tr('앞판','前半')} · ${ex?tr(...ex):map(t)}</b><p>${names(o.pre[0])}</p>${rules(o.pre)}<hr style="border:0;border-top:1px solid var(--line)"><b>${tr('뒷판','後半')}</b>`:'')+unitStats(o.p)+rules(o.p);
 let notes=o.p.length>5?'':shownGuide(t,c),trace=(c.tfx?fold(tr('앞판 승리 시간표','前半の勝利例'),timeline(o.fx,c.tfx)):'')+(c.tx?fold((o.pre?tr('뒷판 · ','後半 · '):'')+tr('승리한 한 판의 시간표','勝利例のタイムライン'),timeline(o.x,c.tx),o.w===1):'');
 const preview=o.gear?'':!o.w&&!c.one?priorResult(c):!o.w?box(tr('탐색 중 이긴 한 판','探索での勝利例'),scenario(c.one,true)+act('view',tr('승리 시나리오 전체 보기','全条件を見る'),'btn mt wide','runs')):'';
 return timing(t)+nextWindow(t)+combo+yearPanel(c)+(o.pre?"":cuesSummary(c))+report+notes+(o.pre?'':moments(c))+equipmentPanel(c)+duelPanel(c)+(D.study.tests[c.id]?.length?fold(tr('이전 모형의 조작 비교','旧モデルの操作比較'),controlStudy(c)):'')+preview+box(tr('출격 순서와 장비','生産順と装備'),order)+trace+waves(t)+act('copy',icon('copy')+tr('편성·조작 복사','編成と手順をコピー'),'btn wide')+'<div id="personal">'+resultLog(c)+'</div>'+original(t)
}
function baseline(t){
 if(t.done)return timing(t)+nextWindow(t)+waves(t)+box(tr('목표 달성','達成済み'),'<p>'+tr('현재 원시트 기록이 제안한 덱 수 이하로 갱신되었습니다.','原表の記録が候補の枠数以下になりました。')+'</p>')+original(t);
 if(D.year.front[t[0]])return timing(t)+nextWindow(t)+pairedStatus(t)+waves(t)+original(t);
 const s=D.S[t[0]];return timing(t)+nextWindow(t)+closePanel(t)+coverage(t[0])+(D.near[t[0]]?'<h3>'+tr('기존 고정 시험 편성','従来の固定試験')+'</h3>':'')+decks(t,t[28].join(','))+box(tr('이전 모형 고정 시험','旧モデル固定試験'),`<div class="row"><span>${tr('모의 승률','模擬勝率')}</span>${stat(t[15],120)}</div><p class="mt">${esc(en?translateOld(t,26):t[26])}<br>${esc(en?translateOld(t,27):t[27])}</p>`)+box(tr('시험 내역','試験内容'),table([tr('조건','条件'),tr('결과','結果')],[[tr('적 성 직격','敵城攻撃'),frac(t[16],120)],[tr('적 성 최저 HP','敵城最低HP'),frac(t[17],t[18])],[tr('시간 초과','時間切れ'),fmt(t[19])],[tr('전면 교체 시험','全員変更'),stat(t[22],t[21])],[tr('추가 탐색','追加探索'),stat(s[1],s[0])]])+`<p class="sub mt">${tr('고정 시험에서 승리가 없더라도 다른 조작까지 실패한다는 뜻은 아닙니다.','固定試験が0勝でも他の操作で勝てる可能性があります。')}</p>`)+waves(t)+original(t)
}
function compare(t,c){
 let o=c.r[0],rows=grouped[c.k];
 if(o.pre)return pairPanel(c)+percentBox(o)+compareRows(c);
 return compareRows(c)+box(tr('같은 편성의 조건별 재시험','同じ編成の再試験'),`<p class="sub mb">${tr('각 조건별로 따로 집계했습니다. 표시된 승률은 해당 시험 표본에만 해당합니다.','各条件を独立に表示。勝率はそれぞれの試験内の値です。')}</p>`+c.r.map((r,i)=>`<details class="block mt"><summary>${i===0?tr('대표','代表')+' · ':r.alt?tr('후방 제외 · ','後方なし · '):tr('이전 모형 · ','旧モデル · ')}${r.tag===4?tr('시각 변경','時刻変更')+' · ':r.tag===5?tr('연속','連戦')+' · ':''}${sec(r.p[2])}　${stat(r.w,r.n)}</summary>${r.pre?'<b>'+tr('앞판','前半')+' '+stat(r.f,r.n)+'</b>'+rules(r.pre)+'<b>'+tr('뒷판','後半')+' '+stat(r.b,r.n)+'</b>':''}${rules(r.p)}<div class="sub mt">${r.g.map((n,i)=>['0F','±6F','±15F'][i]+' '+pc(n,r.n/3)).join(' · ')}</div>${r.x?`<p class="sub">${r.pre&&!r.w?tr('뒷판','後半'):tr('승리 예시','勝利例')} · seed ${r.x[0]} · ${tr('첫 생산','初生産')} ${sec(r.x[4])} · ${tr('종료','終了')} ${sec(r.x[2])}</p>`:''}</details>`).join(''))+
 (o.pre?box(tr('이전 모형 · 연속 성공 사례','旧モデル · 連勝例'),D.pairs.filter(z=>z[1].split(' ')[0]===c.k).map(([p,q,f,b,w,n])=>`<details class="block mt"><summary>${names(q.split(' ')[1])} · ${stat(+w,+n)}</summary>${tr('앞판','前半')} ${stat(+f,+n)} · ${tr('뒷판','後半')} ${stat(+b,+n)}<p>${names(p.split(' ')[1])}</p>${rules(asPlan(p))}<p class="mt">${names(q.split(' ')[1])}</p>${rules(asPlan(q))}</details>`).join('')||'—'):'')+
 box(`${tr('같은 스테이지의 편성','編成一覧')} · ${rows.length}`,`<div class="boxlist">${rows.map(u=>{let a=u.r[0];return act('deck',`<div class="row">${statusTag(u)}<span>${stat(a.w,a.n)}</span></div><div class="mt">${items(ids(a.p[0]))}</div><div class="sub mt">${qual(u)===1?tr('뒷판 ','後半 ')+stat(a.b,a.n):''} ${tr('탐색','探索')} ${stat(...u.scans)}</div>`,'deckbtn '+(c.id===u.id?'on':''),u.id)}).join('')}</div>`)
}
function asPlan(p){let a=p.split(' ');return [a[1],...a.slice(2).map(Number)]}
function scenario(row,open=false){
 let [s,m,t,o,e,w,n,src,code,seed,end,hit,first,kills,count,hp,by,source]=row;
 let label=src===10?tr('1월 고정 시험','1月の固定試験','Jan fixed trials'):src===11?tr('탐색만 성공','探索のみ'):src===8?tr('후방 제외 · 탐색','後方なし・探索'):src===9?tr('후방 제외 · 재시험','後方なし・再試験'):src===7?tr('12월 모형','12月版','December model'):src===5?tr('12월 29일 탐색','12月29日探索'):src===6?tr('12월 29일 고정 시험','12月29日固定試験'):[tr('이전 탐색','探索'),tr('구형 모형','旧モデル'),tr('신규 탐색','追加探索'),source,tr('시각 비교','時刻比較')][src];
 return `<details class="deckbtn" ${open?'open':''}><summary><div class="row"><b>${sec(t)} · ${esc(cond(code))}</b><span>${pc(w,n)}</span></div><div class="row smallline mt"><span>${esc(label||'—')} · ${w===1?tr('1승','1勝')+' · ':''}seed ${seed}</span><span class="digit">${frac(w,n)}</span></div></summary><div class="mt"><b>${names(s)}</b>${rules([s,m,t,o,e].concat(src>=5?row.slice(17):[]))}<div class="block mt">${tr('승리 예시','勝利例')} · ${tr('첫 생산','初生産')} ${sec(first)} → ${tr('성 직격','城攻撃')} ${sec(hit)} → ${tr('승리','勝利')} ${sec(end)}<br>${tr('처치','撃破')} ${kills} · ${tr('생산','生産')} ${count} (${esc(by)}) · ${tr('아군 성','自城')} ${fmt(hp)}</div><small>${tr('조작','操作')} ${m} · ${tr('조건','条件')} ${code}</small></div></details>`
}
let loads={};
function fetchPart(n){
 if(D.parts[n])return Promise.resolve();
 if(loads[n])return loads[n];return loads[n]=new Promise((ok,fail)=>{const s=document.createElement('script');s.src=`data/run${n}.js?v=20270102b`;s.onload=()=>D.parts[n]?ok():fail();s.onerror=()=>{delete loads[n];fail()};document.head.appendChild(s)})
}
async function archive(c){
 try{
  if(!cache[c.id]){
   await Promise.all(c.files.map(fetchPart));
   const chunks=c.files.map(i=>D.parts[i][c.id]);cache[c.id]=[chunks.flatMap(a=>a[0]),chunks.flatMap(a=>a[1])];
  }
  if(active!==c||view!=='runs'||!$('archive'))return;
  let tabs=[...(c.r[0].w||D.year.examples[c.id]?[["kit",tr('수정 모형','修正後')]]:[]),...(D.alt.results[c.id]?.size?[["alt",tr('후방 제외','後方なし')]]:[]),['all',tr('전체','すべて')],['one',tr('단 1승','1勝のみ')],['new',tr('신규','追加')],['legacy',tr('구형 모형','旧モデル')]];
  if(D.focus[c.id])tabs.push(['grid',tr('시각 비교','時刻比較')]);if(c.old)tabs.push(['prior',tr('이전 HTML','旧HTML')]);
  $('archive').innerHTML=seg('vmode',tabs,vmode)+`<div class="sgrid mt">${select('vsort',tr('조건 정렬','並べ替え'),[['wins',tr('승수순','勝利数')],['rare',tr('낮은 승률순','低勝率')],['n',tr('시행 수순','試行数')],['t',tr('시작 시각순','開始順')],['rate',tr('높은 승률순','高勝率')]],vsort)}<div class="search" style="height:40px"><input id="vquery" type="search" inputmode="numeric" placeholder="${tr('프레임·시드','フレーム・seed')}" value="${esc(vquery)}"></div></div><div id="vrows"></div>`;variantRows()
 }catch{if($('archive'))$('archive').innerHTML=act('view',tr('연결 확인 후 다시 불러오기','再読み込み'),'btn','runs')}
}
function variantRows(){
 const c=active;let rows=cache[c.id][vmode==='prior'?1:0].filter(a=>(vmode==='alt'?[8,9].includes(a[7]):vmode==='kit'?[10,11].includes(a[7]):vmode==='one'?a[5]===1:vmode==='legacy'?a[7]===1:vmode==='new'?[2,5,6,7,10,11].includes(a[7]):vmode==='grid'?a[7]===4:true)&&(!vquery||[a[2],a[9],a[12]].some(n=>String(n).includes(vquery))));
 rows.sort((a,b)=>vsort==='wins'?b[5]-a[5]||b[6]-a[6]:vsort==='rare'?a[5]/a[6]-b[5]/b[6]:vsort==='n'?b[6]-a[6]:vsort==='rate'?b[5]/b[6]-a[5]/a[6]:a[2]-b[2]);
 $('vrows').innerHTML=`<div class="sub mt mb">${fmt(rows.length)}${tr('개 조건 · 눌러서 조작과 승리 예시 보기','条件 · タップで操作と勝利例')}</div><div class="boxlist">${rows.slice(0,vlimit).map(a=>scenario(a)).join('')}${rows.length>vlimit?act('vmore',tr('더 보기','もっと見る')+' '+icon('down'),'btn wide'):''}</div>`
}
function archivePanel(c){
 if(c.r[0].pre)return pairPanel(c)+pairedStatus(R[c.k]);
 if(!c.nv)return priorResult(c);
 return '<p class="caution">'+tr('수정 모형과 후방 제외 실험을 구분했습니다. 그 밖의 승리는 이전 모형의 기록입니다.','修正後・後方なし試験の表示がない勝利は旧試験です。')+'</p>'+coverage(c.k)+box(tr('승리가 한 번이라도 있었던 조건','1勝以上の条件'),`<div class="smallline">${fmt(c.nv)}${tr('개 조건 중 1승만 기록한 조건','条件のうち1勝のみ')} ${fmt(c.rare)}</div><p class="note mt">${tr('시행 수에는 해당 조건의 패배도 포함됩니다. 탐색과 재시험은 별도 집계하며, 1/1은 한 판만 시험한 결과입니다.','分母には同じ条件の失敗を含みます。再試験とは別集計です。1/1は1試行です。')}</p>${c.r[0].pre?`<div class="notice mt">${tr('여기서는 뒷판 한 판만 집계합니다. 연속 성공은 편성 비교에서 확인하세요.','ここは後半のみです。連勝は編成比較で確認できます。')}</div>`:''}<div class="mt">${table([tr('같은 덱 전체 탐색','同編成の全探索'),tr('승률','勝率'),tr('승리 / 시행','勝利 / 試行')],Object.entries(c.st).map(([i,[w,n]])=>[[tr('이전','過去'),tr('구형 모형','旧モデル'),tr('신규','追加')][+i],pc(w,n),frac(w,n)]))}</div>`)+`<div class="dialogbox" id="archive">${tr('불러오는 중…','読み込み中…')}</div>`
}
function shell(title,body,meta='',tabs='',extra=''){
 const pop=$('pop');
 discardFilm();stopClock();pop.classList.remove('wider','dual');pop.classList.toggle('filmMode',view==='replay');if(view!=='replay')replay=null;
 $('inside').innerHTML=`<div class="dhead"><div class="dtitle"><div class="grow">${meta?`<div class="meta">${meta}</div>`:''}<h2 id="popTitle">${title}</h2></div>${extra}${ico('close','x',tr('닫기','閉じる'))}</div>${tabs}</div><div class="din">${body}</div>`;
 if(!pop.open){pop.showModal();try{history.pushState({ngc:true},'',location.href);modalOpen=true}catch{modalOpen=false}}
 pop.scrollTop=0;
}
function detail(id,tab='guide',choice=0,play=false){
 if(D.C[id]?.done){id=D.C[id].k;tab='guide'}
 const c=D.C[id]||null,t=R[c?.k||id];if(!t)return;dialogId=id;active=c;view=c||tab==='atlas'?tab:'guide';
 recent=[id,...recent.filter(q=>q!==id)].slice(0,50);save('recent',recent);
 let tabs=c?seg('view',[['guide',tr('공략','攻略')],...(replayChoices(c).length?[['replay',tr('재생','再生')]]:[]),['atlas',tr('상성','相性')],['compare',tr('덱 비교','編成比較')],['tests',tr('타이밍','タイミング')],['runs',tr('시나리오','シナリオ')]],view):seg('view',[['guide',tr('기록','記録')],['atlas',tr('상성','相性')]],view);
 let body=view==='atlas'?atlasPanel(t,c):!c?baseline(t):view==='guide'?fixed(t,c):view==='replay'?practicePanel(c,choice):view==='tests'?percentBox(c.r[0])+equipmentPanel(c)+(D.focus[c.id]?fold(tr('이전 모형의 타이밍','旧モデルのタイミング'),stratGrid(c)):'')+stressBox(c)+tests(t,c):view==='compare'?compare(t,c):archivePanel(c);
 const study={'真レ-160-1':'manual','真レ-202-1':'long','真レ-180-1':'book','塔-170-0':'second','真レ-43-1':'hill','真レ-135-2':'gravity','真レ-88-1':'porch'}[t[0]];
 if(study&&view==='guide'&&t[6]>(study==='book'?2:1))body='<a class="btn" href="frontier.html#'+study+'">'+tr('추가 공략 분석 · 조작표','追加検証・操作表','Strategy tests and timing')+' ↗</a>'+body;
 shell(stage(t)+' '+crown(t),body,cat(t)+' · '+map(t),tabs,star(id));
 if(view==='tests'&&$('frame'))frameLabel(+$('frame').value);
 if(view==='runs'&&c.nv&&!c.r[0].pre)archive(c);if(view==='replay'){paintClock();openBattle(replay,play)}
}
function syncPanel(){
 let s=['kr','ja'].map(l=>{let [kind,tm]=timeStatus[l],v=String(ds[l].ver);
 return box(`${l==='kr'?tr('한판','韓国版'):tr('일판','日本版')} · v${+v.slice(0,2)}.${+v.slice(2,4)}.${+v.slice(4)}`,`<p>${manual[l]?tr('가져온 일정 포함 · ','追加日程あり · '):''}${kind==='live'?tr('온라인 확인','オンライン取得'):kind==='cache'?tr('저장된 일정','キャッシュ'):tr('내장 일정','内蔵日程')} · ${tm?now.clock(tm).show:'2026.12.29'}</p><div class="flex mt wrapline">${link('https://github.com/JarJarBlink/BE/blob/main/'+l+'_sale.tsv',tr('일정 원본','日程データ'))}${link('https://github.com/JarJarBlink/JDB/blob/main/static/data/'+l+'/DataLocal/Map_option.csv',tr('왕관 해금','王冠解放'))}</div>`)});
 view='sync';shell(tr('일정 관리','日程設定'),s.join('')+`<div class="note">${tr('접속할 때 최신 일정을 확인하고, 연결이 안 되면 마지막 저장본을 씁니다. 지난 행사는 자동으로 제외합니다. 계정 진행도·도전 횟수·지도 보유 여부는 알 수 없습니다.','起動時に確認し、オフライン時は保存版を使用します。期間終了で自動的に除外します。個人の進行・挑戦回数・地図は確認できません。')}</div>`+act('reload',icon('reset')+(busy?tr('확인 중…','確認中…'):tr('최신 일정 확인','日程を更新')),'btn main')+fold(tr('이전 일정 파일 가져오기','旧日程の読み込み'),`<p class="sub">${tr('기존 KR·JP JSON 형식의 추가 일정을 이번 세션에만 반영합니다.','KR・JP 形式の追加日程をこのセッションに反映します。')}</p><input id="import" type="file" accept=".json" class="mt"><p id="importmsg"></p>`))
}
function info(){
 view='info';
 const m=D.metrics;
 shell(tr('검증 기준과 출처','検証条件・出典'),yearInfo()+kitInfo()+modelInfo()+box(tr('기캐플 기록 781건','無課金の記録781件'),`<p>${tr('콜라보를 제외하고 공략 링크가 있는 2덱 이상 기록을 비교합니다. 분석 대상은 12월 21일 시트에서 골랐고 목표 달성 여부와 현재 덱은 접속 때 다시 확인합니다. 이 페이지는 개인 모의전 자료입니다. 실기 인증이나 시트 갱신을 뜻하지 않습니다.','コラボを除き、攻略リンクのある2枠以上の記録を比較。12月21日版で対象を選び、達成状況と現編成を接続時に再確認します。実機記録ではありません。')}</p><p>${tr('추가 탐색','追加探索')} ${fmt(m.scan+D.study.scans[0])} · ${tr('고정 재시험','再試験')} ${fmt(m.tested)} · ${tr('별도 앞판','前半別集計')} ${fmt(m.front)} · ${tr('승리 조건','勝利条件')} ${fmt(m.archive)}</p>`,'prose')+
 box(tr('이전 판의 탐색 방식','以前の探索方法'),`<p>${tr('연속판 4건을 분리하고 777건에서 속성별 화력, 비용 대비 체력, 방해 능력, 초동 속도, 재생산을 각각 평가했습니다. 이 점수는 시험 순서만 결정하며 승률에 더하지 않습니다.','連戦4件を分け、777件で属性別火力・耐久効率・妨害・初動・再生産を評価。順位は探索にのみ使用し、勝率に加算しません。')}</p><p>${tr('스테이지별 중복 제거 편성','ステージ別の異なる編成')} ${fmt(m.distinct)} · ${tr('별도 앞판 탐색','前半の追加探索')} ${fmt(m.frontSearch)} · ${tr('시각 비교','時刻比較')} ${fmt(m.grid)}</p><p>${tr('미승 단서는 이번 탐색에서 적 성 체력을 55% 이하로 줄였지만 승리 이력이 없는 스테이지입니다. 시각 비교와 재시험은 별도 표본입니다.','惜敗は敵城の残りHPが55%以下で勝利未確認のステージ。時刻比較と再試験は別の集計です。')}</p>`,'prose')+
 box(tr('모의 승률 읽는 법','模擬勝率の読み方'),`<p>${tr('각 편성의 대표 조작을 고정하고 기준, 첫 입력 ±6F, ±15F를 같은 횟수씩 시험했습니다. 입력 오차 조건에서는 재생산과 다음 입력도 지연됩니다. 연속판은 앞뒤 모두 이긴 횟수만 셉니다.','基準・初回±6F・±15Fを同じ回数ずつ試験。誤差条件では再生産と次の操作にも遅れが入ります。連戦は両方に勝った回数です。')}</p><p>${tr('승률은 이 모형에서의 승리 수 ÷ 시험 수입니다. 서로 다른 설정과 탐색 표본을 합쳐 대표 승률을 만들지 않습니다. 대표 편성은 장기 재시험과 기존 지정안을 우선하며 추가 후보는 시험 결과로 선택했으므로 실제보다 높게 보일 수 있습니다.','勝率はモデル内の勝利数÷試行数。異なる条件は合算せず、長期試験と指定案を優先。探索で選んだ案は過大評価の可能性があります。')}</p><p>${tr('탐색은 편성·조작·시각·장비·난수·조건이 같은 중복 결과를 제거했습니다. 구형 모형에서 동일 입력의 승패가 갈린 120건은 양쪽 결과를 보존했습니다. 이전 HTML 보기는 원래 분류를 유지해 별도로 표시합니다.','探索は同じ入力と乱数の重複を削除。旧モデルで勝敗が分かれた120件は両結果を保存。旧HTMLの集計は別枠です。')}</p>`,'prose')+
 box(tr('가정과 한계','仮定と限界'),`<p>${tr('초당 30F, 도령, 초당 250.5원, 지갑 16,500원, 아군 성 236,000을 기준으로 합니다. 고정 재시험은 1,000초에서 종료하며 시간 초과도 분모에 포함합니다. 스냥이퍼 주기, 폭파, 성 판정, 출격 제한, 히트백, 파동·좀비·보호막과 장비는 근사치입니다.','30F/秒、ネコボン、毎秒250.5円、財布16,500円、自城236,000を想定。再試験は1,000秒で打ち切り。スニャイパー、爆波、城、制限、KB、波動、ゾンビなどは近似です。')}</p><p>${tr('기존 덱의 단순 자동 생산 대조는 780건 중 155건에서만 이겼습니다. 승률이 낮거나 0이어도 수동 플레이 가능성을 배제할 수 없습니다.','元の編成の自動生産は780件中155件で勝利。0勝でも手動での可能性は残ります。')}</p>`,'prose')+
 `<div class="flex wrapline">${link('https://docs.google.com/spreadsheets/d/12bhVk1tfC9N-U2eU9xie-XoW2gw85acQAukR-W2k3KY/edit#gid=1195951288&range=B4:B8',tr('원시트 규칙','シート規則'))}${link('https://jarjarblink.github.io/JDB/','JDB')}${link('https://battlecats-db.com/stage/','にゃんこ大戦争DB')}${link('https://github.com/noobechan/ngc/tree/main/research',tr('재현 자료','再現資料'))}${act('sync',tr('일정 출처','日程の出典'))}</div>`)
}


function dismiss(){discardFilm();stopClock();
 const pop=$('pop');if(pop.open)pop.close();if(modalOpen){modalOpen=false;if(history.state?.ngc)history.back()}
}
function filterModal(){view='filter';shell(tr('조건 검색','絞り込み'),filters()+act('close',`${fmt(result.length)}${tr('개 결과 보기','件を表示')}`,'btn main wide','','id="apply"'))}
function toast(msg){const el=$('toast');($('pop').open?$('pop'):document.body).appendChild(el);el.textContent=msg;el.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('on'),2200)}
async function reload(auto=false){
 if(busy)return;busy=true;
 let count=0;if(view==='sync'&&$('pop').open)syncPanel();
 await Promise.all(['kr','ja'].map(async reg=>{
 try{let q=await now.update(reg);
 if(q.ver<D.cal.ver[reg])throw Error();
 ds[reg]=now.compile(q);ds[reg].manual=manual[reg]||[];save('events.'+reg,q);timeStatus[reg]=['live',q.when];count++
 }catch{if(timeStatus[reg][0]==='live')timeStatus[reg][0]='cache'}
 }));
 busy=false;today();paintStatus();if(state.reg||isCal()||!auto)render(false);
 if(view==='sync'&&$('pop').open)syncPanel();
 if(!auto)toast(count===2?tr('양쪽 일정을 확인했습니다','両方を更新しました'):tr('연결되지 않은 판은 저장본을 사용합니다','未接続の地域は保存版を使用'))
}
function reset(){precision='';calendarView='now';state={...state,...prefs(),reg:'',q:'',sort:'rate'};refresh();if($('pop').open&&view==='filter')filterModal()}
function topPage(p,clear=false){
 precision='';calendarView='now';
 if($('pop').open)dismiss();
 if(clear)state={...state,...prefs(),reg:'',q:'',sort:'rate'};
 state.page=p;state.outcome='';state.perDeck=false;state.sort=isRec()?'original':'rate';refresh();window.scrollTo(0,0)
}
async function copyPlan(){
 if(!active)return;let c=active,t=R[c.k],a=c.r[0];
 let plain=[stage(t)+stageNumber(t),map(t),tr('기존','元')+' · '+(jp||en?t[10].map((u,i)=>u===-1?t[9][i]:unit(u)):t[9]).join(' / '),tr('목표','候補')+' · '+names(a.p[0]),tr('모의 승률','模擬勝率')+' '+pc(a.w,a.n)+' ('+frac(a.w,a.n)+')',...(a.pre?[tr('앞판','前半')+' '+names(a.pre[0]),...setup(a.pre).map(v=>v.join(' · ')),tr('뒷판','後半')]:[]),...setup(a.p).map(v=>v.join(' · ')),t[13]].join('\n');
 let unescape=document.createElement('textarea');unescape.innerHTML=plain;plain=unescape.value;try{await navigator.clipboard.writeText(plain);toast(tr('복사했습니다','コピーしました'))}catch{shell(tr('편성·조작 복사','編成・手順をコピー'),`<textarea rows="14" readonly id="copyText">${esc(plain)}</textarea>`);$('copyText').select()}
}
document.addEventListener('click',e=>{
 let q=e.target.closest('[data-act]'),el=e.target.closest('[data-card]');
 if(!q){if(el&&!getSelection()?.toString())detail(el.dataset.card);else if(e.target.dataset.clock!=null)frameLabel(+e.target.dataset.clock);else if(e.target===$('pop'))dismiss();return}
 let a=q.dataset.act,v=q.dataset.v;
 switch(a){
 case 'density':compactList=!compactList;render(false);break;
 case 'gridPoint':chooseCell(v);break;
 case 'practice':{const c=D.C[v],i=state.outcome==='control'?replayChoices(c).findIndex(o=>D.study.twins[o.x[0]]):0;watch(c,Math.max(0,i));break}
 case 'scene':opts[v]=!opts[v];q.setAttribute('aria-pressed',opts[v]);drawBattle(replay,true);break;
 case 'expand':{const x=$('pop').classList.toggle('wider');q.setAttribute('aria-pressed',x);q.textContent=x?tr('기본 크기','元のサイズ'):tr('크게 보기','拡大表示');$('screens').scrollIntoView({block:'center'});break}
 case 'otherTwin':toggleTwin(replay,true);break;
 case 'twoViews':toggleTwin(replay);break;
 case 'altPlay':{const c=D.C[v];watch(c,replayChoices(c).findIndex(e=>e.o.alt));break}
 case 'round':detail(active.id,'replay',+v,false);break;
 case 'measured':measuredPanel();break;
 case 'refpick':measuredPanel(v);break;
 case 'refplay':referencePlay(v);break;
 case 'align':case 'nudge':case 'unlinkFilm':alignRecording(a,v);break;
 case 'contact':seekEvent(+v);break;
 case 'choice':watch(active,+v);break;
 case 'suggest':changeAtlas('fighter',v);break;
 case 'moment':watch(active);seekTo(Math.max(0,+v-30));break;
 case 'retryScene':openBattle(replay);break;
 case 'precision':precision=v;render();break;
 case 'calendarView':calendarView=v;state.outcome='';render();break;
 case 'ics':calendarFile(v);break;
 case 'log':logPlay(+v);break;
 case 'runClock':case 'step':case 'seek':case 'rewind':case 'nextCue':case 'prevCue':handleDrill(a,v);break;
 case 'home':topPage('candidates',true);break;
 case 'page':topPage(v);break;
 case 'theme':{let h=document.documentElement.dataset;h.theme=h.theme==='dark'?'light':'dark';try{localStorage.setItem('ngc.theme',h.theme)}catch{}document.querySelector('meta[name="theme-color"]').content=h.theme==='dark'?'#0a0c10':'#f5f6f8';nav();break}
 case 'lang':locale=v;jp=v==='ja';en=v==='en';save('locale',v);save('jp',jp);refresh();break;
 case 'reg':state.reg=v;tools();render();window.scrollTo(0,0);break;
 case 'filter':filterModal();break;
 case 'clear':reset();break;
 case 'group':state.perDeck=!state.perDeck;tools();render();break;
 case 'outcome':state.outcome=v;render();break;
 case 'detail':case 'deck':detail(v);break;
 case 'more':{let from=nmax;nmax+=24;append(from);break}
 case 'star':{
 let on=!bookmarks.has(v);on?bookmarks.add(v):bookmarks.delete(v);
 let persisted=save('stars',[...bookmarks]);
 document.querySelectorAll('[data-act=star]').forEach(b=>{if(b.dataset.v===v)b.outerHTML=star(v)});
 if(isSaved())render(false);
 toast(!persisted?tr('이번 세션에서만 저장됩니다','このセッションのみ保存'):on?tr('보관함에 저장했습니다','保存しました'):tr('보관함에서 뺐습니다','保存を解除しました'));break}
 case 'close':dismiss();break;
 case 'view':vlimit=16;vmode=active?.r[0].w?'kit':'all';vquery='';vsort='wins';detail(dialogId,v);break;
 case 'vmode':vmode=v;vlimit=16;vquery='';archive(active);break;
 case 'vmore':vlimit+=24;variantRows();break;
 case 'up':window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});break;
 case 'sheet':sheetDialog();break;
 case 'checkSheet':syncSheet();break;
 case 'sync':syncPanel();break;
 case 'reload':reload();break;
 case 'info':info();break;
 case 'licenses':shell(tr('라이선스','ライセンス'),box('NGC · Nogacha',`<p>にゃんこ大戦争 © PONOS Corp.</p><p>JDB · Exodia JAR / Nogacha · noobechan</p>`)+box('NanumSquareRound · NAVER',`<div style="white-space:pre-wrap">${esc(D.lic)}</div>`));break;
 case 'copy':copyPlan();break
 }
});
document.addEventListener('change',async e=>{
 let t=e.target,k=t.dataset.field;
 if(t.id==='localClip'){attachRecording(t.files?.[0]);return}
 if(k==='opponent'||k==='fighter'){changeAtlas(k,t.value);return}
 if(k==='speed'){rate=+t.value;return}
 if(k==='replayPick'){watch(active,+t.value);return}
 if(k==='vsort'){vsort=t.value;vlimit=16;variantRows();return}
 if(k){state[k]=t.type==='checkbox'?t.checked:t.value;if(k!=='sort'&&t.tagName==='INPUT')document.querySelectorAll('[data-field="'+k+'"]').forEach(el=>el.checked=t.checked);if(k!=='sort'&&t.tagName!=='INPUT')document.querySelectorAll('[data-field="'+k+'"]').forEach(el=>el.value=t.value);const mob=document.querySelector('[data-act=filter]');if(mob)mob.innerHTML=icon('filter')+tr('필터','条件')+(filterCount()?' '+filterCount():'');render();if($('apply'))$('apply').textContent=fmt(result.length)+tr('개 결과 보기','件を表示')}
 if(t.id==='import'){
 try{
  if(t.files[0].size>1e6)throw Error();let v=JSON.parse(await t.files[0].text()),parsed={};
  for(const reg of ['kr','ja']){let val=v[reg==='kr'?'KR':'JP']??[];if(!Array.isArray(val)||val.some(x=>!x||!(x.id||x.map)||!(Date.parse(x.start)<Date.parse(x.end))))throw Error();parsed[reg]=val}
  if(!parsed.kr.length&&!parsed.ja.length)throw Error();manual=parsed;for(const reg in manual)ds[reg].manual=manual[reg];today();render();syncPanel()
 }catch{$('importmsg').textContent=tr('일정 형식을 확인해 주세요.','日程の形式を確認してください。')}
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='scrub'){seekTo(+e.target.value);return}
 if(e.target.id==='query'){state.q=e.target.value;render();if(window.scrollY>150)window.scrollTo(0,0)}
 if(e.target.id==='frame')frameLabel(+e.target.value);
 if(e.target.id==='vquery'){vquery=e.target.value.trim();vlimit=16;variantRows()}
});
window.addEventListener('keydown',e=>{if(e.key==='/'&&!$('pop').open&&e.target!==$('query')){e.preventDefault();$('query').focus()}});
window.addEventListener('scroll',()=>{$('toTop').hidden=window.scrollY<550},{passive:true});
$('pop').addEventListener('cancel',e=>{e.preventDefault();dismiss()});
window.addEventListener('popstate',()=>{discardFilm();stopClock();if($('pop').open)$('pop').close();modalOpen=false});
function tick(){if(clock.stamp===now.clock().stamp)return;today();paintStatus();if(isCal()||state.reg)render(false)}
setInterval(tick,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick();else if(replay?.live)setLive(false)});
today();refresh();$('loader').hidden=true;$('bodygrid').hidden=false;
if(navigator.onLine!==false){syncSheet();reload(true)}
window.addEventListener('online',()=>{syncSheet();reload(true)});
window.addEventListener('pageshow',e=>{if(e.persisted&&navigator.onLine!==false)syncSheet()});
setInterval(()=>{if(!document.hidden&&navigator.onLine!==false)reload(true)},1800000);

