import common.CommonStatic;
import common.battle.StageBasis;
import common.battle.data.DataEnemy;
import common.battle.entity.*;
import common.battle.attack.*;
import common.pack.*;
import common.util.unit.*;
import common.util.stage.*;
import common.util.CopRand;
import common.util.Data;
import java.util.*;
import java.io.*;
import java.lang.reflect.*;
import org.objenesis.ObjenesisStd;
public class Fixture {
 static final ObjenesisStd blanks=new ObjenesisStd();
 static void set(Object o,String key,Object v)throws Exception {
  Class<?> c=o.getClass();while(c!=null){try{Field f=c.getDeclaredField(key);f.setAccessible(true);f.set(o,v);return;}catch(NoSuchFieldException e){c=c.getSuperclass();}}
  throw new NoSuchFieldException(key);
 }
 static class NoImages extends Stage {
  StageMap parent=new StageMap();
  public StageMap getCont(){return parent;}
  protected void validate(){}
 }
 static class Numbers extends DataEnemy {
  int len;
  Numbers(){super(null);}
  public int getAnimLen(){return len;}
  void set(int[] a,int n){range=a[5];lds[0]=a[44];ldr[0]=a[45];tba=a[4];pre=a[13];pre1=a[61];pre2=a[62];len=n;}
 }
 static class Foe extends Enemy {
  Foe(){super(new Identifier<>(Identifier.DEF,Enemy.class,0),null,new common.battle.data.CustomEnemy());}
  public EEnemy getEntity(StageBasis sb,Object obj,float mult,float atk,int a,int b,int mark,int line){
   EEnemy token=blanks.newInstance(EEnemy.class);try{Fixture.set(token,"line",line);}catch(Exception e){throw new RuntimeException(e);}return token;
  }
 }
 static class Hit extends AttackSimple {
  Hit(){super(null,null,0,null,0,null,0,0,null,0,false);}
  public boolean isSilent(){return true;}
 }
 public static void main(String[] args)throws Exception{
  CommonStatic.ctx=(Context) Proxy.newProxyInstance(Context.class.getClassLoader(),new Class[]{Context.class},(p,m,a)->{if(m.isDefault())return InvocationHandler.invokeDefault(p,m,a);if(m.getName().equals("noticeErr")&&a[0] instanceof Throwable t)throw new RuntimeException(t);return null;});
  CommonStatic.getConfig().shake=false;
  Foe actor=new Foe();UserProfile.getBCData().enemies.set(0,actor);
  StageBasis basis=blanks.newInstance(StageBasis.class);
  set(basis,"le",new ArrayList<Entity>());set(basis,"r",new CopRand(215));
  ECastle fort=blanks.newInstance(ECastle.class), home=blanks.newInstance(ECastle.class);
  set(fort,"sb",basis);set(home,"sb",basis);fort.isEnemy=true;home.dire=-1;
  Hit hit=blanks.newInstance(Hit.class);set(hit,"proc",Data.Proc.blank());
  EEnemy special=blanks.newInstance(EEnemy.class);set(special,"data",actor.de);
  BufferedReader reader=new BufferedReader(new InputStreamReader(System.in));
  String input; int gates=0,diff=0,attempts=0,both=0,hits=0,transitions=0,seq=0;
  while((input=reader.readLine())!=null){
   String[] v=input.split(" ");
   if(v[0].equals("SPEC")){
    Numbers spec=new Numbers();
    spec.set(Arrays.stream(v,4,v.length).mapToInt(Integer::parseInt).toArray(),Integer.parseInt(v[3]));
    System.out.println("SPEC "+v[1]+" "+v[2]+" "+spec.touchBase()+" "+spec.getItv()+" "+spec.getTBA());continue;
   }
   if(v[0].equals("GATE")){
    int hp=Integer.parseInt(v[2]),limit=Integer.parseInt(v[3]);boolean isSpecial=v[4].equals("1");
    NoImages stage=new NoImages();set(stage,"id",new Identifier<Stage>(Identifier.DEF,Stage.class,0));stage.max=50;
    stage.data=new SCDef(1);SCDef.Line l=new SCDef.Line();stage.data.datas[0]=l;l.enemy=actor.id;l.castle_0=limit;l.boss=1;l.number=1;
    EStage e=new EStage(stage,0);
    set(basis,"st",stage);set(basis,"est",e);AbEntity target=isSpecial?special:fort;
    set(basis,"ebase",target);target.maxH=hp;target.health=(long)hp*limit/100;
    e.assign(basis);
    boolean on=e.hasBoss(true,false);target.health++;
    boolean above=e.hasBoss(true,false);
    target.health--;boolean first=e.allow()!=null;
    boolean again=e.allow()!=null;
    if(!on||(limit<100&&above)||first==isSpecial||again!=isSpecial){
     diff++; System.out.println("DIFF "+input+" "+on+" "+above+" "+first+" "+again);
    }
    gates++;continue;
   }
   if(v[0].equals("TEST")){
    NoImages stage=new NoImages();set(stage,"id",new Identifier<Stage>(Identifier.DEF,Stage.class,0));stage.max=20;
    int n=Integer.parseInt(v[2]);
    stage.data=new SCDef(n);
    for(int i=0;i<n;i++){
     int j=3+6*i;
     SCDef.Line l=new SCDef.Line();stage.data.datas[i]=l;l.enemy=actor.id;
     l.spawn_0=Integer.parseInt(v[j]);l.number=Integer.parseInt(v[j+1]);
     l.castle_0=Integer.parseInt(v[j+2]);l.boss=Integer.parseInt(v[j+3]);
     l.respawn_0=Integer.parseInt(v[j+4]);l.respawn_1=Integer.parseInt(v[j+5]);
    }
    EStage e=new EStage(stage,0);
    set(basis,"st",stage);set(basis,"est",e);set(basis,"ebase",special);
    special.maxH=special.health=Integer.parseInt(v[1]);
    e.assign(basis);List<String> events=new ArrayList<>();
    for(int f=1;f<=1000;f++){
     EEnemy spawned=e.allow();if(spawned!=null)events.add(f+"#"+spawned.line);
     e.update();
     if(f==705)special.health=special.maxH*99/100;
    }
    System.out.println("TRIGGER "+v[1]+" "+String.join(",",events));continue;
   }
   if(v[0].equals("RUN")){
    set(basis,"ebase",fort);set(basis,"ubase",home);
    fort.health=fort.maxH=Integer.parseInt(v[2]);home.health=home.maxH=Integer.parseInt(v[3]);
    attempts++;continue;
   }
   if(v[0].equals("HIT")){
    hit.atk=Integer.parseInt(v[2]);(v[1].equals("A")?home:fort).damaged(hit);hits++;continue;
   }
   if(v[0].equals("END")){
    boolean ok=fort.health==Math.max(0,Integer.parseInt(v[2]))&&home.health==Math.max(0,Integer.parseInt(v[3]));
    if(ok)both++;
    System.out.println("END "+v[1]+" "+fort.health+" "+home.health+" "+ok);continue;
   }
   throw new IllegalArgumentException(input);
  }
  System.err.printf("gates=%d discrepancies=%d attempts=%d damageEvents=%d hpMatches=%d%n",gates,diff,attempts,hits,both);
 }
}
