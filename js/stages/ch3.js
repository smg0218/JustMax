// 21~30: 안 보입니다
import { tr } from '../i18n.js';
import { clamp, shuffle } from '../core.js';
import { sfx } from '../sound.js';

export default [
  { title: tr('빈 방', 'Empty room'), sub: tr('여기엔 아무것도 없습니다. 무대에는요.', 'There is nothing here. On the stage, at least.'),
    hints: [tr('무대 밖을 보세요. 게이지처럼 생긴 게 늘 떠 있었습니다.', 'Look outside the stage. Something gauge-like has been there all along.'), tr('맨 위의 “MAX 0/1” 표시를 잡고 오른쪽으로 끄세요.', 'Grab the “MAX 0/1” counter at the very top and drag it right.')],
    setup(s) { s.scrub(s.counterEl, { px: () => s.counterEl.offsetWidth * .8, label: tr('카운터', 'Counter') }); } },

  { title: tr('배경', 'Background'), sub: tr('배경은 그냥 배경입니다.', 'The background is only a background.'),
    hints: [tr('화면 맨 아래에 뭔가 살짝 고여 있습니다.', 'Something has pooled at the very bottom of the screen.'), tr('빈 배경 아무 데나 누르고 위로 끌어 올리세요.', 'Press anywhere on the empty background and drag up.')],
    setup(s) {
      const f = s.el('div'); f.style.cssText = 'position:absolute;left:-100vw;right:-100vw;bottom:0;background:var(--fill);height:calc(2.5% + var(--p)*(97.5% + var(--top)));pointer-events:none';
      const a = s.el('div'); a.style.cssText = 'position:absolute;inset:0 -100vw;background:none'; s.root.prepend(f); s.root.insertBefore(a, f.nextSibling);
      s.scrub(a, { axis: 'y', px: () => s.H * .8, label: tr('배경', 'Background'), draw: g => f.style.setProperty('--p', g.p) });
    } },

  { title: tr('하나', 'One'), sub: tr('한 개뿐인 것 같습니다.', 'There seems to be only one.'), win: tr('일곱 개였습니다.', 'There were seven.'),
    hints: [tr('MAX 표시는 거짓말을 하지 않습니다.', 'The MAX counter never lies.'), tr('똑같은 자리에 일곱 개가 겹쳐 있습니다. 계속 올리세요.', 'Seven gauges are stacked in the same spot. Keep raising them.')],
    setup(s) {
      let n = 0;
      for (let i = 0; i < 7; i++) {
        const g = s.gauge({ y: 56, len: .76, size: 66, onChange(g) {
          if (!g.full) return;
          g.drop(); g.el.style.visibility = 'hidden';
          if (n < 6) s.toast([tr('또 있네요.', 'Oh, another.'), tr('하나 더.', 'One more.'), tr('이게 끝은 아닙니다.', 'This isn’t the last one.'), tr('절반 넘었습니다.', 'More than halfway.'), tr('거의 다 왔어요.', 'Almost there.'), tr('진짜 마지막입니다.', 'The last one. Really.')][n]);
          n++;
        } });
        g.el.style.zIndex = 7 - i;
      }
    } },

  { title: tr('짝퉁', 'Knockoffs'), sub: tr('진짜 100은 하나뿐입니다.', 'Only one 100 is genuine.'),
    setup(s) {
      const T = shuffle(['1OO', 'I00', '10O', '100', 'l00', '1O0']);
      s.hints = [tr('끝에 적힌 100을 자세히 보세요. 글자가 섞여 있습니다.', 'Look closely at the 100 at each end. Some letters have sneaked in.'), tr(`숫자 1과 숫자 0 두 개로 된 것은 위에서 ${['첫', '두', '세', '네', '다섯', '여섯'][T.indexOf('100')]} 번째입니다.`, `The one made of a digit 1 and two digit 0s is the ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth'][T.indexOf('100')]} from the top.`)];
      const gs = T.map((t, i) => s.gauge({
        y: 29 + i * 12, len: .66, x: 44, size: 46, goal: t === '100', ends: ['0', ''],
        onChange(g) { if (g.full && t !== '100') { g.drop(); sfx.bad(); s.toast(tr('짝퉁입니다. 전부 압수.', 'A knockoff. All confiscated.')); gs.forEach(x => { x.drop(); x.set(0); }); } },
      }));
      T.forEach((t, i) => { const e = s.el('b', '', { x: 91, y: 29 + i * 12, text: t }); e.style.cssText += ';font:700 28px/1 var(--text);pointer-events:none'; });
    } },

  { title: tr('일기', 'Diary'), sub: tr('최고의 하루로 고쳐 주세요.', 'Turn it into the best day ever.'),
    hints: [tr('글 속의 숫자가 수상합니다.', 'The numbers in the text look suspicious.'), tr('굵은 숫자를 잡고 오른쪽으로 끌면 올라갑니다. 네 개입니다.', 'Grab a bold number and drag it right to raise it. There are four.')],
    setup(s) {
      const p = s.el('div', 'para', { x: 50, y: 58, html: tr('아침에 보니 배터리가 <b></b>%였다. 시험은 100점 만점에 <b></b>점. 점심에 간 식당은 별 다섯 개 중 <b></b>개였다. 그래도 친구가 물었다. 오늘 기분은 10점 만점에 몇 점이냐고. <b></b>점이라고 했다.', 'My battery was at <b></b>% this morning. On the test I got <b></b> out of 100. The lunch place got <b></b> out of five stars. Then a friend asked how my day was, out of ten. I said <b></b>.') });
      [100, 100, 5, 10].forEach((max, i) => { const b = p.querySelectorAll('b')[i]; s.scrub(b, { max, px: 90, axis: 'xy', label: tr('일기 속 숫자', 'Number in the diary'), draw: g => { b.textContent = Math.floor(g.v); b.style.color = g.full ? 'var(--fill)' : ''; } }); });
    } },

  { title: tr('너무 작음', 'Too small'), sub: tr('안경을 쓰고 오세요.', 'You may want your glasses.'),
    hints: [tr('아래 게이지가 돋보기입니다.', 'The lower gauge is a magnifier.'), tr('돋보기를 절반쯤만 올려 위 게이지를 먼저 끝내고, 그다음 돋보기를 끝까지 올리세요.', 'Set the magnifier to about half, finish the upper gauge, then take the magnifier all the way.')],
    setup(s) {
      const b = s.gauge({ y: 48, len: .6, ends: ['0', '100'] }), k = v => .05 + (v / 100) ** 1.4 * 3.6;
      b.zoom(k(0));
      const a = s.gauge({ y: 88, len: .7, label: tr('돋보기', 'Magnifier'), ends: [tr('작게', 'small'), tr('크게', 'big')], onChange: g => b.zoom(k(g.v)) });
      a.el.style.zIndex = 5;
    } },

  { title: tr('복권', 'Scratch card'), sub: tr('긁으세요. 당첨은 보장합니다.', 'Scratch it. Every card wins.'),
    hints: [tr('은박을 문지르면 벗겨집니다.', 'Rub the silver coating to remove it.'), tr('긁어낸 자리에 게이지 세 개가 있습니다. 손잡이가 보이면 잡아서 당기세요.', 'There are three gauges under the coating. Once you see a handle, grab it and pull.')],
    setup(s) {
      // 손잡이 자리를 긁어야 키보드로도 움직인다
      const seen = g => { const r = g.thumb.getBoundingClientRect(), q = c.getBoundingClientRect(); return x.getImageData((r.x + r.width / 2 - q.x) / s.u, (r.y + r.height / 2 - q.y) / s.u, 1, 1).data[3] < 40; };
      const gs = [{ x: 40, y: 40, len: .5 }, { x: 60, y: 62, len: .5, angle: 180 }, { x: 45, y: 84, len: .6 }].map(o => s.gauge({ ...o, keys: seen }));
      const c = s.el('canvas'); c.style.cssText = 'position:absolute;left:3%;top:25%;width:94%;height:73%;border-radius:20px;z-index:6;cursor:crosshair';
      const x = c.getContext('2d', { willReadFrequently: true });
      const gap = tr(130, 165); let w = 0, h = 0;
      s.resized = () => {
        if (c.clientWidth === w && c.clientHeight === h) return;
        const old = w && Object.assign(document.createElement('canvas'), { width: w, height: h });
        if (old) old.getContext('2d').drawImage(c, 0, 0);
        w = c.width = c.clientWidth; h = c.height = c.clientHeight;
        if (old) x.drawImage(old, 0, 0, w, h); // 크기가 바뀌어도 긁은 자리는 남긴다
        else {
        x.fillStyle = '#c9ccd2'; x.fillRect(0, 0, w, h);
        x.fillStyle = '#aab0ba'; x.font = '30px "Black Han Sans",sans-serif';
        for (let j = 0; j < h / 60; j++) for (let i = -1; i < w / gap; i++) x.fillText(tr('긁어요', 'SCRATCH'), i * gap + (j % 2) * 60, j * 60 + 40);
        }
        x.globalCompositeOperation = 'destination-out'; x.lineWidth = 58; x.lineCap = 'round';
      };
      s.resized();
      let last = null, touched = false;
      // 무늬 글꼴이 늦게 도착하면, 아직 긁기 전일 때만 다시 그린다
      document.fonts?.load('30px "Black Han Sans"', tr('긁어요', 'SCRATCH')).then(f => { if (f.length && !touched && !s.signal.aborted) { w = 0; s.resized(); } }).catch(() => {});
      const at = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / s.u, (e.clientY - r.top) / s.u]; };
      const scratch = (a, b) => { x.beginPath(); x.moveTo(...a); x.lineTo(b[0] + .1, b[1]); x.stroke(); };
      s.on(c, 'pointerdown', e => {
        const p = at(e);
        if (x.getImageData(p[0], p[1], 1, 1).data[3] < 40) for (const g of gs) {
          const r = g.thumb.getBoundingClientRect();
          if (Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) < 36 * s.u) return g.grab(e);
        }
        touched = true; last = p; scratch(p, p);
      });
      s.on(window, 'pointermove', e => { if (last) { const p = at(e); scratch(last, p); last = p; } });
      for (const t of ['pointerup', 'pointercancel', 'blur']) s.on(window, t, () => { last = null; });
    } },

  { title: tr('하지 마세요', 'Don’t'), sub: tr('아무것도.', 'Do anything.'), win: tr('가만히 있기도 최대였습니다.', 'You maxed out doing nothing.'),
    hints: [tr('손을 떼면 어떻게 되나요?', 'What happens if you take your hand off?'), tr('15초 동안 화면을 건드리지 마세요. 저절로 찹니다.', 'Don’t touch the screen for 15 seconds. It fills up by itself.')],
    setup(s) {
      const g = s.gauge({ readonly: true, y: 56, len: .8, size: 72 });
      const no = () => { if (g.v > 2) { sfx.bad(); s.toast(tr('건드리셨네요. 처음부터.', 'You touched it. From the top.')); } g.set(0); };
      s.on(s.root, 'pointerdown', no); s.on(window, 'keydown', no);
      s.tick(dt => g.set(g.v + dt * 100 / 15));
    } },

  { title: tr('순서', 'In order'), sub: tr('반짝이는 순서를 지키세요.', 'Follow the order of the blinks.'),
    setup(s) {
      let order; do order = shuffle([0, 1, 2, 3, 4]); while (order.join('') === '01234');
      s.hints = [tr('몇 초마다 다섯 개가 차례로 깜빡입니다. 그 순서대로 올리세요.', 'Every few seconds the five blink one by one. Raise them in that order.'), tr(`왼쪽부터 세어 ${order.map(i => i + 1 + '번째').join(', ')} 순서입니다.`, `Counting from the left, the order is ${order.map(i => i + 1).join(', ')}.`)];
      let step = 0, t = -.8;
      const gs = [0, 1, 2, 3, 4].map(i => s.gauge({ x: 14 + i * 18, y: 60, len: .48, angle: -90, size: 50, onChange(g) {
        if (!g.full) return;
        if (order[step] === i) { step++; return; }
        step = 0; sfx.bad(); s.toast(tr('순서가 틀렸습니다.', 'Wrong order.')); gs.forEach(x => { x.drop(); x.set(0); });
      } }));
      // 다 올린 것은 다시 내릴 수 없다
      gs.forEach((g, i) => { g.o.filter = (v, d) => (order.indexOf(i) < step ? g.v : v); });
      s.tick(dt => {
        t = (t + dt) % 4.2; const k = t < 0 ? -1 : Math.floor(t / .55);
        gs.forEach((g, i) => { const on = t % .55 < .4 && order[k] === i; g.track.style.background = on ? 'var(--ink)' : ''; g.thumb.style.boxShadow = on ? '0 0 0 9px var(--fill)' : ''; });
      });
    } },

  { title: tr('꼬부랑길', 'Winding road'), sub: tr('길에서 벗어나면 처음부터입니다.', 'Leave the road and you start over.'),
    hints: [tr('공을 잡고 길을 따라 천천히 가세요.', 'Hold the ball and follow the road slowly.'), tr('서두르지 말고 모퉁이마다 방향을 꺾으세요. 길을 벗어나면 0으로 돌아갑니다.', 'Take your time and turn at every corner. Leaving the road puts you back at 0.')],
    setup(s) {
      const P = [[10, 30], [88, 30], [88, 42], [34, 48], [34, 58], [88, 58], [88, 70], [12, 64], [12, 82], [50, 78], [50, 92], [88, 88]];
      let v = 0, drag = false;
      const svg = s.el('div', 'svgfull', { html: '<svg class="svgfull"><polyline fill="none" stroke="var(--track)" stroke-width="40" stroke-linejoin="round" stroke-linecap="round"/><polyline fill="none" stroke="var(--fill)" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/></svg>' });
      const [a, b] = svg.querySelectorAll('polyline');
      const t = s.el('div', 'thumb', { x: 0, y: 0, html: '<span></span>' }); t.style.cssText += ';--s:44px;margin:0';
      const e = s.el('b', '', { x: 88, y: 95.5, text: '100' });
      e.style.pointerEvents = 'none';
      let pts, seg, L;
      const pt = d => { let i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++]; const k = d / seg[i], [p, q] = [pts[i], pts[i + 1]]; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
      const draw = () => { const [x, y] = pt(v * L); t.style.left = x + 'px'; t.style.top = y + 'px'; t.firstChild.textContent = Math.floor(v * 100); b.style.strokeDasharray = `${v * L} ${L * 2}`; b.style.opacity = v ? 1 : 0; };
      s.resized = () => {
        pts = P.map(([x, y]) => [x / 100 * s.W, y / 100 * s.H]);
        seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])); L = seg.reduce((x, y) => x + y);
        for (const l of [a, b]) l.setAttribute('points', pts.join(' ')); draw();
      };
      s.resized();
      s.drag(t, {
        start: () => { drag = true; },
        move: p => {
          // 빠른 움직임도 따라가도록 조금씩 전진하며 가장 가까운 점을 찾는다
          let best = v * L, bd = Infinity;
          for (let d = Math.max(0, v * L - 60); d <= Math.min(L, v * L + 70); d += 3) { const [x, y] = pt(d), r = Math.hypot(x - p.x, y - p.y); if (r < bd) { bd = r; best = d; } }
          if (bd > 34) { v = 0; drag = false; sfx.bad(); s.toast(tr('길을 벗어났습니다.', 'You left the road.')); draw(); return false; }
          const o = v; v = clamp(best / L, 0, 1); if (1 - v < .006) v = 1;
          if (Math.floor(v * 30) !== Math.floor(o * 30)) sfx.tick(v);
          draw();
        },
        end: () => { drag = false; },
      });
      s.goal(() => v >= 1);
    } },
];
