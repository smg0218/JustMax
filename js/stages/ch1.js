// 1~10: 기본은 했습니다
import { tr } from '../i18n.js';
export default [
  { title: tr('끝까지', 'All the way'), sub: tr('동그라미를 잡고 오른쪽 끝까지 당기세요.', 'Grab the circle and pull it to the far right.'),
    hints: [tr('0에서 100까지. 그게 전부입니다.', 'From 0 to 100. That’s the whole game.'), tr('흰 동그라미를 누른 채 오른쪽 끝까지 끌면 됩니다.', 'Hold the white circle and drag it to the right end.')],
    setup(s) { s.gauge({ len: .8, size: 72 }); } },

  { title: tr('둘 다', 'Both'), sub: tr('전부 최대가 되어야 합니다.', 'Everything has to be at max.'),
    hints: [tr('두 게이지의 0이 어디 있는지 보세요.', 'Look at where the 0 is on each gauge.'), tr('아래쪽은 왼쪽으로 당겨야 올라갑니다.', 'The lower one goes up when you pull left.')],
    setup(s) { s.gauge({ y: 42 }); s.gauge({ y: 68, angle: 180 }); } },

  { title: tr('이퀄라이저', 'Equalizer'), sub: tr('위로도 갑니다.', 'Up is also a direction.'),
    hints: [tr('세로 게이지는 위가 최대입니다.', 'On an upright gauge, the top is the max.'), tr('다섯 개를 모두 위로 끝까지 올리세요.', 'Push all five to the very top.')],
    setup(s) { [20, 55, 35, 70, 10].forEach((value, i) => s.gauge({ x: 10 + i * 18.5, y: 58, len: .52, angle: -90, value, size: 50 })); } },

  { title: tr('제각각', 'To each their own'), sub: tr('최댓값이 다 100은 아닙니다.', 'Not every max is 100.'),
    hints: [tr('막대 끝에 적힌 숫자가 각자의 최댓값입니다.', 'The number at the end of each bar is its own max.'), tr('길이도 방향도 다릅니다. 큰 숫자가 적힌 끝으로 당기세요.', 'Lengths and directions differ. Pull toward the bigger number.')],
    setup(s) {
      s.gauge({ y: 31, len: .3, x: 30, max: 7 });
      s.gauge({ y: 46, len: .75, max: 1000, angle: -4 });
      s.gauge({ y: 62, len: .5, x: 62, max: 12, angle: 180 });
      s.gauge({ y: 76, len: .7, min: -50, max: 0, angle: 5 });
      s.gauge({ y: 91, len: .4, x: 32, max: 365 });
    } },

  { title: tr('무거움', 'Heavy'), sub: tr('운동 부족이라면 죄송합니다.', 'Sorry if you skipped the gym.'),
    hints: [tr('한 번에 안 되면 여러 번 당기면 됩니다.', 'If one pull isn’t enough, pull again.'), tr('손잡이는 손가락보다 훨씬 천천히 움직입니다. 놓고 다시 잡아 계속 당기세요.', 'The handle moves much slower than your finger. Let go, grab it again and keep pulling.')],
    setup(s) { s.gauge({ len: .7, size: 104, y: 56, filter: (v, d, g) => g.v + d * .3 }); } },

  { title: tr('새는 중', 'Leaking'), sub: tr('놓으면 4초 뒤부터 샙니다.', 'Let go, and it starts leaking after 4 seconds.'),
    hints: [tr('다 올린 게이지도 영원하지 않습니다.', 'Even a full gauge doesn’t stay full forever.'), tr('4초 안에 나머지도 끝까지 올리세요. 미리 조금씩 올려 두는 건 소용없습니다.', 'Finish the others within 4 seconds. Raising them a little beforehand doesn’t help.')],
    setup(s) {
      [40, 62, 84].forEach(y => {
        let hold = 0;
        const g = s.gauge({ y, onRelease: () => { hold = 4; } });
        s.tick(dt => { if (g.dragging) return; if (hold > 0) hold -= dt; else if (g.v > 0) g.set(g.v - 40 * dt); g.el.classList.toggle('warn', hold > 0 && hold < 2); });
      });
    } },

  { title: tr('말 바꾸기', 'Moving the goalposts'), sub: tr('100까지만 올리면 됩니다.', 'Just take it to 100.'), win: tr('이번엔 진짜였습니다.', 'This time it was true.'),
    hints: [tr('끝까지 올리면 무슨 일이 생기는지 보세요.', 'Take it to the end and see what happens.'), tr('최댓값이 몇 번 늘어나지만 결국 멈춥니다. 계속 올리세요.', 'The max grows a few times, but it does stop. Keep going.')],
    setup(s) {
      const caps = [100, 200, 500, 1000], msg = [tr('아, 200까지였네요.', 'Oh, it was 200.'), tr('정정합니다. 500입니다.', 'Correction. It’s 500.'), tr('마지막으로 1000입니다. 정말로요.', '1000, and that’s final. Really.')];
      let i = 0;
      s.gauge({ len: .8, size: 72, full: g => i === 3 && g.full, onChange(g) {
        if (!g.full || i >= 3) return;
        s.toast(msg[i]); g.max = caps[++i];
        s.say(tr(`${caps[i]}까지만 올리면 됩니다.`, `Just take it to ${caps[i]}.`));
        g.drop(); g.draw(); g.shake();
      } });
    } },

  { title: tr('광고', 'Ad'), sub: tr('게임은 광고 뒤에 이어집니다.', 'The game continues behind this ad.'),
    hints: [tr('MAX 숫자를 보면 하나가 모자랍니다. 광고 뒤에 뭐가 있을까요?', 'The MAX counter says one is missing. What could be behind the ad?'), tr('광고판을 잡고 옆으로 끌어서 치우세요.', 'Grab the ad and drag it out of the way.')],
    setup(s) {
      s.gauge({ y: 36 });
      s.gauge({ y: 68 });
      const c = s.el('div', 'card', { x: 50, y: 68, html: tr('이 자리<br>광고 환영<button style="position:absolute;right:4px;top:4px;padding:0 14px" aria-label="광고 닫기">X</button>', 'Your ad<br>here<button style="position:absolute;right:4px;top:4px;padding:0 14px" aria-label="Close ad">X</button>') });
      Object.assign(c.style, { width: '92%', height: '36%' });
      s.on(c.lastChild, 'pointerdown', e => e.stopPropagation());
      s.on(c.lastChild, 'click', () => s.toast(tr('X는 그림입니다. 직접 치우세요.', 'The X is just a picture. Move it yourself.')));
      let x = 50, y = 68;
      s.drag(c, { move: (_, d) => {
        x += d.x / s.W * 100; y += d.y / s.H * 100;
        c.style.left = Math.min(130, Math.max(-30, x)) + '%'; c.style.top = Math.min(110, Math.max(20, y)) + '%';
      } });
    } },

  { title: tr('하나 더', 'One more'), sub: tr('하나만 올렸는데 왜 안 끝날까요?', 'You only raised one. Why isn’t it over?'),
    hints: [tr('화면에 글자로 된 게 또 있습니다.', 'There is something else on screen, made of letters.'), tr('커다란 제목 글자를 잡고 오른쪽으로 끌어 보세요.', 'Grab the big title and drag it to the right.')],
    setup(s) {
      s.gauge({ y: 58 });
      s.title.style.cssText = 'color:transparent;background:linear-gradient(90deg,var(--fill) calc(var(--p)*100%),var(--ink) 0);-webkit-background-clip:text;background-clip:text';
      s.scrub(s.title, { axis: 'xy', px: () => Math.min(260, s.title.offsetWidth), label: tr('제목', 'Title') });
    } },

  { title: tr('정전', 'Blackout'), sub: tr('손전등은 드렸습니다.', 'You do get a flashlight.'),
    hints: [tr('화면을 문질러 게이지를 찾으세요. 모두 네 개입니다.', 'Rub the screen to find the gauges. There are four.'), tr('왼쪽 위, 오른쪽 가운데, 왼쪽 아래, 맨 아래에 하나씩 있습니다. 방향은 제각각입니다.', 'One each at the top left, middle right, bottom left and very bottom. They all point different ways.')],
    setup(s) {
      s.gauge({ x: 30, y: 38, len: .36, angle: 20 });
      s.gauge({ x: 82, y: 52, len: .3, angle: 90 });
      s.gauge({ x: 36, y: 62, len: .46, angle: 180 });
      s.gauge({ x: 44, y: 85, len: .5, angle: -8 });
      const d = s.el('div', 'dark'), at = (x, y) => { d.style.setProperty('--x', `calc(100vw + ${x}px)`); d.style.setProperty('--y', 80 + y + 'px'); };
      at(s.W / 2, s.H * .3);
      const f = e => { const p = s.pos(e); at(p.x, p.y); };
      s.on(window, 'pointermove', f); s.on(window, 'pointerdown', f);
    } },
];
