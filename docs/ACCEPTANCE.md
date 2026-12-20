# 情書打磨驗收清單（2026-12-08）

每條寫成「條件 → 驗法」。完成後在括號內填 ✅／❌ 與證據路徑。

## 1. 遊戲邏輯

| # | 條件 | 驗法 |
|---|------|------|
| L-1 | L1 不變量：16 張牌守恆（牌堆＋手牌＋棄牌＋移除＋公開移除）、當前玩家存活、分數只增不減、代幣總數 = 已結束輪數（含同分多人） | `src/__tests__/invariants.test.js`，固定種子自我對戰 ≥ 300 場，每一步檢查 |
| L-2 | 公開資料不含任何人手牌、牌堆、移除牌（輪中） | 同上，每一步對 `splitRoom(...).public` 檢查 |
| L-3 | L3 規則矩陣：規則書每條規則一列，引用條文 | `src/__tests__/ruleMatrix.test.js`；與規則書不同處列在下方「差異」 |
| L-4 | 本輪結算揭示：比牌時公開存活者手牌與棄牌總和、移除牌；淘汰獲勝時不揭示勝者手牌 | `onlineRound.test.js` |
| L-5 | 再來一局：只有房主、只在已結束的房間；保留座位，其他人回到未準備 | `onlineRoom.test.js`、`worker/test/loveServer.test.js` |

## 2. 遊戲性（L4 代理指標，`npm run sim`）

| # | 指標 | 通過範圍 |
|---|------|---------|
| G-1 | 每輪出牌數分佈（2／3／4 人） | 中位數 2 人 4–10、4 人 6–14；沒有 0 出牌的輪 |
| G-2 | 強 bot（記牌＋推理）對隨機 bot 的整場勝率（2 人） | ≥ 65% |
| G-3 | 本輪先手勝率（隨機 bot 對打，2 人） | 45%–60%（原作先手有小優勢） |
| G-4 | 決策多樣性：每種牌都被打出；衛兵猜測 2–8 都有出現 | 各牌打出率 > 0、猜測值覆蓋 7 種 |
| G-5 | 整場長度 | 2 人整場輪數中位數 8–16 |

不調整規則數值：上面都在範圍內就不改平衡；超出時寫原因再改。

## 3. UI／UX

| # | 條件 | 驗法 |
|---|------|------|
| U-1 | 桌機 1440、手機 390 各打完整場：大廳登入 → 開始 → 結果 → 再來一局 → 回大廳 | `npm run test:lobby`，截圖存 `docs/screenshots/lobby-sso/`，量測存 `roundtrip.json` 的 `checks` |
| U-2 | 所有可點擊元素 ≥ 44px | e2e 量 `getBoundingClientRect` |
| U-3 | 每輪結束有非 modal 的結算橫幅（誰贏、為什麼、揭示的手牌） | e2e 截圖＋RTL |
| U-4 | 記牌表：每種牌總數、已見數量（公開棄牌＋公開移除） | RTL |
| U-5 | 對手侍女保護、淘汰、當前回合有清楚標示 | RTL＋截圖 |
| U-6 | 沒有重疊、沒有水平捲動 | e2e 量 `scrollWidth <= innerWidth` |
| U-7 | /pixel-match 目標圖與對齊後截圖並列，量化差異在容差內（字級 ≤2px、尺寸 ≤4px） | 下表；`docs/screenshots/polish/` |

### U-7 牌桌量化差異（輪結算後、輪到自己抽牌）

目標圖：`polish/target-table-1440.png`、`polish/target-table-390.png`（Codex 生成，沿用現有紫桃漸層玻璃主題與真實牌名）。
目標側為縮放到 viewport 寬後的量測（桌機目標內容寬 1072 → 1024，×0.955）；實作側取 `roundtrip.json` 的 `checks.metrics`（DOM `offsetWidth/Height` 與 computed font-size）。
並列圖：桌機 `polish/diff-{header,opponent,banner,hand}-final.png`（上目標、下實作），手機 `polish/diff-mobile-top-final.png`、`polish/diff-mobile-summary-final.png`（左目標、右實作）。

| 元素 | 桌機 目標 | 桌機 實作 | 手機 目標 | 手機 實作 | 結果 |
|------|-----------|-----------|-----------|-----------|------|
| 頂列高 | 87 | 88 | 143 | 144 | ✅ |
| 數值字級 | 30 | 30 | 36 | 36 | ✅ |
| 輪到你了 | 165×51 / 18 | 162×52 / 18 | 196×44 / 22 | 202×44 / 20 | ✅（手機寬差見下） |
| 離開按鈕 | 128×51 / 18 | 128×52 / 18 | 113×44 / 22 | 120×44 / 20 | ✅（手機寬差見下） |
| 對手頭像 | 54 | 56 | 46 | 48 | ✅ |
| 對手名字 | 20 | 20 | 22 | 20 | ✅ |
| 對手手牌數 | 36×38 | 36×40 | 36×44 | 36×44 | ✅ |
| 公開移除 | 18 | 18 | 18 | 18 | ✅ |
| 結算勝者 | 24 | 24 | 21 | 20 | ✅ |
| 結算移除牌 | 17 | 16 | 17 | 16 | ✅ |
| 手牌標題 | 34 | 36 | 30 | 30 | ✅ |
| 手牌副標 | 19 | 18 | 18 | 18 | ✅ |
| 手牌卡 | 130×176 | 128×176 | 120×155 | 120×156 | ✅ |
| 抽牌按鈕 | 162×58 / 24 | 160×56 / 24 | 175×53 / 22 | 176×56 / 24 | ✅ |

刻意偏離（不計差異）：
- 標題與數值保留 serif 的 `font-display`（目標圖是粗黑體）。
- 頂列保留「階段」一欄與「離開遊戲」全稱（目標圖只有三欄、寫「離開」）；手機「輪到你了」是 `flex-1`，寬度跟著離開按鈕多 7px。
- 結算區保留「第 N 輪結束・原因」、比牌揭示與收起鈕（目標圖較簡化）。
- AI 目標圖整體約 5% 寬度漂移，已用縮放校正。

## 4. 上線

| # | 條件 | 驗法 |
|---|------|------|
| P-1 | PR checks 綠、合併 main | `gh pr checks` |
| P-2 | `npm run deploy:site` 部署 | wrangler 輸出版本 ID |
| P-3 | 正式站用兩個既有帳號 round-trip 打一場、按再來一局 | Playwright 對 https://game.yanchen.app，截圖（不含密碼） |
| P-4 | openspec strict validate 通過 | `npx -y @fission-ai/openspec@2.1.0 validate --specs --strict` |
| P-5 | 從 game.yanchen.app 大廳卡片進入，桌機 1440 與手機 390 各一位玩家同桌打到結算，chromium、firefox、webkit 各一場；兩邊結算標題依視角正確、手機無水平捲動、console 錯誤與失敗請求為 0 | `LIVE_ACCOUNTS_FILE=<帳號檔> node tools/vdd/prodplay.mjs <輸出資料夾>`，輸出每引擎截圖與 `report.json` |

2026-12-21 P-5 結果（正式站前端與 main 80b14fc 建置雜湊相同）：

| 引擎 | 結果 | 動作數 | console 錯誤 |
|------|------|--------|--------------|
| chromium | 打到結算 | 84 | 0 |
| firefox | 打到結算 | 96 | 21，全是大廳 webp 圖在登入跳頁時被中斷（大廳頁等 networkidle 再登入時為 0） |
| webkit | 打到結算（另補 2 場：102、90 動作，0 錯誤） | 82 | 1：`Unhandled Promise Rejection: TypeError: Spread syntax requires ...iterable not be null or undefined`，來源頁未記到，之後 2 場整局與 4 次進場都未重現 |

三、四人局正式站未跑（只有兩個驗收帳號），由本機 e2e `tests/lobby/multiplayer.ui.js` 涵蓋。

## 5. VDD 影片

播放頁：https://html.yanchen.app/love-letter-videos/ （宣傳片約 60 秒、驗收片 1–2 分鐘，正式環境真實畫面，兩位玩家雙視角）。

| 影片 | 網址 | 產生方式 |
|------|------|----------|
| 宣傳片 | https://love.yanchen.app/media/promo.mp4 | `tools/vdd/record.mjs` 錄影 → `sync.mjs` → `compose.mjs <take> promo` |
| 驗收片 | https://love.yanchen.app/media/acceptance.mp4 | 同上，`compose.mjs <take> acceptance` |

## 與規則書（AEG 2012）的差異

規則來源：Love Letter AEG 2012 英文版規則書。條文逐條對照 `src/__tests__/ruleMatrix.test.js` 的 R1～R20，線上規則（`src/services/online*.js`）與離線引擎（`src/game/`）的開局移除張數相同（2 人 4 張，3、4 人 1 張）。規則書沒寫到、本作自訂的部分如下：

| 項目 | 本作 | 依據 |
|------|------|------|
| 比牌手牌與棄牌總和都同分 | 同分者全部得代幣 | 2012 版規則書未定；採 2019 版「平手都算勝」 |
| 同輪多人同時達標 | 座位順序第一位獲勝 | 規則書未定 |
| 平手後下一輪先手 | 勝者中座位順序第一位 | 規則書「上一輪勝者先手」未涵蓋多勝者 |
| 牌局中離座 | 移出順序；剩一人直接贏整場；勝利代幣依剩餘人數 | 線上版自訂 |
| 輪結束揭示移除牌 | 揭示 | 規則書未要求；輪已結束不影響公平 |
