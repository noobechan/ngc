'use strict';
// In-game style Battle Cats battlefield renderer. Reads exact model coordinates and renders stage palettes, castles, sprites, and combat effects.
const NGCField=(()=>{
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sin=Math.sin,cos=Math.cos;
 const spriteCache=new Map();
 function getSprite(pics,id){
  if(!pics||!pics[id]||typeof Image==='undefined')return null;
  let entry=spriteCache.get(id);
  if(!entry){
   const im=new Image();entry={im,ok:false};
   im.onload=()=>{entry.ok=true};
   im.src=pics[id];
   spriteCache.set(id,entry);
  }
  return entry.ok?entry.im:null;
 }
 function bgPalette(bg,fort){
  if(fort)return {sky:['#160824','#4a154b','#a32a5c'],hill:['#2c103b','#1f0b2c','#140720'],ground:['#54324e','#2c1931','#120a1a'],line:'#ff75b566',sun:'#ff5e8c',stars:true,mode:'aku'};
  const id=Number(bg)||0;
  if([12,13,14,19,20,34,35,60,61,62,63,64].includes(id))return {sky:['#060d24','#172a54','#384d7a'],hill:['#1c2a4d','#131e3a','#0b1329'],ground:['#39486b','#202b47','#0d1426'],line:'#88c8ff55',sun:'#c9e6ff',stars:true,mode:'cosmos'};
  if([4,5,9,10,27,28,45,46].includes(id))return {sky:['#3a1929','#a84432','#f09648'],hill:['#7a372c','#542420','#331516'],ground:['#9e6844','#69412b','#301d15'],line:'#ffd79688',sun:'#ffe194',stars:false,mode:'sunset'};
  if([36,37,38,39,40,41,42,43,44,100,101,102,103,104,105].includes(id))return {sky:['#193338','#3c6e68','#8cb59e'],hill:['#3a5c54','#27423e','#192e2c'],ground:['#7c876e','#4d5747','#272e26'],line:'#d4f0be66',sun:'#eef5cc',stars:false,mode:'relic'};
  if([15,16,17,18,29,30,31].includes(id))return {sky:['#0c1a30','#27395c','#585678'],hill:['#343959','#242945','#161b30'],ground:['#575f78','#323b52','#151b2b'],line:'#b8d4ff55',sun:'#ffe8bd',stars:true,mode:'night'};
  return {sky:['#3a8be0','#78bdf5','#cce9ff'],hill:['#68a862','#4c8a4b','#346939'],ground:['#c7b07c','#967d4f','#59462a'],line:'#fff3c499',sun:'#fff7cc',stars:false,mode:'day'};
 }
 function after(a,t){let l=0,h=a.length;while(l<h){const m=l+h>>1;if(a[m][0]<=t)l=m+1;else h=m}return l}
 function at(a,t){return a[Math.max(0,after(a,t)-1)]}
 function point(a,t){const i=after(a,t),q=a[i-1]||a[0],r=a[i];return (r&&r!==q?q[1]+(r[1]-q[1])*(t-q[0])/(r[0]-q[0]):q[1])/4}
 function prepare([length,hp,end,actors,fx,bank,passes,us,them,fort=0]){
  const by={},army=actors.map(([key,id,dir,from,to,mx,pos,states])=>by[key]={key,id,dir,from,to,mx,pos,states,hits:[],swings:[]});
  for(let a of fx){if(a[1]==='hit')by[a[3]]?.hits.push(a);if(a[1]==='swing')by[a[2]]?.swings.push(a)}
  const L=fort&&by[1]?point(by[1].pos,0):800,R=length-800,cam=[];let center=R;
  for(let t=0;t<=end+12;t+=12){
   let x=R,y=L;for(const q of army)if(q.id!==3599&&q.from<=t&&q.to>=t){
    let v=point(q.pos,t);if(q.dir===1)y=Math.max(y,v);else x=Math.min(x,v)
   }
   center=center*.54+.46*(x===R?y===L?(x+y)/2:y:Math.min(x,(x+y)/2+130));cam.push([t,center*4])
  }
  return {L,R,fort,hp,end,bank,fx,army,by,us,them,cam,passes}
 }
 function render(g,d,time,opt={}){
  const {jp=false,name=(i)=>String(i),role=()=>[1,200],focus=false,labels=true,ranges=true,select=0,cue='',bg=0,pics=null}=opt;
  const tr=(x,y)=>opt.en?(typeof english==='function'?english(x):x):jp?y:x,num=x=>Math.max(0,Math.round(x)).toLocaleString('en-US');
  const f=clamp(Math.floor(time),0,d.end),w=1024,h=576,red='#ff7b6b',mint='#4ee6c8',ink='#101a2b',white='#fff',gold='#ffd66e';
  const pal=bgPalette(bg,d.fort);
  const span=focus?Math.min(1140,d.R-d.L):d.R-d.L,start=clamp(point(d.cam,f)-span/2,d.L,d.R-span),scale=852/Math.max(1,span),X=x=>86+(x-start)*scale;
  const bank=f?at(d.bank,f):[0,0,236000,d.hp],fx=d.fx.slice(after(d.fx,f-24),after(d.fx,f));
  const list=d.army.filter(q=>!(d.fort&&q.key===1)&&q.from<=f&&q.to>=f).map(q=>{
   const p=point(q.pos,f),[t,hp,fl,wind]=at(q.states,f),[type,reach,pre]=role(q.id,q.dir);
   return {q,p,x:X(p),y:398+(q.key%5-2)*7,c:q.dir===1?red:mint,hp,fl,wind,t,type,reach,pre}
  }).sort((a,b)=>a.y-b.y);
  g.save();g.scale(g.canvas.width/w,g.canvas.height/h);
  function box(x,y,b,ht,c,r=0){g.fillStyle=c;if(!r){g.fillRect(x,y,b,ht);return}
   r=Math.min(r,b/2,ht/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+b,y,x+b,y+ht,r);g.arcTo(x+b,y+ht,x,y+ht,r);g.arcTo(x,y+ht,x,y,r);g.arcTo(x,y,x+b,y,r);g.fill()}
  function line(x,y,r,s,c,b=2){g.strokeStyle=c;g.lineWidth=b;g.beginPath();g.moveTo(x,y);g.lineTo(r,s);g.stroke()}
  function poly(a,c,o=null,b=2){g.beginPath();g.moveTo(a[0],a[1]);for(let n=2;n<a.length;n+=2)g.lineTo(a[n],a[n+1]);g.closePath();if(c){g.fillStyle=c;g.fill()}if(o){g.lineWidth=b;g.strokeStyle=o;g.stroke()}}
  function dot(x,y,r,c,s=0){g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(s){g.strokeStyle=c;g.lineWidth=s;g.stroke()}else{g.fillStyle=c;g.fill()}}
  function write(s,x,y,size,c=white,alignment='center',max=960,stroke=false){g.font='bold '+size+'px "Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';g.textAlign=alignment;g.textBaseline='middle';if(stroke){g.strokeStyle='#0b1526e0';g.lineWidth=5;g.strokeText(s,x,y,max)}g.fillStyle=c;g.fillText(s,x,y,max)}
  function grad(a,b,...cs){const z=g.createLinearGradient(0,a,0,b);cs.forEach((c,i)=>z.addColorStop(i/(cs.length-1),c));return z}

  // 1. Stage-accurate Sky & Parallax Backdrop
  box(0,0,w,372,grad(0,372,...pal.sky));
  if(pal.stars){
   for(let i=0;i<46;i++)dot((i*197+2048-.01*start)%1024,52+i*89%155,.9+.55*sin(i*3+f*.03),'#fff2d6cc');
  }else{
   for(let i=0;i<7;i++){
    const cx=((i*210+1800-start*.018-f*.12)%1240)-110,cy=96+(i%3)*36;
    dot(cx,cy,26,'#ffffff88');dot(cx+22,cy-8,31,'#ffffff99');dot(cx+46,cy,23,'#ffffff88');
   }
  }
  const orbX=775-start*.015;dot(orbX,162,64,pal.sun+'28');dot(orbX,162,44,pal.sun);
  for(let k=0;k<3;k++){
   const v=[-120,374];for(let j=-1;j<22;j++)v.push(j*72-(start-d.L)*(.01+.009*k),276+30*k+sin(j*5+k)*26+12*cos(j*29));
   poly(v.concat([1190,376]),pal.hill[k]);
  }
  if(pal.mode==='aku'){
   for(let i=0;i<14;i++){const x=(i*98+3200-start*.045)%1220-80;poly([x,370,x+16,296-(i%3)*26,x+32,370],'#220b2e','#66225966',2)}
  }else if(pal.mode==='relic'){
   for(let i=0;i<12;i++){const x=(i*112+2900-start*.04)%1220-80;box(x,318-(i%3)*18,22,52+(i%3)*18,'#263b36',3);box(x+5,326-(i%3)*18,12,8,'#8be3c455',2)}
  }

  // 2. Battle Cats Ground Lane
  box(0,370,w,206,grad(370,576,...pal.ground));
  box(0,370,w,5,pal.line);
  for(let i=0;i<18;i++){
   const gx=((i*74+4000-start*scale)%1160)-60;
   box(gx,378+(i%3)*16,28,3,'#ffffff1c',2);
  }

  // 3. Authentic Battle Cats Cat Base (right) & Enemy Castle / Aku Altar (left)
  function tower(x,c,side,life,mx){
   if(x<-95||x>1120)return;
   const damaged=life<mx*.45,dead=life<=0;
   g.save();g.translate(x,406+(dead?28:0));
   if(side===1&&d.fort){
    for(let a=0;a<3;a++){
     const m=a-1,hTop=-146+Math.abs(m)*30;
     box(m*34-16,hTop,32,-hTop,ink,5);box(m*34-11,hTop+8,22,-hTop-14,'#59234e',4);
     poly([m*34-21,hTop+4,m*40,hTop-58,m*34+21,hTop+4],'#b0387c',ink,3);
    }
    dot(0,-72,30,ink);dot(0,-72,22,'#ff66aa',4);dot(0,-72,11+3*sin(f*.14),'#ffd6f0');
   }else if(side<0){
    box(-56,-142,112,142,'#e8edf5',10);
    g.strokeStyle=ink;g.lineWidth=4;g.strokeRect(-54,-140,108,138);
    poly([-46,-140,-34,-176,-12,-140],'#f4f7fc',ink,4);
    poly([12,-140,34,-176,46,-140],'#f4f7fc',ink,4);
    box(-68,-168,54,22,'#465873',6);box(-74,-171,14,28,'#2c384d',4);
    dot(0,-82,28,'#ffffff');g.strokeStyle=ink;g.lineWidth=3.5;g.stroke();
    dot(-10,-86,3.5,ink);dot(10,-86,3.5,ink);
    line(-4,-75,0,-71,ink,2.5);line(4,-75,0,-71,ink,2.5);
    box(-20,-42,40,42,'#364962',8);
   }else{
    box(-54,-136,108,136,'#524b61',8);
    g.strokeStyle=ink;g.lineWidth=4;g.strokeRect(-52,-134,104,132);
    for(const a of [-36,0,36])poly([a-20,-134,a,-172,a+20,-134],'#b84444',ink,3);
    dot(0,-78,24,ink);dot(0,-78,17,red,4);
    box(-18,-40,36,40,'#261e30',6);
   }
   if(damaged)for(let i=0;i<5;i++){let u=(f+i*14)%60/60;dot(24*sin(u*4+i),-135-65*u,7+u*11,'#1e233088')}
   const r=clamp(life/Math.max(1,mx),0,1);
   box(-52,-206,104,11,'#09111fe6',4);box(-50,-204,100*r,7,c,3);
   write(num(life),0,-219,15,white,'center',130,true);
   g.restore();
  }
  tower(X(d.L),red,1,bank[3],d.hp);tower(X(d.R),mint,-1,bank[2],236000);

  // 4. Units & Enemies with Real Embedded Sprites & In-Game Animations
  const shown=list.filter(a=>a.x>-70&&a.x<1094),marks=[];
  for(const a of shown){
   const {q,x,y,c,fl,wind,t,type}=a;
   if(ranges&&(q.key===select||wind&&f-t<=(a.pre||9)+3)){
    const end=x+scale*a.reach*q.dir;line(x,y+9,end,y+9,c+'bb',3.5);line(end,y+3,end,y+15,c,2.5)
   }
   if(fl&768){
    for(let i=0;i<5;i++)dot(x+(i-2)*11,y-4-5*Math.abs(sin(i+f*.22)),6.5,fl&256?'#8f6e9e':'#6c6878');
    if(labels)write(name(q.id,q.dir)+' · '+(fl&256?tr('지하 이동','地中移動'):tr('부활 대기','蘇生待ち')),clamp(x,98,w-98),430,15,gold,'center',185,true);
    continue;
   }
   if(q.id===3599){box(x-14,y-118,28,120,'#6ad4be',7);g.strokeStyle=ink;g.lineWidth=3;g.strokeRect(x-14,y-118,28,120);for(let k=0;k<5;k++)box(x-9,y-110+21*k,18,12,ink,3);continue}
   const hero=q.key===select,walk=!!(fl&2048)&&!(fl&3),bob=walk?Math.abs(sin(f*.38+q.key))*6:0,heavy=type===2;
   const size=(heavy?1.14:type===1?.88:1)*(hero?1.14:1);
   const hit=at(q.hits,f),swing=at(q.swings,f),u=swing?f-swing[0]:50;
   const thrust=u>=0&&u<9?1-u/9:0,kbBounce=(fl&1)?Math.abs(sin(f*.45))*18:0;
   const sp=q.dir<0?getSprite(pics,q.id):null;
   g.save();g.translate(x,y-kbBounce);
   g.fillStyle='#06101f66';g.beginPath();g.ellipse(0,kbBounce,32*size,7,0,0,Math.PI*2);g.fill();
   if(fl&1024)g.globalAlpha=.32;
   if(hero)dot(0,-38*size,46*size,gold,2.5);
   if(fl&192)dot(0,-36*size,42*size,'#8fd4ff88',4);
   if(fl&1)g.rotate(q.dir*-.32);
   else if(thrust)g.rotate(q.dir*.14*thrust);
   else if(wind)g.rotate(q.dir*-.08);
   if(fl&2)g.globalAlpha*=.82;

   if(sp){
    const sw=70*size,sh=54*size,dx=q.dir*10*thrust,dy=-sh-12-bob;
    g.save();g.translate(dx,dy);
    box(-sw/2-3,-3,sw+6,sh+6,hero?gold:mint,10);
    box(-sw/2,0,sw,sh,'#142033',8);
    g.save();g.beginPath();g.roundRect?g.roundRect(-sw/2,0,sw,sh,8):g.rect(-sw/2,0,sw,sh);g.clip();
    g.drawImage(sp,-sw/2,0,sw,sh);
    if(fl&2){g.fillStyle='#78dcff55';g.fillRect(-sw/2,0,sw,sh)}
    if(fl&4){g.fillStyle='#a866ff44';g.fillRect(-sw/2,0,sw,sh)}
    if(hit&&hit[0]<=f&&f-hit[0]<4){g.fillStyle='#ffffff88';g.fillRect(-sw/2,0,sw,sh)}
    g.restore();
    for(const v of [-1,1]){const foot=v*(12+7*sin(f*.38+q.key));line(v*8,sh,foot,sh+11,ink,5)}
    g.restore();
   }else{
    g.save();g.scale(q.dir*size,size);g.translate(0,-bob);
    const body=q.dir===1?'#d95b52':'#2ba89e',head=q.dir===1?'#ffe0b8':'#f5fbff';
    for(const v of [-1,1]){const foot=v*(13+9*(walk?sin(f*.42+q.key):0));line(v*9,-24,foot,-4,ink,9)}
    g.translate(10*thrust,0);
    dot(0,-34,21,body);g.strokeStyle=ink;g.lineWidth=3.5;g.stroke();
    dot(4,-56,19,head);g.strokeStyle=ink;g.lineWidth=3.5;g.stroke();
    if(q.dir<0){
     poly([-10,-70,-5,-84,4,-72],head,ink,3);poly([4,-72,13,-84,17,-70],head,ink,3);
    }else{
     poly([-12,-68,-18,-86,-2,-73],red,ink,3);poly([4,-73,16,-86,18,-68],red,ink,3);
    }
    dot(11,-58,3,ink);
    if(heavy){box(12,-50,24,28,'#42516e',6);g.strokeStyle=ink;g.lineWidth=3;g.strokeRect(12,-50,24,28)}
    else if(type===3||type===4){box(10,-42,32,12,ink,5);box(28,-44,12,16,c,3)}
    else{line(12,-32,34+14*thrust,-42+10*thrust,ink,7)}
    if(fl&2)dot(0,-42,30,'#78dcff55');
    if(fl&4)dot(0,-42,30,'#a866ff44');
    g.restore();
   }
   if(hit&&hit[0]<=f&&f-hit[0]<6){dot(0,-34*size,20,'#fff0a8cc');for(let i=0;i<6;i++)line(0,-34*size,cos(i*1.05)*36,-34*size+sin(i*1.05)*36,gold,3)}
   g.restore();
   if(!(fl&1024)){
    const top=y-86*size-kbBounce;box(x-25,top,50,6,ink,2);box(x-24,top+1,48*clamp(a.hp/q.mx,0,1),4,c,2);
    marks.push({...a,top,hero})
   }
  }

  // 5. Combat Effects
  const motion=d.motion||[];
  for(const [t,op,i,j] of motion.slice(after(motion,f-32),after(motion,f))){
   const q=d.by[j];if(!q||op!=='warp')continue;
   const x=X(point(q.pos,t-1)),y=X(point(q.pos,f));
   dot(x,354,18+(f-t)*.7,'#d79cff',3);dot(y,354,28,'#edd2ff',3);
   g.save();g.setLineDash([7,7]);line(x,354,y,354,'#eed3ffbb',3);g.restore();
  }
  let dmg=[0,0];
  for(const [t,op,i,j,k,b] of fx){
   const age=f-t;
   if(op==='hit'&&age<12&&d.by[j]){
    const px=X(point(d.by[j].pos,t)),c=d.by[j].dir===1?mint:red;
    if(px>-35&&px<w+35){
     g.save();g.globalAlpha=1-age*.075;
     if(b===1)box(px-18,260,36,144,'#66d9ff44',10);
     if(b===2)box(px-24,225,48,180,'#80b8ff55',12);
     if(b===3){dot(px,348,20+age*7,'#ff9c3888',4);dot(px,348,10+age*4,'#ffe680aa',3)}
     if(k>=1000||b)write('−'+num(k),clamp(px,60,w-60),312-age*4-(j%3)*17,17,c,'center',110,true);
     g.restore()
    }
   }
   if(op==='hit'&&age<16)dmg[d.by[j]?.dir===1?0:1]+=k;
   if(op==='swing'&&age<6){let a=X(j),z=X(b),v=d.by[i]?.dir===1?red:mint;
    line(a,356,z,354+age*3,v+'bb',9-age);if(ranges)box(Math.min(X(k),z),419,Math.abs(X(k)-z),6,v+'a8',2)}
   if(op==='rear'&&age<11&&ranges){
    const x=X(k),y=X(b);line(x,322,y,338,gold,4);dot(y,338,7,gold,2);
    write(tr('후방 ','後方 ')+Math.round(y>x?b-k:k-b),clamp((x+y)/2,62,w-62),311,17,gold,'center',126,true)
   }
   if(op==='lock'&&age<15){let x=X(j);dot(x,358,30-age,gold,3);line(x-30,358,x+30,358,gold);line(x,330,x,386,gold);if(age>8)line(1000,120,x,358,gold,3)}
   if(op==='area'&&age<=4){const x=X(j),to=X(k),mid=(x+to)/2;box(x,225,to-x,185,grad(225,410,'#fffbe608','#ffcc5588'));if(i===2||i===3)poly([mid-36,154,mid+18,266,mid-14,266,mid+30,388,mid+12,250,mid+42,250],white)}
   if(op==='shock'&&age<22)dot(X(d.L),364,age*25+10,'#ffe0c288',7);
   if((op==='castle'||op==='fortress')&&age<12)dot(X(d.L),342,age*5+8,gold,4)
  }

  // 6. Floating Unit Labels
  const placed=[];
  for(const m of marks.sort((x,y)=>y.hero-x.hero||x.q.dir-y.q.dir||y.q.mx-x.q.mx)){
   if(!labels&&!m.hero||m.x<0||m.x>w||placed.length>=7)continue;
   const tag=m.fl&2?tr('정지','停止'):m.fl&1?'KB':m.fl&4?tr('느림','鈍足'):m.fl&16?tr('저주','呪い'):'';
   let label=name(m.q.id,m.q.dir);if(placed.some(a=>a.id===label&&Math.abs(a.x-m.x)<180))continue;
   let width=Math.min(197,Math.max(74,label.length*19+24))+(tag?51:0),x=clamp(m.x,width/2+8,w-width/2-8),y=Math.min(276,m.top-20);
   while(y>152&&placed.some(a=>Math.abs(a.x-x)<(a.width+width)/2+5&&Math.abs(a.y-y)<38))y-=38;
   if(y<152)continue;
   placed.push({id:label,x,y,width});line(m.x,m.top,x,y+12,m.c+'aa');box(x-width/2,y-16,width,32,m.hero?'#ffe3ae':'#0d172de8',8);
   write(label,x-(tag?25:0),y,19,m.hero?ink:m.c,'center',width-(tag?58:12));if(tag)write(tag,x+width/2-26,y,16,m.hero?ink:gold)
  }

  // 7. Battle Cats Style HUD
  box(0,0,w,106,grad(0,106,'#071222e6','#0a1628b8','#08152800'));
  [0,1].forEach(n=>{
   const side=n?'right':'left',b=n?1000:24,c=n?mint:red,life=bank[3-n],r=clamp(life/(n?236000:d.hp),0,1);
   write(n?tr('아군 성','自城'):tr('적 성','敵城'),b,24,21,c,side);
   write(num(life),b,68,28,white,side);write(Math.ceil(r*100)+'%',n?678:346,24,20,white,n?'left':'right');
   box(n?678:24,41,322,7,'#47546e',3);box(n?1000-322*r:24,41,322*r,7,c,3);
   if(dmg[n])write('−'+num(dmg[n]),b,102,21,gold,side,285,true)
  });
  box(384,11,256,74,'#071326e6',15);
  write((f/30).toFixed(2)+' s  ·  '+f+'F',512,34,24);
  write(num(bank[1])+' / 16,500'+tr(' 원',' 円'),512,64,19,gold);
  box(0,446,w,130,grad(446,576,'#0b152600','#071122e6','#060f1ef2'));
  write(cue,512,488,24,white,'center',956,true);
  const loc=x=>38+948*clamp((x-d.L)/(d.R-d.L),0,1);line(38,536,986,536,'#8496ae',3);
  if(focus)box(loc(start),517,span*948/(d.R-d.L),37,'#ffffff36',5);
  for(const v of list)if(v.hp>0){let x=loc(v.p);poly([x,525,x-7,539,x+7,539],v.c)}
  box(28,527,16,18,red,3);box(980,527,16,18,mint,3);
  if(f===d.end){let won=d.them<=0&&d.us>0;box(0,106,1024,340,'#071427b8');write(won?tr('클리어','クリア'):tr('미승','未勝利'),512,238,67,won?mint:red);write((f/30).toFixed(2)+tr('초 · 아군 성 ','秒 · 自城 ')+num(d.us),512,316,29)}
  g.restore();return shown
 }
 return {render,prepare,after,point}
})();
if(typeof module!=='undefined')module.exports=NGCField;
