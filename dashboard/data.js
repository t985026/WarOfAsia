/**
 * WarOfAsia 亞太戰略兵推與動態預警模擬器 - 核心資料庫 (dashboard/data.js — 2026 Q4 Dual-Axis Edition)
 * -------------------------------------------------------------------------
 * 整合：
 *  1) 36 項跨領域預警指標（含 Axis A 海上隔離 / Axis B 全面登陸 雙軸映射 + 2026 Q4 實況基準）
 *  2) 五階門檻評估（Capability → Mobilization → Forward Deployment → Tactical Posture → Immediate Execution）
 *  3) 2026 Q4 亞太與全球軍力情勢（銜接 shared/force-data-2026.js）
 *  4) 四國聯合兵棋時間軸 (T-90 ~ T+30，更新至 2026 JJOC / Viper Shield / 海鯤號 / 庫斯克聯動)
 *  5) 30 份專題研究、情境劇本與俄烏前奏×臺海雙軸預警模型圖書館
 *  6) 5 大互動式戰略決策樹模擬想定（新增 2026–2027 飽和飛彈第一擊與日本有限介入 ROE）
 */

window.WAR_DATA = {
    updatedAt: '2027-01-02',
    edition: 'FSIAS v4.0 — 2027-01-02 全面情報分析系統 × 雙軸四態預警 × ACH',

    // 36 項複合預警指標庫（附 axis: 'quarantine' | 'invasion' | 'both' 與 2026 Q4 實況基準 baseline2026）
    warningMetrics: [
        // === 軍事與動員 (Military) ===
        {
            id: 'm1', category: 'military', categoryName: '軍事與動員', axis: 'both',
            title: '大規模聯合演訓與海空禁航區劃設',
            desc: '東部／南部戰區於臺海、東海或巴士海峽劃設多處實彈禁航區並實施「要港要域封控」演練。',
            weight: 9, realWorldBaseline: 'C1–C5 戰役能力驗證 (2026 已具常態化演練能力)',
            baseline2026: 'yellow', level: 'green'
        },
        {
            id: 'm2', category: 'military', categoryName: '軍事與動員', axis: 'invasion',
            title: '火箭軍 61 基地短／中／遠程飛彈前推分散',
            desc: '火箭軍 DF-16/17/21D/26 旅離開常駐營區，出現彈藥前運、洞庫開啟與加密通信頻率激增。',
            weight: 10, realWorldBaseline: '2026 PLARF 約 2,750 彈道／300 GLCM（尚未見戰時大規模分散）',
            baseline2026: 'green', level: 'green'
        },
        {
            id: 'm3', category: 'military', categoryName: '軍事與動員', axis: 'both',
            title: '海軍主力艦艇集中出港率 > 85% (332 艦體系)',
            desc: '055/052D 驅逐艦、075/071 兩棲艦團與核潛艦大規模離港編組，遠超例行戰備警巡。',
            weight: 10, realWorldBaseline: 'DoD CMPR 2026：PLAN 332 艘作戰艦艇（尚未達戰時集中出港）',
            baseline2026: 'green', level: 'green'
        },
        {
            id: 'm4', category: 'military', categoryName: '軍事與動員', axis: 'invasion',
            title: '預備役動員、野戰醫院與戰傷血庫前移',
            desc: '浙閩粵沿海徵召預備役、空出軍民醫院病床並大量前送戰傷血漿（俄烏 2022/02 關鍵紅燈指標）。',
            weight: 9, realWorldBaseline: '俄烏前奏 F1–F72 核心紅線：目前公開情報尚未觀察到',
            baseline2026: 'green', level: 'green'
        },
        {
            id: 'm5', category: 'military', categoryName: '軍事與動員', axis: 'invasion',
            title: '對臺實體模型基地與浮動棧橋特訓激增',
            desc: '朱日和模擬城鎮斬首演練及沿海「非港口浮動棧橋」兩棲卸載實測頻率升高。',
            weight: 6, realWorldBaseline: '2025–2026 已公開驗證浮動棧橋與非港口卸載能力',
            baseline2026: 'yellow', level: 'green'
        },
        {
            id: 'm24', category: 'military', categoryName: '軍事與動員', axis: 'invasion',
            title: '戰略核潛艦 (SSBN) 巡航與核常兼備戰備升級',
            desc: '核力量進入一級戰備，DF-26/DF-27 與 600+ 枚核彈頭戰略威懾姿態顯著升高。',
            weight: 10, realWorldBaseline: 'DoD CMPR 2026：核彈頭低 600+ 枚級距、部署 DF-27',
            baseline2026: 'green', level: 'green'
        },
        {
            id: 'm25', category: 'military', categoryName: '軍事與動員', axis: 'invasion',
            title: '萬噸民用滾裝船 (Ro-Ro) 大規模撤離商線與裝載',
            desc: '渤海／沿海萬噸滾裝貨輪商業航線異常停航，大批集結福建／廣東港口進行軍車裝載。',
            weight: 9, realWorldBaseline: '能力已演練驗證，但商業航線尚未出現大規模戰時徵用消失',
            baseline2026: 'green', level: 'green'
        },
        {
            id: 'm34', category: 'military', categoryName: '軍事與動員', axis: 'quarantine',
            title: '海上民兵、海警與鋼殼拖船圍堵港口航道',
            desc: '數百艘海上民兵船與公務船在臺灣東西部關鍵航道與港口外集結形成非熱戰準封鎖。',
            weight: 8, realWorldBaseline: 'Axis A 核心指標：2026 海警與公務船東部壓力持續上升',
            baseline2026: 'yellow', level: 'green'
        },

        // === 經濟與戰略物資 (Economy) ===
        {
            id: 'm6', category: 'economy', categoryName: '經濟與戰略物資', axis: 'both',
            title: '大宗原油、鐵礦與戰略糧食異常超額囤積',
            desc: '連續數月超額進口原油、天然氣與戰略糧食以強化長期抗封鎖與反制裁韌性。',
            weight: 8, realWorldBaseline: '長期戰略儲備強化趨勢（屬於黃燈長期塑形指標）',
            baseline2026: 'yellow', level: 'green'
        },
        {
            id: 'm7', category: 'economy', categoryName: '經濟與戰略物資', axis: 'both',
            title: '跨國航商取消臺灣航線與海運戰爭險停保',
            desc: '國際保賠協會 (P&I) 調漲戰爭險費率或拒保，大型貨櫃／能源航商系統性改道避開臺海。',
            weight: 9, realWorldBaseline: 'Axis A/B 臨界翻轉指標（目前尚未出現系統性停航）',
            baseline2026: 'green', level: 'green'
        },
        {
            id: 'm8', category: 'economy', categoryName: '經濟與戰略物資', axis: 'both',
            title: '外匯儲備去美元化與實體黃金加速移轉',
            desc: '大規模減持美債並將離岸外匯轉移至實體黃金與非西方清算體系。',
            weight: 6, realWorldBaseline: '持續結構性去美元化與增持黃金儲備',
            baseline2026: 'yellow', level: 'green'
        },
        {
            id: 'm9', category: 'economy', categoryName: '經濟與戰略物資', axis: 'quarantine',
            title: '稀土、鎵、鍺與先進半導體供應鏈雙向管制',
            desc: '擴大稀土與關鍵軍工金屬出口管制，對全球半導體與先進製程設備施壓。',
            weight: 7, realWorldBaseline: '2025–2026 稀土／鎵／鍺管制持續升級，推動去稀土研發',
            baseline2026: 'yellow', level: 'green'
        },
        {
            id: 'm10', category: 'economy', categoryName: '經濟與戰略物資', axis: 'both',
            title: '內部經濟壓力升高與對外轉移風險',
            desc: '內需與地方債壓力攀升，民族主義動員與強硬對外姿態同步增強。',
            weight: 6, realWorldBaseline: '中長期結構風險背景因子',
            baseline2026: 'yellow', level: 'green'
        },
        {
            id: 'm26', category: 'economy', categoryName: '經濟與戰略物資', axis: 'both',
            title: 'SWIFT 跨境結算異常與 CIPS 緊急切換測試',
            desc: '大型國有銀行加速演練切斷 SWIFT 後之 CIPS 備援清算與海外資產回撤。',
            weight: 8, realWorldBaseline: '反金融制裁前置準備指標',
            baseline2026: 'green', level: 'green'
        },
        {
            id: 'm27', category: 'economy', categoryName: '經濟與戰略物資', axis: 'quarantine',
            title: '臺灣 LNG 液化天然氣與原油安全存量跌破警戒',
            desc: '因海上隔離檢疫延誤運氣船靠港，藍方天然氣安全存量（約 10–14 天）逼近臨界點。',
            weight: 9, realWorldBaseline: 'Axis A 最快速顯現之能源封鎖脆弱點',
            baseline2026: 'green', level: 'green'
        },
        {
            id: 'm35', category: 'economy', categoryName: '經濟與戰略物資', axis: 'both',
            title: '沿海港口 AIS 船舶訊號黑箱與海運數據封鎖',
            desc: '福建／廣東港口吞吐量、油料庫存與民船 AIS 即時定位全面屏蔽，進入戰時資訊黑箱。',
            weight: 8, realWorldBaseline: '隱匿船團集結與後勤前送之高度異常徵候',
            baseline2026: 'green', level: 'green'
        },

        // === 資訊與認知作戰 (Infowar) ===
        {
            id: 'm11', category: 'infowar', categoryName: '資訊與認知作戰', axis: 'both',
            title: '跨境 VPN / eSIM 灰色通訊與高權限試探飆升',
            desc: '灰色漫遊數據激增，針對政府與關鍵設施高權限帳號發動持續性憑證填充與滲透。',
            weight: 8, realWorldBaseline: '常態高強度網路偵察與憑證滲透試探',
            baseline2026: 'yellow', level: 'green'
        },
        {
            id: 'm12', category: 'infowar', categoryName: '資訊與認知作戰', axis: 'both',
            title: '海底電纜異常拖斷與登陸站周邊威脅',
            desc: '權宜輪於淡水／頭城／枋山／馬祖海纜區滯留拖錨，並伴隨對通訊節點 DDoS 飽和攻擊。',
            weight: 9, realWorldBaseline: '2026 臺灣強化海纜法制刑責與 AIS 扣押權限（高警戒）',
            baseline2026: 'yellow', level: 'green'
        },
        {
            id: 'm13', category: 'infowar', categoryName: '資訊與認知作戰', axis: 'both',
            title: '海外社群協同行為 (CIB) 與疑美／棄臺認知戰',
            desc: 'AI 生成帳號群大量散布「美日不介入」、「防衛無效」與分化軍民信任敘事。',
            weight: 7, realWorldBaseline: '2026 持續高頻率運作中之認知塑形',
            baseline2026: 'yellow', level: 'green'
        },
        {
            id: 'm14', category: 'infowar', categoryName: '資訊與認知作戰', axis: 'invasion',
            title: '關鍵基礎設施 (CI) 破壞性 Wiper 惡意程式爆發',
            desc: '電網、港口調度、水利與金融系統遭預置零日漏洞與破壞性清除程式 (Wiper) 同步觸發。',
            weight: 9, realWorldBaseline: '俄烏 T-24h 級核心紅燈指標（目前尚未出現大規模 Wiper）',
            baseline2026: 'green', level: 'green'
        },
        {
            id: 'm15', category: 'infowar', categoryName: '資訊與認知作戰', axis: 'both',
            title: '沖繩／西南諸島基地反對操作與日美同盟離間',
            desc: '針對日本西南諸島防衛強化與駐日美軍基地發動輿論分化與政治滲透。',
            weight: 6, realWorldBaseline: '針對日本 JJOC 統合作戰司令部與先島部署之認知反制',
            baseline2026: 'yellow', level: 'green'
        },
        {
            id: 'm16', category: 'infowar', categoryName: '資訊與認知作戰', axis: 'both',
            title: '俄朝同盟外溢：北韓 DMZ 挑釁與第二戰場牽制',
            desc: '北韓依俄朝條約累積實戰經驗（庫斯克 1.1–1.5 萬+兵力）並配合於半島試射飛彈牽制駐韓美軍。',
            weight: 8, realWorldBaseline: '2026 俄朝軍事同盟深度化（北韓獲航太／無人機技術回饋）',
            baseline2026: 'yellow', level: 'green'
        },
        {
            id: 'm17', category: 'infowar', categoryName: '資訊與認知作戰', axis: 'both',
            title: '中俄朝三方外交聯動與安理會阻撓介入',
            desc: '於聯合國與多邊場合預先協調立場，阻撓國際針對臺海危機通過制裁或護航決議。',
            weight: 6, realWorldBaseline: '中俄聯合海空巡航與外交協調常態化',
            baseline2026: 'yellow', level: 'green'
        },
        {
            id: 'm28', category: 'infowar', categoryName: '資訊與認知作戰', axis: 'invasion',
            title: 'AIGC 深偽 (Deepfake) 元首降書與廣電蓋台攻勢',
            desc: '同步劫持通訊與廣播頻道散布 AI 深偽敗退／撤離影音，企圖誘發無痛政治迫降。',
            weight: 8, realWorldBaseline: '臨戰 T-24h ~ T-0 高強度心理認知突襲',
            baseline2026: 'green', level: 'green'
        },
        {
            id: 'm29', category: 'infowar', categoryName: '資訊與認知作戰', axis: 'invasion',
            title: '境外代理人對變電所、微波站與港口實體破壞',
            desc: '潛伏特工於開戰前夕破壞變電樞紐、油庫或岸置機動飛彈交通要道。',
            weight: 8, realWorldBaseline: '前導戰爭實體破壞指標（尚未公開確認）',
            baseline2026: 'green', level: 'green'
        },
        {
            id: 'm36', category: 'infowar', categoryName: '資訊與認知作戰', axis: 'quarantine',
            title: '多條海纜同時斷裂並阻撓國際海纜修復船進場',
            desc: '切斷主要對外光纖後以軍事管制區為由阻擋修復船，製造長時間數位孤島。',
            weight: 9, realWorldBaseline: 'Axis A/B 交會關鍵手段：測試受限附件 E 衛星備援容量',
            baseline2026: 'green', level: 'green'
        },

        // === 外交與國際法 (Diplomatic) ===
        {
            id: 'm18', category: 'diplomatic', categoryName: '外交與國際法', axis: 'invasion',
            title: '五眼聯盟與美日駐外使館發布撤僑預告／非必要人員撤離',
            desc: '多國使館同步發布最高旅遊警示並啟動分批撤僑，代表高確信度臨戰情報收斂。',
            weight: 9, realWorldBaseline: '俄烏 2022/02 高確信臨戰風向標（目前正常）',
            baseline2026: 'green', level: 'green'
        },
        {
            id: 'm19', category: 'diplomatic', categoryName: '外交與國際法', axis: 'quarantine',
            title: '海峽「管轄海域／內水化」法律戰與商船申報令',
            desc: '正式公告赴臺船舶須事前申報貨載與船員資料，否定國際自由航行權。',
            weight: 7, realWorldBaseline: 'Axis A 2026 現況：法律敘事與廣播詢查已存在，強制申報尚未生效',
            baseline2026: 'yellow', level: 'green'
        },
        {
            id: 'm20', category: 'diplomatic', categoryName: '外交與國際法', axis: 'both',
            title: '南海仁愛礁／黃岩島對峙升級與印太雙線牽制',
            desc: '南海海警與民兵衝突升溫，測試美菲共同防衛條約 (MDT) 並牽制美軍印太兵力。',
            weight: 7, realWorldBaseline: '2026 黃岩島與仁愛礁海警對峙持續升級',
            baseline2026: 'yellow', level: 'green'
        },
        {
            id: 'm31', category: 'diplomatic', categoryName: '外交與國際法', axis: 'quarantine',
            title: '海警對外國赴臺商船實施強制停船與非自願登臨檢查',
            desc: '由口頭廣播升級為海警強行登檢扣押，且解放軍海軍於外圍提供武力掩護。',
            weight: 9, realWorldBaseline: 'Axis A 由 ORANGE 升至 RED 之決定性臨界指標',
            baseline2026: 'green', level: 'green'
        },
        {
            id: 'm33', category: 'diplomatic', categoryName: '外交與國際法', axis: 'quarantine',
            title: '海外懲獨名單長臂管轄與跨國司法／資產威懾',
            desc: '擴大懲治清單並對藍方政要、軍工供應商與企業家發動跨境司法與資產施壓。',
            weight: 7, realWorldBaseline: '已常態化運作中之法律心理威懾',
            baseline2026: 'yellow', level: 'green'
        },

        // === 太空與電磁領域 (Space & EW) ===
        {
            id: 'm21', category: 'space', categoryName: '太空與電磁領域', axis: 'invasion',
            title: '反衛星 (ASAT) 共軌機動、地基雷射致盲與軌道威懾',
            desc: '殺手衛星逼近美日偵察與預警衛星，伴隨國網 (13,000)／千帆 (15,000) LEO 星座戰時排程。',
            weight: 9, realWorldBaseline: '2026 中國國網／千帆低軌星座加速組網；尚無實體致盲攻擊',
            baseline2026: 'green', level: 'green'
        },
        {
            id: 'm22', category: 'space', categoryName: '太空與電磁領域', axis: 'both',
            title: '第一島鏈 GPS/GNSS 區域強干擾與導航欺騙激增',
            desc: '臺灣海峽與先島空域 GPS 大面積漂移，干擾民航、海運與精準導引武器。',
            weight: 8, realWorldBaseline: '電磁戰與導航欺騙試探（偶發局部干擾，尚未全面覆蓋）',
            baseline2026: 'green', level: 'green'
        },
        {
            id: 'm23', category: 'space', categoryName: '太空與電磁領域', axis: 'invasion',
            title: '低軌衛星 (LEO/Starlink) 頻段定向干擾與軍用通聯中斷',
            desc: '對藍方備援衛星地面站與低軌頻段發動 T-1h 級壓制（類似俄烏開戰前 Viasat 攻擊）。',
            weight: 9, realWorldBaseline: '俄烏 T-1h 即時開戰信號：太空與通訊先制打擊',
            baseline2026: 'green', level: 'green'
        },

        // === 社會與民心 (Society) ===
        {
            id: 'm30', category: 'society', categoryName: '社會與民心', axis: 'both',
            title: '全社會防衛韌性動員、民防避難與戰備能源整備壓力',
            desc: '民生物資配給壓力、防空避難所整備與電網／醫療承載負荷進入緊繃狀態。',
            weight: 7, realWorldBaseline: '2026 臺灣強化 NT$7,800 億國防特別預算與全社會防衛演練',
            baseline2026: 'green', level: 'green'
        },
        {
            id: 'm32', category: 'society', categoryName: '社會與民心', axis: 'both',
            title: '紅方全面擴大出境管制與軍工／科技人員戰時管控',
            desc: '嚴格限制涉密專家、海員、國企與關鍵人員離境，強化戰時內部維穩與邊境封控。',
            weight: 8, realWorldBaseline: '近年持續收緊出境審查，戰時全面管控尚未啟動',
            baseline2026: 'yellow', level: 'green'
        }
    ],

    // 雙軸整合推演階段 (6 階段，對齊 Report C 時間尺度 T-90d ~ T+30d)
    scenarios: [
        {
            phase: 1,
            stageLabel: 'Capability 能力塑造',
            name: '階段一：背景競爭與戰役能力驗證 (T-90d+)',
            desc: '雙方處於長期軍備競賽與威懾塑形：PLA 推進 332 艦與火箭軍現代化；臺灣推動 NT$7,800 億特別預算、F-16V Viper Shield 與海鯤潛艦；日本啟用 JJOC。',
            threshold: 0,
            defcon: 'GREEN / YELLOW (常態監偵)'
        },
        {
            phase: 2,
            stageLabel: 'Gray-Zone 灰帶施壓',
            name: '階段二：海警環臺常態化與法律內水化 (2026 Q4 現況 · T-30d)',
            desc: 'Axis A 達 ORANGE（海警東部常態巡查、對商船廣播與海纜風險升高），Axis B 處於 ORANGE-LOW（能力成熟但尚無大規模動員）。藍方強化海纜法制、受限附件 C/G 零信任與國際法論述。',
            threshold: 22,
            defcon: 'ORANGE (2026 Q4 實況警戒)'
        },
        {
            phase: 3,
            stageLabel: 'Mobilization 實體動員',
            name: '階段三：隔離申報令／民船徵用與後勤前移 (T-14d ~ T-7d)',
            desc: 'Axis A 公布赴臺商船申報與檢疫區；Axis B 出現萬噸 Ro-Ro 商業航線消失、油彈前推、野戰醫療與血庫整備。藍方啟動受限附件 B 能源物資管制與日本先島避難準備。',
            threshold: 48,
            defcon: 'ORANGE → RED (動員臨界)'
        },
        {
            phase: 4,
            stageLabel: 'Tactical Posture 臨戰收斂',
            name: '階段四：Camp→Combat Formation 與 T-72h 電磁資安突襲',
            desc: '部隊離營轉為作戰編隊、火箭軍與空軍戰時分散、多國撤僑，同時觸發破壞性 Wiper 與多點海纜斷裂。藍方啟動受限附件 A 去中心化指揮、附件 E 星鏈接管與佳山洞庫疏泊。',
            threshold: 75,
            defcon: 'RED (臨戰最後 72 小時)'
        },
        {
            phase: 5,
            stageLabel: 'Immediate Execution 全面開戰',
            name: '階段五：飽和飛彈第一擊與第一島鏈聯防介入 (T+0 ~ T+7d)',
            desc: 'DF-16/17/21D/26 與 CJ-10 飽和齊射壓制跑道與雷達，兩棲與滾裝船團搶灘紅灘。國軍以水雷／USV／海鋒／愛三與天弓逐枚抗擊；美軍 AI 投入 SSN／神盾／B-1B，紅軍若打擊沖繩將觸發日美安保第 5 條！',
            threshold: 100,
            defcon: 'BLACK / WAR (全面爆發)'
        },
        {
            phase: 6,
            stageLabel: 'Regional Spillover 區域外溢',
            name: '階段六：朝鮮半島第二戰場與全球半導體金融戰 (T+7d ~ T+30d)',
            desc: '俄朝同盟外溢至半島 DMZ 牽制美韓同盟；全球面臨先進製程 (TSMC 2nm) 斷供、SWIFT 金融戰與核威懾紅線博弈，進入長期消耗與外交降溫談判。',
            threshold: 130,
            defcon: 'BLACK+ (印太多戰場大戰)'
        }
    ],

    // 受限附件應變處方對策庫 (A ~ G)
    annexActions: [
        {
            id: 'annexA', name: '受限附件 A：國家核心功能與去中心化指揮', triggerScore: 30,
            actions: [
                '啟動正副元首與閣員緊急代理授權順位',
                '移轉 NCA 核心指揮權至去中心化備援衡山／東部節點',
                '開啟與美軍 INDOPACOM／日本 JJOC 加密備援鏈路'
            ]
        },
        {
            id: 'annexB', name: '受限附件 B：關鍵 CI、LNG 能源與微電網備援', triggerScore: 45,
            actions: [
                '啟動區域微電網孤島運轉與戰備發電調度',
                '實施 LNG 天然氣／石油戰略安全庫存配給管制',
                '開啟關鍵金融與先進製程核心資料離岸鏡像'
            ]
        },
        {
            id: 'annexC', name: '受限附件 C：零信任 MFA 與反破壞性 Wiper 防護', triggerScore: 35,
            actions: [
                '強制機密與電網／港口調度系統零信任隔離',
                '凍結高風險外部供應商遠端權限並啟動離線備份驗證',
                '全時獵殺潛伏滲透與橫向移動惡意程式'
            ]
        },
        {
            id: 'annexD', name: '受限附件 D：VPN / eSIM 跨境通道與反深偽澄清', triggerScore: 50,
            actions: [
                '封鎖高風險跨境代理通道，切換政府專用加密 VPN',
                '啟動 AI 即時深偽影音偵測與多管道官方數位簽章驗證',
                '防堵偽冒元首降書與軍民分化假訊息蓋台'
            ]
        },
        {
            id: 'annexE', name: '受限附件 E：海纜防護法制與 LEO/MEO 衛星接管', triggerScore: 55,
            actions: [
                '依 2026 新修海纜法扣押涉案權宜輪並強化 AIS 監控',
                '自動切轉低軌 (Starlink/OneWeb) 與中軌衛星緊急頻寬',
                '啟用高頻微波站點對點軍政通訊骨幹'
            ]
        },
        {
            id: 'annexF', name: '受限附件 F：太空反致盲與 eLoran 備援導航', triggerScore: 60,
            actions: [
                '應對 GPS 欺騙與干擾：切換光纖慣導與地基備援導航',
                '監控國網／千帆星座與反衛星共軌威脅 (SSA)',
                '保障反艦與防空部隊抗干擾加密目標標定鏈路'
            ]
        },
        {
            id: 'annexG', name: '受限附件 G：反內水化法律戰與印太同盟協調', triggerScore: 25,
            actions: [
                '拒絕海警非法登臨檢查，啟動自由航行國際聯合聲明',
                '協調美日安保第 5 條與西南諸島國民保護避難對接',
                '建立國際商船護航走廊與撤僑安全通道'
            ]
        }
    ],

    // 四國區域戰略數據卡片 (對齊 2027-01-02 最新公開情報 × 2026 Q4 軍力基準)
    countries: {
        china: {
            name: '中國 (紅方 PLA)', flag: '🇨🇳',
            docLink: '中國/中國紅方國家級滲透與混合威脅架構_完整總版.md',
            kpi2026: 'FY26 預算 $281B+｜332 艦｜2,750 彈道飛彈｜核低 600+｜中古／俄無人機評估',
            strategy: '雙軸並行（Axis A 海警執法隔離 ＋ Axis B 兩棲／滾裝船／浮動棧橋聯合突擊）、短中遠程飽和飛彈壓制、國網／千帆低軌星座與雙邊無人機零組件供應網絡。',
            vulnerabilities: '跨海兩棲投送極度依賴有限港口與滾裝船、易遭水雷／USV／潛艦與 LRASM 斷鏈、高強度封鎖觸發全球金融與能源反噬。'
        },
        taiwan: {
            name: '臺灣 (藍方 ROC)', flag: '🇹🇼',
            docLink: '臺灣/2027中共侵臺情境_區域軍政環境與複合預警評估_完整總版.md',
            kpi2026: 'NT$7,800 億特別預算｜美豪豬法案 S.1744 成法｜F-16V Viper Shield｜海鯤 SS-711｜臺馬三號估 2027/12 修復',
            strategy: '全社會防衛韌性、紅灘阻絕與智慧水雷封鎖、海鋒機動反艦＋快奇 USV＋HIMARS＋雄二E 源頭壓制、佳山地下洞庫、樂山長程預警與 LEO 備援。',
            vulnerabilities: 'LNG 天然氣存量短（~10–14 天，易受荷姆茲航運波動外溢）、14 條海纜登陸站集中、露天機場跑道易遭首波彈道飛彈癱瘓。'
        },
        japan: {
            name: '日本 (美日聯防樞紐)', flag: '🇯🇵',
            docLink: '日本/日本藍方國家持續運作與全社會防衛架構_完整總版.md',
            kpi2026: '新防衛預算逾 ¥13.4 兆日圓｜JJOC 統合作戰司令部｜無人機／匿蹤打擊｜Tomahawk / 12式 ER',
            strategy: '啟用 JJOC 對接美軍 USFJ，宮古／石垣部署 12 式增程反艦與 PAC-3，制定西南諸島撤離藍圖；戰時依 ROE 採「開放嘉手納基地」或遭襲觸發安保第 5 條全面參戰。',
            vulnerabilities: '嘉手納基地位於 DF-26／DF-17 射程內、西南諸島 12 萬居民疏散、中東能源航線依賴與離島補給壓力。'
        },
        korea: {
            name: '韓國 (半島嚇阻與工業後盾)', flag: '🇰🇷',
            docLink: '韓國/韓國藍方_臺海外溢北韓第二戰場與中國複合威脅_完整總版.md',
            kpi2026: '量產 KF-21 交付｜籌備首艘核動力潛艦（美核燃料協商中）｜北韓擴核與庫斯克 1.1–1.5 萬+ 外溢警戒',
            strategy: '美韓聯合司令部防範俄朝同盟外溢與 DMZ 第二戰場牽制，推進水下核潛艦籌備並憑藉軍工與半導體體系維持東北亞戰略穩定。',
            vulnerabilities: '北韓自俄烏戰場獲取無人機、飛彈與實戰經驗回饋，首爾首都圈距 DMZ 僅數十公里。'
        }
    },

    // 四國聯合兵棋視覺化時間軸 (2026–2027 升級版，對齊 Report C 時間尺度)
    jointWargameTimeline: [
        {
            timeCode: 'T-90d', phaseName: '戰略塑形與 2026 灰帶常態 (Capability)',
            summary: '紅方維持海警環臺巡查與 332 艦遠海訓練，推動稀土／鎵鍺管制與國網／千帆低軌星座組網；藍方落實 NT$7,800 億特別預算、F-16V Viper Shield 與海纜法制升級。',
            taiwanStatus: '國軍推進海鯤號 SS-711 海試、快奇 USV 與海鋒大隊機動換裝，雙軸預警維持 Axis A ORANGE / Axis B ORANGE-LOW。',
            japanStatus: '日本統合作戰司令部 (JJOC) 常態化對接 USFJ，加速部署 12 式增程反艦飛彈並演練西南諸島撤離。',
            koreaStatus: '量產型 KF-21 投入服役準備，嚴密監控北韓庫斯克參戰部隊返國後之無人機與砲兵戰術外溢。',
            usStatus: '美軍印太司令部 (INDOPACOM) 強化分散式敏捷作戰部署 (ACE) 與關島反導強化。',
            chinaMoves: '強化非港口浮動棧橋與萬噸滾裝船兩棲卸載演訓，對商船實施常態化海峽廣播詢查。',
            tippingPoint: 'Axis A 已達 ORANGE（能力與執法敘事到位），尚未跨過 Mobilization 門檻。'
        },
        {
            timeCode: 'T-14d', phaseName: '動員轉折：檢疫申報令與民船商線消失 (Mobilization)',
            summary: 'Axis A 公布赴臺商船強制申報與檢疫檢查區；Axis B 出現萬噸 Ro-Ro 商業航線異常消失並集中浙閩粵港口，油料／彈藥／醫療節點開始前推。',
            taiwanStatus: '雙軸預警由 ORANGE 升至 RED！啟動受限附件 B（LNG 與電網管制）、附件 C 零信任與先遣沿岸智慧水雷布放準備。',
            japanStatus: '啟動西南諸島「國民保護法」居民疏散前置程序，宮古／石垣 12 式反艦與愛國者進入一級戒備。',
            koreaStatus: '美韓聯合監視北韓 DMZ 砲兵與飛彈異常調動，強化防空與反無人機警戒。',
            usStatus: '第七艦隊 CVN 打擊群、神盾 BMD 艦與維吉尼亞級 SSN 前出西太平洋，啟動與盟國 24/7 情報共享。',
            chinaMoves: '沿海港口 AIS 訊號轉入黑箱，戰傷血庫與野戰醫院前移，海警與海軍外圍掩護開始成形。',
            tippingPoint: '跨過「能力 → 實體動員」門檻，跨國航商開始評估暫停臺海航線。'
        },
        {
            timeCode: 'T-72h', phaseName: '臨戰收斂：Camp→Combat Formation 與斷纜前兆',
            summary: 'PLA 部隊離營轉為作戰編隊，火箭軍 61 基地與空軍戰時分散，五眼聯盟與美日發布撤僑警示；同時爆破性 Wiper 與多點海纜異常斷裂相繼出現。',
            taiwanStatus: '戰機全面疏泊至花蓮佳山／臺東地下洞庫，海鋒／HIMARS／雄二E 進入機動隱蔽陣地，啟動附件 A 去中心化指揮與附件 E 星鏈備援。',
            japanStatus: '日本內閣確立初期有限 ROE（開放嘉手納基地供美軍起降、自衛隊專責西南諸島海上防禦與反導）。',
            koreaStatus: '駐韓美軍與韓軍升級至 DEFCON 2，防範北韓趁機於黃海或 DMZ 發起第二戰場牽制。',
            usStatus: '白宮與 INDOPACOM 下達最高戰備命令，B-1B 轟炸機掛載 LRASM 進駐關島與前進基地待命。',
            chinaMoves: '第一梯隊兩棲旅登船完畢，海警強制扣押赴臺商船，同步啟動 GPS 區域欺騙與 AIGC 深偽認知戰。',
            tippingPoint: '進入 BLACK 臨界前最後 72 小時，所有五領域預警同步收斂！'
        },
        {
            timeCode: 'T+0', phaseName: '飽和飛彈第一擊與紅灘跨海登陸 (Execution)',
            summary: '凌晨發動 PHL-191 遠火、DF-16 短程、DF-17 高超音速與 CJ-10 巡弋飛彈飽和齊射打擊雷達、跑道與防空陣地；075/071 兩棲艦與民用滾裝船團趁氣象窗口渡海撲向紅灘。',
            taiwanStatus: '樂山雷達提供早期預警，愛國者 PAC-3／天弓三型執行 Shoot-Look-Shoot (2攔1) 逐枚反導；海鋒大隊、快奇 USV、水雷區與海鯤潛艦全力獵殺登陸船團！',
            japanStatus: '若紅軍動用 DF-26 打擊沖繩嘉手納基地，立即觸發《日美安保條約》第 5 條，日本解除 ROE 限制全面投入聯防！',
            koreaStatus: '全面壓制北韓飛彈與無人機挑釁，維持東北亞空中走廊與後勤安全。',
            usStatus: '美軍 AI／聯軍投入維吉尼亞級 SSN（Mk-48 + Tomahawk）、神盾 BMD 與 B-1B 遠程齊射 LRASM，重創紅方兩棲投送命脈。',
            chinaMoves: '以 DF-21D / DF-26B 反艦彈道飛彈企圖將美軍 CVN 航艦拒止於第一島鏈外，並以 055 大驅開道掃雷。',
            tippingPoint: '首日機場跑道存活率、VLS 反導彈庫消耗速度與紅軍能否在斷補前奪取深水港。'
        },
        {
            timeCode: 'T+7d', phaseName: '兩棲投送斷鏈與全球半導體／金融震撼',
            summary: '激戰一週後，美軍初期 LRASM 庫存與雙方艦艇 VLS 彈庫面臨返港重裝考驗；若紅方兩棲艦團遭重創且無法奪下完好深水港，登島部隊將迅速斷糧缺彈。',
            taiwanStatus: '全社會防衛韌性與微電網維持民生基本運作，雄二E 與 HIMARS 壓制紅方前沿集結港（同時謹慎控管打擊內陸 61 基地之核升級風險）。',
            japanStatus: '日本港口與沖繩成為西太平洋神盾艦 VLS 重裝與空軍 Sortie 出擊之關鍵樞紐。',
            koreaStatus: '穩固半島戰線，配合印太同盟應對全球半導體與航運供應鏈劇烈衝擊。',
            usStatus: '持續自第二島鏈分波增援核潛艦與轟炸機，以水下與遠程防區外優勢切斷海峽補給線。',
            chinaMoves: '面對艦艇重大戰損、能源進口受阻與國際 SWIFT／科技聯手制裁，陷入長期消耗兩難。',
            tippingPoint: 'CSIS 兵推勝負核心：沒有完好港口＋兩棲船團斷鏈，登島攻勢將於數週內衰竭。'
        },
        {
            timeCode: 'T+30d', phaseName: '戰略消耗停滯、核風險控管與外交降溫',
            summary: '紅方速戰迫降與跨海奪港均未達成，全球因先進半導體 (2nm/3nm) 中斷與海運停擺面臨兆美元級衝擊，各方在嚴控核升級紅線下轉入高強度對峙與外交談判。',
            taiwanStatus: '國家指揮當局與臺北核心存活，成功守住自主地位，進入戰後重建與長期威懾體系。',
            japanStatus: '美日同盟與西南諸島防線全面常態化武裝整合。',
            koreaStatus: '成功遏止半島全面開戰，印太安全網路深化為多邊網格化聯防架構。',
            usStatus: '守住第一島鏈戰略支點，同時緊急擴產遠程反艦與反導彈藥產能。',
            chinaMoves: '軍事與經濟代價遠超預期，轉向停火談判與內部穩定優先。',
            tippingPoint: '紅方既成事實失敗，第一島鏈與全球供應鏈格局永久重組。'
        }
    ],

    // 專題研究、劇本與俄烏前奏×臺海雙軸預警模型圖書館 (31 份精選核心報告)
    researchLibrary: [
        {
            "id": "doc-20270102-master",
            "title": "2027-01-02 全面情報分析總報（FSIAS v4.0）",
            "titleEn": "Full-Spectrum Intelligence Analysis Master Brief · 2027-01-02",
            "category": "research",
            "categoryName": "全面總報",
            "filePath": "專題研究/2027-01-02全面情報分析總報.md",
            "wordCount": "六戰區 × 三組 ACH",
            "updateNote": "2027-01-02 最新總報：整合中東真約行動與 IRGC 禁航威脅、美古情報信函、俄烏停火、四態雙軸覆蓋率與 ACH 假說結論。",
            "admiralty": "B2",
            "level": "中",
            "confidence": "中",
            "summary": "彙整截至 2027-01-02 之全球六大戰區態勢、跨戰區因果傳導圖、三組 ACH 反證檢核與未來 30 日未決項升／降級觸發條件。",
            "tags": [
                "2027-01-02",
                "FSIAS",
                "ACH",
                "Admiralty",
                "伊朗",
                "荷姆茲",
                "古巴",
                "臺海",
                "全面總報"
            ],
            "highlights": [
                "中東美以對伊朗聯合打擊與 IRGC 油輪禁令推升東亞能源到貨警戒",
                "ACH 反證檢核支持「各自行動、效果疊加」，反駁「多國事前約定共同策動」",
                "四態雙軸預警將未覆蓋之內陸動員項目如實標註為未知待核 (unknown)"
            ]
        },
        {
            "id": "doc-unmanned-cooperation",
            "title": "中國 AI 與空中、水下無人系統跨國合作評估",
            "titleEn": "Cross-border unmanned systems cooperation",
            "category": "research",
            "categoryName": "專題研究",
            "filePath": "專題研究/2027-01-02中國AI與空中水下無人系統跨國合作評估.md",
            "wordCount": "四國比較",
            "summary": "核對俄羅斯、伊朗、巴基斯坦與古巴的空中、水下無人系統及設施合作證據。",
            "tags": [
                "中國",
                "俄羅斯",
                "伊朗",
                "巴基斯坦",
                "古巴",
                "AI",
                "無人機",
                "水下"
            ],
            "highlights": [
                "俄方無人機生產涉及中國企業，美方提出制裁指控",
                "巴海軍使用中國空中無人機並自述研發水下載具",
                "四國共同試驗及資料回饋尚未證實"
            ]
        },
        {
            "id": "doc-20270102",
            "title": "2027-01-02 全球局勢與跨戰區更新",
            "titleEn": "Global update | 2 January 2027",
            "category": "research",
            "categoryName": "全球局勢",
            "filePath": "專題研究/2027-01-02全球局勢與跨戰區更新.md",
            "wordCount": "五個主題",
            "summary": "美以恢復對伊朗打擊，美方情報評估中古無人機合作，俄烏相互指控違反停火，臺海通報持續。",
            "tags": [
                "2027",
                "伊朗",
                "美國",
                "以色列",
                "古巴",
                "中國",
                "俄烏",
                "臺海"
            ],
            "highlights": [
                "中東衝突升高，航運影響待核",
                "美方情報稱中古合作，未提供迫近攻擊證據",
                "俄烏相互指控違反停火"
            ]
        },
        {
            "id": "history-1900",
            "title": "1900–2027 戰役、條約與政治變遷",
            "titleEn": "Historical Atlas | 1900–2027",
            "category": "research",
            "categoryName": "歷史研究",
            "filePath": "專題研究/1900-2027戰役條約與政治變遷.md",
            "wordCount": "13 個年代｜7 表",
            "summary": "按年代對照戰役、條約條款、同盟變動與政體轉變，附 13 份完整脈絡分冊及七表離線檢索。",
            "tags": [
                "歷史",
                "戰役",
                "條約",
                "合約",
                "協定",
                "政治",
                "同盟",
                "和平",
                "1900",
                "2027"
            ],
            "highlights": [
                "4,601 筆戰役、128 筆關鍵補編與 13 份脈絡分冊",
                "橫向比較同盟觸發門檻、政體轉折與 10 筆標年異常"
            ]
        },
        {
            "id": "wartime-linkage",
            "title": "臺海開戰後的跨戰區連動與牽制評估",
            "titleEn": "Cross-theater spillover after conflict begins",
            "filePath": "專題研究/2027-01-01臺海開戰後的跨戰區連動與牽制評估.md",
            "wordCount": "四種情境",
            "category": "research",
            "categoryName": "戰時連動",
            "summary": "臺海若開戰，較可能出現的是各國依自身利益行動，效果相互疊加。半島危機對韓國的約束最直接，俄朝共同牽制日本及古巴實質排擠美國印太支援的證據較弱。",
            "tags": [
                "2027",
                "俄朝",
                "北韓",
                "日本",
                "韓國",
                "美國",
                "古巴",
                "中國",
                "跨戰區牽制"
            ],
            "highlights": [
                "僅臺海開戰｜未證實額外牽制",
                "朝鮮半島危機同步升高｜韓國高、日本中，俄朝協調未定",
                "加勒比海危機同步升高｜政治分心中，實質排擠證據弱",
                "兩區危機同時升高｜多區協調壓力高，共同策動未定"
            ]
        },
        {
            "id": "risk-global",
            "title": "全球事件關聯與風險重評",
            "titleEn": "Regional risk review · 2027-01-01",
            "category": "research",
            "categoryName": "跨區風險",
            "filePath": "專題研究/2027-01-01全球事件關聯與風險重評.md",
            "wordCount": "風險評估",
            "tags": [
                "2027",
                "跨區風險",
                "跨區連鎖中斷"
            ],
            "summary": "加勒比海已發生直接衝突，跨區影響目前以外交與政策表態最明確。未找到足以調高臺海雙軸燈號的新增證據。",
            "highlights": [
                "美軍空襲哈瓦那後，古巴要求安理會開會，中俄支持。北韓公開引用事件為擴核辯護。這三筆紀錄源於同一事件，評估時只計一次衝擊。",
                "朝俄新年表態與美古空襲相距數日，但既有雙邊合作已能解釋表態。缺乏共同決策或調度紀錄，不能判定為協同行動。"
            ],
            "risk": "跨區連鎖中斷",
            "level": "中",
            "confidence": "中"
        },
        {
            "id": "risk-resources",
            "title": "美國多區域政策與資源分配",
            "titleEn": "Regional risk review · 2027-01-01",
            "category": "research",
            "categoryName": "跨區風險",
            "filePath": "專題研究/2027-01-01美國多區域政策與資源分配.md",
            "wordCount": "風險評估",
            "tags": [
                "2027",
                "跨區風險",
                "跨區資源排擠"
            ],
            "summary": "美國同時處理加勒比海、歐洲與印太事務。公開資料能確認並行承諾，尚難量化交付排擠。",
            "highlights": [
                "美軍對古巴採取軍事行動，美國同時完成豪豬法案立法。俄烏僅議定分段停火。三者分別涉及行動、審查程序和外交安排，不能用事件件數代替資源使用量。",
                "就臺灣而言，縮短審查期可能減少行政等待，但生產、運輸與驗收各有期程。日韓本國預算與採購進度也會影響區域供應，交貨延遲須先排除個別合約問題。"
            ],
            "risk": "跨區資源排擠",
            "level": "中",
            "confidence": "低"
        },
        {
            "id": "risk-partners",
            "title": "中國、俄羅斯、北韓、伊朗與古巴合作辨析",
            "titleEn": "Regional risk review · 2027-01-01",
            "category": "research",
            "categoryName": "跨區風險",
            "filePath": "專題研究/2027-01-01中國、俄羅斯、北韓、伊朗與古巴合作辨析.md",
            "wordCount": "風險評估",
            "tags": [
                "2027",
                "跨區風險",
                "政治對立擴大"
            ],
            "summary": "中俄在安理會協調、朝俄重申支持、中古有民生援助。這些證據支持逐對分析，無法證明五國聯合行動。",
            "highlights": [
                "中俄支持古巴要求召開會議，屬外交協調。中國對古巴的糧食和電力援助早於空襲。北韓對俄方的承諾與對美方的核政策說法是兩項不同聲明。",
                "伊朗在古巴議題的安理會會議發言，不代表共同決策。缺乏五方協議及共同執行紀錄。韓國對古巴事件則主張和平處理，與北韓反應有別。"
            ],
            "risk": "政治對立擴大",
            "level": "中",
            "confidence": "中"
        },
        {
            "id": "risk-seas",
            "title": "東海、臺海與南海的區域安全",
            "titleEn": "Regional risk review · 2027-01-01",
            "category": "research",
            "categoryName": "跨區風險",
            "filePath": "專題研究/2027-01-01東海、臺海與南海的區域安全.md",
            "wordCount": "風險評估",
            "tags": [
                "2027",
                "跨區風險",
                "海上誤判與摩擦"
            ],
            "summary": "三處海域均有活動通報。各方統計範圍與期間不同，無法由數量推出聯合封鎖。",
            "highlights": [
                "日本在 12 月 28 日通報中國軍艦與海警船航行。菲方在 12 月 22 至 28 日記錄 13 艘。臺灣三個連續觀測日共艦分別為 5、7、5 艘，沒有單向增加。",
                "日本使用航行事件、菲方採週報、臺灣採每日通報。重複計算同一艦艇會誇大變化。臺灣關注航線是否受限，日本關注東海通行，韓國則須另查實際到港與轉運延誤。"
            ],
            "risk": "海上誤判與摩擦",
            "level": "中",
            "confidence": "中"
        },
        {
            "id": "risk-americas",
            "title": "拉丁美洲與加勒比海危機",
            "titleEn": "Regional risk review · 2027-01-01",
            "category": "research",
            "categoryName": "跨區風險",
            "filePath": "專題研究/2027-01-01拉丁美洲與加勒比海危機.md",
            "wordCount": "風險評估",
            "tags": [
                "2027",
                "跨區風險",
                "美古外交與民生中斷"
            ],
            "summary": "美古斷交及既有能源短缺已直接影響當地。外交接觸可能緩和局勢，目前無從認定正式復交。",
            "highlights": [
                "委內瑞拉事件是區域背景。中國在年初核准援助，5 月交付大米，8 月交付太陽能設備首批物資。11 月美方制裁涉及中國企業，12 月才發生空襲。",
                "時間順序排除將上述民援解讀為空襲後軍援。網傳軍機影片早已流傳，不能單靠影像確認軍援。評估民生須比較空襲前後供電、糧食配送與醫藥可得性。"
            ],
            "risk": "美古外交與民生中斷",
            "level": "高",
            "confidence": "高"
        },
        {
            "id": "risk-energy",
            "title": "中東能源與全球海運安全",
            "titleEn": "Regional risk review · 2027-01-01",
            "category": "research",
            "categoryName": "跨區風險",
            "filePath": "專題研究/2027-01-01中東能源與全球海運安全.md",
            "wordCount": "風險評估",
            "tags": [
                "2027",
                "跨區風險",
                "東亞能源到貨延誤"
            ],
            "summary": "海灣航運受阻會影響亞洲進口，但替代路線可緩衝。尚無足夠資料確認臺日韓同步短缺。",
            "highlights": [
                "美國能源資訊署估計，2025 年上半年通過荷莫茲海峽的原油與凝析油有 89% 運往亞洲。這是航線貨流去向，不能解讀為亞洲進口有 89% 經過該海峽。",
                "聯合國簡報指出出口量已有恢復，但仍有船員受困。黎巴嫩維和任務結束是另一項區域變化，不能直接當成海峽關閉訊號。臺日韓應分別比較進口來源、到港實績與替代運輸成本。"
            ],
            "risk": "東亞能源到貨延誤",
            "level": "中",
            "confidence": "中"
        },
        {
            "id": "risk-trade",
            "title": "半導體、稀土與金融制裁的連鎖影響",
            "titleEn": "Regional risk review · 2027-01-01",
            "category": "research",
            "categoryName": "跨區風險",
            "filePath": "專題研究/2027-01-01半導體、稀土與金融制裁的連鎖影響.md",
            "wordCount": "風險評估",
            "tags": [
                "2027",
                "跨區風險",
                "科技供應與付款受阻"
            ],
            "summary": "美中政策限制涉及不同產品及交易對象。現有資料支持提高合規查核優先度，無法推定全面斷供。",
            "highlights": [
                "美方限制中國相關車輛、推進先進晶片出口管制，另就古巴相關交易列名企業。核對時要分開記錄適用產品、交易對象、法規生效日及許可決定。",
                "臺灣晶圓代工、日本設備及韓國記憶體可能受同一訂單變更影響。避免把同一筆訂單損失計三次。稀土磁材可能因原料、認證或付款延誤，未有證據證實本期因晶片法案而新增禁運。"
            ],
            "risk": "科技供應與付款受阻",
            "level": "中",
            "confidence": "中"
        },
        {
            "id": "doc-20270101",
            "title": "2027-01-01 各國情勢與關係",
            "titleEn": "Regional relations | January 2027",
            "category": "research",
            "categoryName": "各國關係",
            "filePath": "專題研究/2027-01-01各國情勢與關係.md",
            "wordCount": "21 個主題",
            "summary": "臺美豪豬法案完成立法，菲方公布南海觀測，朝俄重申合作。涵蓋美古空襲、中國援古與安理會反應，並補齊臺海連續三日通報。",
            "tags": [
                "2027",
                "臺灣與中國",
                "美國與中國",
                "日本與中國",
                "韓國與美國",
                "美國與古巴",
                "中國與古巴",
                "北韓與美國",
                "俄羅斯與烏克蘭",
                "臺灣與美國",
                "菲律賓與中國",
                "澳日菲美合作",
                "北韓與俄羅斯",
                "美國與委內瑞拉",
                "美中與古巴制裁",
                "古巴與安理會",
                "韓國與古巴",
                "黎巴嫩與聯合國",
                "中東航運與能源",
                "美國與日本",
                "臺馬海纜",
                "自律武器與聯合國"
            ],
            "highlights": [
                "臺海三日共艦通報依序為 5、7、5 艘",
                "美古危機延伸至安理會，區分民生援助與軍援傳言",
                "追蹤先進晶片出口管制、海纜修復與聯合國決議"
            ]
        },
        {
            "id": "doc-us-cuba",
            "title": "美國與古巴危機｜中國援古、哈瓦那空襲與斷交",
            "titleEn": "United States and Cuba | January 2027",
            "category": "research",
            "categoryName": "專題研究",
            "filePath": "專題研究/2027-01-01美國與古巴危機.md",
            "wordCount": "事件時間線",
            "summary": "美軍於 12 月 28 日空襲哈瓦那海軍造船廠。古巴宣布與美國斷交，12 月 31 日仍表示有對話可能。中國於 2026 年 1 月核准援古 8,000 萬美元緊急資金及 6 萬噸大米。",
            "tags": [
                "美國",
                "古巴",
                "哈瓦那",
                "墨西哥",
                "北韓",
                "2027-01-01"
            ],
            "highlights": [
                "中國援助古巴的糧食與太陽能設備交付早於空襲。",
                "美方稱廠內無人機可能構成威脅，美聯社指出川普未提出佐證。",
                "古巴要求美國外交人員離境，尚無正式復談的確認。",
                "墨西哥反對動武，呼籲立即停止軍事行動。"
            ]
        },
        {
            "id": "doc-space",
            "title": "太空與衛星安全｜反衛星與通信切斷",
            "titleEn": "Satellite Communications",
            "category": "research",
            "categoryName": "專題研究",
            "filePath": "專題研究/太空與衛星安全_反衛星與通信切斷.md",
            "wordCount": "8081 字元",
            "summary": "評估臺灣通信備援時，僅納入已有服務授權、可用終端及切換測試紀錄的容量。歐洲計畫進度供比較，無法據此推定臺灣已取得服務。",
            "tags": [
                "太空",
                "衛星服務的可用性",
                "2027-01-01"
            ],
            "highlights": [
                "歐洲太空總署說明其在 IRIS² 計畫中負責監督星系開發、資格驗證與在軌驗證。"
            ]
        },
        {
            "id": "doc-semi",
            "title": "半導體供應鏈安全｜製程中斷的全球影響",
            "titleEn": "Semiconductor Supply Chains",
            "category": "research",
            "categoryName": "專題研究",
            "filePath": "專題研究/半導體供應鏈安全_製程中斷全球影響.md",
            "wordCount": "8061 字元",
            "summary": "營收受產品組合與價格影響。估算中斷損失時，應分列在製品報廢、延後出貨與替代產能認證，不能將單月營收除以天數視為每日永久損失。",
            "tags": [
                "半導體",
                "營收與供應中斷風險",
                "2027-01-01"
            ],
            "highlights": [
                "台積電 2026 年 11 月合併營收為新臺幣 5,619.07 億元，年增 63.5%。截至元旦，月報表尚未列出 12 月數字。"
            ]
        },
        {
            id: 'doc-2026-update',
            updateNote: '年度數據的適用範圍',
            title: '2026 年度亞太與全球軍力情勢總更新報告',
            titleEn: '2026 Annual Force & Geopolitical Update (2026-12)',
            category: 'research', categoryName: '2026 情勢更新',
            filePath: '專題研究/2026年度亞太與全球軍力情勢總更新報告.md',
            wordCount: '3,800 字',
            summary: '彙整 2025–2026 DoD CMPR / CRS、臺灣 NT$7,800 億特別預算、日本 JJOC、韓國 KF-21、北韓派兵庫斯克、烏俄累計傷亡逾 169 萬、南海與 LEO 星座最新實況。',
            tags: ['2026 Q4', 'DoD CMPR', '332艦', 'NT$7800億', 'JJOC', 'KF-21'],
            highlights: [
                'PLA FY26 官方預算 $281B、海軍 332 艦、核彈頭低 600+、彈道飛彈 ~2,750 枚與 DF-27',
                '臺灣 66 架 F-16V 全配 Viper Shield、海鯤號 SS-711 海試與海纜法制升級',
                '日本 GDP 2% 與 JJOC 啟用；韓國 KF-21 2026/03 量產下線交付',
                '烏俄 2026 Q4：光纖 FPV 主宰戰場、俄累計傷亡 169 萬+、北韓派兵庫斯克 1.1–1.5 萬+'
            ]
        },
        {
            id: 'doc-tw-72h-dash',
            updateNote: '連續三日海空通報',
            title: '【雙軸預警總表】臺海 72 小時 Immediate Warning Dashboard (Report C)',
            titleEn: 'Taiwan Strait 72h Dual-Axis Immediate Warning Dashboard',
            category: 'prelude', categoryName: '預警模型',
            filePath: '烏俄戰爭/12-Taiwan-Strait-72h-Immediate-Warning-Dashboard.md',
            wordCount: '18,500 字',
            summary: '合併 Axis A（海上隔離／檢疫封鎖）與 Axis B（全面兩棲登陸）之雙軸即時預警儀表板，定義 GREEN/YELLOW/ORANGE/RED/BLACK 五色門檻與 T-30d 至 T0 時間軸。',
            tags: ['雙軸預警', 'Axis A隔離', 'Axis B登陸', '72小時臨戰', 'Report C'],
            highlights: [
                '精準區分「海上行政隔離」與「全面跨海登陸」兩條不同升級路徑',
                '現況基準判定：Axis A ORANGE、Axis B ORANGE-LOW (能力高／動員低)',
                '建立 Capability → Mobilization → Forward Deployment → Tactical Posture → Execution 五階檢核'
            ]
        },
        {
            id: 'doc-tw-c1-c32',
            updateNote: '跨戰區指標如何編碼',
            title: '臺海現況 × 俄烏戰前預警模型映射分析 (C1–C32)',
            titleEn: 'Taiwan Strait C1–C32 Mapping against Russia-Ukraine Prelude',
            category: 'prelude', categoryName: '預警模型',
            filePath: '烏俄戰爭/09-Taiwan-Strait-C1-C32-Mapping-2026-08-10.md',
            wordCount: '16,200 字',
            summary: '以公開 OSINT 與國防部每日動態逐項映射俄烏 2014–2022 戰前預警矩陣，釐清臺海為何目前處於 ORANGE 而非 RED/BLACK。',
            tags: ['C1-C32映射', '俄烏對照', 'OSINT', 'ORANGE判定'],
            highlights: [
                '剖析 2026 上半年空中壓力下降但海上／海警公務船執法壓力顯著上升之轉向',
                '明確列出跨入 RED 不可或缺的實體動員證據（血庫、野戰醫院、Camp→Combat Formation）'
            ]
        },
        {
            id: 'doc-axis-a',
            updateNote: '海上活動與商船通行',
            title: 'Axis A：臺海海上隔離／檢疫／局部封鎖預警模型',
            titleEn: 'Taiwan Strait Maritime Quarantine & Blockade Warning Model',
            category: 'prelude', categoryName: '預警模型',
            filePath: '烏俄戰爭/10-Taiwan-Strait-Maritime-Quarantine-Blockade-Warning-Model.md',
            wordCount: '15,400 字',
            summary: '專門拆解中國以海警法、海事交通管制、赴臺船舶申報與強制登臨檢查實施非熱戰「隔離／檢疫」之完整預警指標與翻轉門檻。',
            tags: ['Axis A', '海上隔離', '海警法', '商船登檢', 'LNG脆弱性'],
            highlights: [
                '界定口頭詢查 vs 強制停船扣押 vs PLAN 武力掩護之升級紅線',
                '評估航運戰爭險停保與臺灣 LNG 安全存量消耗速度'
            ]
        },
        {
            id: 'doc-axis-b',
            updateNote: '登陸預警的證據限制',
            title: 'Axis B：臺海全面兩棲登陸預警模型',
            titleEn: 'Taiwan Strait Amphibious Invasion Warning Model',
            category: 'prelude', categoryName: '預警模型',
            filePath: '烏俄戰爭/11-Taiwan-Strait-Amphibious-Invasion-Warning-Model.md',
            wordCount: '17,800 字',
            summary: '建構跨海兩棲登陸不可或缺之民用 Ro-Ro 徵用、港口集結、浮動棧橋、火箭軍戰時分散與醫療血庫前移之硬指標監測框架。',
            tags: ['Axis B', '兩棲登陸', '民用Ro-Ro', '浮動棧橋', '醫療血庫'],
            highlights: [
                '區分例行演訓與真正大規模渡海裝船之物理不可偽裝特徵',
                '對應 v3.0 兵推中的紅灘限制、氣象海象窗口與兩棲投送閘門'
            ]
        },
        {
            id: 'doc-ru-f1-f72',
            updateNote: '戰前矩陣的時間邊界',
            title: '俄烏戰前總合預警矩陣 (F1–F72 跨八年實證)',
            titleEn: 'Russia-Ukraine Prelude Consolidated Warning Matrix (F1–F72)',
            category: 'prelude', categoryName: '預警模型',
            filePath: '烏俄戰爭/08-Russia-Ukraine-War-Prelude-Consolidated-Warning-Matrix-F1-F72.md',
            wordCount: '19,000 字',
            summary: '回溯 2014–2022 俄烏戰爭前奏七階段，歸納 72 項戰前軍事、後勤、醫療、法律、網攻 Wiper 與太空通訊攻擊之實證預警矩陣。',
            tags: ['俄烏戰爭前奏', 'F1-F72', 'Viasat網攻', '撤僑警示'],
            highlights: [
                '完整還原 2021 春季集結、2022/01 醫療血庫前移至 2/24 開戰前 72 小時徵候',
                '成為臺海雙軸預警模型與 36 項儀表板權重校準之實證基石'
            ]
        },
        {
            id: 'doc-csis',
            updateNote: '登陸與封鎖研究的差別',
            title: 'CSIS 兵推分析：下一場戰爭的第一戰 (2026 臺海登陸推演)',
            titleEn: 'The First Battle of the Next War (CSIS 2023)',
            category: 'research', categoryName: '專題研究',
            filePath: '專題研究/CSIS兵推分析_下一場戰爭的第一戰_2026臺海登陸推演.md',
            wordCount: '4,200 字',
            summary: '整理 CSIS 24 場公開兵推量化結果、基準／悲觀／獨自防衛／Ragnarok 戰損對比，並直接轉化為本平臺 v3.0 兵推的數學與後勤規則。',
            tags: ['CSIS兵推', 'LRASM', 'HAS洞庫', '駐日基地', '兩棲戰損'],
            highlights: [
                '基準情境中軍平均損失 138 艘主力艦，美日合計損失 382 架戰機與 43 艘艦艇',
                '90% 美日臺戰機損失發生在地面（缺乏強化機堡 HAS）',
                '美軍首週即耗盡全球 ~450 枚 LRASM，驗證防區外彈藥與港口控制權為勝負關鍵'
            ]
        },
        {
            id: 'doc-prewar',
            updateNote: '通信異常的歸因',
            title: '【前導戰爭】正式開戰前破壞干擾威脅與藍方預警兵推 (完整總版)',
            titleEn: 'Taiwan Pre-War Sabotage & Gray-Zone Operations',
            category: 'scenario', categoryName: '情境劇本',
            filePath: '臺灣/前導戰爭/臺灣前導戰爭_正式開戰前破壞干擾威脅與藍方預警兵推_完整總版.md',
            wordCount: '50,850 字',
            summary: '全盤剖析正式開戰前紅方發動之政治、網路、電磁、供應鏈與社會秩序破壞干擾，以及戰前最後 72 小時複合預警與兵推裁決規則。',
            tags: ['前導戰爭', '戰前72小時', '電磁資安', '受限附件'],
            highlights: [
                '前導戰爭四階段與每 6 小時情勢追蹤表',
                '第八卷兵推 Inject 事件注入與裁判組裁決規則'
            ]
        },
        {
            id: 'doc-48hr',
            updateNote: '48 小時內如何驗證封鎖假設',
            title: '情境劇本：臺海危機 48 小時全面封鎖極端想定',
            titleEn: 'Taiwan Strait 48-Hour Rapid Blockade Scenario',
            category: 'scenario', categoryName: '情境劇本',
            filePath: '臺灣/情境劇本_48小時全面封鎖極端想定.md',
            wordCount: '14,900 字',
            summary: '探討極短預警 (<12h) 下演習轉戰備實施 48 小時全面封鎖與飛彈／資安打擊，驗證 NCA 存活與受限附件 A–E 切換。',
            tags: ['48小時想定', '極限封鎖', '冷啟動', 'C4ISR韌性'],
            highlights: [
                '海空禁航區與電磁脈衝／斷纜攻勢先導',
                '驗證 48 小時抗政治迫降與全社會韌性底線'
            ]
        },
        {
            id: 'doc-2028',
            updateNote: '跨年度能力假設',
            title: '情境劇本：2028–2029 後續情境演變',
            titleEn: '2028–2029 Extended Scenario Evolution',
            category: 'scenario', categoryName: '情境劇本',
            filePath: '臺灣/情境劇本_2028-2029後續情境演變.md',
            wordCount: '17,700 字',
            summary: '推演 2027 基準節點後之長期區域演變、福建號成軍後多航艦施壓與印太網格化安全重組。',
            tags: ['2028-2029', '福建號', '長期對峙', '戰略重組'],
            highlights: [
                '多航艦封鎖想定與第一島鏈長期耗損對抗',
                '全社會防衛韌性在持久灰帶戰中的表現'
            ]
        },
        {
            id: 'doc-scs',
            updateNote: '南海外交協調與危機反應',
            title: '情境劇本：南海島礁衝突與印太聯動',
            titleEn: 'South China Sea Conflict & Indo-Pacific Spillover',
            category: 'scenario', categoryName: '情境劇本',
            filePath: '專題研究/情境劇本_南海島礁衝突與印太聯動.md',
            wordCount: '13,500 字',
            summary: '評估仁愛礁與黃岩島爭端觸發美菲 MDT，並向臺海與巴士海峽航道外溢之雙線危機情境。',
            tags: ['南海爭端', '美菲MDT', '黃岩島', '雙線危機'],
            highlights: [
                '海警水砲衝突升級與 MDT 第 4/5 條觸發研判',
                '南海主航道遭封鎖對全球 30% 海運貿易之衝擊'
            ]
        },
        {
            id: 'doc-econ',
            updateNote: '原料交付和付款限制分開測試',
            title: '情境劇本：稀土半導體封鎖與金融戰',
            titleEn: 'Rare Earth & Semiconductor Blockade',
            category: 'scenario', categoryName: '情境劇本',
            filePath: '專題研究/情境劇本_稀土半導體封鎖與金融戰.md',
            wordCount: '11,900 字',
            summary: '分析非熱戰下稀土／鎵鍺管制、SWIFT 制裁與離岸資產凍結之極限經濟戰攻防。',
            tags: ['經濟戰', '稀土管制', 'SWIFT制裁', '去稀土研發'],
            highlights: [
                '關鍵軍工礦產出口管制與反制工具箱',
                '全球供應鏈解耦與兆美元級經濟代價評估'
            ]
        },
        {
            id: 'doc-ai',
            updateNote: '人員能否覆核系統決定',
            title: '專題研究：AI 與自律武器戰爭（無人機／USV 攻防）',
            titleEn: 'AI & Autonomous Weapons Warfare',
            category: 'research', categoryName: '專題研究',
            filePath: '專題研究/AI與自律武器戰爭_紅藍方攻防分析.md',
            wordCount: '15,100 字',
            summary: '深入探討光纖 FPV、無人艇蜂群 (USV)、AI-DSS 決策輔助、深偽認知戰與反蜂群防禦架構。',
            tags: ['AI戰爭', 'FPV無人機', 'USV無人艇', '深偽認知戰'],
            highlights: [
                '整合 2026 烏俄光纖 FPV 與黑海無人艇實戰啟示',
                'LAWS 三層級與反無人機蜂群電子防禦體系'
            ]
        },
        {
            id: 'doc-cable',
            updateNote: '海纜維修與服務復原',
            title: '專題研究：海底電纜與通信安全（法制與星鏈備援）',
            titleEn: 'Submarine Cable & Communication Security',
            category: 'research', categoryName: '專題研究',
            filePath: '專題研究/海底電纜與通信安全_脆弱性與備援分析.md',
            wordCount: '15,600 字',
            summary: '解析臺灣 14 條國際海纜登陸站風險、2026 海纜法制升級與 LEO/MEO 衛星備援容量規劃。',
            tags: ['海底電纜', 'LEO衛星', '受限附件E', '2026修法'],
            highlights: [
                '頭城、枋山、淡水登陸站防護與修復船受阻情境',
                '受限附件 E 衛星頻寬與微波備援分層架構'
            ]
        },
        {
            id: 'doc-semi-space-joint',
            updateNote: '聯合推演的共同起點',
            title: '四國聯合兵棋統合報告（臺日韓美 T-90 ~ T+30）',
            titleEn: 'Four-Nation Joint Wargame Integration Report',
            category: 'joint', categoryName: '聯合兵棋',
            filePath: '四國聯合兵棋統合報告.md',
            wordCount: '22,200 字',
            summary: '跨國整合臺日韓美四國模組，針對紅方多線施壓實施 T-90 至 T+30 聯合兵推、半導體矽盾衝擊與太空反衛星聯防評估。',
            tags: ['四國聯合兵棋', '美日安保', 'TSMC 2nm', '網格化同盟'],
            highlights: [
                '四國戰略定位與紅方多線牽制（臺海＋東海＋半島＋南海）',
                '同盟條約觸發門檻、關鍵翻轉點與政策建議'
            ]
        }
    ],

    // 互動式戰略決策樹模擬器 (6 大核心想定 — 新增 2027 多戰區同步危機)
    wargameDecisionTrees: [
        {
            id: 'dt-2027-multitheater',
            title: '🆕 想定零 (2027-01最新)：多戰區同步危機（中東禁航 × 加勒比海分心 × 臺海灰帶）',
            description: '對齊 2027-01-02 真實跨戰區態勢！美以對伊朗衝突引發海灣油運警戒、美古斷交與俄烏停火脆弱之際，臺海出現海警擴大巡查與離島海纜異常。你必須在情報不完全（高未知態）下做出精準的能源、外交與預警決策，避免誤判升級或準備不足！',
            initialState: { resilience: 84, allianceSupport: 48, spilloverRisk: 38, panicLevel: 24 },
            startNodeId: 'node-27-1'
        },
        {
            id: 'dt-2026-salvo',
            title: '⭐ 想定一 (2026最新)：飽和飛彈第一擊、紅灘布雷與日本 ROE 抉擇',
            description: '對應 v3.0 實戰兵推核心難題！你擔任國軍聯合作戰指揮官：面對火箭軍 DF-16/DF-17 飽和齊射、海纜切斷與兩棲滾裝船逼近，必須精準管理愛國者／天弓攔截彈庫、佳山洞庫出擊循環、水雷封鎖與打擊大陸內陸的核升級紅線。',
            initialState: { resilience: 82, allianceSupport: 35, spilloverRisk: 25, panicLevel: 20 },
            startNodeId: 'node-26-1'
        },
        {
            id: 'dt-prewar',
            title: '想定二：臺灣前導戰爭（雙軸預警 72 小時臨戰處置）',
            description: '你擔任國安與預警協調指揮官。紅方同時推進 Axis A（海警強制登檢）與 Axis B（網攻 Wiper、斷纜與滾裝船集結）。你必須在最後 72 小時正確切換受限附件處方。',
            initialState: { resilience: 85, allianceSupport: 25, spilloverRisk: 15, panicLevel: 20 },
            startNodeId: 'node-pre-1'
        },
        {
            id: 'dt-48hr',
            title: '想定三：臺海 48 小時極端封鎖與突襲應變',
            description: '紅方在極短預警 (<12h) 下發動 48 小時海空全面封鎖與資安／飛彈飽和打擊，考驗國家指揮當局 (NCA) 存活與全社會韌性。',
            initialState: { resilience: 80, allianceSupport: 20, spilloverRisk: 15, panicLevel: 25 },
            startNodeId: 'node-1'
        },
        {
            id: 'dt-scs',
            title: '想定四：南海島礁衝突外溢與印太雙線危機',
            description: '中菲於仁愛礁／黃岩島爆發準軍事衝突並觸發美菲 MDT，紅方隨即於臺海實施戰略牽制與海警臨檢。',
            initialState: { resilience: 85, allianceSupport: 40, spilloverRisk: 30, panicLevel: 20 },
            startNodeId: 'node-scs-1'
        },
        {
            id: 'dt-ai',
            title: '想定五：AI 自律武器、光纖 FPV 與無人艇蜂群攻防',
            description: '紅方大規模出動無人機蜂群、AI-C2 與深偽認知戰；藍方必須運用反蜂群電子戰、USV 不對稱反制與零信任驗證守住戰場知覺。',
            initialState: { resilience: 75, allianceSupport: 30, spilloverRisk: 20, panicLevel: 35 },
            startNodeId: 'node-ai-1'
        }
    ],

    // 決策樹節點數據庫
    decisionTreeNodes: {
        // === 2026–2027 飽和飛彈與 ROE 想定 ===
        'node-26-1': {
            timeCode: 'T-6h 飽和第一擊預警 (樂山舖路爪偵獲)',
            title: '火箭軍 DF-16/17 齊射前兆與機場戰機疏散',
            content: '新竹樂山長程預警雷達與美日情報顯示，福建永安 DF-16 與閩贛 DF-17 高超音速旅已進入發射倒數！西部新竹／清泉崗基地仍有大量露天戰機，同時愛國者 PAC-3／天弓三型單營僅有 24 枚實彈。',
            choices: [
                {
                    text: 'A. 立即將西部 F-16V 轉場疏泊至花蓮佳山洞庫 (HAS)，防空網保留高層反導彈專攔指揮所與雷達，不對廉價誘餌全開火',
                    effects: { resilience: +18, allianceSupport: +12, panicLevel: -5, spilloverRisk: 0 },
                    feedback: '極具作戰素養！成功避免 CSIS 兵推「90% 戰機毀於地面」慘劇，並為後續 DF-17/26 保留關鍵 Shoot-Look-Shoot (2攔1) 反導彈庫！',
                    nextNodeId: 'node-26-2'
                },
                {
                    text: 'B. 要求西部機場全數起飛硬拚制空，並下令愛國者防空營對所有來襲目標（含遠程火箭砲）全數齊射攔截',
                    effects: { resilience: -18, allianceSupport: -5, panicLevel: +12, spilloverRisk: +5 },
                    feedback: '防空彈庫在首波 PHL-191 遠火中過早耗盡，導致第二波 DF-17 高超音速滑翔彈直接打穿西部跑道，滯空戰機返場困難！',
                    nextNodeId: 'node-26-2'
                }
            ]
        },
        'node-26-2': {
            timeCode: 'T+12h 兩棲船團與民用滾裝船逼近紅灘',
            title: '海峽東北季風短暫轉晴：林口／新竹紅灘緊急阻絕',
            content: '氣象顯示未來 24 小時海象轉為平靜窗口，075/071 兩棲艦團與徵用萬噸滾裝船正逼近海峽中線，同時紅軍發動網電壓制使海纜完整度跌破 50%。美軍 SSN 與神盾艦 AI 已於東岸馳援，但日本仍處於「有限介入 ROE」。',
            choices: [
                {
                    text: 'A. 啟動【星鏈低軌衛星備援】干擾紅方反艦彈道 ISR，同時派遣快奇 USV 蜂群＋沱江艦於林口／新竹外海急布智慧水雷，配合海鋒雄三齊射滾裝船',
                    effects: { resilience: +20, allianceSupport: +18, panicLevel: -10, spilloverRisk: +5 },
                    feedback: '不對稱海戰大勝！紅方滾裝船團誤入水雷區與 USV 伏擊重創停船，成功為美軍 B-1B (LRASM) 與 SSN 創造絕佳獵殺窗口！',
                    nextNodeId: 'node-26-3'
                },
                {
                    text: 'B. 派出大型水面艦正面衝入海峽與 055 大驅決戰，暫緩啟動低軌衛星備援',
                    effects: { resilience: -20, allianceSupport: -8, panicLevel: +15, spilloverRisk: +10 },
                    feedback: '主力水面艦暴露於岸置／艦載 YJ-21 與空中打擊下折損慘重，且指管受電戰干擾導致紅灘反擊遲緩！',
                    nextNodeId: 'node-26-3'
                }
            ]
        },
        'node-26-3': {
            timeCode: 'T+36h 源頭打擊與核升級門檻抉擇',
            title: '雄二E 巡弋飛彈旅目標指派：沿海港口 vs 內陸核常兼備 61 基地',
            content: '國軍雄二E 旅與美軍神盾艦均已完成目標裝定。情報同時鎖定：(1) 福建平潭／廈門登陸裝載港與溫州前沿機場；(2) 江西樂平深內陸核常兼備 DF-26 旅。美方緊急提醒須嚴控核升級風險。',
            choices: [
                {
                    text: 'A. 集中雄二E 與 ATACMS 精準癱瘓福建前沿機場、平潭／廈門登陸港與掃雷艦，避免打擊內陸核常兼備 61 基地',
                    effects: { resilience: +15, allianceSupport: +22, panicLevel: -10, spilloverRisk: -10 },
                    feedback: '戰略高度精準！切斷紅方兩棲裝載節點與前線空優，同時穩固華盛頓與東京的政治互信，將核升級風險牢牢鎖在門檻之下！',
                    nextNodeId: 'node-26-final'
                },
                {
                    text: 'B. 不顧盟友警告，直接齊射長程巡弋飛彈打擊江西樂平核常兼備 61 基地指揮中樞',
                    effects: { resilience: -10, allianceSupport: -25, panicLevel: +18, spilloverRisk: +40 },
                    feedback: '核危機指數瞬間飆破警戒！紅方進入最高核威懾戒備，國際盟軍因擔憂核誤判被迫施壓限制深打擊支援！',
                    nextNodeId: 'node-26-final'
                }
            ]
        },
        'node-26-final': {
            isEnd: true,
            title: '推演結束：2026–2027 飽和飛彈與全維度聯防評估',
            evaluate: function(state) {
                const totalScore = state.resilience + state.allianceSupport - state.panicLevel - Math.round(state.spilloverRisk * 0.35);
                if (totalScore >= 110) {
                    return {
                        resultTitle: '🏆 戰略拒止大勝：反導彈庫保全、登陸船團斷鏈且零核誤判',
                        rating: 'S 級指揮', color: 'var(--color-green)',
                        summary: '完美實踐佳山洞庫疏泊、逐枚反導節約、智慧水雷＋USV 不對稱獵殺與精準升級控管！建議立即點擊下方按鈕進入「v3.0 六邊形實戰兵推」親自指揮實戰！'
                    };
                } else if (totalScore >= 72) {
                    return {
                        resultTitle: '🛡️ 戰術僵持：承受高強度消耗，守住核心防線',
                        rating: 'A 級指揮', color: 'var(--color-yellow)',
                        summary: '雖在飽和飛彈與海戰中蒙受損失，但仍有效拖延紅方登陸窗口並維持美日同盟協同。'
                    };
                } else {
                    return {
                        resultTitle: '⚠️ 危機失控：防空彈庫見底或核升級壓力過高',
                        rating: 'C 級警示', color: 'var(--color-red)',
                        summary: '首波彈庫耗盡與過度升級讓戰局陷入被動。建議重新檢視「洞庫保存戰力＋不對稱水雷／反艦＋升級控管」三原則。'
                    };
                }
            }
        },

        // === 48小時想定節點 ===
        'node-1': {
            timeCode: 'T-12h 戰略預警', title: '徵候異常與演習轉戰備疑雲',
            content: '紅方東部戰區軍演突然劃設海峽中線西側多處禁航區，且海纜登陸站流量異常飆升，預警指標 M1 與 M11 亮燈。',
            choices: [
                {
                    text: 'A. 立即提升戰備，啟動【受限附件 C】零信任驗證與【受限附件 D】跨境通道防護',
                    effects: { resilience: +10, allianceSupport: +10, panicLevel: +5, spilloverRisk: 0 },
                    feedback: '決策果斷！成功在第一波資安試探前鞏固核心網路權限，美日情報機關同步提高警戒。',
                    nextNodeId: 'node-2'
                },
                {
                    text: 'B. 保持常態警戒避免引起股市動盪，持續觀望',
                    effects: { resilience: -15, allianceSupport: -5, panicLevel: 0, spilloverRisk: +5 },
                    feedback: '警覺性不足，潛伏惡意程式成功植入部分電力管理節點造成後續應變遲滯。',
                    nextNodeId: 'node-2'
                }
            ]
        },
        'node-2': {
            timeCode: 'T+0 飛彈齊射與海纜切斷', title: '首波動能與非動能打擊',
            content: '凌晨 00:15 紅方發動飛彈齊射打擊雷達與跑道，同時 14 條國際海纜有 8 條遭實體切斷，民間通訊中斷！',
            choices: [
                {
                    text: 'A. 啟動【受限附件 A】去中心化備援指揮與【受限附件 E】低軌衛星 (LEO) 緊急頻寬',
                    effects: { resilience: +15, allianceSupport: +15, panicLevel: -10, spilloverRisk: +10 },
                    feedback: '國家指揮當局存活並成功向全球播送抗戰聲明，星鏈與軍用微波接管應急通訊！',
                    nextNodeId: 'node-3'
                },
                {
                    text: 'B. 集中資源修復主指揮所主網，暫不啟用離岸衛星備援',
                    effects: { resilience: -20, allianceSupport: -15, panicLevel: +20, spilloverRisk: +10 },
                    feedback: '主網遭電磁與資安飽和干擾，命令出現 3 小時空白並引發假訊息恐慌。',
                    nextNodeId: 'node-3'
                }
            ]
        },
        'node-3': {
            timeCode: 'T+6h 海空封鎖固化', title: '海峽封鎖圈形成與美日聯防溝通',
            content: '紅方艦隊與海警於臺灣東西兩側形成封鎖圈；美軍第七艦隊與日本 JJOC 詢問藍方是否啟動聯合海空護航與情資對接。',
            choices: [
                {
                    text: 'A. 正式請求美日啟動同盟護航與情資共享，共享樂山雷達與海峽作戰數據',
                    effects: { resilience: +10, allianceSupport: +25, panicLevel: -5, spilloverRisk: +20 },
                    feedback: '同盟回應迅速！美軍 SSN／神盾與日本先島聯防啟動「重要影響事態」應變。',
                    nextNodeId: 'node-4'
                },
                {
                    text: 'B. 僅要求盟國實施經濟制裁，由國軍獨自突破海空封鎖',
                    effects: { resilience: -10, allianceSupport: -10, panicLevel: +10, spilloverRisk: -10 },
                    feedback: '獨自承受高強度封鎖消耗，LNG 能源存量快速下降。',
                    nextNodeId: 'node-4'
                }
            ]
        },
        'node-4': {
            timeCode: 'T+24h 臨界持久戰測試', title: '關鍵 CI 替代與全社會防衛',
            content: '封鎖第 24 小時主電網局部受損，紅方投放 AI 深偽影片宣稱「高層已撤離」，全社會韌性面臨極限考驗。',
            choices: [
                {
                    text: 'A. 啟動【受限附件 B】微電網與民生物資配給，透過數位簽章多管道澄清深偽謠言',
                    effects: { resilience: +20, allianceSupport: +10, panicLevel: -15, spilloverRisk: 0 },
                    feedback: '全社會韌性極佳！民心穩定並徹底瓦解紅方認知迫降攻勢。',
                    nextNodeId: 'node-final'
                },
                {
                    text: 'B. 僅依賴中央統一配給，未授權地方分區自力應變',
                    effects: { resilience: -15, allianceSupport: 0, panicLevel: +15, spilloverRisk: 0 },
                    feedback: '通訊受阻導致物流卡關，部分區域出現搶購與不安。',
                    nextNodeId: 'node-final'
                }
            ]
        },
        'node-final': {
            isEnd: true, title: '推演結束：48 小時極限想定評估報告',
            evaluate: function(state) {
                const totalScore = state.resilience + state.allianceSupport - state.panicLevel;
                if (totalScore >= 110) return { resultTitle: '🏆 卓越勝利：同盟聯防成功，紅方封鎖破局', rating: 'S 級防禦', color: 'var(--color-green)', summary: 'NCA 存活率 100%，受限附件 A–E 完美執行，紅方 48 小時速勝迫降徹底挫敗！' };
                if (totalScore >= 70) return { resultTitle: '🛡️ 戰術堅守：維持僵局，進入制裁對峙階段', rating: 'A 級防禦', color: 'var(--color-yellow)', summary: '防禦網承受首波衝擊，社會韌性尚存，國際同盟展開強烈制裁與反封鎖。' };
                return { resultTitle: '⚠️ 嚴重危機：資訊孤島與指管失能風險', rating: 'C 級警示', color: 'var(--color-red)', summary: '通訊備援過遲導致指管破綻，須檢討預警與受限附件執行順序。' };
            }
        },

        // === 南海想定節點 ===
        'node-scs-1': {
            timeCode: 'Phase 1: 南海海上衝突爆發', title: '仁愛礁／黃岩島衝突與美菲 MDT 觸發',
            content: '紅方海警對菲補給船強行登檢造成傷亡，菲方要求美軍啟動《美菲共同防衛條約 (MDT)》，紅方同步於臺海發動海空牽制。',
            choices: [
                {
                    text: 'A. 發表維護自由航行聲明，強化東沙／太平島戰備並與美菲日共享海域態勢 (MDA)',
                    effects: { resilience: +10, allianceSupport: +15, panicLevel: -5, spilloverRisk: +10 },
                    feedback: '立場明確且備戰周全！獲印太盟友肯定並鞏固巴士海峽側翼。',
                    nextNodeId: 'node-scs-2'
                },
                {
                    text: 'B. 保持沉默避免捲入三角衝突',
                    effects: { resilience: -10, allianceSupport: -15, panicLevel: +5, spilloverRisk: +15 },
                    feedback: '盟友質疑戰略決心，紅方順勢加碼海峽臨檢壓力。',
                    nextNodeId: 'node-scs-2'
                }
            ]
        },
        'node-scs-2': {
            timeCode: 'Phase 2: 印太雙線危機外溢', title: '美軍航艦進南海與臺海經濟施壓',
            content: '美軍第七艦隊進入南海護航，紅方宣布海峽東側軍事安全區並擴大稀土與經貿施壓。',
            choices: [
                {
                    text: 'A. 與美日韓啟動關鍵半導體零組件管制反制與護航協調',
                    effects: { resilience: +15, allianceSupport: +20, panicLevel: -5, spilloverRisk: +15 },
                    feedback: '精準經濟反制奏效，迫使紅方放緩雙線升級節奏。',
                    nextNodeId: 'node-scs-final'
                },
                {
                    text: 'B. 單方面退讓部分海空臨檢權利換取經貿降溫',
                    effects: { resilience: -25, allianceSupport: -20, panicLevel: +20, spilloverRisk: +25 },
                    feedback: '退讓助長切香腸戰術，海域主權遭嚴重侵蝕。',
                    nextNodeId: 'node-scs-final'
                }
            ]
        },
        'node-scs-final': {
            isEnd: true, title: '推演結束：南海與臺海雙線危機評估',
            evaluate: function(state) {
                const totalScore = state.resilience + state.allianceSupport - state.panicLevel;
                if (totalScore >= 95) return { resultTitle: '🏆 印太多邊聯防成功：雙線威懾奏效', rating: 'S 級防禦', color: 'var(--color-green)', summary: '美菲日臺多邊網格威懾有效保障南海與臺海自由航行。' };
                return { resultTitle: '⚠️ 灰色地帶侵蝕：戰略空間縮減', rating: 'B 級防禦', color: 'var(--color-yellow)', summary: '雖未爆發熱戰，但海警高強度巡航成為新常態。' };
            }
        },

        // === AI 與無人艇蜂群想定 ===
        'node-ai-1': {
            timeCode: 'Phase 1: 光纖 FPV、USV 與深偽認知戰', title: '自律無人機蜂群襲擊電網與深偽蓋台',
            content: '紅方借鏡 2026 烏俄戰場經驗，同時出動抗干擾無人機蜂群與 AIGC 深偽「停戰降書」攻擊電網與輿論。',
            choices: [
                {
                    text: 'A. 啟動【受限附件 C】AI 即時深偽下架、多層反蜂群硬軟殺攔截，並以快奇 USV 反擊敵前沿集結艦',
                    effects: { resilience: +20, allianceSupport: +15, panicLevel: -20, spilloverRisk: 0 },
                    feedback: '科技反制與不對稱反擊完美結合，深偽謠言即時破局且成功壓制蜂群！',
                    nextNodeId: 'node-ai-final'
                },
                {
                    text: 'B. 依賴傳統人工公關澄清與常規火砲防禦微型無人機',
                    effects: { resilience: -20, allianceSupport: -5, panicLevel: +25, spilloverRisk: +10 },
                    feedback: '傳統節奏遠遠落後智能化戰爭速度，電網與民心遭受重創。',
                    nextNodeId: 'node-ai-final'
                }
            ]
        },
        'node-ai-final': {
            isEnd: true, title: '推演結束：AI 智能化戰爭評估',
            evaluate: function(state) {
                const totalScore = state.resilience + state.allianceSupport - state.panicLevel;
                if (totalScore >= 90) return { resultTitle: '🏆 科技防禦卓越：破解智能化攻勢', rating: 'S 級防禦', color: 'var(--color-green)', summary: 'AI 輔助防禦與不對稱 USV/反蜂群體系展現壓倒性韌性！' };
                return { resultTitle: '⚠️ 算法與防空落差警示', rating: 'C 級警衛', color: 'var(--color-red)', summary: '建議加速建置 AI-DSS、反光纖無人機硬殺與自動深偽驗證系統。' };
            }
        },

        // === 前導戰爭 72h 想定 ===
        'node-pre-1': {
            timeCode: 'T-72h 前導階段：憑證滲透與微波干擾', title: 'CI 異常登入與電磁干擾爆發',
            content: '開戰前 72 小時偵測到跨境 VPN / eSIM 試圖入侵動員與港口系統，北中南微波站出現異常電磁干擾。',
            choices: [
                {
                    text: 'A. 啟動【受限附件 C】全面零信任 MFA 與【受限附件 D】切斷高風險跨境漫遊',
                    effects: { resilience: +15, allianceSupport: +10, panicLevel: -10, spilloverRisk: 0 },
                    feedback: '零信任防線及時收攏，成功阻斷紅方竊取動員清冊與植入 Wiper！',
                    nextNodeId: 'node-pre-2'
                },
                {
                    text: 'B. 僅封鎖單一異常 IP 避免衝擊商務',
                    effects: { resilience: -15, allianceSupport: -5, panicLevel: +15, spilloverRisk: +5 },
                    feedback: '紅方經備用通道滲透電網調度節點，埋下後續斷電隱患。',
                    nextNodeId: 'node-pre-2'
                }
            ]
        },
        'node-pre-2': {
            timeCode: 'T-24h Axis A 臨界：海警強制登檢與搶購潮', title: '海峽特別執法區與 LNG／糧食認知戰',
            content: '紅方海警劃設檢疫檢查區攔查赴臺能源與糧食船，社群同步引爆「存量剩 7 天」搶購謠言。',
            choices: [
                {
                    text: 'A. 啟動【受限附件 B】能源與物資穩定配給，並依【受限附件 G】拒絕非法登檢、向國際公開現場衛星影像',
                    effects: { resilience: +20, allianceSupport: +15, panicLevel: -15, spilloverRisk: +10 },
                    feedback: '應變穩健！搶購潮迅速平息，美日歐聯合譴責非法隔離並推進國際護航協調。',
                    nextNodeId: 'node-pre-3'
                },
                {
                    text: 'B. 下令海巡開火驅離並全面禁言物資討論',
                    effects: { resilience: -10, allianceSupport: 0, panicLevel: +20, spilloverRisk: +20 },
                    feedback: '落入紅方「先開第一槍」法律戰陷阱，且禁言加劇社會恐慌。',
                    nextNodeId: 'node-pre-3'
                }
            ]
        },
        'node-pre-3': {
            timeCode: 'T-6h 雙軸收斂：多條海纜斷裂與深偽蓋台', title: '北部海纜同步中斷與政治迫降攻勢',
            content: '淡水與頭城外海 3 條海纜同時斷線，深偽官員撤離影片在廣播與社群蔓延。',
            choices: [
                {
                    text: 'A. 立即切換【受限附件 E】LEO/MEO 衛星頻寬與軍用微波，啟動去中心化 NCA 聯合聲明',
                    effects: { resilience: +20, allianceSupport: +20, panicLevel: -20, spilloverRisk: +5 },
                    feedback: '成功維持內外通聯與指揮權完整，徹底瓦解無痛迫降陰謀！',
                    nextNodeId: 'node-pre-final'
                },
                {
                    text: 'B. 優先派修復船出海搶修、延後啟用衛星備援',
                    effects: { resilience: -25, allianceSupport: -15, panicLevel: +30, spilloverRisk: +15 },
                    feedback: '修復船遭海警阻撓，4 小時通訊盲區嚴重衝擊軍民信心。',
                    nextNodeId: 'node-pre-final'
                }
            ]
        },
        'node-pre-final': {
            isEnd: true, title: '推演結束：臺灣前導戰爭 72 小時預警處置評估',
            evaluate: function(state) {
                const totalScore = state.resilience + state.allianceSupport - state.panicLevel;
                if (totalScore >= 105) return { resultTitle: '🏆 預警卓越：前導破壞全面挫敗', rating: 'S 級防衛', color: 'var(--color-green)', summary: '受限附件 A–G 鏈路完美接軌，成功瓦解戰前非動能奇襲！' };
                if (totalScore >= 75) return { resultTitle: '🛡️ 戰術受控：核心指揮存活', rating: 'A 級防衛', color: 'var(--color-yellow)', summary: '雖承受部分干擾，但順利過渡至全面防禦態勢。' };
                return { resultTitle: '⚠️ 指管失能危機：資訊孤島風險', rating: 'C 級警訊', color: 'var(--color-red)', summary: '前導干擾處置遲滯，須強化自動化衛星切轉與零信任演練。' };
            }
        },

        // === 2027-01 多戰區同步危機想定 ===
        'node-27-1': {
            timeCode: '2027-01-02 D+0 · 中東禁航威脅與臺海灰帶疊加',
            title: '荷姆茲油輪停靠禁令衝擊東亞能源預期，社群熱炒「美軍分身乏術」',
            content: 'IRGC 宣布波斯灣／阿曼灣油輪停靠禁令後國際油價急漲 8%，同時美軍剛處理完哈瓦那斷交與國會聽證。臺海近四日偵獲常態共艦與氣球，但 10 項內陸動員與秘密通道指標仍處「未知／待核」。內閣與社群要求立即宣告臺海進入 RED 臨戰戒備。',
            choices: [
                {
                    text: 'A. 依 ICD 203 與四態雙軸原則：維持 Axis A/B 實況判讀不任意跳升 RED，同步啟動【受限附件 B】LNG 替代船期與戰爭險追蹤，並針對 10 項未知指標向盟國申請商業衛星／AIS 交叉查核',
                    effects: { resilience: +14, allianceSupport: +16, panicLevel: -12, spilloverRisk: -4 },
                    feedback: '極佳情報紀律！避免「把未觀測誤判為開戰」或「把單方聲明當作全面封航」，同時精準鎖定能源到港與未知盲區補證。',
                    nextNodeId: 'node-27-2'
                },
                {
                    text: 'B. 將中東衝突、安理會聲援與北韓談話直接相加計分，宣布臺海進入 RED 臨戰緊急狀態並下令全面戰時配給',
                    effects: { resilience: -8, allianceSupport: -10, panicLevel: +24, spilloverRisk: +12 },
                    feedback: '違反同源去重與證據門檻原則！在缺乏實體動員與強制登檢證據下過度反應，引發國內金融與民生恐慌，反而給認知戰可乘之機。',
                    nextNodeId: 'node-27-2'
                }
            ]
        },
        'node-27-2': {
            timeCode: '2027-01-09 D+7 · 豪豬法案履行核對與離島海纜韌性考驗',
            title: '臺馬三號待修期間又見權宜輪於海纜區徘徊，外界質疑美方軍售交期排擠',
            content: '一週後，中東防空彈藥消耗持續，媒體報導部分印太裝備交付可能遞延；同時臺馬三號海纜仍在排程待修，又有不明權宜輪於北部海纜保護區減速徘徊。',
            choices: [
                {
                    text: 'A. 依 2026 海纜法制派海巡即刻驅離與登檢蒐證並預先熱備 LEO 衛星頻寬；對美方則以「原承諾 vs 實際交付排程」對照表透過豪豬法案（S.1744）工作層核對，不以媒體傳聞作政治指控',
                    effects: { resilience: +16, allianceSupport: +18, panicLevel: -10, spilloverRisk: -5 },
                    feedback: '務實且具威懾力！成功化解海纜灰帶試探，並透過美日臺工作層確認核心軍售未遭實質排擠，穩固印太協同。',
                    nextNodeId: 'node-27-final'
                },
                {
                    text: 'B. 公開指責盟國因中東與加勒比海棄守印太，同時暫緩對海纜區權宜輪執法以避免摩擦',
                    effects: { resilience: -16, allianceSupport: -22, panicLevel: +18, spilloverRisk: +10 },
                    feedback: '未經交付實證即公開質疑同盟嚴重損傷互信，且海纜姑息讓灰帶行動得寸進尺！',
                    nextNodeId: 'node-27-final'
                }
            ]
        },
        'node-27-final': {
            isEnd: true, title: '推演結束：2027 多戰區同步危機情報與應變評估',
            evaluate: function(state) {
                const score = state.resilience + state.allianceSupport - state.panicLevel - Math.round(state.spilloverRisk * 0.4);
                if (score >= 108) return { resultTitle: '🏆 情報精準：跨戰區壓力下穩健控局', rating: 'S 級情報指揮', color: 'var(--color-green)', summary: '完美落實 ICD 203 證據分級、同源去重與未知態管理，在能源與海纜風險升高下守住社會穩定與同盟協同！' };
                if (score >= 78) return { resultTitle: '🛡️ 處置尚穩：具可控警戒餘裕', rating: 'A 級情報指揮', color: 'var(--color-yellow)', summary: '大致避免誤判升級，惟須持續強化能源替代來源與對未知動員指標的跨源補盲能力。' };
                return { resultTitle: '⚠️ 認知與誤判風險：陷入多線資訊失真', rating: 'C 級警訊', color: 'var(--color-red)', summary: '未能區分「跨區噪音」與「可觀測實質排擠」，導致過早恐慌或同盟互信受損。建議檢視 ACH 矩陣重校判準。' };
            }
        }
    }
};
