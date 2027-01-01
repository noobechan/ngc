'use strict';
// Original mechanical pieces. The player reads model coordinates, never chooses combat results.
const NGCField=(()=>{
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sin=Math.sin;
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
  const {jp=false,name=(i)=>String(i),role=()=>[1,200],focus=false,labels=true,ranges=true,select=0,cue=''}=opt;
  const tr=(x,y)=>opt.en?english(x):jp?y:x,num=x=>Math.max(0,Math.round(x)).toLocaleString('en-US');
  const f=clamp(Math.floor(time),0,d.end),w=1024,h=576,red='#ff9078',mint='#6cf1db',ink='#101d32',white='#fff',gold='#ffd689';
  const span=focus?Math.min(1140,d.R-d.L):d.R-d.L,start=clamp(point(d.cam,f)-span/2,d.L,d.R-span),scale=852/Math.max(1,span),X=x=>86+(x-start)*scale;
  const bank=f?at(d.bank,f):[0,0,236000,d.hp],fx=d.fx.slice(after(d.fx,f-24),after(d.fx,f));
  const list=d.army.filter(q=>!(d.fort&&q.key===1)&&q.from<=f&&q.to>=f).map(q=>{
   const p=point(q.pos,f),[t,hp,fl,wind]=at(q.states,f),[type,reach,pre]=role(q.id,q.dir);
   return {q,p,x:X(p),y:397+(q.key%5-2)*7,c:q.dir===1?red:mint,hp,fl,wind,t,type,reach,pre}
  }).sort((a,b)=>a.y-b.y);
  g.save();g.scale(g.canvas.width/w,g.canvas.height/h);
  function box(x,y,b,h,c,r=0){g.fillStyle=c;if(!r){g.fillRect(x,y,b,h);return}
   r=Math.min(r,b/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+b,y,x+b,y+h,r);g.arcTo(x+b,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+b,y,r);g.fill()}
  function line(x,y,r,s,c,b=2){g.strokeStyle=c;g.lineWidth=b;g.beginPath();g.moveTo(x,y);g.lineTo(r,s);g.stroke()}
  function poly(a,c,o=null,b=2){g.beginPath();g.moveTo(a[0],a[1]);for(let n=2;n<a.length;n+=2)g.lineTo(a[n],a[n+1]);g.closePath();if(c){g.fillStyle=c;g.fill()}if(o){g.lineWidth=b;g.strokeStyle=o;g.stroke()}}
  function dot(x,y,r,c,s=0){g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(s){g.strokeStyle=c;g.lineWidth=s;g.stroke()}else{g.fillStyle=c;g.fill()}}
  function write(s,x,y,size,c=white,alignment='center',max=960,stroke=false){g.font='bold '+size+'px "Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';g.textAlign=alignment;g.textBaseline='middle';if(stroke){g.strokeStyle='#0b182ddd';g.lineWidth=6;g.strokeText(s,x,y,max)}g.fillStyle=c;g.fillText(s,x,y,max)}
  function grad(a,b,...cs){const z=g.createLinearGradient(0,a,0,b);cs.forEach((c,i)=>z.addColorStop(i/(cs.length-1),c));return z}
  box(0,0,w,h,grad(0,394,'#09182e','#353e67','#b58291'));for(let i=0;i<46;i++)dot((i*197+2048-.01*start)%1024,66+i*89%119,.8+.5*sin(i*3+f*.026),'#ffebc5');
  const moon=771-start*.016;dot(moon,194,68,'#ffd9bb20');dot(moon,194,58,'#ffe3be');
  for(let k=0;k<3;k++){
   const v=[-120,380];for(let j=-1;j<22;j++)v.push(j*71-(start-d.L)*(.01+.009*k),277+33*k+sin(j*5+k)*33+15*Math.cos(j*29));poly(v.concat([1190,384]),['#605574','#443c62','#282b4c'][k])
  }
  for(let i=0;i<25;i++){let x=(i*83+5800-start*.047)%1220-92,y=351-Math.abs(49*sin(i*16.756));box(x,y,16+i%4*7,371-y,'#1a2845');box(x+5,y+5,3,5,'#ffd89f99');if(i%3===0)line(x+10,y-16,x+10,y,'#182033')}
  box(0,370,w,206,grad(370,576,'#847a9e','#2c3a5b','#081528'));box(0,370,w,3,'#ffd1af99');
  for(let i=0;i<10;i++)line(0,375+i*i*2,w,375+i*i*2,'#dcfaff38',1.5);
  for(let i=-12;i<=12;i++)line(512+i*62,370,512+i*139,516,'#d9e7ff25',1.6);
  function tower(x,c,side,life,mx){
   if(x< -80||x>1104)return;
   if(side===1&&d.fort){
    g.save();g.translate(x,402);for(let a=0;a<3;a++){
     const m=a-1;box(m*33-15,-137+Math.abs(m)*34,29,138,ink,5);box(m*33-9,-127+Math.abs(m)*34,18,111,'#643949',4);
     poly([m*33-19,-122+Math.abs(m)*34,m*39,-181+Math.abs(m)*34,m*33+19,-122+Math.abs(m)*34],c);
    }dot(0,-62,26,ink);dot(0,-62,19,c,4);dot(0,-62,10+2*sin(f/8),c);g.restore();return
   }
   g.save();g.translate(x,404+(life<=0?35:0));g.scale(side,1);
   for(let a of [-37,37,0]){
    const top=a?-105:-148;
    box(a-16,top,32,-top,ink,4);box(a-11,top+5,23,-top-8,'#405172');
    poly([a-24,top,a,top-36,a+24,top],c);box(a-5,top+10,9,23,c,2)
   }
   line(0,-175,0,-211,white,3);poly([0,-209,-41,-215+sin(f*.1)*5,-33,-198,0,-193],c);
   box(-61,-33,122,33,ink,7);box(-55,-25,110,6,c,3);
   if(side<0)box(15,-75,55,20,'#364962',5);
   dot(0,-65,33,ink);dot(0,-65,25,c,6);poly([0,-80,12,-65,0,-50,-12,-65],c);
   if(life<mx*.45)for(let i=0;i<5;i++){let u=(f+i*14)%70/70;dot(24*sin(u+i),-132-62*u,7+u*10,'#15243d88')}
   g.restore()
  }
  tower(X(d.L),red,1,bank[3],d.hp);tower(X(d.R),mint,-1,bank[2],236000);
  const shown=list.filter(a=>a.x> -65&&a.x<1089),marks=[];
  for(const a of shown){
   const {q,x,y,c,fl,wind,t,type}=a;
   if(ranges&&(q.key===select||wind&&f-t<=(a.pre||9)+3)){
    const end=x+scale*a.reach*q.dir;line(x,y+8,end,y+8,c+'aa',4);line(end,y+2,end,y+14,c)
   }
   if(fl&768){
    if(labels){write(name(q.id,q.dir)+' · '+(fl&256?tr('지하 이동','地中移動'):tr('부활 대기','蘇生待ち')),clamp(x,98,w-98),432,17,gold,'center',183,true)}
    for(let i=0;i<4;i++)dot(x+i*12-15,y-6*Math.abs(sin(i+f/8)),6,'#967d86');continue}
   if(q.id===3599){box(x-13,y-121,26,124,'#7bdcc6',8);for(let k=0;k<5;k++)box(x-9,y-113+22*k,18,13,ink,3);continue}
   const hero=q.key===select,walk=!!(fl&2048)&&!(fl&3),turn=walk?sin(f*.42+q.key):0,heavy=type===2;
   const size=(heavy?1.12:type===1?.85:1)*(hero?1.12:1);
   const hit=at(q.hits,f),swing=at(q.swings,f),u=swing?f-swing[0]:50;
   const thrust=u>=0&&u<9?1-u/9:0;
   g.save();g.translate(x,y);g.scale(q.dir*size,size);
   g.fillStyle='#06152d77';g.beginPath();g.ellipse(0,0,39,8,0,0,Math.PI*2);g.fill();
   if(fl&1024)g.globalAlpha=.35;
   if(hero)dot(0,-38,50,gold,2);
   if(fl&192)dot(0,-37,45,'#bdcaff77',4);
   if(fl&1)g.rotate(-.29);
   if(fl&2)g.globalAlpha*=.8;
   let metal=q.dir===1?'#cd6459':'#319e9a',plate=q.dir===1?'#ffe0ba':'#ddfafd';
   for(let v of [-1,1]){
    let foot=v*(14+10*turn),lift=Math.max(0,-v*turn*7);
    line(v*10,-26,foot,-6-lift,ink,12);box(foot-8,-10-lift,22,11,ink,4);box(foot-5,-8-lift,17,5,metal,2)
   }
   g.translate(0,-2*Math.abs(turn));g.rotate(.12*thrust);
   if(type===1)poly([-16,-48,-61,-69,-44,-35,-17,-21],c,ink,3);
   if(type===4){dot(-15,-56,24,c,4);dot(-15,-56,14,gold,3)}
   poly([-22,-46,9,-49,21,-32,10,-15,-13,-15,-24,-30],metal,ink,4);
   dot(2,-32,10,ink);dot(2,-32,5,white);
   if(q.dir===1)poly([-15,-58,-24,-83,0,-70,12,-81,16,-58],c,ink,3);
   else {line(-8,-61,-15,-81,ink,4);dot(-15,-81,4,c)}
   g.translate(2*turn,-56);
   poly([-24,-9,-6,-19,13,-16,24,-4,19,10,-14,13,-24,4],plate,ink,4);
   box(-12,-6,36,14,ink,5);box(3,-3,15,6,c,2);
   g.translate(13*thrust,55);
   if(heavy){poly([12,-45,35,-54,44,-28,27,-9,13,-19],plate,ink,4);poly([17,-39,32,-47,38,-29,26,-16],metal)}
   else if(type===3||type===4){box(8,-42,39,16,ink,6);box(28,-44,15,19,c,3)}
   else{line(12,-28,34,-41,ink,9);poly([23,-37,51+thrust*20,-59+thrust*31,38,-32],c,ink,2)}
   if(hit&&hit[0]<=f&&f-hit[0]<6){dot(0,-31,20,'#ffeaa7dd');for(let i=0;i<6;i++)line(0,-31,Math.cos(i)*39,-31+sin(i)*39,gold,3)}
   g.restore();
   if(!(fl&1024)){
    const top=y-87*size;box(x-24,top,48,6,ink,2);box(x-23,top+1,46*clamp(a.hp/q.mx,0,1),4,c,2);
    marks.push({...a,top,hero})
   }
  }
  const motion=d.motion||[];
  for(const [t,op,i,j]of motion.slice(after(motion,f-32),after(motion,f))){
   const q=d.by[j];if(!q||op!=='warp')continue;
   const x=X(point(q.pos,t-1)),y=X(point(q.pos,f));
   dot(x,354,18+(f-t)*.7,'#d79cff',3);dot(y,354,28,'#edd2ff',3);
   g.save();g.setLineDash([7,7]);line(x,354,y,354,'#eed3ffbb',3);g.restore();
  }
  let dmg=[0,0];
  for(const [t,op,i,j,k,b,l] of fx){
   const age=f-t;
   if(op==='hit'&&age<10&&d.by[j]){
    const px=X(point(d.by[j].pos,t)),c=d.by[j].dir===1?mint:red;
    if(px>-35&&px<w+35){
     g.save();g.globalAlpha=1-age*.085;
     if(b===3||b===2)dot(px,345,19+age*5,b===3?'#ffb74f':'#85b9ff',3);
     if(k>=1000||b)write('−'+num(k),clamp(px,60,w-60),316-age*4-(j%3)*17,17,c,'center',104,true);
     g.restore()
    }
   }
   if(op==='hit'&&age<16)dmg[d.by[j]?.dir===1?0:1]+=k;
   if(op==='swing'&&age<6){let a=X(j),z=X(b),v=d.by[i]?.dir===1?red:mint;
    line(a,357,z,355+age*3,v+'aa',10-age);if(ranges)box(Math.min(X(k),z),419,Math.abs(X(k)-z),6,v+'a8',2)}
   if(op==='rear'&&age<11&&ranges){
    const x=X(k),y=X(b);line(x,322,y,338,gold,4);dot(y,338,7,gold,2);
    write(tr('후방 ','後方 ')+Math.round(y>x?b-k:k-b),clamp((x+y)/2,62,w-62),311,18,gold,'center',126,true)
   }
   if(op==='lock'&&age<15){let x=X(j);dot(x,358,30-age,gold,3);line(x-30,358,x+30,358,gold);line(x,330,x,386,gold);if(age>8)line(1000,120,x,358,gold,3)}
   if(op==='area'&&age<=3){const x=X(j),to=X(k),mid=(x+to)/2;box(x,233,to-x,177,grad(233,410,'#fffaee02','#ffcc6677'));if(i===2||i===3)poly([mid-39,158,mid+18,268,mid-16,268,mid+31,386,mid+12,252,mid+44,252],white)}
   if(op==='shock'&&age<20)dot(X(d.L),365,age*24+8,'#ffe2c666',6);
   if((op==='castle'||op==='fortress')&&age<12)dot(X(d.L),342,age*5+8,gold,4)
  }
  const placed=[];
  for(const m of marks.sort((x,y)=>y.hero-x.hero||x.q.dir-y.q.dir||y.q.mx-x.q.mx)){
   if(!labels&&!m.hero||m.x<0||m.x>w||placed.length>=7)continue;
   const tag=m.fl&2?tr('정지','停止'):m.fl&1?'KB':m.fl&4?tr('느림','鈍足'):m.fl&16?tr('저주','呪い'):'';
   let label=name(m.q.id,m.q.dir);if(placed.some(a=>a.id===label&&Math.abs(a.x-m.x)<180))continue;
   let width=Math.min(197,Math.max(74,label.length*20+25))+(tag?51:0),x=clamp(m.x,width/2+8,w-width/2-8),y=Math.min(280,m.top-22);
   while(y>157&&placed.some(a=>Math.abs(a.x-x)<(a.width+width)/2+5&&Math.abs(a.y-y)<40))y-=40;
   if(y<157)continue;
   placed.push({id:label,x,y,width});line(m.x,m.top,x,y+12,m.c+'aa');box(x-width/2,y-17,width,34,m.hero?'#ffe3ae':'#0d172de8',8);
   write(label,x-(tag?25:0),y,21,m.hero?ink:m.c,'center',width-(tag?60:12));if(tag)write(tag,x+width/2-27,y,18,m.hero?ink:gold)
  }
  box(0,0,w,115,grad(0,115,'#081427','#0b1429cf','#08152800'));
  [0,1].forEach(n=>{
   const side=n?'right':'left',b=n?1000:24,c=n?mint:red,life=bank[3-n],r=clamp(life/(n?236000:d.hp),0,1);
   write(n?tr('아군 성','自城'):tr('적 성','敵城'),b,27,23,c,side);
   write(num(life),b,74,31,white,side);write(Math.ceil(r*100)+'%',n?678:346,27,22,white,n?'left':'right');
   box(n?678:24,45,322,6,'#535f78',3);box(n?1000-322*r:24,45,322*r,6,c,3);
   if(dmg[n])write('−'+num(dmg[n]),b,111,23,gold,side,285,true)
  });
  box(394,13,236,74,'#08162ddd',16);write((f/30).toFixed(2)+' s',512,36,29);write(num(bank[1])+tr(' 원',' 円'),512,67,22,gold);
  box(0,444,w,132,grad(444,576,'#0b152600','#081327','#071524'));write(cue,512,488,26,white,'center',956,true);
  const loc=x=>38+948*clamp((x-d.L)/(d.R-d.L),0,1);line(38,536,986,536,'#8496ae',3);
  if(focus)box(loc(start),517,span*948/(d.R-d.L),37,'#ffffff36',5);
  for(const v of list)if(v.hp>0){let x=loc(v.p);poly([x,525,x-7,539,x+7,539],v.c)}
  box(28,527,16,18,red,3);box(980,527,16,18,mint,3);
  if(f===d.end){let won=d.them<=0&&d.us>0;box(0,110,1024,337,'#071427b0');write(won?tr('클리어','クリア'):tr('미승','未勝利'),512,238,67,won?mint:red);write((f/30).toFixed(2)+tr('초 · 아군 성 ','秒 · 自城 ')+num(d.us),512,316,29)}
  g.restore();return shown
 }
 return {render,prepare,after,point}
})();
if(typeof module!=='undefined')module.exports=NGCField;
