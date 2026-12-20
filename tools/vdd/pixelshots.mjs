/**
 * pixel-match 實際畫面：正式站兩帳號（A 桌機 1440×900、B 手機 390×844）截大廳有一間等待中房間、
 * 以及打完一場後的遊戲結束畫面，並量出主要元素的位置與尺寸（CSS px）。
 *
 *   LIVE_ACCOUNTS_FILE=<accounts.json> node tools/vdd/pixelshots.mjs <輸出資料夾>
 *
 * 輸出：actual-lobby-1440.png、actual-lobby-390.png、actual-gameover-1440.png、actual-gameover-390.png、boxes.json
 */
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  enter, loadAccounts, playersFor, sleep,
} from './prodSession.mjs';
import { playToEnd } from '../../tests/lobby/table.js';

const [OUT] = process.argv.slice(2);
if (!OUT) {
  console.error('用法：LIVE_ACCOUNTS_FILE=<accounts.json> node tools/vdd/pixelshots.mjs <輸出資料夾>');
  process.exit(2);
}
const ROOM = '週末情書局';
const accounts = loadAccounts();
mkdirSync(OUT, { recursive: true });

async function box(locator) {
  const b = await locator.first().boundingBox().catch(() => null);
  return b && Object.fromEntries(Object.entries(b).map(([k, v]) => [k, Math.round(v)]));
}

async function lobbyBoxes(page) {
  const card = page.locator('.room-card');
  return {
    header: await box(page.locator('header')),
    createButton: await box(page.getByRole('button', { name: '創建房間' })),
    roomCard: await box(card),
    roomName: await box(card.locator('h3')),
    joinButton: await box(card.getByRole('button', { name: '加入遊戲' })),
  };
}

async function gameOverBoxes(page) {
  const dialog = page.getByRole('dialog', { name: '遊戲結束' });
  return {
    dialog: await box(dialog),
    title: await box(dialog.locator('h2')),
    headline: await box(dialog.locator('p')),
    firstRow: await box(dialog.locator('li')),
    primaryButton: await box(dialog.getByRole('button').first()),
  };
}

async function createRoom(page) {
  await page.getByRole('button', { name: /創建/ }).first().click();
  await page.getByPlaceholder('輸入房間名稱').fill(ROOM);
  await page.getByRole('button', { name: '2 人', exact: true }).click();
  await page.locator('form button[type=submit]').click();
  await page.getByRole('heading', { name: ROOM }).waitFor();
}

async function leaveRoom(page) {
  await page.getByRole('button', { name: '離開房間' }).click();
  await page.getByTestId('header-player-name').waitFor();
}

const browser = await chromium.launch();
const [a, b] = playersFor('chromium', accounts);
const boxes = {};
try {
  await Promise.all([a, b].map((p) => enter(browser, p, accounts)));
  const shot = (p, name) => p.game.screenshot({ path: join(OUT, `actual-${name}-${p.size}.png`) });

  await createRoom(b.game);
  await a.game.getByRole('button', { name: '加入遊戲' }).first().waitFor({ timeout: 20000 });
  await sleep(800);
  await shot(a, 'lobby');
  boxes['lobby-1440'] = await lobbyBoxes(a.game);
  await leaveRoom(b.game);

  await createRoom(a.game);
  const joinButton = b.game.getByRole('button', { name: '加入遊戲' }).first();
  await joinButton.waitFor({ timeout: 20000 });
  await sleep(800);
  await shot(b, 'lobby');
  boxes['lobby-390'] = await lobbyBoxes(b.game);

  await joinButton.click();
  await b.game.getByRole('button', { name: '準備', exact: true }).click();
  await b.game.getByRole('button', { name: '取消準備' }).waitFor();
  await a.game.getByRole('button', { name: '開始遊戲' }).click();
  await playToEnd([a.game, b.game]);
  await sleep(1000);
  for (const p of [a, b]) {
    await shot(p, 'gameover');
    boxes[`gameover-${p.size}`] = await gameOverBoxes(p.game);
  }
  await b.game.getByRole('button', { name: '返回大廳' }).click();
  await a.game.getByRole('button', { name: '返回大廳' }).click();
  await a.game.getByTestId('header-player-name').waitFor();
} finally {
  writeFileSync(join(OUT, 'boxes.json'), JSON.stringify(boxes, null, 2));
  for (const p of [a, b]) await p.context?.close();
  await browser.close();
}
console.log(JSON.stringify(boxes));
