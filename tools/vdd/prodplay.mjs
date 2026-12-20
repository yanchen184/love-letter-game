/**
 * 正式站可玩性驗收：兩個既有大廳帳號從 game.yanchen.app 卡片進入情書，A 桌機 1440×900、B 手機 390×844，
 * 同桌開兩人局只用畫面打到「遊戲結束」，依各自視角斷言結算標題。每個瀏覽器引擎跑一局，
 * 記錄 console error、頁面例外、失敗請求、白屏與手機水平溢出。帳號名稱換成「玩家 A／玩家 B」、登入欄位模糊。
 *
 *   LIVE_ACCOUNTS_FILE=<accounts.json> node tools/vdd/prodplay.mjs <輸出資料夾> [chromium,firefox,webkit]
 *
 * 輸出：<引擎>-*.png、report.json
 */
import { chromium, firefox, webkit } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  enter, loadAccounts, playersFor, sleep,
} from './prodSession.mjs';
import { playToEnd } from '../../tests/lobby/table.js';

const [OUT, ENGINES = 'chromium,firefox,webkit'] = process.argv.slice(2);
const ENGINE = { chromium, firefox, webkit };
const MID_GAME_ACTION = 12;

if (!OUT || !process.env.LIVE_ACCOUNTS_FILE) {
  console.error('用法：LIVE_ACCOUNTS_FILE=<accounts.json> node tools/vdd/prodplay.mjs <輸出資料夾> [引擎清單]');
  process.exit(2);
}
const accounts = loadAccounts();
mkdirSync(OUT, { recursive: true });

const pageState = (page) => page.evaluate(() => ({
  textLength: document.body.innerText.trim().length,
  horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
}));

async function runEngine(engine) {
  const browser = await ENGINE[engine].launch();
  const players = playersFor(engine, accounts);
  const [a, b] = players;
  const shot = (p, name) => p.game.screenshot({ path: join(OUT, `${engine}-${p.key}-${name}-${p.size}.png`) });
  const result = { engine, started: new Date().toISOString() };
  try {
    await Promise.all(players.map((p) => enter(browser, p, accounts)));
    result.lobby = { A: await pageState(a.game), B: await pageState(b.game) };
    await Promise.all(players.map((p) => shot(p, 'lobby')));

    const roomName = `驗收-${engine}`;
    await a.game.getByRole('button', { name: /創建/ }).first().click();
    await a.game.getByPlaceholder('輸入房間名稱').fill(roomName);
    await a.game.getByRole('button', { name: '2 人', exact: true }).click();
    await a.game.locator('form button[type=submit]').click();
    await a.game.getByRole('heading', { name: roomName }).waitFor();
    const join = b.game.getByRole('button', { name: '加入遊戲' }).first();
    await join.waitFor({ timeout: 20000 });
    await join.click();
    await b.game.getByRole('button', { name: '準備', exact: true }).click();
    await b.game.getByRole('button', { name: '取消準備' }).waitFor();
    await Promise.all(players.map((p) => shot(p, 'waiting')));
    await a.game.getByRole('button', { name: '開始遊戲' }).click();

    let midShot = false;
    result.actions = await playToEnd([a.game, b.game], async (count) => {
      if (!midShot && count >= MID_GAME_ACTION) {
        midShot = true;
        await Promise.all(players.map((p) => shot(p, 'table')));
        result.table = { A: await pageState(a.game), B: await pageState(b.game) };
      }
    });
    await sleep(800);
    await Promise.all(players.map((p) => shot(p, 'result')));
    const headline = (p) => p.game.getByRole('dialog', { name: '遊戲結束' }).locator('p').first().innerText();
    result.headlines = { A: await headline(a), B: await headline(b) };
    const winners = Object.values(result.headlines).filter((h) => h.includes('你贏得遊戲'));
    const losers = Object.values(result.headlines).filter((h) => !h.includes('🎉') && /玩家 [AB] 贏得遊戲/.test(h));
    result.perViewerResultOk = winners.length === 1 && losers.length === 1;

    await b.game.getByRole('button', { name: '返回大廳' }).click();
    await a.game.getByRole('button', { name: '返回大廳' }).click();
    await a.game.getByTestId('header-player-name').waitFor();
    result.ok = result.perViewerResultOk;
  } catch (e) {
    result.ok = false;
    result.error = String(e).slice(0, 500);
    await Promise.all(players.filter((p) => p.game).map((p) => shot(p, 'error').catch(() => {})));
  } finally {
    result.errors = Object.fromEntries(players.map((p) => [p.key, p.log]));
    for (const p of players) await p.context?.close();
    await browser.close();
  }
  result.finished = new Date().toISOString();
  return result;
}

const report = [];
for (const engine of ENGINES.split(',')) {
  const r = await runEngine(engine);
  report.push(r);
  const errs = Object.values(r.errors).reduce((n, l) => n + l.consoleErrors.length + l.pageErrors.length, 0);
  const fails = Object.values(r.errors).reduce((n, l) => n + l.failedRequests.length, 0);
  console.log(`${engine}: ok=${r.ok} actions=${r.actions ?? '-'} errors=${errs} failedRequests=${fails} ${r.error ?? ''}`);
}
writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 2));
const clean = (r) => Object.values(r.errors).every((l) => !l.consoleErrors.length && !l.pageErrors.length && !l.failedRequests.length);
process.exit(report.every((r) => r.ok && clean(r)) ? 0 : 1);
