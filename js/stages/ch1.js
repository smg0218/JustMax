// 1~10: 기본은 했습니다
export default [
  { title: '끝까지', sub: '동그라미를 잡고 오른쪽 끝까지 당기세요.',
    hints: ['0에서 100까지. 그게 전부입니다.', '흰 동그라미를 누른 채 오른쪽 끝까지 끌면 됩니다.'],
    setup(s) { s.gauge({ len: .8, size: 72 }); } },

  { title: '둘 다', sub: '전부 최대가 되어야 합니다.',
    hints: ['두 게이지의 0이 어디 있는지 보세요.', '아래쪽은 왼쪽으로 당겨야 올라갑니다.'],
    setup(s) { s.gauge({ y: 42 }); s.gauge({ y: 68, angle: 180 }); } },

  { title: '이퀄라이저', sub: '위로도 갑니다.',
    hints: ['세로 게이지는 위가 최대입니다.', '다섯 개를 모두 위로 끝까지 올리세요.'],
    setup(s) { [20, 55, 35, 70, 10].forEach((value, i) => s.gauge({ x: 10 + i * 18.5, y: 58, len: .52, angle: -90, value, size: 50 })); } },

  { title: '제각각', sub: '최댓값이 다 100은 아닙니다.',
    hints: ['막대 끝에 적힌 숫자가 각자의 최댓값입니다.', '길이도 방향도 다릅니다. 큰 숫자가 적힌 끝으로 당기세요.'],
    setup(s) {
      s.gauge({ y: 31, len: .3, x: 30, max: 7 });
      s.gauge({ y: 46, len: .75, max: 1000, angle: -4 });
      s.gauge({ y: 62, len: .5, x: 62, max: 12, angle: 180 });
      s.gauge({ y: 76, len: .7, min: -50, max: 0, angle: 5 });
      s.gauge({ y: 91, len: .4, x: 32, max: 365 });
    } },

  { title: '무거움', sub: '운동 부족이라면 죄송합니다.',
    hints: ['한 번에 안 되면 여러 번 당기면 됩니다.', '손잡이는 손가락보다 훨씬 천천히 움직입니다. 놓고 다시 잡아 계속 당기세요.'],
    setup(s) { s.gauge({ len: .7, size: 104, y: 56, filter: (v, d, g) => g.v + d * .3 }); } },

  { title: '새는 중', sub: '놓으면 4초 뒤부터 샙니다.',
    hints: ['다 올린 게이지도 영원하지 않습니다.', '4초 안에 나머지도 끝까지 올리세요. 미리 조금씩 올려 두는 건 소용없습니다.'],
    setup(s) {
      [40, 62, 84].forEach(y => {
        let hold = 0;
        const g = s.gauge({ y, onRelease: () => { hold = 4; } });
        s.tick(dt => { if (g.dragging) return; if (hold > 0) hold -= dt; else if (g.v > 0) g.set(g.v - 40 * dt); g.el.classList.toggle('warn', hold > 0 && hold < 2); });
      });
    } },

  { title: '말 바꾸기', sub: '100까지만 올리면 됩니다.', win: '이번엔 진짜였습니다.',
    hints: ['끝까지 올리면 무슨 일이 생기는지 보세요.', '최댓값이 몇 번 늘어나지만 결국 멈춥니다. 계속 올리세요.'],
    setup(s) {
      const caps = [100, 200, 500, 1000], msg = ['아, 200까지였네요.', '정정합니다. 500입니다.', '마지막으로 1000입니다. 정말로요.'];
      let i = 0;
      s.gauge({ len: .8, size: 72, full: g => i === 3 && g.full, onChange(g) {
        if (!g.full || i >= 3) return;
        s.toast(msg[i]); g.max = caps[++i];
        s.say(`${caps[i]}까지만 올리면 됩니다.`);
        g.drop(); g.draw(); g.shake();
      } });
    } },

  { title: '광고', sub: '게임은 광고 뒤에 이어집니다.',
    hints: ['MAX 숫자를 보면 하나가 모자랍니다. 광고 뒤에 뭐가 있을까요?', '광고판을 잡고 옆으로 끌어서 치우세요.'],
    setup(s) {
      s.gauge({ y: 36 });
      s.gauge({ y: 68 });
      const c = s.el('div', 'card', { x: 50, y: 68, html: '이 자리<br>광고 환영<button style="position:absolute;right:4px;top:4px;padding:0 14px" aria-label="광고 닫기">X</button>' });
      Object.assign(c.style, { width: '92%', height: '36%' });
      s.on(c.lastChild, 'pointerdown', e => e.stopPropagation());
      s.on(c.lastChild, 'click', () => s.toast('X는 그림입니다. 직접 치우세요.'));
      let x = 50, y = 68;
      s.drag(c, { move: (_, d) => {
        x += d.x / s.W * 100; y += d.y / s.H * 100;
        c.style.left = Math.min(130, Math.max(-30, x)) + '%'; c.style.top = Math.min(110, Math.max(20, y)) + '%';
      } });
    } },

  { title: '하나 더', sub: '하나만 올렸는데 왜 안 끝날까요?',
    hints: ['화면에 글자로 된 게 또 있습니다.', '커다란 제목 글자를 잡고 오른쪽으로 끌어 보세요.'],
    setup(s) {
      s.gauge({ y: 58 });
      s.title.style.cssText = 'color:transparent;background:linear-gradient(90deg,var(--fill) calc(var(--p)*100%),var(--ink) 0);-webkit-background-clip:text;background-clip:text';
      s.scrub(s.title, { axis: 'xy', px: () => Math.min(260, s.title.offsetWidth), label: '제목' });
    } },

  { title: '정전', sub: '손전등은 드렸습니다.',
    hints: ['화면을 문질러 게이지를 찾으세요. 모두 네 개입니다.', '왼쪽 위, 오른쪽 가운데, 왼쪽 아래, 맨 아래에 하나씩 있습니다. 방향은 제각각입니다.'],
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
