# Changelog (更新日誌)

本專案遵循 [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) 規範，記錄各階段的更新歷程。

## [Phase 5 / FSIAS v4.0] - 2027-01-02

### 全面升級為 2027 全面情報分析系統 (Full-Spectrum Intelligence Analysis System) ✅ 完成

#### Added

- **2027-01-02 全面情報分析總報與第二輪 OSINT 複查**：新建 `專題研究/2027-01-02全面情報分析總報.md`，並依截至 2027-01-02 公開來源更新 `專題研究/2027-01-02全球局勢與跨戰區更新.md` 與 `docs/event-review.md`（納入美以對伊朗「真約行動」與 IRGC 海灣油輪禁令、美四大情報首長 5 頁解密信函、俄烏 48 小時新年停火違約與臺海 1/1–1/2 通報）。
- **統一情報資料層 (`shared/intel-data-2027.js`)**：定義 `window.WAR_INTEL_2027` 單一事實來源（SSOT），包含全球六大戰區圖譜、7 條跨區因果傳導邊、16 筆 Admiralty Code (`A1`–`F6`) 結構化事件、3 組 ACH 競爭假說矩陣、6 項生命週期未決追蹤與 36 項四態實況覆寫；同時向下相容保留 `shared/force-data-2026.js` 歷史基準。
- **全面情報分析中心 (`dashboard/` FSIAS v4.0)**：
  - 新增 **🛰️ 全球戰情與跨戰區圖譜**（SVG 互動圖譜 + Admiralty 多維篩選事件流 + 未決追蹤表）。
  - 升級 **🚨 雙軸四態預警控制台**（導入「❓ 未知／待核 `unknown`」第四態、分軸證據覆蓋率 `Coverage %` 與較 2026 Q4 基準 Diff 標記，並新增中東能源與美國跨區負荷副儀表）。
  - 新增 **⚖️ ACH 競爭假說反證矩陣工作台**（Richards Heuer 反證淘汰法、同源事件去重 `dedupGroup`、互動改判與 What-If 敏感度試算）。
  - 新增 **🧰 分析師工作台**（快照本機儲存、JSON 匯出入、兩期差異比對與一鍵生成／下載 ICD 203 Markdown 情報簡報）。
  - 擴充文獻庫至 31 份、戰略決策樹新增第 6 想定「2027 多戰區同步危機」。
- **跨模組橋接與零依賴 Node.js CLI 套件**：
  - `docs/history/search.js` 支援 URL Query (`?q=&from=&to=&focus=&tab=`) 先例直連。
  - `wargame/game.js` 支援 `warofasia_bridge_state` v2 跨戰區橋接（涵蓋能源衝擊、美國負荷與證據覆蓋率戰報）。
  - 新增 `scripts/check-intel-system.cjs` 與 `scripts/intel-cli.cjs`（`summary` / `export-brief` / `verify-all`）。

#### Changed

- 重構總首頁 `index.html` 為全資料驅動之 2027-01-02 情報總控門戶，移除硬編碼補丁。
- 整併 `README.md`、`SUMMARY.md`、`docs/index.md`、`專案目錄與檔案導覽地圖.md` 與 `start_local_server.bat`。

## [2027-01-01]

* [2027-01-01 美國與古巴危機｜哈瓦那空襲與斷交](專題研究/2027-01-01美國與古巴危機.md) · [全球事件關聯與風險重評](專題研究/2027-01-01全球事件關聯與風險重評.md) · [臺海開戰後的跨戰區連動與牽制評估](專題研究/2027-01-01臺海開戰後的跨戰區連動與牽制評估.md)
* [1900–2027 戰役、條約與政治變遷](專題研究/1900-2027戰役條約與政治變遷.md) · [七表歷史檢索](docs/history/index.html)
* 補列中國援古資金、大米與太陽能設備核准及交付紀錄；補充 17 篇專題查核資料與推演限制，保留 2026 Q4 兵推與預警基準。

## [Phase 4] - 2026-12-19

### 全站架構重構、2026 軍力情勢總更新與真實六邊形兵推 ✅ 完成

#### Added

- **2026 最新情勢與軍力總更新報告**：`專題研究/2026年度亞太與全球軍力情勢總更新報告.md`（整合 DoD CMPR / CRS / MND / JJOC / DAPA / 烏軍總參謀部 / AMTI / TSMC / LEO 公開數據），並同步將校準區塊更新至全專案 22 份核心與總版報告。
- **CSIS 2023 臺海兵推繁中深度分析**：`專題研究/CSIS兵推分析_下一場戰爭的第一戰_2026臺海登陸推演.md`（對照 `docs/230109_Cancian_FirstBattle_NextWar.pdf`）。
- **統一資料層與重構總首頁**：新增 `shared/force-data-2026.js`，重構根目錄 `index.html` 為戰略平台總首頁，互連戰情儀表板與多戰區模擬戰。
- **多戰區真實六邊形兵推（`wargame/`）**：支援臺海戰爭（東部／南部戰區＆火箭軍 61 基地精確對位＋中共閃擊戰限 10 回合）與烏俄戰爭（2022–2026），實裝獨立彈藥艙、主動 IAMD 攔截、兩棲投送閘門、補給斷補損耗、設施完整性與戰爭迷霧；完整設計見 `docs/realistic-wargame-design.md`。

---

## [Phase 3] - 2026-08-05

### Phase 3A：Web Dashboard 互動升級 ✅ 完成

#### Added

- 頁籤導覽系統 (Navigation Tabs System)：整合預警儀表板、四國聯合兵棋時間軸、專題研究與劇本圖書館、戰略決策樹模擬器
- 四國聯合兵棋動態時間軸播放器 (Timeline Player)：支援 `T-90` 至 `T+30` 八階段節點切換、自動播放與五國戰況動態卡片
- 專題研究與劇本圖書館 (Scenario & Research Library)：整合全部 9 份 Phase 2 新產出報告，支援關鍵字搜尋、分類篩選與全功能 Modal 預覽Drawer

### Phase 3B：戰略決策樹兵推模擬器 ✅ 完成

#### Added

- 互動式兵推模擬器 (Interactive Wargame Simulator)：內建「48小時極端封鎖」、「南海島礁衝突外溢」、「AI自律武器與電磁戰」三大想定
- 4 軸即時防衛數據儀表（國家指揮與社會韌性、印太同盟協同支援度、社會恐慌指數、區域外溢衝突風險）
- 戰術決策樹分歧與即時反饋機制（即時運算戰術結果與 Final Outcome 評估報告）

### Phase 3C：網頁端 Markdown 內嵌渲染與真實權重升級 ✅ 完成

#### Added

- **網頁端 Markdown 原文內嵌渲染**：引入 `marked.js` CDN，實現點擊檔案直接於 Modal 內載入全文並渲染成 HTML，支援語法高亮、表格、程式碼區塊與雙頁籤（全文/摘要）切換，無需開新分頁。
- **「臺灣前導戰爭」戰略決策樹**：新增第 4 個互動想定「臺灣前導戰爭破壞干擾應對兵推」，涵蓋戰前 72 小時、24 小時與 6 小時四大非動能打擊與資安/物資/海纜切斷應對處置。
- **真實環境威脅評估權重**：於儀表板 17 項指標加入 `realWorldBaseline` 真實環境評估標準與動態權重提示列，使防衛指數精準反映真實威脅衝擊力。

## [Phase 2] - 2026-08-05

### Phase 2A：情境兵推劇本 ✅ 完成

#### Added

- `臺灣/情境劇本_48小時全面封鎖極端想定.md` — 48 小時海空全面封鎖與關鍵基礎設施癱瘓打擊推演
- `臺灣/情境劇本_2028-2029後續情境演變.md` — 2027 基準情境後續延伸時間線推演
- `專題研究/情境劇本_南海島礁衝突與印太聯動.md` — 中菲/中越南海島礁衝突與印太區域連鎖反應
- `專題研究/情境劇本_稀土半導體封鎖與金融戰.md` — 經濟戰爭獨立情境推演

### Phase 2B：新興威脅專題研究 ✅ 完成

#### Added

- `專題研究/AI與自律武器戰爭_紅藍方攻防分析.md` — AI 軍事化、LAWS 分類、無人機蜂群、AI 倫理與軍備控制
- `專題研究/海底電纜與通信安全_脆弱性與備援分析.md` — 海底電纜脆弱性、紅方切斷能力、衛星備援架構
- `專題研究/半導體供應鏈安全_製程中斷全球影響.md` — 矽盾理論、TSMC 戰略地位、斷供全球影響鏈
- `專題研究/太空與衛星安全_反衛星與通信切斷.md` — ASAT 能力分析、GPS 干擾、太空碎片風險

### Phase 2C：四國聯合兵棋統合報告 ✅ 完成

#### Added

- `四國聯合兵棋統合報告.md` — 臺日韓美四國聯合推演（T-90 至 T+30 時間軸）

### Phase 2 基礎架構（已於本階段初完成）

#### Added

- 新建 `/專題研究` 資料夾 (Thematic Research & Scenario Scripts)
- 新建 `CHANGELOG.md` 版本日誌

#### Changed

- 更新所有專案核心文件架構 (Updated all project core document architectures)
- 更新 `README.md`、`SUMMARY.md`、`CONTRIBUTING.md`、`專案目錄與檔案導覽地圖.md`
- 更新 `亞太區域兵推與防衛架構_綜合整合報告.md` 新增第 6-7 節
- 更新 `dashboard/data.js` 新增情境劇本與專題研究數據結構

## [Phase 1] - 2026-08-04

### Added

- 建立四大區域模組（中國 12 份、日本 9 份、臺灣 31 份、韓國 20 份，共 72+ 份研究文件）
- 建立亞太動態預警與兵推模擬器 (Asia-Pacific Dynamic Early Warning & Wargame Simulator) Web Dashboard
- 建立專案核心文件：README.md、SUMMARY.md、CONTRIBUTING.md、SECURITY.md
- 建立專案目錄與檔案導覽地圖
- 建立亞太區域兵推與防衛架構綜合整合報告
- 設定 GitHub Actions CI/CD 自動部署
