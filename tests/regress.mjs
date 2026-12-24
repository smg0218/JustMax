// QA에서 발견된 버그가 다시 생기지 않는지 확인하는 테스트. 사용법: node tests/regress.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from './server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await serve(fileURLToPath(new URL('..', import.meta.url))), browser = await chromium.launch();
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
  '소리 버튼을 누른 뒤에도 방향키가 먹어야 한다': async () => { const p = await open(39); await p.click('#mute'); const x = () => p.evaluate(() => [...document.querySelectorAll('#arena > .at')].find(e => e.style.width === '92px').style.left); const a = await x(); await p.keyboard.press('ArrowRight'); return await x() !== a; },
  '45번: 하나를 잡은 동안 다른 게이지는 잡히지 않아야 한다': async () => { const p = await open(45); const [x, y] = await p.at(p.locator('.thumb').nth(0)); await p.mouse.move(x, y); await p.mouse.down(); await p.locator('.thumb').nth(1).dispatchEvent('pointerdown', { pointerId: 77, button: 0, clientX: x, clientY: y }); return await p.locator('.g.drag').count() === 1; },
  '기록 지우기를 더블클릭해도 지워지지 않아야 한다': async () => { const p = await open(1); await p.pull(0); await sleep(100); await p.goto(srv.url + '#stages'); await p.waitForSelector('#wipe'); await p.dblclick('#wipe'); await sleep(100); return p.evaluate(() => JSON.parse(localStorage['justmax.v1']).cleared.length === 1); },
  '12번: 방향키를 누르고만 있어서는 풀리지 않아야 한다': async () => { const p = await open(12); await p.locator('.thumb').focus(); for (let i = 0; i < 90; i++) { await p.keyboard.down('ArrowRight'); await sleep(16); } await p.keyboard.up('ArrowRight'); return !await p.won(); },
  '27번: 긁지 않으면 키보드로 움직이지 않아야 한다': async () => { const p = await open(27); await p.locator('.thumb').first().focus(); await p.keyboard.press('ArrowRight'); return await p.val(0) === 0; },
  '41번: 끄는 도중 힌트를 닫아도 멀쩡해야 한다': async () => { const p = await open(41); await p.click('#hint'); await sleep(350); const [x, y] = await p.at('.slot .thumb'); await p.mouse.move(x, y); await p.mouse.down(); await p.keyboard.press('Escape'); await p.mouse.move(x + 1, y + 20); await p.mouse.up(); if (await p.won()) return '공짜 클리어'; await p.click('#hint'); await sleep(350); await p.pull(0); await sleep(100); return p.won(); },
  '28번: Esc로 힌트를 닫아도 처음부터가 되지 않아야 한다': async () => { const p = await open(28); await sleep(2500); await p.click('#hint'); await sleep(350); await p.click('.sheet p'); const a = await p.val(0); await p.keyboard.press('Escape'); await sleep(100); return a > 5 && await p.val(0) >= a; },
  '33번: 한계를 넘겨 기울였다 돌아오면 수평이어야 한다': async () => { const p = await open(33); await p.mouse.move(900, 460); await p.mouse.down(); await p.mouse.move(900, 760, { steps: 5 }); await p.mouse.move(900, 460, { steps: 5 }); await sleep(60); const r = await p.evaluate(() => document.querySelector('#arena > .at').style.rotate); await p.mouse.up(); return Math.abs(parseFloat(r)) < .5 || r; },
  '50번: 버전 숫자를 잡아도 크게 튀지 않아야 한다': async () => { const p = await open(50, { w: 390, h: 700 }); const [x, y] = await p.at('b.scrub'); await p.mouse.move(x, y); await p.mouse.down(); let m = 0; for (let i = 0; i < 12; i++) { m = Math.max(m, Math.abs((await p.at('b.scrub'))[0] - x)); await sleep(12); } return m < 8 || m; },
  '40번: 게임판을 누른 쪽으로, 한글 상태의 WASD로도 움직여야 한다': async () => {
    const p = await open(40, { w: 390, h: 700, touch: true }), [x, y, w] = await p.at('canvas'), d = w * .35;
    // 머리(흰 눈이 있는 칸)의 위치
    const head = () => p.evaluate(() => { const g = document.querySelector('canvas').getContext('2d'); for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) if (g.getImageData(x * 40 + 13, y * 40 + 15, 1, 1).data[0] > 240) return [x, y]; });
    const went = async act => { const a = await head(); await act(); await sleep(420); const b = await head(), f = i => { const v = (b[i] - a[i] + 13) % 13; return v > 6 ? v - 13 : v; }; return [f(0), f(1)]; };
    const tap = (dx, dy) => () => p.touchscreen.tap(x + dx * d, y + dy * d);
    const key = (code, k) => () => p.evaluate(([code, key]) => { window.dispatchEvent(new KeyboardEvent('keydown', { code, key, cancelable: true })); }, [code, k]);
    for (const [name, act, i, sign] of [['위 터치', tap(0, -1), 1, -1], ['왼쪽 터치', tap(-1, 0), 0, -1], ['아래 터치', tap(0, 1), 1, 1], ['오른쪽 터치', tap(1, 0), 0, 1], ['ㅈ', key('KeyW', 'ㅈ'), 1, -1], ['ㅁ', key('KeyA', 'ㅁ'), 0, -1], ['ㄴ', key('KeyS', 'ㄴ'), 1, 1], ['D', key('KeyD', 'D'), 0, 1]])
      { const m = await went(act); if (Math.sign(m[i]) !== sign) return `${name}: ${m}`; }
    return true;
  },
  '제목 글꼴에 게임이 쓰는 한글이 모두 들어 있어야 한다': async () => {
    const p = await open(1);
    return p.evaluate(async () => {
      const src = (await Promise.all(['index.html', 'js/app.js', 'js/core.js', ...[1, 2, 3, 4, 5].map(i => `js/stages/ch${i}.js`)].map(f => fetch(f).then(r => r.text())))).join('');
      await document.fonts.load('40px "Black Han Sans"', '가'); const c = document.createElement('canvas').getContext('2d');
      const w = (f, t) => { c.font = `40px "Black Han Sans",${f}`; return c.measureText(t).width; };
      // 글꼴에 없는 글자는 뒤에 적은 대체 글꼴에 따라 폭이 달라지거나, 빈 글자와 모양이 같다
      const draw = (f, t) => { c.canvas.width = c.canvas.height = 60; c.font = `40px ${f}`; c.fillText(t, 5, 45); return c.canvas.toDataURL(); };
      const miss = [...new Set(src.match(/[가-힣]/g))].filter(t => w('serif', t) !== w('monospace', t) || draw('"Black Han Sans",sans-serif', t) === draw('sans-serif', t));
      return !miss.length || '없는 글자: ' + miss.join('');
    });
  },
  '키보드로 힌트를 닫으면 힌트 버튼으로 돌아와야 한다': async () => { const p = await open(1); await p.locator('#hint').focus(); await p.keyboard.press('Enter'); await p.keyboard.press('Escape'); return p.evaluate(() => document.activeElement.id === 'hint'); },
};
let bad = 0;
const names = Object.keys(T);
await Promise.all([0, 1, 2].map(async () => { while (names.length) { const n = names.shift(); let r; try { r = await T[n](); } catch (e) { r = e.message.split('\n')[0]; } if (r !== true) bad++; console.log(r === true ? '✓' : '✗', n, r === true ? '' : r); } }));
await browser.close(); srv.close(); console.log(bad ? `실패 ${bad}건` : '회귀 테스트 모두 통과'); process.exit(bad ? 1 : 0);
