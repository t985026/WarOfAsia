/**
 * WarOfAsia 2027 全面情報分析系統 — 統一情報資料層 (SSOT)
 * Full-Spectrum Intelligence Analysis System (FSIAS v4.0)
 * 基準時間：2027-01-02T17:45+08:00｜歷史軍力對照：2026-12-20 (shared/force-data-2026.js)
 * 方法學標準：ICD 203 × Admiralty Code (A1-F6) × ACH 競爭假說分析 × Report C 四態雙軸預警
 */
window.WAR_INTEL_2027 = {
    meta: {
        version: '4.0.0',
        edition: 'FSIAS v4.0 — 2027-01-02 全面情報分析系統',
        asOf: '2027-01-02T17:45+08:00',
        asOfDate: '2027-01-02',
        baselineRef: '2026-12-20',
        masterReport: '專題研究/2027-01-02全面情報分析總報.md',
        standards: ['ICD-203', 'Admiralty-A1-F6', 'Report-C-Dual-Axis-4State', 'ACH-Deduplicated']
    },

    admiraltyLegend: {
        reliability: {
            A: '完全可靠（官方一級原始通報／公報）',
            B: '通常可靠（主流通訊社多源交叉核實）',
            C: '相當可靠（單方政府或區域媒體通報）',
            D: '通常不可靠（立場強烈之宣傳管道）',
            E: '不可靠（屢經查證失實之來源）',
            F: '無法評估（尚無足夠公開來源驗證）'
        },
        credibility: {
            1: '他源證實（獨立多源交叉確認）',
            2: '很可能為真（與已知事實高度一致）',
            3: '可能為真（合理但仍待獨立交叉驗證）',
            4: '存疑（存在顯著反證或單方說法）',
            5: '不太可能（與多數實證相牴觸）',
            6: '無法判定（現階段缺乏公開觀測資訊）'
        }
    },

    factTypeMeta: {
        verified: { label: '已確認事實', badge: 'verified', desc: '具官方原始公告或主流通訊社多方核實紀錄' },
        single_source: { label: '單方說法／指控', badge: 'single', desc: '來自單一交戰方、單一政府或制裁指控，尚待獨立核驗' },
        assessment: { label: '情報評估／研判', badge: 'assessment', desc: '情報機構研判或分析模型推論，含不確定性與前提假設' }
    },

    // 全球六大戰區態勢（SVG viewBox 0 0 1000 440）
    theaters: [
        {
            id: 'caribbean',
            name: '加勒比海與美古危機',
            shortName: '加勒比海／美古',
            region: '西半球',
            riskLevel: '高',
            confidence: '高',
            admiralty: 'A2',
            x: 160,
            y: 355,
            status: '直接空襲已發生・美古斷交',
            keyMetric: '12/28 哈瓦那空襲｜美古斷交｜情報信函無迫近攻擊證據',
            summary: '美軍 12/28 空襲哈瓦那海軍造船廠後古巴宣布斷交；美四大情報首長解密信函指中古（可能含俄）合作無人機，但明確記載無迫近攻擊美國本土證據。',
            historyQuery: '古巴',
            historyFrom: 1950,
            historyTo: 2027,
            reportPath: '專題研究/2027-01-01美國與古巴危機.md'
        },
        {
            id: 'us_global_supply',
            name: '美國跨區決策與科技供應鏈',
            shortName: '美國決策／科技鏈',
            region: '跨全球',
            riskLevel: '中',
            confidence: '低',
            admiralty: 'A2',
            x: 160,
            y: 105,
            status: '三線危機並行・印太排擠未定',
            keyMetric: '豪豬法案 S.1744 成法｜15 年中車限制｜晶片出口管制',
            summary: '美國同步處理中東、加勒比海與歐洲事務；「豪豬法案」完成立法簡化部分對臺軍售程序。尚無公開紀錄證明印太既有交付因他區危機縮減。',
            historyQuery: '豪豬',
            historyFrom: 1970,
            historyTo: 2027,
            reportPath: '專題研究/2027-01-01美國多區域政策與資源分配.md'
        },
        {
            id: 'europe_ru_ua',
            name: '俄烏戰場與歐洲安全',
            shortName: '俄烏／歐洲',
            region: '東歐',
            riskLevel: '高',
            confidence: '中',
            admiralty: 'C3',
            x: 500,
            y: 88,
            status: '48h 新年停火期滿・違約互控',
            keyMetric: '雙方換俘各 350 人｜烏稱 6 死 15 傷｜俄累計傷亡 169 萬+',
            summary: '美方斡旋之 48 小時新年停火期滿，無大型戰略空襲但雙方互控數千起局部違約衝突；俄朝軍事技術與兵力合作外溢至東北亞。',
            historyQuery: '烏克蘭',
            historyFrom: 2014,
            historyTo: 2027,
            reportPath: '烏俄戰爭/08-Russia-Ukraine-War-Prelude-Consolidated-Warning-Matrix-F1-F72.md'
        },
        {
            id: 'middle_east',
            name: '中東戰事與荷姆茲航運',
            shortName: '中東／荷姆茲',
            region: '波斯灣',
            riskLevel: '高',
            confidence: '中',
            admiralty: 'B2',
            x: 500,
            y: 368,
            status: '美以恢復聯合打擊・IRGC 禁航威脅',
            keyMetric: '1/2 真約行動空襲｜油輪停靠禁令｜油價盤後急漲 ~8%',
            summary: '2027-01-02 美以大規模聯合打擊伊朗軍事與核相關設施，IRGC 宣布無限期禁止油輪在波斯灣與阿曼灣港口停靠並發動飛彈回擊；對東亞能源到港影響須密切追蹤。',
            historyQuery: '伊朗',
            historyFrom: 1979,
            historyTo: 2027,
            reportPath: '專題研究/2027-01-02全球局勢與跨戰區更新.md'
        },
        {
            id: 'northeast_asia',
            name: '東北亞與朝鮮半島',
            shortName: '東北亞／半島',
            region: '日韓朝',
            riskLevel: '中',
            confidence: '中',
            admiralty: 'B2',
            x: 840,
            y: 105,
            status: '日韓軍備加速・朝俄重申協作',
            keyMetric: '日預算 ¥13.4 兆｜韓籌備核潛艦｜朝譴責美襲古巴並擴核',
            summary: '日本內閣通過逾 13.4 兆日圓防衛預算聚焦無人機與打擊能力；韓國籌備首艘核動力潛艦（美核燃料協商未決）；金正恩重申挺俄與擴核。',
            historyQuery: '半島',
            historyFrom: 1950,
            historyTo: 2027,
            reportPath: '專題研究/2027-01-01各國情勢與關係.md'
        },
        {
            id: 'taiwan_strait',
            name: '臺海、東海與南海',
            shortName: '臺海／東海／南海',
            region: '第一島鏈',
            riskLevel: '中',
            confidence: '中',
            admiralty: 'A1',
            x: 840,
            y: 355,
            status: '灰帶常態・雙軸待完整觀測',
            keyMetric: '1/1–1/2 共艦 5 艘＋氣球 1｜臺馬三號估 2027/12 修復｜南海 13 艦',
            summary: '12/30–1/2 臺海周邊持續偵獲共艦與空飄氣球；無強制登檢或登陸動員新增證據。未覆蓋之後勤與動員指標維持「未知／待核」，不可誤判為綠燈。',
            historyQuery: '臺海',
            historyFrom: 1949,
            historyTo: 2027,
            reportPath: '專題研究/2027-01-02全面情報分析總報.md'
        }
    ],

    // 跨戰區因果傳導邊（confirmed = 實線已發生回應；conditional = 虛線條件傳導）
    crossTheaterEdges: [
        {
            id: 'edge-me-tw',
            from: 'middle_east',
            to: 'taiwan_strait',
            type: 'conditional',
            channel: 'energy',
            shortLabel: '油價／LNG 到港風險',
            cx: 670, cy: 416, lx: 670, ly: 400,
            label: '油價與 LNG／原油到港風險（待核通行實況）',
            strength: '高',
            evidenceIds: ['evt-20270102-iran-strikes', 'evt-20270101-hormuz-shipping']
        },
        {
            id: 'edge-me-us',
            from: 'middle_east',
            to: 'us_global_supply',
            type: 'confirmed',
            channel: 'military',
            shortLabel: '中東作戰與防空消耗',
            cx: 295, cy: 278, lx: 318, ly: 292,
            label: '美軍中東直接作戰與防空彈藥消耗上升',
            strength: '高',
            evidenceIds: ['evt-20270102-iran-strikes']
        },
        {
            id: 'edge-cuba-us',
            from: 'caribbean',
            to: 'us_global_supply',
            type: 'confirmed',
            channel: 'diplomatic',
            shortLabel: '美古斷交／政治負荷',
            cx: 102, cy: 230, lx: 122, ly: 230,
            label: '美古斷交與國會辯論增加政治與領事負荷',
            strength: '中',
            evidenceIds: ['evt-20261228-havana-strike', 'evt-20270102-cuba-intel-letter']
        },
        {
            id: 'edge-us-tw',
            from: 'us_global_supply',
            to: 'taiwan_strait',
            type: 'conditional',
            channel: 'supply_chain',
            shortLabel: '豪豬法案 vs 交期排擠',
            cx: 545, cy: 192, lx: 635, ly: 245,
            label: '豪豬法案簡化軍售 vs 跨區交付排擠待核',
            strength: '中',
            evidenceIds: ['evt-20261230-porcupine-act', 'evt-20270101-chip-export']
        },
        {
            id: 'edge-ru-nea',
            from: 'europe_ru_ua',
            to: 'northeast_asia',
            type: 'confirmed',
            channel: 'military',
            shortLabel: '俄朝無人機／技術外溢',
            cx: 670, cy: 48, lx: 670, ly: 64,
            label: '俄朝兵力與無人機／航太技術回饋外溢',
            strength: '高',
            evidenceIds: ['evt-20261231-nk-ru-letter', 'evt-20270102-ru-ua-truce']
        },
        {
            id: 'edge-nea-tw',
            from: 'northeast_asia',
            to: 'taiwan_strait',
            type: 'conditional',
            channel: 'military',
            shortLabel: '日韓聯防 vs 半島牽制',
            cx: 898, cy: 230, lx: 878, ly: 230,
            label: '日韓聯防準備（¥13.4兆預算）vs 半島牽制風險',
            strength: '中',
            evidenceIds: ['evt-20270101-jp-budget', 'evt-20270101-kr-sub']
        },
        {
            id: 'edge-cuba-nea',
            from: 'caribbean',
            to: 'northeast_asia',
            type: 'confirmed',
            channel: 'diplomatic',
            shortLabel: '北韓援引擴核（同源）',
            cx: 455, cy: 205, lx: 418, ly: 192,
            label: '北韓援引美襲古巴為擴核辯護（同源不重複計分）',
            strength: '低',
            evidenceIds: ['evt-20261231-nk-cuba-condemn']
        }
    ],

    // 結構化全球情報事件流（截至 2027-01-02）
    events: [
        {
            id: 'evt-20270102-iran-strikes',
            eventDate: '2027-01-02',
            publishedDate: '2027-01-02',
            theater: 'middle_east',
            actors: ['美國', '以色列', '伊朗'],
            domain: 'military',
            title: '美以恢復對伊朗大規模聯合空襲，IRGC 宣布海灣油輪停靠禁令',
            summary: '美以發動「真約行動」打擊德黑蘭、福爾多周邊等軍事與核相關目標，美中央司令部並投放重型彈藥；伊朗革命衛隊宣布無限期禁止油輪在波斯灣與阿曼灣停靠並發射飛彈回擊，國際原油期貨盤後急漲約 8%。實際航運受阻程度待核。',
            factType: 'verified',
            admiralty: 'B2',
            confidence: '中',
            dedupGroup: 'iran-strikes-20270102',
            trackingStatus: 'confirmed',
            sources: [
                { label: '美聯社現場更新', url: 'https://apnews.com/article/f13e6388b9dba88ac8381d028bf28b3f' },
                { label: '美聯社綜合報導', url: 'https://apnews.com/article/d9b59bdb470d0c2389b49999b4b51876' }
            ],
            linkedMetrics: ['m6', 'm7', 'm27'],
            linkedReport: '專題研究/2027-01-02全球局勢與跨戰區更新.md'
        },
        {
            id: 'evt-20270102-cuba-intel-letter',
            eventDate: '2026-12-31',
            publishedDate: '2027-01-02',
            theater: 'caribbean',
            actors: ['美國', '古巴', '尼加拉瓜', '中國', '俄羅斯'],
            domain: 'infowar',
            title: '美四大情報首長解密信函：評估中古（可能含俄）無人機合作，無迫近攻擊證據',
            summary: 'DNI、CIA、NSA、DIA 聯名 5 頁解密信函稱古巴與尼加拉瓜自 2026 年初加快與中國（並可能與俄）合作無人機計畫，惟明載美方缺乏古巴準備迫近攻擊美國本土之證據。',
            factType: 'assessment',
            admiralty: 'B3',
            confidence: '中',
            dedupGroup: 'cuba-drone-intel-202701',
            trackingStatus: 'pending',
            sources: [
                { label: '美聯社情報信函報導', url: 'https://apnews.com/article/b122dbcad8d8a49c6a1238245b3a7799' }
            ],
            linkedMetrics: ['m17', 'm20'],
            linkedReport: '專題研究/2027-01-02中國AI與空中水下無人系統跨國合作評估.md'
        },
        {
            id: 'evt-20270102-ru-ua-truce',
            eventDate: '2027-01-02',
            publishedDate: '2027-01-02',
            theater: 'europe_ru_ua',
            actors: ['俄羅斯', '烏克蘭', '美國'],
            domain: 'military',
            title: '俄烏 48 小時新年停火期滿，雙方互控違約衝突（烏稱 6 死 15 傷）',
            summary: '美方斡旋之三段節慶停火第二段期滿，未見大規模戰略空襲但局部砲擊與無人機襲擊不斷；換俘各 350 人完成。雙方傷亡與責任仍屬交戰方單方說法。',
            factType: 'single_source',
            admiralty: 'C3',
            confidence: '中',
            dedupGroup: 'ru-ua-newyear-truce-2027',
            trackingStatus: 'disputed',
            sources: [
                { label: '美聯社停火違約報導', url: 'https://apnews.com/article/fb1f9355495cc735fd996a8810320e53' },
                { label: '美聯社換俘報導', url: 'https://apnews.com/article/bd174b4676c52a669054ea42af13f14a' }
            ],
            linkedMetrics: ['m16', 'm17'],
            linkedReport: '專題研究/2027-01-02全球局勢與跨戰區更新.md'
        },
        {
            id: 'evt-20270102-mnd-strait',
            eventDate: '2027-01-02',
            publishedDate: '2027-01-02',
            theater: 'taiwan_strait',
            actors: ['臺灣', '中國'],
            domain: 'military',
            title: '國防部 1/1–1/2 臺海通報：偵獲共艦 5 艘與空飄氣球 1 顆',
            summary: '1 月 1 日 06:00 至 2 日 06:00 偵獲共艦 5 艘及空飄氣球 1 顆（未列共機或公務船數）。連同 12/30–1/1 通報均屬常態灰帶活動，無足以調升雙軸警戒之新增證據。',
            factType: 'verified',
            admiralty: 'A1',
            confidence: '高',
            dedupGroup: 'tw-strait-mnd-20270102',
            trackingStatus: 'confirmed',
            sources: [
                { label: '國防部 2027-01-02 通報', url: 'https://www.mnd.gov.tw/news/plaact/88971' },
                { label: '空軍 2027-01-01 通報', url: 'https://air.mnd.gov.tw/TW/News/News_Detail.aspx?CID=213&ID=59513' }
            ],
            linkedMetrics: ['m1', 'm3', 'm34'],
            linkedReport: '烏俄戰爭/12-Taiwan-Strait-72h-Immediate-Warning-Dashboard.md'
        },
        {
            id: 'evt-20270102-gaza-strikes',
            eventDate: '2027-01-01',
            publishedDate: '2027-01-02',
            theater: 'middle_east',
            actors: ['以色列', '巴勒斯坦'],
            domain: 'military',
            title: '加薩元旦打擊致至少 18 死，以軍稱目標含武裝分子並展開調查',
            summary: '當地醫療人員通報元旦打擊造成至少 18 人死亡；以軍稱鎖定武裝分子並調查其中一起事件。傷亡與身分依雙方說法持續核對。',
            factType: 'single_source',
            admiralty: 'C3',
            confidence: '中',
            dedupGroup: 'gaza-20270101',
            trackingStatus: 'disputed',
            sources: [
                { label: '美聯社加薩報導', url: 'https://apnews.com/article/3146a7e926615db6aff7d5af380fd843' }
            ],
            linkedMetrics: ['m17'],
            linkedReport: '專題研究/2027-01-02全球局勢與跨戰區更新.md'
        },
        {
            id: 'evt-20270101-tw-cn-newyear',
            eventDate: '2027-01-01',
            publishedDate: '2027-01-01',
            theater: 'taiwan_strait',
            actors: ['臺灣', '中國'],
            domain: 'diplomatic',
            title: '兩岸元旦談話：賴清德籲維持和平現狀與強化防衛，習近平重申統一目標',
            summary: '雙方領導人於跨年與元旦重申既有政治立場與防衛／統一訊號，未伴隨非常態臨戰法律動員令。',
            factType: 'verified',
            admiralty: 'A1',
            confidence: '高',
            dedupGroup: 'tw-cn-newyear-2027',
            trackingStatus: 'confirmed',
            sources: [
                { label: '美聯社兩岸元旦報導', url: 'https://apnews.com/article/fa20009cd3acf4046fdb10996effae67' }
            ],
            linkedMetrics: ['m13', 'm19'],
            linkedReport: '專題研究/2027-01-01各國情勢與關係.md'
        },
        {
            id: 'evt-20270101-jp-budget',
            eventDate: '2027-01-01',
            publishedDate: '2027-01-01',
            theater: 'northeast_asia',
            actors: ['日本', '中國'],
            domain: 'military',
            title: '日本內閣通過逾 13.4 兆日圓新年度防衛預算，聚焦無人機與匿蹤打擊',
            summary: '日本大幅擴增新年度防衛預算，重點投向無人載具、匿蹤遠程打擊能力與西南諸島監偵，並點名關注中國海軍深入太平洋活動。',
            factType: 'verified',
            admiralty: 'B1',
            confidence: '高',
            dedupGroup: 'jp-budget-2027',
            trackingStatus: 'approved',
            sources: [
                { label: '美聯社日本防衛預算報導', url: 'https://apnews.com/article/5587205315623281aa50101d5514ec9c' }
            ],
            linkedMetrics: ['m15', 'm30'],
            linkedReport: '專題研究/2027-01-01各國情勢與關係.md'
        },
        {
            id: 'evt-20270101-kr-sub',
            eventDate: '2027-01-01',
            publishedDate: '2027-01-01',
            theater: 'northeast_asia',
            actors: ['韓國', '美國'],
            domain: 'military',
            title: '韓國總統李在明表示首艘核動力潛艦啟動籌備，美方核燃料協商未決',
            summary: '韓國推動核動力潛艦長期規劃以應對水下威脅，但關鍵核燃料取得仍須與美國進一步談判。',
            factType: 'verified',
            admiralty: 'B2',
            confidence: '高',
            dedupGroup: 'kr-ssn-2027',
            trackingStatus: 'pending',
            sources: [
                { label: '美聯社韓國核潛艦報導', url: 'https://apnews.com/article/8c655e7685e10b8299443a1d6c42287e' }
            ],
            linkedMetrics: ['m16'],
            linkedReport: '專題研究/2027-01-01各國情勢與關係.md'
        },
        {
            id: 'evt-20270101-chip-export',
            eventDate: '2027-01-01',
            publishedDate: '2027-01-01',
            theater: 'us_global_supply',
            actors: ['美國', '中國'],
            domain: 'economy',
            title: '美國先進晶片出口管制法案推進成法，並對中國關聯車輛設 15 年限制',
            summary: '川普簽署對中國關聯車輛設至少 15 年進口／製造／銷售限制之法案，同時先進晶片出口管制法案推進成法；合規與供應鏈審查優先度升高。',
            factType: 'verified',
            admiralty: 'B2',
            confidence: '中',
            dedupGroup: 'us-cn-tech-202701',
            trackingStatus: 'approved',
            sources: [
                { label: '美聯社車輛限制法案', url: 'https://apnews.com/article/c5a9fdb08871ad61013e6ed2a78d191d' },
                { label: '美聯社晶片出口管制', url: 'https://apnews.com/article/c71d4ef00d5decd2a4ab04734edd265d' }
            ],
            linkedMetrics: ['m9', 'm26'],
            linkedReport: '專題研究/2027-01-01半導體、稀土與金融制裁的連鎖影響.md'
        },
        {
            id: 'evt-20261230-porcupine-act',
            eventDate: '2026-12-30',
            publishedDate: '2026-12-30',
            theater: 'us_global_supply',
            actors: ['美國', '臺灣'],
            domain: 'diplomatic',
            title: '美國「豪豬法案」(S.1744) 完成立法，簡化部分對臺軍售程序',
            summary: '白宮公告總統簽署含 S.1744 在內之國會法案，為簡化對臺軍售審查與交付建立法源；實際交期改善須追蹤後續個案核定。',
            factType: 'verified',
            admiralty: 'A1',
            confidence: '高',
            dedupGroup: 'us-porcupine-act-2026',
            trackingStatus: 'approved',
            sources: [
                { label: '白宮法案簽署公報', url: 'https://www.whitehouse.gov/briefings-statements/2026/12/president-trump-signed-103-congressional-bills-into-law-and-issued-3-vetoes/' }
            ],
            linkedMetrics: ['m30'],
            linkedReport: '專題研究/2027-01-01美國多區域政策與資源分配.md'
        },
        {
            id: 'evt-20261230-cable-tama3',
            eventDate: '2026-12-30',
            publishedDate: '2026-12-30',
            theater: 'taiwan_strait',
            actors: ['臺灣'],
            domain: 'infowar',
            title: '臺馬三號海底電纜障礙更新：預估修復日延至 2027-12-21',
            summary: '依數位發展部 12 月 30 日障礙表，臺馬三號海纜預估修復期大幅拉長至 2027 年底，凸顯離島通訊對微波與低軌衛星備援之長期依賴。',
            factType: 'verified',
            admiralty: 'A1',
            confidence: '高',
            dedupGroup: 'tw-cable-tama3-202612',
            trackingStatus: 'pending',
            sources: [
                { label: '數發部海纜障礙紀錄（見海纜專題）', url: 'https://www.moda.gov.tw/' }
            ],
            linkedMetrics: ['m12', 'm36'],
            linkedReport: '專題研究/海底電纜與通信安全_脆弱性與備援分析.md'
        },
        {
            id: 'evt-20261228-havana-strike',
            eventDate: '2026-12-28',
            publishedDate: '2026-12-29',
            theater: 'caribbean',
            actors: ['美國', '古巴', '中國', '俄羅斯'],
            domain: 'military',
            title: '美軍空襲哈瓦那海軍造船廠，古巴宣布斷交並要求聯合國安理會開會',
            summary: '美軍空襲哈瓦那造船廠後古巴宣布斷交並提交安理會第 10314 次會議討論，中俄外交聲援；古巴 12/31 仍表態保留對話可能。另中國援古 8,000 萬美元與 6 萬噸大米係 2026 年 1 月即核准，早於空襲。',
            factType: 'verified',
            admiralty: 'A1',
            confidence: '高',
            dedupGroup: 'havana-strike-reaction',
            trackingStatus: 'confirmed',
            sources: [
                { label: '美聯社哈瓦那空襲報導', url: 'https://apnews.com/article/16aac6eb07ca531a96da00db1421c91e' },
                { label: '安理會 10314 會議紀錄', url: 'https://transcripts.un.org/es/sc/10314' },
                { label: '古巴格拉瑪報（2026/01 援古紀錄）', url: 'https://www.granma.cu/mundo/2026-01-20/aprueba-xi-jinping-nueva-ronda-de-ayuda-de-la-republica-popular-china-a-cuba' }
            ],
            linkedMetrics: ['m17'],
            linkedReport: '專題研究/2027-01-01美國與古巴危機.md'
        },
        {
            id: 'evt-20261231-nk-cuba-condemn',
            eventDate: '2026-12-31',
            publishedDate: '2026-12-31',
            theater: 'northeast_asia',
            actors: ['北韓', '美國', '古巴'],
            domain: 'diplomatic',
            title: '金正恩譴責美軍空襲古巴並宣示持續擴充核武（與哈瓦那事件同源）',
            summary: '北韓官媒刊登金正恩談話譴責美軍行動並重申核武擴充立場。依去重規則，本事件與哈瓦那空襲源於同一觸發點，評估跨區衝擊時不重複計分。',
            factType: 'verified',
            admiralty: 'B2',
            confidence: '高',
            dedupGroup: 'havana-strike-reaction',
            trackingStatus: 'confirmed',
            sources: [
                { label: '美聯社北韓擴核談話報導', url: 'https://apnews.com/article/a9685f15332f37317ac92d8c564b2bd1' }
            ],
            linkedMetrics: ['m16', 'm24'],
            linkedReport: '專題研究/2027-01-01全球事件關聯與風險重評.md'
        },
        {
            id: 'evt-20261231-nk-ru-letter',
            eventDate: '2026-12-31',
            publishedDate: '2026-12-31',
            theater: 'northeast_asia',
            actors: ['北韓', '俄羅斯'],
            domain: 'diplomatic',
            title: '金正恩與普丁新年互致賀電重申雙邊軍事與政治支持',
            summary: '朝俄元首於新年前再次重申雙邊合作，延續俄朝條約與赴俄支援脈絡；缺乏與臺海事件事前協調的直接證據。',
            factType: 'verified',
            admiralty: 'B1',
            confidence: '高',
            dedupGroup: 'nk-ru-newyear-202612',
            trackingStatus: 'confirmed',
            sources: [
                { label: '韓聯社朝俄新年表態報導', url: 'https://en.yna.co.kr/topics/summit/view/AEN20261231000300315' }
            ],
            linkedMetrics: ['m16', 'm17'],
            linkedReport: '專題研究/2027-01-01中國、俄羅斯、北韓、伊朗與古巴合作辨析.md'
        },
        {
            id: 'evt-20261228-scs-13ships',
            eventDate: '2026-12-28',
            publishedDate: '2026-12-29',
            theater: 'taiwan_strait',
            actors: ['菲律賓', '中國'],
            domain: 'military',
            title: '菲律賓軍方週報：聖誕週在西菲律賓海四海域記錄 13 艘中國海軍與海警船',
            summary: '12 月 22–28 日菲軍於南海四處關鍵海域觀測 13 艘中方船艦。各方統計口徑與期間不同，無法單由艘次推定與臺海同步封鎖。',
            factType: 'single_source',
            admiralty: 'B2',
            confidence: '中',
            dedupGroup: 'scs-13ships-202612',
            trackingStatus: 'confirmed',
            sources: [
                { label: '菲律賓通訊社週報', url: 'https://www.pna.gov.ph/article/13-chinese-ships-detected-in-4-key-wps-features-during-christmas-season' }
            ],
            linkedMetrics: ['m20', 'm34'],
            linkedReport: '專題研究/2027-01-01東海、臺海與南海的區域安全.md'
        },
        {
            id: 'evt-20270101-hormuz-shipping',
            eventDate: '2027-01-01',
            publishedDate: '2027-01-01',
            theater: 'middle_east',
            actors: ['伊朗', '聯合國'],
            domain: 'economy',
            title: '波斯灣商船通行與 UNIFIL 任務期限交互牽動中東航運安全',
            summary: '在 1/2 美以恢復大規模空襲前，波斯灣航運即因區域對峙存在保險與繞道壓力；空襲與 IRGC 禁航令使東亞能源到貨風險快速升溫。',
            factType: 'verified',
            admiralty: 'B2',
            confidence: '中',
            dedupGroup: 'hormuz-shipping-baseline',
            trackingStatus: 'pending',
            sources: [
                { label: '美聯社波斯灣衝突報導', url: 'https://apnews.com/article/d9b59bdb470d0c2389b49999b4b51876' }
            ],
            linkedMetrics: ['m6', 'm7', 'm27'],
            linkedReport: '專題研究/2027-01-01中東能源與全球海運安全.md'
        }
    ],

    // ACH (Analysis of Competing Hypotheses) 競爭假說分析矩陣
    // 評分符：'++' 強力支持 | '+' 一致支持 | '0' 中立/無關 | '-' 輕度反證 | '--' 強烈反證 | '?' 待核未知
    // 依 Richards Heuer 方法：優先計算「反證扣分 (Inconsistency Score)」，反證最少者最不被淘汰
    achSets: [
        {
            id: 'ach-cross-theater-diversion',
            title: '議題一：跨戰區危機是否構成對臺海的「事前協調牽制」？',
            question: '美以伊朗衝突、美古斷交與俄朝互動，究竟屬於多國事前協調牽制，或各國依自身利益行動而產生的效果疊加？',
            reportPath: '專題研究/2027-01-01臺海開戰後的跨戰區連動與牽制評估.md',
            hypotheses: [
                {
                    id: 'H1', code: 'H1', name: '多國事前約定共同策動牽制',
                    shortDesc: '中俄朝伊古具事前戰時約定，刻意聯動迫使美日韓分兵。'
                },
                {
                    id: 'H2', code: 'H2', name: '各自依利益行動，效果客觀疊加',
                    shortDesc: '無統一指揮鏈，但多區同時衝突客觀提高美日韓決策與能源壓力。'
                },
                {
                    id: 'H3', code: 'H3', name: '僅止外交表態，對印太無實質排擠',
                    shortDesc: '各危機相互獨立，美印太既有承諾與東亞供應維持照常運作。'
                }
            ],
            evidences: [
                {
                    id: 'e-ct-1', date: '2026-01-20', admiralty: 'A1', factType: 'verified', dedupGroup: 'cn-cuba-aid-timing',
                    title: '中國援古 8,000 萬美元與 6 萬噸大米係 2026 年 1 月核准，早於美軍 12/28 空襲 11 個月',
                    sourceUrl: 'https://www.granma.cu/mundo/2026-01-20/aprueba-xi-jinping-nueva-ronda-de-ayuda-de-la-republica-popular-china-a-cuba',
                    scores: { H1: '--', H2: '+', H3: '+' },
                    note: '時間序列直接反駁「空襲後緊急軍事聯動」敘事。'
                },
                {
                    id: 'e-ct-2', date: '2027-01-02', admiralty: 'B3', factType: 'assessment', dedupGroup: 'cuba-drone-intel-202701',
                    title: '美四大情報首長解密信函：評估中古無人機合作，但明載「無古巴迫近攻擊美國本土證據」',
                    sourceUrl: 'https://apnews.com/article/b122dbcad8d8a49c6a1238245b3a7799',
                    scores: { H1: '-', H2: '+', H3: '0' },
                    note: '顯示存在技術合作線索，但無迫近主動挑釁牽制證據。'
                },
                {
                    id: 'e-ct-3', date: '2027-01-02', admiralty: 'B2', factType: 'verified', dedupGroup: 'iran-strikes-20270102',
                    title: '2027-01-02 美以恢復聯合打擊伊朗，IRGC 宣布油輪停靠禁令致油價急漲 ~8%',
                    sourceUrl: 'https://apnews.com/article/f13e6388b9dba88ac8381d028bf28b3f',
                    scores: { H1: '-', H2: '++', H3: '--' },
                    note: '衝突起點為美以主動恢復打擊而非中俄策動，但對美資源負荷與東亞能源造成明確外溢壓力。'
                },
                {
                    id: 'e-ct-4', date: '2026-12-30', admiralty: 'A1', factType: 'verified', dedupGroup: 'havana-strike-reaction',
                    title: '安理會 10314 會議中俄外交聲援古巴（同源觸發群組）',
                    sourceUrl: 'https://transcripts.un.org/es/sc/10314',
                    scores: { H1: '0', H2: '+', H3: '+' },
                    note: '外交支持屬既有立場延續，無法單獨證明軍事協調。'
                },
                {
                    id: 'e-ct-5', date: '2026-12-31', admiralty: 'B2', factType: 'verified', dedupGroup: 'havana-strike-reaction',
                    title: '北韓援引美襲古巴重申擴核立場（與安理會聲援屬同一觸發源）',
                    sourceUrl: 'https://apnews.com/article/a9685f15332f37317ac92d8c564b2bd1',
                    scores: { H1: '0', H2: '+', H3: '+' },
                    note: '開啟同源去重時，不與安理會聲援重複計算衝擊。'
                },
                {
                    id: 'e-ct-6', date: '2026-12-30', admiralty: 'A1', factType: 'verified', dedupGroup: 'us-porcupine-act-2026',
                    title: '美國完成「豪豬法案」(S.1744) 立法簡化對臺軍售；未見原印太承諾撤回公告',
                    sourceUrl: 'https://www.whitehouse.gov/briefings-statements/2026/12/president-trump-signed-103-congressional-bills-into-law-and-issued-3-vetoes/',
                    scores: { H1: '-', H2: '0', H3: '+' },
                    note: '制度層面印太承諾仍持續推進。'
                },
                {
                    id: 'e-ct-7', date: '2026-12-31', admiralty: 'B1', factType: 'verified', dedupGroup: 'nk-ru-newyear-202612',
                    title: '俄朝條約條款綁定「締約一方遭武裝入侵」，且未出現五國共同指揮或戰時約定紀錄',
                    sourceUrl: 'https://en.yna.co.kr/topics/summit/view/AEN20261231000300315',
                    scores: { H1: '--', H2: '+', H3: '0' },
                    note: '雙邊條約觸發門檻不同，並未賦予第三國指揮權。'
                },
                {
                    id: 'e-ct-8', date: '2027-01-02', admiralty: 'F6', factType: 'assessment', dedupGroup: 'us-reallocation-unknown',
                    title: '美軍印太既有彈藥／裝備交付是否因中東戰事延後（尚無公開對照數據）',
                    sourceUrl: 'https://apnews.com/article/d9b59bdb470d0c2389b49999b4b51876',
                    scores: { H1: '?', H2: '?', H3: '?' },
                    note: '高度關鍵之未來 30 日待決判準。'
                }
            ]
        },
        {
            id: 'ach-cn-unmanned-coop',
            title: '議題二：中國與俄／伊／巴／古 AI 與無人系統合作層級',
            question: '公開證據支持中國與四國之間屬於單純商業零組件供應、雙邊專案技術合作，抑或跨國統一戰場試驗回饋體系？',
            reportPath: '專題研究/2027-01-02中國AI與空中水下無人系統跨國合作評估.md',
            hypotheses: [
                {
                    id: 'H1', code: 'H1', name: '單純企業商業／零組件出口',
                    shortDesc: '限於民間或受制裁企業零組件貿易，未涉戰場資料共享與政府統籌。'
                },
                {
                    id: 'H2', code: 'H2', name: '雙邊專案技術與製造合作並存',
                    shortDesc: '對不同國家採差異化雙邊軍貿／技術協助（如巴 CH-4、俄企 Garpiya、中古線索），無四國統一實驗網。'
                },
                {
                    id: 'H3', code: 'H3', name: '四國統一 AI 試驗與水下無人聯合體系',
                    shortDesc: '存在跨四國政府層級統一試驗場、水下無人設施援建與即時戰場 AI 回饋閉環。'
                }
            ],
            evidences: [
                {
                    id: 'e-uav-1', date: '2024-10-17', admiralty: 'B2', factType: 'single_source', dedupGroup: 'treasury-garpiya',
                    title: '美國財政部制裁稱俄企業協調在中國工廠生產 Garpiya 無人機並擬建聯合中心',
                    sourceUrl: 'https://home.treasury.gov/news/press-releases/jy2651',
                    scores: { H1: '-', H2: '++', H3: '0' },
                    note: '顯示雙邊生產協作超越一般零售貿易，但屬美方制裁認定且未證實中國政府授意或四國聯網。'
                },
                {
                    id: 'e-uav-2', date: '2026-06-01', admiralty: 'B2', factType: 'single_source', dedupGroup: 'treasury-npfra-2026',
                    title: '美國財政部 2026 風險報告指出中／伊／阿聯存在無人機零件採購網絡',
                    sourceUrl: 'https://home.treasury.gov/system/files/246/2026-NPFRA.pdf',
                    scores: { H1: '+', H2: '+', H3: '-' },
                    note: '指向多國零組件採購鏈，不足以證明國家級援建工廠或戰場 AI 回饋。'
                },
                {
                    id: 'e-uav-3', date: '2025-10-01', admiralty: 'A1', factType: 'verified', dedupGroup: 'pak-navy-uav',
                    title: '巴基斯坦海軍訪談證實使用中國 CH-4，但自述正在研發水面／水下載具未歸因中國',
                    sourceUrl: 'https://paknavy.gov.pk/pdf/NN%20Oct%2025%20en.pdf',
                    scores: { H1: '-', H2: '++', H3: '--' },
                    note: '支持雙邊空中軍貿，但對「中國援建水下無人體系」構成反證。'
                },
                {
                    id: 'e-uav-4', date: '2027-01-02', admiralty: 'B3', factType: 'assessment', dedupGroup: 'cuba-drone-intel-202701',
                    title: '美情報機關致國會信函稱古巴與尼加拉瓜依賴中國改善無人機計畫',
                    sourceUrl: 'https://apnews.com/article/b122dbcad8d8a49c6a1238245b3a7799',
                    scores: { H1: '-', H2: '+', H3: '0' },
                    note: '支持雙邊技術協助線索，未說明完整供應鏈或證實中國援建造船廠。'
                },
                {
                    id: 'e-uav-5', date: '2027-01-01', admiralty: 'C3', factType: 'single_source', dedupGroup: 'cuba-shipyard-demo',
                    title: '古巴造船廠代表向美聯社展示空中及水面無人機，稱用途為監視研究',
                    sourceUrl: 'https://apnews.com/article/c92542bfcca78420620fc92a6e3bb33a',
                    scores: { H1: '0', H2: '+', H3: '-' },
                    note: '現場為空中與水面無人載具，未出現水下無人載具或跨國 AI 測試證據。'
                },
                {
                    id: 'e-uav-6', date: '2027-01-02', admiralty: 'A2', factType: 'verified', dedupGroup: 'uuv-absence',
                    title: '俄、伊、古三國均無可信公開來源證實中國交付水下無人載具（UUV）或專用試驗設施',
                    sourceUrl: 'https://apnews.com/article/b122dbcad8d8a49c6a1238245b3a7799',
                    scores: { H1: '+', H2: '+', H3: '--' },
                    note: '針對「跨國水下無人系統合作」假說具有高度反證力。'
                }
            ]
        },
        {
            id: 'ach-taiwan-2027q1-posture',
            title: '議題三：2027 Q1 臺海紅方態勢定位（Report C 雙軸判讀）',
            question: '截至 2027-01-02，臺海周邊公開觀測訊號屬於常態灰帶塑形、Axis A 海上隔離啟動前兆，或 Axis B 兩棲登陸實質動員？',
            reportPath: '專題研究/2027-01-02全面情報分析總報.md',
            hypotheses: [
                {
                    id: 'H1', code: 'H1', name: '常態灰帶威懾與能力維持',
                    shortDesc: '維持 Axis A ORANGE / Axis B ORANGE-LOW 框架，無立即升級轉折。'
                },
                {
                    id: 'H2', code: 'H2', name: 'Axis A 海上行政隔離升級前兆',
                    shortDesc: '正由常態巡查轉向強制申報、登檢扣押與實質切斷航運。'
                },
                {
                    id: 'H3', code: 'H3', name: 'Axis B 全面兩棲登陸實質動員',
                    shortDesc: '進入民船徵用、野戰血庫前推與部隊離營轉作戰編隊階段。'
                }
            ],
            evidences: [
                {
                    id: 'e-tw-1', date: '2027-01-02', admiralty: 'A1', factType: 'verified', dedupGroup: 'tw-strait-mnd-4day',
                    title: '12/30–1/2 連四日國防部通報（含 1/2 共艦 5 艘、氣球 1 顆）規模落於例行區間',
                    sourceUrl: 'https://www.mnd.gov.tw/news/plaact/88971',
                    scores: { H1: '++', H2: '-', H3: '--' },
                    note: '未出現異常高出港率或大面積實彈封控禁航區。'
                },
                {
                    id: 'e-tw-2', date: '2027-01-01', admiralty: 'A1', factType: 'verified', dedupGroup: 'no-forced-boarding',
                    title: '近四日無外籍商船遭強制登檢扣押，亦無國際 P&I 保賠協會系統性停保通報',
                    sourceUrl: 'https://air.mnd.gov.tw/TW/News/News_Detail.aspx?CID=213&ID=59513',
                    scores: { H1: '+', H2: '--', H3: '-' },
                    note: 'Axis A 由 ORANGE 升至 RED 之決定性硬門檻（m31/m7）尚未觸發。'
                },
                {
                    id: 'e-tw-3', date: '2026-12-30', admiralty: 'A1', factType: 'verified', dedupGroup: 'tw-cable-tama3-202612',
                    title: '臺馬三號海纜預估修復延至 2027-12-21，但非多條國際海纜同步遭蓄意切斷',
                    sourceUrl: 'https://www.moda.gov.tw/',
                    scores: { H1: '+', H2: '0', H3: '-' },
                    note: '反映既有離島韌性弱點，而非開戰前夕飽和斷纜（m36）。'
                },
                {
                    id: 'e-tw-4', date: '2027-01-01', admiralty: 'A1', factType: 'verified', dedupGroup: 'tw-cn-newyear-2027',
                    title: '兩岸元旦談話維持既有政治基調，無撤僑公告或戰時動員法律命令',
                    sourceUrl: 'https://apnews.com/article/fa20009cd3acf4046fdb10996effae67',
                    scores: { H1: '+', H2: '-', H3: '--' },
                    note: '五眼／美日撤僑警示（m18）與強制申報令（m19 紅燈）均未出現。'
                },
                {
                    id: 'e-tw-5', date: '2027-01-02', admiralty: 'F6', factType: 'assessment', dedupGroup: 'mobilization-blindspot',
                    title: '內陸火箭軍分散、萬噸 Ro-Ro 徵用與戰傷血庫等指標本期欠缺公開監測（標為 unknown）',
                    sourceUrl: 'https://www.mnd.gov.tw/news/plaact/88971',
                    scores: { H1: '?', H2: '?', H3: '?' },
                    note: '提醒分析師不可將「未觀測」誤當作「確定不存在」，須持續補強商業衛星與 AIS 觀測。'
                }
            ]
        }
    ],

    // 結構化未決項追蹤清單（承諾→核准→出貨→到港→交付→啟用）
    pendingWatchlist: [
        {
            id: 'watch-hormuz',
            theater: 'middle_east',
            item: '荷姆茲海峽與波斯灣油輪實際通行與東亞 LNG／原油到港',
            stage: 'disputed',
            stageLabel: '禁航威脅已發／實際受阻待核',
            progressPct: 35,
            escalateTrigger: '連續 72h 油輪通行腰斬、P&I 停保或東亞 LNG 交期延誤',
            deescalateTrigger: '油輪恢復常態通行、停火談判展開且保費回落',
            lastChecked: '2027-01-02',
            ownerReport: '專題研究/2027-01-02全球局勢與跨戰區更新.md'
        },
        {
            id: 'watch-porcupine',
            theater: 'us_global_supply',
            item: '美國「豪豬法案」(S.1744) 軍售程序簡化與印太既有交期履約',
            stage: 'approved',
            stageLabel: '已完成立法／待首案交付對照',
            progressPct: 40,
            escalateTrigger: '出現可歸因於中東／加勒比海危機的印太軍售交期延後',
            deescalateTrigger: '首批適用新程序之對臺軍售案如期核定並排定交付',
            lastChecked: '2027-01-02',
            ownerReport: '專題研究/2027-01-01美國多區域政策與資源分配.md'
        },
        {
            id: 'watch-tama3',
            theater: 'taiwan_strait',
            item: '臺馬三號海纜修復進度（數發部 12/30 障礙表估 2027-12-21）',
            stage: 'pending',
            stageLabel: '排程待修／離島仰賴備援',
            progressPct: 20,
            escalateTrigger: '再發生多條國際海纜同週斷裂或外船阻撓修復船進場',
            deescalateTrigger: '修復船順利進場提前完工且海纜護航法制運作順暢',
            lastChecked: '2027-01-01',
            ownerReport: '專題研究/海底電纜與通信安全_脆弱性與備援分析.md'
        },
        {
            id: 'watch-cuba-drones',
            theater: 'caribbean',
            item: '中古（可能含俄）無人機供應鏈實證與美古外交接觸進展',
            stage: 'pending',
            stageLabel: '美情報評估公開／實物交付未證實',
            progressPct: 30,
            escalateTrigger: '獨立影像或海關證據確認空襲後新型軍用無人機抵達古巴',
            deescalateTrigger: '美古透過第三國展開降溫對話且未見新軍事升級',
            lastChecked: '2027-01-02',
            ownerReport: '專題研究/2027-01-02中國AI與空中水下無人系統跨國合作評估.md'
        },
        {
            id: 'watch-ru-ua-truce',
            theater: 'europe_ru_ua',
            item: '俄烏三段節慶停火履約（第二段 48h 期滿互控違約）',
            stage: 'disputed',
            stageLabel: '第二段期滿爭議／第三段待驗',
            progressPct: 45,
            escalateTrigger: '大規模遠程能源網空襲全面重啟並帶動俄朝增兵',
            deescalateTrigger: '第三段停火獲雙方實質遵守並建立核查機制',
            lastChecked: '2027-01-02',
            ownerReport: '專題研究/2027-01-02全球局勢與跨戰區更新.md'
        },
        {
            id: 'watch-chip-law',
            theater: 'us_global_supply',
            item: '美國先進晶片出口管制最終文本與許可審查執行',
            stage: 'approved',
            stageLabel: '法案推進成法／細則執行待核',
            progressPct: 50,
            escalateTrigger: '引發中方稀土／鎵／鍺加碼報復致跨國半導體交期中斷',
            deescalateTrigger: '許可豁免範圍明朗且先進製程供應鏈維持可預期運作',
            lastChecked: '2027-01-01',
            ownerReport: '專題研究/2027-01-01半導體、稀土與金融制裁的連鎖影響.md'
        }
    ],

    // 2027-01-02 四態雙軸預警觀測覆寫（green | yellow | red | unknown）
    // 嚴守方法學：未取得本期公開觀測之內陸動員／秘密後勤指標標為 unknown，呈現真實覆蓋率
    metricStatus2027: {
        asOf: '2027-01-02',
        note: '依 2027-01-02 複查：已觀測指標維持既有灰帶水準（並納入中東油運警戒與臺馬三號海纜修復延期）；10 項無法由公開海空通報覆蓋之內陸動員、血庫與秘密通道指標如實標記為「未知／待核 (unknown)」。',
        overrides: {
            m1:  { level: 'yellow',  observedAt: '2027-01-02', admiralty: 'A1', note: '12/30–1/2 國防部例行偵獲共艦與空飄氣球，維持常態灰帶節奏' },
            m2:  { level: 'unknown', observedAt: '2027-01-02', admiralty: 'F6', note: '公開通報無法覆蓋火箭軍 61 基地內陸機動，維持待核' },
            m3:  { level: 'green',   observedAt: '2027-01-02', admiralty: 'A1', note: '1/2 臺海周邊偵獲共艦 5 艘，未見主力艦團 >85% 異常出港' },
            m4:  { level: 'unknown', observedAt: '2027-01-02', admiralty: 'F6', note: '公開來源無法確認內陸預備役與戰傷血庫動態，標記未知待核' },
            m5:  { level: 'yellow',  observedAt: '2026-12-20', admiralty: 'B2', note: '浮動棧橋與模擬演練屬已驗證常設能力，沿用結構基準' },
            m6:  { level: 'yellow',  observedAt: '2027-01-02', admiralty: 'B2', note: '長期戰略儲備疊加 1/2 中東油價盤後急漲 ~8%，持續警戒' },
            m7:  { level: 'yellow',  observedAt: '2027-01-02', admiralty: 'B2', note: '臺海商船未停航，但 1/2 IRGC 波斯灣油輪禁令推升全球海運戰爭險警戒' },
            m8:  { level: 'yellow',  observedAt: '2026-12-20', admiralty: 'B2', note: '結構性去美元化與黃金儲備趨勢延續' },
            m9:  { level: 'yellow',  observedAt: '2027-01-01', admiralty: 'B2', note: '美推進先進晶片出口管制與 15 年中車限制，雙向管制風險持續' },
            m10: { level: 'yellow',  observedAt: '2026-12-20', admiralty: 'B2', note: '中長期總體經濟結構壓力延續' },
            m11: { level: 'unknown', observedAt: '2027-01-02', admiralty: 'F6', note: '本期無公開跨境 VPN/eSIM 異常暴增通報，維持待核' },
            m12: { level: 'yellow',  observedAt: '2026-12-30', admiralty: 'A1', note: '數發部 12/30 障礙表：臺馬三號預估修復日延至 2027-12-21' },
            m13: { level: 'yellow',  observedAt: '2027-01-01', admiralty: 'B2', note: '兩岸元旦談話前後持續存在常態認知戰敘事' },
            m14: { level: 'green',   observedAt: '2027-01-02', admiralty: 'B2', note: '未出現跨關鍵基礎設施之破壞性 Wiper 爆發事件' },
            m15: { level: 'yellow',  observedAt: '2027-01-01', admiralty: 'B1', note: '日本通過逾 13.4 兆日圓預算回應中國海軍深海活動，區域博弈持續' },
            m16: { level: 'yellow',  observedAt: '2026-12-31', admiralty: 'B1', note: '金正恩新年重申挺俄並譴責美襲古巴宣示擴核' },
            m17: { level: 'yellow',  observedAt: '2026-12-30', admiralty: 'A1', note: '中俄於聯合國安理會 10314 會議協調外交立場' },
            m18: { level: 'green',   observedAt: '2027-01-02', admiralty: 'A1', note: '五眼與美日駐臺機構維持正常運作，無撤僑公告' },
            m19: { level: 'yellow',  observedAt: '2027-01-01', admiralty: 'B2', note: '管轄敘事持續但強制商船申報令尚未實施' },
            m20: { level: 'yellow',  observedAt: '2026-12-28', admiralty: 'B2', note: '菲軍週報西菲律賓海四處海域記錄 13 艘中方船艦' },
            m21: { level: 'unknown', observedAt: '2027-01-02', admiralty: 'F6', note: '反衛星共軌機動屬高密級 SSA 監測，公開來源維持待核' },
            m22: { level: 'unknown', observedAt: '2027-01-02', admiralty: 'F6', note: '本期無大範圍第一島鏈 GNSS 強干擾公開統計，標為待核' },
            m23: { level: 'green',   observedAt: '2027-01-02', admiralty: 'B2', note: '低軌衛星與美日衛星酬載合作（如 QZS-7）正常推進，無先制致盲攻擊' },
            m24: { level: 'unknown', observedAt: '2027-01-02', admiralty: 'F6', note: 'SSBN 巡航與核常戰備轉態無公開即時來源，標為待核' },
            m25: { level: 'unknown', observedAt: '2027-01-02', admiralty: 'F6', note: '本期未取得全海岸萬噸 Ro-Ro 商業 AIS 稽核，標為待核' },
            m26: { level: 'unknown', observedAt: '2027-01-02', admiralty: 'F6', note: '銀行內部 CIPS 應急演練屬非公開資訊，標為待核' },
            m27: { level: 'yellow',  observedAt: '2027-01-02', admiralty: 'B2', note: '國內 LNG 尚正常，但 1/2 IRGC 波斯灣油輪禁令對未來 30 日到港構成上升風險' },
            m28: { level: 'green',   observedAt: '2027-01-02', admiralty: 'A2', note: '未出現大規模廣電蓋台或元首深偽降書攻擊' },
            m29: { level: 'unknown', observedAt: '2027-01-02', admiralty: 'F6', note: '潛伏特工實體破壞預兆無法由公開新聞完整覆蓋，維持待核' },
            m30: { level: 'green',   observedAt: '2026-12-30', admiralty: 'A1', note: '豪豬法案成法與 2026 特別預算推進，民生秩序平穩' },
            m31: { level: 'green',   observedAt: '2027-01-02', admiralty: 'A1', note: '未觀察到海警對赴臺外籍商船實施強制登臨扣押' },
            m32: { level: 'yellow',  observedAt: '2026-12-20', admiralty: 'B2', note: '常態性涉密與邊境出境收緊延續，尚未達戰時全面封控' },
            m33: { level: 'yellow',  observedAt: '2026-12-20', admiralty: 'A1', note: '既有法律與懲治威懾清單持續運作' },
            m34: { level: 'yellow',  observedAt: '2027-01-02', admiralty: 'A1', note: '臺海與南海常態公務船壓力維持，未形成封港圍堵' },
            m35: { level: 'unknown', observedAt: '2027-01-02', admiralty: 'F6', note: '沿海港口 AIS 黑箱程度須待商業海事資料核查，暫標待核' },
            m36: { level: 'green',   observedAt: '2027-01-01', admiralty: 'A1', note: '臺馬三號為既有故障延期，尚未出現多條國際海纜同步遭阻撓修復' }
        }
    }
};
