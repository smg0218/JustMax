// 61~70: 화면도 믿지 마세요
import { clamp } from '../core.js';
import { sfx } from '../sound.js';
import { css, label, btn, bar, mover } from './lib.js';

export default [
  { title: '쉬어 가기', sub: '이번 판은 그냥 올리면 됩니다.', win: '이번엔 진짜 끝입니다.',
    hints: ['맨 위 MAX 표시는 거짓말을 하지 않습니다. 아직 하나가 남았습니다. 커다란 글자의 색을 자세히 보세요.', '클리어 화면은 가짜입니다. 커다란 MAX 글자를 잡고 오른쪽으로 끄세요.'],
    setup(s) {
      let up = false; const m = s.gauge({ y: 56, filter: v => (up ? 100 : v), onChange: g => { if (g.full && !up) { up = true; s.after(420, fake); } } });
      let full = false; s.goal(() => full);
      const fake = () => {
        m.drop(); const w = s.el('div', 'fwin', { html: '<h2>MAX</h2><p>끝까지 올렸습니다.</p><p>전체 61/100</p><div></div>' }), h = w.querySelector('h2'), d = w.querySelector('div');
        css(h, 'color:transparent;background:linear-gradient(90deg,var(--bg) calc(var(--p)*100%),var(--on) 0);-webkit-background-clip:text;background-clip:text;padding:0 .06em');
        s.scrub(h, { px: 150, axis: 'xy', value: 9, label: '가짜 MAX', goal: false, onChange: g => { full = g.full; } });
        const T = ['누른다고 다음이 나오지는 않습니다.', '정말 끝난 것 같으세요?', '위쪽 숫자를 보세요.']; let n = 0;
        for (const t of ['다음', '목록']) { const b = s.el('button', 'big' + (n ? ' alt' : ''), { text: t }, d); s.on(b, 'click', () => { sfx.bad(); s.toast(T[n++ % 3]); }); n++; }
        n = 0;
      };
    } },

  { title: '될 때까지', sub: '안 되면 다시.', win: '포기하지 않으셨군요.',
    hints: ['손잡이로는 안 됩니다. 안 되면 어떻게 하라고 했죠?', '맨 위의 “다시” 버튼을 다섯 번 누르세요.'],
    setup(s) {
      const n = Math.min(5, s.retries || 0), base = n * 20;
      const g = s.gauge({ y: 58, value: Math.max(0, base - (n ? 20 : 0)), filter: v => clamp(v, base, base + 12), onRelease: g => { if (g.v > base) { g.set(base); sfx.bad(); s.toast('안 되네요. 다시.'); } } });
      label(s, 50, 40, ['안 됩니다.', '어, 조금 됐습니다.', '되고 있습니다.', '절반 넘었습니다.', '한 번만 더.', '됐습니다!'][n], 'font:28px/1 var(--display);white-space:nowrap');
      if (n) { let ok = false; s.tick(dt => { if (ok) return; g.set(Math.min(base, g.v + 45 * dt)); ok = g.v >= base; }); }
    } },

  { title: '번호표', sub: '순서가 되면 “저요”를 누르세요.', win: '86번 고객님은 처음부터 98번이었습니다.',
    hints: ['전광판에는 98번, 내 번호표는 86번입니다. 번호표를 잘 보세요. 정말 86일까요?', '번호표를 잡고 빙 돌려 거꾸로 뒤집은 다음 “저요”를 누르세요.'],
    setup(s) {
      label(s, 50, 33, '지금 부르는 번호<br><span style="font:58px/1.1 var(--display)">98</span>', 'font-size:17px;background:var(--track);color:var(--tink);padding:10px 30px;border-radius:14px;white-space:nowrap');
      const t = css(s.el('div', 'card', { x: 50, y: 63, html: '<span style="font:min(104px,var(--H)*.2)/1 var(--display);padding-top:.08em">86</span>' }), 'width:210px;height:30%;border-radius:10px;cursor:grab;border:6px dashed var(--bg)');
      let a = 0, ok = false; s.goal(() => ok);
      s.spin(t, d => { a += d; t.style.rotate = a + 'deg'; }, () => { a = Math.round(a / 180) * 180; t.style.rotate = a + 'deg'; });
      const say = ['86번은 한참 전에 지났습니다.', '98번 고객님 안 계세요?', '86번 말고 98번이요.']; let n = 0;
      btn(s, 50, 90, '저요', () => { if (Math.abs(Math.round(a / 180)) % 2) ok = true; else { sfx.bad(); s.toast(say[n++ % 3]); } }, 'padding:0 44px;height:52px;font-size:24px');
    } },

  { title: '최소', sub: '이 중에 “최대”가 딱 하나 있습니다.', win: '눈이 최대로 밝으시네요.',
    setup(s) {
      const G = ['최소', '최데', '쵀대'], C = 6, N = 54; let r = 0, at;
      s.hints = ['세 판입니다. 뒤로 갈수록 헷갈리게 생긴 글자가 나옵니다.', ''];
      const box = css(s.el('div', 'at', { x: 50, y: 61 }), `width:min(94%,560px);height:74%;display:grid;grid-template-columns:repeat(${C},1fr);gap:5px`);
      const cs = [...Array(N)].map((_, i) => { const b = css(s.el('button', 'cell', {}, box), 'position:static;font:700 18px/1 var(--text);color:var(--tink)'); s.on(b, 'click', () => { if (i === at) { r++; sfx.max(); if (r < 3) deal(); } else { sfx.bad(); s.toast('그건 최대가 아닙니다. 섞을게요.'); deal(); } }); return b; });
      const deal = () => { at = Math.random() * N | 0; cs.forEach((b, i) => { b.textContent = i === at ? '최대' : G[r]; }); s.hints[1] = `지금 판에서는 위에서 ${Math.floor(at / C) + 1}번째 줄, 왼쪽에서 ${at % C + 1}번째에 있습니다.`; };
      [0, 1, 2].forEach(i => s.goal(() => r > i)); deal();
    } },

  { title: '저 멀리', sub: '100은 아주 멀리 있습니다.', win: '먼 길 오셨습니다.',
    hints: ['막대가 화면 밖으로 이어집니다. 화면을 옮길 방법이 있을까요?', '빈 곳을 잡고 왼쪽으로 밀면 화면이 따라 움직입니다. 손잡이와 화면을 번갈아 끄세요.'],
    setup(s) {
      const L = 3.4; let cam = 0;
      const bg = css(s.el('div'), 'position:absolute;inset:0 -100vw;cursor:grab'); s.root.prepend(bg);
      const w = css(s.el('div'), 'position:absolute;inset:0;pointer-events:none');
      const g = s.gauge({ x: 12 + L * 50, y: 58, len: L, parent: w, ends: ['0', ''], format: v => Math.floor(v) });
      const sign = (p, t) => css(s.el('b', '', { x: 12 + p * L, y: 42, text: t }, w), 'white-space:nowrap;background:var(--track);color:var(--tink);padding:8px 14px;border-radius:10px');
      [[24, '100까지 한참'], [42, '휴게소 없음'], [60, '아직 멀었음'], [78, '돌아가기엔 늦음'], [92, '거의 다 옴'], [100, '100']].forEach(a => sign(...a));
      s.drag(bg, { move: (_, d) => { cam = clamp(cam + d.x / s.W * 100, -L * 100 + 60, 0); w.style.transform = `translateX(${cam / 100 * s.W}px)`; } });
      // 키보드로 옮길 때는 화면이 손잡이를 따라간다
      g.o.onChange = () => { if (g.dragging) return; cam = clamp(50 - 12 - L * g.v, -L * 100 + 60, 0); s.resized(); };
      s.resized = () => { w.style.transform = `translateX(${cam / 100 * s.W}px)`; };
    } },

  { title: '시', sub: '무엇을 눌러야 하는지는 시에 적혀 있습니다.', win: '세로로 읽는 눈을 가지셨군요.',
    hints: ['시의 내용은 중요하지 않습니다. 읽는 방향을 바꿔 보세요.', '각 줄의 첫 글자를 이으면 “세모세번”입니다. 세모를 세 번 누르세요.'],
    setup(s) {
      css(s.el('div', 'para', { x: 50, y: 48, html: ['세상에 쉬운 일은 없습니다.', '모든 글에는 뜻이 있지요.', '세 번쯤 읽으면 보입니다.', '번개처럼 스치는 게 있나요?'].join('<br>') }), 'width:auto;white-space:nowrap;font-size:clamp(20px,var(--vw)*5.4,30px)');
      const M = { 동그라미: '<circle cx="20" cy="20" r="16"/>', 세모: '<path d="M20 4 38 36H2z"/>', 네모: '<path d="M5 5h30v30H5z"/>', 별: '<path d="m20 2 5 13 14 1-11 9 4 13-12-8-12 8 4-13L1 16l14-1z"/>' };
      let seq = [], won = false; s.goal(() => won);
      const dots = label(s, 50, 93, '', 'font:26px/1 var(--display);letter-spacing:.3em;white-space:nowrap'), show = () => { dots.textContent = [0, 1, 2].map(i => (i < seq.length ? '●' : '○')).join(''); };
      Object.entries(M).forEach(([n, p], i) => { const b = btn(s, 17 + i * 22, 78, `<svg width="40" height="40" viewBox="0 0 40 40" fill="currentColor" style="display:block">${p}</svg>`, () => {
        seq.push(n); sfx.pop(); show(); if (seq.length < 3) return;
        if (seq.every(x => x === '세모')) { won = true; return; }
        seq = []; sfx.bad(); s.toast('시를 다시 읽어 보세요.'); s.after(250, show);
      }, 'padding:12px'); b.setAttribute('aria-label', n); });
      show();
    } },

  { title: '고객 센터', sub: '전화로만 올릴 수 있습니다.', win: '상담 만족도도 최대로 부탁드립니다.',
    hints: ['게이지를 올리려면 요금제부터 바꿔야 합니다. 본인 확인 번호는 엉뚱한 메뉴에 있습니다.', '3번, 3번에서 번호를 외우고 0번. 2번, 1번에서 그 번호를 누르고 0번. 마지막으로 1번, 1번입니다.'],
    setup(s) {
      const code = String(1000 + Math.random() * 9000 | 0); let at = 'root', plan = false, buf = '';
      const g = bar(s, { y: 95, size: 34 }), t = css(s.el('div', 'at', { x: 50, y: 36 }), 'width:92%;max-width:560px;height:27%;background:var(--track);color:var(--tink);border-radius:14px;padding:10px 14px;font:600 clamp(14px,var(--H)*.028,18px)/1.45 var(--text);display:grid;place-content:center;text-align:center');
      t.setAttribute('role', 'status');
      const T = {
        root: () => '최대 고객 센터입니다. 게이지 문의는 1번, 요금 문의는 2번, 분실 신고는 3번을 눌러 주세요.',
        up: () => '게이지 문의입니다. 올리시려면 1번, 내리시려면 2번, 처음으로는 0번.',
        no: () => '고객님은 “최소 요금제”라 올려 드릴 수 없습니다. 요금 문의를 이용해 주세요. 처음으로는 0번.',
        down: () => '이미 0입니다. 욕심이 없으시네요. 처음으로는 0번.',
        fee: () => (plan ? '이미 “최대 요금제”입니다. 처음으로는 0번.' : '현재 “최소 요금제”입니다. 변경은 1번, 유지는 2번, 처음으로는 0번.'),
        keep: () => '훌륭한 선택입니다. 아무 일도 일어나지 않습니다. 처음으로는 0번.',
        id: () => `본인 확인 번호 네 자리를 눌러 주세요.<br>${buf.padEnd(4, '_').split('').join(' ')}<br>모르시면 별표.`,
        bad: () => '번호가 다릅니다. 본인 확인 번호를 잃어버리셨나요? 처음으로는 0번.',
        done: () => '“최대 요금제”로 변경되었습니다. 이제 게이지를 올릴 수 있습니다. 처음으로는 0번.',
        lost: () => '분실 신고입니다. 손잡이는 1번, 의욕은 2번, 본인 확인 번호는 3번, 처음으로는 0번.',
        knob: () => '손잡이는 접수된 것이 없습니다. 처음으로는 0번.',
        will: () => '의욕은 저희도 찾고 있습니다. 처음으로는 0번.',
        code: () => `본인 확인 번호는 ${code}입니다. 처음으로는 0번.`,
        yes: () => '지금 올려 드리고 있습니다. 끊지 마세요.',
      };
      const M = { root: { 1: 'up', 2: 'fee', 3: 'lost' }, up: { 1: () => (plan ? 'yes' : 'no'), 2: 'down' }, fee: { 1: () => (plan ? 'fee' : 'id'), 2: 'keep' }, lost: { 1: 'knob', 2: 'will', 3: 'code' } };
      const go = n => { at = n; if (n === 'id') buf = ''; if (n === 'done') plan = true; t.innerHTML = T[at](); };
      const key = k => {
        sfx.pop(); if (at === 'yes') return;
        if (at === 'id' && k !== '*') { if (k === '#') return; buf += k; t.innerHTML = T.id(); if (buf.length === 4) go(buf === code ? 'done' : 'bad'); return; }
        if (k === '0' || k === '*') return go('root');
        const n = M[at]?.[k]; if (n) go(typeof n === 'function' ? n() : n); else { sfx.bad(); s.toast('잘못 누르셨습니다.'); }
      };
      const pad = css(s.el('div', 'at', { x: 50, y: 70 }), 'width:min(92%,380px);height:40%;display:grid;grid-template-columns:repeat(3,1fr);gap:6px');
      [...'123456789*0#'].forEach(k => btn(s, null, null, k, () => key(k), 'padding:0;min-height:0;font-size:24px', pad));
      s.on(window, 'keydown', e => { if (/^[0-9*#]$/.test(e.key)) key(e.key); });
      s.tick(dt => { if (at === 'yes') g.set(g.v + 40 * dt); }); go('root');
    } },

  { title: '유료 콘텐츠', sub: '80까지는 무료입니다.', win: '한 푼도 안 쓰셨습니다.',
    hints: ['돈은 없습니다. 하지만 깎아 달라고는 할 수 있습니다.', '“깎아 주세요”를 누르고 대답을 끝까지 들은 다음 또 누르세요. 재촉하면 원래 값으로 돌아갑니다. 0이 되면 사세요.'],
    setup(s) {
      const P = [100, 70, 40, 15, 0], A = ['100코인입니다.', '...70코인. 단골이시니까.', '하아... 40코인.', '15코인! 저도 먹고살아야죠.', '...그냥 가져가세요. 0코인.']; let i = 0, busy = 0, paid = false, open = false;
      const g = s.gauge({ y: 40, filter: v => (v > 80 && !paid ? (open || shop(), 80) : v) });
      const box = css(s.el('div', 'at', { x: 50, y: 74 }), 'width:94%;max-width:520px;height:38%;background:var(--track);color:var(--tink);border-radius:16px;visibility:hidden');
      const msg = label(s, 50, 24, '', 'font-size:18px;width:92%', box), own = label(s, 50, 47, '가진 돈 0코인', 'font-size:15px;white-space:nowrap', box);
      const shop = () => { open = true; box.style.visibility = 'visible'; msg.textContent = '나머지 20은 유료입니다. ' + A[0]; sfx.bad(); g.drop(); };
      const cut = () => {
        if (busy > 0) { i = 0; busy = 0; msg.textContent = '재촉하지 마세요! 다시 100코인.'; sfx.bad(); return; }
        if (i === 4) { i = 0; msg.textContent = '공짜도 싫다고요? 100코인.'; sfx.bad(); return; }
        busy = 1.3 + i * .3; msg.textContent = '음... 잠시만요...';
      };
      const buy = () => { if (busy > 0) return cut(); if (P[i]) { sfx.bad(); msg.textContent = `잔액이 부족합니다. ${P[i]}코인입니다.`; return; } paid = true; sfx.max(); box.style.visibility = 'hidden'; s.toast('구매해 주셔서 감사합니다.'); };
      btn(s, 34, 76, '깎아 주세요', cut, 'height:50px', box); btn(s, 78, 76, '구매', buy, 'height:50px', box);
      s.tick(dt => { if (busy > 0 && (busy -= dt) <= 0) { i++; msg.textContent = A[i]; sfx.pop(); } });
    } },

  { title: '뽑기', sub: '100이 나올 확률은 0.01%. 천장은 있습니다.', win: '천장을 찍으셨습니다.',
    hints: ['계속 뽑아도 거의 안 나옵니다. 설명에 “천장”이 있다고 했죠. 말 그대로요.', '뽑은 공을 잡고 화면 맨 위 천장까지 끌어 올리세요.'],
    setup(s) {
      let n = 0, ball = null; const g = bar(s, { y: 94, goal: false }); s.goal(() => g.full);
      const mach = css(s.el('div', 'at', { x: 50, y: 70 }), 'width:200px;height:26%;border-radius:18px;background:var(--track);display:grid;place-items:center;font:22px/1 var(--display);color:var(--tink)'); mach.textContent = '0회';
      const drop = () => {
        n++; mach.textContent = n + '회'; ball?.el.remove(); const v = Math.random() < .0001 ? 100 : 1 + Math.random() ** 2 * 98 | 0; g.set(v); sfx.pop();
        const e = css(s.el('div', 'thumb', { x: 50, y: 45, html: `<span>${v}</span>` }), '--s:66px;margin:0;animation:pop .3s');
        ball = mover(s, e, { x: 50, y: 45, top: -2, move: m => { if (m.y < 5) { sfx.max(); e.firstChild.textContent = '100'; g.set(100); return false; } } });
        if (n === 8) s.toast('안 나오네요. 천장이 어디더라.');
      };
      btn(s, 50, 84, '뽑기', drop, 'padding:0 44px;height:48px;font-size:24px');
    } },

  { title: '글자 도둑', sub: '절대 안 바뀝니다.', win: '“절 안 바뀝니다”가 되었습니다.',
    hints: ['게이지가 “최소”에 묶여 있습니다. 글자 하나만 바꾸면 되는데, 그 글자가 화면 어딘가에 있습니다.', '설명 문장 “절대”의 “대”를 잡아 “소” 위에 놓으세요.'],
    setup(s) {
      let on = false; const g = bar(s, { y: 78, size: 54, ends: ['0', '100'] });
      s.subEl.innerHTML = '절<i>대</i> 안 바뀝니다.'; const c = css(s.subEl.querySelector('i'), 'font-style:normal;display:inline-block;pointer-events:auto;cursor:grab;position:relative;z-index:9;padding:6px 3px;margin:-6px -3px');
      const w = label(s, 50, 52, '<span>최</span><span>소</span>', 'font:min(var(--vw)*34,var(--H)*.28,220px)/1 var(--display);white-space:nowrap'), t = w.children[1];
      let x = 0, y = 0;
      s.drag(c, {
        start: () => { css(c, 'transition:none'); }, move: (_, d) => { x += d.x; y += d.y; c.style.translate = `${x}px ${y}px`; c.style.scale = 1 + clamp(Math.hypot(x, y) / 160, 0, 1) * 1.6; },
        end: () => { const a = c.getBoundingClientRect(), b = t.getBoundingClientRect(), X = a.x + a.width / 2, Y = a.y + a.height / 2, m = 24 * s.u;
          if (X > b.left - m && X < b.right + m && Y > b.top - m && Y < b.bottom + m) { t.textContent = '대'; c.style.visibility = 'hidden'; on = true; sfx.max(); } else { x = y = 0; c.style.translate = c.style.scale = ''; } },
      });
      s.on(t, 'pointerdown', () => {}); s.tick(dt => { if (on) g.set(g.v + 90 * dt); });
    } },
];
