// 41~50: 진짜 최대
import { clamp, shuffle } from '../core.js';
import { sfx } from '../sound.js';

export default [
  { title: '막막함', sub: '힌트를 보는 건 부끄러운 일이 아닙니다.', win: '도움을 청할 줄 아는 분이군요.',
    hints: ['게이지는 여기 있었습니다. 끝까지 당기세요.'],
    setup(s) { s.hintSlot = document.createElement('div'); s.gauge({ parent: s.hintSlot, y: 45, len: .7 }); } },

  { title: '짝 맞추기', sub: '값이 같은 것끼리 짝지으세요.',
    hints: ['카드 두 장을 뒤집어 같은 값이면 남습니다. 표기는 다를 수 있습니다.', '1/2은 50%, 1/4은 25%, 1/5은 20%, 3/4은 75%, 1은 100%, 0은 0%입니다.'],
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
      const draw = () => cs.forEach((b, i) => { const up = ok.has(i) || open.includes(i); b.textContent = up ? F[i] : '?'; b.classList.toggle('on', ok.has(i)); b.classList.toggle('bad', open.includes(i)); b.setAttribute('aria-label', up ? F[i] : `${i + 1}번 카드`); });
      [50, 20, 100, 75, 0, 25].forEach(v => s.goal(() => ok.has(V.indexOf(v)))); draw();
    } },

  { title: '예순네 개', sub: '이미 채운 칸을 지나가면 다시 비워집니다.',
    hints: ['누른 채 문지르면 여러 칸을 한 번에 채웁니다.', '잘못 비운 칸은 한 번씩 톡 누르면 됩니다.'],
    setup(s) {
      const N = 8, on = Array(64).fill(false); [9, 14, 18, 21, 27, 28, 35, 36, 42, 45, 49, 54].forEach(i => { on[i] = true; });
      const box = s.el('div', 'at', { x: 50, y: 59 }); box.style.cssText += `;width:min(92%,var(--vh)*62,480px);aspect-ratio:1;display:grid;grid-template-columns:repeat(${N},1fr);gap:4px;cursor:crosshair`;
      const cs = on.map((_, i) => { const e = s.el('div', 'cell', {}, box); e.style.cssText = 'position:static;border-radius:6px;pointer-events:none'; s.goal(() => on[i]); return e; });
      const draw = i => cs[i].classList.toggle('on', on[i]); on.forEach((_, i) => draw(i));
      let last = -1, prev;
      const at = p => { const r = box.getBoundingClientRect(), o = s.root.getBoundingClientRect(), x = Math.floor((p.x * s.u + o.left - r.left) / r.width * N), y = Math.floor((p.y * s.u + o.top - r.top) / r.height * N); const i = x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x; if (i !== last && i >= 0) { on[i] = !on[i]; draw(i); sfx.tick(on[i] ? 1 : 0); } last = i; };
      s.drag(box, { start: p => { last = -1; prev = p; at(p); }, move: p => { const n = Math.ceil(Math.hypot(p.x - prev.x, p.y - prev.y) / 8); for (let i = 1; i <= n; i++) at({ x: prev.x + (p.x - prev.x) * i / n, y: prev.y + (p.y - prev.y) * i / n }); prev = p; } });
    } },

  { title: '화면 보호기', sub: '컴퓨터를 너무 오래 켜 두셨습니다.',
    hints: ['잡고 있는 동안에는 멈춥니다.', '손잡이를 누르면 그 자리에 멈춥니다. 누른 채 막대 방향으로 끝까지 끄세요.'],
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

  { title: '양보', sub: '하나를 올리면 다음 하나가 절반만큼 물러납니다.',
    hints: ['끝이 없어 보이지만 물러나는 폭이 계속 줄어듭니다.', '위, 가운데, 아래 순서로 끝까지 올리기를 몇 바퀴 반복하세요.'],
    setup(s) {
      let base = 0, other = 0; // 한 번에 하나만 잡을 수 있다
      const gs = [0, 1, 2].map(i => s.gauge({ y: 40 + i * 22, len: .76, 
        keys: g => g.dragging || !gs.some(x => x.dragging),
        canGrab: () => !gs.some(x => x.dragging),
        onGrab: g => { base = g.v; other = gs[(i + 1) % 3].v; },
        // 한 번 끌어올린 양의 절반(내림)만큼 다음 게이지가 물러난다. 내림이라 언젠가는 끝난다.
        filter: (v, d, g) => { const o = gs[(i + 1) % 3]; if (!g.dragging) { base = g.v; other = o.v; } o.set(other - Math.floor(Math.max(0, clamp(v, 0, 100) - base) / 2)); return v; } }));
    } },

  { title: '끝이 끝이 아니다', sub: '제일 큰 값에서 손을 떼세요.',
    hints: ['오른쪽 끝이 최대가 아닙니다. 막대 위에 적힌 범위를 보고 가장 큰 값을 찾으세요.', '로마 숫자는 X, 이진수는 1111, 한글은 구십, 분수는 8/9, 십육진수는 FF입니다.'],
    setup(s) {
      const R = [
        ['I ~ X', ['I', 'IV', 'II', 'IX', 'V', 'X', 'VI', 'III', 'VIII', 'VII'], 'X'],
        ['0000 ~ 1111', ['0000', '0110', '1011', '0101', '1101', '1110', '0111', '1000', '1111', '0011', '1001'], '1111'],
        ['십 ~ 구십', ['십', '칠십', '삼십', '구십', '육십', '이십', '팔십', '사십', '오십'], '구십'],
        ['1/9 ~ 8/9', ['1/9', '1/2', '3/4', '1/3', '8/9', '2/3', '4/5', '1/4', '5/6'], '8/9'],
        ['00 ~ FF', ['00', '9A', 'F9', 'C4', '7F', 'EF', 'AF', 'FF', '99', 'FA', 'A0'], 'FF'],
      ];
      R.forEach(([t, a, m], i) => {
        s.gauge({ y: 33 + i * 14, len: .76, size: 52, max: a.length - 1, maxAt: a.indexOf(m), step: 1, format: v => a[Math.round(v)], ends: ['', ''], onRelease: g => { g.set(Math.round(g.v)); g.draw(); if (g.full) sfx.max(); } });
        const e = s.el('b', '', { x: 50, y: 33 + i * 14, text: t }); e.style.cssText += ';margin-top:-30px;font-size:15px;pointer-events:none;white-space:nowrap';
      });
    } },

  { title: '기억의 길', sub: '길은 잠깐만 보여 드립니다.',
    setup(s) {
      const N = 6, SHOW = 3.6;
      // 두 가지 길을 대각선으로 뒤집거나 거꾸로 돌려 여덟 가지로 만든다. 시작은 늘 왼쪽 아래, 끝은 오른쪽 위.
      let P = shuffle([[30, 24, 18, 19, 20, 26, 27, 28, 22, 16, 10, 9, 8, 7, 1, 2, 3, 4, 5], [30, 31, 32, 26, 20, 19, 18, 12, 6, 7, 8, 14, 15, 21, 27, 28, 29, 23, 17, 11, 5]])[0].map(i => [i / N | 0, i % N]);
      if (Math.random() < .5) P = P.map(([r, c]) => [5 - c, 5 - r]);
      if (Math.random() < .5) P = P.map(([r, c]) => [5 - r, 5 - c]).reverse();
      const path = P.map(([r, c]) => r * N + c), run = [];
      path.slice(1).forEach((i, j) => { const d = { 1: '오른쪽', [-1]: '왼쪽', [N]: '아래', [-N]: '위' }[i - path[j]]; if (run[run.length - 1]?.[0] === d) run[run.length - 1][1]++; else run.push([d, 1]); });
      s.hints = ['틀리면 길을 다시 보여 줍니다. 두세 칸씩 끊어서 외우세요.', `0에서 출발해 ${run.map(r => r.join(' ')).join(', ')}칸입니다.`];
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
        sfx.bad(); s.toast('길이 아닙니다. 다시 보세요.'); k = 1; show = SHOW; draw(); return false;
      };
      let pr;
      s.drag(box, { start: p => { pr = p; return at(p); }, move: p => { const n = Math.ceil(Math.hypot(p.x - pr.x, p.y - pr.y) / 10), a = pr; pr = p; for (let i = 1; i <= n; i++) if (at({ x: a.x + (p.x - a.x) * i / n, y: a.y + (p.y - a.y) * i / n }) === false) return false; } });
      s.goal(() => k === path.length); draw();
    } },

  { title: '무단횡단', sub: '치이면 0부터입니다.',
    hints: ['세 차선 사이에는 서 있을 자리가 있습니다.', '숫자 38 근처와 62 근처가 안전합니다. 한 차선씩 끊어서 건너세요.'],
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
        if (g.v > 0 && lanes.some(l => l.hit && lo < l.p + r && hi > l.p - r)) { g.drop(); g.set(0); g.shake(); sfx.bad(); s.toast('쿵.'); }
        prev = g.v;
      });
    } },

  { title: '총정리', sub: '지금까지 배운 것을 모두 쓰세요.',
    hints: ['화면에 보이는 것은 여섯 개, MAX 표시는 아홉 개라고 합니다. 8번, 9번, 21번을 떠올려 보세요.', '제목을 오른쪽으로 끌고, 맨 위 MAX 표시도 끌고, 광고 뒤도 확인하세요. 새는 게이지는 마지막에 올리세요.'],
    setup(s) {
      s.title.style.cssText = 'color:transparent;background:linear-gradient(90deg,var(--fill) calc(var(--p)*100%),var(--ink) 0);-webkit-background-clip:text;background-clip:text';
      s.scrub(s.title, { axis: 'xy', px: 200, label: '제목' });
      s.scrub(s.counterEl, { px: () => s.counterEl.offsetWidth * .8, label: '카운터' });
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
      const c = s.el('div', 'card', { x: 50, y: 88, text: '광고' }); Object.assign(c.style, { width: '94%', height: '15%' });
      let cx = 50, cy = 88;
      s.drag(c, { move: (_, d) => { cx = clamp(cx + d.x / s.W * 100, -40, 140); cy = clamp(cy + d.y / s.H * 100, 20, 108); c.style.left = cx + '%'; c.style.top = cy + '%'; } });
    } },

  { title: '다시 처음', sub: '끝까지 올리면 끝.',
    hints: ['게이지는 99에서 멈춥니다. 화면의 다른 것들도 게이지일지 모릅니다.', '글자 J·U·S·T·M·A·X를 하나씩 위로 끌어 채우고, 구석의 버전 숫자를 오른쪽으로 끌어 1.0.0으로 만든 다음 게이지를 끝까지 올리세요.'],
    setup(s) {
      const parts = [], word = s.el('div', 'at', { x: 50, y: 43 });
      word.style.cssText += ';width:96%;display:flex;justify-content:center;gap:.03em;font:min(var(--vw)*19,var(--vh)*22,200px)/.95 var(--display)';
      [...'JustMax'].forEach((c, i) => {
        const e = s.el('span', '', { text: c }, word);
        e.style.cssText = `flex:none;color:transparent;background:linear-gradient(0deg,var(--fill) calc(var(--p)*100%),var(--ink) 0);-webkit-background-clip:text;background-clip:text;${i === 4 ? 'margin-left:.12em' : ''}`;
        parts.push(s.scrub(e, { axis: 'y', px: 110, label: `글자 ${c}` }));
      });
      const v = s.el('b', '', { x: 86, y: 95 }); v.style.cssText += ';padding:10px;font-size:18px;white-space:nowrap';
      parts.push(s.scrub(v, { px: 120, axis: 'xy', label: '버전', draw: g => { const n = Math.floor(g.v); v.textContent = 'v' + String(n).padStart(3, '0').split('').join('.'); v.style.color = g.full ? 'var(--fill)' : ''; } }));
      let told = false;
      const main = s.gauge({ y: 76, len: .8, size: 72, filter(n, d, g) {
        if (n < 99 || parts.every(p => p.full)) return n;
        if (!told) { told = true; s.say('1이 모자랍니다. 어디 갔을까요?'); sfx.bad(); g.shake(); }
        return 99;
      } });
      let ready = false;
      s.tick(() => { if (ready === parts.every(p => p.full)) return; ready = !ready; main.el.classList.toggle('warn', ready); if (ready) s.say('1을 찾았습니다. 이제 손잡이를 끝까지 올리세요.'); });
    } },
];
