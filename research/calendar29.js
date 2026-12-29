/* Rebuild the offline fallback. Supply the BE and JDB checkout directories. */
const fs=require('node:fs'),path=require('node:path'),api=require('../calendar');
const [be,jdb]=process.argv.slice(2);
const read=f=>fs.readFileSync(f,'utf8'), cal={sales:{},ver:{},opts:{}};
for (const region of ['kr','ja']){
 cal.sales[region]=read(path.join(be,region+'_sale.tsv'));
 cal.opts[region]=api.csv(read(path.join(jdb,'static/data',region,'DataLocal/Map_option.csv')));
 cal.ver[region]=Math.floor(Number(JSON.parse(read(path.join(jdb,'static/update_data/ver.json')))[region][0])/10);
 api.compile({sales:cal.sales[region],ver:cal.ver[region],opts:cal.opts[region]});
}
fs.writeFileSync(path.join(__dirname,'../data/windows.js'),'NGC.cal='+JSON.stringify(cal)+';\n')
