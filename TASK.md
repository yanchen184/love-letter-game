# Love Letter Board Game - Task Tracking

## 🎯 Current Sprint: Phase 2 - React UI Foundation
*Sprint Duration: Week 3-4*
*Last Updated: 2025-11-16*

---

## ✅ Phase 1: Core Game Logic (COMPLETED)

### High Priority Tasks

- [x] **Initialize Project Structure** (Completed 2025-11-16)
  - ✓ Create React + Vite project
  - ✓ Setup folder structure per PLANNING.md
  - ✓ Configure ESLint
  - ✓ Configure Vitest

- [x] **Implement Card System** (Completed 2025-11-16)
  - ✓ Create Card class with properties (value, name, effect)
  - ✓ Implement all 8 card types with their specific rules
  - ✓ Add card effect validation logic
  - ✓ Unit tests for each card type (38 tests passing)

- [x] **Build Game State Manager** (Completed 2025-11-16)
  - ✓ Create GameState class
  - ✓ Implement deck initialization and shuffling (Deck class with 43 tests)
  - ✓ Add player management (2-4 players) (Player class with 47 tests)
  - ✓ Handle turn rotation logic
  - ✓ Implement round tracking

- [x] **Core Game Mechanics** (Completed 2025-11-16)
  - ✓ Turn validation system (validateTurn function)
  - ✓ Card draw mechanics
  - ✓ Card play resolution (executeCardEffect)
  - ✓ Discard pile management
  - ✓ Hand limit enforcement

- [x] **Special Rules Implementation** (Completed 2025-11-16)
  - ✓ Countess auto-discard rule (with King/Prince)
  - ✓ Princess elimination on discard
  - ✓ Guard guessing logic (cannot guess 1)
  - ✓ Baron comparison logic (ties = both survive)
  - ✓ Handmaid protection status (clears at turn START)

- [x] **Win Condition System** (Completed 2025-11-16)
  - ✓ Round end detection (deck empty or one player left)
  - ✓ Score calculation with tiebreaker (discard total)
  - ✓ Token distribution
  - ✓ Game end detection based on player count (7/5/4 tokens)
  - ✓ Victory state management

### Testing Requirements

- [x] **Unit Tests - Card Effects** (Completed 2025-11-16)
  - ✓ Guard: Test all number guesses (2-8) - 36 tests passing
  - ✓ Priest: View hand functionality
  - ✓ Baron: Comparison and elimination
  - ✓ Handmaid: Protection status
  - ✓ Prince: Forced discard mechanics
  - ✓ King: Hand swapping
  - ✓ Countess: Auto-discard trigger
  - ✓ Princess: Elimination trigger

- [x] **Integration Tests - Game Flow** (Completed 2025-11-16)
  - ✓ Full game simulation (2-4 players) - 21 integration tests passing
  - ✓ Edge cases (empty deck, all protected, Princess elimination)
  - ✓ Invalid move handling
  - ✓ State consistency checks

### **Phase 1 Summary**
- **Total Tests**: 281 tests passing (100% pass rate)
- **Modules Implemented**: 7 core modules (Card, Deck, Player, rules, cardEffects, GameState, constants)
- **Test Coverage**: All game logic thoroughly tested with unit and integration tests
- **Duration**: Completed in 1 day (2025-11-16)

---

## 📋 Phase 2: React UI Foundation (Week 3-4)

### Setup Tasks

- [ ] **Project Configuration**
  - Setup Vite with React 18.2
  - Configure CSS modules
  - Add React Router
  - Setup development proxy

- [ ] **Component Development**
  - GameBoard main container
  - PlayerHand component with card display
  - OpponentArea with hidden cards
  - DeckPile with remaining count
  - DiscardPile with card history
  - CardDisplay with flip animation

- [ ] **Interaction Systems**
  - Drag-and-drop for card play
  - Click handlers for card selection
  - Modal system for card effects
  - Turn indicator animation
  - Action confirmation dialogs

- [ ] **Responsive Design**
  - Mobile layout (portrait/landscape)
  - Tablet optimization
  - Desktop widescreen support
  - Touch gesture support
  - Viewport meta tags

- [ ] **Visual Polish**
  - Card flip animations
  - Smooth transitions
  - Hover effects
  - Loading states
  - Error states

---

## 📋 Phase 3: Firebase Integration (Week 5-6)

### Infrastructure Tasks

- [ ] **Firebase Setup**
  - Create Firebase project
  - Configure authentication providers
  - Setup Realtime Database
  - Configure hosting
  - Environment variables

- [ ] **Authentication Implementation**
  - Email/password registration
  - Google OAuth integration
  - Anonymous guest accounts
  - Password reset flow
  - Session persistence

- [ ] **Database Design**
  - Implement schema from PLANNING.md
  - Create security rules
  - Setup data validation
  - Configure indexes

- [ ] **Real-time Sync**
  - Game state listeners
  - Optimistic updates
  - Conflict resolution
  - Connection state handling
  - Offline queue

- [ ] **Security Implementation**
  - Client-side card encryption
  - Move validation rules
  - Rate limiting
  - Anti-cheat measures

---

## 📋 Phase 4: Multiplayer Features (Week 7-8)

### Feature Development

- [ ] **Lobby System**
  - Create game room
  - Join by code
  - Public game list
  - Private games
  - Spectator mode

- [ ] **Matchmaking**
  - Quick match
  - Skill-based matching
  - Region preferences
  - Bot filling option

- [ ] **Social Features**
  - In-game chat
  - Emoji reactions
  - Friend system
  - Recent players list
  - Block/report functionality

- [ ] **Game Management**
  - Turn timers (configurable)
  - Pause/resume
  - Reconnection handling
  - Forfeit option
  - Rematch feature

---

## 📋 Phase 5: Polish & Deployment (Week 9-10)

### Enhancement Tasks

- [ ] **Audio System**
  - Background music
  - Card sound effects
  - Turn notifications
  - Victory fanfare
  - Volume controls

- [ ] **Tutorial & Onboarding**
  - Interactive tutorial
  - Rule reference
  - Card effect glossary
  - Practice mode vs AI
  - Tips system

- [ ] **Statistics & Progress**
  - Win/loss tracking
  - Achievement system
  - Leaderboards
  - Match history
  - Player profiles

- [ ] **Performance Optimization**
  - Code splitting
  - Lazy loading
  - Image optimization
  - Bundle size reduction
  - Caching strategy

- [ ] **Deployment**
  - CI/CD pipeline setup
  - Environment configuration
  - Firebase deployment
  - Domain setup
  - SSL configuration

---

## 🐛 Bugs & Issues

### Critical
- None yet

### High Priority
- None yet

### Low Priority
- None yet

---

## 💡 Discovered During Work

### Technical Debt
- Items discovered during implementation

### Improvements
- Optimization opportunities found

### Feature Requests
- User feedback and suggestions

---

## 📊 Progress Metrics

### Phase Completion
- Phase 1: ✅ 100% (COMPLETED 2025-11-16)
- Phase 2: 0% (Ready to start)
- Phase 3: 0% (Blocked by Phase 2)
- Phase 4: 0% (Blocked by Phase 3)
- Phase 5: 0% (Blocked by Phase 4)

### Test Coverage
- Unit Tests: ✅ 100% (260 tests passing - Card, Deck, Player, rules, cardEffects, GameState)
- Integration Tests: ✅ 100% (21 tests passing - gameFlow scenarios)
- E2E Tests: 0% (Not applicable for Phase 1)

### Code Quality
- Total Tests: 281 (all passing)
- Test Files: 7
- Game Logic Modules: 7 (constants, Card, Deck, Player, rules, cardEffects, GameState)
- JSDoc Coverage: All functions documented

### Performance Metrics
- Bundle Size: TBD (Phase 2)
- Lighthouse Score: TBD (Phase 2)
- Load Time: TBD (Phase 2)

---

## 🔎 OpenSpec 現況盤點

- [x] **建立 OpenSpec 現況規格、情境與測試** (Added 2026-12-05, Completed 2026-12-05)
  - ✓ 結果見 `openspec/baseline-report.md`

### Discovered During Work

- [x] 大廳不能建立或加入房間（UI-2、UI-3、ROOM-4、ROOM-5）— 2026-12-05 修復
- [x] 開始遊戲後牌桌空白（UI-4）— 2026-12-05 修復
- [x] 第一次出牌就失敗，牌堆抽完也不會結束一輪（PLAY-8～18、ROOM-6、ROOM-7）— 2026-12-05 修復
- [x] 任何登入者都能看到手牌（含牧師的 `peek`）、修改或刪除房間（SEC-2、SEC-3）— 2026-12-05 修復
- [x] `src/game/` 的 ENG-4、5、6、7、10 — 2026-12-05 修復；ENG-8（完全同分）、ENG-9（兩人局移除張數）規則不明，未改
- [ ] 線上對戰（`src/services/online*.js`）與 `src/game/` 仍是兩套規則
- [x] 修正 `npm run lint` 的參數，以及 `npm test` 誤收的測試檔 — 2026-12-05 修復
- [ ] 創建房間視窗的「私人房間」選項沒有作用
- [ ] 根目錄 `playwright.config.js` 仍連正式 Firebase

## 🛠️ 修復建房、白屏與出牌

- [x] **依現況規格修復建房加房、遊戲白屏與出牌失敗，emulator 實測多人到完整結算** (Added 2026-12-05, Completed 2026-12-05)
  - ✓ 線上規則移到 `src/services/onlineRound.js`、`src/services/onlinePlay.js`，依 AEG 2012 版
  - ✓ 牌桌拆成 `GameTable`、`PlayControls`、`WaitingRoom`、`GameOver`；大廳拆出 `LobbyHeader`、`RoomList`、`DemoModeBanner`
  - ✓ 新增單元測試 35 個、元件測試 10 個；emulator 服務測試 42/42、畫面測試 7/7（UI-7 從大廳打到整場結算）

## 🔐 手牌外洩、非成員改房與引擎缺口

- [x] **修復手牌與牧師 peek 外洩、非成員可改房；修正 ENG-4～10 有依據者；實測 3–4 人、手機、斷線重連** (Added 2026-12-05, Completed 2026-12-05)
  - ✓ 牌局拆成 `games/{roomId}/public`、`hands/{uid}`、`secret`；所有寫入改走 Cloud Functions（`functions/`），規則只允許讀自己的手牌
  - ✓ emulator 服務測試 45/45（含 SEC-1～6 負向情境）；畫面測試 UI-8～11（三人、四人、手機 390×844、斷線重連）
  - ✓ 引擎修 ENG-4/5/6/7/10；ENG-8、ENG-9 規則不明，列於 `openspec/baseline-report.md`
  - 未部署規則與 Functions（部署 Functions 需 Blaze 方案）

## 🧭 規則複查、牧師畫面與同時送出

- [x] **依 AEG 2012 複查規則與多人安全，補牧師畫面與同時送出測試，修正有證據的問題** (Added 2026-12-06, Completed 2026-12-06)
  - ✓ 牌堆已空時輪到者離座改為直接比牌（PLAY-19）；空牌堆抽牌回傳「牌堆已空」（PLAY-20）
  - ✓ 新增 UI-12 牧師看牌畫面、CONC-1～4 同時送出測試

### Discovered During Work

- [ ] 中途離座後勝利所需代幣依剩下人數重算，規則書未規定（待決）
- [ ] 建房沒有頻率限制
- [ ] 同一玩家可同時是多個房間的成員，`users/{uid}/room` 只記最後一個

---

## ☁️ 對局伺服器改到 Cloudflare Worker（2026-12-08）

- [x] Worker `love-letter` 加 Durable Object `LoveHub`：WebSocket 對局伺服器，房間、發牌、出牌由伺服器裁決
- [x] 驗大廳票證：JWKS、ES256、`iss`、`aud=love-letter`、`exp`/`iat`，`jti` 只能用一次
- [x] 前端改走 `gameClient`（WebSocket，斷線自動重連並換新票證）；移除 Firebase Auth、RTDB、Cloud Functions 與訪客登入
- [x] 同一帳號不能同時坐兩間未結束的房間
- [x] e2e `npm run test:lobby`：兩個大廳帳號（桌機 1440、手機 390）打完整場、伺服器權限、錯票、登出與 DB 截圖
- [x] CI 改成 lint、vitest、build、wrangler dry-run；刪除未啟用的 GitHub Pages 部署

## 🎨 打磨：邏輯、遊戲性與 UI／UX（2026-12-08）

- [x] L1 不變量（450 場自我對戰）、L3 規則矩陣、L4 平衡指標（`npm run sim`，`docs/balance.json`）
- [x] 輪結算紀錄 `lastRound` 與非對話框的上一輪結算橫幅
- [x] 記牌表、侍女保護徽章、目標代幣
- [x] 房主再來一局（伺服器 `REMATCH`）
- [x] 可點元件 ≥44px、桌機 1440／手機 390 無水平捲動（e2e 量測寫進 `roundtrip.json`）
- [x] /pixel-match：桌機與手機目標圖、量化差異表全在容差內（`docs/ACCEPTANCE.md` U-7）
- [x] 正式站 game.yanchen.app 以兩個既有帳號 round-trip（整場、輪結算、再來一局、離開）
- [x] 手牌進場從 -90° 轉入，不再露出鏡像牌面；減少動態時只淡入

## 🧰 待修清單四項（2026-12-08）

- [x] WS 斷線自動重連並回到原局：連線 10 秒逾時、PING 後 10 秒沒回應視為斷線、網路恢復或分頁回前景立刻重連、重連中的請求等連回再送、重連成功依伺服器回報的 roomId 回到牌桌
- [x] 等待室與房間卡片顯示房號（房間 ID 尾段 6 碼）
- [x] 手機大廳標題列 390 寬不換行；登出、篩選、創建按鈕 ≥44px
- [x] 桌機記牌表與遊戲紀錄移到右欄，1280×720、1440×900 第一屏可見
- [x] 正式站驗收腳本 `tools/vdd/fixlist.mjs`（兩帳號截圖與量測，HOLD 模式驗重新部署後自動重連）

## 🧪 收尾：同時送出、三四人整場與兩人局移除張數（2026-12-09）

- [x] Worker 房間操作與逾時清理排進同一列依序執行；CONC-1～4 同時送出測試（`worker/test/loveServer.test.js`）
- [x] e2e `tests/lobby/multiplayer.ui.js`：三人打到 5 枚、四人打到 4 枚，牧師看牌只給出牌者看、下次抽牌後消失（UI-8、UI-9、UI-12）
- [x] 離線引擎兩人局改為移除 4 張（1 蓋 + 3 公開），與線上版、規則書一致（ENG-9）
- [x] 大廳 e2e 共用的玩家操作抽到 `tests/lobby/players.js`

## ✅ 正式站可玩性確認（2026-12-21）

- [x] `tools/vdd/prodplay.mjs`：正式站兩帳號從大廳卡片進場、1440／390 同桌打到結算，三引擎，輸出截圖與 `report.json`（ACCEPTANCE P-5）
- [x] 正式站前端與 main 建置雜湊比對一致
- [x] VDD 影片重錄（含 PR #13～#15 修正）：12-21 重錄，驗收片 1:57、宣傳片 1:00（PR #16）
- [x] 大廳、結算畫面 1440／390 pixel-match 目標稿與對照（PR #17 #18，`docs/ACCEPTANCE.md` U-8）


### Decision Log
- 2025-11-16: Project initialized, PLANNING.md created
- 2025-11-16: Phase 1 completed - All 281 tests passing
- 2025-11-16: Implemented all 8 card effects with comprehensive test coverage
- 2025-11-16: Critical rules tested: Countess auto-discard, Princess elimination, Guard restrictions, Baron ties, Handmaid protection timing

### Blockers
- None currently

### Dependencies
- Firebase project creation needed (Phase 3)
- Art assets needed for cards (Phase 2)
- Sound effects needed (Phase 5)

---

*Use this document to track all development tasks. Update status immediately upon completion.*
*Add new tasks as they're discovered during development.*
*Mark blockers clearly and escalate if needed.*