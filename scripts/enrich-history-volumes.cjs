const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dir = path.resolve(__dirname, '../docs/history');
const START = '<!-- HISTORY_BATTLES_START -->';
const END = '<!-- HISTORY_BATTLES_END -->';

const window = { historySets: [] };
const ctx = vm.createContext({ window });
for (const file of ['battles.js', 'wars.js', 'conflicts.js', 'allies.js', 'peace.js', 'regimes.js', 'supplement.js']) {
    vm.runInContext(fs.readFileSync(path.join(dir, file), 'utf8'), ctx, { filename: file });
}

const [battles, wars, conflicts, allies, peace, regimes, supplement] = window.historySets.map(s => s.rows);
const anomalies = window.historyAnomalies || {};
const decadeNotes = window.historyDecadeNotes || {};

const keyCountries = [
    ['Taiwan', '臺灣'],
    ['China', '中國'],
    ['Japan', '日本'],
    ['South Korea', '韓國'],
    ['North Korea', '北韓'],
    ['United States', '美國'],
    ['Russia', '俄羅斯／蘇聯'],
    ['Ukraine', '烏克蘭'],
    ['Cuba', '古巴'],
    ['Venezuela', '委內瑞拉'],
    ['Iran', '伊朗'],
    ['Philippines', '菲律賓']
];

const esc = s => String(s || '').replace(/\|/g, '｜').replace(/\r?\n/g, ' ').trim();
const overlaps = (start, end, a, b) => {
    const s = Number(String(start).slice(0, 4));
    const e = end ? Number(String(end).slice(0, 4)) : b;
    return Number.isFinite(s) && s <= b && e >= a;
};

const keyActorRx = /China|Taiwan|Japan|Korea|Russia|Soviet|USSR|Ukraine|United States|Cuba|Venezuela|Iran|Philippines|Israel|Palestine|Syria|Iraq|Afghanistan|India|Pakistan|Germany|France|United Kingdom|Vietnam|Georgia|Armenia|Azerbaijan|Finland|Sweden/i;

const decades = [];
for (let d = 1900; d <= 2020; d += 10) decades.push(d);

for (const d of decades) {
    const end = d === 2020 ? 2027 : d + 9;
    const label = d === 2020 ? '2020–2027 元旦' : `${d}–${d + 9}`;
    const filePath = path.join(dir, `${d}.md`);
    const existing = fs.readFileSync(filePath, 'utf8').replace(/\r\n?/g, '\n');

    let battleBlock = '';
    const si = existing.indexOf(START);
    const ei = existing.indexOf(END);
    if (si !== -1 && ei !== -1 && ei > si) {
        battleBlock = existing.slice(si + START.length, ei).trim();
    } else {
        const tableIdx = existing.indexOf('| 年 | 戰役與來源 |');
        if (tableIdx === -1) throw new Error(`Cannot locate battle table in ${d}.md`);
        battleBlock = existing.slice(tableIdx).trim();
    }

    const dBattles = battles.filter(r => {
        const y = Number(r[0]);
        return y >= d && y <= end;
    });
    const dAnomalies = dBattles.filter(r => anomalies[r[6]]);

    // Unique wars overlapping this decade
    const warMap = new Map();
    for (const r of wars) {
        if (overlaps(r[0], r[3] || 2007, d, end) || (r[4] && overlaps(r[4], r[5] || 2007, d, end))) {
            if (!warMap.has(r[6])) warMap.set(r[6], { id: r[6], name: r[1], start: r[0], end: r[3] || '', sides: new Set() });
            warMap.get(r[6]).sides.add(r[2]);
            if (r[0] < warMap.get(r[6]).start) warMap.get(r[6]).start = r[0];
            if (r[3] && (!warMap.get(r[6]).end || +r[3] > +warMap.get(r[6]).end)) warMap.get(r[6]).end = r[3];
        }
    }
    const dWars = [...warMap.values()].sort((a, b) => +a.start - +b.start || a.name.localeCompare(b.name));

    // UCDP conflicts in this decade
    const confMap = new Map();
    for (const r of conflicts) {
        const y = Number(r[0]);
        if (y >= d && y <= end) {
            if (!confMap.has(r[6])) confMap.set(r[6], { id: r[6], loc: r[1], a: r[2], b: r[3], type: r[4], warYears: 0, years: new Set() });
            const c = confMap.get(r[6]);
            c.years.add(y);
            if (r[5] === '戰爭') c.warYears++;
        }
    }
    const dConfs = [...confMap.values()];
    const majorConfs = dConfs
        .filter(c => c.warYears > 0 || c.type === '國際' || keyActorRx.test(`${c.loc} ${c.a} ${c.b}`))
        .sort((a, b) => (b.warYears - a.warYears) || (b.years.size - a.years.size) || a.loc.localeCompare(b.loc))
        .slice(0, 15);

    // Alliances newly formed in this decade (or active key alliances)
    const allyMap = new Map();
    for (const r of allies) {
        const startY = Number(r[3]);
        if (startY >= d && startY <= end) {
            if (!allyMap.has(r[6])) allyMap.set(r[6], { id: r[6], start: r[3], end: r[4] || '', terms: new Set(), members: new Set() });
            const a = allyMap.get(r[6]);
            a.members.add(r[1]);
            if (r[5]) r[5].split('、').forEach(t => a.terms.add(t));
        }
    }
    const dAllies = [...allyMap.values()].sort((a, b) => +a.start - +b.start || b.members.size - a.members.size);
    const keyAllies = dAllies
        .filter(a => [...a.members].some(m => keyActorRx.test(m)) || a.members.size >= 5)
        .slice(0, 15);

    // PA-X peace agreements
    const dPeace = peace.filter(r => {
        const y = Number(String(r[0]).slice(0, 4));
        return y >= d && y <= end;
    });
    const keyPeace = dPeace.filter(r => /Taiwan|China|Japan|Korea|Russia|Ukraine|United States|Cuba|Iran|Venezuela/i.test(r[1])).slice(0, 15);

    // Supplement rows
    const dSupp = supplement.filter(r => {
        const y = Number(String(r[0]).slice(0, 4));
        return y >= d && y <= end;
    });

    const lines = [
        `# ${label} 年代戰役、條約與政治變遷（戰役 ${dBattles.length} 筆）`,
        '',
        `[歷史總覽](../../專題研究/1900-2027戰役條約與政治變遷.md) · [七表離線檢索](index.html) · [資料說明](README.md)`,
        '',
        `> **年代導讀**　${decadeNotes[d] || ''}`,
        '',
        `## 一、本年代跨表統計`,
        '',
        `| 戰役索引 | 國際戰爭 (COW) | 衝突編號 (UCDP) | 新締同盟 (COW) | 和平協議選錄 (PA-X) | 關鍵補編條目 |`,
        `| ---: | ---: | ---: | ---: | ---: | ---: |`,
        `| ${dBattles.length} 筆 | ${dWars.length} 場 | ${dConfs.length} 個 | ${dAllies.length} 個 | ${dPeace.length} 份 | ${dSupp.length} 筆 |`,
        '',
        `註：各表統計單位不同，不可相加為戰爭次數。${d >= 2000 ? 'COW 國際戰爭止於 2007，COW 同盟止於 2012。' : ''}${d < 1990 ? 'PA-X 資料庫始於 1990，1900–1989 條約見下方「關鍵補編」。' : ''}`
    ];

    if (dSupp.length) {
        lines.push(
            '',
            '## 二、關鍵條約、協定、戰爭與政治轉變（補編）',
            '',
            '| 年 | 類別 | 名稱 | 當事方／地區 | 效力／狀態 | 核心條款或變遷 |',
            '| --- | --- | --- | --- | --- | --- |',
            ...dSupp.map(r => `| ${esc(r[0])} | ${esc(r[1])} | ${esc(r[2])} | ${esc(r[3])} | ${esc(r[4])} | ${esc(r[5])} |`)
        );
    }

    if (dWars.length) {
        lines.push(
            '',
            '## 三、本年代涵蓋之國際戰爭（COW 4.0）',
            '',
            '| COW 編號 | 戰爭名稱 | 起訖年 | 參戰方數 |',
            '| --- | --- | --- | ---: |',
            ...dWars.map(w => `| #${w.id} | ${esc(w.name)} | ${w.start}–${w.end || '（資料截止）'} | ${w.sides.size} |`)
        );
    }

    if (majorConfs.length) {
        lines.push(
            '',
            '## 四、代表武裝衝突（UCDP 26.1 摘錄）',
            '',
            '優先列出戰爭級（單年死亡 ≥1,000 人）、國際衝突與專案關鍵國家相關編號；完整清單請至[離線檢索](index.html)查詢。',
            '',
            '| 編號 | 地區 | 雙方 | 類別 | 活躍年數（戰爭級） |',
            '| --- | --- | --- | --- | --- |',
            ...majorConfs.map(c => `| ${c.id} | ${esc(c.loc)} | ${esc(c.a)} vs ${esc(c.b)} | ${c.type} | ${c.years.size}（${c.warYears}） |`)
        );
    }

    if (keyAllies.length) {
        lines.push(
            '',
            '## 五、新締結之代表正式同盟（COW 4.1 摘錄）',
            '',
            '| COW 編號 | 起訖年 | 義務類別 | 成員數／部分成員 |',
            '| --- | --- | --- | --- |',
            ...keyAllies.map(a => {
                const sample = [...a.members].slice(0, 4).join('、') + (a.members.size > 4 ? ` 等 ${a.members.size} 國` : '');
                return `| #${a.id} | ${a.start}–${a.end || '（截止仍存）'} | ${[...a.terms].join('、') || '—'} | ${esc(sample)} |`;
            })
        );
    }

    if (keyPeace.length) {
        lines.push(
            '',
            '## 六、專案關鍵國相關和平協議（PA-X v10 摘錄）',
            '',
            '| 日期 | 地區 | 文件原名 | 狀態 | 主題節選 | 編號 |',
            '| --- | --- | --- | --- | --- | --- |',
            ...keyPeace.map(r => `| ${esc(r[0])} | ${esc(r[1])} | ${esc(r[2])} | ${esc(r[4])} | ${esc(r[5]) || '—'} | [${r[6]}](https://www.peaceagreements.org/agreements/${r[6]}/) |`)
        );
    }

    lines.push(
        '',
        '## 七、關鍵國家與地區政體區間（V-Dem / OWID 1900–2025）',
        '',
        '| 國家／地區 | 本年代統計區間（四類政體標籤） |',
        '| --- | --- |',
        ...keyCountries.map(([en, zh]) => {
            const matched = regimes.filter(r => r[1] === en && overlaps(r[0], r[2], d, end));
            const txt = matched.length ? matched.map(r => `${r[0]}–${r[2]}：${r[3]}`).join('；') : '本年代無獨立統計列（可能併入所屬政權）';
            return `| ${zh} | ${txt} |`;
        })
    );

    if (dAnomalies.length) {
        lines.push(
            '',
            '## 八、原始戰役資料標年異常提醒',
            '',
            `> [!WARNING] 下表列出的 ${dAnomalies.length} 筆條目保留原始 Wikidata QID 與標年不予改寫，但經核對明顯錯置，閱讀或引用時請勿直接採信標年：`,
            '',
            '| 原始標年 | QID | 戰役名 | 實際年代與說明 |',
            '| --- | --- | --- | --- |',
            ...dAnomalies.map(r => {
                const info = anomalies[r[6]];
                return `| ${r[0]} | [${r[6]}](https://www.wikidata.org/wiki/${r[6]}) | ${esc(r[1])} | ${info.likelyPeriod}：${esc(info.note)} |`;
            })
        );
    }

    lines.push(
        '',
        `## ${dAnomalies.length ? '九' : '八'}、本年代全部已收錄戰役索引（${dBattles.length} 筆）`,
        '',
        'Tristan Hotham / Wikidata · [Every Battle](https://github.com/Tristan-Hotham/every-battle) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。依資料標年分組，地名採現代對照。缺英文名者顯示 QID。',
        '',
        START,
        battleBlock,
        END,
        ''
    );

    fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
    console.log(`Enriched ${d}.md (${dBattles.length} battles, ${dSupp.length} supp, ${dWars.length} wars, ${dAllies.length} allies, ${dPeace.length} peace, ${dAnomalies.length} anomalies)`);
}
