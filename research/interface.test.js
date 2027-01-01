const fs=require('fs'), vm=require('vm'),A=require('assert');
const html=fs.readFileSync(require('path').join(__dirname,'../ngc.html'),'utf8'),els={},e=()=>({addEventListener(){},value:0,hidden:false,open:false,style:{},src:'logo',appendChild(){},querySelector(){return this},querySelectorAll(){return []},showModal(){this.open=true},close(){this.open=false},insertAdjacentHTML(p,s){this.innerHTML+=s},classList:{toggle(){},add(){},remove(){}}});
const ct=vm.createContext({console,Date,Intl,setInterval:()=>0,setTimeout,clearTimeout,document:{getElementById:id=>id==='frame'&&!(els.inside?.innerHTML||'').includes('id="frame"')?null:(els[id]??=e()),documentElement:{dataset:{}},querySelectorAll:()=>[],addEventListener(){}},matchMedia:()=>({matches:false}),window:{addEventListener(){},scrollTo(){}},location:{href:'http://localhost/'},history:{pushState(){}},navigator:{onLine:false,language:'ko-KR'},localStorage:{getItem(){return null},setItem(){}}});
for(let s of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(s[1],ct);
let run=s=>vm.runInContext(s,ct);
console.log(run('[result.length,all.length,pc(1,30000),D.T.length]'))
A(run('result.every(z=>!z.c.r[0].holdout&&!z.c.done&&z.c.r[0].w)'));
run('state.outcome="all";render()');A.equal(run('result.length'),47);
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
 run('state.outcome="near";render()');A.equal(run('result.length'),70);
 run('reset();state.outcome="yes";state.perDeck=true;render()');
 A.equal(run('result.length'),run('all.filter(c=>!c.done&&!c.r[0].holdout&&c.r[0].w>0).length'));
 for(const p of ['','0','1','2']){
  run('precision='+JSON.stringify(p)+';state.outcome="all";state.perDeck=true;render();');
  A.equal(run('result.length'),218);A(run('result.every(z=>z.c.units.length<z.t[6])'));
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
run('info()'); A(els.inside.innerHTML.includes('205,200'));
console.log('PASS secondary route, disputed outcome, equipment, rear-hit timing and totals');
