const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const NGC=require('./load.js');
for(const f of ['data/windows.js','data/atlas.js','data/study.js','data/motion.js','insight.js'])
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),{NGC})
module.exports=NGC;
