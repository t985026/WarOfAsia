/**
 * WarOfAsia 多戰區真實六邊形兵推引擎 (game.js — Realism Edition)
 * 核心寫實機制：
 *  1. 獨立彈藥艙 (ammo/ammoMax) 與主動防空反飛彈攔截彈 (IAMD interceptors)
 *  2. 補給線與兩棲生命線 (supply 0-100)：斷補降戰力 -40% 並持續損耗
 *  3. 臺海兩棲投送閘門 (Sealift Gate)：無存活 075/071 且未奪港時禁止跨海
 *  4. 設施完整性 (integrity 0-100%)：飛彈/空襲毀傷跑道與港口，可耗 CP 搶修
 *  5. 聯合兵種夾擊加成 (+10%/友軍，上限 +30%)
 *  6. 戰爭迷霧 (Fog of War) 與匿蹤潛艦偵察 (ASW)
 */
(function () {
    const ROOT = window.HEX_WARGAME_THEATERS;
    const TERRAINS = ROOT.TERRAINS;
    const FACILITIES = ROOT.FACILITIES;
    const REALISM = ROOT.UNIT_REALISM || {};
    const HEX_SIZE = 34;
    const SQRT3 = Math.sqrt(3);

    function getRealism(unitId) {
        return REALISM[unitId] || { ammoMax: 4, interceptors: 0, interceptRate: 0, vision: 2, asw: false };
    }

    // State
    let theater = ROOT.taiwan;
    let map = [];
    let turn = 1;
    let activeFaction = 'blue';
    let scenarioKey = 'base';
    let gameMode = 'human-blue';
    let fowEnabled = false;
    let cp = { blue: 130, red: 155 };
    let ammo = 6; // strategic ammo pool (LRASM / HIMARS pods)
    let arrived = false;
    let gameOver = false;
    let autoPaused = false;
    let aiTimer = null;
    let nextUnitUid = 1;

    let selectedHex = null;
    let hoverHex = null;
    let reachableSet = new Set();
    let attackableSet = new Set();
    let visibleSet = new Set();
    let popups = [];
    let stats = { blueLost: 0, redLost: 0, redShipsLost: 0, blueAirLost: 0, intercepted: 0 };

    // Camera
    let cam = { x: 0, y: 0, zoom: 1.0 };
    let drag = { active: false, moved: false, startX: 0, startY: 0, camX: 0, camY: 0 };

    // DOM
    const canvas = document.getElementById('hex-canvas');
    const ctx = canvas.getContext('2d');
    const elTheaterTitle = document.getElementById('theater-title');
    const elTheaterSub = document.getElementById('theater-subtitle');
    const elTheaterSel = document.getElementById('theater-select');
    const elScenarioSel = document.getElementById('scenario-select');
    const elModeSel = document.getElementById('mode-select');
    const elFowToggle = document.getElementById('fow-toggle');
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
    const elSealift = document.getElementById('hud-sealift');
    const elInspector = document.getElementById('inspector-content');
    const elBuild = document.getElementById('build-content');
    const elLog = document.getElementById('battle-log');
    const elPreview = document.getElementById('combat-preview');
    const elVictory = document.getElementById('victory-overlay');
    const elBtnAuto = document.getElementById('btn-toggle-auto');
    const elBtnEndTurn = document.getElementById('btn-end-turn');

    // === Hex Math (odd-r pointy-top) ===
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
    function getNeighbors(q, r) {
        const dirs = (r & 1)
            ? [[-1,0],[1,0],[0,-1],[1,-1],[0,1],[1,1]]
            : [[-1,0],[1,0],[-1,-1],[0,-1],[-1,1],[0,1]];
        const out = [];
        for (const [dq, dr] of dirs) {
            const t = getTile(q + dq, r + dr);
            if (t) out.push(t);
        }
        return out;
    }
    function pickHex(sx, sy) {
        const w = screenToWorld(sx, sy);
        let best = null, bestDist = HEX_SIZE * 1.05;
        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const c = hexToWorld(q, r);
                const d = Math.hypot(w.x - c.x, w.y - c.y);
                if (d < bestDist) { bestDist = d; best = map[r][q]; }
            }
        }
        return best;
    }

    // === Theater Helpers ===
    function setFacility(targetMap, q, r, type, owner) {
        if (r >= 0 && r < targetMap.length && q >= 0 && q < targetMap[0].length) {
            targetMap[r][q].facility = type;
            targetMap[r][q].owner = owner;
            targetMap[r][q].integrity = 100;
        }
    }

    function spawnUnit(targetMap, q, r, unitId) {
        const tpl = theater.units[unitId];
        if (!tpl || r < 0 || r >= targetMap.length || q < 0 || q >= targetMap[0].length) return null;
        if (targetMap[r][q].unit) return null;
        const rl = getRealism(unitId);
        const unit = {
            uid: nextUnitUid++,
            id: tpl.id,
            faction: tpl.faction,
            hp: tpl.maxHp,
            ammo: rl.ammoMax,
            ammoMax: rl.ammoMax,
            interceptors: rl.interceptors,
            interceptorsMax: rl.interceptors,
            supply: 100,
            moved: false,
            attacked: false,
            fortified: false
        };
        targetMap[r][q].unit = unit;
        return unit;
    }

    // Check Sealift / Amphibious Logistics
    function countRedAmphibShips() {
        let c = 0;
        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const u = map[r][q].unit;
                if (u && u.faction === 'red' && theater.units[u.id]?.isAmphib) c++;
            }
        }
        return c;
    }

    function hasRedWorkingTaiwanPort() {
        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                if (t.owner === 'red' && (t.facility === 'port' || t.facility === 'airbase') && q >= 10 && q <= 15 && (t.integrity ?? 100) >= 35) {
                    return true;
                }
            }
        }
        return false;
    }

    function canRedEmbarkAcrossStrait() {
        if (theater.id !== 'taiwan') return true;
        return countRedAmphibShips() > 0 || hasRedWorkingTaiwanPort();
    }

    // === Fog of War / ISR Visibility ===
    function recomputeVisibility() {
        visibleSet.clear();
        const viewer = isHumanTurn() ? activeFaction : (gameMode === 'human-red' ? 'red' : 'blue');
        if (!fowEnabled || gameMode === 'ai-vs-ai') {
            for (let r = 0; r < theater.rows; r++)
                for (let q = 0; q < theater.cols; q++)
                    visibleSet.add(keyOf(q, r));
            return;
        }
        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                let range = 0;
                if (t.owner === viewer && t.facility) {
                    range = t.facility === 'radar' ? 4 : 3;
                }
                if (t.unit && t.unit.faction === viewer) {
                    range = Math.max(range, getRealism(t.unit.id).vision);
                }
                if (range > 0) {
                    for (let rr = Math.max(0, r - range); rr <= Math.min(theater.rows - 1, r + range); rr++) {
                        for (let qq = Math.max(0, q - range); qq <= Math.min(theater.cols - 1, q + range); qq++) {
                            if (hexDistance(q, r, qq, rr) <= range) visibleSet.add(keyOf(qq, rr));
                        }
                    }
                }
            }
        }
    }

    function isUnitVisibleToPlayer(tile) {
        if (!tile.unit) return false;
        if (!fowEnabled || gameMode === 'ai-vs-ai') return true;
        const viewer = isHumanTurn() ? activeFaction : (gameMode === 'human-red' ? 'red' : 'blue');
        if (tile.unit.faction === viewer) return true;
        if (!visibleSet.has(keyOf(tile.q, tile.r))) return false;
        // Stealth submarines require adjacent enemy unit or ASW sensor within 2
        const tpl = theater.units[tile.unit.id];
        if (tpl.stealth) {
            for (let r = 0; r < theater.rows; r++) {
                for (let q = 0; q < theater.cols; q++) {
                    const u = map[r][q].unit;
                    if (u && u.faction === viewer) {
                        const d = hexDistance(tile.q, tile.r, q, r);
                        if (d <= 1 || (getRealism(u.id).asw && d <= 2)) return true;
                    }
                }
            }
            return false;
        }
        return true;
    }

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
        cp = { blue: sc.blueCp, red: sc.redCp };
        ammo = sc.ammo;
        gameOver = false;
        autoPaused = false;
        selectedHex = null;
        reachableSet.clear();
        attackableSet.clear();
        popups = [];
        stats = { blueLost: 0, redLost: 0, redShipsLost: 0, blueAirLost: 0, intercepted: 0 };

        map = theater.buildMap(setFacility);
        // Ensure all facilities start at 100% integrity
        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                if (map[r][q].facility && map[r][q].integrity === undefined) map[r][q].integrity = 100;
            }
        }
        arrived = theater.placeUnits(map, spawnUnit, setFacility, sc, scenarioKey);

        elTheaterTitle.textContent = `WarOfAsia｜${theater.title}`;
        elTheaterSub.textContent = theater.subtitle;
        elBlueLabel.textContent = `${theater.blueName} CP`;
        elRedLabel.textContent = `${theater.redName} CP`;
        elAmmoLabel.textContent = theater.ammoLabel;

        elLog.innerHTML = '';
        elVictory.classList.add('hidden');
        elPreview.classList.add('hidden');

        addLog(`⚔️ 【${theater.title} / ${sc.name}】`, 'warn');
        addLog(`📘 真實模式已啟用：彈藥艙、主動攔截 (IAMD)、設施毀傷、補給線與兩棲投送閘門。`, 'warn');
        addLog(`🏆 ${theater.keyRuleText}`, '');

        recomputeVisibility();
        centerMap();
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
        const fitX = (canvas.clientWidth - 36) / ((br.x - tl.x) + HEX_SIZE * 2.5);
        const fitY = (canvas.clientHeight - 56) / ((br.y - tl.y) + HEX_SIZE * 2.5);
        cam.zoom = Math.max(0.55, Math.min(1.2, Math.min(fitX, fitY)));
    }

    // === Movement & Attack ===
    function getMoveCost(tpl, tile) {
        const ter = TERRAINS[tile.terrain];
        if (tpl.domain === 'air' || tpl.airborne) return ter.moveAir;
        if (tpl.domain === 'sea') return ter.moveSea;
        if (tpl.canEmbark && (tile.terrain === 'coastal' || tile.terrain === 'deep_sea')) {
            if (!canRedEmbarkAcrossStrait()) return 99; // Sealift gate!
            return tile.terrain === 'coastal' ? 1 : 2;
        }
        return ter.moveLand;
    }

    function computeReachable(tile) {
        reachableSet.clear();
        if (!tile || !tile.unit || tile.unit.moved || tile.unit.faction !== activeFaction) return;
        const tpl = theater.units[tile.unit.id];
        const moveAllowance = tile.unit.supply < 35 ? Math.max(1, tpl.move - 1) : tpl.move;
        const dist = new Map();
        const queue = [{ t: tile, cost: 0 }];
        dist.set(keyOf(tile.q, tile.r), 0);

        while (queue.length > 0) {
            queue.sort((a, b) => a.cost - b.cost);
            const cur = queue.shift();
            for (const nb of getNeighbors(cur.t.q, cur.t.r)) {
                const mc = getMoveCost(tpl, nb);
                if (mc >= 99) continue;
                const nextCost = cur.cost + mc;
                if (nextCost > moveAllowance) continue;
                if (nb.unit && nb.unit.faction !== tpl.faction && tpl.domain !== 'air' && !tpl.airborne) continue;
                const k = keyOf(nb.q, nb.r);
                if (!dist.has(k) || nextCost < dist.get(k)) {
                    dist.set(k, nextCost);
                    queue.push({ t: nb, cost: nextCost });
                    if (!nb.unit) reachableSet.add(k);
                }
            }
        }
    }

    function computeAttackable(tile) {
        attackableSet.clear();
        if (!tile || !tile.unit || tile.unit.attacked || tile.unit.faction !== activeFaction) return;
        const tpl = theater.units[tile.unit.id];
        // Missile units cannot fire when out of ammo
        if (tpl.domain === 'missile' && tile.unit.ammo <= 0) return;

        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                if (!t.unit || t.unit.faction === activeFaction) continue;
                if (!isUnitVisibleToPlayer(t) && isHumanTurn()) continue;
                const d = hexDistance(tile.q, tile.r, q, r);
                if (d >= 1 && d <= tpl.range) attackableSet.add(keyOf(q, r));
            }
        }
    }

    // Find best active IAMD interceptor covering defTile
    function findInterceptor(defTile, atkDomain) {
        if (atkDomain !== 'missile' && atkDomain !== 'air') return null;
        let best = null, bestRate = 0;
        const defFaction = defTile.unit.faction;
        for (let r = Math.max(0, defTile.r - 2); r <= Math.min(theater.rows - 1, defTile.r + 2); r++) {
            for (let q = Math.max(0, defTile.q - 2); q <= Math.min(theater.cols - 1, defTile.q + 2); q++) {
                const t = map[r][q];
                if (!t.unit || t.unit.faction !== defFaction || t.unit.interceptors <= 0) continue;
                if (hexDistance(defTile.q, defTile.r, q, r) > 2) continue;
                const rl = getRealism(t.unit.id);
                if (rl.interceptRate > bestRate) {
                    bestRate = rl.interceptRate;
                    best = { tile: t, rate: rl.interceptRate };
                }
            }
        }
        return best;
    }

    function countFlankers(atkTile, defTile) {
        const f = atkTile.unit.faction;
        let count = 0;
        for (const nb of getNeighbors(defTile.q, defTile.r)) {
            if (nb !== atkTile && nb.unit && nb.unit.faction === f) count++;
        }
        return Math.min(3, count);
    }

    function calcCombat(atkTile, defTile, commitIntercept = false) {
        const aUnit = atkTile.unit, dUnit = defTile.unit;
        const aTpl = theater.units[aUnit.id], dTpl = theater.units[dUnit.id];
        const dTer = TERRAINS[defTile.terrain];
        const dFac = defTile.facility ? FACILITIES[defTile.facility] : null;
        const integrity = defTile.facility ? (defTile.integrity ?? 100) / 100 : 1;

        const supplyMult = aUnit.supply < 35 ? 0.60 : aUnit.supply < 65 ? 0.85 : 1.0;
        const ammoMult = aUnit.ammo > 0 ? 1.0 : 0.45;
        let atkPower = aTpl.atk * (0.50 + 0.50 * (aUnit.hp / aTpl.maxHp)) * supplyMult * ammoMult;
        let notes = [];

        if (aUnit.supply < 35) notes.push('⚠ 斷補 (-40%)');
        else if (aUnit.supply < 65) notes.push('補給偏低 (-15%)');
        if (aUnit.ammo <= 0) notes.push('⚠ 缺彈 (火力驟降)');

        // Combined-arms flanking bonus
        const flankers = countFlankers(atkTile, defTile);
        if (flankers > 0) {
            atkPower *= (1 + flankers * 0.10);
            notes.push(`夾擊 +${flankers * 10}%`);
        }

        // Counters
        if (dTpl.domain === 'sea' && aTpl.vsSea) { atkPower *= aTpl.vsSea; notes.push('反艦'); }
        if (dTpl.isAmphib && aTpl.vsAmphib) { atkPower *= aTpl.vsAmphib; notes.push('反兩棲'); }
        if (dTpl.domain === 'air' && aTpl.vsAir) {
            atkPower *= aTpl.vsAir;
            notes.push(aTpl.domain === 'missile' ? '機場打擊' : '對空');
        }
        if (dTpl.domain === 'land' && aTpl.vsLand) { atkPower *= aTpl.vsLand; }
        if (dTpl.domain === 'missile' && aTpl.vsMissile) { atkPower *= aTpl.vsMissile; }
        if (defTile.facility && aTpl.vsFacility) { atkPower *= aTpl.vsFacility; }

        if (aTpl.usesAmmo) {
            if (ammo > 0) { atkPower *= 1.35; notes.push(`消耗 ${theater.ammoLabel} 1`); }
            else { atkPower *= 0.62; notes.push(`⚠ ${theater.ammoLabel}耗盡`); }
        }
        if (atkTile.facility === 'missile_site' && aTpl.domain === 'missile' && (atkTile.integrity ?? 100) >= 35) {
            atkPower *= 1.2; notes.push('陣地加成');
        }

        // Defense
        let defPower = dTpl.def + dTer.def + (dFac ? dFac.def * integrity : 0);
        if (dUnit.fortified) { defPower += 5; notes.push('駐防'); }
        for (const nb of getNeighbors(defTile.q, defTile.r)) {
            if (nb.owner === dUnit.faction && nb.facility === 'radar' && (nb.integrity ?? 100) >= 35) {
                defPower += 2;
            }
        }

        let dmg = Math.max(6, Math.round(atkPower * (32 / (32 + defPower))));

        // Active IAMD Interception Layer
        const ic = findInterceptor(defTile, aTpl.domain);
        let interceptedBy = null;
        if (ic) {
            const pct = Math.round(ic.rate * 100);
            dmg = Math.max(3, Math.round(dmg * (1 - ic.rate)));
            interceptedBy = theater.units[ic.tile.unit.id].short;
            notes.push(`🛡 ${interceptedBy} 攔截 -${pct}%`);
            if (commitIntercept) {
                ic.tile.unit.interceptors--;
                stats.intercepted++;
            }
        }

        if (defTile.facility === 'has' && (defTile.integrity ?? 100) >= 30 && dTpl.domain === 'air' && (aTpl.domain === 'missile' || aTpl.domain === 'air')) {
            dmg = Math.round(dmg * 0.55);
            notes.push('HAS 減傷 45%');
        }
        if (dTpl.stealth && aTpl.domain !== 'sea') {
            dmg = Math.round(dmg * 0.75);
            notes.push('匿蹤');
        }

        // Facility collateral damage
        let facDmg = 0;
        if (defTile.facility && (aTpl.domain === 'missile' || aTpl.domain === 'air')) {
            facDmg = aTpl.vsFacility ? 28 : 16;
            if (defTile.facility === 'has') facDmg = Math.round(facDmg * 0.5);
        }

        // Counter-attack
        let counterDmg = 0;
        const dist = hexDistance(atkTile.q, atkTile.r, defTile.q, defTile.r);
        if (dUnit.hp - dmg > 0 && dUnit.ammo > 0 && dist <= dTpl.range && aTpl.domain !== 'missile') {
            const dSup = dUnit.supply < 35 ? 0.65 : 1.0;
            const rawCounter = dTpl.atk * 0.48 * (0.5 + 0.5 * ((dUnit.hp - dmg) / dTpl.maxHp)) * dSup;
            counterDmg = Math.max(3, Math.round(rawCounter * (28 / (28 + aTpl.def))));
        }

        return { dmg, counterDmg, facDmg, interceptedBy, notes: [...new Set(notes)] };
    }

    function executeMove(fromTile, toTile) {
        const unit = fromTile.unit;
        if (!unit || toTile.unit) return;
        toTile.unit = unit;
        fromTile.unit = null;
        unit.moved = true;
        unit.fortified = false;

        const tpl = theater.units[unit.id];
        if (toTile.facility && toTile.owner !== unit.faction && tpl.canCapture) {
            toTile.owner = unit.faction;
            // Capturing damages facility slightly
            toTile.integrity = Math.max(30, (toTile.integrity ?? 100) - 20);
            const fname = FACILITIES[toTile.facility].name;
            addLog(`${unit.faction === 'blue' ? '🔵' : '🔴'} ${tpl.name} 奪取「${fname}」(完整度 ${toTile.integrity}%)！`, unit.faction);
            spawnPopup(toTile.q, toTile.r, `奪取 ${fname}`, '#fbbf24');
        }
        recomputeVisibility();
        checkVictory();
    }

    function executeAttack(atkTile, defTile) {
        const aUnit = atkTile.unit, dUnit = defTile.unit;
        if (!aUnit || !dUnit) return;
        const aTpl = theater.units[aUnit.id], dTpl = theater.units[dUnit.id];
        const res = calcCombat(atkTile, defTile, true);

        if (aUnit.ammo > 0) aUnit.ammo--;
        if (aTpl.usesAmmo && ammo > 0) ammo--;

        dUnit.hp = Math.max(0, dUnit.hp - res.dmg);
        aUnit.attacked = true;
        aUnit.moved = true;
        aUnit.fortified = false;

        if (res.facDmg > 0 && defTile.facility) {
            defTile.integrity = Math.max(0, (defTile.integrity ?? 100) - res.facDmg);
            spawnPopup(defTile.q, defTile.r + 0.25, `設施-${res.facDmg}%`, '#fb923c');
        }

        spawnPopup(defTile.q, defTile.r, `-${res.dmg}`, '#f87171');
        let msg = `${aUnit.faction === 'blue' ? '🔵' : '🔴'} ${aTpl.short} → ${dTpl.short} (-${res.dmg})`;
        if (res.interceptedBy) msg += ` [${res.interceptedBy}攔截]`;
        if (res.facDmg > 0) msg += ` [設施→${defTile.integrity}%]`;

        if (dUnit.hp <= 0) {
            msg += '【殲滅】';
            if (dUnit.faction === 'blue') { stats.blueLost++; if (dTpl.domain === 'air') stats.blueAirLost++; }
            else { stats.redLost++; if (dTpl.domain === 'sea') stats.redShipsLost++; }
            defTile.unit = null;
        } else if (res.counterDmg > 0) {
            aUnit.hp = Math.max(0, aUnit.hp - res.counterDmg);
            if (dUnit.ammo > 0) dUnit.ammo--;
            spawnPopup(atkTile.q, atkTile.r, `-${res.counterDmg}`, '#fbbf24');
            msg += `，反擊 -${res.counterDmg}`;
            if (aUnit.hp <= 0) {
                msg += '【進攻方全滅】';
                if (aUnit.faction === 'blue') { stats.blueLost++; if (aTpl.domain === 'air') stats.blueAirLost++; }
                else { stats.redLost++; if (dTpl.domain === 'sea') stats.redShipsLost++; }
                atkTile.unit = null;
            }
        }
        addLog(msg, aUnit.faction);
        recomputeVisibility();
        checkVictory();
    }

    function spawnPopup(q, r, text, color) {
        const w = hexToWorld(q, r);
        popups.push({ x: w.x, y: w.y - 12, text, color, life: 58, maxLife: 58 });
    }

    function resupplySelectedUnit() {
        if (!selectedHex || gameOver) return;
        const t = getTile(selectedHex.q, selectedHex.r);
        if (!t || !t.unit || t.unit.faction !== activeFaction || cp[activeFaction] < 15) return;
        cp[activeFaction] -= 15;
        const rl = getRealism(t.unit.id);
        t.unit.ammo = rl.ammoMax;
        t.unit.interceptors = rl.interceptors;
        t.unit.supply = 100;
        t.unit.hp = Math.min(theater.units[t.unit.id].maxHp, t.unit.hp + 15);
        t.unit.moved = true; t.unit.attacked = true;
        spawnPopup(t.q, t.r, '整補完成', '#4ade80');
        addLog(`${activeFaction === 'blue' ? '🔵' : '🔴'} ${theater.units[t.unit.id].short} 執行緊急整補 (-15 CP)`, activeFaction);
        updateHUD(); updateInspector(); render();
    }

    function repairSelectedFacility() {
        if (!selectedHex || gameOver) return;
        const t = getTile(selectedHex.q, selectedHex.r);
        if (!t || !t.facility || t.owner !== activeFaction || (t.integrity ?? 100) >= 100 || cp[activeFaction] < 20) return;
        cp[activeFaction] -= 20;
        t.integrity = Math.min(100, (t.integrity ?? 100) + 40);
        spawnPopup(t.q, t.r, `修復 ${t.integrity}%`, '#4ade80');
        addLog(`${activeFaction === 'blue' ? '🔵' : '🔴'} 工兵搶修「${FACILITIES[t.facility].name}」至 ${t.integrity}% (-20 CP)`, activeFaction);
        updateHUD(); updateInspector(); render();
    }

    function buildFacilityOnSelected(facId) {
        if (!selectedHex || gameOver) return;
        const t = getTile(selectedHex.q, selectedHex.r);
        const f = FACILITIES[facId];
        if (!t || !f || cp[activeFaction] < f.cost) return;
        cp[activeFaction] -= f.cost;
        t.facility = facId;
        t.owner = activeFaction;
        t.integrity = 100;
        addLog(`${activeFaction === 'blue' ? '🔵' : '🔴'} 建置「${f.name}」(-${f.cost} CP)`, activeFaction);
        spawnPopup(t.q, t.r, `建置 ${f.name}`, '#4ade80');
        recomputeVisibility(); updateHUD(); updateInspector(); render();
    }

    function deployUnitOnSelected(unitId) {
        if (!selectedHex || gameOver) return;
        const t = getTile(selectedHex.q, selectedHex.r);
        const u = theater.units[unitId];
        if (!t || !u || t.unit || cp[activeFaction] < u.cost) return;
        if (t.facility && (t.integrity ?? 100) < 35) {
            addLog(`⚠ 設施受損嚴重 (${t.integrity}%)，需先修復才能部署！`, 'warn');
            return;
        }
        cp[activeFaction] -= u.cost;
        const unit = spawnUnit(map, t.q, t.r, unitId);
        unit.moved = true; unit.attacked = true;
        addLog(`${activeFaction === 'blue' ? '🔵' : '🔴'} 部署「${u.name}」(-${u.cost} CP)`, activeFaction);
        spawnPopup(t.q, t.r, `+ ${u.short}`, '#38bdf8');
        recomputeVisibility(); updateHUD(); updateInspector(); render();
    }

    // === Turn & Logistics Update ===
    function endTurn() {
        if (gameOver) return;
        selectedHex = null;
        reachableSet.clear();
        attackableSet.clear();
        elPreview.classList.add('hidden');

        if (activeFaction === 'blue') {
            activeFaction = 'red';
            beginFactionTurn('red');
        } else {
            activeFaction = 'blue';
            turn++;
            const sc = theater.scenarios[scenarioKey];
            if (!arrived && turn >= sc.usArrivalTurn) {
                arrived = true;
                theater.spawnReinforcements(map, spawnUnit, sc.japanAccess);
                addLog(`🚨 戰略增援已抵達戰區！`, 'warn');
            }
            beginFactionTurn('blue');
        }
        recomputeVisibility(); checkVictory(); updateHUD(); updateInspector(); render(); maybeRunAi();
    }

    function beginFactionTurn(faction) {
        let income = 12;
        const redSealiftOK = canRedEmbarkAcrossStrait();

        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                if (t.facility && t.owner === faction) {
                    const integ = (t.integrity ?? 100);
                    income += Math.round(FACILITIES[t.facility].cpIncome * (integ / 100));
                    if (integ < 100) t.integrity = Math.min(100, integ + 6); // slow engineer repair
                }
                const u = t.unit;
                if (!u || u.faction !== faction) continue;
                u.moved = false; u.attacked = false;
                const rl = getRealism(u.id);

                // Supply line check
                let inSupply = true;
                if (theater.id === 'taiwan' && faction === 'red' && q >= 10) {
                    inSupply = redSealiftOK;
                }
                if (inSupply) {
                    u.supply = Math.min(100, u.supply + 15);
                } else {
                    u.supply = Math.max(0, u.supply - 28);
                    if (u.supply < 35) {
                        u.hp = Math.max(1, u.hp - 6);
                        addLog(`⚠ 斷補損耗：${theater.units[u.id].short} (${q},${r}) 缺糧缺彈 (-6 HP)`, 'warn');
                    }
                }

                // Auto resupply at intact friendly facilities
                if (t.owner === faction && t.facility && (t.integrity ?? 100) >= 35) {
                    const maxHp = theater.units[u.id].maxHp;
                    if (u.hp < maxHp) u.hp = Math.min(maxHp, u.hp + 10);
                    u.ammo = Math.min(rl.ammoMax, u.ammo + 2);
                    u.interceptors = Math.min(rl.interceptors, u.interceptors + 2);
                    u.supply = 100;
                }
            }
        }
        cp[faction] += income;
        addLog(`—— 第 ${turn} 回合：${faction === 'blue' ? theater.blueName : theater.redName} (+${income} CP) ——`, faction);
    }

    function countKeyFacilities(faction) {
        let count = 0;
        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                if (!t.facility || !FACILITIES[t.facility].isKey || t.owner !== faction) continue;
                if (theater.id === 'taiwan' ? (q >= 10 && q <= 15) : (q >= 4 && q <= 14 && r >= 2 && r <= 10)) count++;
            }
        }
        return count;
    }

    function checkVictory() {
        if (gameOver) return;
        const sc = theater.scenarios[scenarioKey];
        const hq = theater.id === 'taiwan' ? getTile(12, 3) : getTile(6, 3);
        const redKeys = countKeyFacilities('red');
        let redUnits = 0;
        for (let r = 0; r < theater.rows; r++)
            for (let q = 0; q < theater.cols; q++)
                if (map[r][q].unit && map[r][q].unit.faction === 'red') redUnits++;

        if ((hq && hq.owner === 'red') || redKeys >= 3) {
            finishGame('red', `${theater.redName} 突破防線`, `紅方已奪取指揮中樞或 ${redKeys} 處關鍵設施，建立可持續補給優勢。`);
        } else if (redUnits === 0) {
            finishGame('blue', `${theater.blueName} 全殲來犯兵力`, '所有進犯部隊遭擊潰，成功捍衛戰區自主！');
        } else if (turn > sc.maxTurns) {
            finishGame('blue', `${theater.blueName} 堅守成功`, `歷經 ${sc.maxTurns} 回合激戰，紅方無法建立足夠港口/機場補給線，攻勢宣告衰竭！`);
        }
    }

    function finishGame(winner, title, desc) {
        gameOver = true;
        stopAiLoop();
        elVictory.classList.remove('hidden');

        // CSIS-style A-D Operational Scorecard
        const blueKeys = countKeyFacilities('blue');
        let score = (winner === 'blue' ? 50 : 15) + Math.min(25, stats.redShipsLost * 8) + Math.min(15, blueKeys * 3) + Math.min(10, stats.intercepted * 2) - Math.min(25, stats.blueLost * 3);
        let grade = 'D', gradeNote = '防線崩潰，補給與指揮中樞受創。';
        if (score >= 82) { grade = 'A'; gradeNote = '優於 CSIS 基準：兩棲艦隊遭重創，完整守住核心要地！'; }
        else if (score >= 64) { grade = 'B'; gradeNote = '達成防衛目標：承受高強度消耗，成功阻止敵軍站穩腳跟。'; }
        else if (score >= 42) { grade = 'C'; gradeNote = '慘勝／僵持：雖延緩攻勢，但關鍵港埠與戰機損失沉重。'; }

        document.getElementById('victory-badge').textContent = `${winner === 'blue' ? '🔵 藍方勝' : '🔴 紅方勝'}｜CSIS 評級：${grade} 級`;
        document.getElementById('victory-title').textContent = title;
        document.getElementById('victory-desc').textContent = `${desc}（${gradeNote}）`;
        document.getElementById('victory-stats').innerHTML = `
            <div class="vs-box">藍方損失 / 保存要點<strong style="color:var(--blue)">${stats.blueLost} / ${blueKeys}</strong></div>
            <div class="vs-box">紅方損失單位<strong style="color:var(--red)">${stats.redLost}</strong></div>
            <div class="vs-box">擊沉艦艇 / 攔截<strong style="color:var(--yellow)">${stats.redShipsLost} / ${stats.intercepted}</strong></div>
            <div class="vs-box">剩餘 ${theater.ammoLabel}<strong style="color:var(--green)">${ammo}</strong></div>
        `;
        addLog(`🏁 推演結束（CSIS 評級 ${grade}）：${title}`, 'warn');
    }

    // === AI ===
    function isHumanTurn() {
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
            if (!gameOver) aiTimer = setTimeout(endTurn, 420);
        }, 420);
    }

    function runAiTurn(faction) {
        const enemy = faction === 'blue' ? 'red' : 'blue';
        // Deploy 1 unit if wealthy enough
        const spots = [];
        for (let r = 0; r < theater.rows; r++)
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                if (t.facility && t.owner === faction && !t.unit && (t.integrity ?? 100) >= 35 && FACILITIES[t.facility].canBuild.length > 0) spots.push(t);
            }
        if (spots.length > 0) {
            const spot = spots[Math.floor(Math.random() * spots.length)];
            const domains = FACILITIES[spot.facility].canBuild;
            const choices = Object.values(theater.units).filter(u => u.faction === faction && domains.includes(u.domain) && u.cost <= cp[faction]);
            if (choices.length > 0) {
                const pick = choices[Math.floor(Math.random() * choices.length)];
                cp[faction] -= pick.cost;
                spawnUnit(map, spot.q, spot.r, pick.id);
                addLog(`${faction === 'blue' ? '🔵' : '🔴'} AI 部署「${pick.short}」`, faction);
            }
        }

        const units = [];
        for (let r = 0; r < theater.rows; r++)
            for (let q = 0; q < theater.cols; q++)
                if (map[r][q].unit && map[r][q].unit.faction === faction) units.push(map[r][q]);

        for (const tile of units) {
            if (gameOver || !tile.unit || tile.unit.faction !== faction) continue;
            const tpl = theater.units[tile.unit.id];
            // AI resupplies if empty ammo & wealthy
            if (tile.unit.ammo <= 0 && cp[faction] >= 25) {
                cp[faction] -= 15;
                const rl = getRealism(tile.unit.id);
                tile.unit.ammo = rl.ammoMax;
                tile.unit.supply = 100;
                continue;
            }
            computeAttackable(tile);
            if (attackableSet.size > 0) {
                let best = null, bestScore = -999;
                for (const k of attackableSet) {
                    const [tq, tr] = k.split(',').map(Number);
                    const dt = getTile(tq, tr);
                    const res = calcCombat(tile, dt, false);
                    let score = res.dmg - res.counterDmg * 0.6;
                    if (dt.unit.hp <= res.dmg) score += 40;
                    if (theater.units[dt.unit.id].isAmphib && faction === 'blue') score += 30;
                    if (theater.units[dt.unit.id].domain === 'air' && tpl.domain === 'missile') score += 28;
                    if (score > bestScore) { bestScore = score; best = dt; }
                }
                if (best) { executeAttack(tile, best); continue; }
            }

            computeReachable(tile);
            if (reachableSet.size > 0) {
                let gq = theater.id === 'taiwan' ? 12 : 6, gr = theater.id === 'taiwan' ? 5 : 3, bestD = 99;
                for (let r = 0; r < theater.rows; r++) {
                    for (let q = 0; q < theater.cols; q++) {
                        const kt = map[r][q];
                        const targetMatch = faction === 'red'
                            ? (kt.facility && FACILITIES[kt.facility].isKey && kt.owner === 'blue')
                            : (kt.unit && kt.unit.faction === enemy);
                        if (targetMatch) {
                            const dd = hexDistance(tile.q, tile.r, q, r);
                            if (dd < bestD) { bestD = dd; gq = q; gr = r; }
                        }
                    }
                }
                let bestMove = null, bestDist = hexDistance(tile.q, tile.r, gq, gr);
                for (const k of reachableSet) {
                    const [mq, mr] = k.split(',').map(Number);
                    const d = hexDistance(mq, mr, gq, gr);
                    if (d < bestDist || (d === bestDist && getTile(mq, mr).facility && getTile(mq, mr).owner !== faction)) {
                        bestDist = d; bestMove = getTile(mq, mr);
                    }
                }
                if (bestMove) {
                    executeMove(tile, bestMove);
                    if (bestMove.unit && !bestMove.unit.attacked && bestMove.unit.ammo > 0) {
                        computeAttackable(bestMove);
                        if (attackableSet.size > 0) {
                            const [aq, ar] = [...attackableSet][0].split(',').map(Number);
                            executeAttack(bestMove, getTile(aq, ar));
                        }
                    }
                }
            }
        }
        reachableSet.clear(); attackableSet.clear(); render();
    }

    // === UI ===
    function updateHUD() {
        elTurn.textContent = turn;
        elDay.textContent = (theater.id === 'taiwan' && scenarioKey === 'csis_alone_10w')
            ? `(W${turn}/10・D+${(turn - 1) * 7})`
            : (theater.id === 'taiwan' ? `(D+${Math.round((turn - 1) * 3.5)})` : `(W+${turn})`);
        elActivePill.className = `stat-pill faction-pill ${activeFaction}`;
        elActiveFaction.textContent = activeFaction === 'blue' ? `${theater.blueName} 行動` : `${theater.redName} 行動`;
        elBlueCp.textContent = cp.blue;
        elRedCp.textContent = cp.red;
        elAmmo.textContent = ammo;
        elPoints.textContent = `${countKeyFacilities('blue')} / ${countKeyFacilities('red')}`;
        if (elSealift) {
            if (theater.id === 'taiwan') {
                const ships = countRedAmphibShips();
                const port = hasRedWorkingTaiwanPort();
                elSealift.textContent = port ? '⚓ 紅軍已奪港補給' : (ships > 0 ? `🚢 兩棲艦存活: ${ships}` : '🚫 兩棲斷鏈 (無法跨海)');
                elSealift.style.color = (port || ships > 0) ? '#fbbf24' : '#4ade80';
            } else {
                elSealift.textContent = `🛡 已攔截: ${stats.intercepted} 發`;
                elSealift.style.color = '#38bdf8';
            }
        }
        elBtnEndTurn.disabled = !isHumanTurn() || gameOver;
    }

    function updateInspector() {
        if (!selectedHex) {
            elInspector.innerHTML = `<p class="muted">點擊六邊形檢視地形、設施完整度、彈藥、補給與攔截彈。<br>支援「戰爭迷霧」切換。</p>`;
            elBuild.innerHTML = `<p class="muted">選取己方據點可部署部隊、搶修設施或修建強化機堡 (HAS)。</p>`;
            return;
        }
        const t = getTile(selectedHex.q, selectedHex.r);
        const ter = TERRAINS[t.terrain];
        let html = `<div class="info-card">
            <div class="info-head"><span>${ter.name} (${t.q},${t.r})</span><span>地形防禦 ${ter.def >= 0 ? '+' : ''}${ter.def}</span></div>`;
        if (t.facility) {
            const f = FACILITIES[t.facility];
            const ownLbl = t.owner === 'blue' ? '🔵 藍方' : '🔴 紅方';
            const integ = t.integrity ?? 100;
            html += `<div style="margin-top:4px; color:#fde68a;">${f.icon} <strong>${f.name}</strong> <span style="float:right">${ownLbl}</span></div>
                     <div class="muted">完整度: <strong style="color:${integ >= 60 ? 'var(--green)' : integ >= 35 ? 'var(--yellow)' : 'var(--red)'}">${integ}%</strong> ${integ < 35 ? '(無法部署/整補)' : ''}</div>
                     <div class="muted">${f.desc}</div>`;
            if (t.owner === activeFaction && integ < 100 && isHumanTurn() && !gameOver) {
                html += `<div class="unit-actions"><button class="btn btn-secondary" id="btn-repair" ${cp[activeFaction] < 20 ? 'disabled' : ''}>🔧 搶修設施 (20 CP)</button></div>`;
            }
        }
        html += `</div>`;

        if (t.unit && isUnitVisibleToPlayer(t)) {
            const u = t.unit, tpl = theater.units[u.id];
            const pct = Math.round((u.hp / tpl.maxHp) * 100);
            html += `<div class="info-card ${u.faction}">
                <div class="info-head"><span>${tpl.icon} ${tpl.name}</span><span>${u.hp}/${tpl.maxHp}</span></div>
                <div class="hp-bar"><div class="hp-fill" style="width:${pct}%; background:${pct > 50 ? 'var(--green)' : pct > 25 ? 'var(--yellow)' : 'var(--red)'}"></div></div>
                <div class="muted">${tpl.role}</div>
                <div class="stat-grid">
                    <div class="stat-cell"><span>攻/防/射</span><strong>${tpl.atk}/${tpl.def}/${tpl.range}</strong></div>
                    <div class="stat-cell"><span>彈藥</span><strong style="color:${u.ammo > 0 ? '#e2e8f0' : 'var(--red)'}">${u.ammo}/${u.ammoMax}</strong></div>
                    <div class="stat-cell"><span>補給</span><strong style="color:${u.supply >= 65 ? 'var(--green)' : u.supply >= 35 ? 'var(--yellow)' : 'var(--red)'}">${u.supply}%</strong></div>
                </div>
                ${u.interceptorsMax > 0 ? `<div class="muted" style="margin-top:4px;">🛡 IAMD 攔截彈：<strong>${u.interceptors}/${u.interceptorsMax}</strong></div>` : ''}`;
            if (u.faction === activeFaction && isHumanTurn() && !gameOver) {
                html += `<div class="unit-actions">
                    <button class="btn btn-secondary" id="btn-fortify" ${u.attacked ? 'disabled' : ''}>🛡 駐防 (+5)</button>
                    <button class="btn btn-secondary" id="btn-resupply" ${cp[activeFaction] < 15 ? 'disabled' : ''}>📦 整補 (15)</button>
                </div>`;
            }
            html += `</div>`;
        } else if (t.unit) {
            html += `<div class="info-card"><p class="muted">🌫 戰爭迷霧：未確認敵情</p></div>`;
        }
        elInspector.innerHTML = html;

        const btnRep = document.getElementById('btn-repair');
        if (btnRep) btnRep.onclick = repairSelectedFacility;
        const btnFort = document.getElementById('btn-fortify');
        if (btnFort) btnFort.onclick = () => {
            t.unit.fortified = true; t.unit.moved = true; t.unit.attacked = true;
            spawnPopup(t.q, t.r, '駐防', '#38bdf8');
            reachableSet.clear(); attackableSet.clear(); updateInspector(); render();
        };
        const btnResup = document.getElementById('btn-resupply');
        if (btnResup) btnResup.onclick = resupplySelectedUnit;

        let bHtml = '';
        if (isHumanTurn() && !gameOver) {
            if (t.facility && t.owner === activeFaction && !t.unit && (t.integrity ?? 100) >= 35) {
                const domains = FACILITIES[t.facility].canBuild;
                const units = Object.values(theater.units).filter(u => u.faction === activeFaction && domains.includes(u.domain));
                for (const u of units) {
                    const dis = cp[activeFaction] < u.cost ? 'disabled' : '';
                    bHtml += `<div class="build-item"><div class="meta"><strong>${u.icon} ${u.name}</strong><small>${u.role}</small></div>
                        <button data-deploy="${u.id}" ${dis}>${u.cost} CP</button></div>`;
                }
            }
            if (!t.facility && !['deep_sea','coastal','mountain','river'].includes(t.terrain)) {
                for (const fid of ['has', 'sam_battery', 'missile_site', 'radar']) {
                    const f = FACILITIES[fid];
                    const dis = cp[activeFaction] < f.cost ? 'disabled' : '';
                    bHtml += `<div class="build-item"><div class="meta"><strong>${f.icon} ${f.name}</strong><small>${f.desc}</small></div>
                        <button data-build="${fid}" ${dis}>${f.cost} CP</button></div>`;
                }
            }
        }
        elBuild.innerHTML = bHtml || `<p class="muted">此格目前無法建造或部署新單位。</p>`;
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

    function render() {
        const dpr = window.devicePixelRatio || 1;
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
            canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const sSize = HEX_SIZE * cam.zoom;
        for (let r = 0; r < theater.rows; r++) {
            for (let q = 0; q < theater.cols; q++) {
                const t = map[r][q];
                const world = hexToWorld(q, r);
                const scr = worldToScreen(world.x, world.y);
                if (scr.x < -sSize * 2 || scr.x > w + sSize * 2 || scr.y < -sSize * 2 || scr.y > h + sSize * 2) continue;

                const ter = TERRAINS[t.terrain];
                drawHexPath(scr.x, scr.y, sSize - 0.8);
                ctx.fillStyle = ter.color; ctx.fill();
                ctx.strokeStyle = ter.stroke; ctx.lineWidth = 1; ctx.stroke();

                const k = keyOf(q, r);
                if (fowEnabled && !visibleSet.has(k) && gameMode !== 'ai-vs-ai') {
                    drawHexPath(scr.x, scr.y, sSize - 0.8);
                    ctx.fillStyle = 'rgba(2, 6, 16, 0.56)';
                    ctx.fill();
                }

                if (reachableSet.has(k)) {
                    drawHexPath(scr.x, scr.y, sSize - 3);
                    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)'; ctx.fill();
                    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.8; ctx.stroke();
                }
                if (attackableSet.has(k)) {
                    drawHexPath(scr.x, scr.y, sSize - 3);
                    ctx.fillStyle = 'rgba(248, 113, 113, 0.30)'; ctx.fill();
                    ctx.strokeStyle = '#f87171'; ctx.lineWidth = 2; ctx.stroke();
                }
                if (selectedHex && selectedHex.q === q && selectedHex.r === r) {
                    drawHexPath(scr.x, scr.y, sSize - 2);
                    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.8; ctx.stroke();
                } else if (hoverHex && hoverHex.q === q && hoverHex.r === r) {
                    drawHexPath(scr.x, scr.y, sSize - 2);
                    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
                }

                if (t.facility) {
                    const f = FACILITIES[t.facility];
                    const integ = t.integrity ?? 100;
                    ctx.fillStyle = t.owner === 'blue' ? 'rgba(14,116,144,0.88)' : 'rgba(153,27,27,0.88)';
                    ctx.beginPath();
                    ctx.arc(scr.x, scr.y - sSize * 0.44, sSize * 0.26, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.strokeStyle = integ < 40 ? '#fb923c' : (t.owner === 'blue' ? '#38bdf8' : '#f87171');
                    ctx.lineWidth = 1.3; ctx.stroke();
                    ctx.font = `${Math.max(10, Math.round(12 * cam.zoom))}px sans-serif`;
                    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                    ctx.fillText(f.icon, scr.x, scr.y - sSize * 0.43);
                }

                if (t.unit && isUnitVisibleToPlayer(t)) {
                    const u = t.unit, tpl = theater.units[u.id];
                    const acted = u.faction === activeFaction && u.moved && u.attacked;
                    ctx.save();
                    if (acted) ctx.globalAlpha = 0.6;
                    const bw = sSize * 1.15, bh = sSize * 0.78;
                    ctx.fillStyle = u.faction === 'blue' ? '#0c4a6e' : '#7f1d1d';
                    ctx.strokeStyle = u.supply < 35 ? '#fb923c' : (u.faction === 'blue' ? '#38bdf8' : '#f87171');
                    ctx.lineWidth = 1.9;
                    roundRect(ctx, scr.x - bw / 2, scr.y - bh / 2 + 4 * cam.zoom, bw, bh, 5 * cam.zoom);
                    ctx.fill(); ctx.stroke();

                    ctx.font = `${Math.max(10, Math.round(15 * cam.zoom))}px sans-serif`;
                    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                    ctx.fillText(tpl.icon, scr.x, scr.y - 2 * cam.zoom);

                    ctx.fillStyle = '#fff';
                    ctx.font = `bold ${Math.max(7, Math.round(8.5 * cam.zoom))}px sans-serif`;
                    ctx.fillText(tpl.short, scr.x, scr.y + bh * 0.28);

                    // Low ammo / supply badge
                    if (u.ammo <= 0 || u.supply < 35) {
                        ctx.fillStyle = '#fbbf24';
                        ctx.font = `bold ${Math.max(8, Math.round(10 * cam.zoom))}px sans-serif`;
                        ctx.fillText('⚠', scr.x + bw * 0.36, scr.y - bh * 0.3);
                    }

                    const pct = Math.max(0, u.hp / tpl.maxHp);
                    const barW = bw - 6 * cam.zoom;
                    ctx.fillStyle = '#0f172a';
                    ctx.fillRect(scr.x - barW / 2, scr.y + bh / 2 + 6 * cam.zoom, barW, 4 * cam.zoom);
                    ctx.fillStyle = pct > 0.5 ? '#4ade80' : pct > 0.25 ? '#fbbf24' : '#f87171';
                    ctx.fillRect(scr.x - barW / 2, scr.y + bh / 2 + 6 * cam.zoom, barW * pct, 4 * cam.zoom);
                    ctx.restore();
                }
            }
        }

        // Labels
        ctx.font = `bold ${Math.max(9, Math.round(10.5 * cam.zoom))}px "Microsoft JhengHei", sans-serif`;
        ctx.textAlign = 'center';
        for (const lbl of theater.labels) {
            const world = hexToWorld(lbl.q, lbl.r);
            const scr = worldToScreen(world.x, world.y + HEX_SIZE * 0.88);
            ctx.fillStyle = 'rgba(0,0,0,0.82)'; ctx.fillText(lbl.text, scr.x + 1, scr.y + 1);
            ctx.fillStyle = 'rgba(241,245,249,0.92)'; ctx.fillText(lbl.text, scr.x, scr.y);
        }

        // Popups
        let hasPopups = false;
        for (let i = popups.length - 1; i >= 0; i--) {
            const p = popups[i];
            p.life--; p.y -= 0.55;
            if (p.life <= 0) { popups.splice(i, 1); continue; }
            hasPopups = true;
            const scr = worldToScreen(p.x, p.y);
            ctx.save();
            ctx.globalAlpha = Math.min(1, p.life / 20);
            ctx.font = `bold ${Math.max(11, Math.round(13.5 * cam.zoom))}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillStyle = '#000'; ctx.fillText(p.text, scr.x + 1, scr.y + 1);
            ctx.fillStyle = p.color; ctx.fillText(p.text, scr.x, scr.y);
            ctx.restore();
        }
        if (hasPopups) requestAnimationFrame(render);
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
        const t = pickHex(sx, sy);
        if (t !== hoverHex) { hoverHex = t; updateCombatPreview(t); render(); }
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
        cam.zoom = Math.max(0.5, Math.min(2.1, cam.zoom * (e.deltaY < 0 ? 1.1 : 0.91)));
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
                    selectedHex = { q: tile.q, r: tile.r };
                    computeReachable(tile); computeAttackable(tile);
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
        updateInspector(); render();
    }

    function updateCombatPreview(targetTile) {
        if (!targetTile || !selectedHex || !attackableSet.has(keyOf(targetTile.q, targetTile.r))) {
            elPreview.classList.add('hidden'); return;
        }
        const atkTile = getTile(selectedHex.q, selectedHex.r);
        const res = calcCombat(atkTile, targetTile, false);
        const aTpl = theater.units[atkTile.unit.id], dTpl = theater.units[targetTile.unit.id];
        elPreview.innerHTML = `
            <h4>⚔ 交戰預測：${aTpl.short} → ${dTpl.short}</h4>
            <div class="cp-row"><span>預期傷害</span><strong style="color:var(--red)">-${res.dmg}</strong></div>
            <div class="cp-row"><span>反擊傷害</span><strong style="color:var(--yellow)">-${res.counterDmg}</strong></div>
            ${res.facDmg ? `<div class="cp-row"><span>設施毀傷</span><strong style="color:#fb923c">-${res.facDmg}%</strong></div>` : ''}
            ${res.notes.length ? `<div class="cp-note">• ${res.notes.join(' / ')}</div>` : ''}
        `;
        elPreview.classList.remove('hidden');
    }

    elTheaterSel.onchange = switchTheater;
    elScenarioSel.onchange = initGame;
    elModeSel.onchange = initGame;
    if (elFowToggle) elFowToggle.onchange = () => { fowEnabled = elFowToggle.checked; recomputeVisibility(); render(); };
    document.getElementById('btn-new-game').onclick = initGame;
    elBtnEndTurn.onclick = () => { if (isHumanTurn()) endTurn(); };
    document.getElementById('btn-clear-log').onclick = () => { elLog.innerHTML = ''; };
    document.getElementById('btn-zoom-in').onclick = () => { cam.zoom = Math.min(2.1, cam.zoom * 1.15); render(); };
    document.getElementById('btn-zoom-out').onclick = () => { cam.zoom = Math.max(0.5, cam.zoom * 0.87); render(); };
    document.getElementById('btn-center-map').onclick = () => { centerMap(); render(); };
    document.getElementById('btn-victory-restart').onclick = initGame;
    document.getElementById('btn-victory-close').onclick = () => elVictory.classList.add('hidden');
    elBtnAuto.onclick = () => {
        autoPaused = !autoPaused;
        elBtnAuto.textContent = autoPaused ? '▶ 繼續自動' : '⏸ 暫停自動';
        if (!autoPaused) maybeRunAi(); else stopAiLoop();
    };
    window.addEventListener('keydown', e => {
        if (e.code === 'Space' && isHumanTurn() && !gameOver) { e.preventDefault(); endTurn(); }
    });
    window.addEventListener('resize', render);

    populateScenarioSelect();
    initGame();
})();
