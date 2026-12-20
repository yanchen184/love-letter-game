# 情書 OpenSpec 基線報告

程式基準 `5d81d35`（v2.1.0），驗證日期 2026-12-05。規格在 `openspec/specs/`，共五份；每份末尾有需求對測試的對照表。

**基線現況（`5d81d35`）：線上對戰不能玩，也找不到公開網址。** 大廳不能建立或加入房間（UI-2、UI-3）；直接打開牌桌，開始遊戲後畫面變空白（UI-4）；跳過畫面直接呼叫服務，第一次出牌也會失敗（PLAY-8）。

## 現況：改到 Cloudflare Worker（分支 `yanchen184/love-letter-lobby-only`，2026-12-08）

以下「修復後」各輪是 Firebase 時期的紀錄。現在的架構：

- 前端與對局伺服器都在 Cloudflare Worker `love-letter`（`love.yanchen.app`）。對局伺服器是 Durable Object `LoveHub`（`worker/index.js`、`worker/loveServer.js`），走同網域 `/ws`；房間、玩家所在房間、用過的票證 `jti` 存在它的 storage。
- 身分只認大廳票證（`worker/lobbyTicket.js`）：ES256 + JWKS、`iss`、`aud=love-letter`、`exp/iat`、`jti` 只能用一次。沒有訪客登入。
- Firebase Auth、Realtime Database、Cloud Functions、`database.rules.json`、`functions/`、`tests/current-state/` 都已移除；原本由 emulator 測試覆蓋的 SEC、CONC、UI-8、UI-9、UI-12 條件，各規格對照表標為「未覆蓋」。
- 規則仍由 `src/services/onlineRoom.js` 等純函式判定，伺服器只呼叫這一份。

| 項目 | 結果 |
|---|---|
| OpenSpec 2.1.0 嚴格驗證 | ✅ 6 份通過 |
| `npx vitest run` | ✅ 22 個檔案、437 個測試 |
| `npm run test:lobby`（本機 wrangler：大廳＋情書 Worker） | ✅ 兩個大廳帳號打完整場（1440、390）、伺服器權限、錯票、重放、登出 |

重跑：

```bash
npx vitest run
npm run test:lobby
OPENSPEC_TELEMETRY=0 npx -y @fission-ai/openspec@2.1.0 validate --specs --strict
```

## 修復後（分支 `yanchen184/love-letter-openspec-audit`，2026-12-05）

`openspec/specs/` 已改寫為修復後的行為。ROOM-4～7、PLAY-8～18、UI-2～5、SEC-2、SEC-3、ENG-4～7、ENG-10 不再是缺口；新增 SEC-4～6、UI-6～11。ENG-8、ENG-9 規則不明，維持原樣（見「待決」）。

### 第二輪：手牌外洩、非成員改房、引擎缺口

- 牌局拆成 `games/{roomId}/public`（所有成員可讀）、`hands/{uid}`（只有本人可讀，含牧師的 `peek`）、`secret`（牌堆與移除的牌，客戶端不可讀）；大廳只放摘要 `lobby/{roomId}`。
- 客戶端不能直接寫 `games/`、`lobby/`、`users/`；建房、加入、準備、開局、抽牌、出牌、離開都改由 Cloud Functions（`functions/src/index.js`）在交易內檢查成員與回合後寫入。
- 斷線：`presence/{roomId}/{uid}` 由 `onDisconnect` 清除，牌桌與等待室顯示「離線」；重新整理後依 `users/{uid}/room` 回到牌桌。
- 引擎（`src/game/`）：侍女保護到自己下一回合（ENG-4）、不合法出牌復原手牌與牌堆（ENG-5）、對手全受保護時照常棄牌（ENG-6）、上一輪勝者先手（ENG-7）、還原存檔保留牌堆（ENG-10）。

### 第三輪：規則複查、牧師畫面、同時送出（2026-12-06）

- 依 AEG 2012 規則書逐條複查伯爵夫人、衛兵猜測、王子指定自己、公主被迫棄出、牌堆空時的王子、男爵平手、侍女保護、代幣門檻，線上對戰都相符。
- 修正：牌堆已空時輪到者離座，剩下的人卡在沒有牌可抽的回合；現在直接比牌結算本輪（PLAY-19）。空牌堆抽牌原本讓 Function 逾時，現在回傳「牌堆已空」（PLAY-20）。
- 新增 UI-12 牧師看牌畫面，CONC-1～4 同時送出（搶座位、重複出牌、重複抽牌、開局與離開同時發生）。

| 項目 | 結果 |
|---|---|
| OpenSpec 2.3.0 嚴格驗證 | ✅ 5 份、59 個情境，全部對到測試 |
| 規則引擎與多人服務測試（本機 emulator，含 Functions） | ✅ 51/51；CONC-1～4 為同時送出；SEC-1～6 涵蓋未登入、非成員讀手牌、讀他人 `peek`、讀 `secret`、成員改分數、非成員改房名或刪房、改大廳、改 `users/{uid}/room` |
| 畫面流程測試（本機 emulator，含 Functions） | ✅ 12/12；UI-12 牧師看牌只出現在出牌者畫面，抽牌後消失；UI-8 三人、UI-9 四人從大廳打到整場結算；UI-10 手機 390×844 無水平捲動且觸控出牌；UI-11 重新整理、關閉分頁、`setOffline` 斷網後回到牌桌，對手看到離線與恢復 |
| `npx vitest run` | ✅ 14 個檔案、363 個測試 |
| `npm run lint` | ✅ 0 警告 |
| `npm run build` | ✅ JS 778.31 kB（gzip 211.90 kB） |
| 既有 E2E（根目錄 `playwright.config.js`） | 未重跑；它預設連正式 Firebase |

線上對戰的規則改依 AEG 2012 版：兩人局移除 1 張蓋牌加 3 張明牌、侍女保護到自己下次抽牌、伯爵夫人強制、衛兵猜 2～8、王子可指定自己、沒有可指定的人時照常棄牌、牌堆抽完比手牌再比棄牌總和、牌堆空時王子的目標拿移除的牌、上一輪勝者先手。下方「原版規則來源」表的「線上對戰」欄是基線行為。

## 來源與部署版本

| 對象 | 結果 |
|---|---|
| 原始碼 | `yanchen184/board-game-love-letter`（私有），`main` 為 `5d81d35` |
| 最後一次建置 | `gh-pages` 的 `5292cfc`，2025-11-19；首頁、CSS、JS 與本機建置 `5d81d35` 的結果相同 |
| `https://yanchen184.github.io/board-game-love-letter/` | 404，GitHub Pages 未啟用 |
| `love-letter-84713.web.app`、`love-letter-84713.firebaseapp.com` | 404 |
| 其他線上網址 | **未確認**；查過的 `yanchen.app` 子網域與 `pages.dev` 都沒找到本遊戲 |
| 正式 Realtime Database 的規則與資料 | **未確認**；沒有連線 |
| `yanchen184/love-letter-server`（私有） | 另一套 Node 版本，本專案沒有引用；它的兩個 Railway 網址都是 404。只讀過部分程式，沒有測試 |

## 原版規則來源

`INITIAL.md` 引用的規則書網址已是 404。以下以 [AEG 2012 版規則書](https://web.archive.org/web/2013id_/http://www.alderac.com/tempest/files/2012/09/Love_Letter_Rules_Final.pdf)為準，因為它的 16 張牌與 7/5/4 分門檻和本專案相同。專案原本要依哪一版，**未確認**。

`src/game/` 有一套規則引擎，線上對戰用的是 `GameRoomService` 裡的另一套。下表兩欄都是基線行為；修復後線上對戰依原版，引擎除 ENG-9 外也依原版：

| 項目 | 原版 | 規則引擎 | 線上對戰 |
|---|---|---|---|
| 兩人局移除的牌 | 1 張蓋牌加 3 張明牌 | 3 張（ENG-9） | 1 張（PLAY-16） |
| 侍女保護 | 到自己的下一回合開始 | 下一位玩家回合開始就消失（ENG-4） | 同左（PLAY-11） |
| 伯爵夫人與國王或王子同時在手 | 必須打出伯爵夫人 | 與原版相同（ENG-2） | 可以打出國王（PLAY-12） |
| 衛兵猜衛兵 | 不允許 | 不允許（ENG-3） | 允許（PLAY-13） |
| 牌堆抽完 | 回合結束時比牌 | 既有單元測試通過 | 不會結束（PLAY-9） |
| 新一輪先手 | 上一輪勝者 | 固定第一位玩家（ENG-7） | 不依勝者（PLAY-17） |
| 對手全受保護 | 照常棄牌，沒有效果 | 棄牌後拋錯（ENG-6） | 未測 |

## 驗證結果

| 項目 | 結果 |
|---|---|
| OpenSpec 2.3.0 嚴格驗證 | ✅ 5 份通過 |
| 規則引擎與多人服務測試（本機 emulator） | ✅ 42/42 |
| 畫面流程測試（本機 emulator） | ✅ 5/5 |
| 既有遊戲單元測試 | ✅ 281/281 |
| `npm test` | ❌ 307 個測試通過，但 4 個檔案無法載入 |
| 既有 E2E（改接本機 emulator） | ❌ 54 個中 12 個失敗 |
| `npm run lint` | ❌ 指令參數拼錯，無法執行；改正參數後有 2 個未使用 import 的警告 |
| `npm run build` | ✅ 通過；JS 771 kB（gzip 209.66 kB） |

標「缺口」的測試斷言目前的錯誤行為，所以通過代表缺口仍在。

- `npm test` 無法載入的檔案：2 個 Playwright 測試被 Vitest 誤收，2 個 `use-cases/mcp-server` 測試缺少套件。
- 既有 E2E 的 12 個失敗都是截圖比對：repo 沒有基準圖，畫面也持續變動，截不到穩定畫面。
- 既有 E2E 共 108 個，這次用 Chrome 跑了桌面與 Pixel 5 兩組；Mobile Safari 與 Tablet 兩組沒有執行。直接執行 `npx playwright test` 會連到正式 Firebase。

當時的重跑指令（`functions/`、`tests/current-state/` 已移除，現在無法執行）：

```bash
npm --prefix functions install && npm --prefix functions run build
firebase emulators:exec --config tests/current-state/firebase.json --only auth,database,functions --project demo-love-letter "npx vitest run --silent --config tests/current-state/vitest.config.js"
firebase emulators:exec --config tests/current-state/firebase.json --only auth,database,functions --project demo-love-letter "npx playwright test --config tests/current-state/playwright.config.js"
npx -y @fission-ai/openspec@2.3.0 validate --specs --strict --no-interactive
```

本次未附資料庫截圖，原因：測試只寫入本機 emulator，結束時資料沒有保留。

## 跨遊戲教訓

| 可重用原則 | 本專案證據 | 其他專案 |
|---|---|---|
| 同一條規則只留一份程式，測試要測玩家實際用到的那份 | 引擎 281 個測試通過，線上對戰用另一套而且不能玩 | 永恆山谷 |
| Realtime Database 不保存空陣列，讀回後要補預設值 | PLAY-8、PLAY-9、PLAY-10 | 永恆山谷 |
| 按鈕可見不代表有作用，要實際點並查資料 | UI-2、UI-3 | 永恆山谷、詐賭巫師 |
| 建置成功不等於有可用的網站，要開網址確認 | `gh-pages` 有檔案，網址卻是 404 | 永恆山谷、詐賭巫師 |
| 測試要先確認連到哪個資料庫 | 既有 E2E 預設連正式 Firebase | 永恆山谷、海鹽與紙 |
| 先檢查再寫入，失敗時才不會留下改到一半的資料 | ENG-5、ENG-6 | 永恆山谷 |
| 要測到一輪與整場的最後一步 | PLAY-9、PLAY-18 | 永恆山谷 |
| 測試名稱帶條件編號，才能機械核對需求與測試 | 43 個編號都對到測試 | 永恆山谷、海鹽與紙 |
| 隱藏資訊要靠資料庫權限保護，只在畫面上蓋牌不夠 | SEC-2 | 只有本專案 |

## 未驗

- 衛兵猜測、結算畫面、王子可選自己、牧師看牌已由 UI-6、UI-7、UI-12 與 `src/__tests__/components.test.jsx` 涵蓋；觀戰按鈕仍沒有作用。
- 同時送出（CONC-1～4）從同一台機器的 Node 程序送出；真實多地網路延遲下的順序未測。
- 手機只測 Chrome 模擬 390×844；Mobile Safari 與實機未測。
- 創建房間的「私人房間」選項沒有作用。
- 三到四人局、牧師看牌畫面、同時送出目前沒有自動測試（舊 emulator 測試已隨 Firebase 移除）。

## 待決

- 規則要依 2012 版，還是新版的 21 張牌。兩人局移除張數已依兩版規則書一致的 4 張（1 蓋 + 3 公開）處理，引擎與線上對戰相同（ENG-9，PR #15）。
- 手牌與棄牌總和都相同時誰勝（ENG-8）：2012 版規則書沒有規定；引擎讓座位較前者得勝，線上對戰同分者都得代幣。
- 三人以上的局有人中途離座後，勝利所需代幣依剩下人數重算（3 人變 2 人時由 5 枚變 7 枚）；規則書沒有規定中途離座。
