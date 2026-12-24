// 91~100: 최대의 최대
import { tr } from '../i18n.js';
import { clamp, shuffle } from '../core.js';
import { sfx } from '../sound.js';
import { css, label, btn, bar, pick, mover, dist, steer } from './lib.js';
import { board } from './ch9.js';
import finale from './finale.js';

export default [
  { title: tr('비밀번호', 'Password'), sub: tr('보안 등급을 최대로 올리세요.', 'Bring the security level to the max.'), win: tr('아무도 못 뚫습니다. 본인도 못 외웁니다.', 'Nobody can crack it. Nobody can remember it, either.'),
    hints: [tr('조건을 하나 맞추면 다음 조건이 나옵니다. 앞의 조건도 계속 지켜야 합니다.', 'Meet one rule and the next appears. The earlier rules still apply.'), tr('최A3737! 이 답입니다.', 'The answer is MA3737!')],
    setup(s) {
      let p = []; const sum = t => t.reduce((a, c) => a + (+c || 0), 0), R = [[tr('5글자 이상', 'At least 5 characters'), t => t.length >= 5], [tr('대문자 A 포함', 'Contains a capital A'), t => t.includes('A')], [tr('숫자를 모두 더하면 20', 'Digits must add up to 20'), t => sum(t) === 20, () => tr(` (지금 ${sum(p)})`, ` (now ${sum(p)})`)], [tr('느낌표로 끝나기', 'Ends with an exclamation mark'), t => t[t.length - 1] === '!'], [tr('7글자 이하', 'At most 7 characters'), t => t.length <= 7], [tr('같은 글자가 붙어 있으면 안 됨', 'No two identical characters in a row'), t => t.every((c, i) => c !== t[i + 1])], [tr('“최”로 시작', 'Starts with “M”'), t => t[0] === tr('최', 'M')]];
      let shown = 1; const ok = i => i < shown && R[i][1](p); R.forEach((_, i) => s.goal(() => ok(i)));
      const box = label(s, 50, 32, '', 'font:clamp(26px,var(--vw)*9,42px)/1 var(--display);background:var(--track);color:var(--tink);width:92%;max-width:520px;height:58px;border-radius:14px;display:grid;place-content:center;letter-spacing:.06em;white-space:nowrap'), list = css(s.el('div', 'at', { x: 50, y: 53 }), 'width:92%;max-width:520px;height:31%;font:600 clamp(14px,var(--H)*.029,18px)/1.45 var(--text);pointer-events:none');
      const draw = () => { while (shown < 7 && [...Array(shown).keys()].every(ok)) { shown++; sfx.pop(); } box.textContent = p.join('') || tr('비밀번호', 'Password'); box.style.opacity = p.length ? 1 : .6; list.innerHTML = R.slice(0, shown).map((r, i) => `<div style="opacity:${ok(i) ? .55 : 1}">${ok(i) ? '●' : '○'} ${r[0]}${r[2]?.() || ''}</div>`).reverse().join(''); };
      const pad = css(s.el('div', 'at', { x: 50, y: 84 }), 'width:min(92%,460px);height:24%;display:grid;grid-template-columns:repeat(4,1fr);gap:8px');
      ['A', tr('최', 'M'), '3', '7', '1', '!', tr('지움', 'Del'), tr('전부 지움', 'Clear')].forEach(k => btn(s, null, null, k, () => { if (k === tr('지움', 'Del')) p.pop(); else if (k === tr('전부 지움', 'Clear')) p = []; else if (p.length < 9) p.push(k); sfx.tick(p.length / 9); draw(); }, `padding:0;min-height:0;font-size:${k.length > 1 ? 16 : 28}px`, pad)); draw();
    } },

  { title: tr('거짓말쟁이', 'Liars'), sub: tr('진짜는 하나뿐이고 참말만 합니다. 가짜 둘은 거짓말만 합니다.', 'Max the real one. It tells the truth. The two fakes always lie.'), win: tr('거짓말을 꿰뚫어 보셨습니다.', 'You saw through the lies.'),
    setup(s) {
      const N = [tr('1번', 'No. 1'), tr('2번', 'No. 2'), tr('3번', 'No. 3')]; let r = 0, real, st, busy = false; [0, 1, 2].forEach(i => s.goal(() => r > i));
      const isTrue = ([k, j], t) => (k ? j === t : j !== t);
      const gs = [0, 1, 2].map(i => s.gauge({ x: 55, y: 42 + i * 21, len: .66, size: 50, goal: false, ends: ['', ''], canGrab: () => !busy, keys: () => !busy, onChange: g => {
        if (!g.full || busy) return; busy = true; g.drop(); if (i === real) { r++; sfx.max(); if (r === 3) return; s.toast(tr('맞습니다. 다음 판.', 'Correct. Next round.')); } else { r = 0; sfx.bad(); s.toast(tr('가짜였습니다. 처음부터.', 'That was a fake. From the top.')); } s.hints = [s.hints[0], tr('다음 판을 준비하고 있습니다. 힌트를 닫았다가 다시 열어 주세요.', 'The next round is being set up. Close the hint and open it again.')]; s.after(500, deal); } }));
      const t = [0, 1, 2].map(i => { label(s, 9, 42 + i * 21, i + 1, 'font:34px/1 var(--display)'); return label(s, 55, 34 + i * 21, '', 'font-size:18px;white-space:nowrap'); });
      const deal = () => {
        // 진짜라고 가정했을 때 그 게이지의 말만 참이 되는 경우가 딱 하나인 판만 쓴다
        const old = String(st); let sol; do { st = [0, 1, 2].map(i => [Math.random() < .45, Math.random() * 3 | 0]); sol = [0, 1, 2].filter(t => st.every((x, i) => isTrue(x, t) === (i === t))); } while (sol.length !== 1 || String(st) === old || new Set(st.map(String)).size < 3);
        real = sol[0]; busy = false; gs.forEach(g => g.set(0)); t.forEach((e, i) => { const [k, j] = st[i]; e.textContent = tr(`“${i === j ? '내가' : N[j] + (k ? '이' : '은')} ${k ? '진짜야.' : '가짜야.'}”`, `“${i === j ? 'I’m' : N[j] + ' is'} ${k ? 'real' : 'fake'}.”`); });
        s.hints = [tr('하나씩 진짜라고 가정해 보세요. 그 게이지의 말은 참, 나머지 둘의 말은 거짓이어야 합니다. 세 번 연속 맞혀야 합니다.', 'Assume each one is real in turn. It must be telling the truth and the other two must be lying. Get three right in a row.'), tr(`지금 판의 진짜는 ${N[real]}입니다. 그러면 ${N[real]}의 말만 참이고 나머지 둘의 말은 거짓이 됩니다.`, `The real one this round is ${N[real]}. Then only ${N[real]} tells the truth and the other two are lying.`)];
      }; deal();
    } },

  { title: tr('블랙박스', 'Black box'), sub: tr('끝까지 올리는 게 답이 아닙니다. 맨 위를 최대로.', 'Going to the end isn’t the answer. Max out the top one.'), win: tr('감각만으로 찾으셨네요.', 'You found it by feel alone.'),
    hints: [tr('아래 손잡이 하나만 천천히 움직여 보세요. 위 게이지가 제일 높아지는 자리가 있습니다.', 'Move just one of the lower handles slowly. There is a spot where the top gauge is highest.'), tr('첫 손잡이를 위 게이지가 가장 높은 자리에 두고, 둘째, 셋째도 똑같이 하세요. 세 개가 다 맞으면 100입니다.', 'Leave the first handle where the top gauge is highest, then do the same with the second and third. When all three are right, it reaches 100.')],
    setup(s) {
      const A = [0, 1, 2].map(() => 18 + Math.random() * 64), g = bar(s, { y: 36, size: 60, ends: ['0', '100'] });
      const k = [0, 1, 2].map(i => s.gauge({ y: 56 + i * 16, len: .74, size: 48, goal: false, ends: ['', ''], format: () => '?', onChange: () => calc() }));
      const calc = () => { const e = k.map((x, i) => Math.max(0, Math.abs(x.v - A[i]) - 3.5)); g.set(e.every(x => !x) ? 100 : Math.min(98, 98 - e.reduce((a, b) => a + b, 0) * .5)); }; calc();
    } },

  { title: tr('배관', 'Pipes'), sub: tr('파이프를 눌러 돌려서 왼쪽 위의 물을 100까지 보내세요.', 'Turn the pipes to bring water from the top left to 100.'), win: tr('한 방울도 새지 않았습니다.', 'Not a single drop was spilled.'),
    hints: [tr('색이 찬 파이프까지는 물이 온 것입니다. 물이 멈춘 곳의 다음 파이프를 돌리세요.', 'Colored pipes have water. Turn the next pipe after the point where the water stops.'), tr('모든 파이프를 쓸 필요는 없습니다. 오른쪽 아래에서 거꾸로 길을 찾아도 됩니다.', 'You don’t need every pipe. You can also work backwards from the lower right.')],
    setup(s) {
      const N = 5, D = [[0, -1], [1, 0], [0, 1], [-1, 0]]; let path; // 방향: 0 위, 1 오른쪽, 2 아래, 3 왼쪽
      const walk = () => { const p = [0], seen = new Set(p); while (p[p.length - 1] !== N * N - 1) { const c = p[p.length - 1], o = D.map(([x, y]) => [c % N + x, (c / N | 0) + y]).filter(([x, y]) => x >= 0 && y >= 0 && x < N && y < N && !seen.has(y * N + x)); if (!o.length) return null; const [x, y] = pick(o); p.push(y * N + x); seen.add(y * N + x); } return p; };
      do path = walk(); while (!path || path.length < 13 || path.length > 19);
      const to = (a, b) => D.findIndex(([x, y]) => b - a === x + y * N), kind = Array(N * N).fill(-1);
      path.forEach((c, i) => { const a = i ? to(c, path[i - 1]) : 3, b = i < path.length - 1 ? to(c, path[i + 1]) : 1; kind[c] = (a + 2) % 4 === b ? 0 : 1; }); for (let i = 0; i < N * N; i++) if (kind[i] < 0) kind[i] = Math.random() * 2 | 0;
      const base = [[1, 3], [0, 1]], rot = kind.map(() => Math.random() * 4 | 0), open = i => base[kind[i]].map(d => (d + rot[i]) % 4);
      const box = css(s.el('div', 'at', { x: 50, y: 60 }), 'width:min(86%,var(--H)*.68,460px);aspect-ratio:1;display:grid;grid-template-columns:repeat(5,1fr);gap:4px'); label(s, 50, 97, tr('100은 오른쪽 아래 끝에서 나갑니다.', '100 is the exit at the lower right.'), 'font-size:14px;white-space:nowrap');
      let wet = new Set(), done = false; s.goal(() => done);
      const flow = () => { wet = new Set(); done = false; let c = 0, from = 3; for (;;) { const o = open(c); if (wet.has(c) || !o.includes(from)) return; wet.add(c); const out = o.find(d => d !== from), x = c % N + D[out][0], y = (c / N | 0) + D[out][1]; if (c === N * N - 1 && out === 1) { done = true; return; } if (x < 0 || y < 0 || x >= N || y >= N) return; c = y * N + x; from = (out + 2) % 4; } };
      const cs = kind.map((k, i) => { const b = css(s.el('button', 'cell', {}, box), 'position:static;min-height:0;aspect-ratio:1;border-radius:8px;overflow:hidden'); b.innerHTML = `<svg viewBox="0 0 40 40" width="100%" style="display:block;transition:transform .12s"><path d="${k ? 'M20 0v20h20' : 'M0 20h40'}" fill="none" stroke-width="13" stroke-linejoin="round"/></svg>`; b.dataset.t = k; b.setAttribute('aria-label', tr(`파이프 ${i + 1}`, `Pipe ${i + 1}`)); let turn = rot[i]; s.on(b, 'click', () => { turn++; rot[i] = turn % 4; b.t = turn; sfx.tick(.5); flow(); draw(); if (done) sfx.max(); }); b.t = turn; return b; });
      const draw = () => cs.forEach((b, i) => { b.firstChild.style.transform = `rotate(${b.t * 90}deg)`; b.dataset.r = rot[i]; b.querySelector('path').setAttribute('stroke', wet.has(i) ? 'var(--fill)' : 'var(--pipe)'); });
      flow(); while (done) { rot[path[5]]++; rot[path[5]] %= 4; cs[path[5]].t = rot[path[5]]; flow(); } draw();
      css(s.el('div', '', {}, box), 'position:absolute;left:-14px;top:0;width:12px;height:20%;background:var(--fill);border-radius:6px'); css(s.el('div', '', {}, box), 'position:absolute;right:-14px;bottom:0;width:12px;height:20%;background:var(--ink);border-radius:6px');
    } },

  { title: tr('합체', 'Merge'), sub: tr('공을 합쳐 100을 세 개 만드세요. 넘치면 터집니다.', 'Merge the balls into three 100s. Go over and it bursts.'), win: tr('남김없이 딱 떨어졌습니다.', 'It came out even.'),
    hints: [tr('전부 더하면 딱 300입니다. 남는 공이 없어야 합니다.', 'They add up to exactly 300. No ball may be left over.'), tr('80과 20, 70과 30, 그리고 50과 40과 10입니다.', '80 and 20, 70 and 30, then 50, 40 and 10.')],
    setup(s) {
      let bs = [], n = 0; [0, 1, 2].forEach(i => s.goal(() => n > i)); const P = [[20, 38], [50, 36], [80, 38], [34, 58], [66, 58], [20, 80], [54, 82]];
      const boom = t => { sfx.bad(); s.toast(t); bs.forEach(b => b.m.el.remove()); bs = []; n = 0; make(); };
      const make = () => shuffle([10, 20, 30, 40, 50, 70, 80]).forEach((v, i) => {
        const e = css(s.el('div', 'thumb', { x: P[i][0], y: P[i][1], html: `<span>${v}</span>` }), 'margin:0'), b = { v }, size = () => e.style.setProperty('--s', 46 + b.v * .34 + 'px'); size(); bs.push(b);
        b.m = mover(s, e, { x: P[i][0], y: P[i][1], top: 30, can: () => b.v < 100, end: m => {
          const o = bs.filter(q => q !== b && q.v < 100).sort((p, q) => dist(s, p.m, m) - dist(s, q.m, m))[0]; if (!o || dist(s, o.m, m) > 58) return;
          if (o.v + b.v > 100) { boom(tr(`${o.v + b.v}. 펑! 처음부터.`, `${o.v + b.v}. Boom! From the top.`)); return; }
          b.v += o.v; o.m.el.remove(); bs = bs.filter(q => q !== o); size(); e.firstChild.textContent = b.v; sfx.pop();
          if (b.v === 100) { n++; sfx.max(); css(e, 'background:var(--fill);color:var(--on);cursor:default'); }
          const left = bs.filter(q => q.v < 100); if (left.length && left.length < 3 && left.reduce((a, q) => a + q.v, 0) !== 100 * (3 - n)) boom(tr('더는 100을 만들 수 없습니다.', 'You can’t make 100 anymore.')); else if (left.length === 1) boom(tr('짝이 없습니다. 처음부터.', 'Nothing left to pair. From the top.'));
        } });
      }); make();
    } },

  { title: tr('쌍둥이', 'Twins'), sub: tr('“가”를 움직이면 “나”는 좌우 반대로 움직입니다.', 'Move “A” and “B” moves too, with left and right reversed.'), win: tr('둘이 동시에 도착했습니다.', 'They arrived at the same time.'),
    hints: [tr('벽에 막힌 쪽은 제자리에 섭니다. 벽을 이용해 둘의 위치를 어긋나게 하세요.', 'Whichever one hits a wall stays put. Use the walls to shift them apart.'), tr('오른쪽 4번, 아래 4번, 왼쪽 2번, 위 1번, 왼쪽 3번, 아래 4번.', 'Right 4 times, down 4 times, left 2 times, up once, left 3 times, down 4 times.')],
    setup(s) {
      const M = ['#######', '#A   B#', '#  #  #', '#  ####', '# #   #', '#a  #b#', '#######'], G = M.join(''), { b, W, at, piece } = board(s, M, 60, .66); let p = [G.indexOf('A'), G.indexOf('B')]; const T = [G.indexOf('a'), G.indexOf('b')];
      T.forEach((i, k) => piece(i, `border-radius:50%;box-shadow:inset 0 0 0 5px var(--${k ? 'ink' : 'fill'})`, k ? tr('나', 'B') : tr('가', 'A'))); const e = p.map((i, k) => piece(i, `border-radius:50%;z-index:2;background:var(--${k ? 'ink' : 'fill'});color:var(--${k ? 'bg' : 'on'})`, k ? tr('나', 'B') : tr('가', 'A')));
      T.forEach((t, k) => s.goal(() => p[k] === t));
      steer(s, b, (x, y) => { p = p.map((q, k) => { const n = q + (k ? -x : x) + y * W; return G[n] === '#' ? q : n; }); e.forEach((el, k) => at(el, p[k])); sfx.tick(.4); });
    } },

  { title: tr('대장 놀이', 'Simon says'), sub: tr('“대장 말씀”이 붙은 말만 따르세요. 여덟 번 연속입니다.', 'Obey only what starts with “Simon says”. Eight in a row.'), win: tr('훌륭한 부하입니다.', 'You follow orders beautifully.'),
    hints: [tr('“대장 말씀”이 없으면 아무것도 건드리지 말고 기다리세요.', 'If it doesn’t start with “Simon says”, touch nothing and wait.'), tr('여덟 번 맞히면 됩니다. 손잡이 명령은 시간이 끝나기 전에 끝까지 옮기면 됩니다.', 'Get eight right. For handle orders, just reach the end before time runs out.')],
    setup(s) {
      let n = 0, cmd = null, left = 0, max = 1, gap = 1.2, acted = false, seq = []; const g = bar(s, { max: 8, y: 95, size: 36 }), t = label(s, 50, 36, tr('준비하세요.', 'Get ready.'), 'font:clamp(22px,var(--vw)*6.6,34px)/1.3 var(--display);width:94%'), time = css(s.el('div', 'at', { x: 50, y: 48 }), 'height:10px;border-radius:9px;background:var(--fill);pointer-events:none');
      const h = s.gauge({ y: 60, len: .7, size: 54, goal: false, label: tr('명령 손잡이', 'Order handle'), onChange: g => { if (!cmd) return; if (cmd.boss && cmd.k === 'up' && g.full || cmd.boss && cmd.k === 'down' && g.v <= 0) end(true); else if (!cmd.boss || cmd.k === 'press') { if (Math.abs(g.v - cmd.v) > 4) end(false); } } });
      btn(s, 50, 79, tr('버튼', 'Button'), () => { if (cmd) end(cmd.boss && cmd.k === 'press'); }, 'width:50%;height:60px;font-size:26px');
      const end = ok => { h.drop(); cmd = null; gap = .9; if (ok) { g.set(++n); sfx.pop(); t.textContent = pick([tr('좋습니다.', 'Good.'), tr('훌륭합니다.', 'Excellent.'), tr('충성!', 'Good soldier.')]); } else { n = 0; g.set(0); seq = []; sfx.bad(); t.textContent = tr('대장이 화났습니다. 처음부터.', 'Simon is angry. From the top.'); gap = 1.6; } };
      s.tick(dt => {
        if (n >= 8) return; if (!cmd) { time.style.width = 0; if ((gap -= dt) > 0) return; if (!seq.length) seq = shuffle([1, 1, 0, 1, 0]); const k = pick([h.v < 50 ? 'up' : 'down', 'press', h.v < 50 ? 'up' : 'down']), boss = !!seq.pop(); cmd = { k, boss, v: h.v }; const say = (boss ? tr('대장 말씀. ', 'Simon says ') : pick(['', tr('빨리! ', 'Hurry, '), tr('부탁인데 ', 'Pretty please, ')])) + { up: tr('손잡이를 100으로 올리세요.', 'raise the handle to 100.'), down: tr('손잡이를 0으로 내리세요.', 'lower the handle to 0.'), press: tr('버튼을 누르세요.', 'press the button.') }[k]; t.textContent = say[0].toUpperCase() + say.slice(1); left = max = boss ? (n || acted ? 4 : 7) : 2.6; acted = true; return; }
        left -= dt; time.style.width = 70 * left / max + '%'; if (left <= 0) end(!cmd.boss);
      });
    } },

  { title: tr('엔딩 크레딧', 'Credits'), sub: tr('플레이해 주셔서 감사합니다. 정말 끝난 것 같죠?', 'Thank you for playing. Seems like the end, doesn’t it?'), win: tr('진짜 엔딩은 두 판 뒤에 있습니다.', 'The real ending is two stages away.'),
    hints: [tr('올라가는 이름 중에 이상한 줄이 섞여 있습니다. 숫자가 붙은 줄이요.', 'Some odd lines are mixed in with the names. The ones with numbers.'), tr('“당신의” 로 시작하는 줄의 0%를 잡아 오른쪽으로 끄세요. 네 개입니다. 잡고 있으면 화면이 멈춥니다.', 'Grab the 0% on the lines starting with “Your” and drag right. There are four. Holding on stops the scroll.')],
    setup(s) {
      const T = [[tr('기획', 'Direction'), tr('끝까지 가는 사람', 'A finisher')], [tr('당신의 인내심', 'Your patience'), 0], [tr('그림', 'Art'), tr('동그라미와 막대', 'Circles and bars')], [tr('고양이', 'Cat'), tr('본인', 'As itself')], [tr('당신의 의심', 'Your suspicion'), 0], [tr('코끼리', 'Elephant'), tr('아직 냉장고 근처', 'Near the fridge')], [tr('당신의 손가락', 'Your finger'), 0], [tr('보스', 'Boss'), tr('회복 중', 'Recovering')], [tr('술래', 'Seeker'), tr('무궁화', 'Green light')], [tr('당신의 활약', 'Your performance'), 0], [tr('특별 출연', 'Special guest'), tr('숫자 100', 'The number 100')], [tr('제작', 'Made by'), 'Just Max']];
      const v = css(s.el('div'), 'position:absolute;inset:24% -100vw 0;overflow:hidden'), w = css(s.el('div', '', {}, v), 'position:absolute;left:0;right:0;top:0;text-align:center'); let y = 0, held = false; w.style.pointerEvents = 'none';
      T.forEach(([a, b]) => { const d = css(s.el('div', '', { html: `<div style="font:600 16px/1.4 var(--text)">${a}</div><b style="display:inline-block;font:32px/1.2 var(--display);padding:6px 16px"></b>` }, w), 'height:104px'), e = d.lastChild; if (b) { e.textContent = b; return; } e.style.pointerEvents = 'auto'; s.scrub(e, { px: 150, axis: 'xy', label: a, draw: g => { e.textContent = Math.floor(g.v) + '%'; e.style.color = g.full ? 'var(--fill)' : ''; } }); s.on(e, 'pointerdown', () => { held = true; if (!e.told) { e.told = 1; s.toast(tr('어? 이건 오른쪽으로 올라가네요.', 'Oh? This one goes up to the right.')); } }); });
      for (const t of ['pointerup', 'pointercancel', 'blur']) s.on(window, t, () => { held = false; });
      s.tick(dt => { if (!held && !w.contains(document.activeElement?.matches?.(':focus-visible') ? document.activeElement : null)) y += 62 * dt; const H = v.clientHeight; if (y > T.length * 104) y = -H * .9; w.style.transform = `translateY(${-y}px)`; }); y = -160;
    } },

  { title: tr('게이지 속 게이지', 'Gauges in gauges'), sub: tr('하나를 채우면 더 큰 게이지가 나타납니다.', 'Fill one and a bigger gauge appears.'), win: tr('이 우주도 누군가의 손잡이일지 모릅니다.', 'Maybe this universe is someone’s handle, too.'),
    hints: [tr('방금 채운 게이지가 다음 게이지의 손잡이가 됩니다. 다섯 번 반복하세요.', 'The gauge you just filled becomes the handle of the next one. Repeat five times.'), tr('방향이 매번 다릅니다. 0과 100이 어디에 적혀 있는지 보세요. 네 번째는 여러 번 나눠 끌어야 합니다.', 'The direction changes each time. Look where 0 and 100 are written. The fourth takes several pulls.')],
    setup(s) {
      const L = [{ y: 58, len: .6, size: 40 }, { y: 58, len: .7, size: 60, angle: 180 }, { y: 60, len: .5, size: 76, angle: -90 }, { y: 60, len: .7, size: 86, filter: (v, d, g) => g.v + d * .4 }, { y: 60, len: .56, size: 104, angle: 90 }]; let k = 0; L.forEach((_, i) => s.goal(() => k > i));
      const mini = i => `<svg viewBox="0 0 60 60" width="74%" style="display:block;margin:auto">${Array.from({ length: i }, (_, j) => { const r = 26 * .56 ** (i - 1 - j); return `<g transform="translate(30 30) rotate(${j * 90}) scale(${r / 26})"><rect x="-26" y="-6" width="52" height="12" rx="6" fill="var(--fill)"/><circle cx="17" cy="0" r="10" fill="currentColor" stroke="var(--fill)" stroke-width="2"/></g>`; }).join('')}</svg>`;
      const next = () => { const o = L[k], g = s.gauge({ ...o, x: 50, goal: false, format: v => Math.floor(v), onChange: g => { if (!g.full || g.gone) return; g.gone = true; g.drop(); g.o.readonly = true; k++; if (k < 5) s.toast([tr('그게 손잡이였습니다.', 'That was the handle.'), tr('그것도 손잡이였습니다.', 'That was a handle, too.'), tr('다음 건 많이 무겁습니다. 여러 번 당기세요.', 'The next one is very heavy. Pull several times.'), tr('이제 마지막입니다.', 'This is the last one.')][k - 1]); if (k === 5) return; const a = g.el.animate({ opacity: [1, 0], scale: [1, .15] }, 420); a.onfinish = () => { g.el.remove(); }; s.after(430, () => { g.el.remove(); next(); }); } });
        if (k) { css(g.num, 'display:none'); const m = css(s.el('div', '', { html: mini(k) }, g.thumb), 'width:100%;pointer-events:none'); m.style.rotate = 'calc(var(--a)*-1)'; } g.el.animate({ opacity: [0, 1], scale: [.7, 1] }, 300); }; next();
    } },

  finale,
];
