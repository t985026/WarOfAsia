/**
 * WarOfAsia 多戰區六邊形模擬戰資料庫 (data.js)
 * 包含：
 * 1) 臺海戰爭 (Taiwan Strait Theater) — 依據公開 OSINT 與 CSIS 2023 報告精確佈局
 * 2) 烏俄戰爭 (Russo-Ukrainian War Theater) — 依據 2022–2024 實際戰線與部隊建制
 */
window.HEX_WARGAME_THEATERS = {
    // 真實兵推彈藥艙、攔截彈與偵察參數 (Realism Layer)
    UNIT_REALISM: {
        // Taiwan Blue
        tw_inf:      { ammoMax: 6, interceptors: 0, interceptRate: 0,    vision: 2 },
        tw_mech:     { ammoMax: 6, interceptors: 0, interceptRate: 0,    vision: 2 },
        tw_ascm:     { ammoMax: 4, interceptors: 0, interceptRate: 0,    vision: 3 },
        tw_sam:      { ammoMax: 4, interceptors: 5, interceptRate: 0.36, vision: 4 },
        tw_f16:      { ammoMax: 4, interceptors: 2, interceptRate: 0.20, vision: 4 },
        tw_corvette: { ammoMax: 4, interceptors: 2, interceptRate: 0.18, vision: 3 },
        tw_hf2e:     { ammoMax: 3, interceptors: 0, interceptRate: 0,    vision: 3 },
        tw_himars:   { ammoMax: 4, interceptors: 0, interceptRate: 0,    vision: 3 },
        tw_reserve:  { ammoMax: 5, interceptors: 0, interceptRate: 0,    vision: 2 },
        us_sub:      { ammoMax: 5, interceptors: 0, interceptRate: 0,    vision: 3, asw: true },
        us_bomber:   { ammoMax: 3, interceptors: 0, interceptRate: 0,    vision: 4 },
        us_carrier:  { ammoMax: 6, interceptors: 6, interceptRate: 0.34, vision: 5, asw: true },
        // Taiwan Red
        pla_amphib:  { ammoMax: 5, interceptors: 0, interceptRate: 0,    vision: 2 },
        pla_airborne:{ ammoMax: 4, interceptors: 0, interceptRate: 0,    vision: 3 },
        pla_mech:    { ammoMax: 5, interceptors: 0, interceptRate: 0,    vision: 2 },
        pla_ship:    { ammoMax: 3, interceptors: 1, interceptRate: 0.12, vision: 3 },
        pla_ddg:     { ammoMax: 5, interceptors: 5, interceptRate: 0.32, vision: 4, asw: true },
        pla_sub:     { ammoMax: 4, interceptors: 0, interceptRate: 0,    vision: 3, asw: true },
        pla_j20:     { ammoMax: 4, interceptors: 2, interceptRate: 0.22, vision: 4 },
        pla_df:      { ammoMax: 3, interceptors: 0, interceptRate: 0,    vision: 3 },
        // Ukraine Blue
        ua_tdf:      { ammoMax: 6, interceptors: 0, interceptRate: 0,    vision: 2 },
        ua_mech:     { ammoMax: 6, interceptors: 0, interceptRate: 0,    vision: 2 },
        ua_himars:   { ammoMax: 4, interceptors: 0, interceptRate: 0,    vision: 3 },
        ua_fpv:      { ammoMax: 5, interceptors: 0, interceptRate: 0,    vision: 4 },
        ua_patriot:  { ammoMax: 4, interceptors: 5, interceptRate: 0.38, vision: 4 },
        ua_neptune:  { ammoMax: 4, interceptors: 0, interceptRate: 0,    vision: 3 },
        ua_air:      { ammoMax: 4, interceptors: 2, interceptRate: 0.20, vision: 4 },
        // Ukraine Red
        ru_btg:      { ammoMax: 5, interceptors: 0, interceptRate: 0,    vision: 2 },
        ru_tank:     { ammoMax: 5, interceptors: 0, interceptRate: 0,    vision: 2 },
        ru_vdv:      { ammoMax: 4, interceptors: 0, interceptRate: 0,    vision: 3 },
        ru_iskander: { ammoMax: 3, interceptors: 0, interceptRate: 0,    vision: 3 },
        ru_s400:     { ammoMax: 4, interceptors: 5, interceptRate: 0.35, vision: 4 },
        ru_su34:     { ammoMax: 4, interceptors: 1, interceptRate: 0.16, vision: 4 },
        ru_fleet:    { ammoMax: 4, interceptors: 3, interceptRate: 0.24, vision: 4, asw: true },
        ru_shahed:   { ammoMax: 2, interceptors: 0, interceptRate: 0,    vision: 3 }
    },

    // 共通地形定義
    TERRAINS: {
        deep_sea: { name: '深海', color: '#142d47', stroke: '#1b3b5c', def: 0, moveLand: 99, moveSea: 1, moveAir: 1 },
        coastal:  { name: '近海/海峽', color: '#1e4a6b', stroke: '#275f8a', def: 0, moveLand: 99, moveSea: 1, moveAir: 1 },
        river:    { name: '大河 (第聶伯河)', color: '#265c85', stroke: '#3172a3', def: -1, moveLand: 3, moveSea: 1, moveAir: 1 },
        beach:    { name: '登陸海灘', color: '#b59c6b', stroke: '#9b8355', def: -1, moveLand: 1, moveSea: 99, moveAir: 1 },
        plain:    { name: '平原/農地', color: '#3b6645', stroke: '#2f5337', def: 0, moveLand: 1, moveSea: 99, moveAir: 1 },
        steppe:   { name: '烏東草原', color: '#58693e', stroke: '#485732', def: 0, moveLand: 1, moveSea: 99, moveAir: 1 },
        forest:   { name: '丘陵/林地', color: '#2a4734', stroke: '#1f3627', def: 3, moveLand: 2, moveSea: 99, moveAir: 1 },
        mountain: { name: '山地 (中央山脈)', color: '#5e5a54', stroke: '#4a4641', def: 5, moveLand: 3, moveSea: 99, moveAir: 1 },
        city:     { name: '都會/工業區', color: '#586375', stroke: '#424b59', def: 4, moveLand: 1, moveSea: 99, moveAir: 1 },
        mainland: { name: '內陸/集結地', color: '#4c3f39', stroke: '#3b302b', def: 2, moveLand: 1, moveSea: 99, moveAir: 1 },
        belarus:  { name: '白俄/俄境後方', color: '#463a3e', stroke: '#352c2f', def: 2, moveLand: 1, moveSea: 99, moveAir: 1 }
    },

    // 共通設施定義
    FACILITIES: {
        hq: {
            name: '戰區聯合作戰指揮所', icon: '🏛', cost: 0, def: 4, cpIncome: 20,
            capturable: true, isKey: true, canBuild: ['land', 'air'],
            desc: '戰區核心指管與後勤樞紐，失守將重創戰局。'
        },
        port: {
            name: '軍港 / 關鍵港口', icon: '⚓', cost: 45, def: 2, cpIncome: 12,
            capturable: true, isKey: true, canBuild: ['sea'],
            desc: '海上補給與兩棲艦隊整補核心（奪取與否決定登陸續戰力）。'
        },
        airbase: {
            name: '空軍基地 / 機場', icon: '🛫', cost: 50, def: 2, cpIncome: 10,
            capturable: true, isKey: true, canBuild: ['air'],
            desc: '部署戰機與轟炸機；無強化機堡保護時，地面戰機極易遭飛彈毀傷。'
        },
        has: {
            name: '強化機堡 / 地下洞庫 (HAS)', icon: '🛡️', cost: 35, def: 5, cpIncome: 4,
            capturable: true, isKey: false, canBuild: ['air'],
            desc: '如佳山洞庫或強化機堡，減少地面戰機遭飛彈打擊 45% 傷害。'
        },
        sam_battery: {
            name: '防空飛彈陣地', icon: '📡', cost: 40, def: 3, cpIncome: 0,
            capturable: true, isKey: false, canBuild: [],
            desc: '強化相鄰格對空與反飛彈攔截 (+3 防禦)。'
        },
        missile_site: {
            name: '火箭軍／長程砲兵陣地', icon: '🎯', cost: 45, def: 2, cpIncome: 5,
            capturable: true, isKey: false, canBuild: ['missile'],
            desc: '飛彈與長程火箭砲整補基地 (+20% 遠程打擊加成)。'
        },
        radar: {
            name: 'C4ISR 預警雷達站', icon: '📶', cost: 30, def: 2, cpIncome: 6,
            capturable: true, isKey: false, canBuild: [],
            desc: '提供預警與周圍友軍 +2 防禦。'
        },
        bridge: {
            name: '戰略大橋 (刻赤/跨河)', icon: '🌉', cost: 40, def: 2, cpIncome: 6,
            capturable: true, isKey: false, canBuild: [],
            desc: '維持前線陸上補給線之關鍵交通要道。'
        }
    },

    // =========================================================================
    // 戰區一：臺海戰爭 (Taiwan Strait 2026/2027) — 20x14 精確地理與實戰部署
    // =========================================================================
    taiwan: {
        id: 'taiwan',
        title: '臺海戰爭 (2026–2027)',
        subtitle: '每格 ≈ 46 km｜東部／南部戰區 & 火箭軍 61 基地 vs 國軍／美日聯防',
        cols: 20,
        rows: 14,
        blueName: '藍方 (國軍/美日)',
        redName: '紅方 (解放軍 PLA)',
        ammoLabel: 'LRASM 庫存',
        keyRuleText: '紅方奪取臺北衡山指揮所或 >= 3 處臺灣關鍵港/機場即勝；藍方守住至回合結束即勝。',
        scenarios: {
            base: {
                name: 'CSIS 基準情境 (2026 Base)',
                blueCp: 130, redCp: 155, ammo: 6,
                usArrivalTurn: 1, japanAccess: true, maxTurns: 12,
                desc: '美日於首日介入並開放沖繩嘉手納基地；LRASM 庫存 6 枚，火箭軍 61 基地位於內陸縱深。'
            },
            pessimistic: {
                name: '悲觀情境 (美軍延遲 D+7)',
                blueCp: 105, redCp: 190, ammo: 3,
                usArrivalTurn: 3, japanAccess: true, maxTurns: 12,
                desc: '紅軍增派南部戰區與額外東風飛彈旅，美軍於第 3 回合才介入作戰。'
            },
            alone: {
                name: '臺灣獨自防衛 (No U.S.)',
                blueCp: 120, redCp: 165, ammo: 0,
                usArrivalTurn: 99, japanAccess: false, maxTurns: 10,
                desc: '無美軍與駐日基地支援，驗證「無烏克蘭模式」下國軍獨立堅守。'
            },
            ragnarok: {
                name: '諸神黃昏 (日本中立)',
                blueCp: 110, redCp: 185, ammo: 2,
                usArrivalTurn: 2, japanAccess: false, maxTurns: 12,
                desc: '日本保持中立禁止使用嘉手納基地，僅剩核潛艦與遠程轟炸機支援。'
            },
            blitzkrieg: {
                name: '中共閃擊戰 (無外援・限10回合)',
                blueCp: 100, redCp: 210, ammo: 0,
                usArrivalTurn: 99, japanAccess: false, maxTurns: 10,
                desc: '紅方發動高強度突襲，火箭軍・空降兵・兩棲第一梯隊已前壓海峽；美日外援來不及介入，國軍必須死守 10 回合！'
            },
            csis_alone_10w: {
                name: 'CSIS 10週獨自防衛 (首日第一擊後)',
                blueCp: 110, redCp: 185, ammo: 0,
                usArrivalTurn: 99, japanAccess: false, maxTurns: 10,
                desc: '模擬開戰首日第一擊後：西部露天機場與水面艦重創，僅保留花蓮佳山洞庫 F-16V、雄二E、HIMARS、海鋒大隊與裝甲/後備旅，死守臺北 10 週！'
            }
        },
        units: {
            // 藍方：中華民國國軍 ＋ 美日聯防
            tw_inf: {
                id: 'tw_inf', faction: 'blue', name: '海岸守備步兵旅', short: '守備旅', icon: '🪖',
                domain: 'land', cost: 25, maxHp: 100, atk: 20, def: 23, move: 2, range: 1,
                canCapture: true, role: '第一線灘頭／城鎮防衛阻絕'
            },
            tw_mech: {
                id: 'tw_mech', faction: 'blue', name: '聯兵旅 (M1A2T/雲豹)', short: '聯兵旅', icon: '🛡️',
                domain: 'land', cost: 45, maxHp: 110, atk: 36, def: 27, move: 3, range: 1,
                canCapture: true, role: '裝甲機步機動反擊（M1A2T/CM-11/雲豹）'
            },
            tw_ascm: {
                id: 'tw_ascm', faction: 'blue', name: '海鋒大隊 (雄二/雄三/魚叉)', short: '雄風/魚叉', icon: '🚀',
                domain: 'missile', cost: 40, maxHp: 85, atk: 42, def: 13, move: 2, range: 4,
                vsSea: 1.55, vsAmphib: 1.8, canCapture: false, role: '岸置機動反艦飛彈＋長程火力（2026 持續換裝）'
            },
            tw_sam: {
                id: 'tw_sam', faction: 'blue', name: '愛國者三型/天弓三型', short: '防空營', icon: '⚡',
                domain: 'land', cost: 38, maxHp: 85, atk: 28, def: 18, move: 2, range: 2,
                vsAir: 1.6, vsMissile: 1.45, canCapture: false, role: '防空反彈道飛彈攔截'
            },
            tw_f16: {
                id: 'tw_f16', faction: 'blue', name: 'F-16V Block 70 (Viper Shield)', short: 'F-16V', icon: '✈️',
                domain: 'air', cost: 55, maxHp: 95, atk: 38, def: 22, move: 5, range: 2,
                vsAir: 1.35, vsSea: 1.25, canCapture: false, role: '全配 AN/ALQ-254(V)1 電戰系統（無洞庫易在地面受損）'
            },
            tw_corvette: {
                id: 'tw_corvette', faction: 'blue', name: '沱江級/成功級艦隊', short: '沱江艦', icon: '🚤',
                domain: 'sea', cost: 40, maxHp: 85, atk: 36, def: 16, move: 4, range: 2,
                vsSea: 1.35, vsAmphib: 1.55, canCapture: false, role: '高速不對稱反艦作戰'
            },
            tw_hf2e: {
                id: 'tw_hf2e', faction: 'blue', name: '雄二E 巡弋飛彈旅', short: '雄二E', icon: '💥',
                domain: 'missile', cost: 52, maxHp: 80, atk: 44, def: 12, move: 2, range: 6,
                vsFacility: 1.65, vsAir: 1.4, canCapture: false, role: '源頭壓制共軍機場與火箭軍陣地'
            },
            tw_himars: {
                id: 'tw_himars', faction: 'blue', name: 'HIMARS 海馬士火箭營', short: 'HIMARS', icon: '🎯',
                domain: 'missile', cost: 46, maxHp: 82, atk: 40, def: 13, move: 3, range: 4,
                vsLand: 1.45, vsFacility: 1.35, canCapture: false, role: '跨海灘頭與集結地精準火力覆蓋'
            },
            tw_reserve: {
                id: 'tw_reserve', faction: 'blue', name: '後備守備旅 (城鎮韌性)', short: '後備旅', icon: '🧱',
                domain: 'land', cost: 18, maxHp: 85, atk: 15, def: 24, move: 2, range: 1,
                canCapture: true, role: '低成本城鎮守備、拖延兩棲推進'
            },
            us_sub: {
                id: 'us_sub', faction: 'blue', name: '美軍維吉尼亞級 SSN', short: 'SSN', icon: '🐋',
                domain: 'sea', cost: 72, maxHp: 115, atk: 48, def: 30, move: 4, range: 2,
                stealth: true, vsSea: 1.55, vsAmphib: 1.85, canCapture: false, role: '水下滲透獵殺兩棲艦群'
            },
            us_bomber: {
                id: 'us_bomber', faction: 'blue', name: '美軍 B-1B (LRASM)', short: 'B-1B', icon: '🦅',
                domain: 'air', cost: 78, maxHp: 100, atk: 54, def: 18, move: 6, range: 5,
                usesAmmo: true, vsSea: 1.6, vsAmphib: 1.9, canCapture: false, role: '防區外遠程反艦（耗 LRASM）'
            },
            us_carrier: {
                id: 'us_carrier', faction: 'blue', name: '第七艦隊 CVN 航艦群', short: 'CVN', icon: '🛳',
                domain: 'sea', cost: 115, maxHp: 145, atk: 52, def: 32, move: 3, range: 3,
                vsAir: 1.25, vsSea: 1.3, canCapture: false, role: '高戰力但易遭 DF-21D/26 飽和鎖定'
            },

            // 紅方：中國人民解放軍 PLA（東部戰區／南部戰區／火箭軍）
            pla_amphib: {
                id: 'pla_amphib', faction: 'red', name: '73/72集團軍兩棲合成旅', short: '兩棲旅', icon: '🐊',
                domain: 'land', cost: 42, maxHp: 100, atk: 33, def: 22, move: 2, range: 1,
                canEmbark: true, canCapture: true, role: '05式突擊車跨海搶灘主力'
            },
            pla_airborne: {
                id: 'pla_airborne', faction: 'red', name: '空降兵軍 (駐鄂/前推)', short: '空降旅', icon: '🪂',
                domain: 'land', cost: 44, maxHp: 85, atk: 29, def: 16, move: 4, range: 1,
                airborne: true, canCapture: true, role: '運-20 跨海空降奪取機場與要點'
            },
            pla_mech: {
                id: 'pla_mech', faction: 'red', name: '東部戰區重型合成旅', short: '重甲旅', icon: '🪖',
                domain: 'land', cost: 48, maxHp: 110, atk: 38, def: 28, move: 3, range: 1,
                canCapture: true, role: '99A/04A 奪港後第二梯隊推進'
            },
            pla_ship: {
                id: 'pla_ship', faction: 'red', name: '075/071 兩棲登陸艦群', short: '兩棲艦', icon: '⛴️',
                domain: 'sea', cost: 46, maxHp: 95, atk: 20, def: 16, move: 3, range: 1,
                isAmphib: true, canCapture: false, role: '東海/南海艦隊投送命脈'
            },
            pla_ddg: {
                id: 'pla_ddg', faction: 'red', name: '055/052D 驅逐艦支隊', short: '055艦', icon: '🚢',
                domain: 'sea', cost: 62, maxHp: 118, atk: 42, def: 29, move: 4, range: 2,
                vsAir: 1.4, vsSea: 1.25, canCapture: false, role: '區域防空哨戒與護航（臺東/巴士）'
            },
            pla_sub: {
                id: 'pla_sub', faction: 'red', name: '039A/093 潛艦支隊', short: '潛艦', icon: '🦈',
                domain: 'sea', cost: 52, maxHp: 92, atk: 36, def: 21, move: 3, range: 2,
                stealth: true, vsSea: 1.4, canCapture: false, role: '東部海域反潛與伏擊航艦'
            },
            pla_j20: {
                id: 'pla_j20', faction: 'red', name: '東部戰區 J-20/J-16 旅', short: 'J-20', icon: '🛩️',
                domain: 'air', cost: 62, maxHp: 100, atk: 43, def: 24, move: 5, range: 2,
                vsAir: 1.35, vsLand: 1.2, canCapture: false, role: '制空壓制與對地打擊'
            },
            pla_df: {
                id: 'pla_df', faction: 'red', name: '火箭軍 61 基地 (DF-16/17/26)', short: '火箭軍', icon: '☄️',
                domain: 'missile', cost: 58, maxHp: 90, atk: 50, def: 15, move: 1, range: 7,
                vsAir: 1.65, vsFacility: 1.5, vsSea: 1.4, canCapture: false,
                role: '部署於安徽/江西/福建內陸，涵蓋全臺與琉球'
            }
        },
        labels: [
            { q: 1, r: 1, text: '南京/東部戰區' },
            { q: 3, r: 2, text: '寧波/舟山軍港' },
            { q: 0, r: 4, text: '黃山/樂平(61基地)' },
            { q: 2, r: 5, text: '永安/福建內陸' },
            { q: 4, r: 5, text: '平潭/福州港' },
            { q: 3, r: 8, text: '廈門/泉州(73軍)' },
            { q: 1, r: 11, text: '汕頭/南部戰區' },
            { q: 7, r: 6, text: '臺灣海峽' },
            { q: 9, r: 6, text: '澎湖' },
            { q: 12, r: 3, text: '臺北/衡山HQ' },
            { q: 11, r: 5, text: '新竹/臺中港' },
            { q: 11, r: 8, text: '臺南/左營軍港' },
            { q: 13, r: 6, text: '花蓮/佳山洞庫' },
            { q: 18, r: 1, text: '沖繩嘉手納AB' },
            { q: 17, r: 9, text: '太平洋/關島軸' }
        ],
        buildMap(setFacility) {
            const cols = this.cols, rows = this.rows;
            const map = [];
            for (let r = 0; r < rows; r++) {
                const row = [];
                for (let q = 0; q < cols; q++) {
                    let terrain = 'deep_sea';
                    // 中國東南沿海 (浙江 -> 福建 -> 廣東 呈東北-西南斜向海岸線)
                    const coastLine = r <= 2 ? 4 : r <= 5 ? 4 : r <= 8 ? 3 : 2;
                    if (q < coastLine) terrain = 'mainland';
                    else if (q <= coastLine + 5) terrain = 'coastal';

                    // 澎湖列島
                    if (q === 9 && r === 6) terrain = 'beach';

                    // 臺灣本島 (呈東北-西南走向，精確對比平潭/廈門相對位置)
                    if (r >= 2 && r <= 10) {
                        if (q === 11 && r >= 4 && r <= 9) terrain = 'beach';
                        if (q === 12 && r >= 3 && r <= 9) terrain = (r === 3 || r === 9) ? 'city' : 'plain';
                        if (q === 13 && r >= 4 && r <= 8) terrain = (r >= 5 && r <= 7) ? 'mountain' : 'forest';
                        if (q === 14 && r >= 4 && r <= 7) terrain = (r === 6) ? 'plain' : 'forest';
                    }
                    // 沖繩 / 嘉手納 (東北遠方)
                    if (q >= 17 && q <= 18 && r >= 1 && r <= 2) {
                        terrain = (q === 18 && r === 1) ? 'city' : 'plain';
                    }

                    // 特定臺灣地理修正
                    if (q === 11 && r === 5) terrain = 'city'; // 臺中港
                    if (q === 11 && r === 8) terrain = 'city'; // 高雄/左營
                    if (q === 12 && r === 3) terrain = 'city'; // 臺北
                    if (q === 13 && r === 6) terrain = 'plain'; // 花蓮
                    if (q === 4 && r === 5) terrain = 'beach'; // 平潭島前端
                    row.push({ q, r, terrain, facility: null, owner: null, unit: null });
                }
                map.push(row);
            }

            // === 紅方精確基地位置 ===
            setFacility(map, 1, 1, 'hq', 'red');           // 南京：東部戰區聯指
            setFacility(map, 3, 2, 'port', 'red');         // 寧波/舟山軍港（東海艦隊）
            setFacility(map, 3, 3, 'airbase', 'red');      // 溫州/路橋前進機場
            setFacility(map, 0, 4, 'missile_site', 'red'); // 安徽黃山/江西樂平（火箭軍 61 基地縱深）
            setFacility(map, 2, 5, 'missile_site', 'red'); // 福建永安/仙遊（火箭軍旅）
            setFacility(map, 3, 5, 'airbase', 'red');      // 福州義序/龍田一線機場
            setFacility(map, 3, 7, 'airbase', 'red');      // 惠安/漳州機場
            setFacility(map, 2, 8, 'port', 'red');         // 廈門/泉州軍港（73集團軍登陸集結）
            setFacility(map, 1, 11, 'port', 'red');        // 汕頭/南部戰區側翼港
            setFacility(map, 2, 4, 'radar', 'red');        // 福建沿岸預警雷達

            // === 藍方精確基地位置 ===
            setFacility(map, 12, 3, 'hq', 'blue');         // 臺北衡山指揮所
            setFacility(map, 11, 4, 'airbase', 'blue');    // 新竹/清泉崗空軍基地
            setFacility(map, 11, 5, 'port', 'blue');       // 臺中港
            setFacility(map, 11, 8, 'port', 'blue');       // 高雄左營軍港
            setFacility(map, 12, 8, 'sam_battery', 'blue');// 南部愛國者/天弓防空網
            setFacility(map, 12, 7, 'missile_site', 'blue');// 南部海鋒大隊機動陣地
            setFacility(map, 13, 6, 'has', 'blue');        // 花蓮佳山基地（地下強化洞庫）
            setFacility(map, 14, 5, 'airbase', 'blue');    // 花蓮空軍基地
            setFacility(map, 9, 6, 'radar', 'blue');       // 澎湖前哨雷達
            setFacility(map, 12, 4, 'sam_battery', 'blue');// 北部防空網
            return map;
        },
        placeUnits(map, spawnUnit, setFacility, sc, scenarioKey) {
            // 紅方實戰初始部署（精確對位！）
            spawnUnit(map, 0, 4, 'pla_df');       // 黃山/樂平 火箭軍 61 基地 (DF-21D/26)
            spawnUnit(map, 2, 5, 'pla_df');       // 永安/仙遊 火箭軍 (DF-16/17)
            spawnUnit(map, 3, 5, 'pla_j20');      // 福州龍田/義序 J-20/J-16
            spawnUnit(map, 3, 7, 'pla_j20');      // 惠安/漳州 J-16
            spawnUnit(map, 3, 3, 'pla_airborne'); // 溫州/浙南 空降前進集結
            spawnUnit(map, 4, 5, 'pla_amphib');   // 平潭島 73 軍兩棲第一梯隊
            spawnUnit(map, 3, 8, 'pla_amphib');   // 廈門/泉州 73 軍兩棲主力
            spawnUnit(map, 2, 3, 'pla_mech');     // 浙南 72 集團軍重裝預備隊
            spawnUnit(map, 4, 2, 'pla_ddg');      // 舟山外海 055/052D 驅逐艦支隊
            spawnUnit(map, 5, 5, 'pla_ship');     // 福州外海 075/071 兩棲艦群
            spawnUnit(map, 5, 7, 'pla_ship');     // 廈門外海 075/071 兩棲艦群
            spawnUnit(map, 6, 9, 'pla_ddg');      // 巴士海峽西側 055 護航
            spawnUnit(map, 6, 10, 'pla_sub');     // 南部海域 039A/093 潛艦
            spawnUnit(map, 2, 10, 'pla_ship');    // 粵東/汕頭 側翼登陸艦群

            if (scenarioKey === 'pessimistic' || scenarioKey === 'ragnarok') {
                spawnUnit(map, 1, 6, 'pla_df');
                spawnUnit(map, 1, 9, 'pla_amphib');
                spawnUnit(map, 4, 6, 'pla_ship');
            }
            if (scenarioKey === 'blitzkrieg') {
                // 閃擊戰突襲梯隊：火箭軍增編、空降兵前壓、兩棲艦群越過海峽中線
                spawnUnit(map, 1, 6, 'pla_df');       // 額外火箭軍旅（內陸縱深）
                spawnUnit(map, 7, 4, 'pla_airborne'); // 空降先遣梯隊直撲桃園/新竹軸線
                spawnUnit(map, 8, 5, 'pla_ship');     // 越過中線之 075/071 兩棲突擊群
                spawnUnit(map, 9, 4, 'pla_amphib');   // 兩棲合成旅迫近西北灘頭
                spawnUnit(map, 9, 7, 'pla_amphib');   // 兩棲合成旅迫近西南灘頭
                spawnUnit(map, 6, 4, 'pla_j20');      // 前推制空打擊 J-20 聯隊
            }

            // 藍方臺灣守軍實戰部署
            spawnUnit(map, 12, 3, 'tw_mech');     // 臺北衛戍裝甲/關渡
            if (scenarioKey === 'csis_alone_10w') {
                // 首日第一擊後：西部新竹機場遭壓制（僅保留受損設施），佳山洞庫完整保留 F-16V
                map[4][11].integrity = 45;
                spawnUnit(map, 12, 5, 'tw_himars');   // 中部 HIMARS 機動火力
                spawnUnit(map, 12, 6, 'tw_hf2e');     // 雄二E 源頭打擊旅
                spawnUnit(map, 11, 6, 'tw_reserve');  // 彰雲後備守備旅
                spawnUnit(map, 11, 7, 'tw_reserve');  // 嘉南後備守備旅
                spawnUnit(map, 11, 4, 'tw_reserve');  // 北部後備防線
            } else {
                spawnUnit(map, 11, 4, 'tw_f16');      // 新竹/清泉崗聯隊
                spawnUnit(map, 11, 6, 'tw_inf');      // 彰雲海岸守備
                spawnUnit(map, 11, 7, 'tw_inf');      // 嘉南海岸守備
            }
            spawnUnit(map, 11, 5, 'tw_mech');     // 臺中 586/234 聯兵旅
            spawnUnit(map, 11, 8, 'tw_mech');     // 高雄/南部聯兵旅
            spawnUnit(map, 12, 7, 'tw_ascm');     // 海鋒大隊雄風機動車
            if (scenarioKey !== 'csis_alone_10w') {
                spawnUnit(map, 12, 5, 'tw_ascm'); // 中部海鋒大隊
            }
            spawnUnit(map, 12, 4, 'tw_sam');      // 北部愛國者/天弓
            spawnUnit(map, 12, 8, 'tw_sam');      // 南部愛國者/天弓
            spawnUnit(map, 13, 6, 'tw_f16');      // 佳山洞庫戰機（受 HAS 保護！）
            spawnUnit(map, 10, 8, 'tw_corvette'); // 左營外海沱江艦 (疏泊存活)

            // 沖繩嘉手納與美軍增援
            if (sc.japanAccess) {
                setFacility(map, 18, 1, 'airbase', 'blue');
                setFacility(map, 17, 1, 'has', 'blue');
            }
            if (sc.usArrivalTurn === 1) {
                this.spawnReinforcements(map, spawnUnit, sc.japanAccess);
                return true;
            }
            return false;
        },
        spawnReinforcements(map, spawnUnit, japanAccess) {
            spawnUnit(map, 15, 7, 'us_sub');      // 臺灣東部海域 SSN
            spawnUnit(map, 16, 4, 'us_sub');      // 先島海域 SSN
            spawnUnit(map, 17, 6, 'us_bomber');   // 關島方向 B-1B 轟炸機
            if (japanAccess) {
                spawnUnit(map, 18, 1, 'us_bomber'); // 嘉手納支援 B-1B
                spawnUnit(map, 17, 2, 'tw_f16');    // 駐日戰機聯隊
                spawnUnit(map, 16, 8, 'us_carrier');// 太平洋 CVN 航艦群
            }
        }
    },

    // =========================================================================
    // 戰區二：烏俄戰爭 (Russo-Ukrainian War 2022–2024) — 20x14 精確戰線
    // =========================================================================
    ukraine: {
        id: 'ukraine',
        title: '烏俄戰爭 (2022–2026)',
        subtitle: '烏克蘭武裝部隊 (ZSU) vs 俄羅斯聯邦武裝力量 (VSRF)',
        cols: 20,
        rows: 14,
        blueName: '藍方 (烏軍 ZSU)',
        redName: '紅方 (俄軍 VSRF)',
        ammoLabel: 'HIMARS 彈藥',
        keyRuleText: '俄軍奪取基輔 HQ 或 >= 3 處烏方關鍵城市/港口即勝；烏軍堅守至回合結束或殲滅俄軍即勝。',
        scenarios: {
            attrition_2026: {
                name: '2026 消耗戰 (無人機與能源深打擊)',
                blueCp: 135, redCp: 170, ammo: 6,
                usArrivalTurn: 1, japanAccess: true, maxTurns: 12,
                desc: '2026 年底最新戰態：戰線高度僵持、FPV 與長程深打擊無人機主導攻防，雙方互轟能源與煉油設施。'
            },
            kyiv_2022: {
                name: '2022 基輔保衛戰 (全面入侵)',
                blueCp: 115, redCp: 170, ammo: 4,
                usArrivalTurn: 2, japanAccess: true, maxTurns: 12,
                desc: '俄軍自白俄戈梅利、別爾哥羅德與克里米亞多軸推進；海馬斯於第 2 回合抵烏支援。'
            },
            counter_2023: {
                name: '2023 南部反攻 (扎波羅熱/赫爾松)',
                blueCp: 140, redCp: 150, ammo: 8,
                usArrivalTurn: 1, japanAccess: true, maxTurns: 12,
                desc: '烏軍裝備齊全、海馬斯與無人機充裕，須突破俄軍南線防禦與刻赤補給線。'
            },
            donbas_attrition: {
                name: '頓巴斯消耗戰 (砲兵與 FPV)',
                blueCp: 125, redCp: 165, ammo: 6,
                usArrivalTurn: 1, japanAccess: true, maxTurns: 12,
                desc: '烏東高密度砲火、S-400 防空網、FPV 無人機與伊斯坎德爾互轟消耗。'
            }
        },
        units: {
            // 藍方：烏克蘭武裝部隊 (ZSU)
            ua_tdf: {
                id: 'ua_tdf', faction: 'blue', name: '領土防衛旅 (TDF)', short: '領土旅', icon: '🪖',
                domain: 'land', cost: 22, maxHp: 95, atk: 19, def: 24, move: 2, range: 1,
                canCapture: true, role: '城鎮防禦與遲滯俄軍縱隊'
            },
            ua_mech: {
                id: 'ua_mech', faction: 'blue', name: '機械化旅 (豹2/布雷德利)', short: '機步旅', icon: '🛡️',
                domain: 'land', cost: 48, maxHp: 110, atk: 38, def: 27, move: 3, range: 1,
                canCapture: true, role: '北約換裝裝甲反攻主力'
            },
            ua_himars: {
                id: 'ua_himars', faction: 'blue', name: 'M142 HIMARS 海馬斯', short: 'HIMARS', icon: '🚀',
                domain: 'missile', cost: 52, maxHp: 85, atk: 46, def: 12, move: 3, range: 5,
                usesAmmo: true, vsFacility: 1.5, vsLand: 1.35, canCapture: false, role: '高機動精準打擊彈藥庫/指揮所'
            },
            ua_fpv: {
                id: 'ua_fpv', faction: 'blue', name: 'FPV 無人機突擊營', short: 'FPV營', icon: '🛸',
                domain: 'air', cost: 32, maxHp: 70, atk: 30, def: 10, move: 5, range: 2,
                vsLand: 1.45, canCapture: false, role: '低成本精準獵殺裝甲車'
            },
            ua_patriot: {
                id: 'ua_patriot', faction: 'blue', name: '愛國者 / NASAMS 防空', short: '防空營', icon: '⚡',
                domain: 'land', cost: 42, maxHp: 85, atk: 28, def: 19, move: 2, range: 3,
                vsAir: 1.6, vsMissile: 1.5, canCapture: false, role: '攔截伊斯坎德爾與空襲'
            },
            ua_neptune: {
                id: 'ua_neptune', faction: 'blue', name: '海王星 R-360 反艦飛彈', short: '海王星', icon: '🎯',
                domain: 'missile', cost: 40, maxHp: 80, atk: 42, def: 12, move: 2, range: 4,
                vsSea: 1.75, canCapture: false, role: '黑海沿岸反艦（克制莫斯科號）'
            },
            ua_air: {
                id: 'ua_air', faction: 'blue', name: '空軍聯隊 (Su-27/F-16)', short: 'F-16', icon: '✈️',
                domain: 'air', cost: 58, maxHp: 90, atk: 37, def: 20, move: 5, range: 2,
                vsAir: 1.3, canCapture: false, role: '防空攔截與對地支援'
            },

            // 紅方：俄羅斯聯邦武裝力量 (VSRF)
            ru_btg: {
                id: 'ru_btg', faction: 'red', name: '俄軍摩步旅 (BTG)', short: '摩步旅', icon: '🪖',
                domain: 'land', cost: 34, maxHp: 95, atk: 27, def: 21, move: 2, range: 1,
                canCapture: true, role: '基礎戰術群與佔領推進'
            },
            ru_tank: {
                id: 'ru_tank', faction: 'red', name: '近衛戰車師 (T-72B3/90M)', short: '戰車師', icon: '🛡️',
                domain: 'land', cost: 52, maxHp: 115, atk: 40, def: 28, move: 3, range: 1,
                canCapture: true, role: '重裝突擊主力'
            },
            ru_vdv: {
                id: 'ru_vdv', faction: 'red', name: 'VDV 空降兵旅', short: 'VDV', icon: '🪂',
                domain: 'land', cost: 44, maxHp: 88, atk: 31, def: 17, move: 4, range: 1,
                airborne: true, canCapture: true, role: '霍斯托梅爾式突擊機場'
            },
            ru_iskander: {
                id: 'ru_iskander', faction: 'red', name: '伊斯坎德爾-M 飛彈營', short: 'Iskander', icon: '☄️',
                domain: 'missile', cost: 56, maxHp: 85, atk: 48, def: 14, move: 1, range: 6,
                vsAir: 1.55, vsFacility: 1.5, canCapture: false, role: '遠程打擊機場、指揮所與能源'
            },
            ru_s400: {
                id: 'ru_s400', faction: 'red', name: 'S-400 防空飛彈營', short: 'S-400', icon: '📡',
                domain: 'land', cost: 45, maxHp: 85, atk: 28, def: 18, move: 1, range: 3,
                vsAir: 1.65, canCapture: false, role: '克里米亞與頓巴斯長程防空'
            },
            ru_su34: {
                id: 'ru_su34', faction: 'red', name: 'Su-34/Su-35 航空團', short: 'Su-34', icon: '🛩️',
                domain: 'air', cost: 60, maxHp: 98, atk: 41, def: 22, move: 5, range: 2,
                vsAir: 1.25, vsLand: 1.25, canCapture: false, role: '滑翔炸彈支援與制空壓制'
            },
            ru_fleet: {
                id: 'ru_fleet', faction: 'red', name: '黑海艦隊 (巡洋/護衛艦)', short: '黑海艦', icon: '🚢',
                domain: 'sea', cost: 58, maxHp: 115, atk: 38, def: 24, move: 3, range: 3,
                vsFacility: 1.3, canCapture: false, role: '口徑飛彈打擊與封鎖敖德薩'
            },
            ru_shahed: {
                id: 'ru_shahed', faction: 'red', name: '沙赫德無人機群', short: 'Shahed', icon: '🐝',
                domain: 'air', cost: 28, maxHp: 65, atk: 26, def: 8, move: 5, range: 3,
                vsFacility: 1.4, canCapture: false, role: '消耗烏方防空與襲擾設施'
            }
        },
        labels: [
            { q: 5, r: 1, text: '白俄/戈梅利' },
            { q: 14, r: 2, text: '別爾哥羅德 (俄)' },
            { q: 18, r: 6, text: '頓河畔羅斯托夫' },
            { q: 6, r: 3, text: '基輔 (Kyiv HQ)' },
            { q: 13, r: 4, text: '哈爾科夫' },
            { q: 16, r: 5, text: '頓巴斯/巴赫穆特' },
            { q: 11, r: 7, text: '第聶伯羅' },
            { q: 12, r: 8, text: '扎波羅熱' },
            { q: 8, r: 10, text: '赫爾松' },
            { q: 5, r: 10, text: '敖德薩港' },
            { q: 11, r: 11, text: '塞凡堡/克里米亞' },
            { q: 14, r: 11, text: '刻赤大橋' },
            { q: 5, r: 12, text: '黑海' }
        ],
        buildMap(setFacility) {
            const cols = this.cols, rows = this.rows;
            const map = [];
            for (let r = 0; r < rows; r++) {
                const row = [];
                for (let q = 0; q < cols; q++) {
                    let terrain = 'steppe';
                    // 北方白俄與俄境邊界
                    if (r <= 1 && q >= 3 && q <= 17) terrain = 'belarus';
                    if (q >= 17) terrain = 'mainland';
                    if (r <= 3 && q >= 14) terrain = 'belarus';
                    // 黑海 (西南 & 南方)
                    if (r >= 11 && q <= 9) terrain = 'coastal';
                    if (r >= 12 && q <= 8) terrain = 'deep_sea';
                    if (r === 13 && q <= 15) terrain = 'deep_sea';
                    // 第聶伯河斜貫烏克蘭中部
                    if ((q === 6 && r >= 2 && r <= 4) || (q === 8 && r >= 5 && r <= 6) ||
                        (q === 10 && r === 7) || (q === 11 && r === 8) || (q === 9 && r >= 9 && r <= 10)) {
                        terrain = 'river';
                    }
                    // 克里米亞半島
                    if (r >= 10 && r <= 12 && q >= 10 && q <= 13) terrain = 'plain';
                    if (q === 11 && r === 11) terrain = 'city';
                    // 北部森林帶
                    if (r >= 2 && r <= 3 && q >= 2 && q <= 7) terrain = 'forest';
                    // 主要都會
                    if ((q === 6 && r === 3) || (q === 13 && r === 4) || (q === 16 && r === 5) ||
                        (q === 11 && r === 7) || (q === 5 && r === 10) || (q === 8 && r === 10)) {
                        terrain = 'city';
                    }
                    row.push({ q, r, terrain, facility: null, owner: null, unit: null });
                }
                map.push(row);
            }

            // 烏方設施
            setFacility(map, 6, 3, 'hq', 'blue');          // 基輔 HQ
            setFacility(map, 5, 10, 'port', 'blue');       // 敖德薩港
            setFacility(map, 13, 4, 'airbase', 'blue');    // 哈爾科夫
            setFacility(map, 11, 7, 'airbase', 'blue');    // 第聶伯羅補給樞紐
            setFacility(map, 7, 3, 'sam_battery', 'blue'); // 基輔防空
            setFacility(map, 6, 9, 'missile_site', 'blue');// 海王星/南部砲陣
            setFacility(map, 12, 8, 'radar', 'blue');      // 扎波羅熱前線

            // 俄方設施
            setFacility(map, 14, 2, 'hq', 'red');          // 別爾哥羅德前線指揮
            setFacility(map, 18, 6, 'hq', 'red');          // 羅斯托夫南部軍區
            setFacility(map, 5, 1, 'airbase', 'red');      // 戈梅利 (白俄)
            setFacility(map, 11, 11, 'port', 'red');       // 塞凡堡軍港
            setFacility(map, 14, 11, 'bridge', 'red');     // 刻赤大橋
            setFacility(map, 15, 3, 'missile_site', 'red');// 俄境伊斯坎德爾陣地
            setFacility(map, 12, 11, 'sam_battery', 'red');// 克里米亞 S-400
            return map;
        },
        placeUnits(map, spawnUnit, setFacility, sc, scenarioKey) {
            // 藍方烏軍
            spawnUnit(map, 6, 3, 'ua_mech');
            spawnUnit(map, 6, 2, 'ua_tdf');
            spawnUnit(map, 7, 3, 'ua_patriot');
            spawnUnit(map, 13, 4, 'ua_mech');
            spawnUnit(map, 14, 5, 'ua_tdf');
            spawnUnit(map, 11, 7, 'ua_air');
            spawnUnit(map, 12, 8, 'ua_fpv');
            spawnUnit(map, 5, 10, 'ua_tdf');
            spawnUnit(map, 6, 9, 'ua_neptune');
            spawnUnit(map, 8, 9, 'ua_tdf');

            // 紅方俄軍
            spawnUnit(map, 14, 2, 'ru_iskander');
            spawnUnit(map, 15, 3, 'ru_su34');
            spawnUnit(map, 16, 4, 'ru_tank');
            spawnUnit(map, 16, 5, 'ru_btg');
            spawnUnit(map, 15, 6, 'ru_btg');
            spawnUnit(map, 12, 11, 'ru_s400');
            spawnUnit(map, 11, 10, 'ru_btg');
            spawnUnit(map, 10, 10, 'ru_tank');
            spawnUnit(map, 7, 12, 'ru_fleet');
            spawnUnit(map, 5, 1, 'ru_vdv');

            if (scenarioKey === 'kyiv_2022') {
                spawnUnit(map, 6, 1, 'ru_tank');
                spawnUnit(map, 8, 2, 'ru_btg');
                spawnUnit(map, 17, 5, 'ru_shahed');
            } else if (scenarioKey === 'counter_2023') {
                spawnUnit(map, 10, 8, 'ua_mech');
                spawnUnit(map, 9, 8, 'ua_fpv');
            } else {
                spawnUnit(map, 17, 5, 'ru_iskander');
                spawnUnit(map, 16, 6, 'ru_shahed');
            }

            if (sc.usArrivalTurn === 1) {
                this.spawnReinforcements(map, spawnUnit, true);
                return true;
            }
            return false;
        },
        spawnReinforcements(map, spawnUnit) {
            spawnUnit(map, 9, 6, 'ua_himars');
            spawnUnit(map, 11, 6, 'ua_fpv');
        }
    }
};
