// 100개 스테이지를 실제 마우스 입력으로 전부 푸는 회귀 테스트.
// 사용법: node tests/solve.mjs [스테이지번호 ...]   (SIZE=390x700 처럼 화면 크기 지정 가능)
import { createRequire } from 'node:module';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { serve } from './server.mjs';
import S2 from './solve2.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const only = process.argv.slice(2).map(Number);
const sizes = (process.env.SIZE || '1100x800,390x700,360x600').split(',').map(s => s.split('x').map(Number));
process.on('unhandledRejection', () => {}); // 시간 초과로 닫힌 창에서 뒤늦게 나는 오류
const srv = await serve(fileURLToPath(new URL('..', import.meta.url)));
// ENGINE=firefox|webkit 이면 WebDriver로 진짜 Firefox / WebKitGTK를 쓴다 (tests/webdriver.mjs 참고)
const browser = process.env.ENGINE ? await (await import('./webdriver.mjs')).launch(process.env.ENGINE) : await chromium.launch();
const sleep = ms => new Promise(r => setTimeout(r, ms));

function kit(page) {
  const m = page.mouse;
  const k = {
    page, m, sleep,
    box: async sel => { const l = typeof sel === 'string' ? page.locator(sel) : sel; const b = await l.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height, l: b.x, t: b.y }; },
    // i번째 게이지의 손잡이와 양 끝 좌표
    g: i => page.evaluate(i => {
      const e = document.querySelectorAll('.arena .g, .slot .g')[i], t = e.querySelector('.thumb').getBoundingClientRect(), r = e.querySelector('.track').getBoundingClientRect();
      const a = parseFloat(e.style.getPropertyValue('--a')) * Math.PI / 180, z = parseFloat(e.style.getPropertyValue('--k')) || 1, U = +getComputedStyle(document.documentElement).getPropertyValue('--u') || 1, L = e.querySelector('.track').offsetWidth * z * U, cx = r.x + r.width / 2, cy = r.y + r.height / 2;
      return { x: t.x + t.width / 2, y: t.y + t.height / 2, a, L, at: f => 0, lo: [cx - Math.cos(a) * L / 2, cy - Math.sin(a) * L / 2], hi: [cx + Math.cos(a) * L / 2, cy + Math.sin(a) * L / 2], v: +e.querySelector('.thumb').getAttribute('aria-valuenow') };
    }, i),
    line: async (x, y, X, Y, n = 12) => { await m.move(x, y); await m.down(); for (let i = 1; i <= n; i++) await m.move(x + (X - x) * i / n, y + (Y - y) * i / n); await m.up(); },
    // i번째 게이지를 비율 f 지점까지 끈다
    pull: async (i, f = 1.04, n = 12) => { const g = await k.g(i); await k.line(g.x, g.y, g.lo[0] + (g.hi[0] - g.lo[0]) * f, g.lo[1] + (g.hi[1] - g.lo[1]) * f, n); },
    by: async (sel, dx, dy) => { const b = await k.box(sel); await k.line(b.x, b.y, b.x + dx, b.y + dy); },
    press: async sel => { const b = await k.box(sel); await m.move(b.x, b.y); await m.down(); await m.up(); },
    won: () => page.evaluate(() => document.body.dataset.state === 'cleared'),
    all: async (n, f) => { for (let i = 0; i < n; i++) await k.pull(i, f); },
    A: () => k.box('#arena'),
  };
  return k;
}

const S = {
  1: k => k.pull(0), 2: k => k.all(2), 3: k => k.all(5), 4: k => k.all(5),
  5: async k => { for (let i = 0; i < 12 && !await k.won(); i++) { const g = await k.g(0); await k.line(g.x, g.y, g.x + 260 * k.U, g.y); } },
  6: k => k.all(3), 7: async k => { for (let i = 0; i < 4; i++) await k.pull(0); },
  8: async k => { const b = await k.box('.card'); await k.line(b.x, b.y + b.h / 3, b.x + 1000, b.y); await k.all(2); },
  9: async k => { await k.pull(0); const b = await k.box('h2'); await k.line(b.l + 5, b.y, b.l + 300 * k.U, b.y); },
  10: k => k.all(4),
  11: async k => { const g = await k.g(0); await k.line(g.x, g.y, g.x - g.L, g.y); for (let t = 0; t < 4; t++) { const q = await k.g(0); if (q.v >= 100) break; await k.line(q.x, q.y, q.x - 300, q.y); } for (const i of [1, 2]) for (let t = 0; t < 9 && (await k.g(3 - i)).v < 100; t++) { const h = await k.g(i); await k.line(h.x, h.y, h.x + h.L * 1.1, h.y); } },
  12: async k => { for (let i = 0; i < 7; i++) { const g = await k.g(0); await k.m.move(g.x, g.y); if (process.env.TOUCH) { await k.m.down(); await k.m.up(); } await k.sleep(320); } await k.pull(0); },
  13: async k => { const b = await k.box('.arena > .dragme'), r = b.w * .35; let a = 0; const go = () => k.m.move(b.x + r * Math.sin(a / 57.2958), b.y - r * Math.cos(a / 57.2958)); await go(); await k.m.down(); for (let t = 0; t < 5; t++) for (let i = 0; i < 19; i++) { a += t % 2 ? -20 : 20; await go(); } await k.m.up(); },
  14: async k => { await k.pull(0); await k.page.locator('.pbtn').first().click(); await k.pull(1); },
  15: k => k.all(20),
  16: async k => { for (let i = 0; i < 60 && !await k.won(); i++) { await k.page.locator('.pbtn').dispatchEvent('pointerdown'); await k.sleep(60); } },
  17: async k => { for (let i = 0; i < 3; i++) { const b = await k.box(k.page.locator('.pbtn').nth(i)); await k.m.move(b.x, b.y); await k.page.waitForFunction(i => { const e = document.querySelectorAll('.g')[i], p = +e.style.getPropertyValue('--p'); const up = p > (e._p || 0); e._p = p; return up && p > .95; }, i); await k.m.down(); await k.m.up(); } },
  18: async k => { const J = k.page.locator('#arena > .thumb'); let b = await k.box(J.nth(1)); await k.line(b.x, b.y, b.x + 5, b.y - 100); b = await k.box(J.nth(0)); const g = await k.g(0); await k.line(b.x, b.y, g.lo[0] + 10, g.lo[1]); await k.pull(0); },
  19: async k => { const c = async (i, n) => { while (n--) await k.page.locator('.pbtn').nth(i).click(); }; await c(0, 5); await c(1, 7); },
  20: async k => { for (let i = 0; i < 5; i++) { const b = await k.box(k.page.locator('.guy:not(.ko)').first()); await k.m.move(b.x + 0, b.y - 12); await k.m.down(); await k.m.up(); } await k.pull(0); },
  21: async k => { const b = await k.box('.count'); await k.line(b.l + 5, b.y, b.l + b.w + 15, b.y); },
  22: async k => { const b = await k.A(); await k.line(b.x, b.t + b.h * .95, b.x, b.t + b.h * .1); },
  23: async k => { for (let i = 0; i < 7; i++) await k.pull(i); },
  24: async k => { const T = await k.page.locator('#arena > b').allTextContents(); await k.pull(T.indexOf('100')); },
  25: async k => { for (let i = 0; i < 4; i++) await k.by(k.page.locator('.para b').nth(i), 0, -145 * k.U); },
  26: async k => { await k.pull(1, .45); await k.pull(0); await k.pull(1); },
  27: async k => { const b = await k.box('canvas'); await k.m.move(b.l + 30, b.t + 30); await k.m.down(); for (let y = 10; y < b.h; y += 45) { await k.m.move(b.l + 5, b.t + y); await k.m.move(b.l + b.w - 5, b.t + y); await k.m.move(b.l + b.w - 5, b.t + y + 22); await k.m.move(b.l + 5, b.t + y + 22); } await k.m.up(); await k.all(3); },
  28: k => k.sleep(15800),
  29: async k => { // 깜빡이는 순서를 눈으로 보고 외운다
    const order = await k.page.evaluate(async () => { const on = () => [...document.querySelectorAll('.g')].findIndex(g => g.querySelector('.thumb').style.boxShadow); const w = () => new Promise(requestAnimationFrame); let dark = performance.now(), l = -1; for (;;) { const o = on(); if (o >= 0) { if (performance.now() - dark > 700) break; dark = performance.now(); } await w(); } const r = []; while (r.length < 5) { const o = on(); if (o >= 0 && o !== l) r.push(o); l = o; await w(); } return r; });
    for (const i of order) await k.pull(i); },
  30: async k => { const p = await k.page.evaluate(() => { const r = document.querySelector('#arena').getBoundingClientRect(), U = +getComputedStyle(document.documentElement).getPropertyValue('--u') || 1; return document.querySelector('polyline').getAttribute('points').split(' ').map(s => s.split(',').map(Number)).map(([x, y]) => [x * U + r.x, y * U + r.y]); }); await k.m.move(...p[0]); await k.m.down(); for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 20); for (let j = 1; j <= n; j++) await k.m.move(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n); } await k.m.up(); },
  31: async k => { const j = i => k.page.locator('#arena > button:not(.pbtn)').nth(i).click(), f = i => k.page.locator('.pbtn').nth(i).click(); await f(0); await j(0); await j(1); await j(0); await j(2); await f(3); await f(0); await j(0); await j(1); await j(0); await j(2); await f(0); await f(2); },
  32: async k => { for (const i of [0, 4, 5, 7]) await k.page.locator('.cell').nth(i).click(); },
  33: async k => {
    const a = await k.A(), x = a.x + a.w * .4, y0 = a.t + a.h * .58; let y = y0; await k.m.move(x, y0); await k.m.down();
    let last = null, t0 = 0;
    for (let i = 0; i < 1500 && !await k.won(); i++) {
      const s = await k.page.evaluate(() => { const b = document.querySelector('#arena > .at'); return { p: parseFloat(b.lastChild.style.left) / 100, t: performance.now() }; });
      const v = last && s.t > t0 ? (s.p - last) / ((s.t - t0) / 1000) : 0; last = s.p; t0 = s.t;
      const want = Math.max(-10, Math.min(10, (.87 - s.p) * 26 - v * 26));
      y = y0 + want / 57 * a.w * .42; await k.m.move(x, y); await k.sleep(16);
    } await k.m.up();
  },
  34: async k => { const s = await k.box('#arena > .at >> nth=2'); for (let i = 0; i < 3; i++) { const p = k.page.locator('#arena > .dragme').nth(i), b = await k.box(p); await k.line(b.x, b.y, s.x, s.y); await k.sleep(3100); const c = await k.box(p); await k.line(c.x, c.y, c.x - 60 * k.U, c.y - 130 * k.U); } },
  35: async k => { await k.by('#cap', 170 * k.U, 0); await k.all(4); },
  36: async k => { const b = await k.box('#arena > button'); await k.m.move(b.x, b.y); await k.page.evaluate(() => { window.__h = 0; }); for (let i = 0; i < 25 && !await k.won(); i++) { await k.page.waitForFunction(() => { const s = +document.querySelector('#arena > div.at:not(.g)').style.scale; const ok = s < 1.12 && s > 1 && !window.__h; window.__h = s < 1.12; return ok; }); await k.m.down(); await k.m.up(); } },
  37: async k => { const b = await k.box('#arena > .dragme'), r = b.w * .4, a0 = 40 * 6, n = 199 * 6; const P = a => [b.x + r * Math.sin(a / 57.29578), b.y - r * Math.cos(a / 57.29578)]; await k.m.move(...P(a0)); await k.m.down(); for (let a = 0; a <= n; a += 18) await k.m.move(...P(a0 + a)); await k.m.move(...P(a0 + n)); await k.m.up(); },
  38: async k => { await k.pull(1, .35); await k.pull(0); await k.pull(2, .7); await k.pull(1); await k.pull(2); },
  39: async k => { const a = await k.A(); await k.m.move(a.x, a.t + a.h * .6); await k.m.down(); let mx = a.x; for (let i = 0; i < 3000 && !await k.won(); i++) { const d = await k.page.evaluate(() => { const W = document.querySelector('#arena').clientWidth, it = [...document.querySelectorAll('#arena > .at')].filter(e => e.style.width === '32px').map(e => ({ x: parseFloat(e.style.left), y: parseFloat(e.style.top), bad: e.style.borderRadius === '5%' })), b = parseFloat([...document.querySelectorAll('#arena > .at')].find(e => e.style.width === '92px').style.left), r = 60 / W * 100; const good = it.filter(i => !i.bad && i.y < 85).sort((p, q) => q.y - p.y)[0]; let t = good ? good.x : b; for (const z of it) if (z.bad && z.y > 66 && z.y < 90 && Math.abs(z.x - t) < r) t = z.x + (z.x > 50 ? -r - 2 : r + 2); return (Math.max(8, Math.min(92, t)) - b) / 100 * W; }); mx += d; await k.m.move(mx, a.t + a.h * .6); await k.sleep(15); } await k.m.up(); },
  40: async k => {
    // 화면을 읽어 넓은 쪽으로 도는 단순한 봇
    const read = () => k.page.evaluate(() => { const c = document.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, 520, 520).data, at = (x, y) => [d[(y * 520 + x) * 4], d[(y * 520 + x) * 4 + 1], d[(y * 520 + x) * 4 + 2], d[(y * 520 + x) * 4 + 3]]; let f, h, b = []; for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { const p = at(x * 40 + 20, y * 40 + 30); if (p[3] < 9) continue; if (p[0] > 200) f = [x, y]; else { b.push(x + ',' + y); if (at(x * 40 + 13, y * 40 + 15)[0] > 240) h = [x, y]; } } return { f, h, b }; });
    const D = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }; let lastH = '';
    for (let n = 0; n < 6000 && !await k.won(); n++) {
      const { f, h, b } = await read(); if (!h || !f || h + '' === lastH) { await k.sleep(8); if (n % 40) continue; if (!h || !f) continue; } lastH = h + '';
      const B = new Set(b), w = v => (v + 13) % 13; let q = [[h, null]], seen = new Set([h + '']), key;
      while (q.length && !key) { const [p, first] = q.shift(); for (const [kk, d] of Object.entries(D)) { const t = [w(p[0] + d[0]), w(p[1] + d[1])], id = t + ''; if (seen.has(id) || B.has(id)) continue; seen.add(id); if (id === f + '') { key = first || kk; break; } q.push([t, first || kk]); } }
      if (key) await k.page.keyboard.press(key);
    }
  },
  41: async k => { await k.page.locator('#hint').click(); await k.sleep(400); await k.pull(0); },
  42: async k => { const c = i => k.page.locator('.cell').nth(i), V = { '1/2': 50, '1/5': 20, 1: 100, '3/4': 75, 0: 0, '1/4': 25 }, seen = []; for (let i = 0; i < 12; i += 2) { const on = async j => await c(j).evaluate(e => e.classList.contains('on')); await c(i).click(); await c(i + 1).click(); for (const j of [i, i + 1]) { const s = await c(j).textContent(); seen[j] = await on(j) ? null : V[s] ?? parseInt(s); } await k.sleep(900); } for (let i = 0; i < 12; i++) if (seen[i] != null) { const j = seen.indexOf(seen[i], i + 1); if (j < 0) continue; await c(i).click(); await c(j).click(); } },
  43: async k => { for (let i = 0; i < 64; i++) { const c = k.page.locator('.cell').nth(i); if (!await c.evaluate(e => e.classList.contains('on'))) await k.press(c); } },
  44: async k => { for (let i = 0; i < 3; i++) for (let t = 0; t < 12; t++) { let g = await k.g(i); await k.m.move(g.x, g.y); await k.m.down(); g = await k.g(i); await k.m.move(g.x + (g.hi[0] - g.lo[0]) * .6, g.y + (g.hi[1] - g.lo[1]) * .6); await k.m.move(g.x + (g.hi[0] - g.lo[0]) * 1.1, g.y + (g.hi[1] - g.lo[1]) * 1.1); await k.m.up(); if ((await k.g(i)).v >= 100) break; } },
  45: async k => { for (let i = 0; i < 40 && !await k.won(); i++) { const g = await k.g(i % 3); await k.line(g.x, g.y, g.hi[0] + 20, g.y); } },
  46: async k => { for (const [i, f] of [[0, 5 / 9], [1, .8], [2, 3 / 8], [3, .5], [4, .7]]) await k.pull(i, f); },
  47: async k => { const p = await k.page.evaluate(async () => { const r = [30], t = performance.now(); while (performance.now() - t < 3300) { let on = [...document.querySelectorAll('.cell')].flatMap((e, i) => (e.classList.contains('on') && !r.includes(i) ? [i] : [])); while (on.length) { const n = on.find(i => [1, 6].includes(Math.abs(i - r.at(-1)))); if (n == null) break; r.push(n); on = on.filter(i => i !== n); } await new Promise(requestAnimationFrame); } return r; }); await k.sleep(700); const c = i => k.box(k.page.locator('.cell').nth(i)); let b = await c(30); await k.m.move(b.x, b.y); await k.m.down(); for (const i of p.slice(1)) { b = await c(i); await k.m.move(b.x, b.y); } await k.m.up(); },
  48: async k => { for (let t = 0; t < 30 && !await k.won(); t++) { const g = await k.g(0), L = g.hi[0] - g.lo[0]; await k.m.move(g.x, g.y); await k.m.down(); for (const [i, to] of [[0, .375], [1, .625], [2, 1.03]]) { await k.page.waitForFunction(i => { const l = document.querySelectorAll('.lane')[i], r = l.getBoundingClientRect(), m = r.y + r.height / 2, dir = i === 1 ? -1 : 1; const U = r.width / l.offsetWidth; return [...l.children].some(c => { const q = c.getBoundingClientRect(), d = (m - q.y - q.height / 2) * dir; return d < -62 * U && d > -85 * U; }); }, i); await k.m.move(g.lo[0] + L * to, g.y, { steps: 3 }); } await k.m.up(); } },
  49: async k => {
    let b = await k.box('h2'); await k.line(b.l + 5, b.y, b.l + 215 * k.U, b.y); b = await k.box('.count'); await k.line(b.l + 4, b.y, b.l + b.w + 12, b.y);
    b = await k.box('.card'); await k.line(b.l + 30, b.y, b.l + 1100, b.y);
    await k.pull(0); let g = await k.g(1); await k.line(g.x, g.y, g.x - g.L, g.y);
    for (let i = 0; i < 9; i++) { g = await k.g(2); if (g.v >= 100) break; await k.line(g.x, g.y, g.x + 220 * k.U, g.y); }
    await k.pull(4); for (let i = 0; i < 6 && (await k.g(5)).v < 100; i++) await k.pull(5, 1.2); await k.pull(6); await k.pull(3);
  },
  50: async k => { await k.pull(0); for (let i = 0; i < 7; i++) { const b = await k.box(k.page.locator('#arena span.scrub').nth(i)); await k.line(b.x, b.y + 20, b.x, b.y - 110 * k.U); } const v = await k.box('b.scrub'); await k.line(v.x, v.y, v.x, v.y - 145 * k.U, 20); await k.pull(0); },
};

Object.assign(S, S2);

// 작업을 여러 창에 나눠 동시에 돌린다
const jobs = sizes.flatMap(([w, h]) => [...(only.length ? [] : [0, 0.5]), ...(only.length ? only : Object.keys(S).map(Number))].map(n => ({ w, h, n })));
const fails = [];
async function run({ w, h, n }, retry = false) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...(process.env.TOUCH && !process.env.ENGINE && { hasTouch: true, isMobile: true, deviceScaleFactor: 2 }) });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await ctx.addInitScript(LANG => { if (!localStorage['justmax.v1']) localStorage['justmax.v1'] = JSON.stringify({ cleared: [], skipped: [...Array(100)].map((_, i) => i + 1), extra: true, muted: true, lang: LANG }); }, process.env.GLANG);
  const page = await ctx.newPage();
  if (process.env.TOUCH && !process.env.ENGINE) { // 안드로이드 크롬처럼 마우스 대신 손가락으로
    const c = await ctx.newCDPSession(page); let x = 0, y = 0, d = false;
    const t = type => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    page.mouse.move = async (X, Y, { steps = 1 } = {}) => { const a = x, b = y; for (let i = 1; i <= steps; i++) { x = a + (X - a) * i / steps; y = b + (Y - b) * i / steps; if (d) { await t('touchMove'); } } };
    page.mouse.down = async () => { d = true; await t('touchStart'); }; page.mouse.up = async () => { d = false; await t('touchEnd'); };
  }
  const errs = [], k = kit(page), t = Date.now();
  page.setDefaultTimeout(15000);
  page.on('pageerror', e => errs.push(e.message)); page.on('console', c => c.type() === 'error' && !/net::|Failed to load/.test(c.text()) && errs.push(c.text()));
  let err = '';
  try {
    if (n === 0) { await page.goto(srv.url); await page.waitForSelector('.g'); await k.pull(0); await page.waitForSelector('.tiles'); }
    else if (n === .5) { // 50번을 깬 뒤의 처음 화면: 두 번째 게이지로 51~100을 연다
      await page.goto(srv.url + '#stages'); await page.evaluate(() => { localStorage['justmax.v1'] = JSON.stringify({ cleared: [50], skipped: [], muted: true }); location.hash = '#home'; location.reload(); });
      await sleep(300); await page.waitForSelector('.g.more'); await k.pull(1); await page.waitForSelector('[data-n="51"]:not([disabled])');
    } else {
      await page.goto(srv.url + '#stage-' + n); await page.waitForSelector('#arena .head'); await sleep(150);
      if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}/${w}-${String(n).padStart(2, '0')}.png` });
      k.U = await page.evaluate(() => +getComputedStyle(document.documentElement).getPropertyValue('--u') || 1);
      await Promise.race([S[n](k), sleep(45000).then(() => { throw Error('45초 초과'); })]).catch(async e => { if (!await k.won()) throw e; });
      await page.waitForSelector('.win', { timeout: 2500 });
    }
  } catch (e) { err = e.message.split('\n')[0]; if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}/FAIL-${w}-${n}.png` }).catch(() => {}); }
  if (page.errors) errs.push(...await page.errors().catch(() => []));
  const c = await page.textContent('.count b', { timeout: 500 }).catch(() => '?');
  await ctx.close().catch(() => {});
  if (process.env.V) console.log(`${err ? '✗' : '✓'} ${w} #${n} ${Date.now() - t}ms`);
  if (err || errs.length) fails.push({ w, h, n, retry, msg: `${w}x${h} #${n} (${c}) ${err} ${errs.join(' | ')}` });
}
const queue = [...jobs], CONC = +process.env.CONC || cpus().length * 2;
await Promise.all([...Array(CONC)].map(async () => { while (queue.length) await run(queue.shift()); }));
// 반응 속도에 의존하는 스테이지는 부하 때문에 실패할 수 있어 단독으로 한 번 더 확인하고, 재시도했다는 사실을 알린다
const again = fails.splice(0);
for (const f of again) { console.log('재시도:', f.msg); await run(f, true); }
await browser.close().catch(() => {}); srv.close();
fails.forEach(f => console.log('실패:', f.msg));
console.log(fails.length ? `${jobs.length}건 중 실패 ${fails.length}건` : `${jobs.length}건 모두 통과 (재시도 ${again.length}건)`);
process.exit(fails.length ? 1 : 0);
