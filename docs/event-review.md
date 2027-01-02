# 2027-01-01 事件複查紀錄

本期以臺北時間 2027-01-01 為截止日，優先檢查 2026-12-20 以後的事件。對援助、制裁與國際合作回查全年，正文日期依來源所在地。範圍是戰區、專題與直接牽涉的第三國，未逐國查遍全球新聞。

## 漏報原因與改法

先前以既有報告名稱選關鍵字，從北韓談話讀到哈瓦那空襲後，沒有回查事件發生地、當事方及第三方。第二輪又只查空襲後數天，漏掉年初已核准的援助。最後的測試只核對檔案及頁面能否載入，無法發現缺少事件或舊資料被新公告取代。

## 本期結果

以下各項的日期、原始連結與判讀收在[各國情勢與關係](../專題研究/2027-01-01各國情勢與關係.md)及[美古危機](../專題研究/2027-01-01美國與古巴危機.md)。計數包含背景與查核，並非全在本週發生。

| 複查方向 | 本次補入的 16 項事件與背景 | 尚待確認 |
| --- | --- | --- |
| 臺海、東海與南海 | 豪豬法案、日本海上觀測、菲方週報、澳日菲美防長會談 | 軍售個案進度、各方對海上活動的說明 |
| 科技與治理 | 先進晶片出口法案、美日衛星酬載、聯大自律武器決議 | 晶片法案最終文本及許可執行 |
| 朝鮮半島與俄烏 | 朝俄新年表態、三段節慶停火安排 | 實際履約、後續換俘及援助交付 |
| 加勒比海及第三方 | 委內瑞拉背景、OFAC 列名、安理會會議、韓方回應、軍機影片查核 | 額外軍援、資金實撥、設備安裝與正式復談均需新增證據 |
| 中東 | 聯黎部隊任務期限、波斯灣商船與能源出口差異 | 撤離進度、航運是否恢復常態 |

兩項資料更正另計。[臺海 72 小時報告](../烏俄戰爭/12-Taiwan-Strait-72h-Immediate-Warning-Dashboard.md)補足前兩日通報。[海纜報告](../專題研究/海底電纜與通信安全_脆弱性與備援分析.md)改用 12 月 30 日障礙表，臺馬三號預估修復日為 2027-12-21。動態頁面可能再次修訂，應同時比對故障日期與線路。

## 下次更新清單

1. 先查聯合國會議日誌、各國政府公告與跨區新聞，再讀既有清單。依次查臺中美日韓、北韓俄烏、菲澳與南海、加勒比海、中東航運。對每區記下查詢日期、語言、命中事件和無法核對項目。
2. 每條新聞拆出行動方、受影響方及第三國，互換主詞再查。沿「軍事、外交、制裁、援助、科技、能源與交通」逐項檢查。提到別區事件時另查當地語言來源，如古巴的 ayuda、donativo、entrega、sanciones。線索有前因就回溯至最初公告。
3. 同時記錄事件日、公告日、觀測期間及來源。核讀內文年份，排除搜尋結果中的同月舊聞。重大爭議對照不同立場，轉載同一通稿只算一個來源。只有單方說法時明列主體。
4. 依序追蹤承諾、核准、出貨、到港、交付、啟用。對照批號再加總。修復與停火同樣分列預定及實際完成。找不到公告時保留未知。
5. 對照上期未決項，檢查後續公告有無改寫舊結論。將新事實同步至總報告、各專題和摘要。歷史兵推與即時觀測分開維護。
6. 在專案根目錄執行 `node scripts/check-event-review.cjs`。此命令離線檢查本期必要主題、內部連結、來源對應與頁面資料。新一期另建預期清單；新聞蒐集、外部網址時效與事實核對仍需另行執行。

## 本期可重查的搜尋式

以下保留本輪採用的搜尋式及一筆排除案例。所有查詢另加 `before:2027-01-02`。重查其他期間時須同時更換日期過濾與關鍵字中的年月，並回到原文核對。最後一例即使有限定期間，搜尋結果仍混入 2025 年 12 月 26 日的公告。

| 方向 | 搜尋式 |
| --- | --- |
| 臺灣與美國 | `site:whitehouse.gov S. 1744 bill signed December 2026` |
| 臺灣與美國 | `site:gov.tw 2026 12月 美國 對台 軍售 115年12月 台美 after:2026-12-20` |
| 日本與中國 | `site:mod.go.jp 令和8年12月 中国 海軍 after:2026-12-18` |
| 菲律賓與中國 | `site:gov.ph West Philippine Sea December 2026 China after:2026-12-15` |
| 澳日菲美合作 | `site:minister.defence.gov.au Philippines December maritime 2026 Japan` |
| 美國與中國 | `site:reuters.com OR site:apnews.com "chip" "China" Trump veto 2026 December 30` |
| 北韓與俄羅斯 | `site:en.yna.co.kr Russia North Korea Putin "December" 2026 troops after:2026-12-15` |
| 俄羅斯與烏克蘭 | `site:president.gov.ua peace December after:2026-12-26` |
| 美國與委內瑞拉 | `site:un.org Venezuela Maduro January 2026 US capture` |
| 美國與委內瑞拉 | `Cuba China ayuda envío militar diciembre after:2026-12-27` |
| 美中與古巴制裁 | `"Cuba" "China" sanctions November 5 OFAC 2026 China entities site:treasury.gov` |
| 古巴與安理會 | `site:un.org "Cuba" "10314" December 2026 council` |
| 古巴與安理會 | `site:fmprc.gov.cn 12月 古巴 安理会 中方 援助 2026 12月30日` |
| 韓國與古巴 | `site:en.yna.co.kr "Dec. 30" "2026" North Korea Russia Kim Putin December letter` |
| 中國與古巴 | `Cuba China ayuda envío militar diciembre after:2026-12-27` |
| 黎巴嫩與聯合國 | `site:un.org UNIFIL 31 December 2026 withdrawal mandate 2027` |
| 中東航運與能源 | `site:un.org Iran Hormuz December 2026 2026-12 shipping after:2026-12-15` |
| 美國與日本 | `site:spaceforce.mil December 2026 Japan Korea space cooperation satellite` |
| 自律武器與聯合國 | `site:un.org A/RES/81/59 date vote adopted December 2026` |
| 自律武器與聯合國 | `site:un.org 2026 autonomous weapons December resolution 81 2026 lethal systems` |
| 臺海 | `site:air.mnd.gov.tw 115年12月30日 臺海 共艦` |
| 臺馬海纜 | `site:moda.gov.tw 臺馬三號 修復 115年12月30日` |
| 年份錯置，排除舊案 | `site:fmprc.gov.cn 2026 12月 台湾 军售 制裁 after:2026-12-18` |

---

## 2027-01-02 第二輪複查更新（FSIAS v4.0 情報標準化）

本期於臺北時間 `2027-01-02 17:45` 完成跨戰區 OSINT 複查，並將全站事件與風險審查納入 **ICD 203 / Admiralty Code (A1–F6) / ACH 競爭假說去重框架**，統一收錄於 `shared/intel-data-2027.js` 與 [2027-01-02 全面情報分析總報](../專題研究/2027-01-02全面情報分析總報.md)。

| 複查戰區 | 2027-01-02 新增查核重點 | Admiralty 評級 | 尚待追蹤驗證項 |
| --- | --- | :---: | --- |
| 中東與荷姆茲航運 | 美以聯合對伊朗發動「真約行動」打擊（含福爾多周邊及島嶼重型彈藥）；IRGC 宣布無限期禁止油輪停靠波斯灣與阿曼灣港口，原油期貨盤後急漲約 8% | B2 | 荷姆茲海峽實際商船通行量、P&I 戰爭險費率與東亞 LNG／原油到港實況 |
| 加勒比海與中古俄線索 | 美國四大情報首長（DNI/CIA/NSA/DIA）5 頁解密信函指出古巴／尼加拉瓜與中國（可能含俄）合作無人機，同時明載無迫近攻擊美國本土證據 | B3 | 零組件供應鏈實證、空襲後有無實質新軍援及美古外交對話進展 |
| 俄烏戰場 | 48 小時新年停火期滿，雖無大型戰略空襲，雙方互控數千起局部違約衝突（烏稱 6 死 15 傷） | C3 | 雙方傷亡獨立核驗與第三段節慶停火實際履約狀況 |
| 臺海與東北亞 | 國防部 1/1 06:00–1/2 06:00 偵獲共艦 5 艘、空飄氣球 1 顆；維持既有灰帶態勢，無強制登檢或登陸動員新增證據 | A1 | 動員、後勤與秘密通道項目維持「未知／待核 (`unknown`)」，不誤判為綠燈 |

### 標準化驗證命令

除既有 `node scripts/check-event-review.cjs` 與 `node scripts/check-history.cjs` 外，全站新增統一情報資料驗證與簡報工具：

```bash
node scripts/check-intel-system.cjs
node scripts/intel-cli.cjs verify-all
node scripts/intel-cli.cjs summary
```
