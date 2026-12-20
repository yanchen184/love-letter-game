/**
 * 兩支影片的分鏡：由 events.json 的牌局事件決定每段的牆鐘區間、倍速與字幕。
 * 時間單位一律是毫秒牆鐘（Date.now()）。
 */
const S = 1000;

const CARD_EFFECT = {
  1: '衛兵：猜對手的手牌，猜中就淘汰對方',
  2: '牧師：偷看對手的手牌',
  3: '男爵：和對手比手牌大小，小的出局',
  4: '侍女：到自己下回合前不會被指定',
  5: '王子：指定一人棄掉手牌重抽',
  6: '國王：和對手交換手牌',
  7: '伯爵夫人：和國王或王子同在手上時必須打出',
};

function index(meta) {
  const ev = meta.events;
  const step = (label, player) => ev.find((e) => e.kind === 'step' && e.label === label && (!player || e.player === player));
  const rounds = ev.filter((e) => e.kind === 'round');
  const plays = ev.filter((e) => e.kind === 'play').map((e) => {
    const after = ev.find((x) => x.kind === 'log' && x.player === e.player && x.t >= e.t);
    return { ...e, value: Number(e.label.split(' ')[0]), logLine: after?.label ?? '' };
  });
  const gamePage = (player) => meta.videos.find((v) => v.player === player && v.role === 'game');
  return { ev, step, rounds, plays, gamePage };
}

const logCaptions = (plays, from, to) => plays
  .filter((p) => p.t > from && p.t <= to && p.logLine)
  .map((p) => ({ t: p.t, text: p.logLine.replace(/^🎉\s*/, '') }));

const recordedDate = (meta) => new Date(meta.started).toLocaleDateString('sv-SE', { timeZone: 'Asia/Taipei' });

export function acceptancePlan(meta) {
  const { step, rounds, plays, gamePage } = index(meta);
  const gameStart = Math.max(gamePage('A').start, gamePage('B').start);
  const started = step('game-started').t;
  const over = step('game-over').t;
  const back = step('back-to-lobby').t;
  const r1 = rounds[0].t;
  const lastRound = rounds.at(-1).t;
  const midSpan = lastRound - r1;
  const midSpeed = Math.max(4, Math.ceil(midSpan / S / 24));
  const finalSpan = over - lastRound;
  const finalSpeed = Math.max(2, Math.ceil(finalSpan / S / 30));
  return [
    {
      type: 'card', duration: 4,
      lines: [
        { text: '情書 Love Letter', y: 360, size: 96 },
        { text: '正式環境驗收片：兩位玩家從大廳登入，打完一整場', y: 520, size: 48, color: '0xe6dcff' },
        { text: `game.yanchen.app → love.yanchen.app｜錄製 ${recordedDate(meta)}`, y: 620, size: 36, color: '0xbfb3d9' },
        { text: '帳號名稱以「玩家 A／玩家 B」遮蓋，email 與密碼欄位模糊處理', y: 690, size: 32, color: '0xbfb3d9' },
      ],
    },
    {
      type: 'clip', role: 'lobby', speed: 1, from: step('lobby-home', 'A').t - 0.8 * S, to: gameStart + 0.2 * S,
      title: '① 從遊戲大廳登入',
      captions: [
        { t: step('lobby-home', 'A').t, text: '兩位玩家同時打開 game.yanchen.app' },
        { t: step('login-form', 'A').t, text: '輸入大廳帳號（email、密碼欄位已模糊）', hold: 5 },
        { t: step('logged-in', 'A').t, text: '登入成功，點情書的「開始遊戲」' },
      ],
    },
    {
      type: 'clip', speed: 1, from: gameStart + 0.3 * S, to: started + 2.5 * S,
      title: '② 進入情書、開房、準備、開始',
      captions: [
        { t: step('game-lobby', 'A').t, text: '用大廳帳號自動登入情書，右上角顯示玩家名稱' },
        { t: step('room-created').t - 2.5 * S, text: '玩家 A 建立兩人房「情書對決」', hold: 3.2 },
        { t: step('joined').t - 1.2 * S, text: '玩家 B 在房間列表加入' },
        { t: step('ready').t - 0.6 * S, text: '玩家 B 按「準備」' },
        { t: started - 1 * S, text: '玩家 A 開始遊戲，各自看到自己的手牌', hold: 3.4 },
      ],
    },
    {
      type: 'clip', speed: 2, from: started + 2.5 * S, to: r1 + 3.5 * S,
      title: '③ 第 1 輪：抽牌、選牌、指定目標、出牌',
      captions: [
        ...logCaptions(plays, started, r1),
        { t: r1, text: rounds[0].label.replace(/｜$/, ''), hold: 3.5 },
      ],
    },
    {
      type: 'clip', speed: midSpeed, from: r1 + 3.5 * S, to: lastRound + 3 * S,
      title: `④ 第 2–${rounds.length} 輪`,
      note: '中間各輪整段快轉，沒有剪掉任何回合',
      captions: rounds.slice(1).map((r) => ({ t: r.t, text: r.label.replace(/｜$/, ''), hold: 1.6 })),
    },
    {
      type: 'clip', speed: finalSpeed, from: lastRound + 3 * S, to: over + 0.5 * S,
      title: `⑤ 第 ${rounds.length + 1} 輪：決勝`,
      captions: logCaptions(plays, lastRound, over),
    },
    {
      type: 'clip', speed: 1, from: over + 0.5 * S, to: back + 1 * S,
      title: '⑥ 結算與返回大廳',
      captions: [
        { t: over + 0.5 * S, text: '遊戲結束：雙方看到同一份排名與代幣數', hold: 4 },
        { t: back - 4 * S, text: '兩位玩家按「返回大廳」，房間不留在正式站', hold: 5 },
      ],
    },
    {
      type: 'card', duration: 3,
      lines: [
        { text: '驗收完成', y: 400, size: 80 },
        { text: `${rounds.length + 1} 輪・${plays.length} 次出牌・兩個視角同步錄製`, y: 540, size: 44, color: '0xe6dcff' },
      ],
    },
  ];
}

export function promoPlan(meta) {
  const { step, rounds, plays, gamePage } = index(meta);
  const gameStart = Math.max(gamePage('A').start, gamePage('B').start);
  const started = step('game-started').t;
  const over = step('game-over').t;
  const seen = new Set();
  const highlights = plays.filter((p) => {
    if (seen.has(p.value) || !CARD_EFFECT[p.value] || p.t < started + 3 * S || p.t > over - 12 * S) return false;
    seen.add(p.value);
    return true;
  }).sort((x, y) => x.t - y.t);
  const r1 = rounds[0];
  const montageFrom = Math.max(r1.t + 4 * S, highlights.at(-1).t + 2 * S);
  const montageTo = over - 7 * S;
  return [
    {
      type: 'card', duration: 3,
      lines: [
        { text: '情書 Love Letter', y: 390, size: 110 },
        { text: '雙人線上對決・桌機手機都能玩', y: 560, size: 52, color: '0xe6dcff' },
      ],
    },
    {
      type: 'clip', speed: 2, from: gameStart + 0.5 * S, to: started + 1.5 * S,
      title: '開房、加入、準備，馬上開打',
      captions: [{ t: started - 1 * S, text: '每位玩家只看得到自己的手牌', hold: 3 }],
    },
    ...highlights.map((p) => ({
      type: 'clip', speed: 1.35, from: p.t - 4.2 * S, to: p.t + 1.3 * S,
      title: CARD_EFFECT[p.value],
      captions: [{ t: p.t - 0.2 * S, text: p.logLine.replace(/^🎉\s*/, ''), hold: 2.2 }],
    })),
    {
      type: 'clip', speed: 1, from: r1.t - 1 * S, to: r1.t + 3 * S,
      title: '一輪結束，勝者拿下代幣',
      captions: [{ t: r1.t, text: r1.label.replace(/｜$/, ''), hold: 3 }],
    },
    {
      type: 'clip', speed: Math.max(8, Math.ceil((montageTo - montageFrom) / S / 6)), from: montageFrom, to: montageTo,
      title: '先拿到 7 枚代幣的人贏',
      captions: [],
    },
    {
      type: 'clip', speed: 1.5, from: over - 7 * S, to: over + 3.5 * S,
      title: '決勝！',
      captions: [{ t: over, text: '遊戲結束，公布排名', hold: 3 }],
    },
    {
      type: 'card', duration: 4,
      lines: [
        { text: '現在就開一局', y: 400, size: 96 },
        { text: 'game.yanchen.app', y: 560, size: 64, color: '0xffd34d' },
      ],
    },
  ];
}
