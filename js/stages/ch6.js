// 51~60: 상식은 두고 오세요
import { tr } from '../i18n.js';
import { clamp, shuffle } from '../core.js';
import { sfx } from '../sound.js';
import { css, label, btn, bar, pick, mover } from './lib.js';

// ok는 풀렸을 때 부른다.
function beyond(s, y, ok) {
  let past = false, told = false;
  const g = s.gauge({ y, len: .8, max: 200, ends: ['0', '100'], goal: false,
    onGrab: () => { past = g.v >= 97; }, onRelease: () => { past = g.v >= 97; },
    filter: v => { if (v <= 100 || past) return v; if (g.v < 100 || !g.bump) { g.bump = true; g.shake(); } return 100; }, // 막혔다는 반응을 보여 준다
    onChange: () => {
      if (g.v >= 100 && !told) { told = true; s.toast(tr('100입니다. 그런데 안 끝나네요.', 'That’s 100. And yet it’s not over.')); }
      look(); if (g.full) { s.toast(tr('사실 200까지 있었습니다.', 'It actually went up to 200.')); ok(); }
    } });
  const look = () => { const e = Math.max(50, g.p * 100); g.track.style.clipPath = `inset(0 ${100 - e}% 0 0 round 99px)`; g.o.ends = ['0', g.v > 100 ? '200' : '100']; g.hi.textContent = g.o.ends[1]; g.hi.style.left = (g.v > 100 ? 100 : 50) + '%'; };
  look();
  return () => g.el.remove();
}
function gravity(s, y, ok) {
  let a = -90, vel = 0, live = true;
  const D = 'min(var(--H)*.5,var(--W)*.74)';
  const ring = css(s.el('div', 'at', { x: 50, y }), `width:${D};aspect-ratio:1;border-radius:50%;border:12px dotted var(--track);cursor:grab`);
  const g = s.gauge({ y, angle: -90, len: .5, goal: false, filter: v => { if (v < 92) return v; g.drop(); vel = 0; s.toast(tr('무거워서 놓쳤습니다.', 'Too heavy. It slipped.')); sfx.bad(); return 88; }, onChange: () => { if (g.full) ok(); } });
  g.el.style.setProperty('--len', `calc(${D}*.8)`);
  s.spin(ring, d => { a += d; ring.style.rotate = a + 90 + 'deg'; g.move(50, y, a); });
  s.tick(dt => { if (!live || g.dragging) { vel = 0; return; } vel += Math.sin(a * Math.PI / 180) * 260 * dt; const v = g.v; g.set(v + vel * dt); if (g.v <= 0 || g.v >= 100) vel = 0; });
  return () => { live = false; ring.remove(); g.el.remove(); };
}
function halves(s, y, ok) {
  let cap = 0, end = 100, over = false, n = 0;
  const lim = g => { cap = Math.min(g.v + (100 - g.v) / 2, 99); };
  const g = s.gauge({ y, len: .76, goal: false, format: v => (over ? 100 : Math.floor(v)), onGrab: lim, onRelease: g => { if (++n === 4) s.toast(tr('이러다 평생 걸리겠습니다.', 'This is going to take forever.')); lim(g); }, filter: v => Math.min(v, cap, end) });
  lim(g);
  const h = css(s.el('div', 'at', { x: 88, y }), 'width:64px;height:120px;cursor:grab;z-index:3;display:grid;align-items:end;justify-items:center;font:26px/1 var(--display)'); h.textContent = '100';
  g.hi.style.visibility = 'hidden';
  const flag = css(s.el('div', '', {}, h), 'position:absolute;left:50%;top:26px;width:6px;height:62px;margin-left:-3px;background:var(--ink);border-radius:9px');
  flag.style.pointerEvents = 'none';
  const show = () => { h.style.left = 12 + end * .76 + '%'; g.track.style.clipPath = `inset(0 ${100 - end}% 0 0 round 99px)`; };
  show();
  s.drag(h, { move: (_, d) => {
    if (over) return;
    end = clamp(end + d.x / (s.W * .76) * 100, g.v, 100); show();
    if (end - g.v < 1.5) { over = true; g.draw(); g.el.classList.add('full'); h.style.visibility = 'hidden'; sfx.max(); ok(); }
  } });
  return () => { g.el.remove(); h.remove(); };
}
// 제목 속 0을 손잡이로 쓴다
function zero(s, y, ok) {
  const z = s.title.querySelector('i'), g = s.gauge({ y, len: .76, handle: false, goal: false, size: 60, onChange: () => { if (g.full) ok(); } });
  css(z, 'font-style:normal;display:inline-block;position:relative;z-index:9;cursor:grab;padding:4px 2px');
  let x = 0, h = 0;
  s.drag(z, {
    move: (_, d) => { x += d.x; h += d.y; z.style.translate = `${x}px ${h}px`; },
    end: () => {
      const a = z.getBoundingClientRect(), b = g.track.getBoundingClientRect(), m = 55 * s.u;
      if (Math.abs(a.y + a.height / 2 - b.y - b.height / 2) < m && a.right > b.left - m && a.left < b.right + m) { z.style.visibility = 'hidden'; g.thumb.hidden = false; sfx.pop(); s.toast(tr('딱 맞습니다.', 'A perfect fit.')); } else { x = h = 0; z.style.translate = ''; }
    },
  });
  return () => g.el.remove();
}
const solo = part => s => { let won = false; s.goal(() => won); part(s, 58, () => { won = true; }); };

export default [
  { title: tr('한계 돌파', 'Beyond the limit'), sub: tr('여기서부터는 상식이 통하지 않습니다.', 'Common sense stops working here.'), win: tr('100은 끝이 아니었습니다.', '100 was not the end.'),
    hints: [tr('100까지 올린 다음 손을 떼 보세요. 정말 더 갈 데가 없을까요?', 'Take it to 100, then let go. Is there really nowhere left to go?'), tr('100에 놓인 손잡이를 다시 잡고, 막대가 없는 오른쪽 허공으로 계속 끄세요.', 'Grab the handle sitting at 100 again and keep dragging right, past the end of the bar.')], setup: solo(beyond) },

  { title: tr('중력', 'Gravity'), sub: tr('올려도 올려도 떨어집니다.', 'However high you lift it, it falls.'), win: tr('100이 아래에 있으면 떨어져도 100입니다.', 'If 100 is at the bottom, falling gets you 100.'),
    hints: [tr('손잡이는 늘 아래로 떨어집니다. 그럼 100이 아래에 있으면 되겠네요.', 'The handle always falls down. So it would help if 100 were at the bottom.'), tr('점선 동그라미를 잡고 빙 돌려서 게이지를 거꾸로 세우세요.', 'Grab the dotted circle and turn it around until the gauge is upside down.')], setup: solo(gravity) },

  { title: tr('로딩 중', 'Loading'), sub: tr('잠시만 기다려 주세요.', 'Please wait a moment.'), win: tr('역시 사람 손이 빠릅니다.', 'Nothing beats the human hand.'),
    hints: [tr('99에서 멈춘 뒤로는 아무리 기다려도 소용없습니다. 무엇이 같이 멈췄나요?', 'Once it stops at 99, waiting won’t help. What else stopped at the same time?'), tr('멈춘 동그라미를 잡고 손으로 한 바퀴 돌리세요.', 'Grab the stopped circle and spin it by hand.')],
    setup(s) {
      const g = bar(s, { y: 80, size: 54 }), t = label(s, 50, 68, tr('불러오는 중', 'Loading'), 'font-size:20px');
      const c = css(s.el('div', 'at', { x: 50, y: 46 }), 'width:min(var(--H)*.3,200px);aspect-ratio:1;border-radius:50%;border:24px solid var(--track);border-top-color:var(--fill);cursor:grab');
      let a = 0, own = 0, wait = 0;
      s.tick(dt => {
        if (g.v < 99) { a += dt * 300; c.style.rotate = a + 'deg'; g.set(Math.min(99, g.v + dt * (g.v < 80 ? 34 : 14))); } else if ((wait += dt) > 2 && !own) { wait = -4; t.textContent = pick([tr('거의 다 됐습니다', 'Almost done'), tr('정말 거의 다 됐습니다', 'Really almost done'), tr('이상하네요. 왜 안 돌죠?', 'Strange. Why isn’t it spinning?')]); g.shake(); }
      });
      s.spin(c, d => { if (g.v < 99) return; a += d; own += Math.abs(d); c.style.rotate = a + 'deg'; t.textContent = tr('오, 돌아갑니다', 'Oh, it’s spinning'); g.set(99 + own / 640); });
    } },

  { title: tr('이용 약관', 'Terms of service'), sub: tr('끝까지 읽고 동의해 주세요.', 'Please read to the end and agree.'), win: tr('약관을 읽은 최초의 인류입니다.', 'You are the first human to read the terms.'),
    hints: [tr('오른쪽 막대를 천천히 내리세요. 너무 빠르면 안 읽은 것으로 칩니다. 내용도 꼭 읽어 보세요.', 'Drag the scroll bar on the right down slowly. Going too fast counts as not reading. And do read it.'), tr('제5조에 답이 있습니다. 약관을 다 내린 뒤 큰 글자 “동의”를 잡고 오른쪽으로 끄세요.', 'The answer is in Article 5. After scrolling to the end, grab the big word “Agree” and drag it right.')],
    setup(s) {
      const T = [tr('제1조. 이 게임은 최대를 지향합니다.', 'Article 1. This game strives for the maximum.'), tr('제2조. 이용자는 약관을 읽는 척해서는 안 됩니다.', 'Article 2. Users shall not pretend to read these terms.'), tr('제3조. 스크롤이 너무 빠르면 처음부터 다시 읽습니다.', 'Article 3. If you scroll too fast, you start again from the beginning.'), tr('제4조. 제3조가 싫어도 어쩔 수 없습니다.', 'Article 4. If you dislike Article 3, too bad.'), tr('제5조. 동의는 아래 손잡이로 하지 않습니다. “동의”라는 글자 자체를 오른쪽으로 끌어 주세요.', 'Article 5. You do not agree with the handle below. Drag the word “Agree” itself to the right.'), tr('제6조. 이 조항은 분량을 채우려고 있습니다.', 'Article 6. This article is here to make the terms longer.'), tr('제7조. 여기까지 읽으셨다면 정말 대단한 분입니다.', 'Article 7. If you have read this far, you are remarkable.'), tr('제8조. 끝입니다. 수고하셨습니다.', 'Article 8. The end. Thank you for your effort.')];
      const b = css(s.el('div', 'at', { x: 45, y: 46 }), 'width:80%;height:42%;overflow:hidden;background:var(--track);color:var(--tink);border-radius:14px;cursor:grab');
      const t = css(s.el('div', '', { html: T.map(x => `<p style="margin:0 0 18px">${x}</p>`).join('') }, b), 'padding:16px;font:600 17px/1.5 var(--text);pointer-events:none');
      let read = false, rate = 0, prev = 0, was = 0;
      const g = s.gauge({ x: 93, y: 46, len: .36, angle: 90, size: 40, ends: ['', ''], format: () => '', label: tr('약관 스크롤', 'Scroll the terms'), filter: v => (read ? 100 : v), onChange: g => { t.style.transform = `translateY(${-g.p * Math.max(0, t.offsetHeight - b.clientHeight)}px)`; } });
      s.drag(b, { move: (_, d) => { if (!read) g.set(g.v - d.y / Math.max(80, t.offsetHeight - b.clientHeight) * 100); } });
      s.on(b, 'wheel', e => { if (!read) g.set(g.v + clamp(e.deltaY, -40, 40) * .06); }, { passive: true });
      s.tick((_, now) => { // 화면이 느려져도 불리하지 않게 실제 시간으로 잰다
        const dt = Math.max(.008, (now - (was || now - 16)) / 1000); was = now;
        rate += ((g.v - prev) / dt - rate) * Math.min(1, dt * 5); prev = g.v;
        if (!read && rate > 55) { g.drop(); g.set(0); prev = rate = 0; sfx.bad(); s.toast(tr('안 읽으셨죠? 처음부터 다시 읽으세요.', 'You didn’t read it, did you? Start over.')); }
        if (!read && g.full && rate < 50) { read = true; sfx.max(); }
      });
      s.goal(() => read); s.goals.splice(0, 1); // 스크롤은 다 읽은 것으로 인정됐을 때만 센다
      const w = css(s.el('b', '', { x: 50, y: 76, text: tr('동의', 'Agree') }), 'font:44px/1 var(--display);padding:8px 14px;color:transparent;background:linear-gradient(90deg,var(--fill) calc(var(--p)*100%),var(--ink) 0);-webkit-background-clip:text;background-clip:text');
      s.scrub(w, { px: 150, label: tr('동의', 'Agree'), filter: (r, o) => { if (read) return r; if (!w.told) { w.told = 1; s.toast(tr('먼저 끝까지 읽어 주세요.', 'Please read to the end first.')); } return o.v; } });
      s.gauge({ y: 90, len: .7, size: 46, goal: false, label: tr('가짜 동의', 'Fake agree'), onRelease: g => { if (g.v > 0) { g.set(0); sfx.bad(); s.toast(read ? tr('약관을 읽으셨다면 아실 텐데요.', 'You would know better if you had read the terms.') : tr('읽지도 않고 동의하시면 안 됩니다.', 'You can’t agree without reading.')); } } });
    } },

  { title: tr('보이는 대로', 'Eye test'), sub: tr('제일 큰 것을 누르세요. 보이는 게 전부입니다.', 'Press the biggest one. What you see is all there is.'), win: tr('상식보다 눈을 믿으셨군요.', 'You trusted your eyes over common sense.'),
    hints: [tr('뜻은 상관없습니다. 화면에 제일 크게 그려진 글자를 누르세요.', 'Forget the meaning. Press whatever is drawn largest on screen.'), tr('개미, 9, 그다음은 질문 글자 자체를 누르세요. 마지막에는 씨앗이 제일 커질 때까지 기다리세요.', 'Press “ant”, then “9”, then the question itself. At the end, wait until “seed” is the largest.')],
    setup(s) {
      const R = [[[tr('개미', 'ant'), 66], [tr('코끼리', 'elephant'), 22], [tr('고래', 'whale'), 34]], [['9', 78], ['1000', 22], ['100', 34]], [[tr('하나', 'one'), 24], [tr('둘', 'two'), 24], [tr('셋', 'three'), 24]], [[tr('씨앗', 'seed'), 14], [tr('나무', 'tree'), 36], [tr('숲', 'forest'), 44]]];
      const g = bar(s, { max: 4 }); let n = 0, size = 14, bs = [];
      const q = css(s.el('b', '', { x: 50, y: 33, text: tr('제일 큰 것은?', 'Which is biggest?') }), 'white-space:nowrap;cursor:pointer;line-height:1.1;font-family:var(--display)');
      const hit = i => {
        if (n === 2 ? i === -1 : n === 3 ? i === 0 && size > 50 : i === 0) { g.set(++n); sfx.pop(); } else { if (i < 0) return; sfx.bad(); s.toast(n === 3 ? (i ? tr('아직 크는 중인 게 있었는데요. 처음부터.', 'Something was still growing. From the top.') : tr('아직 제일 크지 않습니다.', 'It isn’t the biggest yet.')) : tr('아닙니다. 처음부터.', 'No. From the top.')); n = 0; g.set(0); }
        if (n < 4) deal();
      };
      s.on(q, 'click', () => hit(-1));
      const deal = () => {
        bs.forEach(b => b.remove()); size = 14; q.style.fontSize = n === 2 ? tr('min(var(--vw)*14,64px)', 'min(var(--vw)*9.5,64px)') : '22px';
        const Y = shuffle([47, 63, 79]);
        bs = R[n].map(([t, f], i) => btn(s, 50, Y[i], t, () => hit(i), `font-size:${f}px;min-width:150px;padding:4px 14px`));
      };
      s.tick(dt => { if (n === 3 && size < 76) { size += dt * 10; bs[0].style.fontSize = size + 'px'; } });
      deal();
    } },

  { title: tr('새총', 'Slingshot'), sub: tr('손잡이를 뒤로 당겼다 놓으세요.', 'Pull the handle back and let go.'), win: tr('명중입니다.', 'Direct hit.'),
    hints: [tr('왼쪽 아래로 당겼다 놓으면 오른쪽 위로 날아갑니다. 많이 당길수록 멀리 갑니다.', 'Pull to the lower left and release to fly to the upper right. The more you pull, the farther it goes.'), tr('비스듬히 아래로 당기고, 떨어진 자리를 보며 조금씩 조절하세요. 색칠된 칸에 떨어지면 됩니다.', 'Pull diagonally down, see where it lands and adjust little by little. Land on the colored part.')],
    setup(s) {
      const g = bar(s, { y: 90, len: .84, size: 34, format: () => '', goal: false }); g.thumb.style.display = 'none';
      css(s.el('i', '', {}, g.track), 'position:absolute;left:84%;width:13%;top:0;bottom:0;background:var(--fill)');
      const AX = 27, AY = 56, post = css(s.el('div', 'at', { x: AX, y: AY }), 'width:10px;height:90px;margin-top:45px;background:var(--track);border-radius:9px;pointer-events:none');
      post.style.zIndex = 0;
      const b = css(s.el('div', 'thumb', { x: AX, y: AY, html: '<span></span>' }), '--s:52px;margin:0;z-index:5');
      const dot = css(s.el('div', 'at', { x: 50, y: 90 }), 'width:6px;height:44px;background:var(--ink);border-radius:9px;visibility:hidden;pointer-events:none');
      let x = AX, y = AY, vx = 0, vy = 0, fly = false, won = false; const put = () => { b.style.left = x + '%'; b.style.top = y + '%'; };
      s.drag(b, {
        start: () => !fly,
        move: (_, d) => { let dx = (x - AX) / 100 * s.W + d.x, dy = (y - AY) / 100 * s.H + d.y; const r = Math.hypot(dx, dy), m = s.W * .2; if (r > m) { dx *= m / r; dy *= m / r; } x = AX + dx / s.W * 100; y = AY + dy / s.H * 100; put(); },
        end: () => { const dx = (AX - x) / 100, dy = (AY - y) / 100 * s.H / s.W; if (Math.hypot(dx, dy) < .03) { x = AX; y = AY; put(); return; } vx = dx * 5.6; vy = dy * 5.6; fly = true; sfx.pop(); },
      });
      s.goal(() => won);
      s.tick(dt => {
        if (!fly) return;
        vy += 1.6 * dt; x += vx * dt * 100; y += vy * dt * 100 * s.W / s.H; put();
        if (y < 88 && x > -20 && x < 125) return;
        fly = false; const p = (x - 8) / .84; dot.style.left = clamp(x, 3, 97) + '%'; dot.style.visibility = 'visible';
        if (p >= 82.5 && p <= 98.5) { won = true; b.style.top = '90%'; return; }
        sfx.bad(); s.toast(p > 98.5 ? tr(`${Math.round(p)}까지 날아갔습니다. 너무 멀어요.`, `It flew to ${Math.round(p)}. Too far.`) : p < 0 ? tr('뒤로 가면 어떡합니까.', 'That’s the wrong way.') : tr(`${Math.round(p)}. 모자랍니다. 90쯤이면 됩니다.`, `${Math.round(p)}. Not enough. Aim for about 90.`)); x = AX; y = AY; put();
      });
    } },

  { title: tr('져 주세요', 'Please lose'), sub: tr('가위바위보입니다. 지금 적힌 대로만 하세요.', 'Rock, paper, scissors. Do what it says.'), win: tr('지는 것도 실력입니다.', 'Losing takes skill too.'),
    hints: [tr('손 위에 적힌 말을 따르세요. “지세요”면 져야 합니다. 막대가 다 줄기 전에 고르세요.', 'Follow the word at the top. If it says “Lose”, you must lose. Choose before the bar runs out.'), tr('바위에는 가위가, 가위에는 보가, 보에는 바위가 집니다. 여덟 번 연속으로 맞히면 됩니다.', 'Scissors lose to rock, paper loses to scissors, rock loses to paper. Get eight in a row.')],
    setup(s) {
      const H = [tr('가위', 'Scissors'), tr('바위', 'Rock'), tr('보', 'Paper')], W = [tr('비기세요', 'Draw'), tr('이기세요', 'Win'), tr('지세요', 'Lose')]; let foe = 0, want = 2, n = 0, left = 0, on = false;
      const cmd = label(s, 50, 32, '', 'font:34px/1 var(--display);white-space:nowrap'), hand = label(s, 50, 49, '', 'font:min(var(--vw)*20,96px)/1 var(--display);white-space:nowrap'), time = css(s.el('div', 'at', { x: 50, y: 62 }), 'height:12px;width:70%;border-radius:9px;background:var(--fill);pointer-events:none');
      const g = bar(s, { max: 8 });
      const deal = () => { let f; do f = Math.random() * 3 | 0; while (f === foe); foe = f; want = n < 3 ? 2 : Math.random() * 3 | 0; cmd.textContent = W[want]; hand.textContent = H[foe]; left = 1; };
      const miss = t => { n = 0; g.set(0); on = false; sfx.bad(); s.toast(t); deal(); };
      H.forEach((t, i) => btn(s, 20 + i * 30, 78, t, () => { if ((i - foe + 3) % 3 !== want) return miss([tr('비겼습니다.', 'That’s a draw.'), tr('이겨 버렸습니다.', 'Oops, you won.'), tr('졌습니다.', 'You lost.')][(i - foe + 3) % 3] + tr(' 처음부터.', ' From the top.')); on = true; g.set(++n); sfx.pop(); if (n < 8) deal(); }, 'width:27%;padding:16px 0;font-size:' + tr('24px', 'clamp(15px,var(--vw)*4.7,24px)')));
      s.tick(dt => { if (on && n < 8) { left -= dt / (n < 3 ? 3.2 : 4); if (left <= 0) miss(tr('너무 늦었습니다.', 'Too late.')); } time.style.width = 70 * Math.max(0, left) + '%'; });
      deal();
    } },

  { title: tr('부끄럼', 'Shy'), sub: tr('누가 보고 있으면 못 하겠답니다.', 'It can’t do it while someone is watching.'), win: tr('안 보는 사이에 해냈습니다.', 'It managed while nobody was looking.'),
    hints: [tr('보고 있어서 못 하는 겁니다. 가려 주세요.', 'It can’t because you are watching. Cover it.'), tr('아래 담요를 끌어 게이지를 완전히 덮고 5초쯤 기다리세요.', 'Drag the blanket over the gauge until it is fully covered, and wait about 5 seconds.')],
    setup(s) {
      const g = bar(s, { y: 46, size: 62, ends: ['0', '100'], format: () => '' });
      g.num.innerHTML = '<svg width="34" height="26" viewBox="0 0 34 26"><circle cx="9" cy="9" r="4" fill="currentColor"/><circle cx="25" cy="9" r="4" fill="currentColor"/><path d="M11 21q6-5 12 0" stroke="currentColor" stroke-width="3" fill="none"/></svg>';
      g.draw = () => { g.el.style.setProperty('--p', g.p); g.el.classList.toggle('full', g.full); }; // 얼굴이 숫자로 덮이지 않게
      const c = css(s.el('div', 'card', { x: 50, y: 82, text: tr('담요', 'Blanket') }), 'width:94%;height:24%;touch-action:none');
      const m = mover(s, c, { x: 50, y: 80, top: 36, start: () => {}, end: () => { c.style.zIndex = 9; } }); let told = 0;
      s.tick(dt => {
        const hid = Math.abs(m.y - 46) < 7 && Math.abs(m.x - 50) < 9;
        if (!hid && g.v > 4 && performance.now() - told > 4000) { told = performance.now(); s.toast(tr('보지 마세요!', 'Don’t look!')); sfx.bad(); }
        g.set(g.v + (hid ? 21 : -70) * dt); c.textContent = hid ? pick2(g.v) : tr('담요', 'Blanket');
      });
      const pick2 = v => (v < 30 ? '...' : v < 65 ? tr('(부스럭)', '(rustle)') : tr('(거의 다 됨)', '(almost done)'));
    } },

  { title: tr('절반씩', 'By halves'), sub: tr('한 번에 남은 거리의 절반만 갈 수 있습니다.', 'You can only go half of the remaining distance at a time.'), win: tr('산이 오지 않으면 산을 끌고 오면 됩니다.', 'If you can’t reach the mountain, drag it over.'),
    hints: [tr('50, 75, 87... 이래서는 영원히 못 갑니다. 꼭 손잡이만 움직여야 할까요?', '50, 75, 87... At this rate you never arrive. Does it have to be the handle that moves?'), tr('오른쪽의 100을 잡고 손잡이 쪽으로 끌어오세요.', 'Grab the 100 on the right and drag it toward the handle.')], setup: solo(halves) },

  { title: tr('손잡이 없음', 'No handle'), sub: tr('비슷하게 생긴 거라도 찾아보세요.', 'Try to find something that looks like one.'), win: tr('이 스테이지는 이제 6번입니다.', 'This is stage 6 now.'),
    hints: [tr('동그란 손잡이를 닮은 것이 화면에 하나 있습니다. 숫자 중에요.', 'One thing on screen looks like a round handle. It is among the numbers.'), tr('제목 “60”의 0을 잡아 막대 위에 놓은 다음, 끝까지 당기세요.', 'Take the 0 from “60” in the title, drop it on the bar, then pull it to the end.')],
    setup(s) { s.title.innerHTML = tr('6<i>0</i>. 손잡이 없음', '6<i>0</i>. No handle'); solo(zero)(s); } },
];
