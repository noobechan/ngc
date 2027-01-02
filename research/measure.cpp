#include <bits/stdc++.h>
#include <omp.h>
using namespace std;
constexpr int NM=128, INF=100000000, RED=1,BLACK=4,METAL=8,WHITE=16,ZOM=128,RELIC=256,AKU=512,BARON=1024,BEAST=2048,SAGE=4096,WITCH=8192,EVA=16384,FRUIT=239;
#include "equipment.inc"
struct Spec {
 int id,period,anim,tg,orb,cd,cost,rare,drop,ex[20],s[122];
 bool enemy;
 int bcuTouch=0, bcuTba=0;
};
Spec units[3600], enemies[1200];
struct Wave {int id,count,start,mi,ma,gate,boss,mul,kill,after,am,grp;};
struct Stage {string name;int n,mul,g,len,hp,mi,ma,cap,ucap,enemybase,guard,bad;vector<Wave>w;vector<int>old,allow;};
vector<Stage>st;map<string,int>indexer;vector<int>pool;
void read(){
 ifstream in("data.in");int n,m,g;in>>n>>m>>g;
 for(int j=0,i;j<n;j++){in>>i;auto&v=units[i];v.id=i;pool.push_back(i);in>>v.period>>v.anim>>v.tg>>v.orb>>v.cd>>v.cost>>v.rare;for(int&z:v.s)in>>z;}
 for(int j=0,i;j<m;j++){in>>i;auto&v=enemies[i];v.id=i;v.enemy=1;in>>v.period>>v.anim>>v.tg>>v.drop;for(int&z:v.ex)in>>z;for(int&z:v.s)in>>z;}
 for(int i=0;i<g;i++){
  Stage r;int l,x,y,z;in>>r.name>>r.n>>r.mul>>r.g>>r.len>>r.hp>>r.mi>>r.ma>>r.cap>>r.ucap>>r.enemybase>>r.guard>>r.bad>>l>>x;
  while(x--){in>>z;r.old.push_back(z);}in>>y;while(y--){in>>z;r.allow.push_back(z);}
  while(l--){Wave a;in>>a.id>>a.count>>a.start>>a.mi>>a.ma>>a.gate>>a.boss>>a.mul>>a.kill>>a.after>>a.am>>a.grp;r.w.push_back(a);}
  indexer[r.name]=st.size();st.push_back(r);if(!in)throw runtime_error("io");}
}
struct Spawn {int rem,at,losses=0;bool activated=false;};
struct Actor{
 Spec*d;int serial,dir,mx,hp,atk[3],pending=0,wind=0,cool=0,kb=0,kblen=0,stun=0,slow=0,weak=0,weaken=100,curse=0,shove=0,evade=0,lethal=0,barrier=0,shield=0,revive=0,down=0,burrows=0,dig=0,bonus=0;
 float pos,knock;bool alive=1,del=0,walking=1,boss=0,base=0,glass=0,zk=0;int stage=0,warp=0,wtime=0;
 int hitsLeft=-1;bool hasMoved=false,healthKB=false;int diving=0,emerging=0;float remain=0;int ability=0,expire=0,tag=0,refund=0;bool target()const{return !del&&alive&&!kb&&!down&&!dig;}
};
struct Eff {
 Spec*d;float x;int dir,atk,age,kind,val,span,flg,src;
 vector<int> hit;
};
struct Plan{vector<int> ids;int mode=0,delay=0,orb=0,snip=0,aim=-1,hold=0,decor=-1;};
struct Results{
 int mHit=-1,ko=-1,mFirst=-1,mAlive=-1;bool win=0;int rear=0,frame=0,mine=0,base=0,first=-1,firstspawn=-1,firsthit=-1,kills=0,maxtaken=0,seen=0,casts=0,action[10]={},hard=0,shock=0,maxe=0,maxu=0,basehits=0,opener=-1;
};
unsigned long long det(unsigned x){return (x+1ULL)*2654435761ULL;}
// Read once, before worker threads start. Earlier formats retain their archived timing.
// Keep the two releases available for matched-input comparisons.
static bool revised=false, exactMode=false, flow=false, bcu=false;
static int burrowFrames(int id,bool emerge){switch(id){case 286:return 28;case 287:return 30;case 288:return 26;case 289:return 31;case 290:return 29;case 291:return 31;case 292:return emerge?35:40;case 293:return 32;case 294:return 34;case 305:return 27;case 306:return 25;case 427:return 24;case 429:return 34;default:return 31;}}
struct Sim {
 const Stage&r;const Plan&p;const int limit,stress;bool trace;int seed;unsigned state;bool noRear=false;
 bool guarded=false;
 void unitLoss(){for(size_t i=0;i<lines.size();i++)if(r.w[i].kill&&healthGate(r.w[i]))++lines[i].losses;}
 int lastEnemyKB=-1,firstRise=-1,firstShock=0,lastShot=-1;float bullet=0,shotStep=375;
 int firstContact=-1,firstHurt=-1,lossCount=0;float furthest=0;
 int pauseAfter(int count) const {
   // Three independent Sniper pauses, in 2F steps. Later shots are automatic.
   if(!flow||p.hold<1000000)return hold;
   if(count>3)return 0;
   return 2*((p.hold-1000000)>>(8*(count-1))&255);
 }
 bool savedCastle=false; int nextBuy[10]={},baseStrike=-1,firstKill=-1; int maxhp=236000;int timed=0,firstgate=0,shotFrame=0;int frame=0,money=0,bhp=236000,ehp,serial=0,cnt[2]={},firstWait=0,lock=0,spawnlock=0,fire=300,hitshot=-1,hitid=-1;
 int cd[10]={},qty[10]={};float mybase,enemybase=800;int uidLo;
 vector<Spawn> lines;vector<Actor> act;vector<Eff>fx;
 Results res;
 int rnd(int m){state^=state<<13;state^=state>>17;state^=state<<5;return m>0?int(state%unsigned(m)):0;}
 bool chance(int a,bool evil=false){return a>0&&(a>=100 || rnd(100)<(stress==6?int(a*(evil?1.1:0.9)):a));}
 int jitter(int a,int b){if(b<=a)return a;if(stress==74||stress==79||stress==64||stress==1||stress==9||stress==35)return a;if(stress==75||stress==80||stress==65||stress==2||stress==10||stress==36)return b-1;return a+rnd(b-a);}
 template<typename... Args> void log(Args... args){if(trace){cout<<frame<<" "<<fixed<<setprecision(2)<<frame/30.<<" ";((cout<<args<<" "),...);cout<<" | "<<money/100<<" "<<bhp<<" "<<ehp<<"\n";}}
 Sim(const Stage&s,const Plan&v,int t,int sd,int stress=0,bool tr=false):r(s),p(v),limit(t),stress(stress),trace(tr),seed(sd),state(det(sd+137)&0xffffffffu),ehp(s.hp),mybase(s.len-800){
 act.reserve(124);fx.reserve(25);lines.reserve(s.w.size());
 for(auto&w:s.w)lines.push_back({w.count==0?INF:w.count,w.after&&w.gate<100?-1:(w.gate<100?0:max(0,2*w.start+(stress==5||stress==39?1:0)))});
 firstWait=max(0,v.delay+((stress==3||stress==5)?rnd(13)-6:stress==4?4:0));
 if(stress>=45)bhp=196000;
 if(stress==45||stress==53)bhp=236000;if(stress==70)bhp=155000;
 if(stress==4)bhp=215000;if(stress==39||stress==40||stress==41||stress==42)bhp=196000;if(stress==34)bhp=196000;if(stress==27)bhp=175000;
 if(stress>=14)firstWait=max(0,v.delay+rnd(13)-6);if(stress>=39)firstWait=max(0,v.delay+rnd(19)-9);if(stress==35||stress==36)firstWait=max(0,v.delay+rnd(31)-15);
 if(stress==18)bhp=196000;
 if(stress==5)enemybase=825;if(stress==87)enemybase=840;if(stress==66)enemybase=845;if(stress==67)enemybase=765;if(stress==39)enemybase=785;if(stress==40)enemybase=820;
 if(stress==19)enemybase=775;if(stress==34)enemybase=815;
 if(stress==20)enemybase=845;
 if(stress==8||stress==9||stress==10)firstWait=max(0,v.delay+(stress==8?rnd(31)-15:stress==9?-15:15));
 if(stress==11||stress==12||stress==13)firstWait=max(0,v.delay+rnd(13)-6);
 if(stress>=45){
  int rad=stress==45?0:stress==46?6:stress==47?15:stress==48?30:stress==49?60:stress==50?15:stress==51?15:stress==52?15:stress==53?6:stress==54?0:15;
  firstWait=max(0,v.delay+(rad?rnd(2*rad+1)-rad:0));
 }
 if(stress==54)bhp=236000;
 if(stress>=71)bhp=236000;
 if(stress==71||stress==79||stress==80||stress==81||stress==82||stress==86)firstWait=v.delay;
 if(stress==72||stress==73||stress==74||stress==75||stress==77||stress==78||stress==83||stress==88)firstWait=max(0,v.delay+rnd(13)-6);
 if(stress==73||stress==75||stress==78)firstWait=max(0,v.delay+rnd(31)-15);
 if(stress>=96)firstWait=v.delay;if(stress==83||stress==88)bhp=196000;
 maxhp=bhp;
 spawnlock=max(0,spawnGap()-1);
 if(p.aim>=0){
   noRear=p.decor>=8;
   driver=unsigned(seed)*747796405U+2891336453U;
   state=det(sd+137)&0xffffffffu;
   firstWait=max(0,p.delay+wobble());spawnlock=max(0,(revised?jitter(r.mi,r.ma):spawnGap())-1);
   fire=max(300,p.aim+wobble());hold=max(0,p.hold+wobble());if(flow&&p.hold>=1000000)hold=0;
   charge=p.decor>=0?gun(p.snip).frames:p.snip/16384%10000>=5000?1501:951;when=p.snip/16384%5000+wobble();
 }
 }
 #include "control.inc"
 void add(Spec&d,float x,long long mag,long long am,int boss=0,bool base=false){
 Actor a{};a.d=&d;a.dir=d.enemy?1:-1;a.pos=x;a.serial=++serial;a.boss=boss;a.base=base;auto*s=d.s;
 double hm=mag/10000.,dm=am/10000.;
 if(!d.enemy){hm=dm=1.;if(p.orb&&p.orb<1000000&&d.orb&&(r.g==13||r.g==0)){
   bool use=p.orb<=100||d.id==p.orb%1000;
   if(use){
    int bonus=p.orb<=100?p.orb:p.orb/1000;
    hm=1.+bonus/double(100+(p.decor>=0?baseTalent(d.id,false):0));
    dm=1.+bonus/double(100+(p.decor>=0?baseTalent(d.id,true):0));
   }}
   if(stress==4){hm*=0.95;dm*=0.95;}if(stress==28){hm*=0.98;dm*=0.98;}
 if(stress==50||stress==77){hm*=0.98;dm*=0.98;}if(stress==51){hm*=0.95;dm*=0.95;}
 }else if(stress==4){hm*=1.03;dm*=1.03;}else if(stress==28||stress==50||stress==77){hm*=1.01;dm*=1.01;}else if(stress==51){hm*=1.03;dm*=1.03;}
 a.hp=a.mx=max(1,int(s[0]*hm+1e-6));a.atk[0]=s[3]*dm+1e-6;a.atk[1]=s[59]*dm+1e-6;a.atk[2]=s[60]*dm+1e-6;
 a.barrier=d.ex[5];a.shield=int(d.ex[12]*hm);a.revive=d.ex[2];a.burrows=d.ex[0];
 a.glass=s[58]==2||(!revised&&s[55]==1);
 if(revised&&s[55]>0)a.hitsLeft=s[55];
 if(d.enemy){
 if(d.ex[0]||d.ex[2])res.hard|=1;
 if(d.ex[6]||d.ex[14]||d.ex[18]||d.ex[12]||s[109])res.hard|=2;
 if(d.ex[5]||d.ex[10]||s[81]||s[86]||s[113]||s[84])res.hard|=4;
 if(s[35]||s[37]||s[25]||s[27]||s[24]||s[92]||s[82]||s[31])res.hard|=8;
 if(s[45]||s[59])res.hard|=16;
 }else{
 if(s[109]||s[86]||s[113]||s[35]||s[105]||s[84])res.hard|=32;
 if(s[58]==2||s[55]==1||s[32]||s[43]||s[112])res.hard|=64;
 }
 act.push_back(a);cnt[d.enemy]++;log(d.enemy?"E":"U",d.id,a.serial,a.hp,x);
 }
 int gem(int id)const {
 if(p.orb<1000000)return 0;
 if(p.decor>=0&&(!units[id].orb||(id!=p.ids[0]&&(p.ids.size()<2||id!=p.ids[1]))))return 0;
 return (p.ids[0]==id?p.orb/1000:p.orb)%1000;
 }
 int spawnGap(){return revised?max(1,min(r.mi,r.ma)+rnd(abs(r.ma-r.mi)+1)):jitter(r.mi,r.ma);}
 bool healthGate(const Wave&w)const{return bcu ? min(100.f,100.f*ehp/startBase)<=w.gate : 100LL*ehp<=1LL*startBase*w.gate;}
 int startBase=0;
 void guardState(){
  bool hold=false;
  for(int i=0;i<(int)lines.size();i++)if(r.w[i].boss>0&&lines[i].rem&&healthGate(r.w[i]))hold=true;
  for(const auto &v:act)if(!v.del&&v.dir>0&&v.boss>0&&!v.base)hold=true;
  if(hold!=guarded){guarded=hold;log("guard",int(hold));}
 }
 bool spawn(){
 for(int i=0;i<(int)r.w.size();i++)if(lines[i].at==-1&&r.w[i].gate<100&&(revised?healthGate(r.w[i]):100LL*ehp<=1LL*r.hp*r.w[i].gate))lines[i].at=frame+2*r.w[i].start;
 if(frame<spawnlock||cnt[1]>=r.cap)return false;
 for(int i=0;i<(int)r.w.size();i++){
  auto&w=r.w[i];auto&b=lines[i];if(!b.rem||w.id==r.enemybase||w.kill>(revised?b.losses:res.kills)||b.at>frame)continue;
  if(revised?!healthGate(w):100LL*ehp>1LL*r.hp*w.gate)continue;
  if(b.at<0){b.at=frame+w.start*2;if(b.at>frame)continue;}
  if(!enemies[w.id].id)continue;
  // On an enemy base the first health check consumes one tick before entering.
  if(revised&&r.enemybase&&w.gate<100&&!b.activated&&!w.start){b.activated=true;continue;}
  float x=w.boss?(stress==3?865:stress==5?804:828.5):700;
  add(enemies[w.id],x,1LL*w.mul*r.mul,1LL*w.am*r.mul,w.boss);
  b.rem--;b.at=frame+max(1,jitter(2*w.mi,2*w.ma));spawnlock=frame+max(1,spawnGap());
  return w.boss!=0;
 }return false;
 }
 void buy(){
 if(stress==21&&frame%6!=1)return;if((stress==59||stress==95)&&frame%120<15)return;if(stress==43&&frame%4!=2)return;if(stress==33&&frame%3!=0)return;if(stress==25&&frame%5!=1)return;if(stress==26&&frame%150<13)return;if(stress==44&&frame%150<10)return;if(frame<lock||frame<firstWait||cnt[0]>=r.ucap)return;
 int n=p.ids.size();
 for(int j=0;j<n;j++){
  int k=j;int id=p.ids[k];Spec&u=units[id];
  if(cd[k]>frame)continue;
  if(p.mode==1&&k>0&&qty[0]==0)continue;
  if(p.mode==2&&k==0&&n>1&&qty[1]==0)continue;
  if(p.mode==3&&k==0&&n>1&&qty[1]<2)continue;
  if(p.mode==4&&k==n-1&&ehp==r.hp&&frame<1050)continue;
  if(p.mode==5&&k==0&&frame<750&&ehp==r.hp)continue;
  if(p.mode==6&&k==0&&frame<1050&&ehp==r.hp)continue;
  if(p.mode==7&&k>0&&qty[k]>0&&cd[0]<frame+240&&money<100*(u.cost+units[p.ids[0]].cost))continue;
  if(p.mode==8&&k==0&&qty[0]==0&&frame<450)continue;
  if(p.mode>=20&&p.mode<10000&&k==0&&frame<p.mode)continue;
  if(frame<nextBuy[k])continue;
  if(flow&&p.mode>=1000000){
    // A two-phase plan: delayed last slot, restagger support before and after base contact.
    int plan=p.mode-1000000;
    int gap=plan%4096, early=plan/4096%128, late=plan/524288%128;
    int starter=plan/67108864%8;
    if(k==n-1&&!qty[k]&&n>1){
      if(starter==0){if(frame<firstWait+gap)continue;}
      else if(starter==1){if(!firstgate||frame<firstgate+gap)continue;}
      else if(starter==2){if(firstKill<0||frame<firstKill+gap)continue;}
      else if(starter==3){if(firstHurt<0||frame<firstHurt+gap)continue;}
      else if(starter==4){if(lastShot<0||frame<lastShot+gap)continue;}
      else if(starter==5){if(firstContact<0||frame<firstContact+gap)continue;}
      else if(starter==6){if(frame<charge-gap)continue;}
      else if(starter==7){if(!firstShock||frame<firstShock+gap)continue;}
    }
    if(k<n-1&&qty[k]){
      if(!qty[n-1]&&early==127)continue;
      if(frame<cd[k]+2*(firstgate?late:early))continue;
    }
    if(k==n-1&&qty[k]&&frame<cd[k]+(n==1?2*late:0))continue;
  }else if(p.mode>=300000){
    int op=p.mode/10000,t=p.mode%10000;
    // Reactive openings. Timers refer to visible events or a count.
    if(revised&&op==87&&k==n-1&&(lastEnemyKB<0||frame<lastEnemyKB+t))continue;
    if(revised&&op==88&&k==n-1&&(firstRise<0||frame<firstRise+t))continue;
    if(revised&&op==89&&k<n-1&&qty[k]>=t&&qty[n-1]==0)continue;
    if(revised&&op==90&&k==n-1&&(!firstShock||frame<firstShock+t))continue;
    if(revised&&op==91&&k<n-1&&qty[k]&&frame<cd[k]+t)continue;
    if(revised&&op==92&&k==n-1&&frame+ t < charge)continue;
    if(revised&&op==93&&k==n-1&&(!sniperNum||lastShot<0||frame<lastShot+t))continue;
    if(revised&&op==94&&k<n-1&&qty[k]>=t&&!firstgate)continue;
    if(op==63&&k==n-1&&(baseStrike<0||frame<baseStrike+t))continue;
    if(op==64&&k==n-1&&res.kills<t)continue;
    if(op==65&&k==0&&qty[k]>=t&&!firstgate)continue;
    if(op==66&&k==0&&qty[k]&&frame<cd[k]+t&&!firstgate)continue;
    if(op==67&&k==n-1&&(!firstgate||frame<firstgate+t))continue;
    if(op==68&&k<n-1&&qty[k]>=t&&!qty[n-1])continue;
    if(op==68&&k==n-1&&qty[0]<t)continue;
    if(op==69&&k==n-1&&cnt[1]<t&&!qty[k])continue;
    if(op==70&&k<n-1&&qty[k]&&!qty[n-1]&&money<100*(u.cost+units[p.ids[n-1]].cost))continue;
    if(op==71&&k==n-1&&!qty[k]&&(!res.shock||frame<firstgate+t))continue;
    // Counterattack after a reward, lure to a visible distance, or save for an expensive slot.
    if(op==72&&k==n-1&&(firstKill<0||frame<firstKill+t))continue;
    if(op==73&&k==n-1&&!qty[k]){
      bool near=false;
      for(auto&v:act)if(v.dir>0&&v.target()&&!v.base&&v.d->id!=23&&
          (mybase-v.pos)*100<=(mybase-enemybase)*t){near=true;break;}
      if(!near)continue;
    }
    if(op==74&&k<n-1&&qty[k]>=t&&cd[n-1]<frame+180&&money<100*(u.cost+units[p.ids[n-1]].cost))continue;
    if(op==80&&!firstgate&&((k<n-1&&qty[k])||(k==n-1&&(res.firstspawn<0||frame<res.firstspawn+t))))continue;
    if(op==81&&k==n-1&&(enemyWind<0||frame<enemyWind+t))continue;
    if(op==82&&k<n-1&&qty[k]&&!firstgate&&frame<cd[k]+t)continue;
    if(op==83&&k==n-1&&(enemyStrike<0||frame<enemyStrike+t))continue;
    if(op==84&&k==n-1&&(!firstgate||frame<firstgate+t))continue;
    if(op==85&&k==n-1&&(firstKill<0||frame<firstKill+t))continue;
    if(op==86&&k==n-1&&!qty[k]){
      bool near=false;for(auto&v:act)if(v.dir<0&&v.alive&&v.pos<=enemybase+t){near=true;break;}if(!near)continue;
    }
    if(op==75&&k<n-1&&qty[k]&&!firstgate&&frame<cd[k]+t)continue;
    if(op==30&&k==0&&qty[0]>=t && !qty[1])continue;
    if(op==31&&k==0&&qty[0]>=t && !qty[1])continue;
    if(op==31&&k==1&&qty[0]<t)continue;
    if(op==32&&k==1&&frame<t)continue;
    if(op==33&&k==0&&qty[0]&&frame<t)continue;
    if(op==34&&k==0&&qty[0]>=2&&frame<t)continue;
    if(op==35&&k==0&&qty[0]>=3&&frame<t)continue;
    if(op==36&&k>=1&&frame<t)continue;
    if(op==37&&k==1&&frame<t)continue;
    if(op==38&&k==0&&!qty[1]&&qty[0]>=t)continue;
    if(op==38&&k==1&&qty[0]<t)continue;
    if(op==39&&k>=2&&frame<t)continue;
    if(op==40&&k>0&&!qty[0])continue;
    if(op==41&&k==0&&frame<t)continue;
    if(op==42&&k>=2&&!qty[1])continue;
    if(op==43&&k>=2&&frame<t)continue;
    if(op==44&&k>0&&qty[0]<t)continue;
    if(op==45&&k>0&&qty[0]<t)continue;
    if(op==46&&k==0&&frame<t)continue;
    if(op==47&&k==1&&frame<t)continue;
    if(op==48&&k!=0&&frame<t)continue;
    if(op==49&&k==0&&qty[k]>=1&&frame<t)continue;
    if(op==50&&k==n-1&&frame<t)continue;
    if(op==51&&k==0&&frame<t)continue;
    if(op==52&&k>=1&&frame<t)continue;
    if(op==53&&k==0&&qty[k]&&frame<t)continue;
    if(op==54&&k==0&&qty[k]>=2&&frame<t)continue;
    if(op==55&&k==0&&qty[k]>=t&&ehp==r.hp)continue;
    if(op==56&&k==0&&qty[k]>0&&frame<t+firstWait)continue;
    if(op==57&&k==0&&qty[k]>=2&&frame<t+firstWait)continue;
    if(op==58&&k==0&&qty[k]>=3&&frame<t+firstWait)continue;
    if(op==59&&k==0&&qty[k]>=4&&frame<t+firstWait)continue;
    if(op==60&&k==0&&qty[k]>0&&qty[k]%2==0&&money<225000&&ehp==r.hp)continue;
    if(op==61&&k==0&&qty[k]&&frame<t)continue;
    if(op==62&&k>0&&qty[k]&&cd[0]-frame<180&&money<100*(u.cost+units[p.ids[0]].cost)&&!qty[0])continue;
  }
  if(p.mode>=10000){
    int op=p.mode/10000,t=p.mode%10000;
    if(op==1&&k==1&&frame<t)continue;
    if(op==2&&k==0&&qty[k]&&frame<t)continue;
    if(op==3&&k==1&&qty[k]&&frame<t)continue;
    if(op==4&&k==0&&frame<t)continue;
    if(op==5&&k==1&&qty[k]>=t&&ehp==r.hp)continue;
    if(op==6&&k==1&&qty[k]>=t&&frame<2100)continue;
    if(op==7&&k==1&&frame<firstWait+t)continue;
    if(op==8&&k==0&&frame<firstWait+t)continue;
    if(op==9&&k==1&&qty[0]<t)continue;
    if(op==10&&k>0&&frame<firstWait+t)continue;
    if(op==11&&k==2&&frame<firstWait+t)continue;
    if(op==12&&k==0&&ehp==r.hp&&qty[k]>=t)continue;
    if(op==13&&k==1&&ehp==r.hp&&frame<t)continue;
    if(op==14&&k==1&&qty[0]<t&&cd[0]<=frame+100&&money<(u.cost+units[p.ids[0]].cost)*100)continue;
    if(op==15&&k==0&&qty[0]>=t)continue;
    if(op==16&&k==1&&qty[1]>=t)continue;
    if(op==17&&k==1&&frame<t)continue;
    if(op==18&&k==0&&qty[0]>0&&frame<t)continue;
    if(op==19&&k==0&&qty[0]==0&&frame<t)continue;
    if(op==20&&k==2&&qty[0]+qty[1]<t)continue;
    if(op==21&&k==2&&frame<t&&ehp==r.hp)continue;
    if(op==22&&k==1&&frame<t&&ehp==r.hp)continue;
    if(op==23&&k==0&&frame<t&&ehp==r.hp)continue;
    if(op==24&&k==0&&qty[0]>0&&qty[1]==0)continue;
    if(op==25&&k==1&&qty[1]==0&&qty[0]<1)continue;
    if(op==26&&k==0&&qty[0]>0&&frame<t)continue;
    if(op==27&&k==0&&qty[1]<1&&frame<t)continue;
    if(op==28&&k==0&&qty[0]==1&&frame<t)continue;
  }
  if(p.mode==9&&frame<750&&k==n-1)continue;
  if(p.mode==10&&qty[k]&&k==1&&frame-cd[k]<120)continue;
  if(p.mode==11&&k==0&&qty[0]>0&&frame-cd[0]<120)continue;
  if(p.mode==12&&k==0&&frame<720&&ehp==r.hp&&qty[0])continue;
  if(p.mode==13&&k>0&&!qty[0])continue;
  if(p.mode==14&&k==0&&ehp==r.hp)continue;
  if(p.mode==15&&k==0&&qty[1]<3)continue;
  if(p.mode==16&&k==0&&qty[1]<1)continue;
  if(p.mode==17&&k>0&&qty[0]<2)continue;
  if(p.mode==18&&k==1&&qty[1]>2&&cd[0]-frame<80&&money<(u.cost+units[p.ids[0]].cost)*100)continue;
  if(p.mode==19&&k==1&&qty[1]>=2&&cd[0]-frame<45&&money<(u.cost+units[p.ids[0]].cost)*100)continue;
  int value=u.cost;
 if((qty[k]&1)&&gem(id)==10)value=(value*70+99)/100;
  if((qty[k]&1)&&gem(id)==12)value=(value*80+99)/100;
 if(money<value*100){
   if((p.mode/10000==40||p.mode/10000==45||p.mode/10000==46||p.mode==1||p.mode==7||p.mode/10000==17||p.mode/10000==24)&&k==0)break;
   continue;
  }
  if((stress==3||stress==5||stress==6)&&rnd(4)>0)break;
  if((stress==8||stress==9||stress==10||stress==11||stress==12||stress==13)&&rnd(3)>0)break;
  if(stress>=45&&stress!=71&&stress!=79&&stress!=80&&stress!=81&&stress!=82&&stress!=86&&stress!=45&&stress!=54&&stress!=61&&stress!=62){
   if(rnd(stress==72||stress==74||stress==77||stress==83||stress==88?3:stress==46||stress==53?3:stress==47||stress==50||stress==51?4:5)>0)break;
 }
 money-=value*100;add(u,mybase+100,10000,10000);
  int gap=(stress==4?6:stress==3?rnd(6):stress==5?rnd(4):stress==6?rnd(6):0);
  if(stress==8||stress==9||stress==10)gap=rnd(5);
  if(stress==11)gap=rnd(9);
  if(stress==12)gap=4;
  if(stress==13)gap=rnd(4);
 if(stress>=14&&stress<=17)gap=3*(stress-13);
 if(stress==18)gap=rnd(8);
 if(stress==19)gap=rnd(4);
 if(stress==20)gap=rnd(8);
 if(stress==21)gap=rnd(5);
 if(stress==22)gap=rnd(7);
 if(stress==23)gap=rnd(5);
 if(stress==24)gap=rnd(6);
  if(stress>=25)gap=rnd(5);
  if(stress>=39)gap=rnd(7);
  if(stress==44)gap=3+rnd(7);
  if(stress==33)gap=6+rnd(6);
  if(stress==34)gap=3+rnd(7);
 if(stress>=45)gap=stress==45||stress==54?0:stress==46||stress==53?rnd(4):stress==48||stress==49?5+rnd(8):stress==61?15:stress==62?30:rnd(7);
  if(stress>=71)gap=(stress==71||stress==79||stress==80||stress==81||stress==82||stress==86||stress>=96?0:stress==73||stress==75?rnd(7):stress==78?6+rnd(6):rnd(4));
  if(p.decor>=0&&qty[k]%2)act.back().ability=gem(id);
  int cdval=p.decor>=0?frameCost(u.cd,gem(id),qty[k]):(!(qty[k]&1)&&gem(id)==11)?max(60,(u.cd*85+99)/100):u.cd;
 if((qty[k]&1)&&gem(id)==13)act.back().refund=u.cost*50;
  if((qty[k]&1)&&gem(id)==14)act.back().refund=u.cost*30;
  cd[k]=frame+cdval+gap;qty[k]++;res.action[k]++;
  lock=frame+(stress==44?9:stress>=14? (stress<=17?3*(stress-13):4+rnd(6)):stress>=3?3:1);if(stress>=45)lock=frame+(stress==45||stress==54?2:stress==46||stress==53?3+rnd(4):stress==48||stress==49?6+rnd(8):5+rnd(6));
 if(stress>=71)lock=frame+(stress==71||stress==79||stress==80||stress==81||stress==82||stress==86||stress>=96?2:stress==73||stress==75?5+rnd(5):stress==78?7+rnd(5):3+rnd(4));
 if(p.mode/10000==18||p.mode/10000==25){
  if(qty[k]==1&&k==0)nextBuy[1]=frame+p.mode%10000;
 }
 if(id==25&&res.mFirst<0)res.mFirst=frame;res.casts++;if(res.firstspawn<0)res.firstspawn=frame;
  break;
 }
 }
 float basepos(const Actor&a)const{return a.dir>0?mybase:enemybase;}
 bool canAttack(const Actor&a,const Actor&b)const{
  return b.target()||(revised&&!b.del&&b.down>=14&&a.d->s[98]);
 }
 bool close(const Actor&a)const{
 auto*s=a.d->s;float d=(basepos(a)-a.pos)*a.dir;
 // A stationary attacking enemy fortress can still acquire allied targets.
 if(bcu){
  // The detection interval still bounds the initial target list.
  int limit=s[45]?min(s[5],a.d->bcuTouch):s[5];
  if(d<=limit&&!(a.d->enemy&&r.enemybase&&a.base))return true;
 }else if(exactMode){float touch=(s[45]>0&&s[44]>s[5])?float(s[44]):float(s[5]);if(d<=touch&&!(a.d->enemy&&r.enemybase&&a.base))return true;}else if(d<=s[5]&&!(a.d->enemy&&r.enemybase&&a.base)){
  if(!s[45]||s[44]<=0||d<=s[44]||s[45]<0)return true;
 }
 for(auto&b:act)if(a.dir!=b.dir&&canAttack(a,b)&&!(flow&&b.base)){
  float y=(b.pos-a.pos)*a.dir;
  if(y>=-s[9]&&y<=s[5])return true;
 }
 return false;
 }
 void advance(Actor&a){
 if(a.expire){if(a.expire<=frame){a.del=true;cnt[0]--;return;}if(!a.kb)return;}
 auto*s=a.d->s;
 if(a.cool>0)--a.cool;
 if(a.evade>0)--a.evade;if(a.slow>0)--a.slow;if(a.stun>0)--a.stun;if(a.weak>0)--a.weak;if(a.curse>0)--a.curse;
 if(a.down){if(--a.down==0){a.hp=max(1,int(1LL*a.mx*a.d->ex[4]/100));a.alive=1;a.walking=1;if(revised)log("revive",a.d->id,a.serial,a.hp);}return;}
 // Dig and emerge are targetable. Only travel underground is invulnerable.
 if(p.decor>=0&&!a.kb&&(a.diving||a.dig||a.emerging)){
  if(a.stun)return;
  if(a.diving){
   if(--a.diving>0)return;
   a.dig=1;a.remain=a.d->ex[1]/4.f;log("under",a.d->id,a.serial,a.pos);
  }
  if(a.dig){
   if(a.remain<0||(basepos(a)-a.pos)*a.dir<=(bcu?a.d->bcuTouch:s[5])){
    a.dig=0;a.emerging=(flow||exactMode)?burrowFrames(a.d->id,true):31;if(firstRise<0)firstRise=frame;log("surface",a.d->id,a.serial,a.pos);
   }else{
    float delta=a.slow?.25f:s[2]*.5f;
    a.pos+=a.dir*delta;a.remain-=delta;return;
   }
  }
  if(a.emerging&&--a.emerging==0){a.walking=1;log("rise",a.d->id,a.serial,a.pos);}
  return;
 }
 if(a.dig){if(--a.dig==0){a.pos+=a.dir*a.d->ex[1]/4.;a.pos=min(mybase,max(enemybase,a.pos));a.walking=1;}return;}
 if(a.kb){
  if(--a.kb==0){
   if(a.hp<=0){
    if(a.dir>0&&a.d->ex[14]&&chance(a.d->ex[14],true)){
     fx.push_back({a.d,a.pos+(a.d->ex[15]+rnd(a.d->ex[16]))/4.f,1,a.atk[0],0,2,a.d->ex[17],0,0,a.serial,{}});
    }
    if(a.revive&&!a.zk){a.down=max(1,a.d->ex[3]);if(revised)log("corpse",a.d->id,a.serial,a.down);if(a.revive>0)a.revive--;return;}
    if(a.dir>0&&!a.base){res.kills++;if(firstKill<0)firstKill=frame;money=min(1650000,money+a.d->drop*(stress==4?370:stress==31?300:395)*(1+a.bonus));log("K",a.d->id,a.serial);}
    else {if(revised&&a.dir<0&&a.d->id!=3599)unitLoss();money=min(1650000,money+a.refund);if(a.ability==20&&frame>=shotFrame&&frame<shotFrame+charge)advanceCharge=min(advanceCharge+15,charge);log("D",a.d->id,a.serial);}
    a.del=true;cnt[a.d->enemy]--;return;
   }
   if(a.d->ex[12]&&(!flow||a.healthKB)){
     int restored=int(a.d->ex[12]*(a.mx/(double)a.d->s[0])*a.d->ex[13]/100.);
     a.shield=flow?restored:max(a.shield,restored);
     if(flow)log("shield",a.d->id,a.serial,a.shield);
   }
   a.walking=false;
  }else{
   float dx=a.knock/a.kb;
   if(flow&&a.kblen<0)dx=a.kb==11?a.knock:0;
   if(a.kblen==11&&a.knock>0)dx=a.knock*(2*a.kb-1)/(a.kb*a.kb);if(stress==29||stress==34||stress==40)dx=a.knock*2/(a.kb+1);a.knock-=dx;
   a.pos-=a.dir*dx;
   if(a.dir>0)a.pos=max(a.boss?float(stress==5?840:828.5):float(stress==5?600:0),a.pos);
   else a.pos=min(mybase+800,a.pos);
  }
  return;
 }
 if(!a.wind&&!a.stun&&(a.walking||stress==19||stress==40)&&!a.base&&!close(a)){
  a.pos+=a.dir*(a.slow?0.25f:s[2]*.5f);
  if(a.dir>0)a.pos=min(mybase+10,a.pos);else a.pos=max(enemybase-10,a.pos);
 }
 }
 bool modified(Spec&d,int idx) {return (idx==0&&!d.s[59])||d.s[63+idx];}
 int damage(Spec&d,Actor&b,int atk,int flags,int kind,bool cursed,int src){
  auto*s=d.s;auto*t=b.d->s;int shared=d.tg&b.d->tg;
  bool anti=!d.enemy&&shared&&!cursed,arm=d.enemy&&shared&&!b.curse;
  bool fruit=shared&FRUIT;
  bool effect=d.enemy||anti;
  if(!d.enemy&&s[32]&&!anti)return 0;
  if(revised&&b.base)atk*=s[34]?4:1;
  if(d.enemy&&b.ability==22){if(b.evade)return 0;if(chance(10)){b.evade=30;return 0;}}
  if(b.evade&&(b.d->enemy||arm||t[105]))return 0;
  if(kind==1&&(t[46]||t[47]))return 0;
  if(kind==2&&t[91])return 0;
  if(kind==3&&t[116])return 0;
  if((b.d->enemy||arm)&&chance(t[84],b.d->enemy)){b.evade= (stress!=32&&arm&&fruit)?(t[85]*6/5):t[85];return 0;}
  if(d.enemy&&t[105]&&(d.tg&BEAST)&&chance(t[106])){b.evade=t[107];return 0;}
  double h=atk;
  if(anti){if(s[23])h*=(gem(d.id)==9&&(shared&1))?2.1:fruit?1.8:1.5;if(s[30])h*=fruit?4:3;if(s[81])h*=fruit?6:5;}
  if(arm){if(t[23])h*=fruit?.4:.5;if(t[29])h*=fruit?.2:.25;if(t[80])h*=fruit?1./7:1./6;}
  if(!d.enemy){
   if(s[97]&&(b.d->tg&BARON))h*=1.6;
   else if(p.decor>=0&&gem(d.id)==21&&(b.d->tg&BARON))
    for(auto &v:act)if(v.serial==src&&v.ability==21){h*=1.6;break;}
   if(s[105]&&(b.d->tg&BEAST))h*=2.5;
   if(s[111]&&(b.d->tg&SAGE))h*=1.2;
   if(s[53]&&(b.d->tg&WITCH))h*=5;
   if(s[77]&&(b.d->tg&EVA))h*=5;
  }else{
   if(t[97]&&(d.tg&BARON))h*=.7; if(((p.snip>>1)&(1|2|4|32|64|128|256))&d.tg)h*=.85;
   if(t[105]&&(d.tg&BEAST))h*=.6;
   if(t[111]&&(d.tg&SAGE))h*=.5;
   if(t[53]&&(d.tg&WITCH))h*=.05;
   if(t[77]&&(d.tg&EVA))h*=.10;
  }
  if(d.enemy){
 int m=gem(b.d->id);
 if(p.decor>=0){
   if(armoured(m)&d.tg)h*=.8;
   if(b.ability==21&&(d.tg&BARON)&&!t[97])h*=.7;
   if(kind==1)h*=attenuate(p.decor%8,WAVE,m,15);
   if(kind==2)h*=attenuate(p.decor%8,SURGE,m,31);
   if(kind==3&&m==32)h*=.5;
 }else if((m==1&&(d.tg&1))||(m==2&&(d.tg&2))||(m==3&&(d.tg&32))||(m==4&&(d.tg&512)))h*=0.80;
 if(m==9&&(d.tg&1)&&arm&&(p.decor<0||t[23]))h*=.9;
 if((p.snip&4096)&&kind==2)h*=.85;
 }
 if(flags&2)h*=(100+s[83])*.01;
  if(flags&1)h*=2;
  else if((!d.enemy&&(b.d->tg&METAL))||(d.enemy&&t[43]))h=atk>0?1:0;
  if(b.barrier){if((flags&4)||h>b.barrier||(flow&&int(h+1e-5)==b.barrier)){b.barrier=0;if(!(flags&4))return 0;}else return 0;}
  if(b.shield){if(flags&8)b.shield=0;else{b.shield=max(0,b.shield-int(h));return 0;}}
  if(effect){
   int dec=d.enemy?p.decor%8:-1,m=dec>=0?gem(b.d->id):0;
   double time=anti&&fruit?1.2:1.;
   if((!d.enemy&&!s[111]&&(b.d->tg&SAGE))||(d.enemy&&(d.tg&SAGE)&&t[111]))time*=.3;
   if((flags&16)&&!t[48])b.shove=anti&&fruit?3:1;
   if((flags&32)&&!t[49])b.stun=max(b.stun,int(s[26]*time*attenuate(dec,STOP,m,29)));
   if((flags&64)&&!t[50])b.slow=max(b.slow,int(s[28]*time*attenuate(dec,SLOW,m,17)*((dec>=0&&b.d->id==19)?.3:1.)));
   if((flags&128)&&!t[51]){b.weak=max(b.weak,int(s[38]*time*attenuate(dec,WEAK,m,30)*((p.snip&8192)&&d.enemy?.85:1.)));b.weaken=s[39];}
   if((flags&256)&&!t[79])b.curse=max(b.curse,int(s[93]*time*attenuate(dec,CURSE,m,18)));
   if((flags&512)&&!t[90])h+=b.mx*(double)d.ex[11]/100.*attenuate(dec,TOXIC,m,16);
   if((flags&1024)&&!t[75]){b.warp=d.ex[8]/4;b.wtime=d.ex[7]+(stress==5?28:stress==3?14:22);}
  }
  if(s[52]||(p.decor<0&&s[98]))b.zk=true;
  if(s[33])b.bonus=1;
  int val=(int)(h+.00001);
  b.pending+=val;
  if(val>0){
   if(res.firsthit<0&&!d.enemy)res.firsthit=frame;
   if(flow&&d.enemy&&firstHurt<0&&b.d->id!=3599)firstHurt=frame;
   if(d.enemy)res.maxtaken=max(res.maxtaken,val);
   if(trace)log(d.enemy?"*e":"*u",d.id,src,b.d->id,b.serial,b.pos,val,b.hp-b.pending,kind);
  }
  return val;
 }
 int fflags(Spec&d){
  int*s=d.s,flags=0;
  const int arr[]={s[31],s[82],s[70],s[95],s[24],s[25],s[27],s[37],s[92],d.ex[10],d.ex[6]};
  for(int i=0;i<11;i++)if(chance(arr[i],d.enemy))flags|=1<<i;
  return flags;
 }
 void strike(Actor&a,int j){
  auto&d=*a.d;auto*s=d.s;int dir=a.dir;int raw=a.atk[j];bool cursed=a.curse,proc=modified(d,j);
  if(a.weak)raw=raw*a.weaken/100;
  if(s[40]&&(long long)a.hp*100<=(long long)a.mx*s[40])raw+=int(1LL*raw*s[41]/100);
  int idx=(j>0&&s[99+(j-1)*3])?100+(j-1)*3:44;
  bool ld=s[idx+1]!=0;
  float low=ld?min(s[idx],s[idx]+s[idx+1]):-s[9],high=ld?max(s[idx],s[idx]+s[idx+1]):s[5];
  if(dir>0&&enemyStrike<0&&d.id!=23)enemyStrike=frame;
  if(record)log("swing",a.serial,int(a.pos),int(a.pos+dir*low),int(a.pos+dir*high));
  float bas=(basepos(a)-a.pos)*dir;
  bool castle=(dir>0||!r.enemybase)&&bas<=high&&(ld||bas>=low);
  if(stress==5&&ld&&bas<low)castle=false;
  int flags=proc?fflags(d):0;
  if(revised&&cursed&&d.enemy)flags&=15;if(stress==24&&!d.enemy)flags&=~16;
  int list[NM];int n=0;float nearest=castle?bas:1e8;
  for(int i=0;i<(int)act.size();i++){auto&b=act[i];if(b.dir==dir||!canAttack(a,b))continue;
   float dis=(b.pos-a.pos)*dir;if((dis<low&&!(revised&&b.base&&ld))||dis>high)continue;
   if(noRear&&!d.enemy&&!ld&&dis<0)continue;
   if(!d.enemy&&s[32]&&(!(d.tg&b.d->tg)||cursed))continue;
   if(!s[12]){
    if(dis>nearest)continue;
    if(dis==nearest){if(stress==5&&d.enemy&&castle)continue;if(rnd(n+1+castle))continue;}
    n=0;nearest=dis;castle=false;
   }list[n++]=i;
  }
  for(int i=0;i<n;i++){
   auto &b=act[list[i]];
   if(revised&&b.down){
    if(s[52]){b.down=0;b.revive=0;b.kb=1;b.zk=true;log("purge",d.id,b.serial);}
    continue;
   }
   int tflags=flags;if(exactMode&&proc){tflags=fflags(d);if(cursed&&d.enemy)tflags&=15;if(stress==24&&!d.enemy)tflags&=~16;}int hit=damage(d,b,raw,tflags,0,cursed,a.serial);
   if(p.decor>=0&&hit){
    float dist=(b.pos-a.pos)*dir;
    if(!d.enemy&&!ld&&dist<0)res.rear++;
    if(trace)log("direct",a.serial,b.serial,d.id,b.d->id,a.pos,b.pos,dist,low,high,hit);
   }
  }
  if(castle){int h=raw*(s[34]?4:1);if(flags&1)h*=2;if(flags&2)h=int((long long)h*(100+s[83])/100);
   if(dir>0){if(baseStrike<0)baseStrike=frame;bhp-=h;log("ally",d.id,a.serial,h);}else{
    if(revised&&guarded){log("blocked",d.id,a.serial,h);h=0;}
    if(!r.guard||revised||res.kills>0)ehp-=h;
    if(res.first<0)res.first=frame;
    if(d.id==25&&res.mHit<0)res.mHit=frame;res.basehits++;log("castle",d.id,a.serial,h,a.pos);
   }
  }
  if(castle||n){
   int fl=flags+(cursed?2048:0);
   if(proc&&chance(s[35],d.enemy)&&(stress!=13||d.enemy))fx.push_back({&d,a.pos,dir,s[94]?raw/5:raw,0,1,s[36],s[94],fl,a.serial,{}});
   if(proc&&chance(s[86],d.enemy))fx.push_back({&d,a.pos+dir*(s[87]+rnd(s[88]))/4.f,dir,s[108]?raw/5:raw,0,2,s[89],0,fl,a.serial,{}});
   if(proc&&chance(s[113],d.enemy)&&(n||(stress!=7&&stress!=41&&stress!=42&&stress!=58&&stress!=96))){
    float point=a.pos+dir*(s[114]+rnd(s[115]))/4.f;
    for(int st=0;st<3;st++)fx.push_back({&d,point,dir,raw,-st*10,3,st,0,fl,a.serial,{}});
   }
  }
 }
 void effects(){
  for(auto&f:fx){
   int t=++f.age;
   float lo,hi;int mul=100;
   if(f.kind==1){
    int delay=revised&&f.span?3:stress==3||stress==91?7:stress==92?3:5,it=f.span?1:3;if(t<delay||(t-delay)%it)continue;
    int lev=(t-delay)/it;if(lev>=f.val){f.kind=0;continue;}
    lo=(f.dir>0?-32.75f:-67.5f)+lev*200;hi=lo+(f.dir>0?500:400);
   }else if(f.kind==2){
    if(t<(stress==38?12:15))continue;
    if(t>=(stress==38?12:15)+20*f.val){f.kind=0;continue;}
    lo=-250;hi=125;if((t-(stress==38?12:15))%20==0)f.hit.clear();
   }else{
    int pre=exactMode?10:(stress==98||stress==5||stress==55?12:stress==97||stress==3||stress==56?10:11);
    if(t<pre)continue;
    if(t>pre+(revised?15:stress==23||stress==42?0:stress==7?9:stress==57?15:14)){f.kind=0;continue;}
    int z=f.val;
    lo=z?-25+z*100:0;hi=75+z*100;mul=100-z*30;
   }
   if(revised&&f.kind==1){
    // A wave shield anywhere in this segment stops the segment before any damage is applied.
    bool blocked=false;
    for(const auto&b:act)if(b.dir!=f.dir&&b.target()&&b.d->s[47]&&(b.pos-f.x)*f.dir>=lo&&(b.pos-f.x)*f.dir<=hi){blocked=true;break;}
    if(blocked){f.kind=0;continue;}
   }
   for(auto&b:act){
    if(b.dir==f.dir||!b.target()||(b.base&&(!revised||f.kind==1)))continue;
    float pos=(b.pos-f.x)*f.dir;if(f.kind==3)pos=abs(pos);
    if(pos<lo||pos>hi||(revised&&f.kind==3&&f.val&&pos==lo))continue;
    if(f.kind==1&&b.d->s[47]){f.kind=0;break;}
    if(find(f.hit.begin(),f.hit.end(),b.serial)!=f.hit.end())continue;
    f.hit.push_back(b.serial);damage(*f.d,b,int((long long)f.atk*mul/100),f.flg,f.kind,f.flg&2048,f.src);
   }
  }fx.erase(remove_if(fx.begin(),fx.end(),[](auto&f){return !f.kind;}),fx.end());
 }
 void swing(Actor&a){
  if(a.expire)return;
  if(a.diving||a.emerging||!a.target())return;auto&d=*a.d;auto*s=d.s;
  if(!a.wind){
   if(close(a)){
    a.walking=0;
    if(p.decor>=0&&s[32]&&!d.enemy){
     bool ok=basepos(a)>=a.pos-s[5];
     if(!a.curse)for(auto&v:act)if(v.dir>0&&v.target()&&(v.d->tg&d.tg)&&a.pos-v.pos>=-s[9]&&a.pos-v.pos<=s[5]){ok=true;break;}
     if(!ok)return;
    }
    if(!a.stun&&(!a.cool||(revised&&a.burrows))&&a.hitsLeft!=0){
     if(a.burrows&&abs(basepos(a)-a.pos)>(bcu?a.d->bcuTouch:s[5])){log("dig",a.d->id,a.serial,a.pos);if(p.decor>=0)a.diving=(flow||exactMode)?burrowFrames(a.d->id,false):31;else a.dig=(stress==89?55:stress==90?18:35)+max(0,d.ex[1])/max(1,s[2]*2);if(a.burrows>0)a.burrows--;return;}
     if(flow&&a.dir<0&&firstContact<0)firstContact=frame;
     a.wind=1;if(a.dir>0&&enemyWind<0&&a.d->id!=23)enemyWind=frame;
    }
   }else a.walking=1;
  }
  if(a.wind&&!a.stun){
   if(a.wind==max(1,s[13]))strike(a,0);
   if(a.atk[1]&&a.wind==s[61])strike(a,1);
   if(a.atk[2]&&a.wind==s[62])strike(a,2);
   int last=a.atk[2]?s[62]:a.atk[1]?s[61]:s[13];
   if(a.wind==last){if(a.hitsLeft>0)a.hitsLeft--;a.cool=bcu?max(0,d.bcuTba):exactMode?(s[4]>0?max(0,s[4]*2-1):0):max(0,s[4]*2+((stress==19||stress==39)&&s[4]?1:0));}
   if(++a.wind>d.anim){
    a.wind=0;
    if(a.glass&&(!revised||a.hitsLeft<=0)){a.hp=0;a.alive=false;a.kb=1;}
   }
  }
 }
 void post(Actor&a,bool shock){
  if(a.del||a.down||a.dig||a.kb>0)return;
  auto*s=a.d->s;
  int ext=(long long)a.hp*max(1,s[1])%a.mx;if(!ext)ext=a.mx;
  bool hb=(a.pending>0&&(long long)a.pending*max(1,s[1])>=ext);
  a.hp-=a.pending;a.pending=0;if(a.hp>0){a.zk=false;a.bonus=0;}
  if(a.base){
   if(revised&&guarded)a.hp=ehp;
   if(revised&&a.hp<ehp){
    if(res.first<0)res.first=frame;
    res.basehits++;log("fortress",a.d->id,a.serial,ehp-a.hp);
   }
   ehp=a.hp;return;
  }
  if(a.hp<=0&&!a.lethal&&chance(s[42],a.dir>0)){a.lethal++;a.hp=1;if(revised){a.zk=false;a.bonus=0;}}
  int k=0;float delta=0;
  if(a.hp<=0||hb){k=23;delta=stress==5?330:345;}
  else if(a.wtime){k=a.wtime;delta=a.warp;log("warp",a.d->id,a.serial,delta);}else if(a.shove==3){k=11;delta=214.5;}else if(a.shove==2){k=11;delta=55;}else if(a.shove&&!s[48]){k=11;delta=165;}
  if(a.dir<0&&k==11&&a.shove==1&&p.decor>=0&&gem(a.d->id)==19)delta*=.5;
  if(!k&&shock&&a.dir<0&&!s[56]){k=47;delta=705;}
  // Natural hitback refreshes Aku shields. Forced displacement and Sniper do not.
  a.healthKB=hb;
  bool linear=flow&&k==11&&a.shove==2, warping=flow&&a.wtime&&k==a.wtime&&!hb&&a.hp>0;
  a.shove=0;a.wtime=0;
  if(k){
   if(a.dir>0&&a.hp>0&&lastEnemyKB<0)lastEnemyKB=frame;
   a.diving=a.emerging=0;
   a.kb=k+(stress==94||stress==5||stress==11||stress==39?1:0);a.knock=delta;a.kblen=warping?-k:linear?0:k;a.wind=0;a.walking=0;
   if(a.hp<=0){a.alive=false;if(flow&&a.dir<0&&a.d->id!=3599)lossCount++;}
   if(a.hp<=0&&a.dir>0&&((r.name=="他-17-0"&&a.d->id==606)||(r.name=="他-18-0"&&a.d->id==607)||(r.name=="開眼-62-0"&&a.d->id==40)||(r.name=="零レ-165-0"&&a.d->id==416)||(r.name=="真レ-43-1"&&a.d->id==430)||(r.name=="真レ-259-1"&&a.d->id==46)||(r.name=="真レ-178-1"&&a.d->id==426)||(r.name=="零レ-27-1"&&a.d->id==56)||(r.name=="零レ-82-1"&&a.d->id==207))&&res.ko<0)res.ko=frame;if(trace)log(a.hp<=0?"fatal":"kb",a.d->id,a.serial,a.hp,a.pos,delta);
  }
 }
 void sniper(){
  if(!(p.snip&1))return;
  if(p.aim>=0){
    if(frame==295&&fire>300)log("off",0);
    if(fire>300&&frame==fire-5&&(!sniperNum||hold>0))log("on",0);
    if(sniperNum&&hold>0&&frame==fire-5-hold)log("off",0);
  }
  if(revised&&hitshot>0&&frame>=hitshot){
   // Lock through wind-up, then update the leading visible target as the projectile travels.
   bullet-=shotStep;
   Actor* lead=nullptr;
   for(auto &v:act)if(v.dir>0&&v.target()&&!v.base&&v.d->id!=23&&(!lead||lead->pos<v.pos))lead=&v;
   if(lead&&bullet<=lead->pos){
    hitshot=-1;
    if(flow&&lead->shield){
     lead->shield=max(0,lead->shield-maxhp/20);log("absorb",lead->d->id,lead->serial,lead->shield);
    }else if(flow&&lead->barrier){
     if(maxhp/20>=lead->barrier)lead->barrier=0;
     log("absorb",lead->d->id,lead->serial,lead->barrier);
    }else if(!lead->shield&&!lead->barrier){
     lead->pending+=(lead->d->tg&METAL)?1:maxhp/20;
     if(!flow||!lead->shove)lead->shove=2;if(lastShot<0)lastShot=frame;log("shot",lead->d->id,lead->serial);
    }
   }else if(bullet<0)hitshot=-1;
  }
  if(!revised&&frame==hitshot){for(auto&v:act)if(v.serial==hitid&&v.target()){if(v.barrier>0||v.shield>0)break;v.pending+=(v.d->tg&METAL)?1:(stress==4?10600:maxhp/20);v.shove=2;log("shot",v.d->id);break;}}
  // Sniper timing. A shot already in flight still lands.
  int sw=(p.snip>>10)&3;
  if((sw==1&&!res.casts)||(sw==2&&!firstgate)||(sw==3&&firstgate))return;
  if(frame<fire)return;
  float x=-999;int chosen=0;
  for(auto&v:act)if(v.dir>0&&v.target()&&!v.base&&v.pos>x&&v.d->id!=23){chosen=v.serial;x=v.pos;}
  if(chosen){hitid=chosen;if(record)log("lock",chosen,int(x));
  if(p.aim>=0){++sniperNum;hitshot=frame+10+max(1,int(ceil((mybase-x+442.5)/375)));if(revised){hitshot=frame+10;bullet=mybase+442.5f;
    if(flow){
     // Horizontal component at the default camera, rounded to a quarter unit.
     double angle=atan2(319.-int(10*sin(3.14159265359*frame/30.)),203.+.4*(mybase-x));
     shotStep=floor(1500*cos(int(angle*180/3.14159265359)*3.14159265359/180.))/4.;
     hold=pauseAfter(sniperNum);
    }}fire=frame+325+hold;return;}fire=frame+(stress==3?340:stress==5?308:stress==30?392:stress==68||stress==84?315:stress==69||stress==85?355:325);hitshot=frame+10+int((mybase-x+600)/375);}
 }
 Results run(){
  if(r.enemybase)for(auto&w:r.w)if(w.id==r.enemybase){if(revised)enemybase=w.boss?828.5f:700.f;add(enemies[w.id],enemybase,1LL*w.mul*r.mul,1LL*w.am*r.mul,w.boss,true);ehp=act.back().hp;break;}
  startBase=ehp;
  for(frame=1;frame<=limit;frame++){
   if(revised&&r.guard)guardState();
   if(stress==52&&frame%10==0)money=max(0,money-250);
   // Buy before this frame's natural income.
   if(stress==63)money=min(1650000,money+835);
   bool shock=spawn();if(shock){if(!firstShock)firstShock=frame;res.shock++;log("shock");}
   buy();
   if(stress!=63)money=min(1650000,money+(stress==4?810:835));
   if(act.empty()&&fx.empty())continue;
   if(flow)sniper();
   if(stress==76||stress==39||stress==5||stress==11||stress==19||stress==34){for(int j=int(act.size())-1;j>=0;j--)advance(act[j]);}
   else if(stress==53||stress==93)for(auto&v:act)advance(v);
   else {
    for(auto&v:act)if(v.dir<0)advance(v);
    for(auto&v:act)if(v.dir>0)advance(v);
   }
   if(shock&&(stress==22||stress==41))for(auto&v:act)post(v,true);
   for(auto&v:act)if(v.dir<0)swing(v);
   for(auto&v:act)if(v.dir>0)swing(v);
   if(!fx.empty())effects();
   if(res.first>0&&!firstgate)firstgate=res.first;
   // Cannon timing is a sensitivity test. The trigger is measured from the first castle hit or from the start.
   if(p.aim>=0&&p.snip>=16384)control();else if(p.snip>=16384){
    int cp=p.snip/16384,ty=cp/10000,lag=cp%10000;int offset=(stress==71||stress==79||stress==80)?0:((seed%17)-8);
    int due=(ty==3?0:firstgate)+lag+offset;
    if(!shotFrame&&(ty==3||firstgate>0)&&frame>=max(951,due)){
      shotFrame=frame;log("fire",ty);
    }
    if(shotFrame&&ty==1){
      for(auto&v:act)if(v.dir>0&&v.alive&&!v.kb&&!v.down&&(v.d->tg&ZOM)&&v.stage!=66){
        float reach=332.5f+200.f*((frame-shotFrame-18)/3);
        if(frame-shotFrame>=18&&mybase-v.pos<=reach&&mybase-v.pos>=reach-400){
          v.stage=66;v.pending+=int(v.mx*(v.dig?.40:.15));v.zk=true;v.dig=0;v.stun=max(v.stun,75);v.shove=1;log("angel",v.d->id,v.serial,v.pos);
        }
      }
    }
    if(shotFrame&&(ty==2||ty==3)&&frame==shotFrame+27){
      float x=mybase;for(auto&v:act)if(v.dir<0&&v.alive)x=min(x,v.pos);
      for(auto&v:act)if(v.dir>0&&v.target()&&v.pos<=x&&v.pos>=x-500){
        if(!v.d->s[49])v.stun=max(v.stun,90);
        v.pending+=v.d->tg&METAL?1:2200;log("zap",v.d->id,v.serial,v.pos);
      }
    }
   }
   if(!flow)sniper();
   for(auto&v:act)post(v,shock&&stress!=22&&stress!=41);
   if(flow)for(auto &v:act)if(!v.del&&v.alive&&v.dir<0&&v.d->id!=3599)
     furthest=max(furthest,mybase-v.pos);
   if(record)capture();
   res.maxu=max(res.maxu,cnt[0]);res.maxe=max(res.maxe,cnt[1]);
   act.erase(remove_if(act.begin(),act.end(),[](auto&v){return v.del;}),act.end());
   if(ehp<=0&&!savedCastle&&(!revised||!r.enemybase)){
    for(int j=0;j<(int)lines.size();++j)if(r.w[j].boss>0&&lines[j].rem>0&&lines[j].rem<INF){ehp=1;savedCastle=true;break;}
   }
   if(ehp<=0||bhp<=0)break;
   if(limit<=5400&&frame>1300&&p.ids.size()==1&&!cnt[0]&&cd[0]>limit&&fx.empty())break;
  }
  res.frame=min(frame,limit);res.win=ehp<=0&&bhp>0;res.mine=bhp;res.base=ehp;return res;
 }
};
Plan parse(string txt,int mode=0,int delay=0,int orb=0,int snip=0){
 Plan a;a.mode=mode;a.delay=delay;a.orb=orb;a.snip=snip;replace(txt.begin(),txt.end(),',',' ');stringstream ss(txt);int i;while(ss>>i)a.ids.push_back(i);return a;
}
string joinids(const vector<int>&aa){string x;for(int i:aa)x+=(x.empty()?"":",")+to_string(i);return x;}
void show(const Stage&r,const Plan&p,const Results&res,int sd,int stress,ostream&f){
 f<<r.name<<" "<<joinids(p.ids)<<" "<<p.mode<<" "<<p.delay<<" "<<p.orb<<" "<<p.snip<<" "<<sd<<" "<<stress<<" "<<res.win<<" "<<res.frame<<" "<<res.mine<<" "<<res.base<<" "<<res.first<<" "<<res.firstspawn<<" "<<res.firsthit<<" "<<res.kills<<" "<<res.casts<<" "<<res.hard<<" "<<res.shock<<" "<<res.maxe<<" "<<res.maxu<<" "<<res.basehits<<" ";
 for(int i=0;i<(int)p.ids.size();i++){if(i)f<<",";f<<res.action[i];}f<<" "<<res.mHit<<" "<<res.ko<<" "<<res.mFirst<<"\n";
}
int main(int argc,char**argv){
 read();if(argc<2)return 1;string kind=argv[1];int tf=argc>2?atoi(argv[2]):5400;
 auto &wall=units[3599];wall.id=3599;wall.s[0]=14;wall.s[1]=1;wall.s[43]=1;wall.s[56]=1;
 // Matched comparison keeps the input timing rules from flow in both arms.
 const bool cross=kind.rfind("cross-",0)==0;
 bcu=kind.rfind("bcu-",0)==0;
 if(bcu){
  ifstream src("timings.tsv");char side;int id,range,period,tba,records=0;
  while(src>>side>>id>>range>>period>>tba){
   if(id<0||!((side=='U'&&id<3600)||(side=='E'&&id<1200)))throw runtime_error("invalid BCU id");
   auto &d=side=='U'?units[id]:enemies[id];
   if(d.period!=period)throw runtime_error("BCU cycle mismatch");
   d.bcuTouch=range;d.bcuTba=tba;records++;
  }
  if(records!=1024)throw runtime_error("incomplete BCU numerical table");
 }
 flow=cross||bcu||kind.rfind("flow-",0)==0;
 exactMode=cross||kind.rfind("exact-",0)==0;
 revised=flow||exactMode||kind.rfind("jan-",0)==0;
 bool eq=revised||kind.rfind("gear-",0)==0;
 if(eq)kind=kind.substr(kind.find('-')+1);
 if(eq)for(int k:{48,49,50,51,75})wall.s[k]=1;
 if(kind=="film"||kind=="events"||kind=="study"||kind=="review"||kind=="scan"){
  struct Task{int i;Plan p;int sd,z;};vector<Task> jobs;
  string k,ids;int m,d,o,e,sd,c,a,h;
  while(cin>>k>>ids>>m>>d>>o>>e>>sd>>c>>a>>h){
    auto pl=parse(ids,m,d,o,e);pl.aim=a;pl.hold=h;
    if(eq){
     if(!(cin>>pl.decor)||pl.decor<0||pl.decor>15||a<0||e<0||e/16384>=100000||(e&12288)||__builtin_popcount(e&974)>1||(e&48))throw runtime_error("invalid equipment");
     if((e/16384%10000>=5000)&&e/16384<10000)throw runtime_error("missing cannon");
     for(int i:pl.ids)if(!units[i].period)throw runtime_error("unknown unit");
    }
    if(kind=="film"||kind=="events"){auto &r=st.at(indexer.at(k));Sim sim(r,pl,tf,sd,c,true);sim.record=kind=="film";auto v=sim.run();show(r,pl,v,sd,c,cout);}
    else jobs.push_back({indexer.at(k),pl,sd,c});
  }
  vector<Results> out(jobs.size());vector<array<int,6>> extra(kind=="scan"?jobs.size():0);
  #pragma omp parallel for schedule(dynamic,10)
  for(size_t j=0;j<jobs.size();j++){auto &a=jobs[j];Sim sim(st[a.i],a.p,tf,a.sd,a.z);out[j]=sim.run();
    if(kind=="scan")extra[j]={int(sim.furthest),sim.firstContact,sim.firstHurt,sim.lossCount,sim.res.kills,sim.res.casts};}
  for(size_t j=0;j<jobs.size();j++){
    auto &a=jobs[j];auto &v=out[j];
    if(kind=="review")show(st[a.i],a.p,v,a.sd,a.z,cout);else {cout<<v.win<<" "<<v.frame<<" "<<v.first<<" "<<v.base<<" "<<v.mine<<" "<<v.rear;
    if(kind=="scan")for(int n:extra[j])cout<<" "<<n;
    cout<<"\n";}
  }
  return 0;
 }
 if(kind=="trace"||kind=="play"){
  string k,ids;int mode,d,o,n,seed,z;while(cin>>k>>ids>>mode>>d>>o>>n>>seed>>z){
   Plan pl=parse(ids,mode,d,o,n);auto&r=st.at(indexer.at(k));
   for(auto q:pl.ids)if(units[q].period<1)throw runtime_error("bad cat");
   auto v=Sim(r,pl,tf,seed,z,kind=="trace").run();show(r,pl,v,seed,z,cout);
  }return 0;
 }
 if(kind=="batch"){
  string k,ids;int mode,d,o,n,seed,z;
  struct Task{int i;Plan p;int sd,z;};
  vector<Task>q;
  while(cin>>k>>ids>>mode>>d>>o>>n>>seed>>z)q.push_back({indexer.at(k),parse(ids,mode,d,o,n),seed,z});
  vector<Results>out(q.size());
  #pragma omp parallel for schedule(dynamic,20)
  for(size_t j=0;j<q.size();j++){auto&v=q[j];out[j]=Sim(st[v.i],v.p,tf,v.sd,v.z).run();}
  for(size_t j=0;j<q.size();j++){auto&v=q[j];show(st[v.i],v.p,out[j],v.sd,v.z,cout);}
  return 0;
 }
}
