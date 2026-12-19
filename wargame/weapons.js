/**
 * WarOfAsia 現代多體系飛彈、防空與作戰武器資料庫 (weapons.js — v3.0 Salvo & VLS Edition)
 * -------------------------------------------------------------------------
 * v3.0 寫實升級：
 *  - 新增 `salvoSize`（單波齊射枚數）：與多層 IAMD 防空網進行真實「逐枚 Shoot-Look-Shoot (2攔1)」飽和攻防！
 *  - 新增 `vlsPortOnly`（艦艇垂直發射管／魚雷管須返港重裝填，禁止公海整補）
 *  - 新增 USV 無人艇蜂群、反水雷與民用滾裝船隊支援規格
 *  - 區分高超音速 (HGV)、匿蹤 (LRASM/JASSM/Storm Shadow) 單發攔截機率折減
 */
window.WARGAME_WEAPONS = (function () {
    const CATEGORIES = {
        IRBM:  { label: 'IRBM 中遠程彈道', color: '#f43f5e', badge: 'irbm' },
        HGV:   { label: 'HGV 高超音速',    color: '#fb923c', badge: 'hgv'  },
        MRBM:  { label: 'MRBM 中程彈道',   color: '#ef4444', badge: 'mrbm' },
        ASBM:  { label: 'ASBM 反艦彈道',   color: '#ec4899', badge: 'asbm' },
        SRBM:  { label: 'SRBM 短程彈道',   color: '#f87171', badge: 'srbm' },
        LACM:  { label: 'LACM 長程巡弋',   color: '#a855f7', badge: 'lacm' },
        ASCM:  { label: 'ASCM 反艦飛彈',   color: '#38bdf8', badge: 'ascm' },
        MLRS:  { label: 'MLRS 遠程火箭',   color: '#facc15', badge: 'mlrs' },
        DRONE: { label: 'LOITER 無人蜂群', color: '#fbbf24', badge: 'drone'},
        USV:   { label: 'USV 自殺無人艇',  color: '#06b6d4', badge: 'usv'  },
        AIR:   { label: 'AIR 制空/空襲',   color: '#60a5fa', badge: 'air'  },
        SUB:   { label: 'TORPEDO 重型魚雷',color: '#2dd4bf', badge: 'sub'  },
        SAM:   { label: 'IAMD 防空反導',   color: '#4ade80', badge: 'sam'  },
        SEA:   { label: 'NAVAL 艦砲護航',  color: '#38bdf8', badge: 'sea'  },
        LAND:  { label: 'LAND 地面火力',   color: '#94a3b8', badge: 'land' }
    };

    /**
     * 武器規格表
     * salvoSize: 每次攻擊齊射發射之彈藥/載具實彈數（用於逐枚反導飽和計算）
     * interceptBy: ['bmd', 'mrad', 'shorad'] — 哪些防空層級可以攔截該武器
     * interceptMult: 對防空單發攔截機率 (pk) 之突防折減係數 (0.42=高超音速極難攔截, 0.55=匿蹤)
     */
    const SYSTEMS = {
        // =====================================================================
        // 一、短程彈道與遠程火箭體系 (MLRS / SRBM, 80–1,000 km)
        // =====================================================================
        phl191_rocket: {
            id: 'phl191_rocket', name: 'PHL-191 遠程箱式火箭砲 (370mm)', short: 'PHL-191',
            category: 'MLRS', rangeKm: 320, minRangeKm: 30, speedMach: 4.0, salvoSize: 16,
            trajectory: 'ballistic_mid', atk: 38, ammoDefault: 5, facDmg: 18,
            targetDomains: ['land', 'missile', 'air'], allowEmptyFacility: true,
            interceptBy: ['mrad', 'shorad', 'bmd'], interceptMult: 0.90,
            vs: { land: 1.35, facility: 1.25, air: 1.15 },
            desc: '單波 16 發廉價飽和覆蓋臺灣西部紅灘、雷達與防空陣地，極適合消耗敵防空彈庫。'
        },
        df15b_16_srbm: {
            id: 'df15b_16_srbm', name: 'DF-15B / DF-16 短程彈道飛彈', short: 'DF-16 SRBM',
            category: 'SRBM', rangeKm: 950, minRangeKm: 120, speedMach: 7.5, salvoSize: 10,
            trajectory: 'ballistic_high', atk: 54, ammoDefault: 4, facDmg: 36,
            targetDomains: ['land', 'missile', 'air'], allowEmptyFacility: true,
            interceptBy: ['bmd'], interceptMult: 0.95,
            vs: { air: 1.65, facility: 1.65, land: 1.15, missile: 1.30 },
            desc: '單波 10 枚高拋末端俯衝，僅高層 BMD 可攔截；專拆跑道、露天機坪與指揮所。'
        },
        gmlrs_m31: {
            id: 'gmlrs_m31', name: 'M31 GMLRS 精準火箭彈', short: 'GMLRS',
            category: 'MLRS', rangeKm: 95, minRangeKm: 0, speedMach: 2.5, salvoSize: 12,
            trajectory: 'ballistic_mid', atk: 40, ammoDefault: 5, facDmg: 16,
            targetDomains: ['land', 'missile', 'sea'], allowEmptyFacility: true,
            interceptBy: ['shorad', 'mrad'], interceptMult: 0.92,
            vs: { land: 1.45, amphib: 1.35, facility: 1.25 },
            desc: 'HIMARS 標配單波 12 發精準導引火箭，對搶灘登陸兵與集結裝甲群殺傷極高。'
        },
        atacms_m57: {
            id: 'atacms_m57', name: 'MGM-140 ATACMS / PrSM 戰術彈道飛彈', short: 'ATACMS/PrSM',
            category: 'SRBM', rangeKm: 360, minRangeKm: 40, speedMach: 3.5, salvoSize: 6,
            trajectory: 'ballistic_high', atk: 52, ammoDefault: 3, facDmg: 32,
            strategicPool: true,
            targetDomains: ['land', 'missile', 'air'], allowEmptyFacility: true,
            interceptBy: ['bmd'], interceptMult: 0.85,
            vs: { facility: 1.55, air: 1.55, land: 1.30, missile: 1.35 },
            desc: '跨海／越線源頭打擊前沿機場、集結港與 S-400／火箭軍陣地（耗戰略彈藥）。'
        },
        iskander_m: {
            id: 'iskander_m', name: '9K720 伊斯坎德爾-M 準彈道飛彈', short: 'Iskander-M',
            category: 'SRBM', rangeKm: 520, minRangeKm: 50, speedMach: 6.5, salvoSize: 8,
            trajectory: 'ballistic_high', atk: 54, ammoDefault: 4, facDmg: 36,
            targetDomains: ['land', 'missile', 'air'], allowEmptyFacility: true,
            interceptBy: ['bmd'], interceptMult: 0.78,
            vs: { air: 1.55, facility: 1.65, land: 1.20 },
            desc: '單波 8 枚具末端拉起機動與誘餌彈，打擊機場、能源與防空陣地。'
        },

        // =====================================================================
        // 二、中程彈道、高超音速與反艦彈道體系 (MRBM / ASBM / HGV, 1,500–2,500 km)
        // =====================================================================
        df17_hgv: {
            id: 'df17_hgv', name: 'DF-17 高超音速滑翔飛彈 (HGV)', short: 'DF-17 HGV',
            category: 'HGV', rangeKm: 2000, minRangeKm: 250, speedMach: 10.0, salvoSize: 6,
            trajectory: 'hypersonic_glide', atk: 58, ammoDefault: 3, facDmg: 34,
            targetDomains: ['land', 'missile', 'air', 'sea'], allowEmptyFacility: true,
            interceptBy: ['bmd'], interceptMult: 0.38,
            vs: { air: 1.60, facility: 1.55, missile: 1.60, land: 1.20, sea: 1.25 },
            desc: '單波 6 枚乘波滑翔變軌，對愛國者／神盾攔截機率壓低 62%，專拆防空與雷達網！'
        },
        df21d_asbm: {
            id: 'df21d_asbm', name: 'DF-21D 反艦彈道飛彈 (航艦殺手)', short: 'DF-21D ASBM',
            category: 'ASBM', rangeKm: 1650, minRangeKm: 250, speedMach: 10.0, salvoSize: 6,
            trajectory: 'ballistic_high', atk: 62, ammoDefault: 3, facDmg: 0,
            requiresISR: true,
            targetDomains: ['sea'], allowEmptyFacility: false,
            interceptBy: ['bmd'], interceptMult: 0.72,
            vs: { sea: 1.75, carrier: 1.95 },
            desc: '單波 6 枚專鎖定西太平洋美軍航艦群與神盾艦；極依賴衛星／前線 ISR 殺傷鏈。'
        },
        kinzhal_kh47: {
            id: 'kinzhal_kh47', name: 'Kh-47M2 匕首 空射彈道飛彈', short: 'Kinzhal',
            category: 'MRBM', rangeKm: 1400, minRangeKm: 150, speedMach: 9.0, salvoSize: 4,
            trajectory: 'hypersonic_glide', atk: 56, ammoDefault: 3, facDmg: 38,
            targetDomains: ['land', 'missile', 'air'], allowEmptyFacility: true,
            interceptBy: ['bmd'], interceptMult: 0.62,
            vs: { facility: 1.65, air: 1.50, missile: 1.45 },
            desc: '由 MiG-31K 防區外高空發射，貫穿堅固防空網與能源樞紐。'
        },

        // =====================================================================
        // 三、中遠程戰略彈道飛彈體系 (IRBM, 3,500–4,500 km)
        // =====================================================================
        df26_irbm_land: {
            id: 'df26_irbm_land', name: 'DF-26 中遠程彈道飛彈 (對地常規)', short: 'DF-26 對地',
            category: 'IRBM', rangeKm: 4000, minRangeKm: 450, speedMach: 14.0, salvoSize: 6,
            trajectory: 'ballistic_high', atk: 64, ammoDefault: 3, facDmg: 44,
            targetDomains: ['land', 'missile', 'air'], allowEmptyFacility: true,
            interceptBy: ['bmd'], interceptMult: 0.64,
            vs: { air: 1.75, facility: 1.85, land: 1.25 },
            desc: '「關島快遞」單波 6 枚自內陸直擊沖繩嘉手納與第一島鏈基地（攻擊日本將觸發安保第 5 條！）。'
        },
        df26b_irbm_asbm: {
            id: 'df26b_irbm_asbm', name: 'DF-26B 中遠程反艦彈道飛彈', short: 'DF-26B 反艦',
            category: 'ASBM', rangeKm: 4000, minRangeKm: 450, speedMach: 14.0, salvoSize: 4,
            trajectory: 'ballistic_high', atk: 66, ammoDefault: 2, facDmg: 0,
            requiresISR: true,
            targetDomains: ['sea'], allowEmptyFacility: false,
            interceptBy: ['bmd'], interceptMult: 0.62,
            vs: { sea: 1.70, carrier: 2.00 },
            desc: '超遠距反航艦彈道型，將美軍 CVN 航艦群拒止於第二島鏈之外（需前線 ISR 鎖定）。'
        },

        // =====================================================================
        // 四、長程巡弋飛彈體系 (LACM / ALCM / SLCM, 500–2,500 km)
        // =====================================================================
        cj10_lacm: {
            id: 'cj10_lacm', name: 'CJ-10 / CJ-100 長劍陸基／艦載巡弋飛彈', short: 'CJ-10 巡弋',
            category: 'LACM', rangeKm: 1800, minRangeKm: 100, speedMach: 0.85, salvoSize: 10,
            trajectory: 'cruise_low', atk: 50, ammoDefault: 4, facDmg: 36,
            targetDomains: ['land', 'missile', 'air'], allowEmptyFacility: true,
            interceptBy: ['mrad', 'shorad', 'bmd'], interceptMult: 0.92,
            vs: { facility: 1.75, air: 1.45, missile: 1.35 },
            desc: '單波 10 枚低空地形匹配繞飛山脈，專精打擊指揮中樞、電網變電所與洞庫入口。'
        },
        hf2e_lacm: {
            id: 'hf2e_lacm', name: '雄風二E / 雄昇 增程巡弋飛彈', short: '雄二E 巡弋',
            category: 'LACM', rangeKm: 1150, minRangeKm: 80, speedMach: 0.85, salvoSize: 8,
            trajectory: 'cruise_low', atk: 50, ammoDefault: 4, facDmg: 36,
            targetDomains: ['land', 'missile', 'air'], allowEmptyFacility: true,
            interceptBy: ['mrad', 'shorad', 'bmd'], interceptMult: 0.88,
            vs: { facility: 1.75, air: 1.55, missile: 1.45 },
            desc: '國軍源頭打擊主力，涵蓋東南沿海機場與雷達（注意：深打擊內陸核常兼備 61 基地將推升核危機！）。'
        },
        tomahawk_tlam: {
            id: 'tomahawk_tlam', name: 'RGM/UGM-109 戰斧長程巡弋飛彈', short: 'Tomahawk',
            category: 'LACM', rangeKm: 1650, minRangeKm: 100, speedMach: 0.80, salvoSize: 12,
            trajectory: 'cruise_low', atk: 54, ammoDefault: 3, facDmg: 38,
            targetDomains: ['land', 'missile', 'air'], allowEmptyFacility: true,
            interceptBy: ['mrad', 'shorad', 'bmd'], interceptMult: 0.85,
            vs: { facility: 1.80, air: 1.55, missile: 1.50 },
            desc: '單波 12 枚 VLS 齊射，精準癱瘓中國東南沿海機場、軍港與防空雷達（艦艇耗盡須返港重裝）。'
        },
        jassm_er: {
            id: 'jassm_er', name: 'AGM-158B JASSM-ER 匿蹤巡弋飛彈', short: 'JASSM-ER',
            category: 'LACM', rangeKm: 1000, minRangeKm: 60, speedMach: 0.85, salvoSize: 10,
            trajectory: 'cruise_low', atk: 56, ammoDefault: 3, facDmg: 38,
            strategicPool: true,
            targetDomains: ['land', 'missile', 'air'], allowEmptyFacility: true,
            interceptBy: ['mrad', 'shorad'], interceptMult: 0.54,
            vs: { facility: 1.75, air: 1.60, missile: 1.50 },
            desc: '單波 10 枚低可偵測匿蹤巡弋飛彈，大幅壓低紅方防空單發攔截率。'
        },
        kalibr_3m14: {
            id: 'kalibr_3m14', name: '3M-14 口徑 海基長程巡弋飛彈', short: 'Kalibr',
            category: 'LACM', rangeKm: 1500, minRangeKm: 90, speedMach: 0.85, salvoSize: 10,
            trajectory: 'cruise_low', atk: 48, ammoDefault: 4, facDmg: 34,
            targetDomains: ['land', 'missile', 'air'], allowEmptyFacility: true,
            interceptBy: ['mrad', 'shorad', 'bmd'], interceptMult: 0.95,
            vs: { facility: 1.70, air: 1.40 },
            desc: '黑海艦隊遠距發射，橫越烏克蘭全境打擊基輔指揮所、機場與發電廠。'
        },
        storm_shadow: {
            id: 'storm_shadow', name: '風暴陰影 / SCALP-EG 匿蹤巡弋飛彈', short: 'Storm Shadow',
            category: 'LACM', rangeKm: 560, minRangeKm: 40, speedMach: 0.90, salvoSize: 6,
            trajectory: 'cruise_low', atk: 54, ammoDefault: 3, facDmg: 42,
            strategicPool: true,
            targetDomains: ['land', 'missile', 'sea', 'air'], allowEmptyFacility: true,
            interceptBy: ['mrad', 'shorad'], interceptMult: 0.54,
            vs: { facility: 1.85, sea: 1.55, air: 1.45 },
            desc: '英法援烏低可偵測巡弋飛彈，專打克里米亞黑海艦隊、刻赤大橋與俄軍前線指揮所。'
        },

        // =====================================================================
        // 五、反艦飛彈與自殺無人艇體系 (ASCM / USV, 60–1,000 km)
        // =====================================================================
        hf2_hf3_ascm: {
            id: 'hf2_hf3_ascm', name: '雄風二型／雄三增程 超音速反艦飛彈', short: '雄二/雄三ER',
            category: 'ASCM', rangeKm: 360, minRangeKm: 0, speedMach: 3.0, salvoSize: 8,
            trajectory: 'sea_skimming', atk: 50, ammoDefault: 4, facDmg: 10,
            targetDomains: ['sea'], allowEmptyFacility: false,
            interceptBy: ['mrad', 'shorad'], interceptMult: 0.68,
            vs: { sea: 1.55, amphib: 1.95 },
            desc: '單波 8 枚 3 馬赫超音速掠海突防，橫跨整個臺灣海峽獵殺 075/071 兩棲艦與滾裝船！'
        },
        harpoon_cdds: {
            id: 'harpoon_cdds', name: 'RGM-84L 岸置魚叉反艦飛彈', short: '岸置魚叉',
            category: 'ASCM', rangeKm: 240, minRangeKm: 0, speedMach: 0.85, salvoSize: 12,
            trajectory: 'sea_skimming', atk: 44, ammoDefault: 5, facDmg: 8,
            targetDomains: ['sea'], allowEmptyFacility: false,
            interceptBy: ['mrad', 'shorad'], interceptMult: 0.90,
            vs: { sea: 1.45, amphib: 1.85 },
            desc: '單波 12 枚大彈量飽和齊射，配合雄三高低速搭配壓垮共軍驅逐艦 VLS 防禦。'
        },
        lrasm_agm158c: {
            id: 'lrasm_agm158c', name: 'AGM-158C LRASM 匿蹤遠程反艦飛彈', short: 'LRASM',
            category: 'ASCM', rangeKm: 930, minRangeKm: 50, speedMach: 0.85, salvoSize: 12,
            trajectory: 'sea_skimming', atk: 64, ammoDefault: 3, facDmg: 0,
            strategicPool: true,
            targetDomains: ['sea'], allowEmptyFacility: false,
            interceptBy: ['mrad', 'shorad'], interceptMult: 0.48,
            vs: { sea: 1.75, amphib: 2.15 },
            desc: '美軍 B-1B 防區外主力（單波 12 枚匿蹤自主尋標），一輪齊射即可癱瘓兩棲編隊。'
        },
        type12_er_ascm: {
            id: 'type12_er_ascm', name: '日本 12 式地對艦飛彈 (能力向上型)', short: '12式ER',
            category: 'ASCM', rangeKm: 950, minRangeKm: 40, speedMach: 0.90, salvoSize: 8,
            trajectory: 'sea_skimming', atk: 50, ammoDefault: 4, facDmg: 18,
            targetDomains: ['sea', 'land'], allowEmptyFacility: false,
            interceptBy: ['mrad', 'shorad'], interceptMult: 0.74,
            vs: { sea: 1.65, amphib: 1.90, facility: 1.25 },
            desc: '陸上自衛隊部署於宮古／石垣，封鎖宮古海峽；日本有限 ROE 下僅打擊海上威脅。'
        },
        yj18_yj21_ascm: {
            id: 'yj18_yj21_ascm', name: 'YJ-18 / YJ-21 艦載超音速／高超音速反艦飛彈', short: 'YJ-21/18',
            category: 'ASCM', rangeKm: 650, minRangeKm: 30, speedMach: 6.0, salvoSize: 8,
            trajectory: 'sea_skimming', atk: 52, ammoDefault: 4, facDmg: 0,
            targetDomains: ['sea'], allowEmptyFacility: false,
            interceptBy: ['bmd', 'mrad', 'shorad'], interceptMult: 0.58,
            vs: { sea: 1.60, carrier: 1.75 },
            desc: '055 大驅與轟-6K 主力反艦彈種，末端高速俯衝突防。'
        },
        neptune_r360: {
            id: 'neptune_r360', name: 'R-360 海王星反艦／改進型對地飛彈', short: '海王星',
            category: 'ASCM', rangeKm: 360, minRangeKm: 20, speedMach: 0.85, salvoSize: 6,
            trajectory: 'sea_skimming', atk: 48, ammoDefault: 4, facDmg: 22,
            targetDomains: ['sea', 'land'], allowEmptyFacility: true,
            interceptBy: ['mrad', 'shorad'], interceptMult: 0.82,
            vs: { sea: 1.85, facility: 1.35 },
            desc: '擊沉莫斯科號之烏軍國造反艦飛彈，具對克里米亞雷達與港口之對地改進能力。'
        },
        usv_swarm: {
            id: 'usv_swarm', name: '不對稱自殺無人艇蜂群 (快奇 / Magura V5)', short: 'USV蜂群',
            category: 'USV', rangeKm: 90, minRangeKm: 0, speedMach: 0.08, salvoSize: 10,
            trajectory: 'direct', atk: 44, ammoDefault: 4, facDmg: 10,
            targetDomains: ['sea'], allowEmptyFacility: false,
            interceptBy: ['shorad'], interceptMult: 0.55,
            vs: { sea: 1.50, amphib: 2.05 },
            desc: '低矮貼水高速無人艇蜂群，無法被長程防空飛彈攔截，對兩棲艦、滾裝船與黑海艦隊致命！'
        },

        // =====================================================================
        // 六、長程無人機與 FPV 戰術無人機
        // =====================================================================
        lyutyi_uav: {
            id: 'lyutyi_uav', name: 'Lyutyi 長程深打擊自殺無人機', short: '深打擊UAV',
            category: 'DRONE', rangeKm: 950, minRangeKm: 60, speedMach: 0.25, salvoSize: 14,
            trajectory: 'cruise_low', atk: 34, ammoDefault: 4, facDmg: 30,
            targetDomains: ['land', 'air', 'missile'], allowEmptyFacility: true,
            interceptBy: ['shorad', 'mrad'], interceptMult: 1.0,
            vs: { facility: 1.75, air: 1.35 },
            desc: '單波 14 架低成本深打擊機群，消耗俄方防空攔截彈並癱瘓煉油廠與機場。'
        },
        shahed_136: {
            id: 'shahed_136', name: 'Shahed-136 / Geran-2 滯空無人機群', short: 'Shahed群',
            category: 'DRONE', rangeKm: 1100, minRangeKm: 60, speedMach: 0.22, salvoSize: 18,
            trajectory: 'cruise_low', atk: 32, ammoDefault: 4, facDmg: 26,
            targetDomains: ['land', 'air', 'missile'], allowEmptyFacility: true,
            interceptBy: ['shorad', 'mrad'], interceptMult: 1.05,
            vs: { facility: 1.60, air: 1.25 },
            desc: '單波 18 架飽和誘餌襲擊，專為洗空烏軍昂貴愛國者攔截彈庫並重創電網。'
        },
        fpv_swarm: {
            id: 'fpv_swarm', name: '光纖／AI 終端導引 FPV 突擊群', short: 'FPV蜂群',
            category: 'DRONE', rangeKm: 75, minRangeKm: 0, speedMach: 0.15, salvoSize: 12,
            trajectory: 'direct', atk: 36, ammoDefault: 6, facDmg: 8,
            targetDomains: ['land', 'missile'], allowEmptyFacility: false,
            interceptBy: ['shorad'], interceptMult: 0.70,
            vs: { land: 1.55, armored: 1.65 },
            desc: '2025–2026 戰場主宰：光纖抗電戰 FPV 蜂群精準獵殺裝甲車與火砲。'
        },

        // =====================================================================
        // 七、空軍制空、防空、水下魚雷與地面聯合兵種武器
        // =====================================================================
        bvr_aam_blue: {
            id: 'bvr_aam_blue', name: 'AIM-120D AMRAAM + Viper Shield 電戰', short: '空戰/對地',
            category: 'AIR', rangeKm: 180, minRangeKm: 0, speedMach: 4.0, salvoSize: 6,
            trajectory: 'air_strike', atk: 42, ammoDefault: 4, facDmg: 16,
            targetDomains: ['air', 'sea', 'land', 'missile'], allowEmptyFacility: true,
            interceptBy: ['mrad', 'shorad'], interceptMult: 0.80,
            vs: { air: 1.40, sea: 1.25, land: 1.15 },
            desc: '超視距空戰與精準空對海／對地打擊（受出擊循環油料限制，耗盡須返場整補）。'
        },
        bvr_aam_red: {
            id: 'bvr_aam_red', name: 'PL-15 超視距空對空／鷹擊空射套件', short: 'PL-15/打擊',
            category: 'AIR', rangeKm: 220, minRangeKm: 0, speedMach: 4.2, salvoSize: 6,
            trajectory: 'air_strike', atk: 46, ammoDefault: 4, facDmg: 20,
            targetDomains: ['air', 'sea', 'land', 'missile'], allowEmptyFacility: true,
            interceptBy: ['mrad', 'shorad'], interceptMult: 0.76,
            vs: { air: 1.45, land: 1.25, facility: 1.25 },
            desc: 'J-20 匿蹤制空壓制與 J-16 防區外打擊（須定期返回完整跑道基地加油掛彈）。'
        },
        umpk_glide: {
            id: 'umpk_glide', name: 'UMPK 滑翔修正炸彈 (FAB-500/1500)', short: '滑翔炸彈',
            category: 'AIR', rangeKm: 110, minRangeKm: 0, speedMach: 0.9, salvoSize: 6,
            trajectory: 'air_strike', atk: 46, ammoDefault: 4, facDmg: 26,
            targetDomains: ['land', 'missile', 'air'], allowEmptyFacility: true,
            interceptBy: ['mrad'], interceptMult: 0.78,
            vs: { land: 1.45, facility: 1.45 },
            desc: '俄軍 Su-34 防區外投擲，重創陣地與城鎮守軍。'
        },
        mk48_torpedo: {
            id: 'mk48_torpedo', name: 'Mk-48 ADCAP 重型線導魚雷', short: 'Mk-48 魚雷',
            category: 'SUB', rangeKm: 85, minRangeKm: 0, speedMach: 0.1, salvoSize: 4,
            trajectory: 'direct', atk: 58, ammoDefault: 5, facDmg: 0,
            targetDomains: ['sea'], allowEmptyFacility: false,
            interceptBy: [], interceptMult: 0,
            vs: { sea: 1.65, amphib: 2.10, sub: 1.45 },
            desc: '水下致命獵殺：完全無法被防空網攔截，重創 075/071 兩棲艦與滾裝船（耗盡須返港裝填）。'
        },
        yu6_torpedo: {
            id: 'yu6_torpedo', name: '魚-6 / 鷹擊-18 潛射反艦套件', short: '潛射反艦',
            category: 'SUB', rangeKm: 150, minRangeKm: 0, speedMach: 2.5, salvoSize: 4,
            trajectory: 'sea_skimming', atk: 46, ammoDefault: 4, facDmg: 0,
            targetDomains: ['sea'], allowEmptyFacility: false,
            interceptBy: ['shorad'], interceptMult: 0.65,
            vs: { sea: 1.50, carrier: 1.65, sub: 1.30 },
            desc: '潛伏臺灣東部深海與巴士海峽，伏擊馳援航艦群與水面艦艇。'
        },
        sam_bmd_engage: {
            id: 'sam_bmd_engage', name: '防空接戰 (愛國者 PAC-3 / 天弓三型)', short: '對空接戰',
            category: 'SAM', rangeKm: 160, minRangeKm: 0, speedMach: 4.5, salvoSize: 4,
            trajectory: 'air_strike', atk: 36, ammoDefault: 4, facDmg: 0,
            targetDomains: ['air'], allowEmptyFacility: false,
            interceptBy: [], interceptMult: 0,
            vs: { air: 1.85 },
            desc: '主動驅離射程內敵方戰機，並於敵方飛彈來襲時自動以 Shoot-Look-Shoot (2攔1) 逐枚攔截！'
        },
        sam_s400_engage: {
            id: 'sam_s400_engage', name: 'S-400 / HQ-9B 長程防空接戰', short: '長程防空',
            category: 'SAM', rangeKm: 240, minRangeKm: 0, speedMach: 5.0, salvoSize: 4,
            trajectory: 'air_strike', atk: 36, ammoDefault: 4, facDmg: 0,
            targetDomains: ['air'], allowEmptyFacility: false,
            interceptBy: [], interceptMult: 0,
            vs: { air: 1.85 },
            desc: '廣域防空拒止圈，主動以 2 攔 1 接戰射程內來襲巡弋與短程彈道飛彈。'
        },
        ground_infantry: {
            id: 'ground_infantry', name: '合成步兵／標槍反戰車／刺針防空', short: '步兵反甲',
            category: 'LAND', rangeKm: 42, minRangeKm: 0, speedMach: 0, salvoSize: 1,
            trajectory: 'direct', atk: 24, ammoDefault: 6, facDmg: 6,
            targetDomains: ['land', 'missile'], allowEmptyFacility: false,
            interceptBy: [], interceptMult: 0,
            vs: { land: 1.05, armored: 1.15 },
            desc: '城鎮、丘陵與紅灘近距阻絕防禦，擅長消耗搶灘兩棲旅。'
        },
        ground_armor: {
            id: 'ground_armor', name: '主力戰車 (M1A2T/豹2/99A) 與自走砲', short: '裝甲突擊',
            category: 'LAND', rangeKm: 45, minRangeKm: 0, speedMach: 0, salvoSize: 1,
            trajectory: 'direct', atk: 42, ammoDefault: 6, facDmg: 10,
            targetDomains: ['land', 'missile'], allowEmptyFacility: false,
            interceptBy: [], interceptMult: 0,
            vs: { land: 1.25, armored: 1.15 },
            desc: '高機動力與重火力突擊，專責反擊紅灘橋頭堡或正面突破防線。'
        },
        amphib_assault: {
            id: 'amphib_assault', name: '05 式兩棲突擊車與登陸合成營', short: '兩棲強攻',
            category: 'LAND', rangeKm: 42, minRangeKm: 0, speedMach: 0, salvoSize: 1,
            trajectory: 'direct', atk: 36, ammoDefault: 5, facDmg: 10,
            targetDomains: ['land', 'missile'], allowEmptyFacility: false,
            interceptBy: [], interceptMult: 0,
            vs: { land: 1.15 },
            desc: '僅能於紅色海灘或港口搶灘上岸；受海象大浪與海岸水雷嚴重威脅！'
        },
        naval_gun_close: {
            id: 'naval_gun_close', name: '艦砲／近防系統 (岸轟與護航)', short: '艦砲支援',
            category: 'SEA', rangeKm: 60, minRangeKm: 0, speedMach: 0, salvoSize: 2,
            trajectory: 'direct', atk: 24, ammoDefault: 5, facDmg: 12,
            targetDomains: ['sea', 'land'], allowEmptyFacility: false,
            interceptBy: [], interceptMult: 0,
            vs: { land: 1.0, sea: 1.0 },
            desc: '兩棲艦與水面艦近距護航與灘頭支援。'
        }
    };

    /**
     * 多層 IAMD 實彈反導彈庫規格 (Shoot-Look-Shoot 逐枚攔截模型)
     * - maxInterceptors : 單一單位實彈備彈數（例如神盾艦 VLS 32 枚、愛國者營 24 枚）
     * - maxEngage       : 單一來襲波次最多可同時追蹤接戰之目標枚數（通道上限！）
     * - shotsPerTarget  : 每枚來襲目標發射幾枚攔截彈（2 = 雙發齊攔，聯合攔截率 = 1-(1-pk)^2）
     * - singlePk        : 單枚攔截彈基礎命中率 (0..1)
     * - vlsPortOnly     : 是否為艦載 VLS（禁止在海上野戰整補，必須返港重裝填！）
     */
    const IAMD_PROFILES = {
        pac3_tk3: {
            name: '愛國者 PAC-3 MSE / 天弓三型營',
            layers: ['bmd', 'mrad', 'shorad'],
            radiusKm: 135,
            singlePk: 0.56,
            shotsPerTarget: 2,
            maxEngage: 8,
            maxInterceptors: 24,
            vlsPortOnly: false
        },
        aegis_bmd: {
            name: '神盾艦 VLS (SM-3 / SM-6 區域反導)',
            layers: ['bmd', 'mrad', 'shorad'],
            radiusKm: 195,
            singlePk: 0.58,
            shotsPerTarget: 2,
            maxEngage: 10,
            maxInterceptors: 32,
            vlsPortOnly: true
        },
        hq9b_s400: {
            name: 'HQ-9B / S-400 區域防空反導營',
            layers: ['bmd', 'mrad', 'shorad'],
            radiusKm: 205,
            singlePk: 0.52,
            shotsPerTarget: 2,
            maxEngage: 8,
            maxInterceptors: 24,
            vlsPortOnly: false
        },
        hhq9_ddg: {
            name: '055/052D VLS (HHQ-9B 艦隊區域防空)',
            layers: ['mrad', 'shorad', 'bmd'],
            radiusKm: 155,
            singlePk: 0.48,
            shotsPerTarget: 2,
            maxEngage: 8,
            maxInterceptors: 32,
            vlsPortOnly: true
        },
        cap_fighter: {
            name: '戰機空中巡邏攔截 (CAP)',
            layers: ['mrad', 'shorad'],
            radiusKm: 125,
            singlePk: 0.42,
            shotsPerTarget: 1,
            maxEngage: 4,
            maxInterceptors: 6,
            vlsPortOnly: false
        },
        ciws_escort: {
            name: '艦艇近防／短程防空 (CIWS / 海紅旗-10)',
            layers: ['shorad'],
            radiusKm: 45,
            singlePk: 0.34,
            shotsPerTarget: 1,
            maxEngage: 4,
            maxInterceptors: 10,
            vlsPortOnly: true
        }
    };

    function get(id) {
        return SYSTEMS[id] || SYSTEMS.ground_infantry;
    }

    return { CATEGORIES, SYSTEMS, IAMD_PROFILES, get };
})();
