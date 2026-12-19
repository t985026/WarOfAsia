/**
 * WarOfAsia 寫實多戰區兵推資料庫 (data.js — Geo-Scale & Multi-Tier Missile Edition)
 * -------------------------------------------------------------------------
 * 整合 geo.js 真實經緯度投影與 weapons.js 多體系飛彈規格：
 *  1) 臺海與第一島鏈 (30 km/hex, 46x34)：涵蓋中國內陸火箭軍縱深、臺灣本島紅灘與中央山脈、金馬澎、宮古/石垣/沖繩嘉手納
 *  2) 烏俄戰場 (38 km/hex, 36x28)：涵蓋基輔、哈爾科夫、頓巴斯、第聶伯河、敖德薩、克里米亞、白俄與俄境縱深
 */
window.HEX_WARGAME_THEATERS = (function () {
    const GEO = window.WARGAME_GEO;
    const W = window.WARGAME_WEAPONS;

    // 精細地形定義（含是否可建置設施、是否可兩棲登陸、是否可佔領）
    const TERRAINS = {
        deep_sea:      { name: '深海 (潛艦伏擊區)', color: '#0d2238', stroke: 'rgba(56,120,175,0.22)', def: 0,  moveLand: 99, moveSea: 1, moveAir: 1, canBuild: false, canLanding: false, capturable: false },
        coastal:       { name: '大陸棚近海/海峽',   color: '#173b59', stroke: 'rgba(86,158,210,0.25)', def: 0,  moveLand: 99, moveSea: 1, moveAir: 1, canBuild: false, canLanding: false, capturable: false },
        river:         { name: '大河/水系障壁',     color: '#20517a', stroke: 'rgba(110,185,240,0.32)', def: -1, moveLand: 3,  moveSea: 2, moveAir: 1, canBuild: false, canLanding: false, capturable: true  },
        red_beach:     { name: '紅色登陸海灘',       color: '#b89b62', stroke: 'rgba(245,158,11,0.55)',  def: -1, moveLand: 1,  moveSea: 99, moveAir: 1, canBuild: true,  canLanding: true,  capturable: true  },
        cliff:         { name: '懸崖/岩岸 (禁搶灘)', color: '#5b5652', stroke: 'rgba(148,163,184,0.32)', def: 4,  moveLand: 2,  moveSea: 99, moveAir: 1, canBuild: true,  canLanding: false, capturable: true  },
        plain:         { name: '沿海平原/農地',     color: '#345e40', stroke: 'rgba(94,158,110,0.28)',  def: 0,  moveLand: 1,  moveSea: 99, moveAir: 1, canBuild: true,  canLanding: false, capturable: true  },
        steppe:        { name: '烏東開闊草原',       color: '#52633a', stroke: 'rgba(130,152,92,0.28)',  def: 0,  moveLand: 1,  moveSea: 99, moveAir: 1, canBuild: true,  canLanding: false, capturable: true  },
        forest:        { name: '丘陵/林地/沼澤',     color: '#254330', stroke: 'rgba(72,124,90,0.30)',   def: 3,  moveLand: 2,  moveSea: 99, moveAir: 1, canBuild: true,  canLanding: false, capturable: true  },
        mountain:      { name: '山地/隘口',         color: '#5c554c', stroke: 'rgba(148,136,120,0.35)', def: 5,  moveLand: 3,  moveSea: 99, moveAir: 1, canBuild: false, canLanding: false, capturable: true  },
        mountain_peak: { name: '中央山脈絕壁 (禁通行)', color: '#3f3b38', stroke: 'rgba(203,213,225,0.28)', def: 8, moveLand: 99, moveSea: 99, moveAir: 1, canBuild: false, canLanding: false, capturable: false },
        city:          { name: '都會/工業樞紐',     color: '#515e73', stroke: 'rgba(148,163,184,0.40)', def: 4,  moveLand: 1,  moveSea: 99, moveAir: 1, canBuild: true,  canLanding: false, capturable: true  },
        mainland:      { name: '內陸縱深腹地',       color: '#483b36', stroke: 'rgba(135,112,102,0.28)', def: 2,  moveLand: 1,  moveSea: 99, moveAir: 1, canBuild: true,  canLanding: false, capturable: true  },
        belarus:       { name: '白俄/俄境後方',     color: '#43373d', stroke: 'rgba(130,108,118,0.28)', def: 2,  moveLand: 1,  moveSea: 99, moveAir: 1, canBuild: true,  canLanding: false, capturable: true  }
    };

    // 設施定義
    const FACILITIES = {
        hq: {
            name: '戰區聯合作戰指揮所', icon: '🏛', cost: 0, def: 5, cpIncome: 22,
            capturable: true, isKey: true, visionKm: 130, canBuild: ['land', 'air'],
            desc: '戰區最高指管核心（衡山／基輔／東部戰區聯指），失守將重創全國士氣與指揮鏈。'
        },
        port: {
            name: '深水軍港 / 關鍵商港', icon: '⚓', cost: 50, def: 3, cpIncome: 14,
            capturable: true, isKey: true, visionKm: 100, canBuild: ['sea', 'land'],
            desc: '唯一能直接卸載重裝旅與維持跨海補給之深水良港（可作為兩棲登陸點）。'
        },
        airbase: {
            name: '軍用空軍基地 / 跑道', icon: '🛫', cost: 55, def: 2, cpIncome: 10,
            capturable: true, isKey: true, visionKm: 130, canBuild: ['air'],
            desc: '部署戰機與轟炸機；無強化機堡保護時，露天機坪極易遭 SRBM/LACM 毀傷。'
        },
        has: {
            name: '地下洞庫 / 強化機堡 (HAS)', icon: '🛡️', cost: 42, def: 6, cpIncome: 5,
            capturable: true, isKey: false, visionKm: 100, canBuild: ['air'],
            desc: '如花蓮佳山／臺東建安洞庫，降低戰機遭飛彈與空襲傷害 52%，並保護跑道整補。'
        },
        sam_battery: {
            name: '固定防空反導陣地', icon: '📡', cost: 40, def: 4, cpIncome: 0,
            capturable: true, isKey: false, visionKm: 180, canBuild: [],
            desc: '強化周圍防禦 (+3) 並提供防空飛彈營自動整補攔截彈。'
        },
        missile_site: {
            name: '火箭軍／機動飛彈旅基地', icon: '🎯', cost: 48, def: 3, cpIncome: 6,
            capturable: true, isKey: false, visionKm: 120, canBuild: ['missile'],
            desc: '短中長程飛彈發射車洞庫與再裝填基地（遠程火力 +15%、自動補彈）。'
        },
        radar_long: {
            name: '長程預警雷達 (舖路爪/SRP)', icon: '🛰️', cost: 45, def: 2, cpIncome: 8,
            capturable: true, isKey: false, visionKm: 520, canBuild: [],
            desc: '如新竹樂山雷達：提供超大範圍 520 km ISR 偵察與全島反導早期預警 (+10% 攔截率)！'
        },
        radar: {
            name: 'C4ISR 戰術雷達站', icon: '📶', cost: 30, def: 2, cpIncome: 5,
            capturable: true, isKey: false, visionKm: 240, canBuild: [],
            desc: '擴展 240 km 偵察視野，提供周圍友軍 +2 防禦與反艦標定。'
        },
        power_grid: {
            name: '能源接收站 (LNG) / 關鍵電網', icon: '⚡', cost: 35, def: 2, cpIncome: 16,
            capturable: true, isKey: false, visionKm: 80, canBuild: [],
            desc: '維持全島工業與作戰 CP 收入之核心能源樞紐；遭巡弋飛彈重創將大幅減產。'
        },
        coastal_fort: {
            name: '岸防要塞 / 灘頭阻絕工事', icon: '🏰', cost: 32, def: 5, cpIncome: 2,
            capturable: true, isKey: false, visionKm: 110, canBuild: [],
            desc: '強化紅灘防禦工事與反登陸障礙物，迫使搶灘部隊承受額外傷亡。'
        },
        bridge: {
            name: '戰略跨海／跨河大橋', icon: '🌉', cost: 45, def: 2, cpIncome: 8,
            capturable: true, isKey: false, visionKm: 90, canBuild: [],
            desc: '如刻赤大橋／第聶伯河鐵路橋：被飛彈炸毀後會直接切斷前線陸上補給。'
        }
    };

    // 協助由經緯度尋找並避開重複佔用格的工具
    function findFreeHexNear(map, proj, lat, lon, preferTerrainCheck) {
        const base = proj.latLonToHex(lat, lon);
        const candidates = [base];
        for (let rad = 1; rad <= 3; rad++) {
            for (let dr = -rad; dr <= rad; dr++) {
                for (let dq = -rad; dq <= rad; dq++) {
                    const nr = base.r + dr, nq = base.q + dq;
                    if (nr >= 0 && nr < proj.rows && nq >= 0 && nq < proj.cols) {
                        candidates.push({ q: nq, r: nr });
                    }
                }
            }
        }
        for (const c of candidates) {
            const t = map[c.r][c.q];
            if (!t.unit && (!preferTerrainCheck || preferTerrainCheck(t))) return c;
        }
        return base;
    }

    // =========================================================================
    // 戰區一：臺海與第一島鏈 (30 km/hex, 46x34)
    // =========================================================================
    const taiwan = {
        id: 'taiwan',
        title: '臺海與第一島鏈作戰模擬 (2026–2027)',
        subtitle: '真實比例 1 格 = 30 km｜涵蓋中國內陸 61 基地縱深・臺灣紅灘與中央山脈・先島群島・沖繩嘉手納',
        geo: GEO.taiwan,
        cols: GEO.taiwan.projection.cols,
        rows: GEO.taiwan.projection.rows,
        hexWidthKm: GEO.taiwan.projection.hexWidthKm,
        blueName: '藍方 (中華民國國軍)',
        alliedName: '盟軍 AI (美日聯防)',
        redName: '紅方 (解放軍 PLA)',
        hasAlliedAi: true,
        ammoLabel: '國軍 ATACMS 彈藥',
        keyRuleText: '紅方奪取臺北衡山指揮所或 >= 3 處臺灣關鍵深水港／空軍基地即勝；國軍在美日聯軍 AI 協防下守住至回合結束即勝。',
        hqCoords: { lat: 24.98, lon: 121.52 },
        scenarios: {
            base: {
                name: 'CSIS 基準情境 (2026 Base · 日本有限介入 ROE)',
                blueCp: 160, alliedCp: 145, redCp: 205, ammo: 4, alliedAmmo: 10,
                usArrivalTurn: 1, japanAccess: true, japanROE: 'base_only',
                initCable: 85, initWeather: 'monsoon', maxTurns: 14,
                desc: '玩家指揮中華民國國軍；美軍 AI 首日介入，日本初期採「有限 ROE（開放嘉手納與先島防禦，不主動打中國本土）」，若紅軍打擊日本領土將立即觸發安保第 5 條全面參戰！'
            },
            pessimistic: {
                name: '悲觀情境 (美軍 AI 延遲 D+7 · 海纜切斷)',
                blueCp: 140, alliedCp: 125, redCp: 245, ammo: 3, alliedAmmo: 7,
                usArrivalTurn: 3, japanAccess: true, japanROE: 'base_only',
                initCable: 60, initWeather: 'clear', maxTurns: 14,
                desc: '開戰前夕海纜遭剪斷、紅方趁海象平靜發動飽和飛彈第一擊並增派滾裝船團；美軍 AI 第 3 回合方抵達馳援。'
            },
            blitzkrieg: {
                name: '中共閃擊突襲 (無外援・強電戰干擾・限 10 回合)',
                blueCp: 135, alliedCp: 0, redCp: 250, ammo: 3, alliedAmmo: 0,
                usArrivalTurn: 99, japanAccess: false, japanROE: 'neutral',
                initCable: 48, initWeather: 'clear', maxTurns: 10,
                desc: '海纜重創、紅軍兩棲與空降梯隊趁晴朗窗口前壓海峽；美日來不及介入，國軍靠水雷、無人艇、海鋒與洞庫死守 10 回合！'
            },
            alone: {
                name: '臺灣獨自防衛 (No U.S./Japan · 10 週考驗)',
                blueCp: 150, alliedCp: 0, redCp: 215, ammo: 3, alliedAmmo: 0,
                usArrivalTurn: 99, japanAccess: false, japanROE: 'neutral',
                initCable: 75, initWeather: 'monsoon', maxTurns: 10,
                desc: '無美日聯軍 AI 支援，純粹檢驗國軍布雷、無人艇、海鋒大隊、海鯤潛艦、佳山洞庫 F-16V 與後備防禦韌性。'
            },
            ragnarok: {
                name: '諸神黃昏 (日本中立 · 美軍 AI 遠洋馳援)',
                blueCp: 145, alliedCp: 115, redCp: 230, ammo: 4, alliedAmmo: 8,
                usArrivalTurn: 2, japanAccess: false, japanROE: 'neutral',
                initCable: 70, initWeather: 'fog', maxTurns: 14,
                desc: '日本保持中立禁用沖繩基地；美軍 AI 第 2 回合起僅自西太平洋投入核潛艦、神盾艦與遠程 B-1B 馳援。'
            }
        },
        units: {
            // === 藍方：中華民國國軍 ===
            tw_inf: {
                id: 'tw_inf', faction: 'blue', name: '海岸守備步兵旅', short: '守備旅', icon: '🪖',
                domain: 'land', cost: 24, maxHp: 100, def: 24, move: 2, visionKm: 75,
                weapons: ['ground_infantry'], iamd: null,
                canCapture: true, role: '紅灘反登陸與城鎮阻絕守備主力'
            },
            tw_reserve: {
                id: 'tw_reserve', faction: 'blue', name: '後備守備旅 (全社會韌性)', short: '後備旅', icon: '🧱',
                domain: 'land', cost: 18, maxHp: 90, def: 25, move: 2, visionKm: 65,
                weapons: ['ground_infantry'], iamd: null,
                canCapture: true, role: '低成本城鎮防線與關鍵能源／電網衛戍'
            },
            tw_mech: {
                id: 'tw_mech', faction: 'blue', name: '裝甲聯兵旅 (M1A2T/雲豹)', short: '聯兵旅', icon: '🛡️',
                domain: 'land', cost: 46, maxHp: 115, def: 28, move: 3, visionKm: 90,
                weapons: ['ground_armor'], iamd: null, isArmored: true,
                canCapture: true, role: '裝甲機步反擊拳頭，專門趁共軍立足未穩清剿紅灘橋頭堡'
            },
            tw_ascm: {
                id: 'tw_ascm', faction: 'blue', name: '海鋒大隊 (雄二/雄三ER/岸置魚叉)', short: '海鋒反艦', icon: '🚀',
                domain: 'missile', cost: 44, maxHp: 85, def: 14, move: 2, visionKm: 140,
                weapons: ['hf2_hf3_ascm', 'harpoon_cdds'], iamd: null,
                canCapture: false, role: '岸置機動超音速反艦 (360 km)，橫跨海峽獵殺 075/071 兩棲艦'
            },
            tw_himars: {
                id: 'tw_himars', faction: 'blue', name: 'HIMARS 海馬士多管火箭營', short: 'HIMARS', icon: '🎯',
                domain: 'missile', cost: 50, maxHp: 84, def: 14, move: 3, visionKm: 120,
                weapons: ['gmlrs_m31', 'atacms_m57'], iamd: null,
                canCapture: false, role: '雙彈種：GMLRS (95 km) 殲滅灘頭敵軍 / ATACMS (360 km) 跨海打擊福建集結港'
            },
            tw_hf2e: {
                id: 'tw_hf2e', faction: 'blue', name: '飛指部 雄二E／雄昇巡弋飛彈旅', short: '雄二E旅', icon: '💥',
                domain: 'missile', cost: 56, maxHp: 82, def: 13, move: 2, visionKm: 110,
                weapons: ['hf2e_lacm'], iamd: null,
                canCapture: false, role: 'LACM 長程巡弋 (1,150 km)：源頭打擊東南沿海機場、港口、雷達與火箭軍陣地'
            },
            tw_sam: {
                id: 'tw_sam', faction: 'blue', name: '防空旅 (愛國者 PAC-3 MSE / 天弓三型)', short: '愛三/天弓', icon: '⚡',
                domain: 'land', cost: 44, maxHp: 88, def: 19, move: 2, visionKm: 190,
                weapons: ['sam_bmd_engage'], iamd: 'pac3_tk3',
                canCapture: false, role: '核心多層反導 (BMD 130 km)：主動攔截 DF-16/17/26 與 CJ-10 巡弋飛彈'
            },
            tw_f16: {
                id: 'tw_f16', faction: 'blue', name: '空軍 F-16V Block 70 (Viper Shield)', short: 'F-16V', icon: '✈️',
                domain: 'air', cost: 56, maxHp: 96, def: 23, move: 7, visionKm: 220, fuelMax: 2,
                weapons: ['bvr_aam_blue', 'harpoon_cdds'], iamd: 'cap_fighter',
                canCapture: false, role: '制空截擊＋掛載魚叉反艦；滯空 2 回合須返回完好機場／佳山洞庫加油掛彈'
            },
            tw_corvette: {
                id: 'tw_corvette', faction: 'blue', name: '沱江級／快速布雷與反艦快艦支隊', short: '沱江艦群', icon: '🚤',
                domain: 'sea', cost: 42, maxHp: 88, def: 18, move: 5, visionKm: 150,
                canLayMines: true, canSweepMines: true,
                weapons: ['hf2_hf3_ascm', 'naval_gun_close'], iamd: 'ciws_escort',
                canCapture: false, role: '高速匿蹤反艦＋近岸緊急布放智慧水雷封鎖紅灘航道'
            },
            tw_usv: {
                id: 'tw_usv', faction: 'blue', name: '快奇不對稱自殺無人艇／布雷蜂群 (USV)', short: 'USV無人艇', icon: '🛶',
                domain: 'sea', cost: 26, maxHp: 68, def: 14, move: 6, visionKm: 130,
                canLayMines: true, stealth: true,
                weapons: ['usv_swarm'], iamd: null,
                canCapture: false, role: '低成本不對稱殺器：高機動貼水突防，專炸 075/071 兩棲艦與徵用民用滾裝船並可布雷！'
            },
            tw_haikun: {
                id: 'tw_haikun', faction: 'blue', name: '海鯤號 SS-711 國造潛艦支隊', short: '海鯤潛艦', icon: '🐬',
                domain: 'sea', cost: 64, maxHp: 98, def: 28, move: 4, visionKm: 130, portReloadOnly: true,
                weapons: ['mk48_torpedo', 'harpoon_cdds'], iamd: null,
                stealth: true, asw: true, canCapture: false, role: '水下匿蹤埋伏巴士海峽與海峽深水區（魚雷耗盡須返回左營／蘇澳軍港重裝填）'
            },

            // === 盟軍 AI：日本自衛隊 & 美軍印太聯軍 (由 AI 全權控制與分波增援) ===
            jp_type12: {
                id: 'jp_type12', faction: 'allied', name: '日本陸自 先島 12 式增程反艦隊', short: '日12式ER', icon: '🎌',
                domain: 'missile', cost: 48, maxHp: 88, def: 16, move: 2, visionKm: 180, isJapanese: true,
                weapons: ['type12_er_ascm'], iamd: 'pac3_tk3',
                canCapture: false, role: '【日本自衛隊AI】宮古／石垣 12 式反艦；有限 ROE 下僅打海上威脅，遭攻擊則全面開火！'
            },
            us_f15ex: {
                id: 'us_f15ex', faction: 'allied', name: '美日駐沖繩 F-15EX / F-35A 聯隊', short: '美日戰機', icon: '✈️',
                domain: 'air', cost: 64, maxHp: 102, def: 25, move: 8, visionKm: 250, fuelMax: 2,
                weapons: ['bvr_aam_blue', 'jassm_er'], iamd: 'cap_fighter',
                canCapture: false, role: '【美日AI】自嘉手納起飛奪取制空權並發射 JASSM-ER（跑道受創會阻斷出擊！）'
            },
            us_sub: {
                id: 'us_sub', faction: 'allied', name: '美軍維吉尼亞級核潛艦 (SSN)', short: '美軍SSN', icon: '🐋',
                domain: 'sea', cost: 76, maxHp: 118, def: 32, move: 5, visionKm: 160, portReloadOnly: true,
                weapons: ['mk48_torpedo', 'tomahawk_tlam'], iamd: null,
                stealth: true, asw: true, canCapture: false, role: '【美日AI】水下 Mk-48 魚雷獵殺兩棲艦團 + Tomahawk 源頭打擊（VLS 須返港裝填）'
            },
            us_ddg: {
                id: 'us_ddg', faction: 'allied', name: '美軍勃克級神盾驅逐艦 (Aegis BMD)', short: '神盾DDG', icon: '⚓',
                domain: 'sea', cost: 72, maxHp: 120, def: 30, move: 5, visionKm: 240, portReloadOnly: true,
                canSweepMines: true,
                weapons: ['tomahawk_tlam', 'harpoon_cdds'], iamd: 'aegis_bmd',
                asw: true, canCapture: false, role: '【美日AI】32 枚 VLS 反導盾牌 (SM-3/SM-6)＋戰斧打擊（海上無法重裝 VLS！）'
            },
            us_bomber: {
                id: 'us_bomber', faction: 'allied', name: '美軍 B-1B 槍騎兵戰略轟炸機隊', short: '美B-1B', icon: '🦅',
                domain: 'air', cost: 82, maxHp: 102, def: 19, move: 9, visionKm: 260, fuelMax: 3,
                weapons: ['lrasm_agm158c', 'jassm_er'], iamd: null,
                canCapture: false, role: '【美日AI】空中加油長續航 (3回合)：LRASM (930 km) 匿蹤反艦 / JASSM-ER 對地'
            },
            us_carrier: {
                id: 'us_carrier', faction: 'allied', name: '第七艦隊 CVN 航空母艦打擊群', short: '美CVN群', icon: '🛳',
                domain: 'sea', cost: 120, maxHp: 155, def: 34, move: 4, visionKm: 320, portReloadOnly: true,
                weapons: ['bvr_aam_blue', 'lrasm_agm158c'], iamd: 'aegis_bmd',
                isCarrier: true, asw: true, canCapture: false, role: '【美日AI】西太海空核心（可供友軍戰機起降整補），極易遭 DF-21D / DF-26B 鎖定'
            },

            // === 紅方：解放軍 PLA (火箭軍分層體系 / 東部南部戰區海陸空) ===
            pla_phl191: {
                id: 'pla_phl191', faction: 'red', name: '東部戰區 PHL-191 遠程箱式火箭旅', short: 'PHL-191', icon: '🔥',
                domain: 'missile', cost: 42, maxHp: 86, def: 15, move: 2, visionKm: 130,
                weapons: ['phl191_rocket'], iamd: null,
                canCapture: false, role: '跨海峽遠火 (320 km)：廉價大彈量壓制臺灣西部紅灘、雷達與防空陣地'
            },
            pla_srbm: {
                id: 'pla_srbm', faction: 'red', name: '火箭軍 SRBM 旅 (DF-15B / DF-16)', short: 'DF-16短程', icon: '☄️',
                domain: 'missile', cost: 54, maxHp: 88, def: 15, move: 2, visionKm: 120,
                weapons: ['df15b_16_srbm'], iamd: null,
                canCapture: false, role: '短程彈道飛彈 (950 km)：福建／江西內陸發射，精準摧毀全臺跑道、露天戰機與指揮所'
            },
            pla_hgv: {
                id: 'pla_hgv', faction: 'red', name: '火箭軍 高超音速旅 (DF-17 HGV)', short: 'DF-17高超', icon: '⚡',
                domain: 'missile', cost: 68, maxHp: 90, def: 16, move: 2, visionKm: 130,
                weapons: ['df17_hgv'], iamd: null,
                canCapture: false, role: '中程高超音速滑翔 (2,000 km)：乘波機動突防，大幅削弱愛國者與神盾反導攔截率，專拆防空網！'
            },
            pla_mrbm: {
                id: 'pla_mrbm', faction: 'red', name: '火箭軍 反艦彈道旅 (DF-21D ASBM)', short: 'DF-21D反艦', icon: '🎯',
                domain: 'missile', cost: 64, maxHp: 88, def: 16, move: 2, visionKm: 130,
                weapons: ['df21d_asbm'], iamd: null,
                canCapture: false, role: '中程反艦彈道 (1,650 km)：鎖定第一島鏈外美軍 CVN 航艦與神盾艦（需 ISR 目標標定）'
            },
            pla_irbm: {
                id: 'pla_irbm', faction: 'red', name: '火箭軍 61 基地中遠程旅 (DF-26 / CJ-10)', short: 'DF-26遠程', icon: '☢️',
                domain: 'missile', cost: 78, maxHp: 95, def: 18, move: 1, visionKm: 140, nuclearSensitive: true,
                weapons: ['df26_irbm_land', 'df26b_irbm_asbm', 'cj10_lacm'], iamd: null,
                canCapture: false, role: '核常兼備 IRBM (4,000 km)：攻擊此基地將推升核誤判危機；打擊沖繩將觸發日美安保第 5 條！'
            },
            pla_hq9: {
                id: 'pla_hq9', faction: 'red', name: '東部戰區 HQ-9B / S-400 防空旅', short: '紅旗9B', icon: '📡',
                domain: 'land', cost: 44, maxHp: 88, def: 18, move: 2, visionKm: 210,
                weapons: ['sam_s400_engage'], iamd: 'hq9b_s400',
                canCapture: false, role: '掩護福建／浙江沿海機場與火箭軍基地，反制雄二E、戰斧與 ATACMS'
            },
            pla_amphib: {
                id: 'pla_amphib', faction: 'red', name: '73/72 集團軍兩棲合成旅 (05式)', short: '兩棲旅', icon: '🐊',
                domain: 'land', cost: 42, maxHp: 102, def: 22, move: 3, visionKm: 85,
                weapons: ['amphib_assault'], iamd: null, isArmored: true,
                canEmbark: true, canCapture: true, role: '跨海搶灘主力：僅能於「紅色海灘」或「港口」上岸，且須有存活 075/071 兩棲艦群支撐！'
            },
            pla_airborne: {
                id: 'pla_airborne', faction: 'red', name: '空降兵軍 (運-20 跨海空降旅)', short: '空降旅', icon: '🪂',
                domain: 'land', cost: 46, maxHp: 86, def: 17, move: 6, visionKm: 110,
                weapons: ['ground_infantry'], iamd: null,
                airborne: true, canCapture: true, role: '越海空降突襲機場與指揮所，但極易遭防空網攔截且無港易斷補'
            },
            pla_mech: {
                id: 'pla_mech', faction: 'red', name: '東部戰區重型合成旅 (99A/04A)', short: '重甲旅', icon: '🪖',
                domain: 'land', cost: 50, maxHp: 115, def: 28, move: 3, visionKm: 90,
                weapons: ['ground_armor'], iamd: null, isArmored: true,
                canCapture: true, role: '奪取深水港後登島之第二梯隊裝甲突擊主力'
            },
            pla_ship: {
                id: 'pla_ship', faction: 'red', name: '075/071 兩棲登陸艦團', short: '兩棲艦團', icon: '⛴️',
                domain: 'sea', cost: 48, maxHp: 98, def: 17, move: 4, visionKm: 130,
                weapons: ['naval_gun_close'], iamd: 'ciws_escort',
                isAmphib: true, canCapture: false, role: '正規跨海投送與灘頭補給命脈（極易遭水雷與 USV 重創）'
            },
            pla_roro: {
                id: 'pla_roro', faction: 'red', name: '徵用民用萬噸滾裝船隊 (Ro-Ro)', short: '滾裝船隊', icon: '🚢',
                domain: 'sea', cost: 30, maxHp: 82, def: 9, move: 4, visionKm: 100,
                weapons: ['naval_gun_close'], iamd: null,
                isAmphib: true, canCapture: false, role: '廉價大規模運載重裝與補給，但幾乎無防空／抗損能力，遇水雷／雄三／USV 即沉！'
            },
            pla_ddg: {
                id: 'pla_ddg', faction: 'red', name: '055/052D 萬噸驅逐艦編隊', short: '055大驅', icon: '🛳️',
                domain: 'sea', cost: 68, maxHp: 124, def: 30, move: 5, visionKm: 230, portReloadOnly: true,
                canSweepMines: true,
                weapons: ['yj18_yj21_ascm', 'cj10_lacm'], iamd: 'hhq9_ddg',
                asw: true, canCapture: false, role: '32 枚 VLS 防空反艦＋開道掃雷主力（VLS 耗盡須返回舟山／廈門軍港重裝填！）'
            },
            pla_sub: {
                id: 'pla_sub', faction: 'red', name: '093B 攻擊核潛艦／039A 支隊', short: '093B潛艦', icon: '🦈',
                domain: 'sea', cost: 56, maxHp: 96, def: 24, move: 4, visionKm: 140, portReloadOnly: true,
                weapons: ['yu6_torpedo', 'cj10_lacm'], iamd: null,
                stealth: true, asw: true, canCapture: false, role: '前出巴士海峽與花蓮外海深水區，伏擊航艦並提供海情偵察'
            },
            pla_j20: {
                id: 'pla_j20', faction: 'red', name: '東部戰區 J-20 / J-16 聯隊', short: 'J-20聯隊', icon: '🛩️',
                domain: 'air', cost: 64, maxHp: 102, def: 25, move: 8, visionKm: 260, fuelMax: 2,
                weapons: ['bvr_aam_red', 'yj18_yj21_ascm'], iamd: 'cap_fighter',
                canCapture: false, role: '匿蹤制空奪權＋防區外對艦／對地打擊（滯空 2 回合須返回完好機場加油）'
            },
            pla_h6k: {
                id: 'pla_h6k', faction: 'red', name: '南部/東部戰區 轟-6K 遠程打擊團', short: '轟-6K', icon: '🦅',
                domain: 'air', cost: 66, maxHp: 92, def: 16, move: 8, visionKm: 240, fuelMax: 3,
                weapons: ['cj10_lacm', 'yj18_yj21_ascm'], iamd: null,
                canCapture: false, role: '空射 CJ-10 巡弋與 YJ-21 反艦（長續航 3 回合），從巴士海峽迂迴打擊臺灣東部與航艦'
            }
        },
        labels: [
            { lat: 28.45, lon: 116.55, text: '江西樂平 (61基地/DF-26)' },
            { lat: 26.65, lon: 116.10, text: '閩贛縱深 (DF-17/21D)' },
            { lat: 25.95, lon: 117.40, text: '福建永安 (DF-16 SRBM)' },
            { lat: 28.55, lon: 121.45, text: '舟山/台州軍港' },
            { lat: 27.91, lon: 120.68, text: '溫州機場' },
            { lat: 26.05, lon: 119.30, text: '福州/義序' },
            { lat: 25.51, lon: 119.79, text: '平潭出發點' },
            { lat: 24.48, lon: 118.08, text: '廈門(73軍)' },
            { lat: 23.52, lon: 116.58, text: '汕頭/南部戰區' },
            { lat: 24.10, lon: 119.55, text: '臺灣海峽 (~135 km)' },
            { lat: 23.58, lon: 119.58, text: '澎湖' },
            { lat: 25.12, lon: 121.55, text: '臺北/衡山HQ' },
            { lat: 24.50, lon: 121.09, text: '樂山雷達' },
            { lat: 24.25, lon: 120.52, text: '臺中港/清泉崗' },
            { lat: 22.64, lon: 120.30, text: '高雄左營' },
            { lat: 23.98, lon: 121.62, text: '花蓮/佳山洞庫' },
            { lat: 22.76, lon: 121.15, text: '臺東志航' },
            { lat: 24.80, lon: 125.30, text: '宮古島(12式)' },
            { lat: 24.38, lon: 124.16, text: '石垣島' },
            { lat: 26.35, lon: 127.77, text: '沖繩嘉手納AB (~635 km)' },
            { lat: 21.65, lon: 121.40, text: '巴士海峽' },
            { lat: 23.40, lon: 126.20, text: '西太平洋/第一島鏈外' }
        ],
        buildMap(setFacility) {
            const map = GEO.buildTaiwanTerrainGrid();
            const proj = this.geo.projection;
            const placeFac = (lat, lon, type, owner) => {
                const { q, r } = proj.latLonToHex(lat, lon);
                setFacility(map, q, r, type, owner);
            };

            // === 紅方真實地理基地 ===
            placeFac(28.20, 119.85, 'hq', 'red');           // 東部戰區前進聯指
            placeFac(28.55, 121.45, 'port', 'red');         // 舟山/台州東海艦隊軍港
            placeFac(27.91, 120.68, 'airbase', 'red');      // 溫州路橋前進機場
            placeFac(26.55, 119.80, 'radar_long', 'red');   // 閩東長程預警雷達
            placeFac(25.95, 119.30, 'airbase', 'red');      // 福州義序/龍田一線機場
            placeFac(25.51, 119.79, 'port', 'red');         // 平潭跨海出發港
            placeFac(24.98, 118.78, 'airbase', 'red');      // 泉州/惠安機場
            placeFac(24.46, 118.06, 'port', 'red');         // 廈門/漳州兩棲登陸軍港
            placeFac(23.52, 116.58, 'port', 'red');         // 汕頭南部戰區軍港
            placeFac(25.95, 117.40, 'missile_site', 'red'); // 永安/仙遊 火箭軍 SRBM 陣地
            placeFac(26.65, 116.10, 'missile_site', 'red'); // 贛閩縱深 DF-17 / DF-21D 陣地
            placeFac(28.25, 116.55, 'missile_site', 'red'); // 江西樂平 61 基地 DF-26 / CJ-10 縱深
            placeFac(24.30, 116.12, 'missile_site', 'red'); // 粵東梅州 火箭軍南翼陣地
            placeFac(25.25, 118.85, 'sam_battery', 'red');  // 福建沿岸 HQ-9B 防空網

            // === 藍方臺灣真實地理基地 ===
            placeFac(24.98, 121.52, 'hq', 'blue');          // 臺北衡山指揮所（臺北盆地都會核心）
            placeFac(24.98, 121.22, 'coastal_fort', 'blue');// 林口/桃園觀音紅灘防線
            placeFac(24.78, 120.90, 'airbase', 'blue');     // 新竹空軍基地/南寮紅灘軸
            placeFac(24.50, 121.09, 'radar_long', 'blue');  // 新竹樂山舖路爪長程雷達 (520 km!)
            placeFac(24.35, 120.52, 'port', 'blue');        // 臺中深水港/甲南紅灘
            placeFac(24.12, 120.68, 'airbase', 'blue');     // 臺中清泉崗基地
            placeFac(23.52, 120.38, 'missile_site', 'blue');// 嘉義／中南部機動飛彈基地
            placeFac(22.94, 120.17, 'power_grid', 'blue');  // 臺南／南部能源電網樞紐
            placeFac(22.64, 120.29, 'port', 'blue');        // 高雄左營軍港
            placeFac(22.36, 120.72, 'coastal_fort', 'blue');// 屏東加祿堂紅灘防禦工事
            placeFac(24.01, 121.61, 'has', 'blue');         // 花蓮佳山地下洞庫
            placeFac(22.76, 121.15, 'airbase', 'blue');     // 臺東志航基地
            placeFac(24.75, 121.78, 'port', 'blue');        // 宜蘭蘇澳軍港
            placeFac(23.57, 119.58, 'radar', 'blue');       // 澎湖馬公前哨雷達
            placeFac(24.45, 118.38, 'coastal_fort', 'blue');// 金門前哨
            placeFac(26.16, 119.95, 'radar', 'blue');       // 馬祖前哨
            return map;
        },
        placeUnits(map, spawnUnit, setFacility, sc, scenarioKey) {
            const proj = this.geo.projection;
            const drop = (lat, lon, id, terrainFilter) => {
                const pos = findFreeHexNear(map, proj, lat, lon, terrainFilter);
                return spawnUnit(map, pos.q, pos.r, id);
            };
            const isSea = t => t.country === 'sea';
            const isLand = t => t.country !== 'sea' && t.terrain !== 'mountain_peak';

            // === 紅方多層次火箭軍體系 ===
            drop(28.25, 116.55, 'pla_irbm', isLand);  // 江西樂平 61 基地：DF-26 (4000km) + CJ-10
            drop(26.65, 116.10, 'pla_hgv', isLand);   // 閩贛縱深：DF-17 高超音速滑翔 (2000km)
            drop(24.30, 116.12, 'pla_mrbm', isLand);  // 廣東梅州：DF-21D 反艦彈道 (1650km)
            drop(25.95, 117.40, 'pla_srbm', isLand);  // 福建永安：DF-16 短程彈道 (950km)
            drop(25.35, 119.25, 'pla_phl191', isLand);// 福建沿海：PHL-191 遠火 (320km)
            drop(25.25, 118.85, 'pla_hq9', isLand);   // 福建沿海 HQ-9B 防空網

            // === 紅方海空與登陸兵力 ===
            drop(27.91, 120.68, 'pla_j20', isLand);   // 溫州 J-20
            drop(25.95, 119.30, 'pla_j20', isLand);   // 福州 J-20/J-16
            drop(24.98, 118.78, 'pla_h6k', isLand);   // 泉州/惠安 轟-6K
            drop(27.35, 120.15, 'pla_airborne', isLand); // 浙南空降梯隊
            drop(25.51, 119.79, 'pla_amphib', isLand);// 平潭 73 軍兩棲第一梯隊
            drop(24.46, 118.06, 'pla_amphib', isLand);// 廈門 73 軍兩棲主力
            drop(26.35, 118.50, 'pla_mech', isLand);  // 閩中重型合成旅預備隊
            drop(28.45, 122.25, 'pla_ddg', isSea);    // 舟山外海 055 大驅
            drop(25.35, 120.25, 'pla_ship', isSea);   // 平潭外海 075/071 兩棲艦團
            drop(24.15, 118.75, 'pla_ship', isSea);   // 廈門外海 075/071 兩棲艦團
            drop(24.75, 119.35, 'pla_roro', isSea);   // 閩南外海 徵用民用萬噸滾裝船隊
            drop(22.90, 117.45, 'pla_roro', isSea);   // 粵東側翼徵用滾裝船隊
            drop(21.85, 120.25, 'pla_ddg', isSea);    // 巴士海峽西口 055 大驅
            drop(22.20, 122.10, 'pla_sub', isSea);    // 臺東外海深海 093B 核潛艦

            if (scenarioKey === 'pessimistic' || scenarioKey === 'ragnarok') {
                drop(27.30, 116.95, 'pla_hgv', isLand);
                drop(23.36, 116.70, 'pla_amphib', isLand);
                drop(24.85, 119.55, 'pla_ship', isSea);
            }
            if (scenarioKey === 'blitzkrieg') {
                drop(27.30, 116.95, 'pla_srbm', isLand);
                drop(25.20, 120.55, 'pla_amphib', isSea);
                drop(24.75, 120.30, 'pla_ship', isSea);
                drop(25.50, 120.90, 'pla_airborne', isSea);
                drop(23.55, 119.95, 'pla_amphib', isSea);
                drop(25.60, 120.10, 'pla_j20', isSea);
            }

            // === 藍方中華民國國軍實戰部署 ===
            drop(24.98, 121.52, 'tw_mech', isLand);   // 臺北衛戍裝甲聯兵旅
            drop(24.98, 121.22, 'tw_inf', isLand);    // 林口/桃園觀音紅灘守備旅
            drop(24.88, 121.35, 'tw_sam', isLand);    // 北部愛國者 PAC-3 / 天弓三型
            drop(24.78, 120.90, 'tw_f16', isLand);    // 新竹空軍聯隊
            drop(24.35, 120.52, 'tw_mech', isLand);   // 臺中 586 聯兵旅
            drop(24.12, 120.68, 'tw_himars', isLand); // 中部 HIMARS (GMLRS/ATACMS)
            drop(23.75, 120.42, 'tw_ascm', isLand);   // 雲彰海鋒機動反艦大隊
            drop(23.52, 120.38, 'tw_hf2e', isLand);   // 嘉義 雄二E 源頭巡弋飛彈旅
            drop(22.94, 120.17, 'tw_inf', isLand);    // 臺南喜樹紅灘守備旅
            drop(22.64, 120.29, 'tw_mech', isLand);   // 高雄南部聯兵旅
            drop(22.72, 120.52, 'tw_sam', isLand);    // 南部愛國者／天弓三型防空網
            drop(22.36, 120.72, 'tw_ascm', isLand);   // 屏東南翼海鋒大隊
            drop(24.01, 121.61, 'tw_f16', isLand);    // 花蓮佳山洞庫 F-16V (受 HAS 保護!)
            drop(22.76, 121.15, 'tw_reserve', isLand);// 臺東志航後備守備
            drop(24.75, 121.78, 'tw_reserve', isLand);// 宜蘭蘭陽守備旅
            drop(23.57, 119.58, 'tw_inf', isLand);    // 澎湖防衛司令部
            drop(22.55, 119.85, 'tw_corvette', isSea);// 左營外海沱江艦支隊
            drop(24.65, 120.45, 'tw_usv', isSea);     // 新竹／臺中外海 快奇自殺無人艇＆布雷中隊
            drop(22.15, 120.15, 'tw_haikun', isSea);  // 巴士海峽口 海鯤號 SS-711 國造潛艦

            // 國軍開戰先遣沿岸防禦水雷區（林口／新竹／臺中／左營外海淺灘）
            const initMines = [
                [25.12, 120.88], [24.82, 120.55], [24.30, 120.18], [22.66, 119.95]
            ];
            for (const [mlat, mlon] of initMines) {
                const mp = proj.latLonToHex(mlat, mlon);
                if (map[mp.r][mp.q].country === 'sea') {
                    map[mp.r][mp.q].mined = { owner: 'blue', density: 2 };
                }
            }

            // === 日本先島群島 & 沖繩嘉手納（歸屬美日盟軍 AI 控制！） ===
            if (sc.japanAccess) {
                const setF = (lat, lon, type) => {
                    const p = proj.latLonToHex(lat, lon);
                    setFacility(map, p.q, p.r, type, 'allied');
                };
                setF(26.35, 127.77, 'airbase');      // 沖繩嘉手納空軍基地
                setF(26.62, 128.05, 'has');          // 沖繩強化機堡
                setF(24.80, 125.30, 'missile_site'); // 宮古島飛彈陣地
                setF(24.38, 124.16, 'radar');        // 石垣島預警雷達
                drop(24.80, 125.30, 'jp_type12', isLand); // 宮古島 12 式反艦 (950 km)
                drop(24.38, 124.16, 'jp_type12', isLand); // 石垣島 12 式反艦
            } else {
                // 若日本中立或無外援，先島群島與沖繩標記為中立控制
                for (let r = 0; r < proj.rows; r++) {
                    for (let q = 0; q < proj.cols; q++) {
                        if (map[r][q].country === 'jp') map[r][q].control = 'neutral';
                    }
                }
            }

            if (sc.usArrivalTurn === 1) {
                this.spawnReinforcements(map, spawnUnit, sc.japanAccess, 1);
                return true;
            }
            return false;
        },
        spawnReinforcements(map, spawnUnit, japanAccess, wave = 1) {
            const proj = this.geo.projection;
            const drop = (lat, lon, id, filter) => {
                const pos = findFreeHexNear(map, proj, lat, lon, filter);
                return spawnUnit(map, pos.q, pos.r, id);
            };
            const isSea = t => t.country === 'sea';
            const isLand = t => t.country !== 'sea' && t.terrain !== 'mountain_peak';

            if (wave === 1) {
                // 第一波：西太平洋核潛艦、神盾 BMD、關島軸 B-1B（若日本參戰則含嘉手納聯隊與航艦群）
                drop(23.60, 122.75, 'us_sub', isSea);      // 花蓮東側深海 維吉尼亞 SSN
                drop(25.45, 124.55, 'us_sub', isSea);      // 先島以北 維吉尼亞 SSN
                drop(23.10, 125.80, 'us_ddg', isSea);      // 西太平洋 神盾 BMD 驅逐艦
                drop(22.40, 127.60, 'us_bomber', isSea);   // 關島軸線長程 B-1B 轟炸機
                if (japanAccess) {
                    drop(26.35, 127.77, 'us_bomber', isLand);  // 嘉手納支援 B-1B
                    drop(26.62, 128.05, 'us_f15ex', isLand);   // 美日駐沖繩戰機聯隊
                    drop(23.80, 126.90, 'us_carrier', isSea);  // 第七艦隊 CVN 航艦打擊群
                }
            } else {
                // 後續分波增援：由美日聯軍 AI 自太平洋東側／沖繩投入後續海空援軍
                drop(22.90, 127.90, 'us_sub', isSea);
                drop(24.30, 127.80, 'us_ddg', isSea);
                if (japanAccess) {
                    drop(26.35, 127.77, 'us_f15ex', isLand);
                } else {
                    drop(21.95, 127.50, 'us_bomber', isSea);
                }
            }
        }
    };

    // =========================================================================
    // 戰區二：烏俄戰爭 (38 km/hex, 36x28)
    // =========================================================================
    const ukraine = {
        id: 'ukraine',
        title: '烏俄戰爭多體系作戰模擬 (2022–2026)',
        subtitle: '真實比例 1 格 = 38 km｜涵蓋基輔・哈爾科夫・頓巴斯・第聶伯河・克里米亞・刻赤大橋與俄境縱深',
        geo: GEO.ukraine,
        cols: GEO.ukraine.projection.cols,
        rows: GEO.ukraine.projection.rows,
        hexWidthKm: GEO.ukraine.projection.hexWidthKm,
        blueName: '藍方 (烏軍 ZSU)',
        redName: '紅方 (俄軍 VSRF)',
        ammoLabel: '北約特種彈藥 (ATACMS / Storm Shadow)',
        keyRuleText: '俄軍奪取基輔 HQ 或 >= 3 處烏方關鍵城市／港口即勝；烏軍堅守至回合結束或擊潰俄軍即勝。',
        hqCoords: { lat: 50.45, lon: 30.52 },
        scenarios: {
            attrition_2026: {
                name: '2026 消耗戰 (FPV 蜂群＋能源深打擊)',
                blueCp: 155, redCp: 195, ammo: 7,
                usArrivalTurn: 1, japanAccess: true, maxTurns: 14,
                desc: '真實比例全戰區：雙方動用 Iskander/Kinzhal/Kalibr/Shahed 與 HIMARS/Storm Shadow/深打擊無人機互轟縱深！'
            },
            kyiv_2022: {
                name: '2022 基輔保衛戰 (多軸全面入侵)',
                blueCp: 130, redCp: 205, ammo: 4,
                usArrivalTurn: 2, japanAccess: true, maxTurns: 14,
                desc: '俄軍自白俄戈梅利、別爾哥羅德與克里米亞多路進犯，HIMARS 與風暴陰影第 2 回合抵烏支援。'
            },
            counter_2023: {
                name: '2023 南部反攻 (扎波羅熱／克里米亞走廊)',
                blueCp: 165, redCp: 175, ammo: 9,
                usArrivalTurn: 1, japanAccess: true, maxTurns: 14,
                desc: '烏軍集中北約裝甲旅、海馬斯與風暴陰影，力求切斷克里米亞陸橋與刻赤補給線。'
            }
        },
        units: {
            ua_tdf: {
                id: 'ua_tdf', faction: 'blue', name: '烏軍領土防衛旅 (TDF)', short: '領土旅', icon: '🪖',
                domain: 'land', cost: 22, maxHp: 96, def: 24, move: 2, visionKm: 85,
                weapons: ['ground_infantry'], iamd: null, canCapture: true, role: '城鎮防禦與第聶伯河岸阻絕'
            },
            ua_mech: {
                id: 'ua_mech', faction: 'blue', name: '北約換裝機步旅 (豹2/布雷德利)', short: '機步旅', icon: '🛡️',
                domain: 'land', cost: 48, maxHp: 115, def: 27, move: 3, visionKm: 100,
                weapons: ['ground_armor'], iamd: null, isArmored: true, canCapture: true, role: '裝甲反攻主力'
            },
            ua_himars: {
                id: 'ua_himars', faction: 'blue', name: 'M142 HIMARS (GMLRS / ATACMS)', short: 'HIMARS', icon: '🚀',
                domain: 'missile', cost: 54, maxHp: 85, def: 13, move: 3, visionKm: 130,
                weapons: ['gmlrs_m31', 'atacms_m57'], iamd: null, canCapture: false,
                role: '精準打擊彈藥庫、刻赤補給線與前線 S-400 (GMLRS 95km / ATACMS 360km)'
            },
            ua_fpv: {
                id: 'ua_fpv', faction: 'blue', name: '無人系統部隊 (FPV蜂群 / 深打擊UAV)', short: '無人機旅', icon: '🛸',
                domain: 'air', cost: 38, maxHp: 76, def: 12, move: 5, visionKm: 160,
                weapons: ['fpv_swarm', 'lyutyi_uav'], iamd: null, canCapture: false,
                role: '近戰 FPV 獵殺裝甲車 (75km)＋Lyutyi 長程深打擊俄境煉油廠與機場 (950km)'
            },
            ua_patriot: {
                id: 'ua_patriot', faction: 'blue', name: '愛國者 PAC-3 / NASAMS 防空團', short: '愛國者', icon: '⚡',
                domain: 'land', cost: 46, maxHp: 88, def: 19, move: 2, visionKm: 200,
                weapons: ['sam_bmd_engage'], iamd: 'pac3_tk3', canCapture: false,
                role: '保衛基輔與關鍵電網，攔截 Iskander-M、Kinzhal 與 Kalibr'
            },
            ua_neptune: {
                id: 'ua_neptune', faction: 'blue', name: 'R-360 海王星反艦／對地飛彈營', short: '海王星', icon: '🎯',
                domain: 'missile', cost: 44, maxHp: 82, def: 13, move: 2, visionKm: 150,
                weapons: ['neptune_r360'], iamd: null, canCapture: false,
                role: '黑海反艦 (360 km) 並具對克里米亞雷達與港口之對地改進能力'
            },
            ua_air: {
                id: 'ua_air', faction: 'blue', name: '烏軍 F-16 / Su-24 (風暴陰影)', short: 'F-16/Su24', icon: '✈️',
                domain: 'air', cost: 62, maxHp: 94, def: 22, move: 7, visionKm: 230, fuelMax: 2,
                weapons: ['bvr_aam_blue', 'storm_shadow'], iamd: 'cap_fighter', canCapture: false,
                role: '空防截擊＋防區外發射 Storm Shadow (560 km) 摧毀黑海艦隊與刻赤大橋'
            },
            ua_usv: {
                id: 'ua_usv', faction: 'blue', name: 'Magura V5 / 海嬰兒自殺無人艇隊', short: 'Magura USV', icon: '🛶',
                domain: 'sea', cost: 28, maxHp: 68, def: 13, move: 6, visionKm: 140,
                canLayMines: true, stealth: true,
                weapons: ['usv_swarm'], iamd: null, canCapture: false,
                role: '烏軍黑海不對稱王牌：高速獵殺黑海艦隊並布放水雷封鎖克里米亞航道'
            },

            ru_btg: {
                id: 'ru_btg', faction: 'red', name: '俄軍摩步旅 (BTG)', short: '摩步旅', icon: '🪖',
                domain: 'land', cost: 34, maxHp: 96, def: 21, move: 2, visionKm: 85,
                weapons: ['ground_infantry'], iamd: null, canCapture: true, role: '前線步兵突擊與佔領推進'
            },
            ru_tank: {
                id: 'ru_tank', faction: 'red', name: '近衛戰車師 (T-90M/T-72B3)', short: '戰車師', icon: '🛡️',
                domain: 'land', cost: 52, maxHp: 118, def: 28, move: 3, visionKm: 95,
                weapons: ['ground_armor'], iamd: null, isArmored: true, canCapture: true, role: '重裝突破主力'
            },
            ru_vdv: {
                id: 'ru_vdv', faction: 'red', name: 'VDV 空降兵旅', short: 'VDV', icon: '🪂',
                domain: 'land', cost: 44, maxHp: 88, def: 18, move: 5, visionKm: 110,
                weapons: ['ground_infantry'], iamd: null, airborne: true, canCapture: true, role: '機降突襲機場與橋梁'
            },
            ru_iskander: {
                id: 'ru_iskander', faction: 'red', name: '伊斯坎德爾-M 飛彈旅 (SRBM)', short: 'Iskander', icon: '☄️',
                domain: 'missile', cost: 58, maxHp: 88, def: 15, move: 2, visionKm: 130,
                weapons: ['iskander_m'], iamd: null, canCapture: false,
                role: '短程準彈道飛彈 (520 km)，精準打擊烏軍機場、防空陣地與電網'
            },
            ru_kinzhal: {
                id: 'ru_kinzhal', faction: 'red', name: 'MiG-31K 匕首高超音速特遣隊', short: '匕首部隊', icon: '⚡',
                domain: 'missile', cost: 68, maxHp: 90, def: 17, move: 3, visionKm: 160, nuclearSensitive: true,
                weapons: ['kinzhal_kh47'], iamd: null, canCapture: false,
                role: '中程空射高超音速 (1,400 km)：自俄境核常兼備縱深基地覆蓋烏克蘭全境'
            },
            ru_s400: {
                id: 'ru_s400', faction: 'red', name: 'S-400 凱旋長程防空營', short: 'S-400', icon: '📡',
                domain: 'land', cost: 48, maxHp: 88, def: 19, move: 1, visionKm: 240,
                weapons: ['sam_s400_engage'], iamd: 'hq9b_s400', canCapture: false,
                role: '長程防空反導 (200 km 攔截圈)，掩護克里米亞與頓巴斯空域'
            },
            ru_su34: {
                id: 'ru_su34', faction: 'red', name: 'Su-34 / Su-35 (UMPK 滑翔炸彈)', short: 'Su-34', icon: '🛩️',
                domain: 'air', cost: 60, maxHp: 98, def: 23, move: 7, visionKm: 230, fuelMax: 2,
                weapons: ['umpk_glide', 'bvr_aam_red'], iamd: 'cap_fighter', canCapture: false,
                role: '高空投擲滑翔炸彈轟炸前線陣地與爭奪制空權（滯空 2 回合須返場加油）'
            },
            ru_fleet: {
                id: 'ru_fleet', faction: 'red', name: '黑海艦隊 (口徑飛彈護衛艦群)', short: '黑海艦隊', icon: '🚢',
                domain: 'sea', cost: 62, maxHp: 118, def: 26, move: 4, visionKm: 200, portReloadOnly: true,
                canSweepMines: true,
                weapons: ['kalibr_3m14', 'naval_gun_close'], iamd: 'hhq9_ddg',
                asw: true, canCapture: false, role: '遠距發射 Kalibr 長程巡弋 (1,500 km)，VLS 耗盡須返塞凡堡軍港重裝填'
            },
            ru_shahed: {
                id: 'ru_shahed', faction: 'red', name: '沙赫德 Shahed-136 無人機基地', short: 'Shahed群', icon: '🐝',
                domain: 'missile', cost: 34, maxHp: 75, def: 11, move: 2, visionKm: 130,
                weapons: ['shahed_136'], iamd: null, canCapture: false,
                role: '超長程廉價自殺機群 (1,100 km)，專門消耗烏軍愛國者攔截彈與破壞電網'
            }
        },
        labels: [
            { lat: 52.43, lon: 30.98, text: '白俄/戈梅利' },
            { lat: 51.73, lon: 36.19, text: '庫斯克(俄)' },
            { lat: 50.60, lon: 36.59, text: '別爾哥羅德(俄)' },
            { lat: 47.23, lon: 39.72, text: '羅斯托夫(俄南軍區)' },
            { lat: 50.45, lon: 30.52, text: '基輔 Kyiv HQ' },
            { lat: 49.99, lon: 36.23, text: '哈爾科夫' },
            { lat: 48.68, lon: 37.80, text: '巴赫穆特/頓巴斯' },
            { lat: 48.46, lon: 35.04, text: '第聶伯羅' },
            { lat: 47.84, lon: 35.14, text: '扎波羅熱' },
            { lat: 46.64, lon: 32.62, text: '赫爾松' },
            { lat: 46.48, lon: 30.73, text: '敖德薩港' },
            { lat: 44.61, lon: 33.52, text: '塞凡堡(克里米亞)' },
            { lat: 45.30, lon: 36.51, text: '刻赤大橋' },
            { lat: 44.70, lon: 30.50, text: '黑海' }
        ],
        buildMap(setFacility) {
            const map = GEO.buildUkraineTerrainGrid();
            const proj = this.geo.projection;
            const placeFac = (lat, lon, type, owner) => {
                const { q, r } = proj.latLonToHex(lat, lon);
                setFacility(map, q, r, type, owner);
            };

            // 烏方設施
            placeFac(50.45, 30.52, 'hq', 'blue');          // 基輔 HQ
            placeFac(50.30, 31.10, 'power_grid', 'blue');  // 基輔周邊發電與電網樞紐
            placeFac(49.99, 36.23, 'airbase', 'blue');     // 哈爾科夫
            placeFac(48.46, 35.04, 'airbase', 'blue');     // 第聶伯羅樞紐
            placeFac(47.84, 35.14, 'radar', 'blue');       // 扎波羅熱雷達
            placeFac(46.48, 30.73, 'port', 'blue');        // 敖德薩深水港
            placeFac(46.97, 31.99, 'missile_site', 'blue');// 尼古拉耶夫海王星基地
            placeFac(50.75, 30.15, 'sam_battery', 'blue'); // 基輔防空陣地

            // 俄方設施
            placeFac(50.60, 36.59, 'hq', 'red');           // 別爾哥羅德前線指揮所
            placeFac(47.23, 39.72, 'hq', 'red');           // 頓河畔羅斯托夫南部軍區
            placeFac(52.43, 30.98, 'airbase', 'red');      // 戈梅利 (白俄)
            placeFac(51.73, 36.19, 'missile_site', 'red'); // 庫斯克伊斯坎德爾陣地
            placeFac(48.95, 41.20, 'missile_site', 'red'); // 俄境縱深匕首／沙赫德基地
            placeFac(44.61, 33.52, 'port', 'red');         // 塞凡堡軍港
            placeFac(45.30, 36.51, 'bridge', 'red');       // 刻赤大橋
            placeFac(45.15, 34.15, 'sam_battery', 'red');  // 克里米亞 S-400 防空網
            return map;
        },
        placeUnits(map, spawnUnit, setFacility, sc, scenarioKey) {
            const proj = this.geo.projection;
            const drop = (lat, lon, id, filter) => {
                const pos = findFreeHexNear(map, proj, lat, lon, filter);
                return spawnUnit(map, pos.q, pos.r, id);
            };
            const isSea = t => t.country === 'sea';
            const isLand = t => t.country !== 'sea';

            // 烏軍部署
            drop(50.45, 30.52, 'ua_mech', isLand);
            drop(50.95, 30.65, 'ua_tdf', isLand);
            drop(50.75, 30.15, 'ua_patriot', isLand);
            drop(49.99, 36.23, 'ua_mech', isLand);
            drop(48.78, 37.35, 'ua_tdf', isLand);
            drop(48.46, 35.04, 'ua_air', isLand);
            drop(47.84, 35.14, 'ua_fpv', isLand);
            drop(46.64, 32.62, 'ua_tdf', isLand);
            drop(46.48, 30.73, 'ua_tdf', isLand);
            drop(46.15, 30.85, 'ua_usv', isSea);
            drop(46.97, 31.99, 'ua_neptune', isLand);

            // 俄軍部署
            drop(51.73, 36.19, 'ru_iskander', isLand);
            drop(48.95, 41.20, 'ru_kinzhal', isLand);
            drop(47.80, 40.30, 'ru_shahed', isLand);
            drop(50.60, 36.59, 'ru_su34', isLand);
            drop(48.55, 38.25, 'ru_tank', isLand);
            drop(48.01, 37.80, 'ru_btg', isLand);
            drop(47.15, 37.25, 'ru_btg', isLand);
            drop(46.84, 35.37, 'ru_tank', isLand);
            drop(45.15, 34.15, 'ru_s400', isLand);
            drop(44.50, 32.40, 'ru_fleet', isSea);
            drop(52.43, 30.98, 'ru_vdv', isLand);

            if (scenarioKey === 'kyiv_2022') {
                drop(51.85, 30.80, 'ru_tank', isLand);
                drop(51.45, 32.20, 'ru_btg', isLand);
            } else if (scenarioKey === 'counter_2023') {
                drop(47.55, 35.10, 'ua_mech', isLand);
                drop(47.70, 34.50, 'ua_fpv', isLand);
            } else {
                drop(49.25, 38.60, 'ru_iskander', isLand);
            }

            if (sc.usArrivalTurn === 1) {
                this.spawnReinforcements(map, spawnUnit, true);
                return true;
            }
            return false;
        },
        spawnReinforcements(map, spawnUnit) {
            const proj = this.geo.projection;
            const drop = (lat, lon, id) => {
                const pos = findFreeHexNear(map, proj, lat, lon, t => t.country !== 'sea');
                return spawnUnit(map, pos.q, pos.r, id);
            };
            drop(48.85, 34.50, 'ua_himars');
            drop(48.10, 36.10, 'ua_fpv');
        }
    };

    return {
        TERRAINS,
        FACILITIES,
        taiwan,
        ukraine
    };
})();
