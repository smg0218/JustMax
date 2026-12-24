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
    localStorage['justmax.v1'] ??= JSON.stringify({ cleared: [], skipped: [...Array(100)].map((_, i) => i + 1), extra: true, muted: true });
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
      const src = (await Promise.all(['index.html', 'js/app.js', 'js/core.js', 'js/pals.js', 'js/stages/lib.js', 'js/stages/finale.js', ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => `js/stages/ch${i}.js`)].map(f => fetch(f).then(r => r.text())))).join('');
      await document.fonts.load('40px "Black Han Sans"', '가'); const c = document.createElement('canvas').getContext('2d');
      const w = (f, t) => { c.font = `40px "Black Han Sans",${f}`; return c.measureText(t).width; };
      // 글꼴에 없는 글자는 뒤에 적은 대체 글꼴에 따라 폭이 달라지거나, 빈 글자와 모양이 같다
      const draw = (f, t) => { c.canvas.width = c.canvas.height = 60; c.font = `40px ${f}`; c.fillText(t, 5, 45); return c.canvas.toDataURL(); };
      const miss = [...new Set(src.match(/[가-힣]/g))].filter(t => w('serif', t) !== w('monospace', t) || draw('"Black Han Sans",sans-serif', t) === draw('sans-serif', t));
      const [st, pre] = [document.querySelector('style').textContent, document.querySelector('link[as=font]').getAttribute('href')];
      if (!/title-[0-9a-f]{8}\.woff2/.test(pre) || !st.includes(pre)) return '글꼴 파일 이름에 내용 표시가 없음';
      if (/…/.test(src.replace(/\/\/ .*/g, ''))) return '제목 글꼴에 없는 말줄임표(…)가 대사에 있음. ... 으로 쓰기';
      return !miss.length || '없는 글자: ' + miss.join('');
    });
  },
  '키보드로 힌트를 닫으면 힌트 버튼으로 돌아와야 한다': async () => { const p = await open(1); await p.locator('#hint').focus(); await p.keyboard.press('Enter'); await p.keyboard.press('Escape'); return p.evaluate(() => document.activeElement.id === 'hint'); },
  // ---- 1.2.0 ----
  '51번부터는 두 번째 게이지를 올려야 열린다': async () => {
    const p = await open(1), set = d => p.evaluate(d => { localStorage['justmax.v1'] = JSON.stringify(d); }, d), go = async h => { await p.goto('about:blank'); await p.goto(srv.url + h); await sleep(200); return p.evaluate(() => [document.body.dataset.screen, document.querySelectorAll('.g').length].join()); };
    await p.context().addInitScript(() => {}); await set({ cleared: [], skipped: [...Array(49)].map((_, i) => i + 1), muted: true });
    const a = [await go(''), await go('#stage-51'), await go('#stages-2')]; await set({ cleared: [50], skipped: [], muted: true }); a.push(await go(''), await go('#stage-51'));
    await go(''); await p.pull(1); await sleep(900); a.push(await p.evaluate(() => location.hash), await go('#stage-51')); await go('#stages'); await p.click('#wipe'); await sleep(600); await p.click('#wipe'); a.push(await go('#stage-51'));
    return a.join(' ') === 'home,1 list,0 list,0 home,2 list,0 #stages-2 play,1 list,0' || a.join(' ');
  },
  '72번: 상자가 어디에 있어도 풀리고, 생선으로는 안 풀린다': async () => {
    const seen = new Set(); for (let i = 0; i < 20 && seen.size < 3; i++) { const p = await open(72); const [x] = await p.at(p.getByText('빈 상자')); if (seen.has(x)) { await p.context().close(); continue; } seen.add(x); await p.getByText('빈 상자').click(); await sleep(700); await p.pull(0); if (!await p.won()) return '상자 위치 ' + x; await p.context().close(); }
    const p = await open(72); await p.getByText('생선').click(); await sleep(500); await p.pull(0); return await p.val(0) <= 30;
  },
  '72번: 한 손가락으로 고양이를 들고 있어도 통과되지 않는다': async () => {
    const p = await open(72, { w: 412, h: 785, touch: true }), c = await p.context().newCDPSession(p), [cx, cy] = await p.at('#arena > .dragme'), [gx, gy] = await p.at('.g .thumb');
    const t = (type, ...pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
    await t('touchStart', [cx, cy, 1]); for (let i = 1; i <= 8; i++) { await t('touchMove', [cx, cy + 30 * i, 1]); await sleep(10); }
    const cat = [cx, cy + 240, 1]; if ((await p.at('#arena > .dragme'))[1] < cy + 150) return '고양이가 들리지 않음';
    await t('touchStart', cat, [gx, gy, 2]); for (let i = 1; i <= 15; i++) { await t('touchMove', cat, [gx + (408 - gx) * i / 15, gy, 2]); await sleep(10); }
    const v = await p.val(0); await t('touchEnd'); return !await p.won() && v === 30 || `값 ${v}`;
  },
  '82번: 강의 왼쪽 끝을 잡고 화면 끝에 닿기 전에 놓아도 풀린다': async () => {
    for (const [w, h] of [[320, 568], [390, 700], [768, 954]]) { const p = await open(82, { w, h }), [x, y, W, H] = await p.at('[aria-label="강"]'); await p.mouse.move(x - W * .45, y - H * .23); await p.mouse.down(); await p.mouse.move(w * .12, y - H * .23, { steps: 10 }); await p.mouse.up(); await sleep(150); if (!await p.won()) return `${w}x${h}: ` + await p.textContent('.count b'); }
    return true;
  },
  '75번: 동작 줄이기에서도 컵이 움직여 보이고, 힌트를 열면 멈춘다': async () => {
    const p = await open(75); await p.emulateMedia({ reducedMotion: 'reduce' }); const pos = () => p.evaluate(() => [...document.querySelectorAll('[aria-label="컵"]')].map(c => Math.round(c.getBoundingClientRect().x)).join()), seen = new Set(); for (let i = 0; i < 60; i++) { seen.add(await pos()); await sleep(40); }
    await p.click('#hint'); await sleep(500); const a = await pos(); await sleep(1200); return seen.size > 8 && a === await pos() || `배치 ${seen.size}가지`;
  },
  '80번: 자릿수를 사지 않으면 끝나지 않는다': async () => { const p = await open(80), hit = async (t, n) => { for (let i = 0; i < n; i++) await p.evaluate(t => [...document.querySelectorAll('#arena .pbtn')].find(b => b.textContent.startsWith(t)).click(), t); }; for (const n of [10, 10, 10, 16, 19]) { await hit('+', n); await hit('강화', 1); } await hit('+', 9); await sleep(150); return !await p.won(); },
  '89번: 접시가 제자리에 있고 오른쪽 공의 번호가 보인다': async () => { const p = await open(89, { w: 390, h: 700 }), b = p.locator('.cell').first(); await b.click(); await b.click(); await sleep(500); return p.evaluate(() => { const c = getComputedStyle(document.querySelector('.cell')); return c.color !== c.backgroundColor && [...document.querySelectorAll('#arena > div')].every(e => e.getBoundingClientRect().right <= innerWidth + 2); }); },
  '92번: 화면의 말만으로 답이 하나로 정해지고 힌트와 같다': async () => {
    const p = await open(92), seen = new Set();
    for (let i = 0; i < 40; i++) {
      await p.click('#retry'); const L = await p.evaluate(() => [...document.querySelectorAll('#arena > b.at')].map(e => e.textContent).filter(t => t.startsWith('“')));
      const q = L.map((t, i) => { const m = /“(내가|(\d)번[이은]) (진짜|가짜)야/.exec(t); return [m[3] === '진짜', m[1] === '내가' ? i : m[2] - 1]; }), sol = [0, 1, 2].filter(t => q.every(([k, j], i) => (k === (j === t)) === (i === t)));
      await p.click('#hint'); await p.click('#hm'); const h = await p.locator('.sheet p').last().textContent(); await p.click('#hx'); seen.add(L.join());
      if (sol.length !== 1 || !h.includes(`진짜는 ${sol[0] + 1}번`)) return L.join(' ') + ' ' + h;
    }
    return seen.size > 5 || `문제가 ${seen.size}가지뿐`;
  },
  '92번: 한 번 맞힌 것이 여러 판으로 세지지 않는다': async () => { const p = await open(92); await p.click('#hint'); await p.click('#hm'); const j = /진짜는 (.)번/.exec(await p.locator('.sheet p').last().textContent())[1] - 1; await p.click('#hx'); await p.evaluate(j => { const t = document.querySelectorAll('.g .thumb')[j]; t.focus(); const k = key => t.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); for (let i = 0; i < 55; i++) k('ArrowRight'); for (let i = 0; i < 6; i++) { k('ArrowLeft'); k('ArrowRight'); } }, j); await sleep(100); return await p.textContent('.count b') === '1/3'; },
  '100번: 끌려가다 놓치면 그 구간부터 다시 하고, 창 크기를 바꾸거나 힌트를 열어도 이어서 할 수 있다': async () => {
    const p = await open(100, { w: 390, h: 700 }), R = '#arena > div.dragme.at', ring = () => p.evaluate(R => { const e = document.querySelector(R); if (!e || !/당신/.test(e.textContent)) return null; const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2, +e.textContent.slice(2)]; }, R);
    await p.pull(0); await p.waitForFunction(R => /당신/.test(document.querySelector(R)?.textContent), R); await sleep(100);
    const ride = async to => { let q = await ring(); await p.mouse.move(q[0], q[1]); await p.mouse.down(); for (let t = 0; t < 700; t++) { q = await ring(); if (!q || q[2] >= to) break; await p.mouse.move(q[0], q[1]); await sleep(10); } };
    await ride(20); await p.mouse.up(); await sleep(50); const a = (await ring())[2]; await ride(20); await p.evaluate(() => document.querySelector('#hint').click()); await p.mouse.up(); await p.click('#hx'); const b = (await ring())[2];
    await p.setViewportSize({ width: 768, height: 954 }); await sleep(200); const c = await ring(); await ride(100); await p.mouse.up(); await sleep(3600); return a === 14 && b === 14 && c[0] < 768 && await p.evaluate(() => /빈 상자/.test(document.querySelector('#arena').textContent)) || [a, b, c].join(' ');
  },
  '100번을 깨야 처음 화면에 마스코트와 고양이가 살고, 누르면 말하고, 끌어도 움직이지 않는다': async () => {
    for (const [w, h] of [[320, 568], [390, 700], [1366, 633], [2560, 1305]]) {
      const p = await open(1, { w, h }), home = async c => { await p.evaluate(c => { localStorage['justmax.v1'] = JSON.stringify({ cleared: c, skipped: [], extra: true, muted: true }); }, c); await p.goto('about:blank'); await p.goto(srv.url); await sleep(300); };
      await home([50]); if (await p.locator('.pal').count()) return '깨기 전에 나옴';
      await home([50, 100]); const R = () => p.evaluate(() => { const r = q => [...document.querySelectorAll(q)].map(e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }); return { pal: r('.pal'), solid: [...r('.home > .layer:first-child h1'), ...r('.g .thumb')], talk: r('.talk')[0], w: innerWidth }; });
      const a = await R(), hit = ([l, t, r, b], [L, T, X, B]) => l < X && r > L && t < B && b > T;
      if (a.pal.some(x => a.solid.some(y => hit(x, y))) || hit(a.pal[0], a.pal[1])) return `${w}x${h} 겹침`;
      for (const k of ['face', 'cat']) {
        const [x, y] = await p.at('.pal.' + k), said = new Set(); for (let i = 0; i < 6; i++) { await p.mouse.click(x, y); await sleep(200); said.add(await p.textContent('.talk')); const t = (await R()).talk; if (t[0] < 0 || t[2] > a.w) return `${w}x${h} 말풍선 잘림`; }
        await sleep(400); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x - 200, y + 60, { steps: 6 }); const [X, Y] = await p.at('.pal.' + k), t = await p.textContent('.talk'); await p.mouse.up(); await sleep(400); const [X2, Y2] = await p.at('.pal.' + k);
        if (said.size < 5 || said.has(t) || Math.hypot(X - x, Y - y) > 40 || Math.hypot(X2 - x, Y2 - y) > 1) return `${w}x${h} ${k} ${said.size} ${t} ${X - x},${Y - y}`;
      }
      await p.pull(0, 12, 2400); await sleep(900); if (!p.url().endsWith('#stages')) return `${w}x${h} 시작 안 됨`; await p.context().close();
    }
    return true;
  },
  '22번: 배경이 버튼 줄 뒤까지 화면 전체를 채운다': async () => {
    for (const [w, h] of [[320, 568], [390, 700], [1366, 633], [2560, 1305]]) {
      const p = await open(22, { w, h }), x = w * .7; await p.mouse.move(x, h - 20); await p.mouse.down(); await p.mouse.move(x, 1, { steps: 12 }); await sleep(60);
      const r = await p.evaluate(() => { const b = document.querySelector('#arena > div').getBoundingClientRect(); return [b.top, b.bottom, b.left, b.right, innerHeight, innerWidth].map(Math.round); }); await p.context().close();
      if (r[0] > 0 || r[1] < r[4] || r[2] > 0 || r[3] < r[5]) return `${w}x${h} ${r}`;
    }
    return true;
  },
  '100번을 깬 뒤 고양이 이름이 나오고, 제목을 누르면 마스코트가 대답한다': async () => {
    for (const [w, h] of [[320, 568], [390, 700], [1366, 633]]) {
      const p = await open(1, { w, h }), home = async c => { await p.evaluate(c => { localStorage['justmax.v1'] = JSON.stringify({ cleared: c, skipped: [], extra: true, muted: true }); }, c); await p.goto('about:blank'); await p.goto(srv.url); await sleep(300); };
      const word = n => p.locator('.home > .layer:first-child h1 span').nth(n).boundingBox(), hit = async n => { const b = await word(n); await p.mouse.click(b.x + b.width * .3, b.y + b.height / 2); await sleep(120); return p.textContent('.talk'); };
      await home([50]); const b = await word(1); await p.mouse.click(b.x + 20, b.y + b.height / 2); if (await p.locator('.talk').count()) return '깨기 전에 대답함';
      await home([50, 100]); const a = [await hit(1), await hit(0)], said = []; for (let i = 0; i < 7; i++) { await p.click('.pal.face'); said.push(await p.textContent('.talk')); }
      if (a[0] !== '네?' || a[1] !== '그건 제 성이에요.' || !said.includes('미니는 상자를 무척 좋아해요.') || /맥스/.test(await p.textContent('body'))) return `${w}x${h} ${a} ${said}`;
      await p.context().close();
    }
    return true;
  },
  '언어: 기본은 한국어, 바꾸면 기록은 그대로 두고 영어로, 기록을 지워도 언어는 남는다': async () => {
    const p = await open(1), H = /[가-힣]/, text = async () => (await p.textContent('#app')).replaceAll('한국어', ''), reload = f => Promise.all([p.waitForEvent('load'), f()]).then(() => sleep(150));
    await p.goto(srv.url + '#home'); await sleep(150); if (!H.test(await text())) return '기본이 한국어가 아님';
    await p.evaluate(() => { const d = JSON.parse(localStorage['justmax.v1']); d.cleared = [1, 2]; localStorage['justmax.v1'] = JSON.stringify(d); }); await reload(() => p.reload());
    await reload(() => p.click('.lang')); if (H.test(await text()) || await p.evaluate(() => document.documentElement.lang) !== 'en') return '영어로 안 바뀜';
    await p.goto(srv.url + '#stages'); await sleep(150); if (await p.locator('.tile.done').count() !== 2) return '기록이 사라짐';
    await p.click('#wipe'); await sleep(600); await p.click('#wipe'); await sleep(100); await reload(() => p.reload()); if (H.test(await text())) return '기록을 지우니 언어도 돌아감';
    await reload(() => p.click('.lang')); return H.test(await text()) && !p.url().includes('lang=');
  },
  '언어: ?lang=en 주소와, 저장이 막힌 브라우저에서도 바뀐다': async () => {
    const c = await browser.newContext(), p = await c.newPage(), en = () => p.evaluate(() => document.documentElement.lang === 'en'), sw = () => Promise.all([p.waitForEvent('load'), p.click('.lang')]).then(() => sleep(150));
    await p.goto(srv.url + '?lang=en'); await sleep(150); if (!await en()) return '주소로 안 됨'; await sw(); if (await en() || p.url().includes('lang')) return '주소로 연 뒤 한국어로 못 돌아감';
    await p.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw Error('막힘'); } }); });
    await p.goto(srv.url + '?x#home'); await sleep(150); await sw(); if (!await en()) return '저장이 막히면 안 바뀜'; await sw(); return !await en();
  },
};
let bad = 0;
const names = Object.keys(T);
await Promise.all([0, 1, 2].map(async () => { while (names.length) { const n = names.shift(); let r; try { r = await T[n](); } catch (e) { r = e.message.split('\n')[0]; } if (r !== true) bad++; console.log(r === true ? '✓' : '✗', n, r === true ? '' : r); } }));
await browser.close(); srv.close(); console.log(bad ? `실패 ${bad}건` : '회귀 테스트 모두 통과'); process.exit(bad ? 1 : 0);
