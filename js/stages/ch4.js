// 31~40: 머리를 씁니다
import { tr } from '../i18n.js';
import { clamp } from '../core.js';
import { sfx } from '../sound.js';

export default [
  { title: tr('물통', 'Water jugs'), sub: tr('4리터 컵은 넘치면 전부 쏟아집니다.', 'If the 4-liter cup overflows, it all spills.'),
    hints: [tr('5리터를 채워 3리터에 부으면 몇 리터가 남을까요?', 'Fill the 5 and pour it into the 3. How much is left?'), tr('5를 채워 3에 붓고, 남은 2를 컵에 부으세요. 3을 비우고 한 번 더 하면 4입니다. 마지막엔 5와 3도 가득 채우세요.', 'Fill 5, pour into 3, pour the remaining 2 into the cup. Empty 3 and do it once more for 4. Then fill the 5 and the 3 as well.')],
    setup(s) {
      const cap = [5, 3, 4], v = [0, 0, 0]; let sel = -1;
      const jugs = cap.map((c, i) => {
        const b = s.el('button', 'at', { x: 20 + i * 30, y: 80 - c * 5 });
        b.style.cssText += `;width:26%;height:${c * 10}%;border-radius:0 0 20px 20px;background:var(--track);border:4px solid var(--ink);border-top:0;overflow:hidden;font:26px/1.2 var(--display);padding:0`;
        b.innerHTML = '<i style="position:absolute;left:0;right:0;bottom:0;background:var(--fill);transition:height .2s"></i><span style="position:relative"></span>';
        s.goal(() => v[i] === c);
        s.on(b, 'click', () => {
          if (sel < 0) { if (i < 2 && v[i]) sel = i; else s.toast(i === 2 ? tr('컵에는 붓기만 됩니다.', 'You can’t pour out of the cup, only into it.') : tr('비어 있습니다. 먼저 채우세요.', 'It’s empty. Fill it first.')); }
          else if (sel === i) sel = -1;
          else {
            if (i === 2 && v[sel] + v[2] > 4) { v[2] = 0; v[sel] = 0; sfx.bad(); s.toast(tr('넘쳤습니다. 다 쏟았네요.', 'It overflowed. All of it is gone.')); }
            else { const m = Math.min(v[sel], c - v[i]); v[sel] -= m; v[i] += m; sfx.pop(); }
            sel = -1;
          }
          draw();
        });
        return b;
      });
      [0, 1].forEach(i => [[tr('채우기', 'Fill'), cap[i]], [tr('비우기', 'Empty'), 0]].forEach(([text, to], j) => {
        const b = s.el('button', 'pbtn', { x: 20 + i * 30, y: 86.5 + j * 9, text }); b.style.cssText += ';font-size:17px;padding:0 12px;min-height:40px';
        s.on(b, 'click', () => { v[i] = to; sel = -1; sfx.pop(); draw(); });
      }));
      const tip = s.el('b', '', { x: 80, y: 90, text: '' }); tip.style.cssText += ';text-align:center;width:36%;font-size:15px';
      const draw = () => {
        jugs.forEach((b, i) => { b.firstChild.style.height = v[i] / cap[i] * 100 + '%'; b.lastChild.textContent = `${v[i]}/${cap[i]}`; b.lastChild.style.color = v[i] === cap[i] ? 'var(--on)' : 'var(--ink)'; b.style.boxShadow = sel === i ? '0 0 0 6px var(--fill)' : ''; b.setAttribute('aria-label', tr(`${cap[i]}리터 통, 현재 ${v[i]}`, `${cap[i]}-liter jug, now ${v[i]}`)); });
        tip.textContent = sel < 0 ? tr('통을 누르고, 부을 곳을 누르세요.', 'Tap a jug, then tap where to pour.') : tr('어디에 부을까요?', 'Pour it into which one?');
      };
      draw();
    } },

  { title: tr('이웃 사이', 'Neighbors'), sub: tr('누르면 옆집도 바뀝니다. 전부 1로.', 'Press one and its neighbors flip too. Make them all 1.'),
    hints: [tr('상하좌우 이웃이 함께 뒤집힙니다. 같은 칸을 두 번 누르면 원래대로입니다.', 'The cells above, below, left and right flip together. Pressing the same cell twice undoes it.'), tr('‘다시’를 누른 뒤 왼쪽 위, 한가운데, 오른쪽 가운데, 아래 가운데를 한 번씩 누르세요.', 'Press “Retry”, then press the top left, the center, the middle right and the bottom middle once each.')],
    setup(s) {
      const on = Array(9).fill(true);
      const flip = i => { for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i % 3 + dx, y = (i / 3 | 0) + dy; if (x >= 0 && x < 3 && y >= 0 && y < 3) on[y * 3 + x] = !on[y * 3 + x]; } };
      [0, 4, 5, 7].forEach(flip);
      const box = s.el('div', 'at', { x: 50, y: 60 });
      box.style.cssText += ';width:min(86%,var(--vh)*60,440px);aspect-ratio:1;display:grid;grid-template-columns:repeat(3,1fr);gap:10px';
      const cs = on.map((_, i) => { const b = s.el('button', 'cell', {}, box); b.style.cssText = 'position:static;font-size:44px'; s.goal(() => on[i]); s.on(b, 'click', () => { flip(i); sfx.pop(); draw(); }); return b; });
      const draw = () => cs.forEach((b, i) => { b.textContent = +on[i]; b.classList.toggle('on', on[i]); });
      draw();
    } },

  { title: tr('균형', 'Balance'), sub: tr('막대 끝을 위아래로 기울여, 공을 MAX 칸에 1초간 세우세요.', 'Tilt the ends and rest the ball on MAX for a second.'),
    hints: [tr('막대의 양 끝을 잡고 기울이면 공이 구릅니다. 떨어지면 처음부터입니다.', 'Hold either end of the bar and tilt it to roll the ball. If it falls, you start over.'), tr('살짝 기울여 천천히 굴리고, MAX 칸 직전에 반대로 기울여 멈추세요. 막대가 거의 수평이면 공이 섭니다.', 'Tilt slightly, roll slowly, and tilt back just before MAX. The ball stops when the bar is nearly level.')],
    setup(s) {
      const bar = s.el('div', 'at', { x: 50, y: 58, html: '<div class="track" style="--s:60px;overflow:visible"><i style="position:absolute;left:80%;width:16%;top:0;bottom:0;background:var(--fill);border-radius:99px;display:grid;place-items:center;font:15px var(--display);color:var(--on)">MAX</i></div><div class="thumb" style="--s:48px;left:0;top:-23px;pointer-events:none"><span></span></div>' });
      bar.style.width = '84%';
      const pad = s.el('div', 'at', { x: 50, y: 58 }); pad.style.cssText += ';width:100%;height:52%;cursor:ns-resize';
      const ball = bar.lastChild; let tilt = 0, p = .06, vel = 0, hold = 0, from, ok = false;
      s.drag(pad, { start: q => { from = { side: q.x > s.W / 2 ? 1 : -1, y: q.y, tilt }; }, move: q => { tilt = clamp(from.tilt + from.side * (q.y - from.y) / (s.W * .42) * 57, -16, 16); } });
      s.on(window, 'keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); tilt = clamp(tilt + d, -16, 16); } });
      s.tick(dt => {
        if (Math.abs(tilt) < 1.6) { vel *= Math.exp(-5 * dt); if (Math.abs(vel) < .01) vel = 0; } else vel = (vel + Math.sin(tilt / 57) * 1.7 * dt) * Math.exp(-.9 * dt);
        p += vel * dt;
        if (p < 0 || p > 1) { p = .06; vel = 0; tilt = 0; if (from) from.tilt = 0; sfx.bad(); s.toast(tr('떨어졌습니다.', 'It fell off.')); }
        hold = p >= .8 && p <= .96 ? hold + dt : 0; ok = hold >= 1;
        bar.style.rotate = tilt + 'deg'; ball.style.left = p * 100 + '%';
        ball.firstChild.textContent = hold > 0 ? 'MAX' : Math.max(0, Math.min(99, Math.floor((p - .06) / .74 * 100))); ball.firstChild.style.rotate = -tilt + 'deg';
      });
      s.goal(() => ok);
    } },

  { title: tr('콘센트', 'Outlets'), sub: tr('손잡이가 없으면 전기로 채웁니다.', 'No handles, so use electricity.'),
    hints: [tr('콘센트 세 개 중 멀쩡한 건 하나뿐입니다.', 'Only one of the three outlets works properly.'), tr('오른쪽 콘센트만 충전됩니다. 하나를 가득 채우면 뽑고 다음 것을 꽂으세요.', 'Only the outlet on the far right charges. When one is full, unplug it and plug in the next.')],
    setup(s) {
      const kinds = [-30, 0, 34];
      const sock = [0, 1, 2].map(i => { const e = s.el('div', 'at', { x: 20 + i * 30, y: 89, html: '<i></i><i></i>' }); e.style.cssText += ';width:84px;height:64px;border-radius:16px;background:var(--ink);display:flex;gap:18px;place-content:center;align-items:center'; e.querySelectorAll('i').forEach(k => { k.style.cssText = 'width:10px;height:22px;border-radius:4px;background:var(--bg)'; }); return { e, used: null }; });
      const svg = s.el('div', 'svgfull', { html: '<svg class="svgfull"></svg>' }).firstChild;
      s.root.append(svg.parentNode);
      [0, 1, 2].forEach(i => {
        const g = s.gauge({ x: 46, y: 30 + i * 12, len: .66, readonly: true, value: 10 });
        const home = [22 + i * 28, 70], plug = s.el('div', 'at', { x: home[0], y: home[1], html: '⚡' });
        plug.textContent = 'ABC'[i]; plug.style.cssText += ';width:56px;height:56px;border-radius:14px;background:var(--fill);color:var(--on);display:grid;place-items:center;font:26px var(--display);cursor:grab;z-index:5';
        const tag = s.el('b', '', { x: 92, y: 30 + i * 12, text: 'ABC'[i] }); tag.style.cssText += ';font:26px var(--display)';
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path'); line.setAttribute('fill', 'none'); line.setAttribute('stroke', 'var(--ink)'); line.setAttribute('stroke-width', 4); svg.append(line);
        let x = home[0], y = home[1], at = -1;
        const draw = () => { plug.style.left = x + '%'; plug.style.top = y + '%'; const X = x / 100 * s.W, Y = y / 100 * s.H, X0 = s.W * .92, Y0 = s.H * (.33 + i * .12); line.setAttribute('d', `M${X0} ${Y0} C${X0} ${Y0 + 70} ${X} ${Y - 90} ${X} ${Y - 24}`); };
        s.drag(plug, {
          start: () => { if (at >= 0) sock[at].used = null; at = -1; },
          move: (_, d) => { x = clamp(x + d.x / s.W * 100, 4, 96); y = clamp(y + d.y / s.H * 100, 24, 97); draw(); },
          end: () => {
            const k = sock.findIndex((_, j) => Math.abs(x - 20 - j * 30) * s.W / 100 < 55 && Math.abs(y - 89) * s.H / 100 < 60);
            if (k >= 0 && sock[k].used == null) { at = k; sock[k].used = i; x = 20 + k * 30; y = 89; sfx.pop(); if (kinds[k] === 0) s.toast(tr('반응이 없습니다.', 'Nothing happens.')); if (kinds[k] < 0) { sfx.bad(); s.toast(tr('방전되고 있습니다!', 'It’s draining!')); } }
            else { [x, y] = home; }
            draw();
          },
        });
        s.tick(dt => { if (at >= 0) g.set(g.v + kinds[at] * dt); });
        const old = s.resized; s.resized = () => { old?.(); draw(); };
        draw();
      });
    } },

  { title: tr('예산', 'Budget'), sub: tr('다 더해서 <b id="cap"></b>을 넘을 수 없습니다.', 'The total cannot go over <b id="cap"></b>.'),
    hints: [tr('한도를 넘기면 다른 게이지가 깎입니다. 그런데 한도는 누가 정했을까요?', 'Go over the limit and other gauges get cut. But who set that limit?'), tr('설명 문장 속의 한도 숫자를 잡고 오른쪽으로 끌어 400까지 올리세요.', 'Grab the limit number inside the description and drag it right, up to 400.')],
    setup(s) {
      const b = s.subEl.querySelector('#cap'); b.style.cssText = 'pointer-events:auto;font-size:26px;padding:4px';
      const cap = s.scrub(b, { max: 400, value: 100, px: 200, axis: 'xy', label: tr('한도', 'Limit'), draw: g => { b.textContent = Math.floor(g.v); }, onChange: () => fit() });
      const gs = [0, 1, 2, 3].map(i => s.gauge({ y: 36 + i * 17, len: .74, onChange: g => fit(g) }));
      let busy = false;
      const fit = me => {
        if (busy) return; busy = true;
        const rest = gs.filter(g => g !== me), sum = rest.reduce((a, g) => a + g.v, 0), room = Math.max(0, cap.v - (me ? me.v : 0));
        if (sum > room) rest.forEach(g => g.set(g.v * room / sum));
        busy = false;
      };
    } },

  { title: tr('박자', 'On the beat'), sub: tr('큰 원이 작은 원과 겹칠 때 누르세요.', 'Press when the big circle meets the small one.'),
    hints: [tr('성공하면 +1, 실패하면 -1입니다. 박자는 일정합니다.', 'A hit is +1, a miss is -1. The beat is steady.'), tr('눈으로 보고 누르면 늦습니다. 하나, 둘, 셋 속으로 세며 미리 누르세요.', 'Reacting to what you see is too late. Count one, two, three in your head and press early.')],
    setup(s) {
      const g = s.gauge({ y: 91, max: 10, readonly: true, len: .76 });
      const pad = s.el('button', 'at', { x: 50, y: 53, text: tr('지금', 'Now') });
      pad.style.cssText += ';width:110px;height:110px;border-radius:50%;background:var(--ink);color:var(--bg);font:28px var(--display);z-index:2;touch-action:none';
      const ring = s.el('div', 'at', { x: 50, y: 53 }); ring.style.cssText += ';width:110px;height:110px;border-radius:50%;box-shadow:0 0 0 7px var(--fill);pointer-events:none';
      const T = 1.15; let t = 0, beat = 0, used = -1;
      const hit = e => {
        e.preventDefault();
        const near = Math.round(t / T), off = Math.abs(t - near * T);
        if (near > 0 && off < .17 && used !== near) { used = near; g.set(g.v + 1); sfx.pop(); pad.textContent = tr('좋아요', 'Good'); } else { g.set(g.v - 1); sfx.bad(); pad.textContent = tr('땡', 'Miss'); }
      };
      s.on(pad, 'pointerdown', hit); s.on(window, 'keydown', e => { if (e.key === ' ' && !e.repeat) hit(e); });
      s.tick(dt => { t += dt; ring.style.scale = 1 + (1 - (t % T) / T) * 1.5; if (Math.floor(t / T) !== beat) { beat = Math.floor(t / T); pad.style.scale = 1.12; s.after(110, () => { pad.style.scale = 1; pad.textContent = tr('지금', 'Now'); }); } });
    } },

  { title: tr('하루의 끝', 'End of the day'), sub: tr('하루에도 최댓값이 있습니다.', 'Even a day has a max.'),
    hints: [tr('하루의 가장 늦은 시각은 몇 시 몇 분일까요?', 'What is the latest hour and minute of a day?'), tr('긴바늘을 돌려 23:59에 맞추고 손을 떼세요. 넘기면 0:00이니 되감으면 됩니다.', 'Turn the long hand to 23:59 and let go. If it goes past to 0:00, just turn it back.')],
    setup(s) {
      let m = 20 * 60 + 40;
      const d = s.el('div', 'at', { x: 50, y: 49, html: `${[...Array(12)].map((_, i) => `<i style="position:absolute;inset:0;rotate:${i * 30}deg"><u style="position:absolute;left:calc(50% - 3px);top:4%;width:6px;height:${i % 3 ? 5 : 10}%;background:var(--knobink)"></u></i>`).join('')}<i class="hh"></i><i class="mm"></i>` });
      d.style.cssText += ';width:min(var(--vw)*76,var(--vh)*44,340px);aspect-ratio:1;border-radius:50%;background:var(--knob);cursor:grab';
      const [hh, mm] = [d.querySelector('.hh'), d.querySelector('.mm')];
      hh.style.cssText = 'position:absolute;left:calc(50% - 7px);top:25%;width:14px;height:25%;border-radius:9px;background:var(--knobink);transform-origin:50% 100%';
      mm.style.cssText = 'position:absolute;left:calc(50% - 5px);top:10%;width:10px;height:40%;border-radius:9px;background:var(--fill);transform-origin:50% 100%';
      const t = s.el('b', '', { x: 50, y: 82 }); t.style.cssText += ';font:56px/1 var(--display)';
      const l = s.el('b', '', { x: 50, y: 92, text: tr('분 단위까지 정확히', 'Exact to the minute') }); l.style.width = 'max-content';
      const draw = () => { const k = Math.round(m) % 1440; t.textContent = `${k / 60 | 0}:${String(k % 60).padStart(2, '0')}`; mm.style.rotate = m * 6 + 'deg'; hh.style.rotate = m / 2 + 'deg'; };
      s.spin(d, a => { const o = Math.floor(m / 5); m = (m + a / 6 + 1440) % 1440; if (Math.floor(m / 5) !== o) sfx.tick(m / 1440); draw(); }, () => { m = Math.round(m) % 1440; draw(); });
      s.goal(() => !s.spinning && Math.round(m) % 1440 === 1439);
      draw();
    } },

  { title: tr('관문', 'Gates'), sub: tr('문에 적힌 게이지를 색칠된 구간에 두면 그 문이 열립니다.', 'Park the gauge named on a gate in its colored zone to open it.'),
    hints: [tr('A의 문을 열려면 B를, B의 문을 열려면 C를 색칠된 구간에 세워 두세요.', 'To open A’s gate, park B in the colored zone. To open B’s gate, park C in its zone.'), tr('B를 35쯤에 두고 A를 끝까지. C를 70쯤에 두고 B를 끝까지. 마지막으로 C를 끝까지 올리세요.', 'Put B near 35 and take A to the end. Put C near 70 and take B to the end. Finally, take C to the end.')],
    setup(s) {
      // gate: [위치, 상대, 하한, 상한]
      const D = [[[50, 1, 28, 42]], [[60, 2, 60, 80]], [[50, 0, 80, 100], [90, 1, 100, 100]]];
      const gs = D.map((gates, i) => s.gauge({ x: 54, y: 38 + i * 22, len: .7, size: 46, label: 'ABC'[i], ends: ['', ''], filter: (v, d, g) => {
        for (const [at, o, lo, hi] of gates) if (g.v <= at && v > at && !(gs[o].v >= lo && gs[o].v <= hi)) { g.shake(); return at; }
        return v;
      } }));
      D.forEach((gates, i) => {
        const n = s.el('b', '', { x: 6, y: 38 + i * 22, text: 'ABC'[i] }); n.style.cssText += ';font:34px var(--display)';
        gates.forEach(([at, o, lo, hi]) => {
          const e = s.el('div', '', {}, gs[i].el); e.style.cssText = `position:absolute;left:${at}%;top:-22px;bottom:4px;width:8px;margin-left:12px;background:var(--ink);border-radius:4px;pointer-events:none;transition:opacity .15s`;
          const c = s.el('b', '', { text: 'ABC'[o] }, gs[i].el); c.style.cssText = `position:absolute;left:${at}%;top:-46px;margin-left:8px;font:20px/1 var(--display)`;
          const z = s.el('b', '', { text: 'ABC'[i] + tr(' 문', ' gate') }, gs[o].el), end = lo === 100;
          {
            z.style.cssText = `position:absolute;left:${end ? 94 : lo}%;width:${end ? 14 : hi - lo}%;top:calc(50% + 12px);border-top:7px solid var(--fill);font-size:14px;text-align:center;white-space:nowrap;line-height:1.5`;
          }
          s.tick(() => { e.style.opacity = gs[o].v >= lo && gs[o].v <= hi ? .15 : 1; });
        });
      });
    } },

  { title: tr('받아먹기', 'Catch'), sub: tr('누른 채 좌우로 끌어 받으세요. 동그라미는 +1, 네모는 -3입니다.', 'Hold and slide to catch. Circles are +1, squares are -3.'),
    hints: [tr('아무 데나 누르고 좌우로 끌면 입이 움직입니다.', 'Press anywhere and drag left or right to move the mouth.'), tr('욕심내지 말고 네모를 피하는 걸 먼저 하세요. 12점이면 끝납니다.', 'Don’t be greedy. Avoiding squares comes first. 12 points and you’re done.')],
    setup(s) {
      const g = s.gauge({ y: 92.5, max: 12, readonly: true, len: .76, size: 40 });
      const b = s.el('div', 'at', { x: 50, y: 83, html: '<i style="position:absolute;inset:0 0 0;background:var(--fill);border-radius:12px 12px 50px 50px"></i>' }); b.style.cssText += ';width:92px;height:40px';
      const area = s.el('div'); area.style.cssText = 'position:absolute;inset:0;cursor:ew-resize'; 
      let x = 50, next = .3, k = 0, items = []; const r = Math.random; let bads = 0;
      const mv = d => { x = clamp(x + d, 8, 92); b.style.left = x + '%'; };
      s.drag(area, { move: (_, d) => mv(d.x / s.W * 100) });
      s.on(window, 'keydown', e => { const d = { ArrowRight: 7, ArrowLeft: -7 }[e.key]; if (d) { e.preventDefault(); mv(d); } });
      s.tick(dt => {
        if ((next -= dt) <= 0) {
          next = .62; const bad = ++k > 2 && bads < 2 && r() < .36, e = s.el('div', 'at', { x: 0, y: 0 });
          bads = bad ? bads + 1 : 0;
          e.style.cssText += `;width:32px;height:32px;pointer-events:none;border-radius:${bad ? 5 : 50}%;background:${bad ? 'var(--ink)' : 'var(--fill)'}`;
          items.push({ e, bad, x: 10 + r() * 80, y: 20 });
        }
        items = items.filter(i => {
          i.y += dt * 27; i.e.style.left = i.x + '%'; i.e.style.top = i.y + '%';
          if (i.y > 80 && i.y < 87 && Math.abs(i.x - x) / 100 * s.W < 54) { i.e.remove(); if (i.bad) { sfx.bad(); g.shake(); g.set(g.v - 3); } else { sfx.pop(); g.set(g.v + 1); } return false; }
          if (i.y > 92) { i.e.remove(); return false; }
          return true;
        });
      });
    } },

  { title: tr('뱀', 'Snake'), sub: tr('길이도 수치입니다. 15까지 기르세요.', 'Length is a number too. Grow to 15.'),
    hints: [tr('게임판의 가고 싶은 쪽을 누르거나 화면을 미세요. 방향키, WASD, 아래 버튼도 됩니다. 벽은 뚫고 지나갑니다.', 'Tap the side of the board you want to go to, or swipe. Arrow keys, WASD and the buttons below also work. You can pass through walls.'), tr('자기 몸에만 부딪히지 않으면 됩니다. 크게 빙 돌아서 먹으세요.', 'Just don’t run into yourself. Take wide loops around to the food.')],
    setup(s) {
      const N = 13, c = s.el('canvas', 'at', { x: 50, y: 49 }), x = c.getContext('2d'); c.width = c.height = N * 40;
      c.style.cssText += ';width:min(var(--vw)*82,var(--vh)*48,440px);aspect-ratio:1;border-radius:14px;background:var(--track)';
      const css = getComputedStyle(document.body), col = n => css.getPropertyValue(n).trim();
      const g = s.gauge({ y: 95, max: 15, value: 3, min: 0, readonly: true, len: .76, size: 38, ends: ['', ''] });
      const r = Math.random; let body, dir, q, food, t = 0, go = false;
      const put = () => { do food = [r() * N | 0, r() * N | 0]; while (body.some(b => b[0] === food[0] && b[1] === food[1])); };
      const init = () => { body = [[5, 6], [4, 6], [3, 6]]; dir = [1, 0]; q = []; go = false; put(); g.set(3); };
      const turn = (dx, dy) => { const l = q[q.length - 1] || dir; if ((l[0] === -dx && l[1] === -dy)) return; go = true; if (q.length < 3 && !(l[0] === dx && l[1] === dy)) q.push([dx, dy]); };
      // 글자(e.key) 대신 자판 위치(e.code)로 봐야 한글 입력 상태나 Caps Lock에서도 WASD가 먹는다
      const K = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
      s.on(window, 'keydown', e => { const d = !e.ctrlKey && !e.metaKey && !e.altKey && (K[e.code] || K[e.key]); if (d) { e.preventDefault(); turn(...d); } });
      const tri = deg => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" style="display:block;margin:auto;rotate:${deg}deg"><path d="M12 4 22 20H2z" fill="currentColor"/></svg>`;
      const DIRS = [[tr('왼쪽', 'Left'), -1, 0, 270], [tr('위', 'Up'), 0, -1, 0], [tr('아래', 'Down'), 0, 1, 180], [tr('오른쪽', 'Right'), 1, 0, 90]];
      // 게임판의 위, 아래, 왼쪽, 오른쪽을 누르면 그쪽으로 간다. 가장자리의 옅은 화살표가 그 표시다.
      const pad = s.el('div', 'at', { x: 50, y: 49 }); pad.style.cssText += ';width:min(var(--vw)*82,var(--vh)*48,440px);aspect-ratio:1;pointer-events:none';
      const marks = DIRS.map(([, dx, dy, deg]) => { const m = s.el('div', 'at', { x: 50 + dx * 43, y: 50 + dy * 43, html: tri(deg) }, pad); m.style.opacity = .22; return m; });
      const tap = p => {
        const o = c.getBoundingClientRect(), r = s.root.getBoundingClientRect(), dx = p.x - (o.left - r.left + o.width / 2) / s.u, dy = p.y - (o.top - r.top + o.height / 2) / s.u;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
        const d = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
        turn(...d); marks[DIRS.findIndex(([, a, b]) => a === d[0] && b === d[1])].animate?.([{ opacity: .9 }, { opacity: .22 }], 300);
      };
      let o, swiped; s.drag(s.root, {
        start: p => { o = p; swiped = false; },
        move: p => { const dx = p.x - o.x, dy = p.y - o.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) { swiped = true; Math.abs(dx) > Math.abs(dy) ? turn(Math.sign(dx), 0) : turn(0, Math.sign(dy)); o = p; } },
        end: (p, e) => { if (!swiped && e.type === 'pointerup') tap(o); },
      });
      DIRS.forEach(([name, dx, dy, deg], i) => { const b = s.el('button', 'pbtn', { x: 20 + i * 20, y: 85, html: tri(deg) }); b.setAttribute('aria-label', name); b.style.cssText += ';padding:0;width:18%;height:44px'; s.on(b, 'pointerdown', e => { e.stopPropagation(); turn(dx, dy); }); });
      const draw = () => {
        const ink = col('--ink') || '#2a1600'; x.clearRect(0, 0, 999, 999); x.fillStyle = col('--fill') || '#e0186c'; x.beginPath(); x.arc(food[0] * 40 + 20, food[1] * 40 + 20, 15, 0, 7); x.fill();
        body.forEach((b, i) => { x.fillStyle = ink; x.beginPath(); if (x.roundRect) x.roundRect(b[0] * 40 + 2, b[1] * 40 + 2, 36, 36, i ? 8 : 16); else x.rect(b[0] * 40 + 2, b[1] * 40 + 2, 36, 36); x.fill(); });
        x.fillStyle = '#fff'; x.fillRect(body[0][0] * 40 + 10, body[0][1] * 40 + 12, 7, 7); x.fillRect(body[0][0] * 40 + 24, body[0][1] * 40 + 12, 7, 7);
      };
      init(); draw();
      s.tick(dt => {
        if (!go || (t += dt) < .16) return; t = 0; dir = q.shift() || dir;
        const h = [(body[0][0] + dir[0] + N) % N, (body[0][1] + dir[1] + N) % N], eat = h[0] === food[0] && h[1] === food[1];
        if (!eat) body.pop();
        if (body.some(b => b[0] === h[0] && b[1] === h[1])) { sfx.bad(); s.toast(tr('자기를 물었습니다.', 'You bit yourself.')); init(); draw(); return; }
        body.unshift(h); if (eat) { sfx.pop(); g.set(body.length); put(); }
        draw();
      });
    } },
];
