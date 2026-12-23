// 11~20: 말을 안 듣습니다
import { clamp } from '../core.js';
import { sfx } from '../sound.js';

export default [
  { title: '반항기', sub: '시키는 대로 하지 않습니다.',
    hints: ['당겼을 때 무엇이 움직이는지 보세요.', '맨 위는 반대로 당기고, 아래 둘은 서로의 손잡이를 바꿔 달고 있습니다.'],
    setup(s) {
      s.gauge({ y: 38, value: 40, filter: (v, d, g) => g.v - d });
      const b = s.gauge({ y: 62, filter: (v, d, g) => { c.set(c.v + d); return g.v; } });
      const c = s.gauge({ y: 85, filter: (v, d, g) => { b.set(b.v + d); return g.v; } });
    } },

  { title: '술래잡기', sub: '게이지가 낯을 가립니다.',
    hints: ['계속 쫓아가 보세요. 체력에는 한계가 있습니다.', '여섯 번 도망가면 지쳐서 멈춥니다. 그때 잡으세요.'],
    setup(s) {
      const spots = [[68, 84], [34, 32], [66, 50], [32, 70], [68, 34], [36, 88]];
      let n = 0, wait = 0;
      const g = s.gauge({ x: 40, y: 55, len: .42, filter: v => (n < spots.length ? (flee(), g.v) : v) });
      g.el.style.transition = 'left .18s,top .18s';
      s.tick(dt => { wait -= dt; });
      const run = e => {
        if (n >= spots.length || wait > 0) return n < spots.length;
        const r = g.thumb.getBoundingClientRect();
        if (Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) > 75) return false;
        flee();
        return true;
      };
      const flee = () => {
        if (wait > 0) return;
        g.move(...spots[n++]); wait = .25; sfx.pop();
        s.say(['저리 가세요.', '왜 이러세요.', '아는 사이인가요?', '헉, 헉.', '잠깐만요…', '지쳤습니다. 마음대로 하세요.'][n - 1]);
      };
      s.on(s.root, 'pointermove', run);
      s.on(s.root, 'pointerdown', e => { if (run(e)) { e.stopPropagation(); e.preventDefault(); } }, { capture: true });
    } },

  { title: '다이얼', sub: '돌리고, 돌리고, 돌리세요.',
    hints: ['시계 방향입니다. 한 바퀴로는 부족합니다.', '최댓값은 500, 한 바퀴에 100입니다. 다섯 바퀴 돌리세요.'],
    setup(s) {
      const g = s.gauge({ y: 90, max: 500, readonly: true });
      const d = s.el('div', 'at', { x: 50, y: 53, html: '<i style="position:absolute;left:50%;top:8%;width:34px;height:34px;margin-left:-17px;border-radius:50%;background:var(--fill)"></i>' });
      d.style.cssText += ';width:min(62vw,40vh,300px);aspect-ratio:1;border-radius:50%;background:var(--knob);cursor:grab';
      d.setAttribute('aria-label', '다이얼');
      s.spin(d, a => { g.set(g.v + a / 3.6); d.style.rotate = g.v * 3.6 + 'deg'; });
    } },

  { title: '시소', sub: '자물쇠는 하나뿐입니다.',
    hints: ['하나를 올리면 다른 하나가 내려갑니다. 잠그면 안 움직입니다.', '위를 100으로 올리고 위를 잠근 다음, 아래를 올리세요.'],
    setup(s) {
      let lock = -1;
      const gs = [0, 1].map(i => s.gauge({ y: 42 + i * 32, x: 42, len: .6, value: 50, filter(v, d, g) {
        if (lock === i) { g.shake(); g.drop(); return g.v; }
        const o = gs[1 - i];
        if (lock !== 1 - i) o.set(100 - clamp(v, 0, 100));
        return v;
      } }));
      const bs = gs.map((_, i) => {
        const b = s.el('button', 'pbtn', { x: 87, y: 42 + i * 32 });
        s.on(b, 'click', () => { lock = lock === i ? -1 : i; sfx.pop(); draw(); });
        return b;
      });
      const draw = () => bs.forEach((b, i) => { b.textContent = lock === i ? '잠김' : '잠그기'; b.style.background = lock === i ? 'var(--fill)' : ''; b.style.color = lock === i ? 'var(--on)' : ''; b.setAttribute('aria-pressed', lock === i); });
      draw();
    } },

  { title: '스무 개', sub: '네, 스무 개입니다.',
    hints: ['특별한 비밀은 없습니다.', '정말로 스무 개를 다 올리면 됩니다. 몇 개는 반대 방향입니다.'],
    setup(s) {
      for (let i = 0; i < 20; i++) s.gauge({ x: i % 2 ? 75 : 25, y: 23 + (i >> 1) * 8, len: .36, size: 38, angle: [3, 6, 12, 17].includes(i) ? 180 : 0, ends: ['', ''] });
    } },

  { title: '풍선', sub: '터질 때까지 부세요.', win: '펑.',
    hints: ['쉬면 바람이 빠집니다.', '풍선이나 버튼을 빠르게 연타하세요. 100이 되면 터집니다.'],
    setup(s) {
      const g = s.gauge({ y: 78, readonly: true });
      const b = s.el('button', 'at', { x: 50, y: 47 });
      b.style.cssText += ';width:90px;height:108px;border-radius:50% 50% 48% 48%;background:var(--fill);color:var(--on);font:24px var(--display);z-index:2';
      b.textContent = '후';
      const p = s.el('button', 'pbtn', { x: 50, y: 92, text: '바람 넣기' });
      const blow = e => { e.preventDefault(); g.set(g.v + 7); sfx.pop(); };
      for (const t of [b, p]) { s.on(t, 'pointerdown', blow); s.on(t, 'keydown', e => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) blow(e); }); }
      s.tick(dt => { if (!g.full) g.set(g.v - 15 * dt); b.style.scale = .7 + g.p * 1.3; });
    } },

  { title: '스톱', sub: '알아서 오르내립니다. 꼭대기에서 세우세요.',
    hints: ['94 이상에서 세우면 최대로 쳐 드립니다.', '꼭대기에 닿기 직전에 누르세요. 끝에서는 잠깐 느려집니다.'],
    setup(s) {
      [[36, 2.8], [57, 2.2], [78, 1.7]].forEach(([y, T], i) => {
        let t = i * .6, rest = 0, ok = false;
        const g = s.gauge({ x: 40, y, len: .6, readonly: true, full: () => ok });
        const b = s.el('button', 'pbtn', { x: 88, y, text: '정지' });
        const hit = e => {
          e.preventDefault();
          if (ok || rest > 0) return;
          if (g.v >= 94) { ok = true; g.set(100); b.disabled = true; b.textContent = 'MAX'; }
          else { rest = .9; sfx.bad(); g.shake(); s.toast(`${Math.floor(g.v)}. 아깝네요.`); }
        };
        s.on(b, 'pointerdown', hit);
        s.on(b, 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') hit(e); });
        s.tick(dt => { if (ok) return; if (rest > 0) { rest -= dt; return; } t += dt; g.v = 50 - 50 * Math.cos(t / T * 2 * Math.PI); g.draw(); });
      });
    } },

  { title: '손잡이 분실', sub: '분명 여기 뒀는데.',
    hints: ['게이지에 뭔가 빠져 있습니다. 바닥을 보세요.', '오른쪽 아래에 떨어진 동그라미를 막대 위로 끌어다 놓으세요.'],
    setup(s) {
      const g = s.gauge({ y: 50, len: .7, size: 64, handle: false });
      const t = s.el('div', 'thumb', { x: 86, y: 92, html: '<span>0</span>' });
      t.style.cssText += ';--s:64px;margin:0;rotate:70deg';
      let x, y;
      s.drag(t, {
        start: p => { x = p.x; y = p.y; t.style.rotate = '0deg'; },
        move: p => { x = clamp(p.x, 0, s.W); y = clamp(p.y, 0, s.H); t.style.left = x / s.W * 100 + '%'; t.style.top = y / s.H * 100 + '%'; },
        end: () => {
          const a = s.W * .15, b = s.W * .85;
          if (Math.abs(y - s.H * .5) < 50 && x > a - 45 && x < b + 45) {
            t.remove(); g.thumb.hidden = false; sfx.pop(); s.say('찾으셨군요. 이제 올리세요.');
          } else { sfx.bad(); s.toast('거기는 막대가 아닙니다.'); }
        },
      });
    } },

  { title: '자물쇠', sub: '999로 맞추세요.',
    hints: ['버튼 하나가 숫자 두 개를 돌리기도 합니다. 9 다음은 0입니다.', '왼쪽 버튼부터 차례로 9를 맞추세요. 왼쪽 5번, 가운데 7번이면 됩니다.'],
    setup(s) {
      const w = [4, 7, 2];
      const cells = w.map((_, i) => { const e = s.el('div', 'at', { x: 25 + i * 25, y: 45 }); e.style.cssText += ';width:22%;aspect-ratio:3/4;max-height:34%;border-radius:18px;display:grid;place-items:center;font:min(20vw,110px)/1 var(--display)'; s.goal(() => w[i] === 9); return e; });
      const draw = () => cells.forEach((e, i) => { e.textContent = w[i]; e.style.background = w[i] === 9 ? 'var(--fill)' : 'var(--track)'; e.style.color = w[i] === 9 ? 'var(--on)' : '#fff'; });
      [[0, 1], [1, 2], [2]].forEach((t, i) => {
        const b = s.el('button', 'pbtn', { x: 25 + i * 25, y: 74, text: '+1' }); b.style.width = '22%'; b.setAttribute('aria-label', `${i + 1}번째 버튼`);
        s.on(b, 'click', () => { t.forEach(k => { w[k] = (w[k] + 1) % 10; }); sfx.pop(); draw(); });
      });
      draw();
    } },

  { title: '결사반대', sub: '최대화 반대 시위가 열렸습니다.',
    hints: ['시위대가 밀고 있으면 못 이깁니다.', '한 명씩 눌러서 날려 버리고, 돌아오기 전에 끝까지 당기세요.'],
    setup(s) {
      const g = s.gauge({ y: 62, len: .74, size: 64, filter: (v, d, g) => g.v + (d > 0 ? d * Math.max(0, 1 - up() * .3) : d) });
      const guys = [0, 1, 2, 3, 4].map(i => {
        const e = s.el('div', 'guy'); let t = 0;
        e.setAttribute('role', 'button'); e.setAttribute('aria-label', '시위대');
        s.on(e, 'pointerdown', ev => { ev.preventDefault(); if (t > 0) return; t = 7; s.say('시위대는 금방 돌아옵니다.'); e.classList.add('ko'); sfx.pop(); });
        s.tick(dt => {
          if (t > 0 && (t -= dt) <= 0) e.classList.remove('ko');
          e.style.left = Math.min(s.W - 20 - (4 - i) * 6, s.W * (.13 + .74 * g.p) + 48 + i * 34) + 'px';
          e.style.top = s.H * .62 - 4 + Math.sin(performance.now() / 90 + i) * 3 - (i % 2) * 6 + 'px';
        });
        return { get up() { return t <= 0; } };
      });
      const up = () => guys.filter(x => x.up).length;
      s.tick(dt => { const n = up(); if (n) g.set(g.v - n * 5 * dt); });
    } },
];
