/**
 * WarOfAsia 全站共用資料層 (Single Source of Truth)
 * 最後更新：2026-12-19（整合 DoD CMPR / CRS / MND / JJOC / DAPA / 烏軍總參謀部 2025–2026 公開數據）
 */
window.WAR_2026_INTEL = {
    updatedAt: '2026-12-20',
    edition: '2026 Q4 Verified Global & Indo-Pacific Update (Dual-Axis Warning + v3.0 Wargame)',
    dualAxisBaseline: {
        asOf: '2026-12-20',
        axisA: {
            code: 'ORANGE',
            label: '🟠 ORANGE（海上隔離／執法施壓常態化）',
            summary: '海警環臺常態巡查、「管轄海域」法律敘事與商船詢查已成立；尚未出現大規模強制停船扣押與航商系統性停航。'
        },
        axisB: {
            code: 'ORANGE-LOW',
            label: '🟠 ORANGE-LOW（戰役能力高／臨戰動員低）',
            summary: '多軍種聯演、民用 Ro-Ro 與浮動棧橋卸載能力已公開驗證；尚未出現大規模民船徵用、野戰血庫前推與部隊離營轉作戰編隊。'
        }
    },

    highlights: [
        {
            id: 'taiwan-2026',
            theater: '臺海與印太',
            status: '高警戒 (Gray-Zone & 2027 Readiness)',
            badge: 'red',
            title: '2026 臺海態勢：PLA 332 艦擴軍與臺灣 7,800 億特別預算',
            points: [
                'DoD CMPR／CRS：解放軍官方 FY2026 預算約 2,810 億美元（實際高 32%–63%）、海軍 332 艘作戰艦艇全球第一、核彈頭低 600 枚級距（2030 朝 1,000+ 枚）。',
                '火箭軍（PLARF）：短中遠程彈道飛彈約 2,750 枚、ICBM 約 400 枚、GLCM 約 300 枚，並部署射程 5,000–8,000 km 之 DF-27。',
                '臺灣 2026/05 通過 NT$ 7,800 億特別預算（至 2033），並追加 428 億為 66 架 F-16V Block 70 全配 Viper Shield 電戰系統；海鯤號 SS-711 推進海試交付。',
                '海纜法制升級提高破壞刑責並強化 AIS 與扣押權限；南海黃岩島與仁愛礁海警／民兵對峙升級。'
            ]
        },
        {
            id: 'japan-korea-2026',
            theater: '日韓聯防軸',
            status: '結構性強化',
            badge: 'blue',
            title: '日本 JJOC 統合作戰啟動與俄朝軍事同盟外溢',
            points: [
                '日本防衛費加速達標 GDP 2%（約 ¥9 兆日圓），啟用統合作戰司令部（JJOC）對接美軍 USFJ，採購 Tomahawk 與增程 12 式反艦飛彈，並制定西南諸島撤離藍圖。',
                '北韓依俄朝條約派兵約 11,000–15,000+ 人赴庫斯克州（Kursk）參戰並輸出數百萬發砲彈，換取航太與無人機技術。',
                '韓國首架量產型 KF-21 戰機於 2026/03 下線交付，2026/12 完成系統研發結算（約 6.68 兆韓元）。'
            ]
        },
        {
            id: 'ukraine-2026',
            theater: '烏俄戰場',
            status: '陣地消耗 & 能源深打擊',
            badge: 'yellow',
            title: '2026 年底烏俄戰線：無人機透明戰場與累計傷亡逾 169 萬',
            points: [
                '地面戰線僵持拉鋸，FPV 無人機與地面機器人（UGV）全面改變戰術，大幅壓縮機械化奇襲。',
                '俄軍以飛彈與沙赫德／噴射無人機襲擊烏克蘭電網供暖；烏軍長程無人機打擊俄境煉油廠與油庫。',
                '烏軍總參謀部統計（2026 年底）俄方累計傷亡逾 169 萬人、戰車 12,500+ 輛、裝甲車 26,000+ 輛。'
            ]
        }
    ],

    kpiCards: [
        { label: 'PLAN 作戰艦艇 / 核彈頭', value: '332 艘 / 600+', sub: 'FY26 預算 $281B・2030 核 1,000+', tone: 'red' },
        { label: '臺灣特別防衛預算', value: 'NT$ 7,800 億', sub: '2026/05 通過・F-16V 66架全配EW', tone: 'blue' },
        { label: '日本防衛費 / 韓國 KF-21', value: 'GDP 2% / 量產', sub: 'JJOC 啟用・KF-21 2026/03 下線', tone: 'blue' },
        { label: '烏軍統計俄方累計損失', value: '169 萬+ 人', sub: '戰車 12,500+ / 北韓派兵 1.1–1.5萬+', tone: 'yellow' }
    ],

    forceComparison: [
        { domain: '軍費與戰略門檻', blue: '臺特別預算 NT$7,800億；日 GDP 2% (~¥9兆) + JJOC', red: '中 FY26 官方 $281B（實際高 32–63%）、2027 建軍節點' },
        { domain: '空中戰力', blue: 'F-16V Block 70 (Viper Shield)、韓 KF-21 量產、佳山洞庫', red: 'J-20 / J-16 / J-10C、東部戰區前進機場群' },
        { domain: '海上與水下戰力', blue: '海鯤號 SS-711 海試、沱江級、美軍 SSN 與航艦群', red: 'PLAN 332 艘艦艇（055 / 052D / 075 / 071 / 039A / 093）' },
        { domain: '飛彈與核威懾', blue: '雄二/雄三、魚叉、HIMARS、日 Tomahawk / 12式、美 LRASM', red: 'PLARF 2,750 彈道 / 400 ICBM / 300 GLCM、DF-27、核低600+' },
        { domain: '太空與關鍵供應鏈', blue: 'TSMC 2nm 仍在臺、去稀土馬達研發、海纜法制與備援', red: '國網 13,000 / 千帆 15,000 LEO 星座、稀土/鎵/鍺出口管制' },
        { domain: '無人與新興作戰', blue: '烏軍 FPV / 地面機器人 / 長程煉油廠深打擊無人機', red: '俄軍沙赫德／噴射無人機、北韓庫斯克兵力與砲彈支援' }
    ],

    sources: [
        'U.S. DoD — China Military Power Report (CMPR) & CRS Tracking (332 ships, low-600s warheads, FY26 $281B, ~2,750 SRBM/MRBM/IRBM, ~400 ICBM, ~300 GLCM)',
        'CSIS — The First Battle of the Next War (2023) [docs/230109_Cancian_FirstBattle_NextWar.pdf]',
        'Taiwan MND / LY / MODA — NT$780B Special Budget (2026/05), F-16V Viper Shield, Hai Kun SS-711, Undersea Cable Law Reforms',
        'Japan MoD / ROK DAPA / KAI — JJOC, 2% GDP (~¥9T), Tomahawk, Southwest Islands Evacuation, KF-21 Rollout (2026/03) & Settlement (2026/12)',
        'Ukraine General Staff / OSINT / MSMT (2026 Q4) — >1.69M RU casualties, 12,500+ tanks, 11,000–15,000+ DPRK troops in Kursk',
        'CSIS AMTI (SCS), TSMC / ITRI (2nm, rare earth controls), Guowang / Qianfan LEO tracking'
    ]
};
