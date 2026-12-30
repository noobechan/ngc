// Equipment revision. Previous recipe formats remain replayable, never pooled with this mode.
// t = Ototo ID used in this project. 2 and 3 were separate timing triggers for Thunderbolt.
struct Cannon {
 int atk,frames,cap,wallHp,wallTime,stop,slow,curse,zstop,water,bwidth;
 int power(int t)const{
   if(t==2||t==3)return atk*(cap==10?39:57)/100;
   if(t==8)return atk*(cap==10?50:150)/100;
   return t==5?atk:0;
 }
 int waterHit(int hp,bool metal)const{
   return max(1,int(((long long)hp*(metal?water*10:1)+500)/1000));
 }
};
constexpr Cannon fastGun{4000,950,10,14,90,30,50,60,45,20,200};
constexpr Cannon maxGun{4550,1500,30,18,180,90,150,180,75,45,400};
const Cannon& gun(int e){return (e/16384%10000>=5000)?maxGun:fastGun;}
// data.in already includes basic +ATK (31) / +HP (32) talent scaling from SkillAcquisition.
// Legend buffs add percentage points to the untalented stat, without multiplying a second time.
int baseTalent(int id,bool atk){
 if(id==25 || (id==22&&atk))return 0;
 if((id>=209&&id<=211)||(id>=245&&id<=247)||id==311||id==312)return 20;
 return ((id>=9&&id<=15)||(id>=18&&id<=24)||id==437||id==462)?80:0;
}
int armoured(int m){
 switch(m){
  case 1:return RED;case 2:return 2;case 3:return 32;case 4:return AKU;
  case 23:return BLACK;case 24:return METAL;case 25:return 64;case 26:return ZOM;case 27:return RELIC;
 }
 return 0;
}
// Independently chosen Lv20 decor. No slot is shared with the foundation or special gun.
enum Decor{NONE,SLOW,WAVE,STOP,SURGE,WEAK,TOXIC,CURSE};
double attenuate(int selected,int effect,int gem,int resist){
 return (selected==effect?.85:1.)*(gem==resist?.5:1.);
}
int frameCost(int cd,int m,int qty){
 // The wait leading to units 2,4,... starts partially filled.
 if(qty%2)return cd;
 int boost=m==11?15:m==28?10:0;
 return cd-cd*boost/100;
}
