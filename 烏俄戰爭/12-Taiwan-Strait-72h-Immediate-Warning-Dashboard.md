# Report C｜台海 72 小時 Immediate Warning Dashboard

> [全球事件關聯與風險重評](../專題研究/2027-01-01全球事件關聯與風險重評.md)（2027-01-01）　美古外交與民生中斷風險高，跨區連鎖中斷風險中等。臺海近三日通報未提供足以調升或調降雙軸警戒的新證據。

## 2027-01-01 更新｜連續三日海空通報

臺灣空軍連續三份通報涵蓋 2026 年 12 月 29 日至 2027 年 1 月 1 日，每日統計至臺北時間 06:00。

| 截止日與來源 | 共機架次 | 共艦艘數 | 公務船艘數 | 空飄氣球顆數 |
| --- | ---: | ---: | ---: | ---: |
| [12 月 30 日](https://air.mnd.gov.tw/TW/News/News_Detail.aspx?CID=213&ID=59503) | 5 | 5 | 1 | 1 |
| [12 月 31 日](https://air.mnd.gov.tw/TW/News/News_Detail.aspx?CID=213&ID=59511) | 1 | 7 | 5 | 2 |
| [1 月 1 日](https://air.mnd.gov.tw/TW/News/News_Detail.aspx?CID=213&ID=59513) | 未列 | 5 | 未列 | 1 |

「未列」表示通報文字未列該類數字。三日可能重複觀測同一艦艇，艘數不跨日加總。這組資料無法單獨確認封鎖或動員。

---

## Dual-Axis Dashboard: Maritime Quarantine + Amphibious Invasion

> **版本**：v1.0  
> **資料截止**：2026-08-10 02:13（Asia/Taipei）  
> **前置文件**：
> - `08-Russia-Ukraine-War-Prelude-Consolidated-Warning-Matrix-F1-F72.md`
> - `09-Taiwan-Strait-C1-C32-Mapping-2026-08-10.md`
> - `10-Taiwan-Strait-Maritime-Quarantine-Blockade-Warning-Model.md`
> - `11-Taiwan-Strait-Amphibious-Invasion-Warning-Model.md`
>
> **用途**：將「海上隔離／檢疫／局部封鎖」與「全面兩棲登陸」兩條不同升級路徑合併成一個可持續更新的 Immediate Warning Dashboard。
>
> **核心限制**：本 Dashboard 是公開情報與風險分級工具，不是精確開戰機率模型。RED / BLACK 代表預警狀態，不代表「X% 機率開戰」。

---

# 0. 截至目前的總體狀態

## Axis A｜海上隔離／檢疫／局部封鎖

# 🟠 ORANGE

已存在：

- 台灣東部中國海警常態化巡查；
- 「中國管轄海域」法律／行政敘事；
- 對商船資訊詢查／廣播；
- 海警／公務船壓力增加；
- 台灣已正式準備拒絕中國海警登臨檢查的情境。

尚未公開確認：

- 強制停船；
- 非自願實際登臨正常赴台商船；
- 扣押；
- 赴台船舶強制申報／許可制度；
- 大型航商系統性取消台灣航線；
- PLAN 直接替強制登檢提供武力執行。

---

## Axis B｜全面兩棲登陸

# 🟠 ORANGE-LOW
## Capability High / Mobilization Low

已存在：

- 多軍種聯合作戰能力；
- 封鎖／聯合突擊／多方向演練；
- 民用 Ro-Ro／貨船納入兩棲卸載演練；
- 浮動棧橋與非港口卸載能力驗證。

尚未公開確認：

- 大規模民船商業航線取消；
- 民船大量集中福建／廣東；
- PLA 車輛大規模裝船；
- 港口 Marshaling；
- Logistics / Ammunition / Fuel surge；
- Medical / Casualty surge；
- 火箭軍大比例戰時分散；
- PLAAF 戰時分散；
- Camp → Combat Formation；
- 大比例第一梯隊完成登船。

---

# 1. Dashboard 的基本邏輯

不能只問：

> 「中國有沒有軍演？」

應同時回答三個問題：

## Q1｜正在走哪一條軸？

### Axis A
海上行政／執法式隔離。

### Axis B
全面登陸。

### Axis C
兩條軸同時收斂。

---

## Q2｜目前在哪個時間尺度？

- T-30d
- T-14d
- T-7d
- T-72h
- T-24h
- T-6h
- T-1h
- T0

---

## Q3｜是否已跨過「能力 → 動員 → 執行」門檻？

```text
Capability
   ↓
Mobilization
   ↓
Forward Deployment
   ↓
Tactical Posture
   ↓
Immediate Execution
```

---

# 2. 警戒色

## 🟢 GREEN
背景競爭。

## 🟡 YELLOW
能力與長期塑造。

## 🟠 ORANGE
強制施壓／戰役能力成熟，但仍缺最後臨戰收斂。

## 🔴 RED
已出現多領域實體準備；大型軍事／隔離行動可在短時間內開始。

## ⚫ BLACK
Immediate / Execution。已難區分「即將行動」與「部分行動已開始」。

---

# 3. 時間軸總表

| 時間 | Axis A 海上隔離 | Axis B 全面登陸 | 建議警戒 |
|---|---|---|---|
| T-30d | 海警常態化、行政主張、商船詢查 | 大型演訓、民船短期參演、兩棲艦集中 | 🟠 |
| T-14d | 新航運規則、申報要求、檢查區 | 民船航線異常、港口軍車、後勤前送 | 🟠→🔴 |
| T-7d | 首次強制停船／登臨、保費上升 | Medical、油彈、火箭軍與空軍分散、裝載 | 🔴 |
| T-72h | 多船登檢、PLAN 外圍掩護、港口 Cyber | Camp→Combat Formation、港口封閉、船團編組 | 🔴🔴 |
| T-24h | 強制許可、扣船、大型航商改道 | 第一梯隊大比例登船、destructive cyber、禁航同步 | ⚫ |
| T-6h | 海警／海軍形成實體阻斷線 | 船團離港、火箭軍／空軍最後作戰配置 | ⚫ Immediate |
| T-1h | 通訊／港口／航運系統遭同步攻擊 | 軍事 C2／衛星／通信遭攻擊 | ⚫ Immediate |
| T0 | 實際武力阻止正常國際航運 | 聯合火力＋跨海航渡／登陸 | WAR |

---

# 4. T-30d｜戰略異常開始收斂

---

## Axis A

可見訊號：

- CCG 東部編隊數持續上升；
- 編隊輪替不中斷；
- 對商船廣播增加；
- 中國官方反覆使用「管轄海域」；
- MSA／海警／海關開始同步表態。

### 目前

# ✅ 部分已成立

尤其：

> 中國海警已公開宣稱台灣東部「常態化執法巡查」。

---

## Axis B

可見訊號：

- Type 071 / 075 集中度增加；
- 民用 Ro-Ro 參演頻率增加；
- 港口周邊 PLA 車流增加；
- 火箭軍訓練頻率提升；
- 聯合軍演突然加密。

### 目前

# 🟠 Capability 有
# ❌ Mobilization 未成立

---

# 5. T-14d｜從「能力」開始轉成「實體準備」

---

## Axis A RED-Precursor

### A14-1
北京正式公布：

> 赴台船舶申報要求。

### A14-2
指定：

> 安全檢查區／檢疫區。

### A14-3
要求：

> origin / destination / cargo / crew 資訊。

### A14-4
海警編隊明顯擴大並固定守住東部航線。

### A14-5
PLAN 開始在外圍保持長時間掩護。

---

## Axis B RED-Precursor

### B14-1
Ro-Ro 商業航線異常取消。

### B14-2
大量船舶改往福建／廣東。

### B14-3
PLA 車輛大量進港。

### B14-4
油料／彈藥／維修節點前移。

### B14-5
軍港／民港商業活動下降。

---

# 6. T-7d｜RED 的關鍵區間

---

# Axis A｜海上隔離 RED

以下任何一組都應大幅升警：

## Route A

```text
強制停船
+
實際登臨
```

## Route B

```text
Mandatory Reporting
+
Inspection Zone
```

## Route C

```text
大型航商取消
+
War Risk Premium 急升
```

## Route D

```text
CCG 執法
+
PLAN 明顯武力 Backstop
```

---

# Axis B｜全面登陸 RED

應看到至少三個不同領域高值：

## Lift

- 民船商業航線取消；
- 大量民船集中；
- PLA 車輛裝船。

## Sustainment

- 油料；
- 彈藥；
- 維修；
- Medical。

## Combat

- Rocket Force dispersion；
- PLAAF wartime dispersal；
- 登陸艦離港不返。

---

# 7. T-72h｜Tactical Warning

這是最重要的轉換層。

---

## Axis A

### A72-1
多艘正常商船被非自願登臨。

### A72-2
出現扣押或押送。

### A72-3
中國公布強制航線。

### A72-4
能源船／LNG 船受檢。

### A72-5
PLAN＋CCG 形成內外雙層部署。

### A72-6
港口／航運 Cyber 同時爆發。

---

## Axis B

### B72-1
Camp → Combat Formation。

### B72-2
大比例兩棲與地面第一梯隊離營。

### B72-3
港口突然軍管。

### B72-4
掃雷艦、護航艦、補給艦同步集中。

### B72-5
大批 Ro-Ro 已裝載。

### B72-6
空軍／火箭軍完成戰術分散。

---

# 8. T-24h｜BLACK 門檻

---

## Axis A

### A24-1
「所有赴台船舶」需北京許可。

### A24-2
多艘船被扣留。

### A24-3
大型航商大量改道。

### A24-4
台灣主要港口同時受到海上限制。

### A24-5
海軍直接告知第三國船舶不得進入。

---

## Axis B

### B24-1
大比例第一梯隊完成登船。

### B24-2
船團完成編組。

### B24-3
大型禁航／禁飛與船團配置吻合。

### B24-4
Destructive cyber 攻擊：

- C2；
- 港口；
- 電網；
- 通訊；
- 金融。

### B24-5
戰術部隊不再回營。

---

# 9. T-6h｜Immediate

---

## Axis A

- 海警開始實際封住航道；
- PLAN 出現在突破封鎖可能路徑；
- 武裝航空兵持續覆蓋；
- 航商停止靠港。

---

## Axis B

- 登陸船團離港；
- 火箭軍進射擊流程；
- PLAAF 大量起飛；
- AEW / EW / tanker 進入作戰站位；
- 海軍掃雷／護航開始執行。

---

# 10. T-1h｜Immediate / Execution Boundary

高價值訊號：

### Cyber

- 衛星通信中斷；
- 軍事 C2 被攻擊；
- 港口系統失效；
- 金融與電信同步受攻擊。

### Electronic Warfare

- GPS 大規模干擾；
- 雷達／通信干擾；
- 航空航海導航異常。

### Airspace

- 大型軍事空域突然啟用；
- 民航大規模改道。

這類訊號若與：

> Forward Deployment

同步，

應直接視為：

# ⚫ BLACK

---

# 11. T0

---

## Axis A

如果：

> CCG / PLAN 使用武力阻止正常國際商船進出台灣，

已可能跨越：

# Armed Blockade

---

## Axis B

如果：

- 導彈；
- 空襲；
- 海軍；
- 登陸船團；
- 特戰；
- Cyber；

同步啟動，

則：

# WAR

---

# 12. 雙軸狀態矩陣

| Axis A | Axis B | 解讀 |
|---|---|---|
| ORANGE | ORANGE | 現況：高壓塑造、能力成熟 |
| RED | ORANGE | 海上隔離更迫近，全面登陸尚未臨戰 |
| ORANGE | RED | 全面登陸動員異常，但尚未建立正式海上隔離制度 |
| RED | RED | 高危險；兩路徑可能互相支援 |
| BLACK | RED | 實質隔離／封鎖可能已開始 |
| RED | BLACK | 全面軍事攻擊迫近 |
| BLACK | BLACK | 多域戰爭可能已開始 |

---

# 13. 最重要的 Final Convergence Rule

以下五領域中，若至少四個在 72 小時內高值化：

## 1. Lift / Maritime
- 民船集中；
- 登船；
- 海警強制措施。

## 2. Sustainment
- 油料；
- 彈藥；
- Medical。

## 3. Combat
- Rocket Force；
- PLAAF；
- PLAN；
- Camp→Combat Formation。

## 4. Political / Legal
- 新用兵授權；
- 最後通牒；
- 強制航運規則。

## 5. Cyber / Information
- destructive cyber；
- 通訊攻擊；
- pretext 急迫化。

則：

# 最低警戒 = 🔴 RED

若同時存在：

- Combat Formation；
- Mass Embarkation；
- Cyber-Kinetic synchronization；

則：

# ⚫ BLACK

---

# 14. 目前最重要的「缺失訊號」

截至 2026-08-10 02:13：

---

## Axis A 缺失

- First forced stop
- First physical boarding
- First detention
- Mandatory reporting regime
- Systematic inspection
- Major shipping cancellation
- PLAN enforcement backstop

---

## Axis B 缺失

- Mass Ro-Ro commercial cancellation
- Mass civilian vessel concentration
- PLA vehicle loading
- Port marshaling
- Logistics surge
- Medical surge
- Rocket Force mass dispersal
- PLAAF wartime dispersal
- Camp → Combat Formation
- Mass embarkation

---

# 15. Current Dashboard Snapshot

## Maritime Presence
### 🟠 HIGH

中國海警已在台灣東部宣稱常態化巡查。

---

## Jurisdiction / Lawfare
### 🟠 HIGH

「中國管轄海域」敘事已公開出現。

---

## Merchant Enforcement
### 🟡

有詢查／廣播。

尚未確認實際登臨。

---

## Commercial Disruption
### 🟢

尚未見大型航商系統性退出。

---

## Amphibious Capability
### 🟠 HIGH

能力成熟、反覆演練。

---

## Amphibious Mobilization
### 🟡

尚未見大規模臨戰轉換。

---

## Sustainment
### 🟢／❓

未見公開高可信 surge。

---

## Medical
### 🟢／❓

未見公開高可信 surge。

---

## Combat Formation
### 🟢

未成立。

---

## Immediate Cyber-Kinetic
### 🟢

未成立。

---

# Overall

# 🟠 ORANGE

---

# 16. 台灣漢光 42 如何放入 Dashboard？

2026 漢光 42 正在進行。

台灣國防部公開的演習情境包含：

```text
灰區騷擾
↓
軍演轉戰
↓
共軍完成最後攻臺整備
↓
海空／聯合封鎖
↓
裝載及航渡
↓
聯合火力打擊
↓
多點登陸
↓
奪取港口／機場
```

這與本 Dashboard 的升級鏈高度一致。

但：

# 它只能當 Defender Scenario Reference

不能把：

- 台灣提高警戒；
- 台灣動員；
- 台灣演習；
- 台灣國防預算增加；

直接當成：

> 中國正在準備攻擊

的攻擊方證據。

---

# 17. Defender Reaction 專用欄

可另外監測：

## D1
台灣突然取消休假。

## D2
後備大規模實際召集。

## D3
民航／港口進入戰時管理。

## D4
關鍵政府機關疏散。

## D5
戰機大規模分散。

## D6
美日撤僑。

## D7
美軍區域部署重大變化。

它們是：

# External / Defender Reaction

總權重應受限。

不能反過來形成循環確認。

---

# 18. False Positive Guardrails

任何以下單一事件不得直接觸發 RED：

- 50 架共機；
- 航母通過；
- 一場軍演；
- 一次 Coast Guard patrol；
- 一艘 Ro-Ro 參演；
- 一次 DDoS；
- 台灣漢光演習；
- 中國政治強硬談話；
- 美軍艦通過台海；
- 國防預算增加。

RED 必須要求：

> **至少三個不同主要領域同步高值。**

---

# 19. Exercise-to-War 判斷法

一場軍演要從：

> 演習

升級成：

> 可能掩護真實行動

應看到：

## E1
演習規模繼續擴大。

## E2
新部隊持續加入。

## E3
商業船舶不返回。

## E4
Medical / Logistics 留下。

## E5
主力不回營。

## E6
港口限制延長。

## E7
禁航／禁飛不解除。

## E8
部隊由訓練隊形轉為 Combat Formation。

其中：

> E4 + E5 + E8

權重最高。

---

# 20. Air Activity 判斷校正

2026 共機活動下降不能單獨視為降溫。

真正應同時看：

```text
Air sorties
+
PLAN presence
+
Official vessels
+
CCG east coast
+
Rocket Force
+
Port activity
+
Cyber
```

如果：

> Air ↓

但：

> Maritime / Coast Guard / Logistics ↑

就可能是：

# Cross-Domain Substitution

而不是全面降溫。

---

# 21. Maritime Compliance Dashboard

建議新增：

## MC-1
被中國詢問商船數。

## MC-2
實際回答比例。

## MC-3
減速比例。

## MC-4
改道比例。

## MC-5
停船比例。

## MC-6
接受登檢比例。

如果：

> Compliance Rate 持續上升，

中國即使不開火，

也可能逐步建立：

# De Facto Administrative Control

---

# 22. Commercial Early Warning

封鎖最早的市場訊號可能來自：

- maritime insurers；
- shipping lines；
- LNG traders；
- container operators。

因此每日監測：

1. War Risk Premium
2. Freight Rate
3. Taiwan port calls
4. LNG arrivals
5. Oil tanker arrivals
6. Cancellations
7. Rerouting

有可能比：

> 官方宣布封鎖

更早反映市場預期。

---

# 23. Amphibious Mobilization Dashboard

每日／每週：

## Lift
- Ro-Ro routes
- civilian vessel concentration
- military vehicle loading

## Port
- commercial throughput
- restrictions
- night loading
- PLA traffic

## Sustainment
- fuel
- ammo
- maintenance
- medical

## Combat
- Rocket Force dispersal
- PLAAF dispersal
- amphibious fleet concentration
- minesweepers
- replenishment ships

---

# 24. 72 小時高權重 12 指標

若只能保留 12 個：

## Maritime

1. 強制停船
2. 實際登臨
3. Mandatory Reporting
4. 扣船
5. PLAN Backstop
6. 航商大規模改道

## Amphibious

7. 大量 Ro-Ro 航線取消
8. PLA 車輛實際裝船
9. Logistics + Medical surge
10. Camp → Combat Formation
11. 大比例第一梯隊完成登船
12. Destructive Cyber / Communications attack

---

# 25. RED Alert Template

若未來進入 RED，固定輸出：

## Current Level
🔴 RED

## Triggered Indicators
逐項列出。

## Evidence Confidence
A / B / C / D。

## Axis
Maritime / Amphibious / Both。

## Estimated Warning Window
例如：

> Days rather than weeks.

不得直接說：

> 「72 小時內一定開戰」。

## Missing Indicators
列出尚缺。

## Alternative Explanations
至少 2 個。

## Negative Evidence
是否仍有撤回／降溫訊號。

---

# 26. BLACK Alert Template

若進入 BLACK：

## ⚫ BLACK

### Immediate Signals

- Tactical deployment
- Mass embarkation / physical interdiction
- Cyber / comm attack
- Airspace / maritime closure
- C2 / EW activation

### Assessment

使用：

> 「大型軍事／封鎖行動可能已進入即時執行階段。」

避免：

> 「戰爭100%會發生。」

除非 kinetic attack 已確認。

---

# 27. Current Negative Evidence

目前降低「立即大戰」判斷的核心仍是：

### N1
沒有 Mass Embarkation。

### N2
沒有 Port Marshaling。

### N3
沒有 Logistics surge。

### N4
沒有 Medical surge。

### N5
沒有 Camp → Combat Formation。

### N6
沒有 Mandatory Shipping Regime。

### N7
沒有 actual systematic boarding。

### N8
沒有 Cyber-Kinetic 小時級同步。

---

# 28. 目前正在進行的漢光 42

2026 年 8 月 5–14 日，

台灣正進行 10 天實兵漢光演習。

重點包含：

- 指揮彈性；
- 通訊降速／受阻；
- 戰機快速整補；
- 政府戰時運作；
- 海巡戰時整合；
- 重要基礎設施；
- 後備與全社會韌性。

這代表：

> 防守方正在把「灰區→封鎖→入侵」視為連續危機鏈演練。

但它仍不能當作攻擊方 RED Trigger。

---

# 29. 模型最大的用途

不是預測：

> 「中國哪一天攻台？」

而是把一個常見錯誤改掉：

# 不再把所有訊號放在同一個籃子裡。

例如：

### 50 架共機
可能是 ORANGE。

### 一艘 Ro-Ro 參演
可能只是 YELLOW/ORANGE。

但：

```text
Ro-Ro 商業航線消失
+
PLA 車輛裝船
+
Medical
+
Rocket Force dispersal
+
Camp → Combat Formation
```

是完全不同的風險層級。

---

# 30. 最終狀態

截至 2026-08-10 02:13：

## Axis A
# 🟠 ORANGE
### 海上管轄／準執法施壓已實體化

## Axis B
# 🟠 ORANGE-LOW
### 登陸能力成熟，但最後動員尚未公開成立

## Combined
# 🟠 ORANGE

### 尚未達 RED

因為：

> 最關鍵的 Sustainment + Mobilization + Tactical indicators 仍缺。

---

# 31. 與自動預警任務的對接

已建立的：

# 「台海 RED/BLACK 預警」

應以本 Dashboard 作為執行邏輯：

只有當：

- 高權重多領域訊號同步；
- ORANGE 明確跨入 RED／BLACK；

才通知。

普通：

- 共機波動；
- 單次軍演；
- 單艘船；
- 政治談話；

不應觸發。

---

# 32. 主要來源

## 中華民國國防部

### 2026-04-02
Han Kuang 42 Computer-Assisted Command Post Exercise Planning  
情境：gray-zone harassment → exercise-to-war → armed invasion；loading and transit under blockade；joint fire strikes；multi-point amphibious landing；seizure of ports and airfields  
https://www.mnd.gov.tw/en/News/PressRelease/86484

### 2026-07-28
漢光42號實兵演習規劃  
8/5–14，假定共軍以年度聯演隱匿犯台企圖並完成最後攻臺整備；海空及聯合封鎖、裝載航渡、聯合反登陸等  
https://www.mnd.gov.tw/news/pressrelease/87171

---

## Reuters

### 2026-08-05
Taiwan launches major war games to test command flexibility  
https://www.reuters.com/world/china/taiwan-launches-major-war-games-test-command-flexibility-2026-08-05/

### 2026-08-06
President moved to wartime command centre drill  
https://www.reuters.com/world/china/taiwan-drill-armoured-carrier-takes-president-command-centre-2026-08-06/

### 2026-08-08
Coastal strike drill / coast guard wartime integration  
https://www.reuters.com/world/china/taiwan-president-oversees-coastal-strike-drill-during-annual-war-games-2026-08-08/

### 2026-08-09
Taiwan 2027 defence spending proposal / current Han Kuang context  
https://www.reuters.com/world/china/taiwans-2027-defence-spending-rise-16-official-media-reports-2026-08-09/

---

## China Coast Guard

### 2026-07-04
Taiwan east coast routine law-enforcement patrols  
https://www.ccg.gov.cn/hjyw/202607/t20260704_3129.html

---

# 33. 下一階段

完成 Report C 後，建議下一份：

# Report D｜台海「經濟／社會／出入境／能源」戰前韌性與動員指標

重點：

1. 2026/09/15 出入境新規
2. 資本與外匯管制
3. 美債／美元資產曝險
4. 黃金
5. 石油／天然氣／煤炭儲備
6. 糧食
7. 戰略物資
8. 民航／航運
9. 保險
10. 海外中國公民撤離
11. 企業國安動員
12. 民用工業轉軍用
13. 網路與 VPN / eSIM 管控
14. 是否存在「戰爭前社會封閉化」的可觀察訊號

最後再把：

# Military + Maritime + Economic + Social + Cyber

整合成總體台海預警架構。
