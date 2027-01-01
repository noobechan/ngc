'use strict';
const enWords={
 '레전드':'Stories of Legend','신레전드':'Uncanny Legends','레제로':'Zero Legends','강림':'Advent','각성 및 광란':'Awakening & Crazed','강습':'Gauntlets','탑':'Towers','초수':'Behemoths','기타':'Other',
 '진행 중':'Live','버전·왕관 미개방':'Version or crown locked','일정 미확인':'No confirmed event','계정별 습격':'Account-specific invasion',
 '물총포':'Waterblast','슬로우포':'Slow Beam','철벽포':'Iron Wall','캐논포':'Breakerblast','저주포':'Curseblast',
 '황수석 화산 Ⅳ':'Yellow Stone Volcano IV','왕비와 성자 전반':'Honey and the Saint · first stage','액운비래 초고난도':'Day of Judgment · first stage','기기계계 초고난도':'Overtechnology · first stage',
 '그대로':'Default','스냥이퍼 끔':'Sniper off','스냥이퍼 켬':'Sniper on','토대 효과 제거':'No foundation','포 발사 생략':'No cannon fire','폭파 비교군':'Blast control','성만 쳤을 때 폭파 없음':'No blast on a base alone','폭파 1F 전':'Blast −1F','폭파 1F 후':'Blast +1F',
 '빨간 적 엄강':'Strong vs Red','비용 감소 S':'Cost Down S','재생산 S':'Recharge S','비용 감소 20%':'Cost −20%','캐시백 S':'Cashback S',
 '미확인':'Unconfirmed','추정':'Estimated','체력':'HP','공격력':'Attack','정지':'Freeze'
};
const conditionEN={71:'Reference',72:'±6F + small delay',73:'±15F + delay',74:'Earliest spawns',75:'Latest spawns',76:'Reverse movement',77:'Allies −2%, foes +1%',78:'6–11F spawn delay',83:'196,000 base HP',84:'Sniper 315F',85:'Sniper 355F',89:'Dive 55F',90:'Dive 18F',91:'Wave 7F',92:'Wave 3F',93:'Spawn order',94:'Knockback +1F',95:'0.5s pause every 4s',96:'No blast on base alone',97:'Blast −1F',98:'Blast +1F',99:'Blast control'};
function english(s){
 const v=NGC.en.labels[s]??enWords[s];if(v!=null)return v;
 if(typeof s!=='string')return s;
 if(/^\d관$/.test(s))return 'Crown '+s[0];
 if(s.endsWith(' 피해 감소'))return 'Resist '+({'빨간 적':'Red','검은 적':'Black','메탈':'Metal','에이리언':'Alien','좀비':'Zombie','고대종':'Relic','떠있는 적':'Floating','악마':'Aku','천사':'Angel'}[s.slice(0,-6)]||'damage');
 return s
}
function enRule(m,z,a,b){
 const f=sec(z);
 return ({14:'Prioritize slot 1 until '+z+' deployed',15:'Slot 1 limit · '+z,25:'Slot 2 opens '+f+' after slot 1',31:'Deploy '+z+' × '+a+', then save for '+b,32:b+' from '+f,41:a+' from '+f,63:'Last slot '+f+' after home base hit',64:'Last slot after '+z+' kills',65:'Up to '+z+' from slot 1 before base contact',66:'Delay slot 1 by '+f+' before base contact',67:'Last slot '+f+' after base hit',68:'Prioritize last slot after '+z+' openers',69:'Last slot at '+z+' enemies',71:'Last slot after shock and first base hit + '+f,72:'Last slot after first bounty + '+f,73:'Last slot when the front reaches the final '+z+'%',74:'After '+z+' openers, save 6s before last slot recharges',75:'Delay openers by '+f+' before first base hit'})[m]
}
function translateOld(t,i){
 const fixed={'스냥이퍼 켬':'Sniper on','스냥이퍼 끔':'Sniper off','포 발사 없음':'No cannon fire','보정 없음':'No modifiers','가능한 순서로 반복':'Repeat affordable slots','첫 칸 재생산 자금 우선':'Save for slot 1','첫 칸 먼저 확보':'Start with slot 1'};
 return t[i].split(' · ').map(s=>{
  if(fixed[s])return fixed[s];
  if(s.endsWith(' 토대'))return english(s.slice(0,-3))+' foundation';
  if(i===26&&s.includes('·')&&s.includes('레전드 강화')){
   const units=s.split(' 레전드 강화')[0].split('·').map(n=>t[28].find(id=>D.U[id]?.[0]===n));
   return units.map(id=>D.en.units[id]?.[0]||'Unit').join(' + ')+' Legend Boost '+(s.includes(' S')?'S':'A')+' assumed'
  }
  if(i===26)for(let id of t[28]){
   const key=D.U[id]?.[0];if(key&&s.startsWith(key+' '))return D.en.units[id][0]+s.slice(key.length).replace('레전드 강화','Legend Boost').replace('신레 강화','Uncanny Boost').replace(' 가정',' assumed').replace('캐시백','Cashback').replace('재생산','Recharge').replace('비용 감소','Cost Down')
  }
  return s.replace('천사포 성 첫 타 후 ','Holy Blast after first base hit + ').replace('천둥포 시작 후 ','Thunderbolt at ').replace(/둘째 칸 (\d+)기 선행/,'Start with $1 from slot 2').replace(/첫 칸 (\d+)기 뒤 둘째 칸 확보/,'Reserve slot 2 after $1 from slot 1').replace('마지막 칸 ','Last slot · ').replace('둘째 칸 ','Slot 2 · ').replace('첫 칸 ','Slot 1 · ').replace('초부터','s onward').replace('초','s')
 }).join(' · ')
}
Object.assign(enWords,{'공격력 감소':'Weaken','느리게':'Slow','원편성 식별 보류':'Unidentified lineup','공격력 저하':'Weaken','덱 보기':'Lineups','승률 비교':'Rates'});
