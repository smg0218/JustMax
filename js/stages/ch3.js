// 21~30: 안 보입니다
import { clamp, shuffle } from '../core.js';
import { sfx } from '../sound.js';

export default [
  { title: '빈 방', sub: '여기엔 아무것도 없습니다. 무대에는요.',
    hints: ['무대 밖을 보세요. 게이지처럼 생긴 게 늘 떠 있었습니다.', '맨 위의 “MAX 0/1” 표시를 잡고 오른쪽으로 끄세요.'],
    setup(s) { s.scrub(s.counterEl, { px: () => s.counterEl.offsetWidth * .8, label: '카운터' }); } },

  { title: '배경', sub: '배경은 그냥 배경입니다.',
    hints: ['화면 맨 아래에 뭔가 살짝 고여 있습니다.', '빈 배경 아무 데나 누르고 위로 끌어 올리세요.'],
    setup(s) {
      const f = s.el('div'); f.style.cssText = 'position:absolute;left:-100vw;right:-100vw;bottom:0;background:var(--fill);height:calc(2.5% + var(--p)*(97.5% + var(--top)));pointer-events:none';
      const a = s.el('div'); a.style.cssText = 'position:absolute;inset:0 -100vw;background:none'; s.root.prepend(f); s.root.insertBefore(a, f.nextSibling);
      s.scrub(a, { axis: 'y', px: () => s.H * .8, label: '배경', draw: g => f.style.setProperty('--p', g.p) });
    } },

  { title: '하나', sub: '한 개뿐인 것 같습니다.', win: '일곱 개였습니다.',
    hints: ['MAX 표시는 거짓말을 하지 않습니다.', '똑같은 자리에 일곱 개가 겹쳐 있습니다. 계속 올리세요.'],
    setup(s) {
      let n = 0;
      for (let i = 0; i < 7; i++) {
        const g = s.gauge({ y: 56, len: .76, size: 66, onChange(g) {
          if (!g.full) return;
          g.drop(); g.el.style.visibility = 'hidden';
          if (n < 6) s.toast(['또 있네요.', '하나 더.', '이게 끝은 아닙니다.', '절반 넘었습니다.', '거의 다 왔어요.', '진짜 마지막입니다.'][n]);
          n++;
        } });
        g.el.style.zIndex = 7 - i;
      }
    } },

  { title: '짝퉁', sub: '진짜 100은 하나뿐입니다.',
    setup(s) {
      const T = shuffle(['1OO', 'I00', '10O', '100', 'l00', '1O0']);
      s.hints = ['끝에 적힌 100을 자세히 보세요. 글자가 섞여 있습니다.', `숫자 1과 숫자 0 두 개로 된 것은 위에서 ${['첫', '두', '세', '네', '다섯', '여섯'][T.indexOf('100')]} 번째입니다.`];
      const gs = T.map((t, i) => s.gauge({
        y: 29 + i * 12, len: .66, x: 44, size: 46, goal: t === '100', ends: ['0', ''],
        onChange(g) { if (g.full && t !== '100') { g.drop(); sfx.bad(); s.toast('짝퉁입니다. 전부 압수.'); gs.forEach(x => { x.drop(); x.set(0); }); } },
      }));
      T.forEach((t, i) => { const e = s.el('b', '', { x: 91, y: 29 + i * 12, text: t }); e.style.cssText += ';font:700 28px/1 var(--text);pointer-events:none'; });
    } },

  { title: '일기', sub: '최고의 하루로 고쳐 주세요.',
    hints: ['글 속의 숫자가 수상합니다.', '굵은 숫자를 잡고 오른쪽으로 끌면 올라갑니다. 네 개입니다.'],
    setup(s) {
      const p = s.el('div', 'para', { x: 50, y: 58, html: '아침에 보니 배터리가 <b></b>%였다. 시험은 100점 만점에 <b></b>점. 점심에 간 식당은 별 다섯 개 중 <b></b>개였다. 그래도 친구가 물었다. 오늘 기분은 10점 만점에 몇 점이냐고. <b></b>점이라고 했다.' });
      [100, 100, 5, 10].forEach((max, i) => { const b = p.querySelectorAll('b')[i]; s.scrub(b, { max, px: 90, axis: 'xy', label: '일기 속 숫자', draw: g => { b.textContent = Math.floor(g.v); b.style.color = g.full ? 'var(--fill)' : ''; } }); });
    } },

  { title: '너무 작음', sub: '안경을 쓰고 오세요.',
    hints: ['아래 게이지가 돋보기입니다.', '돋보기를 절반쯤만 올려 위 게이지를 먼저 끝내고, 그다음 돋보기를 끝까지 올리세요.'],
    setup(s) {
      const b = s.gauge({ y: 48, len: .6, ends: ['0', '100'] }), k = v => .05 + (v / 100) ** 1.4 * 3.6;
      b.zoom(k(0));
      const a = s.gauge({ y: 88, len: .7, label: '돋보기', ends: ['작게', '크게'], onChange: g => b.zoom(k(g.v)) });
      a.el.style.zIndex = 5;
    } },

  { title: '복권', sub: '긁으세요. 당첨은 보장합니다.',
    hints: ['은박을 문지르면 벗겨집니다.', '긁어낸 자리에 게이지 세 개가 있습니다. 손잡이가 보이면 잡아서 당기세요.'],
    setup(s) {
      // 손잡이 자리를 긁어야 키보드로도 움직인다
      const seen = g => { const r = g.thumb.getBoundingClientRect(), q = c.getBoundingClientRect(); return x.getImageData((r.x + r.width / 2 - q.x) / s.u, (r.y + r.height / 2 - q.y) / s.u, 1, 1).data[3] < 40; };
      const gs = [{ x: 40, y: 40, len: .5 }, { x: 60, y: 62, len: .5, angle: 180 }, { x: 45, y: 84, len: .6 }].map(o => s.gauge({ ...o, keys: seen }));
      const c = s.el('canvas'); c.style.cssText = 'position:absolute;left:3%;top:25%;width:94%;height:73%;border-radius:20px;z-index:6;cursor:crosshair';
      const x = c.getContext('2d', { willReadFrequently: true });
      let w = 0, h = 0;
      s.resized = () => {
        if (c.clientWidth === w && c.clientHeight === h) return;
        const old = w && Object.assign(document.createElement('canvas'), { width: w, height: h });
        if (old) old.getContext('2d').drawImage(c, 0, 0);
        w = c.width = c.clientWidth; h = c.height = c.clientHeight;
        if (old) x.drawImage(old, 0, 0, w, h); // 크기가 바뀌어도 긁은 자리는 남긴다
        else {
        x.fillStyle = '#c9ccd2'; x.fillRect(0, 0, w, h);
        x.fillStyle = '#aab0ba'; x.font = '30px "Black Han Sans",sans-serif';
        for (let j = 0; j < h / 60; j++) for (let i = -1; i < w / 130; i++) x.fillText('긁어요', i * 130 + (j % 2) * 60, j * 60 + 40);
        }
        x.globalCompositeOperation = 'destination-out'; x.lineWidth = 58; x.lineCap = 'round';
      };
      s.resized();
      let last = null, touched = false;
      // 무늬 글꼴이 늦게 도착하면, 아직 긁기 전일 때만 다시 그린다
      document.fonts?.load('30px "Black Han Sans"', '긁어요').then(f => { if (f.length && !touched && !s.signal.aborted) { w = 0; s.resized(); } }).catch(() => {});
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

  { title: '하지 마세요', sub: '아무것도.', win: '가만히 있기도 최대였습니다.',
    hints: ['손을 떼면 어떻게 되나요?', '15초 동안 화면을 건드리지 마세요. 저절로 찹니다.'],
    setup(s) {
      const g = s.gauge({ readonly: true, y: 56, len: .8, size: 72 });
      const no = () => { if (g.v > 2) { sfx.bad(); s.toast('건드리셨네요. 처음부터.'); } g.set(0); };
      s.on(s.root, 'pointerdown', no); s.on(window, 'keydown', no);
      s.tick(dt => g.set(g.v + dt * 100 / 15));
    } },

  { title: '순서', sub: '반짝이는 순서를 지키세요.',
    setup(s) {
      let order; do order = shuffle([0, 1, 2, 3, 4]); while (order.join('') === '01234');
      s.hints = ['몇 초마다 다섯 개가 차례로 깜빡입니다. 그 순서대로 올리세요.', `왼쪽부터 세어 ${order.map(i => i + 1 + '번째').join(', ')} 순서입니다.`];
      let step = 0, t = -.8;
      const gs = [0, 1, 2, 3, 4].map(i => s.gauge({ x: 14 + i * 18, y: 60, len: .48, angle: -90, size: 50, onChange(g) {
        if (!g.full) return;
        if (order[step] === i) { step++; return; }
        step = 0; sfx.bad(); s.toast('순서가 틀렸습니다.'); gs.forEach(x => { x.drop(); x.set(0); });
      } }));
      // 다 올린 것은 다시 내릴 수 없다
      gs.forEach((g, i) => { g.o.filter = (v, d) => (order.indexOf(i) < step ? g.v : v); });
      s.tick(dt => {
        t = (t + dt) % 4.2; const k = t < 0 ? -1 : Math.floor(t / .55);
        gs.forEach((g, i) => { const on = t % .55 < .4 && order[k] === i; g.track.style.background = on ? 'var(--ink)' : ''; g.thumb.style.boxShadow = on ? '0 0 0 9px var(--fill)' : ''; });
      });
    } },

  { title: '꼬부랑길', sub: '길에서 벗어나면 처음부터입니다.',
    hints: ['공을 잡고 길을 따라 천천히 가세요.', '서두르지 말고 모퉁이마다 방향을 꺾으세요. 길을 벗어나면 0으로 돌아갑니다.'],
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
          if (bd > 34) { v = 0; drag = false; sfx.bad(); s.toast('길을 벗어났습니다.'); draw(); return false; }
          const o = v; v = clamp(best / L, 0, 1); if (1 - v < .006) v = 1;
          if (Math.floor(v * 30) !== Math.floor(o * 30)) sfx.tick(v);
          draw();
        },
        end: () => { drag = false; },
      });
      s.goal(() => v >= 1);
    } },
];
