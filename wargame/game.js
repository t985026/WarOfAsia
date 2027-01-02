/**
 * WarOfAsia v3.0 全維度寫實作戰兵推引擎 (game.js — Full Realism Suite)
 * -------------------------------------------------------------------------
 * 整合 6 大寫實作戰系統：
 *  1. 真實經緯度投影 (30km/38km)、紅灘登陸限制、懸崖禁搶灘、中央山脈阻隔與 ZOC
 *  2. 短/中/中遠/長程多體系飛彈 + 逐枚 Shoot-Look-Shoot (2攔1) 飽和反導 + 艦艇 VLS 返港重裝
 *  3. 空軍基地出擊循環 (Sortie 滯空油料、跑道完整性檢核、RTB 返航與佳山洞庫保護)
 *  4. 智慧水雷封鎖／觸雷重創／驅逐艦掃雷 + 自殺無人艇 (USV) 與民用滾裝船隊 (Ro-Ro)
 *  5. 電子戰壓制、海纜切斷、低軌衛星備援 + 動態臺灣海峽／黑海海象氣象窗口
 *  6. 藍方純國軍 + 美日聯防獨立 AI（含日本有限 ROE 觸發安保第 5 條與核升級門檻）
 */
(function () {
    const ROOT = window.HEX_WARGAME_THEATERS;
    const W = window.WARGAME_WEAPONS;
    const R = window.WARGAME_REALISM;
    const TERRAINS = ROOT.TERRAINS;
    const FACILITIES = ROOT.FACILITIES;

    const HEX_SIZE = 22;
    const SQRT3 = Math.sqrt(3);

    // === Game State ===
    let theater = ROOT.taiwan;
    let map = [];
    let turn = 1;
    let activeFaction = 'blue';
    let scenarioKey = 'base';
    let gameMode = 'human-blue';
    let cp = { blue: 160, allied: 145, red: 205 };
    let strategicAmmo = { blue: 4, allied: 10, red: 0 };
    let arrived = false;
    let alliedWaveCount = 0;
    let gameOver = false;
    let autoPaused = false;
    let aiTimer = null;
    let nextUnitUid = 1;

    // v3.0 Operational Theater Realism State
    let ops = {
        weather: 'clear',
        nextWeather: 'monsoon',
        cableIntegrity: 85,
        ewSuppressed: { blue: 0, red: 0 },
        starlinkTurns: 0,
        ewCooldown: { blue: 0, red: 0 },
        japanROE: 'base_only',      // 'neutral' | 'base_only' | 'full_allied'
        nuclearEscalation: 0,       // 0..100
        nuclearWarningShown: false
    };

    // Overlays
    const overlays = {
        iamd: false,
        ranges: false,
        beaches: true,
        mines: true,
        control: true,
        fow: false
    };

    let selectedHex = null;
    let hoverHex = null;
    let reachableSet = new Set();
    let attackableSet = new Set();
    let visibleSet = new Set();

    let popups = [];
    let animations = [];
    let animLoopRunning = false;

    let stats = {
        blueLost: 0, alliedLost: 0, redLost: 0, redShipsLost: 0, blueAirLost: 0,
        interceptedMissiles: 0, interceptorShots: 0, missilesFired: 0,
        facilitiesDisabled: 0, mineHits: 0, minesSwept: 0
    };

    // Camera
    let cam = { x: 0, y: 0, zoom: 1.0 };
    let drag = { active: false, moved: false, startX: 0, startY: 0, camX: 0, camY: 0 };

    // === Alliance / Faction Helpers ===
    function isFriendly(f1, f2) {
        if (!f1 || !f2 || f1 === 'neutral' || f2 === 'neutral') return false;
        if (f1 === f2) return true;
        return (f1 === 'blue' || f1 === 'allied') && (f2 === 'blue' || f2 === 'allied');
    }
    function isHostile(f1, f2) {
        if (!f1 || !f2 || f1 === 'neutral' || f2 === 'neutral') return false;
        return !isFriendly(f1, f2);
    }
    function factionEmoji(f) {
        return f === 'blue' ? '🔵' : f === 'allied' ? '🟢' : '🔴';
    }
    function factionName(f) {
        if (f === 'blue') return theater.blueName;
        if (f === 'allied') return theater.alliedName || '盟軍 AI (美日聯防)';
        return theater.redName;
    }
    function countUnitsByFaction(faction) {
        let c = 0;
        for (let r = 0; r < theater.rows; r++)
            for (let q = 0; q < theater.cols; q++)
                if (map[r][q].unit && map[r][q].unit.faction === faction) c++;
        return c;
    }
    function hasAlliedPresence() {
        if (!theater.hasAlliedAi) return false;
        for (let r = 0; r < theater.rows; r++)
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                if ((t.unit && t.unit.faction === 'allied') || (t.facility && t.owner === 'allied')) return true;
            }
        return false;
    }

    // === DOM ===
    const canvas = document.getElementById('hex-canvas');
    const ctx = canvas.getContext('2d');
    const elTheaterTitle = document.getElementById('theater-title');
    const elTheaterSub = document.getElementById('theater-subtitle');
    const elTheaterSel = document.getElementById('theater-select');
    const elScenarioSel = document.getElementById('scenario-select');
    const elModeSel = document.getElementById('mode-select');
    const elTurn = document.getElementById('hud-turn');
    const elDay = document.getElementById('hud-day');
    const elActivePill = document.getElementById('hud-active-pill');
    const elActiveFaction = document.getElementById('hud-active-faction');
    const elBlueLabel = document.getElementById('hud-blue-label');
    const elRedLabel = document.getElementById('hud-red-label');
    const elBlueCp = document.getElementById('hud-blue-cp');
    const elRedCp = document.getElementById('hud-red-cp');
    const elAmmoLabel = document.getElementById('hud-ammo-label');
    const elAmmo = document.getElementById('hud-ammo');
    const elPoints = document.getElementById('hud-points');
    const elAlliedPill = document.getElementById('hud-allied-pill');
    const elAlliedStatus = document.getElementById('hud-allied-status');
    const elSealift = document.getElementById('hud-sealift');
    // v3.0 Ops Bar
    const elWeather = document.getElementById('hud-weather');
    const elCable = document.getElementById('hud-cable');
    const elJapanRoe = document.getElementById('hud-japan-roe');
    const elJapanRoePill = document.getElementById('hud-japan-roe-pill');
    const elNuclear = document.getElementById('hud-nuclear');
    const elBtnEwAction = document.getElementById('btn-ew-action');

    const elInspector = document.getElementById('inspector-content');
    const elInspCoord = document.getElementById('inspector-coord');
    const elBuild = document.getElementById('build-content');
    const elLog = document.getElementById('battle-log');
    const elPreview = document.getElementById('combat-preview');
    const elVictory = document.getElementById('victory-overlay');
    const elBtnAuto = document.getElementById('btn-toggle-auto');
    const elBtnEndTurn = document.getElementById('btn-end-turn');
    const elScaleLine = document.getElementById('scale-bar-line');
    const elScaleLabel = document.getElementById('scale-bar-label');
    const elGeoReadout = document.getElementById('geo-readout');
    const elMissileModal = document.getElementById('missile-modal');
    const elMissileModalBody = document.getElementById('missile-modal-body');

    // === Hex & Projection Helpers ===
    const keyOf = (q, r) => `${q},${r}`;
    const inBounds = (q, r) => q >= 0 && q < theater.cols && r >= 0 && r < theater.rows;
    const getTile = (q, r) => (inBounds(q, r) ? map[r][q] : null);

    function hexToWorld(q, r) {
        return { x: HEX_SIZE * SQRT3 * (q + 0.5 * (r & 1)), y: HEX_SIZE * 1.5 * r };
    }
    function worldToScreen(wx, wy) {
        return {
            x: (wx - cam.x) * cam.zoom + canvas.clientWidth / 2,
            y: (wy - cam.y) * cam.zoom + canvas.clientHeight / 2
        };
    }
    function screenToWorld(sx, sy) {
        return {
            x: (sx - canvas.clientWidth / 2) / cam.zoom + cam.x,
            y: (sy - canvas.clientHeight / 2) / cam.zoom + cam.y
        };
    }
    function hexDistance(q1, r1, q2, r2) {
        const x1 = q1 - (r1 - (r1 & 1)) / 2, z1 = r1, y1 = -x1 - z1;
        const x2 = q2 - (r2 - (r2 & 1)) / 2, z2 = r2, y2 = -x2 - z2;
        return Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2), Math.abs(z1 - z2));
    }
    function distKmBetween(t1, t2) {
        return Math.round(theater.geo.projection.hexDistKm(t1.q, t1.r, t2.q, t2.r));
    }
    function getNeighbors(q, r) {
        const dirs = (r & 1)
            ? [[-1, 0], [1, 0], [0, -1], [1, -1], [0, 1], [1, 1]]
            : [[-1, 0], [1, 0], [-1, -1], [0, -1], [-1, 1], [0, 1]];
        const out = [];
        for (const [dq, dr] of dirs) {
            const t = getTile(q + dq, r + dr);
            if (t) out.push(t);
        }
        return out;
    }
    function pickHex(sx, sy) {
        const w = screenToWorld(sx, sy);
        const approxR = Math.round(w.y / (HEX_SIZE * 1.5));
        let best = null, bestDist = HEX_SIZE * 1.08;
        for (let r = Math.max(0, approxR - 2); r <= Math.min(theater.rows - 1, approxR + 2); r++) {
            const approxQ = Math.round(w.x / (HEX_SIZE * SQRT3) - 0.5 * (r & 1));
            for (let q = Math.max(0, approxQ - 2); q <= Math.min(theater.cols - 1, approxQ + 2); q++) {
                const c = hexToWorld(q, r);
                const d = Math.hypot(w.x - c.x, w.y - c.y);
                if (d < bestDist) { bestDist = d; best = map[r][q]; }
            }
        }
        return best;
    }

    // === Unit, Base & Port Helpers ===
    function getActiveWeapon(unit) {
        const tpl = theater.units[unit.id];
        const idx = Math.min(unit.selectedWeaponIdx || 0, tpl.weapons.length - 1);
        return W.get(tpl.weapons[idx]);
    }
    function getUnitWeaponAmmo(unit, weaponId) {
        return unit.weaponAmmo[weaponId] ?? 0;
    }
    function isWorkingAirfield(tile, faction) {
        if (!tile) return false;
        if (tile.facility && isFriendly(tile.owner, faction) && ['airbase', 'has', 'hq'].includes(tile.facility) && (tile.integrity ?? 100) >= 35) {
            return true;
        }
        if (tile.unit && isFriendly(tile.unit.faction, faction) && theater.units[tile.unit.id].isCarrier) {
            return true;
        }
        return false;
    }
    function isNearFriendlyPort(tile, faction) {
        const check = t => t && t.facility === 'port' && isFriendly(t.owner, faction) && (t.integrity ?? 100) >= 35;
        if (check(tile)) return true;
        return getNeighbors(tile.q, tile.r).some(check);
    }
    function findNearestAirfield(tile, faction, requireEmpty = true) {
        let best = null, bestD = 9999;
        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                if (!isWorkingAirfield(t, faction)) continue;
                if (requireEmpty && t.unit && t !== tile) continue;
                const d = hexDistance(tile.q, tile.r, q, r);
                if (d < bestD) { bestD = d; best = t; }
            }
        }
        return best;
    }
    function findNearestPort(tile, faction) {
        let best = null, bestD = 9999;
        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                if (t.facility === 'port' && isFriendly(t.owner, faction) && (t.integrity ?? 100) >= 35) {
                    const d = hexDistance(tile.q, tile.r, q, r);
                    if (d < bestD) { bestD = d; best = t; }
                }
            }
        }
        return best;
    }
    function setFacility(targetMap, q, r, type, owner) {
        if (r >= 0 && r < targetMap.length && q >= 0 && q < targetMap[0].length) {
            const tile = targetMap[r][q];
            tile.facility = type;
            tile.owner = owner;
            tile.integrity = 100;
            if (tile.country !== 'sea') tile.control = owner;
        }
    }
    function spawnUnit(targetMap, q, r, unitId) {
        const tpl = theater.units[unitId];
        if (!tpl || r < 0 || r >= targetMap.length || q < 0 || q >= targetMap[0].length) return null;
        if (targetMap[r][q].unit) return null;
        const weaponAmmo = {};
        for (const wid of tpl.weapons) {
            weaponAmmo[wid] = W.get(wid).ammoDefault;
        }
        const iamdProfile = tpl.iamd ? W.IAMD_PROFILES[tpl.iamd] : null;
        const fuelMax = tpl.fuelMax || 0;
        const unit = {
            uid: nextUnitUid++,
            id: tpl.id,
            faction: tpl.faction,
            hp: tpl.maxHp,
            weaponAmmo,
            selectedWeaponIdx: 0,
            interceptors: iamdProfile ? iamdProfile.maxInterceptors : 0,
            interceptorsMax: iamdProfile ? iamdProfile.maxInterceptors : 0,
            fuel: fuelMax,
            fuelMax: fuelMax,
            supply: 100,
            moved: false,
            attacked: false,
            fortified: false,
            beachHead: false
        };
        targetMap[r][q].unit = unit;
        return unit;
    }

    // === Strategic Status Checks ===
    function countRedAmphibShips() {
        let c = 0;
        for (let r = 0; r < theater.rows; r++)
            for (let q = 0; q < theater.cols; q++) {
                const u = map[r][q].unit;
                if (u && u.faction === 'red' && theater.units[u.id]?.isAmphib) c++;
            }
        return c;
    }
    function hasRedWorkingTaiwanPort() {
        for (let r = 0; r < theater.rows; r++)
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                if (t.country === 'tw' && t.owner === 'red' && (t.facility === 'port' || t.facility === 'airbase') && (t.integrity ?? 100) >= 35) {
                    return true;
                }
            }
        return false;
    }
    function canRedEmbarkAcrossStrait() {
        if (theater.id !== 'taiwan') return true;
        if (R.WEATHERS[ops.weather].blocksAmphib) return false; // 強風暴/颱風暫停兩棲登陸！
        return countRedAmphibShips() > 0 || hasRedWorkingTaiwanPort();
    }
    function hasLongRangeRadar(faction) {
        for (let r = 0; r < theater.rows; r++)
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                if (isFriendly(t.owner, faction) && t.facility === 'radar_long' && (t.integrity ?? 100) >= 40) return true;
            }
        return false;
    }
    function isKerchBridgeIntact() {
        if (theater.id !== 'ukraine') return true;
        for (let r = 0; r < theater.rows; r++)
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                if (t.facility === 'bridge' && t.owner === 'red' && (t.integrity ?? 100) >= 35) return true;
            }
        return false;
    }

    // === ISR & Fog of War (連動氣象、電子戰與海纜狀態) ===
    function getEffectiveVisionMult(faction) {
        let mult = R.WEATHERS[ops.weather].visionMult;
        if (ops.ewSuppressed[faction] > 0) mult *= 0.72;
        if (isFriendly(faction, 'blue') && ops.cableIntegrity < 50 && ops.starlinkTurns <= 0) mult *= 0.82;
        return mult;
    }
    function hasFactionISR(faction, targetTile) {
        // 藍方開啟低軌衛星反干擾時，紅方反艦彈道殺傷鏈短暫喪失即時鎖定
        if (faction === 'red' && ops.starlinkTurns > 0 && targetTile.country === 'sea') {
            // 仍允許靠超近距水面艦或潛艦目視標定 (<= 110 km)
            for (let r = 0; r < theater.rows; r++)
                for (let q = 0; q < theater.cols; q++) {
                    const t = map[r][q];
                    if (t.unit && t.unit.faction === 'red' && distKmBetween(t, targetTile) <= 110) return true;
                }
            return false;
        }
        const vMult = getEffectiveVisionMult(faction);
        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                let visKm = 0;
                if (isFriendly(t.owner, faction) && t.facility && (t.integrity ?? 100) >= 35) {
                    visKm = Math.max(visKm, (FACILITIES[t.facility].visionKm || 100) * vMult);
                }
                if (t.unit && isFriendly(t.unit.faction, faction)) {
                    visKm = Math.max(visKm, (theater.units[t.unit.id].visionKm || 90) * vMult);
                }
                if (visKm > 0 && distKmBetween(t, targetTile) <= visKm) return true;
            }
        }
        return false;
    }

    function recomputeVisibility() {
        visibleSet.clear();
        const viewer = isHumanTurn() ? activeFaction : (gameMode === 'human-red' ? 'red' : 'blue');
        if (!overlays.fow || gameMode === 'ai-vs-ai') {
            for (let r = 0; r < theater.rows; r++)
                for (let q = 0; q < theater.cols; q++)
                    visibleSet.add(keyOf(q, r));
            return;
        }
        const vMult = getEffectiveVisionMult(viewer);
        const sensors = [];
        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                let visKm = 0;
                if (isFriendly(t.owner, viewer) && t.facility && (t.integrity ?? 100) >= 35) {
                    visKm = Math.max(visKm, (FACILITIES[t.facility].visionKm || 100) * vMult);
                }
                if (t.unit && isFriendly(t.unit.faction, viewer)) {
                    visKm = Math.max(visKm, (theater.units[t.unit.id].visionKm || 90) * vMult);
                }
                if (visKm > 0) sensors.push({ t, visKm });
            }
        }
        for (const s of sensors) {
            const hexRad = Math.ceil(s.visKm / theater.hexWidthKm) + 1;
            for (let rr = Math.max(0, s.t.r - hexRad); rr <= Math.min(theater.rows - 1, s.t.r + hexRad); rr++) {
                for (let qq = Math.max(0, s.t.q - hexRad); qq <= Math.min(theater.cols - 1, s.t.q + hexRad); qq++) {
                    if (distKmBetween(s.t, map[rr][qq]) <= s.visKm) visibleSet.add(keyOf(qq, rr));
                }
            }
        }
    }

    function isUnitVisibleToPlayer(tile) {
        if (!tile.unit) return false;
        if (!overlays.fow || gameMode === 'ai-vs-ai') return true;
        const viewer = isHumanTurn() ? activeFaction : (gameMode === 'human-red' ? 'red' : 'blue');
        if (isFriendly(tile.unit.faction, viewer)) return true;
        if (!visibleSet.has(keyOf(tile.q, tile.r))) return false;
        const tpl = theater.units[tile.unit.id];
        if (tpl.stealth) {
            for (let r = 0; r < theater.rows; r++) {
                for (let q = 0; q < theater.cols; q++) {
                    const u = map[r][q].unit;
                    if (u && isFriendly(u.faction, viewer)) {
                        const d = hexDistance(tile.q, tile.r, q, r);
                        if (d <= 1 || (theater.units[u.id].asw && d <= 3)) return true;
                    }
                }
            }
            return false;
        }
        return true;
    }

    // === Initialization ===
    function populateScenarioSelect() {
        elScenarioSel.innerHTML = '';
        for (const [k, s] of Object.entries(theater.scenarios)) {
            const opt = document.createElement('option');
            opt.value = k;
            opt.textContent = s.name;
            elScenarioSel.appendChild(opt);
        }
    }

    function switchTheater() {
        theater = ROOT[elTheaterSel.value] || ROOT.taiwan;
        populateScenarioSelect();
        initGame();
    }

    function initGame() {
        stopAiLoop();
        theater = ROOT[elTheaterSel.value] || ROOT.taiwan;
        scenarioKey = elScenarioSel.value;
        if (!theater.scenarios[scenarioKey]) {
            scenarioKey = Object.keys(theater.scenarios)[0];
            elScenarioSel.value = scenarioKey;
        }
        gameMode = elModeSel.value;
        const sc = theater.scenarios[scenarioKey];

        turn = 1;
        activeFaction = 'blue';
        cp = { blue: sc.blueCp, allied: sc.alliedCp || 0, red: sc.redCp };
        strategicAmmo = { blue: sc.ammo || 0, allied: sc.alliedAmmo || 0, red: 0 };
        alliedWaveCount = 0;
        gameOver = false;
        autoPaused = false;
        selectedHex = null;
        reachableSet.clear();
        attackableSet.clear();
        popups = [];
        animations = [];

        const initW = sc.initWeather || 'clear';
        ops = {
            weather: initW,
            nextWeather: R.rollNextWeather(theater.id, initW),
            cableIntegrity: sc.initCable ?? 85,
            ewSuppressed: { blue: scenarioKey === 'blitzkrieg' ? 1 : 0, red: 0 },
            starlinkTurns: 0,
            ewCooldown: { blue: 0, red: 0 },
            japanROE: theater.hasAlliedAi ? (sc.japanROE || (sc.japanAccess ? 'base_only' : 'neutral')) : 'neutral',
            nuclearEscalation: 0,
            nuclearWarningShown: false
        };

        stats = {
            blueLost: 0, alliedLost: 0, redLost: 0, redShipsLost: 0, blueAirLost: 0,
            interceptedMissiles: 0, interceptorShots: 0, missilesFired: 0,
            facilitiesDisabled: 0, mineHits: 0, minesSwept: 0
        };

        map = theater.buildMap(setFacility);
        arrived = theater.placeUnits(map, spawnUnit, setFacility, sc, scenarioKey);
        if (arrived) alliedWaveCount = 1;

        elTheaterTitle.textContent = `WarOfAsia v3.0｜${theater.title}`;
        elTheaterSub.textContent = theater.subtitle;
        elBlueLabel.textContent = `${theater.blueName} CP`;
        elRedLabel.textContent = `${theater.redName} CP`;
        elAmmoLabel.textContent = theater.ammoLabel;

        elLog.innerHTML = '';
        elVictory.classList.add('hidden');
        elPreview.classList.add('hidden');

        addLog(`⚔️ 【${theater.title}】${sc.name}`, 'warn');
        addLog(`🌍 v3.0 全維度寫實模組：逐枚2攔1反導・艦艇VLS返港重裝・空軍滯空油料・水雷封鎖/掃雷・海象氣象・電戰海纜・日本ROE與核升級門檻！`, 'warn');
        if (theater.hasAlliedAi) {
            const roeInfo = R.JAPAN_ROE_META[ops.japanROE];
            addLog(`🤝 藍方僅含國軍；美日由獨立 AI 控制｜${roeInfo.label}：${roeInfo.desc}`, 'allied');
        }
        const wt = R.WEATHERS[ops.weather];
        addLog(`${wt.icon} 開戰海象【${wt.name}】：${wt.desc}`, '');

        recomputeVisibility();
        focusCoreFront();
        updateHUD();
        updateInspector();
        render();

        elBtnAuto.classList.toggle('hidden', gameMode !== 'ai-vs-ai');
        maybeRunAi();
    }

    function centerMap() {
        const tl = hexToWorld(0, 0);
        const br = hexToWorld(theater.cols - 1, theater.rows - 1);
        cam.x = (tl.x + br.x) / 2;
        cam.y = (tl.y + br.y) / 2;
        const fitX = (canvas.clientWidth - 40) / ((br.x - tl.x) + HEX_SIZE * 3);
        const fitY = (canvas.clientHeight - 70) / ((br.y - tl.y) + HEX_SIZE * 3);
        cam.zoom = Math.max(0.45, Math.min(1.4, Math.min(fitX, fitY)));
    }

    function focusCoreFront() {
        const proj = theater.geo.projection;
        if (theater.id === 'taiwan') {
            const p = proj.latLonToWorld(24.55, 121.10, HEX_SIZE);
            cam.x = p.x; cam.y = p.y;
            cam.zoom = Math.max(0.78, Math.min(1.18, canvas.clientWidth / 1180));
        } else {
            const p = proj.latLonToWorld(48.10, 35.10, HEX_SIZE);
            cam.x = p.x; cam.y = p.y;
            cam.zoom = Math.max(0.72, Math.min(1.12, canvas.clientWidth / 1150));
        }
    }

    // === Movement, Sortie Runway Check, Weather & ZOC ===
    function hasAdjacentEnemyLand(tile, myFaction) {
        for (const nb of getNeighbors(tile.q, tile.r)) {
            if (nb.unit && isHostile(nb.unit.faction, myFaction) && theater.units[nb.unit.id].domain === 'land') {
                return true;
            }
        }
        return false;
    }

    function getMoveCost(tpl, fromTile, toTile) {
        const ter = TERRAINS[toTile.terrain];
        if (toTile.control === 'neutral' && tpl.domain !== 'sea') return 99;

        if (tpl.domain === 'air') return ter.moveAir;
        if (tpl.airborne) {
            if (toTile.terrain === 'mountain_peak') return 99;
            if (R.WEATHERS[ops.weather].blocksAmphib && toTile.country === 'sea') return 99; // 颱風無法跨海空降
            return ter.moveAir;
        }
        if (tpl.domain === 'sea') return ter.moveSea;

        // 兩棲部隊跨海與紅灘登陸規則
        if (tpl.canEmbark) {
            if (toTile.country === 'sea') {
                if (!canRedEmbarkAcrossStrait()) return 99;
                return toTile.terrain === 'coastal' ? 1 : 2;
            }
            if (fromTile.country === 'sea' && toTile.country !== 'sea') {
                if (R.WEATHERS[ops.weather].blocksAmphib) return 99;
                if (toTile.terrain === 'red_beach' || toTile.facility === 'port') return 1;
                return 99;
            }
        }
        if (toTile.facility === 'bridge' && (toTile.integrity ?? 100) >= 35) return 1;

        let cost = ter.moveLand;
        if (cost >= 99) return 99;
        if (tpl.domain === 'land' && hasAdjacentEnemyLand(toTile, tpl.faction)) cost += 1;
        return cost;
    }

    function computeReachable(tile) {
        reachableSet.clear();
        if (!tile || !tile.unit || tile.unit.moved || tile.unit.faction !== activeFaction) return;
        const u = tile.unit;
        const tpl = theater.units[u.id];

        // 空軍出擊檢查：若停在已癱瘓的受損機場跑道 (<35%) 上，無法起飛！
        if (tpl.domain === 'air' && tile.facility && ['airbase', 'has', 'hq'].includes(tile.facility) && (tile.integrity ?? 100) < 35) {
            return;
        }

        const wt = R.WEATHERS[ops.weather];
        let moveAllowance = tpl.move;
        if (u.supply < 35) moveAllowance = Math.max(1, moveAllowance - 1);
        if ((tpl.canEmbark || tpl.isAmphib) && wt.amphibMovePenalty > 0) {
            moveAllowance = Math.max(1, moveAllowance - wt.amphibMovePenalty);
        }

        const dist = new Map();
        const queue = [{ t: tile, cost: 0 }];
        dist.set(keyOf(tile.q, tile.r), 0);

        while (queue.length > 0) {
            queue.sort((a, b) => a.cost - b.cost);
            const cur = queue.shift();
            for (const nb of getNeighbors(cur.t.q, cur.t.r)) {
                const mc = getMoveCost(tpl, cur.t, nb);
                if (mc >= 99) continue;
                const nextCost = cur.cost + mc;
                if (nextCost > moveAllowance) continue;
                if (nb.unit && isHostile(nb.unit.faction, tpl.faction) && tpl.domain !== 'air' && !tpl.airborne) continue;
                const k = keyOf(nb.q, nb.r);
                if (!dist.has(k) || nextCost < dist.get(k)) {
                    dist.set(k, nextCost);
                    queue.push({ t: nb, cost: nextCost });
                    if (!nb.unit && !(tpl.airborne && nb.country === 'sea')) {
                        reachableSet.add(k);
                    }
                }
            }
        }
    }

    function canWeaponEngageTile(atkTile, targetTile, weapon) {
        if (!atkTile || !atkTile.unit || !weapon) return false;
        const u = atkTile.unit;
        const aTpl = theater.units[u.id];

        // 空軍若停在癱瘓跑道上無法出擊
        if (aTpl.domain === 'air' && atkTile.facility && ['airbase', 'has', 'hq'].includes(atkTile.facility) && (atkTile.integrity ?? 100) < 35) {
            return false;
        }

        // 日本有限 ROE：若為 base_only，日本自衛隊不得主動攻擊中國大陸本土目標！
        if (aTpl.isJapanese && ops.japanROE === 'base_only' && targetTile.country === 'cn') {
            return false;
        }

        const ammoLeft = getUnitWeaponAmmo(u, weapon.id);
        const isLongRange = weapon.rangeKm > theater.hexWidthKm * 1.6;
        if (isLongRange && ammoLeft <= 0) return false;
        const poolLeft = strategicAmmo[u.faction] ?? 0;
        if (weapon.strategicPool && poolLeft <= 0 && ammoLeft <= 0) return false;

        const dHex = hexDistance(atkTile.q, atkTile.r, targetTile.q, targetTile.r);
        if (dHex === 0) return false;
        const dKm = distKmBetween(atkTile, targetTile);

        const maxOk = dKm <= weapon.rangeKm || (weapon.minRangeKm === 0 && dHex === 1);
        const minOk = dKm >= weapon.minRangeKm;
        if (!maxOk || !minOk) return false;

        const hasEnemyUnit = targetTile.unit && isHostile(targetTile.unit.faction, u.faction);
        const hasEnemyFacility = targetTile.facility && targetTile.owner && isHostile(targetTile.owner, u.faction) && (targetTile.integrity ?? 100) > 0;

        if (hasEnemyUnit) {
            const dTpl = theater.units[targetTile.unit.id];
            if (!weapon.targetDomains.includes(dTpl.domain)) return false;
            return true;
        }
        if (weapon.allowEmptyFacility && hasEnemyFacility) {
            return true;
        }
        return false;
    }

    function computeAttackable(tile) {
        attackableSet.clear();
        if (!tile || !tile.unit || tile.unit.attacked || tile.unit.faction !== activeFaction) return;
        const weapon = getActiveWeapon(tile.unit);

        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                if (isHumanTurn() && t.unit && !isUnitVisibleToPlayer(t)) continue;
                if (canWeaponEngageTile(tile, t, weapon)) {
                    attackableSet.add(keyOf(q, r));
                }
            }
        }
    }

    // === Multi-Layer Salvo IAMD Engine ===
    function findActiveInterceptors(defTile, defFaction, weapon) {
        if (!weapon.interceptBy || weapon.interceptBy.length === 0) return [];
        const found = [];

        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                if (!t.unit || !isFriendly(t.unit.faction, defFaction) || t.unit.interceptors <= 0) continue;
                const tpl = theater.units[t.unit.id];
                if (!tpl.iamd) continue;
                const prof = W.IAMD_PROFILES[tpl.iamd];
                if (!prof) continue;
                const canHandle = prof.layers.some(l => weapon.interceptBy.includes(l));
                if (!canHandle) continue;
                const dKm = distKmBetween(defTile, t);
                if (dKm <= prof.radiusKm) {
                    found.push({ tile: t, prof, short: tpl.short, priority: prof.singlePk });
                }
            }
        }
        found.sort((a, b) => b.priority - a.priority);
        return found.slice(0, 3); // 最多 3 層防空單位接力攔截（如神盾艦 + 愛國者 + CIWS）
    }

    function countFlankers(atkTile, defTile) {
        const f = atkTile.unit.faction;
        let count = 0;
        for (const nb of getNeighbors(defTile.q, defTile.r)) {
            if (nb !== atkTile && nb.unit && isFriendly(nb.unit.faction, f) && theater.units[nb.unit.id].domain === 'land') count++;
        }
        return Math.min(3, count);
    }

    function calcCombat(atkTile, defTile, weapon, commitIntercept = false) {
        const aUnit = atkTile.unit;
        const aTpl = theater.units[aUnit.id];
        const dUnit = defTile.unit;
        const dTpl = dUnit ? theater.units[dUnit.id] : null;
        const defFaction = dUnit ? dUnit.faction : defTile.owner;
        const dTer = TERRAINS[defTile.terrain];
        const dFac = defTile.facility ? FACILITIES[defTile.facility] : null;
        const integrity = defTile.facility ? (defTile.integrity ?? 100) / 100 : 1;
        const dKm = distKmBetween(atkTile, defTile);
        const wt = R.WEATHERS[ops.weather];

        const supplyMult = aUnit.supply < 35 ? 0.60 : aUnit.supply < 65 ? 0.85 : 1.0;
        const ammoLeft = getUnitWeaponAmmo(aUnit, weapon.id);
        const ammoMult = ammoLeft > 0 ? 1.0 : 0.45;
        let atkPower = weapon.atk * (0.52 + 0.48 * (aUnit.hp / aTpl.maxHp)) * supplyMult * ammoMult;
        let notes = [];

        if (aUnit.supply < 35) notes.push('⚠ 斷補 (-40%)');
        else if (aUnit.supply < 65) notes.push('補給偏低 (-15%)');
        if (ammoLeft <= 0) notes.push('⚠ 缺彈 (火力驟降)');

        // 氣象對空襲精準度影響
        if (aTpl.domain === 'air' && wt.airAtkMult < 1.0) {
            atkPower *= wt.airAtkMult;
            notes.push(`${wt.icon} 氣象減損 (${Math.round((wt.airAtkMult - 1) * 100)}%)`);
        }

        // 電子戰壓制 / 海纜重創減損
        if (ops.ewSuppressed[aUnit.faction] > 0 && weapon.rangeKm > 60) {
            atkPower *= 0.86;
            notes.push('📡 遭電戰干擾 (-14%)');
        } else if (isFriendly(aUnit.faction, 'blue') && ops.cableIntegrity < 50 && ops.starlinkTurns <= 0 && weapon.rangeKm > 100) {
            atkPower *= 0.90;
            notes.push('🔌 海纜受損指管遲滯 (-10%)');
        }

        // ISR 標定檢核 (DF-21D / DF-26B)
        if (weapon.requiresISR && dTpl && dTpl.domain === 'sea') {
            if (!hasFactionISR(aUnit.faction, defTile)) {
                atkPower *= 0.52;
                notes.push('⚠ 缺前線 ISR 鎖定 (-48%)');
            } else {
                notes.push('🛰️ ISR 殺傷鏈已鎖定');
            }
        }

        if (weapon.strategicPool) {
            if ((strategicAmmo[aUnit.faction] ?? 0) > 0) {
                atkPower *= 1.18;
                notes.push('消耗特種彈藥 1');
            } else {
                atkPower *= 0.62;
                notes.push('⚠ 特種彈藥耗盡');
            }
        }

        if (atkTile.facility === 'missile_site' && aTpl.domain === 'missile' && (atkTile.integrity ?? 100) >= 35) {
            atkPower *= 1.15;
            notes.push('飛彈基地整補加成');
        }

        if (weapon.category === 'LAND' && dUnit) {
            const flankers = countFlankers(atkTile, defTile);
            if (flankers > 0) {
                atkPower *= (1 + flankers * 0.10);
                notes.push(`聯合夾擊 +${flankers * 10}%`);
            }
        }

        const vs = weapon.vs || {};
        if (dTpl) {
            if (dTpl.isCarrier && vs.carrier) { atkPower *= vs.carrier; notes.push('反航艦特效'); }
            else if (dTpl.isAmphib && vs.amphib) { atkPower *= vs.amphib; notes.push('反兩棲/滾裝船'); }
            else if (dTpl.stealth && vs.sub) { atkPower *= vs.sub; notes.push('反潛獵殺'); }
            else if (dTpl.domain === 'sea' && vs.sea) { atkPower *= vs.sea; notes.push('反艦'); }
            if (dTpl.domain === 'air' && vs.air) {
                const isBallistic = weapon.trajectory.startsWith('ballistic') || weapon.trajectory === 'hypersonic_glide';
                const onAirbase = defTile.facility && ['airbase', 'has', 'hq'].includes(defTile.facility);
                if (isBallistic && !onAirbase) {
                    atkPower *= 0.35; // 在空滯空戰機極難被彈道飛彈擊中！
                    notes.push('✈ 目標已升空避開機場彈道打擊');
                } else {
                    atkPower *= vs.air;
                    notes.push(isBallistic ? '機場露天戰機壓制' : '對空打擊');
                }
            }
            if (dTpl.isArmored && vs.armored) { atkPower *= vs.armored; notes.push('反裝甲'); }
            else if (dTpl.domain === 'land' && vs.land) { atkPower *= vs.land; }
            if (dTpl.domain === 'missile' && vs.missile) { atkPower *= vs.missile; notes.push('反制飛彈陣地'); }
        }
        if (defTile.facility && vs.facility) atkPower *= vs.facility;

        // 防禦力計算
        let defPower = (dTpl ? dTpl.def : 10) + dTer.def + (dFac ? dFac.def * integrity : 0);
        if (dUnit && dUnit.fortified) { defPower += 6; notes.push('駐防工事 (+6)'); }
        if (dUnit && dUnit.beachHead) {
            const bhPen = 6 + wt.landingDefPenalty;
            defPower -= bhPen;
            notes.push(`🌊 灘頭暴露 (-${bhPen}防)`);
        }
        for (const nb of getNeighbors(defTile.q, defTile.r)) {
            if (isFriendly(nb.owner, defFaction) && (nb.facility === 'radar' || nb.facility === 'sam_battery') && (nb.integrity ?? 100) >= 35) {
                defPower += 2;
            }
        }

        let rawDmg = dUnit ? Math.max(6, Math.round(atkPower * (36 / (36 + Math.max(2, defPower))))) : 0;
        let rawFacDmg = defTile.facility ? Math.round((weapon.facDmg || 0) * (supplyMult * ammoMult)) : 0;

        // === v3.0 逐枚 Shoot-Look-Shoot (2攔1) 飽和反導結算 ===
        const icEntries = findActiveInterceptors(defTile, defFaction, weapon);
        const earlyWarn = hasLongRangeRadar(defFaction);
        const salvoRes = (weapon.interceptBy && weapon.interceptBy.length > 0 && icEntries.length > 0)
            ? R.resolveSalvoInterception(weapon.salvoSize || 6, icEntries, weapon, earlyWarn, commitIntercept)
            : { totalSalvo: weapon.salvoSize || 1, interceptedCount: 0, leakers: weapon.salvoSize || 1, totalShotsFired: 0, penetrationRatio: 1, layers: [] };

        if (commitIntercept && salvoRes.totalShotsFired > 0) {
            stats.interceptedMissiles += salvoRes.interceptedCount;
            stats.interceptorShots += salvoRes.totalShotsFired;
        }

        let dmg = dUnit ? Math.round(rawDmg * salvoRes.penetrationRatio) : 0;
        let facDmg = rawFacDmg > 0 ? Math.round(rawFacDmg * salvoRes.penetrationRatio) : 0;

        if (salvoRes.layers.length > 0) {
            const layerDesc = salvoRes.layers.map(l => `${l.short}[耗${l.shotsUsed}攔${l.killed}]`).join(' → ');
            notes.push(`🛡 逐枚反導(${salvoRes.totalSalvo}枚來襲)：${layerDesc}｜穿透 ${salvoRes.leakers}/${salvoRes.totalSalvo}`);
        }
        if (weapon.category === 'HGV') notes.push('⚡ 高超音速乘波突防 (單發攔截率 -62%)');
        else if ((weapon.interceptMult ?? 1) <= 0.58 && weapon.interceptBy?.length) notes.push('👻 匿蹤低可偵測突防');

        // 洞庫保護 (佳山/HAS)
        if (dUnit && defTile.facility === 'has' && (defTile.integrity ?? 100) >= 30 && dTpl.domain === 'air' && weapon.category !== 'LAND') {
            dmg = Math.round(dmg * 0.48);
            notes.push('🛡 地下洞庫減傷 52%');
        }
        if (defTile.facility === 'has') facDmg = Math.round(facDmg * 0.45);
        if (dTpl && dTpl.stealth && aTpl.domain !== 'sea' && weapon.category !== 'SUB') {
            dmg = Math.round(dmg * 0.72);
            notes.push('匿蹤目標');
        }

        // 政治與核升級預警
        const nukeDelta = R.calcNuclearEscalationDelta(theater.id, aUnit.faction, defTile, dTpl);
        if (nukeDelta > 0) notes.push(`☢️ 核升級風險 +${nukeDelta}%（打擊核常兼備縱深！）`);
        if (aUnit.faction === 'red' && ops.japanROE === 'base_only' && (defTile.country === 'jp' || dTpl?.isJapanese)) {
            notes.push('🚨 警告：攻擊日本將觸發安保第5條全面參戰！');
        }

        // 反擊
        let counterDmg = 0;
        const isStandoff = ['SRBM', 'MRBM', 'ASBM', 'IRBM', 'HGV', 'LACM', 'ASCM', 'MLRS', 'DRONE', 'USV'].includes(weapon.category);
        if (dUnit && dUnit.hp - dmg > 0 && !isStandoff) {
            const dWeap = getActiveWeapon(dUnit);
            const dAmmo = getUnitWeaponAmmo(dUnit, dWeap.id);
            const inCounterRange = dKm <= dWeap.rangeKm || (dWeap.minRangeKm === 0 && hexDistance(atkTile.q, atkTile.r, defTile.q, defTile.r) === 1);
            if (dAmmo > 0 && inCounterRange && dWeap.targetDomains.includes(aTpl.domain)) {
                const dSup = dUnit.supply < 35 ? 0.65 : 1.0;
                const rawCounter = dWeap.atk * 0.46 * (0.5 + 0.5 * ((dUnit.hp - dmg) / dTpl.maxHp)) * dSup;
                counterDmg = Math.max(3, Math.round(rawCounter * (30 / (30 + aTpl.def))));
            }
        }

        return {
            dmg, counterDmg, facDmg, dKm, salvoRes, nukeDelta,
            notes: [...new Set(notes)]
        };
    }

    // === Execute Move (含觸雷判定與空軍歸建補油) ===
    function executeMove(fromTile, toTile) {
        const unit = fromTile.unit;
        if (!unit || toTile.unit) return;
        const tpl = theater.units[unit.id];
        const wasAtSea = fromTile.country === 'sea';

        toTile.unit = unit;
        fromTile.unit = null;
        unit.moved = true;
        unit.fortified = false;
        unit.beachHead = (wasAtSea && toTile.country !== 'sea' && toTile.terrain === 'red_beach');

        // 空軍降落於完好己方／友軍機場／洞庫／航艦 -> 立刻回滿滯空油料！
        if (tpl.domain === 'air' && isWorkingAirfield(toTile, unit.faction)) {
            unit.fuel = unit.fuelMax;
            spawnPopup(toTile.q, toTile.r, '⛽ 返場加油', '#4ade80');
        }

        // 水雷觸爆判定！
        if (toTile.mined && isHostile(toTile.mined.owner, unit.faction) && (tpl.domain === 'sea' || tpl.canEmbark)) {
            const mineDmg = tpl.id === 'pla_roro' ? 48 : (tpl.isAmphib ? 38 : 30);
            unit.hp = Math.max(0, unit.hp - mineDmg);
            unit.attacked = true;
            stats.mineHits++;
            toTile.mined.density--;
            if (toTile.mined.density <= 0) toTile.mined = null;

            spawnPopup(toTile.q, toTile.r, `💣 觸雷 -${mineDmg}!`, '#fb923c');
            animations.push({ type: 'impact', x: hexToWorld(toTile.q, toTile.r).x, y: hexToWorld(toTile.q, toTile.r).y, color: '#f97316', delay: 0, t: 0, maxT: 24 });
            startAnimLoop();

            if (unit.hp <= 0) {
                addLog(`💣 【智慧水雷擊沉！】${tpl.name} 於「${toTile.regionName}」誤入雷區遭炸沉！`, 'warn');
                if (unit.faction === 'red') { stats.redLost++; if (tpl.domain === 'sea') stats.redShipsLost++; }
                else if (unit.faction === 'blue') stats.blueLost++;
                else stats.alliedLost++;
                toTile.unit = null;
                recomputeVisibility(); checkVictory();
                return;
            } else {
                addLog(`💣 【觸雷受創】${tpl.name} 闖入「${toTile.regionName}」水雷區 (-${mineDmg} HP，被迫停船)！`, 'warn');
            }
        }

        if (tpl.canCapture && toTile.capturableLand) {
            toTile.control = unit.faction;
        }
        if (unit.beachHead) {
            spawnPopup(toTile.q, toTile.r, '🌊 搶灘登陸!', '#fbbf24');
            addLog(`${factionEmoji(unit.faction)} ${tpl.name} 搶灘「${toTile.regionName}」紅灘！`, unit.faction);
        }

        if (toTile.facility && isHostile(toTile.owner, unit.faction) && tpl.canCapture) {
            toTile.owner = unit.faction;
            toTile.integrity = Math.max(30, (toTile.integrity ?? 100) - 20);
            const fname = FACILITIES[toTile.facility].name;
            addLog(`${factionEmoji(unit.faction)} ${tpl.name} 奪取「${toTile.regionName} · ${fname}」(完整度 ${toTile.integrity}%)！`, unit.faction);
            spawnPopup(toTile.q, toTile.r, `奪取 ${fname}`, '#fbbf24');
        }
        recomputeVisibility();
        checkVictory();
    }

    function launchMissileAnimation(atkTile, defTile, weapon, salvoLayers) {
        const start = hexToWorld(atkTile.q, atkTile.r);
        const end = hexToWorld(defTile.q, defTile.r);
        const cat = W.CATEGORIES[weapon.category] || { color: '#f87171' };
        const duration = weapon.trajectory === 'direct' ? 18 :
                         weapon.trajectory === 'hypersonic_glide' ? 28 :
                         weapon.trajectory === 'ballistic_high' ? 40 : 34;

        animations.push({
            type: 'projectile', trajectory: weapon.trajectory, color: cat.color,
            label: `${weapon.short} ×${weapon.salvoSize || 1}`,
            sx: start.x, sy: start.y, ex: end.x, ey: end.y, t: 0, maxT: duration
        });

        for (const l of salvoLayers) {
            const icStart = hexToWorld(l.tile.q, l.tile.r);
            const midX = start.x + (end.x - start.x) * 0.76;
            const midY = start.y + (end.y - start.y) * 0.76;
            animations.push({
                type: 'intercept', color: '#38bdf8',
                sx: icStart.x, sy: icStart.y, ex: midX, ey: midY,
                t: 0, maxT: Math.round(duration * 0.76)
            });
        }

        animations.push({
            type: 'impact', x: end.x, y: end.y, color: cat.color,
            delay: duration - 2, t: 0, maxT: 22
        });
        startAnimLoop();
    }

    function triggerJapanArticle5() {
        if (ops.japanROE !== 'base_only') return;
        ops.japanROE = 'full_allied';
        cp.allied += 90;
        strategicAmmo.allied += 4;
        addLog(`🚨 【日美安保第 5 條觸發！】日本領土／自衛隊遭紅方攻擊，日本全面解除 ROE 限制投入聯防反擊 (+90 盟軍CP)！`, 'allied');
        // 緊急增援一組航空自衛隊 F-35/F-15EX 與神盾護衛艦
        const proj = theater.geo.projection;
        const p1 = proj.latLonToHex(26.35, 127.77);
        const p2 = proj.latLonToHex(25.25, 126.10);
        if (!map[p1.r][p1.q].unit) spawnUnit(map, p1.q, p1.r, 'us_f15ex');
        if (!map[p2.r][p2.q].unit) spawnUnit(map, p2.q, p2.r, 'us_ddg');
    }

    function applyNuclearEscalation(delta) {
        if (delta <= 0) return;
        ops.nuclearEscalation = Math.min(100, ops.nuclearEscalation + delta);
        addLog(`☢️ 【戰略升級警戒】打擊核常兼備縱深目標，核升級危機升至 ${ops.nuclearEscalation}%！`, 'warn');
        if (ops.nuclearEscalation >= 60 && !ops.nuclearWarningShown) {
            ops.nuclearWarningShown = true;
            addLog(`☢️ 【華盛頓／國際警告】核危機突破 60%！盟軍要求嚴格限制打擊深內陸戰略核旅！`, 'warn');
        }
        if (ops.nuclearEscalation >= 100) {
            addLog(`☢️ 【核誤判危機爆發！】雙方進入最高核戒備並遭強烈國際震盪，雙方指揮點數重創 (-50 CP)！`, 'warn');
            cp.blue = Math.max(0, cp.blue - 50);
            cp.red = Math.max(0, cp.red - 50);
            ops.nuclearEscalation = 80;
        }
    }

    function executeAttack(atkTile, defTile, weaponOverride = null) {
        const aUnit = atkTile.unit;
        if (!aUnit) return;
        const aTpl = theater.units[aUnit.id];
        const weapon = weaponOverride || getActiveWeapon(aUnit);
        const dUnit = defTile.unit;
        const dTpl = dUnit ? theater.units[dUnit.id] : null;
        const res = calcCombat(atkTile, defTile, weapon, true);

        if ((aUnit.weaponAmmo[weapon.id] ?? 0) > 0) aUnit.weaponAmmo[weapon.id]--;
        if (weapon.strategicPool && (strategicAmmo[aUnit.faction] ?? 0) > 0) strategicAmmo[aUnit.faction]--;
        if (['SRBM', 'MRBM', 'ASBM', 'IRBM', 'HGV', 'LACM', 'ASCM', 'MLRS'].includes(weapon.category)) {
            stats.missilesFired += (weapon.salvoSize || 1);
        }

        aUnit.attacked = true;
        aUnit.moved = true;
        aUnit.fortified = false;

        launchMissileAnimation(atkTile, defTile, weapon, res.salvoRes.layers);

        const targetLabel = dTpl ? dTpl.short : `${defTile.regionName}${FACILITIES[defTile.facility]?.name || ''}`;
        let msg = `${factionEmoji(aUnit.faction)} ${aTpl.short} 發射【${weapon.short} ×${res.salvoRes.totalSalvo}】(${res.dKm}km) → ${targetLabel}`;

        if (res.salvoRes.layers.length > 0) {
            msg += `｜🛡 攔截 ${res.salvoRes.interceptedCount}/${res.salvoRes.totalSalvo} (耗${res.salvoRes.totalShotsFired}彈)`;
        }

        if (res.salvoRes.leakers === 0 && res.salvoRes.totalShotsFired > 0) {
            spawnPopup(defTile.q, defTile.r, '🛡 全數攔截!', '#38bdf8');
            msg += '【✨ 完美攔截 0 傷】';
        } else {
            if (dUnit) {
                dUnit.hp = Math.max(0, dUnit.hp - res.dmg);
                spawnPopup(defTile.q, defTile.r, `-${res.dmg}`, '#f87171');
                msg += ` (-${res.dmg} HP)`;
            }
            if (res.facDmg > 0 && defTile.facility) {
                const prev = defTile.integrity ?? 100;
                defTile.integrity = Math.max(0, prev - res.facDmg);
                if (prev >= 35 && defTile.integrity < 35) stats.facilitiesDisabled++;
                spawnPopup(defTile.q, defTile.r + 0.35, `設施→${defTile.integrity}%`, '#fb923c');
                msg += ` [設施→${defTile.integrity}%]`;
            }
        }

        if (dUnit && dUnit.hp <= 0) {
            msg += '【殲滅】';
            if (dUnit.faction === 'blue') { stats.blueLost++; if (dTpl.domain === 'air') stats.blueAirLost++; }
            else if (dUnit.faction === 'allied') { stats.alliedLost++; }
            else { stats.redLost++; if (dTpl.domain === 'sea') stats.redShipsLost++; }
            defTile.unit = null;
        } else if (dUnit && res.counterDmg > 0) {
            aUnit.hp = Math.max(0, aUnit.hp - res.counterDmg);
            const dw = getActiveWeapon(dUnit);
            if ((dUnit.weaponAmmo[dw.id] ?? 0) > 0) dUnit.weaponAmmo[dw.id]--;
            spawnPopup(atkTile.q, atkTile.r, `-${res.counterDmg}`, '#fbbf24');
            msg += `，反擊 -${res.counterDmg}`;
            if (aUnit.hp <= 0) {
                msg += '【進攻方全滅】';
                if (aUnit.faction === 'blue') { stats.blueLost++; if (aTpl.domain === 'air') stats.blueAirLost++; }
                else if (aUnit.faction === 'allied') { stats.alliedLost++; }
                else { stats.redLost++; if (aTpl.domain === 'sea') stats.redShipsLost++; }
                atkTile.unit = null;
            }
        }

        addLog(msg, aUnit.faction);

        // 檢核日本第 5 條觸發與核升級門檻
        if (aUnit.faction === 'red' && ops.japanROE === 'base_only' && (defTile.country === 'jp' || dTpl?.isJapanese)) {
            triggerJapanArticle5();
        }
        if (res.nukeDelta > 0) applyNuclearEscalation(res.nukeDelta);

        recomputeVisibility();
        checkVictory();
    }

    function spawnPopup(q, r, text, color) {
        const w = hexToWorld(q, r);
        popups.push({ x: w.x, y: w.y - 10, text, color, life: 60, maxLife: 60 });
        startAnimLoop();
    }

    function startAnimLoop() {
        if (animLoopRunning) return;
        animLoopRunning = true;
        function tick() {
            render();
            if (popups.length > 0 || animations.length > 0) requestAnimationFrame(tick);
            else animLoopRunning = false;
        }
        requestAnimationFrame(tick);
    }

    // === v3.0 Tactical & Theater Actions (RTB / Mines / Sweep / EW / Starlink) ===
    function rtbSelectedAirUnit() {
        if (!selectedHex || gameOver) return;
        const t = getTile(selectedHex.q, selectedHex.r);
        if (!t || !t.unit || t.unit.faction !== activeFaction) return;
        const u = t.unit, tpl = theater.units[u.id];
        if (tpl.domain !== 'air' || u.moved) return;
        const base = findNearestAirfield(t, activeFaction, true);
        if (!base) {
            addLog(`⚠ 找不到任何完整運作中的友軍機場／洞庫／航艦可供返航！`, 'warn');
            return;
        }
        const d = hexDistance(t.q, t.r, base.q, base.r);
        if (d > tpl.move * 2) {
            addLog(`⚠ 距離最近完好機場（${base.regionName}，${d} 格）超出返航半徑！`, 'warn');
            return;
        }
        base.unit = u;
        t.unit = null;
        u.fuel = u.fuelMax;
        u.moved = true; u.attacked = true;
        for (const wid of tpl.weapons) u.weaponAmmo[wid] = W.get(wid).ammoDefault;
        u.interceptors = u.interceptorsMax;
        selectedHex = { q: base.q, r: base.r };
        reachableSet.clear(); attackableSet.clear();
        spawnPopup(base.q, base.r, '🛫 RTB 返場整補', '#4ade80');
        addLog(`${factionEmoji(activeFaction)} ${tpl.short} 返航降落「${base.regionName}」，油料與掛彈已回滿！`, activeFaction);
        recomputeVisibility(); updateHUD(); updateInspector(); render();
    }

    function layMineOnSelected() {
        if (!selectedHex || gameOver) return;
        const t = getTile(selectedHex.q, selectedHex.r);
        if (!t || !t.unit || t.unit.faction !== activeFaction || cp[activeFaction] < 20) return;
        const tpl = theater.units[t.unit.id];
        if (!tpl.canLayMines || t.country !== 'sea' || t.unit.attacked) return;
        cp[activeFaction] -= 20;
        t.mined = { owner: activeFaction, density: Math.min(3, (t.mined?.density || 0) + 2) };
        t.unit.attacked = true;
        spawnPopup(t.q, t.r, '💣 布放水雷區', '#fbbf24');
        addLog(`${factionEmoji(activeFaction)} ${tpl.short} 於「${t.regionName}」布放智慧沉底水雷區 (-20 CP)！`, activeFaction);
        updateHUD(); updateInspector(); render();
    }

    function sweepAdjacentMines(tile, faction) {
        if (!tile || !tile.unit || tile.unit.attacked) return false;
        const tpl = theater.units[tile.unit.id];
        if (!tpl.canSweepMines) return false;
        const candidates = [tile, ...getNeighbors(tile.q, tile.r)].filter(nb => nb.mined && isHostile(nb.mined.owner, faction));
        if (candidates.length === 0) return false;
        const target = candidates[0];
        target.mined = null;
        tile.unit.attacked = true;
        tile.unit.moved = true;
        stats.minesSwept++;
        spawnPopup(target.q, target.r, '🧹 掃雷完成', '#4ade80');
        addLog(`${factionEmoji(faction)} ${tpl.short} 完成「${target.regionName}」水雷清除作業！`, faction);
        return true;
    }

    function executeTheaterEwAction() {
        if (gameOver || !isHumanTurn()) return;
        if (ops.ewCooldown[activeFaction] > 0) return;

        if (activeFaction === 'blue') {
            if (cp.blue < 25) return;
            cp.blue -= 25;
            ops.cableIntegrity = Math.min(100, ops.cableIntegrity + 22);
            ops.ewSuppressed.blue = 0;
            ops.starlinkTurns = 2;
            ops.ewCooldown.blue = 3;
            addLog(`🛰️ 【低軌衛星備援啟動！】海纜韌性回復至 ${ops.cableIntegrity}%，清除電戰干擾並反制紅方海上反艦彈道 ISR 標定 2 回合 (-25 CP)！`, 'blue');
        } else if (activeFaction === 'red') {
            if (cp.red < 35) return;
            cp.red -= 35;
            ops.cableIntegrity = Math.max(20, ops.cableIntegrity - 22);
            ops.ewSuppressed.blue = 2;
            ops.ewCooldown.red = 3;
            addLog(`📡 【聯合網電壓制與海纜切斷！】藍方海纜完整度驟降至 ${ops.cableIntegrity}%，指管視野與長程精準度受壓制 2 回合 (-35 CP)！`, 'red');
        }
        recomputeVisibility(); updateHUD(); updateInspector(); render();
    }

    function resupplySelectedUnit() {
        if (!selectedHex || gameOver) return;
        const t = getTile(selectedHex.q, selectedHex.r);
        if (!t || !t.unit || t.unit.faction !== activeFaction || cp[activeFaction] < 18) return;
        const tpl = theater.units[t.unit.id];
        if (tpl.portReloadOnly && !isNearFriendlyPort(t, activeFaction)) {
            addLog(`⚓ ${tpl.short} 配備重型 VLS／魚雷管，禁止公海整補！請返回或靠近己方完好深水軍港重裝填！`, 'warn');
            return;
        }
        cp[activeFaction] -= 18;
        for (const wid of tpl.weapons) t.unit.weaponAmmo[wid] = W.get(wid).ammoDefault;
        t.unit.interceptors = t.unit.interceptorsMax;
        if (tpl.domain === 'air' && isWorkingAirfield(t, activeFaction)) t.unit.fuel = t.unit.fuelMax;
        t.unit.supply = 100;
        t.unit.hp = Math.min(tpl.maxHp, t.unit.hp + 16);
        t.unit.moved = true; t.unit.attacked = true;
        spawnPopup(t.q, t.r, tpl.portReloadOnly ? '⚓ 港內VLS重裝' : '📦 全彈艙整補', '#4ade80');
        addLog(`${factionEmoji(activeFaction)} ${tpl.short} 完成彈藥與反導彈庫重裝填 (-18 CP)`, activeFaction);
        updateHUD(); updateInspector(); render();
    }

    function repairSelectedFacility() {
        if (!selectedHex || gameOver) return;
        const t = getTile(selectedHex.q, selectedHex.r);
        if (!t || !t.facility || t.owner !== activeFaction || (t.integrity ?? 100) >= 100 || cp[activeFaction] < 22) return;
        cp[activeFaction] -= 22;
        t.integrity = Math.min(100, (t.integrity ?? 100) + 42);
        spawnPopup(t.q, t.r, `搶修至 ${t.integrity}%`, '#4ade80');
        addLog(`${factionEmoji(activeFaction)} 工兵搶修「${t.regionName}·${FACILITIES[t.facility].name}」至 ${t.integrity}% (-22 CP)`, activeFaction);
        recomputeVisibility(); updateHUD(); updateInspector(); render();
    }

    function buildFacilityOnSelected(facId) {
        if (!selectedHex || gameOver) return;
        const t = getTile(selectedHex.q, selectedHex.r);
        const f = FACILITIES[facId];
        if (!t || !f || cp[activeFaction] < f.cost) return;
        if (t.control !== activeFaction || !TERRAINS[t.terrain].canBuild) return;
        cp[activeFaction] -= f.cost;
        t.facility = facId;
        t.owner = activeFaction;
        t.integrity = 100;
        addLog(`${factionEmoji(activeFaction)} 於「${t.regionName}」建置 ${f.name} (-${f.cost} CP)`, activeFaction);
        spawnPopup(t.q, t.r, `建置 ${f.name}`, '#4ade80');
        recomputeVisibility(); updateHUD(); updateInspector(); render();
    }

    function deployUnitOnSelected(unitId) {
        if (!selectedHex || gameOver) return;
        const t = getTile(selectedHex.q, selectedHex.r);
        const u = theater.units[unitId];
        if (!t || !u || t.unit || cp[activeFaction] < u.cost) return;
        if (t.facility && (t.integrity ?? 100) < 35) {
            addLog(`⚠ 設施完整度過低 (${t.integrity}%)，無法起降／部署新兵力！`, 'warn');
            return;
        }
        cp[activeFaction] -= u.cost;
        const unit = spawnUnit(map, t.q, t.r, unitId);
        unit.moved = true; unit.attacked = true;
        addLog(`${factionEmoji(activeFaction)} 於「${t.regionName}」部署 ${u.name} (-${u.cost} CP)`, activeFaction);
        spawnPopup(t.q, t.r, `+ ${u.short}`, '#38bdf8');
        recomputeVisibility(); updateHUD(); updateInspector(); render();
    }

    // === Turn Flow, Weather Cycle, Air Sortie Fuel & VLS Reload ===
    function endTurn() {
        if (gameOver) return;
        selectedHex = null;
        reachableSet.clear();
        attackableSet.clear();
        elPreview.classList.add('hidden');

        if (activeFaction === 'blue') {
            if (hasAlliedPresence()) {
                activeFaction = 'allied';
                beginFactionTurn('allied');
            } else {
                activeFaction = 'red';
                beginFactionTurn('red');
            }
        } else if (activeFaction === 'allied') {
            activeFaction = 'red';
            beginFactionTurn('red');
        } else {
            activeFaction = 'blue';
            turn++;

            // 每 2 回合演變氣象與海象！
            if (turn % 2 === 1) {
                ops.weather = ops.nextWeather;
                ops.nextWeather = R.rollNextWeather(theater.id, ops.weather);
                const wt = R.WEATHERS[ops.weather];
                addLog(`${wt.icon} 【氣象海象變更】進入「${wt.name}」：${wt.desc}`, 'warn');
            }
            if (ops.starlinkTurns > 0) ops.starlinkTurns--;
            if (ops.ewSuppressed.blue > 0) ops.ewSuppressed.blue--;
            if (ops.ewSuppressed.red > 0) ops.ewSuppressed.red--;
            if (ops.ewCooldown.blue > 0) ops.ewCooldown.blue--;
            if (ops.ewCooldown.red > 0) ops.ewCooldown.red--;
            if (ops.nuclearEscalation > 0) ops.nuclearEscalation = Math.max(0, ops.nuclearEscalation - 4);

            const sc = theater.scenarios[scenarioKey];
            if (!arrived && turn >= sc.usArrivalTurn) {
                arrived = true;
                alliedWaveCount = 1;
                theater.spawnReinforcements(map, spawnUnit, sc.japanAccess, 1);
                addLog(theater.hasAlliedAi
                    ? `🚨 【美日聯軍 AI 首波增援抵達！】核潛艦、神盾 BMD 與遠程 B-1B 轟炸機投入西太平洋聯合作戰！`
                    : `🚨 戰略增援已抵達戰區！`, 'allied');
            } else if (arrived && theater.hasAlliedAi && turn > sc.usArrivalTurn && (turn - sc.usArrivalTurn) % 3 === 0) {
                alliedWaveCount++;
                theater.spawnReinforcements(map, spawnUnit, sc.japanAccess, alliedWaveCount);
                strategicAmmo.allied = (strategicAmmo.allied || 0) + 3;
                addLog(`🇺🇸🇯🇵 【美日聯軍 AI 第 ${alliedWaveCount} 波增援馳援！】太平洋後續海空兵力與 LRASM/JASSM 彈藥補齊！`, 'allied');
            }
            beginFactionTurn('blue');
        }
        recomputeVisibility(); checkVictory(); updateHUD(); updateInspector(); render(); maybeRunAi();
    }

    function beginFactionTurn(faction) {
        let income = 14;
        const redSealiftOK = canRedEmbarkAcrossStrait();
        const kerchOK = isKerchBridgeIntact();
        const airFuelFails = [];

        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                if (t.facility && t.owner === faction) {
                    const integ = (t.integrity ?? 100);
                    income += Math.round(FACILITIES[t.facility].cpIncome * (integ / 100));
                    if (integ < 100) t.integrity = Math.min(100, integ + 5);
                }
                const u = t.unit;
                if (!u || u.faction !== faction) continue;
                u.moved = false;
                u.attacked = false;
                u.beachHead = false;
                const tpl = theater.units[u.id];

                // === 空軍出擊循環油料計算 (Sortie Fuel) ===
                if (tpl.domain === 'air' && u.fuelMax > 0) {
                    if (isWorkingAirfield(t, faction)) {
                        u.fuel = u.fuelMax;
                    } else {
                        u.fuel = Math.max(0, u.fuel - 1);
                        if (u.fuel === 0) airFuelFails.push(t);
                    }
                }

                // === 補給線檢核 ===
                let inSupply = true;
                if (theater.id === 'taiwan' && faction === 'red' && t.country === 'tw') inSupply = redSealiftOK;
                if (theater.id === 'ukraine' && faction === 'red' && t.lat < 46.15 && t.lon < 36.4) inSupply = kerchOK;

                if (inSupply) {
                    u.supply = Math.min(100, u.supply + 15);
                } else {
                    u.supply = Math.max(0, u.supply - 28);
                    if (u.supply < 35) {
                        u.hp = Math.max(1, u.hp - 7);
                        addLog(`⚠ 跨海／後方斷補：${tpl.short} (${t.regionName}) 缺彈缺糧 (-7 HP)`, 'warn');
                    }
                }

                // === 自動基地整補（艦艇 VLS 僅在深水港可重裝！） ===
                const canAutoReload = tpl.portReloadOnly
                    ? isNearFriendlyPort(t, faction)
                    : (isFriendly(t.owner, faction) && t.facility && (t.integrity ?? 100) >= 35);

                if (canAutoReload) {
                    if (u.hp < tpl.maxHp) u.hp = Math.min(tpl.maxHp, u.hp + 10);
                    for (const wid of tpl.weapons) {
                        const maxA = W.get(wid).ammoDefault;
                        u.weaponAmmo[wid] = Math.min(maxA, (u.weaponAmmo[wid] ?? 0) + 1);
                    }
                    // 實彈攔截彈補彈 (每次自動補 8 枚)
                    u.interceptors = Math.min(u.interceptorsMax, u.interceptors + 8);
                    u.supply = 100;
                }
            }
        }

        // 處理油料耗盡迫降戰機
        for (const ft of airFuelFails) {
            const u = ft.unit;
            if (!u) continue;
            const tpl = theater.units[u.id];
            const home = findNearestAirfield(ft, faction, true);
            u.hp = Math.max(0, u.hp - 34);
            if (u.hp <= 0 || !home) {
                addLog(`⛽ 【燃油耗盡墜毀】${tpl.short} 未能及時返場且無完好跑道可供降落！`, 'warn');
                if (faction === 'blue') { stats.blueLost++; stats.blueAirLost++; }
                else if (faction === 'allied') stats.alliedLost++;
                else stats.redLost++;
                ft.unit = null;
            } else {
                home.unit = u;
                ft.unit = null;
                u.fuel = u.fuelMax;
                u.moved = true; u.attacked = true;
                addLog(`⛽ 【緊急迫降返場】${tpl.short} 油料耗盡迫降於「${home.regionName}」(-34 HP)！`, 'warn');
            }
        }

        // 海纜受損對藍方 CP 收入影響
        if (faction === 'blue' && ops.cableIntegrity < 50 && ops.starlinkTurns <= 0) {
            income = Math.round(income * 0.85);
        }
        cp[faction] += income;
        addLog(`—— 第 ${turn} 回合：${factionName(faction)} (+${income} CP) ——`, faction);
    }

    function countKeyFacilities(faction) {
        let count = 0;
        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                if (!t.facility || !FACILITIES[t.facility].isKey || t.owner !== faction) continue;
                if (theater.id === 'taiwan' ? (t.country === 'tw') : (t.country === 'ua' && t.lat > 46.2)) count++;
            }
        }
        return count;
    }

    function checkVictory() {
        if (gameOver) return;
        const sc = theater.scenarios[scenarioKey];
        const hqPos = theater.geo.projection.latLonToHex(theater.hqCoords.lat, theater.hqCoords.lon);
        const hq = getTile(hqPos.q, hqPos.r);
        const redKeys = countKeyFacilities('red');
        let redUnits = 0;
        for (let r = 0; r < theater.rows; r++)
            for (let q = 0; q < theater.cols; q++)
                if (map[r][q].unit && map[r][q].unit.faction === 'red') redUnits++;

        if ((hq && hq.owner === 'red') || redKeys >= 3) {
            finishGame('red', `${theater.redName} 突破防線`, `紅方已奪取指揮中樞或 ${redKeys} 處關鍵深水港／空軍基地，建立可持續跨海投送優勢。`);
        } else if (redUnits === 0) {
            finishGame('blue', `${theater.blueName} 全殲來犯兵力`, '所有進犯部隊均遭擊潰，完整捍衛戰區主權！');
        } else if (turn > sc.maxTurns) {
            finishGame('blue', `${theater.blueName} 堅守防衛成功`, `歷經 ${sc.maxTurns} 回合高強度海空、水雷與飽和飛彈激戰，紅方攻勢徹底衰竭！`);
        }
    }

    function finishGame(winner, title, desc) {
        gameOver = true;
        stopAiLoop();
        elVictory.classList.remove('hidden');

        const blueKeys = countKeyFacilities('blue');
        let score = (winner === 'blue' ? 50 : 14) + Math.min(24, stats.redShipsLost * 8) +
                    Math.min(16, blueKeys * 2) + Math.min(12, Math.round(stats.interceptedMissiles / 3)) - Math.min(25, stats.blueLost * 3);
        let grade = 'D', gradeNote = '防線遭重創，指揮與補給樞紐失守。';
        if (score >= 82) { grade = 'A'; gradeNote = '優於 CSIS 基準：兩棲艦團遭重創，完整保全核心防線！'; }
        else if (score >= 64) { grade = 'B'; gradeNote = '達成戰略拒止：頂住飽和彈道打擊並阻斷敵軍登陸補給。'; }
        else if (score >= 42) { grade = 'C'; gradeNote = '慘勝／僵持：成功拖延攻勢，但港埠、電網與空軍損耗沉重。'; }

        document.getElementById('victory-badge').textContent = `${winner === 'blue' ? '🔵 藍方勝' : '🔴 紅方勝'}｜CSIS 評級：${grade} 級`;
        document.getElementById('victory-title').textContent = title;
        document.getElementById('victory-desc').textContent = `${desc}（${gradeNote}）`;
        document.getElementById('victory-stats').innerHTML = `
            <div class="vs-box">國軍 / 美日盟軍損失<strong style="color:var(--blue)">${stats.blueLost} / ${stats.alliedLost}</strong></div>
            <div class="vs-box">紅方損失 / 擊沉艦艇<strong style="color:var(--red)">${stats.redLost} / ${stats.redShipsLost}</strong></div>
            <div class="vs-box">發射飛彈 / 攔截枚數<strong style="color:var(--yellow)">${stats.missilesFired} / ${stats.interceptedMissiles}</strong></div>
            <div class="vs-box">水雷命中 / 核升級值<strong style="color:var(--green)">${stats.mineHits} 次 / ${ops.nuclearEscalation}%</strong></div>
        `;
        addLog(`🏁 推演結束（評級 ${grade}）：${title}`, 'warn');
    }

    // === Tactical AI (Sortie Fuel, VLS Port Return, Mine Sweep, EW & ROE Aware) ===
    function isHumanTurn() {
        if (activeFaction === 'allied') return false;
        if (gameMode === 'hotseat') return true;
        if (gameMode === 'ai-vs-ai') return false;
        return (gameMode === 'human-blue' && activeFaction === 'blue') ||
               (gameMode === 'human-red' && activeFaction === 'red');
    }
    function stopAiLoop() { if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; } }
    function maybeRunAi() {
        stopAiLoop();
        if (gameOver || isHumanTurn() || autoPaused) return;
        aiTimer = setTimeout(() => {
            runAiTurn(activeFaction);
            if (!gameOver) aiTimer = setTimeout(endTurn, 480);
        }, 420);
    }

    function runAiTurn(faction) {
        // 0) AI 戰區電子戰／衛星備援決策
        if (faction === 'red' && ops.ewCooldown.red === 0 && cp.red >= 50 && ops.cableIntegrity > 45) {
            cp.red -= 35;
            ops.cableIntegrity = Math.max(20, ops.cableIntegrity - 22);
            ops.ewSuppressed.blue = 2;
            ops.ewCooldown.red = 3;
            addLog(`📡 【紅方 AI 發動網電壓制與海纜切斷！】藍方海纜降至 ${ops.cableIntegrity}%！`, 'red');
        } else if (faction === 'blue' && ops.ewCooldown.blue === 0 && cp.blue >= 35 && (ops.ewSuppressed.blue > 0 || ops.cableIntegrity < 65)) {
            cp.blue -= 25;
            ops.cableIntegrity = Math.min(100, ops.cableIntegrity + 22);
            ops.ewSuppressed.blue = 0;
            ops.starlinkTurns = 2;
            ops.ewCooldown.blue = 3;
            addLog(`🛰️ 【藍方 AI 啟動低軌衛星備援！】恢復通訊並反干擾紅方反艦彈道 ISR 標定！`, 'blue');
        }

        // 1) 部署增援兵力
        const spots = [];
        for (let r = 0; r < theater.rows; r++)
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                if (t.facility && t.owner === faction && !t.unit && (t.integrity ?? 100) >= 35 && FACILITIES[t.facility].canBuild.length > 0) spots.push(t);
            }
        if (spots.length > 0 && cp[faction] >= 45) {
            const spot = spots[Math.floor(Math.random() * spots.length)];
            const domains = FACILITIES[spot.facility].canBuild;
            const choices = Object.values(theater.units).filter(u => u.faction === faction && domains.includes(u.domain) && u.cost <= cp[faction]);
            if (choices.length > 0) {
                const pick = choices[Math.floor(Math.random() * choices.length)];
                cp[faction] -= pick.cost;
                spawnUnit(map, spot.q, spot.r, pick.id);
                addLog(`${factionEmoji(faction)} ${faction === 'allied' ? '美日聯軍 AI' : 'AI'} 於「${spot.regionName}」增援部署 ${pick.short}`, faction);
            }
        }

        // 2) 逐一操作部隊
        const units = [];
        for (let r = 0; r < theater.rows; r++)
            for (let q = 0; q < theater.cols; q++)
                if (map[r][q].unit && map[r][q].unit.faction === faction) units.push(map[r][q]);

        const domainOrder = { missile: 0, air: 1, sea: 2, land: 3 };
        units.sort((a, b) => domainOrder[theater.units[a.unit.id].domain] - domainOrder[theater.units[b.unit.id].domain]);

        for (const tile of units) {
            if (gameOver || !tile.unit || tile.unit.faction !== faction) continue;
            const u = tile.unit;
            const tpl = theater.units[u.id];

            // (a) 空軍低油料自動 RTB 返場加油！
            if (tpl.domain === 'air' && u.fuel <= 1 && !isWorkingAirfield(tile, faction)) {
                const base = findNearestAirfield(tile, faction, true);
                if (base && hexDistance(tile.q, tile.r, base.q, base.r) <= tpl.move * 2) {
                    base.unit = u; tile.unit = null;
                    u.fuel = u.fuelMax; u.moved = true; u.attacked = true;
                    for (const wid of tpl.weapons) u.weaponAmmo[wid] = W.get(wid).ammoDefault;
                    u.interceptors = u.interceptorsMax;
                    addLog(`${factionEmoji(faction)} ${tpl.short} 低油料返航「${base.regionName}」整補！`, faction);
                    continue;
                }
            }

            // (b) 驅逐艦遇到前方水雷區先掃雷開道！
            if (tpl.canSweepMines && sweepAdjacentMines(tile, faction)) continue;

            // (c) 藍方 USV / 快艦在紅灘外自動補雷
            if (tpl.canLayMines && faction === 'blue' && tile.country === 'sea' && !tile.mined && cp.blue >= 45 && Math.random() < 0.35) {
                cp.blue -= 20;
                tile.mined = { owner: 'blue', density: 2 };
                u.attacked = true;
                addLog(`🔵 ${tpl.short} 於「${tile.regionName}」秘密布放智慧水雷區！`, 'blue');
                continue;
            }

            // (d) 彈藥耗盡處理（非 VLS 艦可直接整補；VLS 艦航向軍港！）
            const totalAmmo = tpl.weapons.reduce((s, wid) => s + getUnitWeaponAmmo(u, wid), 0);
            if (totalAmmo <= 0) {
                if (!tpl.portReloadOnly && cp[faction] >= 25) {
                    cp[faction] -= 18;
                    for (const wid of tpl.weapons) u.weaponAmmo[wid] = W.get(wid).ammoDefault;
                    u.interceptors = u.interceptorsMax;
                    u.supply = 100;
                    continue;
                } else if (tpl.portReloadOnly && isNearFriendlyPort(tile, faction) && cp[faction] >= 20) {
                    cp[faction] -= 18;
                    for (const wid of tpl.weapons) u.weaponAmmo[wid] = W.get(wid).ammoDefault;
                    u.interceptors = u.interceptorsMax;
                    addLog(`${factionEmoji(faction)} ${tpl.short} 於港內完成 VLS 重裝填！`, faction);
                    continue;
                }
            }

            // (e) 評估最佳打擊目標（含核升級避讓與日本第5條風險權衡）
            let bestTarget = null, bestWeapon = null, bestScore = -999;
            for (let wi = 0; wi < tpl.weapons.length; wi++) {
                const weap = W.get(tpl.weapons[wi]);
                if (getUnitWeaponAmmo(u, weap.id) <= 0 && weap.rangeKm > theater.hexWidthKm * 1.6) continue;
                for (let r = 0; r < theater.rows; r++) {
                    for (let q = 0; q < theater.cols; q++) {
                        const dt = map[r][q];
                        if (!canWeaponEngageTile(tile, dt, weap)) continue;
                        const res = calcCombat(tile, dt, weap, false);
                        let score = res.dmg + res.facDmg * 0.72 - res.counterDmg * 0.65;
                        if (dt.unit && dt.unit.hp <= res.dmg) score += 45;
                        if (dt.unit && theater.units[dt.unit.id].isAmphib && isFriendly(faction, 'blue')) score += 42;
                        if (dt.unit && theater.units[dt.unit.id].isCarrier && faction === 'red') score += 48;
                        if (dt.unit && theater.units[dt.unit.id].domain === 'air' && tpl.domain === 'missile') score += 26;
                        if (dt.facility === 'radar_long' && (dt.integrity ?? 100) >= 40) score += 28;
                        if (dt.facility === 'bridge' && isFriendly(faction, 'blue') && (dt.integrity ?? 100) >= 35) score += 32;
                        // 避讓過度核升級（除非核風險還低）
                        if (res.nukeDelta > 0 && ops.nuclearEscalation + res.nukeDelta >= 75) score -= 40;
                        // 紅方前期若不想輕易激怒日本第5條，略微降低打日本優先度（但高價值目標仍會打）
                        if (faction === 'red' && ops.japanROE === 'base_only' && dt.country === 'jp' && turn <= 2) score -= 18;
                        if (score > bestScore) {
                            bestScore = score; bestTarget = dt; bestWeapon = weap; u.selectedWeaponIdx = wi;
                        }
                    }
                }
            }

            if (bestTarget && bestWeapon && bestScore > 8) {
                executeAttack(tile, bestTarget, bestWeapon);
                continue;
            }

            // (f) 機動推進（VLS 耗盡艦艇自動返港；兩棲旅朝紅灘航渡）
            if (tpl.domain === 'missile' && tpl.move <= 2) continue;
            computeReachable(tile);
            if (reachableSet.size > 0) {
                let gq, gr;
                if (tpl.portReloadOnly && (totalAmmo <= 0 || u.interceptors <= 4)) {
                    const port = findNearestPort(tile, faction);
                    if (port) { gq = port.q; gr = port.r; }
                }
                if (gq === undefined) {
                    const goalPos = theater.geo.projection.latLonToHex(theater.hqCoords.lat, theater.hqCoords.lon);
                    gq = goalPos.q; gr = goalPos.r;
                    let bestGoalD = 9999;
                    for (let r = 0; r < theater.rows; r++) {
                        for (let q = 0; q < theater.cols; q++) {
                            const kt = map[r][q];
                            let isGoal = false;
                            if (faction === 'red') {
                                if (tpl.canEmbark && tile.country !== 'tw') {
                                    isGoal = (kt.country === 'tw' && (kt.terrain === 'red_beach' || kt.facility === 'port') && kt.control !== 'red');
                                } else {
                                    isGoal = (kt.facility && FACILITIES[kt.facility].isKey && isHostile(kt.owner, 'red'));
                                }
                            } else {
                                isGoal = (kt.unit && isHostile(kt.unit.faction, faction) &&
                                    (tpl.domain !== 'sea' || theater.units[kt.unit.id].domain === 'sea'));
                            }
                            if (isGoal) {
                                const dd = hexDistance(tile.q, tile.r, q, r);
                                if (dd < bestGoalD) { bestGoalD = dd; gq = q; gr = r; }
                            }
                        }
                    }
                }

                let bestMove = null, bestDist = hexDistance(tile.q, tile.r, gq, gr);
                for (const k of reachableSet) {
                    const [mq, mr] = k.split(',').map(Number);
                    const cand = getTile(mq, mr);
                    // AI 盡量避開已知敵方水雷區（除非別無選擇）
                    const mineAvoid = (cand.mined && isHostile(cand.mined.owner, faction) && (tpl.domain === 'sea' || tpl.canEmbark)) ? 3 : 0;
                    const d = hexDistance(mq, mr, gq, gr) + mineAvoid;
                    const captureBonus = (cand.facility && isHostile(cand.owner, faction) && tpl.canCapture) ? -1 : 0;
                    if (d + captureBonus < bestDist) {
                        bestDist = d + captureBonus;
                        bestMove = cand;
                    }
                }
                if (bestMove) {
                    executeMove(tile, bestMove);
                    if (bestMove.unit && !bestMove.unit.attacked) {
                        const w0 = getActiveWeapon(bestMove.unit);
                        for (let r = 0; r < theater.rows; r++) {
                            let fired = false;
                            for (let q = 0; q < theater.cols; q++) {
                                if (canWeaponEngageTile(bestMove, map[r][q], w0)) {
                                    executeAttack(bestMove, map[r][q], w0);
                                    fired = true; break;
                                }
                            }
                            if (fired) break;
                        }
                    }
                }
            }
        }
        reachableSet.clear(); attackableSet.clear(); render();
    }

    // === HUD & Inspector ===
    function updateHUD() {
        elTurn.textContent = turn;
        elDay.textContent = theater.id === 'taiwan' ? `(D+${Math.round((turn - 1) * 3)})` : `(W+${turn})`;
        elActivePill.className = `stat-pill faction-pill ${activeFaction}`;
        elActiveFaction.textContent = `${factionName(activeFaction)} 行動`;
        elBlueCp.textContent = cp.blue;
        elRedCp.textContent = cp.red;
        elAmmo.textContent = strategicAmmo.blue ?? 0;
        elPoints.textContent = `${countKeyFacilities('blue')} / ${countKeyFacilities('red')}`;

        if (elAlliedPill && elAlliedStatus) {
            if (theater.hasAlliedAi) {
                elAlliedPill.classList.remove('hidden');
                const sc = theater.scenarios[scenarioKey];
                const aUnits = countUnitsByFaction('allied');
                if (sc.usArrivalTurn >= 99 && aUnits === 0) {
                    elAlliedStatus.textContent = '未介入';
                    elAlliedStatus.style.color = '#94a3b8';
                } else if (!arrived) {
                    elAlliedStatus.textContent = `待命(第${sc.usArrivalTurn}回)`;
                    elAlliedStatus.style.color = '#fbbf24';
                } else {
                    elAlliedStatus.textContent = `${aUnits}單位·第${alliedWaveCount}波`;
                    elAlliedStatus.style.color = '#2dd4bf';
                }
            } else {
                elAlliedPill.classList.add('hidden');
            }
        }

        if (theater.id === 'taiwan') {
            const ships = countRedAmphibShips();
            const port = hasRedWorkingTaiwanPort();
            const blockedW = R.WEATHERS[ops.weather].blocksAmphib;
            elSealift.textContent = blockedW ? '🌀 颱風暫停兩棲登陸' :
                (port ? '⚓ 紅軍已奪臺灣港' : (ships > 0 ? `🚢 紅兩棲/滾裝: ${ships}｜攔截 ${stats.interceptedMissiles}枚` : '🚫 紅兩棲斷鏈'));
            elSealift.style.color = blockedW ? '#38bdf8' : ((port || ships > 0) ? '#fbbf24' : '#4ade80');
        } else {
            const bridge = isKerchBridgeIntact();
            elSealift.textContent = `${bridge ? '🌉 刻赤橋通暢' : '💥 刻赤橋癱瘓'}｜🛡 攔截 ${stats.interceptedMissiles}枚`;
            elSealift.style.color = bridge ? '#fbbf24' : '#4ade80';
        }

        // v3.0 Ops Strip
        if (elWeather) {
            const wt = R.WEATHERS[ops.weather];
            const nw = R.WEATHERS[ops.nextWeather];
            elWeather.textContent = `${wt.icon} ${wt.short} (預報:${nw.icon}${nw.short})`;
            elWeather.title = wt.desc;
        }
        if (elCable) {
            const st = ops.starlinkTurns > 0 ? ' · 🛰️星鏈在線' : (ops.ewSuppressed.blue > 0 ? ' · ⚠電戰干擾' : '');
            elCable.textContent = `🔌 海纜 ${ops.cableIntegrity}%${st}`;
            elCable.style.color = ops.starlinkTurns > 0 ? '#38bdf8' : (ops.cableIntegrity < 50 ? '#f87171' : '#4ade80');
        }
        if (elJapanRoe && elJapanRoePill) {
            if (theater.hasAlliedAi) {
                elJapanRoePill.classList.remove('hidden');
                const meta = R.JAPAN_ROE_META[ops.japanROE];
                elJapanRoe.textContent = meta.label;
                elJapanRoe.style.color = meta.color;
                elJapanRoePill.title = meta.desc;
            } else {
                elJapanRoePill.classList.add('hidden');
            }
        }
        if (elNuclear) {
            elNuclear.textContent = `☢️ 核危機 ${ops.nuclearEscalation}%`;
            elNuclear.style.color = ops.nuclearEscalation >= 60 ? '#f87171' : (ops.nuclearEscalation >= 30 ? '#fbbf24' : '#94a3b8');
        }
        if (elBtnEwAction) {
            const canAct = isHumanTurn() && !gameOver;
            if (activeFaction === 'red') {
                const cd = ops.ewCooldown.red;
                elBtnEwAction.textContent = cd > 0 ? `📡 電戰冷卻 (${cd}回)` : `📡 電戰/切海纜 (35CP)`;
                elBtnEwAction.disabled = !canAct || cd > 0 || cp.red < 35;
            } else {
                const cd = ops.ewCooldown.blue;
                elBtnEwAction.textContent = cd > 0 ? `🛰️ 星鏈冷卻 (${cd}回)` : `🛰️ 星鏈備援/反電戰 (25CP)`;
                elBtnEwAction.disabled = !canAct || cd > 0 || cp.blue < 25;
            }
        }

        elBtnEndTurn.disabled = !isHumanTurn() || gameOver;
    }

    function updateScaleBar() {
        const pxPerKm = (HEX_SIZE * SQRT3 * cam.zoom) / theater.hexWidthKm;
        const niceSteps = [25, 50, 100, 150, 200, 300, 500, 800, 1000];
        let pickedKm = 150;
        for (const km of niceSteps) {
            const px = km * pxPerKm;
            if (px >= 52 && px <= 135) { pickedKm = km; break; }
        }
        const barPx = Math.max(44, Math.min(140, Math.round(pickedKm * pxPerKm)));
        elScaleLine.style.width = `${barPx}px`;
        elScaleLabel.textContent = `${pickedKm} km (1格=${theater.hexWidthKm}km)`;
    }

    function updateGeoReadout(tile) {
        if (!tile) return;
        const ter = TERRAINS[tile.terrain];
        const ctrlStr = tile.control === 'blue' ? '🔵 國軍控制' :
                        tile.control === 'allied' ? '🟢 美日盟軍AI' :
                        tile.control === 'red' ? '🔴 紅方控制' :
                        tile.control === 'neutral' ? '⚪ 中立區' : '🌊 海域';
        const mineStr = tile.mined ? ` ｜ 💣 水雷區(密度${tile.mined.density})` : '';
        let distNote = '';
        if (selectedHex) {
            const st = getTile(selectedHex.q, selectedHex.r);
            if (st && st !== tile) distNote = ` ｜ 距選取格 ${distKmBetween(st, tile)} km`;
        }
        elGeoReadout.textContent = `${tile.lat.toFixed(2)}°N, ${tile.lon.toFixed(2)}°E ｜ ${tile.regionName} ｜ ${ter.name} (防${ter.def >= 0 ? '+' : ''}${ter.def}) ｜ ${ctrlStr}${mineStr}${distNote}`;
    }

    function updateInspector() {
        if (!selectedHex) {
            elInspCoord.textContent = '';
            elInspector.innerHTML = `<p class="muted">點擊地圖六邊形檢視經緯度、水雷區、設施完整度與部隊多武器掛載。<br>支援逐枚反導預測、空軍 RTB 返場加油、艦艇返港重裝 VLS 與水雷布放／掃雷。</p>`;
            elBuild.innerHTML = `<p class="muted">選取己方控制且可建置之陸地／據點即可部署部隊或修建防禦工事。</p>`;
            return;
        }
        const t = getTile(selectedHex.q, selectedHex.r);
        const ter = TERRAINS[t.terrain];
        elInspCoord.textContent = `${t.lat.toFixed(2)}°N, ${t.lon.toFixed(2)}°E`;

        const ctrlBadge = t.control === 'blue' ? `<span class="geo-tag blue">🔵 國軍領土</span>` :
                          t.control === 'allied' ? `<span class="geo-tag allied">🟢 美日盟軍 AI</span>` :
                          t.control === 'red' ? `<span class="geo-tag red">🔴 紅方領土</span>` :
                          t.control === 'neutral' ? `<span class="geo-tag">⚪ 中立區</span>` :
                          `<span class="geo-tag">🌊 海域</span>`;
        const landBadge = t.terrain === 'red_beach' ? `<span class="geo-tag warn">⚓ 紅灘 (可搶灘)</span>` :
                          t.terrain === 'cliff' ? `<span class="geo-tag bad">⛔ 懸崖 (禁搶灘)</span>` :
                          t.terrain === 'mountain_peak' ? `<span class="geo-tag bad">⛰ 絕壁 (陸軍禁行)</span>` :
                          t.capturableLand ? `<span class="geo-tag ok">✓ 可佔領</span>` : '';
        const mineBadge = t.mined ? `<span class="geo-tag warn">💣 ${t.mined.owner === 'blue' ? '藍方' : '紅方'}水雷區(密度${t.mined.density})</span>` : '';

        let html = `<div class="info-card">
            <div class="info-head"><span>${t.regionName} · ${ter.name}</span><span>防禦 ${ter.def >= 0 ? '+' : ''}${ter.def}</span></div>
            <div class="tag-row">${ctrlBadge}${landBadge}${mineBadge}</div>`;

        if (t.facility) {
            const f = FACILITIES[t.facility];
            const ownLbl = t.owner === 'blue' ? '🔵 國軍' : t.owner === 'allied' ? '🟢 美日盟軍AI' : '🔴 紅方';
            const integ = t.integrity ?? 100;
            html += `<div style="margin-top:5px; color:#fde68a;">${f.icon} <strong>${f.name}</strong> <span style="float:right">${ownLbl}</span></div>
                     <div class="muted">完整度：<strong style="color:${integ >= 60 ? 'var(--green)' : integ >= 35 ? 'var(--yellow)' : 'var(--red)'}">${integ}%</strong> ${integ < 35 ? '（⛔ 跑道／設施已癱瘓！）' : ''}</div>
                     <div class="muted">${f.desc}</div>`;
            if (t.owner === activeFaction && integ < 100 && isHumanTurn() && !gameOver) {
                html += `<div class="unit-actions"><button class="btn btn-secondary" id="btn-repair" ${cp[activeFaction] < 22 ? 'disabled' : ''}>🔧 工兵搶修 (+42% / 22 CP)</button></div>`;
            }
        }
        html += `</div>`;

        if (t.unit && isUnitVisibleToPlayer(t)) {
            const u = t.unit, tpl = theater.units[u.id];
            const pct = Math.round((u.hp / tpl.maxHp) * 100);
            const iamdProf = tpl.iamd ? W.IAMD_PROFILES[tpl.iamd] : null;
            const atPort = isNearFriendlyPort(t, u.faction);
            const onBrokenRunway = tpl.domain === 'air' && t.facility && ['airbase', 'has', 'hq'].includes(t.facility) && (t.integrity ?? 100) < 35;

            html += `<div class="info-card ${u.faction}">
                <div class="info-head"><span>${tpl.icon} ${tpl.name}</span><span>${u.hp}/${tpl.maxHp} HP</span></div>
                <div class="hp-bar"><div class="hp-fill" style="width:${pct}%; background:${pct > 50 ? 'var(--green)' : pct > 25 ? 'var(--yellow)' : 'var(--red)'}"></div></div>
                <div class="muted">${tpl.role}</div>
                <div class="stat-grid">
                    <div class="stat-cell"><span>防禦/機動</span><strong>${tpl.def} / ${tpl.move}</strong></div>
                    <div class="stat-cell"><span>ISR視野</span><strong>${tpl.visionKm}km</strong></div>
                    <div class="stat-cell"><span>${u.fuelMax > 0 ? '滯空油料' : '後勤補給'}</span><strong style="color:${u.fuelMax > 0 ? (u.fuel <= 1 ? 'var(--red)' : 'var(--green)') : (u.supply >= 65 ? 'var(--green)' : 'var(--yellow)')}">${u.fuelMax > 0 ? `${u.fuel}/${u.fuelMax}回` : `${u.supply}%`}</strong></div>
                    <div class="stat-cell"><span>反導實彈</span><strong>${u.interceptorsMax > 0 ? `${u.interceptors}/${u.interceptorsMax}` : '無'}</strong></div>
                </div>
                ${iamdProf ? `<div class="muted" style="margin-top:4px; color:#86efac;">🛡 ${iamdProf.name}｜攔截圈 <strong>${iamdProf.radiusKm} km</strong>｜單波上限 ${iamdProf.maxEngage} 目標 (2攔1)</div>` : ''}
                ${tpl.portReloadOnly ? `<div class="muted" style="margin-top:3px; color:${atPort ? '#4ade80' : '#fbbf24'};">⚓ ${atPort ? '已停泊／靠港：可重裝 VLS 與魚雷' : '艦艇 VLS 禁公海整補，彈盡須返深水港重裝填'}</div>` : ''}
                ${onBrokenRunway ? `<div class="muted" style="margin-top:3px; color:#f87171; font-weight:700;">⛔ 機場跑道受損 (<35%)：本機無法起飛，請先搶修跑道！</div>` : ''}
                ${u.beachHead ? `<div class="muted" style="margin-top:3px; color:#fbbf24;">🌊 灘頭立足未穩：本回合承受額外防禦懲罰！</div>` : ''}`;

            html += `<div class="weapon-list">`;
            tpl.weapons.forEach((wid, idx) => {
                const w = W.get(wid);
                const cat = W.CATEGORIES[w.category] || { label: w.category, color: '#64748b' };
                const active = idx === (u.selectedWeaponIdx || 0);
                const left = getUnitWeaponAmmo(u, wid);
                const rangeStr = w.minRangeKm > 0 ? `${w.minRangeKm}–${w.rangeKm} km` : `${w.rangeKm} km`;
                html += `<div class="weapon-item ${active ? 'active' : ''}" data-weapon-idx="${idx}">
                    <div class="weapon-head">
                        <span>${active ? '▶ ' : ''}${w.name}</span>
                        <span class="w-cat" style="background:${cat.color}">${cat.label}</span>
                    </div>
                    <div class="weapon-specs">
                        <span>射程：<strong>${rangeStr}</strong></span>
                        <span>齊射：<strong>${w.salvoSize || 1} 枚/波</strong></span>
                        <span>剩餘：<strong style="color:${left > 0 ? '#4ade80' : '#f87171'}">${left}/${w.ammoDefault}波</strong></span>
                    </div>
                    <div class="weapon-desc">${w.desc}</div>
                </div>`;
            });
            html += `</div>`;

            if (u.faction === 'allied') {
                html += `<div class="muted" style="margin-top:6px; color:#5eead4; font-weight:600;">🤝 美日聯防 AI 自主指揮（共享 ISR 視野與 IAMD 反導攔截）</div>`;
            } else if (u.faction === activeFaction && isHumanTurn() && !gameOver) {
                const canReload = !tpl.portReloadOnly || atPort;
                const hasAdjMine = tpl.canSweepMines && [t, ...getNeighbors(t.q, t.r)].some(nb => nb.mined && isHostile(nb.mined.owner, activeFaction));
                html += `<div class="unit-actions">
                    <button class="btn btn-secondary" id="btn-fortify" ${u.attacked ? 'disabled' : ''}>🛡 工事 (+6防)</button>
                    <button class="btn btn-secondary" id="btn-resupply" ${(!canReload || cp[activeFaction] < 18) ? 'disabled' : ''} title="${canReload ? '重裝彈藥與反導彈庫' : '艦艇VLS須返港才能重裝填'}">${tpl.portReloadOnly ? '⚓ 港內重裝 (18)' : '📦 整補 (18)'}</button>
                </div>`;
                if (tpl.domain === 'air' && !isWorkingAirfield(t, activeFaction)) {
                    html += `<div class="unit-actions"><button class="btn btn-amber" id="btn-rtb" ${u.moved ? 'disabled' : ''}>🛫 返航歸建補油掛彈 (RTB)</button></div>`;
                }
                if (tpl.canLayMines && t.country === 'sea') {
                    html += `<div class="unit-actions"><button class="btn btn-amber" id="btn-lay-mine" ${(u.attacked || cp[activeFaction] < 20) ? 'disabled' : ''}>💣 此格布放智慧水雷 (20 CP)</button></div>`;
                }
                if (hasAdjMine) {
                    html += `<div class="unit-actions"><button class="btn btn-primary" id="btn-sweep-mine" ${u.attacked ? 'disabled' : ''}>🧹 清除鄰近敵方水雷區</button></div>`;
                }
            }
            html += `</div>`;
        } else if (t.unit) {
            html += `<div class="info-card"><p class="muted">🌫 戰爭迷霧：超出目前海象與雷達 ISR 視野</p></div>`;
        }

        elInspector.innerHTML = html;

        elInspector.querySelectorAll('.weapon-item').forEach(el => {
            el.onclick = () => {
                if (!t.unit) return;
                t.unit.selectedWeaponIdx = Number(el.dataset.weaponIdx);
                if (t.unit.faction === activeFaction && isHumanTurn() && !gameOver) computeAttackable(t);
                updateInspector(); render();
            };
        });
        const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };
        bind('btn-repair', repairSelectedFacility);
        bind('btn-fortify', () => {
            t.unit.fortified = true; t.unit.moved = true; t.unit.attacked = true;
            spawnPopup(t.q, t.r, '構築工事', '#38bdf8');
            reachableSet.clear(); attackableSet.clear(); updateInspector(); render();
        });
        bind('btn-resupply', resupplySelectedUnit);
        bind('btn-rtb', rtbSelectedAirUnit);
        bind('btn-lay-mine', layMineOnSelected);
        bind('btn-sweep-mine', () => {
            if (sweepAdjacentMines(t, activeFaction)) {
                reachableSet.clear(); attackableSet.clear(); updateHUD(); updateInspector(); render();
            }
        });

        // Build & Deploy Panel
        let bHtml = '';
        if (isHumanTurn() && !gameOver) {
            if (t.facility && t.owner === activeFaction && !t.unit && (t.integrity ?? 100) >= 35) {
                const domains = FACILITIES[t.facility].canBuild;
                const units = Object.values(theater.units).filter(u => u.faction === activeFaction && domains.includes(u.domain));
                for (const u of units) {
                    const dis = cp[activeFaction] < u.cost ? 'disabled' : '';
                    const wNames = u.weapons.map(id => W.get(id).short).join(' / ');
                    bHtml += `<div class="build-item"><div class="meta"><strong>${u.icon} ${u.name}</strong><small>武裝：${wNames}</small></div>
                        <button data-deploy="${u.id}" ${dis}>${u.cost} CP</button></div>`;
                }
            }
            if (!t.facility && t.control === activeFaction && TERRAINS[t.terrain].canBuild) {
                const buildList = t.terrain === 'red_beach'
                    ? ['coastal_fort', 'sam_battery', 'radar', 'missile_site']
                    : ['has', 'sam_battery', 'missile_site', 'radar', 'radar_long', 'power_grid'];
                for (const fid of buildList) {
                    const f = FACILITIES[fid];
                    const dis = cp[activeFaction] < f.cost ? 'disabled' : '';
                    bHtml += `<div class="build-item"><div class="meta"><strong>${f.icon} ${f.name}</strong><small>${f.desc}</small></div>
                        <button data-build="${fid}" ${dis}>${f.cost} CP</button></div>`;
                }
            }
        }
        elBuild.innerHTML = bHtml || `<p class="muted">${t.control !== activeFaction ? '僅能於己方控制且合適地形之領土建置設施，或於完好己方據點部署兵力。' : '此格目前無法新建設施或部署兵力。'}</p>`;
        elBuild.querySelectorAll('button[data-build]').forEach(btn => btn.onclick = () => buildFacilityOnSelected(btn.dataset.build));
        elBuild.querySelectorAll('button[data-deploy]').forEach(btn => btn.onclick = () => deployUnitOnSelected(btn.dataset.deploy));
    }

    function addLog(text, cls = '') {
        const div = document.createElement('div');
        div.className = `log-entry ${cls}`;
        div.textContent = text;
        elLog.prepend(div);
    }

    // === Canvas Rendering ===
    function drawHexPath(cx, cy, size) {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const ang = (Math.PI / 180) * (60 * i - 30);
            const x = cx + size * Math.cos(ang), y = cy + size * Math.sin(ang);
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
    }
    function roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }

    function drawLatLonGrid(w, h) {
        const proj = theater.geo.projection;
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.11)';
        ctx.lineWidth = 1;
        ctx.font = '10px monospace';
        ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
        const minLon = Math.floor(proj.originLon), maxLon = Math.ceil(proj.originLon + 16);
        const maxLat = Math.ceil(proj.originLat), minLat = Math.floor(proj.originLat - 12);
        for (let lon = minLon; lon <= maxLon; lon += 2) {
            const p1 = worldToScreen(...Object.values(proj.latLonToWorld(maxLat, lon, HEX_SIZE)));
            const p2 = worldToScreen(...Object.values(proj.latLonToWorld(minLat, lon, HEX_SIZE)));
            if (p1.x >= -20 && p1.x <= w + 20) {
                ctx.beginPath(); ctx.moveTo(p1.x, 0); ctx.lineTo(p2.x, h); ctx.stroke();
                ctx.fillText(`${lon}°E`, p1.x + 3, h - 68);
            }
        }
        for (let lat = minLat; lat <= maxLat; lat += 2) {
            const p1 = worldToScreen(...Object.values(proj.latLonToWorld(lat, minLon, HEX_SIZE)));
            const p2 = worldToScreen(...Object.values(proj.latLonToWorld(lat, maxLon, HEX_SIZE)));
            if (p1.y >= -20 && p1.y <= h + 20) {
                ctx.beginPath(); ctx.moveTo(0, p1.y); ctx.lineTo(w, p2.y); ctx.stroke();
                ctx.fillText(`${lat}°N`, 54, p1.y - 3);
            }
        }
        ctx.restore();
    }

    function drawVectorGeoOverlay() {
        const proj = theater.geo.projection;
        const polys = theater.geo.polygons;
        const lines = theater.geo.lines;
        const strokePoly = (pts, strokeStyle, lineWidth, fillStyle = null) => {
            if (!pts || pts.length < 2) return;
            ctx.beginPath();
            pts.forEach(([lon, lat], i) => {
                const wp = proj.latLonToWorld(lat, lon, HEX_SIZE);
                const sp = worldToScreen(wp.x, wp.y);
                if (i === 0) ctx.moveTo(sp.x, sp.y); else ctx.lineTo(sp.x, sp.y);
            });
            ctx.closePath();
            if (fillStyle) { ctx.fillStyle = fillStyle; ctx.fill(); }
            if (strokeStyle) { ctx.strokeStyle = strokeStyle; ctx.lineWidth = lineWidth; ctx.stroke(); }
        };
        const strokeLine = (pts, strokeStyle, lineWidth, dash = []) => {
            if (!pts || pts.length < 2) return;
            ctx.save(); ctx.setLineDash(dash);
            ctx.beginPath();
            pts.forEach(([lon, lat], i) => {
                const wp = proj.latLonToWorld(lat, lon, HEX_SIZE);
                const sp = worldToScreen(wp.x, wp.y);
                if (i === 0) ctx.moveTo(sp.x, sp.y); else ctx.lineTo(sp.x, sp.y);
            });
            ctx.strokeStyle = strokeStyle; ctx.lineWidth = lineWidth; ctx.stroke();
            ctx.restore();
        };

        ctx.save();
        if (theater.id === 'taiwan') {
            strokePoly(polys.chinaMainland, 'rgba(248, 113, 113, 0.55)', 1.5);
            strokePoly(polys.taiwanMain, 'rgba(56, 189, 248, 0.85)', 2.0);
            strokePoly(polys.taiwanHighPeaks, 'rgba(226, 232, 240, 0.45)', 1.2, 'rgba(15, 23, 42, 0.25)');
            strokePoly(polys.penghu, 'rgba(56, 189, 248, 0.7)', 1.2);
            strokePoly(polys.kinmen, 'rgba(56, 189, 248, 0.7)', 1.2);
            strokePoly(polys.matsu, 'rgba(56, 189, 248, 0.7)', 1.2);
            strokePoly(polys.pingtan, 'rgba(248, 113, 113, 0.65)', 1.2);
            const jpCol = ops.japanROE === 'neutral' ? 'rgba(148,163,184,0.65)' : 'rgba(45,212,191,0.8)';
            strokePoly(polys.yonaguni, jpCol, 1.2);
            strokePoly(polys.ishigaki, jpCol, 1.3);
            strokePoly(polys.miyako, jpCol, 1.3);
            strokePoly(polys.okinawa, jpCol, 1.6);
            strokeLine(lines.medianLine, 'rgba(251, 191, 36, 0.55)', 1.6, [7, 5]);
            strokeLine(lines.firstIslandChain, 'rgba(56, 189, 248, 0.28)', 1.4, [4, 6]);
            strokeLine(lines.tamsuiRiver, 'rgba(96, 165, 250, 0.7)', 1.5);
            strokeLine(lines.zhuoshuiRiver, 'rgba(96, 165, 250, 0.65)', 1.5);
            strokeLine(lines.gaopingRiver, 'rgba(96, 165, 250, 0.65)', 1.5);
        } else {
            strokePoly(polys.crimea, 'rgba(248, 113, 113, 0.65)', 1.6);
            strokePoly(polys.belarus, 'rgba(248, 113, 113, 0.35)', 1.3);
            strokePoly(polys.russia, 'rgba(248, 113, 113, 0.45)', 1.4);
            strokeLine(lines.dniproRiver, 'rgba(56, 189, 248, 0.78)', 2.4);
            strokeLine(lines.frontline2026, 'rgba(251, 191, 36, 0.50)', 1.6, [6, 5]);
        }
        ctx.restore();
    }

    function drawRangeCircle(tile, km, color, label, dashed = [7, 5], fillAlpha = 0) {
        if (!km || km <= 0) return;
        const proj = theater.geo.projection;
        const w = hexToWorld(tile.q, tile.r);
        const scr = worldToScreen(w.x, w.y);
        const radPx = proj.kmToWorldRadius(km, HEX_SIZE) * cam.zoom;
        ctx.save();
        ctx.beginPath(); ctx.arc(scr.x, scr.y, radPx, 0, Math.PI * 2);
        if (fillAlpha > 0) { ctx.fillStyle = color.replace('1)', `${fillAlpha})`); ctx.fill(); }
        ctx.setLineDash(dashed); ctx.strokeStyle = color; ctx.lineWidth = 1.7; ctx.stroke();
        if (label) {
            ctx.setLineDash([]);
            ctx.font = 'bold 10px "Microsoft JhengHei", sans-serif';
            ctx.textAlign = 'center';
            const ly = scr.y - radPx - 5;
            ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillText(label, scr.x + 1, ly + 1);
            ctx.fillStyle = color; ctx.fillText(label, scr.x, ly);
        }
        ctx.restore();
    }

    function drawAnimations() {
        for (let i = animations.length - 1; i >= 0; i--) {
            const a = animations[i];
            if (a.type === 'impact') {
                if (a.delay > 0) { a.delay--; continue; }
                a.t++;
                if (a.t >= a.maxT) { animations.splice(i, 1); continue; }
                const p = a.t / a.maxT;
                const sp = worldToScreen(a.x, a.y);
                ctx.save();
                ctx.beginPath(); ctx.arc(sp.x, sp.y, (8 + p * 26) * cam.zoom, 0, Math.PI * 2);
                ctx.strokeStyle = a.color; ctx.globalAlpha = 1 - p;
                ctx.lineWidth = 3 * (1 - p) + 1; ctx.stroke();
                ctx.restore();
                continue;
            }
            a.t++;
            if (a.t >= a.maxT) { animations.splice(i, 1); continue; }
            const p = a.t / a.maxT;
            const p0 = worldToScreen(a.sx, a.sy), p1 = worldToScreen(a.ex, a.ey);
            const distPx = Math.hypot(p1.x - p0.x, p1.y - p0.y);
            const mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2;
            const arcLift = a.type === 'intercept' ? Math.min(45, distPx * 0.25) :
                            a.trajectory === 'ballistic_high' ? Math.min(220, distPx * 0.45) :
                            a.trajectory === 'ballistic_mid' ? Math.min(110, distPx * 0.28) :
                            a.trajectory === 'hypersonic_glide' ? Math.min(65, distPx * 0.16) :
                            a.trajectory === 'cruise_low' ? 22 : 12;
            const samplePos = (tVal) => {
                const inv = 1 - tVal;
                let x = inv * inv * p0.x + 2 * inv * tVal * mx + tVal * tVal * p1.x;
                let y = inv * inv * p0.y + 2 * inv * tVal * (my - arcLift) + tVal * tVal * p1.y;
                if (a.trajectory === 'hypersonic_glide') y += Math.sin(tVal * Math.PI * 4) * 8 * cam.zoom;
                else if (a.trajectory === 'cruise_low') y += Math.sin(tVal * Math.PI * 2) * 14 * cam.zoom;
                return { x, y };
            };
            const head = samplePos(p), tailStart = Math.max(0, p - 0.34);
            ctx.save();
            ctx.beginPath();
            for (let s = 0; s <= 12; s++) {
                const pt = samplePos(tailStart + (p - tailStart) * (s / 12));
                if (s === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
            }
            ctx.strokeStyle = a.color; ctx.lineWidth = a.type === 'intercept' ? 2.2 : 3.0;
            ctx.shadowColor = a.color; ctx.shadowBlur = 10; ctx.stroke();
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(head.x, head.y, a.type === 'intercept' ? 3 : 4, 0, Math.PI * 2); ctx.fill();
            if (a.label && a.type === 'projectile') {
                ctx.shadowBlur = 0; ctx.font = 'bold 10px sans-serif'; ctx.fillStyle = '#fde68a';
                ctx.fillText(a.label, head.x + 7, head.y - 6);
            }
            ctx.restore();
        }
    }

    function render() {
        const dpr = window.devicePixelRatio || 1;
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
            canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        updateScaleBar();
        const sSize = HEX_SIZE * cam.zoom;

        // 1. Hex Grid
        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                const world = hexToWorld(q, r);
                const scr = worldToScreen(world.x, world.y);
                if (scr.x < -sSize * 2 || scr.x > w + sSize * 2 || scr.y < -sSize * 2 || scr.y > h + sSize * 2) continue;

                const ter = TERRAINS[t.terrain];
                drawHexPath(scr.x, scr.y, sSize - 0.4);
                ctx.fillStyle = ter.color; ctx.fill();
                ctx.strokeStyle = ter.stroke; ctx.lineWidth = 0.85; ctx.stroke();

                if (overlays.control && t.country !== 'sea' && t.control) {
                    if (t.control === 'blue') { ctx.fillStyle = 'rgba(56, 189, 248, 0.08)'; ctx.fill(); }
                    else if (t.control === 'allied') { ctx.fillStyle = 'rgba(45, 212, 191, 0.11)'; ctx.fill(); }
                    else if (t.control === 'red') { ctx.fillStyle = 'rgba(248, 113, 113, 0.08)'; ctx.fill(); }
                }

                if (overlays.beaches && t.terrain === 'red_beach') {
                    drawHexPath(scr.x, scr.y, sSize - 2.2);
                    ctx.strokeStyle = 'rgba(251, 191, 36, 0.82)'; ctx.lineWidth = 1.6; ctx.stroke();
                }

                // 水雷區標記
                if (overlays.mines && t.mined) {
                    const viewer = isHumanTurn() ? activeFaction : 'blue';
                    if (!overlays.fow || isFriendly(t.mined.owner, viewer) || visibleSet.has(keyOf(q, r))) {
                        drawHexPath(scr.x, scr.y, sSize - 2.6);
                        ctx.fillStyle = 'rgba(249, 115, 22, 0.22)'; ctx.fill();
                        ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)'; ctx.lineWidth = 1.5; ctx.stroke();
                        ctx.font = `${Math.max(9, Math.round(11 * cam.zoom))}px sans-serif`;
                        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                        ctx.fillText('💣', scr.x, scr.y);
                    }
                }

                const k = keyOf(q, r);
                if (overlays.fow && !visibleSet.has(k) && gameMode !== 'ai-vs-ai') {
                    drawHexPath(scr.x, scr.y, sSize - 0.4);
                    ctx.fillStyle = 'rgba(2, 6, 16, 0.62)'; ctx.fill();
                }
                if (reachableSet.has(k)) {
                    drawHexPath(scr.x, scr.y, sSize - 2.5);
                    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)'; ctx.fill();
                    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.6; ctx.stroke();
                }
                if (attackableSet.has(k)) {
                    drawHexPath(scr.x, scr.y, sSize - 2.5);
                    ctx.fillStyle = 'rgba(248, 113, 113, 0.34)'; ctx.fill();
                    ctx.strokeStyle = '#f87171'; ctx.lineWidth = 1.9; ctx.stroke();
                }
                if (selectedHex && selectedHex.q === q && selectedHex.r === r) {
                    drawHexPath(scr.x, scr.y, sSize - 1.5);
                    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.6; ctx.stroke();
                } else if (hoverHex && hoverHex.q === q && hoverHex.r === r) {
                    drawHexPath(scr.x, scr.y, sSize - 1.5);
                    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.4; ctx.stroke();
                }
            }
        }

        // 氣象氛圍微濾鏡
        if (ops.weather === 'fog') {
            ctx.fillStyle = 'rgba(148, 163, 184, 0.08)'; ctx.fillRect(0, 0, w, h);
        } else if (ops.weather === 'typhoon') {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.24)'; ctx.fillRect(0, 0, w, h);
        }

        // 2. Vector Overlays
        drawLatLonGrid(w, h);
        drawVectorGeoOverlay();

        // 3. IAMD & Missile Range Rings
        if (overlays.iamd) {
            for (let r = 0; r < theater.rows; r++)
                for (let q = 0; q < theater.cols; q++) {
                    const t = map[r][q];
                    if (t.unit && isUnitVisibleToPlayer(t) && theater.units[t.unit.id].iamd && t.unit.interceptors > 0) {
                        const prof = W.IAMD_PROFILES[theater.units[t.unit.id].iamd];
                        const col = t.unit.faction === 'blue' ? 'rgba(56, 189, 248, 1)' :
                                    t.unit.faction === 'allied' ? 'rgba(45, 212, 191, 1)' : 'rgba(248, 113, 113, 1)';
                        drawRangeCircle(t, prof.radiusKm, col, `${theater.units[t.unit.id].short} ${prof.radiusKm}km (${t.unit.interceptors}彈)`, [4, 4], 0.05);
                    }
                }
        }
        if (overlays.ranges) {
            const viewer = isHumanTurn() ? activeFaction : 'blue';
            for (let r = 0; r < theater.rows; r++)
                for (let q = 0; q < theater.cols; q++) {
                    const t = map[r][q];
                    if (t.unit && isFriendly(t.unit.faction, viewer) && theater.units[t.unit.id].domain === 'missile') {
                        const weap = getActiveWeapon(t.unit);
                        const cat = W.CATEGORIES[weap.category] || { color: '#fbbf24' };
                        drawRangeCircle(t, weap.rangeKm, cat.color, `${weap.short} ${weap.rangeKm}km`, [8, 6], 0);
                    }
                }
        }
        if (selectedHex) {
            const st = getTile(selectedHex.q, selectedHex.r);
            if (st && st.unit && isUnitVisibleToPlayer(st)) {
                const weap = getActiveWeapon(st.unit);
                const cat = W.CATEGORIES[weap.category] || { color: '#fbbf24' };
                if (weap.rangeKm >= 70) drawRangeCircle(st, weap.rangeKm, cat.color, `${weap.short} 最大射程 ${weap.rangeKm} km`, [8, 5], 0);
                if (weap.minRangeKm > 0) drawRangeCircle(st, weap.minRangeKm, 'rgba(148, 163, 184, 0.85)', `最小射程盲區 ${weap.minRangeKm} km`, [3, 4], 0);
                const tpl = theater.units[st.unit.id];
                if (tpl.iamd && !overlays.iamd) {
                    const prof = W.IAMD_PROFILES[tpl.iamd];
                    drawRangeCircle(st, prof.radiusKm, 'rgba(74, 222, 128, 1)', `反導攔截圈 ${prof.radiusKm} km (${st.unit.interceptors}彈)`, [4, 4], 0.06);
                }
            }
        }

        // 4. Facilities & Units
        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                const world = hexToWorld(q, r);
                const scr = worldToScreen(world.x, world.y);
                if (scr.x < -sSize * 2 || scr.x > w + sSize * 2 || scr.y < -sSize * 2 || scr.y > h + sSize * 2) continue;

                if (t.facility) {
                    const f = FACILITIES[t.facility];
                    const integ = t.integrity ?? 100;
                    const fy = t.unit ? scr.y - sSize * 0.56 : scr.y;
                    const fr = Math.max(7, sSize * 0.36);
                    ctx.fillStyle = t.owner === 'blue' ? 'rgba(12, 74, 110, 0.92)' :
                                    t.owner === 'allied' ? 'rgba(15, 118, 110, 0.92)' : 'rgba(127, 29, 29, 0.92)';
                    ctx.beginPath(); ctx.arc(scr.x, fy, fr, 0, Math.PI * 2); ctx.fill();
                    ctx.strokeStyle = integ < 35 ? '#f97316' :
                                      (t.owner === 'blue' ? '#38bdf8' : t.owner === 'allied' ? '#2dd4bf' : '#f87171');
                    ctx.lineWidth = integ < 35 ? 2 : 1.3; ctx.stroke();
                    ctx.font = `${Math.max(9, Math.round(11 * cam.zoom))}px sans-serif`;
                    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                    ctx.fillText(f.icon, scr.x, fy + 0.5);
                }

                if (t.unit && isUnitVisibleToPlayer(t)) {
                    const u = t.unit, tpl = theater.units[u.id];
                    const acted = u.faction === activeFaction && u.moved && u.attacked;
                    ctx.save();
                    if (acted) ctx.globalAlpha = 0.62;
                    const bw = Math.max(22, sSize * 1.42), bh = Math.max(15, sSize * 0.96);
                    ctx.fillStyle = u.faction === 'blue' ? '#0c4a6e' : u.faction === 'allied' ? '#115e59' : '#7f1d1d';
                    ctx.strokeStyle = u.supply < 35 ? '#fb923c' :
                                      (u.faction === 'blue' ? '#38bdf8' : u.faction === 'allied' ? '#2dd4bf' : '#f87171');
                    ctx.lineWidth = 1.7;
                    roundRect(ctx, scr.x - bw / 2, scr.y - bh / 2 + 2 * cam.zoom, bw, bh, 4 * cam.zoom);
                    ctx.fill(); ctx.stroke();

                    ctx.font = `${Math.max(9, Math.round(12.5 * cam.zoom))}px sans-serif`;
                    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                    ctx.fillText(tpl.icon, scr.x, scr.y - 2 * cam.zoom);

                    if (cam.zoom >= 0.72) {
                        ctx.fillStyle = '#fff';
                        ctx.font = `bold ${Math.max(7, Math.round(7.8 * cam.zoom))}px sans-serif`;
                        ctx.fillText(tpl.short, scr.x, scr.y + bh * 0.30);
                    }

                    const curAmmo = getUnitWeaponAmmo(u, getActiveWeapon(u).id);
                    const lowFuel = tpl.domain === 'air' && u.fuel <= 1 && !isWorkingAirfield(t, u.faction);
                    if (lowFuel) {
                        ctx.fillStyle = '#f87171';
                        ctx.font = `bold ${Math.max(8, Math.round(9 * cam.zoom))}px sans-serif`;
                        ctx.fillText('⛽', scr.x + bw * 0.38, scr.y - bh * 0.3);
                    } else if (curAmmo <= 0 || u.supply < 35) {
                        ctx.fillStyle = '#fbbf24';
                        ctx.font = `bold ${Math.max(8, Math.round(9 * cam.zoom))}px sans-serif`;
                        ctx.fillText('⚠', scr.x + bw * 0.38, scr.y - bh * 0.3);
                    }

                    const pct = Math.max(0, u.hp / tpl.maxHp);
                    const barW = bw - 4;
                    ctx.fillStyle = '#0f172a';
                    ctx.fillRect(scr.x - barW / 2, scr.y + bh / 2 + 3.5 * cam.zoom, barW, Math.max(2.5, 3.2 * cam.zoom));
                    ctx.fillStyle = pct > 0.5 ? '#4ade80' : pct > 0.25 ? '#fbbf24' : '#f87171';
                    ctx.fillRect(scr.x - barW / 2, scr.y + bh / 2 + 3.5 * cam.zoom, barW * pct, Math.max(2.5, 3.2 * cam.zoom));
                    ctx.restore();
                }
            }
        }

        // 5. Labels
        const proj = theater.geo.projection;
        ctx.font = `bold ${Math.max(9, Math.round(10.5 * Math.min(1.15, cam.zoom)))}px "Microsoft JhengHei", sans-serif`;
        ctx.textAlign = 'center';
        for (const lbl of theater.labels) {
            const wp = proj.latLonToWorld(lbl.lat, lbl.lon, HEX_SIZE);
            const scr = worldToScreen(wp.x, wp.y + HEX_SIZE * 1.12);
            if (scr.x < -60 || scr.x > w + 60 || scr.y < -20 || scr.y > h + 20) continue;
            ctx.fillStyle = 'rgba(2, 6, 14, 0.88)'; ctx.fillText(lbl.text, scr.x + 1, scr.y + 1);
            ctx.fillStyle = 'rgba(241, 245, 249, 0.92)'; ctx.fillText(lbl.text, scr.x, scr.y);
        }

        // 6. Animations & Popups
        drawAnimations();
        for (let i = popups.length - 1; i >= 0; i--) {
            const p = popups[i];
            p.life--; p.y -= 0.45;
            if (p.life <= 0) { popups.splice(i, 1); continue; }
            const scr = worldToScreen(p.x, p.y);
            ctx.save();
            ctx.globalAlpha = Math.min(1, p.life / 20);
            ctx.font = `bold ${Math.max(10, Math.round(12.5 * cam.zoom))}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillStyle = '#000'; ctx.fillText(p.text, scr.x + 1, scr.y + 1);
            ctx.fillStyle = p.color; ctx.fillText(p.text, scr.x, scr.y);
            ctx.restore();
        }
    }

    // === Missile & Realism Encyclopedia Modal ===
    function renderMissileGuide() {
        const groups = [
            { title: '一、中遠程／高超音速／反艦彈道飛彈 (IRBM / HGV / MRBM / ASBM)', cats: ['IRBM', 'HGV', 'MRBM', 'ASBM'] },
            { title: '二、短程彈道與遠程火箭砲體系 (SRBM / MLRS)', cats: ['SRBM', 'MLRS'] },
            { title: '三、長程巡弋、掠海反艦與自殺無人艇／無人機 (LACM / ASCM / USV / UAV)', cats: ['LACM', 'ASCM', 'USV', 'DRONE'] }
        ];
        let html = '';
        for (const g of groups) {
            html += `<div class="spec-section-title">${g.title}</div>
                <table class="spec-table"><thead><tr>
                    <th style="width:22%">武器系統</th><th style="width:12%">體系</th>
                    <th style="width:13%">射程 (km)</th><th style="width:9%">齊射/極速</th>
                    <th style="width:16%">可攔截層級 / 突防</th><th style="width:28%">作戰特性</th>
                </tr></thead><tbody>`;
            for (const sys of Object.values(W.SYSTEMS)) {
                if (!g.cats.includes(sys.category)) continue;
                const cat = W.CATEGORIES[sys.category];
                const rangeStr = sys.minRangeKm > 0 ? `${sys.minRangeKm}–${sys.rangeKm} km` : `0–${sys.rangeKm} km`;
                const icStr = sys.interceptBy.length === 0 ? '無法防空攔截'
                    : `${sys.interceptBy.join('/').toUpperCase()} (Pk×${sys.interceptMult})`;
                html += `<tr>
                    <td><strong>${sys.name}</strong></td>
                    <td><span class="w-cat" style="background:${cat.color}">${cat.label}</span></td>
                    <td><strong>${rangeStr}</strong></td>
                    <td><strong>${sys.salvoSize}枚</strong><br>M${sys.speedMach}</td>
                    <td>${icStr}</td>
                    <td class="muted">${sys.desc}</td>
                </tr>`;
            }
            html += `</tbody></table>`;
        }

        html += `<div class="spec-section-title">四、多層次整合防空反導 (Shoot-Look-Shoot 2攔1 實彈彈庫)</div>
            <table class="spec-table"><thead><tr>
                <th>防空反導系統</th><th>攔截層級</th><th>覆蓋半徑</th><th>單發Pk / 通道上限</th><th>實彈庫存 / 重裝限制</th>
            </tr></thead><tbody>`;
        for (const prof of Object.values(W.IAMD_PROFILES)) {
            html += `<tr>
                <td><strong>${prof.name}</strong></td>
                <td>${prof.layers.join(' / ').toUpperCase()}</td>
                <td><strong>${prof.radiusKm} km</strong></td>
                <td>${Math.round(prof.singlePk * 100)}% (${prof.shotsPerTarget}攔1) / 上限 ${prof.maxEngage}目標</td>
                <td><strong>${prof.maxInterceptors} 枚</strong>${prof.vlsPortOnly ? ' (⚓須返港重裝VLS)' : ''}</td>
            </tr>`;
        }
        html += `</tbody></table>`;
        elMissileModalBody.innerHTML = html;
    }

    // === Events ===
    canvas.addEventListener('mousedown', e => {
        drag.active = true; drag.moved = false;
        drag.startX = e.clientX; drag.startY = e.clientY;
        drag.camX = cam.x; drag.camY = cam.y;
    });
    window.addEventListener('mousemove', e => {
        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
        if (drag.active) {
            const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
            if (Math.hypot(dx, dy) > 5) drag.moved = true;
            cam.x = drag.camX - dx / cam.zoom;
            cam.y = drag.camY - dy / cam.zoom;
            render(); return;
        }
        if (sx >= 0 && sy >= 0 && sx <= rect.width && sy <= rect.height) {
            const t = pickHex(sx, sy);
            if (t !== hoverHex) { hoverHex = t; updateGeoReadout(t); updateCombatPreview(t); render(); }
        }
    });
    window.addEventListener('mouseup', e => {
        if (!drag.active) return;
        drag.active = false;
        if (drag.moved) return;
        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
        if (sx < 0 || sy < 0 || sx > rect.width || sy > rect.height) return;
        const clicked = pickHex(sx, sy);
        if (clicked) onHexClick(clicked);
    });
    canvas.addEventListener('wheel', e => {
        e.preventDefault();
        cam.zoom = Math.max(0.42, Math.min(2.6, cam.zoom * (e.deltaY < 0 ? 1.12 : 0.89)));
        render();
    }, { passive: false });

    function onHexClick(tile) {
        const k = keyOf(tile.q, tile.r);
        if (!gameOver && isHumanTurn() && selectedHex) {
            const selTile = getTile(selectedHex.q, selectedHex.r);
            if (selTile && selTile.unit && selTile.unit.faction === activeFaction) {
                if (attackableSet.has(k)) {
                    executeAttack(selTile, tile);
                    reachableSet.clear(); attackableSet.clear();
                    selectedHex = selTile.unit ? { q: selTile.q, r: selTile.r } : null;
                    elPreview.classList.add('hidden');
                    updateHUD(); updateInspector(); render(); return;
                }
                if (reachableSet.has(k)) {
                    executeMove(selTile, tile);
                    selectedHex = tile.unit ? { q: tile.q, r: tile.r } : null;
                    if (tile.unit) { computeReachable(tile); computeAttackable(tile); }
                    else { reachableSet.clear(); attackableSet.clear(); }
                    updateHUD(); updateInspector(); render(); return;
                }
            }
        }
        selectedHex = { q: tile.q, r: tile.r };
        if (!gameOver && isHumanTurn() && tile.unit && tile.unit.faction === activeFaction) {
            computeReachable(tile); computeAttackable(tile);
        } else {
            reachableSet.clear(); attackableSet.clear();
        }
        updateGeoReadout(tile); updateInspector(); render();
    }

    function updateCombatPreview(targetTile) {
        if (!targetTile || !selectedHex || !attackableSet.has(keyOf(targetTile.q, targetTile.r))) {
            elPreview.classList.add('hidden'); return;
        }
        const atkTile = getTile(selectedHex.q, selectedHex.r);
        if (!atkTile || !atkTile.unit) { elPreview.classList.add('hidden'); return; }
        const weap = getActiveWeapon(atkTile.unit);
        const res = calcCombat(atkTile, targetTile, weap, false);
        const aTpl = theater.units[atkTile.unit.id];
        const targetTitle = targetTile.unit ? theater.units[targetTile.unit.id].short : `${targetTile.regionName}·${FACILITIES[targetTile.facility]?.name}`;
        elPreview.innerHTML = `
            <h4>⚔ 交戰預測：${aTpl.short} → ${targetTitle}</h4>
            <div class="cp-sub">彈種：${weap.name} (齊射 ${res.salvoRes.totalSalvo} 枚)｜實距 ${res.dKm} km</div>
            ${res.salvoRes.layers.length ? `<div class="cp-row"><span>預期穿透 / 攔截</span><strong style="color:var(--blue)">${res.salvoRes.leakers} 穿透 / ${res.salvoRes.interceptedCount} 攔截</strong></div>` : ''}
            ${targetTile.unit ? `<div class="cp-row"><span>預期部隊傷害</span><strong style="color:var(--red)">-${res.dmg} HP</strong></div>` : ''}
            ${res.counterDmg ? `<div class="cp-row"><span>預期反擊傷害</span><strong style="color:var(--yellow)">-${res.counterDmg} HP</strong></div>` : ''}
            ${res.facDmg ? `<div class="cp-row"><span>設施毀傷</span><strong style="color:#fb923c">-${res.facDmg}%</strong></div>` : ''}
            ${res.notes.length ? `<div class="cp-note">• ${res.notes.join('<br>• ')}</div>` : ''}
        `;
        elPreview.classList.remove('hidden');
    }

    function bindOverlayBtn(id, key, onToggle) {
        const btn = document.getElementById(id);
        if (!btn) return;
        btn.onclick = () => {
            overlays[key] = !overlays[key];
            btn.classList.toggle('active', overlays[key]);
            if (onToggle) onToggle();
            render();
        };
    }
    bindOverlayBtn('toggle-iamd', 'iamd');
    bindOverlayBtn('toggle-ranges', 'ranges');
    bindOverlayBtn('toggle-beaches', 'beaches');
    bindOverlayBtn('toggle-mines', 'mines');
    bindOverlayBtn('toggle-control', 'control');
    bindOverlayBtn('toggle-fow', 'fow', () => { recomputeVisibility(); updateInspector(); });

    elTheaterSel.onchange = switchTheater;
    elScenarioSel.onchange = initGame;
    elModeSel.onchange = initGame;
    document.getElementById('btn-new-game').onclick = initGame;
    if (elBtnEwAction) elBtnEwAction.onclick = executeTheaterEwAction;
    elBtnEndTurn.onclick = () => { if (isHumanTurn()) endTurn(); };
    document.getElementById('btn-clear-log').onclick = () => { elLog.innerHTML = ''; };
    document.getElementById('btn-zoom-in').onclick = () => { cam.zoom = Math.min(2.6, cam.zoom * 1.18); render(); };
    document.getElementById('btn-zoom-out').onclick = () => { cam.zoom = Math.max(0.42, cam.zoom * 0.85); render(); };
    document.getElementById('btn-center-map').onclick = () => { centerMap(); render(); };
    document.getElementById('btn-focus-taiwan').onclick = () => { focusCoreFront(); render(); };
    document.getElementById('btn-victory-restart').onclick = initGame;
    document.getElementById('btn-victory-close').onclick = () => elVictory.classList.add('hidden');
    document.getElementById('btn-missile-guide').onclick = () => { renderMissileGuide(); elMissileModal.classList.remove('hidden'); };
    document.getElementById('btn-close-modal').onclick = () => elMissileModal.classList.add('hidden');
    elMissileModal.onclick = e => { if (e.target === elMissileModal) elMissileModal.classList.add('hidden'); };

    elBtnAuto.onclick = () => {
        autoPaused = !autoPaused;
        elBtnAuto.textContent = autoPaused ? '▶ 繼續自動' : '⏸ 暫停自動';
        if (!autoPaused) maybeRunAi(); else stopAiLoop();
    };
    window.addEventListener('keydown', e => {
        if (e.code === 'Space' && isHumanTurn() && !gameOver && elMissileModal.classList.contains('hidden')) {
            e.preventDefault(); endTurn();
        } else if (e.code === 'Escape') {
            elMissileModal.classList.add('hidden');
        }
    });
    window.addEventListener('resize', render);

    let pendingBridgeState = null;
    try {
        const params = new URLSearchParams(window.location.search);
        if (params.get('from') === 'dashboard') {
            const raw = localStorage.getItem('warofasia_bridge_state');
            if (raw) pendingBridgeState = JSON.parse(raw);
        }
    } catch (e) { /* ignore storage errors */ }

    populateScenarioSelect();
    if (pendingBridgeState && ROOT.taiwan.scenarios[pendingBridgeState.scenario]) {
        elTheaterSel.value = 'taiwan';
        theater = ROOT.taiwan;
        populateScenarioSelect();
        elScenarioSel.value = pendingBridgeState.scenario;
    }
    initGame();
    if (pendingBridgeState) {
        ops.cableIntegrity = pendingBridgeState.cableIntegrity ?? ops.cableIntegrity;
        if (pendingBridgeState.ewSuppressedBlue > 0) ops.ewSuppressed.blue = pendingBridgeState.ewSuppressedBlue;
        if (pendingBridgeState.japanROE) ops.japanROE = pendingBridgeState.japanROE;
        if (pendingBridgeState.redBonusCp > 0) cp.red += pendingBridgeState.redBonusCp;

        const isV2 = pendingBridgeState.bridgeVersion >= 2;
        const asOfTag = pendingBridgeState.intelAsOf ? ` (${String(pendingBridgeState.intelAsOf).slice(0, 10)})` : '';
        const covTag = isV2 ? `｜覆蓋率 A:${pendingBridgeState.axisACoverage ?? 100}%/B:${pendingBridgeState.axisBCoverage ?? 100}%` : '';
        addLog(`🔗 【已同步 FSIAS 情報中心態勢${asOfTag}】Axis A:${pendingBridgeState.axisACode} / Axis B:${pendingBridgeState.axisBCode}${covTag}｜海纜 ${ops.cableIntegrity}%｜電戰壓制 ${ops.ewSuppressed.blue} 回｜紅軍動員 +${pendingBridgeState.redBonusCp} CP！`, 'warn');

        if (isV2 && pendingBridgeState.energyShockLevel >= 1) {
            const eText = pendingBridgeState.energyShockLevel >= 2
                ? '荷姆茲海運實質受阻假設：藍方初期補給與燃料節流壓力升高 (-15 CP)'
                : '中東航運警戒：須留意東亞 LNG／原油到港與持久戰補給韌性';
            if (pendingBridgeState.energyShockLevel >= 2) cp.blue = Math.max(40, cp.blue - 15);
            addLog(`⛽ 【跨戰區能源連動】${eText}`, 'warn');
        }
        if (isV2 && pendingBridgeState.usTheaterLoad >= 1) {
            const uText = pendingBridgeState.usTheaterLoad >= 2
                ? '分析師啟用「多戰區高負荷延誤假設」：美軍印太跨區協調壓力顯著升高（僅為假設情境，非已確認事實）'
                : '美國並行處理中東／加勒比海危機：協調負擔上升，預設維持既有印太支援不任意扣減';
            addLog(`🌐 【美國跨戰區負荷】${uText}`, 'info');
        }
        recomputeVisibility();
        updateHUD();
        updateInspector();
        render();
    }
})();
