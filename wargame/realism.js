/**
 * WarOfAsia v3.0 全維度寫實兵推核心規則模組 (realism.js)
 * -------------------------------------------------------------------------
 * 1. 動態氣象與臺灣海峽／黑海海象窗口 (Weather & Sea State)
 * 2. 逐枚 Shoot-Look-Shoot (2攔1) 飽和反導計算器 (Salvo vs. IAMD VLS)
 * 3. 電子戰壓制、海纜切斷與低軌衛星備援 (EW / Cyber / Subsea Cable)
 * 4. 日本有限介入 ROE 與日美安保第 5 條觸發機制 (Japan ROE Ladder)
 * 5. 核常兼備基地打擊與核升級門檻 (Nuclear Escalation Threshold)
 */
window.WARGAME_REALISM = (function () {
    const WEATHERS = {
        clear: {
            id: 'clear', icon: '☀️', name: '晴朗平靜 (Sea State 1–2)', short: '晴朗',
            visionMult: 1.0, airAtkMult: 1.0, amphibMovePenalty: 0, landingDefPenalty: 0,
            blocksAmphib: false, blocksAirSortie: false,
            desc: '最佳登陸與空中出擊氣象窗口，所有海空與 ISR 偵察正常運作。'
        },
        fog: {
            id: 'fog', icon: '🌫', name: '低雲濃霧 (Sea State 2)', short: '濃霧',
            visionMult: 0.75, airAtkMult: 0.85, amphibMovePenalty: 0, landingDefPenalty: 0,
            blocksAmphib: false, blocksAirSortie: false,
            desc: '光學偵察視野縮減 25%，空對地與空戰精準度 -15%，適合艦隊隱蔽機動。'
        },
        monsoon: {
            id: 'monsoon', icon: '🌊', name: '東北季風大浪 (Sea State 4–5)', short: '季風大浪',
            visionMult: 0.88, airAtkMult: 0.92, amphibMovePenalty: 1, landingDefPenalty: 4,
            blocksAmphib: false, blocksAirSortie: false,
            desc: '臺海常態強風浪：跨海兩棲部隊與滾裝船移動力 -1，搶灘額外防禦 -4！'
        },
        typhoon: {
            id: 'typhoon', icon: '🌀', name: '強風暴／颱風外圍 (Sea State 7+)', short: '颱風阻航',
            visionMult: 0.60, airAtkMult: 0.65, amphibMovePenalty: 2, landingDefPenalty: 8,
            blocksAmphib: true, blocksAirSortie: false,
            desc: '極端海象：禁止兩棲跨海登陸與搶灘，空中打擊威力 -35%，提供守方搶修窗口！'
        }
    };

    const JAPAN_ROE_META = {
        neutral:     { label: '🇯🇵 日本中立', color: '#94a3b8', desc: '禁止美軍使用沖繩基地，自衛隊不參戰。' },
        base_only:   { label: '🇯🇵 有限介入 (開放基地/海上防禦)', color: '#fbbf24', desc: '開放嘉手納供美軍起降；自衛隊僅限海上自衛與反導，不打中國本土。若日本領土遭襲將觸發第 5 條！' },
        full_allied: { label: '🇯🇵 全面參戰 (安保第5條啟動)', color: '#2dd4bf', desc: '日本遭攻擊觸發集體自衛權，解除所有 ROE 限制全面投入聯防反擊！' }
    };

    function rollNextWeather(theaterId, currentId) {
        const r = Math.random();
        if (theaterId === 'taiwan') {
            // 臺灣海峽：晴朗 38%、季風大浪 34%、濃霧 18%、強風暴/颱風 10%（避免連續颱風）
            if (currentId === 'typhoon') return r < 0.5 ? 'monsoon' : 'fog';
            if (r < 0.38) return 'clear';
            if (r < 0.72) return 'monsoon';
            if (r < 0.90) return 'fog';
            return 'typhoon';
        } else {
            // 黑海／烏克蘭：晴朗 45%、濃霧 35%、風浪/泥濘 20%
            if (r < 0.45) return 'clear';
            if (r < 0.80) return 'fog';
            return 'monsoon';
        }
    }

    /**
     * 逐枚 Shoot-Look-Shoot (2攔1) 多層飽和反導計算器
     * @param {number} salvoSize - 來襲飛彈／無人機實彈總數
     * @param {Array} interceptorEntries - [{ tile, prof, short }] (已依優先度排序)
     * @param {object} weapon - 攻擊武器規格
     * @param {boolean} hasEarlyWarningRadar - 防守方長程預警雷達（如樂山舖路爪）是否在線
     * @param {boolean} commit - true 時實際扣除攔截彈庫存
     */
    function resolveSalvoInterception(salvoSize, interceptorEntries, weapon, hasEarlyWarningRadar, commit) {
        const totalSalvo = Math.max(1, salvoSize || 1);
        let remaining = totalSalvo;
        let totalIntercepted = 0;
        let totalShotsFired = 0;
        const layers = [];
        const radarPkBonus = hasEarlyWarningRadar ? 0.08 : 0;
        const mult = weapon.interceptMult ?? 1.0;

        for (const ic of interceptorEntries) {
            if (remaining <= 0) break;
            const unit = ic.tile.unit;
            const prof = ic.prof;
            const avail = unit.interceptors || 0;
            if (avail <= 0) continue;

            const spt = prof.shotsPerTarget || 2;
            const maxByChannel = prof.maxEngage || 6;
            const fullPairs = Math.min(remaining, maxByChannel, Math.floor(avail / spt));
            let singleLeftover = 0;
            let shotsUsed = fullPairs * spt;
            let engaged = fullPairs;

            // 若還剩 1 發餘彈且還有目標與通道，以單發補攔
            if (engaged < remaining && engaged < maxByChannel && (avail - shotsUsed) >= 1) {
                singleLeftover = 1;
                shotsUsed += 1;
                engaged += 1;
            }
            if (engaged <= 0) continue;

            const p1 = Math.max(0.05, Math.min(0.88, (prof.singlePk + radarPkBonus) * mult));
            const pDual = 1 - Math.pow(1 - p1, spt);
            const expectedKills = fullPairs * pDual + singleLeftover * p1;
            const killed = Math.min(engaged, Math.round(expectedKills));

            if (commit) {
                unit.interceptors = Math.max(0, avail - shotsUsed);
            }

            remaining = Math.max(0, remaining - killed);
            totalIntercepted += killed;
            totalShotsFired += shotsUsed;
            layers.push({
                tile: ic.tile,
                short: ic.short,
                engaged,
                shotsUsed,
                killed,
                pKillPct: Math.round((fullPairs > 0 ? pDual : p1) * 100),
                ammoAfter: Math.max(0, avail - shotsUsed)
            });
        }

        // 保底微小殘損（即便全數攔截，碎片或超載仍可能造成 0 傷害；若剩餘 >= 1 依穿透比例結算）
        const penetrationRatio = remaining / totalSalvo;
        return {
            totalSalvo,
            interceptedCount: totalIntercepted,
            leakers: remaining,
            totalShotsFired,
            penetrationRatio,
            layers
        };
    }

    /**
     * 計算打擊特定目標對「核升級危機值 (0–100%)」的推升幅度
     */
    function calcNuclearEscalationDelta(theaterId, atkFaction, defTile, defTpl) {
        if (atkFaction === 'red') return 0; // 藍／盟方打擊核大國內陸縱深才觸發核誤判門檻
        let delta = 0;
        if (defTpl && defTpl.nuclearSensitive) delta += 22;
        if (theaterId === 'taiwan' && defTile.country === 'cn') {
            if (defTile.lon < 117.6) delta += 14; // 江西／廣東深內陸火箭軍基地
            else if (defTile.facility === 'hq') delta += 16; // 東部戰區聯指
            else if (defTile.facility === 'missile_site') delta += 6;
        }
        if (theaterId === 'ukraine' && defTile.country === 'ru') {
            if (defTile.lon > 39.2) delta += 15;
            else if (defTile.facility === 'hq') delta += 12;
        }
        return delta;
    }

    return {
        WEATHERS,
        JAPAN_ROE_META,
        rollNextWeather,
        resolveSalvoInterception,
        calcNuclearEscalationDelta
    };
})();
