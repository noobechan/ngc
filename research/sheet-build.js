// Usage: node research/sheet-build.js <directory of formatted values, rows<GID>.json> <ISO source time>
const fs=require('node:fs'),path=require('node:path'),d=require('./load29'),sheet=require('../sheet');
const stamp=Date.parse(process.argv[3]);if(!stamp)throw Error('pass the verified sheet time');
const values={},short={},shortset=new Map;
for(const [tab,gid]of Object.entries(sheet.ids)){
 const ts=d.T.filter(t=>t[0].startsWith(tab+'-')),data=JSON.parse(fs.readFileSync(path.join(process.argv[2],'rows'+gid+'.json'),'utf8'));
 Object.assign(values,sheet.match(tab,ts,data))
}
for(const t of d.T){
 const r=values[t[0]];
 if(!r)throw Error('missing '+t[0]);
 if(t[6]!==r[0]||t[13]!==r[4]||r[3].length!==t[10].length)continue;
 r[3].forEach((s,j)=>{if(d.U[t[10][j]]){if(!shortset.has(s))shortset.set(s,new Set);shortset.get(s).add(t[10][j])}})
}
for(const [s,v] of shortset)if(v.size===1)short[s]=[...v][0];
fs.writeFileSync(path.join(__dirname,'../data/sheet.js'),'NGC.sheetData='+JSON.stringify({stamp,values,short})+';\n');
console.log(Object.keys(values).length,'matched',Object.keys(short).length,'unit aliases')
