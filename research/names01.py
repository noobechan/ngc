"""Build offline English lookup from a matching JP/EN JDB snapshot and the Nogacha export.
Run from the scratch folder with nms (load30.d T/U/E), unitEN.json and siblings jdb, nog."""
from pathlib import Path
import json,re,collections,unicodedata
j=Path('../jdb/static/data')
def read(p):return json.loads(Path(p).read_text())
def text(lang,f):
 return (j/lang/'resLocal'/f).read_text(encoding='utf-8-sig').splitlines()
def norm(x):return re.sub(r'\s+','',unicodedata.normalize('NFKC',str(x))).casefold()
n=read('nms');u=read('unitEN.json')
units={}
for i,v in n['U'].items():
 names=[x.strip() for x in u[i] if x.strip()]
 ix='fcsu'.find(v[1].split('_')[-1][0]) if v[1] else -1
 units[i]=list(dict.fromkeys([names[ix] if ix<len(names) else names[-1]]+names)) if names else ['Unit '+i]
enemy=text('en','Enemyname.tsv')
enemies={i:enemy[int(i)-2].split('\t')[0].strip() if 1<int(i)<len(enemy)+2 else '' for i in n['E']}
mp={int(x.split('|')[0]):x.split('|')[1].strip() for x in text('en','Map_Name.csv')if x.split('|')[0].isdigit() and '|' in x}
stages={};maps={};table={};rows=collections.defaultdict(list)
for p in (j/'ja'/'resLocal').glob('StageName*ja.csv'):
 try:en=text('en',p.name.replace('_ja','_en'))
 except FileNotFoundError:continue
 for ix,(a,b)in enumerate(zip(text('ja',p.name),en)):
  for z,(l,r) in enumerate(zip(a.split(','),b.split('|'))):
   if not l.strip()or not r.strip()or '＠'in r:continue
   rows[norm(l)].append((ix,z,r.strip()))
records={r['id']:r for r in read('../nog/data.json')['records']}
for t in n['T']:
 k=t[0];no=t[11];idx=int(t[31])-1;name=norm(t[4])
 options=rows[name]
 best=sorted(options,key=lambda x:(x[0]!=no%1000,x[1]!=idx))
 entry=records.get(k,{})
 fallback=entry.get('names',{}).get('en') if norm(entry.get('stage',''))==name else ''
 st=best[0][2] if best else fallback
 if not st or re.search('[ぁ-龥가-힣]',st):st=''
 stages[k]=st
 maps[str(no)]=mp.get(no,'')
for family,dic in zip(('stages','maps','enemies','units'),(stages,maps,enemies,units)):
 missing=[k for k,v in dic.items() if not v or str(v).startswith("['Unit ")]
 print(family,len(dic),len(missing),missing[:20])
Path('enraw.json').write_text(json.dumps(dict(stages=stages,maps=maps,enemies=enemies,units=units),ensure_ascii=False))

DIR=Path(__file__).resolve().parents[1]/"data"
import json, re,pathlib
d=json.load(open('enraw.json'))
a='Solo Shift Wasteland|Office After Dark|Phantom Holiday Village|Mt. Overtime|Under-Desk Camp|The Forbidden Art of Overtime|Prologue Information Desk|Flag Fever|Fountain of Convenience|Climax Plaza|Plot Twist Hill|Ending Gate|I’ll Bee Bug (Merciless)|I’ll Big Bug (Merciless)|Road to Talents|Miracle Rainbow Seed (Deadly)|Filibuster Zombie Outbreak|An Ancient Power [EX]|Bearer of the Divine Mask [EX]'.split('|')
b='Thrills of Hard Work|Literary Mountains|Crazed Moneko EX|Hunter’s Map IV EX|Growing Epic EX|Judgment Day EX|Overtechnology EX|Empress and the Dead EX|Empress and the Maiden EX|Okame and the Baby EX|Prince and the Spirit EX|Honey and the Saint EX|An Ancient Power EX|Idi’s True Form EX'.split('|')
c='Type 10 Tank Cat|Mukyakkin|Taekwondo Cat SP|Dragon League Mage|Delinquent Cat|Myo-o Swordsman|Black Thunder Rider|Ashura the Outlaw|Battle Balloon UFO|Flame Dragon Rider|Cyber Pretty Cat|Space-Time Cyclops|Kneading Fute-Nyan|Unit 320|Chocolate Evolution|Moe Uzumasa & Cat CC|Saki Matsuga & Cat CC|Misa Ono & Cat CC|Black Swordsman|Majimeow|Neko Musume Cat|3D Cat|Sorakara & Cat|Yakisoba U.F.O. Cat|Nana & Cat CC|Emilia & Cat CC|Shin Kamen Rider Cat|Shin Godzilla Cat|Shin Evangelion Cat|Shin Ultraman Cat|Manager|Village Cat CC'.split('|')
# Match missing entries explicitly. JSON map insertion order is stage order.
d['local']={}
for family,names in [('units',c),('stages',a),('maps',b)]:
 arr=d[family];ids=[k for k,v in arr.items() if not v or str(v).startswith("['Unit ")or re.search('[ぁ-龥가-힣]',str(v))]
 if family=='maps':ids=['34038','34039','4021','4060','4025','4006','4007','4040','4053','4065','4066','4067','4026','4068']
 if family=='units':
  ids=[str(i)for i in [54,133,139,156,167,249,250,251,252,253,254,255,281,320,353,422,423,424,434,465,480,492,503,524,540,638,639,701,702,703,704,823,856]]
  names.insert(21,'Unit 492')
 assert len(ids)==len(names),(ids,names)
 d['local'][family]=ids
 for k,v in zip(ids,names):arr[k]=[v] if family=='units' else v
for i in [317,335,524,526,576,634,712,802]:d['enemies'][str(i)]={576:'Aku Altar',802:'Respawn'}.get(i,'Enemy fort '+str(i))
labels=json.loads((DIR/'english.js').read_text()[7:-2])['labels']
d['labels']=labels
(DIR/'english.js').write_text('NGC.en='+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';\n')
