# 歷史資料來源與重建方式

[中文主文](../../專題研究/1900-2027戰役條約與政治變遷.md) · [七表離線檢索](index.html)

2027-01-01 整理與補編。這七張表的統計單位不同，不能合計為戰爭次數。前六表保留原始資料庫的原文、編號及不一致日期；第七表「關鍵補編」補足 1900–1989 條約、2008–2026 戰爭、2013–2026 同盟變動與具體政治轉折。中文主文以文件原文為優先。例：六方會談共同聲明的 PA-X 2074 日期為 2005-09-29，[聯合國存檔文本](https://digitallibrary.un.org/record/570388/files/CD_1760-EN.pdf)為 2005-09-19。

| 檔案及資料來源 | 本次篩選、轉換及限制 |
| --- | --- |
| [battles.csv](https://raw.githubusercontent.com/Tristan-Hotham/every-battle/HEAD/data/battles.csv) | Tristan Hotham, [Every Battle](https://github.com/Tristan-Hotham/every-battle)，Wikidata contributors（原始資料 CC0），整理資料 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。依 year 取 1900–2026，保留有年無座標項目，分成年代並選欄。4,601 個條目中 87 個缺英文名稱，改用 QID。起於 1899 年的整場戰爭可能只查到 1900 年後的子戰役。臺灣相關條目僅 6 筆、2026 年僅 13 筆，各語言與時代收錄密度不同。已偵測 10 筆明顯標年異常，詳見下文。 |
| [war.csv](https://correlatesofwar.org/wp-content/uploads/Inter-StateWarData_v4.0.csv) | [COW Inter-State War 4.0](https://correlatesofwar.org/data-sets/cow-war/)。Sarkees & Wayman (2010), Resort to War。以 WarNum 選出與 1900 年以後重疊的 66 場國際戰爭，255 筆參戰紀錄。**版本截止 2007**，最後一筆起年 2003（2008 後戰爭請查「關鍵補編」）。負值缺漏碼留空。未收錄內戰、殖民及非國家戰爭表。 |
| [conflicts.csv 壓縮檔](https://ucdp.uu.se/downloads/ucdpprio/ucdp-prio-acd-261-csv.zip) | [UCDP/PRIO Armed Conflict Dataset 26.1](https://ucdp.uu.se/downloads/index.html)，1946–2025，303 個編號、2,816 筆衝突年度。至少一方為政府，當年戰鬥死亡達 25 人的定義下收錄。保留主要雙方，類別及強度翻譯。Davies, Pettersson & Öberg (2026), [Organized violence 1989–2025, and violent political protests](https://doi.org/10.1093/jopres/xjag046)；Gleditsch et al. (2002), Armed Conflict 1946–2001: A New Dataset, JPR 39(5)。[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。 |
| [allies.csv 壓縮檔](https://correlatesofwar.org/wp-content/uploads/version4.1_csv.zip) | [COW Formal Alliances 4.1](https://correlatesofwar.org/data-sets/formal-alliances/)。Gibler (2009), International Military Alliances, 1648–2008。選 member 表**截至 2012**，1900 年仍在期或其後加入的 345 個同盟編號，1,030 筆成員紀錄（2013 後同盟擴張與新約請查「關鍵補編」）。成員義務按四個旗標列出，可能不對稱。未編碼不能推定無義務。資料庫可沿用同一同盟編號跨過修約，條文仍需依各版原文。 |
| [peace.js 的 PA-X v10 來源](https://www.peaceagreements.org/downloads/) | Christine Bell et al. (2026), PA-X Peace Agreements Database v10, PeaceRep。Bell & Badanjak (2019), Introducing PA-X, JPR 56(3)。**僅涵蓋 1990–2025**，選取 276 份 Con 欄涉及中國、日本、韓國、北韓、菲律賓、俄羅斯、烏克蘭、美國、伊朗、古巴、委內瑞拉或臺灣的文件（46 筆主題欄空白；1990 前條約請查「關鍵補編」）。原庫沒有以該國列名時可能無結果。僅轉錄部分書目與翻譯部分主題碼，非逐字條款。 |
| [politics.csv](https://ourworldindata.org/grapher/political-regime.csv) | V-Dem (2026), Democracy Report v16，經 [Our World in Data](https://ourworldindata.org/grapher/political-regime) 處理。取 1900–2025 連續同類政體合併為 1,185 段，四類為統計分類，不能代表所有政變、首長、選舉或主權轉移。OWID 對部分非獨立時期採用當時所屬政治實體資料，詳見[方法與版本](https://ourworldindata.org/grapher/political-regime.metadata.json)。 |
| `supplement.js`（關鍵補編，人工編撰） | 含 12 筆臺海及沿岸戰史補記。本站整理之 141 筆中文結構化索引，涵蓋 1900–1989 關鍵條約與合約、2008–2026 重大戰爭、2013–2026 同盟變動（含芬蘭／瑞典入北約、AUKUS、大衛營、俄朝條約）、主要國家修憲／政變／主權移轉，以及對齊 [2027-01-01 各國情勢](../../專題研究/2027-01-01各國情勢與關係.md) 的事件。另含 `historyAnomalies`（10 筆 Wikidata 標年異常註記）與 `historyDecadeNotes`（13 個年代導讀）。 |

**PA-X 署名與使用範圍**　Christine Bell 為資料庫作者。版權及資料庫權利歸 University of Edinburgh。選錄及主題改編依 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 供非商業研究使用，原文件第三方權利另計。詳見[原庫使用條款](https://www.peaceagreements.org/media/documents/Terms_of_Use.pdf)。其他資料依各來源規範使用。另可對照 [UCDP 協議全文目錄](https://ucdp.uu.se/downloads/fullpeace.html)。

## 已偵測之原始戰役標年異常（10 筆）

為維持 4,601 筆 Wikidata QID 與原始資料集一致，以下條目未直接修改 `battles.js` 年份，改於 `supplement.js`（`historyAnomalies`）、[2020.md](2020.md) 與離線檢索頁加上 `⚠ 標年待核` 提醒：

- **標年 2020、實際屬 2022–2024 俄烏全面戰爭（9 筆）**：`Q113686825`、`Q111383229`、`Q113686822`、`Q111383245`（Avdiivka）、`Q112245529`（Marinka）、`Q114500533`、`Q112206624`（Kreminna）、`Q113464193`（Soledar）、`Q114566556`（Svatove）。
- **標年 2025、實際發生於 1817-07-31（1 筆）**：`Q8244305`（Battle of Matasiete，委內瑞拉獨立戰爭）。

## 離線使用及重建

開啟 [index.html](index.html) 即可檢索全部七張表；支援年代快速篩選、「僅看關鍵國」、常用中文國家與條約別名，以及對應年代分冊直連。若需查完整同盟成員，先查出 COW 編號，再以「#233」格式查詢。

`scripts/build-history.cjs` 已改採 `<!-- HISTORY_BATTLES_START -->` / `<!-- HISTORY_BATTLES_END -->` 安全標記，重建時**只會替換戰役表格區塊**，不會覆蓋各年代分冊上方的脈絡章節。重建流程如下（將前六個原始 CSV 放在獨立資料夾）：

```powershell
node scripts/build-history.cjs "原始資料夾路徑"
node scripts/enrich-history-volumes.cjs
node scripts/check-history.cjs
node scripts/check-event-review.cjs
```

重建不會更動 `supplement.js`。來源採用相同檔名時仍可能更新內容，須比對筆數、版本與日期，不能將測試通過解讀為史實完備。
