// 61~70: 화면도 믿지 마세요
import { tr } from '../i18n.js';
import { clamp } from '../core.js';
import { sfx } from '../sound.js';
import { css, label, btn, bar, mover } from './lib.js';

export default [
  { title: tr('쉬어 가기', 'Break time'), sub: tr('이번 판은 그냥 올리면 됩니다.', 'Just raise it. That’s all this time.'), win: tr('이번엔 진짜 끝입니다.', 'Now it really is over.'),
    hints: [tr('맨 위 MAX 표시는 거짓말을 하지 않습니다. 아직 하나가 남았습니다. 커다란 글자의 색을 자세히 보세요.', 'The MAX counter at the top never lies. One is still left. Look closely at the color of the big letters.'), tr('클리어 화면은 가짜입니다. 커다란 MAX 글자를 잡고 오른쪽으로 끄세요.', 'The clear screen is fake. Grab the big word MAX and drag it right.')],
    setup(s) {
      let up = false; const m = s.gauge({ y: 56, filter: v => (up ? 100 : v), onChange: g => { if (g.full && !up) { up = true; s.after(420, fake); } } });
      let full = false; s.goal(() => full);
      const fake = () => {
        m.drop(); const w = s.el('div', 'fwin', { html: tr('<h2>MAX</h2><p>끝까지 올렸습니다.</p><p>전체 61/100</p><div></div>', '<h2>MAX</h2><p>All the way up.</p><p>Total 61/100</p><div></div>') }), h = w.querySelector('h2'), d = w.querySelector('div');
        css(h, 'color:transparent;background:linear-gradient(90deg,var(--bg) calc(var(--p)*100%),var(--on) 0);-webkit-background-clip:text;background-clip:text;padding:0 .06em');
        s.scrub(h, { px: 150, axis: 'xy', value: 9, label: tr('가짜 MAX', 'Fake MAX'), goal: false, onChange: g => { full = g.full; } });
        const T = [tr('누른다고 다음이 나오지는 않습니다.', 'Pressing it won’t take you to the next one.'), tr('정말 끝난 것 같으세요?', 'Do you really think it’s over?'), tr('위쪽 숫자를 보세요.', 'Look at the number at the top.')]; let n = 0;
        for (const t of [tr('다음', 'Next'), tr('목록', 'List')]) { const b = s.el('button', 'big' + (n ? ' alt' : ''), { text: t }, d); s.on(b, 'click', () => { sfx.bad(); s.toast(T[n++ % 3]); }); n++; }
        n = 0;
      };
    } },

  { title: tr('될 때까지', 'Until it works'), sub: tr('안 되면 다시.', 'If it fails, retry.'), win: tr('포기하지 않으셨군요.', 'You didn’t give up.'),
    hints: [tr('손잡이로는 안 됩니다. 안 되면 어떻게 하라고 했죠?', 'The handle won’t do it. What were you told to do if it fails?'), tr('맨 위의 “다시” 버튼을 다섯 번 누르세요.', 'Press the “Retry” button at the top five times.')],
    setup(s) {
      const n = Math.min(5, s.retries || 0), base = n * 20;
      const g = s.gauge({ y: 58, value: Math.max(0, base - (n ? 20 : 0)), filter: v => clamp(v, base, base + 12), onRelease: g => { if (g.v > base) { g.set(base); sfx.bad(); s.toast(tr('안 되네요. 다시.', 'Didn’t work. Retry.')); } } });
      label(s, 50, 40, [tr('안 됩니다.', 'It isn’t working.'), tr('어, 조금 됐습니다.', 'Oh, a little better.'), tr('되고 있습니다.', 'It’s working.'), tr('절반 넘었습니다.', 'More than halfway.'), tr('한 번만 더.', 'Just once more.'), tr('됐습니다!', 'It works!')][n], 'font:28px/1 var(--display);white-space:nowrap');
      if (n) { let ok = false; s.tick(dt => { if (ok) return; g.set(Math.min(base, g.v + 45 * dt)); ok = g.v >= base; }); }
    } },

  { title: tr('번호표', 'Your turn'), sub: tr('순서가 되면 “저요”를 누르세요.', 'Press “That’s me” when you are called.'), win: tr('86번 고객님은 처음부터 98번이었습니다.', 'Customer 86 was number 98 all along.'),
    hints: [tr('전광판에는 98번, 내 번호표는 86번입니다. 번호표를 잘 보세요. 정말 86일까요?', 'The board says 98 and your ticket says 86. Look at the ticket carefully. Is it really 86?'), tr('번호표를 잡고 빙 돌려 거꾸로 뒤집은 다음 “저요”를 누르세요.', 'Grab the ticket, turn it upside down, then press “That’s me”.')],
    setup(s) {
      label(s, 50, 33, tr('지금 부르는 번호<br><span style="font:58px/1.1 var(--display)">98</span>', 'Now serving<br><span style="font:58px/1.1 var(--display)">98</span>'), 'font-size:17px;background:var(--track);color:var(--tink);padding:10px 30px;border-radius:14px;white-space:nowrap');
      const t = css(s.el('div', 'card', { x: 50, y: 63, html: '<span style="font:min(104px,var(--H)*.2)/1 var(--display);padding-top:.08em">86</span>' }), 'width:210px;height:30%;border-radius:10px;cursor:grab;border:6px dashed var(--bg)');
      let a = 0, ok = false; s.goal(() => ok);
      s.spin(t, d => { a += d; t.style.rotate = a + 'deg'; }, () => { a = Math.round(a / 180) * 180; t.style.rotate = a + 'deg'; });
      const say = [tr('86번은 한참 전에 지났습니다.', 'Number 86 was called long ago.'), tr('98번 고객님 안 계세요?', 'Number 98? Anyone?'), tr('86번 말고 98번이요.', 'Not 86. We need 98.')]; let n = 0;
      btn(s, 50, 90, tr('저요', 'That’s me'), () => { if (Math.abs(Math.round(a / 180)) % 2) ok = true; else { sfx.bad(); s.toast(say[n++ % 3]); } }, 'padding:0 44px;height:52px;font-size:24px');
    } },

  { title: tr('최소', 'MIN'), sub: tr('이 중에 “최대”가 딱 하나 있습니다.', 'Exactly one of these says “MAX”.'), win: tr('눈이 최대로 밝으시네요.', 'Your eyes are at their max.'),
    setup(s) {
      const G = [tr('최소', 'MIN'), tr('최데', 'MAK'), tr('쵀대', 'WAX')], C = 6, N = 54; let r = 0, at;
      s.hints = [tr('세 판입니다. 뒤로 갈수록 헷갈리게 생긴 글자가 나옵니다.', 'There are three rounds. The words get more confusing as you go.'), ''];
      const box = css(s.el('div', 'at', { x: 50, y: 61 }), `width:min(94%,560px);height:74%;display:grid;grid-template-columns:repeat(${C},1fr);gap:5px`);
      const cs = [...Array(N)].map((_, i) => { const b = css(s.el('button', 'cell', {}, box), 'position:static;font:700 18px/1 var(--text);color:var(--tink)'); s.on(b, 'click', () => { if (i === at) { r++; sfx.max(); if (r < 3) deal(); } else { sfx.bad(); s.toast(tr('그건 최대가 아닙니다. 섞을게요.', 'That isn’t MAX. Shuffling.')); deal(); } }); return b; });
      const deal = () => { at = Math.random() * N | 0; cs.forEach((b, i) => { b.textContent = i === at ? tr('최대', 'MAX') : G[r]; }); s.hints[1] = tr(`지금 판에서는 위에서 ${Math.floor(at / C) + 1}번째 줄, 왼쪽에서 ${at % C + 1}번째에 있습니다.`, `In this round it is in row ${Math.floor(at / C) + 1} from the top, number ${at % C + 1} from the left.`); };
      [0, 1, 2].forEach(i => s.goal(() => r > i)); deal();
    } },

  { title: tr('저 멀리', 'Far, far away'), sub: tr('100은 아주 멀리 있습니다.', '100 is very far from here.'), win: tr('먼 길 오셨습니다.', 'You have come a long way.'),
    hints: [tr('막대가 화면 밖으로 이어집니다. 화면을 옮길 방법이 있을까요?', 'The bar goes on beyond the screen. Is there a way to move the screen?'), tr('빈 곳을 잡고 왼쪽으로 밀면 화면이 따라 움직입니다. 손잡이와 화면을 번갈아 끄세요.', 'Grab an empty spot and push left to move the view. Take turns dragging the handle and the view.')],
    setup(s) {
      const L = 3.4; let cam = 0;
      const bg = css(s.el('div'), 'position:absolute;inset:0 -100vw;cursor:grab'); s.root.prepend(bg);
      const w = css(s.el('div'), 'position:absolute;inset:0;pointer-events:none');
      const g = s.gauge({ x: 12 + L * 50, y: 58, len: L, parent: w, ends: ['0', ''], format: v => Math.floor(v) });
      const sign = (p, t) => css(s.el('b', '', { x: 12 + p * L, y: 42, text: t }, w), 'white-space:nowrap;background:var(--track);color:var(--tink);padding:8px 14px;border-radius:10px');
      [[24, tr('100까지 한참', '100: a long way to go')], [42, tr('휴게소 없음', 'No rest stops')], [60, tr('아직 멀었음', 'Still far')], [78, tr('돌아가기엔 늦음', 'Too late to turn back')], [92, tr('거의 다 옴', 'Almost there')], [100, '100']].forEach(a => sign(...a));
      s.drag(bg, { move: (_, d) => { cam = clamp(cam + d.x / s.W * 100, -L * 100 + 60, 0); w.style.transform = `translateX(${cam / 100 * s.W}px)`; } });
      // 키보드로 옮길 때는 화면이 손잡이를 따라간다
      g.o.onChange = () => { if (g.dragging) return; cam = clamp(50 - 12 - L * g.v, -L * 100 + 60, 0); s.resized(); };
      s.resized = () => { w.style.transform = `translateX(${cam / 100 * s.W}px)`; };
    } },

  { title: tr('시', 'Poem'), sub: tr('무엇을 눌러야 하는지는 시에 적혀 있습니다.', 'The poem tells you what to press.'), win: tr('세로로 읽는 눈을 가지셨군요.', 'You read between the lines. Well, down them.'),
    hints: [tr('시의 내용은 중요하지 않습니다. 읽는 방향을 바꿔 보세요.', 'What the poem says doesn’t matter. Try reading in another direction.'), tr('각 줄의 첫 글자를 이으면 “세모세번”입니다. 세모를 세 번 누르세요.', 'The first letters of the lines spell STAR. Press the star three times.')],
    setup(s) {
      css(s.el('div', 'para', { x: 50, y: 48, html: [tr('세상에 쉬운 일은 없습니다.', 'Some things come hard.'), tr('모든 글에는 뜻이 있지요.', 'There is meaning here.'), tr('세 번쯤 읽으면 보입니다.', 'A third look may help.'), tr('번개처럼 스치는 게 있나요?', 'Really, just look down.')].join('<br>') }), 'width:auto;white-space:nowrap;font-size:clamp(20px,var(--vw)*5.4,30px)');
      const M = { [tr('동그라미', 'Circle')]: '<circle cx="20" cy="20" r="16"/>', [tr('세모', 'Triangle')]: '<path d="M20 4 38 36H2z"/>', [tr('네모', 'Square')]: '<path d="M5 5h30v30H5z"/>', [tr('별', 'Star')]: '<path d="m20 2 5 13 14 1-11 9 4 13-12-8-12 8 4-13L1 16l14-1z"/>' };
      let seq = [], won = false; s.goal(() => won);
      const dots = label(s, 50, 93, '', 'font:26px/1 var(--display);letter-spacing:.3em;white-space:nowrap'), show = () => { dots.textContent = [0, 1, 2].map(i => (i < seq.length ? '●' : '○')).join(''); };
      Object.entries(M).forEach(([n, p], i) => { const b = btn(s, 17 + i * 22, 78, `<svg width="40" height="40" viewBox="0 0 40 40" fill="currentColor" style="display:block">${p}</svg>`, () => {
        seq.push(n); sfx.pop(); show(); if (seq.length < 3) return;
        if (seq.every(x => x === tr('세모', 'Star'))) { won = true; return; }
        seq = []; sfx.bad(); s.toast(tr('시를 다시 읽어 보세요.', 'Read the poem again.')); s.after(250, show);
      }, 'padding:12px'); b.setAttribute('aria-label', n); });
      show();
    } },

  { title: tr('고객 센터', 'Help line'), sub: tr('전화로만 올릴 수 있습니다.', 'You can only raise it over the phone.'), win: tr('상담 만족도도 최대로 부탁드립니다.', 'Please rate this call at the max, too.'),
    hints: [tr('게이지를 올리려면 요금제부터 바꿔야 합니다. 본인 확인 번호는 엉뚱한 메뉴에 있습니다.', 'To raise the gauge you must change your plan first. Your ID number is in an unlikely menu.'), tr('3번, 3번에서 번호를 외우고 0번. 2번, 1번에서 그 번호를 누르고 0번. 마지막으로 1번, 1번입니다.', 'Press 3, 3, memorize the number, then 0. Press 2, 1, enter that number, then 0. Finally press 1, 1.')],
    setup(s) {
      const code = String(1000 + Math.random() * 9000 | 0); let at = 'root', plan = false, buf = '';
      const g = bar(s, { y: 95, size: 34 }), t = css(s.el('div', 'at', { x: 50, y: 36 }), 'width:92%;max-width:560px;height:27%;background:var(--track);color:var(--tink);border-radius:14px;padding:10px 14px;font:600 clamp(14px,var(--H)*.028,18px)/1.45 var(--text);display:grid;place-content:center;text-align:center');
      t.setAttribute('role', 'status');
      const T = {
        root: () => tr('최대 고객 센터입니다. 게이지 문의는 1번, 요금 문의는 2번, 분실 신고는 3번을 눌러 주세요.', 'Thank you for calling Max Support. For gauges press 1, for billing press 2, for lost items press 3.'),
        up: () => tr('게이지 문의입니다. 올리시려면 1번, 내리시려면 2번, 처음으로는 0번.', 'Gauges. To raise it press 1, to lower it press 2, for the main menu press 0.'),
        no: () => tr('고객님은 “최소 요금제”라 올려 드릴 수 없습니다. 요금 문의를 이용해 주세요. 처음으로는 0번.', 'You are on the “Minimum Plan”, so we cannot raise it. Please contact billing. For the main menu press 0.'),
        down: () => tr('이미 0입니다. 욕심이 없으시네요. 처음으로는 0번.', 'It is already at 0. How modest of you. For the main menu press 0.'),
        fee: () => (plan ? tr('이미 “최대 요금제”입니다. 처음으로는 0번.', 'You are already on the “Maximum Plan”. For the main menu press 0.') : tr('현재 “최소 요금제”입니다. 변경은 1번, 유지는 2번, 처음으로는 0번.', 'You are on the “Minimum Plan”. To change it press 1, to keep it press 2, for the main menu press 0.')),
        keep: () => tr('훌륭한 선택입니다. 아무 일도 일어나지 않습니다. 처음으로는 0번.', 'Excellent choice. Nothing will happen. For the main menu press 0.'),
        id: () => tr(`본인 확인 번호 네 자리를 눌러 주세요.<br>${buf.padEnd(4, '_').split('').join(' ')}<br>모르시면 별표.`, `Please enter your four-digit ID number.<br>${buf.padEnd(4, '_').split('').join(' ')}<br>If you don’t know it, press star.`),
        bad: () => tr('번호가 다릅니다. 본인 확인 번호를 잃어버리셨나요? 처음으로는 0번.', 'That number is wrong. Did you lose your ID number? For the main menu press 0.'),
        done: () => tr('“최대 요금제”로 변경되었습니다. 이제 게이지를 올릴 수 있습니다. 처음으로는 0번.', 'You are now on the “Maximum Plan”. Your gauge can be raised. For the main menu press 0.'),
        lost: () => tr('분실 신고입니다. 손잡이는 1번, 의욕은 2번, 본인 확인 번호는 3번, 처음으로는 0번.', 'Lost items. For a handle press 1, for motivation press 2, for your ID number press 3, for the main menu press 0.'),
        knob: () => tr('손잡이는 접수된 것이 없습니다. 처음으로는 0번.', 'No handles have been turned in. For the main menu press 0.'),
        will: () => tr('의욕은 저희도 찾고 있습니다. 처음으로는 0번.', 'We are looking for ours, too. For the main menu press 0.'),
        code: () => tr(`본인 확인 번호는 ${code}입니다. 처음으로는 0번.`, `Your ID number is ${code}. For the main menu press 0.`),
        yes: () => tr('지금 올려 드리고 있습니다. 끊지 마세요.', 'We are raising it now. Please stay on the line.'),
      };
      const M = { root: { 1: 'up', 2: 'fee', 3: 'lost' }, up: { 1: () => (plan ? 'yes' : 'no'), 2: 'down' }, fee: { 1: () => (plan ? 'fee' : 'id'), 2: 'keep' }, lost: { 1: 'knob', 2: 'will', 3: 'code' } };
      const go = n => { at = n; if (n === 'id') buf = ''; if (n === 'done') plan = true; t.innerHTML = T[at](); };
      const key = k => {
        sfx.pop(); if (at === 'yes') return;
        if (at === 'id' && k !== '*') { if (k === '#') return; buf += k; t.innerHTML = T.id(); if (buf.length === 4) go(buf === code ? 'done' : 'bad'); return; }
        if (k === '0' || k === '*') return go('root');
        const n = M[at]?.[k]; if (n) go(typeof n === 'function' ? n() : n); else { sfx.bad(); s.toast(tr('잘못 누르셨습니다.', 'That is not an option.')); }
      };
      const pad = css(s.el('div', 'at', { x: 50, y: 70 }), 'width:min(92%,380px);height:40%;display:grid;grid-template-columns:repeat(3,1fr);gap:6px');
      [...'123456789*0#'].forEach(k => btn(s, null, null, k, () => key(k), 'padding:0;min-height:0;font-size:24px', pad));
      s.on(window, 'keydown', e => { if (/^[0-9*#]$/.test(e.key)) key(e.key); });
      s.tick(dt => { if (at === 'yes') g.set(g.v + 40 * dt); }); go('root');
    } },

  { title: tr('유료 콘텐츠', 'Premium content'), sub: tr('80까지는 무료입니다.', 'It’s free up to 80.'), win: tr('한 푼도 안 쓰셨습니다.', 'You didn’t spend a thing.'),
    hints: [tr('돈은 없습니다. 하지만 깎아 달라고는 할 수 있습니다.', 'You have no money. But you can ask for a discount.'), tr('“깎아 주세요”를 누르고 대답을 끝까지 들은 다음 또 누르세요. 재촉하면 원래 값으로 돌아갑니다. 0이 되면 사세요.', 'Press “Discount?”, wait for the full answer, then press it again. Rushing resets the price. Buy it when it reaches 0.')],
    setup(s) {
      const P = [100, 70, 40, 15, 0], A = [tr('100코인입니다.', 'That’s 100 coins.'), tr('...70코인. 단골이시니까.', '...70 coins. You’re a regular.'), tr('하아... 40코인.', 'Sigh... 40 coins.'), tr('15코인! 저도 먹고살아야죠.', '15 coins! I have to eat, too.'), tr('...그냥 가져가세요. 0코인.', '...Just take it. 0 coins.')]; let i = 0, busy = 0, paid = false, open = false;
      const g = s.gauge({ y: 40, filter: v => (v > 80 && !paid ? (open || shop(), 80) : v) });
      const box = css(s.el('div', 'at', { x: 50, y: 74 }), 'width:94%;max-width:520px;height:38%;background:var(--track);color:var(--tink);border-radius:16px;visibility:hidden');
      const msg = label(s, 50, 24, '', 'font-size:18px;width:92%', box), own = label(s, 50, 47, tr('가진 돈 0코인', 'You have 0 coins'), 'font-size:15px;white-space:nowrap', box);
      const shop = () => { open = true; box.style.visibility = 'visible'; msg.textContent = tr('나머지 20은 유료입니다. ', 'The last 20 is premium. ') + A[0]; sfx.bad(); g.drop(); };
      const cut = () => {
        if (busy > 0) { i = 0; busy = 0; msg.textContent = tr('재촉하지 마세요! 다시 100코인.', 'Don’t rush me! Back to 100 coins.'); sfx.bad(); return; }
        if (i === 4) { i = 0; msg.textContent = tr('공짜도 싫다고요? 100코인.', 'Free isn’t good enough? 100 coins.'); sfx.bad(); return; }
        busy = 1.3 + i * .3; msg.textContent = tr('음... 잠시만요...', 'Hmm... one moment...');
      };
      const buy = () => { if (busy > 0) return cut(); if (P[i]) { sfx.bad(); msg.textContent = tr(`잔액이 부족합니다. ${P[i]}코인입니다.`, `Not enough coins. It costs ${P[i]}.`); return; } paid = true; sfx.max(); box.style.visibility = 'hidden'; s.toast(tr('구매해 주셔서 감사합니다.', 'Thank you for your purchase.')); };
      btn(s, 34, 76, tr('깎아 주세요', 'Discount?'), cut, 'height:50px', box); btn(s, 78, 76, tr('구매', 'Buy'), buy, 'height:50px', box);
      s.tick(dt => { if (busy > 0 && (busy -= dt) <= 0) { i++; msg.textContent = A[i]; sfx.pop(); } });
    } },

  { title: tr('뽑기', 'Lucky draw'), sub: tr('100이 나올 확률은 0.01%. 천장은 있습니다.', '100 has a 0.01% chance. Luck has a ceiling.'), win: tr('천장을 찍으셨습니다.', 'You hit the ceiling.'),
    hints: [tr('계속 뽑아도 거의 안 나옵니다. 설명에 “천장”이 있다고 했죠. 말 그대로요.', 'Draw all you want, it almost never comes. The text mentions a “ceiling”, remember. Take it literally.'), tr('뽑은 공을 잡고 화면 맨 위 천장까지 끌어 올리세요.', 'Grab the ball you drew and drag it up to the ceiling, the very top of the screen.')],
    setup(s) {
      let n = 0, ball = null; const g = bar(s, { y: 94, goal: false }); s.goal(() => g.full);
      const mach = css(s.el('div', 'at', { x: 50, y: 70 }), 'width:200px;height:26%;border-radius:18px;background:var(--track);display:grid;place-items:center;font:22px/1 var(--display);color:var(--tink)'); mach.textContent = tr('0회', '0 draws');
      const drop = () => {
        n++; mach.textContent = n + tr('회', n === 1 ? ' draw' : ' draws'); ball?.el.remove(); const v = Math.random() < .0001 ? 100 : 1 + Math.random() ** 2 * 98 | 0; g.set(v); sfx.pop();
        const e = css(s.el('div', 'thumb', { x: 50, y: 45, html: `<span>${v}</span>` }), '--s:66px;margin:0;animation:pop .3s');
        ball = mover(s, e, { x: 50, y: 45, top: -2, move: m => { if (m.y < 5) { sfx.max(); e.firstChild.textContent = '100'; g.set(100); return false; } } });
        if (n === 8) s.toast(tr('안 나오네요. 천장이 어디더라.', 'No luck. Now where was that ceiling?'));
      };
      btn(s, 50, 84, tr('뽑기', 'Draw'), drop, 'padding:0 44px;height:48px;font-size:24px');
    } },

  { title: tr('글자 도둑', 'Letter thief'), sub: tr('절대 안 바뀝니다.', 'You can’t fix this.'), win: tr('“절 안 바뀝니다”가 되었습니다.', 'It now says “You can’t fi this.”'),
    hints: [tr('게이지가 “최소”에 묶여 있습니다. 글자 하나만 바꾸면 되는데, 그 글자가 화면 어딘가에 있습니다.', 'The gauge is stuck at “MAD”. Changing one letter is enough, and that letter is somewhere on screen.'), tr('설명 문장 “절대”의 “대”를 잡아 “소” 위에 놓으세요.', 'Grab the “x” of “fix” in the description and drop it on the “D”.')],
    setup(s) {
      let on = false; const g = bar(s, { y: 78, size: 54, ends: ['0', '100'] });
      s.subEl.innerHTML = tr('절<i>대</i> 안 바뀝니다.', 'You can’t fi<i>x</i> this.'); const c = css(s.subEl.querySelector('i'), 'font-style:normal;display:inline-block;pointer-events:auto;cursor:grab;position:relative;z-index:9;padding:6px 3px;margin:-6px -3px');
      const w = label(s, 50, 52, tr('<span>최</span><span>소</span>', '<span>MA</span><span>D</span>'), 'font:min(var(--vw)*34,var(--H)*.28,220px)/1 var(--display);white-space:nowrap'), t = w.children[1];
      let x = 0, y = 0;
      s.drag(c, {
        start: () => { css(c, 'transition:none'); }, move: (_, d) => { x += d.x; y += d.y; c.style.translate = `${x}px ${y}px`; c.style.scale = 1 + clamp(Math.hypot(x, y) / 160, 0, 1) * 1.6; },
        end: () => { const a = c.getBoundingClientRect(), b = t.getBoundingClientRect(), X = a.x + a.width / 2, Y = a.y + a.height / 2, m = 24 * s.u;
          if (X > b.left - m && X < b.right + m && Y > b.top - m && Y < b.bottom + m) { t.textContent = tr('대', 'X'); c.style.visibility = 'hidden'; on = true; sfx.max(); } else { x = y = 0; c.style.translate = c.style.scale = ''; } },
      });
      s.on(t, 'pointerdown', () => {}); s.tick(dt => { if (on) g.set(g.v + 90 * dt); });
    } },
];
