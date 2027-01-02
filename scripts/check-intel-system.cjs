const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8').replace(/\r\n?/g, '\n');

const elements = {};
const context = {
    window: {},
    document: { getElementById: id => elements[id] ??= {} },
    console
};
context.window = context;

for (const file of [
    'shared/force-data-2026.js',
    'shared/intel-data-2027.js',
    'dashboard/data.js',
    'dashboard/app.js'
]) {
    const code = read(file);
    // Avoid DOMContentLoaded attachment errors when testing pure engine in Node VM
    vm.runInNewContext(file === 'dashboard/app.js' ? code.replace(/if \(typeof document !== 'undefined'\) document\.addEventListener[\s\S]*$/, '') : code, context, { filename: file });
}

const i27 = context.WAR_INTEL_2027;
const war = context.WAR_DATA;
const engine = context.WAR_FSIAS_ENGINE;

assert(i27, 'WAR_INTEL_2027 missing');
assert(engine, 'WAR_FSIAS_ENGINE missing');
assert.equal(i27.meta.version, '4.0.0');
assert.equal(i27.meta.asOfDate, '2027-01-02');
assert(fs.existsSync(path.join(root, i27.meta.masterReport)), 'masterReport missing');

// 1. Validate theaters & cross-theater edges
assert.equal(i27.theaters.length, 6, 'Expected 6 global theaters');
const theaterIds = new Set(i27.theaters.map(t => t.id));
for (const t of i27.theaters) {
    assert.match(t.admiralty, /^[A-F][1-6]$/, `Invalid theater admiralty: ${t.id}`);
    assert(fs.existsSync(path.join(root, t.reportPath)), `Missing theater report: ${t.reportPath}`);
}

const eventIds = new Set(i27.events.map(e => e.id));
assert(i27.events.length >= 15, 'Expected >= 15 structured events');
for (const edge of i27.crossTheaterEdges) {
    assert(theaterIds.has(edge.from), `Unknown edge.from: ${edge.from}`);
    assert(theaterIds.has(edge.to), `Unknown edge.to: ${edge.to}`);
    assert(['confirmed', 'conditional'].includes(edge.type), `Invalid edge.type: ${edge.type}`);
    for (const eid of edge.evidenceIds) assert(eventIds.has(eid), `Unknown edge evidenceId: ${eid}`);
}

// 2. Validate events (Admiralty, dates, URLs, metric & report refs)
const metricIds = new Set(war.warningMetrics.map(m => m.id));
const validFactTypes = new Set(['verified', 'single_source', 'assessment']);
for (const ev of i27.events) {
    assert.match(ev.eventDate, /^\d{4}-\d{2}-\d{2}$/, `Invalid eventDate: ${ev.id}`);
    assert.match(ev.publishedDate, /^\d{4}-\d{2}-\d{2}$/, `Invalid publishedDate: ${ev.id}`);
    assert(theaterIds.has(ev.theater), `Unknown theater on event: ${ev.id}`);
    assert(validFactTypes.has(ev.factType), `Invalid factType: ${ev.id}`);
    assert.match(ev.admiralty, /^[A-F][1-6]$/, `Invalid admiralty on event: ${ev.id}`);
    assert(ev.sources.length >= 1, `Event missing sources: ${ev.id}`);
    for (const s of ev.sources) assert(s.url.startsWith('https://'), `Non-HTTPS source on ${ev.id}`);
    assert(fs.existsSync(path.join(root, ev.linkedReport)), `Missing event report: ${ev.linkedReport}`);
    for (const mid of ev.linkedMetrics) assert(metricIds.has(mid), `Unknown linkedMetric ${mid} on ${ev.id}`);
}

// 3. Validate ACH matrices & evaluateAchSet engine (including dedupGroup)
assert.equal(i27.achSets.length, 3, 'Expected 3 ACH sets');
const validAchScores = new Set(['++', '+', '0', '-', '--', '?']);
for (const set of i27.achSets) {
    assert(fs.existsSync(path.join(root, set.reportPath)), `Missing ACH report: ${set.reportPath}`);
    const hIds = set.hypotheses.map(h => h.id);
    for (const ev of set.evidences) {
        assert.match(ev.admiralty, /^[A-F][1-6]$/, `Invalid ACH admiralty: ${ev.id}`);
        for (const hid of hIds) {
            assert(validAchScores.has(ev.scores[hid]), `Invalid ACH score ${ev.id}.${hid}`);
        }
    }
}

const ach0Dedup = engine.evaluateAchSet(i27.achSets[0], { deduplicate: true });
const ach0Raw = engine.evaluateAchSet(i27.achSets[0], { deduplicate: false });
assert.equal(ach0Dedup.ranked[0].id, 'H2', 'ACH set 1 should rank H2 lowest inconsistency');
assert.equal(ach0Dedup.ranked.at(-1).id, 'H1', 'ACH set 1 should rank H1 highest inconsistency');
assert(ach0Dedup.evidences.some(e => e._muted), 'ACH set 1 dedup must mute duplicate havana-strike-reaction');
assert(ach0Raw.evidences.every(e => !e._muted), 'ACH raw mode must not mute');

const ach1 = engine.evaluateAchSet(i27.achSets[1], { deduplicate: true });
assert.equal(ach1.ranked[0].id, 'H2', 'ACH set 2 should rank H2 lowest inconsistency');
assert.equal(ach1.ranked.at(-1).id, 'H3', 'ACH set 2 should rank H3 highest inconsistency');

const ach2 = engine.evaluateAchSet(i27.achSets[2], { deduplicate: true });
assert.equal(ach2.ranked[0].id, 'H1', 'ACH set 3 should rank H1 lowest inconsistency');

// 4. Validate watchlist
assert(i27.pendingWatchlist.length >= 6, 'Expected >= 6 watchlist items');
for (const w of i27.pendingWatchlist) {
    assert(theaterIds.has(w.theater), `Unknown watchlist theater: ${w.id}`);
    assert(fs.existsSync(path.join(root, w.ownerReport)), `Missing watchlist report: ${w.ownerReport}`);
}

// 5. Validate 36-metric 4-state overrides & coverage engine
const ov = i27.metricStatus2027.overrides;
const validLevels = new Set(['green', 'yellow', 'red', 'unknown']);
assert.equal(Object.keys(ov).length, 36, 'metricStatus2027 must cover all 36 metrics');
for (const [mid, item] of Object.entries(ov)) {
    assert(metricIds.has(mid), `Unknown override metric: ${mid}`);
    assert(validLevels.has(item.level), `Invalid override level on ${mid}: ${item.level}`);
    assert.match(item.admiralty, /^[A-F][1-6]$/, `Invalid override admiralty on ${mid}`);
}

// Verify 2026 Q4 baseline compatibility (Axis A 46 / Axis B 32, 100% coverage)
const m2026 = war.warningMetrics.map(m => ({ ...m, level: m.baseline2026 }));
const c2026 = engine.computeDualAxis4State(m2026);
assert.equal(c2026.axisAPct, 46, '2026 baseline Axis A must stay 46');
assert.equal(c2026.axisBPct, 32, '2026 baseline Axis B must stay 32');
assert.equal(c2026.axisACoverage, 100);
assert.equal(c2026.axisBCoverage, 100);
assert.equal(c2026.unknownCount, 0);

// Verify 2027-01-02 live 4-state mode (unknowns excluded from numerator & coverage < 100%)
const m2027 = war.warningMetrics.map(m => ({ ...m, level: ov[m.id].level }));
const c2027 = engine.computeDualAxis4State(m2027);
assert.equal(c2027.unknownCount, 10, 'Expected 10 unknown metrics in 2027-01-02 live state');
assert(c2027.axisBCoverage < 80, `Expected Axis B coverage < 80%, got ${c2027.axisBCoverage}%`);
assert(c2027.axisACoverage < 100, `Expected Axis A coverage < 100%, got ${c2027.axisACoverage}%`);

// Verify diff & Markdown brief export
const ref2026 = Object.fromEntries(war.warningMetrics.map(m => [m.id, m.baseline2026]));
const diffs = engine.diffMetricStates(m2027, ref2026);
assert(diffs.length >= 10, 'Expected >= 10 metric diffs between 2026 baseline and 2027-01-02');
const brief = engine.buildMarkdownBrief(i27, m2027, i27.achSets, '自動化驗證簡報');
assert(brief.includes('ICD 203') && brief.includes('Axis A') && brief.includes('ACH'));

// 6. Validate index.html live rendering with both data layers
for (const [, js] of read('index.html').matchAll(/<script>([^]*?)<\/script>/g)) {
    vm.runInNewContext(js, context);
}
assert(elements['live-events-grid'].innerHTML.includes('美以恢復對伊朗'), 'index.html missing 2027-01-02 live events');
assert(elements['theaters-2027-grid'].innerHTML.includes('中東戰事與荷姆茲航運'), 'index.html missing 2027 theaters');

// 7. Validate dashboard/index.html tabs & scripts wiring
const dashHtml = read('dashboard/index.html');
assert(dashHtml.includes('../shared/intel-data-2027.js'), 'dashboard/index.html must load intel-data-2027.js');
for (const tabId of ['tab-global', 'tab-dashboard', 'tab-ach', 'tab-map', 'tab-timeline', 'tab-library', 'tab-simulator', 'tab-workbench']) {
    assert(dashHtml.includes(`data-tab="${tabId}"`), `Missing nav tab button: ${tabId}`);
    assert(dashHtml.includes(`id="${tabId}"`), `Missing tab pane: ${tabId}`);
}

console.log(
    `OK FSIAS v${i27.meta.version} (${i27.meta.asOfDate}): ` +
    `${i27.theaters.length} theaters, ${i27.events.length} events, ${i27.achSets.length} ACH sets, ` +
    `4-state coverage A:${c2027.axisACoverage}%/B:${c2027.axisBCoverage}% (${c2027.unknownCount} unknown), ` +
    `${war.researchLibrary.length} library docs, ${war.wargameDecisionTrees.length} decision trees`
);
