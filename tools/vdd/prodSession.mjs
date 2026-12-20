/**
 * 正式站兩帳號共用流程：從 game.yanchen.app 登入、點情書卡片開新分頁，回到情書大廳。
 * 帳號名稱換成「玩家 A／玩家 B」、登入欄位模糊。prodplay.mjs 與 pixelshots.mjs 共用。
 */
import { readFileSync } from 'node:fs';
import { maskScript } from './mask.js';

export const LOBBY = 'https://game.yanchen.app';
export const GAME = 'https://love.yanchen.app';
export const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });

export function loadAccounts() {
  if (!process.env.LIVE_ACCOUNTS_FILE) throw new Error('需要環境變數 LIVE_ACCOUNTS_FILE');
  return JSON.parse(readFileSync(process.env.LIVE_ACCOUNTS_FILE, 'utf8'));
}

/** firefox 不支援 isMobile，手機只設尺寸與觸控 */
export function playersFor(engine, accounts) {
  const mobile = engine === 'firefox' ? { hasTouch: true } : { isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
  return [
    { key: 'A', account: accounts.a, size: '1440', viewport: { width: 1440, height: 900 }, options: {} },
    { key: 'B', account: accounts.b, size: '390', viewport: { width: 390, height: 844 }, options: mobile },
  ];
}

export function watchErrors(page, log) {
  const origin = () => new URL(page.url()).host;
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const at = m.location();
    log.consoleErrors.push(`[${origin()}] ${m.text().slice(0, 300)} @${at.url?.split('?')[0]}:${at.lineNumber}`);
  });
  page.on('pageerror', (e) => log.pageErrors.push(`[${origin()}] ${String(e).slice(0, 200)} ${e.stack?.slice(0, 400) ?? ''}`));
  // 登入後換頁會取消大廳還在載的卡片圖（ERR_ABORTED／NS_BINDING_ABORTED／cancelled），分開記，不算失敗
  page.on('requestfailed', (r) => {
    const reason = r.failure()?.errorText ?? '';
    const bucket = /ABORTED|cancelled/i.test(reason) ? log.abortedRequests : log.failedRequests;
    bucket.push(`${reason} ${r.url().split('?')[0]}`);
  });
  page.on('response', (r) => { if (r.status() >= 400) log.failedRequests.push(`${r.status()} ${r.url().split('?')[0]}`); });
}

export async function enter(browser, p, accounts) {
  const aliases = [[accounts.a.name, '玩家 A'], [accounts.b.name, '玩家 B']];
  p.log = { consoleErrors: [], pageErrors: [], failedRequests: [], abortedRequests: [] };
  p.context = await browser.newContext({ viewport: p.viewport, ...p.options, locale: 'zh-TW' });
  await p.context.addInitScript(maskScript, { aliases });
  const page = await p.context.newPage();
  watchErrors(page, p.log);
  await page.goto(`${LOBBY}/`);
  await page.locator('a[href^="/login"]:visible').first().click();
  const form = page.locator('#form-login');
  await form.locator('input[name=email]').fill(p.account.email);
  await form.locator('input[name=password]').fill(p.account.password);
  await form.locator('button[type=submit]').click();
  await page.waitForURL((u) => !u.pathname.startsWith('/login'));
  const popup = p.context.waitForEvent('page');
  await page.locator(`a[href="${GAME}/"]:visible`).first().click();
  p.game = await popup;
  watchErrors(p.game, p.log);
  p.game.on('dialog', (d) => d.accept().catch(() => {}));
  const lobby = p.game.getByTestId('header-player-name');
  // 上一輪若留在房間或對局裡，先離開回到大廳
  const leave = p.game.getByRole('button', { name: /^(返回大廳|離開房間|離開遊戲)$/ });
  await lobby.or(leave.first()).first().waitFor({ timeout: 30000 });
  for (let i = 0; i < 5 && !(await lobby.isVisible()); i += 1) {
    await leave.first().click({ timeout: 5000 }).catch(() => {});
    await lobby.waitFor({ timeout: 5000 }).catch(() => {});
  }
  await lobby.waitFor({ timeout: 5000 });
  await sleep(1200);
}
