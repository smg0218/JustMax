// 71~80: 살다 보면
import { clamp, shuffle } from '../core.js';
import { sfx } from '../sound.js';
import { css, label, btn, bar, pick, mover, dist } from './lib.js';
import { CAT, box } from '../pals.js';


export default [
  { title: '무궁화 꽃이', sub: '술래가 볼 때 움직이면 처음부터입니다.', win: '술래보다 한 수 위였습니다.',
    hints: ['글자가 다 써지면 술래가 돌아봅니다. 그 전에 멈추세요.', '손잡이는 손가락보다 느리게 따라옵니다. 확실하게 멈추려면 아예 손을 떼세요.'],
    setup(s) {
      const TXT = '무궁화 꽃이 피었습니다'; let want = 0, held = false, look = 0, seen = 0, k = 0, sp = 6;
      const g = s.gauge({ y: 66, len: .8, size: 56, onGrab: g => { held = true; want = g.v; }, onRelease: g => { if (held) { held = false; want = g.v; } }, filter: (v, d, g) => { want = clamp((want < g.v ? g.v : want) + d, 0, 100); return g.v; } });
      const face = css(s.el('div', 'at', { x: 50, y: 34 }), 'width:92px;height:92px;border-radius:50%;background:var(--ink);pointer-events:none'), say = label(s, 50, 48, '', 'font:26px/1 var(--display);white-space:nowrap');
      const eyes = on => { face.innerHTML = on ? '<svg viewBox="0 0 92 92"><circle cx="30" cy="42" r="13" fill="var(--bg)"/><circle cx="62" cy="42" r="13" fill="var(--bg)"/><circle cx="30" cy="46" r="6" fill="var(--ink)"/><circle cx="62" cy="46" r="6" fill="var(--ink)"/></svg>' : ''; face.style.outline = on ? '8px solid var(--fill)' : ''; };
      s.tick(dt => {
        if (look > 0) { look -= dt; seen += dt; if (look <= 0) { k = 0; sp = 5 + Math.random() * 9; eyes(false); } } else { k += dt * sp; if (k >= TXT.length + 1) { seen = 0; look = 1.1 + Math.random() * .9; eyes(true); sfx.tick(1); } }
        say.textContent = look > 0 ? '...' : TXT.slice(0, Math.max(1, Math.floor(k)));
        if (want > g.v + .3) {
          if (look > 0 && seen > .3) { g.drop(); g.set(0); want = 0; g.shake(); sfx.bad(); s.toast('움직였습니다! 처음부터.'); return; }
          if (look <= 0) g.set(Math.min(want, g.v + 20 * dt));
        }
      });
    } },

  { title: '고양이', sub: '자리를 잡았습니다. 비켜 줄 생각은 없어 보입니다.', win: '고양이는 결국 상자를 이기지 못합니다.',
    hints: ['밀어도 돌아오고, 들고 있어도 놓아주지 않습니다. 고양이가 스스로 가고 싶어 할 만한 것을 주세요.', '생선도 장난감도 잠깐뿐입니다. 비싼 것 말고 빈 상자를 누르세요.'],
    setup(s) {
      let x = 50, y = 42, tx = 50, ty = 42, stay = 0, home = true, drag = false, boxed = false, box72 = null;
      const g = s.gauge({ y: 48, len: .82, filter: (v, d, g) => { if (!boxed) { if (g.v < 50 && v > 30) { if (!g.t || performance.now() - g.t > 2500) { g.t = performance.now(); s.toast(drag ? '야옹. (들려서도 앞발로 붙잡는 중)' : '야옹. (비키지 않음)'); } return Math.max(g.v, 30); } } return v; } });
      const c = css(s.el('div', 'at', { x, y, html: CAT }), 'width:min(26%,130px);z-index:5;cursor:grab');
      s.drag(c, { start: () => { drag = true; }, move: (_, d) => { x = clamp(x + d.x / s.W * 100, 12, 88); y = clamp(y + d.y / s.H * 100, 26, 90); }, end: () => { drag = false; if (home) s.toast('돌아옵니다. 고양이니까요.'); } });
      const T = [['생선', '다 먹었습니다.', 1], ['장난감', '3초 만에 질렸습니다.', 1], ['빈 상자', '', 0]];
      shuffle(T).forEach(([t, m, back], i) => { const X = 19 + i * 31; btn(s, X, 86, t, b => { if (stay === Infinity) return; tx = X; ty = 74; stay = back ? .5 : Infinity; home = false; c.m = m; sfx.pop(); if (!back) { box72 = b; b.innerHTML = box(false); b.setAttribute('aria-label', '빈 상자'); css(b, 'background:none;padding:0;width:auto;height:min(108px,calc(var(--H)*.19),calc(var(--W)*.19));aspect-ratio:4/3;top:85%'); } }, 'width:29%;padding:14px 0;font-size:19px'); });
      s.tick(dt => {
        if (!drag) { const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy), v = 110 * dt; if (d > v) { x += dx / d * v; y += dy / d * v; } else { x = tx; y = ty; if (box72 && !boxed) { // 폴짝 뛰어들어 앉는다
          boxed = true; c.style.display = 'none'; box72.innerHTML = box(true); box72.setAttribute('aria-label', '상자에 들어간 고양이'); box72.querySelector('.in').animate({ translate: ['0 -46px', '0 8px', '0 0'] }, 380); box72.animate({ transform: ['none', 'scale(1.12,.86)', 'scale(.96,1.06)', 'none'] }, { duration: 420, delay: 150 }); sfx.max(); s.toast('들어갔습니다. 나올 생각이 없습니다.'); }
          if (!home && (stay -= dt) <= 0) { home = true; tx = 50; ty = 42; s.toast(c.m); } } }
        c.style.left = x + '%'; c.style.top = y + '%';
      });
    } },

  { title: '줄다리기', sub: '당기면 당길수록 상대도 당깁니다.', win: '힘을 빼는 것도 힘입니다.',
    hints: ['힘으로는 못 이깁니다. 상대가 온 힘을 다해 당기고 있을 때 줄을 놓으면 어떻게 될까요?', '계속 당기다가 상대가 “으아아악”이라고 할 때 손을 떼세요.'],
    setup(s) {
      let st = 0, free = false, want = 0, held = false, rest = 0;
      const g = s.gauge({ y: 62, len: .72, x: 56, canGrab: () => rest <= 0, onGrab: () => { held = true; want = g.v; }, onRelease: () => {
        if (free || !held) return; held = false;
        if (st > 2.3) { free = true; f.style.transition = 'rotate .5s,translate .5s'; f.style.rotate = '-100deg'; f.style.translate = 'calc(-50% + 14px) calc(-50% + 20px)'; say.textContent = '(쿵)'; sfx.max(); s.toast('상대가 뒤로 넘어졌습니다. 지금입니다!'); } else if (st > .3) { s.toast('놓자마자 끌려갔습니다.'); sfx.bad(); }
        st = 0;
      }, filter: (v, d, g) => { if (free) return v; if (held) want = clamp(want + d, 0, 100); return g.v; } });
      const f = css(s.el('div', 'at', { x: 11, y: 58 }), 'width:52px;height:74px;border-radius:26px 26px 12px 12px;background:var(--ink);pointer-events:none;transform-origin:50% 100%'), say = label(s, 50, 44, '덤벼.', 'font:30px/1 var(--display);white-space:nowrap');
      f.innerHTML = '<svg viewBox="0 0 52 74"><circle cx="18" cy="26" r="5" fill="var(--bg)"/><circle cx="36" cy="26" r="5" fill="var(--bg)"/><path d="M18 44h18" stroke="var(--bg)" stroke-width="5" stroke-linecap="round"/></svg>';
      s.tick(dt => {
        rest -= dt; if (free) return;
        if (held && want > 8) {
          st += dt; g.set(Math.min(want, 34 * Math.min(1, st * 1.5) + Math.sin(st * 30) * (1 + st)));
          say.textContent = st < .9 ? '영차.' : st < 1.7 ? '영차아...!' : st < 2.3 ? '으으으으...' : '으아아아악!!!'; f.style.scale = 1 + st * .09; f.style.rotate = -st * 6 + 'deg';
          if (st > 4.6) { held = false; st = 0; rest = 1.2; g.drop(); s.toast('먼저 지쳐서 놓쳤습니다.'); sfx.bad(); }
        } else { g.set(g.v - 120 * dt); f.style.scale = 1; f.style.rotate = '0deg'; if (!held && rest <= 0) say.textContent = '덤벼.'; }
      });
    } },

  { title: '냉장고', sub: '코끼리를 냉장고에 넣으세요.', win: '냉장고 문은 꼭 닫아 주세요.',
    hints: ['세 단계면 됩니다. 문을 열고, 코끼리를 넣고, 문을 닫습니다. 문은 누르면 열립니다.', '기린을 넣으려면 먼저 코끼리를 꺼내야 합니다. 마지막 질문의 답은 지금 냉장고 안에 있습니다.'],
    setup(s) {
      let open = false, step = 0, inside = null; [0, 1, 2].forEach(i => s.goal(() => step > i));
      const F = { x: 73, y: 60 }, fr = css(s.el('div', 'at', F), 'width:44%;max-width:260px;height:56%;border-radius:16px;background:var(--track);border:6px solid var(--ink)');
      const door = css(s.el('button', 'at', { ...F, html: '냉장고' }), 'width:44%;max-width:260px;height:56%;border-radius:16px;background:var(--ink);color:var(--bg);font:26px/1 var(--display);transform-origin:0 50%;transition:transform .3s;z-index:6');
      const draw = () => { door.style.transform = open ? 'perspective(900px) rotateY(-78deg)' : ''; door.setAttribute('aria-label', open ? '냉장고 문 닫기' : '냉장고 문 열기'); for (const m of A) m.el.style.visibility = inside === m && !open ? 'hidden' : ''; };
      const A = [['코끼리', 26, 44], ['기린', 26, 74]].map(([t, x, y]) => {
        const e = css(s.el('div', 'card', { x, y, text: t }), 'width:32%;max-width:180px;height:17%;touch-action:none');
        return mover(s, e, { x, y, start: m => { if (inside === m) inside = null; }, end: m => {
          if (step === 2) { if (m.moved < 8) guess(m.name); return; }
          if (Math.abs(m.x - F.x) < 22 && Math.abs(m.y - F.y) < 30) { if (!open) { s.toast('문이 닫혀 있습니다.'); m.put(x, y); } else if (inside) { s.toast('꽉 찼습니다. 한 마리만 들어갑니다.'); sfx.bad(); m.put(x, y); } else { inside = m; m.put(F.x, F.y); sfx.pop(); } } } });
      });
      A[0].name = '코끼리'; A[1].name = '기린';
      const guess = t => { if (t === '냉장고') { step = 3; return; } sfx.bad(); s.toast(`${t}는 왔습니다.`.replace('기린는', '기린은')); };
      const push = () => {
        if (step === 2) return guess('냉장고');
        open = !open; sfx.pop(); draw(); if (open) return;
        if (step === 0 && inside === A[0]) { step = 1; sfx.max(); s.say('이번에는 기린을 냉장고에 넣으세요.'); }
        if (step === 1 && inside === A[1]) { step = 2; sfx.max(); s.say('사자가 동물 회의를 열었습니다. 안 온 동물을 찾아 누르세요.'); A[0].put(26, 78); [['사자', 26, 38], ['토끼', 26, 58]].forEach(([t, x, y]) => btn(s, x, y, t, () => guess(t), 'width:32%;max-width:180px;height:14%;font-size:24px;border-radius:14px')); }
      };
      s.on(door, 'click', push); s.on(fr, 'click', push);
      door.style.border = 0; draw();
    } },

  { title: '야바위', sub: '공이 든 컵을 고르세요. 세 판입니다.', win: '손은 눈보다 빠르지만 주머니는 무거웠습니다.',
    hints: ['처음 두 판은 눈으로 잘 따라가면 됩니다. 마지막 판은 뭔가 수상합니다.', '세 번째 판의 공은 어느 컵에도 없습니다. 위에 있는 사람의 주머니를 누르세요.'],
    setup(s) {
      let r = 0, ball = 1, busy = true, pos = [0, 1, 2]; const X = [20, 50, 80]; [0, 1, 2].forEach(i => s.goal(() => r > i));
      const man = css(s.el('button', 'at', { x: 50, y: 35 }), 'width:86px;height:104px;border-radius:43px 43px 16px 16px;background:var(--ink);padding:0');
      man.setAttribute('aria-label', '야바위꾼'); man.innerHTML = '<svg viewBox="0 0 86 104" width="86" height="104" style="overflow:visible"><path d="M8 18h70l-8-22H16z" fill="var(--track)"/><path d="M22 36h18M46 36h18" stroke="var(--bg)" stroke-width="7"/><path d="M32 54q12 8 22-2" stroke="var(--bg)" stroke-width="5" fill="none"/><circle class="pk" cx="74" cy="82" r="13" fill="var(--fill)" visibility="hidden"/><path d="M56 82h30v22H56z" fill="var(--ink)"/></svg>';
      const b = css(s.el('div', 'at', { x: 50, y: 80 }), 'width:40px;height:40px;border-radius:50%;background:var(--fill)');
      const cups = [0, 1, 2].map(i => { const c = css(s.el('button', 'at', { x: X[i], y: 72 }), 'width:min(25%,110px);height:110px;background:var(--knob);clip-path:polygon(16% 0,84% 0,100% 100%,0 100%);transition:transform .25s;z-index:4'); c.setAttribute('aria-label', '컵'); s.on(c, 'click', () => choose(i)); return c; });
      const lift = (i, on) => { cups[i].style.transform = on ? 'translateY(-70px)' : ''; };
      const place = () => { b.style.left = X[pos[ball]] + '%'; };
      const play = () => {
        busy = true; man.querySelector('.pk').setAttribute('visibility', 'hidden'); b.style.visibility = 'visible'; place(); lift(ball, true);
        s.after(1000, () => lift(ball, false)); const N = [5, 9, 7][r], T = [430, 300, 330][r];
        s.after(1350, () => { b.style.visibility = 'hidden'; if (r === 2) s.after(700, () => man.querySelector('.pk').setAttribute('visibility', 'visible')); });
        for (let i = 0; i < N; i++) s.after(1450 + i * T, () => { const a = Math.random() * 3 | 0, z = (a + 1 + (Math.random() * 2 | 0)) % 3;[pos[a], pos[z]] = [pos[z], pos[a]]; cups.forEach((c, j) => { const L = X[pos[j]] + '%'; if (c.style.left === L) return; c.animate({ left: [c.style.left, L] }, { duration: T * .8, easing: 'ease' }); c.style.left = L; }); /* 움직임을 봐야 하는 판이라 '동작 줄이기'에서도 보여 준다 */ sfx.tick(.3); });
        s.after(1500 + N * T, () => { busy = false; s.say('어디 있을까요?'); });
      };
      const choose = i => {
        if (busy) return; busy = true; lift(i, true);
        if (r < 2) { place(); b.style.visibility = 'visible'; }
        const ok = r < 2 && i === ball; if (ok) { r++; sfx.max(); } else { sfx.bad(); s.toast(r === 2 ? '비었네요? 공이 어디 갔을까요.' : '꽝입니다. 다시.'); if (r < 2) s.after(450, () => lift(ball, true)); }
        s.after(1500, () => { cups.forEach((_, j) => lift(j, false)); if (r === 2 && !ok) { busy = false; return; } s.after(350, play); });
      };
      s.on(man, 'click', () => { if (busy) return; if (r === 2) { r = 3; return; } s.toast('뭘 봐요. 컵을 고르세요.'); });
      s.after(300, play);
    } },

  { title: '100미터', sub: '왼발, 오른발. 번갈아 누르세요.', win: '발이 꼬이지 않은 게 기적입니다.',
    hints: ['같은 발을 두 번 누르면 넘어집니다. 중간에 버튼을 다시 확인하세요.', '40미터와 75미터에서 두 버튼의 자리가 서로 바뀝니다. 글자를 보고 누르세요.'],
    setup(s) {
      let last = -1, idle = 0, sw = false, down = 0; const g = bar(s, { y: 58, size: 64, len: .8, ends: ['0', '100m'] });
      const bs = ['왼발', '오른발'].map((t, i) => { const b = css(s.el('button', 'pbtn', { x: 27 + i * 46, y: 82, text: t }), 'width:42%;height:92px;font-size:28px;touch-action:none'); s.on(b, 'pointerdown', () => foot(i)); s.on(b, 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); foot(i); } }); return b; });
      const foot = i => {
        if (down > 0) return; idle = 0;
        if (i === last) { down = .7; last = -1; g.set(g.v - 12); g.shake(); sfx.bad(); s.toast('같은 발이 두 번 나갔습니다. 철퍼덕.'); return; }
        last = i; g.set(g.v + 2.5); sfx.tick(i);
        const w = g.v >= 40 && g.v < 75; if (w !== sw) { sw = w; idle = -1.5; bs[0].style.left = (sw ? 73 : 27) + '%'; bs[1].style.left = (sw ? 27 : 73) + '%'; s.toast('발이 꼬였습니다! 버튼을 보세요.'); }
      };
      s.on(window, 'keydown', e => { if (e.repeat) return; if (e.key === 'ArrowLeft') foot(sw ? 1 : 0); if (e.key === 'ArrowRight') foot(sw ? 0 : 1); });
      s.tick(dt => { down -= dt; idle += dt; if (idle > .7 && !g.full) g.set(g.v - 5 * dt); });
    } },

  { title: '웃음', sub: '이 친구를 끝까지 웃게 해 주세요.', win: '웃음도 최대입니다.',
    hints: ['입꼬리를 억지로 올리면 금방 내려옵니다. 농담도 별로 안 좋아합니다. 간지럼은 어떨까요?', '얼굴을 누른 채 쉬지 말고 마구 문지르세요.'],
    setup(s) {
      const g = bar(s, { y: 94 }), f = css(s.el('div', 'at', { x: 50, y: 51 }), 'width:min(var(--H)*.42,var(--W)*.66);aspect-ratio:1;cursor:grab');
      f.innerHTML = '<svg viewBox="0 0 200 200" width="100%" style="display:block;overflow:visible"><circle cx="100" cy="100" r="96" fill="var(--fill)"/><g fill="var(--on)"><ellipse class="e" cx="66" cy="80" rx="10" ry="13"/><ellipse class="e" cx="134" cy="80" rx="10" ry="13"/></g><path class="m" stroke="var(--on)" stroke-width="9" fill="none" stroke-linecap="round"/></svg>';
      const m = f.querySelector('.m'), es = f.querySelectorAll('.e'), draw = () => { const k = g.p * 2 - 1; m.setAttribute('d', `M54 ${132 - k * 8}Q100 ${132 + k * 48} 146 ${132 - k * 8}`); es.forEach(e => e.setAttribute('ry', 13 - g.p * 9)); };
      let hot = 0, px = 0, py = 0, told = 0; draw();
      s.drag(f, { start: () => { px = py = 0; }, move: (_, d) => {
        // 한 방향으로 미는 것은 간지럼이 아니다. 방향이 바뀌는 만큼 웃는다.
        const l = Math.hypot(d.x, d.y), turn = d.x * px + d.y * py < 0; if (l > 1) { hot = turn ? .35 : hot; px = d.x; py = d.y; }
        if (hot > 0) { g.set(g.v + Math.min(l, 40) * .055); f.style.rotate = Math.sin(performance.now() / 40) * 4 * g.p + 'deg'; } else if (l > 1 && g.v < 20) { g.set(Math.min(20, g.v + l * .1)); if (g.v >= 20 && performance.now() - told > 3000) { told = performance.now(); s.toast('억지웃음입니다. 진짜로 웃겨 주세요.'); } }
      } });
      s.tick(dt => { hot -= dt; if (hot <= 0) { g.set(g.v - 16 * dt); f.style.rotate = ''; } draw(); if (g.v > 45 && performance.now() - told > 5000) { told = performance.now(); s.toast(pick(['푸흡', '아 그만ㅋㅋ', '거긴 안 돼ㅋㅋㅋ'])); } });
      btn(s, 50, 82, '농담하기', () => { g.set(g.v - 15); sfx.bad(); s.toast(pick(['소가 웃으면? 우하하. ...썰렁합니다.', '왕이 넘어지면? 킹콩. ...더 슬퍼졌습니다.', '...안 웃깁니다.'])); }, 'height:44px;padding:0 24px');
    } },

  { title: '보스전', sub: '강력한 보스가 나타났습니다!', win: '보스가 건강해졌습니다.',
    hints: ['이 게임의 목표가 무엇이었죠? 보스의 체력도 게이지입니다.', '공격하지 마세요. 물약 두 개를 끌어다 보스에게 먹이고, 칭찬을 하세요.'],
    setup(s) {
      const g = s.gauge({ y: 31, len: .8, size: 40, value: 60, readonly: true, ends: ['', ''], label: '보스 체력' }); let praise = false, pots = [];
      const boss = css(s.el('div', 'at', { x: 50, y: 52 }), 'width:min(var(--H)*.26,170px);pointer-events:none;transition:scale .15s');
      boss.innerHTML = '<svg viewBox="0 0 170 150" width="100%" style="display:block"><path d="M20 150C0 70 30 30 40 34L34 2l34 24h34l34-24-6 32c10-4 40 36 20 116z" fill="var(--ink)"/><path d="M46 64l28 12M124 64 96 76" stroke="var(--fill)" stroke-width="9" stroke-linecap="round"/><circle cx="62" cy="86" r="8" fill="var(--fill)"/><circle cx="108" cy="86" r="8" fill="var(--fill)"/><path class="m" d="M56 122l10-10 10 10 10-10 10 10 10-10 8 10" stroke="var(--fill)" stroke-width="6" fill="none"/></svg>';
      const hit = k => { boss.style.scale = k; s.after(150, () => { boss.style.scale = 1; }); };
      const refill = () => { pots.forEach(p => p.el.remove()); praise = false; pots = [37, 63].map(x => { const e = css(s.el('div', 'card', { x, y: 74, text: '물약' }), 'width:84px;height:46px;font-size:20px;touch-action:none'), m = mover(s, e, { x, y: 74, end: () => {
        if (Math.abs(m.y - 52) < 13 && Math.abs(m.x - 50) < 24) { if (!pots.includes(m)) return; e.remove(); g.set(g.v + 15); hit(1.15); sfx.max(); s.toast('보스가 물약을 마셨습니다. “...고맙다?”'); return; }
        if (m.moved < 8) s.toast('당신은 이미 건강합니다.'); m.put(x, 74); } }); return m; }); };
      refill();
      btn(s, 20, 89, '공격', () => { g.set(g.v - 20); hit(.85); sfx.bad(); if (g.v <= 0) { s.toast('이겼습니다! ...그런데 최대가 아닙니다.'); g.set(60); refill(); } else s.toast('효과는 굉장했습니다. 최대에서 멀어졌습니다.'); }, 'width:27%;height:48px');
      btn(s, 50, 89, '방어', () => s.toast('아무도 공격하지 않았습니다.'), 'width:27%;height:48px');
      btn(s, 80, 89, '칭찬', () => { if (praise) { s.toast('보스: “...한 번이면 됐다.”'); return; } praise = true; g.set(g.v + 10); hit(1.1); sfx.pop(); s.toast('보스가 얼굴을 붉혔습니다.'); }, 'width:27%;height:48px');
      let stuck = 0; s.tick(dt => { stuck = !g.full && praise && !pots.some(p => p.el.isConnected) ? stuck + dt : 0; if (stuck > 2.5) { stuck = 0; g.set(60); refill(); s.toast('보스가 전열을 가다듬었습니다. 다시.'); } });
    } },

  { title: '손대지 마시오', sub: '손잡이에 손대지 마시오.', win: '손 하나 안 대고 해내셨습니다.',
    hints: ['손잡이를 직접 만지지 않고 움직일 방법이 아래에 놓여 있습니다.', '자석을 끌어 손잡이 바로 오른쪽에 대면 끌려옵니다. 붙인 채로 천천히 오른쪽으로 옮기세요.'],
    setup(s) {
      const g = s.gauge({ y: 50, len: .66, size: 60, readonly: true, ends: ['0', '100'], format: () => 'N' }); let v = 0;
      s.on(g.thumb, 'pointerdown', () => { sfx.bad(); s.toast('손대지 말라고 했습니다.'); g.set(0); v = 0; });
      const e = css(s.el('div', 'at', { x: 50, y: 82, html: '<span>S</span><span>N</span>' }), 'width:112px;height:48px;display:grid;grid-template-columns:1fr 1fr;border-radius:10px;overflow:hidden;font:26px/48px var(--display);text-align:center;cursor:grab;z-index:6');
      css(e.children[0], 'background:var(--fill);color:var(--on)'); css(e.children[1], 'background:var(--ink);color:var(--bg)');
      const m = mover(s, e, { x: 50, y: 82, end: () => { e.style.zIndex = 6; } });
      s.tick(dt => {
        const L = s.W * .66, tx = s.W * .17 + L * g.p, ty = s.H * .5, X = m.x / 100 * s.W, Y = m.y / 100 * s.H; let a = 0;
        for (const [o, sign] of [[-28, 1], [28, -1]]) { const dx = X + o - tx, d = Math.max(34, Math.hypot(dx, Y - ty)); if (d < 200) a += sign * dx / d * 8.5e6 / (d * d); }
        v = (v + a * dt / 3) * Math.exp(-7 * dt); v = clamp(v, -420, 420); if (Math.abs(v) > 3) g.set(g.v + v * dt / L * 100); if (g.v <= 0 || g.v >= 100) v = 0;
      });
    } },

  { title: '백만', sub: '한 번 누르면 1입니다. 백만까지 가세요.', win: '손가락에게 감사하세요.',
    hints: ['하나씩은 끝이 없습니다. 번 점수로 강화를 사세요.', '강화할 수 있을 때마다 강화하세요. 숫자가 000000으로 돌아가면 자릿수를 사야 합니다.'],
    setup(s) {
      let n = 0, per = 1, wide = false, rolled = false; const g = bar(s, { y: 95, size: 34, max: 1e6, format: () => '' });
      const t = label(s, 50, 34, '', 'font:min(var(--vw)*13,64px)/1 var(--display);font-variant-numeric:tabular-nums;white-space:nowrap');
      const draw = () => { t.textContent = String(n).padStart(wide ? 7 : 6, '0'); g.set(wide ? n : Math.min(n, 990000)); up.innerHTML = per < 1e5 ? `강화 ×10<br><small>${(per * 10).toLocaleString('ko')}점</small>` : '강화 끝'; up.disabled = per >= 1e5 || n < per * 10; more.style.visibility = rolled && !wide ? 'visible' : 'hidden'; more.disabled = n < 3e5; big.textContent = '+' + per.toLocaleString('ko'); };
      const big = css(s.el('button', 'pbtn', { x: 50, y: 56 }), 'width:min(60%,260px);height:24%;font-size:32px;border-radius:28px;touch-action:manipulation');
      s.on(big, 'click', () => { n += per; sfx.tick(Math.log10(per) / 6); if (!wide && n >= 1e6) { n = 0; rolled = true; sfx.bad(); s.toast('표시할 자리가 없어 0으로 돌아갔습니다.'); } draw(); });
      const up = btn(s, 28, 80, '', () => { n -= per * 10; per *= 10; sfx.max(); draw(); }, 'width:42%;height:64px;font-size:18px;padding:0');
      const more = btn(s, 72, 80, '자릿수 +1<br><small>300,000점</small>', () => { n -= 3e5; wide = true; sfx.max(); draw(); }, 'width:42%;height:64px;font-size:18px;padding:0');
      draw();
    } },
];
