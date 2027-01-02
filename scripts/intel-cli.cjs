#!/usr/bin/env node
/**
 * WarOfAsia FSIAS v4.0 零依賴情報分析 CLI
 * 用法：
 *   node scripts/intel-cli.cjs summary
 *   node scripts/intel-cli.cjs export-brief [--out <filepath>]
 *   node scripts/intel-cli.cjs verify-all
 */
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8').replace(/\r\n?/g, '\n');

function loadIntelRuntime() {
    const ctx = { window: {}, console };
    ctx.window = ctx;
    for (const file of [
        'shared/force-data-2026.js',
        'shared/intel-data-2027.js',
        'dashboard/data.js',
        'dashboard/app.js'
    ]) {
        let code = read(file);
        if (file === 'dashboard/app.js') {
            code = code.replace(/if \(typeof document !== 'undefined'\) document\.addEventListener[\s\S]*$/, '');
        }
        vm.runInNewContext(code, ctx, { filename: file });
    }
    const i27 = ctx.WAR_INTEL_2027;
    const war = ctx.WAR_DATA;
    const engine = ctx.WAR_FSIAS_ENGINE;
    const ov = i27.metricStatus2027.overrides;
    const liveMetrics = war.warningMetrics.map(m => ({ ...m, level: ov[m.id]?.level || m.baseline2026 || 'green' }));
    return { i27, war, engine, liveMetrics };
}

function cmdSummary() {
    const { i27, engine, liveMetrics } = loadIntelRuntime();
    const calc = engine.computeDualAxis4State(liveMetrics);

    console.log('====================================================================');
    console.log(`  ${i27.meta.edition}`);
    console.log(`  基準時間：${i27.meta.asOf} ｜ 軍力基準：${i27.meta.baselineRef}`);
    console.log('====================================================================\n');

    console.log('【一、臺海雙軸四態預警與覆蓋率】');
    console.log(`  Axis A (海上隔離): ${calc.axisAPct}% · ${calc.gradeA.code} (覆蓋率 ${calc.axisACoverage}%, 硬紅燈 ${calc.axisAHardReds})`);
    console.log(`  Axis B (全面登陸): ${calc.axisBPct}% · ${calc.gradeB.code} (覆蓋率 ${calc.axisBCoverage}%, 硬紅燈 ${calc.axisBHardReds})`);
    console.log(`  燈號分布: 綠 ${calc.greenCount} / 黃 ${calc.yellowCount} / 紅 ${calc.redCount} / 未知待核 ${calc.unknownCount}\n`);

    console.log('【二、全球六大戰區態勢】');
    for (const t of i27.theaters) {
        console.log(`  - [${t.riskLevel}風險|信度:${t.confidence}|${t.admiralty}] ${t.name}：${t.status}`);
    }
    console.log('');

    console.log('【三、ACH 競爭假說反證排名（同源去重已啟用）】');
    for (const set of i27.achSets) {
        const res = engine.evaluateAchSet(set, { deduplicate: true });
        const best = res.ranked[0];
        const worst = res.ranked[res.ranked.length - 1];
        console.log(`  - ${set.title}`);
        console.log(`      最佳(最低反證): ${best.code} ${best.name} (反證 ${best.inconsistency}, 支持 +${best.support})`);
        console.log(`      淘汰(最多反證): ${worst.code} ${worst.name} (反證 ${worst.inconsistency}, 強反證 ${worst.hardRefutes})`);
    }
    console.log('');

    console.log(`【四、未來 30 日未決追蹤 (${i27.pendingWatchlist.length} 項)】`);
    for (const w of i27.pendingWatchlist) {
        console.log(`  - [${w.stageLabel}] ${w.item} (核查: ${w.lastChecked})`);
    }
}

function cmdExportBrief(args) {
    const { i27, engine, liveMetrics } = loadIntelRuntime();
    const md = engine.buildMarkdownBrief(i27, liveMetrics, i27.achSets, `CLI 自動匯出 (${i27.meta.asOfDate})`);
    const outIdx = args.indexOf('--out');
    if (outIdx !== -1 && args[outIdx + 1]) {
        const outPath = path.resolve(process.cwd(), args[outIdx + 1]);
        fs.writeFileSync(outPath, md, 'utf8');
        console.log(`Exported ICD 203 Markdown brief to: ${outPath} (${md.length} chars)`);
    } else {
        process.stdout.write(md);
    }
}

function cmdVerifyAll() {
    const checks = [
        'scripts/check-event-review.cjs',
        'scripts/check-history.cjs',
        'scripts/check-intel-system.cjs'
    ];
    for (const script of checks) {
        console.log(`\n>>> Running ${script} ...`);
        execFileSync(process.execPath, [path.join(root, script)], { cwd: root, stdio: 'inherit' });
    }
    console.log('\nALL CHECKS PASSED (3/3 suites green).');
}

const [, , cmd = 'summary', ...rest] = process.argv;
if (cmd === 'summary') cmdSummary();
else if (cmd === 'export-brief') cmdExportBrief(rest);
else if (cmd === 'verify-all') cmdVerifyAll();
else {
    console.error('Usage: node scripts/intel-cli.cjs <summary|export-brief [--out file]|verify-all>');
    process.exit(1);
}
