/**
 * WarOfAsia 全站共用資料層 (Single Source of Truth)
 * 軍力資料整理：2026-12-19（整合 DoD CMPR / CRS / MND / JJOC / DAPA / 烏軍總參謀部 2025–2026 公開數據）
 */
window.WAR_2026_INTEL = {
    updatedAt: '2026-12-20',
    latestIntelAsOf: '2027-01-02T17:45+08:00',
    edition: 'FSIAS v4.0 (2027-01-02 全面情報分析系統 × 2026 Q4 軍力基準)',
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

    wartime: {
        "filePath": "專題研究/2027-01-01臺海開戰後的跨戰區連動與牽制評估.md",
        "cases": [
            [
                "僅臺海開戰",
                "日韓維持本土警戒與盟國磋商。若無第二起危機，不能假定兩國退出對臺支援。",
                "美方可能增加加勒比海外交與領事工作，尚無證據支持大幅削減印太承諾。",
                "未證實額外牽制"
            ],
            [
                "朝鮮半島危機同步升高",
                "韓國優先處理本土安全的壓力高。日本須兼顧區域警戒，但美日韓也可能加強協調。俄方是否參與仍須另查。",
                "美方須兼顧兩個東北亞危機。只有支援承諾或履行時程改變，才能確認排擠。",
                "韓國高、日本中，俄朝協調未定"
            ],
            [
                "加勒比海危機同步升高",
                "沒有東北亞新增危機的前提下，日韓主要面對美方協調時程的不確定性。",
                "美國外交與國內危機管理負擔上升。若未見跨區任務改配，對印太支援的直接影響仍有限。",
                "政治分心中，實質排擠證據弱"
            ],
            [
                "兩區危機同時升高",
                "韓國本土壓力高，日本的協調負擔上升。盟國可分擔部分工作，也可能因本土優先而延後支援。",
                "多地同時要求決策，延誤風險上升。若實際交付照常，應下調對排擠程度的判斷。",
                "多區協調壓力高，共同策動未定"
            ]
        ]
    },
    riskReview: {
        "date": "2027-01-01",
        "report": "專題研究/2027-01-01全球事件關聯與風險重評.md",
        "verdict": "美古外交與民生中斷風險高，跨區連鎖中斷風險中等。臺海近三日通報未提供足以調升或調降雙軸警戒的新證據。",
        "items": [
            {
                "risk": "跨區連鎖中斷",
                "level": "中",
                "confidence": "中",
                "summary": "加勒比海已發生直接衝突，跨區影響目前以外交與政策表態最明確。未找到足以調高臺海雙軸燈號的新增證據。",
                "filePath": "專題研究/2027-01-01全球事件關聯與風險重評.md"
            },
            {
                "risk": "跨區資源排擠",
                "level": "中",
                "confidence": "低",
                "summary": "美國同時處理加勒比海、歐洲與印太事務。公開資料能確認並行承諾，尚難量化交付排擠。",
                "filePath": "專題研究/2027-01-01美國多區域政策與資源分配.md"
            },
            {
                "risk": "政治對立擴大",
                "level": "中",
                "confidence": "中",
                "summary": "中俄在安理會協調、朝俄重申支持、中古有民生援助。這些證據支持逐對分析，無法證明五國聯合行動。",
                "filePath": "專題研究/2027-01-01中國、俄羅斯、北韓、伊朗與古巴合作辨析.md"
            },
            {
                "risk": "海上誤判與摩擦",
                "level": "中",
                "confidence": "中",
                "summary": "三處海域均有活動通報。各方統計範圍與期間不同，無法由數量推出聯合封鎖。",
                "filePath": "專題研究/2027-01-01東海、臺海與南海的區域安全.md"
            },
            {
                "risk": "美古外交與民生中斷",
                "level": "高",
                "confidence": "高",
                "summary": "美古斷交及既有能源短缺已直接影響當地。外交接觸可能緩和局勢，目前無從認定正式復交。",
                "filePath": "專題研究/2027-01-01拉丁美洲與加勒比海危機.md"
            },
            {
                "risk": "東亞能源到貨延誤",
                "level": "中",
                "confidence": "中",
                "summary": "海灣航運受阻會影響亞洲進口，但替代路線可緩衝。尚無足夠資料確認臺日韓同步短缺。",
                "filePath": "專題研究/2027-01-01中東能源與全球海運安全.md"
            },
            {
                "risk": "科技供應與付款受阻",
                "level": "中",
                "confidence": "中",
                "summary": "美中政策限制涉及不同產品及交易對象。現有資料支持提高合規查核優先度，無法推定全面斷供。",
                "filePath": "專題研究/2027-01-01半導體、稀土與金融制裁的連鎖影響.md"
            }
        ]
    },
    briefingDate: '2027-01-01',
    briefing: [
        {
            "id": "brief-20270101-0",
            "theater": "臺海與美中關係",
            "status": "2027-01-01",
            "badge": "blue",
            "title": "臺海動態、軍售程序與美中貿易",
            "points": [
                "賴清德在元旦呼籲兩岸共同維持和平現狀，並主張強化防衛。習近平前一日重申統一目標。",
                "美國總統川普簽署法案，對中國相關車輛在美國的進口、製造與銷售設下至少 15 年的限制。",
                "美國「豪豬法案」完成立法，簡化部分對臺軍售程序。",
                "美聯社報導，美國先進晶片出口管制法案預計元旦成法。"
            ],
            "links": [
                {
                    "name": "臺灣與中國",
                    "url": "https://apnews.com/article/fa20009cd3acf4046fdb10996effae67"
                },
                {
                    "name": "美國與中國",
                    "url": "https://apnews.com/article/c5a9fdb08871ad61013e6ed2a78d191d"
                },
                {
                    "name": "臺灣與美國",
                    "label": "白宮",
                    "url": "https://www.whitehouse.gov/briefings-statements/2026/12/president-trump-signed-103-congressional-bills-into-law-and-issued-3-vetoes/"
                },
                {
                    "name": "美國與中國",
                    "label": "AP",
                    "url": "https://apnews.com/article/c71d4ef00d5decd2a4ab04734edd265d"
                }
            ]
        },
        {
            "id": "brief-20270101-1",
            "theater": "東北亞與南海",
            "status": "2027-01-01",
            "badge": "blue",
            "title": "日本防衛預算、美韓協商與南海觀測",
            "points": [
                "日本內閣通過逾 13.4 兆日圓的新年度防衛預算案，重點包括無人機與匿蹤打擊能力。日方關注中國海軍向太平洋深處活動。",
                "韓國總統李在明表示，首艘核動力潛艦已開始籌備，向美方取得核燃料的問題仍未解決。",
                "菲軍稱 12 月 22–28 日在南海四處海域記錄 13 艘中國海軍及海警船。",
                "金正恩在新年前重申支持俄羅斯。"
            ],
            "links": [
                {
                    "name": "日本與中國",
                    "url": "https://apnews.com/article/5587205315623281aa50101d5514ec9c"
                },
                {
                    "name": "韓國與美國",
                    "url": "https://apnews.com/article/8c655e7685e10b8299443a1d6c42287e"
                },
                {
                    "name": "菲律賓與中國",
                    "label": "菲律賓通訊社",
                    "url": "https://www.pna.gov.ph/article/13-chinese-ships-detected-in-4-key-wps-features-during-christmas-season"
                },
                {
                    "name": "北韓與俄羅斯",
                    "label": "韓聯社",
                    "url": "https://en.yna.co.kr/topics/summit/view/AEN20261231000300315"
                }
            ]
        },
        {
            "id": "brief-20270101-2",
            "theater": "美古危機、北韓與俄烏",
            "status": "2027-01-01",
            "badge": "blue",
            "title": "美軍空襲哈瓦那，古巴宣布斷交",
            "points": [
                "美軍於 12 月 28 日空襲哈瓦那海軍造船廠。古巴宣布與美國斷交，12 月 31 日仍表示有對話可能。",
                "中國於 2026 年 1 月核准援古 8,000 萬美元緊急資金及 6 萬噸大米。此項援助早於美軍空襲。",
                "據北韓官媒，金正恩譴責美國對古巴的軍事行動，並宣示將繼續擴充核武。",
                "俄烏雙方於 12 月 31 日開始為期 48 小時的新年停火，並在白俄羅斯交換戰俘，各自接回 350 人。"
            ],
            "links": [
                {
                    "name": "美國與古巴",
                    "url": "https://apnews.com/article/16aac6eb07ca531a96da00db1421c91e"
                },
                {
                    "name": "中國與古巴",
                    "label": "格拉瑪報",
                    "url": "https://www.granma.cu/mundo/2026-01-20/aprueba-xi-jinping-nueva-ronda-de-ayuda-de-la-republica-popular-china-a-cuba"
                },
                {
                    "name": "北韓與美國",
                    "url": "https://apnews.com/article/a9685f15332f37317ac92d8c564b2bd1"
                },
                {
                    "name": "俄羅斯與烏克蘭",
                    "url": "https://apnews.com/article/bd174b4676c52a669054ea42af13f14a"
                }
            ]
        }
    ],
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
        'CSIS AMTI (SCS), TSMC / ITRI (2nm, rare earth controls), Guowang / Qianfan LEO tracking',
        '2027-01-01/02 OSINT Cross-Check (shared/intel-data-2027.js) — AP News, White House S.1744, UN SC/10314, U.S. Treasury, Taiwan MND/MODA, PNA, Yonhap'
    ]
};
