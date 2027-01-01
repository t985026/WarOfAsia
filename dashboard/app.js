/**
 * WarOfAsia 亞太戰略兵推與雙軸動態預警模擬器 - 核心邏輯引擎 (dashboard/app.js — 2026 Q4 Edition)
 * -------------------------------------------------------------------------
 * 整合：
 *  1) shared/force-data-2026.js 統一 2026 Q4 軍力快報條
 *  2) Axis A (海上隔離) / Axis B (全面登陸) 雙軸警戒計算與五階門檻模型 (對齊 Report C)
 *  3) 六大領域分類風險矩陣與 5 組情境預設（開局預設載入 2026 Q4 公開實況基準）
 *  4) 一鍵橋接至 v3.0 六邊形實戰兵推 (localStorage + URL query)
 *  5) 亞太 SVG 戰術地圖（火箭軍射程弧／海纜／島鏈圖層切換 + 7 大 2026 節點）
 *  6) 時間軸 Player、27 份研究與預警模型圖書館、5 想定戰略決策樹＋決策歷程
 */

document.addEventListener('DOMContentLoaded', () => {
    const WAR = window.WAR_DATA;
    const INTEL = window.WAR_2026_INTEL;
    if (!WAR) {
        console.error('WAR_DATA not found!');
        return;
    }

    let currentPhase = 2;
    let currentTimelineIdx = 0;
    let timelineTimer = null;
    let currentLibFilter = 'all';
    let currentLibSearch = '';
    let currentMetricCatFilter = 'all';
    let latestBridgeState = null;

    // 決策樹狀態（預設進入 2026 最新飽和飛彈與日本 ROE 想定）
    let currentScenarioId = 'dt-2026-salvo';
    let currentSimNodeId = 'node-26-1';
    let simState = { resilience: 82, allianceSupport: 35, spilloverRisk: 25, panicLevel: 20 };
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

    // === DOM ===
    const navTabs = document.querySelectorAll('.nav-tab');
    const tabPanes = document.querySelectorAll('.tab-pane');
    const intelTickerBar = document.getElementById('intel-ticker-bar');

    // TAB 1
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

    // TAB 3 Timeline
    const tlNodesBar = document.getElementById('tl-nodes-bar');
    const tlDetailContainer = document.getElementById('tl-detail-container');
    const btnTlPrev = document.getElementById('btn-tl-prev');
    const btnTlNext = document.getElementById('btn-tl-next');
    const btnTlPlay = document.getElementById('btn-tl-play');

    // TAB 4 Library
    const libCardsContainer = document.getElementById('library-cards-container');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const libSearchInput = document.getElementById('lib-search-input');
    const docModal = document.getElementById('doc-modal');
    const modalTitle = document.getElementById('modal-doc-title');
    const modalContent = document.getElementById('modal-doc-content');
    const btnCloseModal = document.getElementById('btn-close-modal');

    // TAB 5 Simulator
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
        renderIntelTicker();
        setupTabNavigation();
        initTab1Dashboard();
        initSituationMap();
        initTab2Timeline();
        initTab3Library();
        initTab4Simulator();
    }

    // === 0. 2026 Q4 統一軍力情報快報條 ===
    function renderIntelTicker() {
        if (!intelTickerBar || !INTEL || !INTEL.kpiCards) return;
        intelTickerBar.innerHTML = INTEL.kpiCards.map(c => `
            <div class="ticker-card ${c.tone}">
                <span class="ticker-lbl">${c.label}</span>
                <div class="ticker-val">${c.value}</div>
                <span class="ticker-sub">${c.sub}</span>
            </div>
        `).join('');
    }

    // === 頁籤與頂部快速文件按鈕 ===
    function setupTabNavigation() {
        const wartime = INTEL?.wartime;
        if (wartime) {
            const selector = document.getElementById('war-case');
            wartime.cases.forEach(([name], i) => selector.add(new Option(name, String(i))));
            const showCase = () => {
                const [, allies, us, impact] = wartime.cases[selector.selectedIndex];
                document.getElementById('war-impact').textContent = impact;
                document.getElementById('war-allies').textContent = '日韓｜' + allies;
                document.getElementById('war-us').textContent = '美國｜' + us;
            };
            selector.addEventListener('change', showCase);
            showCase();
            const report = WAR.researchLibrary.find(d => d.filePath === wartime.filePath);
            document.getElementById('war-report').addEventListener('click', () => openDocModal(report));
        }
        const review = INTEL?.riskReview;
        if (review) {
            document.getElementById('risk-verdict').textContent = review.verdict;
            const reports = document.getElementById('risk-reports');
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
        navTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const targetTabId = tab.getAttribute('data-tab');
                navTabs.forEach(t => t.classList.remove('active'));
                tabPanes.forEach(p => p.classList.remove('active'));
                tab.classList.add('active');
                const targetPane = document.getElementById(targetTabId);
                if (targetPane) targetPane.classList.add('active');
            });
        });

        document.querySelectorAll('.quick-doc-btn[data-path]').forEach(btn => {
            btn.addEventListener('click', () => {
                const title = btn.getAttribute('data-title');
                const path = btn.getAttribute('data-path');
                openDocModal({
                    title, titleEn: 'WarOfAsia 2026 Q4 Master Document',
                    filePath: path, wordCount: '核心戰略報告',
                    summary: `直接於儀表板內嵌查閱《${title}》完整 Markdown 內容。`,
                    highlights: ['整合 2026 Q4 公開 OSINT 與雙軸預警研究', '支援 Mermaid 圖表動態渲染']
                });
            });
        });
    }

    // ==========================================
    // TAB 1: 雙軸預警與戰情儀表板
    // ==========================================
    function initTab1Dashboard() {
        // 開局預設載入 2026 Q4 公開實況基準線 (Axis A ORANGE / Axis B ORANGE-LOW)
        applyPresetScenario('baseline2026', false);
        renderWarningMetrics();
        renderScenarioStepper();
        renderCountries();
        calculateScores();

        btnResetAll.addEventListener('click', () => {
            applyPresetScenario('normal', true);
        });

        metricCatBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                metricCatBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentMetricCatFilter = btn.getAttribute('data-cat');
                renderWarningMetrics();
            });
        });

        btnPresets.forEach(btn => {
            btn.addEventListener('click', () => {
                applyPresetScenario(btn.getAttribute('data-preset'), true);
            });
        });

        if (btnLaunchWargame) {
            btnLaunchWargame.addEventListener('click', () => {
                if (latestBridgeState) {
                    try {
                        localStorage.setItem('warofasia_bridge_state', JSON.stringify(latestBridgeState));
                    } catch (e) { console.warn('Bridge save failed:', e); }
                }
                window.location.href = '../wargame/index.html?from=dashboard';
            });
        }
    }

    function applyPresetScenario(preset, rerender = true) {
        btnPresets.forEach(b => b.classList.toggle('active-preset', b.getAttribute('data-preset') === preset));

        if (preset === 'normal') {
            WAR.warningMetrics.forEach(m => { m.level = 'green'; });
        } else if (preset === 'baseline2026') {
            WAR.warningMetrics.forEach(m => { m.level = m.baseline2026 || 'green'; });
        } else if (preset === 'quarantine') {
            // Axis A 海上隔離與斷纜強升級
            const redIds = ['m1', 'm7', 'm12', 'm19', 'm27', 'm31', 'm34', 'm36'];
            const yelIds = ['m3', 'm6', 'm9', 'm11', 'm13', 'm15', 'm20', 'm22', 'm33', 'm35'];
            WAR.warningMetrics.forEach(m => {
                m.level = redIds.includes(m.id) ? 'red' : yelIds.includes(m.id) ? 'yellow' : 'green';
            });
        } else if (preset === 'crisis') {
            // T-72h 雙軸收斂臨戰狀態
            const redIds = ['m1', 'm2', 'm3', 'm4', 'm7', 'm12', 'm14', 'm18', 'm21', 'm22', 'm23', 'm24', 'm25', 'm27', 'm28', 'm31', 'm34', 'm35', 'm36'];
            WAR.warningMetrics.forEach(m => {
                m.level = redIds.includes(m.id) ? 'red' : 'yellow';
            });
        } else if (preset === 'dualtheater') {
            // 臺海灰帶升級＋俄朝聯動朝鮮半島第二戰場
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
        const filtered = WAR.warningMetrics.filter(m => {
            if (currentMetricCatFilter === 'all') return true;
            if (currentMetricCatFilter === 'axis-a') return m.axis === 'quarantine' || m.axis === 'both';
            if (currentMetricCatFilter === 'axis-b') return m.axis === 'invasion' || m.axis === 'both';
            return m.category === currentMetricCatFilter;
        });

        filtered.forEach(metric => {
            const item = document.createElement('div');
            item.className = 'metric-item';
            const axisLabel = metric.axis === 'quarantine' ? 'Axis A 隔離' : metric.axis === 'invasion' ? 'Axis B 登陸' : '雙軸匯聚';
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
                <div class="metric-desc">${metric.desc}</div>
                <div class="state-toggles">
                    <button class="btn-toggle green ${metric.level === 'green' ? 'active' : ''}" data-id="${metric.id}" data-level="green">綠燈</button>
                    <button class="btn-toggle yellow ${metric.level === 'yellow' ? 'active' : ''}" data-id="${metric.id}" data-level="yellow">黃燈</button>
                    <button class="btn-toggle red ${metric.level === 'red' ? 'active' : ''}" data-id="${metric.id}" data-level="red">紅燈</button>
                </div>
            `;
            warningContainer.appendChild(item);
        });

        warningContainer.querySelectorAll('.btn-toggle').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                const level = e.target.getAttribute('data-level');
                const targetMetric = WAR.warningMetrics.find(m => m.id === id);
                if (targetMetric) {
                    targetMetric.level = level;
                    const parent = e.target.closest('.state-toggles');
                    if (parent) {
                        parent.querySelectorAll('.btn-toggle').forEach(b => b.classList.remove('active'));
                        e.target.classList.add('active');
                    }
                    btnPresets.forEach(b => b.classList.remove('active-preset'));
                    calculateScores();
                }
            });
        });
    }

    function getMetricLevel(id) {
        const m = WAR.warningMetrics.find(x => x.id === id);
        return m ? m.level : 'green';
    }

    function evaluateAxisGrade(scorePct, hardRedHits, isInvasionAxis) {
        if (scorePct >= 88 || hardRedHits >= 4) {
            return { code: 'BLACK', cls: 'black', badge: '⚫ BLACK (即時執行)', color: '#f43f5e',
                desc: isInvasionAxis ? '部隊登船／破壞性 Wiper 與太空通訊攻擊同步收斂！' : '海警／海軍形成實體封鎖線，國際航運全面中斷！' };
        }
        if (scorePct >= 58 || hardRedHits >= 2) {
            return { code: 'RED', cls: 'red', badge: '🔴 RED (臨戰實體準備)', color: '#ff4757',
                desc: isInvasionAxis ? '已觀察到 Ro-Ro 徵用／血庫前推／火箭軍分散等實體動員！' : '已出現強制登檢、航商停保或 LNG 安全存量告急！' };
        }
        if (scorePct >= 24) {
            if (isInvasionAxis && hardRedHits === 0 && scorePct < 45) {
                return { code: 'ORANGE-LOW', cls: 'orange', badge: '🟠 ORANGE-LOW', color: '#ffa502',
                    desc: '戰役能力高（多軍種／Ro-Ro／浮動棧橋已驗證），但尚未見實體大規模動員。' };
            }
            return { code: 'ORANGE', cls: 'orange', badge: '🟠 ORANGE', color: '#ffa502',
                desc: isInvasionAxis ? '高強度演訓與壓迫持續升級，逼近動員轉換門檻。' : '海警環臺常態化巡查與管轄敘事已成立；尚未見強制扣押。' };
        }
        if (scorePct >= 10) {
            return { code: 'YELLOW', cls: 'yellow', badge: '🟡 YELLOW', color: '#facc15',
                desc: '長期能力建設與戰略塑形階段，未見近期突襲徵候。' };
        }
        return { code: 'GREEN', cls: 'green', badge: '🟢 GREEN', color: '#2ed573',
            desc: '背景常態競爭，各項關鍵徵候維持平時水準。' };
    }

    function calculateScores() {
        let redScore = 0, greenCount = 0, yellowCount = 0, redCount = 0;
        let axisAScore = 0, axisAMax = 0;
        let axisBScore = 0, axisBMax = 0;

        const domainMap = {
            military:   { name: '⚔ 軍事動員', score: 0, max: 0 },
            economy:    { name: '📦 經濟能源', score: 0, max: 0 },
            infowar:    { name: '🧠 資訊認知', score: 0, max: 0 },
            diplomatic: { name: '⚖ 外交法律', score: 0, max: 0 },
            space:      { name: '🛰 太空電磁', score: 0, max: 0 },
            society:    { name: '🏙 社會民心', score: 0, max: 0 }
        };

        WAR.warningMetrics.forEach(m => {
            const val = m.level === 'red' ? m.weight * 2 : m.level === 'yellow' ? m.weight : 0;
            const maxVal = m.weight * 2;
            redScore += val;
            if (m.level === 'green') greenCount++;
            else if (m.level === 'yellow') yellowCount++;
            else redCount++;

            if (domainMap[m.category]) {
                domainMap[m.category].score += val;
                domainMap[m.category].max += maxVal;
            }
            if (m.axis === 'quarantine' || m.axis === 'both') {
                axisAScore += val; axisAMax += maxVal;
            }
            if (m.axis === 'invasion' || m.axis === 'both') {
                axisBScore += val; axisBMax += maxVal;
            }
        });

        if (chipGreenCount) chipGreenCount.innerText = `🟢 綠燈: ${greenCount}`;
        if (chipYellowCount) chipYellowCount.innerText = `🟡 黃燈: ${yellowCount}`;
        if (chipRedCount) chipRedCount.innerText = `🔴 紅燈: ${redCount}`;

        // 雙軸判定 (Report C 邏輯)
        const axisAPct = Math.min(100, Math.round((axisAScore / Math.max(1, axisAMax * 0.65)) * 100));
        const axisBPct = Math.min(100, Math.round((axisBScore / Math.max(1, axisBMax * 0.62)) * 100));

        const axisAHardReds = ['m31', 'm7', 'm27', 'm36'].filter(id => getMetricLevel(id) === 'red').length;
        const axisBHardReds = ['m2', 'm3', 'm4', 'm25', 'm14', 'm18', 'm23'].filter(id => getMetricLevel(id) === 'red').length;

        const gradeA = evaluateAxisGrade(axisAPct, axisAHardReds, false);
        const gradeB = evaluateAxisGrade(axisBPct, axisBHardReds, true);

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
        }
        if (elBBadge) {
            elBBadge.className = `axis-level-badge ${gradeB.cls}`;
            elBBadge.innerText = gradeB.badge;
            document.getElementById('axis-b-percent').innerText = `${axisBPct}%`;
            document.getElementById('axis-b-status').innerText = gradeB.desc;
            const fillB = document.getElementById('axis-b-fill');
            fillB.style.width = `${axisBPct}%`;
            fillB.style.background = gradeB.color;
        }
        const mapLiveAxes = document.getElementById('map-live-axes');
        if (mapLiveAxes) mapLiveAxes.innerText = `${gradeA.code} / ${gradeB.code}`;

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

        // 綜合分數與 Header 狀態徽章
        const WAR_CRITICAL_THRESHOLD = 140;
        const redPercent = Math.round((redScore / WAR_CRITICAL_THRESHOLD) * 100);
        const blueResiliencePercent = Math.max(10, 100 - Math.round((redScore / WAR_CRITICAL_THRESHOLD) * 70));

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
            statusText.innerText = `⚫ BLACK / WAR — 即時執行與第一島鏈衝突 (A:${gradeA.code} / B:${gradeB.code})`;
        } else if (topCode === 'RED') {
            statusBadge.style.borderColor = 'var(--color-red)'; statusBadge.style.color = 'var(--color-red)'; statusBadge.style.background = 'rgba(255,71,87,0.18)';
            statusText.innerText = `🔴 RED — 臨戰實體準備收斂 (A:${gradeA.code} / B:${gradeB.code})`;
        } else if (topCode === 'ORANGE') {
            statusBadge.style.borderColor = 'var(--color-yellow)'; statusBadge.style.color = 'var(--color-yellow)'; statusBadge.style.background = 'rgba(255,165,2,0.14)';
            statusText.innerText = `🟠 ORANGE — 2026 灰帶施壓與能力威懾 (A:${gradeA.code} / B:${gradeB.code})`;
        } else {
            statusBadge.style.borderColor = 'var(--color-green)'; statusBadge.style.color = 'var(--color-green)'; statusBadge.style.background = 'rgba(46,213,115,0.14)';
            statusText.innerText = `🟢 ${topCode} — 常態背景監偵 (A:${gradeA.code} / B:${gradeB.code})`;
        }

        // 六大領域風險條渲染
        if (domainBarsContainer) {
            domainBarsContainer.innerHTML = Object.values(domainMap).map(d => {
                const pct = d.max > 0 ? Math.round((d.score / d.max) * 100) : 0;
                const col = pct >= 65 ? 'var(--color-red)' : pct >= 35 ? 'var(--color-yellow)' : 'var(--color-green)';
                return `<div class="domain-bar-item">
                    <div class="domain-bar-head"><span>${d.name}</span><strong style="color:${col}">${pct}%</strong></div>
                    <div class="progress-bar-bg"><div class="progress-fill" style="width:${pct}%; background:${col};"></div></div>
                </div>`;
            }).join('');
        }

        // 階段步進器連動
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

        // 日韓外溢風險計算（含 m15 / m16 專門加權）
        const m15Boost = getMetricLevel('m15') === 'red' ? 18 : getMetricLevel('m15') === 'yellow' ? 8 : 0;
        const m16Boost = getMetricLevel('m16') === 'red' ? 25 : getMetricLevel('m16') === 'yellow' ? 12 : 0;
        const jpRisk = Math.min(100, Math.round(redPercent * 0.92 + m15Boost));
        const krRisk = Math.min(100, Math.round(redPercent * 0.78 + m16Boost));

        const jpValBox = document.getElementById('jp-spillover-val');
        const jpFill = document.getElementById('jp-progress-fill');
        jpValBox.innerText = `${jpRisk >= 65 ? '高危機 (JJOC戰備)' : jpRisk >= 35 ? '中度警戒' : '常態'} (${jpRisk}%)`;
        jpValBox.style.color = jpRisk >= 65 ? 'var(--color-red)' : jpRisk >= 35 ? 'var(--color-yellow)' : 'var(--color-green)';
        jpFill.style.width = `${jpRisk}%`; jpFill.style.background = jpValBox.style.color;

        const krValBox = document.getElementById('kr-spillover-val');
        const krFill = document.getElementById('kr-progress-fill');
        krValBox.innerText = `${krRisk >= 65 ? '高危機 (半島第二戰場)' : krRisk >= 35 ? '中度警戒' : '常態'} (${krRisk}%)`;
        krValBox.style.color = krRisk >= 65 ? 'var(--color-red)' : krRisk >= 35 ? 'var(--color-yellow)' : 'var(--color-green)';
        krFill.style.width = `${krRisk}%`; krFill.style.background = krValBox.style.color;

        // 計算並更新「預警 → v3.0 實戰兵推」橋接參數
        updateWargameBridgePreview(redPercent, gradeA, gradeB);
        renderAnnexActions(redPercent);
    }

    function updateWargameBridgePreview(redPercent, gradeA, gradeB) {
        const m12 = getMetricLevel('m12'), m36 = getMetricLevel('m36');
        const m14 = getMetricLevel('m14'), m22 = getMetricLevel('m22'), m23 = getMetricLevel('m23');
        const m15 = getMetricLevel('m15');

        let cableIntegrity = 92;
        if (m12 === 'yellow') cableIntegrity -= 14;
        if (m12 === 'red') cableIntegrity -= 30;
        if (m36 === 'yellow') cableIntegrity -= 12;
        if (m36 === 'red') cableIntegrity -= 28;
        cableIntegrity = Math.max(25, cableIntegrity);

        const ewCount = [m14, m22, m23].filter(l => l === 'red').length;
        const ewSuppressedBlue = ewCount >= 1 ? Math.min(3, ewCount + 1) : 0;

        let scenario = 'base';
        let japanROE = 'base_only';
        if (m15 === 'red' && redPercent >= 65) {
            scenario = 'ragnarok'; japanROE = 'neutral';
        } else if (gradeB.code === 'BLACK') {
            scenario = 'blitzkrieg'; japanROE = 'neutral';
        } else if (gradeB.code === 'RED' || redPercent >= 70) {
            scenario = 'pessimistic'; japanROE = 'base_only';
        }

        const redBonusCp = Math.min(70, Math.round(redPercent * 0.45));

        latestBridgeState = {
            timestamp: new Date().toISOString(),
            scenario,
            cableIntegrity,
            ewSuppressedBlue,
            japanROE,
            redBonusCp,
            axisACode: gradeA.code,
            axisBCode: gradeB.code,
            redPercent
        };

        if (bridgeParamsPreview) {
            const scName = { base: 'CSIS 基準情境', pessimistic: '悲觀延遲情境', blitzkrieg: '閃擊突襲情境', ragnarok: '日本中立情境' }[scenario];
            bridgeParamsPreview.innerHTML = `
                將匯入 v3.0 兵推：劇本 <strong>${scName}</strong> ｜ 初始海纜 <strong>${cableIntegrity}%</strong> ｜
                開局電戰壓制 <strong>${ewSuppressedBlue > 0 ? ewSuppressedBlue + ' 回合' : '無'}</strong> ｜
                日本 ROE <strong>${japanROE === 'neutral' ? '中立' : '有限介入'}</strong> ｜
                紅方動員加成 <strong>+${redBonusCp} CP</strong>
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
                    title: `${c.flag} ${c.name} 2026 國家戰略與威脅架構報告`,
                    titleEn: `${c.name} 2026 National Defense Master Report`,
                    filePath: c.docLink, wordCount: '國家級總版',
                    summary: `【2026 最新態勢】${c.kpi2026}\n\n核心戰略：${c.strategy}\n\n關鍵脆弱性：${c.vulnerabilities}`,
                    highlights: [c.kpi2026, `核心戰略：${c.strategy}`, `主要弱點：${c.vulnerabilities}`]
                });
            });
            countriesContainer.appendChild(item);
        });
    }

    // ==========================================
    // TAB 2: 亞太戰術態勢與飛彈覆蓋地圖 (2026 升級版)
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
        const nodeDataMap = {
            taiwan: {
                title: '🇹🇼 臺灣本島防衛與 2026 特別預算升級',
                body: `<div style="line-height:1.6;">
                    <p style="margin-bottom:8px;"><strong>2026 最新軍備：</strong>NT$7,800 億特別預算、66 架 F-16V Block 70 全配 Viper Shield 電戰系統、海鯤號 SS-711 海試交付、快奇自殺無人艇與海纜法制修法升級。</p>
                    <p style="margin-bottom:8px;"><strong>核心地理防禦：</strong>新竹樂山舖路爪長程雷達 (520km 預警)、花蓮佳山地下洞庫 (減免飛彈傷損 52%)、西部 7 處紅灘反登陸與沿岸智慧水雷區。</p>
                    <div class="map-stats-summary" style="margin-top:10px;">
                        <div class="stat-mini-card"><span class="stat-lbl">海纜／衛星韌性</span><span class="stat-val color-cyan">14條 + LEO 備援</span></div>
                        <div class="stat-mini-card"><span class="stat-lbl">源頭反擊火力</span><span class="stat-val color-green">雄二E / HIMARS</span></div>
                    </div>
                </div>`
            },
            china: {
                title: '🇨🇳 解放軍東部戰區與火箭軍 61 基地 (2026 CMPR)',
                body: `<div style="line-height:1.6;">
                    <p style="margin-bottom:8px;"><strong>2026 規模：</strong>官方預算 $281B（實際高 32–63%）、海軍 332 艘作戰艦艇、火箭軍約 2,750 枚短中遠程彈道飛彈、300 枚 GLCM、部署 DF-27 與低 600+ 核彈頭。</p>
                    <p style="margin-bottom:8px;"><strong>飛彈體系：</strong>PHL-191 遠火 (320km) → DF-16 SRBM (950km) → DF-17 HGV (2,000km) / DF-21D ASBM (1,650km) → DF-26 IRBM (4,000km 覆蓋沖繩與關島)。</p>
                    <div class="map-stats-summary" style="margin-top:10px;">
                        <div class="stat-mini-card"><span class="stat-lbl">兩棲與民船能力</span><span class="stat-val color-red">075/071 + Ro-Ro + 棧橋</span></div>
                        <div class="stat-mini-card"><span class="stat-lbl">低軌太空星座</span><span class="stat-val color-yellow">國網 / 千帆組網中</span></div>
                    </div>
                </div>`
            },
            bashi: {
                title: '🐬 巴士海峽與臺灣東部深海伏擊走廊',
                body: `<div style="line-height:1.6;">
                    <p style="margin-bottom:8px;"><strong>水文特性：</strong>花蓮／臺東外海數公里內水深驟降破千公尺，是海鯤號 SS-711 與美軍維吉尼亞級 SSN 最佳伏擊水域，同時也是 PLA 轟-6K 與 093B 核潛艦前出西太平洋必經咽喉。</p>
                    <div class="map-stats-summary" style="margin-top:10px;">
                        <div class="stat-mini-card"><span class="stat-lbl">水下不對稱主力</span><span class="stat-val color-cyan">海鯤號 + 美軍 SSN</span></div>
                        <div class="stat-mini-card"><span class="stat-lbl">海纜咽喉</span><span class="stat-val color-yellow">枋山登陸站軸線</span></div>
                    </div>
                </div>`
            },
            japan: {
                title: '🇯🇵 日本 JJOC 統合作戰司令部與先島諸島防線',
                body: `<div style="line-height:1.6;">
                    <p style="margin-bottom:8px;"><strong>2026 升級：</strong>防衛費加速達標 GDP 2% (~¥9兆)，正式啟用 JJOC 對接美軍 USFJ；於宮古／石垣部署 12 式增程反艦 (950km) 與 PAC-3，並備妥西南諸島居民疏散藍圖。</p>
                    <p style="margin-bottom:8px;"><strong>交戰規則 (ROE)：</strong>初期「有限介入（開放嘉手納＋先島防禦）」；一旦紅軍飛彈打擊日本領土，即觸發日美安保第 5 條全面參戰！</p>
                </div>`
            },
            korea: {
                title: '🇰🇷 韓國 KF-21 量產與俄朝庫斯克同盟外溢警戒',
                body: `<div style="line-height:1.6;">
                    <p style="margin-bottom:8px;"><strong>2026 實況：</strong>韓國首架量產型 KF-21 於 2026/03 下線交付並於 2026/12 完成系統研發結算；但北韓依俄朝條約派兵 1.1–1.5 萬+ 赴庫斯克參戰，換取無人機與航太飛彈技術回饋，拉高半島第二戰場風險。</p>
                </div>`
            },
            scs: {
                title: '🇵🇭 南海黃岩島／仁愛礁與美菲 MDT 連動',
                body: `<div style="line-height:1.6;">
                    <p style="margin-bottom:8px;"><strong>2026 態勢：</strong>黃岩島與仁愛礁海警／海上民兵對峙升級，持續測試《美菲共同防衛條約 (MDT)》門檻，並與臺海構成印太南翼牽制。</p>
                </div>`
            },
            guam: {
                title: '🇺🇸 關島與美軍印太第二島鏈打擊樞紐',
                body: `<div style="line-height:1.6;">
                    <p style="margin-bottom:8px;"><strong>遠程投射：</strong>B-1B 轟炸機掛載 LRASM (930km) / JASSM-ER (1,000km) 自關島軸馳援；第七艦隊 CVN、神盾 BMD (32 枚 VLS) 與維吉尼亞級 SSN 構成外線反擊主力（亦為 DF-26 重點威懾標的）。</p>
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
    // TAB 3: 四國聯合兵棋時間軸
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
    // TAB 4: 預警模型與專題研究圖書館 (15份)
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
                (doc.updateNote && ('2027-01-01 ' + doc.updateNote).toLowerCase().includes(currentLibSearch)) ||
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
                    <span class="lib-cat-badge">${doc.categoryName}</span>
                    <div class="lib-card-title">${doc.title}</div>
                    <div class="lib-word-count">📊 約 ${doc.wordCount} | Markdown</div>
                    <div class="lib-summary">${doc.updateNote ? '2027-01-01｜' + doc.updateNote + '<br>' : ''}${doc.summary}</div>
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
                // Resolve report links relative to the source Markdown, not dashboard/index.html.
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
                    如需全文渲染，請啟動本地伺服器（例如 <code>npx serve .</code> 或 <code>python -m http.server</code>）；下方已顯示本報告完整結構化摘要。
                </div>
                <div style="background:rgba(13,19,34,0.8); border-left:3px solid var(--color-cyan); padding:16px;">
                    <h3 style="color:var(--color-cyan); margin-bottom:8px;">【${title}】</h3>
                    <p style="margin-bottom:10px;">${summary}</p>
                    ${highlights.length ? `<ul class="modal-highlight-list">${highlights.map(h => `<li>${h}</li>`).join('')}</ul>` : ''}
                </div>`;
        }
    }

    function escapeHtml(text) {
        return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    // ==========================================
    // TAB 5: 戰略決策樹模擬器 (5 想定 + 決策歷程)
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

    init();
});
