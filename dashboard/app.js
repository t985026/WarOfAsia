/**
 * WarOfAsia 全面情報分析系統 - 核心引擎 (dashboard/app.js — FSIAS v4.0)
 * -------------------------------------------------------------------------
 * 1) 全球六大戰區因果互動圖譜 + Admiralty Code (A1-F6) 多維事件流 + 未決生命週期追蹤
 * 2) Report C 四態雙軸預警引擎（綠 / 黃 / 紅 / 未知待核 unknown + 證據覆蓋率 Coverage % + 較 2026 基準 Diff）
 * 3) ACH (Analysis of Competing Hypotheses) 競爭假說反證淘汰矩陣 + 同源去重 + What-If 試算
 * 4) v2 跨戰區六邊形兵推橋接 (localStorage warofasia_bridge_state v2)
 * 5) 印太戰術地圖 + 歷史七表帶參數先例檢索 + 31 份文獻圖書館 + 6 想定決策樹
 * 6) 分析師工作台：快照儲存／JSON 匯出入／Diff 比對／ICD 203 Markdown 簡報一鍵匯出
 */

(function (global) {
    const ADMIRALTY_RELIABILITY_WEIGHT = { A: 1.25, B: 1.0, C: 0.75, D: 0.5, E: 0.35, F: 0.25 };
    const ACH_SCORE_CYCLE = ['++', '+', '0', '-', '--', '?'];

    function getAdmiraltyTone(code) {
        if (!code || code.length < 2) return 'low';
        const r = code[0];
        if (r === 'A' || r === 'B') return 'high';
        if (r === 'C') return 'med';
        return 'low';
    }

    function evaluateAxisGrade(scorePct, hardRedHits, isInvasionAxis) {
        if (scorePct >= 88 || hardRedHits >= 4) {
            return {
                code: 'BLACK', cls: 'black', badge: '⚫ BLACK (即時執行)', color: '#f43f5e',
                desc: isInvasionAxis ? '部隊登船／破壞性 Wiper 與太空通訊攻擊同步收斂！' : '海警／海軍形成實體封鎖線，國際航運全面中斷！'
            };
        }
        if (scorePct >= 58 || hardRedHits >= 2) {
            return {
                code: 'RED', cls: 'red', badge: '🔴 RED (臨戰實體準備)', color: '#ff4757',
                desc: isInvasionAxis ? '已觀察到 Ro-Ro 徵用／血庫前推／火箭軍分散等實體動員！' : '已出現強制登檢、航商停保或 LNG 安全存量告急！'
            };
        }
        if (scorePct >= 24) {
            if (isInvasionAxis && hardRedHits === 0 && scorePct < 45) {
                return {
                    code: 'ORANGE-LOW', cls: 'orange', badge: '🟠 ORANGE-LOW', color: '#ffa502',
                    desc: '戰役能力高（多軍種／Ro-Ro／浮動棧橋已驗證），尚未見實體大規模動員。'
                };
            }
            return {
                code: 'ORANGE', cls: 'orange', badge: '🟠 ORANGE', color: '#ffa502',
                desc: isInvasionAxis ? '高強度演訓與壓迫持續升級，逼近動員轉換門檻。' : '海警環臺常態化巡查與管轄敘事已成立；尚未見強制扣押。'
            };
        }
        if (scorePct >= 10) {
            return {
                code: 'YELLOW', cls: 'yellow', badge: '🟡 YELLOW', color: '#facc15',
                desc: '長期能力建設與戰略塑形階段，未見近期突襲徵候。'
            };
        }
        return {
            code: 'GREEN', cls: 'green', badge: '🟢 GREEN', color: '#2ed573',
            desc: '背景常態競爭，各項已觀測關鍵徵候維持平時水準。'
        };
    }

    /**
     * 四態雙軸預警純計算引擎（供頁面與自動化驗證共用）
     * unknown 指標不計入得分分子，並獨立計算分軸證據覆蓋率 coveragePct
     */
    function computeDualAxis4State(metrics) {
        let redScore = 0, greenCount = 0, yellowCount = 0, redCount = 0, unknownCount = 0;
        let axisAScore = 0, axisAMax = 0, axisAObservedMax = 0;
        let axisBScore = 0, axisBMax = 0, axisBObservedMax = 0;

        const domainMap = {
            military:   { name: '⚔ 軍事動員', score: 0, max: 0, observedMax: 0 },
            economy:    { name: '📦 經濟能源', score: 0, max: 0, observedMax: 0 },
            infowar:    { name: '🧠 資訊認知', score: 0, max: 0, observedMax: 0 },
            diplomatic: { name: '⚖ 外交法律', score: 0, max: 0, observedMax: 0 },
            space:      { name: '🛰 太空電磁', score: 0, max: 0, observedMax: 0 },
            society:    { name: '🏙 社會民心', score: 0, max: 0, observedMax: 0 }
        };

        const levelById = {};
        metrics.forEach(m => {
            const lv = m.level || 'green';
            levelById[m.id] = lv;
            const maxVal = m.weight * 2;
            const isUnknown = lv === 'unknown';
            const val = lv === 'red' ? m.weight * 2 : lv === 'yellow' ? m.weight : 0;

            if (isUnknown) unknownCount++;
            else if (lv === 'green') greenCount++;
            else if (lv === 'yellow') yellowCount++;
            else redCount++;

            redScore += val;

            if (domainMap[m.category]) {
                domainMap[m.category].score += val;
                domainMap[m.category].max += maxVal;
                if (!isUnknown) domainMap[m.category].observedMax += maxVal;
            }
            if (m.axis === 'quarantine' || m.axis === 'both') {
                axisAScore += val;
                axisAMax += maxVal;
                if (!isUnknown) axisAObservedMax += maxVal;
            }
            if (m.axis === 'invasion' || m.axis === 'both') {
                axisBScore += val;
                axisBMax += maxVal;
                if (!isUnknown) axisBObservedMax += maxVal;
            }
        });

        const axisAPct = Math.min(100, Math.round((axisAScore / Math.max(1, axisAMax * 0.65)) * 100));
        const axisBPct = Math.min(100, Math.round((axisBScore / Math.max(1, axisBMax * 0.62)) * 100));
        const axisACoverage = Math.round((axisAObservedMax / Math.max(1, axisAMax)) * 100);
        const axisBCoverage = Math.round((axisBObservedMax / Math.max(1, axisBMax)) * 100);

        const axisAHardReds = ['m31', 'm7', 'm27', 'm36'].filter(id => levelById[id] === 'red').length;
        const axisBHardReds = ['m2', 'm3', 'm4', 'm25', 'm14', 'm18', 'm23'].filter(id => levelById[id] === 'red').length;

        const gradeA = evaluateAxisGrade(axisAPct, axisAHardReds, false);
        const gradeB = evaluateAxisGrade(axisBPct, axisBHardReds, true);

        const WAR_CRITICAL_THRESHOLD = 140;
        const redPercent = Math.round((redScore / WAR_CRITICAL_THRESHOLD) * 100);
        const blueResiliencePercent = Math.max(10, 100 - Math.round((redScore / WAR_CRITICAL_THRESHOLD) * 70));

        return {
            redScore, redPercent, blueResiliencePercent,
            greenCount, yellowCount, redCount, unknownCount,
            axisAPct, axisBPct, axisACoverage, axisBCoverage,
            axisAHardReds, axisBHardReds, gradeA, gradeB,
            domainMap, levelById
        };
    }

    /**
     * ACH 競爭假說反證淘汰純計算引擎
     * 依 Richards Heuer 原則：計分反證扣分（- = 1, -- = 2，乘以來源可靠度權重），反證最少者最不被淘汰
     * 啟用去重時，同一 dedupGroup 僅保留診斷度最高的一筆納入計分
     */
    function evaluateAchSet(achSet, options = {}) {
        const deduplicate = options.deduplicate !== false;
        const hypoIds = achSet.hypotheses.map(h => h.id);

        const scoreVal = s => ({ '++': 2, '+': 1, '0': 0, '-': -1, '--': -2, '?': 0 }[s] ?? 0);
        const inconsistencyVal = s => (s === '--' ? 2 : s === '-' ? 1 : 0);
        const supportVal = s => (s === '++' ? 2 : s === '+' ? 1 : 0);

        const calcDiag = ev => {
            const vals = hypoIds.map(id => scoreVal(ev.scores[id]));
            return Math.max(...vals) - Math.min(...vals);
        };

        // 標記同源去重保留項
        const bestByGroup = {};
        const enriched = achSet.evidences.map((ev, idx) => {
            const diag = calcDiag(ev);
            const relW = ADMIRALTY_RELIABILITY_WEIGHT[(ev.admiralty || 'C')[0]] || 0.75;
            const grp = ev.dedupGroup || `unique-${ev.id || idx}`;
            if (!bestByGroup[grp] || diag > bestByGroup[grp].diag || (diag === bestByGroup[grp].diag && relW > bestByGroup[grp].relW)) {
                bestByGroup[grp] = { idx, diag, relW };
            }
            return { ...ev, _idx: idx, _diag: diag, _relW: relW, _grp: grp };
        });

        const results = {};
        hypoIds.forEach(id => {
            results[id] = { id, inconsistency: 0, support: 0, hardRefutes: 0, unknowns: 0 };
        });

        enriched.forEach(ev => {
            const isDedupMuted = deduplicate && bestByGroup[ev._grp].idx !== ev._idx;
            ev._muted = isDedupMuted;
            if (isDedupMuted) return;
            hypoIds.forEach(id => {
                const s = ev.scores[id] || '0';
                if (s === '?') results[id].unknowns++;
                results[id].inconsistency += inconsistencyVal(s) * ev._relW;
                results[id].support += supportVal(s) * ev._relW;
                if (s === '--') results[id].hardRefutes++;
            });
        });

        const ranked = achSet.hypotheses.map(h => {
            const r = results[h.id];
            return {
                ...h,
                inconsistency: Number(r.inconsistency.toFixed(2)),
                support: Number(r.support.toFixed(2)),
                hardRefutes: r.hardRefutes,
                unknowns: r.unknowns
            };
        }).sort((a, b) => a.inconsistency - b.inconsistency || b.support - a.support);

        return { ranked, evidences: enriched };
    }

    function diffMetricStates(currentMetrics, referenceMap) {
        const changes = [];
        const rank = { green: 0, yellow: 1, red: 2, unknown: -1 };
        currentMetrics.forEach(m => {
            const ref = referenceMap[m.id] || m.baseline2026 || 'green';
            if (m.level !== ref) {
                let dir = 'changed';
                if (m.level === 'unknown') dir = 'unk';
                else if (ref === 'unknown') dir = 'resolved';
                else dir = rank[m.level] > rank[ref] ? 'up' : 'down';
                changes.push({ id: m.id, title: m.title, from: ref, to: m.level, dir });
            }
        });
        return changes;
    }

    function buildMarkdownBrief(intel2027, metrics, achSets, snapshotLabel = '即時情報簡報') {
        const calc = computeDualAxis4State(metrics);
        const asOf = intel2027?.meta?.asOf || new Date().toISOString();
        const lines = [
            `# WarOfAsia ICD 203 情報研判簡報 — ${snapshotLabel}`,
            ``,
            `- **基準時間**：${asOf}`,
            `- **系統版本**：${intel2027?.meta?.edition || 'FSIAS v4.0'}`,
            `- **方法學聲明**：本簡報區分「已確認事實」「單方說法」與「情報評估」；雙軸分數僅代表實體準備收斂，非開戰機率百分比。`,
            ``,
            `## 一、臺海雙軸四態預警與證據覆蓋率`,
            `- **Axis A（海上隔離軸）**：${calc.axisAPct}% · ${calc.gradeA.code}｜證據覆蓋率 **${calc.axisACoverage}%**｜硬紅燈 ${calc.axisAHardReds}`,
            `- **Axis B（全面登陸軸）**：${calc.axisBPct}% · ${calc.gradeB.code}｜證據覆蓋率 **${calc.axisBCoverage}%**｜硬紅燈 ${calc.axisBHardReds}`,
            `- **36 項燈號分布**：🟢 綠 ${calc.greenCount} ｜ 🟡 黃 ${calc.yellowCount} ｜ 🔴 紅 ${calc.redCount} ｜ ❓ 未知待核 ${calc.unknownCount}`,
            ``
        ];

        if (intel2027?.theaters) {
            lines.push(`## 二、全球六大戰區態勢摘要`);
            intel2027.theaters.forEach(t => {
                lines.push(`- **${t.name}**（風險：${t.riskLevel}｜信心：${t.confidence}｜${t.admiralty}）：${t.status} — ${t.keyMetric}`);
            });
            lines.push('');
        }

        if (achSets?.length) {
            lines.push(`## 三、ACH 競爭假說反證檢核結論（同源去重已啟用）`);
            achSets.forEach(set => {
                const res = evaluateAchSet(set, { deduplicate: true });
                const best = res.ranked[0];
                const worst = res.ranked[res.ranked.length - 1];
                lines.push(`- **${set.title}**`);
                lines.push(`  - 最低反證假說：\`${best.code}\` ${best.name}（反證分 ${best.inconsistency}，支持分 ${best.support}）`);
                lines.push(`  - 最多反證假說：\`${worst.code}\` ${worst.name}（反證分 ${worst.inconsistency}，強反證 ${worst.hardRefutes} 項）`);
            });
            lines.push('');
        }

        if (intel2027?.pendingWatchlist?.length) {
            lines.push(`## 四、未來 30 日關鍵未決追蹤項`);
            intel2027.pendingWatchlist.forEach(w => {
                lines.push(`- **${w.item}** [${w.stageLabel}]：升級條件＝${w.escalateTrigger}；降級條件＝${w.deescalateTrigger}`);
            });
            lines.push('');
        }

        return lines.join('\n');
    }

    global.WAR_FSIAS_ENGINE = {
        getAdmiraltyTone,
        evaluateAxisGrade,
        computeDualAxis4State,
        evaluateAchSet,
        diffMetricStates,
        buildMarkdownBrief,
        ACH_SCORE_CYCLE
    };
})(typeof window !== 'undefined' ? window : globalThis);

if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => {
    const WAR = window.WAR_DATA;
    const INTEL = window.WAR_2026_INTEL;
    const INTEL27 = window.WAR_INTEL_2027;
    const ENGINE = window.WAR_FSIAS_ENGINE;
    if (!WAR || !ENGINE) {
        console.error('WAR_DATA or WAR_FSIAS_ENGINE not found!');
        return;
    }

    const SNAPSHOT_STORAGE_KEY = 'warofasia_intel_snapshots_v1';

    let currentPhase = 2;
    let currentTimelineIdx = 0;
    let timelineTimer = null;
    let currentLibFilter = 'all';
    let currentLibSearch = '';
    let currentMetricCatFilter = 'all';
    let latestBridgeState = null;
    let activeGlobalTheater = 'all';

    // ACH 互動狀態（深拷貝避免污染原始常數）
    let achWorkingSets = (INTEL27?.achSets || []).map(s => JSON.parse(JSON.stringify(s)));
    let currentAchIdx = 0;
    let achDedupEnabled = true;

    // 決策樹狀態（預設進入 2027-01 多戰區同步危機）
    let currentScenarioId = 'dt-2027-multitheater';
    let currentSimNodeId = 'node-27-1';
    let simState = { resilience: 84, allianceSupport: 48, spilloverRisk: 38, panicLevel: 24 };
    let simFeedback = '';
    let simHistory = [];

    function loadScript(src) {
        return new Promise((resolve, reject) => {
            if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
            const s = document.createElement('script');
            s.src = src; s.onload = resolve; s.onerror = reject;
            document.head.appendChild(s);
        });
    }

    async function ensureMermaidLoaded() {
        if (typeof mermaid === 'undefined') {
            try { await loadScript('libs/mermaid.min.js'); }
            catch (e) { await loadScript('https://cdnjs.cloudflare.com/ajax/libs/mermaid/10.6.1/mermaid.min.js').catch(() => {}); }
        }
        if (typeof mermaid !== 'undefined' && !window.mermaidInitialized) {
            mermaid.initialize({ startOnLoad: false, theme: 'dark', securityLevel: 'loose', fontFamily: 'Inter, system-ui, sans-serif' });
            window.mermaidInitialized = true;
        }
    }

    function escapeHtml(text) {
        return String(text ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    // === DOM 參考 ===
    const navTabs = document.querySelectorAll('.nav-tab');
    const tabPanes = document.querySelectorAll('.tab-pane');
    const intelTickerBar = document.getElementById('intel-ticker-bar');

    // TAB 1 Dashboard
    const warningContainer = document.getElementById('warning-list-container');
    const stepperContainer = document.getElementById('stepper-cards');
    const scenarioDescBox = document.getElementById('scenario-desc-box');
    const annexContainer = document.getElementById('annex-list-container');
    const countriesContainer = document.getElementById('countries-container');
    const domainBarsContainer = document.getElementById('domain-bars-container');
    const bridgeParamsPreview = document.getElementById('bridge-params-preview');
    const btnLaunchWargame = document.getElementById('btn-launch-wargame');
    const btnResetAll = document.getElementById('btn-reset-all');
    const metricCatBtns = document.querySelectorAll('.metric-cat-btn');
    const btnPresets = document.querySelectorAll('.btn-preset');
    const chipGreenCount = document.getElementById('chip-green-count');
    const chipYellowCount = document.getElementById('chip-yellow-count');
    const chipRedCount = document.getElementById('chip-red-count');
    const chipUnknownCount = document.getElementById('chip-unknown-count');

    // TAB Timeline / Library / Simulator / Modal
    const tlNodesBar = document.getElementById('tl-nodes-bar');
    const tlDetailContainer = document.getElementById('tl-detail-container');
    const btnTlPrev = document.getElementById('btn-tl-prev');
    const btnTlNext = document.getElementById('btn-tl-next');
    const btnTlPlay = document.getElementById('btn-tl-play');

    const libCardsContainer = document.getElementById('library-cards-container');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const libSearchInput = document.getElementById('lib-search-input');
    const docModal = document.getElementById('doc-modal');
    const modalTitle = document.getElementById('modal-doc-title');
    const modalContent = document.getElementById('modal-doc-content');
    const btnCloseModal = document.getElementById('btn-close-modal');

    const simScenarioSelect = document.getElementById('sim-scenario-select');
    const btnSimRestart = document.getElementById('btn-sim-restart');
    const meterResilience = document.getElementById('meter-resilience');
    const fillResilience = document.getElementById('fill-resilience');
    const meterAlliance = document.getElementById('meter-alliance');
    const fillAlliance = document.getElementById('fill-alliance');
    const meterPanic = document.getElementById('meter-panic');
    const fillPanic = document.getElementById('fill-panic');
    const meterSpillover = document.getElementById('meter-spillover');
    const fillSpillover = document.getElementById('fill-spillover');
    const simNodeBox = document.getElementById('sim-node-box');
    const simHistoryList = document.getElementById('sim-history-list');

    function init() {
        setupTabNavigation();
        initTab1Dashboard();
        renderIntelTicker();
        initGlobalIntelTab();
        initAchWorkbench();
        initSituationMap();
        initTab2Timeline();
        initTab3Library();
        initTab4Simulator();
        initAnalystWorkbench();
    }

    // === 0. 2027-01-02 動態戰情快報條 ===
    function renderIntelTicker() {
        if (!intelTickerBar) return;
        const calc = ENGINE.computeDualAxis4State(WAR.warningMetrics);
        const highTheaters = (INTEL27?.theaters || []).filter(t => t.riskLevel === '高').length;
        const watchCount = (INTEL27?.pendingWatchlist || []).length;
        const evtCount = (INTEL27?.events || []).length;

        const cards = [
            {
                tone: 'yellow',
                label: '臺海雙軸 / 證據覆蓋率 (2027-01-02)',
                value: `${calc.gradeA.code} / ${calc.gradeB.code}`,
                sub: `覆蓋率 A:${calc.axisACoverage}% · B:${calc.axisBCoverage}% · 待核 ${calc.unknownCount} 項`
            },
            {
                tone: 'red',
                label: '全球高風險戰區 / 結構化事件',
                value: `${highTheaters} 高風險 / ${evtCount} 筆`,
                sub: '中東伊朗打擊・美古斷交・俄烏停火違約'
            },
            {
                tone: 'blue',
                label: 'ACH 核心研判 / 跨區牽制',
                value: '效果疊加 (H2)',
                sub: '無五國事前約定證據・同源去重已啟用'
            },
            {
                tone: 'yellow',
                label: '未來 30 日未決追蹤 / 軍力基準',
                value: `${watchCount} 項待決`,
                sub: '荷姆茲油運・豪豬法案・臺馬三號修復'
            }
        ];

        intelTickerBar.innerHTML = cards.map(c => `
            <div class="ticker-card ${c.tone}">
                <span class="ticker-lbl">${c.label}</span>
                <div class="ticker-val">${c.value}</div>
                <span class="ticker-sub">${c.sub}</span>
            </div>
        `).join('');
    }

    // === 頁籤與頂部快速按鈕 ===
    function setupTabNavigation() {
        const wartime = INTEL?.wartime;
        if (wartime) {
            const selector = document.getElementById('war-case');
            if (selector) {
                wartime.cases.forEach(([name], i) => selector.add(new Option(name, String(i))));
                const showCase = () => {
                    const [, allies, us, impact] = wartime.cases[selector.selectedIndex];
                    document.getElementById('war-impact').textContent = impact;
                    document.getElementById('war-allies').textContent = '日韓｜' + allies;
                    document.getElementById('war-us').textContent = '美國｜' + us;
                };
                selector.addEventListener('change', showCase);
                showCase();
            }
            const warBtn = document.getElementById('war-report');
            if (warBtn) {
                const report = WAR.researchLibrary.find(d => d.filePath === wartime.filePath);
                warBtn.addEventListener('click', () => openDocModal(report));
            }
        }
        const review = INTEL?.riskReview;
        if (review) {
            const rv = document.getElementById('risk-verdict');
            const reports = document.getElementById('risk-reports');
            if (rv) rv.textContent = review.verdict;
            if (reports) {
                review.items.forEach(item => {
                    const doc = WAR.researchLibrary.find(d => d.filePath === item.filePath);
                    if (!doc) return;
                    const button = document.createElement('button');
                    button.className = 'quick-doc-btn';
                    button.textContent = item.risk + ' ｜ ' + item.level + '風險';
                    button.addEventListener('click', () => openDocModal(doc));
                    reports.appendChild(button);
                });
            }
        }

        navTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const targetTabId = tab.getAttribute('data-tab');
                navTabs.forEach(t => t.classList.remove('active'));
                tabPanes.forEach(p => p.classList.remove('active'));
                tab.classList.add('active');
                const targetPane = document.getElementById(targetTabId);
                if (targetPane) targetPane.classList.add('active');
                if (targetTabId === 'tab-workbench') refreshWorkbenchViews();
            });
        });

        document.querySelectorAll('.quick-doc-btn[data-path]').forEach(btn => {
            btn.addEventListener('click', () => {
                const title = btn.getAttribute('data-title');
                const path = btn.getAttribute('data-path');
                openDocModal({
                    title, titleEn: 'WarOfAsia FSIAS v4.0 Master Document',
                    filePath: path, wordCount: '核心情報報告',
                    summary: `直接於分析系統內嵌查閱《${title}》完整 Markdown 內容。`,
                    highlights: ['整合 2027-01-02 跨源 OSINT 與 ICD 203 驗證標準', '支援 Mermaid 圖表動態渲染']
                });
            });
        });
    }

    // ==========================================
    // TAB 0: 全球戰情與跨戰區圖譜 + Admiralty 事件流
    // ==========================================
    function initGlobalIntelTab() {
        if (!INTEL27) return;
        const theaterSelect = document.getElementById('evt-filter-theater');
        const factSelect = document.getElementById('evt-filter-fact');
        const domainSelect = document.getElementById('evt-filter-domain');
        const searchInput = document.getElementById('evt-filter-search');
        const btnResetTheater = document.getElementById('btn-global-reset-theater');

        INTEL27.theaters.forEach(t => {
            theaterSelect.add(new Option(`${t.name} (${t.riskLevel}風險)`, t.id));
        });

        const renderAll = () => {
            renderGlobalGraph();
            renderTheaterDetail();
            renderGlobalEvents();
            renderWatchlist();
        };

        theaterSelect.addEventListener('change', () => { activeGlobalTheater = theaterSelect.value; renderAll(); });
        factSelect.addEventListener('change', renderGlobalEvents);
        domainSelect.addEventListener('change', renderGlobalEvents);
        searchInput.addEventListener('input', renderGlobalEvents);
        btnResetTheater.addEventListener('click', () => {
            activeGlobalTheater = 'all';
            theaterSelect.value = 'all';
            renderAll();
        });

        renderAll();
    }

    function renderGlobalGraph() {
        const svg = document.getElementById('global-theater-svg');
        if (!svg || !INTEL27) return;
        const byId = Object.fromEntries(INTEL27.theaters.map(t => [t.id, t]));
        const riskColor = r => r === '高' ? '#f87171' : r === '中' ? '#fbbf24' : '#4ade80';

        // 第一層：所有連線弧線（置於節點與標籤之下）
        const linesSvg = INTEL27.crossTheaterEdges.map(edge => {
            const a = byId[edge.from], b = byId[edge.to];
            if (!a || !b) return '';
            const cx = edge.cx ?? ((a.x + b.x) / 2);
            const cy = edge.cy ?? ((a.y + b.y) / 2 - 24);
            const isConfirmed = edge.type === 'confirmed';
            const stroke = isConfirmed ? 'rgba(56,189,248,0.72)' : 'rgba(251,191,36,0.68)';
            const dash = isConfirmed ? '' : 'stroke-dasharray="7,5"';
            const highlight = activeGlobalTheater === 'all' || activeGlobalTheater === edge.from || activeGlobalTheater === edge.to;
            return `
                <g opacity="${highlight ? '1' : '0.18'}">
                    <title>${escapeHtml(edge.label)}</title>
                    <path d="M ${a.x},${a.y} Q ${cx},${cy} ${b.x},${b.y}" fill="none" stroke="${stroke}" stroke-width="${edge.strength === '高' ? 2.4 : 1.7}" ${dash} />
                </g>
            `;
        }).join('');

        // 第二層：膠囊底框短標籤（精準錯位，0 重疊）
        const edgeLabelsSvg = INTEL27.crossTheaterEdges.map(edge => {
            const a = byId[edge.from], b = byId[edge.to];
            if (!a || !b) return '';
            const lx = edge.lx ?? ((a.x + b.x) / 2);
            const ly = edge.ly ?? ((a.y + b.y) / 2 - 20);
            const text = edge.shortLabel || edge.label.slice(0, 12);
            const pillW = Math.max(98, text.length * 10.5 + 16);
            const isConfirmed = edge.type === 'confirmed';
            const stroke = isConfirmed ? 'rgba(56,189,248,0.55)' : 'rgba(251,191,36,0.55)';
            const textCol = isConfirmed ? '#bae6fd' : '#fde68a';
            const highlight = activeGlobalTheater === 'all' || activeGlobalTheater === edge.from || activeGlobalTheater === edge.to;
            return `
                <g opacity="${highlight ? '1' : '0.2'}">
                    <title>${escapeHtml(edge.label)}</title>
                    <rect x="${(lx - pillW / 2).toFixed(1)}" y="${(ly - 11).toFixed(1)}" width="${pillW.toFixed(1)}" height="21" rx="10.5" fill="rgba(6,13,25,0.92)" stroke="${stroke}" stroke-width="1" />
                    <text x="${lx}" y="${ly + 3.5}" text-anchor="middle" fill="${textCol}" font-size="10.5" font-weight="600">${escapeHtml(text)}</text>
                </g>
            `;
        }).join('');

        // 第三層：六大戰區節點（附獨立深色文字底框避免被線條干擾）
        const nodesSvg = INTEL27.theaters.map(t => {
            const col = riskColor(t.riskLevel);
            const selected = activeGlobalTheater === t.id;
            const subText = `風險:${t.riskLevel} · 信度:${t.confidence} · ${t.admiralty}`;
            return `
                <g class="theater-node" data-theater="${t.id}">
                    <circle cx="${t.x}" cy="${t.y}" r="${selected ? 28 : 22}" fill="#0b1526" stroke="${col}" stroke-width="${selected ? 3.5 : 2.2}" />
                    <circle cx="${t.x}" cy="${t.y}" r="8" fill="${col}" />
                    <rect x="${t.x - 66}" y="${t.y - 48}" width="132" height="20" rx="5" fill="rgba(6,13,25,0.88)" />
                    <text x="${t.x}" y="${t.y - 34}" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">${escapeHtml(t.shortName)}</text>
                    <rect x="${t.x - 74}" y="${t.y + 28}" width="148" height="19" rx="5" fill="rgba(6,13,25,0.88)" />
                    <text x="${t.x}" y="${t.y + 41}" text-anchor="middle" fill="${col}" font-size="10.5" font-weight="700">${subText}</text>
                </g>
            `;
        }).join('');

        svg.innerHTML = `
            <rect width="1000" height="460" rx="8" fill="#060d19" />
            <g stroke="rgba(56,189,248,0.08)" stroke-width="1" stroke-dasharray="3,4">
                <line x1="0" y1="115" x2="1000" y2="115"/><line x1="0" y1="230" x2="1000" y2="230"/><line x1="0" y1="345" x2="1000" y2="345"/>
                <line x1="250" y1="0" x2="250" y2="460"/><line x1="500" y1="0" x2="500" y2="460"/><line x1="750" y1="0" x2="750" y2="460"/>
            </g>
            <text x="16" y="22" fill="#94a3b8" font-size="11">點擊任意戰區節點篩選事件流與跨區傳導路徑（基準時間：${INTEL27.meta.asOf}）</text>
            ${linesSvg}
            ${edgeLabelsSvg}
            ${nodesSvg}
        `;

        svg.querySelectorAll('.theater-node').forEach(node => {
            node.addEventListener('click', () => {
                const tid = node.getAttribute('data-theater');
                activeGlobalTheater = activeGlobalTheater === tid ? 'all' : tid;
                const sel = document.getElementById('evt-filter-theater');
                if (sel) sel.value = activeGlobalTheater;
                renderGlobalGraph();
                renderTheaterDetail();
                renderGlobalEvents();
                renderWatchlist();
            });
        });
    }

    function renderTheaterDetail() {
        const box = document.getElementById('global-theater-detail');
        if (!box || !INTEL27) return;
        const t = activeGlobalTheater === 'all' ? INTEL27.theaters.find(x => x.id === 'middle_east') : INTEL27.theaters.find(x => x.id === activeGlobalTheater);
        if (!t) return;

        const relatedEdges = INTEL27.crossTheaterEdges.filter(e => e.from === t.id || e.to === t.id);
        const histUrl = `../docs/history/index.html?q=${encodeURIComponent(t.historyQuery)}&from=${t.historyFrom}&to=${t.historyTo}&focus=1`;

        box.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <span class="info-tag">${activeGlobalTheater === 'all' ? '🔥 當日焦點戰區' : '🎯 選定戰區研判'} · ${t.region}</span>
                <span class="admiralty-pill ${ENGINE.getAdmiraltyTone(t.admiralty)}">Admiralty ${t.admiralty}</span>
            </div>
            <h3 style="font-size:1.05rem; color:#fff;">${escapeHtml(t.name)}</h3>
            <div style="font-size:0.8rem; color:#fde68a; font-weight:600;">${escapeHtml(t.status)}（風險：${t.riskLevel}｜信心：${t.confidence}）</div>
            <p style="font-size:0.8rem; color:#cbd5e1; line-height:1.55;">${escapeHtml(t.summary)}</p>
            <div style="background:rgba(15,23,42,0.85); border:1px solid var(--border-color); border-radius:8px; padding:9px 11px; font-size:0.76rem; color:#bae6fd;">
                <strong>關鍵觀測指標：</strong>${escapeHtml(t.keyMetric)}
            </div>
            <div style="font-size:0.75rem; color:#94a3b8;">
                <strong>跨戰區傳導關聯 (${relatedEdges.length})：</strong>
                <ul style="padding-left:16px; margin-top:4px; display:flex; flex-direction:column; gap:4px;">
                    ${relatedEdges.map(e => `<li>${e.type === 'confirmed' ? '【已發生】' : '【條件傳導】'} ${escapeHtml(e.label)}</li>`).join('')}
                </ul>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:auto; padding-top:6px;">
                <button class="btn-ctrl btn-play" id="btn-theater-open-doc">📖 閱讀專題報告</button>
                <a class="btn-ctrl" href="${histUrl}" style="text-decoration:none;">🕰️ 檢索歷史先例 (${escapeHtml(t.historyQuery)})</a>
            </div>
        `;

        const btnDoc = document.getElementById('btn-theater-open-doc');
        if (btnDoc) {
            btnDoc.onclick = () => {
                const doc = WAR.researchLibrary.find(d => d.filePath === t.reportPath) || {
                    title: t.name, filePath: t.reportPath, summary: t.summary, highlights: [t.keyMetric]
                };
                openDocModal(doc);
            };
        }
    }

    function renderGlobalEvents() {
        const box = document.getElementById('global-events-container');
        const countEl = document.getElementById('global-event-count');
        if (!box || !INTEL27) return;

        const factFilter = document.getElementById('evt-filter-fact')?.value || 'all';
        const domainFilter = document.getElementById('evt-filter-domain')?.value || 'all';
        const q = (document.getElementById('evt-filter-search')?.value || '').trim().toLowerCase();
        const theaterMap = Object.fromEntries(INTEL27.theaters.map(t => [t.id, t]));

        const list = INTEL27.events.filter(ev => {
            if (activeGlobalTheater !== 'all' && ev.theater !== activeGlobalTheater) return false;
            if (factFilter !== 'all' && ev.factType !== factFilter) return false;
            if (domainFilter !== 'all' && ev.domain !== domainFilter) return false;
            if (q) {
                const hay = `${ev.title} ${ev.summary} ${ev.actors.join(' ')} ${ev.admiralty} ${ev.eventDate}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        if (countEl) countEl.textContent = `顯示 ${list.length} / ${INTEL27.events.length} 筆可溯源情報事件`;

        box.innerHTML = list.map(ev => {
            const t = theaterMap[ev.theater];
            const fm = INTEL27.factTypeMeta[ev.factType] || { label: ev.factType, badge: 'verified' };
            const highRisk = t?.riskLevel === '高';
            return `
                <article class="event-card ${highRisk ? 'risk-high' : ''}">
                    <div class="event-card-top">
                        <strong>📅 ${ev.eventDate}</strong>
                        <span>${t ? escapeHtml(t.shortName) : ev.theater}</span>
                        <span class="admiralty-pill ${ENGINE.getAdmiraltyTone(ev.admiralty)}" title="來源可靠度×可信度">${ev.admiralty}</span>
                        <span class="fact-pill ${fm.badge}">${fm.label}</span>
                        <span>信心:${ev.confidence}</span>
                    </div>
                    <h4>${escapeHtml(ev.title)}</h4>
                    <p>${escapeHtml(ev.summary)}</p>
                    <div class="event-card-foot">
                        <span>來源：${ev.sources.map(s => `<a href="${s.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)}</a>`).join(' · ')}</span>
                        <button class="btn-toggle" data-evt-report="${ev.linkedReport}" data-evt-title="${escapeHtml(ev.title)}" style="flex:none; padding:2px 8px; margin-left:auto;">📄 報告</button>
                    </div>
                </article>
            `;
        }).join('') || '<p style="color:var(--text-secondary); font-size:0.84rem;">目前篩選條件查無符合事件。</p>';

        box.querySelectorAll('[data-evt-report]').forEach(btn => {
            btn.addEventListener('click', () => {
                const fp = btn.getAttribute('data-evt-report');
                const doc = WAR.researchLibrary.find(d => d.filePath === fp) || {
                    title: btn.getAttribute('data-evt-title'), filePath: fp, summary: '', highlights: []
                };
                openDocModal(doc);
            });
        });
    }

    function renderWatchlist() {
        const tbody = document.getElementById('global-watchlist-body');
        if (!tbody || !INTEL27) return;
        const theaterMap = Object.fromEntries(INTEL27.theaters.map(t => [t.id, t]));
        const items = INTEL27.pendingWatchlist.filter(w => activeGlobalTheater === 'all' || w.theater === activeGlobalTheater);

        tbody.innerHTML = items.map(w => {
            const t = theaterMap[w.theater];
            return `
                <tr>
                    <td>
                        <strong style="color:#f8fafc;">${escapeHtml(w.item)}</strong>
                        <div style="font-size:0.7rem; color:#94a3b8; margin-top:2px;">${t ? escapeHtml(t.shortName) : w.theater}</div>
                    </td>
                    <td>
                        <div style="font-size:0.73rem; color:#fde68a; margin-bottom:4px;">${escapeHtml(w.stageLabel)}</div>
                        <div class="progress-bar-bg"><div class="progress-fill" style="width:${w.progressPct}%; background:var(--color-cyan);"></div></div>
                    </td>
                    <td style="color:#fecaca;">${escapeHtml(w.escalateTrigger)}</td>
                    <td style="color:#bbf7d0;">${escapeHtml(w.deescalateTrigger)}</td>
                    <td style="white-space:nowrap;">
                        ${w.lastChecked}<br>
                        <button class="btn-toggle" data-watch-report="${w.ownerReport}" style="margin-top:4px; padding:2px 6px; font-size:0.68rem;">查報告</button>
                    </td>
                </tr>
            `;
        }).join('');

        tbody.querySelectorAll('[data-watch-report]').forEach(btn => {
            btn.addEventListener('click', () => {
                const fp = btn.getAttribute('data-watch-report');
                const doc = WAR.researchLibrary.find(d => d.filePath === fp) || { title: fp, filePath: fp, summary: '', highlights: [] };
                openDocModal(doc);
            });
        });
    }

    // ==========================================
    // TAB 1: 雙軸四態預警與戰情儀表板
    // ==========================================
    function initTab1Dashboard() {
        applyPresetScenario('live2027', false);
        renderWarningMetrics();
        renderScenarioStepper();
        renderCountries();
        calculateScores();

        btnResetAll.addEventListener('click', () => applyPresetScenario('normal', true));

        metricCatBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                metricCatBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentMetricCatFilter = btn.getAttribute('data-cat');
                renderWarningMetrics();
            });
        });

        btnPresets.forEach(btn => {
            btn.addEventListener('click', () => applyPresetScenario(btn.getAttribute('data-preset'), true));
        });

        if (btnLaunchWargame) {
            btnLaunchWargame.addEventListener('click', () => {
                if (latestBridgeState) {
                    try { localStorage.setItem('warofasia_bridge_state', JSON.stringify(latestBridgeState)); }
                    catch (e) { console.warn('Bridge save failed:', e); }
                }
                window.location.href = '../wargame/index.html?from=dashboard';
            });
        }
    }

    function applyPresetScenario(preset, rerender = true) {
        btnPresets.forEach(b => b.classList.toggle('active-preset', b.getAttribute('data-preset') === preset));
        const ov = INTEL27?.metricStatus2027?.overrides || {};

        if (preset === 'live2027') {
            WAR.warningMetrics.forEach(m => {
                m.level = ov[m.id]?.level || m.baseline2026 || 'green';
            });
        } else if (preset === 'normal') {
            WAR.warningMetrics.forEach(m => { m.level = 'green'; });
        } else if (preset === 'baseline2026') {
            WAR.warningMetrics.forEach(m => { m.level = m.baseline2026 || 'green'; });
        } else if (preset === 'quarantine') {
            const redIds = ['m1', 'm7', 'm12', 'm19', 'm27', 'm31', 'm34', 'm36'];
            const yelIds = ['m3', 'm6', 'm9', 'm11', 'm13', 'm15', 'm20', 'm22', 'm33', 'm35'];
            WAR.warningMetrics.forEach(m => {
                m.level = redIds.includes(m.id) ? 'red' : yelIds.includes(m.id) ? 'yellow' : 'green';
            });
        } else if (preset === 'crisis') {
            const redIds = ['m1', 'm2', 'm3', 'm4', 'm7', 'm12', 'm14', 'm18', 'm21', 'm22', 'm23', 'm24', 'm25', 'm27', 'm28', 'm31', 'm34', 'm35', 'm36'];
            WAR.warningMetrics.forEach(m => {
                m.level = redIds.includes(m.id) ? 'red' : 'yellow';
            });
        } else if (preset === 'dualtheater') {
            const redIds = ['m1', 'm3', 'm12', 'm16', 'm17', 'm20', 'm24', 'm31', 'm34'];
            const yelIds = ['m2', 'm5', 'm6', 'm7', 'm9', 'm11', 'm13', 'm15', 'm18', 'm19', 'm22', 'm25', 'm32'];
            WAR.warningMetrics.forEach(m => {
                m.level = redIds.includes(m.id) ? 'red' : yelIds.includes(m.id) ? 'yellow' : 'green';
            });
        }

        if (rerender) {
            renderWarningMetrics();
            calculateScores();
        }
    }

    function renderWarningMetrics() {
        warningContainer.innerHTML = '';
        const ov = INTEL27?.metricStatus2027?.overrides || {};
        const rank = { green: 0, yellow: 1, red: 2 };

        const filtered = WAR.warningMetrics.filter(m => {
            if (currentMetricCatFilter === 'all') return true;
            if (currentMetricCatFilter === 'unknown') return m.level === 'unknown';
            if (currentMetricCatFilter === 'changed') return m.level !== (m.baseline2026 || 'green');
            if (currentMetricCatFilter === 'axis-a') return m.axis === 'quarantine' || m.axis === 'both';
            if (currentMetricCatFilter === 'axis-b') return m.axis === 'invasion' || m.axis === 'both';
            return m.category === currentMetricCatFilter;
        });

        filtered.forEach(metric => {
            const item = document.createElement('div');
            item.className = `metric-item ${metric.level === 'unknown' ? 'is-unknown' : ''}`;
            const axisLabel = metric.axis === 'quarantine' ? 'Axis A 隔離' : metric.axis === 'invasion' ? 'Axis B 登陸' : '雙軸匯聚';
            const meta = ov[metric.id];
            const base = metric.baseline2026 || 'green';

            let diffBadge = '';
            if (metric.level !== base) {
                if (metric.level === 'unknown') diffBadge = '<span class="diff-badge unk">❓ 較2026轉待核</span>';
                else if (rank[metric.level] > rank[base]) diffBadge = `<span class="diff-badge up">▲ 較2026升級</span>`;
                else diffBadge = `<span class="diff-badge down">▼ 較2026降級</span>`;
            }

            item.innerHTML = `
                <div class="metric-top">
                    <span class="metric-title">${metric.title}</span>
                    <div>
                        <span class="metric-category">${metric.categoryName}</span>
                        <span class="axis-pill-mini ${metric.axis}">${axisLabel}</span>
                    </div>
                </div>
                <div class="metric-weight-bar">
                    <span class="weight-label">權重: ${metric.weight}/10</span>
                    <span class="weight-rwm" title="${metric.realWorldBaseline}">🌐 ${metric.realWorldBaseline}</span>
                </div>
                ${meta ? `<div class="metric-intel-meta">
                    <span class="admiralty-pill ${ENGINE.getAdmiraltyTone(meta.admiralty)}">${meta.admiralty}</span>
                    <span>觀測：${meta.observedAt}</span>
                    ${diffBadge}
                    <span style="color:#94a3b8;">${escapeHtml(meta.note)}</span>
                </div>` : ''}
                <div class="metric-desc">${metric.desc}</div>
                <div class="state-toggles">
                    <button class="btn-toggle green ${metric.level === 'green' ? 'active' : ''}" data-id="${metric.id}" data-level="green">綠燈</button>
                    <button class="btn-toggle yellow ${metric.level === 'yellow' ? 'active' : ''}" data-id="${metric.id}" data-level="yellow">黃燈</button>
                    <button class="btn-toggle red ${metric.level === 'red' ? 'active' : ''}" data-id="${metric.id}" data-level="red">紅燈</button>
                    <button class="btn-toggle unknown ${metric.level === 'unknown' ? 'active' : ''}" data-id="${metric.id}" data-level="unknown">❓ 待核</button>
                </div>
            `;
            warningContainer.appendChild(item);
        });

        warningContainer.querySelectorAll('.btn-toggle[data-id]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                const level = e.target.getAttribute('data-level');
                const targetMetric = WAR.warningMetrics.find(m => m.id === id);
                if (targetMetric) {
                    targetMetric.level = level;
                    btnPresets.forEach(b => b.classList.remove('active-preset'));
                    renderWarningMetrics();
                    calculateScores();
                }
            });
        });
    }

    function calculateScores() {
        const calc = ENGINE.computeDualAxis4State(WAR.warningMetrics);
        const {
            redScore, redPercent, blueResiliencePercent,
            greenCount, yellowCount, redCount, unknownCount,
            axisAPct, axisBPct, axisACoverage, axisBCoverage,
            axisAHardReds, axisBHardReds, gradeA, gradeB, domainMap, levelById
        } = calc;

        if (chipGreenCount) chipGreenCount.innerText = `🟢 綠燈: ${greenCount}`;
        if (chipYellowCount) chipYellowCount.innerText = `🟡 黃燈: ${yellowCount}`;
        if (chipRedCount) chipRedCount.innerText = `🔴 紅燈: ${redCount}`;
        if (chipUnknownCount) chipUnknownCount.innerText = `❓ 待核: ${unknownCount}`;

        const elABadge = document.getElementById('axis-a-badge');
        const elBBadge = document.getElementById('axis-b-badge');
        if (elABadge) {
            elABadge.className = `axis-level-badge ${gradeA.cls}`;
            elABadge.innerText = gradeA.badge;
            document.getElementById('axis-a-percent').innerText = `${axisAPct}%`;
            document.getElementById('axis-a-status').innerText = gradeA.desc;
            const fillA = document.getElementById('axis-a-fill');
            fillA.style.width = `${axisAPct}%`;
            fillA.style.background = gradeA.color;
            document.getElementById('axis-a-coverage').innerText = `${axisACoverage}%`;
            const warnA = document.getElementById('axis-a-cov-warn');
            if (warnA) {
                if (axisACoverage < 85) {
                    warnA.style.display = 'block';
                    warnA.textContent = `⚠ Axis A 證據覆蓋率為 ${axisACoverage}%，部分後勤／AIS 項目待核；僅反映已觀測指標，不可據此單獨上調或下調警戒。`;
                } else warnA.style.display = 'none';
            }
        }
        if (elBBadge) {
            elBBadge.className = `axis-level-badge ${gradeB.cls}`;
            elBBadge.innerText = gradeB.badge;
            document.getElementById('axis-b-percent').innerText = `${axisBPct}%`;
            document.getElementById('axis-b-status').innerText = gradeB.desc;
            const fillB = document.getElementById('axis-b-fill');
            fillB.style.width = `${axisBPct}%`;
            fillB.style.background = gradeB.color;
            document.getElementById('axis-b-coverage').innerText = `${axisBCoverage}%`;
            const warnB = document.getElementById('axis-b-cov-warn');
            if (warnB) {
                if (axisBCoverage < 80) {
                    warnB.style.display = 'block';
                    warnB.textContent = `⚠ Axis B 證據覆蓋率僅 ${axisBCoverage}%（內陸動員、血庫與 Ro-Ro 未獲公開觀測）；嚴守「不把未知判為安全」原則。`;
                } else warnB.style.display = 'none';
            }
        }

        const mapLiveAxes = document.getElementById('map-live-axes');
        if (mapLiveAxes) mapLiveAxes.innerText = `${gradeA.code} (${axisACoverage}%) / ${gradeB.code} (${axisBCoverage}%)`;

        // 五階門檻進度條
        const maxAxisPct = Math.max(axisAPct, axisBPct);
        let ladderStage = 1;
        if (gradeA.code === 'BLACK' || gradeB.code === 'BLACK') ladderStage = 5;
        else if (axisBHardReds >= 3 || maxAxisPct >= 75) ladderStage = 4;
        else if (gradeA.code === 'RED' || gradeB.code === 'RED') ladderStage = 3;
        else if (axisBHardReds >= 1 || axisAHardReds >= 1 || maxAxisPct >= 45) ladderStage = 2;
        else ladderStage = 1;

        const ladderNames = ['', '1. Capability（能力成熟／灰帶常態）', '2. Mobilization（實體動員徵候出現）',
            '3. Forward Deployment（多方向集結前推）', '4. Tactical Posture（作戰編隊臨戰）', '5. Immediate Execution（即時執行開戰）'];
        const ladderLabel = document.getElementById('ladder-active-text');
        if (ladderLabel) ladderLabel.innerText = `當前：${ladderNames[ladderStage]}`;
        document.querySelectorAll('#ladder-steps .ladder-node').forEach(node => {
            const s = Number(node.getAttribute('data-step'));
            node.classList.toggle('reached', s < ladderStage);
            node.classList.toggle('current', s === ladderStage);
        });

        document.getElementById('red-score-percent').innerText = `${redPercent}%`;
        document.getElementById('red-score-num').innerText = redScore;
        document.getElementById('red-progress-fill').style.width = `${Math.min(100, redPercent)}%`;

        document.getElementById('blue-score-percent').innerText = `${blueResiliencePercent}%`;
        document.getElementById('blue-score-num').innerText = Math.round(blueResiliencePercent * 10);
        document.getElementById('blue-progress-fill').style.width = `${blueResiliencePercent}%`;

        const statusBadge = document.getElementById('system-status');
        const statusText = document.getElementById('status-text');
        const topCode = (gradeA.code === 'BLACK' || gradeB.code === 'BLACK') ? 'BLACK' :
                        (gradeA.code === 'RED' || gradeB.code === 'RED') ? 'RED' :
                        (gradeA.code.startsWith('ORANGE') || gradeB.code.startsWith('ORANGE')) ? 'ORANGE' :
                        (gradeA.code === 'YELLOW' || gradeB.code === 'YELLOW') ? 'YELLOW' : 'GREEN';

        if (topCode === 'BLACK') {
            statusBadge.style.borderColor = '#f43f5e'; statusBadge.style.color = '#fda4af'; statusBadge.style.background = 'rgba(244,63,94,0.22)';
            statusText.innerText = `⚫ BLACK / WAR (A:${gradeA.code} / B:${gradeB.code} · 待核:${unknownCount})`;
        } else if (topCode === 'RED') {
            statusBadge.style.borderColor = 'var(--color-red)'; statusBadge.style.color = 'var(--color-red)'; statusBadge.style.background = 'rgba(255,71,87,0.18)';
            statusText.innerText = `🔴 RED 臨戰準備 (A:${gradeA.code} / B:${gradeB.code} · 待核:${unknownCount})`;
        } else if (topCode === 'ORANGE') {
            statusBadge.style.borderColor = 'var(--color-yellow)'; statusBadge.style.color = 'var(--color-yellow)'; statusBadge.style.background = 'rgba(255,165,2,0.14)';
            statusText.innerText = `🟠 2027-01-02 灰帶與跨區高壓 (A:${gradeA.code} / B:${gradeB.code} · 待核:${unknownCount})`;
        } else {
            statusBadge.style.borderColor = 'var(--color-green)'; statusBadge.style.color = 'var(--color-green)'; statusBadge.style.background = 'rgba(46,213,115,0.14)';
            statusText.innerText = `🟢 ${topCode} (A:${gradeA.code} / B:${gradeB.code} · 待核:${unknownCount})`;
        }

        if (domainBarsContainer) {
            domainBarsContainer.innerHTML = Object.values(domainMap).map(d => {
                const pct = d.max > 0 ? Math.round((d.score / d.max) * 100) : 0;
                const cov = d.max > 0 ? Math.round((d.observedMax / d.max) * 100) : 100;
                const col = pct >= 65 ? 'var(--color-red)' : pct >= 35 ? 'var(--color-yellow)' : 'var(--color-green)';
                return `<div class="domain-bar-item">
                    <div class="domain-bar-head"><span>${d.name} <small style="color:#94a3b8;">(覆蓋${cov}%)</small></span><strong style="color:${col}">${pct}%</strong></div>
                    <div class="progress-bar-bg"><div class="progress-fill" style="width:${pct}%; background:${col};"></div></div>
                </div>`;
            }).join('');
        }

        let newPhase = 1;
        if (redPercent >= 130) newPhase = 6;
        else if (redPercent >= 100 || topCode === 'BLACK') newPhase = 5;
        else if (redPercent >= 75 || topCode === 'RED') newPhase = 4;
        else if (redPercent >= 48) newPhase = 3;
        else if (redPercent >= 22 || topCode === 'ORANGE') newPhase = 2;
        if (newPhase !== currentPhase) {
            currentPhase = newPhase;
            renderScenarioStepper();
        }

        // 四軸外溢風險
        const m15Boost = levelById.m15 === 'red' ? 18 : levelById.m15 === 'yellow' ? 8 : 0;
        const m16Boost = levelById.m16 === 'red' ? 25 : levelById.m16 === 'yellow' ? 12 : 0;
        const jpRisk = Math.min(100, Math.round(redPercent * 0.92 + m15Boost));
        const krRisk = Math.min(100, Math.round(redPercent * 0.78 + m16Boost));
        const meEnergyRisk = Math.min(100, 42 + (levelById.m7 === 'red' ? 35 : levelById.m7 === 'yellow' ? 14 : 0) + (levelById.m27 === 'red' ? 28 : levelById.m27 === 'yellow' ? 12 : 0));
        const usLoadRisk = Math.min(100, 45 + (levelById.m17 === 'red' ? 20 : levelById.m17 === 'yellow' ? 10 : 0) + (levelById.m20 === 'red' ? 18 : levelById.m20 === 'yellow' ? 6 : 0));

        const setMeter = (valId, fillId, pct, hiLbl, midLbl, loLbl) => {
            const vEl = document.getElementById(valId), fEl = document.getElementById(fillId);
            if (!vEl || !fEl) return;
            const col = pct >= 65 ? 'var(--color-red)' : pct >= 35 ? 'var(--color-yellow)' : 'var(--color-green)';
            vEl.innerText = `${pct >= 65 ? hiLbl : pct >= 35 ? midLbl : loLbl} (${pct}%)`;
            vEl.style.color = col;
            fEl.style.width = `${pct}%`;
            fEl.style.background = col;
        };
        setMeter('jp-spillover-val', 'jp-progress-fill', jpRisk, '高危機 (JJOC戰備)', '中度警戒', '常態');
        setMeter('kr-spillover-val', 'kr-progress-fill', krRisk, '高危機 (半島第二戰場)', '中度警戒', '常態');
        setMeter('me-energy-val', 'me-energy-fill', meEnergyRisk, '高警戒 (荷姆茲衝擊)', '中高警戒 (航運波動)', '常態');
        setMeter('us-load-val', 'us-load-fill', usLoadRisk, '三線高負荷 (核對交期)', '並行多線 (排擠待核)', '常態');

        updateWargameBridgePreview(calc, meEnergyRisk, usLoadRisk);
        renderAnnexActions(redPercent);
        renderIntelTicker();
    }

    function updateWargameBridgePreview(calc, meEnergyRisk, usLoadRisk) {
        const { levelById, redPercent, gradeA, gradeB, axisACoverage, axisBCoverage } = calc;

        let cableIntegrity = 92;
        if (levelById.m12 === 'yellow') cableIntegrity -= 14;
        if (levelById.m12 === 'red') cableIntegrity -= 30;
        if (levelById.m36 === 'yellow') cableIntegrity -= 12;
        if (levelById.m36 === 'red') cableIntegrity -= 28;
        cableIntegrity = Math.max(25, cableIntegrity);

        const ewCount = ['m14', 'm22', 'm23'].filter(id => levelById[id] === 'red').length;
        const ewSuppressedBlue = ewCount >= 1 ? Math.min(3, ewCount + 1) : 0;

        let scenario = 'base';
        let japanROE = 'base_only';
        if (levelById.m15 === 'red' && redPercent >= 65) {
            scenario = 'ragnarok'; japanROE = 'neutral';
        } else if (gradeB.code === 'BLACK') {
            scenario = 'blitzkrieg'; japanROE = 'neutral';
        } else if (gradeB.code === 'RED' || redPercent >= 70) {
            scenario = 'pessimistic'; japanROE = 'base_only';
        }

        const redBonusCp = Math.min(70, Math.round(redPercent * 0.45));
        const energyShockLevel = meEnergyRisk >= 75 ? 2 : meEnergyRisk >= 50 ? 1 : 0;
        const usTheaterLoad = usLoadRisk >= 75 ? 2 : usLoadRisk >= 50 ? 1 : 0;

        latestBridgeState = {
            bridgeVersion: 2,
            intelAsOf: INTEL27?.meta?.asOf || '2027-01-02T17:45+08:00',
            timestamp: new Date().toISOString(),
            scenario,
            cableIntegrity,
            ewSuppressedBlue,
            japanROE,
            redBonusCp,
            axisACode: gradeA.code,
            axisBCode: gradeB.code,
            axisACoverage,
            axisBCoverage,
            energyShockLevel,
            usTheaterLoad,
            redPercent
        };

        if (bridgeParamsPreview) {
            const scName = { base: 'CSIS 基準情境', pessimistic: '悲觀延遲情境', blitzkrieg: '閃擊突襲情境', ragnarok: '日本中立情境' }[scenario];
            const energyText = ['常態', '中東警戒', '荷姆茲實質受阻'][energyShockLevel];
            const usText = ['常態', '多線並行(排擠待核)', '高負荷延誤假設'][usTheaterLoad];
            bridgeParamsPreview.innerHTML = `
                將匯入 v3.0 兵推：劇本 <strong>${scName}</strong> ｜ 初始海纜 <strong>${cableIntegrity}%</strong> ｜
                電戰壓制 <strong>${ewSuppressedBlue > 0 ? ewSuppressedBlue + ' 回合' : '無'}</strong> ｜
                中東能源 <strong>${energyText}</strong> ｜ 美軍負荷 <strong>${usText}</strong> ｜
                紅軍加成 <strong>+${redBonusCp} CP</strong>
            `;
        }
    }

    function renderScenarioStepper() {
        stepperContainer.innerHTML = '';
        WAR.scenarios.forEach(scen => {
            const card = document.createElement('div');
            card.className = `step-card ${scen.phase === currentPhase ? 'active' : ''}`;
            card.innerHTML = `
                <div class="step-number">PHASE ${scen.phase} · ${scen.stageLabel || ''}</div>
                <div class="step-title">${scen.name.split('：')[1] || scen.name}</div>
            `;
            card.addEventListener('click', () => {
                currentPhase = scen.phase;
                renderScenarioStepper();
                updateScenarioDesc();
            });
            stepperContainer.appendChild(card);
        });
        updateScenarioDesc();
    }

    function updateScenarioDesc() {
        const scen = WAR.scenarios.find(s => s.phase === currentPhase);
        if (scen) {
            scenarioDescBox.innerHTML = `<strong>【${scen.name}】</strong> <span style="color:var(--color-yellow); font-size:0.76rem;">(${scen.defcon})</span><br>${scen.desc}`;
        }
    }

    function renderAnnexActions(redPercent) {
        annexContainer.innerHTML = '';
        WAR.annexActions.forEach(annex => {
            const isTriggered = redPercent >= annex.triggerScore;
            const card = document.createElement('div');
            card.className = `annex-card ${isTriggered ? 'triggered' : ''}`;
            card.innerHTML = `
                <div class="annex-header-row">
                    <span class="annex-title">${annex.name}</span>
                    <span class="annex-badge">${isTriggered ? '⚡ 已觸發啟動' : `門檻 ${annex.triggerScore}%`}</span>
                </div>
                <ul class="annex-actions">${annex.actions.map(act => `<li>${act}</li>`).join('')}</ul>
            `;
            annexContainer.appendChild(card);
        });
    }

    function renderCountries() {
        countriesContainer.innerHTML = '';
        Object.keys(WAR.countries).forEach(key => {
            const c = WAR.countries[key];
            const item = document.createElement('div');
            item.className = 'country-item';
            item.innerHTML = `
                <div>
                    <span class="country-name">${c.flag} ${c.name}</span>
                    <span class="country-kpi">${c.kpi2026 || ''}</span>
                </div>
                <button class="btn-read-doc-path">📄 查閱總版</button>
            `;
            item.querySelector('.btn-read-doc-path').addEventListener('click', () => {
                openDocModal({
                    title: `${c.flag} ${c.name} 2027 國家戰略與威脅架構報告`,
                    titleEn: `${c.name} 2027 National Defense Master Report`,
                    filePath: c.docLink, wordCount: '國家級總版',
                    summary: `【2027-01 最新態勢】${c.kpi2026}\n\n核心戰略：${c.strategy}\n\n關鍵脆弱性：${c.vulnerabilities}`,
                    highlights: [c.kpi2026, `核心戰略：${c.strategy}`, `主要弱點：${c.vulnerabilities}`]
                });
            });
            countriesContainer.appendChild(item);
        });
    }

    // ==========================================
    // TAB 2: ACH 競爭假說與反證矩陣工作台
    // ==========================================
    function initAchWorkbench() {
        const sel = document.getElementById('ach-set-select');
        const dedupToggle = document.getElementById('ach-dedup-toggle');
        const btnReset = document.getElementById('btn-ach-reset');
        const btnOpenReport = document.getElementById('btn-ach-open-report');
        const whatIfForm = document.getElementById('ach-whatif-form');
        if (!sel || !achWorkingSets.length) return;

        sel.innerHTML = '';
        achWorkingSets.forEach((s, idx) => sel.add(new Option(s.title, String(idx))));

        sel.addEventListener('change', () => { currentAchIdx = Number(sel.value); renderAchView(); });
        dedupToggle.addEventListener('change', () => { achDedupEnabled = dedupToggle.checked; renderAchView(); });
        btnReset.addEventListener('click', () => {
            achWorkingSets[currentAchIdx] = JSON.parse(JSON.stringify(INTEL27.achSets[currentAchIdx]));
            renderAchView();
        });
        btnOpenReport.addEventListener('click', () => {
            const set = achWorkingSets[currentAchIdx];
            const doc = WAR.researchLibrary.find(d => d.filePath === set.reportPath) || { title: set.title, filePath: set.reportPath, summary: set.question, highlights: [] };
            openDocModal(doc);
        });

        whatIfForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('ach-wi-title').value.trim();
            if (!title) return;
            const set = achWorkingSets[currentAchIdx];
            const hs = set.hypotheses;
            const scores = {};
            scores[hs[0].id] = document.getElementById('ach-wi-h1').value;
            scores[hs[1].id] = document.getElementById('ach-wi-h2').value;
            scores[hs[2].id] = document.getElementById('ach-wi-h3').value;
            set.evidences.push({
                id: 'wi-' + Date.now(),
                date: 'What-If',
                admiralty: document.getElementById('ach-wi-admiralty').value,
                factType: 'assessment',
                dedupGroup: 'whatif-' + Date.now(),
                sourceUrl: '',
                title: '🧪 [假設試算] ' + title,
                scores,
                note: '分析師於 ACH 工作台新增之敏感度測試證據。'
            });
            document.getElementById('ach-wi-title').value = '';
            renderAchView();
        });

        renderAchView();
    }

    function renderAchView() {
        const set = achWorkingSets[currentAchIdx];
        if (!set) return;
        const evalRes = ENGINE.evaluateAchSet(set, { deduplicate: achDedupEnabled });

        document.getElementById('ach-question-text').textContent = `研究問題：${set.question}`;

        const summaryBox = document.getElementById('ach-hypo-summary');
        const bestId = evalRes.ranked[0]?.id;
        const worstId = evalRes.ranked[evalRes.ranked.length - 1]?.id;

        summaryBox.innerHTML = evalRes.ranked.map((h, i) => `
            <div class="ach-hypo-card ${h.id === bestId ? 'best' : h.id === worstId ? 'worst' : ''}">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                    <strong style="color:#f8fafc;">#${i + 1} · ${h.code} ${escapeHtml(h.name)}</strong>
                    <span class="fact-pill ${i === 0 ? 'verified' : i === evalRes.ranked.length - 1 ? 'single' : 'assessment'}">${i === 0 ? '最低反證 (目前最佳)' : i === evalRes.ranked.length - 1 ? '最多反證 (優先淘汰)' : '次要保留'}</span>
                </div>
                <p style="font-size:0.76rem; color:#94a3b8; margin-bottom:8px;">${escapeHtml(h.shortDesc)}</p>
                <div style="display:flex; gap:12px; font-size:0.78rem;">
                    <span style="color:#fca5a5;">反證扣分: <strong>${h.inconsistency}</strong></span>
                    <span style="color:#86efac;">支持分: <strong>+${h.support}</strong></span>
                    <span style="color:#fde68a;">強反證(--): <strong>${h.hardRefutes}</strong></span>
                </div>
            </div>
        `).join('');

        const scoreClass = s => ({ '++': 'ach-sc-pp', '+': 'ach-sc-p', '0': 'ach-sc-0', '-': 'ach-sc-m', '--': 'ach-sc-mm', '?': 'ach-sc-q' }[s] || 'ach-sc-0');

        const table = document.getElementById('ach-matrix-table');
        table.innerHTML = `
            <thead>
                <tr>
                    <th style="width:42%">情報證據與來源（點擊右側分數格可即時改判）</th>
                    <th style="width:9%">評級</th>
                    <th style="width:9%">診斷度</th>
                    ${set.hypotheses.map(h => `<th style="text-align:center;">${h.code}<br><small style="font-weight:400; color:#94a3b8;">${escapeHtml(h.name.slice(0, 8))}</small></th>`).join('')}
                </tr>
            </thead>
            <tbody>
                ${evalRes.evidences.map(ev => `
                    <tr class="${ev._diag >= 3 ? 'high-diag' : ''} ${ev._muted ? 'dedup-muted' : ''}">
                        <td>
                            <div style="font-weight:600; color:#f1f5f9;">${escapeHtml(ev.title)}</div>
                            <div style="font-size:0.71rem; color:#94a3b8; margin-top:3px;">
                                ${ev.date} · ${escapeHtml(ev.note)}
                                ${ev._muted ? '<span class="diff-badge unk" style="margin-left:4px;">同源已去重不計分</span>' : ''}
                                ${ev.sourceUrl ? ` · <a href="${ev.sourceUrl}" target="_blank" rel="noopener noreferrer" style="color:#7dd3fc;">來源</a>` : ''}
                            </div>
                        </td>
                        <td><span class="admiralty-pill ${ENGINE.getAdmiraltyTone(ev.admiralty)}">${ev.admiralty}</span></td>
                        <td>${ev._diag >= 3 ? '<span class="fact-pill verified">高診斷</span>' : `<span style="color:#94a3b8;">${ev._diag}</span>`}</td>
                        ${set.hypotheses.map(h => {
                            const s = ev.scores[h.id] || '0';
                            return `<td style="text-align:center;"><button class="ach-cell-btn ${scoreClass(s)}" data-ev-idx="${ev._idx}" data-hypo="${h.id}" title="點擊切換評分">${s}</button></td>`;
                        }).join('')}
                    </tr>
                `).join('')}
            </tbody>
        `;

        table.querySelectorAll('.ach-cell-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const evIdx = Number(btn.getAttribute('data-ev-idx'));
                const hypo = btn.getAttribute('data-hypo');
                const ev = set.evidences[evIdx];
                const cur = ev.scores[hypo] || '0';
                const next = ENGINE.ACH_SCORE_CYCLE[(ENGINE.ACH_SCORE_CYCLE.indexOf(cur) + 1) % ENGINE.ACH_SCORE_CYCLE.length];
                ev.scores[hypo] = next;
                renderAchView();
            });
        });
    }

    // ==========================================
    // TAB 3: 印太戰術態勢與飛彈覆蓋地圖 (2027-01 升級)
    // ==========================================
    function initSituationMap() {
        const bindLayer = (btnId, svgGroupId) => {
            const btn = document.getElementById(btnId);
            const grp = document.getElementById(svgGroupId);
            if (!btn || !grp) return;
            btn.addEventListener('click', () => {
                const active = btn.classList.toggle('active');
                grp.style.display = active ? 'inline' : 'none';
            });
        };
        bindLayer('map-toggle-missiles', 'svg-layer-missiles');
        bindLayer('map-toggle-cables', 'svg-layer-cables');
        bindLayer('map-toggle-chains', 'svg-layer-chains');

        const titleEl = document.getElementById('map-info-title');
        const bodyEl = document.getElementById('map-info-body');
        const histBtn = q => `<div style="margin-top:10px;"><a class="btn-ctrl" href="../docs/history/index.html?q=${encodeURIComponent(q)}&from=1945&to=2027&focus=1" style="text-decoration:none; display:inline-block;">🕰️ 檢索「${q}」1945–2027 歷史先例</a></div>`;

        const nodeDataMap = {
            taiwan: {
                title: '🇹🇼 臺灣本島防衛與 2027-01 最新態勢',
                body: `<div style="line-height:1.6;">
                    <p style="margin-bottom:8px;"><strong>2027-01 實況：</strong>美國「豪豬法案」(S.1744) 成法簡化部分軍售程序；12/30–1/2 國防部例行偵獲共艦（1/2 共艦 5 艘、氣球 1 顆）；數發部 12/30 障礙表顯示臺馬三號海纜預估修復延至 2027-12-21。</p>
                    <p style="margin-bottom:8px;"><strong>核心防禦：</strong>NT$7,800 億特別預算、66 架 F-16V Viper Shield、海鯤 SS-711、樂山舖路爪雷達 (520km) 與佳山地下洞庫。</p>
                    ${histBtn('臺海')}
                </div>`
            },
            china: {
                title: '🇨🇳 解放軍東部戰區與跨國無人系統評估 (2027-01)',
                body: `<div style="line-height:1.6;">
                    <p style="margin-bottom:8px;"><strong>2026–2027 規模：</strong>官方 FY26 預算 $281B+、海軍 332 艦、火箭軍約 2,750 彈道飛彈、低 600+ 核彈頭；2027-01 美情報信函評估中古無人機合作，惟水下無人系統跨國援建無公開證據。</p>
                    <p style="margin-bottom:8px;"><strong>飛彈體系：</strong>PHL-191 (320km) → DF-16 (950km) → DF-17/21D (1,650–2,000km) → DF-26 (4,000km)。</p>
                    ${histBtn('中國')}
                </div>`
            },
            bashi: {
                title: '🐬 巴士海峽與臺灣東部深海伏擊走廊',
                body: `<div style="line-height:1.6;">
                    <p style="margin-bottom:8px;"><strong>水文與航道：</strong>花蓮／臺東外海深水區為海鯤號與美軍 SSN 最佳伏擊水域，亦為荷姆茲至東北亞油氣航線與枋山海纜必經咽喉。</p>
                    ${histBtn('臺灣')}
                </div>`
            },
            japan: {
                title: '🇯🇵 日本 ¥13.4 兆防衛預算與 JJOC 先島防線',
                body: `<div style="line-height:1.6;">
                    <p style="margin-bottom:8px;"><strong>2027-01 升級：</strong>日本內閣通過逾 13.4 兆日圓新年度防衛預算，強化無人機與匿蹤打擊能力並警戒中國海軍深入太平洋；JJOC 常態對接 USFJ 並於宮古／石垣部署 12 式增程反艦。</p>
                    ${histBtn('日本')}
                </div>`
            },
            korea: {
                title: '🇰🇷 韓國核潛艦籌備與俄朝同盟外溢警戒',
                body: `<div style="line-height:1.6;">
                    <p style="margin-bottom:8px;"><strong>2027-01 實況：</strong>韓國總統李在明表示首艘核動力潛艦已啟動籌備（美核燃料協商未決），量產 KF-21 交付推進；北韓金正恩新年重申挺俄並譴責美襲古巴宣示擴核。</p>
                    ${histBtn('半島')}
                </div>`
            },
            scs: {
                title: '🇵🇭 南海西菲律賓海 13 艦觀測與 MDT',
                body: `<div style="line-height:1.6;">
                    <p style="margin-bottom:8px;"><strong>2027-01 態勢：</strong>菲軍週報 12/22–28 在南海四處關鍵海域記錄 13 艘中國海軍與海警船，澳日菲美防長持續協調海事安全。</p>
                    ${histBtn('南海')}
                </div>`
            },
            guam: {
                title: '🇺🇸 關島樞紐與美國跨戰區資源調度',
                body: `<div style="line-height:1.6;">
                    <p style="margin-bottom:8px;"><strong>跨區壓力檢視：</strong>美國同時應對 2027-01-02 中東美以對伊朗戰事與 12/28 美古斷交危機；關島 B-1B／第七艦隊與豪豬法案履約是否受實際交付排擠，為未來 30 日核心觀測點。</p>
                    ${histBtn('美國')}
                </div>`
            }
        };

        document.querySelectorAll('.map-node').forEach(node => {
            node.addEventListener('click', () => {
                const info = nodeDataMap[node.getAttribute('data-node')];
                if (info && titleEl && bodyEl) {
                    titleEl.innerText = info.title;
                    bodyEl.innerHTML = info.body;
                }
            });
        });
    }

    // ==========================================
    // TAB 4: 四國聯合兵棋時間軸
    // ==========================================
    function initTab2Timeline() {
        renderTimelineNodes();
        renderTimelineDetail(currentTimelineIdx);

        btnTlPrev.addEventListener('click', () => {
            if (currentTimelineIdx > 0) { currentTimelineIdx--; renderTimelineNodes(); renderTimelineDetail(currentTimelineIdx); }
        });
        btnTlNext.addEventListener('click', () => {
            if (currentTimelineIdx < WAR.jointWargameTimeline.length - 1) { currentTimelineIdx++; renderTimelineNodes(); renderTimelineDetail(currentTimelineIdx); }
        });
        btnTlPlay.addEventListener('click', () => {
            if (timelineTimer) { clearInterval(timelineTimer); timelineTimer = null; btnTlPlay.innerText = '▶ 自動播放'; }
            else {
                btnTlPlay.innerText = '⏸ 暫停播放';
                timelineTimer = setInterval(() => {
                    currentTimelineIdx = (currentTimelineIdx + 1) % WAR.jointWargameTimeline.length;
                    renderTimelineNodes(); renderTimelineDetail(currentTimelineIdx);
                }, 3200);
            }
        });
    }

    function renderTimelineNodes() {
        tlNodesBar.innerHTML = '';
        WAR.jointWargameTimeline.forEach((item, idx) => {
            const btn = document.createElement('button');
            btn.className = `tl-node-btn ${idx === currentTimelineIdx ? 'active' : ''}`;
            btn.innerHTML = `<span class="tl-code">${item.timeCode}</span><span class="tl-title">${item.phaseName}</span>`;
            btn.addEventListener('click', () => { currentTimelineIdx = idx; renderTimelineNodes(); renderTimelineDetail(currentTimelineIdx); });
            tlNodesBar.appendChild(btn);
        });
    }

    function renderTimelineDetail(idx) {
        const item = WAR.jointWargameTimeline[idx];
        if (!item) return;
        tlDetailContainer.innerHTML = `
            <div class="tl-detail-header">
                <span class="tl-phase-name">【${item.timeCode}】${item.phaseName}</span>
                <div class="tl-tipping-badge">⚡ 轉折點：${item.tippingPoint}</div>
            </div>
            <p class="tl-summary-p">${item.summary}</p>
            <div class="timeline-nations-grid">
                <div class="nation-card" style="border-left: 3px solid #1e90ff;"><div class="nation-card-title">🇹🇼 臺灣防衛應變</div><div class="nation-card-text">${item.taiwanStatus}</div></div>
                <div class="nation-card" style="border-left: 3px solid #2dd4bf;"><div class="nation-card-title">🇯🇵 日本 JJOC 與先島</div><div class="nation-card-text">${item.japanStatus}</div></div>
                <div class="nation-card" style="border-left: 3px solid #2ed573;"><div class="nation-card-title">🇰🇷 韓國與半島側翼</div><div class="nation-card-text">${item.koreaStatus}</div></div>
                <div class="nation-card" style="border-left: 3px solid #00d2d3;"><div class="nation-card-title">🇺🇸 美軍印太聯防</div><div class="nation-card-text">${item.usStatus}</div></div>
                <div class="nation-card" style="border-left: 3px solid #ff4757;"><div class="nation-card-title">🇨🇳 紅方戰術行動</div><div class="nation-card-text">${item.chinaMoves}</div></div>
            </div>
        `;
    }

    // ==========================================
    // TAB 5: 情報與研究文獻庫 (31 份)
    // ==========================================
    function initTab3Library() {
        renderLibraryCards();
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentLibFilter = btn.getAttribute('data-filter');
                renderLibraryCards();
            });
        });
        libSearchInput.addEventListener('input', (e) => {
            currentLibSearch = e.target.value.toLowerCase().trim();
            renderLibraryCards();
        });
        btnCloseModal.addEventListener('click', () => docModal.classList.remove('active'));
        docModal.addEventListener('click', (e) => { if (e.target === docModal) docModal.classList.remove('active'); });
    }

    function renderLibraryCards() {
        libCardsContainer.innerHTML = '';
        const filteredDocs = WAR.researchLibrary.filter(doc => {
            const matchesCat = (currentLibFilter === 'all') || (doc.category === currentLibFilter);
            const matchesSearch = !currentLibSearch ||
                (doc.updateNote && ('2027-01-01 2027-01-02 ' + doc.updateNote).toLowerCase().includes(currentLibSearch)) ||
                doc.title.toLowerCase().includes(currentLibSearch) ||
                doc.summary.toLowerCase().includes(currentLibSearch) ||
                doc.tags.some(t => t.toLowerCase().includes(currentLibSearch));
            return matchesCat && matchesSearch;
        });

        filteredDocs.forEach(doc => {
            const card = document.createElement('div');
            card.className = 'lib-card';
            card.innerHTML = `
                <div>
                    <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-bottom:6px;">
                        <span class="lib-cat-badge">${doc.categoryName}</span>
                        ${doc.admiralty ? `<span class="admiralty-pill ${ENGINE.getAdmiraltyTone(doc.admiralty)}">${doc.admiralty}</span>` : ''}
                        ${doc.level ? `<span class="fact-pill ${doc.level === '高' ? 'single' : 'verified'}">風險:${doc.level} · 信度:${doc.confidence || '中'}</span>` : ''}
                    </div>
                    <div class="lib-card-title">${doc.title}</div>
                    <div class="lib-word-count">📊 約 ${doc.wordCount} | Markdown</div>
                    <div class="lib-summary">${doc.updateNote ? '🔄 ' + doc.updateNote + '<br>' : ''}${doc.summary}</div>
                    <div class="lib-tags">${doc.tags.map(t => `<span class="tag-badge">#${t}</span>`).join('')}</div>
                </div>
                <button class="btn-read-doc">📖 查閱報告全文與重點</button>
            `;
            card.querySelector('.btn-read-doc').addEventListener('click', () => openDocModal(doc));
            libCardsContainer.appendChild(card);
        });
    }

    async function openDocModal(doc) {
        if (!doc) return;
        const { title = '戰略報告', titleEn = '', summary = '', highlights = [], filePath = '', wordCount = 'Markdown' } = doc;
        modalTitle.innerText = title;
        docModal.classList.add('active');

        modalContent.innerHTML = `
            <div class="modal-tabs">
                <button class="modal-tab-btn active" id="modal-tab-full">📖 閱讀完整報告全文</button>
                <button class="modal-tab-btn" id="modal-tab-summary">📌 戰略重點摘要</button>
            </div>
            <div id="modal-tab-view-full"><div class="modal-loading"><div class="spinner"></div><div>載入 <code>${filePath}</code>...</div></div></div>
            <div id="modal-tab-view-summary" style="display:none;">
                ${titleEn ? `<p style="color:var(--color-cyan); font-weight:600; margin-bottom:12px;">【${titleEn}】</p>` : ''}
                <div style="background:rgba(13,19,34,0.8); border-left:3px solid var(--color-cyan); padding:12px; margin-bottom:16px;"><strong>核心摘要：</strong><br>${summary}</div>
                ${highlights.length ? `<h4 style="color:#fff; margin-bottom:8px;">📌 關鍵重點：</h4><ul class="modal-highlight-list">${highlights.map(h => `<li>${h}</li>`).join('')}</ul>` : ''}
                <p style="margin-top:16px; color:var(--text-secondary); font-size:0.8rem;"><strong>檔案路徑：</strong><code>${filePath}</code> | <strong>規模：</strong>${wordCount}</p>
            </div>
        `;

        const btnTabFull = document.getElementById('modal-tab-full');
        const btnTabSummary = document.getElementById('modal-tab-summary');
        const viewFull = document.getElementById('modal-tab-view-full');
        const viewSummary = document.getElementById('modal-tab-view-summary');
        btnTabFull.addEventListener('click', () => { btnTabFull.classList.add('active'); btnTabSummary.classList.remove('active'); viewFull.style.display = 'block'; viewSummary.style.display = 'none'; });
        btnTabSummary.addEventListener('click', () => { btnTabSummary.classList.add('active'); btnTabFull.classList.remove('active'); viewFull.style.display = 'none'; viewSummary.style.display = 'block'; });

        try {
            const rawPath = `../${encodeURIComponent(filePath).replace(/%2F/g, '/')}`;
            const response = await fetch(rawPath);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const mdText = await response.text();
            if (typeof marked !== 'undefined' && marked.parse) {
                viewFull.innerHTML = `<div class="markdown-rendered-body">${marked.parse(mdText)}</div>`;
                viewFull.querySelectorAll('a[href]').forEach(link => {
                    const href = link.getAttribute('href');
                    if (/^\.{1,2}\//.test(href)) link.href = new URL(href, response.url).href;
                });
                const mermaidCodes = viewFull.querySelectorAll('code.language-mermaid');
                if (mermaidCodes.length > 0) {
                    mermaidCodes.forEach(codeNode => {
                        const div = document.createElement('div');
                        div.className = 'mermaid'; div.textContent = codeNode.textContent;
                        if (codeNode.parentElement?.parentNode) codeNode.parentElement.parentNode.replaceChild(div, codeNode.parentElement);
                    });
                    setTimeout(async () => {
                        try {
                            await ensureMermaidLoaded();
                            const nodes = viewFull.querySelectorAll('.mermaid');
                            if (nodes.length > 0 && typeof mermaid !== 'undefined') await mermaid.run({ nodes });
                        } catch (mErr) { console.warn('Mermaid render err:', mErr); }
                    }, 50);
                }
            } else {
                viewFull.innerHTML = `<pre><code>${escapeHtml(mdText)}</code></pre>`;
            }
        } catch (err) {
            viewFull.innerHTML = `
                <div class="modal-error-box">
                    <strong>⚠️ 目前為本地檔案直接開啟 (<code>file://</code>)，瀏覽器限制 Fetch 讀取 MD 原文。</strong><br>
                    如需全文渲染，請啟動本地伺服器（<code>start_local_server.bat</code> 或 <code>python -m http.server 8080</code>）；下方已顯示本報告結構化摘要。
                </div>
                <div style="background:rgba(13,19,34,0.8); border-left:3px solid var(--color-cyan); padding:16px;">
                    <h3 style="color:var(--color-cyan); margin-bottom:8px;">【${title}】</h3>
                    <p style="margin-bottom:10px;">${summary}</p>
                    ${highlights.length ? `<ul class="modal-highlight-list">${highlights.map(h => `<li>${h}</li>`).join('')}</ul>` : ''}
                </div>`;
        }
    }

    // ==========================================
    // TAB 6: 戰略決策樹模擬器 (6 想定)
    // ==========================================
    function initTab4Simulator() {
        simScenarioSelect.innerHTML = '';
        WAR.wargameDecisionTrees.forEach(scen => {
            const opt = document.createElement('option');
            opt.value = scen.id; opt.innerText = scen.title;
            simScenarioSelect.appendChild(opt);
        });
        simScenarioSelect.value = currentScenarioId;
        startScenario(currentScenarioId);

        simScenarioSelect.addEventListener('change', (e) => {
            currentScenarioId = e.target.value;
            startScenario(currentScenarioId);
        });
        btnSimRestart.addEventListener('click', () => startScenario(currentScenarioId));
    }

    function startScenario(scenId) {
        const scen = WAR.wargameDecisionTrees.find(s => s.id === scenId);
        if (!scen) return;
        simState = { ...scen.initialState };
        currentSimNodeId = scen.startNodeId;
        simFeedback = '';
        simHistory = [];
        updateSimMeters();
        renderSimHistory();
        renderSimNode();
    }

    function updateSimMeters() {
        const clamp = v => Math.min(100, Math.max(0, v));
        meterResilience.innerText = `${clamp(simState.resilience)}%`;
        fillResilience.style.width = `${clamp(simState.resilience)}%`;
        meterAlliance.innerText = `${clamp(simState.allianceSupport)}%`;
        fillAlliance.style.width = `${clamp(simState.allianceSupport)}%`;
        meterPanic.innerText = `${clamp(simState.panicLevel)}%`;
        fillPanic.style.width = `${clamp(simState.panicLevel)}%`;
        meterSpillover.innerText = `${clamp(simState.spilloverRisk)}%`;
        fillSpillover.style.width = `${clamp(simState.spilloverRisk)}%`;
    }

    function renderSimHistory() {
        if (!simHistoryList) return;
        if (simHistory.length === 0) {
            simHistoryList.innerHTML = `<p style="color:var(--text-muted); font-size:0.78rem;">尚未做出決策，請從左側選擇第一項戰略指令。</p>`;
            return;
        }
        simHistoryList.innerHTML = simHistory.map((h, i) => `
            <div class="sim-hist-item">
                <strong>#${i + 1} · ${h.timeCode}</strong>
                <div>${h.choiceShort}</div>
            </div>
        `).join('');
    }

    function renderSimNode() {
        const node = WAR.decisionTreeNodes[currentSimNodeId];
        if (!node) return;

        if (node.isEnd) {
            const evaluation = node.evaluate(simState);
            simNodeBox.innerHTML = `
                <div class="sim-outcome-box">
                    <div style="font-size:0.95rem; color:var(--text-secondary);">【模擬結束】戰略推演結算報告</div>
                    <div class="outcome-rating" style="color:${evaluation.color};">${evaluation.resultTitle}</div>
                    <div style="font-size:1.1rem; font-weight:700; color:var(--color-cyan); margin-bottom:10px;">評級：${evaluation.rating}</div>
                    <div class="outcome-summary">${evaluation.summary}</div>
                    <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:14px;">
                        <button class="btn-ctrl btn-play" id="btn-sim-again">🔄 重新挑戰本想定</button>
                        <a class="btn-bridge-launch" href="../wargame/index.html" style="text-decoration:none; padding:8px 14px;">🎮 前往 v3.0 實戰兵推檢驗 →</a>
                    </div>
                </div>
            `;
            document.getElementById('btn-sim-again').onclick = () => startScenario(currentScenarioId);
            return;
        }

        simNodeBox.innerHTML = `
            <span class="node-time-badge">⏱️ ${node.timeCode}</span>
            <h3 class="node-title-h3">${node.title}</h3>
            <p class="node-content-p">${node.content}</p>
            ${simFeedback ? `<div class="feedback-toast">💡 上一步戰術反饋：${simFeedback}</div>` : ''}
            <div style="margin: 14px 0 9px; font-size:0.86rem; font-weight:600; color:var(--color-cyan);">請下達指揮官戰略指令：</div>
            <div class="choices-list">
                ${node.choices.map((choice, idx) => `<button class="choice-btn" data-idx="${idx}">${choice.text}</button>`).join('')}
            </div>
        `;

        simNodeBox.querySelectorAll('.choice-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const choice = node.choices[parseInt(e.target.getAttribute('data-idx'), 10)];
                if (!choice) return;
                if (choice.effects) {
                    simState.resilience += (choice.effects.resilience || 0);
                    simState.allianceSupport += (choice.effects.allianceSupport || 0);
                    simState.panicLevel += (choice.effects.panicLevel || 0);
                    simState.spilloverRisk += (choice.effects.spilloverRisk || 0);
                }
                simHistory.push({ timeCode: node.timeCode, choiceShort: choice.text.slice(0, 48) + (choice.text.length > 48 ? '…' : '') });
                simFeedback = choice.feedback || '';
                currentSimNodeId = choice.nextNodeId;
                updateSimMeters();
                renderSimHistory();
                renderSimNode();
            });
        });
    }

    // ==========================================
    // TAB 7: 分析師工作台 (快照 / JSON / Diff / Markdown 簡報)
    // ==========================================
    function loadSnapshots() {
        try { return JSON.parse(localStorage.getItem(SNAPSHOT_STORAGE_KEY) || '[]'); }
        catch { return []; }
    }

    function saveSnapshots(list) {
        try { localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(list)); }
        catch (e) { console.warn('Snapshot save error:', e); }
    }

    function captureCurrentSnapshot(name) {
        const calc = ENGINE.computeDualAxis4State(WAR.warningMetrics);
        return {
            id: 'snap-' + Date.now(),
            name: name || `情報快照 ${new Date().toLocaleString('zh-TW')}`,
            createdAt: new Date().toISOString(),
            intelAsOf: INTEL27?.meta?.asOf || '2027-01-02',
            axisA: { pct: calc.axisAPct, code: calc.gradeA.code, cov: calc.axisACoverage },
            axisB: { pct: calc.axisBPct, code: calc.gradeB.code, cov: calc.axisBCoverage },
            metricLevels: Object.fromEntries(WAR.warningMetrics.map(m => [m.id, m.level])),
            achWorkingSets: JSON.parse(JSON.stringify(achWorkingSets))
        };
    }

    function initAnalystWorkbench() {
        const btnSave = document.getElementById('btn-wb-save-snap');
        const btnExportJson = document.getElementById('btn-wb-export-json');
        const inputImport = document.getElementById('input-wb-import-json');
        const btnRefreshBrief = document.getElementById('btn-wb-refresh-brief');
        const btnCopyBrief = document.getElementById('btn-wb-copy-brief');
        const btnDlBrief = document.getElementById('btn-wb-download-brief');
        if (!btnSave) return;

        btnSave.addEventListener('click', () => {
            const nameInput = document.getElementById('wb-snap-name');
            const snap = captureCurrentSnapshot(nameInput.value.trim());
            const list = loadSnapshots();
            list.unshift(snap);
            saveSnapshots(list.slice(0, 20));
            nameInput.value = '';
            refreshWorkbenchViews();
        });

        btnExportJson.addEventListener('click', () => {
            const snap = captureCurrentSnapshot(document.getElementById('wb-snap-name').value.trim() || 'FSIAS-2027-01-02');
            const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `warofasia-intel-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(a.href);
        });

        inputImport.addEventListener('change', (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const data = JSON.parse(reader.result);
                    if (data.metricLevels) {
                        WAR.warningMetrics.forEach(m => { if (data.metricLevels[m.id]) m.level = data.metricLevels[m.id]; });
                    }
                    if (Array.isArray(data.achWorkingSets) && data.achWorkingSets.length) {
                        achWorkingSets = data.achWorkingSets;
                    }
                    renderWarningMetrics();
                    calculateScores();
                    renderAchView();
                    refreshWorkbenchViews();
                } catch (err) {
                    alert('匯入失敗：JSON 格式無效');
                }
            };
            reader.readAsText(file);
            e.target.value = '';
        });

        btnRefreshBrief.addEventListener('click', refreshWorkbenchViews);
        btnCopyBrief.addEventListener('click', async () => {
            const md = document.getElementById('wb-brief-preview').textContent;
            try { await navigator.clipboard.writeText(md); btnCopyBrief.textContent = '✅ 已複製'; setTimeout(() => btnCopyBrief.textContent = '📋 複製 Markdown', 1600); }
            catch { alert('瀏覽器未授權剪貼簿，請直接手動複製或下載 .md 檔'); }
        });
        btnDlBrief.addEventListener('click', () => {
            const md = document.getElementById('wb-brief-preview').textContent;
            const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `WarOfAsia-Intel-Brief-${new Date().toISOString().slice(0, 10)}.md`;
            a.click();
            URL.revokeObjectURL(a.href);
        });

        refreshWorkbenchViews();
    }

    function refreshWorkbenchViews(compareSnap = null) {
        const listBox = document.getElementById('wb-snapshot-list');
        const diffBox = document.getElementById('wb-diff-output');
        const briefBox = document.getElementById('wb-brief-preview');
        if (!listBox || !diffBox || !briefBox) return;

        const snaps = loadSnapshots();
        listBox.innerHTML = snaps.length ? snaps.map((s, idx) => `
            <div class="snapshot-row">
                <div>
                    <strong style="color:#f8fafc;">${escapeHtml(s.name)}</strong>
                    <div style="font-size:0.69rem; color:#94a3b8;">A:${s.axisA.pct}% (${s.axisA.code}) · B:${s.axisB.pct}% (${s.axisB.code}) · ${s.createdAt.slice(0, 16).replace('T', ' ')}</div>
                </div>
                <div style="display:flex; gap:4px;">
                    <button class="btn-toggle" data-snap-load="${idx}" style="padding:3px 7px;">載入</button>
                    <button class="btn-toggle" data-snap-diff="${idx}" style="padding:3px 7px;">比對</button>
                    <button class="btn-toggle" data-snap-del="${idx}" style="padding:3px 7px;">刪</button>
                </div>
            </div>
        `).join('') : '<p style="font-size:0.76rem; color:#94a3b8;">尚無已儲存快照。點上方「儲存當前態勢快照」即可留存分析紀錄。</p>';

        listBox.querySelectorAll('[data-snap-load]').forEach(btn => {
            btn.addEventListener('click', () => {
                const s = snaps[Number(btn.getAttribute('data-snap-load'))];
                if (!s) return;
                WAR.warningMetrics.forEach(m => { if (s.metricLevels[m.id]) m.level = s.metricLevels[m.id]; });
                if (Array.isArray(s.achWorkingSets) && s.achWorkingSets.length) achWorkingSets = JSON.parse(JSON.stringify(s.achWorkingSets));
                renderWarningMetrics(); calculateScores(); renderAchView(); refreshWorkbenchViews();
            });
        });
        listBox.querySelectorAll('[data-snap-diff]').forEach(btn => {
            btn.addEventListener('click', () => {
                const s = snaps[Number(btn.getAttribute('data-snap-diff'))];
                if (s) refreshWorkbenchViews(s);
            });
        });
        listBox.querySelectorAll('[data-snap-del]').forEach(btn => {
            btn.addEventListener('click', () => {
                snaps.splice(Number(btn.getAttribute('data-snap-del')), 1);
                saveSnapshots(snaps);
                refreshWorkbenchViews();
            });
        });

        const refMap = compareSnap ? compareSnap.metricLevels : Object.fromEntries(WAR.warningMetrics.map(m => [m.id, m.baseline2026 || 'green']));
        const refLabel = compareSnap ? `快照「${compareSnap.name}」` : '2026 Q4 歷史基準 (Axis A 46% / Axis B 32%)';
        const diffs = ENGINE.diffMetricStates(WAR.warningMetrics, refMap);
        diffBox.innerHTML = `<div style="margin-bottom:6px; color:#7dd3fc;">比較基準：<strong>${escapeHtml(refLabel)}</strong>（共 <strong>${diffs.length}</strong> 項差異）</div>` +
            (diffs.length ? `<ul style="padding-left:16px; max-height:190px; overflow:auto;">${diffs.map(d => `<li><code>${d.id}</code> ${escapeHtml(d.title)}：<strong>${d.from}</strong> → <strong>${d.to}</strong></li>`).join('')}</ul>` : '<p>目前與比較基準完全一致。</p>');

        briefBox.textContent = ENGINE.buildMarkdownBrief(INTEL27, WAR.warningMetrics, achWorkingSets, '2027-01-02 即時分析');
    }

    init();
});
