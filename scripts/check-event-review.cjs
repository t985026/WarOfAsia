const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const elements = {};
const context = { window: {}, document: { getElementById: id => elements[id] ??= {} } };
for (const file of ['dashboard/data.js', 'shared/force-data-2026.js']) {
    vm.runInNewContext(read(file), context, { filename: file });
}
const docs = context.window.WAR_DATA.researchLibrary;
const reports = Object.fromEntries(docs.map(d => [d.id, read(d.filePath)]));
assert.equal(Object.keys(reports).length, docs.length);
const main = reports['doc-20270101'];
const topics = main.split(/^## /m).slice(1);
const meta = docs.find(d => d.id === 'doc-20270101');
assert.equal(meta.wordCount, topics.length + ' 個主題');
for (const section of topics) {
    const heading = section.split('\n')[0];
    assert(meta.tags.includes(heading), heading);
    assert.match(section, /\]\(https:\/\//, heading);
}
for (const [id, terms] of Object.entries({
    'doc-us-cuba': ['8,000 萬', '1.5 萬噸', 'OFAC', '10314', 'Newtral', '韓國外交部'],
    'doc-tw-72h-dash': ['59503', '59511', '59513'],
    'doc-cable': ['2027 年 12 月 21 日'],
    'doc-prewar': ['2027 年 12 月 21 日'],
    'doc-2028': ['豪豬法案'],
    'doc-scs': ['13 艘', '宿霧'],
    'doc-ai': ['A/RES/81/59'],
    'doc-space': ['QZS-7'],
    'doc-semi': ['晶片出口管制'],
    'doc-ru-f1-f72': ['三段節慶停火', '普丁'],
    'doc-20270101': ['美國與委內瑞拉', '中國與古巴', 'UNIFIL', '波斯灣', '臺灣與美國']
})) {
    for (const term of terms) assert(reports[id].includes(term), id + ' missing ' + term);
}
for (const file of ['docs/event-review.md', meta.filePath, docs.find(d => d.id === 'doc-us-cuba').filePath]) {
    for (const [, target] of read(file).matchAll(/\]\((\.{1,2}\/[^)]+)\)/g)) {
        assert(fs.existsSync(path.resolve(path.dirname(file), target)), target);
    }
}
for (const [, js] of read('index.html').matchAll(/<script>([^]*?)<\/script>/g)) vm.runInNewContext(js, context);
for (const card of context.window.WAR_2026_INTEL.briefing) {
    assert.equal(card.points.length, card.links.length);
    card.links.forEach(({ url }, i) => {
        assert(main.includes(url), url);
        assert(elements.briefing.innerHTML.includes(card.points[i]), card.id);
        assert(elements.briefing.innerHTML.includes(url), url);
    });
}
for (const [, category, count] of read('dashboard/index.html').matchAll(/data-filter="(\w+)">[^<]*\((\d+)\)/g)) {
    assert.equal(docs.filter(d => category === 'all' || d.category === category).length, Number(count), category);
}
const review = context.window.WAR_2026_INTEL.riskReview;
assert.equal(review.items.length, 7);
assert.equal(new Set(review.items.map(item => item.filePath)).size, 7);
assert.equal(elements['review-verdict'].textContent, review.date + ' ｜ ' + review.verdict);
for (const item of review.items) {
    const doc = docs.find(d => d.filePath === item.filePath);
    assert(doc && doc.level === item.level && doc.confidence === item.confidence);
    const source = reports[doc.id];
    assert(source.includes(item.summary) && source.includes('下調條件') && source.includes('https://'));
    assert(elements['review-rows'].innerHTML.includes(item.filePath));
    for (const [, target] of source.matchAll(/\]\((\.{1,2}\/[^)]+)\)/g)) {
        assert(fs.existsSync(path.resolve(path.dirname(doc.filePath), target)), target);
    }
}
const baseline = context.window.WAR_DATA.warningMetrics;
for (const [axis, factor, expected] of [['quarantine', 0.65, 46], ['invasion', 0.62, 32]]) {
    const group = baseline.filter(m => [axis, 'both'].includes(m.axis));
    const value = group.reduce((n,m) => n + m.weight * ['green','yellow','red'].indexOf(m.baseline2026), 0);
    const max = group.reduce((n,m) => n + m.weight * 2, 0);
    assert.equal(Math.round(value * 100 / (max * factor)), expected);
    assert(read(review.report).includes(expected + ' 分'));
}
console.log('OK', topics.length, 'topics,', docs.length, 'documents');

const wartime = context.window.WAR_2026_INTEL.wartime;
assert.equal(wartime.cases.length, 4);
assert.equal(elements['war-link'].href, './' + wartime.filePath);
assert(docs.some(d => d.filePath === wartime.filePath));
const warText = read(wartime.filePath);
for (const row of wartime.cases) {
    assert.equal(row.length, 4);
    assert(row.every(field => warText.includes(field)));
}
for (const [, target] of warText.matchAll(/\]\((\.\/[^)]+)\)/g)) {
    assert(fs.existsSync(path.resolve(path.dirname(wartime.filePath), target)));
}
console.log('OK 4 wartime scenarios');
