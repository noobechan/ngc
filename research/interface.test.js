const fs=require('fs'), vm=require('vm'),A=require('assert');
const html=fs.readFileSync(require('path').join(__dirname,'../ngc.html'),'utf8'),els={},e=()=>({setAttribute(k,v){this[k]=v},addEventListener(){},value:0,hidden:false,open:false,style:{},src:'logo',appendChild(){},querySelector(){return this},querySelectorAll(){return []},showModal(){this.open=true},close(){this.open=false},insertAdjacentHTML(p,s){this.innerHTML+=s},classList:{toggle(){},add(){},remove(){}}});
const ct=vm.createContext({console,Date,Intl,setInterval:()=>0,setTimeout,clearTimeout,document:{getElementById:id=>id==='frame'&&!(els.inside?.innerHTML||'').includes('id="frame"')?null:(els[id]??=e()),documentElement:{dataset:{}},querySelectorAll:()=>[],addEventListener(){}},matchMedia:()=>({matches:false}),window:{addEventListener(){},scrollTo(){}},location:{href:'http://localhost/'},history:{pushState(){}},navigator:{onLine:false,language:'ko-KR'},localStorage:{getItem(){return null},setItem(){}}});
for(let s of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(s[1],ct);
let run=s=>vm.runInContext(s,ct);
console.log(run('[result.length,all.length,pc(1,30000),D.T.length]'))
A(run('result.every(z=>!z.c.r[0].holdout&&!z.c.done&&z.c.r[0].w)'));
run('state.outcome="all";render()');A.equal(run('result.length'),52);
run('state.outcome="held";state.perDeck=true;render()');A(run('result.every(z=>z.c.r[0].holdout&&!z.c.done)'));A(run('result.some(z=>z.id==="真レ-43-1|19")'));
run('reset()');A.equal(run('D.T.length'),781);A.equal(run('pc(1,30000)'),'0.003333%')
run('state.outcome="solo";render()');console.log(run('result.map(z=>z.id)'))
A(run('result.every(z=>z.c.r[0].w===1&&!z.c.done)'));
run('sheetDialog()');A(els.inside.innerHTML.includes('달성')); run('dismiss()');
run('reset();state.q="각무";render()');A(run('result.length')>0);
run('reset();state.reg="kr";render()');console.log('kr',run('result.length'))
run('state.reg="ja";render()');console.log('jp',run('result.length'));run('reset();state.page="calendar";render()');A(run('result.length')>400);
run('state.page="records";render()');A.equal(run('result.length'),781);
run('for(let t of D.T)if(!grouped[t[0]])baseline(t);for(let c of all){const t=R[c.k];fixed(t,c);tests(t,c);archivePanel(c);const ch=c.files.map(i=>D.parts[i][c.id]);if(ch.flatMap(a=>a[0]).length!==c.nv)throw Error(c.id);if(!c.r[0].n)throw Error("missing");for(let [v,old]of ch){for(let row of [...v,...old])if(!(row[5]>0&&row[6]>=row[5]))throw Error("bad numerator")}}');
run('for(let k in grouped){let c=grouped[k][0];compare(R[k],c);detail(c.id);detail(c.id,"tests");}');console.log('PASS')
for(const lang of [false,true,"en"]){
 run('en='+(lang==='en')+';jp='+(lang===true)+';reset();topPage("candidates");state.outcome="fresh";state.perDeck=true;render();');
 A.equal(run('result.length'),run('all.filter(c=>!c.done&&!c.r[0].holdout&&c.fresh).length'));
 run('state.outcome="near";render()');A.equal(run('result.length'),68);
 run('reset();state.outcome="yes";state.perDeck=true;render()');
 A.equal(run('result.length'),run('all.filter(c=>!c.done&&!c.r[0].holdout&&c.r[0].w>0).length'));
 for(const p of ['','0','1','2']){
  run('precision='+JSON.stringify(p)+';state.outcome="all";state.perDeck=true;render();');
  A.equal(run('result.length'),235);A(run('result.every(z=>z.c.units.length<z.t[6])'));
  A(run('result.every(z=>{const [w,n]=sample(z.c);return w>=0&&w<=n&&(!z.c.r[0].pre||!precision||z.c.r[0].bg[+precision]<=n)})'));
  run('result.forEach(z=>matrixRow(z))');
 }
 run('reset();for(const c of all){const t=R[c.k];for(const r of replayChoices(c).keys()){const out=practicePanel(c,r);if(!out.includes("cmdRows"))throw Error("missing controls");paintClock()}duelPanel(c);stratGrid(c);if(c.r[0].w&&!replayChoices(c).length)throw Error("missing replay")}');
 run('detail("強襲-45-0|25","replay");if(active)throw Error("completed candidate");detail("真レ-13-1|25","replay");seekTo(1022)');
 A.equal(els.playclock.textContent,'00:34.07');A(run('replay.actions.length>0'));
 run('seekTo(1256)');A.equal(els.playclock.textContent,'00:41.87');
 run('topPage("calendar");calendarView="week";render()');
}
console.log('Both languages, deck filters, playback, timing, HP and scenario displays passed');
for(const lang of [false,true,"en"]){
 run('en='+(lang==='en')+';jp='+(lang===true)+';for(const t of D.T){const x=atlasPanel(t,grouped[t[0]]?.[0]);if(/NaN|undefined|Infinity/.test(x))throw Error("atlas "+t[0]+x.slice(0,130))}');
 run('for(const c of all){const s=fixed(R[c.k],c).replace(/<[^>]*>/g,"");if(/NaN|undefined|Infinity/.test(s))throw Error(c.id)}');
}
console.log('All stage matchup cards passed in both languages')
run('en=false;jp=false;reset();state.outcome="alt";render()');
A.equal(run('result.length'),1);
A.equal(run('result[0].id'),'真レ-178-1|210,554');
A(run('result.every(z=>!z.c.done&&D.alt.results[z.id].val.w>0)'));
run('detail("真レ-43-1|19")');
A(els.inside.innerHTML.includes('재검토')||els.inside.innerHTML.includes('검토 필요'));
A(els.inside.innerHTML.includes('950F')||els.inside.innerHTML.includes('1,500F'));A(els.inside.innerHTML.includes('3,000'));
run('detail("真レ-43-1|19","replay")');A(els.inside.innerHTML.includes('후방'));A(els.inside.innerHTML.includes('거리')||els.inside.innerHTML.includes('후방'));
run('info()'); A(els.inside.innerHTML.includes('273,000'));
console.log('PASS secondary route, disputed outcome, equipment, rear-hit timing and totals');
for(const lang of ['ko','ja','en']){
 run('en='+(lang==='en')+';jp='+(lang==='ja')+';measuredPanel()');
 A.equal((els.inside.innerHTML.match(/class="refCard /g)||[]).length,38);
 A.equal(run('referenceStats().won'),26);
 A.equal(run('referenceStats().repeat'),13);
 for(const filter of ['ok','rear','base','blocked']){
  run('measuredPanel("'+filter+'")');
  A.equal((els.inside.innerHTML.match(/class="refCard /g)||[]).length,run('Object.entries(D.year.audit.reference).filter(([k,r])=>auditState(k,r)===refFilter).length'));
 }
 for(const k of run('Object.keys(D.year.audit.reference)')){
  run('referencePlay('+JSON.stringify(k)+');seekTo(replay.end)');
  A.equal(run('replay.stageKey'),k);A.equal(run('replay.f'),run('replay.x[2]'));A(els.inside.innerHTML.includes('localVideo'));
  A(!/undefined|NaN|Infinity/.test(els.inside.innerHTML.replaceAll("Infinity Ridge","")),k);
 }
 run('dismiss()');
}
run('for(const c of all.filter(c=>c.r[0].pre&&c.r[0].w)){practicePanel(c,0);if(replay.stageKey!==c.r[0].first)throw Error(c.id);practicePanel(c,1);if(replay.stageKey!==c.k)throw Error(c.id)}');
run('filmSource="local";replay.f=30;replay.live=false');
const localFilm=els.localVideo||(els.localVideo=e());Object.assign(localFilm,{duration:10,currentTime:2,paused:true,pause(){this.paused=true}});
run('alignRecording("align");seekTo(90)');A.equal(localFilm.currentTime,4);
run('alignRecording("nudge",1)');A(Math.abs(localFilm.currentTime-4-1/30)<1e-6);
run('alignRecording("unlinkFilm");seekTo(0);filmSource=""');A(Math.abs(localFilm.currentTime-4-1/30)<1e-6);
console.log('PASS 38 reference replays × 3 languages, paired stage routing and recording sync');

run('reset();topPage("candidates");state.outcome="expanded";state.perDeck=true;render()');
A.equal(run('result.length'),15);A.equal(run('result.filter(z=>z.c.r[0].holdout).length'),2);
run('state.outcome="matched";render()');
A.equal(run('result.length'),run('all.filter(c=>!c.done&&!c.r[0].holdout&&D.cross[c.id].clean).length'));
A(run('result.every(z=>D.cross[z.id].clean)'));
run('detail("強襲-44-0|25")');A(els.inside.innerHTML.includes("BCU"));
console.log('PASS expanded lineups, matched wins and BCU data');
