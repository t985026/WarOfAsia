const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const dir = path.join(__dirname, '../docs/history');
const read = name => fs.readFileSync(path.resolve(dir, name), 'utf8').replace(/\r\n?/g, '\n');

const window = { historySets: [] };
const ctx = vm.createContext({ window });
for (const [, src] of read('index.html').matchAll(/<script src="([^"]+)"/g)) {
    vm.runInContext(read(src), ctx, { filename: src });
}

const sets = window.historySets;
assert.equal(sets.length, 7, 'Expected 7 tables including supplement');
assert.deepEqual(sets.map(s => s.rows.length), [4601, 255, 2816, 1030, 276, 1185, 141]);

for (const [t, set] of sets.entries()) {
    for (const row of set.rows) {
        assert.equal(row.length, set.columns.length, `${set.title} column mismatch`);
        assert(row.every(v => typeof v === 'string' && !v.includes('\uFFFD')), `${set.title} invalid char`);
    }
    assert.equal(ctx.selectRows(t, '', 1900, 2027).length, set.rows.length, set.title);
    assert.equal(ctx.selectRows(t, '', 2001, 1999).length, 0);
}

// Existing core queries + new supplement / alias / focus queries
assert(ctx.selectRows(0, 'Midway', 1942, 1942).length);
assert.equal(ctx.selectRows(3, '#233', 1965, 1965).length, 2);
assert(ctx.selectRows(4, '半島', 2018, 2018).length);
assert(ctx.selectRows(5, '臺灣', 1996, 1996).length);
assert(ctx.selectRows(2, 'Ukraine', 2022, 2022).length);
for(const [year,name] of [[1949,'登步島'],[1958,'八二三'],[1965,'烏坵']]) assert(ctx.selectRows(6,name,year,year).length);
assert(ctx.selectRows(6, '舊金山', 1950, 1959).length >= 1, 'supplement SF treaty');
assert(ctx.selectRows(6, '芬蘭', 2020, 2027).length >= 1, 'supplement Finland NATO');
assert(ctx.selectRows(6, '豪豬', 2026, 2026).length >= 1, 'supplement S.1744');
assert(ctx.selectRows(6, '北約', 1940, 2027).length >= 3, 'alias NATO in supplement');
assert(ctx.selectRows(6, '', 1900, 2027, true).length < sets[6].rows.length, 'focusOnly filters supplement');
assert(ctx.selectRows(6, '', 1900, 2027, true).length > 50, 'focusOnly keeps key-country entries');

// Anomalies verification: every flagged QID must exist in battles table
const battleIds = new Set(sets[0].rows.map(r => r.at(-1)));
const anomalyKeys = Object.keys(window.historyAnomalies || {});
assert.equal(anomalyKeys.length, 10, 'Expected 10 documented battle anomalies');
for (const qid of anomalyKeys) {
    assert(battleIds.has(qid), `Anomaly QID missing from battles.js: ${qid}`);
}
assert.equal(Object.keys(window.historyDecadeNotes || {}).length, 13, 'Expected 13 decade notes');

// Decade volumes integrity: markers, context sections, all 4,601 QIDs, local links
const main = '../../專題研究/1900-2027戰役條約與政治變遷.md';
const volumes = fs.readdirSync(dir).filter(f => /^\d{4}\.md$/.test(f)).sort();
assert.equal(volumes.length, 13);

const qids = new Set();
for (const file of volumes) {
    const content = read(file);
    assert(content.includes('<!-- HISTORY_BATTLES_START -->'), `${file} missing START marker`);
    assert(content.includes('<!-- HISTORY_BATTLES_END -->'), `${file} missing END marker`);
    assert(content.includes('## 一、本年代跨表統計'), `${file} missing stats section`);
    assert(content.includes('## 七、關鍵國家與地區政體區間'), `${file} missing regimes section`);
    if (file === '2020.md') {
        assert(content.includes('原始戰役資料標年異常提醒'), '2020.md missing anomaly section');
        assert(content.includes('Q8244305'), '2020.md missing Matasiete anomaly');
        assert(content.includes('Q111383245'), '2020.md missing Avdiivka anomaly');
    }
}

for (const file of [...volumes, main, 'README.md']) {
    for (const [, url] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
        if (!url.startsWith('https://')) {
            const target = url.split('#')[0];
            if (target) assert(fs.existsSync(path.resolve(dir, path.dirname(file), target)), `${file} broken link: ${url}`);
        }
        if (url.startsWith('https://www.wikidata.org/wiki/')) qids.add(url.split('/').at(-1));
    }
}
assert.equal(qids.size, 4601);
assert(sets[0].rows.every(r => qids.has(r.at(-1))));

// Verify project nav map & dashboard links exist
const rootDir = path.resolve(__dirname, '..');
const navMap = fs.readFileSync(path.join(rootDir, '專案目錄與檔案導覽地圖.md'), 'utf8');
assert(navMap.includes('1900-2027戰役條約與政治變遷.md'), 'nav map missing main history doc');
assert(navMap.includes('docs/history/index.html'), 'nav map missing history index');

console.log(`OK 7 tables (${sets.map(s => s.rows.length).join('/')}), 13 enriched volumes, 10 flagged anomalies, 4601 battle IDs, all links and queries passed`);
