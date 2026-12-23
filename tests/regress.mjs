// QA에서 발견된 버그가 다시 생기지 않는지 확인하는 테스트. 사용법: node tests/regress.mjs
import { createRequire } from 'node:module';
import { serve } from './server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await serve(new URL('..', import.meta.url).pathname), browser = await chromium.launch();
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function open(n, { w = 1100, h = 800, hz, touch } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await ctx.addInitScript(({ hz }) => {
    localStorage['justmax.v1'] ??= JSON.stringify({ cleared: [], skipped: [...Array(50)].map((_, i) => i + 1), muted: true });
    if (hz) { window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 1000 / hz); window.cancelAnimationFrame = clearTimeout; }
  }, { hz });
  const p = await ctx.newPage(); await p.goto(srv.url + '#stage-' + n); await p.waitForSelector('#arena .head'); await sleep(120);
  p.val = i => p.locator('.g .thumb').nth(i).getAttribute('aria-valuenow').then(Number);
  p.at = async s => { const b = await (typeof s === 'string' ? p.locator(s).first() : s).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2, b.width, b.height]; };
  p.pull = async (i, steps = 12, dx = 1200) => { const [x, y] = await p.at(p.locator('.g .thumb').nth(i)); const X = Math.min(w - 2, x + dx); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(X, y, { steps }); await p.mouse.up(); };
  p.won = () => p.evaluate(() => document.body.dataset.state === 'cleared');
  return p;
}
const T = {
  '6번: 144Hz에서도 새야 한다': async () => { const p = await open(6, { hz: 144 }); await p.pull(0); await sleep(5500); return await p.val(0) < 80; },
  '45번: 천천히 끌어도 옆 게이지가 물러나야 한다': async () => { const p = await open(45); for (const i of [0, 1, 2]) await p.pull(i, 280); return !await p.won() && await p.val(0) <= 51; },
  '힌트를 연 동안 무대가 조작되지 않아야 한다': async () => { const p = await open(48, { h: 900 }); await p.click('#hint'); await p.pull(0); return await p.val(0) === 0; },
  '힌트를 닫으면 다시 조작돼야 한다': async () => { const p = await open(1); await p.click('#hint'); await p.click('#hx'); await p.pull(0); await sleep(100); return p.won(); },
  '힌트 더 보기 연타로 건너뛰어지지 않아야 한다': async () => { const p = await open(5); await p.click('#hint'); const [x, y] = await p.at('#hm'); await p.mouse.click(x, y, { clickCount: 3, delay: 20 }); await sleep(200); return p.url().endsWith('#stage-5'); },
  '건너뛰기는 두 번 확인 후 동작해야 한다': async () => { const p = await open(5); await p.click('#hint'); await p.click('#hm'); await sleep(700); await p.click('#hs'); await sleep(500); await p.click('#hs'); await sleep(100); return p.url().endsWith('#stage-6'); },
  '48번: 막 휘둘러서는 거의 통과할 수 없어야 한다': async () => { const p = await open(48); let n = 0; for (let i = 0; i < 12; i++) { await sleep(137); await p.pull(0, 8); await sleep(40); if (await p.won()) { n++; await p.reload(); await p.waitForSelector('#arena .head'); await sleep(200 + i * 90); } } return n <= 5 || `12번 중 ${n}번 통과`; },
  '10번: 터치로 문질러도 손전등이 따라와야 한다': async () => {
    const p = await open(10, { w: 390, h: 700, touch: true }), c = await p.context().newCDPSession(p);
    const t = (type, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 200, y }] });
    await t('touchStart', 200); for (let y = 220; y <= 600; y += 20) { await t('touchMove', y); await sleep(16); } await t('touchEnd');
    return parseFloat(await p.evaluate(() => document.querySelector('.dark').style.getPropertyValue('--y'))) > 550;
  },
  '27번: 화면 크기가 바뀌어도 긁은 자리가 남아야 한다': async () => {
    const p = await open(27, { w: 390, h: 700 }), [x, y] = await p.at('canvas'); await p.mouse.move(x - 80, y); await p.mouse.down(); await p.mouse.move(x + 80, y, { steps: 9 }); await p.mouse.up();
    const n = () => p.evaluate(() => { const c = document.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] < 40; return n; });
    const a = await n(); await p.setViewportSize({ width: 390, height: 640 }); await sleep(200); return a > 3000 && await n() > a * .7;
  },
  '두 탭을 열어도 기록이 지워지지 않아야 한다': async () => { const p = await open(1), q = await p.context().newPage(); await q.goto(srv.url + '#stage-1'); await q.waitForSelector('#mute'); await p.pull(0); await sleep(150); await q.click('#mute'); return p.evaluate(() => JSON.parse(localStorage['justmax.v1']).cleared.includes(1)); },
  '12번: 키보드로도 쫓아가야 풀려야 한다': async () => { const p = await open(12); await p.locator('.thumb').focus(); for (let i = 0; i < 52; i++) await p.keyboard.press('ArrowRight'); return !await p.won() && await p.val(0) < 50; },
  '18번: 창이 작아져도 손잡이가 화면 안에 있어야 한다': async () => { const p = await open(18, { w: 1000, h: 900 }), [x, y] = await p.at(p.locator('#arena > .thumb').nth(2)); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(940, 850, { steps: 4 }); await p.mouse.up(); await p.setViewportSize({ width: 500, height: 700 }); await sleep(100); const [X, Y] = await p.at(p.locator('#arena > .thumb').nth(2)); return X < 500 && Y < 700; },
};
let bad = 0;
const names = Object.keys(T);
await Promise.all([0, 1, 2].map(async () => { while (names.length) { const n = names.shift(); let r; try { r = await T[n](); } catch (e) { r = e.message.split('\n')[0]; } if (r !== true) bad++; console.log(r === true ? '✓' : '✗', n, r === true ? '' : r); } }));
await browser.close(); srv.close(); console.log(bad ? `실패 ${bad}건` : '회귀 테스트 모두 통과'); process.exit(bad ? 1 : 0);
