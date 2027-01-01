const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const dir = path.resolve(__dirname, '../docs/history');
fs.mkdirSync(dir, {recursive:true});
function load(name) {
    const text = fs.readFileSync(path.join(process.argv[2], name+'.csv'),'utf8').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
    let headers, field='', quoted=false, row=[], data=[];
    for (let i=0;i<=text.length;i++) {
        const c=text[i]??'\n';
        if (c==='"') {
            if (quoted && text[i+1]==='"') { field+='"'; i++; }
            else quoted=!quoted;
        } else if (!quoted && (c===',' || c==='\n')) {
            row.push(field.trim()); field='';
            if (c==='\n') {
                if (!headers) headers=row;
                else if (row.length>1) {
                    assert.equal(row.length,headers.length,name+' row '+(data.length+2));
                    data.push(Object.fromEntries(headers.map((key,j)=>[key,row[j]])));
                }
                row=[];
            }
        } else field+=c;
    }
    assert(!quoted);
    return data;
}
function save(name,title,columns,rows) {
    rows.sort((a,b)=>String(a[0]).localeCompare(String(b[0])));
    assert(rows.every(row=>row.length===columns.length && row.every(v=>v!==undefined)));
    console.log(name,rows.length,rows[0][0],rows.at(-1)[0]);
    fs.writeFileSync(path.join(dir,name+'.js'),'window.historySets.push('+JSON.stringify({title,columns,rows})+');\n');
}
const battles=load('battles').filter(r=>+r.year>=1900 && +r.year<=2027);
save('battles','戰役',['年份','戰役名','所屬衝突','地點','現代國別','類型','識別碼'],battles.map(r=>[r.year,r.label||r.qid,r.wars||r.war||r.conflict,r.location,r.country,r.kind,r.qid]));
const ww=load('war'), ids=new Set(ww.filter(r=>+r.EndYear1>=1900||+r.EndYear2>=1900).map(r=>r.WarNum));
save('wars','國際戰爭',['參戰年','戰爭','參戰方','第一段結束年','再參戰年','第二段結束年','COW 編號'],ww.filter(r=>ids.has(r.WarNum)).map(r=>[r.StartYear1,r.WarName,r.StateName,...[r.EndYear1,r.StartYear2,r.EndYear2].map(y=>+y>0?y:''),r.WarNum]));
const conflict=load('conflicts');
save('conflicts','衝突年度',['年份','地區','甲方','乙方','類別','該年強度','UCDP 編號'],conflict.map(r=>[r.year,r.location,r.side_a,r.side_b,['','殖民地等非國家領土','國際','國內','國際化國內'][r.type_of_conflict],r.intensity_level==='2'?'戰爭':'較低強度',r.conflict_id]));
const allies=load('allies').filter(r=>!r.mem_end_year||+r.mem_end_year>=1900);
save('allies','正式同盟',['成員起年','國家','成員迄年','同盟起年','同盟迄年','義務類別','COW 編號'],allies.map(r=>[r.mem_st_year,r.state_name,r.mem_end_year,r.all_st_year,r.all_end_year,['defense','neutrality','nonaggression','entente'].flatMap((key,i)=>r[key]==='1'?[['防禦','中立','互不侵犯','協約'][i]]:[]).join('、'),r.version4id]));
const topics={Ce:'停火',Ele:'選舉',Polps:'政治權力分享',SsrDdr:'解除武裝及重返社會',HrGen:'人權',TjAm:'特赦相關',TjRep:'賠償',ImUN:'聯合國參與',ImPK:'維和',GeWom:'婦女',StBor:'邊界'};
const agreements=load('pax').filter(r=>/China|Japan|Taiwan|Korea|Russia|Ukraine|Cuba|Philippine|United States|Venezuela|Iran/.test(r.Con));
save('peace','和平協議',['文件日期','地區','原名','程序','文件狀態','條款主題（節選）','PA-X 編號'],agreements.map(r=>[r.Dat,r.Con,r.Agt,r.PPName,r.Status,Object.keys(topics).filter(k=>+r[k]>0).map(k=>topics[k]).join('、'),r.AgtId]));
const trans={'Closed autocracy':'封閉威權','Electoral autocracy':'選舉威權','Electoral democracy':'選舉民主','Liberal democracy':'自由民主'};
const intervals=[];
for(const r of load('politics').filter(r=>+r.Year>=1900).sort((a,b)=>a.Entity.localeCompare(b.Entity)||a.Year-b.Year)){
    const p=intervals.at(-1), type=trans[r['Political regime']];
    if(p && p[1]===r.Entity && +p[2]+1===+r.Year && p[3]===type) p[2]=r.Year;
    else intervals.push([r.Year,r.Entity,r.Year,type,r.Code]);
}
save('regimes','政體時段',['起年','國家或地區','迄年','政體分類','代碼'],intervals);
console.log('war IDs',ids.size,'conflict IDs',new Set(conflict.map(x=>x.conflict_id)).size,'alliances',new Set(allies.map(x=>x.version4id)).size,'PA-X ids',new Set(agreements.map(x=>x.AgtId)).size);

const decade = new Map();
for (const b of battles.sort((a,b)=>a.year-b.year)) {
    const d = Math.floor(b.year/10)*10;
    if (!decade.has(d)) decade.set(d,[]);
    const clean = str => str.replace(/[|\[\]<>]/g,' ').replace(/\s+/g,' ');
    decade.get(d).push('| '+b.year+' | ['+clean(b.label||b.qid)+'](https://www.wikidata.org/wiki/'+b.qid+') | '+clean(b.wars||b.war||b.conflict)+' | '+clean([b.location,b.country].filter(Boolean).join(' · '))+' |');
}
const START = '<!-- HISTORY_BATTLES_START -->';
const END = '<!-- HISTORY_BATTLES_END -->';
for (const [year,items] of decade) {
    const outPath = path.join(dir,year+'.md');
    const tableText = ['| 年 | 戰役與來源 | 所屬衝突 | 地點 |','| --- | --- | --- | --- |',...items].join('\n');
    if (fs.existsSync(outPath)) {
        const old = fs.readFileSync(outPath,'utf8').replace(/\r\n?/g,'\n');
        const si = old.indexOf(START), ei = old.indexOf(END);
        if (si !== -1 && ei !== -1 && ei > si) {
            fs.writeFileSync(outPath, old.slice(0, si + START.length) + '\n' + tableText + '\n' + old.slice(ei));
            continue;
        }
    }
    fs.writeFileSync(outPath,['# '+year+' 年代戰役索引（'+items.length+' 筆）','','[歷史總覽](../../專題研究/1900-2027戰役條約與政治變遷.md) · [跨表檢索](index.html)','','Tristan Hotham / Wikidata · [Every Battle](https://github.com/Tristan-Hotham/every-battle) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。依資料標年分組，地名採現代對照。缺英文名者顯示 QID。','',START,tableText,END,''].join('\n'));
}
console.log('Done. Run `node scripts/enrich-history-volumes.cjs` to refresh decade context sections.');
