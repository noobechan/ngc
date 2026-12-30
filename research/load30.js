const d=require('./load29'), fs=require('fs'),vm=require('vm'),path=require('path');
function load(p){vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',p),'utf8'),{NGC:d})}
for (const f of ['data/kit.js','data/kit-tracks.js','data/alternate.js','equipment.js','data/sheet.js'])load(f);
module.exports={d,load};
