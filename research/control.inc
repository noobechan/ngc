// Advanced model. Controls use an independent source of timing jitter.
 int enemyWind=-1,enemyStrike=-1,hold=0,when=0,advanceCharge=0,charge=951,shotNo=0,sniperNum=0;
 float aimX=0;
 bool record=false;
 unsigned driver=0;
 int wobble(){
   int rad=stress==72?6:stress==73?15:0;
   driver=driver*1664525U+1013904223U;
   return rad?int((driver>>8)%(rad*2+1))-rad:0;
 }
 void control(){
  int type=p.snip/16384/10000,raw=p.snip/16384%5000;
  bool full=charge>1000,eq=p.decor>=0; const auto &g=gun(p.snip);
  int due=raw<700?firstgate+when:when;
  if((!shotFrame&&(raw>=700||firstgate)&&frame>=max(charge-advanceCharge,due))||
     (shotFrame&&frame>=shotFrame+charge-advanceCharge)){
    float left=mybase,right=flow?max(800.f,enemybase):enemybase;bool found=false;
    for(auto&v:act){
     if(v.dir<0&&(v.alive||(flow&&v.kb)))left=min(left,v.pos);
     if(v.dir>0&&!v.del&&v.d->id!=23&&!v.base){
       if(!eq?!v.down:!v.dig)right=max(right,v.pos);
       if(v.target()||v.dig||(eq&&type==1&&v.down))found=true;
     }
    }
    if(!found)return;
    aimX=(type==4||type==8)?right:left;
    ++shotNo;shotFrame=frame;advanceCharge=0;log("fire",type,int(aimX));
  }
  if(!shotFrame)return;
  int age=frame-shotFrame;
  if(type==4){
    if(age==1&&(!eq||cnt[0]<r.ucap)){
      add(units[3599],flow?int(aimX+100):aimX+100,10000,10000);
      auto &v=act.back();v.hp=v.mx=g.wallHp;v.expire=frame+g.wallTime;v.walking=false;
      log("wall",v.serial,v.hp,int(v.pos));
    }
    return;
  }
  int pre=(type==2||type==3)?27:type==7?37:type==8?10:type==6||type==9?1:23;
  if(age<pre)return;
  int tick=age-pre;
  bool wave=type==5||type==1,beam=type==6||type==9;
  int step=eq?3:4;
  if(wave?(tick%step||tick>step*11):beam?tick>(eq?31:35):tick>=11)return;
  float hi=wave?mybase+67.5f-200*(tick/step):beam?mybase+100-150*tick:aimX;
  float lo=hi-(wave?400:beam?184:type==8?g.bwidth:500);
  if(eq&&type==8){hi+=g.bwidth*.2f;lo+=g.bwidth*.2f;}
  if(record)log("area",type,int(lo),int(hi));
  for(auto&v:act){
    if(v.dir<0||v.base||v.tag==shotNo||v.pos>hi||v.pos<lo||v.del)continue;
    if(eq&&type==1&&v.down&&(v.d->tg&ZOM)){
      v.down=0;v.revive=0;v.zk=true;v.kb=1;v.tag=shotNo;continue;
    }
    if(v.down||!v.alive||v.kb)continue;
    auto *s=v.d->s;bool metal=v.d->tg&METAL;int d=0;
    if(type==1){
      if(!(v.d->tg&ZOM))continue;
      d=int(v.mx*((v.dig||(eq&&(v.diving||v.emerging)))?(full?.40:.15):(full?.15:.025)));v.dig=v.diving=v.emerging=0;v.zk=true;
      if(!s[49])v.stun=max(v.stun,eq?g.zstop:full?74:44);
      v.shove=2;
    }else if(!v.target())continue;
    else if(eq&&type==5&&s[46])continue;
    else if(v.barrier&&type!=8)continue;
    else if(v.shield){
      d=eq?g.power(type):type==5?(full?4550:4000):type==2||type==3?(full?2593:1500):0;
      v.shield=max(0,v.shield-d);v.tag=shotNo;continue;
    }else if(type==2||type==3){
      if(!s[49])v.stun=max(v.stun,g.stop);
      d=metal?1:eq?g.power(type):full?2593:1500;
    }else if(type==5){
      v.shove=2;d=metal?1:eq?g.power(type):full?4550:4000;
    }else if(type==6){if(!s[50])v.slow=max(v.slow,eq?g.slow:full?180:90);}
    else if(type==7){d=eq?g.waterHit(v.hp,metal):int(v.mx*(metal?(full?.45:.25):(full?.015:.005)));}
    else if(type==8){v.barrier=0;v.shove=1;d=metal?1:eq?g.power(type):full?4550:4000;}
    else if(type==9){if(!s[79])v.curse=max(v.curse,eq?g.curse:full?180:90);}
    v.pending+=d;v.tag=shotNo;log("impact",type,v.d->id,v.serial,d);
  }
 }
 void capture(){
  for(auto &v:act)if(!v.del){
   int mask=!!v.kb+2*!!v.stun+4*!!v.slow+8*!!v.weak+16*!!v.curse+32*!!v.evade+64*!!v.barrier+128*!!v.shield+256*!!v.dig+512*!!v.down+1024*!v.alive+2048*!!v.walking;
   cout<<"@ "<<frame<<" "<<v.serial<<" "<<lround(v.pos*4)<<" "<<v.hp<<" "<<mask<<" "<<v.wind<<"\n";
  }
 }
