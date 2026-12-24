// 81~90: 이번엔 진짜 머리
import { tr } from '../i18n.js';
import { clamp, shuffle } from '../core.js';
import { sfx } from '../sound.js';
import { css, label, btn, bar, pick, mover, steer } from './lib.js';

// 격자 판을 그린다. 칸 크기는 --c.
export function board(s, M, y, h) {
  const W = M[0].length, b = css(s.el('div', 'at', { x: 50, y }), `--c:min(var(--W)*${.94 / W},var(--H)*${h / M.length});width:calc(var(--c)*${W});height:calc(var(--c)*${M.length})`);
  M.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') css(s.el('i', '', {}, b), `position:absolute;left:calc(var(--c)*${i});top:calc(var(--c)*${j});width:calc(var(--c) + 1px);height:calc(var(--c) + 1px);background:var(--track)`); }));
  const at = (e, i) => { e.style.left = `calc(var(--c)*${i % W})`; e.style.top = `calc(var(--c)*${i / W | 0})`; };
  const piece = (i, c, t = '') => { const e = css(s.el('div', '', { text: t }, b), `position:absolute;width:calc(var(--c)*.84);height:calc(var(--c)*.84);margin:calc(var(--c)*.08);display:grid;place-items:center;font:calc(var(--c)*.42)/1 var(--display);transition:left .1s,top .1s;pointer-events:none;${c}`); at(e, i); return e; };
  return { b, W, at, piece };
}

export default [
  { title: tr('숫자 카드', 'Number cards'), sub: tr('카드 네 장으로 가장 큰 수를 만드세요.', 'Make the largest number with four cards.'), win: tr('9981. 카드는 네 장뿐이었습니다.', '9981. There were only ever four cards.'),
    hints: [tr('끌어서 자리를 바꿀 수 있습니다. 그런데 8661이 정말 제일 클까요?', 'Drag cards to swap them. But is 8661 really the largest?'), tr('카드를 누르면 거꾸로 뒤집힙니다. 6은 9가 됩니다. 9981을 만드세요.', 'Tap a card to turn it upside down. A 6 becomes a 9. Make 9981.')],
    setup(s) {
      const g = bar(s, { max: 9981, format: () => '' }), v = label(s, 50, 36, '', 'font:44px/1 var(--display)'), X = [14, 38, 62, 86];
      const cs = shuffle([1, 6, 6, 8]).map((n, i) => { const e = css(s.el('div', 'card', { x: X[i], y: 62, html: `<span>${n}</span>` }), 'width:21%;height:28%;font:min(var(--vw)*15,90px)/1 var(--display);touch-action:none'); const c = { n, i, up: true }; c.m = mover(s, e, { x: X[i], y: 62, end: m => {
        if (m.moved < 8) { c.up = !c.up; e.firstChild.style.rotate = c.up ? '' : '180deg'; sfx.pop(); } else { const j = X.reduce((a, x, k) => (Math.abs(x - m.x) < Math.abs(X[a] - m.x) ? k : a), 0), o = cs.find(q => q.i === j); if (o !== c) { o.i = c.i; o.m.put(X[o.i], 62); c.i = j; sfx.pop(); } }
        m.put(X[c.i], 62); draw(); } }); css(e.firstChild, 'transition:rotate .2s;display:block'); return c; });
      const draw = () => { const t = [...cs].sort((a, b) => a.i - b.i).map(c => (c.n === 6 && !c.up ? 9 : c.n)).join(''); v.textContent = t; g.set(+t); };
      if (cs.map(c => c.n).join('') === '8661') { cs[0].i = 3; cs[3].i = 0; cs.forEach(c => c.m.put(X[c.i], 62)); } draw();
    } },

  { title: tr('강 건너기', 'River crossing'), sub: tr('배가 없습니다. 셋 다 강 건너편에 있게 해 주세요.', 'No boat. Get all three to the far side of the river.'), win: tr('건넌 것은 강이었습니다.', 'It was the river that crossed.'),
    hints: [tr('셋은 물을 무서워해서 한 발짝도 움직이지 않습니다. 꼭 동물이 움직여야 할까요?', 'All three fear water and won’t take a single step. Is it really the animals that have to move?'), tr('강이 셋의 왼쪽에 있으면, 셋은 강 건너편에 있는 겁니다. 강을 잡고 왼쪽 끝까지 끄세요.', 'If the river is on their left, they are on the far side. Grab the river and drag it to the left end.')],
    setup(s) {
      const N = [[tr('늑대', 'Wolf'), 42, 41, [tr('수영은 못 합니다. 개헤엄도요.', 'It can’t swim. Not even the dog paddle.'), tr('늑대는 꿈쩍도 하지 않습니다.', 'The wolf doesn’t budge.')]], [tr('염소', 'Goat'), 40, 59, [tr('염소가 물을 보고 뒷걸음질 칩니다.', 'The goat sees the water and backs away.'), tr('매애. (싫다는 뜻)', 'Baaa. (That’s a no)')]], [tr('양배추', 'Cabbage'), 42, 77, [tr('양배추는 애초에 걷지 못합니다.', 'Cabbages can’t walk to begin with.'), tr('양배추를 굴려 봤지만 멈췄습니다.', 'You rolled the cabbage. It stopped.')]]];
      let x = 64; const over = i => x + 8 < N[i][1] - 8; // 강이 조금 겹쳐도 봐준다
      N.forEach((_, i) => s.goal(() => over(i)));
      const river = css(s.el('div', 'at', { x, y: 59, html: '<svg viewBox="0 0 100 300" preserveAspectRatio="none" width="100%" height="100%" style="display:block"><path d="M0 0h100v300H0z" fill="var(--fill)"/><path d="M14 40q18-14 36 0t36 0M14 110q18-14 36 0t36 0M14 180q18-14 36 0t36 0M14 250q18-14 36 0t36 0" stroke="var(--on)" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/></svg>' }), 'width:16%;height:66%;border-radius:18px;overflow:hidden;cursor:grab;z-index:2');
      river.setAttribute('aria-label', tr('강', 'River')); css(s.el('b', '', { x: 50, y: 50, text: tr('강', 'River') }, river), 'font:' + tr(30, 17) + 'px/1 var(--display);color:var(--on);pointer-events:none');
      label(s, 90, 34, tr('건너편', 'Far side'), 'font:20px/1 var(--display);white-space:' + tr('nowrap', 'normal'));
      const cs = N.map(([t, X, y, says]) => { let n = 0; const e = css(s.el('div', 'card', { x: X, y, text: t }), `width:24%;max-width:150px;height:12%;font-size:clamp(${tr(17, 14)}px,var(--vw)*${tr(5, 4.4)},24px);touch-action:none;z-index:4;transition:rotate .15s`); s.drag(e, { start: () => { sfx.bad(); s.toast(says[n++ % 2]); e.style.rotate = '-4deg'; }, end: () => { e.style.rotate = ''; } }); return e; });
      const see = cs.map(() => false);
      const flow = to => {
        x = clamp(to, 9, 64); river.style.left = x + '%';
        cs.forEach((c, i) => { const o = over(i); if (o !== see[i]) { see[i] = o; css(c, o ? 'background:var(--knob);color:var(--knobink)' : 'background:;color:'); if (o) sfx.max(); else sfx.pop(); } });
      };
      // 손가락이 화면 끝에 먼저 닿아도 되게, 거의 다 밀었으면 나머지는 알아서 흘러간다
      s.drag(river, { move: (_, d) => flow(x + d.x / s.W * 100), end: () => { if (x < 34) flow(9); } });
    } },

  { title: tr('배낭', 'Backpack'), sub: tr('10kg까지 담을 수 있습니다. 여섯 개를 다 챙기세요.', 'It holds up to 10kg. Pack all six.'), win: tr('제일 쓸모없는 것이 제일 쓸모 있었습니다.', 'The most useless thing was the most useful.'),
    hints: [tr('무게가 적힌 다섯 개만 해도 24kg입니다. 아직 무게를 모르는 물건이 하나 있네요.', 'The five labeled items alone weigh 24kg. One item still has an unknown weight.'), tr('값이 0원인 풍선부터 담으세요. 가방이 떠오르는 만큼 더 담을 수 있습니다.', 'Start with the balloon, which is worth $0. As the bag lifts up, you can pack more.')],
    setup(s) {
      const I = shuffle([[tr('금괴', 'Gold bar'), 9, 70], [tr('수박', 'Watermelon'), 7, 3], [tr('노트북', 'Laptop'), 4, 48], [tr('카메라', 'Camera'), 3, 45], [tr('양말', 'Socks'), 1, 1], [tr('풍선', 'Balloon'), -14, 0]]), on = new Set(), all = 167;
      const g = bar(s, { max: 6 }), t = label(s, 50, 33, '', 'font:24px/1.2 var(--display);white-space:nowrap;transition:translate .4s');
      const cap = ([n, w, v], known) => tr(`${n}<br><small style="font:600 15px/1.5 var(--text)">${w < 0 && !known ? '?' : w}kg · ${v}만 원</small>`, `${n}<br><small style="font:600 15px/1.5 var(--text)">${w < 0 && !known ? '?' : w}kg · $${v * 10}</small>`);
      const bs = I.map((it, i) => btn(s, i % 2 ? 74 : 26, 46 + (i / 2 | 0) * 16, cap(it), b => {
        const had = on.has(i); if (had) on.delete(i); else on.add(i);
        if (W() > 10) { if (had) on.add(i); else on.delete(i); sfx.bad(); g.shake(); s.toast(had ? tr('지금 빼면 가방이 찢어집니다.', 'Take that out now and the bag rips.') : tr('가방이 찢어지겠습니다.', 'The bag would rip.')); return; }
        if (it[1] < 0 && !had) { b.innerHTML = cap(it, true); s.toast(tr('가방이 떠오릅니다?!', 'The bag is floating?!')); } sfx.pop(); draw();
      }, 'width:45%;height:14%;padding:0;font-size:min(22px,var(--vw)*6)'));
      const sum = k => [...on].reduce((a, i) => a + I[i][k], 0), W = () => sum(1), draw = () => { t.textContent = tr(`${W()}/10kg · ${sum(2)}/${all}만 원`, `${W()}/10kg · $${sum(2) * 10}/$${all * 10}`); t.style.translate = W() < 0 ? '-50% calc(-50% - 8px)' : ''; g.set(on.size); bs.forEach((b, i) => { b.classList.toggle('sel', on.has(i)); b.setAttribute('aria-pressed', on.has(i)); }); }; draw();
    } },

  { title: tr('서른하나', 'Thirty-one'), sub: tr('번갈아 1~3개씩 셉니다. 31을 말하면 집니다.', 'Count up in turns, 1 to 3 numbers each. Say 31 and you lose.'), win: tr('상대가 울며 31을 말했습니다.', 'Your rival said 31 in tears.'),
    hints: [tr('30을 말하면 이깁니다. 30을 말하려면 그 전에 어떤 수를 말해야 할까요?', 'Say 30 and you win. To say 30, which number must you say before that?'), tr('2, 6, 10, 14, 18, 22, 26, 30에서 멈추세요. 처음에는 두 개를 세면 됩니다.', 'Stop at 2, 6, 10, 14, 18, 22, 26 and 30. Start with +2.')],
    setup(s) {
      let n = 0, my = true; const g = bar(s, { max: 30, y: 93 }), t = label(s, 50, 45, '0', 'font:min(var(--vw)*32,150px)/1 var(--display)'), who = label(s, 50, 62, tr('먼저 시작하세요.', 'You go first.'), 'font-size:18px;white-space:nowrap');
      const bs = [1, 2, 3].map(k => btn(s, 20 + (k - 1) * 30, 77, tr(k + '개', '+' + k), () => { if (my) say(k); }, 'width:27%;height:58px;font-size:24px'));
      const lose = () => { my = false; s.after(1300, () => { n = 0; my = true; t.textContent = 0; g.set(0); who.textContent = tr('다시 먼저 시작하세요.', 'You go first again.'); upd(); }); }, upd = () => bs.forEach(b => { b.disabled = !my; });
      const say = k => {
        const a = []; for (let i = 0; i < k && n < 31; i++) a.push(++n); t.textContent = n; g.set(n > 30 ? 0 : my ? n : Math.min(n, 29)); sfx.tick(n / 31);
        who.textContent = (my ? tr('당신: ', 'You: ') : tr('상대: ', 'Rival: ')) + a.join(', ') + '!';
        if (n >= 31) { sfx.bad(); s.toast(tr('31을 말했습니다. 졌습니다.', 'You said 31. You lose.')); lose(); upd(); return; }
        if (n === 30 && !my) { sfx.bad(); s.toast(tr('상대가 30을 말했습니다. 졌습니다.', 'Your rival said 30. You lose.')); lose(); upd(); return; }
        my = !my; upd(); if (!my) s.after(900, () => say((30 - n) % 4 || 1 + (Math.random() * 3 | 0)));
      }; upd();
    } },

  { title: tr('사다리', 'Ladder'), sub: tr('가로줄을 세 개까지 더 그어, 모두 자기 자리로 보내세요.', 'Draw up to three more rungs so everyone lands in place.'), win: tr('조작된 사다리였습니다.', 'The ladder was rigged.'),
    setup(s) {
      const X = [14, 38, 62, 86], R = 6, y = r => 38 + r * 8.4, L = 'ABCD', free = (S, r, c) => ![c - 1, c, c + 1].some(k => S.has(r + '' + k));
      const run = S => X.map((_, i) => { let c = i; for (let r = 0; r < R; r++) { if (S.has(r + '' + c)) c++; else if (S.has(r + '' + (c - 1))) c--; } return c; });
      let fix, sol, goal; const rnd = (S, n) => { const a = []; for (let t = 0; a.length < n && t < 99; t++) { const r = Math.random() * R | 0, c = Math.random() * 3 | 0; if (free(S, r, c)) { S.add(r + '' + c); a.push([r, c]); } } return a; };
      do { fix = new Set(); rnd(fix, 5); const all = new Set(fix); sol = rnd(all, 3); goal = run(all); } while (sol.length < 3 || fix.size < 5 || run(fix).filter((c, i) => c === goal[i]).length > 0);
      sol.sort((a, b) => a[0] - b[0]);
      s.hints = [tr('아래 글자는 도착해야 할 자리입니다. 줄을 하나 그을 때마다 두 글자의 도착지가 서로 바뀝니다.', 'The letters below show where each one must land. Every rung you add swaps the destinations of two letters.'), tr('이렇게 그으면 됩니다. ', 'Draw these: ') + sol.map(([r, c]) => tr(`위에서 ${r + 1}번째 높이의 ${['왼쪽', '가운데', '오른쪽'][c]} 칸`, `row ${r + 1} from the top, ${['left', 'middle', 'right'][c]}`)).join(', ') + '.'];
      const mine = new Set();
      X.forEach((x, i) => { css(s.el('div', 'at', { x, y: y(2.5) }), 'width:8px;height:52%;background:var(--track);border-radius:9px;pointer-events:none'); label(s, x, 28.5, L[i], 'font:28px/1 var(--display)'); });
      const end = X.map((x, c) => css(label(s, x, 90, L[goal.indexOf(c)], 'font:28px/1 var(--display)'), 'width:46px;height:46px;border-radius:50%;display:grid;place-items:center'));
      const bs = []; for (let r = 0; r < R; r++) for (let c = 0; c < 3; c++) { const k = r + '' + c, f = fix.has(k), b = css(s.el(f ? 'div' : 'button', 'at', { x: (X[c] + X[c + 1]) / 2, y: y(r) }), 'width:24%;height:8.2%;min-height:0;padding:0;display:grid;align-items:center;z-index:3'); b.innerHTML = '<i style="display:block;border-radius:9px"></i>'; bs.push([k, f, b]); if (!f) { b.setAttribute('aria-label', tr(`${r + 1}번째 높이 ${c + 1}번 칸`, `Row ${r + 1}, slot ${c + 1}`)); b.dataset.k = k; s.on(b, 'click', () => { if (mine.has(k)) mine.delete(k); else if (mine.size === 3) { s.toast(tr('세 개까지입니다. 그은 줄을 누르면 지워집니다.', 'Three at most. Tap a rung to erase it.')); return; } else if (!free(new Set([...fix, ...mine]), r, c)) { s.toast(tr('줄이 맞닿습니다.', 'Those rungs would touch.')); return; } else mine.add(k); sfx.pop(); draw(); }); } }
      // 세로줄에서 세로줄까지 끌어서 그어도 된다
      let from = null; const spot = p => { const px = p.x / s.W * 100, r = Math.round((p.y / s.H * 100 - 38) / 8.4); return { px, r }; };
      s.on(s.root, 'pointerdown', e => { from = s.pos(e); });
      s.on(window, 'pointerup', e => {
        if (!from) return; const o = from, p = s.pos(e); from = null; if (Math.abs(p.x - o.x) < s.W * .1 || Math.abs(p.y - o.y) > s.H * .08) return;
        const { px, r } = spot({ x: (p.x + o.x) / 2, y: (p.y + o.y) / 2 }), c = clamp(Math.floor((px - 14) / 24), 0, 2), b = bs.find(q => q[0] === r + '' + c); if (!b || b[1]) return;
        if (document.elementFromPoint(e.clientX, e.clientY)?.closest('button') === b[2] && e.target.closest?.('button') === b[2]) return; // 같은 칸 안에서 끝나면 클릭이 대신 처리한다
        b[2].click();
      });
      let res; const draw = () => { res = run(new Set([...fix, ...mine])); bs.forEach(([k, f, b]) => { css(b.firstChild, f ? 'height:8px;background:var(--ink)' : mine.has(k) ? 'height:12px;background:var(--fill);border:0' : 'height:0;border:0;border-top:4px dotted var(--track);background:none'); }); end.forEach((e, c) => { const ok = res[goal.indexOf(c)] === c; e.style.background = ok ? 'var(--fill)' : 'none'; e.style.color = ok ? 'var(--on)' : ''; }); };
      draw(); X.forEach((_, i) => s.goal(() => res[i] === goal[i]));
    } },

  { title: tr('성냥개비', 'Matchsticks'), sub: tr('하나만 옮겨서 가장 큰 수를 만드세요.', 'Move just one to make the largest number.'), win: tr('955. 935에서 만족하지 않으셨군요.', '955. You didn’t settle for 935.'),
    hints: [tr('빼는 자리도, 놓는 자리도 자유입니다. 첫 자리를 9로 만들려면 하나가 모자랍니다. 어디서 가져올까요?', 'Take from anywhere, place anywhere. To turn the first digit into a 9 you need one more. Where could it come from?'), tr('가운데 9의 오른쪽 위 성냥을 빼서 첫 숫자 3의 왼쪽 위에 놓으세요. 955가 됩니다.', 'Take the upper right match of the middle 9 and put it at the upper left of the first 3. That makes 955.')],
    setup(s) {
      const D = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f], P = [[24, 0, 1], [58, 14, 0], [58, 74, 0], [24, 122, 1], [0, 74, 0], [0, 14, 0], [24, 61, 1]];
      let seg = [3, 9, 5].map(n => D[n]), from = null, lock = false, won = false; s.goal(() => won); const g = bar(s, { max: 955, value: 395, goal: false });
      const box = css(s.el('div', 'at', { x: 50, y: 56 }), 'width:min(92%,470px);display:grid;grid-template-columns:repeat(3,1fr);gap:7%');
      const el = seg.map((_, a) => { const d = css(s.el('div', '', {}, box), 'position:relative;aspect-ratio:76/140'); return P.map(([x, y, h], i) => { const b = css(s.el('button', '', {}, d), `position:absolute;min-height:0;padding:0;left:${(h ? 16 : x === 0 ? -4 : 58) / 76 * 100}%;top:${(h ? y - 4 : y) / 140 * 100}%;width:${(h ? 44 : 22) / 76 * 100}%;height:${(h ? 26 : 52) / 140 * 100}%`); b.innerHTML = `<i style="display:block;margin:auto;border-radius:9px;${h ? 'width:100%;height:46%' : 'width:55%;height:100%'}"></i>`; b.setAttribute('aria-label', tr(`${a + 1}번째 숫자 ${['위', '오른쪽 위', '오른쪽 아래', '아래', '왼쪽 아래', '왼쪽 위', '가운데'][i]}`, `Digit ${a + 1}, ${['top', 'upper right', 'lower right', 'bottom', 'lower left', 'upper left', 'middle'][i]}`)); b.dataset.k = a + '' + i; s.on(b, 'click', () => tap(a, i)); return b; }); });
      const draw = () => el.forEach((d, a) => d.forEach((b, i) => { const on = seg[a] >> i & 1, f = from && from[0] === a && from[1] === i; css(b.firstChild, `background:${on ? 'var(--ink)' : f ? 'none' : 'var(--track)'};outline:${f ? '3px dashed var(--fill)' : 'none'};opacity:${on || f ? 1 : from ? .9 : .35}`); }));
      const tap = (a, i) => {
        if (lock) return; const on = seg[a] >> i & 1;
        if (!from) { if (!on) { s.toast(tr('먼저 옮길 성냥을 고르세요.', 'First pick a match to move.')); return; } from = [a, i]; seg[a] ^= 1 << i; sfx.pop(); draw(); return; }
        if (on) { s.toast(tr('빈자리에 놓으세요.', 'Place it in an empty spot.')); return; }
        seg[a] |= 1 << i; const back = from[0] === a && from[1] === i; from = null; sfx.pop(); draw(); if (back) return;
        const q = seg.map(x => D.indexOf(x)), n = q.every(x => x >= 0) ? +q.join('') : -1; if (n > 0) g.set(n);
        if (n === 955) { won = true; return; }
        lock = true; sfx.bad(); s.toast(n < 0 ? tr('숫자가 아닙니다.', 'That isn’t a number.') : tr(`${n}. 더 큰 수가 있습니다.`, `${n}. There is a larger one.`)); s.after(1500, () => { lock = false; seg = [3, 9, 5].map(n => D[n]); g.set(395); draw(); });
      };
      // 눌러서 옮기기와 끌어서 옮기기를 둘 다 받는다
      let grab = null; const spot = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-k]')?.dataset.k;
      s.on(s.root, 'pointerdown', e => { grab = e.target.closest?.('[data-k]')?.dataset.k; });
      s.on(window, 'pointerup', e => { const a = grab, b = spot(e); grab = null; if (!a || a === b || from || lock || !(seg[a[0]] >> a[1] & 1)) return; tap(+a[0], +a[1]); if (b) tap(+b[0], +b[1]); });
      draw();
    } },

  { title: tr('숫자 맞히기', 'Guess the number'), sub: tr('제가 생각한 수를 맞혀 보세요.', 'Guess the number I’m thinking of.'), win: tr('이보다 큰 수는 생각해 본 적이 없습니다.', 'I have never thought of anything larger.'),
    hints: [tr('무엇을 눌러도 더 크다고 합니다. 세상에서 제일 큰 것은 숫자판에 없습니다. 만들어야 합니다.', 'Whatever you enter, it’s larger. The largest thing in the world isn’t on the keypad. You have to make it.'), tr('8 하나만 누르세요. 그리고 위에 나온 8을 잡고 돌려서 옆으로 눕히세요.', 'Press just 8. Then grab the 8 at the top and turn it onto its side.')],
    setup(s) {
      let t = '', a = 0, won = false, tries = 0; s.goal(() => won);
      const box = css(s.el('div', 'at', { x: 50, y: 39 }), 'width:min(86%,420px);height:26%;border-radius:16px;background:var(--track);pointer-events:none');
      const e = css(s.el('div', 'at', { x: 50, y: 39, html: '<span></span>' }), 'width:min(86%,420px);height:26%;display:grid;place-content:center;font:min(var(--vw)*22,var(--H)*.2,110px)/1 var(--display);color:var(--tink);cursor:grab;z-index:4'), msg = label(s, 50, 56, '', 'font-size:18px;white-space:nowrap');
      const n = css(e.firstChild, 'display:block'), turn = () => { n.style.rotate = a + 'deg'; }, draw = () => { n.textContent = t || '?'; turn(); };
      const flat = () => Math.abs(Math.round(a / 90)) % 2 === 1;
      s.on(e, 'pointerdown', () => n.animate({ transform: ['none', 'rotate(14deg)', 'rotate(-8deg)', 'none'] }, 320)); // 돌릴 수 있다는 티를 낸다
      s.spin(e, d => { a += d; turn(); }, () => {
        if (!t) { a = 0; draw(); return; } a = Math.round(a / 90) * 90; draw(); if (!flat()) return;
        if (t === '8') { won = true; msg.textContent = tr('맞습니다.', 'Correct.'); return; } sfx.pop(); msg.textContent = tr(`누운 ${t}입니다. 편해 보이네요.`, `${t}, lying down. Looks comfy.`);
      });
      const SAY = [tr('더 큽니다.', 'Larger.'), tr('더 큽니다!', 'Larger!'), tr('훨씬 더 큽니다.', 'Much larger.'), tr('그보다도 큽니다.', 'Even larger than that.'), tr('아직 멀었습니다.', 'Not even close.'), tr('숫자로는 부족합니다.', 'Numbers won’t be enough.')];
      const key = k => {
        if (won) return; sfx.pop(); if (k === tr('지움', 'Del')) { t = t.slice(0, -1); a = 0; msg.textContent = ''; draw(); return; }
        if (k === tr('확인', 'OK')) { if (!t) { s.toast(tr('숫자를 먼저 누르세요.', 'Press a number first.')); return; } sfx.bad(); msg.textContent = `${t}? ` + SAY[Math.min(tries++, 5)]; t = ''; a = 0; draw(); return; }
        if (t.length > 3) { s.toast(tr('네 자리까지만 쓸 수 있습니다.', 'Four digits at most.')); return; } if (t === '0') t = ''; t += k; a = 0; msg.textContent = ''; draw();
      };
      const pad = css(s.el('div', 'at', { x: 50, y: 78 }), 'width:min(92%,460px);height:34%;display:grid;grid-template-columns:repeat(4,1fr);gap:7px');
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, tr('지움', 'Del'), tr('확인', 'OK')].forEach(k => btn(s, null, null, k, () => key(k), `padding:0;min-height:0;font-size:${typeof k === 'number' ? 28 : 18}px`, pad));
      s.on(window, 'keydown', e => { if (/^\d$/.test(e.key)) key(+e.key); if (e.key === 'Backspace') key(tr('지움', 'Del')); }); draw();
    } },

  { title: tr('창고', 'Warehouse'), sub: tr('공 세 개를 100 자리로 미세요. 당길 수는 없습니다.', 'Push the three balls onto the 100s. No pulling.'), win: tr('창고 정리도 최대로 끝났습니다.', 'Even the warehouse is tidied to the max.'),
    hints: [tr('판의 가장자리 쪽을 누르거나 화면을 밀면 움직입니다. 구석에 박히면 “되돌리기”를 쓰세요.', 'Tap a side of the board or swipe to move. If a ball gets stuck in a corner, use “Undo”.'), tr('왼쪽, 왼쪽, 위, 위, 아래, 아래, 오른쪽, 오른쪽, 위, 오른쪽, 위, 왼쪽, 왼쪽, 왼쪽, 아래, 왼쪽, 위.', 'Left, left, up, up, down, down, right, right, up, right, up, left, left, left, down, left, up.')],
    setup(s) {
      const M = ['#######', '#..#  #', '# $   #', '#  #$ #', '#.$ @ #', '#     #', '#######'], G = M.join(''), { b, W, at, piece } = board(s, M, 57, .6), T = [...G].flatMap((c, i) => (c === '.' ? [i] : []));
      T.forEach(i => piece(i, 'border-radius:50%;box-shadow:inset 0 0 0 4px var(--fill);font-size:calc(var(--c)*.28)', '100'));
      let bs = [...G].flatMap((c, i) => (c === '$' ? [i] : [])), p = G.indexOf('@'), H = [];
      const be = bs.map(i => piece(i, 'border-radius:50%;background:var(--knob);color:var(--knobink)', '0')), me = piece(p, 'border-radius:40% 40% 20% 20%;background:var(--fill)'); me.innerHTML = '<svg viewBox="0 0 40 40" width="100%"><circle cx="13" cy="17" r="4" fill="var(--on)"/><circle cx="27" cy="17" r="4" fill="var(--on)"/></svg>';
      const draw = () => { at(me, p); bs.forEach((i, k) => { at(be[k], i); const ok = T.includes(i); be[k].textContent = ok ? 100 : 0; be[k].style.background = ok ? 'var(--fill)' : 'var(--knob)'; be[k].style.color = ok ? 'var(--on)' : 'var(--knobink)'; be[k].style.fontSize = ok ? 'calc(var(--c)*.34)' : ''; }); };
      T.forEach(i => s.goal(() => bs.includes(i)));
      steer(s, b, (x, y) => { const n = p + x + y * W, k = bs.indexOf(n), m = n + x + y * W; if (G[n] === '#' || k >= 0 && (G[m] === '#' || bs.includes(m))) { sfx.tick(0); return; } H.push([p, [...bs]]); if (k >= 0) { bs[k] = m; if (T.includes(m)) sfx.max(); else sfx.pop(); } p = n; draw(); });
      btn(s, 50, 94, tr('되돌리기', 'Undo'), () => { const h = H.pop(); if (h) { [p, bs] = h; draw(); } }, 'height:44px;padding:0 26px'); draw();
    } },

  { title: tr('저울 두 번', 'Two weighings'), sub: tr('하나만 무겁습니다. 저울은 두 번만 쓸 수 있습니다.', 'One is heavier. You may use the scale only twice.'), win: tr('운이 아니라 논리였습니다.', 'That wasn’t luck. That was logic.'),
    hints: [tr('공 아홉 개를 셋씩 나눠 생각하세요. 처음에 양쪽에 셋씩 올리면 셋으로 줄어듭니다.', 'Think of the nine balls as three groups of three. Weigh three against three first, and only three remain.'), tr('무거운 쪽 셋(같으면 안 올린 셋) 중에서 하나씩만 올려 한 번 더 재면 답이 나옵니다. 나머지는 모두 내려야 합니다.', 'From the heavier three (or the three left out if equal), weigh one against one. Take all the others off first.')],
    setup(s) {
      let C = [...Array(9).keys()], where = Array(9).fill(0), used = 0, won = false, log = []; s.goal(() => won); // 운으로는 못 맞히게, 가능한 답이 가장 많이 남는 쪽으로 저울이 기운다
      const beam = css(s.el('div', 'at', { x: 50, y: 34 }), 'width:74%;height:10px;border-radius:9px;background:var(--ink);transition:rotate .4s;pointer-events:none'), pan = [27, 73].map(x => css(s.el('div', 'at', { x, y: 45 }), 'width:42%;height:15%;border-radius:0 0 40px 40px;background:var(--track);color:var(--tink);display:grid;place-content:center;font:clamp(17px,var(--vw)*5,24px)/1.1 var(--display);transition:translate .4s;text-align:center;pointer-events:none'));
      const msg = label(s, 50, 58, '', 'font-size:16px;width:94%');
      const box = css(s.el('div', 'at', { x: 50, y: 73 }), 'width:min(94%,520px);height:18%;display:grid;grid-template-columns:repeat(5,1fr);gap:7px');
      const bs = where.map((_, i) => { const b = css(s.el('button', 'cell', { text: i + 1 }, box), 'position:static'); s.on(b, 'click', () => {
        if (used < 2) { where[i] = (where[i] + 1) % 3; sfx.pop(); tilt(0); draw(); return; }
        if (C.length === 1 && C[0] === i) { won = true; return; } sfx.bad(); s.toast(tr(`${C.find(x => x !== i) + 1}번이었습니다. 처음부터.`, `It was number ${C.find(x => x !== i) + 1}. From the top.`)); C = [...Array(9).keys()]; where.fill(0); used = 0; log = []; tilt(0); draw(); }); return b; });
      const tilt = k => { beam.style.rotate = k * 7 + 'deg'; pan[0].style.translate = `-50% calc(-50% + ${-k * 14}px)`; pan[1].style.translate = `-50% calc(-50% + ${k * 14}px)`; };
      const side = k => where.flatMap((w, i) => (w === k ? [i] : []));
      btn(s, 80, 92, tr('모두 내리기', 'Clear all'), () => { if (used === 2) return; where.fill(0); sfx.pop(); tilt(0); draw(); }, 'width:36%;height:48px;padding:0;font-size:17px');
      const w = btn(s, 32, 92, '', () => {
        const [a, b] = [side(1), side(2)]; if (!a.length || a.length !== b.length) { s.toast(tr('양쪽에 같은 개수를 올려야 합니다.', 'Put the same number on both sides.')); sfx.bad(); return; }
        const o = [[-1, C.filter(i => a.includes(i))], [1, C.filter(i => b.includes(i))], [0, C.filter(i => !where[i])]], best = Math.max(...o.map(x => x[1].length)), r = pick(o.filter(x => x[1].length === best));
        C = r[1]; used++; tilt(r[0]); sfx.pop(); log.push(`${a.map(i => i + 1)} ${r[0] < 0 ? '>' : r[0] ? '<' : '='} ${b.map(i => i + 1)}`); draw();
      }, 'width:54%;height:48px;padding:0');
      const draw = () => { pan.forEach((p, k) => { p.textContent = side(k + 1).map(i => i + 1).join(' ') || tr('빈 접시', 'Empty'); }); bs.forEach((b, i) => { b.classList.toggle('on', where[i] === 1); b.classList.toggle('bad', where[i] === 2); b.setAttribute('aria-label', tr(`${i + 1}번 공 ${['', '왼쪽', '오른쪽'][where[i]]}`, `Ball ${i + 1} ${['', 'left', 'right'][where[i]]}`)); }); msg.textContent = (log.join('   /   ') || tr('공을 누르면 왼쪽, 오른쪽, 내리기 순서로 바뀝니다.', 'Tap a ball to switch it between left, right and off.')) + (used === 2 ? tr('   →   무거운 공을 누르세요!', '   →   Tap the heavy ball!') : ''); w.textContent = tr(`달기 (${2 - used}번 남음)`, `Weigh (${2 - used} left)`); w.disabled = used === 2; }; draw();
    } },

  { title: tr('한붓그리기', 'One stroke'), sub: tr('손을 떼지 말고 모든 선을 한 번씩만 지나세요.', 'Trace every line once without lifting your finger.'), win: tr('여덟 줄을 한 번에 그었습니다.', 'Eight lines in a single stroke.'),
    hints: [tr('아무 데서나 시작하면 안 됩니다. 선이 홀수 개 모이는 점에서 시작해야 합니다.', 'You can’t start just anywhere. Start at a point where an odd number of lines meet.'), tr('왼쪽 아래에서 시작해 오른쪽 위, 꼭대기, 왼쪽 위, 오른쪽 위, 오른쪽 아래, 왼쪽 위, 왼쪽 아래, 오른쪽 아래 순서로 가세요.', 'Start at the lower left, then go upper right, top, upper left, upper right, lower right, upper left, lower left, lower right.')],
    setup(s) {
      const V = [[24, 86], [76, 86], [24, 53], [76, 53], [50, 31]], E = [[0, 1], [0, 2], [1, 3], [2, 3], [0, 3], [1, 2], [2, 4], [3, 4]], used = Array(8).fill(false); let cur = -1;
      E.forEach((_, i) => s.goal(() => used[i])); const v = css(s.el('div', 'svgfull', { html: '<svg class="svgfull"></svg>' }), ''), svg = v.firstChild;
      const px = i => ({ x: V[i][0] / 100 * s.W, y: V[i][1] / 100 * s.H }), dots = V.map(([x, y]) => css(s.el('div', 'at', { x, y }), 'width:34px;height:34px;border-radius:50%;background:var(--knob);pointer-events:none'));
      const draw = (p) => { svg.innerHTML = E.map(([a, b], i) => { const A = px(a), B = px(b); return `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="var(--${used[i] ? 'fill' : 'track'})" stroke-width="${used[i] ? 12 : 9}" stroke-linecap="round"/>`; }).join('') + (p && cur >= 0 ? `<line x1="${px(cur).x}" y1="${px(cur).y}" x2="${p.x}" y2="${p.y}" stroke="var(--fill)" stroke-width="6" stroke-dasharray="4 12" stroke-linecap="round"/>` : ''); dots.forEach((d, i) => { d.style.background = i === cur ? 'var(--fill)' : 'var(--knob)'; }); };
      s.resized = () => draw(); draw(); const near = p => V.findIndex((_, i) => Math.hypot(px(i).x - p.x, px(i).y - p.y) < 34);
      s.drag(s.root, { start: p => { cur = near(p); if (cur < 0) return false; draw(p); }, move: p => { const n = near(p); if (n >= 0 && n !== cur) { const e = E.findIndex(([a, b], i) => !used[i] && (a === cur && b === n || a === n && b === cur)); if (e >= 0) { used[e] = true; cur = n; sfx.tick(used.filter(Boolean).length / 8); } } draw(p); }, end: () => { const n = used.filter(Boolean).length; if (n < 8) { if (n) { sfx.bad(); s.toast(tr(`${8 - n}개가 남았습니다. 처음부터.`, `${8 - n} left. From the top.`)); } used.fill(false); cur = -1; draw(); } } });
    } },
];
