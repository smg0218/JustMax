// 41~50: 진짜 최대
import { tr } from '../i18n.js';
import { clamp, shuffle } from '../core.js';
import { sfx } from '../sound.js';

export default [
  { title: tr('막막함', 'Stuck'), sub: tr('힌트를 보는 건 부끄러운 일이 아닙니다.', 'There is no shame in asking for a hint.'), win: tr('도움을 청할 줄 아는 분이군요.', 'You know how to ask for help.'),
    hints: [tr('게이지는 여기 있었습니다. 끝까지 당기세요.', 'The gauge was here all along. Pull it to the end.')],
    setup(s) { s.hintSlot = document.createElement('div'); s.gauge({ parent: s.hintSlot, y: 45, len: .7 }); } },

  { title: tr('짝 맞추기', 'Pairs'), sub: tr('값이 같은 것끼리 짝지으세요.', 'Match equal values.'),
    hints: [tr('카드 두 장을 뒤집어 같은 값이면 남습니다. 표기는 다를 수 있습니다.', 'Flip two cards. If the values are equal, they stay. They may be written differently.'), tr('1/2은 50%, 1/4은 25%, 1/5은 20%, 3/4은 75%, 1은 100%, 0은 0%입니다.', '1/2 is 50%, 1/4 is 25%, 1/5 is 20%, 3/4 is 75%, 1 is 100% and 0 is 0%.')],
    setup(s) {
      const D = shuffle([['1/2', 50], ['50%', 50], ['1/5', 20], ['20%', 20], ['1', 100], ['100%', 100], ['3/4', 75], ['75%', 75], ['0', 0], ['0%', 0], ['1/4', 25], ['25%', 25]]), F = D.map(d => d[0]), V = D.map(d => d[1]);
      const box = s.el('div', 'at', { x: 50, y: 59 }); box.style.cssText += ';width:min(92%,440px);height:74%;display:grid;grid-template-columns:repeat(3,1fr);gap:10px';
      const ok = new Set(); let open = [], lock = false;
      const cs = F.map((_, i) => { const b = s.el('button', 'cell', {}, box); b.style.cssText = 'position:static;font-size:30px'; s.on(b, 'click', () => {
        if (lock || ok.has(i) || open.includes(i)) return;
        open.push(i); sfx.pop(); draw();
        if (open.length < 2) return;
        if (V[open[0]] === V[open[1]]) { open.forEach(k => ok.add(k)); open = []; sfx.max(); draw(); } else { lock = true; s.after(800, () => { open = []; lock = false; draw(); }); }
      }); return b; });
      const draw = () => cs.forEach((b, i) => { const up = ok.has(i) || open.includes(i); b.textContent = up ? F[i] : '?'; b.classList.toggle('on', ok.has(i)); b.classList.toggle('bad', open.includes(i)); b.setAttribute('aria-label', up ? F[i] : tr(`${i + 1}번 카드`, `Card ${i + 1}`)); });
      [50, 20, 100, 75, 0, 25].forEach(v => s.goal(() => ok.has(V.indexOf(v)))); draw();
    } },

  { title: tr('예순네 개', 'Sixty-four'), sub: tr('이미 채운 칸을 지나가면 다시 비워집니다.', 'Passing over a filled cell empties it again.'),
    hints: [tr('누른 채 문지르면 여러 칸을 한 번에 채웁니다.', 'Hold and rub to fill many cells at once.'), tr('잘못 비운 칸은 한 번씩 톡 누르면 됩니다.', 'For a cell you emptied by mistake, just tap it once.')],
    setup(s) {
      const N = 8, on = Array(64).fill(false); [9, 14, 18, 21, 27, 28, 35, 36, 42, 45, 49, 54].forEach(i => { on[i] = true; });
      const box = s.el('div', 'at', { x: 50, y: 59 }); box.style.cssText += `;width:min(92%,var(--vh)*62,480px);aspect-ratio:1;display:grid;grid-template-columns:repeat(${N},1fr);gap:4px;cursor:crosshair`;
      const cs = on.map((_, i) => { const e = s.el('div', 'cell', {}, box); e.style.cssText = 'position:static;border-radius:6px;pointer-events:none'; s.goal(() => on[i]); return e; });
      const draw = i => cs[i].classList.toggle('on', on[i]); on.forEach((_, i) => draw(i));
      let last = -1, prev;
      const at = p => { const r = box.getBoundingClientRect(), o = s.root.getBoundingClientRect(), x = Math.floor((p.x * s.u + o.left - r.left) / r.width * N), y = Math.floor((p.y * s.u + o.top - r.top) / r.height * N); const i = x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x; if (i !== last && i >= 0) { on[i] = !on[i]; draw(i); sfx.tick(on[i] ? 1 : 0); } last = i; };
      s.drag(box, { start: p => { last = -1; prev = p; at(p); }, move: p => { const n = Math.ceil(Math.hypot(p.x - prev.x, p.y - prev.y) / 8); for (let i = 1; i <= n; i++) at({ x: prev.x + (p.x - prev.x) * i / n, y: prev.y + (p.y - prev.y) * i / n }); prev = p; } });
    } },

  { title: tr('화면 보호기', 'Screensaver'), sub: tr('컴퓨터를 너무 오래 켜 두셨습니다.', 'You left the computer on for too long.'),
    hints: [tr('잡고 있는 동안에는 멈춥니다.', 'It stops while you are holding it.'), tr('손잡이를 누르면 그 자리에 멈춥니다. 누른 채 막대 방향으로 끝까지 끄세요.', 'Press the handle and it stops there. Keep holding and drag along the bar to the end.')],
    setup(s) {
      [[30, 40, 95, 62, 0, 14], [70, 60, -75, 88, 120, -18], [40, 80, 84, -70, 200, 22]].forEach(([x, y, vx, vy, a, w]) => {
        const g = s.gauge({ x, y, len: .32, angle: a, size: 58 });
        s.tick(dt => {
          if (g.dragging || g.full) return;
          x += vx * dt / s.W * 100; y += vy * dt / s.H * 100; a += w * dt;
          const mx = Math.min(30, 100 * (.16 + 34 / s.W)); if (x < mx || x > 100 - mx) { vx = Math.abs(vx) * (x < mx ? 1 : -1); w = -w; }
          if (y < 34 || y > 84) vy = Math.abs(vy) * (y < 34 ? 1 : -1);
          g.move(x, y, a);
        });
      });
    } },

  { title: tr('양보', 'After you'), sub: tr('하나를 올리면 다음 하나가 절반만큼 물러납니다.', 'Raise one and the next one backs off by half as much.'),
    hints: [tr('끝이 없어 보이지만 물러나는 폭이 계속 줄어듭니다.', 'It looks endless, but they back off less and less each time.'), tr('위, 가운데, 아래 순서로 끝까지 올리기를 몇 바퀴 반복하세요.', 'Raise the top, middle and bottom to the end in that order, and repeat for a few rounds.')],
    setup(s) {
      let base = 0, other = 0; // 한 번에 하나만 잡을 수 있다
      const gs = [0, 1, 2].map(i => s.gauge({ y: 40 + i * 22, len: .76, 
        keys: g => g.dragging || !gs.some(x => x.dragging),
        canGrab: () => !gs.some(x => x.dragging),
        onGrab: g => { base = g.v; other = gs[(i + 1) % 3].v; },
        // 한 번 끌어올린 양의 절반(내림)만큼 다음 게이지가 물러난다. 내림이라 언젠가는 끝난다.
        filter: (v, d, g) => { const o = gs[(i + 1) % 3]; if (!g.dragging) { base = g.v; other = o.v; } o.set(other - Math.floor(Math.max(0, clamp(v, 0, 100) - base) / 2)); return v; } }));
    } },

  { title: tr('끝이 끝이 아니다', 'The end is not the end'), sub: tr('제일 큰 값에서 손을 떼세요.', 'Let go at the largest value.'),
    hints: [tr('오른쪽 끝이 최대가 아닙니다. 막대 위에 적힌 범위를 보고 가장 큰 값을 찾으세요.', 'The right end is not the max. Check the range above each bar and find the largest value.'), tr('로마 숫자는 X, 이진수는 1111, 한글은 구십, 분수는 8/9, 십육진수는 FF입니다.', 'X in Roman numerals, 1111 in binary, nine in words, 8/9 in fractions and FF in hex.')],
    setup(s) {
      const R = [
        ['I ~ X', ['I', 'IV', 'II', 'IX', 'V', 'X', 'VI', 'III', 'VIII', 'VII'], 'X'],
        ['0000 ~ 1111', ['0000', '0110', '1011', '0101', '1101', '1110', '0111', '1000', '1111', '0011', '1001'], '1111'],
        [tr('십 ~ 구십', 'one ~ nine'), [tr('십', 'one'), tr('칠십', 'seven'), tr('삼십', 'three'), tr('구십', 'nine'), tr('육십', 'six'), tr('이십', 'two'), tr('팔십', 'eight'), tr('사십', 'four'), tr('오십', 'five')], tr('구십', 'nine')],
        ['1/9 ~ 8/9', ['1/9', '1/2', '3/4', '1/3', '8/9', '2/3', '4/5', '1/4', '5/6'], '8/9'],
        ['00 ~ FF', ['00', '9A', 'F9', 'C4', '7F', 'EF', 'AF', 'FF', '99', 'FA', 'A0'], 'FF'],
      ];
      R.forEach(([t, a, m], i) => {
        const g = s.gauge({ y: 33 + i * 14, len: .76, size: 52, max: a.length - 1, maxAt: a.indexOf(m), step: 1, format: v => a[Math.round(v)], ends: ['', ''], onRelease: g => { g.set(Math.round(g.v)); g.draw(); if (g.full) sfx.max(); } });
        if (/[a-z]{3}/.test(a[0])) g.num.style.fontSize = '15px'; // 영어 낱말도 손잡이 안에 들어가게
        const e = s.el('b', '', { x: 50, y: 33 + i * 14, text: t }); e.style.cssText += ';margin-top:-30px;font-size:15px;pointer-events:none;white-space:nowrap';
      });
    } },

  { title: tr('기억의 길', 'Memory lane'), sub: tr('길은 잠깐만 보여 드립니다.', 'You only see the path for a moment.'),
    setup(s) {
      const N = 6, SHOW = 3.6;
      // 두 가지 길을 대각선으로 뒤집거나 거꾸로 돌려 여덟 가지로 만든다. 시작은 늘 왼쪽 아래, 끝은 오른쪽 위.
      let P = shuffle([[30, 24, 18, 19, 20, 26, 27, 28, 22, 16, 10, 9, 8, 7, 1, 2, 3, 4, 5], [30, 31, 32, 26, 20, 19, 18, 12, 6, 7, 8, 14, 15, 21, 27, 28, 29, 23, 17, 11, 5]])[0].map(i => [i / N | 0, i % N]);
      if (Math.random() < .5) P = P.map(([r, c]) => [5 - c, 5 - r]);
      if (Math.random() < .5) P = P.map(([r, c]) => [5 - r, 5 - c]).reverse();
      const path = P.map(([r, c]) => r * N + c), run = [];
      path.slice(1).forEach((i, j) => { const d = { 1: tr('오른쪽', 'right'), [-1]: tr('왼쪽', 'left'), [N]: tr('아래', 'down'), [-N]: tr('위', 'up') }[i - path[j]]; if (run[run.length - 1]?.[0] === d) run[run.length - 1][1]++; else run.push([d, 1]); });
      s.hints = [tr('틀리면 길을 다시 보여 줍니다. 두세 칸씩 끊어서 외우세요.', 'Make a mistake and the path is shown again. Memorize it two or three cells at a time.'), tr(`0에서 출발해 ${run.map(r => r.join(' ')).join(', ')}칸입니다.`, `Starting at 0: ${run.map(r => r.join(' ')).join(', ')}.`)];
      let k = 1, show = SHOW;
      const box = s.el('div', 'at', { x: 50, y: 59 }); box.style.cssText += `;width:min(92%,var(--vh)*62,480px);aspect-ratio:1;display:grid;grid-template:repeat(${N},1fr)/repeat(${N},1fr);gap:6px`;
      const cs = [...Array(36)].map((_, i) => { const e = s.el('div', 'cell', {}, box); e.style.cssText = 'position:static;display:grid;place-items:center;pointer-events:none'; e.dataset.i = i; return e; });
      const draw = () => cs.forEach((e, i) => { const j = path.indexOf(i); e.classList.toggle('on', show > 0 ? j >= 0 && j < (SHOW - show) / .1 + 1 : j >= 0 && j < k); e.textContent = i === 30 ? '0' : i === 5 ? '100' : ''; });
      s.tick(dt => { if (show > 0) { show -= dt; draw(); } });
      const at = p => {
        const r = box.getBoundingClientRect(), o = s.root.getBoundingClientRect(), x = Math.floor((p.x * s.u + o.left - r.left) / r.width * N), y = Math.floor((p.y * s.u + o.top - r.top) / r.height * N);
        if (x < 0 || y < 0 || x >= N || y >= N || show > 0) return;
        const i = y * N + x; if (path.indexOf(i) >= 0 && path.indexOf(i) < k) return;
        if (i === path[k]) { k++; sfx.tick(k / path.length); draw(); return; }
        cs[i].classList.add('bad'); s.after(500, () => cs[i].classList.remove('bad'));
        sfx.bad(); s.toast(tr('길이 아닙니다. 다시 보세요.', 'That’s not the path. Look again.')); k = 1; show = SHOW; draw(); return false;
      };
      let pr;
      s.drag(box, { start: p => { pr = p; return at(p); }, move: p => { const n = Math.ceil(Math.hypot(p.x - pr.x, p.y - pr.y) / 10), a = pr; pr = p; for (let i = 1; i <= n; i++) if (at({ x: a.x + (p.x - a.x) * i / n, y: a.y + (p.y - a.y) * i / n }) === false) return false; } });
      s.goal(() => k === path.length); draw();
    } },

  { title: tr('무단횡단', 'Jaywalking'), sub: tr('치이면 0부터입니다.', 'Get hit and you’re back to 0.'),
    hints: [tr('세 차선 사이에는 서 있을 자리가 있습니다.', 'There is room to stand between the three lanes.'), tr('숫자 38 근처와 62 근처가 안전합니다. 한 차선씩 끊어서 건너세요.', 'It is safe around 38 and 62. Cross one lane at a time.')],
    setup(s) {
      const g = s.gauge({ y: 58, len: .84, size: 38 }), GAP = 290, CAR = 84; let prev = 0;
      const lanes = [[25, 170], [50, -215], [75, 260]].map(([p, speed], i) => {
        const e = s.el('div', 'at lane', { x: 8 + p * .84, y: 58, html: `<i style="height:${CAR}px"></i>`.repeat(6) }); let t = i * .7;
        const lane = { p, hit: false };
        s.tick(dt => {
          t += dt; const h = e.offsetHeight, off = ((t * speed) % GAP + GAP) % GAP; lane.hit = false;
          [...e.children].forEach((c, k) => { const y = off + (k - 1) * GAP; c.style.transform = `translateY(${y}px)`; if (Math.abs(y + CAR / 2 - h / 2) < CAR / 2 + 15) lane.hit = true; });
        });
        return lane;
      });
      s.tick(() => {
        const r = 27 / (s.W * .84) * 100, lo = Math.min(prev, g.v), hi = Math.max(prev, g.v); // 한 프레임에 지나간 구간 전체를 본다
        if (g.v > 0 && lanes.some(l => l.hit && lo < l.p + r && hi > l.p - r)) { g.drop(); g.set(0); g.shake(); sfx.bad(); s.toast(tr('쿵.', 'Thud.')); }
        prev = g.v;
      });
    } },

  { title: tr('총정리', 'Review'), sub: tr('지금까지 배운 것을 모두 쓰세요.', 'Use everything you have learned.'),
    hints: [tr('화면에 보이는 것은 여섯 개, MAX 표시는 아홉 개라고 합니다. 8번, 9번, 21번을 떠올려 보세요.', 'You can see six, but the MAX counter says nine. Think back to stages 8, 9 and 21.'), tr('제목을 오른쪽으로 끌고, 맨 위 MAX 표시도 끌고, 광고 뒤도 확인하세요. 새는 게이지는 마지막에 올리세요.', 'Drag the title right, drag the MAX counter at the top, and check behind the ad. Save the leaking gauge for last.')],
    setup(s) {
      s.title.style.cssText = 'color:transparent;background:linear-gradient(90deg,var(--fill) calc(var(--p)*100%),var(--ink) 0);-webkit-background-clip:text;background-clip:text';
      s.scrub(s.title, { axis: 'xy', px: 200, label: tr('제목', 'Title') });
      s.scrub(s.counterEl, { px: () => s.counterEl.offsetWidth * .8, label: tr('카운터', 'Counter') });
      const o = { size: 44, ends: ['', ''] };
      s.gauge({ ...o, x: 32, y: 28, len: .44, angle: 180 });
      s.gauge({ ...o, x: 32, y: 40, len: .44, value: 50, filter: (v, d, g) => g.v - d });
      s.gauge({ ...o, x: 32, y: 53, len: .44, size: 66, filter: (v, d, g) => g.v + d * .25 });
      let hold = 0;
      const l = s.gauge({ ...o, x: 32, y: 67, len: .44, onRelease: () => { hold = 8; } });
      s.tick(dt => { if (l.dragging) return; if (hold > 0) hold -= dt; else if (l.v > 0) l.set(l.v - 40 * dt); l.el.classList.toggle('warn', hold > 0 && hold < 3); });
      s.gauge({ ...o, x: 68, y: 47, len: .38, angle: -90 });
      let y = 48, v = 14;
      const m = s.gauge({ ...o, x: 86, y, len: .3, angle: -90 });
      s.tick(dt => { if (m.dragging || m.full) return; y += v * dt; if (y < 42 || y > 56) v = -v; m.move(86, clamp(y, 42, 56)); });
      s.gauge({ ...o, x: 50, y: 88, len: .72 });
      const c = s.el('div', 'card', { x: 50, y: 88, text: tr('광고', 'AD') }); Object.assign(c.style, { width: '94%', height: '15%' });
      let cx = 50, cy = 88;
      s.drag(c, { move: (_, d) => { cx = clamp(cx + d.x / s.W * 100, -40, 140); cy = clamp(cy + d.y / s.H * 100, 20, 108); c.style.left = cx + '%'; c.style.top = cy + '%'; } });
    } },

  { title: tr('다시 처음', 'Back to the start'), sub: tr('끝까지 올리면 끝.', 'Take it to the end. The end.'),
    hints: [tr('게이지는 99에서 멈춥니다. 화면의 다른 것들도 게이지일지 모릅니다.', 'The gauge stops at 99. Other things on screen may be gauges too.'), tr('글자 J·U·S·T·M·A·X를 하나씩 위로 끌어 채우고, 구석의 버전 숫자를 오른쪽으로 끌어 1.0.0으로 만든 다음 게이지를 끝까지 올리세요.', 'Drag the letters J, U, S, T, M, A, X up one by one, drag the version number in the corner right until it says 1.0.0, then take the gauge to the end.')],
    setup(s) {
      const parts = [], word = s.el('div', 'at', { x: 50, y: 43 });
      word.style.cssText += ';width:96%;display:flex;justify-content:center;gap:.03em;font:min(var(--vw)*19,var(--vh)*22,200px)/.95 var(--display)';
      [...'JustMax'].forEach((c, i) => {
        const e = s.el('span', '', { text: c }, word);
        e.style.cssText = `flex:none;color:transparent;background:linear-gradient(0deg,var(--fill) calc(var(--p)*100%),var(--ink) 0);-webkit-background-clip:text;background-clip:text;${i === 4 ? 'margin-left:.12em' : ''}`;
        parts.push(s.scrub(e, { axis: 'y', px: 110, label: tr(`글자 ${c}`, `Letter ${c}`) }));
      });
      const v = s.el('b', '', { x: 86, y: 95 }); v.style.cssText += ';padding:10px;font-size:18px;white-space:nowrap';
      parts.push(s.scrub(v, { px: 120, axis: 'xy', label: tr('버전', 'Version'), draw: g => { const n = Math.floor(g.v); v.textContent = 'v' + String(n).padStart(3, '0').split('').join('.'); v.style.color = g.full ? 'var(--fill)' : ''; } }));
      let told = false;
      const main = s.gauge({ y: 76, len: .8, size: 72, filter(n, d, g) {
        if (n < 99 || parts.every(p => p.full)) return n;
        if (!told) { told = true; s.say(tr('1이 모자랍니다. 어디 갔을까요?', 'There is a 1 missing. Where did it go?')); sfx.bad(); g.shake(); }
        return 99;
      } });
      let ready = false;
      s.tick(() => { if (ready === parts.every(p => p.full)) return; ready = !ready; main.el.classList.toggle('warn', ready); if (ready) s.say(tr('1을 찾았습니다. 이제 손잡이를 끝까지 올리세요.', 'You found the 1. Now take the handle to the end.')); });
    } },
];
